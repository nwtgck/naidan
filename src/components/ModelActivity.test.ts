import { flushPromises, mount } from '@vue/test-utils';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { ref } from 'vue';
import type { BrowserInferenceResourceControl } from '@/01-models/browser-inference-resources';
import { gibibyte } from '@/01-models/browser-inference-memory';
import type { Settings } from '@/01-models/types';
import { reportModelProgress } from '@/logic/browser-inference-progress';
import { setBrowserInferenceWorkerPreferences } from '@/logic/browser-inference-worker-config';
import { ensureAllStringsForTest } from '@/strings/utils.test-support';
import ModelActivity from './ModelActivity.vue';

const engines = vi.hoisted(() => {
  function createControl() {
    return {
      getStatus: vi.fn<BrowserInferenceResourceControl['getStatus']>(),
      getLoadedModels: vi.fn<NonNullable<BrowserInferenceResourceControl['getLoadedModels']>>(),
      getModelActivity: vi.fn<NonNullable<BrowserInferenceResourceControl['getModelActivity']>>(),
      subscribe: vi.fn<BrowserInferenceResourceControl['subscribe']>(),
      release: vi.fn<BrowserInferenceResourceControl['release']>(),
      releaseModel: vi.fn<NonNullable<BrowserInferenceResourceControl['releaseModel']>>(),
      readMemorySnapshot: vi.fn<NonNullable<BrowserInferenceResourceControl['readMemorySnapshot']>>(),
    };
  }
  return { llama: createControl(), image: createControl(), speech: createControl() };
});
vi.mock('@/features/llama-cpp-browser', () => ({ llamaCppBrowserResources: engines.llama }));
vi.mock('@/features/stable-diffusion-cpp-browser/inference/engine', () => ({ stableDiffusionCppBrowserResources: engines.image }));
vi.mock('@/features/speech-cpp-browser/resources', () => ({ speechCppBrowserResources: engines.speech }));
const settings = ref({ storageType: 'local', experimental: undefined as Settings['experimental'] });
vi.mock('@/composables/useSettings', () => ({
  useSettings: () => ({
    settings,
    initialized: ref(true),
    captureExperimentalStorage: () => () => true,
    async updateExperimentalForStorage({ updater }: { updater: ({ experimental }: { experimental: Settings['experimental'] }) => Settings['experimental'] }) {
      settings.value.experimental = updater({ experimental: settings.value.experimental });
      return 'saved';
    },
  }),
}));

function notify({ engine }: { engine: typeof engines.llama }) {
  for (const [{ listener }] of engine.subscribe.mock.calls) {
    listener();
  }
}

beforeEach(async () => {
  vi.resetAllMocks();
  for (const engine of Object.values(engines)) {
    engine.getStatus.mockReturnValue('idle');
    engine.subscribe.mockReturnValue(() => {});
    engine.releaseModel.mockImplementation(async () => {
      engine.getLoadedModels.mockReturnValue({ loadedModelCount: 0 });
      engine.getStatus.mockReturnValue('idle');
      notify({ engine });
      return 'released';
    });
  }
  settings.value.experimental = undefined;
  await ensureAllStringsForTest({ locale: 'en' });
});

afterEach(() => {
  vi.unstubAllGlobals();
  setBrowserInferenceWorkerPreferences({ modes: undefined, modelPlacement: undefined });
});

function loadedLm() {
  const webGpu = { status: 'measured', trackedBytes: String(5 * gibibyte) } as const;
  engines.llama.getStatus.mockReturnValue('resident');
  engines.llama.getLoadedModels.mockReturnValue({ loadedModelCount: 1, modelIds: ['private/A:Q4'] });
  engines.llama.readMemorySnapshot.mockResolvedValue({
    wasmCapacityBytes: 50 * gibibyte,
    models: [{ resourceId: 'private/A:Q4', webGpu }],
    allocations: [{ runtimeId: 'runtime', allocationId: '1', resourceId: 'private/A:Q4', webGpu }],
  });
}

