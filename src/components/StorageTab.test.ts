import { describe, it, expect, vi, beforeEach } from 'vitest';
import { mount, flushPromises } from '@vue/test-utils';
import { ref, nextTick, reactive } from 'vue';
import StorageTab from './StorageTab.vue';
import SettingsModal from './SettingsModal.vue';
import { useSettings } from '@/composables/useSettings';
import { storageService } from '@/storage/service';
import { DEFAULT_SETTINGS, type ProviderProfile, type Settings } from '@/01-models/types';
import { clonePlainData } from '@/utils/clone-plain-data';
import { useRouter, useRoute } from 'vue-router';
import { ensureAllStringsForTest } from '@/strings/utils.test-support';

// --- Mocks ---

const exportUrlMocks = vi.hoisted(() => ({
  getExportURL: vi.fn(),
}));

vi.mock('@/features/import-export/url-logic', () => ({
  urlImportExportLogic: {
    getExportURL: exportUrlMocks.getExportURL,
  },
}));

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

const mockSave = vi.fn();
const mockUpdateProviderProfiles = vi.fn();

vi.mock('../composables/useSettings', () => ({
  useSettings: vi.fn(() => ({
    settings: ref<Settings>({ ...DEFAULT_SETTINGS, storageType: 'local', endpoint: { type: 'openai', url: '' } }),
    mounts: [],
    availableModelIds: ref(['model-a', 'model-b']),
    isFetchingModelIds: ref(false),
    save: mockSave,
    updateProviderProfiles: mockUpdateProviderProfiles,
    fetchModelIds: vi.fn().mockResolvedValue([]),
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

vi.mock('vue-router', async importOriginal => ({
  ...await importOriginal<typeof import('vue-router')>(),
  useRouter: vi.fn(),
  useRoute: vi.fn(),
}));

vi.mock('../composables/useSampleChat', () => ({
  useSampleChat: vi.fn(),
}));

const mockShowConfirm = vi.fn();
vi.mock('../composables/useConfirm', () => ({
  useConfirm: vi.fn(() => ({
    showConfirm: mockShowConfirm,
  })),
}));

vi.mock('../composables/usePrompt', () => ({
  usePrompt: vi.fn(() => ({
    showPrompt: vi.fn(),
  })),
}));

vi.mock('../composables/useToast', () => ({
  useToast: vi.fn(() => ({
    addToast: vi.fn(),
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
    notify: vi.fn(),
  },
}));

// --- Test Constants & Helpers ---
async function wait() {
  await new Promise(r => setTimeout(r, 100));
  await nextTick();
}

const mockSettings: Settings = {
  ...DEFAULT_SETTINGS,
  endpoint: {
    type: 'openai',
    url: 'http://localhost:1234/v1',
  },
  defaultModelId: 'gpt-4',
  titleGeneration: { endpoint: 'same_scope', model: 'same_scope', lmParameters: { temperature: undefined, topP: undefined, maxCompletionTokens: undefined, presencePenalty: undefined, frequencyPenalty: undefined, stop: undefined, reasoning: { effort: undefined } } },
  storageType: 'local',
  mounts: [],
  providerProfiles: [] as ProviderProfile[],
};

const globalStubs = {
  ActivityIcon: true,
  RefreshCwIcon: true,
  Loader2Icon: true,
  GlobeIcon: true,
  BookmarkPlusIcon: true,
  DatabaseIcon: true,
  CpuIcon: true,
  BotIcon: true,
  CheckIcon: true,
  PencilIcon: true,
  TargetIcon: true,
  TrashIcon: true,
  Trash2Icon: true,
  XIcon: true,
  CheckCircle2Icon: true,
  SaveIcon: true,
  TypeIcon: true,
  FlaskConicalIcon: true,
  AlertTriangleIcon: true,
  ShieldCheckIcon: true,
  Logo: true,
  ImportExportModal: true,
  ChefHatIcon: true,
  DownloadIcon: true,
  GithubIcon: true,
  ExternalLinkIcon: true,
  PlusIcon: true,
  InfoIcon: true,
  FileArchiveIcon: true,
  HardDriveIcon: true,
  GhostIcon: true,
  MessageSquareQuoteIcon: true,
  'router-link': true,
};

const globalMocks = {
  stubs: globalStubs,
};

describe('StorageTab.vue Tests', () => {
  beforeEach(async () => {
    await ensureAllStringsForTest({ locale: 'en' });
  });

  const currentRoute = reactive({ path: '/', params: {} as any, query: {} as any });
  const mockPush = vi.fn((p) => {
    if (typeof p === 'string') {
      currentRoute.path = p;
      const segments = p.split('/');
      currentRoute.params.tab = segments[segments.length - 1];
    } else if (p && typeof p === 'object' && 'query' in p) {
      currentRoute.query = { ...currentRoute.query, ...p.query };
    }
  });

  beforeEach(() => {
    exportUrlMocks.getExportURL.mockReset();
    exportUrlMocks.getExportURL.mockResolvedValue('https://example.com/#/?data-zip=abc');
    vi.clearAllMocks();
    vi.stubGlobal('isSecureContext', true);

    currentRoute.path = '/';
    currentRoute.params = {};
    currentRoute.query = {};

    (useRouter as any).mockReturnValue({
      push: mockPush,
      replace: vi.fn(),
      currentRoute: ref(currentRoute),
    });
    (useRoute as any).mockReturnValue(currentRoute);

    const mockFileHandle = {
      createWritable: vi.fn().mockResolvedValue({}),
    };
    const mockDirectoryHandle = {
      getFileHandle: vi.fn().mockResolvedValue(mockFileHandle),
      removeEntry: vi.fn().mockResolvedValue(undefined),
    };
    vi.stubGlobal('navigator', {
      storage: {
        getDirectory: vi.fn().mockResolvedValue(mockDirectoryHandle),
        persist: vi.fn().mockResolvedValue(true),
        persisted: vi.fn().mockResolvedValue(false),
      },
    });

    vi.mocked(storageService.getCurrentType).mockReturnValue('local');

    mockSave.mockImplementation(async ({ patch }) => {
      const currentType = storageService.getCurrentType();
      if (patch.storageType && patch.storageType !== currentType) {
        await storageService.switchProvider(patch.storageType);
      }
    });

    vi.mocked(useSettings).mockReturnValue({
      settings: ref<Settings>(clonePlainData({ value: mockSettings })),
      availableModelIds: ref([]),
      isFetchingModelIds: ref(false),
      save: mockSave,
      updateProviderProfiles: vi.fn(),
      fetchModelIds: vi.fn().mockResolvedValue([]),
    } as any);
  });

  describe('Storage Management & OPFS', () => {
    it('successfully triggers migration when switching to OPFS', async () => {
      vi.mocked(storageService.getCurrentType).mockReturnValue('local');

      const mockFileHandle = { createWritable: vi.fn().mockResolvedValue({}) };
      const mockDirectoryHandle = {
        getFileHandle: vi.fn().mockResolvedValue(mockFileHandle),
        removeEntry: vi.fn().mockResolvedValue(undefined),
      };
      vi.stubGlobal('navigator', {
        storage: { getDirectory: vi.fn().mockResolvedValue(mockDirectoryHandle) },
      });

      // Ensure useSettings.save will call switchProvider
      vi.mocked(useSettings).mockReturnValue({
        settings: ref({ ...mockSettings, storageType: 'local' }),
        mounts: [],
        availableModelIds: ref([]),
        isFetchingModelIds: ref(false),
        save: mockSave,
        updateProviderProfiles: vi.fn(),
        fetchModelIds: vi.fn().mockResolvedValue([]),
      } as any);

      const wrapper = mount(SettingsModal, {
        props: { isOpen: true },
        global: globalMocks,
      });
      await wait();

      // Trigger hasChanges by changing URL to enable Save
      await wrapper.find('input[data-testid="setting-url-input"]').setValue('http://example.com');
      await wait();

      await wrapper.find('[data-testid="tab-storage"]').trigger('click');
      await flushPromises();
      await vi.dynamicImportSettled();
      await wait();

      mockShowConfirm.mockResolvedValue(true);

      await wrapper.find('[data-testid="storage-opfs"]').trigger('click');
      await flushPromises();
      await wait();

      expect(storageService.switchProvider).toHaveBeenCalledWith('opfs');
    }, 15_000);

    it('warns about attachment loss when switching from OPFS to Local', async () => {
      vi.mocked(storageService.getCurrentType).mockReturnValue('opfs');
      vi.mocked(storageService.hasAttachments).mockResolvedValue(true);

      const settingsAsOpfs = { ...mockSettings, storageType: 'opfs' as const };
      vi.mocked(useSettings).mockReturnValue({
        settings: ref(settingsAsOpfs),
        availableModelIds: ref([]),
        isFetchingModelIds: ref(false),
        save: mockSave,
        updateProviderProfiles: vi.fn(),
        fetchModelIds: vi.fn().mockResolvedValue([]),
      } as any);

      const wrapper = mount(SettingsModal, {
        props: { isOpen: true },
        global: globalMocks,
      });
      await wait();

      await wrapper.find('[data-testid="tab-storage"]').trigger('click');
      await flushPromises();
      await vi.dynamicImportSettled();
      await nextTick();

      mockShowConfirm.mockResolvedValueOnce(false); // Cancel migration warning
      await wrapper.find('[data-testid="storage-local"]').trigger('click');
      await flushPromises();

      expect(mockShowConfirm).toHaveBeenCalledWith(expect.objectContaining({
        title: 'Attachments will be inaccessible',
      }));
    });

    it('disables OPFS option if environment is not secure', async () => {
      // Mock failure of getDirectory which would happen in insecure contexts or certain environments
      vi.stubGlobal('navigator', {
        storage: {
          getDirectory: vi.fn().mockRejectedValue(new Error('Security Error')),
        },
      });

      const wrapper = mount(SettingsModal, {
        props: { isOpen: true },
        global: globalMocks,
      });
      await flushPromises();
      await vi.dynamicImportSettled();
      await wrapper.find('[data-testid="tab-storage"]').trigger('click');
      await flushPromises();
      await vi.dynamicImportSettled();
      await nextTick();

      const opfsBtn = wrapper.find('[data-testid="storage-opfs"]');
      expect(opfsBtn.attributes('disabled')).toBeDefined();
    });

    it('shows and handles Data Durability persistence request', async () => {
      const persistMock = vi.fn().mockResolvedValue(true);
      const persistedMock = vi.fn().mockResolvedValue(false);
      vi.stubGlobal('navigator', {
        storage: {
          persist: persistMock,
          persisted: persistedMock,
          getDirectory: vi.fn(),
        },
      });

      const wrapper = mount(SettingsModal, {
        props: { isOpen: true },
        global: globalMocks,
      });
      await flushPromises();
      await vi.dynamicImportSettled();

      // Navigate to Storage tab
      await wrapper.find('[data-testid="tab-storage"]').trigger('click');
      await flushPromises();
      await vi.dynamicImportSettled();
      await nextTick();

      // Should show "Best Effort" badge initially (after persisted check)
      expect(wrapper.text()).toContain('Best Effort');

      const enableBtn = wrapper.find('[data-testid="setting-enable-persistence-button"]');
      expect(enableBtn.exists()).toBe(true);

      await enableBtn.trigger('click');
      await flushPromises();

      expect(persistMock).toHaveBeenCalled();
      // After clicking enable and mock resolving to true, it should show "Active" and "Protected"
      expect(wrapper.text()).toContain('Active');
      expect(wrapper.text()).toContain('Protected');
      expect(wrapper.find('[data-testid="setting-enable-persistence-button"]').exists()).toBe(false);
    });
  });

  describe('Direct StorageTab.vue tests', () => {
    it('renders storage providers and highlights active one', async () => {
      const wrapper = mount(StorageTab, {
        props: { storageType: 'local' },
        mounts: [],
        global: globalMocks,
      });
      await flushPromises();
      await vi.dynamicImportSettled();

      const localBtn = wrapper.find('[data-testid="storage-local"]');
      const opfsBtn = wrapper.find('[data-testid="storage-opfs"]');
      const memoryBtn = wrapper.find('[data-testid="storage-memory"]');

      expect(localBtn.classes()).toContain('border-blue-500');
      expect(opfsBtn.classes()).not.toContain('border-blue-500');
      expect(memoryBtn.exists()).toBe(true);
    });

    it('highlights ephemeral provider when active', async () => {
      const wrapper = mount(StorageTab, {
        props: { storageType: 'memory' },
        global: globalMocks,
      });
      await flushPromises();
      await vi.dynamicImportSettled();

      const memoryBtn = wrapper.find('[data-testid="storage-memory"]');
      expect(memoryBtn.classes()).toContain('border-purple-500');
    });

    it.each(['opfs', 'local'] as const)('emits the actual provider %s after migration confirmation', async (actualType) => {
      mockShowConfirm.mockResolvedValue(true);
      mockSave.mockImplementationOnce(async () => {
        vi.mocked(storageService.getCurrentType).mockReturnValue(actualType);
      });
      const wrapper = mount(StorageTab, {
        props: { storageType: 'local' },
        mounts: [],
        global: globalMocks,
      });
      await flushPromises();
      await vi.dynamicImportSettled();

      await wrapper.find('[data-testid="storage-opfs"]').trigger('click');
      await flushPromises();

      expect(mockShowConfirm).toHaveBeenCalledWith(expect.objectContaining({
        title: 'Confirm Storage Switch',
      }));
      expect(wrapper.emitted('update:storageType')?.[0]).toEqual([actualType]);
    });

    it('passes chat history exclusion for Share via URL and disables it after excluding chats', async () => {
      Object.defineProperty(navigator, 'clipboard', {
        configurable: true,
        value: { writeText: vi.fn() },
      });
      const wrapper = mount(StorageTab, {
        props: { storageType: 'local' },
        global: globalMocks,
      });
      await flushPromises();
      await vi.dynamicImportSettled();

      const history = wrapper.find('[data-testid="setting-exclude-chat-history-checkbox"]');
      await history.setValue(true);
      await wrapper.find('[data-testid="setting-copy-export-url-button"]').trigger('click');
      await flushPromises();

      expect(exportUrlMocks.getExportURL).toHaveBeenCalledWith({
        exclude: ['chat_history'],
        baseUrl: window.location.href,
      });

      const chats = wrapper.find('[data-testid="setting-exclude-chats-checkbox"]');
      await chats.setValue(true);
      await nextTick();
      expect((history.element as HTMLInputElement).checked).toBe(false);
      expect(history.attributes('disabled')).toBeDefined();
    });

    it('triggers clear all history and emits close', async () => {
      mockShowConfirm.mockResolvedValue(true);
      const wrapper = mount(StorageTab, {
        props: { storageType: 'local' },
        mounts: [],
        global: globalMocks,
      });
      await flushPromises();
      await vi.dynamicImportSettled();

      await wrapper.find('[data-testid="setting-clear-history-button"]').trigger('click');
      await flushPromises();

      expect(mockShowConfirm).toHaveBeenCalledWith(expect.objectContaining({
        title: 'Clear History',
      }));
      expect(wrapper.emitted('close')).toBeTruthy();
      expect(mockPush).toHaveBeenCalledWith('/');
    });
  });

  describe('SettingsModal OPFS and Error Handling (Moved)', () => {
    it('should disable OPFS option if navigator.storage is undefined', async () => {
      vi.stubGlobal('navigator', {});
      vi.stubGlobal('isSecureContext', true);

      const wrapper = mount(SettingsModal, {
        props: { isOpen: true },
        global: globalMocks,
      });
      await flushPromises();
      await vi.dynamicImportSettled();

      const tabs = wrapper.findAll('button');
      const storageTab = tabs.find(b => b.text().toLowerCase().includes('storage'));
      if (storageTab) {
        await storageTab.trigger('click');
      }
      await flushPromises();
      await vi.dynamicImportSettled();

      const opfsOption = wrapper.find('[data-testid="storage-opfs"]');
      expect(opfsOption.classes()).toContain('cursor-not-allowed');
      expect(opfsOption.text()).toContain('Unsupported');
    });

    it('should disable OPFS option if not in secure context', async () => {
      vi.stubGlobal('navigator', {
        storage: {
          getDirectory: vi.fn().mockRejectedValue(new Error('Security Error')),
        },
      });

      const wrapper = mount(SettingsModal, {
        props: { isOpen: true },
        global: globalMocks,
      });
      await flushPromises();
      await vi.dynamicImportSettled();

      const tabs = wrapper.findAll('button');
      const storageTab = tabs.find(b => b.text().toLowerCase().includes('storage'));
      if (storageTab) {
        await storageTab.trigger('click');
      }
      await flushPromises();
      await vi.dynamicImportSettled();

      const opfsOption = wrapper.find('[data-testid="storage-opfs"]');
      expect(opfsOption.classes()).toContain('cursor-not-allowed');
      expect(opfsOption.text()).toContain('Unsupported');
    });

    it('should enable OPFS option if supported and secure', async () => {
      const mockFileHandle = {
        createWritable: vi.fn().mockResolvedValue({}),
      };
      const mockDirectoryHandle = {
        getFileHandle: vi.fn().mockResolvedValue(mockFileHandle),
        removeEntry: vi.fn().mockResolvedValue(undefined),
      };
      vi.stubGlobal('navigator', {
        storage: {
          getDirectory: vi.fn().mockResolvedValue(mockDirectoryHandle),
        },
      });
      vi.stubGlobal('isSecureContext', true);

      const wrapper = mount(SettingsModal, {
        props: { isOpen: true },
        global: globalMocks,
      });
      await flushPromises();
      await vi.dynamicImportSettled();

      await wrapper.find('[data-testid="tab-storage"]').trigger('click');
      await flushPromises();
      await vi.dynamicImportSettled();
      await wait();

      const opfsOption = wrapper.get('[data-testid="storage-opfs"]');
      expect(opfsOption.classes()).not.toContain('cursor-not-allowed');
      expect(opfsOption.text()).not.toContain('Unsupported');
    });

    it('should show error dialog if save/migration fails', async () => {
      vi.stubGlobal('isSecureContext', true);
      const mockDirectoryHandle = {
        getFileHandle: vi.fn().mockResolvedValue({
          createWritable: vi.fn().mockResolvedValue({}),
        }),
        removeEntry: vi.fn().mockResolvedValue(undefined),
      };
      vi.stubGlobal('navigator', { storage: { getDirectory: vi.fn().mockResolvedValue(mockDirectoryHandle) } });
      const error = new Error('Migration Security Error');
      const mockSaveFail = vi.fn().mockRejectedValue(error);

      vi.mocked(useSettings).mockReturnValue({
        settings: ref<Settings>({ ...DEFAULT_SETTINGS, storageType: 'local', endpoint: { type: 'openai', url: '' } }),
        save: mockSaveFail,
        updateExperimental: vi.fn(),
        captureExperimentalStorage: () => () => true,
        updateExperimentalForStorage: vi.fn(),
        updateProviderProfiles: vi.fn(),
        initialized: { value: true } as any,
        isOnboardingDismissed: { value: true } as any,
        onboardingDraft: { value: null } as any,
        availableModelIds: { value: [] } as any,
        isFetchingModelIds: ref(false),
        globalSearchScope: { value: 'title_only' } as any,
        globalSearchRoleFilter: { value: 'all' } as any,
        searchPreviewMode: { value: 'always' } as any,
        searchContextSize: { value: 2 } as any,
        init: vi.fn(),
        fetchModelIds: vi.fn().mockResolvedValue([]),
        updateGlobalModel: vi.fn(),
        updateGlobalReasoningEffort: vi.fn<ReturnType<typeof useSettings>['updateGlobalReasoningEffort']>(),
        commitGlobalModelConnection: vi.fn<ReturnType<typeof useSettings>['commitGlobalModelConnection']>().mockResolvedValue('applied'),
        updateGlobalEndpoint: vi.fn(),
        updateGlobalModelAndEndpoint: vi.fn().mockResolvedValue('applied'),
        captureModelLaunchDefaults: vi.fn<ReturnType<typeof useSettings>['captureModelLaunchDefaults']>(),
        initializeModelLaunchDefaults: vi.fn<ReturnType<typeof useSettings>['initializeModelLaunchDefaults']>(),
        promoteTemporaryModelDefault: vi.fn(),
        captureGlobalModelBinding: vi.fn<ReturnType<typeof useSettings>['captureGlobalModelBinding']>(),
        promoteGlobalModelBinding: vi.fn<ReturnType<typeof useSettings>['promoteGlobalModelBinding']>(),
        synchronizeModelBindingSettings: vi.fn<ReturnType<typeof useSettings>['synchronizeModelBindingSettings']>(),
        deferModelRefresh: vi.fn(),
        resumeModelRefresh: vi.fn(),
        updateSystemPrompt: vi.fn(),
        updateStorageType: vi.fn(),
        setIsOnboardingDismissed: vi.fn(),
        setOnboardingDraft: vi.fn(),
        setHeavyContentAlertDismissed: vi.fn(),
        setFakeLmDebugModeStatus: vi.fn(),
        setLocale: vi.fn(),
        setGlobalSearchScope: vi.fn(),
        setGlobalSearchRoleFilter: vi.fn(),
        setSearchPreviewMode: vi.fn(),
        setSearchContextSize: vi.fn(),
        TEST_ONLY: {
          __testOnlyReset: vi.fn(),
          __testOnlySetSettings: vi.fn(),
        },
      });

      const wrapper = mount(SettingsModal, {
        props: { isOpen: true },
        global: globalMocks,
      });
      await flushPromises();

      // Simulate a change to enable save button
      (wrapper.vm as any).form.endpoint = { type: 'openai', url: 'http://new-url' };
      await wrapper.vm.$nextTick();

      const saveButton = wrapper.find('[data-testid="setting-save-button"]');
      await saveButton.trigger('click');

      expect(mockSaveFail).toHaveBeenCalled();
      await vi.waitFor(() => {
        expect(mockShowConfirm).toHaveBeenCalledWith(expect.objectContaining({
          title: 'Save Failed',
          message: expect.stringContaining('Migration Security Error'),
        }));
      });
    });
  });
});
