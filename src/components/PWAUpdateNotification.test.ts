import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { enableAutoUnmount, flushPromises, mount } from '@vue/test-utils';
import { nextTick, ref } from 'vue';
import PWAUpdateNotification from './PWAUpdateNotification.vue';
import { usePWAUpdate } from '@/composables/usePWAUpdate';
import { setLocale, TEST_ONLY as strings } from '@/strings/runtime';
import { ensureAllStringsForTest } from '@/strings/utils.test-support';

// Only the layout boundary is replaced. Use the real shared state and action.
const sidebar = vi.hoisted(() => ({ open: true }));
vi.mock('@/composables/useLayout', () => ({
  useLayout: () => ({ isSidebarOpen: ref(sidebar.open) }),
}));
const { setUpdateState, status } = usePWAUpdate();
enableAutoUnmount(afterEach);

beforeEach(() => {
  sidebar.open = true;
  setUpdateState({ next: { kind: 'idle' } });
});

afterEach(() => {
  setUpdateState({ next: { kind: 'idle' } });
  vi.restoreAllMocks();
});

it('disables a ready update until its all-tabs label is available', async () => {
  const handler = vi.fn<() => Promise<void>>().mockResolvedValue(undefined);
  setUpdateState({ next: { kind: 'ready', handler } });
  strings.holdInitialLocale();
  const button = mount(PWAUpdateNotification).get('[data-testid="pwa-update-button"]');
  try {
    expect(button.attributes('disabled')).toBeDefined();
    await button.trigger('click');
    expect(handler).not.toHaveBeenCalled();
  } finally {
    await setLocale({ locale: 'en' });
  }
  await flushPromises();
  expect(button.text()).toContain('Reload All Naidan Tabs to Update');
  expect(button.attributes('disabled')).toBeUndefined();
});

