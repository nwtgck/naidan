import { z } from 'zod';
import {
  exposeWorkerRemote,
  postWorkerNotification,
  releaseWorkerRemote,
  subscribeWorkerNotifications,
  wrapWorkerRemote,
  type WorkerRemote,
  type WorkerServerApi,
} from './worker-transport';

export const sharedWorkerStartupTimeoutMs = 10_000;

const protocolVersion = 2;
const identifierSchema = z.string().min(1).max(256);
const identitySchema = z.strictObject({
  engine: identifierSchema,
  role: identifierSchema,
  buildId: identifierSchema,
  version: z.number().int().nonnegative(),
});
const revokeReasonSchema = z.enum(['retired', 'lease-expired', 'message-error']);
const startupFailureSchema = z.enum(['startup-error', 'protocol-mismatch']);
const clientMessageSchema = z.discriminatedUnion('type', [
  identitySchema.extend({ type: z.literal('shared-worker-connection:hello'), ownerLockId: z.uuid().optional() }),
  z.strictObject({ type: z.literal('shared-worker-connection:attached'), connectionId: identifierSchema }),
  z.strictObject({ type: z.literal('shared-worker-connection:disconnect') }),
]);
const serverMessageSchema = z.discriminatedUnion('type', [
  identitySchema.extend({ type: z.literal('shared-worker-connection:ready'), runtimeId: identifierSchema, connectionId: identifierSchema }),
  z.strictObject({ type: z.literal('shared-worker-connection:startup-failed'), reason: startupFailureSchema }),
  z.strictObject({ type: z.literal('shared-worker-connection:revoked'), reason: revokeReasonSchema }),
]);

type ConnectionErrorReason = z.infer<typeof startupFailureSchema> | z.infer<typeof revokeReasonSchema> | 'startup-timeout' | 'closed' | 'worker-error';

export class SharedWorkerConnectionError extends Error {
  readonly reason: ConnectionErrorReason;

  constructor({ reason, cause }: { reason: ConnectionErrorReason, cause?: unknown }) {
    super(`Shared Worker connection: ${reason}`, { cause });
    this.name = 'SharedWorkerConnectionError';
    this.reason = reason;
  }
}

export type SharedWorkerConnection<Api> = {
  endpoint: MessagePort,
  runtimeId: string,
  connectionId: string,
  signal: AbortSignal,
  readonly remote: WorkerRemote<Api>,
  call<T>({ operation }: { operation: ({ remote }: { remote: WorkerRemote<Api> }) => Promise<T> }): Promise<T>,
  close(): void,
};

export type SharedWorkerServerConnection = {
  endpoint: MessagePort,
  connectionId: string,
  signal: AbortSignal,
  /** An unavailable liveness observation is treated as a potentially live owner. */
  isOwnerAlive(): Promise<boolean>,
  revoke({ reason }: { reason: 'retired' | 'lease-expired' }): void,
};

function getConnectionLocks(): LockManager | undefined {
  try {
    return globalThis.navigator?.locks;
  } catch {
    return undefined;
  }
}

function ownerLockName({ ownerLockId }: { ownerLockId: string }): string {
  return `shared-worker-connection:${ownerLockId}`;
}

async function isOwnerLockHeld({ locks, lockName }: { locks: LockManager, lockName: string }): Promise<boolean | undefined> {
  try {
    return await locks.request(lockName, { mode: 'exclusive', ifAvailable: true }, lock => lock === null);
  } catch {
    return undefined;
  }
}

