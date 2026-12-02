import { getBrowserInferenceWorkerActualMode, getBrowserInferenceWorkerMode, setBrowserInferenceWorkerActualMode, setBrowserInferenceWorkerAvailability } from '@/logic/browser-inference-worker-config';
import { openSharedWorkerConnection, SharedWorkerConnectionError, sharedWorkerStartupTimeoutMs, type SharedWorkerConnection } from '@/utils/shared-worker-connection';
import { postWorkerNotification, releaseWorkerRemote, subscribeWorkerNotifications, workerTransfer, type WorkerRemote } from '@/utils/worker-transport';
import { storedSpeechModelSource } from '@/features/speech-cpp-browser/model-source';
import { speechError, SpeechRuntimeError } from '@/features/speech-cpp-browser/types';
import type { SpeechRecognitionWorker } from '@/features/speech-cpp-browser/recognition/worker/protocol';
import type { SpeechWorker } from './protocol';
import { sharedDialogueLoadResultSchema, sharedDialogueStartResultSchema, sharedRecognitionLoadResultSchema, sharedSpeechCancelSchema, sharedSpeechInvalidatedSchema, sharedSpeechWorkerEngine, type SharedDialogueWorker, type SharedRecognitionWorker, type SharedSpeechWorkerRole } from './shared-protocol';
import type { SpeechInvestigationContext } from './investigation-context';
import type { SpeechInvestigationWireObserver } from './investigation-protocol';

export type SpeechWorkerTransport<Api> = {
  endpoint: Worker | MessagePort;
  remote: Api;
  shared: boolean;
  isolated: boolean;
  fallbackReason: ActiveMode['reason'];
  close(): void;
  cancel(): void;
  subscribeFailure({ listener }: { listener: () => void }): () => void;
};

export function createDedicatedSpeechTransport<Api>({ worker, wrap, cancel }: { worker: Worker, wrap: () => WorkerRemote<Api>, cancel: () => void }): SpeechWorkerTransport<Api> {
  try {
    const remote = wrap();
    return {
      endpoint: worker,
      remote: remote as Api,
      shared: false,
      isolated: true,
      fallbackReason: undefined,
      cancel,
      close() {
        try {
          void Promise.resolve(releaseWorkerRemote({ remote })).catch(() => undefined);
        } catch { /* Physical termination always follows. */ }
        worker.terminate();
      },
      subscribeFailure({ listener }) {
        worker.addEventListener('error', listener);
        worker.addEventListener('messageerror', listener);
        return () => {
          worker.removeEventListener('error', listener);
          worker.removeEventListener('messageerror', listener);
        };
      },
    };
  } catch (error) {
    worker.terminate();
    throw error;
  }
}

type ActiveMode = { mode: 'dedicated' | 'shared', reason: 'startup-failed' | 'missing-api' | undefined };
export type BoundSpeechWorkerTransport<Api> = SpeechWorkerTransport<Api> & { requestedMode: ActiveMode['mode'] };

function reportActiveTransport<Api>({ transport, current, requestedMode }: { transport: SpeechWorkerTransport<Api>, current: ActiveMode, requestedMode: ActiveMode['mode'] }): BoundSpeechWorkerTransport<Api> {
  let closed = false;
  setBrowserInferenceWorkerActualMode({ engine: sharedSpeechWorkerEngine, ...current, owner: transport });
  return {
    ...transport,
    requestedMode,
    fallbackReason: current.reason,
    close() {
      if (closed) {
        return;
      }
      closed = true;
      try {
        setBrowserInferenceWorkerActualMode({ engine: sharedSpeechWorkerEngine, mode: undefined, reason: undefined, owner: transport });
      } finally {
        transport.close();
      }
    },
  };
}

