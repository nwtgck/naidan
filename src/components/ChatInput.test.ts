import { autoTitleScheduler } from '@/composables/chat/global/auto-title-runtime';
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { ensureAllStringsForTest } from '@/strings/utils.test-support';
import { mount, flushPromises } from '@vue/test-utils';
import ChatInput from './ChatInput.vue';
import ReasoningSettings from './ReasoningSettings.vue';
import { computed, nextTick, ref } from 'vue';
import { toVolumeId, toChatId, type ChatId } from '@/01-models/ids';
import { EMPTY_LM_PARAMETERS, type Mount, type Volume } from '@/01-models/types';
import { storageService } from '@/storage/service';
import { listLazyVolumeStates, publishLazyVolumeState, removeLazyVolumeState } from '@/storage/service/lazy-volume-state';
import type { ChatTextSubmissionAction } from '@/logic/chat-text-submission';
import type { AppInteraction } from '@/composables/useAppPresentation';

beforeEach(async () => {
  mockOpenModelDropdown.mockClear();
  await ensureAllStringsForTest({ locale: 'en' });
});

const { mockRouter, mockScheduleUnusedEmptyVolumeCleanup, mockRemoveMount, mockAddMount, mockEnableToolForChat } = vi.hoisted(() => ({
  mockRouter: {
    currentRoute: { value: { query: {} as Record<string, string> } },
    replace: vi.fn(),
    push: vi.fn(),
  },
  mockScheduleUnusedEmptyVolumeCleanup: vi.fn(),
  mockRemoveMount: vi.fn(),
  mockAddMount: vi.fn(),
  mockEnableToolForChat: vi.fn(),
}));
const mockMountsByChat = new Map<ChatId, Mount[]>();

afterEach(() => {
  for (const state of listLazyVolumeStates()) {
    removeLazyVolumeState({ volumeId: state.volume.id });
  }
});

// Mock Lucide icons
vi.mock('lucide-vue-next', () => ({
  BrainIcon: { template: '<span>Brain</span>' },
  SquareIcon: { template: '<span>Square</span>' },
  Minimize2Icon: { template: '<span>Minimize2</span>' },
  Maximize2Icon: { template: '<span>Maximize2</span>' },
  SendIcon: { template: '<span>Send</span>' },
  XIcon: { template: '<span>X</span>' },
  ImageIcon: { template: '<span>Image</span>' },
  ChevronDownIcon: { template: '<span>ChevronDown</span>' },
  ChevronUpIcon: { template: '<span>ChevronUp</span>' },
  Edit2Icon: { template: '<span>Edit2</span>' },
  FileEditIcon: { template: '<span>FileEdit</span>' },
  PlusIcon: { template: '<span>Plus</span>' },
  FolderIcon: { template: '<span>Folder</span>' },
  FilesIcon: { template: '<span>Files</span>' },
  FolderSymlinkIcon: { template: '<span>FolderSymlink</span>' },
  FolderDownIcon: { template: '<span>FolderDown</span>' },
  InfoIcon: { template: '<span>Info</span>' },
  Loader2Icon: { template: '<span>Loader2</span>' },
  LockIcon: { template: '<span>Lock</span>' },
  UnlockIcon: { template: '<span>Unlock</span>' },
  SearchIcon: { template: '<span>Search</span>' },
  ReplaceIcon: { template: '<span>Replace</span>' },
  Undo2Icon: { template: '<span>Undo2</span>' },
  Redo2Icon: { template: '<span>Redo2</span>' },
  Trash2Icon: { template: '<span>Trash2</span>' },
  CopyIcon: { template: '<span>Copy</span>' },
  ArrowDownIcon: { template: '<span>ArrowDown</span>' },
  ArrowUpIcon: { template: '<span>ArrowUp</span>' },
  TypeIcon: { template: '<span>Type</span>' },
  HashIcon: { template: '<span>Hash</span>' },
  PencilLineIcon: { template: '<span>PencilLine</span>' },
  MousePointer2Icon: { template: '<span>MousePointer2</span>' },
  LayersIcon: { template: '<span>Layers</span>' },
  CheckIcon: { template: '<span>Check</span>' },
  WrapTextIcon: { template: '<span>WrapText</span>' },
  BarChart2Icon: { template: '<span>BarChart2</span>' },
  AlignLeftIcon: { template: '<span>AlignLeft</span>' },
  FilePlusIcon: { template: '<span>FilePlus</span>' },
}));

// Mock child components
const mockOpenModelDropdown = vi.hoisted(() => vi.fn());
vi.mock('./ModelSelector.vue', () => ({ default: { name: 'ModelSelector', methods: { openDropdown: mockOpenModelDropdown }, template: '<div><slot name="trigger-detail" /><slot name="settings" /></div>' } }));
vi.mock('../features/tools/components/ChatToolsMenu.vue', () => ({ default: { name: 'ChatToolsMenu', template: '<div></div>' } }));

const mockOpenFileExplorer = vi.fn();
const mockAddToast = vi.fn();
const mockEnsureChatTmpDirectory = vi.fn();
const mockGetChatTmpDirectory = vi.fn();
const mockGetNaidanSysfsAccessScope = vi.fn();

const mockSettings = ref<any>({ storageType: 'opfs', mounts: [] });
const mockAppInteraction = ref<AppInteraction>('enabled');
vi.mock('../composables/useSettings', () => ({
  useSettings: () => ({
    settings: mockSettings,
  }),
}));

vi.mock('@/composables/useAppPresentation', () => ({
  isAppInteractionEnabled: ({ interaction }: { interaction: string }) => interaction === 'enabled',
  useAppPresentation: () => ({
    appInteraction: mockAppInteraction,
  }),
}));

// Mock new composables and services
vi.mock('../features/tools/composables/useChatTools', () => ({
  setToolEnabledForChat: mockEnableToolForChat,
  useChatTools: () => ({
    setToolEnabled: vi.fn(),
  }),
}));
vi.mock('../features/tools/composables/useChatWeshPreferences', () => ({
  useChatWeshPreferences: () => ({
    getNaidanSysfsAccessScope: mockGetNaidanSysfsAccessScope,
  }),
}));
vi.mock('@/features/tools/wesh/chat-workspace', () => ({
  scheduleUnusedEmptyVolumeCleanup: mockScheduleUnusedEmptyVolumeCleanup,
}));
vi.mock('../composables/useToast', () => ({
  useToast: () => ({
    addToast: mockAddToast,
  }),
}));
vi.mock('../composables/useConfirm', () => ({
  useConfirm: () => ({
    showConfirm: vi.fn().mockResolvedValue(true),
  }),
}));
vi.mock('../features/file-explorer/composables/useFileExplorerModal', () => ({
  useFileExplorerModal: () => ({
    openFileExplorer: mockOpenFileExplorer,
  }),
}));
vi.mock('../storage/service', () => ({
  storageService: {
    getVolume: vi.fn(),
    loadChatMeta: vi.fn(),
    createVolumeFromFiles: vi.fn(),
    registerLazyVolume: vi.fn(),
    resolveVolumeAccess: vi.fn(),
    pauseLazyVolumeCopy: vi.fn(),
    retryLazyVolumeCopy: vi.fn(),
    createVolume: vi.fn(),
    getVolumeDirectoryHandle: vi.fn(),
    getFile: vi.fn().mockResolvedValue(new Blob([])),
    listVolumes: vi.fn(),
    deleteVolume: vi.fn(),
  },
}));
vi.mock('../utils/opfs-detection', () => ({
  checkFileSystemAccessSupport: vi.fn(() => false),
}));

vi.mock('@/features/wesh/chat-worker-mounts', () => ({
  buildWorkerMountsForChat: vi.fn(async ({
    chatMounts,
    chatGroupMounts,
    chatId,
    naidanSysfsAccessScope,
  }: {
    chatMounts: Array<{ type: string, volumeId?: string, mountPath: string, readOnly: boolean }>,
    chatGroupMounts: Array<{ type: string, volumeId?: string, mountPath: string, readOnly: boolean }> | undefined,
    chatId: string | undefined,
    chatGroupId: string | undefined,
    naidanSysfsAccessScope: 'none' | 'current_chat_only' | 'current_chat_with_chat_group' | 'main_chats',
  }) => {
    const { storageService } = await import('@/storage/service');
    const mounts: Array<{ type: string, path: string, readOnly?: boolean, visibility?: string }> = [];

    if (chatId !== undefined && mockSettings.value.storageType === 'opfs') {
      const tmp = await mockEnsureChatTmpDirectory({ chatId });
      mounts.push({ type: 'directory', path: tmp.mountPath, readOnly: false });
    }

    if (naidanSysfsAccessScope !== 'none') {
      mounts.push({
        type: 'naidan_sysfs',
        path: '/sys/fs/naidan',
        visibility: naidanSysfsAccessScope,
      });
    }

    for (const mount of mockSettings.value.mounts ?? []) {
      if (mount.type !== 'volume') {
        continue;
      }
      if (mount.volumeId === undefined) {
        continue;
      }
      const handle = await storageService.getVolumeDirectoryHandle({ volumeId: mount.volumeId });
      if (handle !== undefined) {
        mounts.push({ type: 'directory', path: mount.mountPath, readOnly: mount.readOnly });
      }
    }

    for (const mount of chatGroupMounts ?? []) {
      if (mount.type !== 'volume') {
        continue;
      }
      if (mount.volumeId === undefined) {
        continue;
      }
      const handle = await storageService.getVolumeDirectoryHandle({ volumeId: toVolumeId({ raw: mount.volumeId }) });
      if (handle === undefined) {
        continue;
      }
      const existingIndex = mounts.findIndex(({ path }) => path === mount.mountPath);
      const entry = { type: 'directory', path: mount.mountPath, readOnly: mount.readOnly };
      if (existingIndex >= 0) {
        mounts[existingIndex] = entry;
      } else {
        mounts.push(entry);
      }
    }

    for (const mount of chatMounts) {
      if (mount.type !== 'volume') {
        continue;
      }
      if (mount.volumeId === undefined) {
        continue;
      }
      const handle = await storageService.getVolumeDirectoryHandle({ volumeId: toVolumeId({ raw: mount.volumeId }) });
      if (handle === undefined) {
        continue;
      }
      const existingIndex = mounts.findIndex(({ path }) => path === mount.mountPath);
      const entry = { type: 'directory', path: mount.mountPath, readOnly: mount.readOnly };
      if (existingIndex >= 0) {
        mounts[existingIndex] = entry;
      } else {
        mounts.push(entry);
      }
    }

    return mounts;
  }),
}));

