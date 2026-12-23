import { trackSharedInferenceWorker } from '@/logic/shared-inference-worker-lifetime';
import { openSharedWorkerConnection, sharedWorkerStartupTimeoutMs } from '@/utils/shared-worker-connection';
import { sharedImageResourceRole, sharedImageWorkerEngine, sharedImageWorkerRole, type SharedImageResourceWorker, type SharedImageWorker } from './types';

declare const __PWA_BUILD_ID__: string;

export function getSharedImageWorkerName(): string {
  const deploymentPath = new URL(import.meta.env.BASE_URL, document.baseURI).pathname;
  return JSON.stringify([__PWA_BUILD_ID__, deploymentPath, sharedImageWorkerEngine]);
}

function createWorker({ name }: { name: string }): SharedWorker {
  return new SharedWorker(new URL('./shared-entry.ts', import.meta.url), { type: 'module', name });
}

export async function openSharedImageWorker() {
  const worker = createWorker({ name: getSharedImageWorkerName() });
  const connection = await openSharedWorkerConnection<SharedImageWorker>({ worker, engine: sharedImageWorkerEngine, role: sharedImageWorkerRole, buildId: __PWA_BUILD_ID__, startupTimeoutMs: sharedWorkerStartupTimeoutMs });
  trackSharedInferenceWorker({ engine: sharedImageWorkerEngine, connection });
  return connection;
}

export async function openSharedImageResourceObserver({ name }: { name: string }) {
  const worker = createWorker({ name });
  const connection = await openSharedWorkerConnection<SharedImageResourceWorker>({ worker, engine: sharedImageWorkerEngine, role: sharedImageResourceRole, buildId: __PWA_BUILD_ID__, startupTimeoutMs: sharedWorkerStartupTimeoutMs });
  trackSharedInferenceWorker({ engine: sharedImageWorkerEngine, connection });
  return connection;
}

export const TEST_ONLY = {
};
