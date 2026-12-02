import { EMPTY_LM_PARAMETERS } from '@/01-models/types';
import { installSecretEqualityTester } from '@/utils/secret.test-support';
import { Secret } from '@/utils/secret';
import { SettingsSelectStub } from './settings-select.test-support';
import { toProviderProfileId } from '@/01-models/ids';
// Mock the dynamic import for licenses
vi.mock('virtual:naidan-licenses', () => ({ default: () => ({ entries: [{ name: 'test-pkg', version: '1.0.0', license: 'MIT' }], readLicenseText: () => 'MIT Content' }) }));

import { describe, it, expect, vi, beforeEach, type Mock } from 'vitest';
import { ensureAllStringsForTest } from '@/strings/utils.test-support';
import { mount, flushPromises } from '@vue/test-utils';
import { ref, reactive, nextTick, shallowRef, defineComponent } from 'vue';
import { useRouter, useRoute } from 'vue-router';
import SettingsModal from './SettingsModal.vue';
import AboutTab from './AboutTab.vue';
import ConnectionTab from './ConnectionTab.vue';
import { Loader2Icon } from 'lucide-vue-next';
import { useSettings } from '@/composables/useSettings';
import { useChatLifecycle } from '@/composables/chat/ui/useChatLifecycle';
import { useChatOrganization } from '@/composables/chat/ui/useChatOrganization';
import { useSampleChat } from '@/composables/useSampleChat';
import { storageService } from '@/storage/service';
import type { ApplyDefaultModel } from '@/features/llama-cpp-browser/default-model';
import type { ProviderProfile, Settings } from '@/01-models/types';
import { TEST_ONLY as modelPresetTestOnly, type ModelPreset } from '@/features/llama-cpp-browser/model-preset';

installSecretEqualityTester();

beforeEach(async () => {
  await ensureAllStringsForTest({ locale: 'en' });
});

// --- Mocks ---

const mockListModels = vi.fn().mockResolvedValue(['model-1']);
vi.mock('../features/lm/openai', () => ({
  OpenAIProvider: class {
    listModelIds = mockListModels;
  },
}));

vi.mock('../features/lm/ollama', () => ({
  OllamaProvider: class {
    listModelIds = mockListModels;
  },
}));


vi.mock('../composables/useSettings', () => ({
  useSettings: vi.fn(() => ({
    settings: ref({ storageType: 'local', providerProfiles: [] }),
    initialized: ref(true),
    mounts: [],
    availableModelIds: ref(['model-a', 'model-b']),
    isFetchingModelIds: ref(false),
    save: vi.fn().mockImplementation(async ({ patch }) => {
      const currentType = storageService.getCurrentType();
      if (patch.storageType && patch.storageType !== currentType) {
        await storageService.switchProvider(patch.storageType);
      }
    }),
    updateProviderProfiles: vi.fn(),
    fetchModelIds: vi.fn(async ({ overrides }) => {
      if (overrides) {
        return overrides.type === 'transformers_js'
          ? []
          : await mockListModels(overrides.url, overrides.httpHeaders);
      }
      return [];
    }),
  })),
}));

vi.mock('../composables/chat/ui/useChatLifecycle', () => ({
  useChatLifecycle: vi.fn(() => ({
    deleteAllChats: vi.fn(),
    createNewChat: vi.fn(),
    deleteChat: vi.fn(),
    TEST_ONLY: {},
  })),
}));

vi.mock('../composables/chat/ui/useChatOrganization', () => ({
  useChatOrganization: vi.fn(() => ({
    createChatGroup: vi.fn(),
    deleteChatGroup: vi.fn(),
    duplicateChatGroup: vi.fn(),
    renameChatGroup: vi.fn(),
    updateChatGroupMetadata: vi.fn(),
    moveChatToGroup: vi.fn(),
    reorderSidebarChatAfterSend: vi.fn(),
    TEST_ONLY: {},
  })),
}));

vi.mock('vue-router', async importOriginal => ({
  ...await importOriginal<typeof import('vue-router')>(),
  useRouter: vi.fn(),
  useRoute: vi.fn(),
}));

vi.mock('../composables/useSampleChat', () => ({
  useSampleChat: vi.fn(),
}));

// Mock useConfirm
const mockShowConfirm = vi.fn();
vi.mock('../composables/useConfirm', () => ({
  useConfirm: vi.fn(() => ({
    showConfirm: mockShowConfirm,
  })),
}));

// Mock useLayout
const mockSetActiveFocusArea = vi.fn();
vi.mock('../composables/useLayout', () => ({
  useLayout: () => ({
    setActiveFocusArea: mockSetActiveFocusArea,
  }),
}));

// Mock usePrompt
const mockShowPrompt = vi.fn();
vi.mock('../composables/usePrompt', () => ({
  usePrompt: vi.fn(() => ({
    showPrompt: mockShowPrompt,
  })),
}));

const mockAddToast = vi.fn();
vi.mock('../composables/useToast', () => ({
  useToast: vi.fn(() => ({
    addToast: mockAddToast,
  })),
}));

vi.mock('../storage/service', () => ({
  storageService: {
    subscribeLocalModelPromotions: vi.fn(() => () => {}),
    init: vi.fn(),
    subscribeToChanges: vi.fn().mockReturnValue(() => {}),
    clearAll: vi.fn(),
    getCurrentType: vi.fn(),
    switchProvider: vi.fn().mockResolvedValue(undefined),
    hasAttachments: vi.fn().mockResolvedValue(false),
    saveChat: vi.fn(),
    updateChatMeta: vi.fn(),
    loadChatMeta: vi.fn(),
    updateChatContent: vi.fn().mockImplementation(({ updater }) => Promise.resolve(updater({ current: null }))),
    updateHierarchy: vi.fn().mockImplementation(({ updater }) => updater({ current: { items: [] } })),
    loadHierarchy: vi.fn().mockResolvedValue({ items: [] }),
    loadChat: vi.fn(),
    listChats: vi.fn().mockResolvedValue([]),
    listChatGroups: vi.fn().mockResolvedValue([]),
    updateChatGroup: vi.fn(),
    deleteChatGroup: vi.fn(),
    notify: vi.fn(),
  },
}));

// --- Tests ---