function mountActivity({ expanded = true, selector = false } = {}) {
  const wrapper = mount(ModelActivity, {
    props: { expanded, surface: selector ? 'selector' : undefined },
    global: { stubs: { teleport: !selector } },
  });
  return {
    wrapper,
    [Symbol.dispose]() {
      wrapper.unmount();
    },
  };
}

it('hides an empty indicator, shows measured bytes in the collapsed sidebar and unloads a resident model', async () => {
  using pane = mountActivity({ expanded: false });
  const { wrapper } = pane;
  expect(wrapper.find('button').exists()).toBe(false);
  loadedLm();
  notify({ engine: engines.llama });
  await flushPromises();
  const trigger = wrapper.get('[data-testid="sidebar-model-memory"]');
  expect(trigger.text()).toContain('5.0');
  expect(trigger.text()).toContain('—');
  expect(trigger.text()).not.toContain('50.0');
  await trigger.trigger('click');
  expect(wrapper.text()).toContain('A · Q4');
  await wrapper.get('[data-testid="memory-release"]').trigger('click');
  await flushPromises();
  expect(engines.llama.releaseModel).toHaveBeenCalledWith({ resourceId: 'private/A:Q4', idleOnly: true });
  expect(wrapper.text()).toContain('No models loaded');
  await wrapper.get('[data-testid="memory-close"]').trigger('click');
  expect(wrapper.find('button').exists()).toBe(false);
});

it.each([
  { surface: 'expanded sidebar', expanded: true, selector: false },
  { surface: 'collapsed sidebar', expanded: false, selector: false },
  { surface: 'model selector', expanded: true, selector: true },
])('shows the activity dot only in the model selector and keeps status accessible in the $surface', async ({ expanded, selector }) => {
  loadedLm();
  engines.llama.getStatus.mockReturnValue('busy');
  engines.llama.getModelActivity.mockReturnValue({ runningResourceIds: ['private/A:Q4'] });
  using pane = mountActivity({ expanded, selector });
  await flushPromises();
  const trigger = pane.wrapper.get(selector ? '[data-testid="model-selector-memory"]' : '[data-testid="sidebar-model-memory"]');
  expect(trigger.find('[data-testid="memory-active-dot"]').exists()).toBe(selector);
  expect(trigger.attributes('aria-label')).toContain('Running');
  expect(trigger.attributes('title')).toContain('Running');
});

it('preserves the selector on back and submits settings through the same panel without native selects', async () => {
  vi.stubGlobal('SharedWorker', class {});
  loadedLm();
  settings.value.experimental = { llamaCppBrowser: { contextTokens: 8192 }, browserInferenceMemory: { cpuBytes: 3 * gibibyte } };
  using pane = mountActivity({ selector: true });
  const { wrapper } = pane;
  await flushPromises();
  await wrapper.get('[data-testid="model-selector-memory"]').trigger('click');
  await wrapper.get('[data-testid="memory-open-settings"]').trigger('click');
  expect(wrapper.get('[data-testid="memory-sharing-shared"]').attributes('aria-pressed')).toBe('true');
  expect(wrapper.find('select').exists()).toBe(false);
  await wrapper.get('[data-testid="memory-policy"]').trigger('click');
  await wrapper.get('[data-testid="settings-select-option-memory-saving"]').trigger('click');
  await wrapper.get('[data-testid="memory-count-value"]').setValue('4');
  await wrapper.get('[data-testid="memory-gpu-value"]').setValue('16.5');
  await wrapper.get('[data-testid="memory-settings"]').trigger('submit');
  await flushPromises();
  expect(settings.value.experimental).toEqual({
    llamaCppBrowser: { contextTokens: 8192, maxResidentModels: 4, memoryPolicy: 'memory-saving' },
    browserInferenceMemory: { gpuBytes: 16.5 * gibibyte, cpuBytes: 3 * gibibyte },
  });
  await wrapper.get('[data-testid="memory-back"]').trigger('click');
  expect(wrapper.emitted('update:open')?.at(-1)).toEqual([false]);
});

