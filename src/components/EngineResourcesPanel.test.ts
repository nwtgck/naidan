import { flushPromises, mount } from '@vue/test-utils';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { BrowserInferenceResourceControl } from '@/01-models/browser-inference-resources';
import { setBrowserInferenceWorkerActualMode } from '@/logic/browser-inference-worker-config';
import { ensureAllStringsForTest } from '@/strings/utils.test-support';
import EngineResourcesPanel from './EngineResourcesPanel.vue';

const engines = vi.hoisted(() => {
  function createControl() {
    return {
      getStatus: vi.fn<BrowserInferenceResourceControl['getStatus']>(),
      getLoadedModels: vi.fn<NonNullable<BrowserInferenceResourceControl['getLoadedModels']>>(),
      getModelActivity: vi.fn<NonNullable<BrowserInferenceResourceControl['getModelActivity']>>(),
      subscribe: vi.fn<BrowserInferenceResourceControl['subscribe']>(),
      release: vi.fn<BrowserInferenceResourceControl['release']>(),
      releaseModel: vi.fn<NonNullable<BrowserInferenceResourceControl['releaseModel']>>(),
      inspectMemory: vi.fn<NonNullable<BrowserInferenceResourceControl['inspectMemory']>>(),
    };
  }
  return { llama: createControl(), image: createControl(), speech: createControl() };
});
vi.mock('@/features/llama-cpp-browser', () => ({ llamaCppBrowserResources: engines.llama }));
vi.mock('@/features/stable-diffusion-cpp-browser/inference/engine', () => ({ stableDiffusionCppBrowserResources: engines.image }));
vi.mock('@/features/speech-cpp-browser/resources', () => ({ speechCppBrowserResources: engines.speech }));