/** Owns one page's port. A local rejection may precede the end of remote work. */
export function openSharedWorkerConnection<Api>({ worker, engine, role, buildId, startupTimeoutMs }: {
  worker: Pick<SharedWorker, 'port' | 'addEventListener' | 'removeEventListener'>,
  engine: string,
  role: string,
  buildId: string,
  startupTimeoutMs: number,
}): Promise<SharedWorkerConnection<Api>> {
  const endpoint = worker.port;
  const controller = new AbortController();
  const opening = Promise.withResolvers<SharedWorkerConnection<Api>>();
  const pending = new Set<({ error }: { error: SharedWorkerConnectionError }) => void>();
  const identity = { engine, role, buildId, version: protocolVersion };
  const page = typeof window === 'undefined' ? undefined : window;
  let remote: WorkerRemote<Api> | undefined;
  let terminalError: SharedWorkerConnectionError | undefined;
  let releaseOwnerLock: (() => void) | undefined;

  function close({ reason, cause, notify }: { reason: ConnectionErrorReason, cause?: unknown, notify: boolean }): void {
    if (terminalError !== undefined) {
      return;
    }
    const error = new SharedWorkerConnectionError({ reason, cause });
    terminalError = error;
    clearTimeout(startupTimer);
    unsubscribe();
    worker.removeEventListener('error', workerError);
    endpoint.removeEventListener('messageerror', messageError);
    page?.removeEventListener('pagehide', pageHide);
    if (notify) {
      postWorkerNotification({ endpoint, schema: clientMessageSchema, value: { type: 'shared-worker-connection:disconnect' } });
    }
    releaseOwnerLock?.();
    controller.abort(error);
    opening.reject(error);
    for (const reject of pending) {
      reject({ error });
    }
    pending.clear();
    try {
      if (remote !== undefined) {
        releaseWorkerRemote({ remote });
      }
    } catch { /* The port may already have failed. */ }
    endpoint.close();
  }

  function hello({ ownerLockId }: { ownerLockId: string | undefined }): void {
    if (!terminalError) {
      postWorkerNotification({ endpoint, schema: clientMessageSchema, value: { type: 'shared-worker-connection:hello', ...identity, ownerLockId } });
    }
  }

  async function attach(): Promise<void> {
    const locks = getConnectionLocks();
    if (locks === undefined) {
      hello({ ownerLockId: undefined });
      return;
    }
    try {
      const ownerLockId = crypto.randomUUID();
      await locks.request(ownerLockName({ ownerLockId }), { mode: 'exclusive', ifAvailable: true }, lock => {
        if (terminalError) {
          return;
        }
        if (lock === null) {
          hello({ ownerLockId: undefined });
          return;
        }
        const lifetime = Promise.withResolvers<void>();
        releaseOwnerLock = lifetime.resolve;
        // The browser releases this lock when it destroys the owning realm.
        hello({ ownerLockId });
        return lifetime.promise;
      });
    } catch {
      if (releaseOwnerLock === undefined) {
        hello({ ownerLockId: undefined });
      }
    }
  }

  const workerError: EventListener = event => {
    close({ reason: remote === undefined ? 'startup-error' : 'worker-error', cause: event, notify: true });
  };
  const messageError: EventListener = event => {
    close({ reason: 'message-error', cause: event, notify: true });
  };
  const pageHide = () => close({ reason: 'closed', notify: true });
  const startupTimer = setTimeout(() => close({ reason: 'startup-timeout', notify: true }), startupTimeoutMs);
  const unsubscribe = subscribeWorkerNotifications({
    endpoint,
    schema: serverMessageSchema,
    listener({ value }) {
      switch (value.type) {
      case 'shared-worker-connection:startup-failed':
        close({ reason: value.reason, notify: false });
        break;
      case 'shared-worker-connection:revoked':
        close({ reason: value.reason, notify: false });
        break;
      case 'shared-worker-connection:ready': {
        if (remote !== undefined) {
          return;
        }
        if (value.version !== identity.version || value.engine !== engine || value.role !== role || value.buildId !== buildId) {
          close({ reason: 'protocol-mismatch', notify: true });
          return;
        }
        const { runtimeId, connectionId } = value;
        const acceptedRemote = wrapWorkerRemote<Api>({ endpoint });
        remote = acceptedRemote;
        clearTimeout(startupTimer);
        // The server can release an unreachable facade if the client never
        // receives ready. This acknowledgement precedes feature RPCs on this port.
        postWorkerNotification({ endpoint, schema: clientMessageSchema, value: { type: 'shared-worker-connection:attached', connectionId } });
        opening.resolve({
          endpoint,
          runtimeId,
          connectionId,
          signal: controller.signal,
          remote: acceptedRemote,
          close: () => close({ reason: 'closed', notify: true }),
          async call<T>({ operation }: { operation: ({ remote }: { remote: WorkerRemote<Api> }) => Promise<T> }): Promise<T> {
            if (terminalError !== undefined) {
              throw terminalError;
            }
            const result = Promise.withResolvers<T>();
            const reject = ({ error }: { error: SharedWorkerConnectionError }) => result.reject(error);
            pending.add(reject);
            try {
              void operation({ remote: acceptedRemote }).then(result.resolve, result.reject);
            } catch (error) {
              result.reject(error);
            }
            try {
              return await result.promise;
            } finally {
              pending.delete(reject);
            }
          },
        });
        break;
      }
      default: {
        const exhaustive: never = value;
        void exhaustive;
      }
      }
    },
  });
  worker.addEventListener('error', workerError);
  endpoint.addEventListener('messageerror', messageError);
  page?.addEventListener('pagehide', pageHide);
  void attach();
  return opening.promise;
}

