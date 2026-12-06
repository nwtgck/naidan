import { mount, flushPromises } from '@vue/test-utils';
import { defineComponent, h, ref, shallowRef } from 'vue';
import { createMemoryHistory, createRouter, RouterView } from 'vue-router';
import { createAppHistory } from '@/logic/startup/app-history';
import { provideDocumentMetadata } from '@/composables/useDocumentMetadata';
import { TEST_ONLY as presentationTestOnly } from '@/composables/useAppPresentation';
import { provideAppEntry } from '@/composables/useAppEntry';
import type { StartupState } from '@/logic/startup/types';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { ensureAllStringsForTest } from '@/strings/utils.test-support';
import { DEFAULT_SETTINGS, type Settings } from '@/01-models/types';
import { modelLaunchCommand, modelLaunchEntryState, setModelLaunchEntryState, TEST_ONLY } from '@/features/llama-cpp-browser/model-launch/entry-state';
import { modelLaunchPresentation } from '@/features/llama-cpp-browser/model-launch/presentation';
import WelcomeScreenFrame from '@/components/layout/WelcomeScreenFrame.vue';
import LlamaCppBrowserModelLaunchEntry from './LlamaCppBrowserModelLaunchEntry.vue';
import HuggingFaceDownloadFailureHint from '@/components/HuggingFaceDownloadFailureHint.vue';
import { groupModelFiles } from '@/features/llama-cpp-browser/hugging-face/catalog';
import { resolveModelLaunchConfiguration } from '@/features/llama-cpp-browser/model-launch/target';
const settings = ref<Settings>({ ...DEFAULT_SETTINGS, storageType: 'memory', endpoint: { type: 'openai', url: '' }, defaultModelId: undefined });
const inspect = vi.hoisted(() => vi.fn());
vi.mock('@/features/llama-cpp-browser/hugging-face/metadata-session', () => ({ getMetadataSession: () => ({ inspect }) }));
vi.mock('@/composables/useSettings', () => ({
  useSettings: () => ({
    settings,
    initialized: ref(true),
    captureExperimentalStorage: () => () => true,
    captureModelLaunchDefaults: () => Promise.resolve(undefined),
    deferModelRefresh: () => {},
    resumeModelRefresh: () => {},
  }),
}));
vi.mock('@/features/file-protocol-standalone/composables/usePortableAppDownload', () => ({ usePortableAppDownload: () => ({}) }));
vi.mock('./LlamaCppBrowserLocalFileRecovery.vue', () => ({
  __esModule: true,
  default: { name: 'LlamaCppBrowserLocalFileRecovery', props: ['disabled', 'acceptLocalInput'], template: '<section data-testid="model-entry-local-recovery" />' },
}));
vi.mock('@/components/csp/CspMessageHint.vue', () => ({
  default: { props: ['target', 'presentation', 'activityForDisplayOnly'], template: '<template v-if="false" />' },
}));

beforeEach(async () => {
  TEST_ONLY.reset();
  inspect.mockReset();
  await ensureAllStringsForTest({ locale: 'en' });
});

afterEach(() => TEST_ONLY.reset());

