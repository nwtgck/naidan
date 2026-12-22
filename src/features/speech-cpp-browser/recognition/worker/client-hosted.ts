import type { BrowserInferenceBuffers } from '@/01-models/browser-inference-resources';
import { speechBuffersEnvelopeSchema } from '@/features/speech-cpp-browser/worker/protocol';
import configuration from 'virtual:speech-cpp-browser/config';
import { postWorkerNotification, subscribeWorkerNotifications, workerTransfer, wrapWorkerRemote } from '@/utils/worker-transport';
import { SpeechRuntimeError, speechError, speechFailure, type SpeechFailure } from '@/features/speech-cpp-browser/types';
import { initialSpeechRecognitionState, type SpeechRecognitionClient, type SpeechRecognitionObservers } from '@/features/speech-cpp-browser/recognition/types';
import { recognitionCancelSchema, recognitionLoadProgressSchema, recognitionProgressSchema, recognitionLoadResultSchema, recognitionTranscribeResultSchema, type SpeechRecognitionWorker } from './protocol';
import { createUnavailableSpeechRecognitionClient } from './client-unavailable';
import { speechInvestigationEnvelopeSchema } from '@/features/speech-cpp-browser/worker/investigation-protocol';
import { createDedicatedSpeechTransport, openSharedSpeechRecognitionTransport, openSpeechHostedTransport, recordSpeechWorkerTransport, speechTransportNeedsRebind, type BoundSpeechWorkerTransport } from '@/features/speech-cpp-browser/worker/hosted-transport';
import { createSpeechResourceOwner } from '@/features/speech-cpp-browser/resources';

type WorkerState = BoundSpeechWorkerTransport<SpeechRecognitionWorker> & { file: File, modelGeneration: number, lifetime: AbortController, unsubscribe: (() => void)[], buffers?: BrowserInferenceBuffers, wasmCapacityBytes?: number, investigationCleanup?: () => void };

