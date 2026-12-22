import { supportsJspi, supportsMemory64 } from '@/features/stable-diffusion-cpp-browser/capabilities';
import { getImageResourceMemory, type ImageEngineInspection } from '@/features/stable-diffusion-cpp-browser/engine-state';
import { imageDiagnosticEnvelopeSchema } from '@/features/stable-diffusion-cpp-browser/diagnostics';
import { cancelControlSchema, previewControlSchema, previewFrameSchema } from '@/features/stable-diffusion-cpp-browser/types';
import { createImageSessionKeys } from '@/features/stable-diffusion-cpp-browser/session-key';
import { postWorkerNotification, releaseWorkerRemote, subscribeWorkerNotifications, type WorkerRemote, type WorkerServerApi } from '@/utils/worker-transport';
import type { SharedWorkerServerConnection } from '@/utils/shared-worker-connection';
import { createImageWorker } from './impl';
import { sharedImageGenerateRequestSchema } from './shared-model-source';
import { imageResourceInspectRequestSchema, imageResourceReleaseRequestSchema, sharedImageActivitySchema, sharedImageEngineBusyMessage, sharedImageResourcesReleasedSchema, sharedImageWorkerProbeSchema, type ImageWorkerModelActivity, type Report, type SharedImageResourceWorker, type SharedImageWorker } from './types';
import type { SyncBlobReader } from './gguf-file';
import { encodeImagePixels } from './image-output';

declare const FileReaderSync: { new (): SyncBlobReader };

type Generation = {
  connection: SharedWorkerServerConnection,
  runId: number,
  preparation: AbortController,
  worker: ReturnType<typeof createImageWorker> | undefined,
  settleRelease?: () => void,
};
type Resident = { modelKey: string, residentSessionId: string, worker: ReturnType<typeof createImageWorker>, activity: ImageWorkerModelActivity };