describe('immediate model link presentation', () => {
  it('selects a real quantization for an unspecified model-link variant without an automatic option', async () => {
    inspect.mockResolvedValue({
      repository: 'owner/Unknown-GGUF',
      revision: 'a'.repeat(40),
      projectors: [],
      models: ['Model-Q8_0.gguf', 'Model-Q4_K_M.gguf'].map(path => ({ label: path, files: [{ path, size: 1024 ** 3 }], size: 1024 ** 3 })),
    });
    const router = createRouter({ history: createMemoryHistory(), routes: [{ path: '/', component: { template: '<div />' } }] });
    await router.push('/?llama-cpp-browser-model=owner/Unknown-GGUF');
    const host = defineComponent({
      setup() {
        provideAppEntry({ startupState: shallowRef<StartupState>({ kind: 'ready', mainApp: LlamaCppBrowserModelLaunchEntry }) });
        return () => h(LlamaCppBrowserModelLaunchEntry, { input: router.currentRoute.value.query['llama-cpp-browser-model'] });
      },
    });
    const wrapper = mount(host, { global: { plugins: [router], stubs: { Teleport: true } } });
    using _cleanup = {
      [Symbol.dispose]() {
        wrapper.unmount();
      },
    };
    await flushPromises();
    const trigger = wrapper.get('[data-testid="model-preview-quantization"]');
    expect(trigger.text()).toContain('Q4_K_M');
    expect(trigger.text()).not.toContain('Automatic');
    expect(wrapper.text()).toContain('1.00 GiB');
    await trigger.trigger('click');
    expect(wrapper.get('[data-testid="quantization-option-Model-Q4_K_M.gguf"]').attributes('aria-selected')).toBe('true');
    expect(wrapper.findAll('[role="option"]')).toHaveLength(2);
    expect(modelLaunchCommand.value).toBeUndefined();
    await wrapper.get('[data-testid="start-preview-model"]').trigger('click');
    expect(modelLaunchCommand.value).toMatchObject({ kind: 'start', request: { requestedVariant: 'Model-Q4_K_M.gguf' } });
  });

  it.each([
    { path: '/', automatic: true },
    { path: '/chat/existing', automatic: false },
    { path: '/home', automatic: false },
  ])('limits automatic HF metadata to the dedicated root model-link page: $path', async ({ path, automatic }) => {
    const catalog = {
      repository: 'owner/Unknown-GGUF',
      revision: 'a'.repeat(40),
      projectors: [],
      models: [{ label: 'Q4_K_M', files: [{ path: 'Model-Q4_K_M.gguf', size: 1024 ** 3 }], size: 1024 ** 3 }],
    };
    inspect.mockResolvedValue(catalog);
    const router = createRouter({ history: createMemoryHistory(), routes: [{ path: '/:pathMatch(.*)*', component: { template: '<div />' } }] });
    const query = { 'llama-cpp-browser-model': 'owner/Unknown-GGUF:Q4_K_M', q: 'ignored' };
    await router.push({ path, query });
    const startupState = shallowRef<StartupState>({ kind: 'initializing-foundation' });
    const host = defineComponent({
      setup() {
        provideAppEntry({ startupState });
        return () => h(LlamaCppBrowserModelLaunchEntry, { input: router.currentRoute.value.query['llama-cpp-browser-model'] });
      },
    });
    const wrapper = mount(host, { global: { plugins: [router], stubs: { Teleport: true } } });
    using _cleanup = {
      [Symbol.dispose]() {
        wrapper.unmount();
      },
    };
    await flushPromises();
    expect(inspect).toHaveBeenCalledTimes(automatic ? 1 : 0);
    expect(modelLaunchCommand.value).toBeUndefined();
    expect(modelLaunchEntryState.value.status).toBe('idle');
    expect(router.currentRoute.value.path).toBe(path);
    expect(router.currentRoute.value.query).toEqual(query);
    if (automatic) {
      expect(wrapper.text()).toContain('1.00 GiB');
      startupState.value = { kind: 'ready', mainApp: host };
      await flushPromises();
      await wrapper.get('[data-testid="model-preview-quantization"]').trigger('click');
      expect(wrapper.find('[data-testid="quantization-fetch-options"]').exists()).toBe(false);
      expect(wrapper.get('[data-testid="quantization-option-Model-Q4_K_M.gguf"]').text()).toContain('1.00 GiB');
      expect(inspect).toHaveBeenCalledOnce();
    }
  });

  it('shows local catalog information before startup is ready and starts only on an explicit action', async () => {
    const wrapper = mount(LlamaCppBrowserModelLaunchEntry, { props: { input: 'LiquidAI/LFM2.5-230M-GGUF:Q4_K_M', interaction: 'blocked' } });
    using _cleanup = {
      [Symbol.dispose]() {
        wrapper.unmount();
      },
    };
    expect(wrapper.get('h2').text()).toBe('LFM2.5 230M');
    const frame = wrapper.getComponent(WelcomeScreenFrame);
    expect(frame.props('placement')).toBe('contained');
    expect(frame.classes()).toEqual(expect.arrayContaining(['model-url-entry-welcome', 'relative', 'min-h-full', 'p-6', 'sm:p-12']));
    expect(wrapper.find('[data-testid="suggestions-container"]').exists()).toBe(false);
    expect(wrapper.find('[data-testid="model-link-repair"]').exists()).toBe(false);
    expect(wrapper.text()).toContain('Liquid AI');
    expect(wrapper.get('[data-testid="model-preview-quantization"]').text()).toContain('Q4_K_M');
    expect(wrapper.get('[data-testid="start-preview-model"]').attributes('disabled')).toBeDefined();
    expect(wrapper.get('[data-testid="model-entry-language"]').attributes('inert')).toBeDefined();
    expect(modelLaunchEntryState.value.status).toBe('idle');
    expect(wrapper.find('[data-testid="model-launch-download"]').exists()).toBe(false);
    await wrapper.setProps({ interaction: 'ready' });
    expect(wrapper.get('[data-testid="model-entry-language"]').attributes('inert')).toBeUndefined();
    expect(wrapper.get('[data-testid="browser-model-preparation"]').attributes('inert')).toBeUndefined();
    await wrapper.get('[data-testid="start-preview-model"]').trigger('click');
    const state = modelLaunchEntryState.value;
    expect(state.status).toBe('checking');
    if (state.status !== 'checking') {
      throw new Error('Expected an explicit launch operation');
    }
    setModelLaunchEntryState({ state: { ...state, phase: 'opening-chat' } });
    await flushPromises();
    expect(wrapper.get('[data-testid="start-preview-model"]').attributes('aria-busy')).toBe('true');
    expect(wrapper.get('h2').text()).toBe('LFM2.5 230M');
  });

  it('preserves the same model heading on network failure and retries in place', async () => {
    const input = 'owner/Model-GGUF';
    const operation = Symbol('retry');
    const wrapper = mount(LlamaCppBrowserModelLaunchEntry, { props: { input, operation, interaction: 'ready' } });
    using _cleanup = {
      [Symbol.dispose]() {
        wrapper.unmount();
      },
    };
    setModelLaunchEntryState({ state: { status: 'failed', operation, input, problem: 'failed' } });
    await flushPromises();
    expect(wrapper.get('h2').text()).toBe('Model');
    expect(wrapper.find('[role="alert"]').exists()).toBe(true);
    expect(wrapper.find('[data-testid="model-entry-local-recovery"]').exists()).toBe(false);
    await wrapper.getComponent(HuggingFaceDownloadFailureHint).get('[data-testid="hf-download-failure-trigger"]').trigger('click');
    await vi.waitFor(() => expect(wrapper.find('[data-testid="model-entry-local-recovery"]').exists()).toBe(true));
    expect(wrapper.getComponent({ name: 'LlamaCppBrowserLocalFileRecovery' }).props('acceptLocalInput')).toBeUndefined();
    expect(wrapper.getComponent({ name: 'LlamaCppBrowserLocalFileRecovery' }).props('disabled')).toBe(false);
    await wrapper.get('[data-testid="start-preview-model"]').trigger('click');
    expect(modelLaunchCommand.value).toEqual({ kind: 'retry', operation });
  });

  it('does not fabricate a variant or size when the link has no selector', () => {
    const wrapper = mount(LlamaCppBrowserModelLaunchEntry, { props: { input: 'owner/Model-GGUF' } });
    expect(wrapper.find('[data-testid="model-launch-requested-variant"]').exists()).toBe(false);
    expect(wrapper.text()).not.toContain('GiB');
    wrapper.unmount();
  });

  it('changes an unknown repository quantization through an explicit metadata check before Start', async () => {
    inspect.mockResolvedValue({
      repository: 'owner/Unknown-GGUF',
      revision: 'a'.repeat(40),
      projectors: [],
      models: [
        { label: 'Q4_K_M', files: [{ path: 'Model-Q4_K_M.gguf', size: 1024 ** 3 }], size: 1024 ** 3 },
        { label: 'Q8_0', files: [{ path: 'Model-Q8_0.gguf', size: 2 * 1024 ** 3 }], size: 2 * 1024 ** 3 },
      ],
    });
    const wrapper = mount(LlamaCppBrowserModelLaunchEntry, { global: { stubs: { Teleport: true } }, props: { input: 'owner/Unknown-GGUF:Q4_K_M', interaction: 'ready' } });
    using _cleanup = {
      [Symbol.dispose]() {
        wrapper.unmount();
      },
    };
    expect(inspect).not.toHaveBeenCalled();
    expect(wrapper.get('[data-testid="model-preview-quantization"]').text()).toContain('Q4_K_M');
    await wrapper.get('[data-testid="model-preview-quantization"]').trigger('click');
    expect(wrapper.find('[data-testid="quantization-fetch-options"]').exists()).toBe(true);
    expect(inspect).not.toHaveBeenCalled();
    await wrapper.get('[data-testid="quantization-fetch-options"]').trigger('click');
    await flushPromises();
    expect(inspect).toHaveBeenCalledOnce();
    expect(wrapper.text()).toContain('1.00 GiB');
    await wrapper.get('[data-testid="quantization-option-Model-Q8_0.gguf"]').trigger('click');
    expect(wrapper.get('[data-testid="model-preview-quantization"]').text()).toContain('Q8_0');
    expect(wrapper.text()).toContain('2.00 GiB');
    expect(modelLaunchEntryState.value.status).toBe('idle');
    expect(modelLaunchCommand.value).toBeUndefined();
    await wrapper.get('[data-testid="start-preview-model"]').trigger('click');
    expect(modelLaunchCommand.value).toMatchObject({ kind: 'start', request: { requestedVariant: 'Model-Q8_0.gguf' } });
  });

  it.each([null, undefined, ['owner/repo', 'owner/other'], '', 'https://external.example/owner/repo', 'x'.repeat(4097), 'https://user:password@huggingface.co/owner/repo'])('rejects untrusted display input %s', input => {
    expect(modelLaunchPresentation({ input })).toBeUndefined();
  });

  it.each([null, undefined, ['owner/repo', 'owner/other'], '', 'https://external.example/owner/repo'])('allows an invalid link to be repaired in place before an explicit Start: %s', async input => {
    const fetch = vi.spyOn(globalThis, 'fetch');
    const originalUrl = window.location.href;
    const wrapper = mount(LlamaCppBrowserModelLaunchEntry, { props: { input, interaction: 'ready' } });
    using _cleanup = {
      [Symbol.dispose]() {
        wrapper.unmount();
        fetch.mockRestore();
      },
    };
    expect(wrapper.find('[data-testid="model-link-repair"]').exists()).toBe(true);
    expect(wrapper.find('[role="alert"]').exists()).toBe(true);
    expect(wrapper.find('[data-testid="start-preview-model"]').exists()).toBe(false);
    const repaired = 'owner/Repaired-GGUF:Q8_0';
    await wrapper.get('[data-testid="model-link-repository-input"]').setValue(repaired);
    expect(wrapper.get('[data-testid="preparation-model-name"]').text()).toBe('Repaired');
    expect(wrapper.find('[role="alert"]').exists()).toBe(false);
    expect(modelLaunchEntryState.value.status).toBe('idle');
    expect(modelLaunchCommand.value).toBeUndefined();
    expect(fetch).not.toHaveBeenCalled();
    expect(window.location.href).toBe(originalUrl);
    await wrapper.get('[data-testid="start-preview-model"]').trigger('click');
    const command = modelLaunchCommand.value;
    expect(command?.kind).toBe('start');
    if (command === undefined) {
      throw new Error('Expected an explicit start command');
    }
    switch (command.kind) {
    case 'start': expect(command.request).toMatchObject({ input: repaired, requestedVariant: 'Q8_0', source: 'model-url' });
      break;
    case 'confirm': case 'retry': case 'retire': throw new Error('Expected an explicit start command');
    default: {
      const exhaustive: never = command;
      throw new Error(String(exhaustive));
    }
    }
    expect(window.location.href).toBe(originalUrl);
  });

  it('keeps repair input disabled until startup is ready', async () => {
    const wrapper = mount(LlamaCppBrowserModelLaunchEntry, { props: { input: '', interaction: 'blocked' } });
    using _cleanup = {
      [Symbol.dispose]() {
        wrapper.unmount();
      },
    };
    expect(wrapper.get('[data-testid="model-link-repository-input"]').attributes('disabled')).toBeDefined();
    expect(wrapper.get('[data-testid="model-link-repair"]').attributes('inert')).toBeDefined();
    await wrapper.setProps({ interaction: 'ready' });
    expect(wrapper.get('[data-testid="model-link-repository-input"]').attributes('disabled')).toBeUndefined();
    expect(wrapper.get('[data-testid="model-link-repair"]').attributes('inert')).toBeUndefined();
  });

  it('resets a repaired input when the model link owner input changes', async () => {
    const wrapper = mount(LlamaCppBrowserModelLaunchEntry, { props: { input: '', interaction: 'ready' } });
    using _cleanup = {
      [Symbol.dispose]() {
        wrapper.unmount();
      },
    };
    await wrapper.get('[data-testid="model-link-repository-input"]').setValue('owner/Previous-GGUF');
    expect(wrapper.get('[data-testid="preparation-model-name"]').text()).toBe('Previous');
    await wrapper.setProps({ input: ['owner/first', 'owner/second'] });
    expect(wrapper.get<HTMLInputElement>('[data-testid="model-link-repository-input"]').element.value).toBe('');
    expect(wrapper.find('[data-testid="preparation-model-name"]').exists()).toBe(false);
    expect(modelLaunchCommand.value).toBeUndefined();
  });

  it('renders remote-looking selector text as inert trigger text', () => {
    const selector = '<img src=x onerror=alert(1)>';
    const wrapper = mount(LlamaCppBrowserModelLaunchEntry, { props: { input: `owner/repo:${selector}`, interaction: 'ready' } });
    using _cleanup = {
      [Symbol.dispose]() {
        wrapper.unmount();
      },
    };
    expect(wrapper.get('[data-testid="model-preview-quantization"]').text()).toContain(selector);
    expect(wrapper.find('img[src="x"]').exists()).toBe(false);
    expect(wrapper.find('[onerror]').exists()).toBe(false);
  });
});

