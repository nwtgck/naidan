import { acceptSharedWorkerConnection, type SharedWorkerServerConnection } from '@/utils/shared-worker-connection';
import { advertiseSharedInferenceWorker } from '@/logic/shared-inference-worker-discovery';
import { createWorkerApi } from './api';
import { createIdleModelRelease } from './idle-model-release';
import { configureModelResidency, releaseTemporarySourceScope } from './session';
import { createSharedLlamaOwner, type LlamaCppSharedWorkerApi } from './shared-owner';
import { isDiscoverableLlamaCppSharedWorkerName, llamaCppSharedMultiResidentRole, llamaCppSharedResourcesRole, llamaCppSharedWorkerEngine, llamaCppSharedWorkerRole } from './types';

const scope = globalThis as unknown as Pick<EventTarget, 'addEventListener'> & { close(): void };
const runtimeId = crypto.randomUUID();
const connections = new Set<SharedWorkerServerConnection>();
const discovery = new AbortController();
const discoverable = isDiscoverableLlamaCppSharedWorkerName(Reflect.get(globalThis, 'name'));
let selectedRole: string | undefined;
let announce: (() => void) | undefined;
const idleModelRelease = createIdleModelRelease();
const owner: ReturnType<typeof createSharedLlamaOwner> = createSharedLlamaOwner({
  api: createWorkerApi({
    coordinatedReads: true,
    idleModelRelease,
    postMeasurementDiagnostic: ({ generationId, diagnostic }) => owner.postMeasurementDiagnostic({ generationId, diagnostic }),
  }),
  idleModelRelease,
  releaseTemporarySourceScope,
  onActivity({ busy, resident }) {
    if (!discoverable || selectedRole === undefined) {
      return;
    }
    if (busy && resident) {
      // Capability-only ports never start an engine or publish an address.
      announce ??= advertiseSharedInferenceWorker({ engine: llamaCppSharedWorkerEngine, role: selectedRole, signal: discovery.signal });
    } else if (!busy) {
      announce?.();
    }
  },
  retire() {
    discovery.abort();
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
    watchOwnerExit: true,
    roles: [llamaCppSharedWorkerRole, llamaCppSharedMultiResidentRole, llamaCppSharedResourcesRole],
    createApi({ connection, role }) {
      if (role === llamaCppSharedResourcesRole) {
        if (announce === undefined) {
          throw new Error('No llama.cpp inference route is active at this address');
        }
        return owner.forConnection({ connection, purpose: 'resources' });
      }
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