export function createSharedImageOwner({ shutdown, onInferenceSettled }: { shutdown: () => void, onInferenceSettled?: () => void }) {
  const residentSessionIdsByConnection = new Map<SharedWorkerServerConnection, string | undefined>();
  const resourceObservers = new Set<SharedWorkerServerConnection>();
  const keys = createImageSessionKeys();
  let generation: Generation | undefined;
  let resourceRelease: ReturnType<SharedImageWorker['releaseResources']> | undefined;
  let occupied = false, retired = false;
  let closingWithoutOwners = false;
  let resident: Resident | undefined;
  let nextResidentSession = 0;
  const gpu = navigator.gpu;
  // A retained image runtime can temporarily wrap requestAdapter for its
  // native dispatcher. Capability probes always use the original method.
  const requestAdapter = gpu?.requestAdapter?.bind(gpu);
  let adapterAvailable: Promise<boolean> | undefined;
  let imageEncodingAvailable: Promise<boolean> | undefined;

  function releaseReport({ report }: { report: Report }): void {
    try {
      releaseWorkerRemote({ remote: report as WorkerRemote<Report> });
    } catch { /* The renderer can detach during admission. */ }
  }

  function getActivity({ receiver }: { receiver: SharedWorkerServerConnection }): Awaited<ReturnType<SharedImageWorker['getResourceActivity']>> {
    const { resourceId, loadingResourceId, runningResourceId, wasmCapacityBytes, buffers } = resident?.activity ?? {};
    const currentUsesResident = generation !== undefined && generation.worker === resident?.worker;
    return {
      type: 'naidan-image-shared-activity-v1',
      active: generation !== undefined && generation.connection !== receiver,
      resourceId,
      loadingResourceId: currentUsesResident ? loadingResourceId : undefined,
      runningResourceId: currentUsesResident ? runningResourceId : undefined,
      ...(buffers && (resourceId || currentUsesResident && loadingResourceId) ? { buffers } : {}),
      ...(wasmCapacityBytes === undefined ? {} : { wasmCapacityBytes }),
    };
  }

  function reportActivity({ receiver }: { receiver: SharedWorkerServerConnection }): void {
    postWorkerNotification({
      endpoint: receiver.endpoint,
      schema: sharedImageActivitySchema,
      value: getActivity({ receiver }),
    });
  }

  function reportActivityToPorts({ except }: { except: SharedWorkerServerConnection | undefined }): void {
    for (const receiver of residentSessionIdsByConnection.keys()) {
      if (receiver !== except) {
        reportActivity({ receiver });
      }
    }
    for (const receiver of resourceObservers) {
      reportActivity({ receiver });
    }
  }

  function retire(): void {
    if (retired) {
      return;
    }
    retired = true;
    for (const connection of residentSessionIdsByConnection.keys()) {
      connection.revoke({ reason: 'retired' });
    }
    revokeResourceObservers();
    // Revoke controls are posted before closing the physical runtime. A
    // terminal native call is never re-entered for destructor cleanup.
    setTimeout(shutdown, 0);
  }

  function revokeResourceObservers(): void {
    for (const connection of resourceObservers) {
      connection.revoke({ reason: 'retired' });
    }
  }

  function retireWithoutOwnersWhenIdle(): void {
    if (!closingWithoutOwners || retired || occupied || resourceRelease !== undefined) {
      return;
    }
    occupied = true;
    void clearResident().then(retire, retire);
  }

  async function clearResident(): Promise<void> {
    const previous = resident;
    if (previous) {
      try {
        await previous.worker.releaseIdle();
      } catch (error) {
        retire();
        throw error;
      } finally {
        resident = undefined;
        if (!retired && (previous.activity.resourceId !== undefined || previous.activity.loadingResourceId !== undefined)) {
          reportActivityToPorts({ except: undefined });
        }
      }
    }
  }

  function modelReleaseBlocked({ resourceId }: { resourceId: string | undefined }): 'idle' | 'busy' | undefined {
    if (resourceId === undefined) {
      return undefined;
    }
    if (resident?.activity.resourceId !== resourceId) {
      return 'idle';
    }
    // The old model can still be freeing its resources while a new run reserves the lane.
    if (generation && generation.worker !== resident.worker) {
      return 'busy';
    }
    return undefined;
  }

  async function inspectResident({ target }: { target: Resident }): Promise<ImageEngineInspection> {
    occupied = true;
    try {
      return await target.worker.inspectEngine();
    } finally {
      if (target.worker.isFailed()) {
        retire();
      }
      occupied = false;
      retireWithoutOwnersWhenIdle();
    }
  }

  async function stopAndRelease({ initiator, resourceId, deadlineAt }: { initiator: SharedWorkerServerConnection, resourceId: string | undefined, deadlineAt: number }): ReturnType<SharedImageWorker['releaseResources']> {
    if (Date.now() >= deadlineAt) {
      throw new Error('Image resource release request expired');
    }
    const blocked = modelReleaseBlocked({ resourceId });
    if (blocked) {
      return blocked;
    }
    const running = generation;
    if (running) {
      const drained = Promise.withResolvers<void>();
      running.settleRelease = drained.resolve;
      running.preparation.abort();
      running.worker?.cancel({ control: { type: 'naidan-image-cancel-v1', runId: running.runId } });
      await drained.promise;
    } else if (occupied) {
      return 'busy';
    }
    if (retired) {
      return running ? 'released' : 'idle';
    }
    const hadResident = resident !== undefined;
    await clearResident();
    for (const [connection, sessionId] of residentSessionIdsByConnection) {
      if (sessionId !== undefined) {
        residentSessionIdsByConnection.set(connection, undefined);
        if (connection !== initiator) {
          postWorkerNotification({
            endpoint: connection.endpoint,
            schema: sharedImageResourcesReleasedSchema,
            value: { type: 'naidan-image-resources-released-v1', ...(resourceId === undefined ? {} : { resourceId }) },
          });
        }
      }
    }
    return running || hadResident ? 'released' : 'idle';
  }

  function createResident({ modelKey }: { modelKey: string }): Resident {
    const worker = createImageWorker({
      reportDiagnostic({ diagnostic }) {
        if (generation?.worker === worker) {
          postWorkerNotification({ endpoint: generation.connection.endpoint, schema: imageDiagnosticEnvelopeSchema, value: { type: 'naidan-image-diagnostic-v1', diagnostic } });
        }
        if (worker.isFailed() && (resident?.worker === worker || generation?.worker === worker)) {
          retire();
        }
      },
      reportPreview({ frame }) {
        if (generation?.worker === worker) {
          postWorkerNotification({ endpoint: generation.connection.endpoint, schema: previewFrameSchema, value: frame });
        }
      },
      reportModelActivity({ activity }) {
        if (!retired && resident?.worker === worker) {
          resident.activity = activity;
          reportActivityToPorts({ except: undefined });
        }
      },
    });
    return { modelKey, residentSessionId: String(++nextResidentSession), worker, activity: {} };
  }

  function createResourcesApi({ connection }: { connection: SharedWorkerServerConnection }): WorkerServerApi<SharedImageResourceWorker> {
    return {
      async getResourceActivity() {
        connection.signal.throwIfAborted();
        return getActivity({ receiver: connection });
      },
      async inspectResourceMemory({ resourceId: requestedResourceId, ...unhandled }) {
        connection.signal.throwIfAborted();
        const { resourceId } = imageResourceInspectRequestSchema.parse({ resourceId: requestedResourceId, ...unhandled });
        const target = resident;
        if (occupied || resourceRelease || retired || !target || target.activity.resourceId !== resourceId) {
          return undefined;
        }
        const inspection = await inspectResident({ target });
        return getImageResourceMemory({ inspection });
      },
      async releaseResources({ resourceId: requestedResourceId, deadlineAt: requestedDeadlineAt, ...unhandled }) {
        connection.signal.throwIfAborted();
        const { resourceId, deadlineAt, idleOnly } = imageResourceReleaseRequestSchema.parse({ resourceId: requestedResourceId, deadlineAt: requestedDeadlineAt, ...unhandled });
        // Inference can start after another tab decided this model was idle.
        if (resourceRelease !== undefined || (idleOnly && generation)) {
          return 'busy';
        }
        const blocked = modelReleaseBlocked({ resourceId });
        if (blocked) {
          return blocked;
        }
        resourceRelease = Promise.resolve().then(() => stopAndRelease({ initiator: connection, resourceId, deadlineAt })).finally(() => {
          resourceRelease = undefined;
          retireWithoutOwnersWhenIdle();
        });
        return resourceRelease;
      },
    };
  }

  function retireIfUnowned(): void {
    if (retired || closingWithoutOwners || residentSessionIdsByConnection.size > 0) {
      return;
    }
    // An attached tab can keep a resident model through a producer reload.
    // A document without a completed port handshake cannot retain the cache.
    if (resourceObservers.size > 0 && resident?.activity.resourceId) {
      return;
    }
    closingWithoutOwners = true;
    revokeResourceObservers();
    retireWithoutOwnersWhenIdle();
  }

  function createObserverApi({ connection }: { connection: SharedWorkerServerConnection }): WorkerServerApi<SharedImageResourceWorker> {
    if (retired || closingWithoutOwners || (residentSessionIdsByConnection.size === 0 && resourceObservers.size === 0)) {
      throw new Error('No running image worker to observe');
    }
    resourceObservers.add(connection);
    connection.signal.addEventListener('abort', () => {
      resourceObservers.delete(connection);
      retireIfUnowned();
    }, { once: true });
    return createResourcesApi({ connection });
  }

  function createApi({ connection }: { connection: SharedWorkerServerConnection }): WorkerServerApi<SharedImageWorker> {
    if (retired || closingWithoutOwners) {
      throw new Error('Image runtime has been retired');
    }
    residentSessionIdsByConnection.set(connection, undefined);
    const api: WorkerServerApi<SharedImageWorker> = {
      ...createResourcesApi({ connection }),
      async probe({ file, profile }) {
        const input = sharedImageWorkerProbeSchema.parse({ file, profile });
        reportActivity({ receiver: connection });
        if (typeof FileReaderSync !== 'function' || typeof DecompressionStream !== 'function' ||
          typeof createImageBitmap !== 'function' || typeof crypto.subtle?.digest !== 'function' || !requestAdapter ||
          (input.profile !== 'webgpu-wasm32-asyncify' && !supportsJspi()) ||
          (input.profile === 'webgpu-wasm64-jspi' && !supportsMemory64())) {
          return false;
        }
        try {
          const bytes = new Uint8Array(new FileReaderSync().readAsArrayBuffer(input.file.slice(0, 1)));
          if (bytes.length !== 1 || bytes[0] !== 42) {
            return false;
          }
          // Image output needs a functioning 2D PNG encoder in this realm,
          // even where the canvas constructor and WebGPU are present.
          const encodingProbe = imageEncodingAvailable ??= encodeImagePixels({
            image: { width: 1, height: 1, pixels: new Uint8ClampedArray([0, 0, 0, 255]) },
            maxEdge: 0,
          }).then(({ png }) => png.type === 'image/png' && png.size > 0, () => false);
          if (!await encodingProbe) {
            if (imageEncodingAvailable === encodingProbe) {
              imageEncodingAvailable = undefined;
            }
            return false;
          }
          const adapterProbe = adapterAvailable ??= requestAdapter().then(value => value !== null, () => false);
          const available = await adapterProbe;
          if (!available && adapterAvailable === adapterProbe) {
            adapterAvailable = undefined;
          }
          return available;
        } catch {
          return false;
        }
      },
      // eslint-disable-next-line local-rules-named-args/require-named-args -- This is the direct Comlink API and the proxied callback must remain top-level.
      async generate(rawInput, report) {
        let input: ReturnType<typeof sharedImageGenerateRequestSchema.parse>;
        try {
          connection.signal.throwIfAborted();
          input = sharedImageGenerateRequestSchema.parse(rawInput);
          if (occupied || resourceRelease || retired) {
            throw retired ? new Error('Image runtime has been retired') : new Error(sharedImageEngineBusyMessage);
          }
        } catch (error) {
          releaseReport({ report });
          throw error;
        }
        const { request, managedSources } = input;
        occupied = true;
        const operation: Generation = { connection, runId: request.runId, preparation: new AbortController(), worker: undefined };
        generation = operation;
        reportActivityToPorts({ except: connection });
        try {
          const modelKey = managedSources === undefined ? JSON.stringify([connection.connectionId, request.sessionId])
            : keys.key({ request, managedSources });
          if (resident?.modelKey !== modelKey) {
            await clearResident();
          }
          operation.preparation.signal.throwIfAborted();
          connection.signal.throwIfAborted();
          resident ??= createResident({ modelKey });
          const accepted = resident;
          operation.worker = accepted.worker;
          const result = await accepted.worker.generate({ ...request, sessionId: accepted.residentSessionId }, report);
          if ('cancelled' in result && !result.modelResident) {
            // A stopped load has already closed its native session and device.
            // The next port must receive a fresh owner, even for the same files.
            resident = undefined;
            return result;
          }
          if (!connection.signal.aborted) {
            residentSessionIdsByConnection.set(connection, accepted.residentSessionId);
          }
          return operation.settleRelease ? { cancelled: true, modelResident: false } : result;
        } catch (error) {
          if (operation.settleRelease && error instanceof DOMException && error.name === 'AbortError') {
            return { cancelled: true, modelResident: false };
          }
          throw error;
        } finally {
          if (operation.worker === undefined) {
            releaseReport({ report });
          }
          if (operation.worker?.isFailed()) {
            retire();
          }
          generation = undefined;
          occupied = false;
          reportActivityToPorts({ except: connection });
          operation.settleRelease?.();
          if (!retired && !closingWithoutOwners) {
            onInferenceSettled?.();
          }
          retireWithoutOwnersWhenIdle();
        }
      },
      async inspectEngine() {
        connection.signal.throwIfAborted();
        if (occupied || resourceRelease) {
          return { status: 'unavailable', reason: 'busy' };
        }
        const target = resident;
        if (retired || !target || target.residentSessionId !== residentSessionIdsByConnection.get(connection)) {
          return { status: 'unavailable', reason: retired ? 'released' : 'not-loaded' };
        }
        return inspectResident({ target });
      },
      cancel({ control }) {
        const parsed = cancelControlSchema.parse(control);
        if (generation?.connection !== connection || generation.runId !== parsed.runId) {
          return;
        }
        generation.preparation.abort();
        generation.worker?.cancel({ control: parsed });
      },
      updatePreview({ control }) {
        const parsed = previewControlSchema.parse(control);
        if (!connection.signal.aborted && generation?.connection === connection && generation.runId === parsed.runId) {
          generation.worker?.updatePreview({ control: parsed });
        }
      },
      async releaseResident() {
        connection.signal.throwIfAborted();
        const attachedResidentSessionId = residentSessionIdsByConnection.get(connection);
        residentSessionIdsByConnection.set(connection, undefined);
        if (retired || occupied || resourceRelease || attachedResidentSessionId === undefined || resident?.residentSessionId !== attachedResidentSessionId) {
          return;
        }
        occupied = true;
        try {
          for (const [attachedConnection, residentSessionId] of residentSessionIdsByConnection) {
            if (residentSessionId === attachedResidentSessionId && !await attachedConnection.isOwnerAlive() &&
              residentSessionIdsByConnection.get(attachedConnection) === attachedResidentSessionId) {
              attachedConnection.revoke({ reason: 'lease-expired' });
            }
          }
          if (!retired && resident?.residentSessionId === attachedResidentSessionId &&
            !Array.from(residentSessionIdsByConnection.values()).includes(attachedResidentSessionId)) {
            await clearResident();
          }
        } finally {
          occupied = false;
          retireWithoutOwnersWhenIdle();
        }
      },
    };
    const stopPreview = subscribeWorkerNotifications({ endpoint: connection.endpoint, schema: previewControlSchema, listener: ({ value }) => api.updatePreview({ control: value }) });
    const stopCancel = subscribeWorkerNotifications({ endpoint: connection.endpoint, schema: cancelControlSchema, listener: ({ value }) => api.cancel({ control: value }) });
    connection.signal.addEventListener('abort', () => {
      stopPreview();
      stopCancel();
      residentSessionIdsByConnection.delete(connection);
      if (generation?.connection === connection) {
        api.cancel({ control: { type: 'naidan-image-cancel-v1', runId: generation.runId } });
      }
      retireIfUnowned();
    }, { once: true });
    return api;
  }
  return { createApi, createObserverApi };
}

export const TEST_ONLY = {
};
