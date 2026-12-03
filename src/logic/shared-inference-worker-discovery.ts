import { z } from 'zod';
import type { BrowserInferenceWorkerEngine } from '@/01-models/types';

const noticeSchema = z.discriminatedUnion('type', [
  z.strictObject({ type: z.literal('discover') }),
  z.strictObject({ type: z.literal('worker'), name: z.string().min(1).max(4096), role: z.string().min(1).max(128) }),
]);

function openChannel({ engine }: { engine: BrowserInferenceWorkerEngine }): BroadcastChannel | undefined {
  if (__BUILD_MODE_IS_STANDALONE__ || typeof BroadcastChannel !== 'function') {
    return undefined;
  }
  try {
    return new BroadcastChannel(JSON.stringify(['naidan-shared-inference-workers-v1', __PWA_BUILD_ID__, import.meta.env.BASE_URL, engine]));
  } catch {
    return undefined;
  }
}

function post({ channel, notice }: { channel: BroadcastChannel, notice: z.infer<typeof noticeSchema> }): void {
  try {
    channel.postMessage(notice);
  } catch { /* Discovery cannot affect a Worker or its model lifetime. */ }
}

export function advertiseSharedInferenceWorker({ engine, role, signal }: {
  engine: BrowserInferenceWorkerEngine, role: string, signal: AbortSignal | undefined,
}): () => void {
  const name: unknown = Reflect.get(globalThis, 'name');
  const notice = noticeSchema.safeParse({ type: 'worker', name, role });
  if (signal?.aborted || !notice.success) {
    return () => {};
  }
  const channel = openChannel({ engine });
  if (channel === undefined) {
    return () => {};
  }
  // Advertise an address only. Inventory and releases still use the Worker's
  // ordinary connection protocol and the new port's own visibility.
  const announce = () => post({ channel, notice: notice.data });
  channel.addEventListener('message', ({ data }) => {
    const message = noticeSchema.safeParse(data);
    if (message.success && message.data.type === 'discover') {
      announce();
    }
  });
  signal?.addEventListener('abort', () => channel.close(), { once: true });
  announce();
  return announce;
}

export function observeSharedInferenceWorkers({ engine, listener }: {
  engine: BrowserInferenceWorkerEngine, listener: ({ name, role }: { name: string, role: string }) => void,
}): () => void {
  const channel = openChannel({ engine });
  if (channel === undefined) {
    return () => {};
  }
  let observing = true;
  channel.addEventListener('message', ({ data }) => {
    const message = noticeSchema.safeParse(data);
    if (observing && message.success && message.data.type === 'worker') {
      const { name, role } = message.data;
      listener({ name, role });
    }
  });
  // A newly opened tab asks for existing Workers. Those started later announce
  // themselves once, so there is no polling or traffic on the token path.
  post({ channel, notice: { type: 'discover' } });
  return () => {
    observing = false;
    channel.close();
  };
}

export const TEST_ONLY = {
};
