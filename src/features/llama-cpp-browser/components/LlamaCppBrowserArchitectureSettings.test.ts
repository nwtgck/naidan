import { flushPromises, mount } from '@vue/test-utils';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { ref } from 'vue';
import { DEFAULT_SETTINGS, type Settings } from '@/01-models/types';
import type { useSettings } from '@/composables/useSettings';
import { ensureAllStringsForTest } from '@/strings/utils.test-support';
import LlamaCppBrowserArchitectureSettings from './LlamaCppBrowserArchitectureSettings.vue';

const host = vi.hoisted(() => ({
  update: vi.fn<ReturnType<typeof useSettings>['updateExperimentalForStorage']>(),
  capture: vi.fn<ReturnType<typeof useSettings>['captureExperimentalStorage']>(),
}));
const base: Settings = { ...DEFAULT_SETTINGS, endpoint: { type: 'llama_cpp_browser' }, storageType: 'local' };
const settings = ref<Settings>(base);
const initialized = ref(true);
vi.mock('@/composables/useSettings', () => ({
  useSettings: () => ({ settings, initialized, captureExperimentalStorage: host.capture, updateExperimentalForStorage: host.update }),
}));
const checkbox = '[data-testid="llama-cpp-browser-qwen4-optimization"]';

beforeEach(async () => {
  vi.resetAllMocks();
  settings.value = {
    ...base,
    experimental: { locale: 'ja', llamaCppBrowser: { contextTokens: 8192 } },
  };
  initialized.value = true;
  host.capture.mockReturnValue(() => true);
  host.update.mockImplementation(async ({ isCurrent, updater }) => {
    if (!isCurrent()) {
      return 'changed';
    }
    settings.value = { ...settings.value, experimental: updater({ experimental: settings.value.experimental }) };
    return 'saved';
  });
  await ensureAllStringsForTest({ locale: 'en' });
});

describe('Qwen4 inference optimization preference', () => {
  it('shows the inherited default and saves both explicit choices independently of other settings', async () => {
    const wrapper = mount(LlamaCppBrowserArchitectureSettings);
    using _cleanup = { [Symbol.dispose]: () => wrapper.unmount() };
    const input = wrapper.get<HTMLInputElement>(checkbox);
    expect(input.element.checked).toBe(true);
    expect(host.update).not.toHaveBeenCalled();
    expect(wrapper.get(`[id="${input.attributes('aria-describedby')}"]`).text()).toBe('Applies the next time you use a compatible Qwen4 model. If generation becomes much slower, try turning this setting off.');

    await input.setValue(false);
    await flushPromises();
    expect(host.capture).toHaveBeenCalledOnce();
    expect(input.element.checked).toBe(false);
    expect(settings.value.experimental).toMatchObject({
      locale: 'ja',
      llamaCppBrowser: { contextTokens: 8192, architectureOptimizations: { qwen4: 'disabled' } },
    });

    await input.setValue(true);
    await flushPromises();
    expect(settings.value.experimental?.llamaCppBrowser?.architectureOptimizations?.qwen4).toBe('enabled');
  });

  it('uses the current preference when the captured settings storage changes during a save', async () => {
    const pending = Promise.withResolvers<void>();
    let current = true;
    host.capture.mockReturnValue(() => current);
    host.update.mockImplementationOnce(async ({ isCurrent }) => {
      await pending.promise;
      expect(isCurrent()).toBe(false);
      return 'changed';
    });
    const wrapper = mount(LlamaCppBrowserArchitectureSettings);
    using _cleanup = { [Symbol.dispose]: () => wrapper.unmount() };
    const input = wrapper.get<HTMLInputElement>(checkbox);
    await input.setValue(false);
    expect(input.element.disabled).toBe(true);
    current = false;
    settings.value = { ...settings.value, storageType: 'opfs' };
    pending.resolve();
    await flushPromises();

    expect(input.element.checked).toBe(true);
    expect(input.element.disabled).toBe(false);
    expect(wrapper.find('[role="alert"]').exists()).toBe(false);
    expect(settings.value.experimental?.llamaCppBrowser?.architectureOptimizations).toBeUndefined();
  });

  it('restores the persisted preference and reports a save error', async () => {
    host.update.mockRejectedValueOnce(new Error('write failed'));
    const wrapper = mount(LlamaCppBrowserArchitectureSettings);
    using _cleanup = { [Symbol.dispose]: () => wrapper.unmount() };
    const input = wrapper.get<HTMLInputElement>(checkbox);

    await input.setValue(false);
    await flushPromises();

    expect(input.element.checked).toBe(true);
    expect(wrapper.get('[role="alert"]').text()).toBe('Could not save inference optimization settings.');
    expect(input.element.disabled).toBe(false);
  });
});
