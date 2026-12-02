import { releaseWorkerRemote, wrapWorkerRemote } from '@/utils/worker-transport';
import { openSharedWorkerConnection, SharedWorkerConnectionError, sharedWorkerStartupTimeoutMs } from '@/utils/shared-worker-connection';
import { LlamaCppBrowserError, usesWebGpu, type RuntimeOptions } from '@/features/llama-cpp-browser/types';
import { profileCapabilitiesSchema, resolveProfilePreference } from '@/features/llama-cpp-browser/runtime/profile-capabilities';
import { isLiveCloseCommand } from '@/features/llama-cpp-browser/live-types';
import { setBrowserInferenceWorkerActualMode, setBrowserInferenceWorkerAvailability } from '@/logic/browser-inference-worker-config';
import { hasLocalRepositoryReferencePrefix } from '@/01-models/llama-cpp-browser-model-id';
import { isTemporaryModelReference } from '@/features/llama-cpp-browser/temporary-model-reference';
import { createLlamaCppWorkerSessionClient } from './client-session';
import type { LlamaCppSharedWorkerApi } from './shared-owner';
import { llamaCppSharedMultiResidentRole, llamaCppSharedWorkerEngine, llamaCppSharedWorkerRole, type LlamaCppWorkerApi, type LlamaCppWorkerClient, type LlamaCppWorkerRoute } from './types';

function assetBaseURL(): string {
  return new URL(`${import.meta.env.BASE_URL}llama-cpp-browser-runtime/profiles/`, document.baseURI).href;
}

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
  return createLlamaCppWorkerSessionClient({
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
    getAssetBaseURL: assetBaseURL,
  });
}

let temporaryModelRouteScopeId: string | undefined;
const sharedWorkerRoles = {
  single: llamaCppSharedWorkerRole,
  multiple: llamaCppSharedMultiResidentRole,
} satisfies Record<LlamaCppWorkerRoute['residency'], string>;

async function sharedWorkerName({ route }: { route: LlamaCppWorkerRoute }): Promise<string> {
  const { modelId } = route;
  const pageScoped = modelId !== undefined && (isTemporaryModelReference({ modelId })
    || hasLocalRepositoryReferencePrefix({ modelId, storage: 'pending' }));
  if (pageScoped) {
    temporaryModelRouteScopeId ??= crypto.randomUUID();
  }
  const scope = JSON.stringify([assetBaseURL(), route.residency, modelId, pageScoped ? temporaryModelRouteScopeId : undefined]);
  const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(scope));
  const key = Array.from(new Uint8Array(digest), byte => byte.toString(16).padStart(2, '0')).join('');
  return `naidan-llama-cpp-browser:${__PWA_BUILD_ID__}:${key}`;
}

function createSharedClient({ route }: { route: LlamaCppWorkerRoute }): LlamaCppWorkerClient {
  let dedicated: LlamaCppWorkerClient | undefined;
  let shared: LlamaCppWorkerClient | undefined;
  let sharedProfiles: Awaited<ReturnType<LlamaCppWorkerClient['probeProfiles']>> | undefined;
  let initializing: Promise<LlamaCppWorkerClient | undefined> | undefined;
  let liveClient: LlamaCppWorkerClient | undefined;
  let usedSharedInference = false;
  let usedDedicatedInference = false;
  let disposed = false;
  const statusOwner = {};
  const listeners = new Set<() => void>();
  const dedicatedClient = () => {
    if (disposed) {
      throw new LlamaCppBrowserError({ code: 'worker-failed' });
    }
    dedicated ??= createDedicatedClient({ route });
    return dedicated;
  };
  const dispose = async () => {
    if (disposed) {
      return;
    }
    disposed = true;
    try {
      await shared?.dispose();
      await dedicated?.dispose();
      await initializing;
    } finally {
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
      const worker = new SharedWorker(new URL('./shared-entry.ts', import.meta.url), { type: 'module', name });
      const connection = await openSharedWorkerConnection<LlamaCppSharedWorkerApi>({
        worker,
        buildId: __PWA_BUILD_ID__,
        engine: llamaCppSharedWorkerEngine,
        role: sharedWorkerRoles[route.residency],
        startupTimeoutMs: sharedWorkerStartupTimeoutMs,
      });
      try {
        if (disposed) {
          connection.close();
          return undefined;
        }
        const timeout = setTimeout(connection.close, sharedWorkerStartupTimeoutMs);
        try {
          sharedProfiles = profileCapabilitiesSchema.parse(await connection.call({
            operation: ({ remote }) => remote.probeSnapshot({ file: new File([new Uint8Array([71])], 'probe') }),
          }));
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
          getAssetBaseURL: assetBaseURL,
          transportSignal: connection.signal,
          connectionId: connection.connectionId,
          disposeTransport: connection.close,
          residency: route.residency,
        });
        shared = client;
        client.subscribeDisposed({
          listener: () => {
            void dispose();
          },
        });
        setBrowserInferenceWorkerAvailability({ engine: llamaCppSharedWorkerEngine, availability: { status: 'available' } });
        return client;
      } catch (error) {
        connection.close();
        throw error;
      }
    } catch (error) {
      // A timeout may mean an existing owner is inside synchronous native work.
      // Page detachment likewise must not start an unrelated physical Worker.
      if (error instanceof SharedWorkerConnectionError && (error.reason === 'startup-timeout' || error.reason === 'closed')) {
        throw new LlamaCppBrowserError({ code: 'worker-failed', cause: error });
      }
      if (!disposed) {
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
    const client = await initializeShared({ signal });
    const selected = resolveProfilePreference({ preference: profile, capabilities: sharedProfiles });
    if (client && sharedProfiles?.profiles.some(entry => entry.profile === selected && entry.status === 'available')) {
      usedSharedInference = true;
      setBrowserInferenceWorkerActualMode({ engine: llamaCppSharedWorkerEngine, owner: statusOwner, mode: 'shared', reason: undefined });
      return client;
    }
    usedDedicatedInference = true;
    setBrowserInferenceWorkerActualMode({ engine: llamaCppSharedWorkerEngine, owner: statusOwner, mode: 'dedicated', reason: 'startup-failed' });
    return dedicatedClient();
  }

  return {
    async live({ request, onEvent, onProgress, signal }) {
      switch (request.type) {
      case 'open': {
        const client = await forInference({ profile: request.prepare.options.profile, signal });
        const result = await client.live({ request, onEvent, onProgress, signal });
        liveClient = client;
        return result;
      }
      case 'command': {
        if (!liveClient) {
          throw new LlamaCppBrowserError({ code: 'worker-failed' });
        }
        const result = await liveClient.live({ request, onEvent, onProgress, signal });
        if (isLiveCloseCommand({ command: request.command })) {
          liveClient = undefined;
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
      await liveClient?.interruptLive({ sessionId, turnId });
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
};