export async function openSpeechHostedTransport<Api>({ dedicated, shared }: { dedicated: () => SpeechWorkerTransport<Api>, shared: () => Promise<SpeechWorkerTransport<Api>> }): Promise<BoundSpeechWorkerTransport<Api>> {
  const mode = getBrowserInferenceWorkerMode({ engine: sharedSpeechWorkerEngine });
  switch (mode) {
  case 'dedicated': return reportActiveTransport({ transport: dedicated(), current: { mode, reason: undefined }, requestedMode: mode });
  case 'shared': {
    let reason: Exclude<ActiveMode['reason'], undefined>;
    if (typeof SharedWorker !== 'function') {
      reason = 'missing-api';
    } else {
      try {
        const transport = await shared();
        setBrowserInferenceWorkerAvailability({ engine: sharedSpeechWorkerEngine, availability: { status: 'available' } });
        return reportActiveTransport({ transport, current: { mode: 'shared', reason: undefined }, requestedMode: mode });
      } catch (error) {
        if (error instanceof SharedWorkerConnectionError && (error.reason === 'closed' || error.reason === 'startup-timeout')) {
          throw error;
        }
        reason = 'startup-failed';
      }
    }
    const actualMode = getBrowserInferenceWorkerActualMode({ engine: sharedSpeechWorkerEngine })?.mode;
    switch (actualMode) {
    case 'dedicated': case undefined:
      setBrowserInferenceWorkerAvailability({ engine: sharedSpeechWorkerEngine, availability: { status: 'unavailable', reason } });
      break;
    case 'shared': case 'mixed': break;
    default: {
      const exhaustive: never = actualMode;
      throw new Error(String(exhaustive));
    }
    }
    return reportActiveTransport({ transport: dedicated(), current: { mode: 'dedicated', reason }, requestedMode: mode });
  }
  default: {
    const exhaustive: never = mode;
    throw new Error(String(exhaustive));
  }
  }
}

export function speechTransportNeedsRebind({ transport, investigation }: {
  transport: Pick<BoundSpeechWorkerTransport<unknown>, 'requestedMode' | 'shared' | 'isolated'>,
  investigation: SpeechInvestigationContext | undefined,
}): boolean {
  return transport.requestedMode !== getBrowserInferenceWorkerMode({ engine: sharedSpeechWorkerEngine })
    || transport.shared && transport.isolated !== (investigation !== undefined);
}

function createSpeechSharedWorker({ role, isolated }: { role: SharedSpeechWorkerRole, isolated: boolean }) {
  const basePath = new URL(import.meta.env.BASE_URL, document.baseURI).pathname;
  const scope = isolated ? `:investigation:${crypto.randomUUID()}` : '';
  const name = 'naidan-speech-cpp-browser:' + __PWA_BUILD_ID__ + ':' + basePath + scope;
  const worker = new SharedWorker(new URL('./shared-entry.ts', import.meta.url), { type: 'module', name });
  return { worker, engine: sharedSpeechWorkerEngine, role, buildId: __PWA_BUILD_ID__, startupTimeoutMs: sharedWorkerStartupTimeoutMs };
}

export function recordSpeechWorkerTransport({ investigation, observer, transport }: {
  investigation: SpeechInvestigationContext | undefined, observer: SpeechInvestigationWireObserver | undefined,
  transport: Pick<SpeechWorkerTransport<unknown>, 'shared' | 'isolated' | 'fallbackReason'>,
}): void {
  if (investigation !== undefined && observer !== undefined) {
    try {
      observer({
        context: investigation,
        event: {
          kind: 'stage',
          stage: 'worker_transport',
          state: 'completed',
          durationMilliseconds: undefined,
          heapBytes: undefined,
          details: { workerKind: transport.shared ? 'shared' : 'dedicated', isolated: transport.isolated, fallbackReason: transport.fallbackReason },
        },
      });
    } catch { /* Observational only. */ }
  }
}

function createSharedSpeechBinding<Api>({ connection }: { connection: SharedWorkerConnection<Api> }) {
  let modelGeneration: number | undefined;
  let invalidatedGeneration = 0;
  const unsubscribe = subscribeWorkerNotifications({
    endpoint: connection.endpoint,
    schema: sharedSpeechInvalidatedSchema,
    listener({ value }) {
      invalidatedGeneration = Math.max(invalidatedGeneration, value.modelGeneration);
      if (modelGeneration !== undefined && modelGeneration <= invalidatedGeneration) {
        connection.close();
      }
    },
  });
  connection.signal.addEventListener('abort', unsubscribe, { once: true });
  return {
    endpoint: connection.endpoint,
    shared: true as const,
    fallbackReason: undefined,
    close: connection.close,
    generation() {
      if (modelGeneration === undefined) {
        throw speechError({ code: 'invalid_state', message: 'Speech model is not activated' });
      }
      return modelGeneration;
    },
    setGeneration({ generation }: { generation: number }) {
      if (generation <= invalidatedGeneration) {
        connection.close();
        throw speechError({ code: 'invalid_state', message: 'Speech model activation has expired' });
      }
      modelGeneration = generation;
    },
    cancel() {
      if (modelGeneration !== undefined) {
        postWorkerNotification({ endpoint: connection.endpoint, schema: sharedSpeechCancelSchema, value: { type: 'naidan_shared_speech_cancel_v1', modelGeneration } });
      }
    },
    subscribeFailure({ listener }: { listener: () => void }) {
      connection.signal.addEventListener('abort', listener, { once: true });
      if (connection.signal.aborted) {
        listener();
      }
      return () => connection.signal.removeEventListener('abort', listener);
    },
  };
}

