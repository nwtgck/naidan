import { BroadcastChannel } from 'node:worker_threads';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { advertiseSharedInferenceWorker, observeSharedInferenceWorkers } from './shared-inference-worker-discovery';

beforeEach(() => {
  vi.stubGlobal('BroadcastChannel', BroadcastChannel);
});

afterEach(() => {
  vi.unstubAllGlobals();
});

it('discovers Workers already running before a new tab observes and Workers that start afterwards', async () => {
  const initial = new AbortController();
  using _initial = { [Symbol.dispose]: () => initial.abort() };
  vi.stubGlobal('name', 'existing-worker');
  advertiseSharedInferenceWorker({ engine: 'llamaCppBrowser', role: 'llama-multiple', signal: initial.signal });

  const receive = vi.fn<Parameters<typeof observeSharedInferenceWorkers>[0]['listener']>();
  using _observer = { [Symbol.dispose]: observeSharedInferenceWorkers({ engine: 'llamaCppBrowser', listener: receive }) };
  await vi.waitFor(() => expect(receive).toHaveBeenCalledWith({ name: 'existing-worker', role: 'llama-multiple' }));

  const later = new AbortController();
  using _later = { [Symbol.dispose]: () => later.abort() };
  vi.stubGlobal('name', 'new-worker');
  advertiseSharedInferenceWorker({ engine: 'llamaCppBrowser', role: 'llama-single', signal: later.signal });
  await vi.waitFor(() => expect(receive).toHaveBeenCalledWith({ name: 'new-worker', role: 'llama-single' }));
});

it('discovers only live advertisements for the requested engine', async () => {
  const obsolete = new AbortController();
  vi.stubGlobal('name', 'obsolete-worker');
  advertiseSharedInferenceWorker({ engine: 'llamaCppBrowser', role: 'llama', signal: obsolete.signal });
  obsolete.abort();

  const live = new AbortController();
  using _live = { [Symbol.dispose]: () => live.abort() };
  vi.stubGlobal('name', 'image-worker');
  advertiseSharedInferenceWorker({ engine: 'stableDiffusionCppBrowser', role: 'image', signal: live.signal });
  vi.stubGlobal('name', 'available-worker');
  advertiseSharedInferenceWorker({ engine: 'llamaCppBrowser', role: 'llama', signal: live.signal });

  const receive = vi.fn<Parameters<typeof observeSharedInferenceWorkers>[0]['listener']>();
  using _observer = { [Symbol.dispose]: observeSharedInferenceWorkers({ engine: 'llamaCppBrowser', listener: receive }) };
  await vi.waitFor(() => expect(receive).toHaveBeenCalledWith({ name: 'available-worker', role: 'llama' }));
  expect(receive.mock.calls.every(([notice]) => notice.name === 'available-worker')).toBe(true);
});