/** Accepts a port without exposing feature methods until its peer identifies itself. */
export function acceptSharedWorkerConnection<Api>({ port, engine, buildId, runtimeId, roles, createApi, watchOwnerExit }: {
  port: MessagePort,
  engine: string,
  buildId: string,
  runtimeId: string,
  roles: readonly string[],
  createApi: ({ role, connection }: { role: string, connection: SharedWorkerServerConnection }) => WorkerServerApi<Api> | Promise<WorkerServerApi<Api>>,
  watchOwnerExit?: boolean,
}): SharedWorkerServerConnection {
  const controller = new AbortController();
  const connectionId = crypto.randomUUID();
  const locks = getConnectionLocks();
  let helloReceived = false;
  let accepted = false;
  let knownOwnerLock: { locks: LockManager, lockName: string } | undefined;

  function close({ reason }: { reason: ConnectionErrorReason }): void {
    if (controller.signal.aborted) {
      return;
    }
    clearTimeout(startupTimer);
    unsubscribe();
    port.removeEventListener('messageerror', messageError);
    controller.abort(new SharedWorkerConnectionError({ reason }));
    port.close();
  }

  function revoke({ reason }: { reason: z.infer<typeof revokeReasonSchema> }): void {
    if (!controller.signal.aborted) {
      postWorkerNotification({ endpoint: port, schema: serverMessageSchema, value: { type: 'shared-worker-connection:revoked', reason } });
      close({ reason });
    }
  }

  function failStartup({ reason }: { reason: z.infer<typeof startupFailureSchema> }): void {
    postWorkerNotification({ endpoint: port, schema: serverMessageSchema, value: { type: 'shared-worker-connection:startup-failed', reason } });
    close({ reason });
  }

  async function waitForOwnerExit({ locks, lockName }: { locks: LockManager, lockName: string }): Promise<void> {
    // Contention during the handshake proved this lock belongs to the page.
    // A single pending lock request detects realm destruction without polling.
    await locks.request(lockName, { mode: 'exclusive', signal: controller.signal }, lock => {
      if (lock && !controller.signal.aborted) {
        revoke({ reason: 'lease-expired' });
      }
    });
  }

  async function accept({ role, ownerLockId }: { role: string, ownerLockId: string | undefined }): Promise<void> {
    if (ownerLockId !== undefined && locks !== undefined) {
      const lockName = ownerLockName({ ownerLockId });
      // Contention proves that the page and this worker see the same lock.
      // An available lock during startup could belong to a different namespace.
      if (await isOwnerLockHeld({ locks, lockName }) === true) {
        knownOwnerLock = { locks, lockName };
      }
    }
    if (controller.signal.aborted) {
      return;
    }
    try {
      const api = await createApi({ role, connection });
      if (!controller.signal.aborted) {
        exposeWorkerRemote<Api>({ api, endpoint: port });
      }
    } catch {
      if (!controller.signal.aborted) {
        failStartup({ reason: 'startup-error' });
      }
      return;
    }
    if (controller.signal.aborted) {
      return;
    }
    accepted = true;
    postWorkerNotification({
      endpoint: port,
      schema: serverMessageSchema,
      value: { type: 'shared-worker-connection:ready', engine, role, buildId, version: protocolVersion, runtimeId, connectionId },
    });
    if (watchOwnerExit && knownOwnerLock !== undefined) {
      void waitForOwnerExit(knownOwnerLock).catch(() => {
        // Cancellation and unavailable lock observation leave normal port cleanup in charge.
      });
    }
  }

  const messageError: EventListener = () => revoke({ reason: 'message-error' });
  const connection: SharedWorkerServerConnection = {
    endpoint: port,
    connectionId,
    signal: controller.signal,
    revoke,
    async isOwnerAlive() {
      if (controller.signal.aborted) {
        return false;
      }
      const held = knownOwnerLock === undefined ? undefined : await isOwnerLockHeld(knownOwnerLock);
      return !controller.signal.aborted && held !== false;
    },
  };
  const startupTimer = setTimeout(() => close({ reason: 'startup-timeout' }), sharedWorkerStartupTimeoutMs);
  const unsubscribe = subscribeWorkerNotifications({
    endpoint: port,
    schema: clientMessageSchema,
    listener({ value }) {
      switch (value.type) {
      case 'shared-worker-connection:disconnect':
        close({ reason: 'closed' });
        break;
      case 'shared-worker-connection:attached':
        if (accepted && value.connectionId === connectionId) {
          clearTimeout(startupTimer);
        }
        break;
      case 'shared-worker-connection:hello': {
        if (helloReceived) {
          return;
        }
        if (value.version !== protocolVersion || value.engine !== engine || value.buildId !== buildId || !roles.includes(value.role)) {
          failStartup({ reason: 'protocol-mismatch' });
          return;
        }
        helloReceived = true;
        void accept({ role: value.role, ownerLockId: value.ownerLockId });
        break;
      }
      default: {
        const exhaustive: never = value;
        void exhaustive;
      }
      }
    },
  });
  port.addEventListener('messageerror', messageError);
  return connection;
}

// Export internal state and logic used only for testing here. Do not reference these in production logic.
// ESLint-required for TypeScript modules.
export const TEST_ONLY = {
};
