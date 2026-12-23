import { registerInferenceWorker } from '@/logic/browser-inference-worker-lifetime';
import { z } from 'zod';
import { releaseWorkerRemote, subscribeWorkerNotifications, wrapWorkerRemote } from '@/utils/worker-transport';
import { trackSharedInferenceWorker } from '@/logic/shared-inference-worker-lifetime';
import { openSharedWorkerConnection, SharedWorkerConnectionError, sharedWorkerStartupTimeoutMs, type SharedWorkerConnection } from '@/utils/shared-worker-connection';
import { LlamaCppBrowserError, usesWebGpu, type RuntimeOptions } from '@/features/llama-cpp-browser/types';
import { resolveProfilePreference } from '@/features/llama-cpp-browser/runtime/profile-capabilities';
import { isLiveCloseCommand } from '@/features/llama-cpp-browser/live-types';
import { setBrowserInferenceWorkerActualMode, setBrowserInferenceWorkerAvailability } from '@/logic/browser-inference-worker-config';
import { hasLocalRepositoryReferencePrefix } from '@/01-models/llama-cpp-browser-model-id';
import { isTemporaryModelReference } from '@/features/llama-cpp-browser/temporary-model-reference';
import { createLlamaCppWorkerSessionClient, waitForRuntimeControl } from './client-session';
import type { LlamaCppSharedWorkerApi } from './shared-owner';
import { combineWorkerLoadedModels, combineWorkerModelActivity, llamaCppRuntimeAssetBaseURL, llamaCppSharedMultiResidentRole, llamaCppSharedWorkerEngine, llamaCppSharedWorkerPageNamePrefix, llamaCppSharedWorkerRole, modelReleaseAdmissionMs, releaseLoadedModelResultSchema, runtimeControlNow, sharedProfileSnapshotSchema, sharedRuntimeNotificationSchema, type LlamaCppWorkerApi, type LlamaCppWorkerClient, type LlamaCppWorkerRoute, type WorkerLoadedModels, type WorkerModelActivity } from './types';

function createDedicatedClient({ route }: { route: LlamaCppWorkerRoute | undefined }): LlamaCppWorkerClient {
  if (typeof Worker === 'undefined') {
    const unavailable = async (): Promise<never> => {
      throw new LlamaCppBrowserError({ code: 'unavailable' });
    };
    return { live: unavailable, interruptLive: unavailable, prepareModel: unavailable, releaseRuntime: unavailable, subscribeDisposed: () => () => {}, probeProfiles: unavailable, listModelEntries: unavailable, importModel: unavailable, importDirectory: unavailable, removeModel: unavailable, generate: unavailable, generateAudio: unavailable, canReuse: () => false, dispose() {} };
  }
  const worker = new Worker(new URL('./entry.ts', import.meta.url), { type: 'module', name: 'naidan-llama-cpp-browser' });
  const remote = wrapWorkerRemote<LlamaCppWorkerApi>({ endpoint: worker });
  const configured = route && (route.residency !== 'single' || route.fileAccess !== 'default')
    ? remote.configureResidency({ mode: route.residency, fileAccess: route.fileAccess })
    : undefined;
  void configured?.catch(() => {});
  const client = createLlamaCppWorkerSessionClient({
    worker,
    remote,
    ready: configured,
    residency: route?.residency,
    disposeTransport() {
      try {
        void Promise.resolve(releaseWorkerRemote({ remote })).catch(() => {});
      } finally {
        worker.terminate();
      }
    },
    getAssetBaseURL: llamaCppRuntimeAssetBaseURL,
  });
  client.subscribeDisposed({ listener: registerInferenceWorker({ engine: llamaCppSharedWorkerEngine, stop: client.dispose }) });
  return client;
}

let temporaryModelRouteScopeId: string | undefined;
const sharedWorkerRoles = {
  single: llamaCppSharedWorkerRole,
  multiple: llamaCppSharedMultiResidentRole,
} satisfies Record<LlamaCppWorkerRoute['residency'], string>;

