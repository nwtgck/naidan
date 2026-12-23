import { afterEach, expect, it, vi } from 'vitest';
import { BROWSER_INFERENCE_WORKER_ENGINES, getBrowserInferenceWorkerActualMode, getBrowserInferenceWorkerAvailability, getBrowserInferenceWorkerMode, setBrowserInferenceWorkerActualMode, setBrowserInferenceWorkerAvailability, setBrowserInferenceWorkerPreferences, subscribeBrowserInferenceWorkerState } from './browser-inference-worker-config';

afterEach(() => {
  vi.unstubAllGlobals();
  setBrowserInferenceWorkerPreferences({ modes: undefined, modelPlacement: undefined });
  for (const engine of BROWSER_INFERENCE_WORKER_ENGINES) {
    setBrowserInferenceWorkerAvailability({ engine, availability: { status: 'available' } });
  }
});

it.each([
  { environment: 'hosted', supported: true, expected: 'shared' },
  { environment: 'hosted', supported: false, expected: 'dedicated' },
  { environment: 'standalone', supported: true, expected: 'dedicated' },
])('defaults all engines to $expected in $environment with SharedWorker support = $supported', ({ environment, supported, expected }) => {
  vi.stubGlobal('__BUILD_MODE_IS_STANDALONE__', environment === 'standalone');
  vi.stubGlobal('SharedWorker', supported ? class {} : undefined);
  for (const engine of BROWSER_INFERENCE_WORKER_ENGINES) {
    expect(getBrowserInferenceWorkerMode({ engine })).toBe(expected);
  }
});

it('resolves missing preferences per engine and keeps explicit choices across availability changes', () => {
  vi.stubGlobal('SharedWorker', class {});
  setBrowserInferenceWorkerPreferences({ modes: { llamaCppBrowser: 'dedicated' }, modelPlacement: undefined });
  const engine = 'stableDiffusionCppBrowser';
  setBrowserInferenceWorkerAvailability({ engine, availability: { status: 'unavailable', reason: 'not-implemented' } });
  expect(getBrowserInferenceWorkerMode({ engine: 'llamaCppBrowser' })).toBe('dedicated');
  expect(getBrowserInferenceWorkerMode({ engine })).toBe('dedicated');
  expect(getBrowserInferenceWorkerMode({ engine: 'speechCppBrowser' })).toBe('shared');
  setBrowserInferenceWorkerAvailability({ engine, availability: { status: 'available' } });
  expect(getBrowserInferenceWorkerMode({ engine })).toBe('shared');
  setBrowserInferenceWorkerAvailability({ engine, availability: { status: 'unavailable', reason: 'startup-failed' } });
  expect(getBrowserInferenceWorkerMode({ engine })).toBe('shared');
  setBrowserInferenceWorkerPreferences({ modes: undefined, modelPlacement: undefined });
  expect(getBrowserInferenceWorkerMode({ engine: 'llamaCppBrowser' })).toBe('shared');
});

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