it('shows a per-engine opt-out and restores sharing only after applying the reset', async () => {
  vi.stubGlobal('SharedWorker', class {});
  settings.value.experimental = { browserInferenceWorkers: { llamaCppBrowser: 'dedicated' } };
  loadedLm();
  using pane = mountActivity();
  const { wrapper } = pane;
  await flushPromises();
  await wrapper.get('[data-testid="sidebar-model-memory"]').trigger('click');
  await wrapper.get('[data-testid="memory-open-settings"]').trigger('click');
  expect(wrapper.get('[data-testid="memory-sharing-individual"]').attributes('aria-pressed')).toBe('true');
  const switches = wrapper.findAll<HTMLInputElement>('[data-testid="memory-settings"] input[role="switch"]');
  expect(switches.map(row => row.element.checked)).toEqual([false, true, true]);
  await wrapper.get('[data-testid="memory-sharing-dedicated"]').trigger('click');
  await wrapper.get('[data-testid="memory-sharing-individual"]').trigger('click');
  expect(wrapper.findAll<HTMLInputElement>('[data-testid="memory-settings"] input[role="switch"]').map(row => row.element.checked)).toEqual([false, false, false]);
  await wrapper.get('[data-testid="memory-reset"]').trigger('click');
  expect(wrapper.get('[data-testid="memory-sharing-shared"]').attributes('aria-pressed')).toBe('true');
  expect(settings.value.experimental.browserInferenceWorkers).toEqual({ llamaCppBrowser: 'dedicated' });
  await wrapper.get('[data-testid="memory-settings"]').trigger('submit');
  await flushPromises();
  expect(settings.value.experimental.browserInferenceWorkers?.llamaCppBrowser).toBeUndefined();
});

it('saves only the engine opted out of the shared default', async () => {
  vi.stubGlobal('SharedWorker', class {});
  loadedLm();
  using pane = mountActivity();
  const { wrapper } = pane;
  await flushPromises();
  await wrapper.get('[data-testid="sidebar-model-memory"]').trigger('click');
  await wrapper.get('[data-testid="memory-open-settings"]').trigger('click');
  await wrapper.get('[data-testid="memory-sharing-individual"]').trigger('click');
  const switches = wrapper.findAll<HTMLInputElement>('[data-testid="memory-settings"] input[role="switch"]');
  expect(switches.map(row => row.element.checked)).toEqual([true, true, true]);
  await switches[1]!.setValue(false);
  await wrapper.get('[data-testid="memory-settings"]').trigger('submit');
  await flushPromises();
  expect(settings.value.experimental?.browserInferenceWorkers).toStrictEqual({ stableDiffusionCppBrowser: 'dedicated' });
});

it('keeps the memory panel on dedicated workers when sharing is unavailable', async () => {
  vi.stubGlobal('SharedWorker', undefined);
  loadedLm();
  using pane = mountActivity();
  const { wrapper } = pane;
  await flushPromises();
  await wrapper.get('[data-testid="sidebar-model-memory"]').trigger('click');
  await wrapper.get('[data-testid="memory-open-settings"]').trigger('click');
  expect(wrapper.get('[data-testid="memory-sharing-dedicated"]').attributes('aria-pressed')).toBe('true');
  expect(wrapper.get<HTMLButtonElement>('[data-testid="memory-sharing-shared"]').element.disabled).toBe(true);
});