export function createSpeechRecognitionClient({ observers }: { observers: SpeechRecognitionObservers }): SpeechRecognitionClient {
  switch (configuration.kind) {
  case 'unavailable': return createUnavailableSpeechRecognitionClient({ reason: configuration.reason, observers });
  case 'available': break;
  default: {
    const exhaustive: never = configuration;
    throw new Error(String(exhaustive));
  }
  }
  if (typeof Worker === 'undefined') {
    return createUnavailableSpeechRecognitionClient({ reason: 'worker_unavailable', observers });
  }
  if (typeof navigator === 'undefined' || !('gpu' in navigator) || navigator.gpu === undefined) {
    return createUnavailableSpeechRecognitionClient({ reason: 'webgpu_unavailable', observers });
  }
  if (configuration.artifact.profile === 'webgpu-wasm64-jspi' && (typeof WebAssembly === 'undefined' || !WebAssembly.validate(new Uint8Array([0, 97, 115, 109, 1, 0, 0, 0, 5, 3, 1, 4, 1])))) {
    return createUnavailableSpeechRecognitionClient({ reason: 'memory64_unavailable', observers });
  }
  const wasm = typeof WebAssembly === 'undefined' ? undefined : WebAssembly;
  if (wasm === undefined || !('Suspending' in wasm) || typeof wasm.Suspending !== 'function' || !('promising' in wasm) || typeof wasm.promising !== 'function') {
    return createUnavailableSpeechRecognitionClient({ reason: 'jspi_unavailable', observers });
  }
  const artifact = configuration.artifact;
  let state = initialSpeechRecognitionState();
  let target: WorkerState | undefined;
  let releasedSelection: { file: File, model: NonNullable<typeof state.model> } | undefined;
  let active: Promise<unknown> | undefined;
  let disposed = false, generation = 0;
  let loadingModelGeneration: number | undefined;
  const resource = createSpeechResourceOwner({
    role: 'recognition',
    hasSharedControl: () => target?.resourceControl !== undefined && !target.lifetime.signal.aborted,
    getModelState: () => target?.resourceControl?.getModelCount() ?? (state.model === undefined ? undefined : target?.modelGeneration),
    getBuffers: () => target?.buffers,
    getWasmCapacityBytes: () => target?.wasmCapacityBytes,
    getModelActivity() {
      switch (state.phase) {
      case 'loading_model': return { loadingModelGeneration };
      case 'recognizing': case 'cancelling': return { runningModelGeneration: target?.modelGeneration };
      case 'unloaded': case 'ready': case 'failed': case 'disposed': return {};
      default: {
        const exhaustive: never = state.phase;
        return exhaustive;
      }
      }
    },
    stopAndReleaseSharedModel: async ({ request }) => target?.resourceControl?.releaseModel({ request }) ?? 'idle',
    getStatus() {
      if (target?.resourceControl?.isRunning()) {
        return 'busy';
      }
      switch (state.phase) {
      case 'loading_model': case 'recognizing': case 'cancelling': return 'busy';
      case 'ready': {
        const count = target?.resourceControl?.getModelCount().snapshot?.loadedModelCount;
        const resident = count === undefined ? target !== undefined && !target.resourceControl?.needsReload() : count > 0;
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
      const workerState = target;
      if (workerState?.resourceControl !== undefined) {
        return workerState.resourceControl.release();
      }
      if (workerState !== undefined && state.model !== undefined) {
        releasedSelection = { file: workerState.file, model: state.model };
      }
      try {
        await operations.releaseModel();
      } catch (error) {
        if (target === workerState) {
          throw error;
        }
        // The dedicated Worker was terminated even if its cleanup RPC failed.
      }
      return 'released';
    },
  });
  let notifiedPhase = state.phase;
  function notify(): void {
    if (notifiedPhase !== state.phase) {
      notifiedPhase = state.phase;
      resource.refresh();
    }
    try {
      observers.onState({ state });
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
        if (target === current && !disposed) {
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
  function retire({ workerState, failure }: { workerState: WorkerState | undefined, failure: SpeechFailure | undefined }): void {
    if (workerState === undefined || workerState.lifetime.signal.aborted) {
      return;
    }
    workerState.lifetime.abort(failure === undefined ? new DOMException('Recognition Worker was released', 'AbortError') : new SpeechRuntimeError({ details: failure }));
    workerState.investigationCleanup?.();
    for (const unsubscribe of workerState.unsubscribe) {
      unsubscribe();
    }
    workerState.close();
    if (target === workerState) {
      target = undefined;
      active = undefined;
      const model = disposed ? undefined : releasedSelection?.model;
      state = { ...initialSpeechRecognitionState(), phase: disposed ? 'disposed' : model !== undefined ? 'ready' : failure === undefined ? 'unloaded' : 'failed', model, failure: model === undefined ? failure : undefined };
      notify();
    }
  }
  function operation<T>({ workerState, task }: { workerState: WorkerState, task: Promise<T> }): Promise<T> {
    return new Promise<T>((resolve, reject) => {
      function aborted(): void {
        reject(workerState.lifetime.signal.reason);
      }
      workerState.lifetime.signal.addEventListener('abort', aborted, { once: true });
      if (workerState.lifetime.signal.aborted) {
        aborted();
      }
      void task.then(resolve, reject).finally(() => workerState.lifetime.signal.removeEventListener('abort', aborted));
    });
  }
  async function bounded({ workerState, task }: { workerState: WorkerState, task: Promise<unknown> }): Promise<void> {
    const timer = setTimeout(() => retire({ workerState, failure: undefined }), 3000);
    try {
      await operation({ workerState, task });
    } finally {
      clearTimeout(timer);
    }
  }
  async function release({ unload }: { unload: boolean }): Promise<void> {
    const previous = target;
    if (previous === undefined) {
      return;
    }
    try {
      if (unload || previous.isolated) {
        previous.cancel();
        await bounded({ workerState: previous, task: previous.remote.releaseModel() });
      }
    } finally {
      // model_free cannot shrink an already-grown Wasm memory.
      retire({ workerState: previous, failure: undefined });
    }
  }
  const operations: SpeechRecognitionClient = {
    capability: { kind: 'available' },
    getState: () => state,
    async loadModel({ file, investigation }) {
      if (disposed) {
        throw speechError({ code: 'invalid_state', message: 'Recognition client is disposed' });
      }
      const ownGeneration = ++generation;
      try {
        await release({ unload: false });
      } catch { /* The previous transport was closed. */ }
      if (disposed || ownGeneration !== generation) {
        throw speechError({ code: 'invalid_state', message: 'Recognition model load was superseded' });
      }
      loadingModelGeneration = ownGeneration;
      state = { ...initialSpeechRecognitionState(), phase: 'loading_model', loadProgress: { stage: 'preparing_runtime' } };
      resource.refresh();
      notify();
      let workerState: WorkerState | undefined;
      try {
        const transport = await openSpeechHostedTransport<SpeechRecognitionWorker>({
          dedicated() {
            const worker = new Worker(new URL('./entry.ts', import.meta.url), { type: 'module', name: 'speech-recognition' });
            return createDedicatedSpeechTransport<SpeechRecognitionWorker>({
              worker,
              wrap: () => wrapWorkerRemote<SpeechRecognitionWorker>({ endpoint: worker }),
              cancel: () => postWorkerNotification({ endpoint: worker, schema: recognitionCancelSchema, value: { type: 'naidan_recognition_cancel_v1' } }),
            });
          },
          shared: () => openSharedSpeechRecognitionTransport({ isolated: investigation !== undefined }),
        });
        if (disposed || ownGeneration !== generation) {
          transport.close();
          throw speechError({ code: 'invalid_state', message: 'Recognition model load was superseded' });
        }
        const current: WorkerState = { ...transport, file, modelGeneration: ownGeneration, lifetime: new AbortController(), unsubscribe: [] };
        workerState = current;
        target = current;
        recordSpeechWorkerTransport({ investigation, observer: observers.onInvestigation, transport: current });

        if (current.resourceControl !== undefined) {
          current.unsubscribe.push(current.resourceControl.subscribe({ listener: resource.refresh }));
        } else {
          current.unsubscribe.push(subscribeWorkerNotifications({
            endpoint: current.endpoint,
            schema: speechBuffersEnvelopeSchema,
            listener({ value }) {
              if (target === current) {
                current.buffers = value.buffers;
                resource.refresh();
              }
            },
          }));
        }
        current.unsubscribe.push(subscribeWorkerNotifications({
          endpoint: current.endpoint,
          schema: recognitionLoadProgressSchema,
          listener({ value }) {
            if (target === current && state.phase === 'loading_model') {
              state = { ...state, loadProgress: value.progress };
              notify();
            }
          },
        }));
        current.unsubscribe.push(subscribeWorkerNotifications({
          endpoint: current.endpoint,
          schema: recognitionProgressSchema,
          listener({ value }) {
            if (target === current && state.phase === 'recognizing') {
              state = { ...state, progress: value.progress };
              notify();
            }
          },
        }));
        const crashed = () => retire({ workerState: current, failure: { code: 'runtime_failed', message: 'Recognition Worker failed', nativeStatus: undefined, nativeInput: undefined } });
        current.unsubscribe.push(current.subscribeFailure({ listener: crashed }));
        const unobserve = investigation === undefined ? undefined : observeInvestigation({ current });
        const loading = operation<Awaited<ReturnType<SpeechRecognitionWorker['loadModel']>>>({ workerState: current, task: current.remote.loadModel({ file, artifact, baseUrl: new URL(import.meta.env.BASE_URL, location.href).href, ...(investigation === undefined ? {} : { investigation }) }) });
        active = loading;
        let wire: Awaited<ReturnType<SpeechRecognitionWorker['loadModel']>>;
        try {
          wire = await loading;
        } finally {
          unobserve?.();
        }
        const result = recognitionLoadResultSchema.parse(wire);
        switch (result.kind) {
        case 'failed': throw new SpeechRuntimeError({ details: { ...result.failure, nativeStatus: result.failure.nativeStatus, nativeInput: result.failure.nativeInput } });
        case 'loaded': break;
        default: {
          const exhaustive: never = result;
          throw new Error(String(exhaustive));
        }
        }
        if (disposed || ownGeneration !== generation || target !== current) {
          throw speechError({ code: 'invalid_state', message: 'Recognition model load was superseded' });
        }
        if (result.wasmCapacityBytes !== undefined) {
          current.wasmCapacityBytes = result.wasmCapacityBytes;
        }
        state = { ...state, phase: 'ready', model: result.model, loadProgress: undefined, failure: undefined };
        notify();
      } catch (error) {
        if (ownGeneration === generation && !disposed) {
          const failure = speechFailure({ error });
          retire({ workerState, failure });
          state = { ...initialSpeechRecognitionState(), phase: 'failed', failure };
          notify();
        }
        throw error;
      } finally {
        if (ownGeneration === generation) {
          active = undefined;
        }
      }
    },
    async transcribe({ samples, sampleRate, language, investigation }) {
      const reload = releasedSelection?.file ?? (target?.resourceControl?.needsReload() ? target.file : undefined);
      if (reload !== undefined) {
        await client.loadModel({ file: reload, ...(investigation === undefined ? {} : { investigation }) });
      }
      if (target !== undefined && !disposed && state.phase === 'ready' && active === undefined && speechTransportNeedsRebind({ transport: target, investigation })) {
        await client.loadModel({ file: target.file, ...(investigation === undefined ? {} : { investigation }) });
      }
      const current = target;
      if (disposed || current === undefined || state.phase !== 'ready' || active !== undefined) {
        throw speechError({ code: 'invalid_state', message: 'Recognition model is not ready' });
      }
      state = { ...state, phase: 'recognizing', progress: undefined, failure: undefined };
      notify();
      recordSpeechWorkerTransport({ investigation, observer: observers.onInvestigation, transport: current });
      const unobserve = investigation === undefined ? undefined : observeInvestigation({ current });
      let recognizing: Promise<Awaited<ReturnType<SpeechRecognitionWorker['transcribe']>>> | undefined;
      try {
        const value = { samples, sampleRate, language, ...(investigation === undefined ? {} : { investigation }) };
        const request = current.shared ? value : workerTransfer({ value, transferables: [samples.buffer] });
        recognizing = operation<Awaited<ReturnType<SpeechRecognitionWorker['transcribe']>>>({ workerState: current, task: current.remote.transcribe(request) });
        active = recognizing;
        const result = recognitionTranscribeResultSchema.parse(await recognizing);
        switch (result.kind) {
        case 'failed': throw new SpeechRuntimeError({ details: { ...result.failure, nativeStatus: result.failure.nativeStatus, nativeInput: result.failure.nativeInput } });
        case 'recognized': break;
        default: {
          const exhaustive: never = result;
          throw new Error(String(exhaustive));
        }
        }
        if (target === current) {
          if (result.wasmCapacityBytes !== undefined) {
            current.wasmCapacityBytes = result.wasmCapacityBytes;
          }
          state = { ...state, phase: 'ready', progress: undefined };
          notify();
        }
        return result.result;
      } catch (error) {
        if (target === current) {
          const failure = speechFailure({ error });
          if (current.shared && failure.code === 'invalid_state') {
            // Contention is scoped to this call. The same model can be used
            // when the role becomes idle, without another load or handshake.
            state = { ...state, phase: 'ready', progress: undefined, failure: undefined };
            notify();
          } else {
            retire({ workerState: current, failure });
          }
        }
        throw error;
      } finally {
        unobserve?.();
        if (active === recognizing) {
          active = undefined;
        }
      }
    },
    async cancel() {
      const current = target;
      switch (state.phase) {
      case 'loading_model':
        // Supersede a connection handshake as well as an admitted model load.
        generation++;
        retire({ workerState: current, failure: undefined });
        if (current === undefined) {
          state = initialSpeechRecognitionState();
          notify();
        }
        return;
      case 'unloaded': case 'ready': case 'recognizing': case 'cancelling': case 'failed': case 'disposed': break;
      default: {
        const exhaustive: never = state.phase;
        throw new Error(String(exhaustive));
      }
      }
      if (current === undefined || active === undefined) {
        return;
      }
      state = { ...state, phase: 'cancelling' };
      notify();
      current.cancel();
      try {
        await bounded({ workerState: current, task: active });
      } catch { /* Caller observes the operation result. */ }
    },
    async releaseModel() {
      generation++;
      if (target === undefined && !disposed) {
        state = initialSpeechRecognitionState();
        notify();
        return;
      }
      await release({ unload: true });
    },
    async dispose() {
      disposed = true;
      generation++;
      try {
        await release({ unload: false });
      } finally {
        state = { ...initialSpeechRecognitionState(), phase: 'disposed' };
        notify();
      }
    },
  };
  const client: SpeechRecognitionClient = {
    ...operations,
    loadModel: ({ ...input }) => resource.run({
      operation: () => {
        releasedSelection = undefined;
        return operations.loadModel(input);
      },
    }),
    transcribe: ({ ...input }) => resource.run({ operation: () => operations.transcribe(input) }),
    cancel: () => resource.run({ operation: operations.cancel }),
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
