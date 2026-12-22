import type { BrowserInferenceBuffers } from '@/01-models/browser-inference-resources';
import { speechBuffersEnvelopeSchema } from '@/features/speech-cpp-browser/worker/protocol';
import configuration from 'virtual:speech-cpp-browser/config';
import { postWorkerNotification, subscribeWorkerNotifications, wrapWorkerRemote } from '@/utils/worker-transport';
import { SpeechRuntimeError, speechError, speechFailure, type SpeechState, type SpeechPushResult, type SpeechFailure } from '@/features/speech-cpp-browser/types';
import { speechFrameEnvelopeSchema, speechStateEnvelopeSchema, speechStopSchema, decodeSpeechState, type SpeechWorker } from './protocol';
import { createUnavailableSpeechClient } from './client-unavailable';
import type { SpeechClient, SpeechObservers } from './types';
import { speechInvestigationEnvelopeSchema } from './investigation-protocol';
import { speechHostedUnavailableReason } from '@/features/speech-cpp-browser/runtime/hosted-capability';
import { createSpeechResourceOwner } from '@/features/speech-cpp-browser/resources';
import { createDedicatedSpeechTransport, openSharedSpeechDialogueTransport, openSpeechHostedTransport, recordSpeechWorkerTransport, speechTransportNeedsRebind, type BoundSpeechWorkerTransport } from './hosted-transport';

type WorkerState = BoundSpeechWorkerTransport<SpeechWorker> & { file: File, modelGeneration: number, controller: AbortController, unsubscribe: (() => void)[], buffers?: BrowserInferenceBuffers, wasmCapacityBytes?: number, investigationCleanup?: () => void };