export async function openSharedSpeechDialogueTransport({ isolated }: { isolated: boolean }): Promise<SpeechWorkerTransport<SpeechWorker>> {
  const connection = await openSharedWorkerConnection<SharedDialogueWorker>(createSpeechSharedWorker({ role: 'dialogue', isolated }));
  const binding = createSharedSpeechBinding({ connection });
  return {
    ...binding,
    isolated,
    remote: {
      async loadModel({ ...input }) {
        const request = { ...input, source: storedSpeechModelSource({ file: input.file }) };
        const value = await connection.call<Awaited<ReturnType<SharedDialogueWorker['loadModel']>>>({ operation: ({ remote }) => remote.loadModel({ request }) });
        const result = sharedDialogueLoadResultSchema.parse(value);
        switch (result.kind) {
        case 'loaded':
          binding.setGeneration({ generation: result.modelGeneration });
          return;
        case 'failed': {
          const { code, message, nativeStatus, nativeInput } = result.failure;
          throw new SpeechRuntimeError({ details: { code, message, nativeStatus, nativeInput } });
        }
        default: {
          const exhaustive: never = result;
          throw new Error(String(exhaustive));
        }
        }
      },
      async start({ ...request }) {
        const value = await connection.call<Awaited<ReturnType<SharedDialogueWorker['start']>>>({ operation: ({ remote }) => remote.start({ request, modelGeneration: binding.generation() }) });
        const result = sharedDialogueStartResultSchema.parse(value);
        switch (result.kind) {
        case 'started': return;
        case 'failed': {
          const { code, message, nativeStatus, nativeInput } = result.failure;
          throw new SpeechRuntimeError({ details: { code, message, nativeStatus, nativeInput } });
        }
        default: {
          const exhaustive: never = result;
          throw new Error(String(exhaustive));
        }
        }
      },
      async push({ ...request }) {
        await connection.call({ operation: ({ remote }) => remote.push({ request, modelGeneration: binding.generation() }) });
      },
      async stop({ ...request }) {
        await connection.call({ operation: ({ remote }) => remote.stop({ request, modelGeneration: binding.generation() }) });
      },
      cancel: binding.cancel,
      async releaseModel() {
        await connection.call({ operation: ({ remote }) => remote.releaseModel({ modelGeneration: binding.generation() }) });
      },
    },
  };
}

export async function openSharedSpeechRecognitionTransport({ isolated }: { isolated: boolean }): Promise<SpeechWorkerTransport<SpeechRecognitionWorker>> {
  const connection = await openSharedWorkerConnection<SharedRecognitionWorker>(createSpeechSharedWorker({ role: 'recognition', isolated }));
  const binding = createSharedSpeechBinding({ connection });
  return {
    ...binding,
    isolated,
    remote: {
      async loadModel({ ...input }) {
        const request = { ...input, source: storedSpeechModelSource({ file: input.file }) };
        const value = await connection.call<Awaited<ReturnType<SharedRecognitionWorker['loadModel']>>>({ operation: ({ remote }) => remote.loadModel({ request }) });
        const result = sharedRecognitionLoadResultSchema.parse(value);
        switch (result.kind) {
        case 'loaded':
          binding.setGeneration({ generation: result.modelGeneration });
          return { kind: 'loaded', model: result.model };
        case 'failed': {
          const { code, message, nativeStatus, nativeInput } = result.failure;
          return { kind: 'failed', failure: { code, message, nativeStatus, nativeInput } };
        }
        default: {
          const exhaustive: never = result;
          throw new Error(String(exhaustive));
        }
        }
      },
      async transcribe({ ...request }) {
        const value = workerTransfer({ value: { request, modelGeneration: binding.generation() }, transferables: [request.samples.buffer] });
        return connection.call<Awaited<ReturnType<SpeechRecognitionWorker['transcribe']>>>({ operation: ({ remote }) => remote.transcribe(value) });
      },
      async releaseModel() {
        await connection.call({ operation: ({ remote }) => remote.releaseModel({ modelGeneration: binding.generation() }) });
      },
    },
  };
}

export const TEST_ONLY = {
};