async function sharedWorkerName({ route }: { route: LlamaCppWorkerRoute }): Promise<string> {
  // A measured operation needs a fresh runtime and exclusive ownership, even
  // if another tab has a normal SharedWorker for the same model.
  if (route.measurement) {
    return `${llamaCppSharedWorkerPageNamePrefix()}local:${crypto.randomUUID()}`;
  }
  const { modelId } = route;
  const pageScoped = modelId !== undefined && (isTemporaryModelReference({ modelId })
    || hasLocalRepositoryReferencePrefix({ modelId, storage: 'pending' }));
  if (pageScoped) {
    temporaryModelRouteScopeId ??= crypto.randomUUID();
  }
  const scope = JSON.stringify([llamaCppRuntimeAssetBaseURL(), route.residency, modelId, pageScoped ? temporaryModelRouteScopeId : undefined]);
  const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(scope));
  const key = Array.from(new Uint8Array(digest), byte => byte.toString(16).padStart(2, '0')).join('');
  // A single-model route without a model is only used for probing.
  const visibility = pageScoped || (route.residency === 'single' && modelId === undefined) ? 'local:' : '';
  return `${llamaCppSharedWorkerPageNamePrefix()}${visibility}${key}`;
}

async function openLlamaCppSharedConnection({ name, role }: { name: string, role: string }) {
  const worker = new SharedWorker(new URL('./shared-entry.ts', import.meta.url), { type: 'module', name });
  const connection = await openSharedWorkerConnection<LlamaCppSharedWorkerApi>({
    worker,
    buildId: __PWA_BUILD_ID__,
    engine: llamaCppSharedWorkerEngine,
    role,
    startupTimeoutMs: sharedWorkerStartupTimeoutMs,
  });
  trackSharedInferenceWorker({ engine: llamaCppSharedWorkerEngine, connection });
  return connection;
}

async function stopSharedRuntimeOnConnection({ connection }: { connection: SharedWorkerConnection<LlamaCppSharedWorkerApi> }): Promise<void> {
  const expiresAt = runtimeControlNow() + modelReleaseAdmissionMs;
  await waitForRuntimeControl({ result: connection.call({ operation: ({ remote }) => remote.stopAndReleaseRuntime({ expiresAt }) }) });
}

// Only abandoned measurement connections are kept here. A tab opened by an
// active measuring page can inherit sessionStorage, so never add live owners.
const recoveryNameSchema = z.string().max(4096)
  .regex(/^naidan-llama-cpp-browser:[^:]+:[^:]+:local:[0-9a-f-]+$/u)
  .refine(name => z.uuid().safeParse(name.slice(name.lastIndexOf(':') + 1)).success);
let unconfirmedMeasurementWorker: string | undefined;

function recoveryStorageKey(): string {
  return `naidan:llama-cpp-browser:diagnostics-release:${encodeURIComponent(new URL(llamaCppRuntimeAssetBaseURL()).pathname)}`;
}

function unconfirmedMeasurementName(): string | undefined {
  try {
    return unconfirmedMeasurementWorker ?? recoveryNameSchema.safeParse(sessionStorage.getItem(recoveryStorageKey())).data;
  } catch {
    return unconfirmedMeasurementWorker;
  }
}

function rememberUnconfirmedMeasurement({ name }: { name: string }): void {
  unconfirmedMeasurementWorker = name;
  try {
    sessionStorage.setItem(recoveryStorageKey(), name);
  } catch { /* Retain the fence in memory if storage is unavailable. */ }
}

/** Reopen the original private Worker address and await its native release.
 * A failed connection or a timed-out response leaves the fence in place. */
export async function confirmMeasurementWorkerRelease({ signal }: { signal: AbortSignal | undefined }): Promise<void> {
  signal?.throwIfAborted();
  const name = unconfirmedMeasurementName();
  if (name === undefined) {
    return;
  }
  const connection = await openLlamaCppSharedConnection({ name, role: llamaCppSharedWorkerRole });
  const abort = () => connection.close();
  signal?.addEventListener('abort', abort, { once: true });
  try {
    signal?.throwIfAborted();
    await stopSharedRuntimeOnConnection({ connection });
    unconfirmedMeasurementWorker = undefined;
    try {
      sessionStorage.removeItem(recoveryStorageKey());
    } catch { /* A later retry may harmlessly verify release again. */ }
  } finally {
    signal?.removeEventListener('abort', abort);
    connection.close();
  }
}

