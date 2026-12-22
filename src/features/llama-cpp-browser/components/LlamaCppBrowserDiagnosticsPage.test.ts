import { createRouter, createMemoryHistory, createWebHashHistory, type Router } from 'vue-router';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { ensureAllStringsForTest } from '@/strings/utils.test-support';
import { flushPromises, mount } from '@vue/test-utils';
import { shallowRef } from 'vue';
import type { useSettings } from '@/composables/useSettings';
import type { canDownloadDirectly, downloadStreamDirectly } from '@/utils/stream-download';
import type { LlamaCppBrowserService } from '@/features/llama-cpp-browser/service-contract';
import type { BrowserInferenceResourceControl } from '@/01-models/browser-inference-resources';
import type { PerformanceSnapshot } from '@/features/llama-cpp-browser/performance/types';
import { performancePlan, performanceReport } from '@/features/llama-cpp-browser/test-utils/performance.test-support';
import LlamaCppBrowserDiagnosticsPage from './LlamaCppBrowserDiagnosticsPage.vue';

const mocks = vi.hoisted(() => ({
  hosted: vi.fn(() => true),
  listModelEntries: vi.fn<LlamaCppBrowserService['listModelEntries']>(),
  probeProfiles: vi.fn<LlamaCppBrowserService['probeProfiles']>(),
  runPerformanceOperation: vi.fn<LlamaCppBrowserService['runPerformanceOperation']>(),
  getOptions: vi.fn(() => ({ profile: 'auto' as const })),
  releaseLlama: vi.fn<BrowserInferenceResourceControl['release']>(),
  releaseImage: vi.fn<BrowserInferenceResourceControl['release']>(),
  releaseSpeech: vi.fn<BrowserInferenceResourceControl['release']>(),
  archive: vi.fn(),
  download: vi.fn(),
  canDownloadDirectly: vi.fn<typeof canDownloadDirectly>(),
  downloadScope: vi.fn<typeof downloadStreamDirectly>(),
  jobs: [] as never[],
}));
vi.mock('@/features/llama-cpp-browser/performance/profiling-mode', async importOriginal => ({
  ...await importOriginal<typeof import('@/features/llama-cpp-browser/performance/profiling-mode')>(),
  buildAllowsGpuProfiling: mocks.hosted,
}));
vi.mock('@/features/llama-cpp-browser', () => ({
  llamaCppBrowserService: {
    listModelEntries: mocks.listModelEntries,
    probeProfiles: mocks.probeProfiles,
    runPerformanceOperation: mocks.runPerformanceOperation,
    getOptions: mocks.getOptions,
  },
  llamaCppBrowserResources: { release: mocks.releaseLlama },
}));
vi.mock('@/features/stable-diffusion-cpp-browser/inference/engine', () => ({
  stableDiffusionCppBrowserResources: { release: mocks.releaseImage },
}));
vi.mock('@/features/speech-cpp-browser/resources', () => ({
  speechCppBrowserResources: { release: mocks.releaseSpeech },
}));
vi.mock('@/features/llama-cpp-browser/hugging-face/download-queue', () => ({
  getDownloadQueue: () => ({ jobs: shallowRef(mocks.jobs) }),
  jobIsBusy: () => false,
}));
const diagnosticSettings = shallowRef<Pick<ReturnType<typeof useSettings>['settings']['value'], 'experimental'>>({});
const diagnosticSettingsReady = shallowRef(false);
vi.mock('@/composables/useSettings', () => ({
  useSettings: () => ({ settings: diagnosticSettings, initialized: diagnosticSettingsReady }),
}));
vi.mock('@/features/llama-cpp-browser/performance/archive', () => ({ createPerformanceArchiveStream: mocks.archive }));
vi.mock('@/utils/stream-download', () => ({
  downloadReadableStream: mocks.download,
  canDownloadDirectly: mocks.canDownloadDirectly,
  downloadStreamDirectly: mocks.downloadScope,
}));
// String loading is outside this workflow suite; retain the real English UI.
let router: Router;
let wrapper: ReturnType<typeof mount<typeof LlamaCppBrowserDiagnosticsPage>> | undefined;

beforeEach(async () => {
  vi.resetAllMocks();
  diagnosticSettings.value = {};
  diagnosticSettingsReady.value = true;
  router = createRouter({
    history: createMemoryHistory(),
    routes: [
      { path: '/', component: { template: '<div />' } },
      { path: '/settings/llama-cpp-browser', component: { template: '<div />' } },
      { path: '/llama-cpp-browser/diagnostics', component: { template: '<div />' } },
    ],
  });
  await router.push('/llama-cpp-browser/diagnostics');
  await router.isReady();
  mocks.hosted.mockReturnValue(true);
  mocks.releaseLlama.mockResolvedValue('idle');
  mocks.releaseImage.mockResolvedValue('idle');
  mocks.releaseSpeech.mockResolvedValue('idle');
  mocks.getOptions.mockReturnValue({ profile: 'auto' });
  mocks.listModelEntries.mockResolvedValue(performancePlan({ models: 2 }).models);
  mocks.probeProfiles.mockResolvedValue({ recommended: 'webgpu-wasm64-jspi', profiles: [{ profile: 'webgpu-wasm64-jspi', status: 'available' }] });
  mocks.archive.mockImplementation(() => new ReadableStream({
    start(controller) {
      controller.close();
    },
  }));
  mocks.download.mockResolvedValue(undefined);
  mocks.canDownloadDirectly.mockResolvedValue(true);
  mocks.downloadScope.mockImplementation(async ({ openStream }) => {
    await openStream();
    return 'saved';
  });
  mocks.runPerformanceOperation.mockImplementation(async ({ options, signal, operation }) => operation({
    scope: {
      options,
      workerMode: 'dedicated',
      signal: signal ?? new AbortController().signal,
      generate: async ({ onEvent, onSummary }) => {
        await onEvent({ event: { type: 'text', text: 'answer' } });
        onSummary({ diagnostic: performanceReport() });
        return { content: 'answer', reasoningContent: '', toolCalls: [], finishReason: 'stop' };
      },
    },
  }));
  Object.defineProperty(navigator, 'wakeLock', { configurable: true, value: undefined });
  Object.defineProperty(document, 'hidden', { configurable: true, value: false });
  vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => {});
  Object.defineProperty(URL, 'createObjectURL', { configurable: true, writable: true, value: vi.fn(() => 'blob:result') });
  Object.defineProperty(URL, 'revokeObjectURL', { configurable: true, writable: true, value: vi.fn() });
  await ensureAllStringsForTest({ locale: 'en' });
});

async function saveManually(): Promise<void> {
  await vi.waitFor(() => {
    const save = wrapper!.get<HTMLButtonElement>('[data-testid="llama-performance-download"]');
    expect(save.text()).toBe('Save results ZIP');
    expect(save.element.disabled).toBe(false);
  });
  expect(mocks.archive).not.toHaveBeenCalled();
  expect(HTMLAnchorElement.prototype.click).not.toHaveBeenCalled();
  await wrapper!.get('[data-testid="llama-performance-download"]').trigger('click');
  await vi.waitFor(() => expect(mocks.archive).toHaveBeenCalledOnce());
}

