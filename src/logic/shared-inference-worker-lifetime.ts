import { z } from 'zod';
import type { BrowserInferenceWorkerEngine } from '@/01-models/types';
import { SharedWorkerConnectionError, type SharedWorkerConnection, type SharedWorkerServerConnection } from '@/utils/shared-worker-connection';
import { postWorkerNotification, subscribeWorkerNotifications } from '@/utils/worker-transport';
import { registerInferenceWorker } from './browser-inference-worker-lifetime';

type InferencePort = Pick<SharedWorkerConnection<unknown>, 'signal' | 'connectionId' | 'endpoint'>;

const stopRequest = z.strictObject({
  type: z.literal('naidan-inference-worker:force-stop'),
  connectionId: z.string().min(1),
  expiresAt: z.number().int().positive(),
});

// A SharedWorker can only close itself. Its port revocations acknowledge that
// it processed the request, including when inference RPCs are still pending.
async function stopSharedWorker({ connection }: { connection: InferencePort }): Promise<void> {
  const { signal, connectionId, endpoint } = connection;
  if (signal.aborted) {
    return;
  }
  const timeoutMs = 10_000;
  const result = Promise.withResolvers<void>();
  const timeout = setTimeout(() => result.reject(new Error('Shared Worker did not acknowledge shutdown')), timeoutMs);
  const closed = () => {
    if (signal.reason instanceof SharedWorkerConnectionError && signal.reason.reason === 'retired') {
      result.resolve();
    } else {
      result.reject(signal.reason);
    }
  };
  signal.addEventListener('abort', closed, { once: true });
  try {
    postWorkerNotification({ endpoint, schema: stopRequest, value: { type: 'naidan-inference-worker:force-stop', connectionId, expiresAt: Date.now() + timeoutMs } });
    await result.promise;
  } finally {
    clearTimeout(timeout);
    signal.removeEventListener('abort', closed);
  }
}

export function trackSharedInferenceWorker({ engine, connection }: { engine: BrowserInferenceWorkerEngine, connection: InferencePort }): void {
  if (!connection.signal.aborted) {
    const unregister = registerInferenceWorker({ engine, stop: () => stopSharedWorker({ connection }) });
    connection.signal.addEventListener('abort', unregister, { once: true });
  }
}

export function createSharedInferenceWorkerLifetime({ close }: { close: () => void }) {
  const ports = new Set<SharedWorkerServerConnection>();
  let closed = false;
  function shutdown(): void {
    if (closed) {
      return;
    }
    closed = true;
    try {
      for (const connection of ports) {
        connection.revoke({ reason: 'retired' });
      }
    } finally {
      close();
    }
  }
  function track({ connection }: { connection: SharedWorkerServerConnection }): void {
    if (closed) {
      connection.revoke({ reason: 'retired' });
      return;
    }
    ports.add(connection);
    const unsubscribe = subscribeWorkerNotifications({
      endpoint: connection.endpoint,
      schema: stopRequest,
      listener({ value }) {
        // Only a peer that received the handshake for this exact port can
        // request shutdown. Never accept a command via discovery broadcasts.
        if (value.connectionId === connection.connectionId && value.expiresAt > Date.now()) {
          shutdown();
        }
      },
    });
    connection.signal.addEventListener('abort', () => {
      unsubscribe();
      ports.delete(connection);
    }, { once: true });
  }
  return { track, shutdown };
}

export const TEST_ONLY = {
};