// Mock composables
const mockCurrentChat = ref<any>({ id: 'chat-1', modelId: 'model-1' });
const mockCurrentChatGroup = ref<any>(null);
const mockSendMessage = vi.fn();
const mockSendMessageForChat = vi.fn();
const mockRegenerateMessageForChat = vi.fn();
const mockAbortChat = vi.fn();
const mockUpdateChatSettings = vi.fn();

const mockReasoningStore = {
  getReasoningEffort: vi.fn(({ chatId }) => {
    if (mockCurrentChat.value?.id === chatId) {
      return mockCurrentChat.value.lmParameters?.reasoning?.effort;
    }
    return undefined;
  }),
  updateReasoningEffort: vi.fn(({ chatId, effort }) => {
    if (mockCurrentChat.value?.id === chatId) {
      mockCurrentChat.value.lmParameters = {
        ...(mockCurrentChat.value.lmParameters || {}),
        reasoning: { effort },
      };
      mockUpdateChatSettings(chatId, { lmParameters: mockCurrentChat.value.lmParameters });
    }
  }),
};

vi.mock('../composables/useReasoning', () => ({
  useReasoning: () => mockReasoningStore,
}));

vi.mock('../composables/useChatWhichExistsOnlyForLegacyTestsThatMustNotBeRemovedAndMustNeverBeUsedInProduction.test-support', () => ({
  useChatWhichExistsOnlyForLegacyTestsThatMustNotBeRemovedAndMustNeverBeUsedInProduction: () => ({
    currentChat: mockCurrentChat,
    currentChatGroup: mockCurrentChatGroup,
    availableModelIds: ref([]),
    inheritedSettings: ref(null),
    fetchingModelIds: ref(false),
    isImageMode: vi.fn(() => false),
    toggleImageMode: vi.fn(),
    getResolution: vi.fn(() => ({ width: 512, height: 512 })),
    updateResolution: vi.fn(),
    getCount: vi.fn(() => 1),
    updateCount: vi.fn(),
    getSteps: vi.fn(() => undefined),
    updateSteps: vi.fn(),
    getSeed: vi.fn(() => 'browser_random'),
    updateSeed: vi.fn(),
    getPersistAs: vi.fn(() => 'original'),
    updatePersistAs: vi.fn(),
    setImageModel: vi.fn(),
    getSelectedImageModelId: vi.fn(),
    fetchAvailableModels: vi.fn(),
    sendMessage: mockSendMessage,
    sendMessageForChat: mockSendMessageForChat,
    regenerateMessageForChat: mockRegenerateMessageForChat,
    abortChat: mockAbortChat,
    updateChatSettings: mockUpdateChatSettings,
    getLiveChat: vi.fn().mockImplementation((c) => {
      if (mockCurrentChat.value?.id === (c.id || c)) {
        return mockCurrentChat.value;
      }
      return c;
    }),
    ensureChatTmpDirectory: mockEnsureChatTmpDirectory,
    getChatTmpDirectory: mockGetChatTmpDirectory,
  }),
}));

const mockDraft = ref<any>({ input: '', attachments: [], attachmentUrls: new Map() });
vi.mock('../composables/useChatDraft', () => ({
  useChatDraft: () => ({
    getDraft: vi.fn(() => mockDraft.value),
    saveDraft: vi.fn(),
    clearDraft: vi.fn(),
    revokeAll: vi.fn(),
  }),
}));

const mockIsImageMode = ref(false);
const mockSendImageRequest = vi.fn().mockResolvedValue(true);
const mockPreferredEditorMode = ref('advanced');
const mockSetPreferredEditorMode = vi.fn();

const mockChatStore = {
  currentChat: mockCurrentChat,
  currentChatGroup: mockCurrentChatGroup,
  availableModelIds: ref([]),
  inheritedSettings: ref(null),
  fetchingModelIds: ref(false),
  isImageMode: vi.fn(() => mockIsImageMode.value),
  toggleImageMode: vi.fn(),
  getResolution: vi.fn(() => ({ width: 512, height: 512 })),
  updateResolution: vi.fn(),
  getCount: vi.fn(() => 1),
  updateCount: vi.fn(),
  getSteps: vi.fn(() => undefined),
  updateSteps: vi.fn(),
  getSeed: vi.fn(() => 'browser_random'),
  updateSeed: vi.fn(),
  getPersistAs: vi.fn(() => 'original'),
  updatePersistAs: vi.fn(),
  setImageModel: vi.fn(),
  getSelectedImageModelId: vi.fn(),
  fetchAvailableModels: vi.fn(),
  sendMessage: mockSendMessage,
  sendMessageForChat: mockSendMessageForChat,
  regenerateMessageForChat: mockRegenerateMessageForChat,
  abortChat: mockAbortChat,
  updateChatSettings: mockUpdateChatSettings,
  getReasoningEffort: vi.fn(({ chatId }) => {
    if (mockCurrentChat.value?.id === chatId) {
      return mockCurrentChat.value.lmParameters?.reasoning?.effort;
    }
    return undefined;
  }),
  updateReasoningEffort: vi.fn(({ chatId, effort }) => {
    if (mockCurrentChat.value?.id === chatId) {
      mockCurrentChat.value.lmParameters = {
        ...(mockCurrentChat.value.lmParameters || {}),
        reasoning: { effort },
      };
      mockUpdateChatSettings(chatId, { lmParameters: mockCurrentChat.value.lmParameters });
    }
  }),
  getLiveChat: vi.fn().mockImplementation((c) => {
    if (mockCurrentChat.value?.id === (c.id || c)) {
      return mockCurrentChat.value;
    }
    return c;
  }),
  ensureChatTmpDirectory: mockEnsureChatTmpDirectory,
  getChatTmpDirectory: mockGetChatTmpDirectory,
  addMountToChat: vi.fn(),
  removeMountFromChat: vi.fn(),
  updateChatMount: vi.fn(),
};

vi.mock('../composables/useChatWhichExistsOnlyForLegacyTestsThatMustNotBeRemovedAndMustNeverBeUsedInProduction.test-support', () => ({
  useChatWhichExistsOnlyForLegacyTestsThatMustNotBeRemovedAndMustNeverBeUsedInProduction: () => mockChatStore,
}));

vi.mock('../composables/chat/useChatConversation', () => ({
  useChatConversation: () => ({
    sendMessage: ({ chatId, content, parentId, attachments, lmParameters }: {
      chatId: string,
      content: string,
      parentId: string | null | undefined,
      attachments: unknown[] | undefined,
      lmParameters: unknown,
    }) => mockSendMessageForChat({
      chatId,
      content,
      parentId,
      attachments,
      lmParameters,
    }),
    regenerateMessage: ({ chatId, failedMessageId }: { chatId: string, failedMessageId: string }) =>
      mockRegenerateMessageForChat({
        chatId,
        failedMessageId,
      }),
    abort: ({ chatId }: { chatId: string }) => mockAbortChat({ chatId }),
  }),
}));

