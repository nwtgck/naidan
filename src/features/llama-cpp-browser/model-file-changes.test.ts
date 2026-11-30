import { afterEach, expect, it, vi } from 'vitest';
import { notifyPersistentModelFileChange, subscribePersistentModelFileChanges } from './model-file-changes';

const key = 'naidan-llama-cpp-browser-model-files';

afterEach(() => {
  localStorage.removeItem(key);
  vi.unstubAllGlobals();
});

it('notifies its own tab and handles valid storage hints without echoing them', () => {
  vi.stubGlobal('BroadcastChannel', undefined);
  const listener = vi.fn();
  using subscription = { [Symbol.dispose]: subscribePersistentModelFileChanges({ listener }) };
  void subscription;

  notifyPersistentModelFileChange();
  expect(listener).toHaveBeenCalledOnce();
  const original = localStorage.getItem(key);
  expect(original).toBeTruthy();
  window.dispatchEvent(new StorageEvent('storage', { key, newValue: '{' }));
  expect(listener).toHaveBeenCalledOnce();
  window.dispatchEvent(new StorageEvent('storage', { key, newValue: '{"id":"another-tab"}' }));
  expect(listener).toHaveBeenCalledTimes(2);
  expect(localStorage.getItem(key)).toBe(original);
});
