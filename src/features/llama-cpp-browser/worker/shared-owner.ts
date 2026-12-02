import { z } from 'zod';
import { errorCode, LlamaCppBrowserError } from '@/features/llama-cpp-browser/types';
import { isLiveCloseCommand } from '@/features/llama-cpp-browser/live-types';
import { memoryDiagnosticSchema } from '@/features/llama-cpp-browser/memory-diagnostics';
import { subscribeMemoryDiagnostics } from '@/features/llama-cpp-browser/runtime/memory-diagnostics';
import { probeRuntimeProfilesWithStorage } from '@/features/llama-cpp-browser/runtime/detect-profile';
import type { ProfileCapabilities } from '@/features/llama-cpp-browser/runtime/profile-capabilities';
import { postWorkerNotification, type WorkerServerApi } from '@/utils/worker-transport';
import type { SharedWorkerServerConnection } from '@/utils/shared-worker-connection';
import { liveRequestSchema } from './live-protocol';
import type { WorkerResolvedModel } from './model-transport-schema';
import type { LlamaCppWorkerApi } from './types';

export interface LlamaCppSharedWorkerApi extends LlamaCppWorkerApi {
  probeSnapshot({ file }: { file: File }): Promise<ProfileCapabilities>;
}

const acknowledgementTimeoutMs = 30_000;
const snapshotProbeSchema = z.strictObject({ file: z.instanceof(File).refine(file => file.size === 1) });
const liveCallSchema = z.strictObject({
  request: liveRequestSchema,
  generationId: z.number().int().positive().max(Number.MAX_SAFE_INTEGER),
});

declare const FileReaderSync: { new(): {
  // eslint-disable-next-line local-rules-named-args/require-named-args -- Browser FileReaderSync signature.
  readAsArrayBuffer(blob: Blob): ArrayBuffer,
} };

async function acknowledge({ deliver, connection }: {
  deliver: () => void | Promise<void>,
  connection: SharedWorkerServerConnection,
}): Promise<void> {
  connection.signal.throwIfAborted();
  const pending = Promise.withResolvers<void>();
  const abort = () => pending.reject(connection.signal.reason);
  connection.signal.addEventListener('abort', abort, { once: true });
  const timer = setTimeout(() => connection.revoke({ reason: 'lease-expired' }), acknowledgementTimeoutMs);
  try {
    void Promise.resolve(deliver()).then(pending.resolve, pending.reject);
    await pending.promise;
  } finally {
    clearTimeout(timer);
    connection.signal.removeEventListener('abort', abort);
  }
}

function forwardCallback<T>({ callback, connection }: {
  // eslint-disable-next-line local-rules-named-args/require-named-args -- Mirrors the top-level, positional Comlink callback sent by the client.
  callback: (value: T) => void | Promise<void>,
  connection: SharedWorkerServerConnection,
}) {
  // eslint-disable-next-line local-rules-named-args/require-named-args -- Supplies the same positional Comlink callback to the existing Worker RPC.
  return (value: T) => acknowledge({ deliver: () => callback(value), connection });
}

