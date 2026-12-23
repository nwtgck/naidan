import { describe, it, expect, vi, beforeEach } from 'vitest';
import { flushPromises, mount } from '@vue/test-utils';
import { ref } from 'vue';
import ExperimentalFeaturesSettings from './ExperimentalFeaturesSettings.vue';
import RadioButton from './RadioButton.vue';
import { useVolumeSettings } from '@/composables/useVolumeSettings';
import { useWeshToolSettings } from '@/composables/useWeshToolSettings';
import { ensureAllStringsForTest } from '@/strings/utils.test-support';
import type { Settings } from '@/01-models/types';
import type { useSettings } from '@/composables/useSettings';
import { BROWSER_INFERENCE_WORKER_ENGINES, setBrowserInferenceWorkerActualMode, setBrowserInferenceWorkerAvailability } from '@/logic/browser-inference-worker-config';

const {
  mockFakeLmDebugModeAvailability,
  mockSetFakeLmDebugModeStatus,
} = vi.hoisted(() => ({
  mockFakeLmDebugModeAvailability: { value: 'available' },
  mockSetFakeLmDebugModeStatus: vi.fn(),
}));
const mockShowConfirm = vi.fn();
const mockUpdateExperimentalForStorage = vi.fn();
const mockSettings = ref({
  endpoint: {
    type: 'openai',
    url: 'http://localhost',
  },
  storageType: 'local',
  titleGeneration: { endpoint: 'same_scope', model: 'same_scope', lmParameters: { temperature: undefined, topP: undefined, maxCompletionTokens: undefined, presencePenalty: undefined, frequencyPenalty: undefined, stop: undefined, reasoning: { effort: undefined } } },
  defaultModelId: 'gpt-4',
  providerProfiles: [],
  mounts: [],
  experimental: undefined as Settings['experimental'],
});

vi.mock('@/composables/useConfirm', () => ({
  useConfirm: () => ({
    showConfirm: mockShowConfirm,
  }),
}));

vi.mock('@/composables/useSettings', () => ({
  useSettings: () => ({
    settings: mockSettings,
    initialized: ref(true),
    setFakeLmDebugModeStatus: mockSetFakeLmDebugModeStatus,
    captureExperimentalStorage: () => () => true,
    updateExperimentalForStorage: mockUpdateExperimentalForStorage,
  }),
}));

vi.mock('@/features/fake-lm', () => ({
  FAKE_LM_ENDPOINT_URL: 'https://fake-lm.invalid',
  useFakeLmDebugMode: () => ({
    fakeLmDebugModeAvailability: mockFakeLmDebugModeAvailability,
  }),
}));

vi.mock('lucide-vue-next', () => ({
  Settings2Icon: { template: '<span />' },
  AlertTriangleIcon: { template: '<span>AlertTriangle</span>' },
  ChevronDownIcon: { template: '<span>ChevronDown</span>' },
  CheckIcon: { template: '<span>Check</span>' },
  MinusIcon: { template: '<span>Minus</span>' },
  GaugeIcon: { template: '<span>Gauge</span>' },
  FlaskConicalIcon: { template: '<span>FlaskConical</span>' },
  FolderIcon: { template: '<span>Folder</span>' },
  ListRestartIcon: { template: '<span>ListRestart</span>' },
  NetworkIcon: { template: '<span>Network</span>' },
  TerminalIcon: { template: '<span>Terminal</span>' },
}));