it('shows load progress and token throughput with one-click unload for an active resident', async () => {
  loadedLm();
  engines.llama.getStatus.mockReturnValue('busy');
  const entry = { resourceId: 'private/A:Q4', modelId: 'private/A:Q4' };
  engines.llama.getModelActivity.mockReturnValue({ loadingModels: [entry] });
  using pane = mountActivity();
  const { wrapper } = pane;
  const base = { resourceId: entry.resourceId, engine: 'llamaCppBrowser', total: 100 } as const;
  reportModelProgress({ progress: { ...base, phase: 'loading', completed: 38 } });
  await flushPromises();
  const trigger = wrapper.get('[data-testid="sidebar-model-memory"]');
  expect(trigger.text()).toContain('0 models');
  await trigger.trigger('click');
  expect(wrapper.get('[role="progressbar"]').attributes('aria-valuenow')).toBe('38');
  engines.llama.getModelActivity.mockReturnValue({ runningResourceIds: [entry.resourceId] });
  notify({ engine: engines.llama });
  using clock = vi.spyOn(performance, 'now').mockReturnValue(100);
  reportModelProgress({ progress: { ...base, phase: 'generating', completed: 1 } });
  clock.mockReturnValue(600);
  reportModelProgress({ progress: { ...base, phase: 'generating', completed: 11 } });
  await flushPromises();
  expect(trigger.text()).toContain('1 model');
  expect(wrapper.text()).toContain('20.0 tok/s');
  await wrapper.get('[data-testid="memory-release"]').trigger('click');
  expect(engines.llama.releaseModel).toHaveBeenCalledExactlyOnceWith({ resourceId: entry.resourceId });
  expect(engines.llama.release).not.toHaveBeenCalled();
});

it('uses the measured image load against older LM buffers and never interrupts a busy engine', async () => {
  loadedLm();
  using pane = mountActivity();
  await flushPromises();
  engines.image.getStatus.mockReturnValue('busy');
  engines.image.getModelActivity.mockReturnValue({ loadingModels: [{ resourceId: 'image', role: 'image' }] });
  notify({ engine: engines.image });
  const base = { engine: 'stableDiffusionCppBrowser', resourceId: 'image', phase: 'loading', completed: 1, total: 1, cpuBytes: 2 * gibibyte } as const;
  reportModelProgress({ progress: { ...base, gpuBytes: 11 * gibibyte } });
  await flushPromises();
  expect(engines.llama.releaseModel).not.toHaveBeenCalled();
  engines.llama.getStatus.mockReturnValue('busy');
  engines.llama.getModelActivity.mockReturnValue({ runningResourceIds: ['private/A:Q4'] });
  notify({ engine: engines.llama });
  reportModelProgress({ progress: { ...base, gpuBytes: 32 * gibibyte } });
  await flushPromises();
  expect(engines.llama.releaseModel).not.toHaveBeenCalled();
  engines.llama.getStatus.mockReturnValue('resident');
  engines.llama.getModelActivity.mockReturnValue(undefined);
  notify({ engine: engines.llama });
  await flushPromises();
  expect(engines.llama.releaseModel).toHaveBeenCalledOnce();
  expect(engines.image.releaseModel).not.toHaveBeenCalled();
  expect(pane.wrapper.text()).toContain('32.0');
});

