import { z } from 'zod';
import { errorCode, LlamaCppBrowserError } from '@/features/llama-cpp-browser/types';
import { isLiveCloseCommand } from '@/features/llama-cpp-browser/live-types';
import { memoryDiagnosticSchema } from '@/features/llama-cpp-browser/memory-diagnostics';
import { subscribeMemoryDiagnostics } from '@/features/llama-cpp-browser/runtime/memory-diagnostics';
import { probeRuntimeProfilesWithStorage } from '@/features/llama-cpp-browser/runtime/detect-profile';
import type { ProfileCapabilities } from '@/features/llama-cpp-browser/runtime/profile-capabilities';
import { postWorkerNotification, type WorkerServerApi } from '@/utils/worker-transport';
import { diagnosticSchema, type Diagnostic } from '@/features/llama-cpp-browser/debug-log';
import type { SharedWorkerServerConnection } from '@/utils/shared-worker-connection';
import { liveRequestSchema } from './live-protocol';
import { canReportModelId, type WorkerResolvedModel } from './model-transport-schema';
import { modelReleaseAdmissionMs, releaseLoadedModelRequestSchema, runtimeControlNow, sharedLiveStopSchema, sharedRuntimeActivitySchema, sharedRuntimeStopSchema, workerLoadedModelsNoticeSchema, workerModelActivityNoticeSchema, type LlamaCppWorkerApi, type ReleaseLoadedModelResult, type SharedProfileSnapshot, type SharedResourceSnapshot } from './types';
import { createLoadedModelsPublisher, subscribeWorkerLoadedModelsChanged } from './loaded-model-events';
import { readWorkerModelActivity, subscribeWorkerModelActivity } from './model-activity';
import type { IdleModelRelease } from './idle-model-release';
import { hasRuntime } from './session';

