import { describe, it, expect, vi, beforeEach, type Mock } from 'vitest';
import { flushPromises, mount } from '@vue/test-utils';
import DebugPanel from './DebugPanel.vue';
import { useGlobalEvents } from '@/composables/useGlobalEvents';
import { useLayout } from '@/composables/useLayout';
import { useFileExplorerModal } from '@/features/file-explorer/composables/useFileExplorerModal';
import { ref } from 'vue';
import { ensureAllStringsForTest } from '@/strings/utils.test-support';
import { DEFAULT_SETTINGS, type Settings } from '@/01-models/types';
import type { useSettings } from '@/composables/useSettings';

vi.mock('../composables/useGlobalEvents', () => ({
  useGlobalEvents: vi.fn(),
}));

vi.mock('../composables/useLayout', () => ({
  useLayout: vi.fn(),
}));

vi.mock('../features/file-explorer/composables/useFileExplorerModal', () => ({
  useFileExplorerModal: vi.fn(),
}));

const defaultSettings: Settings = { ...DEFAULT_SETTINGS, endpoint: { type: 'llama_cpp_browser' }, storageType: 'local' };
const settings = ref<Settings>(defaultSettings);
const initialized = ref(true);
let storageGeneration = 0;
const updateExperimentalForStorage = vi.fn<ReturnType<typeof useSettings>['updateExperimentalForStorage']>();
vi.mock('@/composables/useSettings', () => ({
  useSettings: () => ({
    settings,
    initialized,
    captureExperimentalStorage: () => {
      const generation = storageGeneration;
      return () => storageGeneration === generation;
    },
    updateExperimentalForStorage,
  }),
}));

const idleResources = vi.hoisted(() => ({ getStatus: () => 'idle', subscribe: () => () => {}, release: async () => 'idle' }));
vi.mock('@/features/llama-cpp-browser', () => ({ llamaCppBrowserResources: idleResources }));
vi.mock('@/features/stable-diffusion-cpp-browser/inference/engine', () => ({ stableDiffusionCppBrowserResources: idleResources }));
vi.mock('@/features/speech-cpp-browser/resources', () => ({ speechCppBrowserResources: idleResources }));