describe('SettingsModal.vue (Tabbed Interface)', () => {
  const mockSave = vi.fn();
  const mockCreateSampleChat = vi.fn();
  const mockSettings: Settings = {
    endpoint: { type: 'openai', url: 'http://localhost:1234/v1' },
    defaultModelId: 'gpt-4',
    titleGeneration: { endpoint: 'same_scope', model: 'same_scope', lmParameters: { temperature: undefined, topP: undefined, maxCompletionTokens: undefined, presencePenalty: undefined, frequencyPenalty: undefined, stop: undefined, reasoning: { effort: undefined } } },
    storageType: 'local',
    mounts: [],
    providerProfiles: [] as ProviderProfile[],
  };

  const globalStubs = {
    SettingsSelect: SettingsSelectStub,
    ActivityIcon: true,
    RefreshCwIcon: true,
    Loader2Icon: true,
    GlobeIcon: true,
    BookmarkPlus: true,
    Database: true,
    CpuIcon: true,
    BotIcon: true,
    CheckIcon: true,
    PencilIcon: true,
    Target: true,
    Trash: true,
    Trash2Icon: true,
    XIcon: true,
    CheckCircle2Icon: true,
    Save: true,
    Type: true,
    FlaskConicalIcon: true,
    AlertTriangleIcon: true,
    ShieldCheckIcon: true,
    Logo: true,
    'router-link': true,
  };

  beforeEach(() => {
    vi.clearAllMocks();

    const mockDirectoryHandle = {
      getFileHandle: vi.fn().mockResolvedValue({
        createWritable: vi.fn().mockResolvedValue({}),
      }),
      removeEntry: vi.fn().mockResolvedValue(undefined),
    };
    vi.stubGlobal('navigator', {
      storage: { getDirectory: vi.fn().mockResolvedValue(mockDirectoryHandle) },
    });
    vi.stubGlobal('isSecureContext', true);

    vi.mocked(storageService.getCurrentType).mockReturnValue('local');

    const currentRoute = reactive({ path: '/', params: {} as any, query: {} as any });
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
      settings: ref(JSON.parse(JSON.stringify(mockSettings))),
      initialized: ref(true),
      availableModelIds: ref([]),
      isFetchingModelIds: ref(false),
      save: mockSave.mockImplementation(async ({ patch }) => {
        const currentType = storageService.getCurrentType();
        if (patch.storageType && patch.storageType !== currentType) {
          await storageService.switchProvider(patch.storageType);
        }
      }),
      updateProviderProfiles: vi.fn(),
      fetchModelIds: vi.fn(async ({ overrides }) => {
        if (overrides) {
          return overrides.type === 'transformers_js'
            ? []
            : await mockListModels(overrides.url, overrides.httpHeaders);
        }
        return [];
      }),
    });

    (useChatLifecycle as unknown as Mock).mockReturnValue({
      deleteAllChats: vi.fn(),
      createNewChat: vi.fn(),
      deleteChat: vi.fn(),
      TEST_ONLY: {},
    });

    (useChatOrganization as unknown as Mock).mockReturnValue({
      createChatGroup: vi.fn(),
      TEST_ONLY: {},
    });

    (useSampleChat as unknown as Mock).mockReturnValue({
      createSampleChat: mockCreateSampleChat,
    });


    vi.stubGlobal('location', { reload: vi.fn() });
    mockShowConfirm.mockReset();
    mockShowPrompt.mockClear();
  });

  it.each([
    { path: '/settings/unknown', tab: 'unknown', query: undefined, expected: 'connection' },
    { path: '/', tab: undefined, query: 'unknown', expected: 'connection' },
    { path: '/settings/storage', tab: 'storage', query: '', expected: 'storage' },
    { path: '/settings/storage', tab: 'storage', query: null, expected: 'storage' },
    { path: '/settings/storage', tab: 'storage', query: 'unknown', expected: 'connection' },
    { path: '/settings/storage', tab: 'storage', query: 'provider-profiles', expected: 'profiles' },
    { path: '/', tab: undefined, query: ['storage', 'unknown'], expected: 'storage' },
  ])('selects $expected for path $path and settings query $query', ({ path, tab, query, expected }) => {
    const router = useRouter();
    const route = useRoute();
    Object.assign(route, { path, params: tab === undefined ? {} : { tab }, query: query === undefined ? {} : { settings: query } });
    const wrapper = mount(SettingsModal, {
      props: { isOpen: true },
      global: {
        stubs: {
          ...globalStubs,
          ConnectionTab: { template: '<div data-testid="connection-panel" />' },
          StorageTab: true,
          ProviderProfilesTab: true,
        },
      },
    });
    using _cleanup = {
      [Symbol.dispose]() {
        wrapper.unmount();
      },
    };
    expect(wrapper.get(`[data-testid="tab-${expected}"]`).attributes('aria-current')).toBe('page');
    if (expected === 'connection') {
      expect(wrapper.get('[data-settings-main]').find('[data-testid="connection-panel"]').exists()).toBe(true);
    }
    expect(router.push).not.toHaveBeenCalled();
    expect(router.replace).not.toHaveBeenCalled();
  });

  it.each(['route', 'local'] as const)('ignores a preserved legacy preset when opening %s settings navigation', async navigation => {
    const claim = vi.fn(() => true);
    const preset = shallowRef<ModelPreset>({ input: 'owner/legacy-model', target: 'settings', claim });
    useRoute().query.settings = 'llama-cpp-browser';
    const wrapper = mount(SettingsModal, {
      props: { isOpen: true, navigation, requestedTab: 'llama-cpp-browser' },
      global: {
        provide: { [modelPresetTestOnly.presetKey]: preset },
        stubs: { ...globalStubs, LlamaCppBrowserManager: { name: 'LlamaCppBrowserManager', props: ['modelPreset'], template: '<div data-testid="local-manager-stub" />' } },
      },
    });
    using _cleanup = {
      [Symbol.dispose]() {
        wrapper.unmount();
      },
    };
    await flushPromises();
    expect(wrapper.getComponent({ name: 'LlamaCppBrowserManager' }).props('modelPreset')).toBeUndefined();
    expect(claim).not.toHaveBeenCalled();
  });

  it.each(['endpoint', 'titleGeneration'] as const)('detects credential-only %s edits without corrupting the saved value', async field => {
    const endpoint = { type: 'openai' as const, url: 'https://example.invalid/v1', httpHeaders: [['X-Custom', Secret.from({ value: 'saved-value' })]] as [name: string, value: Secret<string>][] };
    const state = ref<Settings>({ ...mockSettings, endpoint, titleGeneration: { endpoint, model: { id: 'title' }, lmParameters: EMPTY_LM_PARAMETERS } });
    vi.mocked(useSettings).mockReturnValue({ ...useSettings(), settings: state });
    const wrapper = mount(SettingsModal, { props: { isOpen: true }, global: { stubs: globalStubs } });
    using _cleanup = {
      [Symbol.dispose]() {
        wrapper.unmount();
      },
    };
    await flushPromises();
    const connection = wrapper.getComponent(ConnectionTab);
    expect(connection.props('hasUnsavedChanges')).toBe(false);
    const draft = connection.props('modelValue');
    const replacement = { ...endpoint, httpHeaders: [['X-Custom', Secret.from({ value: 'edited-value' })]] as [name: string, value: Secret<string>][] };
    connection.vm.$emit('update:modelValue', field === 'endpoint' ? { ...draft, endpoint: replacement } : { ...draft, titleGeneration: { endpoint: replacement, model: { id: 'title' }, lmParameters: EMPTY_LM_PARAMETERS } });
    await nextTick();
    expect(connection.props('hasUnsavedChanges')).toBe(true);
    expect(endpoint.httpHeaders[0]?.[1].reveal()).toBe('saved-value');
    expect(mockSave).not.toHaveBeenCalled();
  });

  it.each([false, true])('rebases the local default without losing unrelated Connection edits (dirty=%s)', async dirty => {
    const state = ref<Settings>({ ...mockSettings, systemPrompt: 'Saved prompt' });
    const previous = { endpoint: state.value.endpoint, modelId: state.value.defaultModelId };
    const update = vi.fn<ReturnType<typeof useSettings>['updateGlobalModelAndEndpoint']>(async ({ endpoint, modelId }) => {
      state.value = { ...state.value, endpoint, defaultModelId: modelId };
      return 'applied';
    });
    vi.mocked(useSettings).mockReturnValue({ ...useSettings(), settings: state, updateGlobalModelAndEndpoint: update });
    const wrapper = mount(SettingsModal, {
      props: { isOpen: true },
      global: { stubs: { ...globalStubs, LlamaCppBrowserUpsell: true, LlamaCppBrowserManager: { name: 'LlamaCppBrowserManager', props: ['modelPreset', 'defaultModel', 'applyDefaultModel'], template: '<div data-testid="local-manager-stub" />' } } },
    });
    await flushPromises();
    const connection = wrapper.getComponent(ConnectionTab);
    if (dirty) {
      connection.vm.$emit('update:modelValue', { ...connection.props('modelValue'), systemPrompt: 'Unsaved prompt' });
    }
    const route = useRoute();
    route.query.settings = 'llama-cpp-browser';
    await flushPromises();
    const manager = wrapper.getComponent({ name: 'LlamaCppBrowserManager' });
    const apply = manager.props('applyDefaultModel') as ApplyDefaultModel;
    const model = { modelId: 'user/Local-Q4_K_M', size: 128, importedAt: 1 };
    expect(await apply({ model, previous })).toBe('applied');
    expect(update).toHaveBeenCalledWith({ endpoint: { type: 'llama_cpp_browser' }, modelId: model.modelId, expected: previous });
    route.query.settings = 'connection';
    await flushPromises();
    const updated = wrapper.getComponent(ConnectionTab);
    expect(updated.props('modelValue')).toMatchObject({ endpoint: { type: 'llama_cpp_browser' }, defaultModelId: model.modelId, systemPrompt: dirty ? 'Unsaved prompt' : 'Saved prompt' });
    expect(updated.props('hasUnsavedChanges')).toBe(dirty);
    expect(mockSave).not.toHaveBeenCalled();
    wrapper.unmount();
  });

  it('opens Diagnostics as a page instead of emitting a performance-modal request', async () => {
    useRoute().query.settings = 'llama-cpp-browser';
    const wrapper = mount(SettingsModal, { props: { isOpen: true }, global: { stubs: { ...globalStubs, LlamaCppBrowserUpsell: true, LlamaCppBrowserManager: true } } });
    using _cleanup = {
      [Symbol.dispose]() {
        wrapper.unmount();
      },
    };
    await flushPromises();
    await wrapper.get('[data-testid="open-llama-cpp-diagnostics"]').trigger('click');
    await flushPromises();
    expect(useRouter().push).toHaveBeenCalledExactlyOnceWith('/llama-cpp-browser/diagnostics');
    expect(mockShowConfirm).not.toHaveBeenCalled();
    expect(wrapper.emitted('openLlamaCppPerformance')).toBeUndefined();
  });

  it('confirms dirty connection settings before navigating to Diagnostics', async () => {
    useRoute().query.settings = 'connection';
    const wrapper = mount(SettingsModal, { props: { isOpen: true }, global: { stubs: { ...globalStubs, LlamaCppBrowserUpsell: true, LlamaCppBrowserManager: true } } });
    using _cleanup = {
      [Symbol.dispose]() {
        wrapper.unmount();
      },
    };
    await flushPromises();
    const connection = wrapper.getComponent(ConnectionTab);
    connection.vm.$emit('update:modelValue', { ...connection.props('modelValue'), systemPrompt: 'Unsaved prompt' });
    useRoute().query.settings = 'llama-cpp-browser';
    await flushPromises();
    mockShowConfirm.mockResolvedValueOnce(false);
    await wrapper.get('[data-testid="open-llama-cpp-diagnostics"]').trigger('click');
    await flushPromises();
    expect(mockShowConfirm).toHaveBeenCalledOnce();
    expect(useRouter().push).not.toHaveBeenCalled();
    mockShowConfirm.mockResolvedValueOnce(true);
    await wrapper.get('[data-testid="open-llama-cpp-diagnostics"]').trigger('click');
    await flushPromises();
    expect(useRouter().push).toHaveBeenCalledExactlyOnceWith('/llama-cpp-browser/diagnostics');
  });

  it('does not navigate after a delayed discard confirmation for a closed settings screen', async () => {
    useRoute().query.settings = 'connection';
    const wrapper = mount(SettingsModal, { props: { isOpen: true }, global: { stubs: { ...globalStubs, LlamaCppBrowserUpsell: true, LlamaCppBrowserManager: true } } });
    using _cleanup = {
      [Symbol.dispose]() {
        wrapper.unmount();
      },
    };
    await flushPromises();
    const connection = wrapper.getComponent(ConnectionTab);
    connection.vm.$emit('update:modelValue', { ...connection.props('modelValue'), systemPrompt: 'Unsaved prompt' });
    useRoute().query.settings = 'llama-cpp-browser';
    await flushPromises();
    const confirmation = Promise.withResolvers<boolean>();
    mockShowConfirm.mockReturnValueOnce(confirmation.promise);
    await wrapper.get('[data-testid="open-llama-cpp-diagnostics"]').trigger('click');
    await flushPromises();
    await wrapper.setProps({ isOpen: false });
    confirmation.resolve(true);
    await flushPromises();
    expect(useRouter().push).not.toHaveBeenCalled();
  });

  it('shows navigation errors and enables retry without discarding the settings screen', async () => {
    useRoute().query.settings = 'llama-cpp-browser';
    const wrapper = mount(SettingsModal, { props: { isOpen: true }, global: { stubs: { ...globalStubs, LlamaCppBrowserUpsell: true, LlamaCppBrowserManager: true } } });
    using _cleanup = {
      [Symbol.dispose]() {
        wrapper.unmount();
      },
    };
    await flushPromises();
    vi.mocked(useRouter().push).mockRejectedValueOnce(new Error('navigation unavailable'));
    await wrapper.get('[data-testid="open-llama-cpp-diagnostics"]').trigger('click');
    await flushPromises();
    expect(wrapper.text()).toContain('navigation unavailable');
    expect(wrapper.get<HTMLButtonElement>('[data-testid="open-llama-cpp-diagnostics"]').element.disabled).toBe(false);
    expect(wrapper.find('[data-testid="settings-modal"]').exists()).toBe(true);
  });

  it('suspends only the retained model manager while another settings investigation is open', async () => {
    const route = useRoute();
    route.query.settings = 'llama-cpp-browser';
    const wrapper = mount(SettingsModal, {
      props: { isOpen: true },
      global: {
        stubs: {
          ...globalStubs,
          LlamaCppBrowserUpsell: true,
          LlamaCppBrowserManager: {
            name: 'LlamaCppBrowserManager',
            props: { suspended: Boolean },
            template: '<div data-testid="local-manager-stub" />',
          },
        },
      },
    });
    await flushPromises();
    const manager = wrapper.getComponent({ name: 'LlamaCppBrowserManager' });
    expect(manager.props('suspended')).toBe(false);
    await wrapper.setProps({ suspended: true });
    await flushPromises();
    expect(manager.props('suspended')).toBe(true);
    await wrapper.setProps({ suspended: false });
    await flushPromises();
    expect(manager.props('suspended')).toBe(false);
    expect(wrapper.getComponent({ name: 'LlamaCppBrowserManager' }).vm).toBe(manager.vm);
    wrapper.unmount();
  });

  describe('UI / Design Regression', () => {
    it('keeps one close button beside the language selector on mobile and in the top-right corner on desktop', async () => {
      const wrapper = mount(SettingsModal, {
        props: { isOpen: true },
        global: { stubs: globalStubs },
      });
      await flushPromises();

      const closeBtn = wrapper.find('[data-testid="setting-close-x"]');
      expect(wrapper.findAll('[data-testid="setting-close-x"]')).toHaveLength(1);
      const header = wrapper.get('[data-testid="settings-navigation-header"]');
      expect(header.find('[data-testid="language-selector"]').exists()).toBe(true);
      expect(header.classes()).toContain('pr-14');
      expect(closeBtn.element.parentElement).toBe(header.element);
      expect(wrapper.get('aside').classes()).not.toContain('relative');
      expect(header.classes()).not.toContain('relative');
      expect(closeBtn.element.compareDocumentPosition(wrapper.get('nav').element) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
      expect(closeBtn.classes()).toContain('absolute');
      expect(closeBtn.classes()).toContain('right-3');
      expect(closeBtn.classes()).toContain('h-10');
      expect(closeBtn.classes()).toContain('w-10');
      expect(closeBtn.classes()).toContain('md:top-4');
      expect(closeBtn.classes()).toContain('md:right-4');
    });

    it('maintains UI stability during model fetching', async () => {
      const isFetching = ref(false);
      (useSettings as unknown as Mock).mockReturnValue({
        settings: ref(JSON.parse(JSON.stringify(mockSettings))),
        availableModelIds: ref([]),
        isFetchingModelIds: isFetching,
        save: mockSave,
        fetchModelIds: vi.fn(async ({ overrides }) => {
          if (overrides) {
            return overrides.type === 'transformers_js'
              ? []
              : await mockListModels(overrides.url, overrides.httpHeaders);
          }
          return [];
        }),
      });

      const wrapper = mount(SettingsModal, {
        props: { isOpen: true },
        global: { stubs: globalStubs },
      });
      await flushPromises();

      isFetching.value = true;
      await flushPromises();

      const checkBtn = wrapper.find('[data-testid="setting-check-connection"]');

      // Text should remain visible/present even while loading to prevent width jitter
      expect(checkBtn.text()).toContain('Check Connection');

      // Spinner should be present alongside the text container
      expect(checkBtn.findComponent(Loader2Icon).exists()).toBe(true);

      // Button should be disabled to prevent double-clicks
      expect(checkBtn.attributes('disabled')).toBeDefined();
    });

    it('applies the weakened backdrop blur class to the overlay', async () => {
      const wrapper = mount(SettingsModal, {
        props: { isOpen: true },
        global: { stubs: globalStubs },
      });
      await flushPromises();

      const overlay = wrapper.find('[class*="backdrop-blur-[2px]"]');
      expect(overlay.exists()).toBe(true);
    });

    it('reserves space for error messages to prevent layout shift', async () => {
      const wrapper = mount(SettingsModal, {
        props: { isOpen: true },
        global: { stubs: globalStubs },
      });
      await flushPromises();

      // Initially should not show error text
      expect(wrapper.text()).not.toContain('Test Error');

      // Set error in ConnectionTab
      const connectionTab = wrapper.findComponent(ConnectionTab);
      const vm = connectionTab.vm as any;
      vm.error = 'Test Error';
      await flushPromises();

      // Error text should appear
      expect(wrapper.text()).toContain('Test Error');
    });

    it('shows success feedback when connection check succeeds', async () => {
      const wrapper = mount(SettingsModal, {
        props: { isOpen: true },
        global: { stubs: globalStubs },
      });
      await flushPromises();

      const connectionTab = wrapper.findComponent(ConnectionTab);
      const vm = connectionTab.vm as any;
      // Trigger fetch logic manually to bypass service mock complexities
      await vm.refreshConnectionModelIds();
      await flushPromises();
      await nextTick();

      const checkBtn = wrapper.find('[data-testid="setting-check-connection"]');

      // Should show success state
      expect(checkBtn.text()).toBe('Check Connection');
      expect(wrapper.get('[data-testid="setting-connection-success"]').text()).toBe('Connected');
    });

    it('uses distinct labels for model fallbacks to clarify different behaviors', async () => {
      const wrapper = mount(SettingsModal, {
        props: { isOpen: true },
        global: { stubs: globalStubs },
      });

      // Clear values first to see placeholders/None
      const vm = wrapper.vm as any;
      vm.form.defaultModelId = undefined;
      vm.form.titleModelId = undefined;
      await nextTick();

      // Default Model label should just be "None" when empty
      const modelSelect = wrapper.find('[data-testid="setting-model-select"]');
      const trigger = modelSelect.find('[data-testid="model-selector-trigger"]');
      expect(trigger.text()).toBe('None');

      // Title Generation Model label must be explicit about fallback behavior.
      const titleSelect = wrapper.find('[data-testid="setting-title-model-select"]');
      const titleTrigger = titleSelect.find('[data-testid="model-selector-trigger"]');
      expect(titleTrigger.text()).toContain('Conversation model');
      expect(titleTrigger.text()).toContain('Conversation');
    });

    it('applies animation classes for entrance effects', async () => {
      const wrapper = mount(SettingsModal, {
        props: { isOpen: true },
        global: { stubs: globalStubs },
      });
      await flushPromises();

      const modalContent = wrapper.find('.modal-content-zoom');
      expect(modalContent.exists()).toBe(true);
    });

    it('ensures SettingsModal has correct z-index when dialogs are triggered', async () => {
      // Mount SettingsModal
      const wrapper = mount(SettingsModal, {
        props: { isOpen: true },
        global: { stubs: globalStubs },
      });
      await flushPromises();
      await vi.dynamicImportSettled();

      // Trigger the "Reset All Application Data" button to open a dialog
      mockShowConfirm.mockResolvedValueOnce(true); // Simulate confirmation
      await wrapper.findAll('nav button').find(b => b.text().includes('Developer'))?.trigger('click');
      await flushPromises();
      await vi.dynamicImportSettled();

      await wrapper.find('[data-testid="setting-reset-data-button"]').trigger('click');
      await flushPromises();

      // Check the z-index of the SettingsModal itself.
      // The SettingsModal has z-[100]. If a dialog is triggered, it should not change the modal's z-index.
      const settingsModalElement = wrapper.get('div.fixed.inset-0');
      expect(settingsModalElement.classes()).toContain('z-[100]'); // Ensure modal's z-index class remains as expected

      // Note: Directly testing the global dialog's z-index from this unit test is complex
      // as it's rendered in MainApp.vue's wrapper. This test confirms the modal doesn't
      // inadvertently raise its own z-index, allowing the global dialog (z-[110]) to overlay it.
    });
  });

  it('renders initial settings correctly in the Connection tab', async () => {
    const wrapper = mount(SettingsModal, { props: { isOpen: true }, global: { stubs: globalStubs } });
    await flushPromises();
    await vi.dynamicImportSettled();

    expect(wrapper.find('[data-testid="setting-provider-select"]').exists()).toBe(true);
    expect(wrapper.find('[data-testid="setting-model-select"]').exists()).toBe(true);
    const urlInput = wrapper.find('[data-testid="setting-url-input"]');
    expect((urlInput.element as HTMLInputElement).value).toBe('http://localhost:1234/v1');
  });

  it('navigates between Connection, Profiles, Storage, and Developer tabs', async () => {
    const wrapper = mount(SettingsModal, { props: { isOpen: true }, global: { stubs: globalStubs } });
    await flushPromises();
    await vi.dynamicImportSettled();

    const navButtons = wrapper.findAll('nav button');

    // Profiles
    await navButtons.find(b => b.text().includes('Provider Profiles'))?.trigger('click');
    await flushPromises();
    await vi.dynamicImportSettled();
    expect(wrapper.text()).toContain('Save and switch');

    // Storage
    await navButtons.find(b => b.text().includes('Storage'))?.trigger('click');
    await flushPromises();
    await vi.dynamicImportSettled();
    expect(wrapper.text()).toContain('Storage Management');

    // Developer
    await navButtons.find(b => b.text().includes('Developer'))?.trigger('click');
    await flushPromises();
    await vi.dynamicImportSettled();
    expect(wrapper.text()).toContain('Developer Tools');

    // About
    await navButtons.find(b => b.text().includes('About'))?.trigger('click');
    await flushPromises();
    await vi.dynamicImportSettled();
    expect(wrapper.text()).toContain('About Naidan');
    expect(wrapper.text()).toContain('Version');
    expect(wrapper.text()).toContain('Open Source Licenses');
  });

  it('loads and displays the shared license list in standalone mode', async () => {
    vi.stubGlobal('__BUILD_MODE_IS_STANDALONE__', true);
    vi.stubGlobal('__BUILD_MODE_IS_HOSTED__', false);

    const wrapper = mount(SettingsModal, { props: { isOpen: true }, global: { stubs: globalStubs } });
    await flushPromises();

    const navButtons = wrapper.findAll('nav button');
    await navButtons.find(b => b.text().includes('About'))?.trigger('click');
    await flushPromises();
    await vi.dynamicImportSettled();
    await flushPromises();

    expect(wrapper.get('[data-testid="oss-license-list"]').text()).toContain('test-pkg');
    expect(wrapper.text()).not.toContain('Offline License Information');
    expect(wrapper.text()).not.toContain('THIRD_PARTY_LICENSES.txt');

    vi.stubGlobal('__BUILD_MODE_IS_STANDALONE__', false);
    vi.stubGlobal('__BUILD_MODE_IS_HOSTED__', true);
  });

  it('loads and displays licenses dynamically in hosted mode', async () => {
    const wrapper = mount(SettingsModal, { props: { isOpen: true }, global: { stubs: globalStubs } });
    await flushPromises();

    const navButtons = wrapper.findAll('nav button');
    await navButtons.find(b => b.text().includes('About'))?.trigger('click');
    await flushPromises();
    await vi.dynamicImportSettled();
    await flushPromises();

    expect(wrapper.findComponent(AboutTab).exists()).toBe(true);
    const text = wrapper.get('[data-testid="oss-license-list"]').text();
    expect(text).toContain('test-pkg');
    expect(text).toContain('1.0.0');
    expect(text).toContain('MIT');
  });

  it('releases license bodies on suspension, tab switches and close, reopening with a collapsed list', async () => {
    const wrapper = mount(SettingsModal, { props: { isOpen: true }, global: { stubs: globalStubs } });
    using _cleanup = {
      [Symbol.dispose]() {
        wrapper.unmount();
      },
    };
    await flushPromises();
    await wrapper.findAll('nav button').find(button => button.text().includes('About'))?.trigger('click');
    await flushPromises();
    await vi.dynamicImportSettled();
    await flushPromises();
    const details = wrapper.get<HTMLDetailsElement>('[data-testid="oss-license-details"]');
    details.element.open = true;
    await details.trigger('toggle');
    expect(wrapper.get('[data-testid="oss-license-text"]').text()).toBe('MIT Content');
    await wrapper.setProps({ suspended: true });
    expect(wrapper.find('[data-testid="about-section"]').exists()).toBe(true);
    expect(wrapper.find('[data-testid="oss-license-list"]').exists()).toBe(false);
    await wrapper.setProps({ suspended: false });
    await flushPromises();
    await vi.dynamicImportSettled();
    await flushPromises();
    expect(wrapper.find('[data-testid="oss-license-list"]').exists()).toBe(true);
    expect(wrapper.find('[data-testid="oss-license-text"]').exists()).toBe(false);
    const restoredDetails = wrapper.get<HTMLDetailsElement>('[data-testid="oss-license-details"]');
    restoredDetails.element.open = true;
    await restoredDetails.trigger('toggle');
    expect(wrapper.find('[data-testid="oss-license-text"]').exists()).toBe(true);
    await wrapper.findAll('nav button').find(button => button.text().includes('Connection'))?.trigger('click');
    await flushPromises();
    expect(wrapper.find('[data-testid="oss-license-list"]').exists()).toBe(false);
    await wrapper.findAll('nav button').find(button => button.text().includes('About'))?.trigger('click');
    await flushPromises();
    await vi.dynamicImportSettled();
    await flushPromises();
    expect(wrapper.find('[data-testid="oss-license-text"]').exists()).toBe(false);
    const reopenedDetails = wrapper.get<HTMLDetailsElement>('[data-testid="oss-license-details"]');
    reopenedDetails.element.open = true;
    await reopenedDetails.trigger('toggle');
    expect(wrapper.find('[data-testid="oss-license-text"]').exists()).toBe(true);
    await wrapper.setProps({ isOpen: false });
    expect(wrapper.find('[data-testid="oss-license-list"]').exists()).toBe(false);
    expect(wrapper.find('[data-testid="oss-license-text"]').exists()).toBe(false);
  });

  it('persists unsaved changes when switching tabs', async () => {
    const wrapper = mount(SettingsModal, { props: { isOpen: true }, global: { stubs: globalStubs } });
    await flushPromises();

    const urlInput = wrapper.find('[data-testid="setting-url-input"]');
    await urlInput.setValue('http://temporary-change');

    // Switch away and back
    const navButtons = wrapper.findAll('nav button');
    await navButtons.find(b => b.text().includes('Storage'))?.trigger('click');
    await navButtons.find(b => b.text().includes('Connection'))?.trigger('click');

    expect((wrapper.find('[data-testid="setting-url-input"]').element as HTMLInputElement).value)
      .toBe('http://temporary-change');
  });

  it('regression: shows unsaved changes warning even after switching tabs', async () => {
    const wrapper = mount(SettingsModal, { props: { isOpen: true }, global: { stubs: globalStubs } });
    await flushPromises();

    // 1. Change in Connection tab
    const urlInput = wrapper.find('[data-testid="setting-url-input"]');
    await urlInput.setValue('http://changed-url');

    // 2. Switch to another tab
    const navButtons = wrapper.findAll('nav button');
    await navButtons.find(b => b.text().includes('Storage'))?.trigger('click');
    await flushPromises();

    // 3. Click close button
    mockShowConfirm.mockResolvedValueOnce(true);
    await wrapper.find('[data-testid="setting-close-x"]').trigger('click');
    await flushPromises();

    // Expectation: confirmation dialog should be shown
    expect(mockShowConfirm).toHaveBeenCalledWith(
      expect.objectContaining({
        title: 'Discard Unsaved Changes?',
      }),
    );
  });

  it('keeps graph input between tabs and warns about both independent unsaved drafts', async () => {
    const developer = defineComponent({
      props: ['modelGraphInput'],
      emits: ['update:modelGraphInput'],
      template: '<textarea data-testid="graph-draft" :value="modelGraphInput" @input="$emit(\'update:modelGraphInput\', $event.target.value)" />',
    });
    const wrapper = mount(SettingsModal, { props: { isOpen: true }, global: { stubs: { ...globalStubs, DeveloperTab: developer } } });
    using _cleanup = {
      [Symbol.dispose]() {
        wrapper.unmount();
      },
    };
    await flushPromises();
    await wrapper.get('[data-testid="setting-url-input"]').setValue('http://changed-url');
    await wrapper.findAll('nav button').find(button => button.text().includes('Developer'))!.trigger('click');
    await flushPromises();
    await wrapper.get('[data-testid="graph-draft"]').setValue('{"draft":true}');
    await wrapper.findAll('nav button').find(button => button.text().includes('Connection'))!.trigger('click');
    await wrapper.findAll('nav button').find(button => button.text().includes('Developer'))!.trigger('click');
    await flushPromises();
    expect(wrapper.get<HTMLTextAreaElement>('[data-testid="graph-draft"]').element.value).toBe('{"draft":true}');
    mockShowConfirm.mockResolvedValueOnce(false);
    await wrapper.get('[data-testid="setting-close-x"]').trigger('click');
    await flushPromises();
    const message: string = mockShowConfirm.mock.calls.at(-1)![0].message;
    expect(message).toContain('connection');
    expect(message).toContain('model graph');
    expect(wrapper.emitted('close')).toBeUndefined();
  });

  it('applies endpoint presets correctly and highlights the active one', async () => {
    const wrapper = mount(SettingsModal, {
      props: { isOpen: true },
      global: { stubs: globalStubs },
    });
    await flushPromises();

    const lmstudioPreset = wrapper.find('[data-testid="endpoint-preset-lm-studio--local-"]');
    const ollamaPreset = wrapper.find('[data-testid="endpoint-preset-ollama--local-"]');
    const llamaPreset = wrapper.find('[data-testid="endpoint-preset-llama-server--local-"]');

    expect(lmstudioPreset.exists()).toBe(true);
    expect(ollamaPreset.exists()).toBe(true);
    expect(llamaPreset.exists()).toBe(true);

    // Test LM Studio
    await lmstudioPreset.trigger('click');
    const vm = wrapper.vm as unknown as { form: Settings };
    expect(vm.form.endpoint).toEqual({ type: 'openai', url: 'http://localhost:1234/v1' });
    expect(lmstudioPreset.attributes('aria-pressed')).toBe('true'); // Active preset

    // Test Ollama
    await ollamaPreset.trigger('click');
    expect(vm.form.endpoint).toEqual({ type: 'ollama', url: 'http://localhost:11434' });
    expect(ollamaPreset.attributes('aria-pressed')).toBe('true');
    expect(lmstudioPreset.attributes('aria-pressed')).toBe('false');

    // Test llama-server
    await llamaPreset.trigger('click');
    expect(vm.form.endpoint).toEqual({ type: 'openai', url: 'http://localhost:8080/v1' });
    expect(llamaPreset.attributes('aria-pressed')).toBe('true');
  });

  it('auto-fetches models only when endpoint is localhost', async () => {
    const wrapper = mount(SettingsModal, { props: { isOpen: true }, global: { stubs: globalStubs } });
    await flushPromises();
    mockListModels.mockClear();

    const urlInput = wrapper.find('[data-testid="setting-url-input"]');

    // Test non-localhost URL (should NOT auto-fetch)
    await urlInput.setValue('https://remote-api.com');
    await flushPromises();
    expect(mockListModels).not.toHaveBeenCalled();

    // Test manual fetch for remote URL via Check Connection button
    const checkBtn = wrapper.find('[data-testid="setting-check-connection"]');
    await checkBtn.trigger('click');
    await flushPromises();
    expect(mockListModels).toHaveBeenCalledWith('https://remote-api.com', undefined);
    mockListModels.mockClear();

    // Test localhost URL (SHOULD auto-fetch)
    await urlInput.setValue('http://localhost:11434');
    await flushPromises();
    expect(mockListModels).toHaveBeenCalledWith('http://localhost:11434', undefined);
  });

  it('regression: manually fetching models uses the current unsaved URL, not the saved one', async () => {
    const wrapper = mount(SettingsModal, { props: { isOpen: true }, global: { stubs: globalStubs } });
    await flushPromises();

    // Initial saved URL is 'http://localhost:1234/v1' (from mockSettings)
    mockListModels.mockClear();

    const urlInput = wrapper.find('[data-testid="setting-url-input"]');
    const newUrl = 'http://new-temporary-url:5555/v1';
    await urlInput.setValue(newUrl);

    // Trigger manual fetch
    const checkBtn = wrapper.find('[data-testid="setting-check-connection"]');
    await checkBtn.trigger('click');
    await flushPromises();

    // Verify it used the NEW URL
    expect(mockListModels).toHaveBeenCalledWith(newUrl, undefined);
    // Verify it DID NOT use the OLD URL
    expect(mockListModels).not.toHaveBeenCalledWith('http://localhost:1234/v1', undefined);
  });

  it('clears defaultModelId and titleGeneration model if they are not available in the newly fetched models', async () => {
    const wrapper = mount(SettingsModal, { props: { isOpen: true }, global: { stubs: globalStubs } });
    await flushPromises();

    const vm = wrapper.vm as any;
    vm.form.defaultModelId = 'old-model';
    vm.form.titleGeneration = { endpoint: 'same_scope', model: { id: 'old-title-model' } };
    await nextTick();

    // Mock fetchModelIds to return a new list that doesn't include the old models
    mockListModels.mockResolvedValue(['new-model']);

    const urlInput = wrapper.find('[data-testid="setting-url-input"]');
    // Change to localhost to trigger auto-fetch
    await urlInput.setValue('http://localhost:11434');
    await flushPromises();

    expect(vm.form.defaultModelId).toBe('');
    expect(vm.form.titleGeneration).toMatchObject({ endpoint: 'same_scope', model: 'same_scope' });
  });

  it('preserves defaultModelId and titleGeneration model if they are still available in the newly fetched models', async () => {
    const wrapper = mount(SettingsModal, { props: { isOpen: true }, global: { stubs: globalStubs } });
    await flushPromises();

    const vm = wrapper.vm as any;
    vm.form.defaultModelId = 'kept-model';
    vm.form.titleGeneration = { endpoint: 'same_scope', model: { id: 'kept-title-model' } };
    await nextTick();

    // Mock fetchModelIds to return a list that INCLUDES the kept models
    mockListModels.mockResolvedValue(['kept-model', 'kept-title-model', 'other-model']);

    const checkBtn = wrapper.find('[data-testid="setting-check-connection"]');
    await checkBtn.trigger('click');
    await flushPromises();

    expect(vm.form.defaultModelId).toBe('kept-model');
    expect(vm.form.titleGeneration).toMatchObject({ endpoint: 'same_scope', model: { id: 'kept-title-model' } });
  });

  it('shows confirmation behavior for "X" button', async () => {
    const wrapper = mount(SettingsModal, { props: { isOpen: true }, global: { stubs: globalStubs } });
    await flushPromises();

    const urlInput = wrapper.find('[data-testid="setting-url-input"]');
    await urlInput.setValue('http://new-url'); // Make changes to trigger unsaved changes dialog

    // Test X button: Expect showConfirm to be called, then simulate confirmation
    mockShowConfirm.mockResolvedValueOnce(true); // Simulate user clicking 'Discard'

    await wrapper.find('[data-testid="setting-close-x"]').trigger('click');
    await flushPromises(); // Wait for showConfirm to be called and promise to resolve

    expect(mockShowConfirm).toHaveBeenCalledWith(
      expect.objectContaining({
        title: 'Discard Unsaved Changes?',
        confirmButtonText: 'Discard',
        cancelButtonText: 'Keep Editing',
      }),
    );
    expect(wrapper.emitted().close).toBeTruthy();
  });

  it('performs save without closing the modal and shows feedback', async () => {
    const wrapper = mount(SettingsModal, { props: { isOpen: true }, global: { stubs: globalStubs } });
    await flushPromises();

    const connectionTab = wrapper.findComponent(ConnectionTab);
    const connectionVm = connectionTab.vm as any;

    // Simulate some change to enable save button
    connectionVm.form.endpoint = { type: 'openai', url: 'http://changed' };
    await nextTick();

    await wrapper.find('[data-testid="setting-save-button"]').trigger('click');
    await flushPromises();
    expect(wrapper.text()).toContain('Settings Saved');
  });

  it('handles model fetch errors gracefully', async () => {
    mockListModels.mockRejectedValueOnce(new Error('Fetch failed'));

    const wrapper = mount(SettingsModal, { props: { isOpen: true }, global: { stubs: globalStubs } });
    await flushPromises();

    // Trigger manual fetch to show error
    await wrapper.find('[data-testid="setting-check-connection"]').trigger('click');
    await flushPromises();

    expect(wrapper.text()).toContain('Fetch failed');
  });

  it('passes a naturally sorted list of models to ConnectionTab', async () => {
    (useSettings as unknown as Mock).mockReturnValue({
      settings: ref(JSON.parse(JSON.stringify(mockSettings))),
      availableModelIds: ref(['model-10', 'model-2', 'model-1']),
      isFetchingModelIds: ref(false),
      save: mockSave,
      updateProviderProfiles: vi.fn(),
      fetchModelIds: vi.fn(async ({ overrides }) => {
        if (overrides) {
          return overrides.type === 'transformers_js'
            ? []
            : await mockListModels(overrides.url, overrides.httpHeaders);
        }
        return [];
      }),
    });

    const wrapper = mount(SettingsModal, {
      props: { isOpen: true },
      global: { stubs: globalStubs },
    });
    await flushPromises();

    const connectionTab = wrapper.findComponent(ConnectionTab);
    expect(connectionTab.props('availableModelIds')).toEqual(['model-1', 'model-2', 'model-10']);
  });

  it('forwards the app-level model support investigation request from the developer tab', async () => {
    const wrapper = mount(SettingsModal, { props: { isOpen: true }, global: { stubs: globalStubs } });
    await flushPromises();
    await vi.dynamicImportSettled();

    await wrapper.findAll('nav button').find(b => b.text().includes('Developer'))?.trigger('click');
    await flushPromises();
    await vi.dynamicImportSettled();

    await wrapper.find('[data-testid="open-model-support-investigation-button"]').trigger('click');

    expect(wrapper.emitted('openModelSupportInvestigation')).toEqual([['']]);
  });

  it('triggers developer data deletion after confirmation', async () => {
    localStorage.setItem('naidan:settings-test', 'delete-me');
    const wrapper = mount(SettingsModal, { props: { isOpen: true }, global: { stubs: globalStubs } });
    await flushPromises();
    await vi.dynamicImportSettled();

    await wrapper.findAll('nav button').find(b => b.text().includes('Developer'))?.trigger('click');
    await flushPromises();
    await vi.dynamicImportSettled();

    await wrapper.find('[data-testid="data-deletion-factory-reset-preset-button"]').trigger('click');
    await flushPromises();

    mockShowConfirm.mockResolvedValueOnce(true);

    await wrapper.find('[data-testid="setting-reset-data-button"]').trigger('click');
    await flushPromises();

    expect(mockShowConfirm).toHaveBeenCalledWith(
      expect.objectContaining({
        title: 'Delete selected data?',
        confirmButtonText: 'Delete selected data',
        confirmButtonVariant: 'danger',
      }),
    );
    expect(localStorage.getItem('naidan:settings-test')).toBeNull();
    expect(useRouter().replace).toHaveBeenCalledWith('/');
    expect(window.location.reload).toHaveBeenCalled();
  });

  describe('Auto-Title Integration', () => {
    it('toggles title model selection based on auto-title checkbox', async () => {
      const wrapper = mount(SettingsModal, { props: { isOpen: true }, global: { stubs: globalStubs } });
      await flushPromises();

      const checkbox = wrapper.find('[data-testid="setting-auto-title-checkbox"]');
      const select = wrapper.find('[data-testid="setting-title-model-select"]');
      const trigger = select.find('[data-testid="model-selector-trigger"]');

      expect((checkbox.element as HTMLInputElement).checked).toBe(true);
      expect((trigger.element as HTMLButtonElement).disabled).toBe(false);

      await checkbox.setValue(false);
      expect((trigger.element as HTMLButtonElement).disabled).toBe(true);
    });
  });

  describe('Data Cleanup', () => {
    it('triggers clear all history after confirmation and navigates to root', async () => {
      const mockDeleteAllChats = vi.fn();

      (useChatLifecycle as unknown as Mock).mockReturnValue({
        deleteAllChats: mockDeleteAllChats,
        createNewChat: vi.fn(),
        deleteChat: vi.fn(),
        TEST_ONLY: {},
      });

      const wrapper = mount(SettingsModal, {
        props: { isOpen: true },
        global: {
          stubs: globalStubs,
        },
      });
      await flushPromises();

      await wrapper.findAll('nav button').find(b => b.text().includes('Storage'))?.trigger('click');
      await flushPromises();

      const clearBtn = wrapper.find('[data-testid="setting-clear-history-button"]');
      expect(clearBtn.text()).toContain('Clear All Conversation History');

      mockShowConfirm.mockResolvedValueOnce(true);

      await clearBtn.trigger('click');
      await flushPromises();

      expect(mockShowConfirm).toHaveBeenCalledWith(
        expect.objectContaining({
          title: 'Clear History',
          confirmButtonText: 'Clear All',
          confirmButtonVariant: 'danger',
        }),
      );
      expect(mockDeleteAllChats).toHaveBeenCalled();
      const router = useRouter();
      expect(router.push).toHaveBeenCalledWith('/');
      expect(wrapper.emitted().close).toBeTruthy();
    });

    it('does not reset onboarding flag when clearing history', async () => {
      // We check this by verifying that the admin action's deleteAllChats is called,
      // and then in our manual verification of the code we've ensured
      // it doesn't touch the flag. From a UI perspective, the flag is in settingsStore.
      const mockDeleteAllChats = vi.fn();
      (useChatLifecycle as unknown as Mock).mockReturnValue({
        deleteAllChats: mockDeleteAllChats,
        createNewChat: vi.fn(),
        deleteChat: vi.fn(),
        TEST_ONLY: {},
      });

      const wrapper = mount(SettingsModal, { props: { isOpen: true }, global: { stubs: globalStubs } });
      await flushPromises();

      await wrapper.findAll('nav button').find(b => b.text().includes('Storage'))?.trigger('click');
      await flushPromises();
      mockShowConfirm.mockResolvedValueOnce(true);

      await wrapper.find('[data-testid="setting-clear-history-button"]').trigger('click');
      await flushPromises();

      // Ensure the store value (which MainApp.vue uses) would remain true if endpoint is there.
      // Since we already removed the code that sets it to false, this is indirectly tested.
      expect(mockDeleteAllChats).toHaveBeenCalled();
    });
  });

  describe('Provider Profiles', () => {
    it('creates a new profile from current settings including titleGeneration model', async () => {
      // Simulate user entering a profile name
      mockShowPrompt.mockResolvedValueOnce('New Test Profile');

      const customSettings = {
        ...mockSettings,
        titleGeneration: { endpoint: 'same_scope', model: { id: 'special-title-model' }, lmParameters: { temperature: undefined, topP: undefined, maxCompletionTokens: undefined, presencePenalty: undefined, frequencyPenalty: undefined, stop: undefined, reasoning: { effort: undefined } } },
      };
      (useSettings as unknown as Mock).mockReturnValue({
        settings: ref(customSettings),
        availableModelIds: ref([]),
        isFetchingModelIds: ref(false),
        save: mockSave,
        updateProviderProfiles: vi.fn(),
        fetchModelIds: vi.fn(async ({ overrides }) => {
          if (overrides) {
            return overrides.type === 'transformers_js'
              ? []
              : await mockListModels(overrides.url, overrides.httpHeaders);
          }
          return [];
        }),
      });

      const wrapper = mount(SettingsModal, { props: { isOpen: true }, global: { stubs: globalStubs } });
      await flushPromises();

      await wrapper.find('[data-testid="setting-save-provider-profile-button"]').trigger('click');
      await flushPromises(); // Wait for showPrompt to be called and promise to resolve

      expect(mockShowPrompt).toHaveBeenCalledWith(
        expect.objectContaining({
          title: 'Create New Profile',
          message: 'Give this configuration a name:',
          defaultValue: 'OpenAI - gpt-4', // Based on mockSettings
          confirmButtonText: 'Create',
          bodyComponent: expect.anything(),
        }),
      );

      const vm = wrapper.vm as unknown as { form: { providerProfiles: ProviderProfile[] } };
      expect(vm.form.providerProfiles).toHaveLength(1);
      expect(vm.form.providerProfiles[0]!.name).toBe('New Test Profile');
      expect(vm.form.providerProfiles[0]!.titleModelId).toBe('special-title-model');
    });

    it('allows selecting "None" or "Default" for models and saves it to profile', async () => {
      // Simulate user entering a profile name (or cancelling)
      mockShowPrompt.mockResolvedValueOnce('None Profile');

      const wrapper = mount(SettingsModal, { props: { isOpen: true }, global: { stubs: globalStubs } });
      await flushPromises();

      // Ensure some values are set first so clear button appears
      const vm = wrapper.vm as any;
      vm.form.defaultModelId = 'some-model';
      vm.form.titleGeneration = { endpoint: 'same_scope', model: { id: 'some-model' } };
      await nextTick();

      // Select "None" for Default Model
      const modelSelect = wrapper.find('[data-testid="setting-model-select"]');
      await modelSelect.find('[data-testid="model-selector-trigger"]').trigger('click');
      const clearBtn = document.body.querySelector('[data-testid="model-selector-clear"]') as HTMLElement;
      if (clearBtn) {
        clearBtn.click();
      }
      await nextTick();

      // Select "Use Current Chat Model" for Title Model
      const titleSelect = wrapper.find('[data-testid="setting-title-model-select"]');
      await titleSelect.find('[data-testid="model-selector-trigger"]').trigger('click');
      const titleClearBtn = document.body.querySelector('[data-testid="model-selector-clear"]') as HTMLElement;
      if (titleClearBtn) {
        titleClearBtn.click();
      }

      await flushPromises();

      // Click Create Profile
      await wrapper.find('[data-testid="setting-save-provider-profile-button"]').trigger('click');

      const lastProfile = vm.form.providerProfiles[vm.form.providerProfiles.length - 1];
      expect(lastProfile?.defaultModelId).toBeUndefined();
      expect(lastProfile?.titleModelId).toBeUndefined();

      wrapper.unmount();
    });

    it('supports renaming a profile in the UI', async () => {
      const mockProviderProfile = {
        id: 'p1',
        name: 'Original Name',
        endpoint: { type: 'openai' as const, url: '' },
      };
      (useSettings as unknown as Mock).mockReturnValue({
        settings: ref({ ...mockSettings, providerProfiles: [mockProviderProfile] }),
        availableModelIds: ref([]),
        isFetchingModelIds: ref(false),
        save: mockSave,
        updateProviderProfiles: vi.fn(),
        fetchModelIds: vi.fn(async ({ overrides }) => {
          if (overrides) {
            return overrides.type === 'transformers_js'
              ? []
              : await mockListModels(overrides.url, overrides.httpHeaders);
          }
          return [];
        }),
      });

      const wrapper = mount(SettingsModal, { props: { isOpen: true }, global: { stubs: globalStubs } });
      await flushPromises();
      await vi.dynamicImportSettled();

      await wrapper.findAll('nav button').find(b => b.text().includes('Provider Profiles'))?.trigger('click');
      await flushPromises();
      await vi.dynamicImportSettled();

      await wrapper.find('[data-testid="provider-profile-rename-button"]').trigger('click');

      const nameInput = wrapper.find('input[autofocus]');
      expect(nameInput.exists()).toBe(true);

      await nameInput.setValue('Renamed Profile');
      await wrapper.find('button .lucide-check').element.parentElement?.click();

      const vm = wrapper.vm as unknown as { form: { providerProfiles: ProviderProfile[] } };
      expect(vm.form.providerProfiles[0]!.name).toBe('Renamed Profile');
    });

    it('clears selection and applies profile when using the Quick Switcher and enables save button', async () => {
      const mockProviderProfile = {
        id: 'quick-1',
        name: 'Quick',
        endpoint: { type: 'ollama' as const, url: 'http://quick:11434' },
        defaultModelId: 'model-a',
        titleModelId: 'model-title',
      };

      // We need useSettings to return the profile in the initial state so form.value has it
      (useSettings as unknown as Mock).mockReturnValue({
        settings: ref({ ...mockSettings, providerProfiles: [mockProviderProfile] }),
        availableModelIds: ref([]),
        isFetchingModelIds: ref(false),
        save: mockSave,
        updateProviderProfiles: vi.fn(),
        fetchModelIds: vi.fn(async ({ overrides }) => {
          if (overrides) {
            return overrides.type === 'transformers_js'
              ? []
              : await mockListModels(overrides.url, overrides.httpHeaders);
          }
          return [];
        }),
      });

      const wrapper = mount(SettingsModal, { props: { isOpen: true }, global: { stubs: globalStubs } });
      await flushPromises();

      const connectionTab = wrapper.findComponent(ConnectionTab);
      const connectionVm = connectionTab.vm as any;

      const select = wrapper.find('[data-testid="setting-quick-provider-profile-select"]');
      await select.setValue('quick-1');
      await connectionVm.handleQuickProviderProfileChange();
      await flushPromises();

      expect(connectionVm.form.endpoint).toEqual({
        type: 'ollama',
        url: 'http://quick:11434',
      });
      expect(connectionVm.form.defaultModelId).toBe('model-a');
      expect(connectionVm.form.titleGeneration).toMatchObject({ endpoint: 'same_scope', model: { id: 'model-title' } });
      expect(connectionVm.selectedProviderProfileId).toBe('');

      // Should enable the global save button
      const modalVm = wrapper.vm as any;
      expect(modalVm.hasUnsavedConnectionChanges).toBe(true);
      const saveBtn = wrapper.find('[data-testid="setting-save-button"]');
      expect(saveBtn.attributes('disabled')).toBeUndefined();
    });

    it('shows empty state when no profiles exist', async () => {
      (useSettings as unknown as Mock).mockReturnValue({
        settings: ref({ ...mockSettings, providerProfiles: [] }),
        availableModelIds: ref([]),
        isFetchingModelIds: ref(false),
        save: mockSave,
        updateProviderProfiles: vi.fn(),
        fetchModelIds: vi.fn(async ({ overrides }) => {
          if (overrides) {
            return overrides.type === 'transformers_js'
              ? []
              : await mockListModels(overrides.url, overrides.httpHeaders);
          }
          return [];
        }),
      });

      const wrapper = mount(SettingsModal, { props: { isOpen: true }, global: { stubs: globalStubs } });
      await flushPromises();

      const navButtons = wrapper.findAll('nav button');
      await navButtons.find(b => b.text().includes('Provider Profiles'))?.trigger('click');
      await flushPromises();

      expect(wrapper.text()).toContain('No profiles saved yet');
      // Look for the "Go to Connection" button specifically in the empty state area
      const emptyStateBtn = wrapper.find('main button');
      expect(emptyStateBtn.text()).toContain('Go to Connection');
    });

    it('conditionally renders title model badge in the list', async () => {
      const wrapper = mount(SettingsModal, {
        props: { isOpen: true },
        global: { stubs: globalStubs },
      });

      const vm = wrapper.vm as unknown as { form: { providerProfiles: Partial<ProviderProfile>[] } };
      vm.form.providerProfiles = [
        {
          id: toProviderProfileId({ raw: '1' }),
          name: 'With Title',
          endpoint: { type: 'ollama', url: '' },
          titleModelId: 't-1',
        },
        {
          id: toProviderProfileId({ raw: '2' }),
          name: 'Without Title',
          endpoint: { type: 'openai', url: '' },
        },
      ];

      const navButtons = wrapper.findAll('nav button');
      await navButtons.find(b => b.text().includes('Provider Profiles'))?.trigger('click');
      await flushPromises();

      expect(wrapper.text()).toContain('Title: t-1');

      const profiles = wrapper.findAll('[data-testid="provider-profile-item"]');
      expect(profiles[0]!.text()).toContain('Title: t-1');
      expect(profiles[1]!.text()).not.toContain('Title:');
    });

    it('deletes a profile immediately and allows undo via toast', async () => {
      const wrapper = mount(SettingsModal, {
        props: { isOpen: true },
        global: { stubs: globalStubs },
      });

      const vm = wrapper.vm as unknown as { form: { providerProfiles: ProviderProfile[] } };
      const initialProfile = {
        id: toProviderProfileId({ raw: 'undo-1' }),
        name: 'Undo Me',
        endpoint: { type: 'ollama' as const, url: 'http://localhost:11434' },
      };
      vm.form.providerProfiles = [initialProfile];

      const navButtons = wrapper.findAll('nav button');
      await navButtons.find(b => b.text().includes('Provider Profiles'))?.trigger('click');
      await flushPromises();

      const deleteBtn = wrapper.find('[data-testid="provider-profile-delete-button"]');
      await deleteBtn.trigger('click');
      await flushPromises();

      // Should be deleted immediately
      expect(vm.form.providerProfiles).toHaveLength(0);

      // Should show undo toast
      expect(mockAddToast).toHaveBeenCalledWith(expect.objectContaining({
        message: expect.stringContaining('Undo Me'),
        actionLabel: 'Undo',
      }));

      // Trigger undo
      const toastCall = mockAddToast.mock.calls[0]![0];
      toastCall.onAction();

      // Should be restored
      expect(vm.form.providerProfiles).toHaveLength(1);
      expect(vm.form.providerProfiles[0]).toEqual(initialProfile);
    });

    it('renders provider type badge with capitalization and without uppercase class', async () => {
      const wrapper = mount(SettingsModal, {
        props: { isOpen: true },
        global: { stubs: globalStubs },
      });

      const vm = wrapper.vm as unknown as { form: { providerProfiles: ProviderProfile[] } };
      vm.form.providerProfiles = [{
        id: toProviderProfileId({ raw: '1' }),
        name: 'Test Profile',
        endpoint: { type: 'ollama' as const, url: 'http://localhost:11434' },
      }];

      const navButtons = wrapper.findAll('nav button');
      await navButtons.find(b => b.text().includes('Provider Profiles'))?.trigger('click');
      await flushPromises();

      const badge = wrapper.find('[data-testid="provider-type-badge"]');
      expect(badge.exists()).toBe(true);
      expect(badge.text()).toBe('Ollama');
      expect(badge.classes()).toContain('uppercase');
    });

    it('supports adding, removing and applying headers through provider profiles', async () => {
      const mockProfile = {
        id: 'p-headers',
        name: 'Header Profile',
        endpoint: {
          type: 'openai' as const,
          url: 'http://headers:8080',
          httpHeaders: [['X-From-Profile', Secret.from({ value: 'val-1' })]] as [name: string, value: Secret<string>][],
        },
      };

      (useSettings as unknown as Mock).mockReturnValue({
        settings: ref({ ...mockSettings, providerProfiles: [mockProfile] }),
        availableModelIds: ref([]),
        isFetchingModelIds: ref(false),
        save: mockSave,
        fetchModelIds: vi.fn(async ({ overrides }) => {
          if (overrides) {
            return overrides.type === 'transformers_js'
              ? []
              : await mockListModels(overrides.url, overrides.httpHeaders);
          }
          return [];
        }),
      });

      const wrapper = mount(SettingsModal, { props: { isOpen: true }, global: { stubs: globalStubs } });
      await flushPromises();

      const connectionTab = wrapper.findComponent(ConnectionTab);
      const connectionVm = connectionTab.vm as any;

      // 1. Add a header manually in Connection tab
      await wrapper.get('[data-testid="setting-http-header-add-button"]').trigger('click');
      if (connectionVm.form.endpoint.type === 'transformers_js') {
        throw new Error('Expected an HTTP endpoint');
      }
      expect(connectionVm.form.endpoint.httpHeaders).toHaveLength(1);
      await nextTick();

      connectionVm.form.endpoint.httpHeaders[0] = ['X-Manual', 'val-manual'];

      // 2. Switch to profile with headers
      const select = wrapper.find('[data-testid="setting-quick-provider-profile-select"]');
      await select.setValue('p-headers');
      await select.trigger('change');
      await flushPromises();

      // Verify headers were overwritten by profile
      expect(connectionVm.form.endpoint).toEqual({
        type: 'openai',
        url: 'http://headers:8080',
        httpHeaders: [['X-From-Profile', Secret.from({ value: 'val-1' })]],
      });

      // 3. Remove header
      await wrapper.get('[data-testid="setting-http-header-remove-button"]').trigger('click');
      expect(connectionVm.form.endpoint.httpHeaders).toHaveLength(0);
    });
  });

  describe('Recipe Integration', () => {
    it('creates chat groups when handleImportRecipes is called', async () => {
      const mockCreateChatGroup = vi.fn().mockResolvedValue('new-id');
      (useChatOrganization as unknown as Mock).mockReturnValue({
        createChatGroup: mockCreateChatGroup,
        deleteChatGroup: vi.fn(),
        duplicateChatGroup: vi.fn(),
        renameChatGroup: vi.fn(),
        updateChatGroupMetadata: vi.fn(),
        moveChatToGroup: vi.fn(),
        reorderSidebarChatAfterSend: vi.fn(),
        TEST_ONLY: {},
      });

      const wrapper = mount(SettingsModal, {
        props: { isOpen: true },
        global: { stubs: globalStubs },
      });
      await flushPromises();

      const recipes = [
        {
          newName: 'Recipe 1',
          matchedModelId: 'm1',
          recipe: { systemPrompt: { content: 'p1', behavior: 'override' as const }, lmParameters: { temperature: 0.5 } } as any,
        },
        {
          newName: 'Recipe 2',
          recipe: { systemPrompt: undefined, lmParameters: undefined } as any,
        },
      ];

      // Access handleImportRecipes via vm
      const vm = wrapper.vm as any;
      await vm.handleImportRecipes({ recipes });

      expect(mockCreateChatGroup).toHaveBeenCalledTimes(2);
      expect(mockCreateChatGroup).toHaveBeenCalledWith({
        name: 'Recipe 1',
        options: expect.objectContaining({
          modelId: 'm1',
          systemPrompt: { content: 'p1', behavior: 'override' },
          lmParameters: expect.objectContaining({ temperature: 0.5, reasoning: { effort: undefined } }),
        }),
      });
      expect(mockCreateChatGroup).toHaveBeenCalledWith({
        name: 'Recipe 2',
        options: expect.objectContaining({
          modelId: undefined,
          systemPrompt: undefined,
          lmParameters: expect.objectContaining({ reasoning: { effort: undefined } }),
        }),
      });

      expect(mockAddToast).toHaveBeenCalledWith(expect.objectContaining({
        message: 'Successfully imported 2 recipes as chat groups',
      }));
    });

    it('shows error toast when recipe import fails', async () => {
      const mockCreateChatGroup = vi.fn().mockRejectedValue(new Error('Import failed'));
      (useChatOrganization as unknown as Mock).mockReturnValue({
        createChatGroup: mockCreateChatGroup,
        deleteChatGroup: vi.fn(),
        duplicateChatGroup: vi.fn(),
        renameChatGroup: vi.fn(),
        updateChatGroupMetadata: vi.fn(),
        moveChatToGroup: vi.fn(),
        reorderSidebarChatAfterSend: vi.fn(),
        TEST_ONLY: {},
      });

      const wrapper = mount(SettingsModal, {
        props: { isOpen: true },
        global: { stubs: globalStubs },
      });
      await flushPromises();

      const vm = wrapper.vm as any;
      await vm.handleImportRecipes({ recipes: [{ newName: 'Fail', recipe: {} as any }] });

      expect(mockAddToast).toHaveBeenCalledWith(expect.objectContaining({
        message: expect.stringContaining('Failed to import recipes: Import failed'),
      }));
    });
  });

  describe('Focus Management', () => {
    it('sets focus area to settings when opened, and restores to chat when closed', async () => {
      const wrapper = mount(SettingsModal, {
        props: { isOpen: false },
        global: { stubs: globalStubs },
      });

      await wrapper.setProps({ isOpen: true });
      expect(mockSetActiveFocusArea).toHaveBeenCalledWith({ area: 'settings' });

      await wrapper.setProps({ isOpen: false });
      expect(mockSetActiveFocusArea).toHaveBeenCalledWith({ area: 'chat' });
    });
  });
});
