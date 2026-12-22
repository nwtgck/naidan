import type { BrowserInferenceResourceControl, BrowserInferenceResourceReleaseResult, BrowserInferenceResourceSnapshot } from '@/01-models/browser-inference-resources';
import { getBrowserInferenceWorkerMode, setBrowserInferenceWorkerActualMode, subscribeBrowserInferenceWorkerState } from '@/logic/browser-inference-worker-config';
import { observeSharedInferenceWorkers } from '@/logic/shared-inference-worker-discovery';
import { promiseAllKeyed } from '@/utils/promise';
import { sharedWorkerStartupTimeoutMs, type SharedWorkerConnection } from '@/utils/shared-worker-connection';
import { subscribeWorkerNotifications } from '@/utils/worker-transport';
import { imageResourceMemorySchema, type ImageResourceMemory } from '@/features/stable-diffusion-cpp-browser/engine-state';
import { getSharedImageWorkerName, openSharedImageResourceObserver } from './shared-connection';
import { imageResourceReleaseSchema, sharedImageActivitySchema, sharedImageResourceRole, sharedImageWorkerEngine, type SharedImageResourceWorker } from './types';

type Observation = {
  announcedAgain: boolean,
  ready: boolean,
  connection?: SharedWorkerConnection<SharedImageResourceWorker>,
  activity?: Awaited<ReturnType<SharedImageResourceWorker['getResourceActivity']>>,
  manualMemory?: ImageResourceMemory | undefined,
  stop?: () => void,
};

async function withTimeout<T>({ pending, fallback }: { pending: Promise<T>, fallback: T }): Promise<T> {
  const elapsed = Promise.withResolvers<T>();
  const timer = setTimeout(() => elapsed.resolve(fallback), sharedWorkerStartupTimeoutMs);
  try {
    return await Promise.race([pending, elapsed.promise]);
  } finally {
    clearTimeout(timer);
  }
}

