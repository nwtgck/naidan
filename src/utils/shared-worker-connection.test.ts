import { MessageChannel } from 'node:worker_threads';
import { describe, expect, it, vi } from 'vitest';
import { acceptSharedWorkerConnection, openSharedWorkerConnection, sharedWorkerStartupTimeoutMs } from './shared-worker-connection';

type TestApi = {
  run({ requestId }: { requestId: number }): Promise<{ requestId: number, role: string }>,
};

function createPorts() {
  const channel = new MessageChannel();
  const clientPort = channel.port1 as unknown as MessagePort;
  const serverPort = channel.port2 as unknown as MessagePort;
  return {
    worker: Object.assign(new EventTarget(), { port: clientPort }),
    serverPort,
    [Symbol.dispose]() {
      clientPort.close();
      serverPort.close();
    },
  };
}

function createLockManager({ held }: { held: Map<string, object> }) {
  const owned = new Map<string, object>();
  function releaseLocks(): void {
    for (const [name, token] of owned) {
      if (held.get(name) === token) {
        held.delete(name);
      }
    }
    owned.clear();
  }
  return {
    async request<T>(name: string, options: LockOptions, callback: (lock: Lock | null) => T | Promise<T>): Promise<T> {
      expect(options.ifAvailable).toBe(true);
      if (held.has(name)) {
        return callback(null);
      }
      const token = {};
      held.set(name, token);
      owned.set(name, token);
      try {
        return await callback({ name, mode: 'exclusive' });
      } finally {
        if (held.get(name) === token) {
          held.delete(name);
        }
        owned.delete(name);
      }
    },
    releaseLocks,
  };
}

