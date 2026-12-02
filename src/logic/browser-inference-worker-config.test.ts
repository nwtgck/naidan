import { expect, it, vi } from 'vitest';
import { getBrowserInferenceWorkerActualMode, getBrowserInferenceWorkerAvailability, setBrowserInferenceWorkerActualMode, subscribeBrowserInferenceWorkerState } from './browser-inference-worker-config';

it('reports the active modes of independent model routes and releases each owner separately', () => {
  vi.stubGlobal('SharedWorker', class {});
  const engine = 'llamaCppBrowser';
  const shared = {};
  const fallback = {};
  const listener = vi.fn();
  const unsubscribe = subscribeBrowserInferenceWorkerState({ listener });
  using cleanup = {
    [Symbol.dispose]() {
      unsubscribe();
      setBrowserInferenceWorkerActualMode({ engine, owner: shared, mode: undefined, reason: undefined });
      setBrowserInferenceWorkerActualMode({ engine, owner: fallback, mode: undefined, reason: undefined });
      vi.unstubAllGlobals();
    },
  };

  setBrowserInferenceWorkerActualMode({ engine, owner: shared, mode: 'shared', reason: undefined });
  setBrowserInferenceWorkerActualMode({ engine, owner: fallback, mode: 'dedicated', reason: 'startup-failed' });
  expect(getBrowserInferenceWorkerActualMode({ engine })).toStrictEqual({ mode: 'mixed', reason: 'startup-failed' });
  expect(getBrowserInferenceWorkerAvailability({ engine })).toStrictEqual({ status: 'available' });
  expect(getBrowserInferenceWorkerActualMode({ engine: 'speechCppBrowser' })).toBeUndefined();

  setBrowserInferenceWorkerActualMode({ engine, owner: fallback, mode: undefined, reason: undefined });
  expect(getBrowserInferenceWorkerActualMode({ engine })).toStrictEqual({ mode: 'shared', reason: undefined });
  setBrowserInferenceWorkerActualMode({ engine, owner: shared, mode: undefined, reason: undefined });
  expect(getBrowserInferenceWorkerActualMode({ engine })).toBeUndefined();
  expect(listener).toHaveBeenCalledTimes(4);
  void cleanup;
});