it('uses idle CPU snapshots and rechecks after each release when an image model exceeds the target alone', async () => {
  setBrowserInferenceWorkerPreferences({ modes: undefined, modelPlacement: undefined, memoryLimits: { cpuBytes: 16 * gibibyte } });
  const ids = ['A', 'B'];
  engines.llama.getStatus.mockReturnValue('resident');
  engines.llama.getLoadedModels.mockImplementation(() => ({ loadedModelCount: ids.length, modelIds: [...ids] }));
  engines.llama.readMemorySnapshot.mockImplementation(async () => ({
    allocations: ids.map(resourceId => ({
      resourceId,
      allocationId: resourceId,
      runtimeId: 'rt',
      cpuBytes: (resourceId === 'A' ? 5 : 4) * gibibyte,
      webGpu: { status: 'not_used' },
    })),
  }));
  engines.llama.releaseModel.mockImplementation(async ({ resourceId }) => {
    ids.splice(ids.indexOf(resourceId), 1);
    notify({ engine: engines.llama });
    return 'released';
  });
  using pane = mountActivity();
  await flushPromises();
  expect(pane.wrapper.text()).toContain('9.0');
  engines.image.getStatus.mockReturnValue('busy');
  engines.image.getModelActivity.mockReturnValue({ loadingModels: [{ resourceId: 'image', role: 'image' }] });
  notify({ engine: engines.image });
  reportModelProgress({
    progress: {
      engine: 'stableDiffusionCppBrowser',
      resourceId: 'image',
      phase: 'loading',
      completed: 1,
      total: 1,
      cpuBytes: 32 * gibibyte,
    },
  });
  await flushPromises();
  expect(engines.llama.releaseModel.mock.calls).toEqual([[{ resourceId: 'A', idleOnly: true }], [{ resourceId: 'B', idleOnly: true }]]);
  expect(pane.wrapper.text()).toContain('32.0');
  expect(engines.image.releaseModel).not.toHaveBeenCalled();
});

it('joins a running shared model with its peer memory before idle inspection is possible', async () => {
  let receive: (({ data }: { data: unknown }) => void) | undefined;
  const postMessage = vi.fn();
  vi.stubGlobal('BroadcastChannel', class {
    postMessage = postMessage;

    set onmessage(callback: ({ data }: { data: unknown }) => void) {
      receive = callback;
    }

    close() {}
  });
  const resourceId = 'host/Muse-Glimmer-1.5-30B-GGUF:INT4-Q4_K';
  engines.llama.getStatus.mockReturnValue('busy');
  engines.llama.getLoadedModels.mockReturnValue({
    modelIds: [resourceId],
    loadedModelCount: 1,
    modelAllocations: [{ runtimeId: 'shared-worker', allocationId: '1', resourceId }],
  });
  engines.llama.getModelActivity.mockReturnValue({ runningResourceIds: [resourceId] });
  using pane = mountActivity();
  await flushPromises();
  const model = {
    id: JSON.stringify(['shared-worker', '1']),
    engine: 'llamaCppBrowser',
    loading: false,
    busy: true,
    gpu: Math.round(15.6 * gibibyte),
    cpu: Math.round(0.7 * gibibyte),
    partial: false,
    loadedAt: 1,
    lastUsed: 1,
  };
  receive?.({ data: { tab: 'producer', type: 'inventory', models: [model] } });
  await flushPromises();
  const trigger = pane.wrapper.get('[data-testid="sidebar-model-memory"]');
  expect(trigger.text()).toContain('1 model');
  await trigger.trigger('click');
  const row = pane.wrapper.get('[data-testid="memory-model"]');
  expect(pane.wrapper.findAll('[data-testid="memory-model"]')).toHaveLength(1);
  for (const text of ['Muse-Glimmer-1.5-30B-GGUF', 'Shared across tabs', '15.6 GiB', '0.7 GiB', 'Running']) {
    expect(row.text()).toContain(text);
  }
  expect(JSON.stringify(postMessage.mock.calls)).not.toContain(resourceId);
  expect(engines.llama.readMemorySnapshot).not.toHaveBeenCalled();
  receive?.({ data: { tab: 'producer', type: 'inventory', models: [model, { ...model, id: JSON.stringify(['another-worker', '1']) }] } });
  await flushPromises();
  expect(pane.wrapper.findAll('[data-testid="memory-model"]')).toHaveLength(2);
});