export function createSharedLlamaOwner({ api, retire, releaseTemporarySourceScope }: {
  api: WorkerServerApi<LlamaCppWorkerApi>,
  retire: () => void,
  releaseTemporarySourceScope: ({ sourceScopeId }: { sourceScopeId: string }) => Promise<void>,
}) {
  let active: { connection: SharedWorkerServerConnection, generationId: number } | undefined;
  let live: { connection: SharedWorkerServerConnection, sessionId: string } | undefined;
  let closingLive: Promise<void> | undefined;
  let releasing: Promise<void> | undefined;
  let runtimeUsed = false;
  let retired = false;
  const connections = new Set<SharedWorkerServerConnection>();
  const temporarySources = new Set<string>();
  const detachedTemporarySources = new Set<string>();
  let profileProbe: Promise<ProfileCapabilities> | undefined;
  let assetBaseURL: string | undefined;
  subscribeMemoryDiagnostics({
    listener: ({ diagnostic }) => {
      if (active !== undefined && !active.connection.signal.aborted) {
        postWorkerNotification({ endpoint: active.connection.endpoint, schema: memoryDiagnosticSchema, value: diagnostic });
      }
    },
  });

  function retireRuntime(): void {
    if (!retired) {
      retired = true;
      live = undefined;
      // Let the operation's terminal reply post before its ports are closed.
      setTimeout(retire, 0);
    }
  }

  function releaseRuntime(): Promise<void> {
    runtimeUsed = false;
    temporarySources.clear();
    detachedTemporarySources.clear();
    releasing = api.release().catch(error => {
      retireRuntime();
      throw error;
    }).finally(() => {
      releasing = undefined;
    });
    return releasing;
  }

  function releaseUnusedRuntime(): void {
    if (!runtimeUsed || retired || active || live || closingLive || releasing) {
      return;
    }
    if (connections.size === 0) {
      void releaseRuntime().catch(() => {});
      return;
    }
    if (detachedTemporarySources.size > 0) {
      const releaseDetached = async () => {
        for (const sourceScopeId of detachedTemporarySources) {
          detachedTemporarySources.delete(sourceScopeId);
          await releaseTemporarySourceScope({ sourceScopeId });
        }
      };
      releasing = releaseDetached().catch(retireRuntime).finally(() => {
        releasing = undefined;
        releaseUnusedRuntime();
      });
    }
  }

  function checkSourceScope({ model, connection }: { model: WorkerResolvedModel, connection: SharedWorkerServerConnection }): void {
    for (const entry of model.directory.files) {
      switch (entry.storageKind) {
      case 'temp':
        if (!('sourceScopeId' in entry) || entry.sourceScopeId !== connection.connectionId) {
          throw new LlamaCppBrowserError({ code: 'unavailable' });
        }
        temporarySources.add(connection.connectionId);
        break;
      case 'opfs': case 'host': break;
      default: {
        const exhaustive: never = entry;
        throw new Error(String(exhaustive));
      }
      }
    }
  }

  function closeAbandonedLive(): void {
    const abandoned = live;
    if (!abandoned || active || closingLive || !abandoned.connection.signal.aborted) {
      return;
    }
    live = undefined;
    closingLive = api.live({
      request: { type: 'command', sessionId: abandoned.sessionId, command: { type: 'close' } },
      generationId: Number.MAX_SAFE_INTEGER,
    }, async () => {}, () => {}).then(() => {}, retireRuntime).finally(() => {
      closingLive = undefined;
      releaseUnusedRuntime();
    });
  }

  async function disconnectAbsentOwners({ owners }: { owners: SharedWorkerServerConnection[] }): Promise<void> {
    await Promise.all(owners.map(async owner => {
      if (!await owner.isOwnerAlive()) {
        owner.revoke({ reason: 'lease-expired' });
      }
    }));
  }

  async function waitForCleanup(): Promise<void> {
    let pending = closingLive ?? releasing;
    while (pending) {
      await pending;
      pending = closingLive ?? releasing;
    }
  }

  function checkAssetBase({ url }: { url: string | undefined }): void {
    if (!url || new URL(url).origin !== globalThis.location.origin || (assetBaseURL !== undefined && assetBaseURL !== url)) {
      throw new LlamaCppBrowserError({ code: 'unavailable' });
    }
    assetBaseURL = url;
  }

  async function run<T>({ connection, generationId, sessionId, operation }: {
    connection: SharedWorkerServerConnection,
    generationId: number,
    sessionId: string | undefined,
    operation: () => Promise<T>,
  }): Promise<T> {
    connection.signal.throwIfAborted();
    if (!active && (live || temporarySources.size > 0)) {
      const owners = [...connections].filter(other => other !== connection &&
        (other === live?.connection || temporarySources.has(other.connectionId)));
      if (owners.length > 0) {
        await disconnectAbsentOwners({ owners });
      }
    }
    closeAbandonedLive();
    if (closingLive || releasing) {
      await waitForCleanup();
    }
    connection.signal.throwIfAborted();
    if (retired) {
      throw new LlamaCppBrowserError({ code: 'worker-failed' });
    }
    if (active || closingLive || releasing || (live && (live.connection !== connection || live.sessionId !== sessionId))) {
      throw new LlamaCppBrowserError({ code: 'busy' });
    }
    active = { connection, generationId };
    runtimeUsed = true;
    try {
      return await operation();
    } catch (error) {
      if (errorCode({ error }) === 'runtime-error' && error instanceof LlamaCppBrowserError) {
        // A native/runtime failure may have invalidated the GPU device. The
        // shared realm survives one tab's disposal, so the owner must retire it.
        retireRuntime();
      }
      throw error;
    } finally {
      active = undefined;
      closeAbandonedLive();
      releaseUnusedRuntime();
    }
  }

  function forConnection({ connection }: { connection: SharedWorkerServerConnection }): WorkerServerApi<LlamaCppSharedWorkerApi> {
    connections.add(connection);
    const owned = ({ generationId }: { generationId: number }) =>
      !connection.signal.aborted && active?.connection === connection && active.generationId === generationId;
    const unavailable = async (): Promise<never> => {
      throw new LlamaCppBrowserError({ code: 'unavailable' });
    };
    connection.signal.addEventListener('abort', () => {
      connections.delete(connection);
      if (temporarySources.delete(connection.connectionId)) {
        detachedTemporarySources.add(connection.connectionId);
      }
      if (active?.connection === connection) {
        void api.cancelGeneration({ generationId: active.generationId }).catch(() => {});
      }
      closeAbandonedLive();
      releaseUnusedRuntime();
    }, { once: true });
    return {
      async probeSnapshot({ file: probeFile }) {
        const { file } = snapshotProbeSchema.parse({ file: probeFile });
        profileProbe ??= probeRuntimeProfilesWithStorage({
          verify: async () => {
            const bytes = new Uint8Array(new FileReaderSync().readAsArrayBuffer(file.slice(0, 1)));
            if (bytes.length !== 1 || bytes[0] !== 71) {
              throw new LlamaCppBrowserError({ code: 'unavailable' });
            }
            await navigator.locks.request('naidan-llama-cpp-browser-shared-probe', async () => {});
          },
        });
        return profileProbe;
      },
      async probeProfiles() {
        if (!profileProbe) {
          throw new LlamaCppBrowserError({ code: 'unavailable' });
        }
        return profileProbe;
      },
      // eslint-disable-next-line local-rules-named-args/require-named-args -- Comlink requires event and progress proxies as top-level positional arguments.
      async live(call, onEvent, onProgress) {
        const { request, generationId } = liveCallSchema.parse(call);
        return run({
          connection,
          generationId,
          sessionId: request.sessionId,
          operation: async () => {
            const invoke = () => api.live(call, forwardCallback({ callback: onEvent, connection }), forwardCallback({ callback: onProgress, connection }));
            switch (request.type) {
            case 'open': {
              checkAssetBase({ url: request.prepare.assetBaseURL });
              checkSourceScope({ model: request.prepare.resolvedModel, connection });
              const result = await invoke();
              live = { connection, sessionId: request.sessionId };
              return result;
            }
            case 'command': {
              if (live?.connection !== connection) {
                throw new LlamaCppBrowserError({ code: 'busy' });
              }
              const result = await invoke();
              if (isLiveCloseCommand({ command: request.command })) {
                live = undefined;
              }
              return result;
            }
            default: {
              const exhaustive: never = request;
              throw new Error(String(exhaustive));
            }
            }
          },
        });
      },
      async interruptLive({ sessionId, turnId }) {
        if (!connection.signal.aborted && live?.connection === connection && live.sessionId === sessionId) {
          await api.interruptLive({ sessionId, turnId });
        }
      },
      // eslint-disable-next-line local-rules-named-args/require-named-args -- Comlink requires the progress proxy as a top-level positional argument.
      async prepareVision(request, progress) {
        return run({
          connection,
          generationId: request.generationId,
          sessionId: undefined,
          operation: () => {
            checkAssetBase({ url: request.assetBaseURL });
            checkSourceScope({ model: request.resolvedModel, connection });
            return api.prepareVision(request, forwardCallback({ callback: progress, connection }));
          },
        });
      },
      // eslint-disable-next-line local-rules-named-args/require-named-args -- Comlink requires the progress proxy as a top-level positional argument.
      async prepareModel(request, progress) {
        return run({
          connection,
          generationId: request.generationId,
          sessionId: undefined,
          operation: () => {
            checkAssetBase({ url: request.assetBaseURL });
            checkSourceScope({ model: request.resolvedModel, connection });
            return api.prepareModel(request, forwardCallback({ callback: progress, connection }));
          },
        });
      },
      // eslint-disable-next-line local-rules-named-args/require-named-args -- Comlink requires the output proxies as top-level positional arguments.
      async generateAudio(request, progress, diagnostic, preview) {
        return run({
          connection,
          generationId: request.generationId,
          sessionId: undefined,
          operation: () => {
            checkAssetBase({ url: request.assetBaseURL });
            checkSourceScope({ model: request.resolvedModel, connection });
            return api.generateAudio(request,
              forwardCallback({ callback: progress, connection }),
              forwardCallback({ callback: diagnostic, connection }),
              preview && forwardCallback({ callback: preview, connection }));
          },
        });
      },
      // eslint-disable-next-line local-rules-named-args/require-named-args -- Comlink requires the output proxies as top-level positional arguments.
      async generate(request, event, progress, diagnostic, summary) {
        return run({
          connection,
          generationId: request.generationId,
          sessionId: undefined,
          operation: () => {
            checkAssetBase({ url: request.assetBaseURL });
            checkSourceScope({ model: request.resolvedModel, connection });
            return api.generate(request,
              forwardCallback({ callback: event, connection }),
              forwardCallback({ callback: progress, connection }),
              diagnostic && forwardCallback({ callback: diagnostic, connection }),
              summary && forwardCallback({ callback: summary, connection }));
          },
        });
      },
      async cancelGeneration({ generationId }) {
        if (owned({ generationId })) {
          await api.cancelGeneration({ generationId });
        }
      },
      async requestAudioPreview({ generationId, requestVersion }) {
        if (owned({ generationId })) {
          await api.requestAudioPreview({ generationId, requestVersion });
        }
      },
      async finishAudioGeneration({ generationId }) {
        if (owned({ generationId })) {
          await api.finishAudioGeneration({ generationId });
        }
      },
      verifyStorage: unavailable,
      configureResidency: unavailable,
      importModel: unavailable,
      importDirectory: unavailable,
      removeModel: unavailable,
      listModelEntries: unavailable,
      async release() {
        connection.signal.throwIfAborted();
        const owners = [...connections].filter(other => other !== connection);
        if (owners.length > 0) {
          await disconnectAbsentOwners({ owners });
        }
        if (closingLive || releasing) {
          await waitForCleanup();
        }
        connection.signal.throwIfAborted();
        if (retired || active || live || closingLive || releasing || [...connections].some(other => other !== connection)) {
          throw new LlamaCppBrowserError({ code: 'busy' });
        }
        await releaseRuntime();
      },
    };
  }

  return { forConnection };
}

export const TEST_ONLY = {
};