describe('SharedWorker connections', () => {
  it('isolates requests with the same client-side ID and rejects a pending call when its port closes', async () => {
    using first = createPorts();
    using second = createPorts();
    const started = Promise.withResolvers<void>();
    const lateResult = Promise.withResolvers<{ requestId: number, role: string }>();
    const firstServer = acceptSharedWorkerConnection<TestApi>({
      port: first.serverPort,
      engine: 'engine',
      buildId: 'build',
      runtimeId: 'runtime',
      roles: ['writer'],
      createApi: () => ({
        async run() {
          started.resolve();
          return lateResult.promise;
        },
      }),
    });
    const secondServer = acceptSharedWorkerConnection<TestApi>({
      port: second.serverPort,
      engine: 'engine',
      buildId: 'build',
      runtimeId: 'runtime',
      roles: ['reader'],
      createApi: ({ role }) => ({
        async run({ requestId }) {
          return { requestId, role };
        },
      }),
    });
    const firstClient = await openSharedWorkerConnection<TestApi>({ worker: first.worker, engine: 'engine', role: 'writer', buildId: 'build', startupTimeoutMs: sharedWorkerStartupTimeoutMs });
    const secondClient = await openSharedWorkerConnection<TestApi>({ worker: second.worker, engine: 'engine', role: 'reader', buildId: 'build', startupTimeoutMs: sharedWorkerStartupTimeoutMs });
    using _cleanup = {
      [Symbol.dispose]() {
        firstClient.close();
        secondClient.close();
      },
    };

    expect(firstClient.runtimeId).toBe(secondClient.runtimeId);
    expect(firstClient.connectionId).toBe(firstServer.connectionId);
    expect(firstClient.connectionId).not.toBe(secondClient.connectionId);

    const pending = firstClient.call({ operation: ({ remote }) => remote.run({ requestId: 1 }) });
    await started.promise;
    firstClient.close();
    await expect(pending).rejects.toMatchObject({ reason: 'closed' });
    await vi.waitFor(() => expect(firstServer.signal.aborted).toBe(true));
    expect(secondServer.signal.aborted).toBe(false);

    lateResult.resolve({ requestId: 1, role: 'writer' });
    await expect(secondClient.call({ operation: ({ remote }) => remote.run({ requestId: 1 }) })).resolves.toEqual({ requestId: 1, role: 'reader' });
  });

  it('rejects an incompatible build before giving the port a feature API', async () => {
    using ports = createPorts();
    const createApi = vi.fn<() => TestApi>();
    const server = acceptSharedWorkerConnection<TestApi>({
      port: ports.serverPort,
      engine: 'engine',
      buildId: 'new-build',
      runtimeId: 'runtime',
      roles: ['role'],
      createApi,
    });

    await expect(openSharedWorkerConnection<TestApi>({ worker: ports.worker, engine: 'engine', role: 'role', buildId: 'old-build', startupTimeoutMs: sharedWorkerStartupTimeoutMs })).rejects.toMatchObject({ reason: 'protocol-mismatch' });
    expect(createApi).not.toHaveBeenCalled();
    expect(server.signal.aborted).toBe(true);
  });

  it('propagates server retirement to the client and refuses later calls', async () => {
    using ports = createPorts();
    const run = vi.fn<TestApi['run']>();
    const server = acceptSharedWorkerConnection<TestApi>({
      port: ports.serverPort,
      engine: 'engine',
      buildId: 'build',
      runtimeId: 'runtime',
      roles: ['role'],
      createApi: () => ({ run }),
    });
    const client = await openSharedWorkerConnection<TestApi>({ worker: ports.worker, engine: 'engine', role: 'role', buildId: 'build', startupTimeoutMs: sharedWorkerStartupTimeoutMs });
    using _cleanup = {
      [Symbol.dispose]() {
        client.close();
      },
    };
    const aborted = new Promise<void>(resolve => client.signal.addEventListener('abort', () => resolve(), { once: true }));

    server.revoke({ reason: 'retired' });
    expect(server.signal.aborted).toBe(true);
    await aborted;
    await expect(client.call({ operation: ({ remote }) => remote.run({ requestId: 1 }) })).rejects.toMatchObject({ reason: 'retired' });
    expect(run).not.toHaveBeenCalled();
  });

  it('marks an unanswered handshake as a startup timeout', async () => {
    using ports = createPorts();
    await expect(openSharedWorkerConnection<TestApi>({ worker: ports.worker, engine: 'engine', role: 'role', buildId: 'build', startupTimeoutMs: 1 })).rejects.toMatchObject({ reason: 'startup-timeout' });
  });

  it('makes the role available after asynchronous initialization', async () => {
    using ports = createPorts();
    const initialization = Promise.withResolvers<TestApi>();
    const createApi = vi.fn(() => initialization.promise);
    acceptSharedWorkerConnection<TestApi>({
      port: ports.serverPort,
      engine: 'engine',
      buildId: 'build',
      runtimeId: 'runtime',
      roles: ['role'],
      createApi,
    });
    const client = openSharedWorkerConnection<TestApi>({ worker: ports.worker, engine: 'engine', role: 'role', buildId: 'build', startupTimeoutMs: sharedWorkerStartupTimeoutMs });
    const ready = vi.fn();
    void client.then(ready, () => {});
    await vi.waitFor(() => expect(createApi).toHaveBeenCalledOnce());
    expect(ready).not.toHaveBeenCalled();
    initialization.resolve({
      async run({ requestId }) {
        return { requestId, role: 'role' };
      },
    });
    const opened = await client;
    using _close = { [Symbol.dispose]: opened.close };
    await expect(opened.call({ operation: ({ remote }) => remote.run({ requestId: 42 }) })).resolves.toEqual({ requestId: 42, role: 'role' });
  });

  it('detects departure when the page realm releases its proven lock without sending disconnect', async () => {
    using ports = createPorts();
    using _restore = {
      [Symbol.dispose]() {
        vi.unstubAllGlobals();
      },
    };
    const held = new Map<string, object>();
    const pageLocks = createLockManager({ held });
    vi.stubGlobal('navigator', { locks: createLockManager({ held }) });
    const server = acceptSharedWorkerConnection<TestApi>({
      port: ports.serverPort,
      engine: 'engine',
      buildId: 'build',
      runtimeId: 'runtime',
      roles: ['role'],
      createApi: () => ({ run: vi.fn() }),
    });
    vi.stubGlobal('navigator', { locks: pageLocks });
    const client = await openSharedWorkerConnection<TestApi>({ worker: ports.worker, engine: 'engine', role: 'role', buildId: 'build', startupTimeoutMs: sharedWorkerStartupTimeoutMs });
    using _cleanup = {
      [Symbol.dispose]() {
        client.close();
      },
    };

    await expect(server.isOwnerAlive()).resolves.toBe(true);
    expect(held.size).toBe(1);
    pageLocks.releaseLocks();
    expect(server.signal.aborted).toBe(false);
    await expect(server.isOwnerAlive()).resolves.toBe(false);
    server.revoke({ reason: 'lease-expired' });
    await vi.waitFor(() => expect(client.signal.reason).toMatchObject({ reason: 'lease-expired' }));
  });

  it('revokes a watched owner on proven lock release without needing a port message', async () => {
    using ports = createPorts();
    using _restore = { [Symbol.dispose]: () => vi.unstubAllGlobals() };
    const held = new Map<string, object>();
    const pageLocks = createLockManager({ held });
    const workerLocks = createLockManager({ held });
    const waitStarted = Promise.withResolvers<void>();
    const ownerDeparted = Promise.withResolvers<void>();
    vi.stubGlobal('navigator', {
      locks: {
        async request<T>(name: string, options: LockOptions, callback: (lock: Lock | null) => T | Promise<T>): Promise<T> {
          if (options.ifAvailable) {
            return workerLocks.request(name, options, callback);
          }
          expect(held.has(name)).toBe(true);
          waitStarted.resolve();
          await ownerDeparted.promise;
          return callback({ name, mode: 'exclusive' });
        },
      },
    });
    const server = acceptSharedWorkerConnection<TestApi>({
      port: ports.serverPort,
      engine: 'engine',
      buildId: 'build',
      runtimeId: 'runtime',
      roles: ['role'],
      watchOwnerExit: true,
      createApi: () => ({ run: vi.fn() }),
    });
    vi.stubGlobal('navigator', { locks: pageLocks });
    const client = await openSharedWorkerConnection<TestApi>({ worker: ports.worker, engine: 'engine', role: 'role', buildId: 'build', startupTimeoutMs: sharedWorkerStartupTimeoutMs });
    using _close = { [Symbol.dispose]: client.close };
    await waitStarted.promise;
    expect(server.signal.aborted).toBe(false);

    pageLocks.releaseLocks();
    ownerDeparted.resolve();
    await vi.waitFor(() => expect(client.signal.reason).toMatchObject({ reason: 'lease-expired' }));
    expect(server.signal.aborted).toBe(true);
  });

  it('uses a conservative result when the worker never saw the page lock and releases the lock on local close', async () => {
    using ports = createPorts();
    using _restore = {
      [Symbol.dispose]() {
        vi.unstubAllGlobals();
      },
    };
    const pageHeld = new Map<string, object>();
    vi.stubGlobal('navigator', { locks: createLockManager({ held: new Map() }) });
    const server = acceptSharedWorkerConnection<TestApi>({
      port: ports.serverPort,
      engine: 'engine',
      buildId: 'build',
      runtimeId: 'runtime',
      roles: ['role'],
      watchOwnerExit: true,
      createApi: () => ({ run: vi.fn() }),
    });
    vi.stubGlobal('navigator', { locks: createLockManager({ held: pageHeld }) });
    const client = await openSharedWorkerConnection<TestApi>({ worker: ports.worker, engine: 'engine', role: 'role', buildId: 'build', startupTimeoutMs: sharedWorkerStartupTimeoutMs });
    using _cleanup = {
      [Symbol.dispose]() {
        client.close();
      },
    };

    expect(pageHeld.size).toBe(1);
    await expect(server.isOwnerAlive()).resolves.toBe(true);
    client.close();
    await vi.waitFor(() => expect(pageHeld.size).toBe(0));
    await vi.waitFor(() => expect(server.signal.aborted).toBe(true));
  });

  it('still attaches when the browser denies the optional owner lock', async () => {
    using ports = createPorts();
    using _restore = {
      [Symbol.dispose]() {
        vi.unstubAllGlobals();
      },
    };
    vi.stubGlobal('navigator', { locks: { request: vi.fn().mockRejectedValue(new DOMException('Storage access denied', 'SecurityError')) } });
    const server = acceptSharedWorkerConnection<TestApi>({
      port: ports.serverPort,
      engine: 'engine',
      buildId: 'build',
      runtimeId: 'runtime',
      roles: ['role'],
      createApi: ({ role }) => ({
        async run({ requestId }) {
          return { requestId, role };
        },
      }),
    });
    const client = await openSharedWorkerConnection<TestApi>({ worker: ports.worker, engine: 'engine', role: 'role', buildId: 'build', startupTimeoutMs: sharedWorkerStartupTimeoutMs });
    using _cleanup = {
      [Symbol.dispose]() {
        client.close();
      },
    };
    await expect(server.isOwnerAlive()).resolves.toBe(true);
    await expect(client.call({ operation: ({ remote }) => remote.run({ requestId: 1 }) })).resolves.toEqual({ requestId: 1, role: 'role' });
  });

  it('detaches the old port on pagehide and accepts a new port from the restored page', async () => {
    using first = createPorts();
    using second = createPorts();
    const createApi = ({ role }: { role: string }): TestApi => ({
      async run({ requestId }) {
        return { requestId, role };
      },
    });
    const firstServer = acceptSharedWorkerConnection<TestApi>({ port: first.serverPort, engine: 'engine', buildId: 'build', runtimeId: 'runtime', roles: ['role'], createApi });
    const secondServer = acceptSharedWorkerConnection<TestApi>({ port: second.serverPort, engine: 'engine', buildId: 'build', runtimeId: 'runtime', roles: ['role'], createApi });
    const oldClient = await openSharedWorkerConnection<TestApi>({ worker: first.worker, engine: 'engine', role: 'role', buildId: 'build', startupTimeoutMs: sharedWorkerStartupTimeoutMs });
    using _cleanupOldClient = {
      [Symbol.dispose]() {
        oldClient.close();
      },
    };

    window.dispatchEvent(new PageTransitionEvent('pagehide', { persisted: true }));
    expect(oldClient.signal.reason).toMatchObject({ reason: 'closed' });
    await vi.waitFor(() => expect(firstServer.signal.aborted).toBe(true));
    window.dispatchEvent(new PageTransitionEvent('pageshow', { persisted: true }));

    const restoredClient = await openSharedWorkerConnection<TestApi>({ worker: second.worker, engine: 'engine', role: 'role', buildId: 'build', startupTimeoutMs: sharedWorkerStartupTimeoutMs });
    using _cleanupRestoredClient = {
      [Symbol.dispose]() {
        restoredClient.close();
      },
    };
    expect(restoredClient.connectionId).toBe(secondServer.connectionId);
    expect(restoredClient.connectionId).not.toBe(oldClient.connectionId);
    await expect(restoredClient.call({ operation: ({ remote }) => remote.run({ requestId: 1 }) })).resolves.toEqual({ requestId: 1, role: 'role' });
  });
});
