import { acceptSharedWorkerConnection, openSharedWorkerConnection as connect } from '../../../src/utils/shared-worker-connection';

interface SafeSharedApi {
  read({ request }: { request: { id: string } }): Promise<string>;
}

interface UnsafeSharedApi {
  read({ request }: { request: { callback: () => void } }): Promise<string>;
}

declare const worker: SharedWorker;
declare const port: MessagePort;
declare const safe: SafeSharedApi;
declare const unsafe: UnsafeSharedApi;

const client = { worker, engine: 'engine', role: 'role', buildId: 'build', startupTimeoutMs: 100 };
const server = { port, engine: 'engine', roles: ['role'], buildId: 'build', runtimeId: 'runtime' };

void connect<SafeSharedApi>(client);
acceptSharedWorkerConnection<SafeSharedApi>({ ...server, createApi: () => safe });
void connect<UnsafeSharedApi>(client);
acceptSharedWorkerConnection<UnsafeSharedApi>({ ...server, createApi: () => unsafe });
void connect(client);
