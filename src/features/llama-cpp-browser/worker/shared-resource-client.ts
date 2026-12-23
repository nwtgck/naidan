import { trackSharedInferenceWorker } from '@/logic/shared-inference-worker-lifetime';
import { openSharedWorkerConnection, sharedWorkerStartupTimeoutMs, type SharedWorkerConnection } from '@/utils/shared-worker-connection';
import { subscribeWorkerNotifications } from '@/utils/worker-transport';
import { waitForRuntimeControl } from './client-session';
import type { LlamaCppSharedWorkerApi } from './shared-owner';
import { llamaCppSharedResourcesRole, llamaCppSharedWorkerEngine, modelReleaseAdmissionMs, releaseLoadedModelResultSchema, runtimeControlNow, sharedResourceSnapshotSchema, sharedRuntimeNotificationSchema, workerRuntimeMemorySchema, type ReleaseLoadedModelResult, type WorkerLoadedModels, type WorkerModelActivity } from './types';

export function createSharedLlamaResourceClient({ name, onReady, onChange, onClose }: { name: string, onReady: () => void, onChange: () => void, onClose: () => void }) {
  let connection: SharedWorkerConnection<LlamaCppSharedWorkerApi> | undefined;
  let unsubscribe: (() => void) | undefined;
  let closed = false;
  let busy: boolean | undefined;
  let resident: boolean | undefined;
  let models: WorkerLoadedModels | undefined;
  let activity: WorkerModelActivity | undefined;

  function close(): void {
    if (closed) {
      return;
    }
    closed = true;
    unsubscribe?.();
    connection?.close();
    onClose();
  }

  async function attach(): Promise<void> {
    const worker = new SharedWorker(new URL('./shared-entry.ts', import.meta.url), { type: 'module', name });
    const attached = await openSharedWorkerConnection<LlamaCppSharedWorkerApi>({
      worker,
      engine: llamaCppSharedWorkerEngine,
      role: llamaCppSharedResourcesRole,
      buildId: __PWA_BUILD_ID__,
      startupTimeoutMs: sharedWorkerStartupTimeoutMs,
    });
    if (closed) {
      attached.close();
      return;
    }
    connection = attached;
    trackSharedInferenceWorker({ engine: llamaCppSharedWorkerEngine, connection });
    attached.signal.addEventListener('abort', close, { once: true });
    unsubscribe = subscribeWorkerNotifications({
      endpoint: attached.endpoint,
      schema: sharedRuntimeNotificationSchema,
      listener({ value }) {
        switch (value.kind) {
        case 'naidan-llama-cpp-runtime-stop': case 'naidan-llama-cpp-live-stop': return;
        case 'naidan-llama-cpp-runtime-activity':
          busy = value.busy;
          resident = value.resident;
          break;
        case 'naidan-llama-cpp-loaded-models': models = value.models;
          break;
        case 'naidan-llama-cpp-model-activity': activity = value.activity;
          break;
        default: {
          const exhaustive: never = value;
          throw new Error(String(exhaustive));
        }
        }
        onChange();
      },
    });
    const snapshot = sharedResourceSnapshotSchema.parse(await waitForRuntimeControl({
      result: attached.call({ operation: ({ remote }) => remote.readResourceSnapshot() }),
    }));
    if (closed) {
      return;
    }
    // Notifications received during attachment supersede the initial snapshot.
    busy ??= snapshot.busy;
    resident ??= snapshot.resident;
    models ??= snapshot.models;
    activity ??= snapshot.activity;
    onReady();
    onChange();
  }

  void attach().catch(close);
  return {
    close,
    isSharedRuntimeBusy: () => !closed && busy === true,
    hasClient: () => !closed && resident === true,
    getLoadedModels: () => closed ? undefined : models,
    getModelActivity: () => closed ? undefined : activity,
    async stopAndReleaseResources(): Promise<boolean> {
      if (closed || connection === undefined || (!busy && !resident)) {
        return false;
      }
      const expiresAt = runtimeControlNow() + modelReleaseAdmissionMs;
      await waitForRuntimeControl({ result: connection.call({ operation: ({ remote }) => remote.stopAndReleaseRuntime({ expiresAt }) }) });
      return true;
    },
    async releaseLoadedModel({ modelId, idleOnly }: { modelId: string, idleOnly?: true }): Promise<ReleaseLoadedModelResult> {
      if (closed || connection === undefined || !models?.modelIds?.includes(modelId)) {
        return 'idle';
      }
      const expiresAt = runtimeControlNow() + modelReleaseAdmissionMs;
      return releaseLoadedModelResultSchema.parse(await waitForRuntimeControl({
        result: connection.call({ operation: ({ remote }) => remote.releaseLoadedModel({ modelId, sourceScopeId: undefined, expiresAt, ...(idleOnly && { idleOnly }) }) }),
      }));
    },
    async inspectRuntimeMemory() {
      if (closed || busy || connection === undefined || !resident) {
        return undefined;
      }
      const snapshot = workerRuntimeMemorySchema.optional().parse(await waitForRuntimeControl({
        result: connection.call({ operation: ({ remote }) => remote.inspectRuntimeMemory({ sourceScopeId: undefined }) }),
      }));
      return closed || busy ? undefined : snapshot;
    },
  };
}

export const TEST_ONLY = {
};
