import { ref, reactive } from 'vue';
import { describe, it, expect, vi, beforeEach, type Mock } from 'vitest';
import { mount, flushPromises } from '@vue/test-utils';
import { useRouter, useRoute, createRouter, createMemoryHistory } from 'vue-router';
import SettingsModal from './SettingsModal.vue';
import { ensureAllStringsForTest } from '@/strings/utils.test-support';
import { useSettings } from '@/composables/useSettings';
import { useChatWhichExistsOnlyForLegacyTestsThatMustNotBeRemovedAndMustNeverBeUsedInProduction } from '@/composables/useChatWhichExistsOnlyForLegacyTestsThatMustNotBeRemovedAndMustNeverBeUsedInProduction.test-support';
import { useToast } from '@/composables/useToast';
import { useConfirm } from '@/composables/useConfirm';
import { usePrompt } from '@/composables/usePrompt';
import { useSampleChat } from '@/composables/useSampleChat';
import { DEFAULT_SETTINGS, type Settings } from '@/01-models/types';
import { toProviderProfileId } from '@/01-models/ids';

vi.mock('vue-router', async (importActual) => {
  const actual = await importActual<typeof import('vue-router')>();
  return {
    ...actual,
    useRouter: vi.fn(),
    useRoute: vi.fn(),
  };
});

vi.mock('../composables/useSettings', () => ({
  useSettings: vi.fn(),
}));
vi.mock('../composables/useChatWhichExistsOnlyForLegacyTestsThatMustNotBeRemovedAndMustNeverBeUsedInProduction.test-support', () => ({
  useChatWhichExistsOnlyForLegacyTestsThatMustNotBeRemovedAndMustNeverBeUsedInProduction: vi.fn(),
}));
vi.mock('../composables/useToast', () => ({
  useToast: vi.fn(),
}));
vi.mock('../composables/useConfirm', () => ({
  useConfirm: vi.fn(),
}));
vi.mock('../composables/usePrompt', () => ({
  usePrompt: vi.fn(),
}));
vi.mock('../composables/useSampleChat', () => ({
  useSampleChat: vi.fn(),
}));

