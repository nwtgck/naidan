import { flushPromises, mount } from '@vue/test-utils';
import { expect, it, vi } from 'vitest';
import { ref } from 'vue';
import { DEFAULT_SETTINGS, type Settings } from '@/01-models/types';
import SettingsSelect from '@/components/SettingsSelect.vue';
import type { useSettings } from '@/composables/useSettings';
import LlamaCppBrowserMemorySettings from './LlamaCppBrowserMemorySettings.vue';

const updateExperimentalForStorage = vi.fn<ReturnType<typeof useSettings>['updateExperimentalForStorage']>();
const settings = ref<Settings>({
  ...DEFAULT_SETTINGS,
  endpoint: { type: 'llama_cpp_browser' },
  storageType: 'local',
  experimental: { llamaCppBrowser: { architectureOptimizations: { qwen4: 'disabled' } } },
});
vi.mock('@/composables/useSettings', () => ({
  useSettings: () => ({ settings, initialized: ref(true), captureExperimentalStorage: () => () => true, updateExperimentalForStorage }),
}));

it('defaults to balanced and changes the memory preference independently of architecture optimization', async () => {
  updateExperimentalForStorage.mockImplementation(async ({ updater }) => {
    settings.value = { ...settings.value, experimental: updater({ experimental: settings.value.experimental }) };
    return 'saved';
  });
  const wrapper = mount(LlamaCppBrowserMemorySettings, { global: { stubs: { SettingsSelect: true } } });
  using _cleanup = { [Symbol.dispose]: () => wrapper.unmount() };
  const selection = wrapper.getComponent(SettingsSelect);
  expect(selection.props('modelValue')).toBe('balanced');
  expect(selection.props('options').map(({ value }) => value)).toEqual(['memory-saving', 'balanced', 'speed-priority']);
  expect(updateExperimentalForStorage).not.toHaveBeenCalled();

  selection.vm.$emit('update:modelValue', 'speed-priority');
  await flushPromises();
  expect(selection.props('modelValue')).toBe('speed-priority');
  expect(settings.value.experimental?.llamaCppBrowser).toEqual({ architectureOptimizations: { qwen4: 'disabled' }, memoryPolicy: 'speed-priority' });
});
