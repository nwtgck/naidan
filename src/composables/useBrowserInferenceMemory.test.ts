import { flushPromises } from '@vue/test-utils';
import { effectScope, ref } from 'vue';
import { describe, expect, it, vi } from 'vitest';
import type { BrowserInferenceResourceControl, BrowserInferenceResourceSnapshot, BrowserInferenceResourceStatus } from '@/01-models/browser-inference-resources';
import { useBrowserInferenceMemory } from './useBrowserInferenceMemory';

describe('browser inference memory observation', () => {
  it('shares idle reads, coalesces a new idle revision and drops the prior model on reload', async () => {
    const callbacks = new Set<() => void>();
    const paused = Promise.withResolvers<BrowserInferenceResourceSnapshot | undefined>();
    let status: BrowserInferenceResourceStatus = 'resident';
    let loading = false;
    let inventoryAvailable = true;
    const readMemorySnapshot = vi.fn<NonNullable<BrowserInferenceResourceControl['readMemorySnapshot']>>()
      .mockResolvedValue({ wasmCapacityBytes: 4, modelIds: ['same-model'] })
      .mockImplementationOnce(() => paused.promise);
    const control: BrowserInferenceResourceControl = {
      getStatus: () => status,
      getLoadedModels: () => inventoryAvailable ? { loadedModelCount: 1, modelIds: ['same-model'] } : undefined,
      getModelActivity: () => loading ? { loadingModels: [{ resourceId: 'same-model' }] } : undefined,
      subscribe({ listener }) {
        callbacks.add(listener);
        return () => callbacks.delete(listener);
      },
      release: async () => 'idle',
      readMemorySnapshot,
    };
    const firstScope = effectScope();
    const secondScope = effectScope();
    const enabled = ref(false);
    const first = firstScope.run(() => useBrowserInferenceMemory({ controls: { llamaCppBrowser: control } }))!;
    const second = secondScope.run(() => useBrowserInferenceMemory({ controls: { llamaCppBrowser: control }, enabled }))!;
    try {
      enabled.value = true;
      await flushPromises();
      expect(readMemorySnapshot).toHaveBeenCalledTimes(1);
      expect(callbacks.size).toBe(1);
      status = 'busy';
      callbacks.forEach(callback => callback());
      status = 'resident';
      callbacks.forEach(callback => callback());
      paused.resolve({ wasmCapacityBytes: 2, modelIds: ['same-model'] });
      await flushPromises();
      expect(readMemorySnapshot).toHaveBeenCalledTimes(2);
      expect(first.snapshots.llamaCppBrowser?.wasmCapacityBytes).toBe(4);
      expect(second.snapshots.llamaCppBrowser?.wasmCapacityBytes).toBe(4);
      status = 'busy';
      loading = true;
      callbacks.forEach(callback => callback());
      await flushPromises();
      expect(first.snapshots.llamaCppBrowser).toBeUndefined();
      expect(readMemorySnapshot).toHaveBeenCalledTimes(2);
      loading = false;
      status = 'resident';
      callbacks.forEach(callback => callback());
      await flushPromises();
      expect(first.snapshots.llamaCppBrowser?.wasmCapacityBytes).toBe(4);
      inventoryAvailable = false;
      status = 'busy';
      callbacks.forEach(callback => callback());
      await flushPromises();
      expect(second.snapshots.llamaCppBrowser).toBeUndefined();
    } finally {
      firstScope.stop();
      secondScope.stop();
    }
    expect(callbacks.size).toBe(0);
  });

  it('leaves a potentially blocking image inspection to manual refresh', async () => {
    const inspectMemory = vi.fn(async () => ({ wasmCapacityBytes: 8 }));
    const control: BrowserInferenceResourceControl = {
      getStatus: () => 'resident',
      subscribe: () => () => {},
      release: async () => 'idle',
      inspectMemory,
    };
    const scope = effectScope();
    const observer = scope.run(() => useBrowserInferenceMemory({ controls: { stableDiffusionCppBrowser: control } }))!;
    try {
      await flushPromises();
      expect(inspectMemory).not.toHaveBeenCalled();
      await observer.refresh({ engine: 'stableDiffusionCppBrowser' });
      expect(inspectMemory).toHaveBeenCalledTimes(1);
      expect(observer.snapshots.stableDiffusionCppBrowser?.wasmCapacityBytes).toBe(8);
    } finally {
      scope.stop();
    }
  });
});