afterEach(() => {
  wrapper?.unmount();
  wrapper = undefined;
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

describe('in-app llama Diagnostics page', () => {
  it('opens, selects the default model and probes support without loading a runtime or generating', async () => {
    wrapper = mount(LlamaCppBrowserDiagnosticsPage, { global: { plugins: [router] }, props: { defaultModel: 'user/m0' }, attachTo: document.body });
    await flushPromises();
    const models = wrapper.findAll<HTMLInputElement>('[data-testid="llama-performance-model"]');
    expect(models).toHaveLength(2);
    expect(models[0]?.element.checked).toBe(true);
    expect(models[1]?.element.checked).toBe(false);
    expect(wrapper.find('dialog').exists()).toBe(false);
    expect(wrapper.find('[data-testid="llama-diagnostics-page"]').exists()).toBe(true);
    expect(mocks.probeProfiles).toHaveBeenCalledOnce();
    expect(mocks.runPerformanceOperation).not.toHaveBeenCalled();
    expect(document.activeElement?.id).toBe('llama-performance-heading');
  });

  it('checks both workloads by default and runs only image trials when text is unchecked', async () => {
    wrapper = mount(LlamaCppBrowserDiagnosticsPage, { global: { plugins: [router] }, props: { defaultModel: 'user/m0' } });
    await flushPromises();
    expect(wrapper.get<HTMLInputElement>('[data-testid="llama-performance-workload-text"]').element.checked).toBe(true);
    expect(wrapper.get<HTMLInputElement>('[data-testid="llama-performance-workload-vision"]').element.checked).toBe(true);
    await wrapper.get('[data-testid="llama-performance-workload-text"]').setValue(false);
    expect(wrapper.get('[data-testid="llama-performance-vision-help"]').text()).toContain('512');
    expect(wrapper.get<HTMLInputElement>('[data-testid="llama-performance-diagnostic"]').element.disabled).toBe(true);
    await flushPromises();
    expect(wrapper.text()).toContain('1 models · 2 generations including preparation');
    await wrapper.get('[data-testid="llama-performance-start"]').trigger('click');
    await saveManually();
    expect(router.currentRoute.value.query).toEqual({ text: '0' });
    const saved = mocks.archive.mock.calls[0]![0].snapshot;
    expect(saved.plan.protocol).toBe('targeted-vision-en-v1');
    expect(saved.plan.steps).toHaveLength(2);
    expect(saved.plan.steps.map((step: { vision: { residency: string } }) => step.vision.residency)).toEqual(['cold', 'warm']);
    expect(saved.trials.map((trial: { workerMode?: string }) => trial.workerMode)).toEqual(['dedicated', 'dedicated']);
    expect(wrapper.findAll('[data-testid="llama-performance-worker-mode"]').map(label => label.text())).toEqual(['· DedicatedWorker', '· DedicatedWorker']);
    expect(saved.q8KernelDiagnostic).toBeUndefined();
  });

  it('runs both workloads for multiple models with one click and exports a single snapshot', async () => {
    wrapper = mount(LlamaCppBrowserDiagnosticsPage, { global: { plugins: [router] }, props: { defaultModel: 'user/m0' } });
    await flushPromises();
    await wrapper.findAll<HTMLInputElement>('[data-testid="llama-performance-model"]')[1]!.setValue(true);
    await flushPromises();
    expect(wrapper.text()).toContain('2 models · 26 generations including preparation');
    await wrapper.get('[data-testid="llama-performance-start"]').trigger('click');
    await saveManually();
    expect(mocks.runPerformanceOperation).toHaveBeenCalledTimes(2);
    const exported = mocks.archive.mock.calls[0]![0].snapshot;
    expect(exported.plan.protocol).toBe('targeted-text-vision-en-v1');
    expect(exported.trials).toHaveLength(26);
    expect(exported.trials.filter((trial: { vision?: object }) => trial.vision)).toHaveLength(4);
    expect(exported.trials.filter((trial: { skipReason?: string }) => trial.skipReason === 'no-usable-tool-call')).toHaveLength(4);
    expect(wrapper.findAll('[data-testid="llama-performance-chat-sampling-result"]')).toHaveLength(6);
    expect(exported.plan.options.profile).toBe('webgpu-wasm64-jspi');
    await wrapper.get('[data-testid="llama-performance-back"]').trigger('click');
    await flushPromises();
    expect(router.currentRoute.value.path).toBe('/');
    expect(mocks.runPerformanceOperation).toHaveBeenCalledTimes(2);
  });

  it('restores independent URL exclusions and prevents an empty measurement', async () => {
    await router.replace('/llama-cpp-browser/diagnostics?image=0&workload=vision');
    wrapper = mount(LlamaCppBrowserDiagnosticsPage, { global: { plugins: [router] }, props: { defaultModel: 'user/m0' } });
    await flushPromises();
    const text = wrapper.get<HTMLInputElement>('[data-testid="llama-performance-workload-text"]');
    const image = wrapper.get<HTMLInputElement>('[data-testid="llama-performance-workload-vision"]');
    expect(text.element.checked).toBe(true);
    expect(image.element.checked).toBe(false);
    await text.setValue(false);
    expect(wrapper.get<HTMLButtonElement>('[data-testid="llama-performance-start"]').element.disabled).toBe(true);
    expect(mocks.runPerformanceOperation).not.toHaveBeenCalled();
    await text.setValue(true);
    await flushPromises();
    expect(router.currentRoute.value.query).toEqual({ image: '0' });
    await wrapper.get('[data-testid="llama-performance-start"]').trigger('click');
    await saveManually();
    expect(mocks.archive.mock.calls[0]![0].snapshot.plan.protocol).toBe('targeted-text-en-v5');
  });

  it('uses the existing Start and ZIP buttons for an explicit Q2 A/B URL', async () => {
    await router.replace('/llama-cpp-browser/diagnostics?q2Placement=ab&mode=both&profile=cpu-wasm32&text=0&image=1');
    wrapper = mount(LlamaCppBrowserDiagnosticsPage, { global: { plugins: [router] }, props: { defaultModel: 'user/m0' } });
    await flushPromises();
    expect(wrapper.get('[data-testid="llama-performance-q2-ab"]').text()).toBe('Q2 A/B');
    expect(wrapper.get<HTMLInputElement>('[data-testid="llama-performance-workload-text"]').element.checked).toBe(true);
    expect(wrapper.get<HTMLInputElement>('[data-testid="llama-performance-workload-vision"]').element.checked).toBe(false);
    expect(wrapper.text()).toContain('1 models · 10 generations including preparation');
    expect(mocks.runPerformanceOperation).not.toHaveBeenCalled();
    await wrapper.get('[data-testid="llama-performance-start"]').trigger('click');
    await saveManually();

    expect(mocks.runPerformanceOperation.mock.calls.map(([{ options }]) => options.profile)).toEqual(['webgpu-wasm64-jspi', 'webgpu-wasm64-jspi']);
    const { snapshot } = mocks.archive.mock.calls[0]![0];
    expect(snapshot.plan.settings).toMatchObject({ q2Placement: 'ab', mode: 'standard', diagnostics: 'placement' });
    expect(snapshot.trials).toHaveLength(10);
    expect(wrapper.text()).toContain('Q2 A · baseline');
    expect(wrapper.text()).toContain('Q2 B · GPU');
    expect(router.currentRoute.value.query.q2Placement).toBe('ab');
  });

  it('uses one Start action for both SWA cache settings on the ordinary Wasm64 profile', async () => {
    await router.replace('/llama-cpp-browser/diagnostics?swaCache=ab');
    wrapper = mount(LlamaCppBrowserDiagnosticsPage, { global: { plugins: [router] }, props: { defaultModel: 'user/m0' } });
    await flushPromises();
    expect(wrapper.get('[data-testid="llama-performance-swa-ab"]').text()).toBe('SWA A/B');
    expect(wrapper.get<HTMLFieldSetElement>('[data-testid="llama-performance-workload"]').element.disabled).toBe(true);
    expect(wrapper.get<HTMLInputElement>('[data-testid="llama-performance-workload-text"]').element.checked).toBe(true);
    expect(wrapper.get<HTMLInputElement>('[data-testid="llama-performance-workload-vision"]').element.checked).toBe(false);
    expect(wrapper.find('[data-testid="llama-performance-diagnostic"]').exists()).toBe(false);
    expect(wrapper.text()).toContain('1 models · 10 generations including preparation');
    expect(mocks.runPerformanceOperation).not.toHaveBeenCalled();

    await wrapper.get('[data-testid="llama-performance-start"]').trigger('click');
    await saveManually();
    expect(mocks.runPerformanceOperation.mock.calls.map(([{ options }]) => options.profile)).toEqual(['webgpu-wasm64-jspi', 'webgpu-wasm64-jspi']);
    const { snapshot } = mocks.archive.mock.calls[0]![0];
    expect(snapshot.plan.protocol).toBe('swa-cache-en-v1');
    expect(snapshot.plan.settings).toMatchObject({ swaCache: 'ab', mode: 'standard', diagnostics: 'none' });
    expect(snapshot.plan.steps).toHaveLength(10);
    expect(snapshot.plan.visionFixture).toBeUndefined();
    expect(snapshot.trials).toHaveLength(10);
    expect(wrapper.text()).toContain('SWA A · full');
    expect(wrapper.text()).toContain('SWA B · compact');
    expect(router.currentRoute.value.query).toEqual({ swaCache: 'ab' });
  });

  it('pairs distinct Qwen4 preferences in selection order without locking placement', async () => {
    let textRuns = 0;
    mocks.listModelEntries.mockResolvedValue([{ modelId: 'user/custom_Qwen4exp_35B', size: 4096, importedAt: 1 }]);
    mocks.runPerformanceOperation.mockImplementation(async ({ options, signal, operation }) => operation({
      scope: {
        options,
        workerMode: 'dedicated',
        signal: signal ?? new AbortController().signal,
        generate: async ({ onSummary, samplingSeed }) => {
          const requested = options.architectureOptimizations!.qwen4!;
          const diagnostic = performanceReport();
          if (requested === 'enabled' && samplingSeed !== undefined) {
            textRuns++;
            if (textRuns === 1) {
              diagnostic.performance!.qwen4DecodePolicy = 'single-token';
            } else if (textRuns === 2) {
              diagnostic.performance!.qwen4DecodePair = { attempts: 1, tickets: 1, accepted: 0, rejected: 1, discarded: 0 };
            }
          }
          diagnostic.modelExecution = { kind: 'nativeArchitecture', qwen4Optimization: { requested, selected: requested } };
          onSummary({ diagnostic });
          return { content: 'answer', reasoningContent: '', toolCalls: [], finishReason: 'stop' };
        },
      },
    }));
    mocks.probeProfiles.mockResolvedValue({
      recommended: 'webgpu-wasm64-jspi',
      profiles: [
        { profile: 'webgpu-wasm64-jspi', status: 'available' },
        { profile: 'webgpu-wasm64-jspi-gpu-profile', status: 'available' },
      ],
    });
    await router.replace('/llama-cpp-browser/diagnostics?image=0&notes=experiment');
    wrapper = mount(LlamaCppBrowserDiagnosticsPage, { global: { plugins: [router] }, props: { defaultModel: 'user/custom_Qwen4exp_35B' } });
    await flushPromises();
    const global = wrapper.get<HTMLInputElement>('[data-testid="llama-diagnostics-qwen4-global"]');
    const enabled = wrapper.get<HTMLInputElement>('[data-testid="llama-diagnostics-qwen4-enabled"]');
    const disabled = wrapper.get<HTMLInputElement>('[data-testid="llama-diagnostics-qwen4-disabled"]');
    const ordinary = wrapper.get<HTMLInputElement>('[data-testid="llama-performance-mode-standard"]');
    const profiling = wrapper.get<HTMLInputElement>('[data-testid="llama-performance-mode-gpu-profile"]');
    const placement = wrapper.get<HTMLInputElement>('[data-testid="llama-performance-diagnostic"]');
    expect(global.element.checked).toBe(true);
    expect(global.element.disabled).toBe(true);
    expect(enabled.element.checked).toBe(false);
    expect(disabled.element.checked).toBe(false);
    expect(profiling.element.checked).toBe(true);
    expect(placement.element.checked).toBe(true);
    const actions = wrapper.get('[data-testid="llama-diagnostics-actions"]');
    const runPlan = () => actions.get('[data-testid="llama-performance-qwen4-plan"], [data-testid="llama-performance-qwen4-ab"]').text();
    expect(runPlan()).toBe('Qwen4 optimization is on for compatible models');

    await disabled.setValue(true);
    await global.setValue(false);
    await flushPromises();
    expect(disabled.element.disabled).toBe(true);
    expect(runPlan()).toBe('Qwen4 optimization is off for this run');
    await enabled.setValue(true);
    await flushPromises();
    expect(router.currentRoute.value.query).toEqual({ qwen4Optimization: ['disabled', 'enabled'], image: '0', notes: 'experiment' });
    expect(runPlan()).toBe('Compare Qwen4 optimization (off → on)');
    expect(wrapper.get('[data-testid="llama-performance-qwen4-sampling"]').text()).toContain('same random seed');
    expect(wrapper.get('[data-testid="llama-performance-qwen4-sampling"]').text()).toContain('lookahead depends on the input');
    expect(ordinary.element.checked).toBe(true);
    expect(placement.element.disabled).toBe(false);
    expect(placement.element.checked).toBe(true);
    expect(wrapper.text()).toContain('1 models · 16 generations including preparation');
    await wrapper.get('[data-testid="llama-performance-start"]').trigger('click');
    await saveManually();
    expect(mocks.runPerformanceOperation.mock.calls.map(([{ options }]) => [
      options.profile, options.architectureOptimizations?.qwen4,
    ])).toEqual([['webgpu-wasm64-jspi', 'disabled'], ['webgpu-wasm64-jspi', 'enabled']]);

    const snapshot: PerformanceSnapshot = mocks.archive.mock.calls[0]![0].snapshot;
    expect(snapshot.plan.settings.qwen4NameMatching).toBe(2);
    expect(snapshot.plan.settings.qwen4Selection).toEqual({ global: 'enabled', variants: ['disabled', 'enabled'] });
    expect(snapshot.plan.steps.filter(step => step.scenario === 'placement')).toHaveLength(2);
    const results = wrapper.findAll('[data-testid="llama-performance-qwen4-result"]').map(row => row.text());
    expect(results).toContain('Qwen4 optimization is enabled for this model');
    expect(results).toContain('Qwen4 optimization is off');
    expect(results).toContain('Qwen4 optimization is on. Single-token decoding was selected.');
    expect(results).toContain('Qwen4 optimization is on. Lookahead was used.');
    expect(results.filter(result => result.includes('without lookahead'))).toEqual(['Qwen4 model optimization is on. This diagnostic runs without lookahead.']);
    await global.setValue(true);
    await disabled.setValue(false);
    await enabled.setValue(false);
    await flushPromises();
    expect(router.currentRoute.value.query).toEqual({ image: '0', notes: 'experiment' });
    expect(runPlan()).toBe('Qwen4 optimization is on for compatible models');
    expect(wrapper.find('[data-testid="llama-performance-qwen4-sampling"]').exists()).toBe(false);
    expect(profiling.element.checked).toBe(true);
    expect(placement.element.disabled).toBe(false);
    expect(placement.element.checked).toBe(true);
  });

  it('requires Wasm64 WebGPU before starting a Qwen4 comparison', async () => {
    mocks.listModelEntries.mockResolvedValue([{ modelId: 'user/Qwen4-35B', size: 4096, importedAt: 1 }]);
    mocks.probeProfiles.mockResolvedValue({ recommended: 'cpu-wasm32', profiles: [{ profile: 'cpu-wasm32', status: 'available' }] });
    await router.replace('/llama-cpp-browser/diagnostics?qwen4Comparison=ab&mode=standard');
    wrapper = mount(LlamaCppBrowserDiagnosticsPage, { global: { plugins: [router] }, props: { defaultModel: 'user/Qwen4-35B' } });
    await flushPromises();

    expect(wrapper.get('[data-testid="llama-performance-qwen4-ab-unavailable"]').text()).toContain('webgpu-wasm64-jspi');
    expect(wrapper.get<HTMLButtonElement>('[data-testid="llama-performance-start"]').element.disabled).toBe(true);
    expect(mocks.runPerformanceOperation).not.toHaveBeenCalled();
  });

  it('shows the Qwen4 path and the global memory preference throughout a diagnostic', async () => {
    diagnosticSettingsReady.value = false;
    diagnosticSettings.value = { experimental: { llamaCppBrowser: { architectureOptimizations: { qwen4: 'disabled' } } } };
    const continueGeneration = Promise.withResolvers<void>();
    using _generation = { [Symbol.dispose]: () => continueGeneration.resolve() };
    mocks.runPerformanceOperation.mockImplementation(async ({ options, signal, operation }) => operation({
      scope: {
        options,
        workerMode: 'dedicated',
        signal: signal ?? new AbortController().signal,
        generate: async ({ onQwen4Optimization, onEvent, onSummary }) => {
          onQwen4Optimization?.({ optimization: { requested: 'enabled', selected: 'disabled' } });
          await continueGeneration.promise;
          await onEvent({ event: { type: 'text', text: 'answer' } });
          const diagnostic = performanceReport();
          diagnostic.performance!.modelMemoryPlacement = { requestedPolicy: 'speed-priority', plePlacement: 'file-backed', reason: 'device-limits', pleBytes: '0' };
          onSummary({ diagnostic });
          return { content: 'answer', reasoningContent: '', toolCalls: [], finishReason: 'stop' };
        },
      },
    }));
    await router.replace('/llama-cpp-browser/diagnostics?image=0&mode=standard');
    wrapper = mount(LlamaCppBrowserDiagnosticsPage, { global: { plugins: [router] }, props: { defaultModel: 'user/m0' } });
    await flushPromises();
    const plan = wrapper.get('[data-testid="llama-performance-qwen4-plan"]');
    const start = wrapper.get<HTMLButtonElement>('[data-testid="llama-performance-start"]');
    const actions = wrapper.get('[data-testid="llama-diagnostics-actions"]');
    const describedBy = start.attributes('aria-describedby')?.split(' ');
    const planStatus = actions.get('#llama-performance-qwen4-run-plan');
    expect(describedBy).toContain(planStatus.attributes('id'));
    expect(planStatus.element.contains(plan.element)).toBe(true);
    expect(describedBy).toContain(wrapper.get('#llama-performance-prepare-engines').attributes('id'));
    expect(plan.text()).toBe('Checking the Qwen4 optimization setting…');
    expect(start.element.disabled).toBe(true);
    diagnosticSettingsReady.value = true;
    await flushPromises();
    expect(plan.text()).toBe('Qwen4 optimization is off for this run');
    diagnosticSettings.value = { experimental: { llamaCppBrowser: { memoryPolicy: 'speed-priority' } } };
    await flushPromises();
    expect(plan.text()).toBe('Qwen4 optimization is on for compatible models');
    expect(wrapper.get('[data-testid="llama-performance-memory-policy-plan"]').text()).toContain('Speed priority');
    expect(wrapper.find('[data-testid="llama-performance-qwen4-actual"]').exists()).toBe(false);
    expect(mocks.runPerformanceOperation).not.toHaveBeenCalled();

    await start.trigger('click');
    await vi.waitFor(() => {
      expect(wrapper!.get('[data-testid="llama-performance-qwen4-actual"]').text()).toBe('Standard Qwen4 path');
      expect(wrapper!.get('[data-testid="llama-performance-memory-policy-actual"]').text()).toContain('Use global setting (Speed priority)');
    });
    expect(mocks.runPerformanceOperation.mock.calls[0]?.[0].options.architectureOptimizations).toEqual({ qwen4: 'enabled' });
    continueGeneration.resolve();
    await saveManually();
    expect(wrapper.get('[data-testid="llama-performance-qwen4-result"]').text()).toBe('Standard Qwen4 path');
    expect(wrapper.get('[data-testid="llama-performance-memory-policy-result"]').text()).toContain('Speed priority');
    expect(wrapper.get('[data-testid="llama-performance-memory-placement-result"]').text()).toBe('Per-layer embeddings read from file');
  });

  it('shows that automatic CPU selection cannot use Qwen4 optimization and still waits for the memory preference', async () => {
    diagnosticSettingsReady.value = false;
    mocks.probeProfiles.mockResolvedValue({ recommended: 'cpu-wasm32', profiles: [{ profile: 'cpu-wasm32', status: 'available' }] });
    await router.replace('/llama-cpp-browser/diagnostics?mode=standard');
    wrapper = mount(LlamaCppBrowserDiagnosticsPage, { global: { plugins: [router] }, props: { defaultModel: 'user/m0' } });
    await flushPromises();
    expect(wrapper.get('[data-testid="llama-performance-qwen4-plan"]').text()).toBe('Qwen4 optimization is off for this runtime profile');
    expect(wrapper.get<HTMLButtonElement>('[data-testid="llama-performance-start"]').element.disabled).toBe(true);
    diagnosticSettingsReady.value = true;
    await flushPromises();
    expect(wrapper.get<HTMLButtonElement>('[data-testid="llama-performance-start"]').element.disabled).toBe(false);
  });

  it('distinguishes Qwen4 comparison arms even if both fail to load', async () => {
    mocks.listModelEntries.mockResolvedValue([{ modelId: 'user/Qwen4-35B', size: 4096, importedAt: 1 }]);
    mocks.probeProfiles.mockResolvedValue({
      recommended: 'webgpu-wasm64-jspi',
      profiles: [
        { profile: 'webgpu-wasm64-jspi', status: 'available' },
        { profile: 'webgpu-wasm64-jspi-gpu-profile', status: 'available' },
      ],
    });
    mocks.runPerformanceOperation.mockRejectedValue(new Error('model load failed'));
    await router.replace('/llama-cpp-browser/diagnostics?qwen4Comparison=ba&image=0');
    wrapper = mount(LlamaCppBrowserDiagnosticsPage, { global: { plugins: [router] }, props: { defaultModel: 'user/Qwen4-35B' } });
    await flushPromises();

    expect(wrapper.get('[data-testid="llama-performance-qwen4-ab"]').text()).toBe('Compare Qwen4 optimization (on → off)');
    expect(wrapper.get<HTMLInputElement>('[data-testid="llama-diagnostics-qwen4-enabled"]').element.checked).toBe(true);
    expect(wrapper.get<HTMLInputElement>('[data-testid="llama-diagnostics-qwen4-disabled"]').element.checked).toBe(true);
    expect(wrapper.get<HTMLInputElement>('[data-testid="llama-diagnostics-qwen4-global"]').element.checked).toBe(false);
    expect(wrapper.get<HTMLInputElement>('[data-testid="llama-performance-diagnostic"]').element.checked).toBe(false);
    expect(wrapper.get<HTMLInputElement>('[data-testid="llama-performance-mode-standard"]').element.checked).toBe(true);
    await wrapper.get('[data-testid="llama-performance-start"]').trigger('click');
    await saveManually();

    const { snapshot } = mocks.archive.mock.calls[0]![0];
    expect(snapshot.modelErrors).toMatchObject([
      { modelIndex: 0, lane: 'standard', qwen4Optimization: 'enabled', error: 'model load failed' },
      { modelIndex: 0, lane: 'standard', qwen4Optimization: 'disabled', error: 'model load failed' },
    ]);
    expect(wrapper.text()).toContain('standard · Qwen4 On');
    expect(wrapper.text()).toContain('standard · Qwen4 Off');
  });

  it('blocks inconsistent SWA settings until they are reset', async () => {
    await router.replace('/llama-cpp-browser/diagnostics?swaCache=ab&q2Placement=ab&text=0&image=1');
    wrapper = mount(LlamaCppBrowserDiagnosticsPage, { global: { plugins: [router] }, props: { defaultModel: 'user/m0' } });
    await flushPromises();
    expect(wrapper.get('[data-testid="llama-diagnostics-swa-conflict"]').text()).toContain('q2Placement, text, image');
    const start = wrapper.get<HTMLButtonElement>('[data-testid="llama-performance-start"]');
    expect(start.element.disabled).toBe(true);
    await start.trigger('click');
    expect(mocks.runPerformanceOperation).not.toHaveBeenCalled();
    expect(router.currentRoute.value.query).toEqual({ swaCache: 'ab', q2Placement: 'ab', text: '0', image: '1' });

    await wrapper.get('[data-testid="llama-diagnostics-reset"]').trigger('click');
    await flushPromises();
    expect(router.currentRoute.value.query).toEqual({});
    expect(wrapper.find('[data-testid="llama-diagnostics-swa-conflict"]').exists()).toBe(false);
    expect(wrapper.get<HTMLInputElement>('[data-testid="llama-performance-workload-text"]').element.checked).toBe(true);
    expect(wrapper.get<HTMLInputElement>('[data-testid="llama-performance-workload-vision"]').element.checked).toBe(true);
    expect(start.element.disabled).toBe(false);
  });

  it('stops on leaving the page and does not auto-download cancellation', async () => {
    mocks.runPerformanceOperation.mockImplementationOnce(({ signal }) => new Promise((_, reject) => {
      signal?.addEventListener('abort', () => reject(new DOMException('Aborted', 'AbortError')), { once: true });
    }));
    wrapper = mount(LlamaCppBrowserDiagnosticsPage, { global: { plugins: [router] }, props: { defaultModel: 'user/m0' } });
    await flushPromises();
    await flushPromises();
    await wrapper.get('[data-testid="llama-performance-start"]').trigger('click');
    await vi.waitFor(() => expect(mocks.runPerformanceOperation).toHaveBeenCalledOnce());
    wrapper.unmount();
    wrapper = undefined;
    await flushPromises();
    expect(mocks.runPerformanceOperation.mock.calls[0]![0].signal?.aborted).toBe(true);
    expect(mocks.archive).not.toHaveBeenCalled();
    expect(mocks.download).not.toHaveBeenCalled();
  });

  it('shows actual model-loading progress without treating an output limit as a completion estimate', async () => {
    let reportContext: (() => void) | undefined;
    mocks.runPerformanceOperation.mockImplementationOnce(async ({ options, signal, operation }) => operation({
      scope: {
        options,
        workerMode: 'dedicated',
        signal: signal ?? new AbortController().signal,
        generate: ({ onProgress, signal: requestSignal }) => new Promise((_, reject) => {
          onProgress?.({ progress: { phase: 'loading', completed: 0.5, total: 1 } });
          reportContext = () => onProgress?.({ progress: { phase: 'initializing', stage: 'context-check', completed: 0, total: 0 } });
          requestSignal.addEventListener('abort', () => reject(new DOMException('Aborted', 'AbortError')), { once: true });
        }),
      },
    }));
    wrapper = mount(LlamaCppBrowserDiagnosticsPage, { global: { plugins: [router] }, props: { defaultModel: 'user/m0' } });
    await flushPromises();
    await flushPromises();
    await wrapper.get('[data-testid="llama-performance-start"]').trigger('click');
    await vi.waitFor(() => expect(wrapper!.find('[data-testid="model-load-percentage"]').text()).toBe('50%'));
    reportContext!();
    await vi.waitFor(() => expect(wrapper!.get('[data-testid="model-launch-loading"]').text()).toContain('Checking the context cache…'));
    expect(wrapper.find('[data-testid="model-load-percentage"]').exists()).toBe(false);
    expect(wrapper.find('[data-testid="llama-performance-phase"]').exists()).toBe(false);
    await wrapper.get('[data-testid="llama-performance-stop"]').trigger('click');
    await flushPromises();
    expect(wrapper.find('[data-testid="model-load-percentage"]').exists()).toBe(false);
  });

  it('does not wait indefinitely for an optional wake lock before running', async () => {
    Object.defineProperty(navigator, 'wakeLock', { configurable: true, value: { request: () => new Promise(() => {}) } });
    wrapper = mount(LlamaCppBrowserDiagnosticsPage, { global: { plugins: [router] }, props: { defaultModel: 'user/m0' } });
    await flushPromises();
    await flushPromises();
    await wrapper.get('[data-testid="llama-performance-start"]').trigger('click');
    await saveManually();
    expect(mocks.runPerformanceOperation).toHaveBeenCalledOnce();
  });

  it('exports completed results without waiting for an optional wake-lock release', async () => {
    const release = vi.fn(() => new Promise<void>(() => {}));
    Object.defineProperty(navigator, 'wakeLock', { configurable: true, value: { request: async () => ({ release }) } });
    wrapper = mount(LlamaCppBrowserDiagnosticsPage, { global: { plugins: [router] }, props: { defaultModel: 'user/m0' } });
    await flushPromises();
    await flushPromises();
    await wrapper.get('[data-testid="llama-performance-start"]').trigger('click');
    await saveManually();
    expect(release).toHaveBeenCalledOnce();
    expect(wrapper.get<HTMLButtonElement>('[data-testid="llama-performance-download"]').element.disabled).toBe(false);
  });

  it('does not silently substitute a CPU backend when auto has no WebGPU', async () => {
    mocks.probeProfiles.mockResolvedValue({ recommended: 'cpu-wasm32', profiles: [{ profile: 'cpu-wasm32', status: 'available' }] });
    wrapper = mount(LlamaCppBrowserDiagnosticsPage, { global: { plugins: [router] }, props: { defaultModel: 'user/m0' } });
    await flushPromises();
    await flushPromises();
    await wrapper.get('[data-testid="llama-performance-start"]').trigger('click');
    await saveManually();
    expect(mocks.runPerformanceOperation).not.toHaveBeenCalled();
    expect(mocks.archive.mock.calls[0]![0].snapshot.modelErrors[0].error).toContain('WebGPU is unavailable');
  });
});

it('accepts a multiline model draft on start, preserves its order, and performs no inference while editing', async () => {
  wrapper = mount(LlamaCppBrowserDiagnosticsPage, { global: { plugins: [router] }, props: { defaultModel: undefined } });
  await flushPromises();
  await wrapper.get('[data-testid="llama-performance-model-input"]').setValue(`\
user/m1
user/m0`);
  expect(mocks.runPerformanceOperation).not.toHaveBeenCalled();
  await wrapper.get('[data-testid="llama-performance-start"]').trigger('click');
  await saveManually();
  expect(mocks.archive.mock.calls[0]![0].snapshot.plan.models.map((model: { modelId: string }) => model.modelId)).toEqual(['user/m1', 'user/m0']);
});

it('keeps invalid multiline input visible and does not run a partial list', async () => {
  wrapper = mount(LlamaCppBrowserDiagnosticsPage, { global: { plugins: [router] }, props: { defaultModel: undefined } });
  await flushPromises();
  await wrapper.get('[data-testid="llama-performance-model-input"]').setValue(`\
user/m1
missing`);
  await wrapper.get('[data-testid="llama-performance-model-input"]').trigger('keydown', { key: 'Enter' });
  expect(wrapper.find('[role="alert"]').text()).toContain('Line 2');
  expect(wrapper.get<HTMLButtonElement>('[data-testid="llama-performance-start"]').element.disabled).toBe(true);
  expect(mocks.runPerformanceOperation).not.toHaveBeenCalled();
});

describe('Transformers.js model-list interaction parity', () => {
  async function open(): Promise<void> {
    wrapper = mount(LlamaCppBrowserDiagnosticsPage, { global: { plugins: [router] }, props: { defaultModel: undefined } });
    await flushPromises();
  }
  const draft = () => wrapper!.get<HTMLTextAreaElement>('[data-testid="llama-performance-model-input"]');
  const rows = () => wrapper!.findAll('[data-testid="llama-performance-target-row"]');
  const copy = () => wrapper!.get<HTMLButtonElement>('[data-testid="llama-performance-copy-models"]');

  it('places full-width committed rows before the two-line draft, with no Add button', async () => {
    await open();
    await draft().setValue(`\
user/m1
user/m0`);
    await draft().trigger('keydown', { key: 'Enter' });
    expect(rows().map(row => row.get('span[title]').attributes('title'))).toEqual(['user/m1', 'user/m0']);
    expect(draft().element.value).toBe('');
    expect(draft().attributes('rows')).toBe('2');
    expect(wrapper!.find('[data-testid="llama-performance-add-models"]').exists()).toBe(false);
    expect(wrapper!.get('[data-testid="llama-performance-target-list"]').element.compareDocumentPosition(draft().element) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    expect(wrapper!.get('[data-testid="llama-performance-saved-models"]').attributes('open')).toBeUndefined();
    await rows()[0]!.get('button').trigger('click');
    expect(rows().map(row => row.get('span[title]').attributes('title'))).toEqual(['user/m0']);
  });

  it.each(['user/m1', `\
user/m1
user/m0
user/m1`])('commits single/multiline paste atomically in input order: %s', async text => {
    await open();
    await draft().trigger('paste', { clipboardData: { getData: () => text } });
    expect(rows().map(row => row.get('span[title]').attributes('title'))).toEqual(text.includes('\n') ? ['user/m1', 'user/m0'] : ['user/m1']);
    expect(draft().element.value).toBe('');
    expect(mocks.listModelEntries).toHaveBeenCalledOnce();
    expect(mocks.runPerformanceOperation).not.toHaveBeenCalled();
  });

  it('appends pasted lines to the existing draft instead of replacing the selected text', async () => {
    await open();
    await draft().setValue('user/m0');
    draft().element.select();
    await draft().trigger('paste', { clipboardData: { getData: () => 'user/m1' } });
    expect(rows().map(row => row.get('span[title]').attributes('title'))).toEqual(['user/m0', 'user/m1']);
  });

  it('leaves an invalid pasted batch editable, with live errors and no partial commit', async () => {
    await open();
    await draft().setValue('user/m0');
    await draft().trigger('paste', { clipboardData: { getData: () => 'missing' } });
    expect(rows()).toHaveLength(0);
    expect(draft().element.value).toBe(`\
user/m0
missing`);
    expect(wrapper!.get('[data-testid="llama-performance-model-input-errors"]').text()).toContain('Line 2');
    expect(copy().element.disabled).toBe(true);
    await draft().setValue(`\
user/m0
user/m1`);
    expect(wrapper!.find('[data-testid="llama-performance-model-input-errors"]').exists()).toBe(false);
    await draft().trigger('keydown', { key: 'Enter' });
    expect(rows()).toHaveLength(2);
  });

  it.each([{ shiftKey: true }, { isComposing: true }, { keyCode: 229 }])('does not commit Shift+Enter or composition: %j', async extra => {
    await open();
    await draft().setValue('user/m0');
    await draft().trigger('keydown', { key: 'Enter', ...extra });
    expect(rows()).toHaveLength(0);
    expect(draft().element.value).toBe('user/m0');
  });

  it('copies canonical IDs including valid draft, deduplicates, and ignores clipboard failure', async () => {
    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, 'clipboard', { configurable: true, value: { writeText } });
    await open();
    await draft().setValue('user/m1');
    await draft().trigger('keydown', { key: 'Enter' });
    await draft().setValue(`\
user/m0
user/m1`);
    await copy().trigger('click');
    await flushPromises();
    expect(writeText).toHaveBeenLastCalledWith(`\
user/m1
user/m0`);
    expect(rows()).toHaveLength(1);
    writeText.mockRejectedValueOnce(new Error('denied'));
    await copy().trigger('click');
    await flushPromises();
    expect(draft().element.value).toBe(`\
user/m0
user/m1`);
    expect(wrapper!.find('[data-testid="llama-performance-model-input-errors"]').exists()).toBe(false);
    await draft().setValue('missing');
    expect(copy().element.disabled).toBe(true);
  });
});

it('never exports on completion, serializes manual saves, and retains results after export failure', async () => {
  wrapper = mount(LlamaCppBrowserDiagnosticsPage, { global: { plugins: [router] }, props: { defaultModel: 'user/m0' } });
  await flushPromises();
  await wrapper.get('[data-testid="llama-performance-start"]').trigger('click');
  await vi.waitFor(() => expect(wrapper!.get<HTMLButtonElement>('[data-testid="llama-performance-download"]').element.disabled).toBe(false));
  expect(mocks.archive).not.toHaveBeenCalled();
  await flushPromises();
  expect(mocks.archive).not.toHaveBeenCalled();
  const pending = Promise.withResolvers<void>();
  mocks.download.mockReturnValueOnce(pending.promise);
  await wrapper.get('[data-testid="llama-performance-download"]').trigger('click');
  await flushPromises();
  await wrapper.get('[data-testid="llama-performance-download"]').trigger('click');
  expect(mocks.archive).toHaveBeenCalledOnce();
  pending.reject(new Error('export fixture failure'));
  await flushPromises();
  expect(wrapper.get('[role="alert"]').text()).toContain('export fixture failure');
  await wrapper.get('[data-testid="llama-performance-download"]').trigger('click');
  await flushPromises();
  expect(mocks.archive).toHaveBeenCalledTimes(2);
  expect(mocks.archive.mock.calls[0]![0].snapshot.plan.id).toBe(mocks.archive.mock.calls[1]![0].snapshot.plan.id);
});

it.each([false, true])('saves distinct point-in-time ZIPs before a run ends (manual stop: %s)', async stop => {
  const first = { ready: Promise.withResolvers<void>(), resume: Promise.withResolvers<void>(), download: Promise.withResolvers<void>() };
  const second = { ready: Promise.withResolvers<void>(), resume: Promise.withResolvers<void>(), download: Promise.withResolvers<void>() };
  using _resume = {
    [Symbol.dispose]() {
      first.resume.resolve();
      second.resume.resolve();
      first.download.resolve();
      second.download.resolve();
    },
  };
  let trialIndex = 0;
  mocks.runPerformanceOperation.mockImplementationOnce(async ({ options, signal, operation }) => operation({
    scope: {
      options,
      workerMode: 'dedicated',
      signal: signal!,
      generate: async ({ onEvent, onSummary }) => {
        const index = trialIndex++;
        const paused = [first, second][index];
        const partial = `trial ${index}`;
        await onEvent({ event: { type: 'text', text: partial } });
        if (paused) {
          paused.ready.resolve();
          await paused.resume.promise;
        }
        await onEvent({ event: { type: 'text', text: ' done' } });
        onSummary({ diagnostic: performanceReport() });
        return { content: partial + ' done', reasoningContent: '', toolCalls: [], finishReason: 'stop' };
      },
    },
  }));
  wrapper = mount(LlamaCppBrowserDiagnosticsPage, { global: { plugins: [router] }, props: { defaultModel: 'user/m0' } });
  await flushPromises();
  await wrapper.get('[data-testid="llama-performance-start"]').trigger('click');
  await first.ready.promise;
  const save = () => wrapper!.get<HTMLButtonElement>('[data-testid="llama-performance-download"]');
  await vi.waitFor(() => expect(save().text()).toBe('Save partial results ZIP'));
  expect(save().element.disabled).toBe(false);
  mocks.download.mockReturnValueOnce(first.download.promise).mockReturnValueOnce(second.download.promise);
  const firstClick = save().trigger('click');
  first.resume.resolve();
  await firstClick;
  await second.ready.promise;
  await vi.waitFor(() => expect(mocks.download).toHaveBeenCalledOnce());
  expect(save().element.disabled).toBe(true);
  await save().trigger('click');
  expect(mocks.archive).toHaveBeenCalledOnce();
  const firstSnapshot: PerformanceSnapshot = mocks.archive.mock.calls[0]![0].snapshot;
  expect(firstSnapshot.status).toBe('running');
  expect(firstSnapshot.trials).toHaveLength(1);
  expect(firstSnapshot.trials[0]).toMatchObject({ status: 'running', partialText: 'trial 0' });
  const filename = `naidan-llama-cpp-browser-diagnostics-${firstSnapshot.plan.id}`;
  expect(mocks.download.mock.calls[0]![0].filename).toBe(`${filename}-partial-1.zip`);

  first.download.resolve();
  await vi.waitFor(() => expect(save().element.disabled).toBe(false));
  const secondClick = save().trigger('click');
  if (stop) {
    await vi.waitFor(() => expect(mocks.download).toHaveBeenCalledTimes(2));
    const stopButton = wrapper.get<HTMLButtonElement>('[data-testid="llama-performance-stop"]');
    expect(stopButton.element.disabled).toBe(false);
    await stopButton.trigger('click');
    expect(mocks.download.mock.calls[1]![0].signal.aborted).toBe(false);
  }
  second.resume.resolve();
  await secondClick;
  await vi.waitFor(() => expect(mocks.download).toHaveBeenCalledTimes(2));
  await vi.waitFor(() => expect(wrapper!.find('[data-testid="llama-performance-start"]').exists()).toBe(true));
  expect(save().element.disabled).toBe(true);
  const secondSnapshot: PerformanceSnapshot = mocks.archive.mock.calls[1]![0].snapshot;
  expect(secondSnapshot).toMatchObject({ status: 'running', plan: { id: firstSnapshot.plan.id } });
  expect(secondSnapshot.trials).toHaveLength(2);
  expect(secondSnapshot.trials[0]).toMatchObject({ status: 'succeeded', partialText: 'trial 0 done' });
  expect(secondSnapshot.trials[1]).toMatchObject({ status: 'running', partialText: 'trial 1' });
  expect(mocks.download.mock.calls[1]![0].filename).toBe(`${filename}-partial-2.zip`);

  second.download.resolve();
  await vi.waitFor(() => expect(save().text()).toBe('Save results ZIP'));
  expect(mocks.download).toHaveBeenCalledTimes(2);
  await save().trigger('click');
  await vi.waitFor(() => expect(mocks.download).toHaveBeenCalledTimes(3));
  const final: PerformanceSnapshot = mocks.archive.mock.calls[2]![0].snapshot;
  expect(final).toMatchObject({ status: stop ? 'cancelled' : 'completed', plan: { id: firstSnapshot.plan.id } });
  expect(final.trials.length).toBeGreaterThan(secondSnapshot.trials.length);
  expect(mocks.download.mock.calls[2]![0].filename).toBe(`${filename}.zip`);
  expect(firstSnapshot.trials[0]).toMatchObject({ status: 'running', partialText: 'trial 0' });
});

describe('profiling modes and safe result actions', () => {
  function available(): void {
    mocks.probeProfiles.mockResolvedValue({
      recommended: 'webgpu-wasm64-jspi',
      profiles: [
        { profile: 'webgpu-wasm64-jspi', status: 'available' },
        { profile: 'webgpu-wasm64-jspi-gpu-profile', status: 'available' },
      ],
    });
  }
  async function open(): Promise<void> {
    wrapper = mount(LlamaCppBrowserDiagnosticsPage, { global: { plugins: [router] }, props: { defaultModel: 'user/m0' } });
    await flushPromises();
  }

  it('defaults to profiling in Hosted when the artifact and browser support it', async () => {
    available();
    await open();
    expect(wrapper!.get<HTMLInputElement>('[data-testid="llama-performance-mode-gpu-profile"]').element.checked).toBe(true);
    expect(wrapper!.text()).toContain('1 models · 13 generations including preparation');
    await flushPromises();
    await wrapper!.get('[data-testid="llama-performance-start"]').trigger('click');
    await saveManually();
    expect(mocks.runPerformanceOperation).toHaveBeenCalledTimes(2);
    expect(mocks.runPerformanceOperation.mock.calls[0]![0].options.profile).toBe('webgpu-wasm64-jspi-gpu-profile');
    expect(mocks.archive.mock.calls[0]![0].snapshot.trials).toHaveLength(13);
  });

  it('runs a 16K fixture with one Start from its URL and shows unconfirmed evidence without hiding successful generation', async () => {
    available();
    await router.push('/llama-cpp-browser/diagnostics?longContext=16k&contextTokens=24576');
    await open();
    expect(wrapper!.get<HTMLInputElement>('[data-testid="llama-performance-long-context"]').element.checked).toBe(true);
    expect(mocks.runPerformanceOperation).not.toHaveBeenCalled();
    await wrapper!.get('[data-testid="llama-performance-start"]').trigger('click');
    await saveManually();
    const plan = mocks.archive.mock.calls[0]![0].snapshot.plan;
    expect(plan.settings.longContext).toBe('16k');
    expect(plan.options.contextTokens).toBe(24576);
    expect(plan.steps).toEqual(expect.arrayContaining([
      expect.objectContaining({ scenario: 'long', promptFixture: 'public-library-16k-en-v1', maxTokens: 64 }),
      expect.objectContaining({ vision: expect.anything() }),
    ]));
    expect(wrapper!.get('[data-testid="llama-performance-long-context-result"]').text()).toContain('16K decode unconfirmed');
  });

  it.each(['standard', 'both'] as const)('allows %s and runs exactly the selected lanes', async mode => {
    available();
    await open();
    await wrapper!.get(`[data-testid="llama-performance-mode-${mode}"]`).setValue(true);
    await flushPromises();
    const expected = mode === 'both' ? 26 : 13;
    expect(wrapper!.text()).toContain(`1 models · ${expected} generations including preparation`);
    await wrapper!.get('[data-testid="llama-performance-start"]').trigger('click');
    await saveManually();
    expect(mocks.runPerformanceOperation.mock.calls.map(([args]) => args.options.profile)).toEqual(mode === 'both' ? ['webgpu-wasm64-jspi-gpu-profile', 'webgpu-wasm64-jspi', 'webgpu-wasm64-jspi-gpu-profile'] : ['webgpu-wasm64-jspi']);
    const snapshot: PerformanceSnapshot = mocks.archive.mock.calls[0]![0].snapshot;
    expect(snapshot.trials).toHaveLength(expected);
    expect(snapshot.plan.settings.mode).toBe(mode);
    expect(snapshot.plan.steps.filter(step => step.scenario === 'tool-continuation').map(step => [step.lane, step.chatSamplingProbe]))
      .toEqual(mode === 'both' ? [['gpu-profile', undefined], ['gpu-profile', true], ['standard', undefined], ['standard', true]]
        : [['standard', undefined], ['standard', true]]);
  });

  it('offers ordinary measurement with an explanation when the artifact is absent', async () => {
    await open();
    expect(wrapper!.get<HTMLInputElement>('[data-testid="llama-performance-mode-standard"]').element.checked).toBe(true);
    expect(wrapper!.get<HTMLInputElement>('[data-testid="llama-performance-mode-gpu-profile"]').element.disabled).toBe(true);
    expect(wrapper!.get<HTMLInputElement>('[data-testid="llama-performance-mode-both"]').element.disabled).toBe(true);
    expect(wrapper!.text()).toContain('The installed runtime package does not include GPU profiling.');
  });

  it('never enables profiling in standalone, even if a stale capability report says available', async () => {
    mocks.hosted.mockReturnValue(false);
    available();
    await open();
    expect(wrapper!.get<HTMLInputElement>('[data-testid="llama-performance-mode-standard"]').element.checked).toBe(true);
    expect(wrapper!.get<HTMLInputElement>('[data-testid="llama-performance-mode-both"]').element.disabled).toBe(true);
    expect(wrapper!.text()).toContain('GPU profiling is available in Hosted mode only.');
  });

  it('rechecks capabilities on Start instead of silently replacing a requested diagnostic run', async () => {
    available();
    await open();
    mocks.probeProfiles.mockResolvedValue({
      recommended: 'webgpu-wasm64-jspi',
      profiles: [
        { profile: 'webgpu-wasm64-jspi', status: 'available' },
        { profile: 'webgpu-wasm64-jspi-gpu-profile', status: 'unavailable', reason: 'timestamp-query' },
      ],
    });
    await flushPromises();
    await wrapper!.get('[data-testid="llama-performance-start"]').trigger('click');
    await flushPromises();
    expect(mocks.runPerformanceOperation).not.toHaveBeenCalled();
    expect(wrapper!.get('[role="alert"]').text()).toContain('timestamp-query');
  });

  it('makes Save ZIP the primary right-hand action and keeps replacement secondary on the left', async () => {
    await open();
    await flushPromises();
    await wrapper!.get('[data-testid="llama-performance-start"]').trigger('click');
    await vi.waitFor(() => {
      expect(wrapper!.get<HTMLButtonElement>('[data-testid="llama-performance-start"]').element.disabled).toBe(false);
      expect(wrapper!.get<HTMLButtonElement>('[data-testid="llama-performance-download"]').element.disabled).toBe(false);
    });
    const replace = wrapper!.get('[data-testid="llama-performance-start"]');
    const save = wrapper!.get('[data-testid="llama-performance-download"]');
    expect(replace.element.compareDocumentPosition(save.element) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    expect(save.classes()).toContain('border-blue-300/80');
    expect(replace.classes()).not.toContain('border-blue-300/80');
    expect(replace.classes()).toContain('border');
  });

  it('uses the same public modelId for display, title and copying', async () => {
    const model = { ...performancePlan().models[0]!, modelId: 'host/MyModels1/unsloth/Qwen3.8-Flash-Next-GGUF:UD-Q4_K_XL' };
    mocks.listModelEntries.mockResolvedValue([model]);
    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, 'clipboard', { configurable: true, value: { writeText } });
    wrapper = mount(LlamaCppBrowserDiagnosticsPage, { global: { plugins: [router] }, props: { defaultModel: model.modelId } });
    await flushPromises();
    const label = wrapper.get('[data-testid="llama-performance-target-row"] span[title]');
    expect(label.text()).toBe(model.modelId);
    expect(label.attributes('title')).toBe(model.modelId);
    await wrapper.get('[data-testid="llama-performance-copy-models"]').trigger('click');
    expect(writeText).toHaveBeenCalledExactlyOnceWith(model.modelId);
  });
});

describe('current-trial interruption controls', () => {
  it('drains partial evidence, keeps Stop available and waits for retirement before continuing', async () => {
    const released = Promise.withResolvers<void>();
    using _cleanup = {
      [Symbol.dispose]() {
        released.resolve();
      },
    };
    mocks.runPerformanceOperation.mockImplementationOnce(async ({ options, signal, operation }) => {
      await using _retire = {
        async [Symbol.asyncDispose]() {
          await released.promise;
        },
      };
      await operation({
        scope: {
          options,
          workerMode: 'dedicated',
          signal: signal!,
          generate: async args => {
            await args.onEvent({ event: { type: 'text', text: 'partial from slow model' } });
            await new Promise<void>(resolve => args.signal.addEventListener('abort', () => resolve(), { once: true }));
            args.onSummary({ diagnostic: performanceReport({ outcome: 'aborted' }) });
            args.onMemoryDiagnostics?.({ memory: { samples: [], droppedSamples: 0, nativeAllocations: [], droppedNativeAllocations: 0, nativeSettings: [], droppedNativeSettings: 0 } });
            throw new DOMException('Interrupted', 'AbortError');
          },
        },
      });
    });
    wrapper = mount(LlamaCppBrowserDiagnosticsPage, { global: { plugins: [router] }, props: { defaultModel: 'user/m0' } });
    await flushPromises();
    await flushPromises();
    await wrapper.get('[data-testid="llama-performance-start"]').trigger('click');
    await vi.waitFor(() => expect(wrapper!.get<HTMLButtonElement>('[data-testid="llama-performance-interrupt"]').element.disabled).toBe(false));
    await wrapper.get('[data-testid="llama-performance-interrupt"]').trigger('click');
    await flushPromises();
    expect(wrapper.get<HTMLButtonElement>('[data-testid="llama-performance-interrupt"]').element.disabled).toBe(true);
    expect(wrapper.get('[data-testid="llama-performance-interrupting"]').text()).toContain('Interrupting and preparing the next trial…');
    expect(wrapper.get<HTMLButtonElement>('[data-testid="llama-performance-stop"]').element.disabled).toBe(false);
    expect(wrapper.get<HTMLButtonElement>('[data-testid="llama-performance-download"]').element.disabled).toBe(false);
    expect(mocks.runPerformanceOperation).toHaveBeenCalledOnce();
    expect(mocks.archive).not.toHaveBeenCalled();
    released.resolve();
    await saveManually();
    const snapshot = mocks.archive.mock.calls[0]![0].snapshot;
    expect(snapshot.status).toBe('completed');
    expect(snapshot.trials).toHaveLength(13);
    expect(snapshot.trials[0]).toMatchObject({ status: 'interrupted', partialText: 'partial from slow model', interruption: { recovery: 'new-scope' }, summary: { performance: { outcome: 'aborted' } }, memoryDiagnostics: { samples: [] } });
    expect(snapshot.trials.filter((trial: { status: string }) => trial.status === 'succeeded')).toHaveLength(10);
    expect(snapshot.trials.find((trial: { status: string }) => trial.status === 'skipped')).toMatchObject({ skipReason: 'no-usable-tool-call' });
    expect(mocks.runPerformanceOperation).toHaveBeenCalledTimes(2);
  });

  it('keeps the interruption button disabled while acquiring rather than accidentally skipping a future trial', async () => {
    mocks.runPerformanceOperation.mockImplementationOnce(({ signal }) => new Promise((_, reject) => {
      signal?.addEventListener('abort', () => reject(new DOMException('Stopped', 'AbortError')), { once: true });
    }));
    wrapper = mount(LlamaCppBrowserDiagnosticsPage, { global: { plugins: [router] }, props: { defaultModel: 'user/m0' } });
    await flushPromises();
    await flushPromises();
    await wrapper.get('[data-testid="llama-performance-start"]').trigger('click');
    await vi.waitFor(() => expect(mocks.runPerformanceOperation).toHaveBeenCalledOnce());
    expect(wrapper.get<HTMLButtonElement>('[data-testid="llama-performance-interrupt"]').element.disabled).toBe(true);
    await wrapper.get('[data-testid="llama-performance-stop"]').trigger('click');
    await saveManually();
    expect(mocks.archive.mock.calls[0]![0].snapshot.status).toBe('cancelled');
    expect(mocks.runPerformanceOperation).toHaveBeenCalledOnce();
  });

  it('lets Stop during interrupted-scope retirement cancel the remaining plan', async () => {
    const released = Promise.withResolvers<void>();
    using _cleanup = {
      [Symbol.dispose]() {
        released.resolve();
      },
    };
    mocks.runPerformanceOperation.mockImplementationOnce(async ({ options, signal, operation }) => {
      await using _retire = {
        async [Symbol.asyncDispose]() {
          await released.promise;
        },
      };
      await operation({
        scope: {
          options,
          workerMode: 'dedicated',
          signal: signal!,
          generate: async args => {
            await args.onEvent({ event: { type: 'reasoning', text: 'saved partial reasoning' } });
            await new Promise<void>(resolve => args.signal.addEventListener('abort', () => resolve(), { once: true }));
            throw new DOMException('Interrupted', 'AbortError');
          },
        },
      });
    });
    wrapper = mount(LlamaCppBrowserDiagnosticsPage, { global: { plugins: [router] }, props: { defaultModel: 'user/m0' } });
    await flushPromises();
    await flushPromises();
    await wrapper.get('[data-testid="llama-performance-start"]').trigger('click');
    await vi.waitFor(() => expect(wrapper!.get<HTMLButtonElement>('[data-testid="llama-performance-interrupt"]').element.disabled).toBe(false));
    await wrapper.get('[data-testid="llama-performance-interrupt"]').trigger('click');
    await flushPromises();
    await wrapper.get('[data-testid="llama-performance-stop"]').trigger('click');
    expect(wrapper.get<HTMLButtonElement>('[data-testid="llama-performance-stop"]').element.disabled).toBe(true);
    released.resolve();
    await saveManually();
    const snapshot = mocks.archive.mock.calls[0]![0].snapshot;
    expect(snapshot.status).toBe('cancelled');
    expect(snapshot.trials[0]).toMatchObject({ status: 'interrupted', interruption: { recovery: 'stopped' }, partialReasoning: 'saved partial reasoning' });
    expect(snapshot.trials.slice(1).every((trial: { status: string }) => trial.status === 'skipped')).toBe(true);
    expect(mocks.runPerformanceOperation).toHaveBeenCalledOnce();
  });
});

it('does not redirect a queued click on the old button to the next trial', async () => {
  const observed: AbortSignal[] = [];
  mocks.runPerformanceOperation.mockImplementation(async ({ options, signal, operation }) => operation({
    scope: {
      options,
      workerMode: 'dedicated',
      signal: signal!,
      generate: async args => {
        observed.push(args.signal);
        await new Promise<void>(resolve => args.signal.addEventListener('abort', () => resolve(), { once: true }));
        throw new DOMException('Aborted', 'AbortError');
      },
    },
  }));
  wrapper = mount(LlamaCppBrowserDiagnosticsPage, { global: { plugins: [router] }, props: { defaultModel: 'user/m0' } });
  await flushPromises();
  await wrapper.get('[data-testid="llama-performance-start"]').trigger('click');
  await vi.waitFor(() => expect(observed).toHaveLength(1));
  const button = wrapper.get<HTMLButtonElement>('[data-testid="llama-performance-interrupt"]');
  const previous = button.element;
  await button.trigger('click');
  await vi.waitFor(() => expect(observed).toHaveLength(2));
  await flushPromises();
  expect(wrapper.get('[data-testid="llama-performance-interrupt"]').element).not.toBe(previous);
  previous.dispatchEvent(new MouseEvent('click', { bubbles: true }));
  expect(observed[0]!.aborted).toBe(true);
  expect(observed[1]!.aborted).toBe(false);
  await wrapper.get('[data-testid="llama-performance-stop"]').trigger('click');
  await saveManually();
  expect(mocks.runPerformanceOperation).toHaveBeenCalledTimes(2);
});

describe('Diagnostics page URL contract', () => {
  const path = '/llama-cpp-browser/diagnostics';
  const availableProfiles = {
    recommended: 'webgpu-wasm64-jspi',
    profiles: [
      { profile: 'webgpu-wasm64-jspi', status: 'available' },
      { profile: 'webgpu-wasm64-jspi-gpu-profile', status: 'available' },
    ],
  } satisfies Awaited<ReturnType<LlamaCppBrowserService['probeProfiles']>>;

  it('keeps all-models and explicit mode during late initialization, ordinary edits and inventory refresh', async () => {
    const list = Promise.withResolvers<Awaited<ReturnType<LlamaCppBrowserService['listModelEntries']>>>();
    const probe = Promise.withResolvers<Awaited<ReturnType<LlamaCppBrowserService['probeProfiles']>>>();
    mocks.listModelEntries.mockReturnValueOnce(list.promise);
    mocks.probeProfiles.mockReturnValueOnce(probe.promise);
    await router.replace(path + '?all-models&mode=both&placement=1&obsolete=x');
    const replace = vi.spyOn(router, 'replace');
    using _cleanup = {
      [Symbol.dispose]() {
        replace.mockRestore();
      },
    };
    wrapper = mount(LlamaCppBrowserDiagnosticsPage, { global: { plugins: [router] }, props: { defaultModel: 'user/m0' } });
    await flushPromises();
    list.resolve(performancePlan({ models: 20 }).models);
    await flushPromises();
    probe.resolve(availableProfiles);
    await flushPromises();
    expect(wrapper.findAll('[data-testid="llama-performance-target-row"]')).toHaveLength(20);
    expect(wrapper.get<HTMLInputElement>('[data-testid="llama-performance-mode-both"]').element.checked).toBe(true);
    expect(wrapper.get<HTMLInputElement>('input[type="number"][max="5"]').element.value).toBe('1');
    expect(replace).not.toHaveBeenCalled();
    expect(mocks.runPerformanceOperation).not.toHaveBeenCalled();
    await wrapper.get('input[type="number"][max="5"]').setValue(3);
    await flushPromises();
    expect(router.currentRoute.value.query).toEqual({ 'all-models': null, mode: 'both', placement: '1', repeats: '3' });
    const calls = replace.mock.calls.length;
    mocks.listModelEntries.mockResolvedValueOnce(performancePlan({ models: 21 }).models);
    mocks.probeProfiles.mockResolvedValueOnce(availableProfiles);
    await wrapper.findAll('button').find(button => button.text() === 'Refresh models')!.trigger('click');
    await flushPromises();
    expect(wrapper.findAll('[data-testid="llama-performance-target-row"]')).toHaveLength(21);
    expect(replace).toHaveBeenCalledTimes(calls);
    await wrapper.findAll('[data-testid="llama-performance-model"]')[0]!.setValue(false);
    await flushPromises();
    expect(router.currentRoute.value.query['all-models']).toBeUndefined();
    expect(router.currentRoute.value.query.model).toHaveLength(20);
    await wrapper.findAll('[data-testid="llama-performance-model"]')[0]!.setValue(true);
    await flushPromises();
    expect(router.currentRoute.value.query.model).toHaveLength(21);
    expect(router.currentRoute.value.query['all-models']).toBeUndefined();
    await wrapper.findAll('button').find(button => button.text() === 'Clear selection')!.trigger('click');
    await flushPromises();
    expect(router.currentRoute.value.query.model).toBe('');
    expect(wrapper.get<HTMLButtonElement>('[data-testid="llama-performance-start"]').element.disabled).toBe(true);
  });

  it('keeps unavailable requested profiling selected instead of substituting standard mode', async () => {
    await router.replace(path + '?all-models&mode=both');
    wrapper = mount(LlamaCppBrowserDiagnosticsPage, { global: { plugins: [router] }, props: { defaultModel: 'user/m0' } });
    await flushPromises();
    expect(wrapper.get<HTMLInputElement>('[data-testid="llama-performance-mode-both"]').element.checked).toBe(true);
    expect(wrapper.get<HTMLButtonElement>('[data-testid="llama-performance-start"]').element.disabled).toBe(true);
    expect(router.currentRoute.value.query).toEqual({ 'all-models': null, mode: 'both' });
  });

  it.each(['?model=', '?model=missing'])('does not replace explicit selection with the default: %s', async query => {
    await router.replace(path + query);
    wrapper = mount(LlamaCppBrowserDiagnosticsPage, { global: { plugins: [router] }, props: { defaultModel: 'user/m0' } });
    await flushPromises();
    expect(wrapper.get<HTMLButtonElement>('[data-testid="llama-performance-start"]').element.disabled).toBe(true);
    expect(wrapper.findAll<HTMLInputElement>('[data-testid="llama-performance-model"]').some(model => model.element.checked)).toBe(false);
    if (query.includes('missing')) {
      expect(wrapper.get('[data-testid="llama-performance-model-input-errors"]').text()).toContain('missing');
      expect(wrapper.get('[data-testid="llama-performance-target-row"]').text()).toContain('missing');
    } else {
      expect(wrapper.findAll('[data-testid="llama-performance-target-row"]')).toHaveLength(0);
    }
    expect(mocks.runPerformanceOperation).not.toHaveBeenCalled();
  });

  it('retains selected IDs after an inventory error but requires a successful refresh before starting', async () => {
    await router.replace(path + '?all-models&mode=standard');
    wrapper = mount(LlamaCppBrowserDiagnosticsPage, { global: { plugins: [router] }, props: { defaultModel: 'user/m0' } });
    await flushPromises();
    mocks.listModelEntries.mockRejectedValueOnce(new Error('inventory unavailable'));
    const refresh = wrapper.findAll('button').find(button => button.text() === 'Refresh models')!;
    await refresh.trigger('click');
    await flushPromises();
    expect(wrapper.findAll('[data-testid="llama-performance-target-row"]')).toHaveLength(2);
    expect(wrapper.get<HTMLButtonElement>('[data-testid="llama-performance-start"]').element.disabled).toBe(true);
    expect(wrapper.text()).toContain('inventory unavailable');
    expect(router.currentRoute.value.query).toEqual({ 'all-models': null, mode: 'standard' });
    await refresh.trigger('click');
    await flushPromises();
    expect(wrapper.get<HTMLButtonElement>('[data-testid="llama-performance-start"]').element.disabled).toBe(false);
  });

  it('passes optional runtime fields to the frozen plan, and exports the same conditions shown by the controls', async () => {
    await router.replace(path + '?model=user%2Fm0&mode=standard&repeats=2&maxTokens=16&timeoutMinutes=1&placement=0&contextTokens=4096&visionBf16Storage=retain-checked&unknown=x');
    diagnosticSettings.value = { experimental: { llamaCppBrowser: { memoryPolicy: 'speed-priority' } } };
    wrapper = mount(LlamaCppBrowserDiagnosticsPage, { global: { plugins: [router] }, props: { defaultModel: undefined } });
    await flushPromises();
    expect(wrapper.get<HTMLInputElement>('[data-testid="llama-diagnostics-context"]').element.value).toBe('4096');
    expect(wrapper.get<HTMLSelectElement>('[data-testid="llama-diagnostics-vision-storage"]').element.value).toBe('retain-checked');
    await wrapper.get('[data-testid="llama-performance-start"]').trigger('click');
    await saveManually();
    const saved = mocks.archive.mock.calls[0]![0].snapshot;
    expect(saved.plan.options).toMatchObject({ contextTokens: 4096, visionBf16Storage: 'retain-checked', memoryPolicy: 'speed-priority' });
    expect(saved.plan.settings).toMatchObject({ mode: 'standard', repeats: 2, maxTokens: 16, timeoutMs: 60000, diagnostics: 'none' });
    expect(mocks.runPerformanceOperation.mock.calls[0]![0].options).toMatchObject({ contextTokens: 4096, visionBf16Storage: 'retain-checked', memoryPolicy: 'speed-priority' });
  });

  it('runs each checked memory policy in its own scope and exports the requested options', async () => {
    await router.replace(path + '?model=user%2Fm0&mode=standard&image=0&placement=0');
    diagnosticSettings.value = { experimental: { llamaCppBrowser: { memoryPolicy: 'memory-saving' } } };
    wrapper = mount(LlamaCppBrowserDiagnosticsPage, { global: { plugins: [router] }, props: { defaultModel: undefined } });
    await flushPromises();
    expect(wrapper.get<HTMLInputElement>('[data-testid="llama-diagnostics-memory-policy-global"]').element.checked).toBe(true);
    await wrapper.get('[data-testid="llama-diagnostics-memory-policy-speed-priority"]').setValue(true);
    await flushPromises();
    expect(router.currentRoute.value.query.memoryPolicy).toEqual(['global', 'speed-priority']);
    expect(wrapper.get('[data-testid="llama-performance-memory-policy-plan"]').text()).toContain('Use global setting (Memory saving) · Speed priority');
    await wrapper.get('[data-testid="llama-performance-start"]').trigger('click');
    await saveManually();
    const saved: PerformanceSnapshot = mocks.archive.mock.calls[0]![0].snapshot;
    expect(saved.plan.settings.memoryPolicyVariants).toEqual(['global', 'speed-priority']);
    expect(mocks.runPerformanceOperation.mock.calls.map(([call]) => call.options.memoryPolicy)).toEqual(['memory-saving', 'speed-priority']);
    const variantByStep = new Map(saved.plan.steps.map(step => [step.id, step.memoryPolicyVariant]));
    expect(new Set(saved.trials.map(trial => `${variantByStep.get(trial.stepId)}/${trial.options.memoryPolicy}`)))
      .toEqual(new Set(['global/memory-saving', 'speed-priority/speed-priority']));
  });

  it('awaits all C++ engine releases before starting the first diagnostic scope', async () => {
    const speech = Promise.withResolvers<'released'>();
    mocks.releaseSpeech.mockReturnValueOnce(speech.promise);
    await router.replace(path + '?model=user%2Fm0&mode=standard&image=0');
    wrapper = mount(LlamaCppBrowserDiagnosticsPage, { global: { plugins: [router] }, props: { defaultModel: undefined } });
    await flushPromises();
    await wrapper.get('[data-testid="llama-performance-start"]').trigger('click');
    await flushPromises();
    expect(mocks.releaseLlama).toHaveBeenCalledOnce();
    expect(mocks.releaseImage).toHaveBeenCalledOnce();
    expect(mocks.releaseSpeech).toHaveBeenCalledOnce();
    expect(mocks.runPerformanceOperation).not.toHaveBeenCalled();
    speech.resolve('released');
    await vi.waitFor(() => expect(mocks.runPerformanceOperation).toHaveBeenCalledOnce());
    expect(mocks.probeProfiles.mock.lastCall?.[0].purpose).toBe('measurement');
  });

  it('keeps unsent model text while editing other fields and writes its committed IDs before starting', async () => {
    await router.replace(path + '?mode=standard');
    wrapper = mount(LlamaCppBrowserDiagnosticsPage, { global: { plugins: [router] }, props: { defaultModel: undefined } });
    await flushPromises();
    await wrapper.get('[data-testid="llama-performance-model-input"]').setValue('user/m1');
    await wrapper.get('input[type="number"][max="5"]').setValue(2);
    await flushPromises();
    expect(wrapper.get<HTMLTextAreaElement>('[data-testid="llama-performance-model-input"]').element.value).toBe('user/m1');
    expect(router.currentRoute.value.query.model).toBeUndefined();
    await wrapper.get('[data-testid="llama-performance-start"]').trigger('click');
    await saveManually();
    expect([router.currentRoute.value.query.model].flat()).toEqual(['user/m1']);
    expect(mocks.archive.mock.calls[0]![0].snapshot.plan.models.map((model: { modelId: string }) => model.modelId)).toEqual(['user/m1']);
  });

  it('stops an active run on external query changes without rewriting its existing plan', async () => {
    mocks.runPerformanceOperation.mockImplementationOnce(({ signal }) => new Promise((_, reject) => {
      signal?.addEventListener('abort', () => reject(new DOMException('Aborted', 'AbortError')), { once: true });
    }));
    wrapper = mount(LlamaCppBrowserDiagnosticsPage, { global: { plugins: [router] }, props: { defaultModel: 'user/m0' } });
    await flushPromises();
    await wrapper.get('[data-testid="llama-performance-start"]').trigger('click');
    await vi.waitFor(() => expect(mocks.runPerformanceOperation).toHaveBeenCalledOnce());
    await router.push(path + '?model=user%2Fm1&repeats=3');
    await flushPromises();
    expect(mocks.runPerformanceOperation.mock.calls[0]![0].signal?.aborted).toBe(true);
    await saveManually();
    const saved = mocks.archive.mock.calls[0]![0].snapshot;
    expect(saved.status).toBe('cancelled');
    expect(saved.plan.settings.repeats).toBe(1);
    expect(saved.plan.models[0].modelId).toBe('user/m0');
    expect(wrapper.get<HTMLInputElement>('input[type="number"][max="5"]').element.value).toBe('3');
    expect(wrapper.get('[data-testid="llama-performance-target-row"]').text()).toContain('user/m1');
    expect(mocks.runPerformanceOperation).toHaveBeenCalledTimes(1);
  });

  it('returns to the preceding internal page in one Back after several settings edits', async () => {
    const previousUrl = window.location.href;
    const previousState: unknown = window.history.state;
    const history = createWebHashHistory('/');
    using _historyCleanup = {
      [Symbol.dispose]() {
        wrapper?.unmount();
        wrapper = undefined;
        history.destroy();
        window.history.replaceState(previousState, '', previousUrl);
      },
    };
    router = createRouter({
      history,
      routes: [
        { path: '/', component: { template: '<div />' } },
        { path: '/settings/llama-cpp-browser', component: { template: '<div />' } },
        { path, component: { template: '<div />' } },
      ],
    });
    await router.replace('/settings/llama-cpp-browser');
    await router.push(path + '?all-models');
    wrapper = mount(LlamaCppBrowserDiagnosticsPage, { global: { plugins: [router] }, props: { defaultModel: 'user/m0' } });
    await flushPromises();
    await wrapper.get('input[type="number"][max="5"]').setValue(2);
    await flushPromises();
    await wrapper.get('input[type="number"][max="5"]').setValue(3);
    await flushPromises();
    await wrapper.get('[data-testid="llama-performance-back"]').trigger('click');
    await vi.waitFor(() => expect(router.currentRoute.value.path).toBe('/settings/llama-cpp-browser'));
  });

  it('reports a profile conflict rather than silently replacing an explicitly requested CPU profile', async () => {
    mocks.probeProfiles.mockResolvedValue(availableProfiles);
    await router.replace(path + '?all-models&mode=both&profile=cpu-wasm32');
    wrapper = mount(LlamaCppBrowserDiagnosticsPage, { global: { plugins: [router] }, props: { defaultModel: 'user/m0' } });
    await flushPromises();
    expect(wrapper.find('[data-testid="llama-diagnostics-profile-conflict"]').exists()).toBe(true);
    expect(wrapper.get<HTMLButtonElement>('[data-testid="llama-performance-start"]').element.disabled).toBe(true);
    await wrapper.get('[data-testid="llama-diagnostics-reset"]').trigger('click');
    await flushPromises();
    expect(router.currentRoute.value.query).toEqual({});
    expect(wrapper.find('[data-testid="llama-diagnostics-profile-conflict"]').exists()).toBe(false);
  });

  // Allow for progress updates and all 260 result rows to render in jsdom during parallel CI runs.
  it('runs more than sixteen models, limits rendered rows only, and keeps every trial in the export', { timeout: 15_000 }, async () => {
    mocks.listModelEntries.mockResolvedValue(performancePlan({ models: 20 }).models);
    await router.replace(path + '?all-models&mode=standard');
    wrapper = mount(LlamaCppBrowserDiagnosticsPage, { global: { plugins: [router] }, props: { defaultModel: undefined } });
    await flushPromises();
    await wrapper.get('[data-testid="llama-performance-start"]').trigger('click');
    await saveManually();
    expect(mocks.runPerformanceOperation).toHaveBeenCalledTimes(20);
    expect(mocks.archive.mock.calls[0]![0].snapshot.trials).toHaveLength(260);
    expect(wrapper.findAll('tbody tr')).toHaveLength(100);
    await wrapper.get('[data-testid="llama-diagnostics-more-trials"]').trigger('click');
    expect(wrapper.findAll('tbody tr')).toHaveLength(200);
    await wrapper.get('[data-testid="llama-diagnostics-more-trials"]').trigger('click');
    expect(wrapper.findAll('tbody tr')).toHaveLength(260);
    expect(router.currentRoute.value.query).toEqual({ 'all-models': null, mode: 'standard' });
  });

  it.each([false, true])('aborts an in-progress export on page disposal with a running measurement: %s', async running => {
    let measurementSignal: AbortSignal | undefined;
    if (running) {
      mocks.runPerformanceOperation.mockImplementationOnce(async ({ options, signal, operation }) => operation({
        scope: {
          options,
          workerMode: 'dedicated',
          signal: signal!,
          generate: async ({ signal }) => {
            measurementSignal = signal;
            signal.throwIfAborted();
            return await new Promise<never>((_, reject) => signal.addEventListener('abort', () => reject(signal.reason), { once: true }));
          },
        },
      }));
    }
    wrapper = mount(LlamaCppBrowserDiagnosticsPage, { global: { plugins: [router] }, props: { defaultModel: 'user/m0' } });
    await flushPromises();
    await wrapper.get('[data-testid="llama-performance-start"]').trigger('click');
    let signal: AbortSignal | undefined;
    mocks.download.mockImplementationOnce((args: { signal: AbortSignal }) => {
      signal = args.signal;
      return new Promise<void>((_, reject) => signal!.addEventListener('abort', () => reject(signal!.reason), { once: true }));
    });
    if (running) {
      await vi.waitFor(() => expect(measurementSignal?.aborted).toBe(false));
      await wrapper.get('[data-testid="llama-performance-download"]').trigger('click');
    } else {
      await saveManually();
    }
    await vi.waitFor(() => expect(mocks.download).toHaveBeenCalledOnce());
    expect(signal?.aborted).toBe(false);
    wrapper.unmount();
    wrapper = undefined;
    await flushPromises();
    expect(signal?.aborted).toBe(true);
    if (running) {
      expect(measurementSignal?.aborted).toBe(true);
    }
  });
});

describe('Diagnostics page layout and start transaction', () => {
  it('shows end capacities and the measured context of a completed trial', async () => {
    mocks.runPerformanceOperation.mockImplementationOnce(async ({ options, signal, operation }) => {
      await operation({
        scope: {
          options,
          signal: signal ?? new AbortController().signal,
          workerMode: 'dedicated',
          generate: async ({ onSummary }) => {
            onSummary({ diagnostic: performanceReport() });
            return {
              content: 'Answer',
              reasoningContent: '',
              toolCalls: [],
              finishReason: 'stop',
              contextUsage: { inputTokens: 384, inputContextSlots: 400, contextCapacityTokens: 1024, maximumOutputTokens: 128, reusedInputTokens: 96, mediaInputTokens: 16, outputTokens: 40 },
            };
          },
          readTrialResidentMemory: async () => ({
            wasmCapacityBytes: 2 ** 30,
            webGpu: { status: 'partial', trackedBytes: '8589934592', weightsBytes: '6442450944', stateBytes: '2147483648', kvCacheBytes: '1073741824' },
          }),
        },
      });
    });
    await router.replace('/llama-cpp-browser/diagnostics?mode=standard');
    wrapper = mount(LlamaCppBrowserDiagnosticsPage, { global: { plugins: [router] }, props: { defaultModel: 'user/m0' } });
    await flushPromises();
    await wrapper.get('[data-testid="llama-performance-start"]').trigger('click');
    await vi.waitFor(() => expect(wrapper!.find('[data-testid="llama-diagnostics-results"]').exists()).toBe(true));
    const trial = wrapper.get('tbody tr');
    expect(trial.get('[data-testid="performance-webgpu-capacity"]').text()).toBe('8 GiB (partial)');
    expect(trial.get('[data-testid="performance-wasm-capacity"]').text()).toBe('1 GiB');
    expect(trial.get('[data-testid="performance-context-occupancy"]').text()).toBe('400 / 1,024');
    const details = trial.get('[data-testid="performance-resource-details"]');
    await details.trigger('click');
    expect(details.attributes('aria-expanded')).toBe('true');
    expect(trial.text()).toContain('Of which KV cache');
    expect(trial.text()).toContain('96 · 25%');
    expect(trial.text()).toContain('624');
  });

  it('bounds one scrollable body between fixed header and actions when details expand', async () => {
    wrapper = mount(LlamaCppBrowserDiagnosticsPage, { global: { plugins: [router] }, props: { defaultModel: 'user/m0' } });
    await flushPromises();
    const page = wrapper.get('[data-testid="llama-diagnostics-page"]');
    const frame = wrapper.get('[data-testid="llama-diagnostics-frame"]');
    const body = wrapper.get('[data-testid="llama-diagnostics-scroll"]');
    const header = wrapper.get('[data-testid="llama-diagnostics-header"]');
    const actions = wrapper.get('[data-testid="llama-diagnostics-actions"]');
    // jsdom cannot measure layout. Assert the sizing/scroll ownership contract;
    // wheel/touch reachability is also checked in an isolated browser fixture.
    expect(page.classes()).toEqual(expect.arrayContaining(['h-full', 'min-h-0', 'overflow-hidden']));
    expect(page.classes()).not.toContain('overflow-y-auto');
    expect(frame.classes()).toEqual(expect.arrayContaining(['h-full', 'min-h-0', 'flex', 'flex-col']));
    expect(frame.classes()).not.toContain('min-h-full');
    expect(body.classes()).toEqual(expect.arrayContaining(['flex-1', 'min-h-0', 'overflow-y-auto']));
    expect(header.classes()).toContain('shrink-0');
    expect(actions.classes()).toContain('shrink-0');
    expect(wrapper.get('[data-testid="llama-diagnostics-runtime"]').classes()).toContain('min-w-0');
    expect(header.element.parentElement).toBe(frame.element);
    expect(actions.element.parentElement).toBe(frame.element);
    for (const id of ['llama-performance-saved-models', 'llama-diagnostics-conditions']) {
      const details = wrapper.get<HTMLDetailsElement>(`[data-testid="${id}"]`);
      details.element.open = true;
      await details.trigger('toggle');
      expect(body.element.contains(details.element)).toBe(true);
    }
    await wrapper.get('[data-testid="llama-performance-start"]').trigger('click');
    await saveManually();
    const results = wrapper.get<HTMLDetailsElement>('[data-testid="llama-diagnostics-results"]');
    expect(results.element.open).toBe(true);
    expect(body.element.contains(results.element)).toBe(true);
    expect(body.element.contains(actions.element)).toBe(false);
  });

  it.each(['0.5', '1.5', '0', '61'])('does not run an invalid timeout draft absent from the URL: %s minutes', async value => {
    wrapper = mount(LlamaCppBrowserDiagnosticsPage, { global: { plugins: [router] }, props: { defaultModel: 'user/m0' } });
    await flushPromises();
    await wrapper.get('[data-testid="llama-diagnostics-timeout"]').setValue(value);
    await flushPromises();
    expect(router.currentRoute.value.query.timeoutMinutes).toBeUndefined();
    expect(wrapper.get<HTMLButtonElement>('[data-testid="llama-performance-start"]').element.disabled).toBe(true);
    expect(mocks.runPerformanceOperation).not.toHaveBeenCalled();
    await wrapper.get('[data-testid="llama-diagnostics-timeout"]').setValue('2');
    await flushPromises();
    expect(router.currentRoute.value.query.timeoutMinutes).toBe('2');
    expect(wrapper.get<HTMLButtonElement>('[data-testid="llama-performance-start"]').element.disabled).toBe(false);
    await wrapper.get('[data-testid="llama-performance-start"]').trigger('click');
    await saveManually();
    expect(mocks.archive.mock.calls[0]![0].snapshot.plan.settings.timeoutMs).toBe(120000);
  });

  it('locks model drafts and settings while Start waits for its URL commit', async () => {
    wrapper = mount(LlamaCppBrowserDiagnosticsPage, { global: { plugins: [router] }, props: { defaultModel: undefined } });
    await flushPromises();
    const pending = Promise.withResolvers<void>();
    using guard = {
      remove: router.beforeResolve(() => pending.promise),
      [Symbol.dispose]() {
        this.remove();
        pending.resolve();
      },
    };
    await wrapper.get('[data-testid="llama-performance-model-input"]').setValue('user/m0');
    await wrapper.get('[data-testid="llama-performance-start"]').trigger('click');
    await flushPromises();
    expect(router.currentRoute.value.query.model).toBeUndefined();
    expect(mocks.runPerformanceOperation).not.toHaveBeenCalled();
    expect(wrapper.get('[data-testid="llama-performance-model-input"]').element.matches(':disabled')).toBe(true);
    expect(wrapper.get('[data-testid="llama-diagnostics-timeout"]').element.matches(':disabled')).toBe(true);
    expect(wrapper.get<HTMLButtonElement>('[data-testid="llama-performance-start"]').element.disabled).toBe(true);
    expect(wrapper.get<HTMLButtonElement>('[data-testid="llama-performance-back"]').element.disabled).toBe(false);
    await wrapper.get('[data-testid="llama-performance-start"]').trigger('click');
    guard.remove();
    pending.resolve();
    await saveManually();
    expect(router.currentRoute.value.query.model).toEqual(['user/m0']);
    expect(mocks.runPerformanceOperation).toHaveBeenCalledOnce();
    expect(mocks.archive.mock.calls[0]![0].snapshot.plan.models.map((model: { modelId: string }) => model.modelId)).toEqual(['user/m0']);
    expect(wrapper.get('[data-testid="llama-performance-model-input"]').element.matches(':disabled')).toBe(false);
  });

  it('unlocks the form after the Start URL commit is rejected', async () => {
    wrapper = mount(LlamaCppBrowserDiagnosticsPage, { global: { plugins: [router] }, props: { defaultModel: undefined } });
    await flushPromises();
    using guard = {
      remove: router.beforeResolve(() => false),
      [Symbol.dispose]() {
        this.remove();
      },
    };
    await wrapper.get('[data-testid="llama-performance-model-input"]').setValue('user/m0');
    await wrapper.get('[data-testid="llama-performance-start"]').trigger('click');
    await flushPromises();
    expect(wrapper.find('[data-testid="llama-diagnostics-query-error"]').exists()).toBe(true);
    expect(mocks.runPerformanceOperation).not.toHaveBeenCalled();
    expect(wrapper.get('[data-testid="llama-performance-model-input"]').element.matches(':disabled')).toBe(false);
    expect(wrapper.get('[data-testid="llama-diagnostics-timeout"]').element.matches(':disabled')).toBe(false);
    guard.remove();
    await wrapper.get('[data-testid="llama-diagnostics-reset"]').trigger('click');
    await flushPromises();
    expect(wrapper.find('[data-testid="llama-diagnostics-query-error"]').exists()).toBe(false);
  });

  it('allows Back to cancel a pending Start URL commit without launching a run', async () => {
    wrapper = mount(LlamaCppBrowserDiagnosticsPage, { global: { plugins: [router] }, props: { defaultModel: undefined } });
    await flushPromises();
    const pending = Promise.withResolvers<void>();
    using guard = {
      remove: router.beforeResolve(to => to.path === '/llama-cpp-browser/diagnostics' ? pending.promise : undefined),
      [Symbol.dispose]() {
        this.remove();
        pending.resolve();
      },
    };
    await wrapper.get('[data-testid="llama-performance-model-input"]').setValue('user/m0');
    await wrapper.get('[data-testid="llama-performance-start"]').trigger('click');
    await flushPromises();
    expect(wrapper.get('[data-testid="llama-performance-model-input"]').element.matches(':disabled')).toBe(true);
    await wrapper.get('[data-testid="llama-performance-back"]').trigger('click');
    await flushPromises();
    expect(router.currentRoute.value.path).toBe('/');
    guard.remove();
    pending.resolve();
    await flushPromises();
    expect(router.currentRoute.value.path).toBe('/');
    expect(mocks.runPerformanceOperation).not.toHaveBeenCalled();
  });
});

it('keeps a live, completed mode available and captures it before the save destination is chosen', async () => {
  await router.replace('/llama-cpp-browser/diagnostics?all-models&mode=both&image=0');
  mocks.probeProfiles.mockResolvedValue({
    recommended: 'webgpu-wasm64-jspi',
    profiles: [
      { profile: 'webgpu-wasm64-jspi', status: 'available' },
      { profile: 'webgpu-wasm64-jspi-gpu-profile', status: 'available' },
    ],
  });
  const ordinary = mocks.runPerformanceOperation.getMockImplementation()!;
  const standard = Promise.withResolvers<void>();
  mocks.runPerformanceOperation.mockImplementation(async args => {
    if (args.options.profile === 'webgpu-wasm64-jspi-gpu-profile') {
      return ordinary(args);
    }
    await args.operation({
      scope: {
        options: args.options,
        workerMode: 'dedicated',
        signal: args.signal!,
        generate: async ({ signal }) => {
          standard.resolve();
          await new Promise<void>(resolve => signal?.addEventListener('abort', () => resolve(), { once: true }));
          throw new DOMException('Measurement stopped', 'AbortError');
        },
      },
    });
  });
  const chooseDestination = Promise.withResolvers<void>();
  mocks.downloadScope.mockImplementationOnce(async ({ openStream }) => {
    await chooseDestination.promise;
    await openStream();
    return 'saved';
  });
  wrapper = mount(LlamaCppBrowserDiagnosticsPage, { global: { plugins: [router] }, props: { defaultModel: 'user/m0' } });
  await flushPromises();
  await wrapper.get('[data-testid="llama-performance-start"]').trigger('click');
  await standard.promise;

  const section = wrapper.get<HTMLDetailsElement>('[data-testid="llama-diagnostics-scoped-results"]');
  expect(section.element.open).toBe(false);
  expect(section.text()).toContain('1 ZIP available');
  expect(section.get('[data-testid="llama-diagnostics-latest-scope"]').text()).toContain('user/m0');
  section.element.open = true;
  await section.trigger('toggle');
  expect(section.findAll('[data-testid="llama-diagnostics-scoped-model"]')).toHaveLength(1);
  await section.get('[data-testid="llama-diagnostics-scope-0-gpu-profile"]').trigger('click');
  expect(mocks.archive).not.toHaveBeenCalled();
  expect(mocks.downloadScope.mock.calls[0]![0].filename).toMatch(/-model-1-gpu-profile\.zip$/);
  expect(wrapper.get<HTMLButtonElement>('[data-testid="llama-performance-download"]').element.disabled).toBe(true);

  await wrapper.get('[data-testid="llama-performance-stop"]').trigger('click');
  await vi.waitFor(() => {
    expect(section.get('[data-testid="llama-diagnostics-scope-0-standard"]').text()).toContain('Partial results');
    expect(section.get('[data-testid="llama-diagnostics-scope-0-model"]').text()).toContain('Partial results');
  });
  expect(section.element.open).toBe(true);
  expect(section.findAll('[data-testid="llama-diagnostics-scoped-model"]')).toHaveLength(1);
  chooseDestination.resolve();
  await vi.waitFor(() => expect(mocks.archive).toHaveBeenCalledOnce());
  const captured = mocks.archive.mock.calls[0]![0];
  expect(captured.scope).toMatchObject({ kind: 'gpu-profile', status: 'complete', runStatus: 'running' });
  expect(captured.snapshot.plan.models).toMatchObject([{ modelId: 'user/m0' }]);
  expect(captured.snapshot.trials.map((trial: PerformanceSnapshot['trials'][number]) => trial.lane))
    .toEqual(captured.snapshot.trials.map(() => 'gpu-profile'));
});

it('offers one action for a single mode and leaves full ZIP saving enabled when streaming is unavailable', async () => {
  mocks.canDownloadDirectly.mockResolvedValue(false);
  await router.replace('/llama-cpp-browser/diagnostics?mode=standard&image=0');
  wrapper = mount(LlamaCppBrowserDiagnosticsPage, { global: { plugins: [router] }, props: { defaultModel: 'user/m0' } });
  await flushPromises();
  await wrapper.get('[data-testid="llama-performance-start"]').trigger('click');
  await vi.waitFor(() => expect(wrapper!.get('[data-testid="llama-diagnostics-scoped-results"]').text()).toContain('1 ZIP available'));
  const section = wrapper.get<HTMLDetailsElement>('[data-testid="llama-diagnostics-scoped-results"]');
  section.element.open = true;
  await section.trigger('toggle');
  expect(section.get('[data-testid="llama-diagnostics-streaming-unavailable"]').text()).toContain('save all results');
  expect(section.findAll('button')).toHaveLength(1);
  expect(section.get<HTMLButtonElement>('[data-testid="llama-diagnostics-scope-0-standard"]').element.disabled).toBe(true);
  await saveManually();
  expect(mocks.downloadScope).not.toHaveBeenCalled();
});

it.each([false, true])('excludes capture but not time waiting for a scoped ZIP picker (cancelled: %s)', async cancelled => {
  await router.replace('/llama-cpp-browser/diagnostics?all-models&mode=standard&image=0');
  const runScope = mocks.runPerformanceOperation.getMockImplementation()!;
  const inTrial = Promise.withResolvers<void>();
  const resume = Promise.withResolvers<void>();
  const picker = Promise.withResolvers<void>();
  using _cleanup = {
    [Symbol.dispose]() {
      resume.resolve();
      picker.resolve();
    },
  };
  let paused = false;
  mocks.runPerformanceOperation.mockImplementation(async args => runScope({
    ...args,
    operation: async ({ scope }) => args.operation({
      scope: {
        ...scope,
        generate: async input => {
          if (input.input.modelId === 'user/m1' && !paused) {
            paused = true;
            inTrial.resolve();
            await resume.promise;
          }
          return scope.generate(input);
        },
      },
    }),
  }));
  mocks.downloadScope.mockImplementationOnce(async ({ openStream }) => {
    if (cancelled) {
      await picker.promise;
      return 'cancelled';
    }
    await openStream();
    throw new Error('Scoped write failed');
  });
  wrapper = mount(LlamaCppBrowserDiagnosticsPage, { global: { plugins: [router] }, props: { defaultModel: 'user/m0' } });
  await flushPromises();
  await wrapper.get('[data-testid="llama-performance-start"]').trigger('click');
  await inTrial.promise;
  const section = wrapper.get<HTMLDetailsElement>('[data-testid="llama-diagnostics-scoped-results"]');
  section.element.open = true;
  await section.trigger('toggle');
  await section.get('[data-testid="llama-diagnostics-scope-0-standard"]').trigger('click');
  if (!cancelled) {
    await vi.waitFor(() => expect(wrapper!.get('[role="alert"]').text()).toContain('Scoped write failed'));
  }
  resume.resolve();
  await vi.waitFor(() => expect(wrapper!.find('[data-testid="llama-performance-stop"]').exists()).toBe(false));
  if (cancelled) {
    expect(wrapper.get<HTMLButtonElement>('[data-testid="llama-performance-download"]').element.disabled).toBe(true);
    expect(mocks.archive).not.toHaveBeenCalled();
    picker.resolve();
  }
  await vi.waitFor(() => expect(wrapper!.get('[data-testid="llama-performance-download"]').text()).toBe('Save results ZIP'));
  await wrapper.get('[data-testid="llama-performance-download"]').trigger('click');
  await vi.waitFor(() => expect(mocks.archive).toHaveBeenCalledTimes(cancelled ? 1 : 2));
  const completed: PerformanceSnapshot = mocks.archive.mock.calls.at(-1)![0].snapshot;
  const overlapped = completed.trials.filter(trial => trial.exclusion.includes('archive-export-overlap'));
  expect(overlapped).toEqual([completed.trials.find(trial => trial.modelIndex === 1)]);
  expect(wrapper.text()).toContain('archive-export-overlap');
});

it('preflights and records the worker selected in the diagnostics URL', async () => {
  vi.stubGlobal('SharedWorker', class {});
  await router.replace('/llama-cpp-browser/diagnostics?worker=shared&mode=standard&image=0');
  const ordinary = mocks.runPerformanceOperation.getMockImplementation()!;
  mocks.runPerformanceOperation.mockImplementation(async args => ordinary({
    ...args,
    operation: ({ scope }) => args.operation({ scope: { ...scope, workerMode: args.workerMode ?? 'dedicated' } }),
  }));
  wrapper = mount(LlamaCppBrowserDiagnosticsPage, { global: { plugins: [router] }, props: { defaultModel: 'user/m0' } });
  await flushPromises();
  expect(wrapper.get<HTMLInputElement>('[data-testid="llama-diagnostics-worker-shared"]').element.checked).toBe(true);
  expect(mocks.probeProfiles.mock.lastCall?.[0]).toMatchObject({ purpose: 'measurement', workerMode: 'shared' });
  expect(router.currentRoute.value.query.worker).toBe('shared');
  await wrapper.get('[data-testid="llama-performance-start"]').trigger('click');
  await saveManually();
  const latestProbe = mocks.probeProfiles.mock.invocationCallOrder.at(-1)!;
  for (const release of [mocks.releaseLlama, mocks.releaseSpeech, mocks.releaseImage]) {
    expect(release.mock.invocationCallOrder[0]).toBeLessThan(latestProbe);
  }
  expect(mocks.runPerformanceOperation.mock.lastCall?.[0].workerMode).toBe('shared');
  const archived: PerformanceSnapshot = mocks.archive.mock.calls[0]![0].snapshot;
  expect(archived.plan.settings.workerMode).toBe('shared');
  const measured = archived.trials.filter(trial => trial.status !== 'skipped');
  expect(measured.length).toBeGreaterThan(0);
  expect(measured.every(trial => trial.workerMode === 'shared')).toBe(true);
  expect(wrapper.get('[data-testid="llama-performance-worker-mode"]').text()).toContain('SharedWorker');
});

it('keeps an unavailable SharedWorker selection visible until the user chooses the dedicated default', async () => {
  vi.stubGlobal('SharedWorker', undefined);
  await router.replace('/llama-cpp-browser/diagnostics?worker=shared&mode=standard');
  wrapper = mount(LlamaCppBrowserDiagnosticsPage, { global: { plugins: [router] }, props: { defaultModel: 'user/m0' } });
  await flushPromises();
  const shared = wrapper.get<HTMLInputElement>('[data-testid="llama-diagnostics-worker-shared"]').element;
  expect(shared.checked).toBe(true);
  expect(shared.disabled).toBe(true);
  expect(wrapper.get<HTMLButtonElement>('[data-testid="llama-performance-start"]').element.disabled).toBe(true);
  expect(wrapper.text()).toContain('SharedWorker is unavailable in this environment.');
  expect(mocks.probeProfiles).not.toHaveBeenCalled();
  await wrapper.get('[data-testid="llama-diagnostics-worker-dedicated"]').setValue(true);
  await vi.waitFor(() => {
    expect(wrapper!.get<HTMLButtonElement>('[data-testid="llama-performance-start"]').element.disabled).toBe(false);
    expect(router.currentRoute.value.query.worker).toBeUndefined();
  });
  expect(mocks.probeProfiles.mock.lastCall?.[0]).toMatchObject({ purpose: 'measurement', workerMode: 'dedicated' });
});