function createSharedClient({ route }: { route: LlamaCppWorkerRoute }): LlamaCppWorkerClient {
  let dedicated: LlamaCppWorkerClient | undefined;
  let shared: LlamaCppWorkerClient | undefined;
  let sharedProfiles: Awaited<ReturnType<LlamaCppWorkerClient['probeProfiles']>> | undefined;
  let initializing: Promise<LlamaCppWorkerClient | undefined> | undefined;
  let connectedSharedName: string | undefined;
  let liveSession: { client: LlamaCppWorkerClient, sessionId: string, opened: boolean } | undefined;
  let usedSharedInference = false;
  let usedDedicatedInference = false;
  let disposed = false;
  const statusOwner = {};
  const sharedConnectionStatusOwner = {};
  const listeners = new Set<() => void>();
  let sharedStop = new AbortController();
  let invocationScope: { stopSignal: AbortSignal, onSharedStop(): void, owner: LlamaCppWorkerClient | undefined } | undefined;
  const runtimeActivityListeners = new Set<({ busy }: { busy: boolean }) => void>();
  const modelResourceListeners = new Set<() => void>();
  let sharedBusy = false;
  let sharedLoadedModels: WorkerLoadedModels | undefined;
  let sharedModelActivity: WorkerModelActivity | undefined;
  let stopSharedRuntime: (() => Promise<void>) | undefined;
  let measuredRuntimeUnconfirmed = false;
  let releaseSharedLoadedModel: LlamaCppWorkerClient['releaseSharedLoadedModel'];
  let unsubscribeRuntimeNotifications: (() => void) | undefined;

  function publishSharedActivity({ busy }: { busy: boolean }): void {
    if (busy !== sharedBusy) {
      sharedBusy = busy;
      for (const listener of runtimeActivityListeners) {
        listener({ busy });
      }
    }
  }

  function publishModelResources(): void {
    for (const listener of modelResourceListeners) {
      listener();
    }
  }
  const dedicatedClient = () => {
    if (disposed) {
      throw new LlamaCppBrowserError({ code: 'worker-failed' });
    }
    if (!dedicated?.canReuse()) {
      dedicated = createDedicatedClient({ route });
      dedicated.subscribeModelResources?.({ listener: publishModelResources });
    }
    return dedicated;
  };
  const dispose = async () => {
    if (disposed) {
      return;
    }
    disposed = true;
    unsubscribeRuntimeNotifications?.();
    invocationScope = undefined;
    runtimeActivityListeners.clear();
    modelResourceListeners.clear();
    try {
      await shared?.dispose();
      await dedicated?.dispose();
      await initializing;
    } finally {
      setBrowserInferenceWorkerActualMode({ engine: llamaCppSharedWorkerEngine, owner: sharedConnectionStatusOwner, mode: undefined, reason: undefined });
      setBrowserInferenceWorkerActualMode({ engine: llamaCppSharedWorkerEngine, owner: statusOwner, mode: undefined, reason: undefined });
      for (const listener of listeners) {
        listener();
      }
      listeners.clear();
    }
  };

  async function start(): Promise<LlamaCppWorkerClient | undefined> {
    try {
      const name = await sharedWorkerName({ route });
      if (disposed) {
        return undefined;
      }
      const connection = await openLlamaCppSharedConnection({ name, role: sharedWorkerRoles[route.residency] });
      try {
        if (disposed) {
          connection.close();
          return undefined;
        }
        connectedSharedName = name;
        stopSharedRuntime = () => stopSharedRuntimeOnConnection({ connection });
        releaseSharedLoadedModel = async ({ modelId, idleOnly }) => {
          const expiresAt = runtimeControlNow() + modelReleaseAdmissionMs;
          return releaseLoadedModelResultSchema.parse(await waitForRuntimeControl({
            result: connection.call({ operation: ({ remote }) => remote.releaseLoadedModel({ modelId, sourceScopeId: undefined, expiresAt, ...(idleOnly && { idleOnly }) }) }),
          }));
        };
        let activityRevision = 0;
        let modelsRevision = 0;
        let modelActivityRevision = 0;
        unsubscribeRuntimeNotifications = subscribeWorkerNotifications({
          endpoint: connection.endpoint,
          schema: sharedRuntimeNotificationSchema,
          listener: ({ value }) => {
            switch (value.kind) {
            case 'naidan-llama-cpp-runtime-stop': {
              const previous = sharedStop;
              sharedStop = new AbortController();
              previous.abort();
              if (shared !== undefined && liveSession?.client === shared) {
                liveSession = undefined;
              }
              // A wrapper can keep a Shared port while inference uses another
              // physical Worker. The port's stop applies only to its owner.
              if (shared !== undefined && invocationScope?.owner === shared) {
                invocationScope.onSharedStop();
              }
              break;
            }
            case 'naidan-llama-cpp-live-stop':
              if (shared !== undefined && liveSession?.client === shared && liveSession.sessionId === value.sessionId) {
                liveSession = undefined;
                if (invocationScope?.owner === shared) {
                  invocationScope.onSharedStop();
                }
              }
              break;
            case 'naidan-llama-cpp-runtime-activity':
              activityRevision++;
              publishSharedActivity({ busy: value.busy });
              break;
            case 'naidan-llama-cpp-loaded-models':
              modelsRevision++;
              sharedLoadedModels = value.models;
              publishModelResources();
              break;
            case 'naidan-llama-cpp-model-activity':
              modelActivityRevision++;
              sharedModelActivity = value.activity;
              publishModelResources();
              break;
            default: {
              const exhaustive: never = value;
              throw new Error(String(exhaustive));
            }
            }
          },
        });
        const timeout = setTimeout(connection.close, sharedWorkerStartupTimeoutMs);
        try {
          const revision = activityRevision;
          const loadedRevision = modelsRevision;
          const activeModelRevision = modelActivityRevision;
          const snapshot = sharedProfileSnapshotSchema.parse(await connection.call({
            operation: ({ remote }) => remote.probeSnapshot({ file: new File([new Uint8Array([71])], 'probe') }),
          }));
          sharedProfiles = snapshot.capabilities;
          if (revision === activityRevision) {
            publishSharedActivity({ busy: snapshot.busy });
          }
          if (loadedRevision === modelsRevision) {
            sharedLoadedModels = snapshot.models;
          }
          if (activeModelRevision === modelActivityRevision) {
            sharedModelActivity = snapshot.activity;
          }
          publishModelResources();
        } finally {
          clearTimeout(timeout);
        }
        if (disposed || connection.signal.aborted) {
          connection.close();
          return undefined;
        }
        if (!sharedProfiles.profiles.some(profile => profile.status === 'available')) {
          throw new LlamaCppBrowserError({ code: 'unavailable' });
        }
        const client = createLlamaCppWorkerSessionClient({
          worker: connection.endpoint,
          remote: connection.remote,
          getAssetBaseURL: llamaCppRuntimeAssetBaseURL,
          transportSignal: connection.signal,
          connectionId: connection.connectionId,
          disposeTransport() {
            if (connection.signal.reason instanceof SharedWorkerConnectionError && connection.signal.reason.reason === 'retired') {
              measuredRuntimeUnconfirmed = false;
            }
            if (measuredRuntimeUnconfirmed) {
              rememberUnconfirmedMeasurement({ name });
            }
            connection.close();
          },
          ...(route.measurement ? {
            onMeasuredModelDispatch: () => {
              measuredRuntimeUnconfirmed = true;
            },
          } : {}),
          residency: route.residency,
        });
        shared = client;
        client.subscribeDisposed({
          listener: () => {
            void dispose();
          },
        });
        setBrowserInferenceWorkerActualMode({ engine: llamaCppSharedWorkerEngine, owner: sharedConnectionStatusOwner, mode: 'shared', reason: undefined });
        if (!route.measurement) {
          setBrowserInferenceWorkerAvailability({ engine: llamaCppSharedWorkerEngine, availability: { status: 'available' } });
        }
        return client;
      } catch (error) {
        unsubscribeRuntimeNotifications?.();
        publishSharedActivity({ busy: false });
        connectedSharedName = undefined;
        sharedLoadedModels = undefined;
        sharedModelActivity = undefined;
        publishModelResources();
        stopSharedRuntime = undefined;
        releaseSharedLoadedModel = undefined;
        connection.close();
        throw error;
      }
    } catch (error) {
      // A timeout may mean an existing owner is inside synchronous native work.
      // Page detachment likewise must not start an unrelated physical Worker.
      if (error instanceof SharedWorkerConnectionError && (error.reason === 'startup-timeout' || error.reason === 'closed' || error.reason === 'retired')) {
        throw new LlamaCppBrowserError({ code: 'worker-failed', cause: error });
      }
      if (!disposed && !route.measurement) {
        setBrowserInferenceWorkerAvailability({ engine: llamaCppSharedWorkerEngine, availability: { status: 'unavailable', reason: 'startup-failed' } });
      }
      return undefined;
    }
  }

  async function initializeShared({ signal }: { signal: AbortSignal | undefined }): Promise<LlamaCppWorkerClient | undefined> {
    signal?.throwIfAborted();
    initializing ??= start();
    let client: LlamaCppWorkerClient | undefined;
    try {
      client = await initializing;
    } catch (error) {
      initializing = undefined;
      throw error;
    }
    signal?.throwIfAborted();
    if (disposed) {
      throw new LlamaCppBrowserError({ code: 'worker-failed' });
    }
    return client;
  }

  async function forInference({ profile, signal }: { profile: RuntimeOptions['profile'], signal: AbortSignal | undefined }): Promise<LlamaCppWorkerClient> {
    const scope = invocationScope;
    if (scope) {
      scope.owner = undefined;
    }
    const client = await initializeShared({ signal });
    const selected = resolveProfilePreference({ preference: profile, capabilities: sharedProfiles });
    if (client && sharedProfiles?.profiles.some(entry => entry.profile === selected && entry.status === 'available')) {
      if (scope) {
        if (scope.stopSignal.aborted) {
          scope.onSharedStop();
          throw new LlamaCppBrowserError({ code: 'aborted' });
        }
        scope.owner = client;
      }
      usedSharedInference = true;
      return client;
    }
    if (route.measurement) {
      throw new LlamaCppBrowserError({ code: 'unavailable' });
    }
    usedDedicatedInference = true;
    setBrowserInferenceWorkerActualMode({ engine: llamaCppSharedWorkerEngine, owner: statusOwner, mode: 'dedicated', reason: 'startup-failed' });
    const fallback = dedicatedClient();
    if (scope) {
      scope.owner = fallback;
    }
    return fallback;
  }

  return {
    async live({ request, onEvent, onProgress, signal }) {
      switch (request.type) {
      case 'open': {
        const client = await forInference({ profile: request.prepare.options.profile, signal });
        const session = { client, sessionId: request.sessionId, opened: false };
        liveSession = session;
        try {
          const result = await client.live({ request, onEvent, onProgress, signal });
          session.opened = true;
          return result;
        } catch (error) {
          if (liveSession === session) {
            liveSession = undefined;
          }
          throw error;
        }
      }
      case 'command': {
        const session = liveSession;
        if (!session?.opened) {
          throw new LlamaCppBrowserError({ code: 'worker-failed' });
        }
        const result = await session.client.live({ request, onEvent, onProgress, signal });
        if (liveSession === session && isLiveCloseCommand({ command: request.command })) {
          liveSession = undefined;
        }
        return result;
      }
      default: {
        const exhaustive: never = request;
        throw new Error(String(exhaustive));
      }
      }
    },
    async interruptLive({ sessionId, turnId }) {
      if (liveSession?.opened) {
        await liveSession.client.interruptLive({ sessionId, turnId });
      }
    },
    async prepareModel({ request, signal, ...callbacks }) {
      return (await forInference({ profile: request.options.profile, signal })).prepareModel({ request, signal, ...callbacks });
    },
    async generate({ request, signal, ...callbacks }) {
      return (await forInference({ profile: request.options.profile, signal })).generate({ request, signal, ...callbacks });
    },
    async generateAudio({ request, cancellationSignal, ...callbacks }) {
      return (await forInference({ profile: request.options.profile, signal: cancellationSignal })).generateAudio({ request, cancellationSignal, ...callbacks });
    },
    async probeProfiles({ signal, preferredProfile }) {
      const client = await initializeShared({ signal });
      const profiles = sharedProfiles;
      if (route.measurement) {
        if (!client || !profiles) {
          throw new LlamaCppBrowserError({ code: 'unavailable' });
        }
        return profiles;
      }
      if (!client || !profiles) {
        return dedicatedClient().probeProfiles({ signal });
      }
      switch (preferredProfile) {
      case 'auto': case undefined: {
        if (profiles.recommended === 'cpu-wasm32' && navigator.gpu !== undefined && typeof Worker === 'function') {
          const dedicatedProfiles = await dedicatedClient().probeProfiles({ signal });
          if (dedicatedProfiles.recommended !== undefined && usesWebGpu({ profile: dedicatedProfiles.recommended })) {
            return dedicatedProfiles;
          }
        }
        return profiles;
      }
      case 'cpu-wasm32': case 'webgpu-wasm64-jspi-gpu-profile': case 'webgpu-wasm64-jspi': case 'webgpu-wasm32-jspi': case 'webgpu-wasm32-asyncify':
        return profiles.profiles.some(entry => entry.profile === preferredProfile && entry.status === 'available')
          ? profiles
          : dedicatedClient().probeProfiles({ signal });
      default: {
        const exhaustive: never = preferredProfile;
        throw new Error(String(exhaustive));
      }
      }
    },
    listModelEntries: ({ signal }) => dedicatedClient().listModelEntries({ signal }),
    importModel: ({ file, signal, onProgress }) => dedicatedClient().importModel({ file, signal, onProgress }),
    importDirectory: ({ directory, signal, onProgress }) => dedicatedClient().importDirectory({ directory, signal, onProgress }),
    removeModel: ({ plan, signal }) => dedicatedClient().removeModel({ plan, signal }),
    async releaseRuntime({ signal }) {
      if (usedSharedInference) {
        await shared?.releaseRuntime({ signal });
      }
      if (usedDedicatedInference) {
        await dedicated?.releaseRuntime({ signal });
      }
    },
    async stopAndReleaseSharedRuntime() {
      if (route.measurement && !measuredRuntimeUnconfirmed) {
        return;
      }
      if (!stopSharedRuntime) {
        if (measuredRuntimeUnconfirmed) {
          throw new LlamaCppBrowserError({ code: 'worker-failed' });
        }
        return;
      }
      await stopSharedRuntime();
      measuredRuntimeUnconfirmed = false;
    },
    async releaseSharedLoadedModel({ modelId, idleOnly }) {
      return sharedLoadedModels?.modelIds?.includes(modelId) ? (await releaseSharedLoadedModel?.({ modelId, ...(idleOnly && { idleOnly }) })) ?? 'idle' : 'idle';
    },
    async releaseLoadedModel({ modelId }) {
      return dedicated?.getLoadedModels?.()?.modelIds?.includes(modelId) ? (await dedicated.releaseLoadedModel?.({ modelId })) ?? 'idle' : 'idle';
    },
    getDedicatedLoadedModels: () => dedicated?.getLoadedModels?.(),
    captureSharedRuntimeStop: () => sharedStop.signal,
    bindInvocationScope({ sharedStopSignal, onSharedStop }) {
      const scope = { stopSignal: sharedStopSignal ?? sharedStop.signal, onSharedStop, owner: undefined };
      invocationScope = scope;
      return () => {
        if (invocationScope === scope) {
          invocationScope = undefined;
        }
      };
    },
    subscribeSharedRuntimeActivity({ listener }) {
      runtimeActivityListeners.add(listener);
      listener({ busy: sharedBusy });
    },
    getSharedWorkerName: () => disposed ? undefined : connectedSharedName,
    getLoadedModels() {
      if (disposed) {
        return undefined;
      }
      const summaries = [sharedLoadedModels, dedicated?.getLoadedModels?.()].filter(summary => summary !== undefined);
      return summaries.length > 0 ? combineWorkerLoadedModels({ snapshots: summaries }) : undefined;
    },
    getModelActivity() {
      if (disposed) {
        return undefined;
      }
      const activities = [sharedModelActivity, dedicated?.getModelActivity?.()].filter(activity => activity !== undefined);
      return combineWorkerModelActivity({ snapshots: activities });
    },
    subscribeModelResources({ listener }) {
      modelResourceListeners.add(listener);
    },
    async inspectRuntimeMemory() {
      if (disposed || sharedBusy) {
        return undefined;
      }
      const clients = [shared, dedicated].filter(client => client !== undefined);
      if (clients.length === 0) {
        return undefined;
      }
      const snapshots = await Promise.all(clients.map(client => client.inspectRuntimeMemory?.()));
      const measured = snapshots.filter(snapshot => snapshot !== undefined);
      if (disposed || sharedBusy || measured.length !== snapshots.length) {
        return undefined;
      }
      return {
        wasmCapacityBytes: measured.reduce((total, snapshot) => total + snapshot.wasmCapacityBytes, 0),
        runtimeProfiles: [...new Set(measured.flatMap(snapshot => snapshot.runtimeProfiles))],
        ...combineWorkerLoadedModels({ snapshots: measured }),
        runtimes: measured.flatMap(snapshot => snapshot.runtimes ?? [snapshot]),
      };
    },
    subscribeDisposed({ listener }) {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
    canReuse: () => !disposed,
    dispose,
  };
}

export function createLlamaCppWorkerClient({ route }: { route?: LlamaCppWorkerRoute } = {}): LlamaCppWorkerClient {
  return route?.type === 'shared' && typeof SharedWorker === 'function'
    ? createSharedClient({ route })
    : createDedicatedClient({ route });
}

export const TEST_ONLY = {
  recoveryStorageKey,
};