describe('SettingsModal Design Specifications', () => {
  beforeEach(async () => {
    await ensureAllStringsForTest({ locale: 'en' });
  });

  const router = createRouter({
    history: createMemoryHistory(),
    routes: [{ path: '/', component: { template: '<div />' } }],
  });

  const currentRoute = reactive({ path: '/', params: {} as any, query: {} as any });

  beforeEach(() => {
    vi.clearAllMocks();
    currentRoute.path = '/';
    currentRoute.params = {};
    currentRoute.query = {};

    (useRouter as Mock).mockReturnValue({
      currentRoute: ref(currentRoute),
      push: vi.fn((p) => {
        if (typeof p === 'string') {
          currentRoute.path = p;
          const segments = p.split('/');
          currentRoute.params.tab = segments[segments.length - 1];
        } else if (p && typeof p === 'object' && 'query' in p) {
          currentRoute.query = { ...currentRoute.query, ...p.query };
        }
      }),
      replace: vi.fn(),
    });
    (useRoute as Mock).mockReturnValue(currentRoute);

    (useSettings as unknown as Mock).mockReturnValue({
      settings: ref<Settings>({ ...DEFAULT_SETTINGS, storageType: 'local', endpoint: { type: 'openai', url: '' } }),
      availableModelIds: ref([]),
      isFetchingModelIds: ref(false),
      save: vi.fn(),
      fetchModelIds: vi.fn().mockResolvedValue([]),
    });
    (useChatWhichExistsOnlyForLegacyTestsThatMustNotBeRemovedAndMustNeverBeUsedInProduction as unknown as Mock).mockReturnValue({
      deleteAllChats: vi.fn(),
      resolvedSettings: ref({ modelId: 'gpt-4', sources: { modelId: 'global' } }),
    });
    (useToast as unknown as Mock).mockReturnValue({
      addToast: vi.fn(),
    });
    (useConfirm as unknown as Mock).mockReturnValue({
      showConfirm: vi.fn(),
    });
    (usePrompt as unknown as Mock).mockReturnValue({
      showPrompt: vi.fn(),
    });
    (useSampleChat as unknown as Mock).mockReturnValue({
      createSampleChat: vi.fn(),
    });
  });

  it('uses a layered sidebar with bg-gray-50/50 for contrast', async () => {
    const wrapper = mount(SettingsModal, { props: { isOpen: true }, global: { plugins: [router] } });
    await flushPromises();
    await vi.dynamicImportSettled();
    const aside = wrapper.find('aside');
    expect(aside.classes()).toContain('bg-gray-50/50');
    expect(aside.classes()).toContain('border-gray-100');
  }, 15_000);

  it('uses rounded-3xl for the main modal container to give a modern feel', async () => {
    const wrapper = mount(SettingsModal, { props: { isOpen: true }, global: { plugins: [router] } });
    await flushPromises();
    await vi.dynamicImportSettled();
    const modalContainer = wrapper.find('.rounded-3xl');
    expect(modalContainer.exists()).toBe(true);
  });

  it('uses capitalized labels for Provider Profiles (with uppercase class)', async () => {
    // Inject a profile to check the badge
    (useSettings as unknown as Mock).mockReturnValue({
      settings: ref<Settings>({
        ...DEFAULT_SETTINGS,
        storageType: 'local',
        endpoint: { type: 'openai', url: '' },
        providerProfiles: [{ id: toProviderProfileId({ raw: '1' }), name: 'Profile-1', endpoint: { type: 'ollama', url: '...' } }],
      }),
      availableModelIds: ref([]),
      isFetchingModelIds: ref(false),
      save: vi.fn(),
      fetchModelIds: vi.fn().mockResolvedValue([]),
    });

    const wrapper = mount(SettingsModal, { props: { isOpen: true }, global: { plugins: [router] } });
    await flushPromises();
    await vi.dynamicImportSettled();

    // Switch to profiles tab
    const profilesTab = wrapper.find('[data-testid="tab-profiles"]');
    await profilesTab?.trigger('click');
    await flushPromises();
    await vi.dynamicImportSettled();

    // Check capitalization in badge
    const badge = wrapper.find('[data-testid="provider-type-badge"]');
    expect(badge.exists()).toBe(true);
    expect(badge.text()).toBe('Ollama');
    expect(badge.classes()).toContain('uppercase');
  });

  it('keeps global apply and profile snapshot as separate actions', async () => {
    const wrapper = mount(SettingsModal, { props: { isOpen: true }, global: { plugins: [router] } });
    await flushPromises();
    await vi.dynamicImportSettled();
    const saveBtn = wrapper.find('[data-testid="setting-save-button"]');
    const profileBtn = wrapper.get('[data-testid="setting-save-provider-profile-button"]');
    expect(saveBtn.attributes('disabled')).toBeDefined();
    expect(profileBtn.attributes('disabled')).toBeUndefined();
    expect(saveBtn.element).not.toBe(profileBtn.element);
    expect(saveBtn.text()).toContain('Save Changes');
    expect(profileBtn.text()).toBe('Save as New Profile');
  });

  it('displays the critical "only for localhost" notice in the Connection tab', async () => {
    const wrapper = mount(SettingsModal, { props: { isOpen: true }, global: { plugins: [router] } });
    await flushPromises();
    await vi.dynamicImportSettled();
    // By default, it opens on the Connection tab.
    expect(wrapper.text()).toContain('Connection check is automatically performed only for localhost URLs.');
  });

  describe('Tab Switching Visual Stability (Flash Prevention)', () => {
    it('uses transition-colors on tab buttons to prevent shadow/border interpolation flash', async () => {
      const wrapper = mount(SettingsModal, { props: { isOpen: true }, global: { plugins: [router] } });
      await flushPromises();
      await vi.dynamicImportSettled();
      const tabButtons = wrapper.findAll('nav button');

      tabButtons.forEach(button => {
        expect(button.classes()).toContain('transition-colors');
        expect(button.classes()).not.toContain('transition-all');
      });
    });

    it('maintains a constant border class to prevent layout shift or border-flicker', async () => {
      const wrapper = mount(SettingsModal, { props: { isOpen: true }, global: { plugins: [router] } });
      await flushPromises();
      await vi.dynamicImportSettled();
      const tabButtons = wrapper.findAll('nav button');

      tabButtons.forEach(button => {
        expect(button.classes()).toContain('border');
      });
    });

    it('uses border-transparent for inactive tabs to ensure smooth activation', async () => {
      const wrapper = mount(SettingsModal, { props: { isOpen: true }, global: { plugins: [router] } });
      await flushPromises();
      await vi.dynamicImportSettled();
      // Initially, 'connection' is active. Check other tabs.
      const profilesTab = wrapper.findAll('nav button')[1];
      expect(profilesTab?.classes()).toContain('border-transparent');

      // When activated, it should get a visible border but not lose the 'border' class
      await profilesTab?.trigger('click');
      await flushPromises();
      await vi.dynamicImportSettled();
      expect(profilesTab?.classes()).toContain('border-gray-200');
      expect(profilesTab?.classes()).not.toContain('border-transparent');
    });
  });

  describe('Responsive and Scrolling (Regression)', () => {
    it('applies min-h-0 to flex children to ensure scrolling works on small screens', async () => {
      const wrapper = mount(SettingsModal, { props: { isOpen: true }, global: { plugins: [router] } });
      await flushPromises();
      await vi.dynamicImportSettled();

      // Main content area
      const main = wrapper.find('main');
      expect(main.classes()).toContain('min-h-0');

      // Scrollable inner div
      const scrollArea = main.find('div.flex-1.overflow-y-auto');
      expect(scrollArea.classes()).toContain('min-h-0');

      // Sidebar container
      const aside = wrapper.find('aside');
      expect(aside.classes()).toContain('min-h-0');

      // Sidebar navigation
      const nav = aside.find('nav');
      expect(nav.classes()).toContain('min-h-0');
    });

    it('uses shrink-0 for the settings header to prevent height collapse', async () => {
      const wrapper = mount(SettingsModal, { props: { isOpen: true }, global: { plugins: [router] } });
      await flushPromises();
      await vi.dynamicImportSettled();
      // Use a more resilient selector that doesn't depend on the specific padding class
      const header = wrapper.get('[data-testid="settings-navigation-header"]');
      expect(header.classes()).toContain('shrink-0');
    });
  });
});