it.each(['unused', 'all'] as const)('includes active models only when requested in bulk unload (%s)', async mode => {
  engines.llama.getStatus.mockReturnValue('busy');
  engines.llama.getLoadedModels.mockReturnValue({ modelIds: ['A', 'B', 'C'], loadedModelCount: 3 });
  engines.llama.getModelActivity.mockReturnValue({ runningResourceIds: ['C'] });
  engines.llama.releaseModel.mockResolvedValue('released');
  using pane = mountActivity();
  await flushPromises();
  await pane.wrapper.get('[data-testid="sidebar-model-memory"]').trigger('click');
  expect(pane.wrapper.findAll('[data-testid="memory-release"]')).toHaveLength(3);
  await pane.wrapper.get(`[data-testid="memory-release-${mode}"]`).trigger('click');
  await flushPromises();
  expect(engines.llama.releaseModel.mock.calls).toEqual(mode === 'unused'
    ? [[{ resourceId: 'A', idleOnly: true }], [{ resourceId: 'B', idleOnly: true }]]
    : [[{ resourceId: 'C' }], [{ resourceId: 'A' }], [{ resourceId: 'B' }]]);
  expect(engines.llama.release).not.toHaveBeenCalled();
});

it('joins shared allocations once, excludes model paths and ignores malformed tab messages', async () => {
  let receive: (({ data }: { data: unknown }) => void) | undefined;
  const postMessage = vi.fn();
  vi.stubGlobal('BroadcastChannel', class {
    postMessage = postMessage;

    set onmessage(callback: ({ data }: { data: unknown }) => void) {
      receive = callback;
    }

    close() {}
  });
  loadedLm();
  using pane = mountActivity();
  await flushPromises();
  expect(receive).toBeDefined();
  const data = postMessage.mock.calls.at(-1)?.[0];
  expect(JSON.stringify(data)).not.toContain('private/A:Q4');
  expect(data.models[0].gpu).toBe(5 * gibibyte);
  receive?.({ data: { ...data, tab: 'peer', models: [{ ...data.models[0], gpu: -1 }] } });
  receive?.({ data: { ...data, tab: 'peer' } });
  await flushPromises();
  expect(pane.wrapper.text()).toContain('5.0');
  expect(pane.wrapper.text()).not.toContain('10.0');
  receive?.({ data: { ...data, tab: 'peer', models: [{ ...data.models[0], id: 'elsewhere', gpu: 13 * gibibyte, loadedAt: Date.now(), busy: true }] } });
  await flushPromises();
  expect(engines.llama.releaseModel).toHaveBeenCalledOnce();
  expect(pane.wrapper.text()).toContain('13.0');
  receive?.({ data: { tab: 'peer', type: 'leave', models: [] } });
  await flushPromises();
  expect(pane.wrapper.find('button').exists()).toBe(false);
});

it('applies a separate CPU threshold while the GPU limit is disabled and does not retry a failed release', async () => {
  setBrowserInferenceWorkerPreferences({ modes: undefined, modelPlacement: undefined, memoryLimits: { gpuBytes: 'unlimited', cpuBytes: 4 * gibibyte } });
  using clock = vi.spyOn(Date, 'now').mockReturnValue(100);
  engines.image.getStatus.mockReturnValue('resident');
  engines.image.getLoadedModels.mockReturnValue({ loadedModelCount: 1, models: [{ resourceId: 'image', role: 'image' }] });
  engines.image.releaseModel.mockResolvedValue('failed');
  using pane = mountActivity();
  reportModelProgress({ progress: { engine: 'stableDiffusionCppBrowser', resourceId: 'image', phase: 'loading', completed: 1, total: 1, gpuBytes: 20 * gibibyte, cpuBytes: 3 * gibibyte } });
  await flushPromises();
  clock.mockReturnValue(200);
  engines.llama.getStatus.mockReturnValue('busy');
  engines.llama.getModelActivity.mockReturnValue({ loadingModels: [{ resourceId: 'new', modelId: 'new' }] });
  notify({ engine: engines.llama });
  const base = { engine: 'llamaCppBrowser', resourceId: 'new', phase: 'loading', completed: 1, total: 1, gpuBytes: 32 * gibibyte } as const;
  reportModelProgress({ progress: { ...base, cpuBytes: gibibyte } });
  await flushPromises();
  expect(engines.image.releaseModel).not.toHaveBeenCalled();
  reportModelProgress({ progress: { ...base, cpuBytes: gibibyte + 1 } });
  await flushPromises();
  notify({ engine: engines.image });
  await flushPromises();
  expect(engines.image.releaseModel).toHaveBeenCalledOnce();
  expect(engines.llama.releaseModel).not.toHaveBeenCalled();
  expect(pane.wrapper.text()).toContain('52.0');
});