export function observeImageSharedResources({ local, hasSharedWorkerConnection }: { local: BrowserInferenceResourceControl, hasSharedWorkerConnection: () => boolean }): BrowserInferenceResourceControl {
  const listeners = new Set<() => void>();
  const modeOwner = {};
  let discovery: { stop?: () => void } | undefined;
  let observation: Observation | undefined;
  let stopWatching: (() => void) | undefined;

  function publish(): void {
    for (const listener of listeners) {
      try {
        listener();
      } catch { /* Resource observers cannot own native lifetime. */ }
    }
  }

  function isBusy(): boolean {
    return local.getStatus() === 'busy' || observation?.activity?.active === true;
  }

  function updateActivity({ current, activity }: { current: Observation, activity: NonNullable<Observation['activity']> }): void {
    if (observation !== current) {
      return;
    }
    if (current.activity?.resourceId !== activity.resourceId) {
      current.manualMemory = undefined;
    }
    current.activity = activity;
    setBrowserInferenceWorkerActualMode({
      engine: sharedImageWorkerEngine,
      mode: activity.active || activity.resourceId !== undefined ? 'shared' : undefined,
      reason: undefined,
      owner: modeOwner,
    });
    publish();
  }

  function closeObservation(): void {
    const current = observation;
    observation = undefined;
    if (current) {
      current.stop?.();
      current.connection?.close();
      setBrowserInferenceWorkerActualMode({ engine: sharedImageWorkerEngine, mode: undefined, reason: undefined, owner: modeOwner });
      publish();
    }
  }

  async function connect({ name }: { name: string }): Promise<void> {
    const subscription = discovery;
    const current: Observation = { announcedAgain: false, ready: false };
    observation = current;
    try {
      const connection = await openSharedImageResourceObserver({ name });
      if (observation !== current) {
        connection.close();
        return;
      }
      current.connection = connection;
      connection.signal.throwIfAborted();
      const disconnected = () => closeObservation();
      connection.signal.addEventListener('abort', disconnected, { once: true });
      const stopActivity = subscribeWorkerNotifications({
        endpoint: connection.endpoint,
        schema: sharedImageActivitySchema,
        listener({ value }) {
          updateActivity({ current, activity: value });
        },
      });
      current.stop = () => {
        stopActivity();
        connection.signal.removeEventListener('abort', disconnected);
      };
      const snapshot = connection.call({ operation: ({ remote }) => remote.getResourceActivity() }).then(value => sharedImageActivitySchema.parse(value));
      const activity = await withTimeout({ pending: snapshot, fallback: undefined });
      if (observation !== current) {
        return;
      }
      if (current.activity === undefined && activity === undefined) {
        closeObservation();
        return;
      }
      current.ready = true;
      // A worker notification newer than the snapshot can arrive before the call resumes.
      if (current.activity === undefined && activity !== undefined) {
        updateActivity({ current, activity });
      }
    } catch {
      if (observation === current) {
        if (current.activity === undefined) {
          closeObservation();
        } else {
          current.ready = true;
        }
      }
    } finally {
      // Preserve a Worker announcement that arrived during a failed attempt.
      if (subscription === discovery && observation === undefined && current.announcedAgain && !current.ready) {
        void connect({ name });
      }
    }
  }

  function syncDiscovery(): void {
    const enabled = listeners.size !== 0 && typeof SharedWorker === 'function' &&
      getBrowserInferenceWorkerMode({ engine: sharedImageWorkerEngine }) === 'shared' && !hasSharedWorkerConnection();
    if (enabled && !discovery) {
      const subscription: { stop?: () => void } = {};
      discovery = subscription;
      subscription.stop = observeSharedInferenceWorkers({
        engine: sharedImageWorkerEngine,
        listener({ name, role }) {
          if (discovery !== subscription || role !== sharedImageResourceRole || name !== getSharedImageWorkerName()) {
            return;
          }
          if (observation === undefined) {
            void connect({ name });
          } else if (!observation.ready) {
            observation.announcedAgain = true;
          }
        },
      });
    } else if (!enabled && discovery) {
      const previous = discovery;
      discovery = undefined;
      previous.stop?.();
      closeObservation();
    }
  }

  async function releaseObserved({ resourceId, idleOnly }: { resourceId: string | undefined, idleOnly?: true }): Promise<BrowserInferenceResourceReleaseResult> {
    const connection = observation?.connection;
    if (!connection || (resourceId !== undefined && observation?.activity?.resourceId !== resourceId)) {
      return 'idle';
    }
    const deadlineAt = Date.now() + sharedWorkerStartupTimeoutMs;
    try {
      const pending = connection.call({ operation: ({ remote }) => remote.releaseResources({ resourceId, deadlineAt, ...(idleOnly && { idleOnly }) }) }).then(value => imageResourceReleaseSchema.parse(value));
      return await withTimeout<BrowserInferenceResourceReleaseResult>({ pending, fallback: 'failed' });
    } catch {
      return 'failed';
    }
  }

  async function inspectObserved(): Promise<ImageResourceMemory | undefined> {
    const current = observation;
    const activity = current?.activity;
    const connection = current?.connection;
    if (!connection || activity?.resourceId === undefined || activity.active) {
      return undefined;
    }
    const { resourceId } = activity;
    const pending = connection.call({ operation: ({ remote }) => remote.inspectResourceMemory({ resourceId }) }).then(value => imageResourceMemorySchema.optional().parse(value));
    const timedOut = Symbol();
    const snapshot = await withTimeout<ImageResourceMemory | undefined | typeof timedOut>({ pending, fallback: timedOut });
    if (observation !== current || current.activity !== activity) {
      return undefined;
    }
    if (snapshot === timedOut) {
      throw new Error('Shared image engine memory inspection timed out');
    }
    // An unavailable result clears the measurement. Transport failures leave
    // the previous reading untouched, just as in the local ownership path.
    current.manualMemory = snapshot;
    return snapshot;
  }

  function readObservedMemory(): BrowserInferenceResourceSnapshot | undefined {
    const activity = observation?.activity;
    if (activity?.resourceId === undefined || activity.wasmCapacityBytes === undefined) {
      return undefined;
    }
    // The Worker publishes the idle Wasm capacity with its state. Automatic
    // refresh never sends a memory request or waits for the GPU.
    return { ...observation?.manualMemory, loadedModelCount: 1, wasmCapacityBytes: activity.wasmCapacityBytes };
  }

  async function readMemory({ manual }: { manual: boolean }): Promise<BrowserInferenceResourceSnapshot | undefined> {
    if (isBusy()) {
      return undefined;
    }
    const readLocal = manual ? local.inspectMemory : local.readMemorySnapshot;
    const status = local.getStatus();
    switch (status) {
    case 'idle': case 'unavailable': return manual ? inspectObserved() : readObservedMemory();
    case 'busy': return undefined;
    case 'resident': break;
    default: {
      const exhaustive: never = status;
      throw new Error(String(exhaustive));
    }
    }
    const observed = observation;
    const activity = observed?.activity;
    if (activity?.resourceId === undefined) {
      return readLocal?.call(local);
    }
    const localSnapshot = await readLocal?.call(local);
    if (isBusy() || observation !== observed || observed?.activity !== activity || localSnapshot?.wasmCapacityBytes === undefined) {
      return undefined;
    }
    const sharedSnapshot = manual ? await inspectObserved() : readObservedMemory();
    if (sharedSnapshot?.wasmCapacityBytes === undefined) {
      return undefined;
    }
    const localBytes = localSnapshot.trackedDeviceBufferBytes;
    const sharedBytes = sharedSnapshot.trackedDeviceBufferBytes;
    return {
      wasmCapacityBytes: localSnapshot.wasmCapacityBytes + sharedSnapshot.wasmCapacityBytes,
      loadedModelCount: (localSnapshot.loadedModelCount ?? local.getLoadedModels?.()?.loadedModelCount ?? 0) + (sharedSnapshot.loadedModelCount ?? 0),
      runtimeProfiles: [...new Set([...(localSnapshot.runtimeProfiles ?? []), ...(sharedSnapshot.runtimeProfiles ?? [])])],
      trackedDeviceBufferBytes: localBytes === undefined || sharedBytes === undefined ? undefined : String(BigInt(localBytes) + BigInt(sharedBytes)),
    };
  }

  return {
    getStatus() {
      if (isBusy()) {
        return 'busy';
      }
      return observation?.activity?.resourceId === undefined ? local.getStatus() : 'resident';
    },
    getLoadedModels() {
      const localModels = local.getLoadedModels?.();
      const resourceId = observation?.activity?.resourceId;
      if (resourceId === undefined || localModels?.models?.some(model => model.resourceId === resourceId)) {
        return localModels;
      }
      return { loadedModelCount: (localModels?.loadedModelCount ?? 0) + 1, models: [...(localModels?.models ?? []), { resourceId, role: 'image' }] };
    },
    getModelActivity() {
      const localActivity = local.getModelActivity?.();
      const { resourceId, loadingResourceId, runningResourceId, buffers } = observation?.activity ?? {};
      const id = loadingResourceId ?? resourceId;
      const measured = buffers && id ? { buffers: [...(localActivity?.buffers ?? []), { resourceId: id, ...buffers }] } : undefined;
      if (loadingResourceId === undefined && runningResourceId === undefined) {
        return measured ? { ...localActivity, ...measured } : localActivity;
      }
      return {
        ...(measured ?? (localActivity?.buffers && { buffers: localActivity.buffers })),
        loadingModels: [...(localActivity?.loadingModels ?? []), ...(loadingResourceId === undefined ? [] : [{ resourceId: loadingResourceId, role: 'image' as const }])],
        runningResourceIds: [...new Set([...(localActivity?.runningResourceIds ?? []), ...(runningResourceId === undefined ? [] : [runningResourceId])])],
      };
    },
    subscribe({ listener }) {
      listeners.add(listener);
      if (!stopWatching) {
        const unsubscribeLocal = local.subscribe({
          listener() {
            syncDiscovery();
            publish();
          },
        });
        const unsubscribeSettings = subscribeBrowserInferenceWorkerState({ listener: syncDiscovery });
        stopWatching = () => {
          unsubscribeLocal();
          unsubscribeSettings();
        };
        syncDiscovery();
      }
      return () => {
        listeners.delete(listener);
        if (listeners.size === 0) {
          stopWatching?.();
          stopWatching = undefined;
          syncDiscovery();
        }
      };
    },
    async release() {
      const results = Object.values(await promiseAllKeyed({ local: local.release(), shared: releaseObserved({ resourceId: undefined }) }));
      return results.includes('failed') ? 'failed' : results.includes('busy') ? 'busy' : results.includes('released') ? 'released' : 'idle';
    },
    async releaseModel({ resourceId, idleOnly }) {
      if (observation?.activity?.resourceId === resourceId) {
        return releaseObserved({ resourceId, idleOnly });
      }
      return local.releaseModel?.({ resourceId, ...(idleOnly && { idleOnly }) }) ?? 'idle';
    },
    inspectMemory: () => readMemory({ manual: true }),
    readMemorySnapshot: () => readMemory({ manual: false }),
  };
}

export const TEST_ONLY = {
};
