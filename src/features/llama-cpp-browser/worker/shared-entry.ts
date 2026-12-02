import { acceptSharedWorkerConnection, type SharedWorkerServerConnection } from '@/utils/shared-worker-connection';
import { createWorkerApi } from './api';
import { configureModelResidency, releaseTemporarySourceScope } from './session';
import { createSharedLlamaOwner, type LlamaCppSharedWorkerApi } from './shared-owner';
import { llamaCppSharedMultiResidentRole, llamaCppSharedWorkerEngine, llamaCppSharedWorkerRole } from './types';

const scope = globalThis as unknown as Pick<EventTarget, 'addEventListener'> & { close(): void };
const runtimeId = crypto.randomUUID();
const connections = new Set<SharedWorkerServerConnection>();
let selectedRole: string | undefined;
const owner = createSharedLlamaOwner({
  api: createWorkerApi({ coordinatedReads: true }),
  releaseTemporarySourceScope,
  retire() {
    for (const connection of connections) {
      connection.revoke({ reason: 'retired' });
    }
    scope.close();
  },
});
scope.addEventListener('connect', event => {
  const port = (event as MessageEvent<unknown>).ports[0];
  if (!port) {
    return;
  }
  const pending = acceptSharedWorkerConnection<LlamaCppSharedWorkerApi>({
    port,
    engine: llamaCppSharedWorkerEngine,
    buildId: __PWA_BUILD_ID__,
    runtimeId,
    roles: [llamaCppSharedWorkerRole, llamaCppSharedMultiResidentRole],
    createApi({ connection, role }) {
      if (selectedRole === undefined) {
        configureModelResidency({ mode: role === llamaCppSharedMultiResidentRole ? 'multiple' : 'single', fileAccess: 'snapshot-opfs' });
        selectedRole = role;
      } else if (selectedRole !== role) {
        throw new Error('The SharedWorker has a different llama.cpp model placement');
      }
      return owner.forConnection({ connection });
    },
  });
  connections.add(pending);
  pending.signal.addEventListener('abort', () => connections.delete(pending), { once: true });
});

export const TEST_ONLY = {
};
