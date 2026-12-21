import type { BrowserInferenceBuffers } from '@/01-models/browser-inference-resources';
import { reportModelProgress } from '@/logic/browser-inference-progress';
import type { ImageClient } from '@/features/stable-diffusion-cpp-browser/worker/types';
import type { BrowserInferenceResourceControl, BrowserInferenceResourceReleaseResult } from '@/01-models/browser-inference-resources';
import { getImageResourceMemory, type ImageResourceMemory } from '@/features/stable-diffusion-cpp-browser/engine-state';
import { sharedWorkerStartupTimeoutMs } from '@/utils/shared-worker-connection';

export class ImageEngineBusyError extends Error {
  constructor() {
    super('The local image engine is busy');
    this.name = 'ImageEngineBusyError';
  }
}

type Owner = { stop: AbortController, onReleased: (() => void) | undefined, workerMode: 'dedicated' | undefined };

async function waitForScopedRelease({ completion, signal }: { completion: Promise<void>, signal: AbortSignal }): Promise<void> {
  signal.throwIfAborted();
  const aborted = Promise.withResolvers<never>();
  const abort = () => aborted.reject(signal.reason);
  signal.addEventListener('abort', abort, { once: true });
  try {
    await Promise.race([completion, aborted.promise]);
  } finally {
    signal.removeEventListener('abort', abort);
  }
}

/** One native engine, independent client owners. A late cleanup from one view
 * must never cancel, inspect or release a different owner's generation. */