export interface LlamaCppSharedWorkerApi extends LlamaCppWorkerApi {
  probeSnapshot({ file }: { file: File }): Promise<SharedProfileSnapshot>;
  readResourceSnapshot(): Promise<SharedResourceSnapshot>;
  stopAndReleaseRuntime({ expiresAt }: { expiresAt: number }): Promise<void>;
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

async function acknowledge({ deliver, connection, signal }: {
  deliver: () => void | Promise<void>,
  connection: SharedWorkerServerConnection,
  signal: AbortSignal,
}): Promise<void> {
  signal.throwIfAborted();
  const pending = Promise.withResolvers<void>();
  const abort = () => pending.reject(signal.reason);
  signal.addEventListener('abort', abort, { once: true });
  const timer = setTimeout(() => connection.revoke({ reason: 'lease-expired' }), acknowledgementTimeoutMs);
  try {
    void Promise.resolve(deliver()).then(pending.resolve, pending.reject);
    await pending.promise;
  } finally {
    clearTimeout(timer);
    signal.removeEventListener('abort', abort);
  }
}

function forwardCallback<T>({ callback, connection, signal }: {
  // eslint-disable-next-line local-rules-named-args/require-named-args -- Mirrors the top-level, positional Comlink callback sent by the client.
  callback: (value: T) => void | Promise<void>,
  connection: SharedWorkerServerConnection,
  signal: AbortSignal,
}) {
  // eslint-disable-next-line local-rules-named-args/require-named-args -- Supplies the same positional Comlink callback to the existing Worker RPC.
  return (value: T) => acknowledge({ deliver: () => callback(value), connection, signal });
}

export function createSharedLlamaOwner({ api, retire, releaseTemporarySourceScope, onActivity, idleModelRelease }: {
  api: WorkerServerApi<LlamaCppWorkerApi>,
  retire: () => void,
  releaseTemporarySourceScope: ({ sourceScopeId }: { sourceScopeId: string }) => Promise<void>,
  onActivity?: ({ busy, resident }: { busy: boolean, resident: boolean }) => void,
  idleModelRelease?: IdleModelRelease,
}) {
  let active: { connection: SharedWorkerServerConnection, generationId: number, stop: AbortController, settled: Promise<void>, cancelableModel: WorkerResolvedModel | undefined } | undefined;
  let live: { connection: SharedWorkerServerConnection, sessionId: string, model: WorkerResolvedModel } | undefined;
  let closingLive: Promise<void> | undefined;
  let releasing: Promise<void> | undefined;
  let manualRelease: Promise<void> | undefined;
  let runtimeUsed = false;
  let wasObserved = false;
  let retired = false;
  const connections = new Set<SharedWorkerServerConnection>();
  const inferenceConnections = new Set<SharedWorkerServerConnection>();
  const modelPublishers = new WeakMap<SharedWorkerServerConnection, ReturnType<typeof createLoadedModelsPublisher>>();
  const previousModelActivity = new WeakMap<SharedWorkerServerConnection, string>();
  const temporarySources = new Set<string>();
  const detachedTemporarySources = new Set<string>();
  let profileProbe: Promise<ProfileCapabilities> | undefined;
  let assetBaseURL: string | undefined;
  let previousBusy = false;
  subscribeMemoryDiagnostics({
    listener: ({ diagnostic }) => {
      if (active !== undefined && !active.connection.signal.aborted) {
        postWorkerNotification({ endpoint: active.connection.endpoint, schema: memoryDiagnosticSchema, value: diagnostic });
      }
    },
  });
  subscribeWorkerLoadedModelsChanged({
    listener: () => {
      for (const connection of connections) {
        void api.readLoadedModels({ sourceScopeId: connection.connectionId }).then(models => {
          if (!connection.signal.aborted) {
            modelPublishers.get(connection)?.({ models });
          }
        }).catch(() => {});
      }
    },
  });
  subscribeWorkerModelActivity({
    listener: () => {
      for (const connection of connections) {
        if (connection.signal.aborted) {
          continue;
        }
        const activity = readWorkerModelActivity({ sourceScopeId: connection.connectionId });
        const snapshot = JSON.stringify(activity);
        if (previousModelActivity.get(connection) !== snapshot) {
          previousModelActivity.set(connection, snapshot);
          postWorkerNotification({ endpoint: connection.endpoint, schema: workerModelActivityNoticeSchema, value: { kind: 'naidan-llama-cpp-model-activity', activity } });
        }
      }
    },
  });

  function isBusy(): boolean {
    return !retired && Boolean(active || live || closingLive || releasing || manualRelease);
  }

  function publishActivity(): void {
    const busy = isBusy();
    if (busy === previousBusy) {
      return;
    }
    previousBusy = busy;
    for (const connection of connections) {
      const resident = inferenceConnections.has(connection) ? undefined : runtimeUsed;
      postWorkerNotification({
        endpoint: connection.endpoint,
        schema: sharedRuntimeActivitySchema,
        value: {
          kind: 'naidan-llama-cpp-runtime-activity',
          busy,
          ...(resident === undefined ? {} : { resident }),
        },
      });
    }
    if (!retired) {
      onActivity?.({ busy, resident: runtimeUsed });
    }
  }

  function retireRuntime(): void {
    if (!retired) {
      retired = true;
      live = undefined;
      publishActivity();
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
      releaseUnusedRuntime();
      publishActivity();
    });
    publishActivity();
    return releasing;
  }