describe('ExperimentalFeaturesSettings.vue', () => {
  beforeEach(async () => {
    localStorage.clear();
    mockShowConfirm.mockReset();
    mockUpdateExperimentalForStorage.mockReset();
    mockUpdateExperimentalForStorage.mockImplementation(async ({ updater }: Parameters<ReturnType<typeof useSettings>['updateExperimentalForStorage']>[0]) => {
      mockSettings.value.experimental = updater({ experimental: mockSettings.value.experimental });
      return 'saved';
    });
    mockSetFakeLmDebugModeStatus.mockReset();
    mockFakeLmDebugModeAvailability.value = 'available';
    mockSettings.value.experimental = undefined;
    await ensureAllStringsForTest({ locale: 'en' });
  });

  it('renders all feature controls in one vertical settings list', () => {
    const wrapper = mount(ExperimentalFeaturesSettings);
    const list = wrapper.find('[data-testid="experimental-feature-list"]');

    const rows = list.findAll('[data-testid$="-row"]');
    expect(rows).toHaveLength(10);
    const ids = rows.map(row => row.attributes('data-testid'));
    expect(ids.indexOf('feature-generation-speed-row')).toBe(ids.indexOf('feature-fake-lm-row') + 1);
    expect(ids.indexOf('browser-inference-worker-row')).toBe(ids.indexOf('feature-generation-speed-row') + 1);
    expect(ids.indexOf('browser-inference-model-placement-row')).toBe(ids.indexOf('browser-inference-worker-row') + 1);
    expect(ids.indexOf('feature-naidan-rpc-row')).toBe(ids.indexOf('browser-inference-model-placement-row') + 1);
    expect(list.classes()).toContain('divide-y');
    expect(list.classes().some(className => className.includes('grid-cols'))).toBe(false);
    expect(wrapper.find('[data-testid="feature-volume-row"] > div').classes()).toContain('flex-wrap');
    expect(wrapper.find('[data-testid="feature-fake-lm-row"]').exists()).toBe(true);
  });

  it('saves visibility and persistent inline statistics independently from the developer controls', async () => {
    mockSettings.value.experimental = { fakeLm: 'enabled', generationSpeed: { inlineStats: 'always' } };
    const wrapper = mount(ExperimentalFeaturesSettings);
    using cleanup = {
      [Symbol.dispose]() {
        wrapper.unmount();
      },
    };
    await wrapper.get('[data-testid="feature-generation-speed-toggle"]').trigger('click');
    await flushPromises();
    expect(mockSettings.value.experimental?.generationSpeed).toEqual({ status: 'disabled', inlineStats: 'always' });
    await wrapper.get('[data-testid="feature-generation-speed-always-show-toggle"]').setValue(false);
    await flushPromises();
    expect(mockSettings.value.experimental?.generationSpeed).toEqual({ status: 'disabled', inlineStats: 'on_demand' });
    expect(mockSettings.value.experimental?.fakeLm).toBe('enabled');
    void cleanup;
  });

  it('changes only Home and launcher entry visibility without enabling features or reloading models', async () => {
    mockSettings.value.experimental = { locale: 'ja', fakeLm: 'enabled' };
    await useWeshToolSettings().setEnabled({ enabled: false, isCurrent: () => true });
    const wrapper = mount(ExperimentalFeaturesSettings);
    using cleanup = {
      [Symbol.dispose]() {
        wrapper.unmount();
      },
    };
    const toggle = wrapper.get<HTMLInputElement>('[data-testid="launcher-unimplemented-entries-toggle"]');
    expect(toggle.element.checked).toBe(false);
    await toggle.setValue(true);
    await flushPromises();
    expect(mockSettings.value.experimental).toMatchObject({ locale: 'ja', fakeLm: 'enabled', unimplementedLauncherEntries: 'show' });
    expect(mockShowConfirm).not.toHaveBeenCalled();
    expect(useWeshToolSettings().isEnabled.value).toBe(false);
    await toggle.setValue(false);
    await flushPromises();
    expect(mockSettings.value.experimental?.unimplementedLauncherEntries).toBe('hide');
    void cleanup;
  });

  it('keeps long descriptions collapsed until details are requested', async () => {
    const wrapper = mount(ExperimentalFeaturesSettings);
    const details = wrapper.find('[data-testid="feature-volume-details"]');
    const toggle = wrapper.find('[data-testid="feature-volume-details-toggle"]');

    expect(details.attributes('aria-hidden')).toBe('true');
    expect(details.classes()).toContain('grid-rows-[0fr]');
    expect(toggle.attributes('aria-expanded')).toBe('false');

    await toggle.trigger('click');

    expect(details.attributes('aria-hidden')).toBe('false');
    expect(details.classes()).toContain('grid-rows-[1fr]');
    expect(toggle.attributes('aria-expanded')).toBe('true');
    expect(details.text()).toContain('Enabled by default for this browser profile.');
  });

  it('animates details while respecting reduced motion preferences', () => {
    const wrapper = mount(ExperimentalFeaturesSettings);
    const details = wrapper.find('[data-testid="feature-volume-details"]');
    const detailsContent = details.find('.overflow-hidden > div');

    expect(details.classes()).toContain('transition-[grid-template-rows]');
    expect(details.classes()).toContain('duration-200');
    expect(details.classes()).toContain('motion-reduce:transition-none');
    expect(detailsContent.classes()).toContain('transition-[opacity,transform]');
    expect(detailsContent.classes()).toContain('motion-reduce:transition-none');
  });

  it('uses neutral surfaces and limits warning color to status accents', () => {
    const wrapper = mount(ExperimentalFeaturesSettings);
    const row = wrapper.find('[data-testid="feature-volume-row"]');
    const warning = wrapper.find('[data-testid="experimental-feature-warning"]');

    expect(row.classes()).toContain('bg-white/70');
    expect(row.classes().some(className => className.includes('bg-amber'))).toBe(false);
    expect(warning.classes()).toContain('bg-gray-50/70');
    expect(warning.classes().some(className => className.includes('bg-amber'))).toBe(false);
  });

  it('exposes feature toggles as accessible switches', async () => {
    const wrapper = mount(ExperimentalFeaturesSettings);
    const toggle = wrapper.find('[data-testid="volume-setting-toggle"]');

    expect(toggle.attributes('role')).toBe('switch');
    expect(toggle.attributes('aria-checked')).toBe('true');

    await toggle.trigger('click');

    expect(toggle.attributes('aria-checked')).toBe('false');
  });

  it('disables an enabled feature without confirmation', async () => {
    const wrapper = mount(ExperimentalFeaturesSettings);
    await wrapper.find('[data-testid="volume-setting-toggle"]').trigger('click');

    expect(mockShowConfirm).not.toHaveBeenCalled();
    expect(useVolumeSettings().isEnabled.value).toBe(false);
  });

  it('does not re-enable a feature when confirmation is rejected', async () => {
    mockShowConfirm.mockResolvedValue(false);

    const wrapper = mount(ExperimentalFeaturesSettings);
    await wrapper.find('[data-testid="wesh-tool-setting-toggle"]').trigger('click');
    await flushPromises();
    await wrapper.find('[data-testid="wesh-tool-setting-toggle"]').trigger('click');
    await flushPromises();

    expect(useWeshToolSettings().isEnabled.value).toBe(false);
  });

  it('asks for confirmation before re-enabling a feature', async () => {
    mockShowConfirm.mockResolvedValue(true);

    const wrapper = mount(ExperimentalFeaturesSettings);
    await wrapper.find('[data-testid="volume-setting-toggle"]').trigger('click');
    await flushPromises();
    await wrapper.find('[data-testid="volume-setting-toggle"]').trigger('click');

    await vi.waitFor(() => {
      expect(mockShowConfirm).toHaveBeenCalled();
      expect(useVolumeSettings().isEnabled.value).toBe(true);
    });
  });

  it('describes persistence across Global, Chat Group, and Chat layers', () => {
    mockSettings.value.experimental = { toolConfigPersistence: 'disabled' };
    const wrapper = mount(ExperimentalFeaturesSettings);

    expect(wrapper.text()).toContain('Saves Global, Chat Group, and Chat tool settings.');
    expect(wrapper.text()).toContain('Saved settings remain active.');
  });

  it('enables tool persistence by default and saves an explicit opt-out', async () => {
    const wrapper = mount(ExperimentalFeaturesSettings);
    expect(wrapper.get('[data-testid="feature-tool-config-persistence-toggle"]').attributes('aria-checked')).toBe('true');
    await wrapper.find('[data-testid="feature-tool-config-persistence-toggle"]').trigger('click');

    expect(mockSettings.value.experimental?.toolConfigPersistence).toBe('disabled');
  });

  it('auto-saves the sidebar send reorder setting when toggled', async () => {
    const wrapper = mount(ExperimentalFeaturesSettings);
    await wrapper.find('[data-testid="feature-sidebar-send-reorder-toggle"]').trigger('click');

    expect(mockSettings.value.experimental?.sidebarSendMessageReorder).toBe('move_sent_chat');
  });

  it('persists fake LM debug mode through settings', async () => {
    const wrapper = mount(ExperimentalFeaturesSettings);

    await wrapper.find('[data-testid="feature-fake-lm-toggle"]').trigger('click');

    expect(mockSetFakeLmDebugModeStatus).toHaveBeenCalledWith({ status: 'enabled' });
  });

  it('disables fake LM in standalone builds and explains why', async () => {
    mockFakeLmDebugModeAvailability.value = 'unavailable_in_standalone';
    const wrapper = mount(ExperimentalFeaturesSettings);
    const toggle = wrapper.find('[data-testid="feature-fake-lm-toggle"]');

    expect(toggle.attributes('disabled')).toBeDefined();

    await wrapper.find('[data-testid="feature-fake-lm-details-toggle"]').trigger('click');

    expect(wrapper.find('[data-testid="feature-fake-lm-details"]').text()).toContain(
      'Hosted build only. Standalone builds do not bundle fake LM.',
    );
  });

  it('saves the same server mode from the developer section and preserves display preferences', async () => {
    mockSettings.value.experimental = { generationSpeed: { status: 'disabled', inlineStats: 'always' } };
    const wrapper = mount(ExperimentalFeaturesSettings);
    using cleanup = {
      [Symbol.dispose]() {
        wrapper.unmount();
      },
    };
    const fieldset = wrapper.get('[data-testid="generation-speed-server-settings"]');
    const radios = fieldset.findAll<HTMLInputElement>('input[type="radio"]');
    expect(radios.map(radio => radio.element.value)).toEqual(['auto', 'enabled', 'disabled']);
    expect(new Set(radios.map(radio => radio.element.name)).size).toBe(1);
    expect(radios[0]?.element.name).toBeTruthy();
    expect(wrapper.findAllComponents(RadioButton).filter(radio => fieldset.element.contains(radio.element)).map(radio => radio.props('tone'))).toEqual(['amber', 'amber', 'amber']);
    expect(fieldset.get<HTMLInputElement>('input[value="auto"]').element.checked).toBe(true);
    await fieldset.get<HTMLInputElement>('input[value="enabled"]').setValue();
    await flushPromises();
    expect(mockSettings.value.experimental?.generationSpeed).toEqual({ status: 'disabled', inlineStats: 'always', llamaCppServerTimings: 'enabled' });
    expect(fieldset.get('[data-testid="generation-speed-server-warning"]').text()).toContain('Unsupported servers');
    await fieldset.get<HTMLInputElement>('input[value="disabled"]').setValue();
    await flushPromises();
    expect(fieldset.find('[data-testid="generation-speed-server-warning"]').exists()).toBe(false);
    void cleanup;
  });

  it('shows mixed worker modes and saves one patch for available engines', async () => {
    vi.stubGlobal('SharedWorker', class {});
    setBrowserInferenceWorkerAvailability({ engine: 'llamaCppBrowser', availability: { status: 'available' } });
    setBrowserInferenceWorkerAvailability({ engine: 'stableDiffusionCppBrowser', availability: { status: 'unavailable', reason: 'not-implemented' } });
    setBrowserInferenceWorkerAvailability({ engine: 'speechCppBrowser', availability: { status: 'available' } });
    mockSettings.value.experimental = { locale: 'ja', browserInferenceWorkers: { llamaCppBrowser: 'dedicated', stableDiffusionCppBrowser: 'shared' } };
    const wrapper = mount(ExperimentalFeaturesSettings);
    using cleanup = {
      [Symbol.dispose]() {
        wrapper.unmount();
        vi.unstubAllGlobals();
      },
    };
    const dedicated = wrapper.get<HTMLInputElement>('[data-testid="browser-inference-worker-dedicated"]');
    const shared = wrapper.get<HTMLInputElement>('[data-testid="browser-inference-worker-shared"]');
    expect(wrapper.get('[data-testid="browser-inference-worker-mixed"]').text()).toContain('settings differ');
    expect(wrapper.text()).toContain('llama.cpp · Run in each tab');
    expect(wrapper.text()).toContain('speech.cpp · Share across tabs');
    expect(dedicated.element.checked).toBe(false);
    expect(shared.element.checked).toBe(false);
    await dedicated.setValue();
    await flushPromises();
    expect(mockUpdateExperimentalForStorage).toHaveBeenCalledTimes(1);
    expect(mockSettings.value.experimental).toStrictEqual({ locale: 'ja', browserInferenceWorkers: { llamaCppBrowser: 'dedicated', stableDiffusionCppBrowser: 'shared', speechCppBrowser: 'dedicated' } });
    expect(dedicated.element.checked).toBe(true);
    expect(wrapper.find('[data-testid="browser-inference-worker-mixed"]').exists()).toBe(false);
    void cleanup;
  });

  it('uses DedicatedWorker and keeps a saved SharedWorker choice when SharedWorker is unavailable', () => {
    vi.stubGlobal('SharedWorker', undefined);
    mockSettings.value.experimental = { browserInferenceWorkers: { speechCppBrowser: 'shared' } };
    const wrapper = mount(ExperimentalFeaturesSettings);
    using cleanup = {
      [Symbol.dispose]() {
        wrapper.unmount();
        vi.unstubAllGlobals();
      },
    };
    expect(wrapper.get<HTMLFieldSetElement>('[data-testid="browser-inference-worker-settings"]').element.disabled).toBe(true);
    expect(wrapper.get<HTMLInputElement>('[data-testid="browser-inference-worker-dedicated"]').element.checked).toBe(true);
    expect(wrapper.get('[data-testid="browser-inference-worker-unavailable"]').text()).toContain('unavailable');
    expect(mockUpdateExperimentalForStorage).not.toHaveBeenCalled();
    expect(mockSettings.value.experimental.browserInferenceWorkers?.speechCppBrowser).toBe('shared');
    void cleanup;
  });

  it('reports the active fallback and restores the saved selection if an update fails', async () => {
    vi.stubGlobal('SharedWorker', class {});
    setBrowserInferenceWorkerAvailability({ engine: 'speechCppBrowser', availability: { status: 'unavailable', reason: 'startup-failed' } });
    setBrowserInferenceWorkerAvailability({ engine: 'llamaCppBrowser', availability: { status: 'unavailable', reason: 'not-implemented' } });
    setBrowserInferenceWorkerAvailability({ engine: 'stableDiffusionCppBrowser', availability: { status: 'unavailable', reason: 'not-implemented' } });
    mockSettings.value.experimental = { browserInferenceWorkers: { speechCppBrowser: 'shared' } };
    const wrapper = mount(ExperimentalFeaturesSettings);
    using cleanup = {
      [Symbol.dispose]() {
        wrapper.unmount();
        setBrowserInferenceWorkerActualMode({ engine: 'speechCppBrowser', mode: undefined, reason: undefined });
        vi.unstubAllGlobals();
      },
    };
    setBrowserInferenceWorkerActualMode({ engine: 'speechCppBrowser', mode: 'dedicated', reason: 'startup-failed' });
    expect(wrapper.get<HTMLFieldSetElement>('[data-testid="browser-inference-worker-settings"]').element.disabled).toBe(false);
    mockUpdateExperimentalForStorage.mockRejectedValueOnce(new Error('saving failed'));
    await wrapper.get<HTMLInputElement>('[data-testid="browser-inference-worker-dedicated"]').setValue();
    await flushPromises();
    expect(wrapper.get('[data-testid="browser-inference-worker-fallback"]').text()).toContain('speech.cpp is currently using “Run in each tab”. Could not start sharing across tabs.');
    expect(wrapper.get('[data-testid="browser-inference-worker-save-failed"]').text()).toContain('Could not save inference settings.');
    expect(wrapper.get<HTMLInputElement>('[data-testid="browser-inference-worker-shared"]').element.checked).toBe(true);
    expect(mockSettings.value.experimental.browserInferenceWorkers?.speechCppBrowser).toBe('shared');
    void cleanup;
  });

  it('shows the mode still in use while a different saved mode is already selected', async () => {
    vi.stubGlobal('SharedWorker', class {});
    setBrowserInferenceWorkerAvailability({ engine: 'llamaCppBrowser', availability: { status: 'available' } });
    setBrowserInferenceWorkerActualMode({ engine: 'llamaCppBrowser', mode: 'shared', reason: undefined });
    const wrapper = mount(ExperimentalFeaturesSettings);
    using cleanup = {
      [Symbol.dispose]() {
        wrapper.unmount();
        setBrowserInferenceWorkerActualMode({ engine: 'llamaCppBrowser', mode: undefined, reason: undefined });
        vi.unstubAllGlobals();
      },
    };

    expect(wrapper.find('[data-testid="browser-inference-worker-in-use"]').exists()).toBe(false);
    const dedicated = wrapper.get<HTMLInputElement>('[data-testid="browser-inference-worker-dedicated"]');
    await dedicated.setValue();
    await flushPromises();
    expect(dedicated.element.checked).toBe(true);
    expect(wrapper.get('[data-testid="browser-inference-worker-in-use"]').text()).toBe('llama.cpp is currently using “Share across tabs”.');
    expect(wrapper.find('[data-testid="browser-inference-worker-fallback"]').exists()).toBe(false);

    setBrowserInferenceWorkerActualMode({ engine: 'llamaCppBrowser', mode: 'dedicated', reason: undefined });
    await flushPromises();
    expect(wrapper.find('[data-testid="browser-inference-worker-in-use"]').exists()).toBe(false);
    void cleanup;
  });

  it('independently edits an engine from details and disables only unavailable sharing choices', async () => {
    vi.stubGlobal('SharedWorker', class {});
    setBrowserInferenceWorkerAvailability({ engine: 'llamaCppBrowser', availability: { status: 'available' } });
    setBrowserInferenceWorkerAvailability({ engine: 'stableDiffusionCppBrowser', availability: { status: 'unavailable', reason: 'not-implemented' } });
    setBrowserInferenceWorkerAvailability({ engine: 'speechCppBrowser', availability: { status: 'available' } });
    mockSettings.value.experimental = {
      locale: 'ja',
      browserInferenceWorkers: { llamaCppBrowser: 'shared', stableDiffusionCppBrowser: 'shared', speechCppBrowser: 'shared' },
      llamaCppBrowser: { modelPlacement: 'per_model' },
    };
    const wrapper = mount(ExperimentalFeaturesSettings);
    using cleanup = {
      [Symbol.dispose]() {
        wrapper.unmount();
        vi.unstubAllGlobals();
      },
    };
    const detailsToggle = wrapper.get('[data-testid="browser-inference-worker-details-toggle"]');
    const details = wrapper.get('[data-testid="browser-inference-worker-details"]');
    expect(wrapper.get<HTMLInputElement>('[data-testid="browser-inference-worker-shared"]').element.checked).toBe(true);
    expect(wrapper.get('[data-testid="browser-inference-worker-preset-scope"]').text()).toContain('The preset applies only to engines that can share models across tabs.');
    expect(wrapper.find('[data-testid="browser-inference-worker-fallback"]').exists()).toBe(false);
    expect(detailsToggle.text()).toContain('Details');
    expect(detailsToggle.classes()).toContain('rounded-lg');
    expect(detailsToggle.classes()).toContain('focus-visible:ring-2');
    expect(detailsToggle.attributes('aria-expanded')).toBe('false');
    expect(detailsToggle.attributes('aria-controls')).toBe(details.attributes('id'));
    expect(details.attributes('aria-hidden')).toBe('true');
    expect(details.find('input').exists()).toBe(false);
    await detailsToggle.trigger('click');
    expect(detailsToggle.attributes('aria-expanded')).toBe('true');
    expect(details.attributes('aria-hidden')).toBe('false');
    expect(details.text()).toContain('Run in each tab uses DedicatedWorker. Share across tabs uses SharedWorker.');
    const imageSharing = details.get<HTMLInputElement>('[data-testid="browser-inference-worker-stableDiffusionCppBrowser-shared"]');
    const imageDedicated = details.get<HTMLInputElement>('[data-testid="browser-inference-worker-stableDiffusionCppBrowser-dedicated"]');
    const speechDedicated = details.get<HTMLInputElement>('[data-testid="browser-inference-worker-speechCppBrowser-dedicated"]');
    expect(imageSharing.element.checked).toBe(true);
    expect(imageSharing.element.disabled).toBe(true);
    expect(imageDedicated.element.disabled).toBe(false);
    expect(imageDedicated.element.name).not.toBe(speechDedicated.element.name);
    await speechDedicated.setValue();
    await flushPromises();
    expect(mockUpdateExperimentalForStorage).toHaveBeenCalledTimes(1);
    expect(mockSettings.value.experimental).toStrictEqual({
      locale: 'ja',
      browserInferenceWorkers: { llamaCppBrowser: 'shared', stableDiffusionCppBrowser: 'shared', speechCppBrowser: 'dedicated' },
      llamaCppBrowser: { modelPlacement: 'per_model' },
    });
    expect(wrapper.get('[data-testid="browser-inference-worker-mixed"]').text()).toContain('settings differ');
    await imageDedicated.setValue();
    await flushPromises();
    expect(mockUpdateExperimentalForStorage).toHaveBeenCalledTimes(2);
    expect(mockSettings.value.experimental.browserInferenceWorkers?.stableDiffusionCppBrowser).toBe('dedicated');
    expect(mockSettings.value.experimental.browserInferenceWorkers?.llamaCppBrowser).toBe('shared');
    await detailsToggle.trigger('click');
    expect(details.find('input').exists()).toBe(false);
    void cleanup;
  });

  it.each([
    {
      changedRadio: 'browser-inference-worker-dedicated',
      openDetails: false,
      expected: { locale: 'ja', browserInferenceWorkers: { llamaCppBrowser: 'dedicated', stableDiffusionCppBrowser: 'dedicated', speechCppBrowser: 'dedicated' } },
    },
    {
      changedRadio: 'browser-inference-model-placement-per_model',
      openDetails: false,
      expected: { locale: 'ja', llamaCppBrowser: { modelPlacement: 'per_model' } },
    },
    {
      changedRadio: 'browser-inference-worker-llamaCppBrowser-dedicated',
      openDetails: true,
      expected: { locale: 'ja', browserInferenceWorkers: { llamaCppBrowser: 'dedicated' } },
    },
  ])('displays unset inference defaults without persisting them when changing $changedRadio', async ({ changedRadio, openDetails, expected }) => {
    vi.stubGlobal('__BUILD_MODE_IS_STANDALONE__', false);
    vi.stubGlobal('SharedWorker', class {});
    for (const engine of BROWSER_INFERENCE_WORKER_ENGINES) {
      setBrowserInferenceWorkerAvailability({ engine, availability: { status: 'available' } });
    }
    mockSettings.value.experimental = { locale: 'ja' };
    const wrapper = mount(ExperimentalFeaturesSettings);
    using cleanup = {
      [Symbol.dispose]() {
        wrapper.unmount();
        vi.unstubAllGlobals();
      },
    };

    expect(wrapper.get<HTMLInputElement>('[data-testid="browser-inference-worker-shared"]').element.checked).toBe(true);
    expect(wrapper.get<HTMLInputElement>('[data-testid="browser-inference-model-placement-per_engine"]').element.checked).toBe(true);
    expect(mockSettings.value.experimental).toStrictEqual({ locale: 'ja' });
    expect(mockUpdateExperimentalForStorage).not.toHaveBeenCalled();

    if (openDetails) {
      await wrapper.get('[data-testid="browser-inference-worker-details-toggle"]').trigger('click');
      for (const engine of BROWSER_INFERENCE_WORKER_ENGINES) {
        expect(wrapper.get<HTMLInputElement>(`[data-testid="browser-inference-worker-${engine}-shared"]`).element.checked).toBe(true);
      }
    }
    await wrapper.get<HTMLInputElement>(`[data-testid="${changedRadio}"]`).setValue();
    await flushPromises();
    expect(mockUpdateExperimentalForStorage).toHaveBeenCalledOnce();
    expect(mockSettings.value.experimental).toStrictEqual(expected);
    void cleanup;
  });

  it('shows GiB but saves integer bytes and leaves worker settings alone', async () => {
    mockSettings.value.experimental = { llamaCppBrowser: { maxResidentModels: 3 }, browserInferenceMemory: { cpuBytes: 'unlimited' } };
    const wrapper = mount(ExperimentalFeaturesSettings);
    using _cleanup = {
      [Symbol.dispose]() {
        wrapper.unmount();
      },
    };
    const gpu = wrapper.get<HTMLInputElement>('[data-testid="memory-gpu-value"]');
    expect(gpu.element.value).toBe('16');
    expect(wrapper.find('[data-testid="memory-cpu-value"]').exists()).toBe(false);
    await gpu.setValue('0.1');
    await wrapper.get('[data-testid="memory-settings"]').trigger('submit');
    await flushPromises();
    expect(mockSettings.value.experimental).toEqual({
      llamaCppBrowser: { maxResidentModels: 3 },
      browserInferenceMemory: { gpuBytes: 107374182, cpuBytes: 'unlimited' },
    });
    expect(gpu.element.value).toBe('0.1');
  });

  it('shows the resident model default without saving it and keeps custom values distinct', async () => {
    mockSettings.value.experimental = { locale: 'ja', llamaCppBrowser: { contextTokens: 8192 } };
    const wrapper = mount(ExperimentalFeaturesSettings);
    const modeOwner = {};
    using _cleanup = {
      [Symbol.dispose]() {
        wrapper.unmount();
        setBrowserInferenceWorkerActualMode({ engine: 'llamaCppBrowser', owner: modeOwner, mode: undefined, reason: undefined });
      },
    };
    const group = wrapper.get<HTMLFieldSetElement>('[data-testid="browser-inference-resident-model-limit-settings"]');
    const defaults = group.get<HTMLButtonElement>('[data-testid="browser-inference-resident-model-limit-default"]');
    const unlimited = group.get<HTMLButtonElement>('[data-testid="browser-inference-resident-model-limit-unlimited"]');
    const value = group.get<HTMLInputElement>('[data-testid="browser-inference-resident-model-limit-value"]');
    const error = group.get('[data-testid="browser-inference-resident-model-limit-save-failed"]');
    expect(defaults.attributes('aria-pressed')).toBe('true');
    expect(value.attributes('placeholder')).toBe('2');
    expect(group.text()).toContain('Default (2)');
    expect(mockUpdateExperimentalForStorage).not.toHaveBeenCalled();

    await value.setValue('2');
    await flushPromises();
    expect(mockSettings.value.experimental?.llamaCppBrowser?.maxResidentModels).toBe(2);
    expect(group.get('[data-testid="browser-inference-resident-model-limit-value"]').element).toBe(value.element);
    value.element.value = '6';
    await value.trigger('input');
    setBrowserInferenceWorkerActualMode({ engine: 'llamaCppBrowser', owner: modeOwner, mode: 'shared', reason: undefined });
    await flushPromises();
    expect(value.element.value).toBe('6');
    expect(mockSettings.value.experimental?.llamaCppBrowser?.maxResidentModels).toBe(2);
    await value.trigger('keydown', { key: 'Enter' });
    await flushPromises();
    expect(mockSettings.value.experimental?.llamaCppBrowser?.maxResidentModels).toBe(6);

    mockUpdateExperimentalForStorage.mockRejectedValueOnce(new Error('Could not save settings'));
    await unlimited.trigger('click');
    await flushPromises();
    expect(error.attributes('role')).toBe('alert');
    expect(mockSettings.value.experimental?.llamaCppBrowser?.maxResidentModels).toBe(6);
    await unlimited.trigger('click');
    await flushPromises();
    expect(mockSettings.value.experimental?.llamaCppBrowser?.maxResidentModels).toBe('unlimited');
    expect(unlimited.attributes('aria-pressed')).toBe('true');
    expect(group.get('[data-testid="browser-inference-resident-model-limit-value"]').element).toBe(value.element);
    expect(value.element.value).toBe('');
    expect(group.get('[data-testid="browser-inference-resident-model-limit-save-failed"]').element).toBe(error.element);
    expect(error.attributes('aria-hidden')).toBe('true');
    await defaults.trigger('click');
    await flushPromises();
    expect(mockSettings.value.experimental).toStrictEqual({ locale: 'ja', llamaCppBrowser: { contextTokens: 8192, maxResidentModels: undefined } });
    expect(JSON.stringify(mockSettings.value.experimental)).not.toContain('maxResidentModels');
  });

  it('shows and restores the default model placement without saving it explicitly', async () => {
    vi.stubGlobal('__BUILD_MODE_IS_STANDALONE__', true);
    vi.stubGlobal('SharedWorker', class {});
    mockSettings.value.experimental = {
      locale: 'ja',
      browserInferenceWorkers: { llamaCppBrowser: 'shared' },
      llamaCppBrowser: { contextTokens: 8192, modelDownloadDestination: { kind: 'opfs' } },
    };
    const wrapper = mount(ExperimentalFeaturesSettings);
    using cleanup = {
      [Symbol.dispose]() {
        wrapper.unmount();
        vi.unstubAllGlobals();
      },
    };

    const placement = wrapper.get<HTMLFieldSetElement>('[data-testid="browser-inference-model-placement-settings"]');
    const switchModels = placement.get<HTMLInputElement>('[data-testid="browser-inference-model-placement-per_engine"]');
    const parallelModels = placement.get<HTMLInputElement>('[data-testid="browser-inference-model-placement-per_model"]');
    const reset = placement.get<HTMLButtonElement>('[data-testid="browser-inference-model-placement-reset"]');
    expect(wrapper.get<HTMLFieldSetElement>('[data-testid="browser-inference-worker-settings"]').element.disabled).toBe(true);
    expect(wrapper.get('[data-testid="browser-inference-worker-unavailable"]').text()).toBe('Sharing across tabs is unavailable in the standalone version.');
    expect(placement.element.disabled).toBe(false);
    expect(switchModels.element.checked).toBe(true);
    expect(parallelModels.element.checked).toBe(false);
    expect(reset.element.disabled).toBe(true);
    expect(mockUpdateExperimentalForStorage).not.toHaveBeenCalled();

    await parallelModels.setValue();
    await flushPromises();
    expect(parallelModels.element.checked).toBe(true);
    expect(mockUpdateExperimentalForStorage).toHaveBeenCalledTimes(1);
    expect(mockSettings.value.experimental).toStrictEqual({
      locale: 'ja',
      browserInferenceWorkers: { llamaCppBrowser: 'shared' },
      llamaCppBrowser: { contextTokens: 8192, modelDownloadDestination: { kind: 'opfs' }, modelPlacement: 'per_model' },
    });
    expect(reset.element.disabled).toBe(false);
    await reset.trigger('click');
    await flushPromises();
    expect(mockUpdateExperimentalForStorage).toHaveBeenCalledTimes(2);
    expect(mockSettings.value.experimental).toStrictEqual({
      locale: 'ja',
      browserInferenceWorkers: { llamaCppBrowser: 'shared' },
      llamaCppBrowser: { contextTokens: 8192, modelDownloadDestination: { kind: 'opfs' }, modelPlacement: undefined },
    });
    expect(switchModels.element.checked).toBe(true);
    expect(parallelModels.element.checked).toBe(false);
    expect(reset.element.disabled).toBe(true);
    void cleanup;
  });

  it('keeps worker and placement radios active and selected while changes are saved in order', async () => {
    vi.stubGlobal('SharedWorker', class {});
    setBrowserInferenceWorkerAvailability({ engine: 'llamaCppBrowser', availability: { status: 'available' } });
    mockSettings.value.experimental = { browserInferenceWorkers: { llamaCppBrowser: 'dedicated' } };
    const firstWrite = Promise.withResolvers<void>();
    const secondWrite = Promise.withResolvers<void>();
    for (const write of [firstWrite, secondWrite]) {
      mockUpdateExperimentalForStorage.mockImplementationOnce(async ({ updater }: Parameters<ReturnType<typeof useSettings>['updateExperimentalForStorage']>[0]) => {
        await write.promise;
        mockSettings.value.experimental = updater({ experimental: mockSettings.value.experimental });
        return 'saved';
      });
    }
    const wrapper = mount(ExperimentalFeaturesSettings, { attachTo: document.body });
    using cleanup = {
      [Symbol.dispose]() {
        firstWrite.resolve();
        secondWrite.resolve();
        wrapper.unmount();
        vi.unstubAllGlobals();
      },
    };
    const preset = wrapper.get<HTMLFieldSetElement>('[data-testid="browser-inference-worker-settings"]');
    const models = wrapper.get<HTMLFieldSetElement>('[data-testid="browser-inference-model-placement-settings"]');
    const shared = preset.get<HTMLInputElement>('[data-testid="browser-inference-worker-shared"]');
    const parallel = models.get<HTMLInputElement>('[data-testid="browser-inference-model-placement-per_model"]');
    shared.element.focus();
    await shared.setValue();
    expect(document.activeElement).toBe(shared.element);
    expect(shared.element.checked).toBe(true);
    expect(preset.element.disabled).toBe(false);
    expect(models.element.disabled).toBe(false);

    await parallel.setValue();
    expect(parallel.element.checked).toBe(true);
    expect(mockUpdateExperimentalForStorage).toHaveBeenCalledTimes(1);
    firstWrite.resolve();
    await flushPromises();
    expect(mockUpdateExperimentalForStorage).toHaveBeenCalledTimes(2);
    expect(shared.element.checked).toBe(true);
    expect(parallel.element.checked).toBe(true);
    secondWrite.resolve();
    await flushPromises();
    expect(mockSettings.value.experimental?.browserInferenceWorkers?.llamaCppBrowser).toBe('shared');
    expect(mockSettings.value.experimental?.llamaCppBrowser?.modelPlacement).toBe('per_model');
    expect(shared.element.checked).toBe(true);
    expect(parallel.element.checked).toBe(true);
    void cleanup;
  });

  it('keeps the latest selection visible when an earlier change to the same placement fails', async () => {
    const firstWrite = Promise.withResolvers<never>();
    mockUpdateExperimentalForStorage.mockImplementationOnce(() => firstWrite.promise);
    const wrapper = mount(ExperimentalFeaturesSettings);
    using cleanup = { [Symbol.dispose]: () => wrapper.unmount() };
    const switchModels = wrapper.get<HTMLInputElement>('[data-testid="browser-inference-model-placement-per_engine"]');
    const parallel = wrapper.get<HTMLInputElement>('[data-testid="browser-inference-model-placement-per_model"]');
    await parallel.setValue();
    await switchModels.setValue();
    firstWrite.reject(new Error('saving failed'));
    await flushPromises();
    expect(mockUpdateExperimentalForStorage).toHaveBeenCalledTimes(2);
    expect(mockSettings.value.experimental?.llamaCppBrowser?.modelPlacement).toBe('per_engine');
    expect(switchModels.element.checked).toBe(true);
    expect(wrapper.find('[data-testid="browser-inference-model-placement-save-failed"]').exists()).toBe(false);
    void cleanup;
  });
});