export function createOwnedImageEngine({ createClient }: {
  createClient: ({ onReleased, onSharedResourcesReleased, onResourcesChanged, workerMode }: { onReleased: () => void, onSharedResourcesReleased: ({ resourceId }: { resourceId: string | undefined }) => void, onResourcesChanged: () => void, workerMode: 'dedicated' | undefined }) => ImageClient,
}) {
  const owners = new Set<Owner>();
  let client: ImageClient | undefined;
  let clientMode: Owner['workerMode'];
  let active: { owner: Owner } | undefined;
  let resident: { owner: Owner, resourceId: string | undefined } | undefined;
  let reservation: { owner: Owner, token: object, stopRequested: boolean, resourceId: string | undefined, close(): void } | undefined;
  let releasingResources = false;
  let scopedRelease: Promise<void> | undefined;
  let nativeGeneration = 0;
  let cacheGeneration = 0;
  let manualMemory: { source: ImageClient, resourceId: string, memory: ImageResourceMemory } | undefined;
  const resourceListeners = new Set<() => void>();
  let lastResourceStatus: ReturnType<BrowserInferenceResourceControl['getStatus']> = 'idle';
  let lastLoadedModelResourceId: string | undefined;
  let lastLoadingResourceId: string | undefined, lastRunningResourceId: string | undefined;
  let lastBuffers: BrowserInferenceBuffers | undefined;
  let lastWasmCapacityBytes: number | undefined;

  function getLoadedModelResourceId(): string | undefined {
    return client?.getLoadedModelResourceId?.();
  }

  function getResourceStatus(): ReturnType<BrowserInferenceResourceControl['getStatus']> {
    if (active || reservation || releasingResources || client?.getSharedInferenceActive?.()) {
      return 'busy';
    }
    return resident || getLoadedModelResourceId() !== undefined ? 'resident' : 'idle';
  }

  function publishResourceStatus(): void {
    if (resourceListeners.size === 0) {
      return;
    }
    const status = getResourceStatus();
    const resourceId = getLoadedModelResourceId();
    const { loadingResourceId, runningResourceId, wasmCapacityBytes, buffers } = client?.getNativeModelActivity?.() ?? {};
    if (status !== lastResourceStatus || resourceId !== lastLoadedModelResourceId || loadingResourceId !== lastLoadingResourceId || runningResourceId !== lastRunningResourceId || wasmCapacityBytes !== lastWasmCapacityBytes || buffers !== lastBuffers) {
      lastBuffers = buffers;
      lastResourceStatus = status;
      lastLoadedModelResourceId = resourceId;
      lastLoadingResourceId = loadingResourceId;
      lastRunningResourceId = runningResourceId;
      lastWasmCapacityBytes = wasmCapacityBytes;
      for (const listener of resourceListeners) {
        try {
          listener();
        } catch { /* Status observers cannot own native lifetime. */ }
      }
    }
  }

  function notify({ owner }: { owner: Owner | undefined }): void {
    try {
      owner?.onReleased?.();
    } catch { /* Observers cannot own native lifetime. */ }
  }
  function released(): void {
    cacheGeneration++;
    manualMemory = undefined;
    const previous = resident?.owner;
    resident = undefined;
    notify({ owner: previous });
    if (active?.owner !== previous) {
      notify({ owner: active?.owner });
    }
    publishResourceStatus();
  }

  function reconcileResident(): void {
    const currentResourceId = getLoadedModelResourceId();
    if (manualMemory !== undefined && (manualMemory.source !== client || manualMemory.resourceId !== currentResourceId)) {
      manualMemory = undefined;
    }
    if (!active && resident?.resourceId !== undefined && resident.resourceId !== currentResourceId &&
      (currentResourceId !== undefined || !client?.getSharedInferenceActive?.())) {
      released();
      return;
    }
    publishResourceStatus();
  }

  function retireClient(): void {
    const retired = client;
    nativeGeneration++;
    client = undefined;
    clientMode = undefined;
    resident = undefined;
    manualMemory = undefined;
    retired?.dispose();
  }
  function collect(): void {
    if (owners.size === 0 && !active && !reservation && !releasingResources) {
      retireClient();
    }
  }

  function stopReservation({ resourceId }: { resourceId: string | undefined }): void {
    if (reservation && (resourceId === undefined || reservation.resourceId === resourceId)) {
      reservation.stopRequested = true;
    }
  }

  function createOwner({ onReleased, workerMode }: { onReleased: (() => void) | undefined, workerMode?: 'dedicated' }): ImageClient {
    const owner: Owner = { stop: new AbortController(), onReleased, workerMode };
    owners.add(owner);
    return {
      reserve({ signal }) {
        signal.throwIfAborted();
        owner.stop.signal.throwIfAborted();
        if (reservation || active || (releasingResources && scopedRelease === undefined)) {
          throw new ImageEngineBusyError();
        }
        const token = {};
        let closing = false;
        function finish(): void {
          if (reservation?.token !== token || !closing || active?.owner === owner) {
            return;
          }
          signal.removeEventListener('abort', close);
          owner.stop.signal.removeEventListener('abort', close);
          reservation = undefined;
          collect();
          publishResourceStatus();
        }
        function close(): void {
          closing = true;
          finish();
        }
        reservation = { owner, token, stopRequested: false, resourceId: undefined, close: finish };
        signal.addEventListener('abort', close, { once: true });
        owner.stop.signal.addEventListener('abort', close, { once: true });
        publishResourceStatus();
        return { release: close };
      },
      async generate({ request, signal, onProgress, onPreview, onDiagnostic }) {
        if (scopedRelease && !active && (reservation === undefined || reservation.owner === owner)) {
          while (scopedRelease) {
            await waitForScopedRelease({ completion: scopedRelease, signal: AbortSignal.any([signal, owner.stop.signal]) });
          }
        }
        owner.stop.signal.throwIfAborted();
        signal.throwIfAborted();
        if (reservation?.owner === owner && reservation.stopRequested) {
          throw new DOMException('Image runtime released', 'AbortError');
        }
        if (active || releasingResources || reservation && reservation.owner !== owner) {
          throw new ImageEngineBusyError();
        }
        if (reservation) {
          reservation.resourceId = undefined;
        }
        const operation = { owner };
        active = operation;
        publishResourceStatus();
        cacheGeneration++;
        if (resident?.owner !== owner) {
          const previous = resident?.owner;
          resident = undefined;
          notify({ owner: previous });
        }
        try {
          if (client && clientMode !== owner.workerMode) {
            retireClient();
          }
          if (!client) {
            const generation = ++nativeGeneration;
            client = createClient({
              onReleased: () => {
              // A disposed native client may deliver a late event. It cannot
              // clear a replacement client's residency or notify its owner.
                if (generation === nativeGeneration && client) {
                  released();
                }
              },
              onSharedResourcesReleased: ({ resourceId }) => {
                if (generation === nativeGeneration) {
                  stopReservation({ resourceId });
                }
              },
              onResourcesChanged: () => {
                if (generation === nativeGeneration) {
                  cacheGeneration++;
                  reconcileResident();
                }
              },
              workerMode: owner.workerMode,
            });
            clientMode = owner.workerMode;
          }
          const result = await client.generate({
            request,
            signal: AbortSignal.any([signal, owner.stop.signal]),
            onProgress({ event }) {
              const activity = client?.getNativeModelActivity?.();
              const resourceId = activity?.loadingResourceId ?? activity?.resourceId;
              if (resourceId !== undefined) {
                reportModelProgress({
                  progress: {
                    engine: 'stableDiffusionCppBrowser',
                    resourceId,
                    phase: event.phase === 'runtime' || event.phase === 'model' ? 'loading' : 'image',
                    completed: event.step,
                    total: event.steps,
                    gpuBytes: event.gpuBytes,
                    cpuBytes: event.cpuBytes,
                  },
                });
              }
              onProgress({ event });
            },
            onPreview,
            onDiagnostic,
          });
          if (!owner.stop.signal.aborted && (!('cancelled' in result) || result.modelResident)) {
            const resourceId = getLoadedModelResourceId();
            resident = { owner, resourceId };
            if (reservation?.owner === owner) {
              reservation.resourceId = resourceId;
            }
          }
          return result;
        } finally {
          // Even an implementation that ignores cancellation retains its slot
          // until the actual generate promise settles, not until abort is sent.
          if (active === operation) {
            active = undefined;
            if (owner.stop.signal.aborted) {
              client?.release({ reason: 'page-exit' });
              if (resident?.owner === owner) {
                resident = undefined;
              }
            }
          }
          reservation?.close();
          collect();
          reconcileResident();
        }
      },
      cancel() {
        if (!owner.stop.signal.aborted && active?.owner === owner) {
          client?.cancel();
        }
      },
      updatePreview({ settings }) {
        if (!owner.stop.signal.aborted && active?.owner === owner) {
          client?.updatePreview({ settings });
        }
      },
      async inspectEngine() {
        if (owner.stop.signal.aborted) {
          return { status: 'unavailable', reason: 'released' };
        }
        if (active) {
          return { status: 'unavailable', reason: 'busy' };
        }
        if (resident?.owner !== owner || !client) {
          return { status: 'unavailable', reason: 'not-loaded' };
        }
        const source = client, generation = cacheGeneration;
        const result = await source.inspectEngine();
        if (owner.stop.signal.aborted || client !== source) {
          return { status: 'unavailable', reason: 'released' };
        }
        if (active) {
          return { status: 'unavailable', reason: 'busy' };
        }
        if (resident?.owner !== owner || generation !== cacheGeneration) {
          return { status: 'unavailable', reason: 'not-loaded' };
        }
        return result;
      },
      release({ reason } = {}) {
        if (owner.stop.signal.aborted || releasingResources || active && active.owner !== owner || reservation && reservation.owner !== owner) {
          return;
        }
        if (active?.owner !== owner && resident?.owner !== owner) {
          return;
        }
        client?.release({ reason });
        if (resident?.owner === owner) {
          resident = undefined;
        }
        notify({ owner });
        publishResourceStatus();
      },
      dispose() {
        if (owner.stop.signal.aborted) {
          return;
        }
        owner.stop.abort();
        owners.delete(owner);
        if (resident?.owner === owner && !active && !releasingResources) {
          client?.release({ reason: 'page-exit' });
          resident = undefined;
        }
        notify({ owner });
        collect();
        publishResourceStatus();
      },
    };
  }

  async function releaseResources({ resourceId, idleOnly }: { resourceId: string | undefined, idleOnly?: true }): Promise<BrowserInferenceResourceReleaseResult> {
    if (releasingResources || (idleOnly && reservation)) {
      return 'busy';
    }
    const source = client;
    let perform: (() => Promise<BrowserInferenceResourceReleaseResult>) | undefined;
    if (resourceId === undefined) {
      stopReservation({ resourceId });
      perform = source?.releaseResources;
    } else {
      const releaseModel = source?.releaseModel;
      if (source?.getLoadedModelResourceId?.() !== resourceId || releaseModel === undefined) {
        return 'idle';
      }
      perform = () => releaseModel({ resourceId, ...(idleOnly && { idleOnly }) });
    }
    if (perform === undefined) {
      return reservation ? 'released' : 'idle';
    }
    const completion = resourceId === undefined ? undefined : Promise.withResolvers<void>();
    releasingResources = true;
    scopedRelease = completion?.promise;
    publishResourceStatus();
    try {
      const result = await perform();
      if (result === 'released' || (resourceId === undefined && result === 'idle')) {
        stopReservation({ resourceId });
        const currentResourceId = source?.getLoadedModelResourceId?.();
        if (resident && client === source && (resourceId === undefined || currentResourceId === undefined || currentResourceId === resourceId)) {
          released();
        }
        return reservation ? 'released' : result;
      }
      return result;
    } catch {
      return 'failed';
    } finally {
      releasingResources = false;
      scopedRelease = undefined;
      completion?.resolve();
      collect();
      publishResourceStatus();
    }
  }

  const resources: BrowserInferenceResourceControl = {
    getStatus: getResourceStatus,
    getLoadedModels() {
      const resourceId = getLoadedModelResourceId();
      return resourceId === undefined ? { loadedModelCount: 0 }
        : { loadedModelCount: 1, models: [{ resourceId, role: 'image' }] };
    },
    getModelActivity() {
      const { resourceId, loadingResourceId, runningResourceId, buffers } = client?.getNativeModelActivity?.() ?? {};
      const id = loadingResourceId ?? resourceId;
      const measured = buffers && id ? { buffers: [{ resourceId: id, ...buffers }] } : undefined;
      if (loadingResourceId !== undefined) {
        return { ...measured, loadingModels: [{ resourceId: loadingResourceId, role: 'image' }] };
      }
      return runningResourceId === undefined ? measured : { ...measured, runningResourceIds: [runningResourceId] };
    },
    subscribe({ listener }) {
      if (resourceListeners.size === 0) {
        lastResourceStatus = getResourceStatus();
        lastLoadedModelResourceId = getLoadedModelResourceId();
        ({ loadingResourceId: lastLoadingResourceId, runningResourceId: lastRunningResourceId, wasmCapacityBytes: lastWasmCapacityBytes, buffers: lastBuffers } = client?.getNativeModelActivity?.() ?? {});
      }
      resourceListeners.add(listener);
      return () => resourceListeners.delete(listener);
    },
    release: () => releaseResources({ resourceId: undefined }),
    releaseModel: ({ resourceId, idleOnly }) => releaseResources({ resourceId, idleOnly }),
    async readMemorySnapshot() {
      const status = getResourceStatus();
      switch (status) {
      case 'resident': break;
      case 'idle': case 'busy': case 'unavailable': return undefined;
      default: {
        const exhaustive: never = status;
        throw new Error(String(exhaustive));
      }
      }
      const activity = client?.getNativeModelActivity?.();
      if (activity?.resourceId === undefined || activity.resourceId !== getLoadedModelResourceId() || activity.wasmCapacityBytes === undefined) {
        return undefined;
      }
      const previous = manualMemory?.source === client && manualMemory?.resourceId === activity.resourceId ? manualMemory.memory : undefined;
      return {
        wasmCapacityBytes: activity.wasmCapacityBytes,
        ...(previous === undefined ? {} : { runtimeProfiles: previous.runtimeProfiles }),
        ...(previous?.trackedDeviceBufferBytes === undefined ? {} : { trackedDeviceBufferBytes: previous.trackedDeviceBufferBytes }),
      };
    },
    async inspectMemory() {
      const source = client;
      if (getResourceStatus() !== 'resident' || !source) {
        return undefined;
      }
      const generation = cacheGeneration;
      const resourceId = getLoadedModelResourceId();
      const timeout = Promise.withResolvers<never>();
      const timer = setTimeout(() => timeout.reject(new Error('Image engine memory inspection timed out')), sharedWorkerStartupTimeoutMs);
      const sameResident = () => client === source && generation === cacheGeneration && resourceId === getLoadedModelResourceId();
      try {
        const pending = resourceId !== undefined && source.inspectResourceMemory !== undefined
          ? source.inspectResourceMemory({ resourceId })
          : source.inspectEngine().then(inspection => getImageResourceMemory({ inspection }));
        const memory = await Promise.race([pending, timeout.promise]);
        if (getResourceStatus() !== 'resident' || !sameResident()) {
          return undefined;
        }
        manualMemory = memory !== undefined && resourceId !== undefined ? { source, resourceId, memory } : undefined;
        return memory;
      } finally {
        clearTimeout(timer);
      }
    },
  };
  return { createOwner, resources, hasSharedWorkerConnection: () => client?.hasSharedWorkerConnection?.() ?? false };
}

export const TEST_ONLY = {
};