  function releaseUnusedRuntime(): void {
    if (retired || active || live || closingLive || releasing || manualRelease) {
      return;
    }
    // The API may have discarded an empty runtime after a cancelled load
    // or the last model release. Resource ports outlive that particular heap.
    if (runtimeUsed && !hasRuntime()) {
      runtimeUsed = false;
      temporarySources.clear();
      detachedTemporarySources.clear();
    }
    // Resource ports keep the cache alive across a producer reload without
    // gaining an inference binding or access to that producer's private files.
    if (connections.size === 0) {
      if (runtimeUsed) {
        void releaseRuntime().catch(() => {});
      } else if (wasObserved) {
        retireRuntime();
      }
      return;
    }
    if (runtimeUsed && detachedTemporarySources.size > 0) {
      const releaseDetached = async () => {
        for (const sourceScopeId of detachedTemporarySources) {
          detachedTemporarySources.delete(sourceScopeId);
          await releaseTemporarySourceScope({ sourceScopeId });
        }
      };
      releasing = releaseDetached().catch(retireRuntime).finally(() => {
        releasing = undefined;
        releaseUnusedRuntime();
        publishActivity();
      });
      publishActivity();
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

  async function closeNativeLive({ sessionId }: { sessionId: string }): Promise<void> {
    await api.live({
      request: { type: 'command', sessionId, command: { type: 'close' } },
      generationId: Number.MAX_SAFE_INTEGER,
    }, async () => {}, () => {});
  }

  function beginLiveClose({ sessionId, precedingWork }: { sessionId: string, precedingWork: Promise<void> | undefined }): Promise<void> {
    live = undefined;
    const closed = (async () => {
      await precedingWork;
      await closeNativeLive({ sessionId });
    })().catch(retireRuntime).finally(() => {
      closingLive = undefined;
      releaseUnusedRuntime();
      publishActivity();
    });
    closingLive = closed;
    publishActivity();
    return closed;
  }

  function closeAbandonedLive(): void {
    const abandoned = live;
    if (abandoned && !active && !closingLive && !manualRelease && abandoned.connection.signal.aborted) {
      void beginLiveClose({ sessionId: abandoned.sessionId, precedingWork: undefined });
    }
  }

  function stopWork({ work }: { work: NonNullable<typeof active> }): void {
    if (!work.stop.signal.aborted) {
      work.stop.abort(new LlamaCppBrowserError({ code: 'aborted' }));
      void api.cancelGeneration({ generationId: work.generationId }).catch(() => {});
    }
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

  async function run<T>({ connection, generationId, sessionId, cancelableModel, operation }: {
    connection: SharedWorkerServerConnection,
    generationId: number,
    sessionId: string | undefined,
    cancelableModel: WorkerResolvedModel | undefined,
    operation: ({ signal }: { signal: AbortSignal }) => Promise<T>,
  }): Promise<T> {
    connection.signal.throwIfAborted();
    if (!active && (live || temporarySources.size > 0)) {
      const owners = [...inferenceConnections].filter(other => other !== connection &&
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
    if (active || closingLive || releasing || manualRelease || (live && (live.connection !== connection || live.sessionId !== sessionId))) {
      throw new LlamaCppBrowserError({ code: 'busy' });
    }
    const stop = new AbortController();
    const settled = Promise.withResolvers<void>();
    active = { connection, generationId, stop, settled: settled.promise, cancelableModel };
    runtimeUsed = true;
    publishActivity();
    try {
      const result = await operation({ signal: AbortSignal.any([connection.signal, stop.signal]) });
      stop.signal.throwIfAborted();
      return result;
    } catch (error) {
      if (stop.signal.aborted) {
        throw new LlamaCppBrowserError({ code: 'aborted', cause: error });
      }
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
      publishActivity();
      settled.resolve();
    }
  }

  function stopAndReleaseRuntime(): Promise<void> {
    if (manualRelease) {
      return manualRelease;
    }
    const completion = Promise.withResolvers<void>();
    manualRelease = completion.promise;
    publishActivity();
    const stopping = active;
    for (const connection of connections) {
      postWorkerNotification({ endpoint: connection.endpoint, schema: sharedRuntimeStopSchema, value: { kind: 'naidan-llama-cpp-runtime-stop' } });
    }
    if (stopping) {
      stopWork({ work: stopping });
    }
    async function finish(): Promise<void> {
      await stopping?.settled;
      await waitForCleanup();
      const session = live;
      live = undefined;
      if (session) {
        await closeNativeLive({ sessionId: session.sessionId });
      }
      await releaseRuntime();
    }
    void finish().then(() => {
      manualRelease = undefined;
      releaseUnusedRuntime();
      publishActivity();
      completion.resolve();
    }, error => {
      manualRelease = undefined;
      retireRuntime();
      completion.reject(error);
    });
    return completion.promise;
  }

  async function releaseVisibleLoadedModel({ modelId, connection, expiresAt, idleOnly }: { modelId: string, connection: SharedWorkerServerConnection, expiresAt: number, idleOnly: true | undefined }): Promise<ReleaseLoadedModelResult> {
    const sourceScopeId = connection.connectionId;
    releaseLoadedModelRequestSchema.parse({ modelId, sourceScopeId, expiresAt });
    const deadline = Math.min(expiresAt, runtimeControlNow() + modelReleaseAdmissionMs);
    if (deadline <= runtimeControlNow()) {
      return 'busy';
    }
    const visible = await api.readLoadedModels({ sourceScopeId });
    if (!visible.modelIds?.includes(modelId)) {
      return 'idle';
    }
    function targetsModel({ model }: { model: WorkerResolvedModel | undefined }): boolean {
      return model?.modelId === modelId && canReportModelId({ files: model.directory.files, sourceScopeId });
    }
    async function waitForBoundary({ pending }: { pending: Promise<void> }): Promise<boolean> {
      const budget = deadline - runtimeControlNow();
      if (budget <= 0) {
        return false;
      }
      const elapsed = Promise.withResolvers<boolean>();
      const timer = setTimeout(() => elapsed.resolve(false), budget);
      try {
        return await Promise.race([pending.then(() => true), elapsed.promise]);
      } finally {
        clearTimeout(timer);
      }
    }
    let closedModelSession = false;
    while (true) {
      connection.signal.throwIfAborted();
      if (retired) {
        throw new LlamaCppBrowserError({ code: 'worker-failed' });
      }
      if (deadline <= runtimeControlNow() || manualRelease) {
        return 'busy';
      }
      const cleanup = closingLive ?? releasing;
      if (cleanup) {
        if (!await waitForBoundary({ pending: cleanup })) {
          return 'busy';
        }
        continue;
      }
      const work = active;
      const session = live;
      if (idleOnly && (session || targetsModel({ model: work?.cancelableModel }))) {
        return 'busy';
      }
      if (session && !targetsModel({ model: session.model })) {
        return 'busy';
      }
      if (session && (!work || targetsModel({ model: work.cancelableModel }))) {
        postWorkerNotification({ endpoint: session.connection.endpoint, schema: sharedLiveStopSchema, value: { kind: 'naidan-llama-cpp-live-stop', sessionId: session.sessionId } });
        const closing = beginLiveClose({ sessionId: session.sessionId, precedingWork: work?.settled });
        if (work) {
          stopWork({ work });
        }
        if (!await waitForBoundary({ pending: closing })) {
          return 'busy';
        }
        closedModelSession = true;
        continue;
      }
      if (work) {
        if (targetsModel({ model: work.cancelableModel })) {
          stopWork({ work });
        } else {
          const pending = idleModelRelease?.enqueue({ modelId, sourceScopeId, expiresAt: deadline, signal: connection.signal });
          if (pending) {
            const result = await pending;
            switch (result) {
            case 'released': case 'idle': case 'busy': return result;
            case 'after-generation': break;
            default: {
              const exhaustive: never = result;
              throw new Error(String(exhaustive));
            }
            }
          }
        }
        if (!await waitForBoundary({ pending: work.settled })) {
          return 'busy';
        }
        continue;
      }
      const released = api.releaseLoadedModel({ modelId, sourceScopeId, expiresAt: deadline });
      releasing = released.then(() => {}, () => {}).finally(() => {
        releasing = undefined;
        releaseUnusedRuntime();
        publishActivity();
      });
      publishActivity();
      const result = await released;
      return result === 'idle' && closedModelSession ? 'released' : result;
    }
  }

  function forConnection({ connection, purpose }: { connection: SharedWorkerServerConnection, purpose?: 'resources' }): WorkerServerApi<LlamaCppSharedWorkerApi> {
    if (retired || (purpose !== undefined && connections.size === 0)) {
      throw new LlamaCppBrowserError({ code: 'worker-failed' });
    }
    connections.add(connection);
    if (purpose === undefined) {
      inferenceConnections.add(connection);
    } else {
      wasObserved = true;
    }
    previousModelActivity.set(connection, JSON.stringify({ loadingModelIds: [], runningModelIds: [] }));
    modelPublishers.set(connection, createLoadedModelsPublisher({
      deliver: ({ models }) => postWorkerNotification({ endpoint: connection.endpoint, schema: workerLoadedModelsNoticeSchema, value: { kind: 'naidan-llama-cpp-loaded-models', models } }),
    }));
    const owned = ({ generationId }: { generationId: number }) =>
      !connection.signal.aborted && active?.connection === connection && active.generationId === generationId;
    const unavailable = async (): Promise<never> => {
      throw new LlamaCppBrowserError({ code: 'unavailable' });
    };
    connection.signal.addEventListener('abort', () => {
      connections.delete(connection);
      inferenceConnections.delete(connection);
      if (temporarySources.delete(connection.connectionId)) {
        detachedTemporarySources.add(connection.connectionId);
      }
      if (active?.connection === connection) {
        void api.cancelGeneration({ generationId: active.generationId }).catch(() => {});
      }
      closeAbandonedLive();
      releaseUnusedRuntime();
    }, { once: true });
    async function readResourceSnapshot(): Promise<SharedResourceSnapshot> {
      connection.signal.throwIfAborted();
      const models = await api.readLoadedModels({ sourceScopeId: connection.connectionId });
      const activity = readWorkerModelActivity({ sourceScopeId: connection.connectionId });
      previousModelActivity.set(connection, JSON.stringify(activity));
      return { resident: runtimeUsed, busy: isBusy(), models, activity };
    }
    const resources = {
      readResourceSnapshot,
      readLoadedModels() {
        connection.signal.throwIfAborted();
        return api.readLoadedModels({ sourceScopeId: connection.connectionId });
      },
      async inspectRuntimeMemory() {
        connection.signal.throwIfAborted();
        return retired || isBusy() ? undefined : api.inspectRuntimeMemory({ sourceScopeId: connection.connectionId });
      },
      releaseLoadedModel({ modelId, expiresAt, idleOnly }) {
        connection.signal.throwIfAborted();
        return releaseVisibleLoadedModel({ modelId, connection, expiresAt, idleOnly });
      },
      async stopAndReleaseRuntime({ expiresAt }) {
        connection.signal.throwIfAborted();
        const deadline = z.number().positive().parse(expiresAt);
        if (deadline <= runtimeControlNow()) {
          throw new LlamaCppBrowserError({ code: 'busy' });
        }
        if (retired) {
          throw new LlamaCppBrowserError({ code: 'worker-failed' });
        }
        return stopAndReleaseRuntime();
      },
    } satisfies Pick<WorkerServerApi<LlamaCppSharedWorkerApi>, 'readResourceSnapshot' | 'readLoadedModels' | 'inspectRuntimeMemory' | 'releaseLoadedModel' | 'stopAndReleaseRuntime'>;
    if (purpose !== undefined) {
      return {
        ...resources,
        probeSnapshot: unavailable,
        probeProfiles: unavailable,
        prepareModel: unavailable,
        prepareVision: unavailable,
        generate: unavailable,
        live: unavailable,
        interruptLive: unavailable,
        generateAudio: unavailable,
        cancelGeneration: unavailable,
        requestAudioPreview: unavailable,
        finishAudioGeneration: unavailable,
        verifyStorage: unavailable,
        configureResidency: unavailable,
        importModel: unavailable,
        importDirectory: unavailable,
        removeModel: unavailable,
        listModelEntries: unavailable,
        release: unavailable,
      };
    }

    return {
      ...resources,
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
        const capabilities = await profileProbe;
        const { busy, models, activity } = await readResourceSnapshot();
        return { capabilities, busy, models, activity };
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
        const model = request.type === 'command' && !isLiveCloseCommand({ command: request.command }) ? live?.model : undefined;
        return run({
          connection,
          generationId,
          sessionId: request.sessionId,
          cancelableModel: model,
          operation: async ({ signal }) => {
            const invoke = () => api.live(call, forwardCallback({ callback: onEvent, connection, signal }), forwardCallback({ callback: onProgress, connection, signal }));
            switch (request.type) {
            case 'open': {
              checkAssetBase({ url: request.prepare.assetBaseURL });
              checkSourceScope({ model: request.prepare.resolvedModel, connection });
              const result = await invoke();
              live = { connection, sessionId: request.sessionId, model: request.prepare.resolvedModel };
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
          cancelableModel: request.resolvedModel,
          operation: ({ signal }) => {
            checkAssetBase({ url: request.assetBaseURL });
            checkSourceScope({ model: request.resolvedModel, connection });
            return api.prepareVision(request, forwardCallback({ callback: progress, connection, signal }));
          },
        });
      },
      // eslint-disable-next-line local-rules-named-args/require-named-args -- Comlink requires the progress proxy as a top-level positional argument.
      async prepareModel(request, progress) {
        return run({
          connection,
          generationId: request.generationId,
          sessionId: undefined,
          cancelableModel: request.resolvedModel,
          operation: ({ signal }) => {
            checkAssetBase({ url: request.assetBaseURL });
            checkSourceScope({ model: request.resolvedModel, connection });
            return api.prepareModel(request, forwardCallback({ callback: progress, connection, signal }));
          },
        });
      },
      // eslint-disable-next-line local-rules-named-args/require-named-args -- Comlink requires the output proxies as top-level positional arguments.
      async generateAudio(request, progress, diagnostic, preview) {
        return run({
          connection,
          generationId: request.generationId,
          sessionId: undefined,
          cancelableModel: request.resolvedModel,
          operation: ({ signal }) => {
            checkAssetBase({ url: request.assetBaseURL });
            checkSourceScope({ model: request.resolvedModel, connection });
            return api.generateAudio(request,
              forwardCallback({ callback: progress, connection, signal }),
              forwardCallback({ callback: diagnostic, connection, signal }),
              preview && forwardCallback({ callback: preview, connection, signal }));
          },
        });
      },
      // eslint-disable-next-line local-rules-named-args/require-named-args -- Comlink requires the output proxies as top-level positional arguments.
      async generate(request, event, progress, diagnostic, summary) {
        return run({
          connection,
          generationId: request.generationId,
          sessionId: undefined,
          cancelableModel: request.resolvedModel,
          operation: ({ signal }) => {
            checkAssetBase({ url: request.assetBaseURL });
            checkSourceScope({ model: request.resolvedModel, connection });
            return api.generate(request,
              forwardCallback({ callback: event, connection, signal }),
              forwardCallback({ callback: progress, connection, signal }),
              diagnostic && forwardCallback({ callback: diagnostic, connection, signal }),
              summary && forwardCallback({ callback: summary, connection, signal }));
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
        const owners = [...inferenceConnections].filter(other => other !== connection);
        if (owners.length > 0) {
          await disconnectAbsentOwners({ owners });
        }
        if (closingLive || releasing) {
          await waitForCleanup();
        }
        connection.signal.throwIfAborted();
        if (retired || active || live || closingLive || releasing || manualRelease || [...inferenceConnections].some(other => other !== connection)) {
          throw new LlamaCppBrowserError({ code: 'busy' });
        }
        await releaseRuntime();
      },
    };
  }

  return {
    forConnection,
    postMeasurementDiagnostic({ generationId, diagnostic }: { generationId: number, diagnostic: Diagnostic }): void {
      const work = active;
      if (work?.generationId === generationId && !work.connection.signal.aborted) {
        postWorkerNotification({ endpoint: work.connection.endpoint, schema: diagnosticSchema, value: diagnostic });
      }
    },
  };
}

export const TEST_ONLY = {
};