describe('DebugPanel', () => {
  const mockClearEvents = vi.fn();
  const mockAddErrorEvent = vi.fn();
  const mockAddInfoEvent = vi.fn();
  const mockOpenFileExplorer = vi.fn();
  const isDebugOpen = ref(false);

  beforeEach(async () => {
    await ensureAllStringsForTest({ locale: 'en' });
    vi.clearAllMocks();
    settings.value = { ...defaultSettings };
    initialized.value = true;
    storageGeneration++;
    updateExperimentalForStorage.mockImplementation(async ({ updater }) => {
      settings.value = { ...settings.value, experimental: updater({ experimental: settings.value.experimental }) };
      return 'saved';
    });
    isDebugOpen.value = false;
    (useGlobalEvents as unknown as Mock).mockReturnValue({
      events: [],
      eventCount: 0,
      errorCount: 0,
      clearEvents: mockClearEvents,
      addErrorEvent: mockAddErrorEvent,
      addInfoEvent: mockAddInfoEvent,
    });
    (useLayout as unknown as Mock).mockReturnValue({
      isDebugOpen,
      toggleDebug: vi.fn(() => {
        isDebugOpen.value = !isDebugOpen.value;
      }),
    });
    (useFileExplorerModal as unknown as Mock).mockReturnValue({
      openFileExplorer: mockOpenFileExplorer,
    });
  });

  it('is collapsed when isDebugOpen is false', () => {
    const wrapper = mount(DebugPanel);
    expect(wrapper.find('[data-testid="debug-panel"]').exists()).toBe(false);
  });

  it('is expanded when isDebugOpen is true', async () => {
    isDebugOpen.value = true;
    const wrapper = mount(DebugPanel);
    await wrapper.vm.$nextTick();
    const panel = wrapper.find('[data-testid="debug-panel"]');
    expect(panel.exists()).toBe(true);
    expect(panel.classes()).toContain('h-72');
    expect(panel.classes()).toContain('overflow-visible');
    expect(panel.classes()).toContain('z-50');
    expect(wrapper.find('[data-testid="debug-content-area"]').exists()).toBe(true);
  });

  it('switches accessible tabs and preserves the selected tab across closing', async () => {
    isDebugOpen.value = true;
    const wrapper = mount(DebugPanel);
    await wrapper.get('[data-testid="debug-llama-tab"]').trigger('click');
    expect(wrapper.get('[data-testid="debug-llama-tab"]').attributes('aria-selected')).toBe('true');
    expect(wrapper.get('[data-testid="llama-memory-empty"]').text()).toContain('No runtime samples');
    isDebugOpen.value = false;
    await wrapper.vm.$nextTick();
    isDebugOpen.value = true;
    await wrapper.vm.$nextTick();
    expect(wrapper.get('[data-testid="debug-llama-tab"]').attributes('aria-selected')).toBe('true');
    await wrapper.get('[role="tablist"]').trigger('keydown', { key: 'Home' });
    expect(wrapper.get('[data-testid="debug-events-tab"]').attributes('aria-selected')).toBe('true');
    wrapper.unmount();
  });

  it('persists the selected debug tab and restores it when the panel remounts', async () => {
    isDebugOpen.value = true;
    settings.value = { ...defaultSettings, experimental: { locale: 'ja' } };
    const wrapper = mount(DebugPanel);
    expect(wrapper.get('[data-testid="debug-events-tab"]').attributes('aria-selected')).toBe('true');
    expect(updateExperimentalForStorage).not.toHaveBeenCalled();
    await wrapper.get('[role="tablist"]').trigger('keydown', { key: 'End' });
    await flushPromises();
    expect(wrapper.get('[data-testid="debug-resources-tab"]').attributes('aria-selected')).toBe('true');
    await vi.waitFor(() => expect(wrapper.find('[data-testid="engine-resources-panel"]').exists()).toBe(true), { timeout: 8000 });
    expect(settings.value.experimental).toEqual({ locale: 'ja', debugPanelTab: 'engine_resources' });
    wrapper.unmount();

    const reopened = mount(DebugPanel);
    using cleanup = { [Symbol.dispose]: () => reopened.unmount() };
    expect(reopened.get('[data-testid="debug-resources-tab"]').attributes('aria-selected')).toBe('true');
    expect(updateExperimentalForStorage).toHaveBeenCalledOnce();
    void cleanup;
  });

  it('keeps the most recent tab selected when closing and reopening during a write', async () => {
    isDebugOpen.value = true;
    const firstWrite = Promise.withResolvers<void>();
    updateExperimentalForStorage.mockImplementationOnce(async ({ updater }) => {
      await firstWrite.promise;
      settings.value = { ...settings.value, experimental: updater({ experimental: settings.value.experimental }) };
      return 'saved';
    });
    const original = mount(DebugPanel);
    try {
      await original.get('[data-testid="debug-llama-tab"]').trigger('click');
      expect(updateExperimentalForStorage).toHaveBeenCalledOnce();
      await original.get('[data-testid="debug-resources-tab"]').trigger('click');
    } finally {
      original.unmount();
    }
    const reopened = mount(DebugPanel);
    using cleanup = {
      [Symbol.dispose]() {
        firstWrite.resolve();
        reopened.unmount();
      },
    };
    expect(reopened.get('[data-testid="debug-resources-tab"]').attributes('aria-selected')).toBe('true');
    await reopened.get('[data-testid="debug-events-tab"]').trigger('click');
    firstWrite.resolve();
    await flushPromises();
    expect(updateExperimentalForStorage).toHaveBeenCalledTimes(2);
    expect(settings.value.experimental?.debugPanelTab).toBe('system_events');
    expect(reopened.get('[data-testid="debug-events-tab"]').attributes('aria-selected')).toBe('true');
    void cleanup;
  });

  it('keeps the open panel in place when another browser tab changes the remembered view', async () => {
    isDebugOpen.value = true;
    settings.value = { ...defaultSettings, experimental: { debugPanelTab: 'engine_resources' } };
    const original = mount(DebugPanel);
    try {
      await vi.waitFor(() => expect(original.find('[data-testid="engine-resources-panel"]').exists()).toBe(true), { timeout: 8000 });
      const resourcePanel = original.get('[data-testid="engine-resources-panel"]').element;
      settings.value = { ...defaultSettings, experimental: { debugPanelTab: 'llama_cpp_browser' } };
      await original.vm.$nextTick();
      expect(original.get('[data-testid="debug-resources-tab"]').attributes('aria-selected')).toBe('true');
      expect(original.get('[data-testid="engine-resources-panel"]').element).toBe(resourcePanel);
      expect(updateExperimentalForStorage).not.toHaveBeenCalled();
    } finally {
      original.unmount();
    }

    const reopened = mount(DebugPanel);
    using cleanup = { [Symbol.dispose]: () => reopened.unmount() };
    expect(reopened.get('[data-testid="debug-llama-tab"]').attributes('aria-selected')).toBe('true');
    void cleanup;
  });

  it('restores the stored view after settings hydrate and when storage changes', async () => {
    isDebugOpen.value = true;
    initialized.value = false;
    const wrapper = mount(DebugPanel);
    using cleanup = { [Symbol.dispose]: () => wrapper.unmount() };
    expect(wrapper.get('[data-testid="debug-events-tab"]').attributes('aria-selected')).toBe('true');
    settings.value = { ...defaultSettings, experimental: { debugPanelTab: 'llama_cpp_browser' } };
    initialized.value = true;
    await wrapper.vm.$nextTick();
    expect(wrapper.get('[data-testid="debug-llama-tab"]').attributes('aria-selected')).toBe('true');

    storageGeneration++;
    settings.value = { ...defaultSettings };
    await wrapper.vm.$nextTick();
    expect(wrapper.get('[data-testid="debug-events-tab"]').attributes('aria-selected')).toBe('true');
    expect(updateExperimentalForStorage).not.toHaveBeenCalled();
    void cleanup;
  });

  it('opens development tools menu when ... button is clicked', async () => {
    isDebugOpen.value = true;
    const wrapper = mount(DebugPanel);
    await wrapper.vm.$nextTick();

    const menuButton = wrapper.find('[data-testid="debug-menu-button"]');
    expect(menuButton.exists()).toBe(true);

    expect(wrapper.find('[data-testid="debug-menu-dropdown"]').exists()).toBe(false);

    // Using mousedown as the component uses @mousedown.stop
    await menuButton.trigger('mousedown');
    expect(wrapper.find('[data-testid="debug-menu-dropdown"]').exists()).toBe(true);

    expect(wrapper.find('[data-testid="trigger-test-info"]').exists()).toBe(true);
    expect(wrapper.find('[data-testid="trigger-test-error"]').exists()).toBe(true);
    expect(wrapper.find('[data-testid="open-opfs-explorer"]').exists()).toBe(true);
  });

  it('shows error badge when errorCount > 0', () => {
    isDebugOpen.value = true;
    (useGlobalEvents as unknown as Mock).mockReturnValue({
      events: [],
      eventCount: 1,
      errorCount: 1,
      clearEvents: mockClearEvents,
      addErrorEvent: mockAddErrorEvent,
      addInfoEvent: mockAddInfoEvent,
    });
    const wrapper = mount(DebugPanel);
    expect(wrapper.find('[data-testid="debug-error-badge"]').exists()).toBe(true);
    expect(wrapper.text()).toContain('1 Errors');
  });

  it('calls clearEvents when clear button is clicked', async () => {
    isDebugOpen.value = true;
    (useGlobalEvents as unknown as Mock).mockReturnValue({
      events: [{ id: '1', type: 'info', timestamp: Date.now(), source: 'test', message: 'test' }],
      eventCount: 1,
      errorCount: 0,
      clearEvents: mockClearEvents,
      addErrorEvent: mockAddErrorEvent,
      addInfoEvent: mockAddInfoEvent,
    });
    const wrapper = mount(DebugPanel);
    await wrapper.find('[data-testid="debug-clear-button"]').trigger('click');
    expect(mockClearEvents).toHaveBeenCalled();
  });

  it('triggers test events from menu', async () => {
    isDebugOpen.value = true;
    const wrapper = mount(DebugPanel);
    await wrapper.vm.$nextTick();

    await wrapper.find('[data-testid="debug-menu-button"]').trigger('mousedown');

    await wrapper.find('[data-testid="trigger-test-info"]').trigger('click');
    await vi.waitFor(() => {
      expect(mockAddInfoEvent).toHaveBeenCalled();
    });

    await wrapper.find('[data-testid="debug-menu-button"]').trigger('mousedown');
    await wrapper.find('[data-testid="trigger-test-error"]').trigger('click');
    await vi.waitFor(() => {
      expect(mockAddErrorEvent).toHaveBeenCalled();
    });
  });

  it('opens the file explorer at the OPFS root from the menu', async () => {
    isDebugOpen.value = true;
    const wrapper = mount(DebugPanel);
    await wrapper.vm.$nextTick();

    await wrapper.find('[data-testid="debug-menu-button"]').trigger('mousedown');
    await wrapper.find('[data-testid="open-opfs-explorer"]').trigger('click');

    expect(mockOpenFileExplorer).toHaveBeenCalledWith({ options: { kind: 'opfs-root' } });
    expect(wrapper.find('[data-testid="debug-menu-dropdown"]').exists()).toBe(false);
  });

  it('renders error object details correctly', async () => {
    isDebugOpen.value = true;
    const error = new Error('Test error message');
    error.stack = 'test stack trace';

    (useGlobalEvents as unknown as Mock).mockReturnValue({
      events: [{
        id: '1',
        type: 'error',
        timestamp: Date.now(),
        source: 'test',
        message: 'Something failed',
        details: error,
      }],
      eventCount: 1,
      errorCount: 1,
      clearEvents: mockClearEvents,
      addErrorEvent: mockAddErrorEvent,
      addInfoEvent: mockAddInfoEvent,
    });

    const wrapper = mount(DebugPanel);
    const pre = wrapper.find('pre');
    expect(pre.text()).toContain('"name": "Error"');
    expect(pre.text()).toContain('"message": "Test error message"');
    expect(pre.text()).toContain('"stack": "test stack trace"');
  });

  it('handles circular references in details gracefully', async () => {
    isDebugOpen.value = true;
    const circular: Record<string, unknown> = { a: 1 };
    circular.self = circular;

    (useGlobalEvents as unknown as Mock).mockReturnValue({
      events: [{
        id: '1',
        type: 'error',
        timestamp: Date.now(),
        source: 'test',
        message: 'Circular',
        details: circular,
      }],
      eventCount: 1,
      errorCount: 1,
      clearEvents: mockClearEvents,
      addErrorEvent: mockAddErrorEvent,
      addInfoEvent: mockAddInfoEvent,
    });

    const wrapper = mount(DebugPanel);
    expect(wrapper.find('pre').text()).toBe('[Unserializable Details]');
  });

  it('closes menu when clicking outside', async () => {
    isDebugOpen.value = true;
    const wrapper = mount(DebugPanel, { attachTo: document.body });
    await wrapper.vm.$nextTick();

    await wrapper.find('[data-testid="debug-menu-button"]').trigger('mousedown');
    expect(wrapper.find('[data-testid="debug-menu-dropdown"]').exists()).toBe(true);

    document.dispatchEvent(new MouseEvent('mousedown', { bubbles: true }));
    await wrapper.vm.$nextTick();

    expect(wrapper.find('[data-testid="debug-menu-dropdown"]').exists()).toBe(false);
    wrapper.unmount();
  });
});
