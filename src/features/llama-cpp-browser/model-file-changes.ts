import { z } from 'zod';

const channelName = 'naidan-llama-cpp-browser-model-files';
const changeSchema = z.object({ id: z.string() });
const listeners = new Set<() => void>();
let channel: BroadcastChannel | undefined;
let listening = false;

function notify(): void {
  for (const listener of listeners) {
    try {
      listener();
    } catch { /* Observers cannot invalidate a committed file change. */ }
  }
}

function listen(): void {
  if (listening || typeof window === 'undefined') {
    return;
  }
  listening = true;
  if (typeof window.BroadcastChannel === 'function') {
    try {
      channel = new window.BroadcastChannel(channelName);
      channel.onmessage = ({ data }) => {
        if (changeSchema.safeParse(data).success) {
          notify();
        }
      };
      return;
    } catch { /* Use the storage event where channels are unavailable. */ }
  }
  window.addEventListener('storage', event => {
    if (event.key !== channelName || event.newValue === null) {
      return;
    }
    try {
      if (changeSchema.safeParse(JSON.parse(event.newValue)).success) {
        notify();
      }
    } catch { /* Ignore unrelated or malformed storage events. */ }
  });
}

export function subscribePersistentModelFileChanges({ listener }: { listener(): void }): () => void {
  listen();
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

/** A hint to recheck readable files. Handles and temporary files stay in their originating tab. */
export function notifyPersistentModelFileChange(): void {
  notify();
  if (typeof window === 'undefined') {
    return;
  }
  listen();
  try {
    const change = { id: `${Date.now()}:${Math.random()}` };
    if (channel) {
      channel.postMessage(change);
    } else {
      window.localStorage.setItem(channelName, JSON.stringify(change));
    }
  } catch { /* A manual refresh can still find the completed files. */ }
}

export const TEST_ONLY = {
};
