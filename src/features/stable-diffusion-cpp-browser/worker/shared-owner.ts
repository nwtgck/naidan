import { supportsJspi, supportsMemory64 } from '@/features/stable-diffusion-cpp-browser/capabilities';
import { imageDiagnosticEnvelopeSchema } from '@/features/stable-diffusion-cpp-browser/diagnostics';
import { cancelControlSchema, previewControlSchema, previewFrameSchema } from '@/features/stable-diffusion-cpp-browser/types';
import { createImageSessionKeys } from '@/features/stable-diffusion-cpp-browser/session-key';
import { postWorkerNotification, releaseWorkerRemote, subscribeWorkerNotifications, type WorkerRemote, type WorkerServerApi } from '@/utils/worker-transport';
import type { SharedWorkerServerConnection } from '@/utils/shared-worker-connection';
import { createImageWorker } from './impl';
import { sharedImageGenerateRequestSchema } from './shared-model-source';
import { sharedImageWorkerProbeSchema, type Report, type SharedImageWorker } from './types';
import type { SyncBlobReader } from './gguf-file';
import { encodeImagePixels } from './image-output';

declare const FileReaderSync: { new (): SyncBlobReader };

type Generation = {
  connection: SharedWorkerServerConnection,
  runId: number,
  preparation: AbortController,
  worker: ReturnType<typeof createImageWorker> | undefined,
};
type Resident = { modelKey: string, residentSessionId: string, worker: ReturnType<typeof createImageWorker> };

export function createSharedImageOwner({ shutdown }: { shutdown: () => void }) {
  const residentSessionIdsByConnection = new Map<SharedWorkerServerConnection, string | undefined>();
  const keys = createImageSessionKeys();
  let generation: Generation | undefined;
  let occupied = false, retired = false;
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

  function retire(): void {
    if (retired) {
      return;
    }
    retired = true;
    for (const connection of residentSessionIdsByConnection.keys()) {
      connection.revoke({ reason: 'retired' });
    }
    // Revoke controls are posted before closing the physical runtime. A
    // terminal native call is never re-entered for destructor cleanup.
    setTimeout(shutdown, 0);
  }

  async function clearResident(): Promise<void> {
    const previous = resident;
    resident = undefined;
    if (previous) {
      try {
        await previous.worker.releaseIdle();
      } catch (error) {
        retire();
        throw error;
      }
    }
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
    });
    return { modelKey, residentSessionId: String(++nextResidentSession), worker };
  }

  function createApi({ connection }: { connection: SharedWorkerServerConnection }): WorkerServerApi<SharedImageWorker> {
    if (retired) {
      throw new Error('Image runtime has been retired');
    }
    residentSessionIdsByConnection.set(connection, undefined);
    const api: WorkerServerApi<SharedImageWorker> = {
      async probe({ file, profile }) {
        const input = sharedImageWorkerProbeSchema.parse({ file, profile });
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
          if (occupied || retired) {
            throw retired ? new Error('Image runtime has been retired') : new Error('Image engine is busy');
          }
        } catch (error) {
          releaseReport({ report });
          throw error;
        }
        const { request, managedSources } = input;
        occupied = true;
        const operation: Generation = { connection, runId: request.runId, preparation: new AbortController(), worker: undefined };
        generation = operation;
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
          if (!connection.signal.aborted) {
            residentSessionIdsByConnection.set(connection, accepted.residentSessionId);
          }
          return result;
        } finally {
          if (operation.worker === undefined) {
            releaseReport({ report });
          }
          if (operation.worker?.isFailed()) {
            retire();
          }
          generation = undefined;
          occupied = false;
        }
      },
      async inspectEngine() {
        connection.signal.throwIfAborted();
        if (occupied) {
          return { status: 'unavailable', reason: 'busy' };
        }
        const target = resident;
        if (retired || !target || target.residentSessionId !== residentSessionIdsByConnection.get(connection)) {
          return { status: 'unavailable', reason: retired ? 'released' : 'not-loaded' };
        }
        occupied = true;
        try {
          return await target.worker.inspectEngine();
        } finally {
          if (target.worker.isFailed()) {
            retire();
          }
          occupied = false;
        }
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
        if (retired || occupied || attachedResidentSessionId === undefined || resident?.residentSessionId !== attachedResidentSessionId) {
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
    }, { once: true });
    return api;
  }
  return { createApi };
}

export const TEST_ONLY = {
};