vi.mock('../composables/chat/useChatImageGeneration', () => ({
  useChatImageGeneration: () => ({
    availableModelIds: computed(() => mockChatStore.availableModelIds.value),
    isImageMode: computed(() => mockIsImageMode.value),
    resolution: computed(() => mockChatStore.getResolution()),
    count: computed(() => mockChatStore.getCount()),
    persistAs: computed(() => mockChatStore.getPersistAs()),
    steps: computed(() => mockChatStore.getSteps()),
    seed: computed(() => mockChatStore.getSeed()),
    selectedImageModelId: computed(() => mockChatStore.getSelectedImageModelId()),
    toggleImageMode: () => mockChatStore.toggleImageMode(),
    updateResolution: ({ width, height }: { width: number, height: number }) => mockChatStore.updateResolution({ width, height }),
    updateCount: ({ count }: { count: number }) => mockChatStore.updateCount({ count }),
    updatePersistAs: ({ format }: { format: 'original' | 'webp' | 'jpeg' | 'png' }) => mockChatStore.updatePersistAs({ format }),
    updateSteps: ({ steps }: { steps: number | undefined }) => mockChatStore.updateSteps({ steps }),
    updateSeed: ({ seed }: { seed: number | 'browser_random' | undefined }) => mockChatStore.updateSeed({ seed }),
    setImageModel: ({ modelId }: { modelId: string }) => mockChatStore.setImageModel({ modelId }),
    sendImageRequest: mockSendImageRequest,
    TEST_ONLY: {},
  }),
}));

vi.mock('../composables/chat/useChatMetadata', () => ({
  useChatMetadata: () => ({
    rename: vi.fn(),
    toggleDebug: vi.fn(),
    updateModel: vi.fn(),
    updateSettings: vi.fn(),
    reasoningEffort: ({ chatId }: { chatId: { value: string } }) =>
      computed(() => {
        if (mockCurrentChat.value?.id === chatId.value) {
          return mockCurrentChat.value?.lmParameters?.reasoning?.effort;
        }
        return undefined;
      }),
    updateReasoningEffort: ({ chatId, effort }: { chatId: string, effort: 'none' | 'low' | 'medium' | 'high' | undefined }) => {
      return mockReasoningStore.updateReasoningEffort({
        chatId,
        effort,
      });
    },
  }),
}));

vi.mock('../composables/chat/useChatModels', () => ({
  useChatModels: () => ({
    availableModelIds: mockChatStore.availableModelIds,
    fetchingModelIds: mockChatStore.fetchingModelIds,
    fetchModelIdsForChat: ({ chatId }: { chatId: string }) => mockChatStore.fetchAvailableModels({ chatId }),
    fetchModelIdsForGlobalEndpoint: vi.fn(),
    fetchModelIdsForEndpoint: vi.fn(),
  }),
}));

vi.mock('../composables/chat/useChatMounts', () => ({
  useChatMounts: () => ({
    getMounts: ({ chatId }: { chatId: { value: string } }) => computed(() => {
      if (chatId.value !== mockCurrentChat.value?.id) {
        return [];
      }

      return mockCurrentChat.value?.mounts ?? [];
    }),
    addMount: mockAddMount,
    removeMount: mockRemoveMount,
    updateMount: vi.fn(),
  }),
}));

vi.mock('../composables/useLayout', () => ({
  useLayout: () => ({
    activeFocusArea: ref('chat'),
    setActiveFocusArea: vi.fn(),
    preferredEditorMode: mockPreferredEditorMode,
    setPreferredEditorMode: mockSetPreferredEditorMode,
  }),
}));

vi.mock('vue-router', () => ({
  useRouter: () => mockRouter,
}));

// Mock URL
global.URL.createObjectURL = vi.fn(() => 'blob:test');
global.URL.revokeObjectURL = vi.fn();