describe('PWAUpdateNotification', () => {
  beforeEach(async () => {
    await ensureAllStringsForTest({ locale: 'en' });
  });

  it('renders nothing when no update was detected', () => {
    const wrapper = mount(PWAUpdateNotification);
    expect(wrapper.find('[data-testid="pwa-update-button"]').exists()).toBe(false);
    expect(wrapper.find('[data-testid="pwa-online-update-warning"]').exists()).toBe(false);
  });

  it.each(['preparing', 'ready'] as const)('stays hidden with a closed sidebar while %s', kind => {
    sidebar.open = false;
    setUpdateState({ next: { kind, handler: async () => {} } });
    const wrapper = mount(PWAUpdateNotification);
    expect(wrapper.find('[data-testid="pwa-update-button"]').exists()).toBe(false);
    expect(wrapper.find('[data-testid="pwa-online-update-warning"]').exists()).toBe(false);
  });

  it('shows detection during preparation without enabling reload', async () => {
    setUpdateState({ next: { kind: 'preparing' } });
    const wrapper = mount(PWAUpdateNotification);
    const button = wrapper.get('[data-testid="pwa-update-button"]');
    expect(button.attributes('disabled')).toBeDefined();
    expect(button.attributes('aria-busy')).toBe('false');
    expect(button.text()).toContain('Update found — preparing');
    expect(wrapper.find('[data-testid="pwa-online-update-warning"]').exists()).toBe(false);
    await button.trigger('click');
    expect(status.value).toBe('preparing');
    expect(button.find('[role="status"]').attributes('aria-live')).toBe('polite');
  });

  it('offers the actual reload action before precaching completes, with an offline warning', async () => {
    const handler = vi.fn<() => Promise<void>>().mockResolvedValue(undefined);
    setUpdateState({ next: { kind: 'preparing', handler } });
    const wrapper = mount(PWAUpdateNotification);
    const button = wrapper.get('[data-testid="pwa-update-button"]');
    expect(button.attributes('disabled')).toBeUndefined();
    expect(button.text()).toContain('Reload All Naidan Tabs to Update');
    const warning = wrapper.get('[data-testid="pwa-online-update-warning"]');
    expect(warning.text()).toContain('Offline use may be temporarily unavailable');
    // The warning belongs immediately below the action, not inside the button
    // or in a separate toast that could disappear before the user clicks.
    expect(button.element.nextElementSibling).toBe(warning.element);
    await button.trigger('click');
    expect(handler).toHaveBeenCalledOnce();
    // A cancelled navigation must not leave an everlasting applying state.
    expect(button.attributes('disabled')).toBeUndefined();
    expect(wrapper.find('[data-testid="pwa-online-update-warning"]').exists()).toBe(true);
  });

  it('removes the network warning when the same update becomes offline-ready', async () => {
    const handler = vi.fn<() => Promise<void>>().mockResolvedValue(undefined);
    setUpdateState({ next: { kind: 'preparing', handler } });
    const wrapper = mount(PWAUpdateNotification);
    const originalButton = wrapper.get('[data-testid="pwa-update-button"]').element;
    expect(wrapper.find('[data-testid="pwa-online-update-warning"]').exists()).toBe(true);

    setUpdateState({ next: { kind: 'ready', handler } });
    await nextTick();

    const button = wrapper.get('[data-testid="pwa-update-button"]');
    expect(button.element).toBe(originalButton);
    expect(button.attributes('disabled')).toBeUndefined();
    expect(button.text()).toContain('Reload All Naidan Tabs to Update');
    expect(wrapper.find('[data-testid="pwa-online-update-warning"]').exists()).toBe(false);
    expect(handler).not.toHaveBeenCalled();
  });

  it('enables the same button only when preparation finishes', async () => {
    setUpdateState({ next: { kind: 'preparing' } });
    const wrapper = mount(PWAUpdateNotification);
    const original = wrapper.get('[data-testid="pwa-update-button"]').element;
    const handler = vi.fn<() => Promise<void>>().mockResolvedValue(undefined);
    setUpdateState({ next: { kind: 'ready', handler } });
    await nextTick();
    const button = wrapper.get('[data-testid="pwa-update-button"]');
    expect(button.element).toBe(original);
    expect(button.attributes('disabled')).toBeUndefined();
    expect(button.text()).toContain('Reload All Naidan Tabs to Update');
    expect(handler).not.toHaveBeenCalled();
    await button.trigger('click');
    expect(handler).toHaveBeenCalledOnce();
    expect(button.attributes('disabled')).toBeUndefined();
    expect(button.text()).toContain('Reload All Naidan Tabs to Update');
  });

  it('shows applying only while the real action is pending', async () => {
    let finish!: () => void;
    const handler = () => new Promise<void>(resolve => {
      finish = resolve;
    });
    setUpdateState({ next: { kind: 'ready', handler } });
    const wrapper = mount(PWAUpdateNotification);
    const button = wrapper.get('[data-testid="pwa-update-button"]');
    await button.trigger('click');
    expect(status.value).toBe('applying');
    expect(button.attributes('disabled')).toBeDefined();
    finish();
    await flushPromises();
    expect(status.value).toBe('ready');
    expect(button.attributes('disabled')).toBeUndefined();
  });

  it('renders an update already detected before the sidebar mounted', () => {
    setUpdateState({ next: { kind: 'ready', handler: async () => {} } });
    expect(mount(PWAUpdateNotification).text()).toContain('Reload All Naidan Tabs to Update');
  });

  it('retains the update across notification remounts', () => {
    setUpdateState({ next: { kind: 'preparing' } });
    const first = mount(PWAUpdateNotification);
    first.unmount();
    expect(mount(PWAUpdateNotification).text()).toContain('Update found — preparing');
  });

  it('handles action failure without an unhandled rejection and allows retry', async () => {
    const error = new Error('update failed');
    const logged = vi.spyOn(console, 'error').mockImplementation(() => {});
    const handler = vi.fn<() => Promise<void>>().mockRejectedValueOnce(error).mockResolvedValue(undefined);
    setUpdateState({ next: { kind: 'ready', handler } });
    const wrapper = mount(PWAUpdateNotification);
    await wrapper.get('[data-testid="pwa-update-button"]').trigger('click');
    await flushPromises();
    expect(logged).toHaveBeenCalledWith('[PWA] Failed to apply the update.', error);
    expect(wrapper.get('[data-testid="pwa-update-button"]').attributes('disabled')).toBeUndefined();
    await wrapper.get('[data-testid="pwa-update-button"]').trigger('click');
    expect(handler).toHaveBeenCalledTimes(2);
  });
});
