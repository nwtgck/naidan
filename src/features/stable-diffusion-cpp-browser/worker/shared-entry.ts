import { acceptSharedWorkerConnection } from '@/utils/shared-worker-connection';
import { advertiseSharedInferenceWorker } from '@/logic/shared-inference-worker-discovery';
import { createSharedImageOwner } from './shared-owner';
import { sharedImageResourceRole, sharedImageWorkerEngine, sharedImageWorkerRole, type SharedImageResourceWorker } from './types';

declare const __PWA_BUILD_ID__: string;
const scope = self as unknown as EventTarget & { close(): void };
const runtimeId = crypto.randomUUID();
const lifetime = new AbortController();
let announce: (() => void) | undefined;
const owner = createSharedImageOwner({
  shutdown() {
    lifetime.abort();
    scope.close();
  },
  onInferenceSettled: () => announce?.(),
});
scope.addEventListener('connect', event => {
  for (const port of (event as MessageEvent<unknown>).ports) {
    acceptSharedWorkerConnection<SharedImageResourceWorker>({
      port,
      engine: sharedImageWorkerEngine,
      roles: [sharedImageWorkerRole, sharedImageResourceRole],
      buildId: __PWA_BUILD_ID__,
      runtimeId,
      watchOwnerExit: true,
      createApi({ role, connection }) {
        if (role === sharedImageResourceRole) {
          return owner.createObserverApi({ connection });
        }
        const api = owner.createApi({ connection });
        announce ??= advertiseSharedInferenceWorker({ engine: sharedImageWorkerEngine, role: sharedImageResourceRole, signal: lifetime.signal });
        return api;
      },
    });
  }
});

export const TEST_ONLY = {
};