it('accepts an unload for A while B loads and does not stop the active model', async () => {
  loadedLm();
  using pane = mountActivity();
  const { wrapper } = pane;
  await flushPromises();
  const pending = Promise.withResolvers<'released'>();
  engines.llama.releaseModel.mockReturnValue(pending.promise);
  engines.llama.getStatus.mockReturnValue('busy');
  engines.llama.getModelActivity.mockReturnValue({ loadingModels: [{ resourceId: 'B', modelId: 'B' }] });
  notify({ engine: engines.llama });
  await flushPromises();
  await wrapper.get('[data-testid="sidebar-model-memory"]').trigger('click');
  expect(wrapper.findAll('[data-testid="memory-release"]')).toHaveLength(1);
  await wrapper.get('[data-testid="memory-release"]').trigger('click');
  await flushPromises();
  expect(wrapper.get('[data-testid="memory-releasing"]').text()).toBe('Unload pending');
  expect(engines.llama.releaseModel).toHaveBeenCalledWith({ resourceId: 'private/A:Q4', idleOnly: true });
  engines.llama.getLoadedModels.mockReturnValue({ loadedModelCount: 0 });
  pending.resolve('released');
  await flushPromises();
  expect(wrapper.text()).not.toContain('A · Q4');
  expect(wrapper.text()).toContain('Loading');
  expect(engines.llama.release).not.toHaveBeenCalled();
});

it.each([true, false])('rechecks a deferred release before retrying (target reused: %s)', async reused => {
  loadedLm();
  using pane = mountActivity();
  await flushPromises();
  engines.llama.getStatus.mockReturnValue('busy');
  engines.llama.getModelActivity.mockReturnValue({ loadingModels: [{ resourceId: 'B' }] });
  engines.llama.releaseModel.mockResolvedValueOnce('busy');
  notify({ engine: engines.llama });
  await flushPromises();
  await pane.wrapper.get('[data-testid="sidebar-model-memory"]').trigger('click');
  await pane.wrapper.get('[data-testid="memory-release"]').trigger('click');
  await flushPromises();
  expect(engines.llama.releaseModel).toHaveBeenCalledOnce();
  if (reused) {
    engines.llama.getModelActivity.mockReturnValue({ runningResourceIds: ['private/A:Q4'] });
    notify({ engine: engines.llama });
    await flushPromises();
  }
  engines.llama.getModelActivity.mockReturnValue(undefined);
  engines.llama.getStatus.mockReturnValue('resident');
  notify({ engine: engines.llama });
  await flushPromises();
  expect(engines.llama.releaseModel).toHaveBeenCalledTimes(reused ? 1 : 2);
});

it.each(['image', 'speech'] as const)('counts growing %s buffers during a load and evicts only above the limit', async engine => {
  loadedLm();
  using pane = mountActivity();
  await flushPromises();
  const control = engines[engine];
  control.getStatus.mockReturnValue('busy');
  for (const gpu of [11, 12]) {
    control.getModelActivity.mockReturnValue({
      loadingModels: [{ resourceId: 'candidate' }],
      buffers: [{ resourceId: 'candidate', gpuBytes: gpu * gibibyte, cpuBytes: 2 * gibibyte }],
    });
    notify({ engine: control });
    await flushPromises();
    expect(engines.llama.releaseModel).toHaveBeenCalledTimes(gpu === 11 ? 0 : 1);
  }
  expect(pane.wrapper.text()).toContain('12.0');
  expect(control.releaseModel).not.toHaveBeenCalled();
});