describe('ChatInput Integration', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockRouter.currentRoute.value = { query: {} };
    mockCurrentChat.value = { id: 'chat-1', modelId: 'model-1' };
    mockCurrentChatGroup.value = null;
    mockSettings.value = { storageType: 'opfs', mounts: [] };
    mockAppInteraction.value = 'enabled';
    mockIsImageMode.value = false;
    mockSendImageRequest.mockReset();
    mockSendImageRequest.mockResolvedValue(true);
    mockEnsureChatTmpDirectory.mockResolvedValue({ handle: { kind: 'directory', name: 'tmp' }, mountPath: '/tmp' });
    mockGetChatTmpDirectory.mockReturnValue(undefined);
    mockGetNaidanSysfsAccessScope.mockReturnValue('none');
    mockSendMessageForChat.mockResolvedValue(true);
    mockChatStore.fetchAvailableModels.mockReset();
    mockChatStore.fetchAvailableModels.mockResolvedValue([]);
    mockMountsByChat.clear();
    mockAddMount.mockReset();
    mockAddMount.mockResolvedValue(undefined);
    vi.mocked(storageService.resolveVolumeAccess).mockImplementation(async ({ volumeId }) => ({ kind: 'missing', volumeId }));
    vi.mocked(storageService.loadChatMeta).mockImplementation(async ({ id }) => ({
      ...mockCurrentChat.value,
      id,
      mounts: mockMountsByChat.get(id) ?? (mockCurrentChat.value?.id === id ? mockCurrentChat.value.mounts : []),
    }));
  });

  const getWrapper = ({ autoSendPrompt, isSubmissionEnabled, textSubmissionAction, prepareModelForSubmission }: {
    autoSendPrompt?: string,
    isSubmissionEnabled?: boolean,
    textSubmissionAction?: ChatTextSubmissionAction,
    prepareModelForSubmission?: () => Promise<boolean>,
  } = {}) => mount(ChatInput, {
    props: {
      endpoint: undefined,
      chatId: toChatId({ raw: 'chat-1' }),
      chat: mockCurrentChat.value!,
      chatGroup: mockCurrentChatGroup.value,
      resolvedLmParameters: undefined,
      inheritedModelId: undefined,
      inheritedModelSource: undefined,
      visibility: 'active',
      aboveInputVisibility: 'hidden',
      isStreaming: false,
      isSubmissionEnabled,
      textSubmissionAction,
      prepareModelForSubmission,
      canGenerateImage: true,
      hasImageModel: true,
      availableImageModelIds: [],
      isAnimatingHeight: false,
      autoSendPrompt,
    },
    global: {
      stubs: {
        Teleport: true,
        ImageEditor: {
          name: 'ImageEditor',
          template: '<div data-testid="image-editor"><button class="apply-btn" @click="$emit(\'save\', { blob: {} })">Apply</button></div>',
          emits: ['save', 'cancel'],
        },
      },
    },
  });

  it('mounts a registered folder while its background copy is still unfinished', async () => {
    const volume: Volume = { id: toVolumeId({ raw: 'lazy-copy' }), name: 'Documents', type: 'opfs', createdAt: 1 };
    const file = new File(['document'], 'notes.txt', { type: 'text/plain' });
    Object.defineProperty(file, 'webkitRelativePath', { value: 'Documents/notes.txt' });
    vi.mocked(storageService.registerLazyVolume).mockImplementation(async () => {
      publishLazyVolumeState({ state: { volume, phase: 'copying', progress: { processed: 0, total: 1 }, error: undefined } });
      return volume;
    });
    mockAddMount.mockImplementation(async ({ mount }: { mount: Mount }) => {
      mockCurrentChat.value.mounts = [mount];
    });
    const wrapper = getWrapper();
    using cleanup = {
      [Symbol.dispose]() {
        wrapper.unmount();
      },
    };
    wrapper.getComponent({ name: 'ChatAttachMenu' }).vm.$emit('folder-copy', 'Documents', [file]);
    await flushPromises();

    expect(storageService.registerLazyVolume).toHaveBeenCalledWith({
      name: 'Documents',
      entries: [{ file, relativePath: 'Documents/notes.txt' }],
      signal: undefined,
    });
    expect(mockAddMount).toHaveBeenCalledWith({
      chatId: toChatId({ raw: 'chat-1' }),
      mount: { type: 'volume', volumeId: volume.id, mountPath: '/home/user/documents', readOnly: true },
    });
    expect(mockEnableToolForChat).toHaveBeenCalledWith({ chatId: toChatId({ raw: 'chat-1' }), name: 'shell_execute', enabled: true });
    expect(wrapper.get('[data-testid="copy-progress"]').text()).toContain('not finished yet');
    expect(storageService.createVolumeFromFiles).not.toHaveBeenCalled();
    await wrapper.get('[data-testid="copy-pause-btn"]').trigger('click');
    expect(storageService.pauseLazyVolumeCopy).toHaveBeenCalledWith({ volumeId: volume.id });
    expect(mockRemoveMount).not.toHaveBeenCalled();
    void cleanup;
  });

  it('keeps the registration target and its mount path when the displayed chat changes', async () => {
    const registration = Promise.withResolvers<Volume>();
    const targetChatId = toChatId({ raw: 'chat-1' });
    const volume: Volume = { id: toVolumeId({ raw: 'late-copy' }), name: 'Documents', type: 'opfs', createdAt: 1 };
    mockMountsByChat.set(targetChatId, [{ type: 'volume', volumeId: toVolumeId({ raw: 'existing' }), mountPath: '/home/user/documents', readOnly: true }]);
    vi.mocked(storageService.registerLazyVolume).mockReturnValue(registration.promise);
    const wrapper = getWrapper();
    using cleanup = {
      [Symbol.dispose]() {
        wrapper.unmount();
      },
    };
    wrapper.getComponent({ name: 'ChatAttachMenu' }).vm.$emit('folder-copy', 'Documents', [new File(['data'], 'notes.txt')]);
    const otherChat = { ...mockCurrentChat.value, id: 'chat-2', mounts: [] };
    mockCurrentChat.value = otherChat;
    await wrapper.setProps({ chatId: toChatId({ raw: 'chat-2' }), chat: otherChat });
    registration.resolve(volume);
    await flushPromises();

    expect(mockAddMount).toHaveBeenCalledExactlyOnceWith({
      chatId: targetChatId,
      mount: { type: 'volume', volumeId: volume.id, mountPath: '/home/user/documents-2', readOnly: true },
    });
    expect(mockEnableToolForChat).toHaveBeenCalledExactlyOnceWith({ chatId: targetChatId, name: 'shell_execute', enabled: true });
    void cleanup;
  });

  it('assigns different paths to concurrent same-name folder attachments in one chat', async () => {
    const first: Volume = { id: toVolumeId({ raw: 'same-name-first' }), name: 'Documents', type: 'opfs', createdAt: 1 };
    const second: Volume = { ...first, id: toVolumeId({ raw: 'same-name-second' }) };
    const firstMountStarted = Promise.withResolvers<void>();
    const finishFirstMount = Promise.withResolvers<void>();
    vi.mocked(storageService.registerLazyVolume).mockResolvedValueOnce(first).mockResolvedValueOnce(second);
    mockAddMount.mockImplementation(async ({ chatId, mount }: { chatId: ChatId, mount: Mount }) => {
      if (mount.volumeId === first.id) {
        firstMountStarted.resolve();
        await finishFirstMount.promise;
      }
      const mounts = [...(mockMountsByChat.get(chatId) ?? []), mount];
      mockMountsByChat.set(chatId, mounts);
      mockCurrentChat.value.mounts = mounts;
    });
    const wrapper = getWrapper();
    using cleanup = {
      [Symbol.dispose]() {
        finishFirstMount.resolve();
        wrapper.unmount();
      },
    };
    const picker = wrapper.getComponent({ name: 'ChatAttachMenu' });
    picker.vm.$emit('folder-copy', 'Documents', [new File(['first'], 'notes.txt')]);
    picker.vm.$emit('folder-copy', 'Documents', [new File(['second'], 'notes.txt')]);
    await firstMountStarted.promise;
    await flushPromises();
    expect(storageService.registerLazyVolume).toHaveBeenCalledTimes(2);
    expect(mockAddMount).toHaveBeenCalledTimes(1);
    finishFirstMount.resolve();
    await flushPromises();
    expect(mockAddMount.mock.calls.map(([request]) => request.mount)).toEqual([
      { type: 'volume', volumeId: first.id, mountPath: '/home/user/documents', readOnly: true },
      { type: 'volume', volumeId: second.id, mountPath: '/home/user/documents-2', readOnly: true },
    ]);
    void cleanup;
  });

  it('captures the dropped directory owner before asynchronous file enumeration', async () => {
    const volume: Volume = { id: toVolumeId({ raw: 'dropped-copy' }), name: 'Documents', type: 'opfs', createdAt: 1 };
    vi.mocked(storageService.registerLazyVolume).mockResolvedValue(volume);
    let deliverEntries: ((entries: FileSystemEntry[]) => void) | undefined;
    let batches = 0;
    const file = new File(['data'], 'notes.txt');
    const fileEntry = { isFile: true, isDirectory: false, name: 'notes.txt', file: (success: (file: File) => void) => success(file) } as unknown as FileSystemFileEntry;
    const directory = {
      isFile: false,
      isDirectory: true,
      name: 'Documents',
      createReader: () => ({
        readEntries: (success: (entries: FileSystemEntry[]) => void) => {
          batches++;
          if (batches === 1) {
            deliverEntries = success;
          } else {
            success([]);
          }
        },
      }),
    } as unknown as FileSystemDirectoryEntry;
    const item = { kind: 'file', webkitGetAsEntry: () => directory } as unknown as DataTransferItem;
    const wrapper = getWrapper();
    using cleanup = {
      [Symbol.dispose]() {
        wrapper.unmount();
      },
    };
    const pendingDrop = wrapper.vm.processDropItems({ items: [item] });
    const otherChat = { ...mockCurrentChat.value, id: 'chat-2', mounts: [] };
    mockCurrentChat.value = otherChat;
    await wrapper.setProps({ chatId: toChatId({ raw: 'chat-2' }), chat: otherChat });
    if (deliverEntries === undefined) {
      throw new Error('Expected directory enumeration to have started');
    }
    deliverEntries([fileEntry]);
    await pendingDrop;
    await flushPromises();
    expect(mockAddMount).toHaveBeenCalledExactlyOnceWith({
      chatId: toChatId({ raw: 'chat-1' }),
      mount: { type: 'volume', volumeId: volume.id, mountPath: '/home/user/documents', readOnly: true },
    });
    void cleanup;
  });

  it('keeps host directory drops linked without starting a lazy OPFS copy', async () => {
    const directory = { kind: 'directory', name: 'Linked' } as FileSystemDirectoryHandle;
    const volume: Volume = { id: toVolumeId({ raw: 'linked-drop' }), name: 'Linked', type: 'host', createdAt: 1 };
    vi.mocked(storageService.createVolume).mockResolvedValue(volume);
    const item = { kind: 'file', getAsFileSystemHandle: async () => directory } as unknown as DataTransferItem;
    const wrapper = getWrapper();
    using cleanup = {
      [Symbol.dispose]() {
        wrapper.unmount();
      },
    };
    await wrapper.vm.processDropItems({ items: [item] });
    expect(storageService.createVolume).toHaveBeenCalledWith({ name: 'Linked', type: 'host', sourceHandle: directory });
    expect(storageService.registerLazyVolume).not.toHaveBeenCalled();
    expect(mockAddMount).toHaveBeenCalledWith({
      chatId: toChatId({ raw: 'chat-1' }),
      mount: { type: 'volume', volumeId: volume.id, mountPath: '/home/user/linked', readOnly: true },
    });
    void cleanup;
  });

  it('restores unfinished copy controls when the composer is reopened', async () => {
    const volume: Volume = { id: toVolumeId({ raw: 'retained-copy' }), name: 'Documents', type: 'opfs', createdAt: 1 };
    mockCurrentChat.value.mounts = [{ type: 'volume', volumeId: volume.id, mountPath: '/home/user/documents', readOnly: true }];
    publishLazyVolumeState({ state: { volume, phase: 'paused', progress: { processed: 1, total: 3 }, error: undefined } });
    const original = getWrapper();
    expect(original.get('[data-testid="copy-resume-btn"]').text()).toBe('Resume');
    original.unmount();
    publishLazyVolumeState({ state: { volume, phase: 'failed', progress: { processed: 1, total: 3 }, error: 'Storage is full' } });
    const reopened = getWrapper();
    using cleanup = {
      [Symbol.dispose]() {
        reopened.unmount();
      },
    };
    expect(reopened.get('[data-testid="copy-progress"]').text()).toContain('Storage is full');
    await reopened.get('[data-testid="copy-retry-btn"]').trigger('click');
    await flushPromises();
    expect(storageService.retryLazyVolumeCopy).toHaveBeenCalledWith({ volumeId: volume.id });
    void cleanup;
  });

  it('leaves connection notice content to the parent slot and preserves input controls when endpoints change', async () => {
    const wrapper = getWrapper();
    using cleanup = {
      [Symbol.dispose]() {
        wrapper.unmount();
      },
    };
    await flushPromises();
    const textarea = wrapper.get('[data-testid="chat-input"]').element;
    const selector = wrapper.getComponent({ name: 'ModelSelector' }).element;
    const send = wrapper.get('[data-testid="send-button"]');
    const card = wrapper.get('[data-testid="chat-input-card"]');
    const initialChildren = Array.from(card.element.children);
    const initialFetches = mockChatStore.fetchAvailableModels.mock.calls.length;
    await wrapper.setProps({ endpoint: { type: 'openai', url: 'https://configured.example/v1' } });
    expect(wrapper.findComponent({ name: 'CspLmEndpointHint' }).exists()).toBe(false);
    await wrapper.getComponent({ name: 'ModelSelector' }).vm.$emit('update:open', true);
    await nextTick();
    expect(wrapper.findComponent({ name: 'CspLmEndpointHint' }).exists()).toBe(false);
    expect(Array.from(card.element.children)).toEqual(initialChildren);
    expect(card.element.lastElementChild?.contains(send.element)).toBe(true);
    expect(wrapper.get('[data-testid="chat-input"]').element).toBe(textarea);
    expect(wrapper.getComponent({ name: 'ModelSelector' }).element).toBe(selector);
    expect(mockChatStore.fetchAvailableModels).toHaveBeenCalledTimes(initialFetches);
    await wrapper.get('[data-testid="chat-input"]').setValue('Send without a composer notice row');
    expect(send.element).toHaveProperty('disabled', false);
    await send.trigger('click');
    await flushPromises();
    expect(mockSendMessageForChat).toHaveBeenCalledOnce();
    void cleanup;
  });

  it('keeps an evaluated but empty above-input slot eligible for zero-space hiding', async () => {
    const wrapper = getWrapper();
    using cleanup = {
      [Symbol.dispose]() {
        wrapper.unmount();
      },
    };
    const card = wrapper.get('[data-testid="chat-input-card"]');
    const children = Array.from(card.element.children);
    const textarea = wrapper.get('[data-testid="chat-input"]').element;
    await wrapper.setProps({ aboveInputVisibility: 'visible' });
    const aboveInput = wrapper.get('[data-testid="chat-input-above-slot"]');
    expect(aboveInput.element.matches(':not(:has(> *))'), JSON.stringify({ html: aboveInput.element.innerHTML, nodes: Array.from(aboveInput.element.childNodes, node => ({ type: node.nodeType, text: node.textContent })) })).toBe(true);
    expect(aboveInput.element.textContent).toBe('');
    expect(aboveInput.element.childElementCount).toBe(0);
    expect(aboveInput.element.nextElementSibling).toBe(card.element);
    expect(Array.from(card.element.children)).toEqual(children);
    expect(wrapper.get('[data-testid="chat-input"]').element).toBe(textarea);
    void cleanup;
  });

  it('keeps an existing element notice visible in the above-input slot', async () => {
    const wrapper = mount(ChatInput, {
      props: {
        endpoint: undefined,
        chatId: toChatId({ raw: 'chat-1' }),
        chat: mockCurrentChat.value!,
        chatGroup: mockCurrentChatGroup.value,
        resolvedLmParameters: undefined,
        inheritedModelId: undefined,
        inheritedModelSource: undefined,
        visibility: 'active',
        aboveInputVisibility: 'visible',
        isStreaming: false,
        canGenerateImage: true,
        hasImageModel: true,
        availableImageModelIds: [],
        isAnimatingHeight: false,
      },
      slots: { 'above-input': '<p data-testid="existing-notice">An existing notice</p>' },
      global: { stubs: { Teleport: true, ImageEditor: true } },
    });
    using cleanup = {
      [Symbol.dispose]() {
        wrapper.unmount();
      },
    };
    const aboveInput = wrapper.get('[data-testid="chat-input-above-slot"]');
    expect(aboveInput.element.matches(':not(:has(> *))')).toBe(false);
    expect(aboveInput.get('[data-testid="existing-notice"]').text()).toBe('An existing notice');
    expect(aboveInput.element.nextElementSibling).toBe(wrapper.get('[data-testid="chat-input-card"]').element);
    void cleanup;
  });

  it('reports actual input but not programmatic draft changes or focus', async () => {
    const noteActivity = vi.spyOn(autoTitleScheduler, 'noteActivity');
    const wrapper = getWrapper();
    await flushPromises();
    noteActivity.mockClear();
    wrapper.vm.input = 'Restored draft';
    await nextTick();
    await wrapper.get('[data-testid="chat-input"]').trigger('focus');
    expect(noteActivity).not.toHaveBeenCalled();
    await wrapper.get('[data-testid="chat-input"]').setValue('User text');
    expect(noteActivity).toHaveBeenCalled();
    wrapper.unmount();
    noteActivity.mockRestore();
  });

  it('keeps Send available while an automatic title is running and preempts it on input', async () => {
    const wrapper = getWrapper();
    await flushPromises();
    vi.useFakeTimers();
    const finished = Promise.withResolvers<void>();
    let titleSignal: AbortSignal | undefined;
    await using _cleanupResource = {
      async [Symbol.asyncDispose]() {
        autoTitleScheduler.reset();
        finished.resolve();
        await vi.advanceTimersByTimeAsync(0);
        wrapper.unmount();
        vi.useRealTimers();
      },
    };
    autoTitleScheduler.schedule({
      chatId: toChatId({ raw: 'title-chat' }),
      run: ({ signal }) => {
        titleSignal = signal;
        return finished.promise;
      },
    });
    await vi.advanceTimersByTimeAsync(2500);
    expect(titleSignal?.aborted).toBe(false);
    expect(wrapper.find('[data-testid="send-button"]').exists()).toBe(true);
    expect(wrapper.find('[data-testid="abort-button"]').exists()).toBe(false);
    await wrapper.get('[data-testid="chat-input"]').setValue('Next message');
    expect(titleSignal?.aborted).toBe(true);
    await wrapper.get('[data-testid="send-button"]').trigger('click');
    await vi.advanceTimersByTimeAsync(0);
    expect(mockSendMessageForChat).toHaveBeenCalledOnce();
  });

  it('waits to auto-send until startup no longer blocks interaction', async () => {
    mockAppInteraction.value = 'blocked-by-startup';
    getWrapper({ autoSendPrompt: 'Hello after startup' });
    await flushPromises();

    expect(mockSendMessageForChat).not.toHaveBeenCalled();

    mockAppInteraction.value = 'enabled';
    await nextTick();
    await flushPromises();

    expect(mockSendMessageForChat).toHaveBeenCalledOnce();
    expect(mockSendMessageForChat).toHaveBeenCalledWith(expect.objectContaining({
      content: 'Hello after startup',
    }));
  });

  it('auto-sends a prompt released after chat loading exactly once', async () => {
    const wrapper = getWrapper();
    await flushPromises();
    await wrapper.find('[data-testid="chat-input"]').setValue('Existing draft');
    expect(mockSendMessageForChat).not.toHaveBeenCalled();

    await wrapper.setProps({ autoSendPrompt: 'Hello after loading' });
    await flushPromises();
    expect(mockSendMessageForChat).toHaveBeenCalledExactlyOnceWith(expect.objectContaining({
      chatId: toChatId({ raw: 'chat-1' }),
      content: 'Hello after loading',
    }));

    await wrapper.setProps({ autoSendPrompt: undefined });
    await wrapper.setProps({ autoSendPrompt: 'Hello after loading' });
    await flushPromises();
    expect(mockSendMessageForChat).toHaveBeenCalledOnce();
    wrapper.unmount();
  });

  it('does not send a delayed route prompt withdrawn before scheduled interaction', async () => {
    const wrapper = getWrapper();
    await flushPromises();
    await wrapper.find('[data-testid="chat-input"]').setValue('Existing draft');

    const pending = wrapper.setProps({ autoSendPrompt: 'Wrong route' });
    void wrapper.setProps({ autoSendPrompt: undefined });
    await pending;
    await flushPromises();

    expect(mockSendMessageForChat).not.toHaveBeenCalled();
    expect((wrapper.find('[data-testid="chat-input"]').element as HTMLTextAreaElement).value).toBe('Existing draft');
    wrapper.unmount();
  });

  it('does not focus or auto-send when startup blocks scheduled interaction', async () => {
    let resolveModels!: (models: string[]) => void;
    const models = new Promise<string[]>((resolve) => {
      resolveModels = resolve;
    });
    mockChatStore.fetchAvailableModels.mockReturnValueOnce(models);

    const wrapper = getWrapper({ autoSendPrompt: 'Do not send while blocked' });
    const textarea = wrapper.find('[data-testid="chat-input"]').element;

    mockAppInteraction.value = 'blocked-by-startup';
    await nextTick();
    await flushPromises();

    expect(mockChatStore.fetchAvailableModels).toHaveBeenCalledOnce();
    expect(mockSendMessageForChat).not.toHaveBeenCalled();
    expect(document.activeElement).not.toBe(textarea);

    resolveModels(['model-1']);
    await flushPromises();

    expect(mockSendMessageForChat).not.toHaveBeenCalled();
    expect(document.activeElement).not.toBe(textarea);
  });

  it('does not synchronize currentLeafId changes into the URL query', async () => {
    mockRouter.currentRoute.value = { query: {} };
    mockCurrentChat.value = {
      id: 'chat-1',
      modelId: 'model-1',
      currentLeafId: 'leaf-1',
      root: { items: [] },
    };

    getWrapper();
    await nextTick();

    mockCurrentChat.value = {
      ...mockCurrentChat.value,
      currentLeafId: 'leaf-2',
    };
    await nextTick();

    expect(mockRouter.replace).not.toHaveBeenCalled();
    expect(mockRouter.push).not.toHaveBeenCalled();
  });

  it('should open ImageEditor when edit button is clicked', async () => {
    const wrapper = getWrapper();

    wrapper.vm.TEST_ONLY.attachments.value = [{
      id: 'att-1',
      binaryObjectId: 'bin-1',
      originalName: 'test.png',
      mimeType: 'image/png',
      size: 100,
      uploadedAt: Date.now(),
      status: 'memory',
      blob: new Blob(),
    }];
    await nextTick();

    const editButton = wrapper.find('button[title="Edit Image"]');
    await editButton.trigger('click');

    await flushPromises();
    await nextTick();

    expect(wrapper.vm.TEST_ONLY.editingAttachmentId.value).toBe('att-1');
    expect(wrapper.find('[data-testid="image-editor"]').exists()).toBe(true);
  });

  it('removes an OPFS mount without deleting its volume and schedules empty-volume cleanup', async () => {
    mockCurrentChat.value = {
      id: 'chat-1',
      modelId: 'model-1',
      mounts: [{ type: 'volume', volumeId: 'vol-1', mountPath: '/workspace', readOnly: false }],
    };
    const { storageService } = await import('@/storage/service');
    vi.mocked(storageService.listVolumes).mockImplementation(async function*() {
      yield { id: toVolumeId({ raw: 'vol-1' }), name: 'Workspace', type: 'opfs', createdAt: 0 };
    });

    const wrapper = getWrapper();
    await nextTick();
    await wrapper.find('[data-testid="mount-remove-btn"]').trigger('click');
    await flushPromises();

    expect(mockRemoveMount).toHaveBeenCalledWith({
      chatId: toChatId({ raw: 'chat-1' }),
      volumeId: toVolumeId({ raw: 'vol-1' }),
    });
    expect(mockScheduleUnusedEmptyVolumeCleanup).toHaveBeenCalledWith({
      volumeId: toVolumeId({ raw: 'vol-1' }),
    });
    expect(storageService.deleteVolume).not.toHaveBeenCalled();
  });

  it('mount explorer includes tmp while opening from a volume badge for opfs', async () => {
    mockCurrentChat.value = {
      id: 'chat-1',
      modelId: 'model-1',
      mounts: [{ type: 'volume', volumeId: 'vol-1', mountPath: '/home/user/work', readOnly: true }],
    };
    mockSettings.value = {
      storageType: 'opfs',
      mounts: [],
    };

    const { storageService } = await import('@/storage/service');
    vi.mocked(storageService.getVolumeDirectoryHandle).mockResolvedValue({ kind: 'directory', name: 'work' } as FileSystemDirectoryHandle);

    const wrapper = getWrapper();
    await nextTick();

    await wrapper.find('[data-testid="mount-open-explorer"]').trigger('click');
    await flushPromises();

    expect(mockEnsureChatTmpDirectory).toHaveBeenCalledWith({ chatId: toChatId({ raw: 'chat-1' }) });
    expect(mockOpenFileExplorer).toHaveBeenCalledWith({
      options: expect.objectContaining({
        kind: 'wesh-mounts',
        rootName: 'Chat file system',
        initialPath: ['home', 'user', 'work'],
        title: 'Chat file system',
      }),
    });
  });

  it('mount explorer omits tmp for local storage', async () => {
    mockCurrentChat.value = {
      id: 'chat-1',
      modelId: 'model-1',
      mounts: [{ type: 'volume', volumeId: 'vol-1', mountPath: '/home/user/work', readOnly: true }],
    };
    mockSettings.value = {
      storageType: 'local',
      mounts: [],
    };

    const { storageService } = await import('@/storage/service');
    vi.mocked(storageService.getVolumeDirectoryHandle).mockResolvedValue({ kind: 'directory', name: 'work' } as FileSystemDirectoryHandle);

    const wrapper = getWrapper();
    await nextTick();

    await wrapper.find('[data-testid="mount-open-explorer"]').trigger('click');
    await flushPromises();

    expect(mockEnsureChatTmpDirectory).not.toHaveBeenCalled();
    expect(mockOpenFileExplorer).toHaveBeenCalledTimes(1);
    const [{ options }] = mockOpenFileExplorer.mock.calls[0] as [{ options: {
      mounts: Array<{ path: string }>,
    }, }];
    expect(options.mounts.some(({ path }) => path === '/tmp')).toBe(false);
  });

  it('mount explorer includes global settings mounts alongside chat mounts', async () => {
    mockCurrentChat.value = {
      id: 'chat-1',
      modelId: 'model-1',
      mounts: [{ type: 'volume', volumeId: 'vol-chat', mountPath: '/home/user/chat-vol', readOnly: false }],
    };
    mockSettings.value = {
      storageType: 'opfs',
      mounts: [{ type: 'volume', volumeId: 'vol-global', mountPath: '/home/user/global-vol', readOnly: true }],
    };

    const { storageService } = await import('@/storage/service');
    vi.mocked(storageService.getVolumeDirectoryHandle).mockResolvedValue({ kind: 'directory', name: 'vol' } as FileSystemDirectoryHandle);

    const wrapper = getWrapper();
    await nextTick();

    await wrapper.find('[data-testid="mount-open-explorer"]').trigger('click');
    await flushPromises();

    // Called once for chat mount and once for global mount
    expect(vi.mocked(storageService.getVolumeDirectoryHandle)).toHaveBeenCalledWith({ volumeId: 'vol-chat' });
    expect(vi.mocked(storageService.getVolumeDirectoryHandle)).toHaveBeenCalledWith({ volumeId: 'vol-global' });
    expect(mockOpenFileExplorer).toHaveBeenCalledWith({
      options: expect.objectContaining({
        kind: 'wesh-mounts',
        rootName: 'Chat file system',
        title: 'Chat file system',
      }),
    });
  });

  it('mount explorer reuses shared naidan sysfs access scope', async () => {
    mockCurrentChat.value = {
      id: 'chat-1',
      modelId: 'model-1',
      groupId: 'group-1',
      mounts: [{ type: 'volume', volumeId: 'vol-chat', mountPath: '/home/user/chat-vol', readOnly: false }],
    };
    mockCurrentChatGroup.value = {
      id: 'group-1',
      mounts: [{ type: 'volume', volumeId: 'vol-group', mountPath: '/home/user/group-vol', readOnly: true }],
    };
    mockSettings.value = {
      storageType: 'opfs',
      mounts: [{ type: 'volume', volumeId: 'vol-global', mountPath: '/home/user/global-vol', readOnly: true }],
    };
    mockGetNaidanSysfsAccessScope.mockReturnValue('current_chat_only');

    const { storageService } = await import('@/storage/service');
    vi.mocked(storageService.getVolumeDirectoryHandle).mockResolvedValue({ kind: 'directory', name: 'vol' } as FileSystemDirectoryHandle);

    const wrapper = getWrapper();
    await nextTick();

    await wrapper.find('[data-testid="mount-open-explorer"]').trigger('click');
    await flushPromises();

    expect(mockOpenFileExplorer).toHaveBeenCalledTimes(1);
    const [{ options }] = mockOpenFileExplorer.mock.calls[0] as [{ options: {
      mounts: Array<{ type: string, path: string, visibility?: string }>,
    }, }];
    expect(options.mounts).toEqual(expect.arrayContaining([
      expect.objectContaining({
        type: 'naidan_sysfs',
        path: '/sys/fs/naidan',
        visibility: 'current_chat_only',
      }),
    ]));
  });

  it('mount badges do not include global settings mounts', async () => {
    mockCurrentChat.value = {
      id: 'chat-1',
      modelId: 'model-1',
      mounts: [],
    };
    mockSettings.value = {
      mounts: [{ type: 'volume', volumeId: 'vol-global', mountPath: '/home/user/global-vol', readOnly: true }],
    };

    const wrapper = getWrapper();
    await nextTick();

    expect(wrapper.findAll('[data-testid="mount-badge"]')).toHaveLength(0);
  });

  it('should update attachment and revoke old URL when ImageEditor saves', async () => {
    const wrapper = getWrapper();

    const originalBlob = new Blob(['original']);
    const originalBinId = 'bin-1';

    wrapper.vm.TEST_ONLY.attachments.value = [{
      id: 'att-1',
      binaryObjectId: originalBinId,
      originalName: 'test.png',
      mimeType: 'image/png',
      size: 10,
      uploadedAt: Date.now(),
      status: 'memory',
      blob: originalBlob,
    }];
    await nextTick();

    // Trigger open
    wrapper.vm.TEST_ONLY.editingAttachmentId.value = 'att-1';
    await nextTick();
    await flushPromises();
    await nextTick();

    // Simulate save from ImageEditor stub
    const editor = wrapper.find('[data-testid="image-editor"]');
    expect(editor.exists()).toBe(true);

    await editor.find('.apply-btn').trigger('click');
    await nextTick();

    const updatedAtt = wrapper.vm.TEST_ONLY.attachments.value[0];
    expect(updatedAtt).toBeDefined();
    if (updatedAtt) {
      expect(updatedAtt.binaryObjectId).not.toBe(originalBinId);
    }
    expect(global.URL.revokeObjectURL).toHaveBeenCalled();
    expect(wrapper.vm.TEST_ONLY.editingAttachmentId.value).toBeUndefined();
  });

  it('should handle attachment removal correctly', async () => {
    const wrapper = getWrapper();
    wrapper.vm.TEST_ONLY.attachments.value = [
      { id: 'att-1', status: 'memory', blob: new Blob() } as any,
    ];
    await nextTick();

    expect(wrapper.vm.TEST_ONLY.attachments.value.length).toBe(1);

    const removeBtn = wrapper.find('button[title="Remove"]');
    await removeBtn.trigger('click');

    expect(wrapper.vm.TEST_ONLY.attachments.value.length).toBe(0);
  });

  it('should clear attachments after successful message send', async () => {
    mockSendMessageForChat.mockResolvedValue(true);
    mockChatStore.fetchAvailableModels.mockReset();
    mockChatStore.fetchAvailableModels.mockResolvedValue([]);
    const wrapper = getWrapper();
    wrapper.vm.input = 'test message';
    wrapper.vm.TEST_ONLY.attachments.value = [
      { id: 'att-1', status: 'memory', blob: new Blob() } as any,
    ];
    await nextTick();

    const sendBtn = wrapper.find('button[data-testid="send-button"]');
    await sendBtn.trigger('click');
    await flushPromises();

    expect(mockSendMessageForChat).toHaveBeenCalled();
    expect(wrapper.vm.input).toBe('');
    expect(wrapper.vm.TEST_ONLY.attachments.value.length).toBe(0);
  });

  it.each([
    { label: 'button', shortcut: undefined },
    { label: 'Ctrl+Enter', shortcut: { ctrlKey: true } },
    { label: 'Cmd+Enter', shortcut: { metaKey: true } },
  ])('opens the model selector with %s and keeps the incomplete draft', async ({ shortcut }) => {
    const wrapper = getWrapper({ isSubmissionEnabled: false, textSubmissionAction: 'select-model' });
    const textarea = wrapper.get<HTMLTextAreaElement>('[data-testid="chat-input"]');
    await textarea.setValue('Unsent draft');
    // This data is held in the composer until a *successful* submission.
    const attachment = { id: 'att-1', status: 'memory', blob: new Blob() } as any;
    wrapper.vm.TEST_ONLY.attachments.value = [attachment];
    await nextTick();

    const sendButton = wrapper.get<HTMLButtonElement>('[data-testid="send-button"]');
    expect(sendButton.element.disabled).toBe(false);
    if (shortcut === undefined) {
      await sendButton.trigger('click');
    } else {
      await textarea.trigger('keydown', { key: 'Enter', ...shortcut });
    }
    await flushPromises();

    expect(mockOpenModelDropdown).toHaveBeenCalledOnce();
    expect(mockSendMessageForChat).not.toHaveBeenCalled();
    expect(textarea.element.value).toBe('Unsent draft');
    expect(wrapper.vm.TEST_ONLY.attachments.value).toEqual([attachment]);
    wrapper.unmount();
  });

  it('keeps image generation independent of missing chat text-model setup', async () => {
    mockIsImageMode.value = true;
    const wrapper = getWrapper({ isSubmissionEnabled: true, textSubmissionAction: 'select-model' });
    await wrapper.get('[data-testid="chat-input"]').setValue('draw a landscape');
    await wrapper.get('[data-testid="send-button"]').trigger('click');
    await flushPromises();
    expect(mockSendImageRequest).toHaveBeenCalledOnce();
    expect(mockSendMessageForChat).not.toHaveBeenCalled();
    expect(mockOpenModelDropdown).not.toHaveBeenCalled();
    wrapper.unmount();
  });

  it('does not automatically submit or reopen onboarding when an auto-send prompt lacks setup', async () => {
    const wrapper = getWrapper({
      autoSendPrompt: 'Unsent prompt from URL',
      isSubmissionEnabled: false,
      textSubmissionAction: 'select-model',
    });
    await flushPromises();
    expect(mockOpenModelDropdown).not.toHaveBeenCalled();
    expect(mockSendMessageForChat).not.toHaveBeenCalled();
    expect(wrapper.get<HTMLTextAreaElement>('[data-testid="chat-input"]').element.value).toBe('Unsent prompt from URL');
    expect(wrapper.emitted('auto-sent')).toHaveLength(1);
    wrapper.unmount();
  });

  it('prepares the chosen model on explicit Send and keeps edits made during preparation', async () => {
    const ready = Promise.withResolvers<boolean>();
    const prepare = vi.fn(() => ready.promise);
    mockSendMessageForChat.mockResolvedValue(true);
    const wrapper = getWrapper({ textSubmissionAction: 'send', prepareModelForSubmission: prepare });
    using cleanup = { [Symbol.dispose]: () => wrapper.unmount() };
    void cleanup;
    const textarea = wrapper.get<HTMLTextAreaElement>('[data-testid="chat-input"]');
    await textarea.setValue('Original message');
    expect(prepare).not.toHaveBeenCalled();
    await wrapper.get('[data-testid="send-button"]').trigger('click');
    expect(prepare).toHaveBeenCalledOnce();
    expect(mockSendMessageForChat).not.toHaveBeenCalled();
    await textarea.setValue('New draft');
    ready.resolve(true);
    await flushPromises();
    expect(mockSendMessageForChat).toHaveBeenCalledExactlyOnceWith(expect.objectContaining({ content: 'Original message' }));
    expect(textarea.element.value).toBe('New draft');
  });

  it('never starts a first-use download from an automatic prompt', async () => {
    const prepareModelForSubmission = vi.fn().mockResolvedValue(true);
    const wrapper = getWrapper({ textSubmissionAction: 'send', autoSendPrompt: 'Unsent prompt from URL', prepareModelForSubmission });
    using cleanup = { [Symbol.dispose]: () => wrapper.unmount() };
    void cleanup;
    await flushPromises();
    expect(prepareModelForSubmission).not.toHaveBeenCalled();
    expect(mockSendMessageForChat).not.toHaveBeenCalled();
    expect(wrapper.get<HTMLTextAreaElement>('[data-testid="chat-input"]').element.value).toBe('Unsent prompt from URL');
  });

  it('does not retry an intercepted message automatically after setup finishes', async () => {
    const wrapper = getWrapper({ isSubmissionEnabled: false, textSubmissionAction: 'select-model' });
    const textarea = wrapper.get<HTMLTextAreaElement>('[data-testid="chat-input"]');
    await textarea.setValue('Send after setup');
    await wrapper.get('[data-testid="send-button"]').trigger('click');
    expect(mockOpenModelDropdown).toHaveBeenCalledOnce();
    await wrapper.setProps({ isSubmissionEnabled: true, textSubmissionAction: 'send' });
    await flushPromises();
    expect(mockSendMessageForChat).not.toHaveBeenCalled();
    expect(textarea.element.value).toBe('Send after setup');
    await wrapper.get('[data-testid="send-button"]').trigger('click');
    await flushPromises();
    expect(mockSendMessageForChat).toHaveBeenCalledOnce();
    expect(textarea.element.value).toBe('');
    wrapper.unmount();
  });

  it('disables submission while the selected endpoint is not ready', async () => {
    const wrapper = getWrapper({ isSubmissionEnabled: false });
    wrapper.vm.input = 'test message';
    await nextTick();

    const sendButton = wrapper.get('button[data-testid="send-button"]');
    expect(sendButton.attributes('disabled')).toBeDefined();

    await sendButton.trigger('click');
    await flushPromises();

    expect(mockSendMessageForChat).not.toHaveBeenCalled();
  });

  it('should call setPreferredEditorMode when AdvancedTextEditor emits update:mode', async () => {
    const wrapper = getWrapper();
    wrapper.vm.TEST_ONLY.openAdvancedEditor();
    await nextTick();

    // Since AdvancedTextEditor is an async component, it might be a stub in tests
    const advancedEditor = wrapper.findComponent({ name: 'AdvancedTextEditor' });
    // In some test setups, we might need to use findComponent by name or stub
    // Let's try to trigger the method directly on the wrapper if the component find fails
    if (advancedEditor.exists()) {
      await advancedEditor.setValue('new mode', 'mode'); // This might not work for emits
      advancedEditor.vm.$emit('update:mode', { mode: 'textarea' });
    } else {
      // Fallback: call the handler directly to test the integration logic
      (wrapper.vm.TEST_ONLY as any).handleAdvancedEditorModeUpdate({ mode: 'textarea' });
    }

    expect(mockSetPreferredEditorMode).toHaveBeenCalledWith({ mode: 'textarea' });
  });

  it.each([
    { effort: 'low' as const, label: 'Low' },
    { effort: 'medium' as const, label: 'Med' },
    { effort: 'high' as const, label: 'High' },
    { effort: 'none' as const, label: 'Off' },
    { effort: undefined, label: undefined },
  ])('supplies resolved reasoning $effort to the model selector without adding an unset value', async ({ effort, label }) => {
    const wrapper = getWrapper();
    using _cleanup = {
      [Symbol.dispose]() {
        wrapper.unmount();
      },
    };
    await wrapper.setProps({ resolvedLmParameters: { ...EMPTY_LM_PARAMETERS, reasoning: { effort } } });
    const summary = wrapper.find('[data-testid="chat-input-reasoning-summary"]');
    if (label === undefined) {
      expect(summary.exists()).toBe(false);
    } else {
      expect(summary.text()).toBe(label);
      expect(summary.element.parentElement?.textContent).toContain(`Think ${label}`);
    }
  });

  it('follows resolved reasoning through inherited values, local overrides, clearing, and chat switches', async () => {
    const wrapper = getWrapper();
    using _cleanup = {
      [Symbol.dispose]() {
        wrapper.unmount();
      },
    };
    await wrapper.setProps({
      inheritedReasoningEffort: 'high',
      resolvedLmParameters: { ...EMPTY_LM_PARAMETERS, reasoning: { effort: 'high' } },
    });
    const reasoning = wrapper.getComponent(ReasoningSettings);
    expect(reasoning.props('selectedEffort')).toBeUndefined();
    expect(wrapper.get('[data-testid="chat-input-reasoning-summary"]').text()).toBe('High');

    await reasoning.vm.$emit('update:effort', 'none');
    await flushPromises();
    await wrapper.setProps({ resolvedLmParameters: { ...EMPTY_LM_PARAMETERS, reasoning: { effort: 'none' } } });
    expect(reasoning.props('selectedEffort')).toBe('none');
    expect(wrapper.get('[data-testid="chat-input-reasoning-summary"]').text()).toBe('Off');

    await reasoning.vm.$emit('update:effort', undefined);
    await flushPromises();
    await wrapper.setProps({ resolvedLmParameters: { ...EMPTY_LM_PARAMETERS, reasoning: { effort: 'high' } } });
    expect(reasoning.props('selectedEffort')).toBeUndefined();
    expect(wrapper.get('[data-testid="chat-input-reasoning-summary"]').text()).toBe('High');

    mockCurrentChat.value = { id: 'chat-2', modelId: 'model-2' };
    await wrapper.setProps({
      chatId: toChatId({ raw: 'chat-2' }),
      chat: mockCurrentChat.value,
      inheritedReasoningEffort: 'low',
      resolvedLmParameters: { ...EMPTY_LM_PARAMETERS, reasoning: { effort: 'low' } },
    });
    expect(wrapper.get('[data-testid="chat-input-reasoning-summary"]').text()).toBe('Low');
    await wrapper.setProps({ resolvedLmParameters: undefined });
    expect(wrapper.find('[data-testid="chat-input-reasoning-summary"]').exists()).toBe(false);
  });

  it('should persist reasoning effort when updated via the model selector', async () => {
    const wrapper = getWrapper();
    const reasoning = wrapper.getComponent(ReasoningSettings);

    // Update the chat to have initial lmParameters
    mockCurrentChat.value = {
      id: 'chat-1',
      modelId: 'model-1',
      lmParameters: { reasoning: { effort: undefined } },
    };
    await nextTick();

    // The selector delegates persistence to its chat owner.
    await reasoning.vm.$emit('update:effort', 'high');
    await nextTick();

    // Verify updateChatSettings was called correctly
    expect(mockUpdateChatSettings).toHaveBeenCalledWith('chat-1', expect.objectContaining({
      lmParameters: expect.objectContaining({
        reasoning: { effort: 'high' },
      }),
    }));
  });

  it('should reflect reasoning effort from the current chat when switching', async () => {
    // 1. Set Chat 1 to 'low'
    mockCurrentChat.value = {
      id: 'chat-1',
      lmParameters: { reasoning: { effort: 'low' } },
    };
    const wrapper = getWrapper();
    await nextTick();
    expect(wrapper.vm.TEST_ONLY.selectedReasoningEffort.value).toBe('low');

    // 2. Switch to Chat 2 which has 'high'
    mockCurrentChat.value = {
      id: 'chat-2',
      lmParameters: { reasoning: { effort: 'high' } },
    };
    await wrapper.setProps({ chatId: toChatId({ raw: 'chat-2' }) });
    await nextTick();

    // Verify it reflects the NEW chat's state
    expect(wrapper.vm.TEST_ONLY.selectedReasoningEffort.value).toBe('high');
  });

  it('distinguishes inherited reasoning from a local override and supports clearing it', async () => {
    const wrapper = getWrapper();
    await wrapper.setProps({ inheritedReasoningEffort: 'low' });
    const reasoning = wrapper.getComponent(ReasoningSettings);
    expect(reasoning.props('selectedEffort')).toBeUndefined();
    expect(reasoning.props('defaultLabel')).toBe('Low');
    expect(reasoning.props('defaultSource')).toEqual({ label: 'Inherit', description: undefined });
    await reasoning.vm.$emit('update:effort', 'none');
    await flushPromises();
    expect(mockCurrentChat.value.lmParameters.reasoning.effort).toBe('none');
    expect(reasoning.props('defaultLabel')).toBe('Low');
    expect(reasoning.props('defaultSource')).toEqual({ label: 'Inherit', description: undefined });
    await reasoning.vm.$emit('update:effort', undefined);
    await flushPromises();
    expect(mockUpdateChatSettings).toHaveBeenLastCalledWith('chat-1', expect.objectContaining({ lmParameters: expect.objectContaining({ reasoning: { effort: undefined } }) }));
  });

  it('keeps reasoning editable during generation and prevents duplicate pending saves', async () => {
    const wrapper = getWrapper();
    await wrapper.setProps({ isStreaming: true });
    const pending = Promise.withResolvers<void>();
    mockReasoningStore.updateReasoningEffort.mockImplementationOnce(() => pending.promise);
    const reasoning = wrapper.getComponent(ReasoningSettings);
    const control = reasoning.element;
    await reasoning.vm.$emit('update:effort', 'high');
    expect(reasoning.props('disabled')).toBe(true);
    expect(reasoning.element).toBe(control);
    expect(reasoning.get<HTMLButtonElement>('[data-testid="reasoning-effort-low"]').element.disabled).toBe(true);
    await reasoning.vm.$emit('update:effort', 'low');
    expect(mockReasoningStore.updateReasoningEffort).toHaveBeenCalledTimes(1);
    pending.reject(new Error('Storage unavailable'));
    await flushPromises();
    expect(reasoning.props('disabled')).toBe(false);
    expect(reasoning.element).toBe(control);
    expect(reasoning.get<HTMLButtonElement>('[data-testid="reasoning-effort-low"]').element.disabled).toBe(false);
    expect(mockAddToast).toHaveBeenCalledWith({ message: 'Could not save the reasoning setting. Try again.' });
    await reasoning.vm.$emit('update:effort', 'low');
    await flushPromises();
    expect(mockReasoningStore.updateReasoningEffort).toHaveBeenCalledTimes(2);
  });

  it('does not send a composing shortcut or remount the textarea when opening model settings', async () => {
    const wrapper = getWrapper();
    await flushPromises();
    const textarea = wrapper.get<HTMLTextAreaElement>('[data-testid="chat-input"]');
    await textarea.setValue('Draft remains here');
    await textarea.trigger('keydown', { key: 'Enter', ctrlKey: true, isComposing: true });
    await textarea.trigger('keydown', { key: 'Enter', metaKey: true, keyCode: 229 });
    expect(mockSendMessageForChat).not.toHaveBeenCalled();
    await wrapper.getComponent({ name: 'ModelSelector' }).vm.$emit('update:open', true);
    expect(wrapper.get('[data-testid="chat-input"]').element).toBe(textarea.element);
    expect(textarea.element.value).toBe('Draft remains here');
  });

  it('caps the textarea against the pane without requesting another near-bottom scroll', async () => {
    const wrapper = getWrapper();
    await flushPromises();
    const textarea = wrapper.get<HTMLTextAreaElement>('[data-testid="chat-input"]');
    Object.defineProperty(textarea.element, 'scrollHeight', { configurable: true, value: 500 });
    Object.defineProperty(textarea.element, 'offsetHeight', { configurable: true, value: 160 });
    Object.defineProperty(wrapper.element, 'scrollHeight', { configurable: true, value: 240 });
    await wrapper.setProps({ availableSpace: { width: 320, height: 200 } });
    await nextTick();
    expect(parseFloat(textarea.element.style.height)).toBeLessThanOrEqual(112);
    expect(textarea.element.style.overflowY).toBe('auto');
    expect(wrapper.emitted('scroll-to-bottom')).toBeUndefined();
    expect(wrapper.emitted('layout-change')).toBeTruthy();
  });

  it('keeps the shortcut inside the send action and replaces it with Esc while generating', async () => {
    const wrapper = getWrapper();
    const send = wrapper.get('[data-testid="send-button"]');
    expect(send.get('.composer-shortcut').text()).toMatch(/(Ctrl \+|⌘) Enter/);
    await wrapper.setProps({ isStreaming: true });
    const stop = wrapper.get('[data-testid="abort-button"]');
    expect(stop.get('.composer-shortcut').text()).toBe('Esc');
    expect(stop.text()).not.toContain('Enter');
  });

  it('closes attachments during setup without losing the draft and can reopen after setup', async () => {
    const wrapper = getWrapper();
    const textarea = wrapper.get<HTMLTextAreaElement>('[data-testid="chat-input"]');
    await textarea.setValue('Keep my draft');
    await wrapper.get('[data-testid="attach-button"]').trigger('click');
    expect(wrapper.find('[data-testid="attach-menu"]').exists()).toBe(true);
    await wrapper.setProps({ presentation: 'hidden' });
    expect(wrapper.find('[data-testid="attach-menu"]').exists()).toBe(false);
    expect(textarea.element.value).toBe('Keep my draft');
    await wrapper.setProps({ presentation: 'visible' });
    await wrapper.get('[data-testid="attach-button"]').trigger('click');
    expect(wrapper.find('[data-testid="attach-menu"]').exists()).toBe(true);
    expect(wrapper.get('[data-testid="chat-input"]').element).toBe(textarea.element);
  });
});