describe('repository model entry with the existing rich component', () => {
  it('selects and launches the exact n-gram table from the public ISTA-DASLab model URL', async () => {
    const repository = 'ISTA-DASLab/Qwen4-35B-A3B-GSQ-RCO-GGUF';
    const previous = window.location.href;
    const pathname = `/llama-cpp-browser/hf.co/${repository}`;
    window.history.replaceState(undefined, '', pathname);
    using _location = { [Symbol.dispose]: () => window.history.replaceState(undefined, '', previous) };
    const main = 'Qwen4-35B-A3B-GSQ-RCO-IQ3_S-00001-of-00002.gguf';
    const bf16 = 'ngram/Qwen4-35B-A3B-ngram-BF16.gguf';
    const q8 = 'ngram/Qwen4-35B-A3B-ngram-Q8_0.gguf';
    const catalog = { repository, revision: 'a'.repeat(40), ...groupModelFiles({ files: [{ path: main, size: 16 * 1024 ** 3 }, { path: q8, size: 20 * 1024 ** 3 }, { path: bf16, size: 38 * 1024 ** 3 }] }) };
    inspect.mockResolvedValue(catalog);
    const history = createAppHistory();
    using _history = { [Symbol.dispose]: () => history.destroy() };
    const router = createRouter({ history, routes: [{ path: '/', component: LlamaCppBrowserModelLaunchEntry, props: route => ({ input: route.query['llama-cpp-browser-model'] }) }] });
    const host = defineComponent({
      setup() {
        provideAppEntry({ startupState: shallowRef<StartupState>({ kind: 'ready', mainApp: LlamaCppBrowserModelLaunchEntry }) });
        return () => h(RouterView);
      },
    });
    const wrapper = mount(host, { global: { plugins: [router], stubs: { Teleport: true } } });
    using _wrapper = { [Symbol.dispose]: () => wrapper.unmount() };
    await router.isReady();
    await flushPromises();
    const quantization = wrapper.get('[data-testid="model-preview-quantization"]');
    const ngram = wrapper.get('[data-testid="model-preview-ngram"]');
    expect(ngram.classes()).toEqual(quantization.classes());
    await quantization.trigger('click');
    expect(wrapper.get(`[data-testid="quantization-option-${main}"]`).text()).toContain('16.00 GiB');
    await ngram.trigger('click');
    const selected = wrapper.get(`[data-testid="ngram-option-${q8}"]`);
    const alternate = wrapper.get(`[data-testid="ngram-option-${bf16}"]`);
    expect(selected.attributes('aria-selected')).toBe('true');
    expect(selected.text()).toContain('20.00 GiB');
    expect(alternate.text()).toContain('38.00 GiB');
    await alternate.trigger('click');
    expect(ngram.text()).toContain('BF16');
    expect(wrapper.find('[data-testid="ngram-picker"]').exists()).toBe(false);
    expect(modelLaunchCommand.value).toBeUndefined();
    await wrapper.get('[data-testid="start-preview-model"]').trigger('click');
    const command = modelLaunchCommand.value;
    expect(command?.kind).toBe('start');
    if (command?.kind !== 'start') {
      throw new Error('Expected the public model page to start a launch');
    }
    expect(command.request.ngramTablePath).toBe(bf16);
    expect(resolveModelLaunchConfiguration({ ...command.request, catalog })).toMatchObject({
      status: 'resolved',
      target: { selection: { files: [{ path: main }, { path: bf16 }] } },
    });
    expect(window.location.pathname).toBe(pathname);
  });

  it.each([
    { repository: 'LiquidAI/LFM2.5-230M-GGUF', heading: 'LFM2.5 230M', label: 'LFM2.5-230M', quant: 'Q4_K_M', initialQuant: 'Q4_K_M' },
    { repository: 'owner/Unknown-GGUF', heading: 'Unknown', label: 'Unknown', quant: undefined, initialQuant: 'Q4_K_M' },
    { repository: 'owner/Unknown-GGUF', heading: 'Unknown', label: 'Unknown', quant: 'Q8_0', initialQuant: 'Q8_0' },
  ])('keeps $repository with quant=$quant, requires explicit launch and changes to a fragment only on chat navigation', async ({ repository, heading, label, quant, initialQuant }) => {
    const previous = window.location.href;
    const oldHead = document.head.innerHTML;
    const pathname = `/llama-cpp-browser/hf.co/${repository}/`;
    window.history.replaceState(undefined, '', pathname + (quant === undefined ? '' : `?quant=${quant}`));
    document.head.innerHTML = '<base href="/">';
    using _location = {
      [Symbol.dispose]() {
        document.head.innerHTML = oldHead;
        window.history.replaceState(undefined, '', previous);
      },
    };
    inspect.mockResolvedValue({
      repository,
      revision: 'a'.repeat(40),
      projectors: [],
      models: ['LFM2.5-Q4_K_M.gguf', 'LFM2.5-Q8_0.gguf'].map(path => ({ label: path, files: [{ path, size: 1024 ** 3 }], size: 1024 ** 3 })),
    });
    const history = createAppHistory();
    using _history = { [Symbol.dispose]: () => history.destroy() };
    const router = createRouter({
      history,
      routes: [
        { path: '/', component: LlamaCppBrowserModelLaunchEntry, props: route => ({ input: route.query['llama-cpp-browser-model'] }) },
        { path: '/chat/:id', component: { template: '<div data-testid="model-page-chat" />' } },
      ],
    });
    const host = defineComponent({
      setup() {
        provideAppEntry({ startupState: shallowRef<StartupState>({ kind: 'ready', mainApp: LlamaCppBrowserModelLaunchEntry }) });
        provideDocumentMetadata({ router, document, ...presentationTestOnly.createHomeIntroduction({ router }) });
        return () => h(RouterView);
      },
    });
    const wrapper = mount(host, { global: { plugins: [router], stubs: { Teleport: true } } });
    using _wrapper = { [Symbol.dispose]: () => wrapper.unmount() };
    await router.isReady();
    await flushPromises();
    expect(wrapper.get('h2').text()).toBe(heading);
    expect(wrapper.get('[data-testid="start-preview-model"]').attributes('disabled')).toBeUndefined();
    expect(modelLaunchCommand.value).toBeUndefined();
    expect(window.location.pathname).toBe(pathname);
    expect(window.location.hash).toBe('');
    expect(document.title).toBe(`${label} ${initialQuant} — Local LLM on your device, in your browser | Naidan`);
    expect(window.location.search).toBe(quant === undefined ? '' : `?quant=${quant}`);
    expect(document.head.querySelector('meta[name="robots"]')).toBeNull();
    await wrapper.get('[data-testid="model-preview-quantization"]').trigger('click');
    await wrapper.get('[data-testid="quantization-option-LFM2.5-Q8_0.gguf"]').trigger('click');
    await flushPromises();
    expect(document.title).toBe(`${label} Q8_0 — Local LLM on your device, in your browser | Naidan`);
    expect(document.head.querySelector('link[rel="canonical"]')?.getAttribute('href')).toBe(`https://naidan.nwtgck.org${pathname}`);
    expect(window.location.pathname).toBe(pathname);
    await wrapper.get('[data-testid="start-preview-model"]').trigger('click');
    expect(modelLaunchCommand.value).toMatchObject({ kind: 'start', request: { requestedVariant: 'LFM2.5-Q8_0.gguf' } });
    expect(window.location.pathname).toBe(pathname);
    await router.replace('/chat/created');
    await flushPromises();
    expect(window.location.pathname).toBe('/');
    expect(window.location.hash).toBe('#/chat/created');
    expect(window.location.search).toBe('');
    expect(document.head.querySelector('meta[name="robots"]')).toBeNull();
    expect(wrapper.find('[data-testid="model-page-chat"]').exists()).toBe(true);
    expect(document.head.querySelector('link[rel="canonical"]')?.getAttribute('href')).toBe('https://naidan.nwtgck.org');
  });
});
