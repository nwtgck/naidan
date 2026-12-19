import { flushPromises, mount } from '@vue/test-utils';
import { beforeEach, expect, it, vi } from 'vitest';
import { ref } from 'vue';
import { DEFAULT_SETTINGS, type Settings } from '@/01-models/types';
import { SettingsSelectStub } from '@/components/settings-select.test-support';
import type { useSettings } from '@/composables/useSettings';
import { ensureAllStringsForTest } from '@/strings/utils.test-support';
import LlamaCppBrowserGlobalGenerationPreferences from './LlamaCppBrowserGlobalGenerationPreferences.vue';

const host = vi.hoisted(() => ({
  update: vi.fn<ReturnType<typeof useSettings>['updateExperimentalForStorage']>(),
}));
const base: Settings = { ...DEFAULT_SETTINGS, endpoint: { type: 'llama_cpp_browser' }, storageType: 'local' };
const settings = ref<Settings>(base);
vi.mock('@/composables/useSettings', () => ({
  useSettings: () => ({
    settings,
    initialized: ref(true),
    captureExperimentalStorage: () => () => true,
    updateExperimentalForStorage: host.update,
  }),
}));

beforeEach(async () => {
  vi.resetAllMocks();
  settings.value = {
    ...base,
    experimental: { locale: 'ja', llamaCppBrowser: { memoryPolicy: 'speed-priority' } },
  };
  host.update.mockImplementation(async ({ updater }) => {
    settings.value = { ...settings.value, experimental: updater({ experimental: settings.value.experimental }) };
    return 'saved';
  });
  await ensureAllStringsForTest({ locale: 'en' });
});

it('defaults to when available and preserves existing experimental settings when saving', async () => {
  const wrapper = mount(LlamaCppBrowserGlobalGenerationPreferences, {
    global: { stubs: { SettingsSelect: SettingsSelectStub } },
  });
  using _cleanup = { [Symbol.dispose]: () => wrapper.unmount() };
  const image = wrapper.get<HTMLSelectElement>('[data-testid="llama-cpp-browser-image-input"]');
  const mtp = wrapper.get<HTMLSelectElement>('[data-testid="llama-cpp-browser-mtp"]');
  expect(image.element.value).toBe('when_available');
  expect(mtp.element.value).toBe('when_available');
  expect(image.find('option[value="inherit"]').exists()).toBe(false);
  expect(host.update).not.toHaveBeenCalled();
  expect(wrapper.find('[data-testid="llama-cpp-browser-mtp-help"]').exists()).toBe(false);
  const help = wrapper.get('[data-testid="llama-cpp-browser-mtp-help-button"]');
  expect(help.attributes('aria-label')).toContain('Support for MTP in chat is pending.');
  await help.trigger('click');
  expect(document.body.querySelector('[data-testid="llama-cpp-browser-mtp-help"]')?.textContent).toContain('Support for MTP in chat is pending.');
  await help.trigger('keydown', { key: 'Escape' });

  await image.setValue('disabled');
  await flushPromises();
  await mtp.setValue('disabled');
  await flushPromises();

  expect(settings.value.experimental).toEqual({
    locale: 'ja',
    llamaCppBrowser: { memoryPolicy: 'speed-priority', multimodalInput: { image: 'disabled' }, mtp: { mode: 'disabled' } },
  });
  expect(image.element.value).toBe('disabled');
  expect(mtp.element.value).toBe('disabled');
});