/** Lazy hosted Worker; microphone PCM is bounded before it reaches Comlink. */
export function createSpeechClient({ observers }: { observers: SpeechObservers }): SpeechClient {
  switch (configuration.kind) {
  case 'unavailable': return createUnavailableSpeechClient({ reason: configuration.reason, observers });
  case 'available': break;
  default: {
    const exhaustive: never = configuration;
    throw new Error(String(exhaustive));
  }
  }
  const unavailable = speechHostedUnavailableReason({ configuration });
  if (unavailable !== undefined) {
    return createUnavailableSpeechClient({ reason: unavailable, observers });
  }
  const artifact = configuration.artifact;
  let state: SpeechState = { phase: 'unloaded', model: undefined, queuedSamples: 0, completion: undefined, failure: undefined, loadProgress: undefined };
  let workerState: WorkerState | undefined;
  let releasedSelection: { file: File, model: NonNullable<SpeechState['model']> } | undefined;
  let disposed = false, stopping = false, pumping: Promise<void> | undefined;
  let inputSampleRate = 0, retainedSamples = 0, generation = 0;
  let loadingModelGeneration: number | undefined;
  let queuedSamples = 0, inputFrameNumerator = 0, inputFrameDenominator = 1, inputFrameIndex = 0;
  let finishingInput = false;
  const queue: Float32Array<ArrayBuffer>[] = [];
  const resource = createSpeechResourceOwner({
    role: 'dialogue',
    hasSharedControl: () => workerState?.resourceControl !== undefined && !workerState.controller.signal.aborted,
    getModelState: () => workerState?.resourceControl?.getModelCount() ?? (state.model === undefined ? undefined : workerState?.modelGeneration),
    getBuffers: () => workerState?.buffers,
    getWasmCapacityBytes: () => workerState?.wasmCapacityBytes,
    getModelActivity() {
      switch (state.phase) {
      case 'loading_model': return { loadingModelGeneration };
      case 'starting': case 'running': case 'stopping': return { runningModelGeneration: workerState?.modelGeneration };
      case 'unloaded': case 'ready': case 'completed': case 'failed': case 'disposed': return {};
      default: {
        const exhaustive: never = state.phase;
        return exhaustive;
      }
      }
    },
    stopAndReleaseSharedModel: async ({ request }) => workerState?.resourceControl?.releaseModel({ request }) ?? 'idle',
    getStatus() {
      if (workerState?.resourceControl?.isRunning()) {
        return 'busy';
      }
      switch (state.phase) {
      case 'loading_model': case 'starting': case 'running': case 'stopping': return 'busy';
      case 'ready': case 'completed': {
        const count = workerState?.resourceControl?.getModelCount().snapshot?.loadedModelCount;
        const resident = count === undefined ? workerState !== undefined && !workerState.resourceControl?.needsReload() : count > 0;
        return resident ? 'resident' : 'idle';
      }
      case 'unloaded': case 'failed': case 'disposed': return 'idle';
      default: {
        const exhaustive: never = state.phase;
        return exhaustive;
      }
      }
    },
    async stopAndRelease({ modelGeneration }) {
      if (modelGeneration !== undefined && modelGeneration !== generation) {
        return 'busy';
      }
      const target = workerState;
      if (target?.resourceControl !== undefined) {
        return target.resourceControl.release();
      }
      if (target !== undefined && state.model !== undefined) {
        releasedSelection = { file: target.file, model: state.model };
      }
      try {
        await operations.releaseModel();
      } catch (error) {
        if (workerState === target) {
          throw error;
        }
        // The dedicated Worker was terminated even if its cleanup RPC failed.
      }
      return 'released';
    },
  });
  let notifiedPhase = state.phase;
  function resetState({ failure }: { failure: SpeechFailure | undefined }): void {
    const model = disposed ? undefined : releasedSelection?.model;
    state = { phase: disposed ? 'disposed' : model !== undefined ? 'ready' : failure === undefined ? 'unloaded' : 'failed', model, queuedSamples: 0, completion: undefined, failure: disposed || model !== undefined ? undefined : failure, loadProgress: undefined };
  }
  function notify(): void {
    if (notifiedPhase !== state.phase) {
      notifiedPhase = state.phase;
      resource.refresh();
    }
    try {
      observers.onState({ state: { ...state, queuedSamples: retainedSamples } });
    } catch { /* Observational only. */ }
  }
  function observeInvestigation({ current }: { current: WorkerState }): (() => void) | undefined {
    if (observers.onInvestigation === undefined) {
      return undefined;
    }
    current.investigationCleanup?.();
    const unsubscribe = subscribeWorkerNotifications({
      endpoint: current.endpoint,
      schema: speechInvestigationEnvelopeSchema,
      listener({ value }) {
        if (workerState === current && !disposed) {
          try {
            observers.onInvestigation?.({ context: value.context, event: value.event });
          } catch { /* Observational only. */ }
        }
      },
    });
    const cleanup = () => {
      unsubscribe();
      if (current.investigationCleanup === cleanup) {
        current.investigationCleanup = undefined;
      }
    };
    current.investigationCleanup = cleanup;
    return cleanup;
  }
  function retire({ target, failure }: { target: WorkerState | undefined, failure: SpeechFailure | undefined }): void {
    if (target === undefined || target.controller.signal.aborted) {
      return;
    }
    target.controller.abort(failure === undefined ? speechError({ code: 'runtime_failed', message: 'Speech worker was released' }) : new SpeechRuntimeError({ details: failure }));
    target.investigationCleanup?.();
    for (const unsubscribe of target.unsubscribe) {
      unsubscribe();
    }
    target.close();
    if (workerState === target) {
      workerState = undefined;
      queue.length = 0;
      queuedSamples = 0;
      retainedSamples = 0;
      finishingInput = false;
      pumping = undefined;
      resetState({ failure });
      notify();
    }
  }
  function requireWorker(): WorkerState {
    if (disposed || workerState === undefined) {
      throw speechError({ code: 'invalid_state', message: 'Speech model is not loaded' });
    }
    return workerState;
  }
  function operation<T>({ target, task }: { target: WorkerState, task: Promise<T> }): Promise<T> {
    return new Promise<T>((resolve, reject) => {
      function aborted(): void {
        reject(target.controller.signal.reason);
      }
      target.controller.signal.addEventListener('abort', aborted, { once: true });
      if (target.controller.signal.aborted) {
        aborted();
      }
      void task.then(resolve, reject).finally(() => target.controller.signal.removeEventListener('abort', aborted));
    });
  }
  async function boundedShutdown({ target, task }: { target: WorkerState, task: Promise<void> }): Promise<void> {
    const timer = setTimeout(() => retire({ target, failure: { code: 'runtime_failed', message: 'Speech worker shutdown timed out', nativeStatus: undefined, nativeInput: undefined } }), 3000);
    try {
      await operation({ target, task });
    } finally {
      clearTimeout(timer);
    }
  }
  function pump(): void {
    if (pumping !== undefined || queuedSamples === 0 || (!finishingInput && queuedSamples < nextBatchLength())) {
      return;
    }
    const target = requireWorker();
    const pumpTask = Promise.resolve().then(async () => {
      try {
        while (queuedSamples !== 0 && !target.controller.signal.aborted) {
          const frameLength = nextBatchLength();
          if (!finishingInput && queuedSamples < frameLength) {
            break;
          }
          const length = Math.min(frameLength, queuedSamples);
          const samples = new Float32Array(length);
          let copied = 0;
          while (copied < length) {
            const head = queue[0]!;
            const count = Math.min(head.length, length - copied);
            samples.set(head.subarray(0, count), copied);
            copied += count;
            if (count === head.length) {
              queue.shift();
            } else {
              queue[0] = head.subarray(count);
            }
          }
          queuedSamples -= length;
          if (length === frameLength) {
            inputFrameIndex++;
          }
          await operation({ target, task: target.remote.push({ samples, sampleRate: inputSampleRate }) });
          if (workerState !== target) {
            break;
          }
          retainedSamples = Math.max(0, retainedSamples - samples.length);
          notify();
          if (state.completion !== undefined || state.failure !== undefined) {
            discardQueued();
            break;
          }
        }
      } catch (error) {
        if (!disposed && workerState === target) {
          retire({ target, failure: state.failure ?? speechFailure({ error }) });
        }
      } finally {
        if (pumping === pumpTask) {
          pumping = undefined;
        }
      }
    });
    pumping = pumpTask;
  }
  function nextBatchLength(): number {
    // Cumulative boundaries avoid drift when input/model rates have a
    // fractional frame ratio (for example 16 kHz into a 24 kHz model).
    return Math.ceil((inputFrameIndex + 1) * inputFrameNumerator / inputFrameDenominator) - Math.ceil(inputFrameIndex * inputFrameNumerator / inputFrameDenominator);
  }
  function discardQueued(): void {
    retainedSamples = Math.max(0, retainedSamples - queuedSamples);
    queuedSamples = 0;
    queue.length = 0;
    notify();
  }
  async function releaseCurrentModel({ unload }: { unload: boolean }): Promise<void> {
    stopping = true;
    finishingInput = false;
    discardQueued();
    const target = workerState;
    try {
      if (target !== undefined && (unload || target.isolated)) {
        target.cancel();
        await boundedShutdown({ target, task: target.remote.releaseModel() });
      }
    } finally {
      retire({ target, failure: undefined });
      if (workerState === undefined || workerState === target) {
        resetState({ failure: undefined });
        notify();
      }
    }
  }

  const operations: SpeechClient = {
    capability: { kind: 'available' },
    getState: () => ({ ...state, queuedSamples: retainedSamples }),
    async loadModel({ file, investigation }) {
      const ownGeneration = ++generation;
      if (disposed) {
        throw speechError({ code: 'invalid_state', message: 'Speech client is disposed' });
      }
      try {
        await releaseCurrentModel({ unload: false });
      } catch { /* The old transport was closed. */ }
      if (disposed || ownGeneration !== generation) {
        throw speechError({ code: 'invalid_state', message: 'Speech client is disposed' });
      }
      loadingModelGeneration = ownGeneration;
      state = { phase: 'loading_model', model: undefined, queuedSamples: 0, completion: undefined, failure: undefined, loadProgress: { stage: 'preparing_runtime' } };
      resource.refresh();
      notify();
      let transport: BoundSpeechWorkerTransport<SpeechWorker>;
      try {
        transport = await openSpeechHostedTransport({
          dedicated() {
            const worker = new Worker(new URL('./entry.ts', import.meta.url), { type: 'module', name: 'speech-cpp-browser' });
            return createDedicatedSpeechTransport<SpeechWorker>({
              worker,
              wrap: () => wrapWorkerRemote<SpeechWorker>({ endpoint: worker }),
              cancel: () => postWorkerNotification({ endpoint: worker, schema: speechStopSchema, value: { mode: 'cancel' } }),
            });
          },
          shared: () => openSharedSpeechDialogueTransport({ isolated: investigation !== undefined }),
        });
      } catch (error) {
        if (!disposed && ownGeneration === generation) {
          state = { ...state, phase: 'failed', failure: speechFailure({ error }), loadProgress: undefined };
          notify();
        }
        throw error;
      }
      if (disposed || ownGeneration !== generation) {
        transport.close();
        throw speechError({ code: 'invalid_state', message: 'Speech model load was superseded' });
      }
      const target: WorkerState = { ...transport, file, modelGeneration: ownGeneration, controller: new AbortController(), unsubscribe: [] };
      workerState = target;
      recordSpeechWorkerTransport({ investigation, observer: observers.onInvestigation, transport: target });
      try {
        if (target.resourceControl !== undefined) {
          target.unsubscribe.push(target.resourceControl.subscribe({ listener: resource.refresh }));
        } else {
          target.unsubscribe.push(subscribeWorkerNotifications({
            endpoint: target.endpoint,
            schema: speechBuffersEnvelopeSchema,
            listener({ value }) {
              if (workerState === target) {
                target.buffers = value.buffers;
                resource.refresh();
              }
            },
          }));
        }
        target.unsubscribe.push(subscribeWorkerNotifications({
          endpoint: target.endpoint,
          schema: speechStateEnvelopeSchema,
          listener: ({ value }) => {
            if (workerState !== target) {
              return;
            }
            const next = decodeSpeechState({ value: value.state });
            if (next.failure !== undefined) {
              retire({ target, failure: next.failure });
              return;
            }
            if (next.completion !== undefined) {
              target.investigationCleanup?.();
            }
            if (value.wasmCapacityBytes !== undefined) {
              target.wasmCapacityBytes = value.wasmCapacityBytes;
            }
            state = next;
            notify();
          },
        }));
        target.unsubscribe.push(subscribeWorkerNotifications({
          endpoint: target.endpoint,
          schema: speechFrameEnvelopeSchema,
          listener: ({ value }) => {
            if (workerState !== target || disposed) {
              return;
            }
            try {
              observers.onFrame({ frame: value.frame });
            } catch { /* Observational only. */ }
          },
        }));
        const crashed = () => {
          if (workerState === target) {
            retire({ target, failure: { code: 'runtime_failed', message: 'Speech worker failed', nativeStatus: undefined, nativeInput: undefined } });
          }
        };
        target.unsubscribe.push(target.subscribeFailure({ listener: crashed }));
        const unobserve = investigation === undefined ? undefined : observeInvestigation({ current: target });
        try {
          await operation({ target, task: target.remote.loadModel({ file, artifact, baseUrl: new URL(import.meta.env.BASE_URL, location.href).href, ...(investigation === undefined ? {} : { investigation }) }) });
        } finally {
          unobserve?.();
        }

        if (disposed || ownGeneration !== generation || workerState !== target) {
          retire({ target, failure: undefined });
          throw speechError({ code: 'invalid_state', message: 'Speech model load was superseded' });
        }
      } catch (error) {
        retire({ target, failure: state.failure ?? speechFailure({ error }) });
        throw error;
      }
    },
    async start({ options, investigation }) {
      const reload = releasedSelection?.file ?? (workerState?.resourceControl?.needsReload() ? workerState.file : undefined);
      if (reload !== undefined) {
        await client.loadModel({ file: reload, ...(investigation === undefined ? {} : { investigation }) });
      }
      const current = requireWorker();
      switch (state.phase) {
      case 'ready': case 'completed': break;
      case 'unloaded': case 'loading_model': case 'starting': case 'running': case 'stopping': case 'failed': case 'disposed': throw speechError({ code: 'invalid_state', message: 'Speech model is not ready for a new session' });
      default: {
        const exhaustive: never = state.phase;
        throw new Error(String(exhaustive));
      }
      }
      if (speechTransportNeedsRebind({ transport: current, investigation })) {
        await client.loadModel({ file: current.file, ...(investigation === undefined ? {} : { investigation }) });
      }
      const target = requireWorker();
      if (state.model === undefined || !Number.isSafeInteger(options.inputSampleRate) || options.inputSampleRate < 8000 || options.inputSampleRate > 192000) {
        throw speechError({ code: 'invalid_audio', message: 'Invalid speech input sample rate or model frame metadata' });
      }
      if (investigation !== undefined) {
        observeInvestigation({ current: target });
      }
      recordSpeechWorkerTransport({ investigation, observer: observers.onInvestigation, transport: target });
      stopping = false;
      finishingInput = false;
      inputSampleRate = options.inputSampleRate;
      inputFrameNumerator = inputSampleRate * state.model.frameSamples;
      inputFrameDenominator = state.model.sampleRate;
      inputFrameIndex = 0;
      try {
        await operation({ target, task: target.remote.start({ options, ...(investigation === undefined ? {} : { investigation }) }) });
      } catch (error) {
        const failure = state.failure ?? speechFailure({ error });
        if (!target.shared || failure.code !== 'invalid_state') {
          retire({ target, failure });
        } else {
          target.investigationCleanup?.();
        }
        throw error;
      }
    },
    push({ samples, sampleRate }): SpeechPushResult {
      if (stopping || disposed || workerState === undefined || state.phase !== 'running') {
        return { kind: 'not_running' };
      }
      if (sampleRate !== inputSampleRate || !samples.length || samples.some(value => !Number.isFinite(value) || value < -1 || value > 1)) {
        throw speechError({ code: 'invalid_audio', message: 'Invalid microphone PCM for speech session' });
      }
      if (retainedSamples + samples.length > inputSampleRate * 2) {
        return { kind: 'backpressure' };
      }
      queue.push(new Float32Array(samples));
      queuedSamples += samples.length;
      retainedSamples += samples.length;
      notify();
      pump();
      return { kind: 'accepted' };
    },
    async stop({ mode }) {
      stopping = true;
      if (mode === 'cancel' && state.phase === 'loading_model') {
        generation++;
        await releaseCurrentModel({ unload: false });
        return;
      }
      const target = workerState;
      if (target === undefined) {
        return;
      }
      switch (mode) {
      case 'cancel':
        finishingInput = false;
        discardQueued();
        target.cancel();
        break;
      case 'finish':
        finishingInput = true;
        pump();
        break;
      default: {
        const exhaustive: never = mode;
        throw new Error(String(exhaustive));
      }
      }
      try {
        await boundedShutdown({
          target,
          task: (async () => {
            await pumping;
            await target.remote.stop({ mode });
          })(),
        });
      } finally {
        target.investigationCleanup?.();
      }
    },
    async releaseModel() {
      generation++;
      await releaseCurrentModel({ unload: true });
    },
    async dispose() {
      disposed = true;
      generation++;
      try {
        await releaseCurrentModel({ unload: false });
      } finally {
        retire({ target: workerState, failure: undefined });
      }
    },
  };
  const client: SpeechClient = {
    ...operations,
    loadModel: ({ ...input }) => resource.run({
      operation: () => {
        releasedSelection = undefined;
        return operations.loadModel(input);
      },
    }),
    start: ({ ...input }) => resource.run({ operation: () => operations.start(input) }),
    stop: ({ ...input }) => resource.run({ operation: () => operations.stop(input) }),
    releaseModel: () => resource.run({
      operation: () => {
        releasedSelection = undefined;
        return operations.releaseModel();
      },
    }),
    dispose: () => resource.run({
      operation: () => {
        releasedSelection = undefined;
        return operations.dispose();
      },
    }),
  };
  return client;
}

export const TEST_ONLY = {
};