describe('EngineResourcesPanel', () => {
  beforeEach(async () => {
    vi.resetAllMocks();
    for (const engine of Object.values(engines)) {
      engine.getStatus.mockReturnValue('idle');
      engine.subscribe.mockReturnValue(() => {});
      engine.release.mockResolvedValue('released');
      engine.releaseModel.mockResolvedValue('released');
    }
    await ensureAllStringsForTest({ locale: 'en' });
  });

  it('allows releasing a running engine and releases every connected engine from the global action', async () => {
    const owner = {};
    setBrowserInferenceWorkerActualMode({ engine: 'llamaCppBrowser', mode: 'shared', reason: undefined, owner });
    engines.llama.getStatus.mockReturnValue('busy');
    engines.llama.getModelActivity.mockReturnValue({ runningResourceIds: ['shared-model'] });
    engines.image.getStatus.mockReturnValue('resident');
    engines.speech.getStatus.mockReturnValue('unavailable');
    const wrapper = mount(EngineResourcesPanel);
    using cleanup = {
      [Symbol.dispose]() {
        wrapper.unmount();
        setBrowserInferenceWorkerActualMode({ engine: 'llamaCppBrowser', mode: undefined, reason: undefined, owner });
      },
    };
    expect(wrapper.find('[data-testid="engine-resources-cards"]').exists()).toBe(false);
    await wrapper.get('[data-testid="engine-resources-by-engine"]').trigger('click');
    const llama = wrapper.get('[data-testid="engine-resources-llamaCppBrowser"]');
    expect(llama.text()).toContain('Inference running');
    expect(llama.text()).toContain('Shared worker');
    const stop = llama.get<HTMLButtonElement>('[data-testid="engine-resources-release-llamaCppBrowser"]');
    expect(stop.text()).toBe('Stop inference and release');
    expect(stop.element.disabled).toBe(false);
    expect(wrapper.get<HTMLButtonElement>('[data-testid="engine-resources-refresh"]').element.disabled).toBe(true);
    expect(engines.image.inspectMemory).not.toHaveBeenCalled();

    await stop.trigger('click');
    await flushPromises();
    expect(engines.llama.release).toHaveBeenCalledOnce();
    expect(engines.image.release).not.toHaveBeenCalled();

    const all = wrapper.get<HTMLButtonElement>('[data-testid="engine-resources-release-all"]');
    expect(all.text()).toBe('Stop inference and release all');
    await all.trigger('click');
    await flushPromises();
    expect(engines.llama.release).toHaveBeenCalledTimes(2);
    expect(engines.image.release).toHaveBeenCalledOnce();
    expect(engines.speech.release).not.toHaveBeenCalled();
    void cleanup;
  });

  it('distinguishes loading and other busy states from inference in the engine card and release buttons', async () => {
    engines.llama.getStatus.mockReturnValue('busy');
    engines.llama.getModelActivity.mockReturnValue({ loadingModels: [{ resourceId: 'pending', modelId: 'pending' }] });
    const wrapper = mount(EngineResourcesPanel);
    using _cleanup = { [Symbol.dispose]: () => wrapper.unmount() };
    await wrapper.get('[data-testid="engine-resources-by-engine"]').trigger('click');
    const llama = wrapper.get('[data-testid="engine-resources-llamaCppBrowser"]');
    const release = llama.get<HTMLButtonElement>('[data-testid="engine-resources-release-llamaCppBrowser"]');
    expect(llama.get('[role="status"]').text()).toBe('Loading');
    expect(release.text()).toBe('Stop and release');
    expect(release.element.disabled).toBe(false);
    expect(wrapper.get('[data-testid="engine-resources-release-all"]').text()).toBe('Stop and release all');

    engines.llama.getModelActivity.mockReturnValue(undefined);
    engines.llama.subscribe.mock.calls[0]?.[0].listener();
    await flushPromises();
    expect(llama.get('[role="status"]').text()).toBe('Processing');
    expect(llama.text()).not.toContain('Inference running');
    await release.trigger('click');
    await flushPromises();
    expect(engines.llama.release).toHaveBeenCalledOnce();
  });

  it('lists models by default, releases a selected model, and keeps global release for unlisted models', async () => {
    engines.llama.getStatus.mockReturnValue('resident');
    engines.image.getStatus.mockReturnValue('resident');
    engines.speech.getStatus.mockReturnValue('resident');
    engines.llama.getLoadedModels.mockReturnValue({ loadedModelCount: 2, modelIds: ['user/model-a', 'user/model-b'] });
    engines.image.getLoadedModels.mockReturnValue({ loadedModelCount: 1, models: [{ resourceId: 'loaded-image', role: 'image' }] });
    engines.speech.getLoadedModels.mockReturnValue({ loadedModelCount: 1 });
    engines.llama.releaseModel.mockImplementationOnce(async () => {
      engines.llama.getLoadedModels.mockReturnValue({ loadedModelCount: 1, modelIds: ['user/model-b'] });
      return 'released';
    });
    const wrapper = mount(EngineResourcesPanel, { attachTo: document.body });
    using cleanup = { [Symbol.dispose]: () => wrapper.unmount() };
    expect(wrapper.find('[data-testid="engine-resources-cards"]').exists()).toBe(false);
    const list = wrapper.get('[data-testid="engine-resources-model-list"]');
    expect(list.text()).toContain('Image generation model');
    expect(list.text()).toContain('Other loaded models: 1');
    const [first, second] = list.findAll('[data-testid="engine-resources-model"]');
    if (!first || !second) {
      throw new Error('Expected two llama.cpp model rows');
    }
    expect(first.text()).toContain('user/model-a');
    const firstAction = first.get<HTMLButtonElement>('[data-testid="engine-resources-release-model"]');
    const secondAction = second.get<HTMLButtonElement>('[data-testid="engine-resources-release-model"]');
    firstAction.element.focus();
    await firstAction.trigger('click');
    await flushPromises();
    expect(engines.llama.releaseModel).toHaveBeenCalledExactlyOnceWith({ resourceId: 'user/model-a' });
    expect(engines.image.releaseModel).not.toHaveBeenCalled();
    expect(engines.llama.release).not.toHaveBeenCalled();
    expect(list.text()).not.toContain('user/model-a');
    expect(list.text()).toContain('user/model-b');
    expect(document.activeElement).toBe(secondAction.element);
    await wrapper.get('[data-testid="engine-resources-release-all"]').trigger('click');
    await flushPromises();
    expect(engines.llama.release).toHaveBeenCalledOnce();
    expect(engines.image.release).toHaveBeenCalledOnce();
    expect(engines.speech.release).toHaveBeenCalledOnce();
    void cleanup;
  });

  it('shows loading and inference only on the models reported by the engine', async () => {
    engines.llama.getStatus.mockReturnValue('busy');
    engines.llama.getLoadedModels.mockReturnValue({ loadedModelCount: 2, modelIds: ['user/active', 'user/idle'] });
    engines.llama.getModelActivity.mockReturnValue({
      loadingModels: [{ resourceId: 'user/pending', modelId: 'user/pending' }],
      runningResourceIds: ['user/active'],
    });
    const wrapper = mount(EngineResourcesPanel);
    using cleanup = { [Symbol.dispose]: () => wrapper.unmount() };
    const [pending, active, idle] = wrapper.findAll('[data-testid="engine-resources-model"]');
    expect(pending?.text()).toContain('user/pending');
    expect(pending?.text()).toContain('Loading');
    expect(pending?.find('[data-testid="engine-resources-release-model"]').exists()).toBe(false);
    expect(active?.text()).toContain('user/active');
    expect(active?.text()).toContain('Inference running');
    expect(idle?.text()).toContain('user/idle');
    expect(idle?.text()).not.toContain('Inference running');
    expect(wrapper.text()).not.toContain('No models loaded');

    engines.llama.getLoadedModels.mockReturnValue({ loadedModelCount: 3, modelIds: ['user/pending', 'user/active', 'user/idle'] });
    engines.llama.getModelActivity.mockReturnValue({ runningResourceIds: ['user/pending'] });
    engines.llama.subscribe.mock.calls[0]?.[0].listener();
    await wrapper.vm.$nextTick();
    expect(pending?.text()).not.toContain('Loading');
    expect(pending?.text()).toContain('Inference running');
    expect(pending?.find('[data-testid="engine-resources-release-model"]').exists()).toBe(true);
    expect(active?.text()).not.toContain('Inference running');
    expect(engines.llama.inspectMemory).not.toHaveBeenCalled();
    void cleanup;
  });

  it('keeps existing model rows in place as a new model loads and starts inference', async () => {
    engines.llama.getStatus.mockReturnValue('resident');
    engines.llama.getLoadedModels.mockReturnValue({ loadedModelCount: 2, modelIds: ['user/model-a', 'user/model-c'] });
    engines.image.getStatus.mockReturnValue('resident');
    engines.image.getLoadedModels.mockReturnValue({ loadedModelCount: 1, models: [{ resourceId: 'image-loaded', modelId: 'image/model' }] });
    const wrapper = mount(EngineResourcesPanel);
    using cleanup = { [Symbol.dispose]: () => wrapper.unmount() };
    const displayedIds = () => wrapper.findAll('[data-testid="engine-resources-model"] code').map(id => id.text());
    expect(displayedIds()).toEqual(['user/model-a', 'user/model-c', 'image/model']);

    engines.llama.getStatus.mockReturnValue('busy');
    engines.llama.getModelActivity.mockReturnValue({ loadingModels: [{ resourceId: 'user/model-b', modelId: 'user/model-b' }] });
    engines.llama.subscribe.mock.calls[0]?.[0].listener();
    await wrapper.vm.$nextTick();
    expect(displayedIds()).toEqual(['user/model-a', 'user/model-c', 'image/model', 'user/model-b']);

    engines.llama.getLoadedModels.mockReturnValue({ loadedModelCount: 3, modelIds: ['user/model-b', 'user/model-a', 'user/model-c'] });
    engines.llama.getModelActivity.mockReturnValue({ runningResourceIds: ['user/model-b'] });
    engines.llama.subscribe.mock.calls[0]?.[0].listener();
    await wrapper.vm.$nextTick();
    expect(displayedIds()).toEqual(['user/model-a', 'user/model-c', 'image/model', 'user/model-b']);

    engines.llama.getLoadedModels.mockReturnValue(undefined);
    engines.llama.getModelActivity.mockReturnValue({ loadingModels: [{ resourceId: 'user/model-c', modelId: 'user/model-c' }] });
    engines.llama.subscribe.mock.calls[0]?.[0].listener();
    await wrapper.vm.$nextTick();
    expect(displayedIds()).toEqual(['user/model-c', 'image/model']);
    engines.llama.getModelActivity.mockReturnValue(undefined);
    engines.llama.subscribe.mock.calls[0]?.[0].listener();
    await wrapper.vm.$nextTick();
    expect(displayedIds()).toEqual(['image/model']);
    engines.llama.getLoadedModels.mockReturnValue({ loadedModelCount: 2, modelIds: ['user/model-b', 'user/model-c'] });
    engines.llama.subscribe.mock.calls[0]?.[0].listener();
    await wrapper.vm.$nextTick();
    expect(displayedIds()).toEqual(['user/model-c', 'image/model', 'user/model-b']);
    void cleanup;
  });

  it('retains separate model release errors and distinguishes global release from inference', async () => {
    const released = Promise.withResolvers<'released'>();
    engines.llama.getStatus.mockReturnValue('resident');
    engines.llama.getLoadedModels.mockReturnValue({ loadedModelCount: 2, modelIds: ['user/model-a', 'user/model-b'] });
    engines.llama.releaseModel.mockResolvedValue('failed');
    engines.llama.release.mockImplementation(() => released.promise);
    const wrapper = mount(EngineResourcesPanel);
    using cleanup = {
      [Symbol.dispose]() {
        released.resolve('released');
        wrapper.unmount();
      },
    };
    const actions = wrapper.findAll('[data-testid="engine-resources-release-model"]');
    await Promise.all(actions.map(action => action.trigger('click')));
    await flushPromises();
    expect(wrapper.findAll('[role="alert"]')).toHaveLength(2);

    const all = wrapper.get('[data-testid="engine-resources-release-all"]');
    await all.trigger('click');
    expect(all.text()).toBe('Releasing…');
    expect(wrapper.get('[data-testid="engine-resources-model-list"]').text()).toContain('Releasing…');
    expect(wrapper.get('[data-testid="engine-resources-model-list"]').text()).not.toContain('Inference running');
    released.resolve('released');
    await flushPromises();
    void cleanup;
  });

  it('shows the release in progress when the last model row disappears before completion', async () => {
    const released = Promise.withResolvers<'released'>();
    engines.llama.getStatus.mockReturnValue('resident');
    engines.llama.getLoadedModels.mockReturnValue({ loadedModelCount: 1, modelIds: ['user/model-a'] });
    engines.llama.releaseModel.mockImplementation(async () => {
      engines.llama.getLoadedModels.mockReturnValue(undefined);
      engines.llama.subscribe.mock.calls[0]?.[0].listener();
      return released.promise;
    });
    const wrapper = mount(EngineResourcesPanel);
    using cleanup = {
      [Symbol.dispose]() {
        released.resolve('released');
        wrapper.unmount();
      },
    };
    await wrapper.get('[data-testid="engine-resources-release-model"]').trigger('click');
    const list = wrapper.get('[data-testid="engine-resources-model-list"]');
    expect(list.text()).toBe('Releasing…');
    engines.llama.getLoadedModels.mockReturnValue({ loadedModelCount: 0 });
    released.resolve('released');
    await flushPromises();
    expect(list.text()).toBe('No models loaded');
    void cleanup;
  });

  it('distinguishes unknown inventory from a confirmed empty engine', async () => {
    engines.llama.getStatus.mockReturnValue('busy');
    const owner = {};
    const wrapper = mount(EngineResourcesPanel);
    using cleanup = {
      [Symbol.dispose]() {
        wrapper.unmount();
        setBrowserInferenceWorkerActualMode({ engine: 'llamaCppBrowser', mode: undefined, reason: undefined, owner });
      },
    };
    const list = wrapper.get('[data-testid="engine-resources-model-list"]');
    expect(list.text()).toBe('Model list unavailable');

    engines.llama.getStatus.mockReturnValue('idle');
    setBrowserInferenceWorkerActualMode({ engine: 'llamaCppBrowser', mode: 'shared', reason: undefined, owner });
    await wrapper.vm.$nextTick();
    expect(list.text()).toBe('Model list unavailable');

    engines.llama.getLoadedModels.mockReturnValue({ loadedModelCount: 0 });
    engines.llama.subscribe.mock.calls[0]?.[0].listener();
    await wrapper.vm.$nextTick();
    expect(list.text()).toBe('No models loaded');
    void cleanup;
  });

  it('samples memory only on demand and retains the last sample during inference', async () => {
    engines.llama.getStatus.mockReturnValue('resident');
    engines.llama.getLoadedModels.mockReturnValue({ loadedModelCount: 1, modelIds: ['user/model-a'] });
    engines.llama.inspectMemory.mockResolvedValue({ wasmCapacityBytes: 512 * 1048576, runtimeProfiles: ['cpu-wasm32'] });
    engines.image.getStatus.mockReturnValue('resident');
    engines.image.getLoadedModels.mockReturnValue({ loadedModelCount: 1 });
    engines.image.inspectMemory.mockResolvedValue({ wasmCapacityBytes: 1024 * 1048576, trackedDeviceBufferBytes: '268435456' });
    const wrapper = mount(EngineResourcesPanel, { attachTo: document.body });
    using cleanup = { [Symbol.dispose]: () => wrapper.unmount() };
    expect(engines.llama.inspectMemory).not.toHaveBeenCalled();
    expect(engines.image.inspectMemory).not.toHaveBeenCalled();
    expect(wrapper.text()).toContain('user/model-a');
    engines.llama.getLoadedModels.mockReturnValue({ loadedModelCount: 3, modelIds: ['user/model-a', 'user/model-b'] });
    engines.llama.subscribe.mock.calls[0]?.[0].listener();
    await wrapper.vm.$nextTick();
    expect(wrapper.text()).toContain('user/model-b');
    expect(wrapper.text()).toContain('Other loaded models: 2');
    expect(engines.llama.inspectMemory).not.toHaveBeenCalled();
    await wrapper.get('[data-testid="engine-resources-by-engine"]').trigger('click');
    const info = wrapper.get<HTMLButtonElement>('[data-testid="engine-resources-memory-info"]');
    const note = wrapper.get<HTMLElement>(`#${info.attributes('aria-controls')}`);
    expect(note.element.style.display).toBe('none');
    await info.trigger('click');
    expect(info.attributes('aria-expanded')).toBe('true');
    expect(note.element.style.display).toBe('');
    const llama = wrapper.get('[data-testid="engine-resources-llamaCppBrowser"]');
    const image = wrapper.get('[data-testid="engine-resources-stableDiffusionCppBrowser"]');
    const memory = llama.get('[data-testid="engine-resources-memory"]');
    const memoryLayout = memory.classes();
    expect(llama.text()).toContain('Loaded models: 3');
    expect(engines.llama.inspectMemory).not.toHaveBeenCalled();
    const refresh = wrapper.get<HTMLButtonElement>('[data-testid="engine-resources-refresh"]');
    await refresh.trigger('click');
    await flushPromises();
    expect(llama.get('meter').attributes('value')).toBe(String(512 * 1048576));
    expect(llama.get('meter').attributes('max')).toBe(String(1024 * 1048576));
    expect(memory.classes()).toEqual(memoryLayout);
    expect(llama.text()).not.toContain('cpu-wasm32');
    expect(note.text()).toContain('cpu-wasm32');
    expect(image.text()).toContain('Model manager device buffers');
    expect(image.text()).toContain('256 MiB');
    expect(image.text()).toContain('Loaded models: 1');
    expect(wrapper.get('[data-testid="engine-resources-cards"]').classes()).toContain('auto-rows-fr');
    expect(engines.llama.inspectMemory).toHaveBeenCalledOnce();
    expect(engines.speech.inspectMemory).not.toHaveBeenCalled();

    engines.llama.getStatus.mockReturnValue('busy');
    engines.llama.subscribe.mock.calls[0]?.[0].listener();
    await wrapper.vm.$nextTick();
    expect(refresh.element.disabled).toBe(true);
    expect(llama.get('meter').attributes('value')).toBe(String(512 * 1048576));
    expect(engines.llama.inspectMemory).toHaveBeenCalledOnce();

    engines.llama.getStatus.mockReturnValue('resident');
    engines.llama.subscribe.mock.calls[0]?.[0].listener();
    await wrapper.vm.$nextTick();
    expect(engines.llama.inspectMemory).toHaveBeenCalledOnce();
    await refresh.trigger('click');
    await flushPromises();
    expect(engines.llama.inspectMemory).toHaveBeenCalledTimes(2);
    engines.llama.inspectMemory.mockRejectedValueOnce(new Error('inspection timed out'));
    await refresh.trigger('click');
    await flushPromises();
    expect(llama.find('meter').exists()).toBe(true);
    expect(refresh.element.disabled).toBe(false);

    engines.llama.inspectMemory.mockResolvedValueOnce(undefined);
    await refresh.trigger('click');
    await flushPromises();
    expect(llama.find('meter').exists()).toBe(false);
    expect(llama.text()).toContain('Memory data unavailable');
    void cleanup;
  });
});
