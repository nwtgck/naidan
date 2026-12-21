import { z } from 'zod';
import { BROWSER_INFERENCE_WORKER_ENGINES } from './browser-inference-worker-config';

const bytes = z.number().int().safe().nonnegative();
const footprint = z.strictObject({
  id: z.string().min(1).max(512),
  engine: z.enum(BROWSER_INFERENCE_WORKER_ENGINES),
  role: z.enum(['image', 'speech_dialogue', 'speech_recognition']).optional(),
  busy: z.boolean(),
  loading: z.boolean(),
  gpu: bytes.optional(),
  partial: z.boolean(),
  cpu: bytes.optional(),
  lastUsed: bytes,
  loadedAt: bytes,
});
export type TabModel = z.infer<typeof footprint>;
const message = z.strictObject({
  tab: z.string().min(1).max(64),
  type: z.enum(['hello', 'inventory', 'leave']),
  models: z.array(footprint).max(4096),
});

// Only opaque allocation identities and aggregate counters cross tabs. A peer
// cannot issue commands. Each owner decides whether its own model can be freed.
export function connectInferenceTabs({ onChange }: { onChange: ({ peers }: { peers: ReadonlyMap<string, TabModel[]> }) => void }) {
  const tab = globalThis.crypto?.randomUUID?.() ?? Math.random().toString(36).slice(2);
  const peers = new Map<string, TabModel[]>();
  const seen = new Map<string, number>();
  let channel: BroadcastChannel | undefined;
  let timer: number | undefined;
  let models: TabModel[] = [];
  function send({ type }: { type: 'hello' | 'inventory' | 'leave' }) {
    if (channel) {
      switch (type) {
      case 'inventory': case 'hello': channel.postMessage({ tab, type, models });
        break;
      case 'leave': channel.postMessage({ tab, type, models: [] });
        break;
      default: throw new Error(String(type satisfies never));
      }
    }
  }
  function receive({ data }: { data: unknown }) {
    const parsed = message.safeParse(data);
    if (!parsed.success || parsed.data.tab === tab) {
      return;
    }
    const { tab: source, type, models: entries } = parsed.data;
    if (type === 'hello' && models.length) {
      send({ type: 'inventory' });
    }
    if (type === 'leave' || !entries.length) {
      seen.delete(source);
      if (!peers.delete(source)) {
        return;
      }
    } else {
      seen.set(source, Date.now());
      peers.set(source, entries);
    }
    onChange({ peers });
  }
  function start() {
    if (channel || window.location.origin === 'null' || typeof window.BroadcastChannel !== 'function') {
      return;
    }
    try {
      channel = new window.BroadcastChannel('naidan-model-activity-v1');
    } catch {
      return;
    }
    channel.onmessage = receive;
    send({ type: 'hello' });
    timer = window.setInterval(() => {
      if (models.length) {
        send({ type: 'inventory' });
      }
      // Background tabs can have their timers throttled to one tick per minute.
      for (const [source, time] of seen) {
        if (Date.now() - time > 135000) {
          peers.delete(source);
          seen.delete(source);
          onChange({ peers });
        }
      }
    }, 15000);
  }
  function stop() {
    send({ type: 'leave' });
    channel?.close();
    channel = undefined;
    window.clearInterval(timer);
    peers.clear();
    seen.clear();
    onChange({ peers });
  }
  start();
  window.addEventListener('pagehide', stop);
  window.addEventListener('pageshow', start);
  return {
    tab,
    publish({ entries }: { entries: TabModel[] }) {
      if (JSON.stringify(models) !== JSON.stringify(entries)) {
        models = entries;
        send({ type: 'inventory' });
      }
    },
    close() {
      window.removeEventListener('pagehide', stop);
      window.removeEventListener('pageshow', start);
      stop();
    },
  };
}

export const TEST_ONLY = {
};
