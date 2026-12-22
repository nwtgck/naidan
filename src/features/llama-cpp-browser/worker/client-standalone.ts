import { registerInferenceWorker } from '@/logic/browser-inference-worker-lifetime';
import { verifySharedStorage } from '@/features/llama-cpp-browser/runtime/shared-storage-probe';
import { createStandaloneWorker } from 'virtual:file-protocol-standalone/worker/llama-cpp-browser';
import { createStandaloneWorkerSession, disposeStandaloneWorkerSession, STANDALONE_WORKER_CLEANUP_TIMEOUT_MS } from '@/features/file-protocol-standalone/worker/standalone-worker-session';
import { logFailure } from '@/features/llama-cpp-browser/debug-log';
import { LlamaCppBrowserError } from '@/features/llama-cpp-browser/types';
import { parseRuntimeOptions } from '@/features/llama-cpp-browser/runtime/profile-policy-standalone';
import { createLlamaCppWorkerSessionClient } from './client-session';
import type { LlamaCppWorkerApi, LlamaCppWorkerClient, LlamaCppWorkerRoute } from './types';

export function createLlamaCppWorkerClient({ route }: { route?: LlamaCppWorkerRoute } = {}): LlamaCppWorkerClient {
  let disposed = false;
  const disposeListeners = new Set<() => void>();
  const modelResourceListeners = new Set<() => void>();
  let client: LlamaCppWorkerClient | undefined;
  let starting: Promise<LlamaCppWorkerClient> | undefined;
  let startupFailure: LlamaCppBrowserError | undefined;
  const lifetime = new AbortController();
  let disposal: Promise<void> | undefined;
  const dispose = (): Promise<void> => {
    if (disposal) {
      return disposal;
    }
    const completion = Promise.withResolvers<void>();
    disposal = completion.promise;
    disposed = true;
    lifetime.abort();
    // A factory already in flight may materialize after cancellation. Its start
    // path disposes that late Worker before rejecting; include it in retirement.
    void Promise.resolve(client ? client.dispose() : starting?.then(ready => ready.dispose(), () => {}))
      .catch(error => logFailure({ stage: 'cleanup', error })).finally(completion.resolve);
    for (const listener of disposeListeners) {
      try {
        listener();
      } catch { /* Disposal observers cannot interrupt cleanup. */ }
    }
    disposeListeners.clear();
    modelResourceListeners.clear();
    return disposal;
  };
  const start = async (): Promise<LlamaCppWorkerClient> => {
    if (typeof Worker === 'undefined') {
      throw new LlamaCppBrowserError({ code: 'unavailable' });
    }
    const session = await createStandaloneWorkerSession<LlamaCppWorkerApi>({ createWorker: createStandaloneWorker });
    const ready = createLlamaCppWorkerSessionClient({
      ...session,
      residency: route?.residency,
      getAssetBaseURL: () => undefined,
      disposeTransport({ active }) {
        return disposeStandaloneWorkerSession({
          session,
          // Busy native work cannot service another request. The transport
          // release is bounded even when the worker is no longer responding.
          beforeRelease: active ? undefined : () => session.remote.release(),
          cleanupTimeoutMs: STANDALONE_WORKER_CLEANUP_TIMEOUT_MS,
        }).catch(error => logFailure({ stage: 'cleanup', error }));
      },
    });
    if (disposed) {
      await ready.dispose();
      throw new LlamaCppBrowserError({ code: 'worker-failed' });
    }
    client = ready;
    ready.subscribeModelResources?.({
      listener: () => {
        for (const listener of modelResourceListeners) {
          listener();
        }
      },
    });
    ready.subscribeDisposed({ listener: dispose });
    ready.subscribeDisposed({ listener: registerInferenceWorker({ engine: 'llamaCppBrowser', stop: dispose }) });
    await verifySharedStorage({ verify: ({ probeId }) => session.remote.verifyStorage({ probeId }), signal: lifetime.signal });
    if (route && (route.residency !== 'single' || route.fileAccess !== 'default')) {
      lifetime.signal.throwIfAborted();
      await session.remote.configureResidency({ mode: route.residency, fileAccess: route.fileAccess });
      lifetime.signal.throwIfAborted();
    }
    return ready;
  };
  const getClient = async ({ signal }: { signal: AbortSignal | undefined }): Promise<LlamaCppWorkerClient> => {
    if (signal?.aborted) {
      throw new LlamaCppBrowserError({ code: 'aborted' });
    }
    if (disposed) {
      throw new LlamaCppBrowserError({ code: 'worker-failed' });
    }
    starting ??= start().catch(error => {
      startupFailure = error instanceof LlamaCppBrowserError ? error : new LlamaCppBrowserError({ code: 'worker-failed' });
      dispose();
      logFailure({ stage: 'worker-error', error });
      throw startupFailure;
    });
    let rejectWaiting: ReturnType<typeof Promise.withResolvers<never>>['reject'] | undefined;
    const reject = (): void => rejectWaiting?.(signal?.aborted
      ? new LlamaCppBrowserError({ code: 'aborted' })
      : startupFailure ?? new LlamaCppBrowserError({ code: 'worker-failed' }));
    const abort = (): void => {
      dispose();
      reject();
    };
    signal?.addEventListener('abort', abort, { once: true });
    lifetime.signal.addEventListener('abort', reject, { once: true });
    try {
      return await Promise.race([starting, new Promise<never>((_resolve, rejectPromise) => {
        rejectWaiting = rejectPromise;
        if (disposed || signal?.aborted) {
          reject();
        }
      })]);
    } finally {
      signal?.removeEventListener('abort', abort);
      lifetime.signal.removeEventListener('abort', reject);
    }
  };
  return {
    live: async ({ request, onEvent, onProgress, signal }) => (await getClient({ signal })).live({ request, onEvent, onProgress, signal }),
    interruptLive: async ({ sessionId, turnId }) => (await getClient({ signal: undefined })).interruptLive({ sessionId, turnId }),
    subscribeDisposed({ listener }) {
      if (disposed) {
        listener();
        return () => {};
      }
      disposeListeners.add(listener);
      return () => {
        disposeListeners.delete(listener);
      };
    },
    probeProfiles: async ({ signal }) => (await getClient({ signal })).probeProfiles({ signal }),
    inspectRuntimeMemory: async () => client?.inspectRuntimeMemory?.(),
    releaseLoadedModel: async ({ modelId }) => (await client?.releaseLoadedModel?.({ modelId })) ?? 'idle',
    getLoadedModels: () => client?.getLoadedModels?.(),
    getModelActivity: () => client?.getModelActivity?.(),
    subscribeModelResources({ listener }) {
      modelResourceListeners.add(listener);
    },
    listModelEntries: async ({ signal }) => (await getClient({ signal })).listModelEntries({ signal }),
    importModel: async ({ file, onProgress, signal }) => (await getClient({ signal })).importModel({ file, onProgress, signal }),
    importDirectory: async ({ directory, onProgress, signal }) => (await getClient({ signal })).importDirectory({ directory, onProgress, signal }),
    removeModel: async ({ plan, signal }) => (await getClient({ signal })).removeModel({ plan, signal }),
    prepareModel: async ({ request, onProgress, signal }) => {
      parseRuntimeOptions({ options: request.options });
      return (await getClient({ signal })).prepareModel({ request, onProgress, signal });
    },
    releaseRuntime: async ({ signal }) => (await getClient({ signal })).releaseRuntime({ signal }),
    generate: async ({ request, onEvent, onProgress, onSummary, onMemoryDiagnostics, signal }) => {
      parseRuntimeOptions({ options: request.options });
      return (await getClient({ signal })).generate({ request, onEvent, onProgress, onSummary, onMemoryDiagnostics, signal });
    },
    generateAudio: async ({ request, onProgress, cancellationSignal, completionSignal, preview }) => {
      parseRuntimeOptions({ options: request.options });
      return (await getClient({ signal: cancellationSignal })).generateAudio({ request, onProgress, cancellationSignal, completionSignal, preview });
    },
    canReuse: () => !disposed && (client?.canReuse() ?? true),
    dispose,
  };
}

export async function confirmMeasurementWorkerRelease({ signal }: { signal: AbortSignal | undefined }): Promise<void> {
  signal?.throwIfAborted();
}

export const TEST_ONLY = {
};
