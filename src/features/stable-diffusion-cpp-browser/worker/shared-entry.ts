import { acceptSharedWorkerConnection } from '@/utils/shared-worker-connection';
import { createSharedImageOwner } from './shared-owner';
import { sharedImageWorkerEngine, sharedImageWorkerRole, type SharedImageWorker } from './types';

declare const __PWA_BUILD_ID__: string;
const scope = self as unknown as EventTarget & { close(): void };
const runtimeId = crypto.randomUUID();
const owner = createSharedImageOwner({ shutdown: () => scope.close() });
scope.addEventListener('connect', event => {
  for (const port of (event as MessageEvent<unknown>).ports) {
    acceptSharedWorkerConnection<SharedImageWorker>({ port, engine: sharedImageWorkerEngine, roles: [sharedImageWorkerRole], buildId: __PWA_BUILD_ID__, runtimeId, createApi: owner.createApi });
  }
});

export const TEST_ONLY = {
};
