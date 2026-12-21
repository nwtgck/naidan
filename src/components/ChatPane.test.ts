import { openChatLocalModelInput } from '@/composables/chat/chat-scoped/chat-local-model-input.test-support';
import type { ChatGroupId, ChatId, MessageId } from '@/01-models/ids';
import { describe, it, expect, vi, beforeEach, afterEach, beforeAll, type Mock } from 'vitest';
import { mount, flushPromises, DOMWrapper, VueWrapper, type GlobalMountOptions } from '@vue/test-utils';
import ChatPane from './ChatPane.vue';
import ChatInput from './ChatInput.vue';
import ModelSelector from './ModelSelector.vue';
import ChatModelRecovery from './ChatModelRecovery.vue';
import ChatLocalModelInput from '@/features/llama-cpp-browser/components/ChatLocalModelInput.vue';
import { nextTick, ref, reactive, computed, type ComputedRef } from 'vue';
import WelcomeScreen from './WelcomeScreen.vue';
import { createRouter, createWebHistory } from 'vue-router';
import { useChatDraft } from '@/composables/useChatDraft';
import { useImageGeneration } from '@/composables/useImageGeneration';
import { contextUsageState } from '@/composables/chat/global/context-usage-state';
import { llamaCppBrowserResources } from '@/features/llama-cpp-browser';
import { setupScrollToMock } from '@/utils/utils.test-support';
import { ensureAllStringsForTest } from '@/strings/utils.test-support';
import type { WeshMount } from '@/features/wesh/types';
import { idToRaw, toChatGroupId, toChatId, toMessageId, toVolumeId } from '@/01-models/ids';

const mockStreamDownload = vi.hoisted(() => vi.fn());
const mockOpenModelSelection = vi.hoisted(() => vi.fn());
const mockOpenAppSettings = vi.hoisted(() => vi.fn());
const mockModelStorage = vi.hoisted(() => ({ revision: 0 }));
const mockModelSelection = ref<'open'>();
vi.mock('@/composables/useAppEntry', () => ({
  useAppEntry: () => ({ modelSelection: mockModelSelection, openSettings: mockOpenAppSettings, openModelSelection: mockOpenModelSelection, homeSelection: ref({ suggestionId: 'gemma-4-e2b', quantizationId: 'qat-q4_0' }) }),
}));
vi.mock('@/utils/stream-download', async importOriginal => ({
  ...await importOriginal<typeof import('@/utils/stream-download')>(),
  downloadStream: mockStreamDownload,
}));

// Mock router
const router = createRouter({
  history: createWebHistory(),
  routes: [{ path: '/', component: {} }],
});

import type { AssistantMessageNode, MessageNode, Chat, Endpoint } from '@/01-models/types';
import { EMPTY_LM_PARAMETERS } from '@/01-models/types';
import { getMessageText } from '@/01-models/message-text';
import type { ChatFlowItem } from '@/composables/useChatDisplayFlow';
import type { ScopedSettingChange } from '@/01-models/scoped-setting-change';
import { applyScopedSettingChangesToChat } from '@/logic/scoped-setting-changes';
import { BROWSER_PROVIDED_LM_MODEL_ID } from '@/features/prompt-api';
import { refreshPromptApiAvailability, TEST_ONLY as promptApiRuntimeTestOnly } from '@/features/prompt-api/runtime';
import { useApproval } from '@/features/tools/composables/useApproval';
import { useChoices } from '@/features/tools/composables/useChoices';
import { APPROVAL_ACTIONS } from '@/features/tools/approval';
import type { ChatLocalModelOperation, ChatLocalModelUi } from '@/composables/chat/chat-scoped/useChatLocalModel';
import { hasChatLocalModelPreparation } from '@/composables/chat/chat-scoped/chat-model-binding-operations';
import { localModelLaunchSession, registerLocalModelLaunchSession, retireLocalModelLaunchSession } from '@/features/llama-cpp-browser/composables/local-model-launch-session';

vi.mock('@/utils/idle-task', () => ({
  scheduleIdleTask: vi.fn(() => ({ cancel: vi.fn() })),
}));

const {
  mockEnsureChatTmpDirectory,
  mockOpenFileExplorer,
  mockGetVolumeDirectoryHandle,
  mockGetNaidanSysfsAccessScope,
} = vi.hoisted(() => ({
  mockEnsureChatTmpDirectory: vi.fn(),
  mockOpenFileExplorer: vi.fn(),
  mockGetVolumeDirectoryHandle: vi.fn(),
  mockGetNaidanSysfsAccessScope: vi.fn(),
}));

// Mock dependencies
// Test the real ChatPane/ChatInput wiring independently of the setup state
// machine, which has deferred-file and download tests in useModelLaunchChat.
const launchComposerOverride = ref<'visible' | 'hidden'>();
const launchVisibilityOverride = ref<boolean>();
const launchSendOverride = ref<boolean>();
const launchHomeOriginOverride = ref<string>();
const mockLaunchReturnHome = vi.fn().mockResolvedValue(undefined);
const chatLocalOperationOverride = ref<ChatLocalModelOperation>();
const mockChatLocalAccept = vi.fn<ChatLocalModelUi['accept']>().mockResolvedValue(undefined);
const mockChatModelAccept = vi.fn<ChatLocalModelUi['accept']>().mockResolvedValue(undefined);
const mockChatLocalChoose = vi.fn<ChatLocalModelUi['choose']>().mockResolvedValue(undefined);
const mockChatLocalRetry = vi.fn<ChatLocalModelUi['retry']>().mockResolvedValue(undefined);
const mockChatLocalCancel = vi.fn<ChatLocalModelUi['cancel']>().mockResolvedValue(undefined);
// Keep the real shared maySend guard. Only operation presentation and the
// file/runtime boundary are controlled; controller tests own those operations.
vi.mock('@/composables/chat/chat-scoped/useChatLocalModel', async importOriginal => {
  const original = await importOriginal<typeof import('@/composables/chat/chat-scoped/useChatLocalModel')>();
  return {
    ...original,
    useChatLocalModel: (args: Parameters<typeof original.useChatLocalModel>[0]) => {
      const state = original.useChatLocalModel(args);
      return {
        ...state,
        operation: computed(() => chatLocalOperationOverride.value ?? state.operation.value),
        accept: args.binding === 'chat' ? mockChatModelAccept : mockChatLocalAccept,
        choose: mockChatLocalChoose,
        retry: mockChatLocalRetry,
        cancel: mockChatLocalCancel,
      };
    },
  };
});
// Browser/profile lifecycle is tested in useFirefoxWebGpuWarning. This suite
// verifies the real pane's eligibility gate and shared notice-slot wiring.
const firefoxWebGpuWarningCandidate = ref(false);
vi.mock('@/features/llama-cpp-browser/composables/useFirefoxWebGpuWarning', () => ({
  useFirefoxWebGpuWarning: ({ enabled }: { enabled: ComputedRef<boolean> }) => ({
    visible: computed(() => enabled.value && firefoxWebGpuWarningCandidate.value),
  }),
}));
vi.mock('@/features/llama-cpp-browser/composables/useModelLaunchChat', async importOriginal => {
  const original = await importOriginal<typeof import('@/features/llama-cpp-browser/composables/useModelLaunchChat')>();
  return {
    ...original,
    useModelLaunchChat: (args: Parameters<typeof original.useModelLaunchChat>[0]) => {
      const state = original.useModelLaunchChat(args);
      return {
        ...state,
        composerVisibility: computed(() => launchComposerOverride.value ?? state.composerVisibility.value),
        visible: computed(() => launchVisibilityOverride.value ?? state.visible.value),
        maySend: computed(() => launchSendOverride.value ?? state.maySend.value),
        homeOriginId: computed(() => launchHomeOriginOverride.value ?? state.homeOriginId.value),
        returnToHome: () => launchHomeOriginOverride.value === undefined ? state.returnToHome() : mockLaunchReturnHome(),
      };
    },
  };
});
// Disk inspection/cancellation is exercised in useMissingLlamaCppBrowserModel.
// This suite keeps that boundary controlled while testing the real pane/input
// policy, including the separate ordinary-Chat notice below.
const recoveryAvailability = ref<'checking' | 'available' | 'missing' | 'unreadable'>('available');
// Geometry is verified separately with controlled viewport/overflow bounds.
vi.mock('@/composables/chat/ui/useChatModelRecoveryLayout', () => ({
  useChatModelRecoveryLayout: () => ({
    layout: computed(() => ({ left: 0, bottom: 120, width: 800, compactHeight: 100, expandedHeight: 600 })),
    scrollMode: computed(() => 'source'),
    measure: vi.fn(),
  }),
}));
vi.mock('@/features/llama-cpp-browser/composables/useMissingLlamaCppBrowserModel', async importOriginal => {
  const original = await importOriginal<typeof import('@/features/llama-cpp-browser/composables/useMissingLlamaCppBrowserModel')>();
  return {
    ...original,
    useMissingLlamaCppBrowserModel: (args: Parameters<typeof original.useMissingLlamaCppBrowserModel>[0]) => {
      const state = original.useMissingLlamaCppBrowserModel(args);
      return {
        ...state,
        availability: recoveryAvailability,
        visible: computed(() => state.modelId.value !== undefined && ['missing', 'unreadable'].includes(recoveryAvailability.value)),
        maySend: computed(() => state.modelId.value === undefined || recoveryAvailability.value === 'available'),
      };
    },
  };
});
const mockSendMessage = vi.fn().mockResolvedValue(true);
const mockAbortChat = vi.fn();
const mockStreaming = ref(false);
const mockAvailableModels = ref<string[]>([]);
const mockFetchingModels = ref(false);
const mockGeneratingTitle = ref(false);
const mockFetchAvailableModels = vi.fn();
const mockFetchModelsForEndpoint = vi.fn<({ endpoint }: { endpoint: Endpoint }) => Promise<string[]>>();
const mockGenerateChatTitle = vi.fn();
const mockAbortTitleGeneration = vi.fn();
const mockCompactCurrentBranch = vi.fn().mockResolvedValue(true);
const mockAbortContextCompact = vi.fn();
const mockRegenerateMessage = vi.fn();
const mockEditMessage = vi.fn();
const mockSwitchVersion = vi.fn();
const mockForkChat = vi.fn().mockResolvedValue('new-id');
const mockToggleChatDebug = vi.fn();
const mockDeleteChat = vi.fn().mockResolvedValue(undefined);
const mockContextCompactProgress = ref<any>({ phase: 'idle' });
const mockRenameChat = vi.fn().mockImplementation(({ newTitle }) => {
  if (mockCurrentChat.value) {
    mockCurrentChat.value.title = newTitle;
  }
});
const mockSaveSettings = vi.fn().mockResolvedValue(undefined);
const mockSetIsOnboardingDismissed = vi.fn();
const mockActiveGenerations = reactive(new Map());
const mockCurrentChat = ref<Chat | null>({
  id: toChatId({ raw: '1' }),
  title: 'Test Chat',
  root: { items: [] } as { items: MessageNode[] },
  currentLeafId: undefined,
  debugEnabled: false,
  originChatId: undefined,
  modelId: undefined as string | undefined,
  lmParameters: EMPTY_LM_PARAMETERS,
  createdAt: Date.now(),
  updatedAt: Date.now(),
});

// Text-only fixtures keep the component contract current without migrating raw DTO data.
function createTextNode({ id, role, text, createdAt }: {
  id: MessageId,
  role: 'user' | 'assistant',
  text: string,
  createdAt: number,
}) {
  const replies: MessageNode['replies'] = { items: [] };
  const common = {
    id,
    createdAt,
    modelId: undefined,
    lmParameters: undefined,
    replies,
    parts: [{ type: 'text' as const, text, completeness: 'complete' as const }],
  };
  switch (role) {
  case 'user': return { ...common, role } satisfies MessageNode;
  case 'assistant': return { ...common, role, interruption: undefined } satisfies MessageNode;
  default: {
    const exhaustive: never = role;
    throw new Error(String(exhaustive));
  }
  }
}

const mockActiveMessages = ref<MessageNode[]>([]);
const mockChatFlowOverride = ref<ChatFlowItem[] | null>(null);

const mockGetLiveChat = vi.fn().mockImplementation((chat) => {
  if (mockCurrentChat.value && idToRaw({ id: mockCurrentChat.value.id }) === (chat.id || chat)) {
    return mockCurrentChat.value;
  }
  return chat;
});

const mockUpdateChatSettings = vi.fn().mockImplementation(({ id, updates }) => {
  if (mockCurrentChat.value && idToRaw({ id: mockCurrentChat.value.id }) === id) {
    Object.assign(mockCurrentChat.value, updates);
  }
});
const mockUpdateChatGroupMetadata = vi.fn().mockImplementation(({ id, updates }) => {
  if (mockCurrentChatGroup.value && mockCurrentChatGroup.value.id === id) {
    Object.assign(mockCurrentChatGroup.value, updates);
  }
});
const mockUpdateChatGroupScopedSettings = vi.fn();
const mockUpdateChatScopedSettings = vi.fn().mockImplementation(async ({
  chatId,
  changes,
}: {
  chatId: ChatId,
  changes: readonly ScopedSettingChange[],
}) => {
  if (mockCurrentChat.value && mockCurrentChat.value.id === chatId) {
    mockCurrentChat.value = applyScopedSettingChangesToChat({
      current: mockCurrentChat.value,
      changes,
      updatedAt: mockCurrentChat.value.updatedAt + 1,
    });
  }
});

const mockOpenChatGroup = vi.fn();
const mockMoveChatToGroup = vi.fn();
const mockUpdateChatModel = vi.fn().mockImplementation(({ id, modelId }) => {
  if (mockCurrentChat.value && mockCurrentChat.value.id === id) {
    mockCurrentChat.value = {
      ...mockCurrentChat.value,
      modelId,
    };
  }
  if (mockResolvedSettings.value) {
    mockResolvedSettings.value = {
      ...mockResolvedSettings.value,
      modelId,
      sources: {
        ...mockResolvedSettings.value.sources,
        modelId: 'chat',
      },
    };
  }
});
const mockSaveChat = vi.fn();
const mockCurrentChatGroup = ref<any>(null);
const mockChatGroups = ref<any[]>([]);
const mockResolvedSettings = ref<any>(null);
const mockInheritedSettings = ref<any>(null);
const mockSettings = ref<any>({
  endpoint: { type: 'openai', url: 'http://localhost' },
  defaultModelId: 'global-default-model',
  storageType: 'opfs',
  mounts: [],
});
const mockTmpHandle = { kind: 'directory', name: 'tmp' } as FileSystemDirectoryHandle;


vi.mock('@/composables/useAppPresentation', () => ({
  isAppInteractionEnabled: ({ interaction }: { interaction: string }) => interaction === 'enabled',
  useAppPresentation: () => ({
    appInteraction: {
      __v_isRef: true,
      value: 'enabled',
    },
  }),
}));

vi.mock('../composables/useChatWhichExistsOnlyForLegacyTestsThatMustNotBeRemovedAndMustNeverBeUsedInProduction.test-support', () => ({
  useChatWhichExistsOnlyForLegacyTestsThatMustNotBeRemovedAndMustNeverBeUsedInProduction: () => ({
    currentChat: mockCurrentChat,
    currentChatGroup: mockCurrentChatGroup,
    chatGroups: mockChatGroups,
    resolvedSettings: mockResolvedSettings.value || ref({
      endpoint: { type: 'openai', url: 'http://localhost' },
      lmParameters: { reasoning: { effort: undefined } },
    }),
    inheritedSettings: mockInheritedSettings,
    sendMessage: mockSendMessage,
    renameChat: mockRenameChat,
    updateChatModel: mockUpdateChatModel,
    saveChat: mockSaveChat,
    streaming: mockStreaming,
    activeGenerations: mockActiveGenerations,
    toggleDebug: vi.fn(() => {
      if (mockCurrentChat.value) {
        mockCurrentChat.value.debugEnabled = !mockCurrentChat.value.debugEnabled;
      }
    }),
    activeMessages: mockActiveMessages,
    getSiblings: vi.fn().mockReturnValue([]),
    editMessage: vi.fn(),
    switchVersion: vi.fn(),
    abortChat: mockAbortChat,
    availableModelIds: mockAvailableModels,
    fetchingModelIds: mockFetchingModels,
    generatingTitle: mockGeneratingTitle,
    fetchAvailableModels: mockFetchAvailableModels,
    generateChatTitle: mockGenerateChatTitle,
    abortTitleGeneration: mockAbortTitleGeneration,
    isGeneratingTitle: vi.fn(({ chatId: _chatId }) => mockGeneratingTitle.value),
    forkChat: vi.fn().mockResolvedValue('new-id'),
    openChatGroup: mockOpenChatGroup,
    moveChatToGroup: mockMoveChatToGroup,
    getLiveChat: mockGetLiveChat,
    updateChatSettings: mockUpdateChatSettings,
    updateChatGroupMetadata: mockUpdateChatGroupMetadata,
    ensureChatTmpDirectory: mockEnsureChatTmpDirectory,
    isTaskRunning: vi.fn((id: string) => mockStreaming.value || mockActiveGenerations.has(id)),
    isProcessing: vi.fn((id: string) => mockStreaming.value || mockActiveGenerations.has(id)),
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
    getSortedImageModelIds: vi.fn(() => []),
    imageModeMap: ref({}),
    imageResolutionMap: ref({}),
    imageCountMap: ref({}),
    imagePersistAsMap: ref({}),
    imageModelOverrideMap: ref({}),
    getReasoningEffort: vi.fn(({ chatId }) => {
      if (mockCurrentChat.value && idToRaw({ id: mockCurrentChat.value.id }) === chatId) {
        return mockCurrentChat.value.lmParameters?.reasoning?.effort;
      }
      return undefined;
    }),
    updateReasoningEffort: vi.fn(({ chatId, effort }) => {
      if (mockCurrentChat.value && idToRaw({ id: mockCurrentChat.value.id }) === chatId) {
        const lmParameters = { ...(mockCurrentChat.value.lmParameters || EMPTY_LM_PARAMETERS), reasoning: { effort } };
        mockCurrentChat.value.lmParameters = lmParameters;
      }
    }),
    chatFlow: computed(() => mockChatFlowOverride.value ?? mockActiveMessages.value.map(m => ({
      type: 'message',
      key: JSON.stringify([idToRaw({ id: m.id }), 'content']),
      node: m,
      partContent: getMessageText({ message: m }),
      mode: 'content',
      flow: { position: 'standalone', nesting: 'none' },
      isFirstInNode: true,
      isLastInNode: true,
      isFirstInTurn: true,
    }))),
    isThinkingActive: vi.fn(() => false),
    isWaitingResponse: vi.fn(() => false),
  }),
}));

vi.mock('../composables/chat/chat-scoped/useChatCompact', () => ({
  useChatCompact: () => ({
    progress: mockContextCompactProgress,
    run: mockCompactCurrentBranch,
    abort: mockAbortContextCompact,
  }),
}));

vi.mock('../composables/chat/ui/useCurrentChatState', () => ({
  useCurrentChatState: () => ({
    currentChat: computed(() => mockCurrentChat.value),
    currentChatGroup: computed(() => mockCurrentChatGroup.value),
    currentChatId: computed(() => mockCurrentChat.value?.id),
    activeMessages: computed(() => mockActiveMessages.value),
    allMessages: computed(() => mockActiveMessages.value),
    resolvedSettings: computed(() => mockResolvedSettings.value),
    inheritedSettings: computed(() => mockInheritedSettings.value),
    chatGroups: computed(() => mockChatGroups.value),
  }),
}));

vi.mock('../composables/chat/ui/useChatPaneState', () => ({
  useChatPaneState: () => ({
    chat: computed(() => mockCurrentChat.value),
    chatGroup: computed(() => mockCurrentChatGroup.value),
    activeMessages: computed(() => mockActiveMessages.value),
    allMessages: computed(() => mockActiveMessages.value),
    resolvedSettings: computed(() => mockResolvedSettings.value),
    inheritedSettings: computed(() => mockInheritedSettings.value),
    chatGroups: computed(() => mockChatGroups.value),
  }),
}));

vi.mock('../composables/chat/ui/useChatLifecycle', () => ({
  useChatLifecycle: () => ({
    deleteChat: mockDeleteChat,
  }),
}));

vi.mock('../composables/chat/chat-activity-queries', () => ({
  isChatProcessing: ({ chatId }: { chatId: string }) =>
    !!mockCurrentChat.value && idToRaw({ id: mockCurrentChat.value.id }) === chatId && (mockStreaming.value || mockActiveGenerations.has(chatId)),
  getChatContextCompactProgress: ({ chatId }: { chatId: string }) =>
    mockCurrentChat.value?.id !== undefined && idToRaw({ id: mockCurrentChat.value.id }) === chatId ? mockContextCompactProgress.value : { phase: 'idle' },
  isChatGeneratingTitle: ({ chatId }: { chatId: string }) =>
    mockCurrentChat.value?.id !== undefined && idToRaw({ id: mockCurrentChat.value.id }) === chatId ? mockGeneratingTitle.value : false,
}));

function mountChatPane({
  props,
  attachTo,
  global,
}: {
  props?: {
    chatId?: ChatId,
    autoSendPrompt?: string,
    targetMessageId?: MessageId,
  },
  attachTo?: Element | string,
  global?: GlobalMountOptions,
} = {}) {
  return mount(ChatPane, {
    props: {
      chatId: props?.chatId ?? mockCurrentChat.value?.id ?? toChatId({ raw: '1' }),
      autoSendPrompt: props?.autoSendPrompt,
      targetMessageId: props?.targetMessageId,
    },
    attachTo,
    global: {
      ...global,
      stubs: {
        MessageActionsMenu: {
          props: ['isOpen'],
          template: '<div v-if="isOpen"><slot /></div>',
        },
        ...(Array.isArray(global?.stubs)
          ? Object.fromEntries(global.stubs.map(name => [name, true]))
          : global?.stubs),
      },
    },
  });
}

const paneCspHintStub = {
  props: ['target', 'presentation', 'activityForDisplayOnly'],
  data: () => ({ expanded: false }),
  template: '<aside v-if="target" data-testid="pane-csp-hint" :data-endpoint="target.endpoint" :data-api-path="target.apiPath" :data-presentation="presentation"><button data-testid="pane-csp-trigger" :aria-expanded="expanded" @click="expanded = !expanded">Connection notice</button><div v-if="expanded" data-testid="pane-csp-details">Embedded connection details</div></aside>',
};

vi.mock('@/composables/useChatDisplayFlow', async importOriginal => ({
  ...await importOriginal<typeof import('@/composables/useChatDisplayFlow')>(),
  useChatDisplayFlow: () => ({
    chatFlow: computed(() => mockChatFlowOverride.value ?? mockActiveMessages.value.map(m => ({
      type: 'message',
      key: JSON.stringify([idToRaw({ id: m.id }), 'content']),
      node: m,
      partContent: getMessageText({ message: m }),
      mode: 'content',
      flow: { position: 'standalone', nesting: 'none' },
      isFirstInNode: true,
      isLastInNode: true,
      isFirstInTurn: true,
    }))),
    isThinkingActive: vi.fn(() => false),
    isWaitingResponse: vi.fn(() => false),
  }),
}));

vi.mock('../composables/chat/useChatConversation', () => ({
  useChatConversation: () => ({
    sendMessage: ({ chatId, content, parentId, attachments, lmParameters }: {
      chatId: string,
      content: string,
      parentId: string | null | undefined,
      attachments: unknown[] | undefined,
      lmParameters: unknown,
    }) => mockSendMessage({
      chatId,
      content,
      parentId,
      attachments,
      lmParameters,
    }),
    regenerateMessage: ({ chatId, failedMessageId }: { chatId: string, failedMessageId: string }) =>
      mockRegenerateMessage({
        chatId,
        failedMessageId,
      }),
    abort: ({ chatId }: { chatId: string }) => mockAbortChat({ chatId }),
  }),
}));

vi.mock('../composables/chat/useChatBranches', () => ({
  useChatBranches: () => ({
    editMessage: ({ chatId, messageId, newContent, lmParameters }: {
      chatId: string,
      messageId: string,
      newContent: string,
      lmParameters: unknown,
    }) => mockEditMessage({
      chatId,
      messageId,
      newContent,
      lmParameters,
    }),
    switchVersion: ({ chatId, messageId }: { chatId: string, messageId: string }) =>
      mockSwitchVersion({
        chatId,
        messageId,
      }),
    forkChat: ({ chatId, messageId }: { chatId: string, messageId: string }) =>
      mockForkChat({
        chatId,
        messageId,
      }),
  }),
}));

vi.mock('../composables/chat/useChatCompaction', () => ({
  useChatCompaction: () => ({
    compactCurrentBranch: ({ chatId, keepRecentMessages, instructionOverride }: {
      chatId: string,
      keepRecentMessages: number,
      instructionOverride: string | undefined,
    }) => mockCompactCurrentBranch({
      chatId,
      keepRecentMessages,
      instructionOverride,
    }),
    abort: ({ chatId }: { chatId: string }) =>
      mockAbortContextCompact({ chatId }),
  }),
}));

vi.mock('../composables/chat/useChatGroups', () => ({
  useChatGroups: () => ({
    moveChatToGroup: ({ chatId, chatGroupId }: { chatId: string, chatGroupId: string | null }) =>
      mockMoveChatToGroup({
        chatId,
        targetGroupId: chatGroupId,
      }),
    updateChatGroupMetadata: ({ chatGroupId, updates }: {
      chatGroupId: string,
      updates: Record<string, unknown>,
    }) =>
      mockUpdateChatGroupMetadata({
        id: chatGroupId,
        updates,
      }),
    updateScopedSettings: ({ chatGroupId, changes }: {
      chatGroupId: string,
      changes: readonly unknown[],
    }) => mockUpdateChatGroupScopedSettings({ chatGroupId, changes }),
  }),
}));

vi.mock('../composables/chat/useChatTitle', () => ({
  useChatTitle: () => ({
    generateTitle: ({ chatId, signal, titleModelIdOverride }: {
      chatId: string,
      signal: AbortSignal | undefined,
      titleModelIdOverride: string | undefined,
    }) =>
      mockGenerateChatTitle({
        chatId,
        signal,
        titleModelIdOverride,
      }),
    abortTitleGeneration: ({ chatId }: { chatId: string }) =>
      mockAbortTitleGeneration({
        chatId,
      }),
  }),
}));

vi.mock('../composables/chat/useChatMetadata', () => ({
  useChatMetadata: () => ({
    rename: ({ chatId, title }: { chatId: string, title: string }) =>
      mockRenameChat({
        id: chatId,
        newTitle: title,
      }),
    toggleDebug: ({ chatId }: { chatId: string }) => {
      mockToggleChatDebug();
      if (mockCurrentChat.value?.id !== undefined && idToRaw({ id: mockCurrentChat.value.id }) === chatId) {
        mockCurrentChat.value = {
          ...mockCurrentChat.value,
          debugEnabled: !mockCurrentChat.value.debugEnabled,
        };
      }
    },
    updateModel: ({ chatId, modelId }: { chatId: string, modelId: string | undefined }) => {
      if (mockCurrentChat.value?.id !== undefined && idToRaw({ id: mockCurrentChat.value.id }) === chatId) {
        mockCurrentChat.value = {
          ...mockCurrentChat.value,
          modelId,
        };
        queueMicrotask(() => {
          if (mockCurrentChat.value?.id !== undefined && idToRaw({ id: mockCurrentChat.value.id }) === chatId) {
            mockCurrentChat.value = {
              ...mockCurrentChat.value,
              modelId,
            };
          }
        });
        setTimeout(() => {
          if (mockCurrentChat.value?.id !== undefined && idToRaw({ id: mockCurrentChat.value.id }) === chatId) {
            mockCurrentChat.value = {
              ...mockCurrentChat.value,
              modelId,
            };
          }
        }, 0);
      }

      return mockUpdateChatModel({
        id: chatId,
        modelId,
      });
    },
    updateSettings: ({ chatId, updates }: { chatId: string, updates: Record<string, unknown> }) =>
      mockUpdateChatSettings({
        id: chatId,
        updates,
      }),
    updateScopedSettings: ({ chatId, changes }: {
      chatId: ChatId,
      changes: readonly ScopedSettingChange[],
    }) => mockUpdateChatScopedSettings({ chatId, changes }),
    reasoningEffort: ({ chatId }: { chatId: { value: string } }) =>
      computed(() => mockCurrentChat.value?.id !== undefined && idToRaw({ id: mockCurrentChat.value.id }) === chatId.value ? mockCurrentChat.value?.lmParameters?.reasoning?.effort : undefined),
    updateReasoningEffort: ({ chatId, effort }: { chatId: string, effort: 'none' | 'low' | 'medium' | 'high' | undefined }) => {
      if (mockCurrentChat.value?.id !== undefined && idToRaw({ id: mockCurrentChat.value.id }) === chatId) {
        mockCurrentChat.value = {
          ...mockCurrentChat.value,
          lmParameters: {
            ...(mockCurrentChat.value.lmParameters || EMPTY_LM_PARAMETERS),
            reasoning: { effort },
          },
        };
      }
    },
  }),
}));

vi.mock('../composables/chat/useChatModels', () => ({
  useChatModels: () => ({
    availableModelIds: mockAvailableModels,
    fetchingModelIds: computed(() => mockFetchingModels.value),
    fetchModelIdsForChat: ({ chatId }: { chatId: string }) =>
      mockFetchAvailableModels({
        chatId,
        customEndpoint: undefined,
      }),
    fetchModelIdsForGlobalEndpoint: vi.fn(),
    fetchModelIdsForEndpoint: mockFetchModelsForEndpoint,
  }),
}));

vi.mock('../composables/chat/useChatMounts', () => ({
  useChatMounts: () => ({
    getMounts: ({ chatId }: { chatId: { value: string } }) => computed(() => {
      if (mockCurrentChat.value?.id === undefined || idToRaw({ id: mockCurrentChat.value.id }) !== chatId.value) {
        return [];
      }

      return mockCurrentChat.value?.mounts ?? [];
    }),
    addMount: vi.fn(),
    removeMount: vi.fn(),
    updateMount: vi.fn(),
  }),
}));

vi.mock('../composables/chat/useChatImageGeneration', () => ({
  useChatImageGeneration: () => ({
    availableModelIds: mockAvailableModels,
    isImageMode: computed(() => false),
    resolution: computed(() => ({ width: 512, height: 512 })),
    count: computed(() => 1),
    persistAs: computed(() => 'original'),
    steps: computed(() => undefined),
    seed: computed(() => 'browser_random'),
    selectedImageModelId: computed(() => undefined),
    toggleImageMode: vi.fn(),
    updateResolution: vi.fn(),
    updateCount: vi.fn(),
    updatePersistAs: vi.fn(),
    updateSteps: vi.fn(),
    updateSeed: vi.fn(),
    setImageModel: vi.fn(),
    sendImageRequest: vi.fn().mockResolvedValue(true),
  }),
}));

vi.mock('@/features/wesh/chat-worker-mounts', () => ({
  buildWorkerMountsForChat: vi.fn(async ({
    chatMounts,
    chatGroupMounts,
    chatId,
    chatGroupId,
    naidanSysfsAccessScope,
  }: {
    chatMounts: Array<{ type: string, volumeId?: string, mountPath: string, readOnly: boolean }>,
    chatGroupMounts: Array<{ type: string, volumeId?: string, mountPath: string, readOnly: boolean }> | undefined,
    chatId: ChatId | undefined,
    chatGroupId: ChatGroupId | undefined,
    naidanSysfsAccessScope: string,
  }) => {
    const mounts: WeshMount[] = [];

    if (chatId !== undefined && mockSettings.value.storageType === 'opfs') {
      mounts.push({ type: 'directory', path: '/tmp', handle: mockTmpHandle, readOnly: false });
    }

    if (naidanSysfsAccessScope !== 'none' && chatId !== undefined) {
      mounts.push({
        type: 'naidan_sysfs',
        path: '/sys/fs/naidan',
        readOnly: true,
        storageType: mockSettings.value.storageType,
        visibility: naidanSysfsAccessScope as 'current_chat_only' | 'current_chat_with_chat_group' | 'main_chats',
        binaryObjectAccess: 'data',
        currentChatId: chatId,
        currentChatGroupId: chatGroupId,
      });
    }

    for (const mount of mockSettings.value.mounts ?? []) {
      if (mount.type !== 'volume') {
        continue;
      }
      const handle = await mockGetVolumeDirectoryHandle({ volumeId: mount.volumeId });
      if (handle !== undefined) {
        mounts.push({ type: 'directory', path: mount.mountPath, handle, readOnly: mount.readOnly });
      }
    }

    for (const mount of chatGroupMounts ?? []) {
      if (mount.type !== 'volume') {
        continue;
      }
      const handle = await mockGetVolumeDirectoryHandle({ volumeId: mount.volumeId! });
      if (handle !== undefined) {
        mounts.push({ type: 'directory', path: mount.mountPath, handle, readOnly: mount.readOnly });
      }
    }

    for (const mount of chatMounts ?? []) {
      if (mount.type !== 'volume') {
        continue;
      }
      const handle = await mockGetVolumeDirectoryHandle({ volumeId: mount.volumeId! });
      if (handle !== undefined) {
        mounts.push({ type: 'directory', path: mount.mountPath, handle, readOnly: mount.readOnly });
      }
    }

    return mounts;
  }),
}));

vi.mock('../composables/useChatWeshTerminalSessions', () => ({
  useChatWeshTerminalSessions: vi.fn(() => ({
    createChatWorkerSession: vi.fn(),
    ensureActiveSession: vi.fn(),
    reopenSessionIfNeeded: vi.fn(),
    closeSession: vi.fn(),
    closeAllSessions: vi.fn(),
    sessions: ref([]),
    activeSessionId: ref(undefined),
  })),
}));

vi.mock('../composables/useSettings', () => ({
  useSettings: () => ({
    settings: mockSettings,
    availableModelIds: mockAvailableModels,
    isFetchingModelIds: mockFetchingModels,
    fetchModelIds: mockFetchAvailableModels,
    save: mockSaveSettings,
    setIsOnboardingDismissed: mockSetIsOnboardingDismissed,
    setFakeLmDebugModeStatus: mockSetFakeLmDebugModeStatus,
  }),
}));

// Mock Mermaid to avoid "document is not defined" errors during tests
vi.mock('mermaid', () => ({
  default: {
    initialize: vi.fn(),
    render: vi.fn().mockResolvedValue({ svg: '<svg></svg>' }),
  },
}));




const { mockAddToast, mockFakeLmDebugModeAvailability, mockGenerateChatShareURL, mockSetFakeLmDebugModeStatus } = vi.hoisted(() => ({
  mockAddToast: vi.fn(),
  mockFakeLmDebugModeAvailability: { value: 'available' },
  mockGenerateChatShareURL: vi.fn(),
  mockSetFakeLmDebugModeStatus: vi.fn(),
}));

vi.mock('../composables/useToast', () => ({
  useToast: () => ({
    addToast: mockAddToast,
  }),
}));

vi.mock('../features/import-export/chat-url-share', () => ({
  generateChatShareURL: mockGenerateChatShareURL,
}));


vi.mock('@/features/fake-lm', () => ({
  FAKE_LM_ENDPOINT_URL: 'https://fake-lm.invalid',
  useFakeLmDebugMode: () => ({
    fakeLmDebugModeAvailability: mockFakeLmDebugModeAvailability,
  }),
}));

vi.mock('../features/file-explorer/composables/useFileExplorerModal', () => ({
  useFileExplorerModal: () => ({
    openFileExplorer: mockOpenFileExplorer,
  }),
}));

vi.mock('../storage/service', () => ({
  storageService: {
    getModelLaunch: () => undefined,
    captureModelLaunchStorage: () => {
      const revision = mockModelStorage.revision;
      return () => revision === mockModelStorage.revision;
    },
    captureSettingsStorage: () => () => true,
    getVolumeDirectoryHandle: mockGetVolumeDirectoryHandle,
    getFile: vi.fn().mockResolvedValue(new Blob([])),
    subscribeToChanges: vi.fn(),
    subscribeLocalModelPromotions: vi.fn(() => () => {}),
  },
}));

vi.mock('../features/tools/composables/useChatWeshPreferences', () => ({
  useChatWeshPreferences: () => ({
    getNaidanSysfsAccessScope: mockGetNaidanSysfsAccessScope,
  }),
}));

// Mock navigator.clipboard
Object.defineProperty(navigator, 'clipboard', {
  value: {
    writeText: vi.fn().mockResolvedValue(undefined),
  },
  configurable: true,
});

let wrapper: VueWrapper<any> | null = null;

function resetMocks() {
  mockModelStorage.revision++;
  launchComposerOverride.value = undefined;
  launchVisibilityOverride.value = undefined;
  launchSendOverride.value = undefined;
  launchHomeOriginOverride.value = undefined;
  chatLocalOperationOverride.value = undefined;
  firefoxWebGpuWarningCandidate.value = false;
  recoveryAvailability.value = 'available';
  const { TEST_ONLY: { clearAllDrafts } } = useChatDraft();
  clearAllDrafts();
  vi.useRealTimers();
  vi.clearAllMocks();
  mockFetchModelsForEndpoint.mockReset().mockResolvedValue([]);
  mockChatLocalAccept.mockResolvedValue(undefined);
  mockChatModelAccept.mockResolvedValue(undefined);
  mockModelSelection.value = undefined;
  mockChatLocalChoose.mockResolvedValue(undefined);
  mockChatLocalRetry.mockResolvedValue(undefined);
  mockChatLocalCancel.mockReset().mockResolvedValue(undefined);
  mockRenameChat.mockImplementation(({ newTitle }) => {
    if (mockCurrentChat.value) {
      mockCurrentChat.value.title = newTitle;
    }
  });
  mockUpdateChatSettings.mockImplementation(({ id, updates }) => {
    if (mockCurrentChat.value && mockCurrentChat.value.id === id) {
      Object.assign(mockCurrentChat.value, updates);
    }
  });
  mockUpdateChatGroupMetadata.mockImplementation(({ id, updates }) => {
    if (mockCurrentChatGroup.value && mockCurrentChatGroup.value.id === id) {
      Object.assign(mockCurrentChatGroup.value, updates);
    }
  });
  mockUpdateChatModel.mockImplementation(({ id, modelId }) => {
    if (mockCurrentChat.value && mockCurrentChat.value.id === id) {
      mockCurrentChat.value = {
        ...mockCurrentChat.value,
        modelId,
      };
    }
    if (mockResolvedSettings.value) {
      mockResolvedSettings.value = {
        ...mockResolvedSettings.value,
        modelId,
        sources: {
          ...mockResolvedSettings.value.sources,
          modelId: 'chat',
        },
      };
    }
  });
  mockFakeLmDebugModeAvailability.value = 'available';
  mockStreaming.value = false;
  mockGeneratingTitle.value = false;
  mockActiveGenerations.clear();
  mockActiveMessages.value = [];
  mockChatFlowOverride.value = null;
  mockChatGroups.value = [];
  mockCurrentChatGroup.value = null;
  mockAvailableModels.value = ['model-1', 'model-2'];
  mockFetchingModels.value = false;
  mockContextCompactProgress.value = { phase: 'idle' };
  mockResolvedSettings.value = {
    endpoint: { type: 'openai', url: 'http://localhost' },
    modelId: 'global-default-model',
    sources: { endpoint: 'global', modelId: 'global', titleModelId: 'global' },
  };
  mockInheritedSettings.value = {
    endpoint: { type: 'openai', url: 'http://localhost' },
    modelId: 'global-default-model',
    sources: { modelId: 'global' },
  };
  mockCurrentChat.value = {
    id: toChatId({ raw: '1' }),
    title: 'Test Chat',
    root: { items: [] },
    currentLeafId: undefined,
    debugEnabled: false,
    originChatId: undefined,
    modelId: undefined,
    createdAt: Date.now(),
    updatedAt: Date.now(),
  };
  mockSettings.value = {
    endpoint: { type: 'openai', url: 'http://localhost' },
    defaultModelId: 'global-default-model',
    storageType: 'opfs',
    mounts: [],
  };
  mockEnsureChatTmpDirectory.mockResolvedValue({
    mountPath: '/tmp',
    handle: mockTmpHandle,
  });
  mockCompactCurrentBranch.mockResolvedValue(true);
  mockGetNaidanSysfsAccessScope.mockReturnValue('current_chat_with_chat_group');
  mockOpenFileExplorer.mockReset();
  mockGetVolumeDirectoryHandle.mockImplementation(({ volumeId }: { volumeId: string }) => {
    return Promise.resolve({ kind: 'directory', name: volumeId } as FileSystemDirectoryHandle);
  });
}

describe('ChatPane UI States', () => {
  beforeEach(() => {
    resetMocks();
    document.body.innerHTML = '<div id="app"></div>';
    setupScrollToMock();
  });

  afterEach(() => {
    if (wrapper) {
      wrapper.unmount();
      wrapper = null;
    }
    document.body.innerHTML = '';
  });

  it('should keep the input textarea enabled during streaming', async () => {
    mockStreaming.value = true;
    wrapper = mountChatPane( {
      global: { plugins: [router] },
    });

    const textarea = wrapper.find('[data-testid="chat-input"]');
    expect((textarea.element as HTMLTextAreaElement).disabled).toBe(false);
  });

  it('keeps Workflow conversion actions out of the ordinary chat view', async () => {
    mockActiveMessages.value = [createTextNode({ id: toMessageId({ raw: 'message' }), role: 'user', text: 'Existing conversation', createdAt: 1 })];
    wrapper = mountChatPane({ global: { plugins: [router] } });
    await flushPromises();
    expect(wrapper.find('[data-testid="chat-copy-to-workflow"]').exists()).toBe(false);
  });

  it('shows the current chat group beside the model badge when the chat belongs to a group', () => {
    mockChatGroups.value = [
      {
        id: 'group-1',
        name: 'Research Notes',
        items: [],
        isCollapsed: false,
        updatedAt: Date.now(),
      },
    ];
    mockCurrentChat.value = {
      ...mockCurrentChat.value!,
      groupId: toChatGroupId({ raw: 'group-1' }),
    };

    wrapper = mountChatPane( {
      attachTo: document.body,
      global: { plugins: [router] },
    });

    const badge = wrapper.find('[data-testid="chat-group-badge"]');
    expect(badge.exists()).toBe(true);
    expect(badge.text()).toContain('Research Notes');
    expect(badge.attributes('title')).toBe('Group: Research Notes');
  });

  it('hides the chat group badge when the chat is not in a group', () => {
    mockChatGroups.value = [
      {
        id: 'group-1',
        name: 'Research Notes',
        items: [],
        isCollapsed: false,
        updatedAt: Date.now(),
      },
    ];
    mockCurrentChat.value = {
      ...mockCurrentChat.value!,
      groupId: null,
    };

    wrapper = mountChatPane( {
      attachTo: document.body,
      global: { plugins: [router] },
    });

    expect(wrapper.find('[data-testid="chat-group-badge"]').exists()).toBe(false);
  });

  it('opens compact context settings from the header more actions menu', async () => {
    mockActiveMessages.value = Array.from({ length: 7 }, (_, index) => (createTextNode({ id: toMessageId({ raw: `message-${index + 1}` }), role: index % 2 === 0 ? 'user' : 'assistant', text: `Message ${index + 1}`, createdAt: index + 1 }))) as MessageNode[];

    wrapper = mountChatPane( {
      global: { plugins: [router] },
    });

    await wrapper.find('[data-testid="more-actions-button"]').trigger('click');
    await wrapper.find('[data-testid="compact-context-button"]').trigger('click');

    expect(wrapper.findComponent({ name: 'ContextCompactSettingsDialog' }).exists()).toBe(true);
    expect(mockCompactCurrentBranch).not.toHaveBeenCalled();
  });

  it('shows the context dialog for a branch with no measured request and closes it on navigation', async () => {
    wrapper = mountChatPane({ global: { plugins: [router], stubs: { teleport: true } } });
    await wrapper.get('[data-testid="more-actions-button"]').trigger('click');
    expect(wrapper.find('[data-testid="context-usage-menu-percent"]').exists()).toBe(false);
    await wrapper.get('[data-testid="open-context-usage-button"]').trigger('click');
    await import('./ContextUsageDialog.vue');
    await flushPromises();
    expect(wrapper.get('[data-testid="context-usage-dialog"]').find('[role="status"]').exists()).toBe(true);
    expect(wrapper.find('[data-testid="context-usage-window"]').exists()).toBe(false);

    await wrapper.setProps({ chatId: toChatId({ raw: 'different-chat' }) });
    expect(wrapper.find('[data-testid="context-usage-dialog"]').exists()).toBe(false);
  });

  it('keeps KV capacity from the exact measured allocation during the next request', async () => {
    const chat = mockCurrentChat.value!;
    const assistant = {
      ...createTextNode({ id: toMessageId({ raw: 'context-assistant' }), role: 'assistant', text: 'Reply', createdAt: 1 }),
      role: 'assistant' as const,
      interruption: undefined,
      modelId: 'local/model',
    };
    chat.root.items = [assistant];
    chat.currentLeafId = assistant.id;
    mockActiveMessages.value = [assistant];
    using _usage = { [Symbol.dispose]: () => contextUsageState.clearChat({ chatId: chat.id }) };
    const owner = new AbortController().signal;
    contextUsageState.start({ chatId: chat.id, owner });
    contextUsageState.observe({ chatId: chat.id, owner, node: assistant, event: { type: 'started', messageId: assistant.id } });
    contextUsageState.observe({
      chatId: chat.id,
      owner,
      node: assistant,
      event: {
        type: 'finished',
        messageId: assistant.id,
        result: {
          type: 'finished',
          next: 'user',
          contextUsage: {
            inputTokens: 64,
            inputContextSlots: 64,
            contextCapacityTokens: 256,
            maximumOutputTokens: 32,
            reusedInputTokens: 40,
            modelAllocation: { runtimeId: 'runtime', allocationId: 'allocation' },
          },
        },
      },
    });
    contextUsageState.finish({ chatId: chat.id, owner });
    using status = vi.spyOn(llamaCppBrowserResources, 'getStatus').mockReturnValue('resident');
    using read = vi.spyOn(llamaCppBrowserResources, 'readMemorySnapshot').mockResolvedValue({
      allocations: [
        { resourceId: assistant.modelId, runtimeId: 'other-runtime', allocationId: 'allocation', webGpu: { status: 'measured', trackedBytes: '1048576', kvCacheBytes: '1048576' } },
        { resourceId: assistant.modelId, runtimeId: 'runtime', allocationId: 'other-allocation', webGpu: { status: 'measured', trackedBytes: '2097152', kvCacheBytes: '2097152' } },
        { resourceId: assistant.modelId, runtimeId: 'runtime', allocationId: 'allocation', webGpu: { status: 'measured', trackedBytes: '26214400', kvCacheBytes: '26214400' } },
      ],
    });
    wrapper = mountChatPane({ global: { plugins: [router], stubs: { teleport: true } } });
    expect(read).not.toHaveBeenCalled();
    await wrapper.get('[data-testid="more-actions-button"]').trigger('click');
    expect(wrapper.get('[data-testid="context-usage-menu-percent"]').text()).toBe('25%');
    expect(read).not.toHaveBeenCalled();
    await wrapper.get('[data-testid="open-context-usage-button"]').trigger('click');
    await import('./ContextUsageDialog.vue');
    await flushPromises();
    expect(wrapper.get('[data-testid="context-usage-kv-cache"]').text()).toBe('25 MiB');
    expect(read).toHaveBeenCalledOnce();

    const pending = {
      ...createTextNode({ id: toMessageId({ raw: 'pending-assistant' }), role: 'assistant', text: '', createdAt: 3 }),
      role: 'assistant' as const,
      interruption: undefined,
      modelId: assistant.modelId,
    };
    const user = createTextNode({ id: toMessageId({ raw: 'next-prompt' }), role: 'user', text: 'Continue', createdAt: 2 });
    user.replies.items.push(pending);
    assistant.replies.items.push(user);
    chat.currentLeafId = pending.id;
    status.mockReturnValue('busy');
    const nextOwner = new AbortController().signal;
    contextUsageState.start({ chatId: chat.id, owner: nextOwner });
    contextUsageState.prepare({ chatId: chat.id, owner: nextOwner, node: pending });
    await flushPromises();
    const dialog = wrapper.get('[data-testid="context-usage-dialog"]');
    expect(dialog.get('[role="status"]').text()).toBe('Usage updates when this request finishes.');
    expect(dialog.get('[data-testid="context-usage-kv-cache"]').text()).toBe('25 MiB');
    expect(read).toHaveBeenCalledOnce();
    await wrapper.get('[data-testid="context-usage-close"]').trigger('click');
    await wrapper.get('[data-testid="more-actions-button"]').trigger('click');
    expect(wrapper.get('[data-testid="context-usage-menu-percent"]').text()).toBe('25%');
    expect(read).toHaveBeenCalledOnce();
  });

  it('runs compact context after confirming the settings dialog', async () => {
    mockActiveMessages.value = Array.from({ length: 9 }, (_, index) => (createTextNode({ id: toMessageId({ raw: `message-${index + 1}` }), role: index % 2 === 0 ? 'user' : 'assistant', text: `Message ${index + 1}`, createdAt: index + 1 }))) as MessageNode[];

    wrapper = mountChatPane( {
      global: { plugins: [router] },
    });

    await wrapper.find('[data-testid="more-actions-button"]').trigger('click');
    await wrapper.find('[data-testid="compact-context-button"]').trigger('click');
    await wrapper.findComponent({ name: 'ContextCompactSettingsDialog' }).vm.$emit('confirm', {
      keepCount: 6,
      instruction: 'Edited compact prompt',
    });

    expect(mockCompactCurrentBranch).toHaveBeenCalledWith({
      chatId: toChatId({ raw: '1' }),
      keepRecentMessages: 6,
      instructionOverride: 'Edited compact prompt',
    });
  });

  it('renders the compact progress strip while compacting', () => {
    mockContextCompactProgress.value = {
      phase: 'requesting_model',
      compactedMessageCount: 4,
      suffixMessageCount: 6,
      requestPreview: `\
[user]
Question`,
    };

    wrapper = mountChatPane( {
      global: { plugins: [router] },
    });

    expect(wrapper.find('[data-testid="context-compact-progress-strip"]').exists()).toBe(true);
    expect(wrapper.find('[data-testid="context-compact-progress-overlay"]').classes()).toContain('absolute');
  });

  it('keeps one pre-send notice directly above the input card for empty and history chats', async () => {
    const chat = mockCurrentChat.value;
    if (chat === null) {
      throw new Error('Expected the current chat fixture');
    }
    chat.root = { items: [] };
    chat.currentLeafId = undefined;
    chat.modelId = 'browser-provided-language-model';
    mockResolvedSettings.value = { ...mockResolvedSettings.value, endpoint: { type: 'openai', url: 'https://configured.example/v1' }, modelId: 'browser-provided-language-model' };
    wrapper = mountChatPane({ global: { plugins: [router], stubs: { CspMessageHint: paneCspHintStub } } });
    await flushPromises();
    const input = wrapper.getComponent(ChatInput);
    const inputElement = input.element;
    const textarea = input.get('[data-testid="chat-input"]').element;
    const selector = input.getComponent(ModelSelector).element;
    const card = input.get('[data-testid="chat-input-card"]');
    const aboveInput = input.get('[data-testid="chat-input-above-slot"]');
    const availableSpace = input.props('availableSpace');
    const hint = aboveInput.get('[data-chat-csp-notice]');
    expect(wrapper.findAll('[data-chat-csp-notice]')).toHaveLength(1);
    expect(hint.attributes('data-endpoint')).toBe('https://configured.example/v1');
    expect(hint.attributes('data-api-path')).toBe('/chat/completions');
    expect(hint.attributes('data-presentation')).toBe('compact');
    expect(aboveInput.element.nextElementSibling).toBe(card.element);
    expect(card.element.contains(hint.element)).toBe(false);
    expect(wrapper.get('[data-testid="scroll-container"]').find('[data-chat-csp-notice]').exists()).toBe(false);
    expect(wrapper.get('[data-testid="chat-empty-viewport"]').find('[data-chat-csp-notice]').exists()).toBe(false);
    expect(wrapper.get('[data-testid="context-compact-progress-overlay"]').find('[data-chat-csp-notice]').exists()).toBe(false);
    expect(input.props('aboveInputVisibility')).toBe('visible');
    expect(mockSendMessage).not.toHaveBeenCalled();
    await hint.get('[data-testid="pane-csp-trigger"]').trigger('click');
    expect(aboveInput.element.contains(hint.get('[data-testid="pane-csp-details"]').element)).toBe(true);
    expect(input.get('[data-testid="chat-input"]').element).toBe(textarea);
    expect(input.getComponent(ModelSelector).element).toBe(selector);
    expect(input.props('availableSpace')).toEqual(availableSpace);
    const firstHistoryMessage = createTextNode({ id: toMessageId({ raw: 'pane-csp-history' }), role: 'user', text: 'Existing message', createdAt: 1 });
    chat.root = { items: [firstHistoryMessage] };
    chat.currentLeafId = firstHistoryMessage.id;
    mockActiveMessages.value = [firstHistoryMessage];
    await flushPromises();
    expect(wrapper.findAll('[data-chat-csp-notice]')).toHaveLength(1);
    expect(aboveInput.get('[data-chat-csp-notice]').element).toBe(hint.element);
    expect(aboveInput.element.nextElementSibling).toBe(card.element);
    expect(wrapper.get('[data-testid="scroll-container"]').find('[data-chat-csp-notice]').exists()).toBe(false);
    expect(wrapper.getComponent(ChatInput).element).toBe(inputElement);
    expect(input.get('[data-testid="chat-input"]').element).toBe(textarea);
    expect(mockSendMessage).not.toHaveBeenCalled();
  });

  it.each(['browser_provided_lm', 'llama_cpp_browser', 'transformers_js'] as const)('leaves the above-input wrapper empty for the %s endpoint', async type => {
    mockResolvedSettings.value = { ...mockResolvedSettings.value, endpoint: { type } };
    wrapper = mountChatPane({ global: { plugins: [router], stubs: { CspMessageHint: paneCspHintStub } } });
    await flushPromises();
    const input = wrapper.getComponent(ChatInput);
    const aboveInput = input.get('[data-testid="chat-input-above-slot"]');
    expect(input.props('aboveInputVisibility')).toBe('visible');
    expect(wrapper.find('[data-chat-csp-notice]').exists()).toBe(false);
    expect(aboveInput.element.matches(':not(:has(> *))'), JSON.stringify({ html: aboveInput.element.innerHTML, nodes: Array.from(aboveInput.element.childNodes, node => ({ type: node.nodeType, text: node.textContent })) })).toBe(true);
    expect(aboveInput.element.textContent).toBe('');
    expect(aboveInput.element.childElementCount).toBe(0);
    expect(input.get('[data-testid="chat-input-card"]').find('[data-chat-csp-notice]').exists()).toBe(false);
    expect(mockSendMessage).not.toHaveBeenCalled();
  });

  it('leaves no reserved slot content when optional hint rendering is unavailable', async () => {
    wrapper = mountChatPane({ global: { plugins: [router], stubs: { CspMessageHint: { props: ['target', 'presentation', 'activityForDisplayOnly'], template: '<template v-if="false" />' } } } });
    await flushPromises();
    const aboveInput = wrapper.getComponent(ChatInput).get('[data-testid="chat-input-above-slot"]');
    expect(aboveInput.element.matches(':not(:has(> *))'), JSON.stringify({ html: aboveInput.element.innerHTML, nodes: Array.from(aboveInput.element.childNodes, node => ({ type: node.nodeType, text: node.textContent })) })).toBe(true);
    expect(aboveInput.element.textContent).toBe('');
    expect(aboveInput.element.childElementCount).toBe(0);
    expect(wrapper.find('[data-chat-csp-notice]').exists()).toBe(false);
    expect(mockSendMessage).not.toHaveBeenCalled();
  });

  it('keeps an existing approval ahead of the connection notice and preserves controls after the decision', async () => {
    wrapper = mountChatPane({ global: { plugins: [router], stubs: { CspMessageHint: paneCspHintStub } } });
    await flushPromises();
    const input = wrapper.getComponent(ChatInput);
    const textarea = input.get('[data-testid="chat-input"]').element;
    using request = {
      controller: new AbortController(),
      [Symbol.dispose]() {
        this.controller.abort();
      },
    };
    const chat = mockCurrentChat.value;
    if (chat === null) {
      throw new Error('Expected the current chat fixture');
    }
    const completion = useApproval().ensureApproval({ chatId: chat.id, action: APPROVAL_ACTIONS.toolWikipediaSearch, preview: undefined, signal: request.controller.signal });
    void completion.catch(() => {});
    await flushPromises();
    const aboveInput = input.get('[data-testid="chat-input-above-slot"]');
    const approval = aboveInput.get('[data-testid="chat-approval-panel"]');
    const hint = aboveInput.get('[data-chat-csp-notice]');
    expect(aboveInput.element.matches(':not(:has(> *))')).toBe(false);
    expect(approval.element.compareDocumentPosition(hint.element) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    wrapper.getComponent({ name: 'ChatApprovalPanel' }).vm.$emit('decide', 'deny');
    await completion;
    await flushPromises();
    expect(aboveInput.find('[data-testid="chat-approval-panel"]').exists()).toBe(false);
    expect(aboveInput.findAll('[data-chat-csp-notice]')).toHaveLength(1);
    expect(input.get('[data-testid="chat-input"]').element).toBe(textarea);
    expect(mockSendMessage).not.toHaveBeenCalled();
  });

  it('hides the connection notice with a hidden composer without remounting its controls', async () => {
    wrapper = mountChatPane({ global: { plugins: [router], stubs: { CspMessageHint: paneCspHintStub } } });
    await flushPromises();
    const inputElement = wrapper.getComponent(ChatInput).element;
    const textarea = wrapper.get('[data-testid="chat-input"]').element;
    expect(wrapper.find('[data-chat-csp-notice]').exists()).toBe(true);
    launchComposerOverride.value = 'hidden';
    await nextTick();
    expect(wrapper.find('[data-chat-csp-notice]').exists()).toBe(false);
    launchComposerOverride.value = 'visible';
    await nextTick();
    expect(wrapper.findAll('[data-chat-csp-notice]')).toHaveLength(1);
    expect(wrapper.getComponent(ChatInput).element).toBe(inputElement);
    expect(wrapper.get('[data-testid="chat-input"]').element).toBe(textarea);
    expect(mockSendMessage).not.toHaveBeenCalled();
  });

  it('uses the existing image-mode state and above-input scroll cap without another layout mechanism', async () => {
    mockResolvedSettings.value = { ...mockResolvedSettings.value, endpoint: { type: 'ollama', url: 'http://localhost:11434' } };
    const imageGeneration = useImageGeneration();
    const chat = mockCurrentChat.value;
    if (chat === null) {
      throw new Error('Expected the current chat fixture');
    }
    const chatId = chat.id;
    const previousMode = imageGeneration.isImageMode({ chatId });
    using modeCleanup = {
      [Symbol.dispose]() {
        if (imageGeneration.isImageMode({ chatId }) !== previousMode) {
          imageGeneration.toggleImageMode({ chatId });
        }
      },
    };
    if (previousMode) {
      imageGeneration.toggleImageMode({ chatId });
    }
    wrapper = mountChatPane({ global: { plugins: [router], stubs: { CspMessageHint: paneCspHintStub } } });
    await flushPromises();
    const input = wrapper.getComponent(ChatInput);
    const textarea = input.get('[data-testid="chat-input"]').element;
    expect(wrapper.get('[data-chat-csp-notice]').attributes('data-api-path')).toBe('/api/chat');
    imageGeneration.toggleImageMode({ chatId });
    await nextTick();
    expect(wrapper.get('[data-chat-csp-notice]').attributes('data-api-path')).toBe('/api/generate');
    using viewportRect = vi.spyOn(wrapper.get('[data-testid="scroll-container"]').element, 'getBoundingClientRect').mockReturnValue(new DOMRect(0, 0, 800, 600));
    using composerRect = vi.spyOn(input.element, 'getBoundingClientRect').mockReturnValue(new DOMRect(0, 450, 800, 150));
    input.vm.$emit('layout-change');
    await nextTick();
    const aboveInput = input.get<HTMLElement>('[data-testid="chat-input-above-slot"]');
    expect(aboveInput.element.style.maxHeight).toBe('300px');
    expect(aboveInput.classes()).toContain('overflow-y-auto');
    await aboveInput.get('[data-testid="pane-csp-trigger"]').trigger('click');
    expect(input.get('[data-testid="chat-input"]').element).toBe(textarea);
    expect(mockSendMessage).not.toHaveBeenCalled();
    void modeCleanup;
    void viewportRect;
    void composerRect;
  });

  it('shows the neural sync effect only after a successful compact action', async () => {
    vi.useFakeTimers();
    using _cleanupResource = {
      [Symbol.dispose]() {
        vi.useRealTimers();
      },
    };
    mockActiveMessages.value = Array.from({ length: 9 }, (_, index) => (createTextNode({ id: toMessageId({ raw: `message-${index + 1}` }), role: index % 2 === 0 ? 'user' : 'assistant', text: `Message ${index + 1}`, createdAt: index + 1 }))) as MessageNode[];
    wrapper = mountChatPane( {
      global: { plugins: [router] },
    });

    await wrapper.find('[data-testid="more-actions-button"]').trigger('click');
    await wrapper.find('[data-testid="compact-context-button"]').trigger('click');
    await wrapper.findComponent({ name: 'ContextCompactSettingsDialog' }).vm.$emit('confirm', {
      keepCount: 6,
      instruction: 'Edited compact prompt',
    });
    await flushPromises();

    expect(wrapper.find('[data-testid="context-compact-neural-sync-effect"]').exists()).toBe(true);

    await vi.advanceTimersByTimeAsync(1200);
    await nextTick();

    expect(wrapper.find('[data-testid="context-compact-neural-sync-effect"]').exists()).toBe(false);
  });

  it('does not show the neural sync effect when compact progress becomes complete without a local compact action', async () => {
    vi.useFakeTimers();
    using _cleanupResource = {
      [Symbol.dispose]() {
        vi.useRealTimers();
      },
    };
    wrapper = mountChatPane( {
      global: { plugins: [router] },
    });

    mockContextCompactProgress.value = {
      phase: 'complete',
      requestPreview: undefined,
      outputPreview: '# Compact Context',
    };
    await nextTick();

    expect(wrapper.find('[data-testid="context-compact-neural-sync-effect"]').exists()).toBe(false);
  });

  it('clears the neural sync effect when chatId changes', async () => {
    vi.useFakeTimers();
    using _cleanupResource = {
      [Symbol.dispose]() {
        vi.useRealTimers();
      },
    };
    mockActiveMessages.value = Array.from({ length: 9 }, (_, index) => (createTextNode({ id: toMessageId({ raw: `message-${index + 1}` }), role: index % 2 === 0 ? 'user' : 'assistant', text: `Message ${index + 1}`, createdAt: index + 1 }))) as MessageNode[];

    wrapper = mountChatPane( {
      global: { plugins: [router] },
    });

    await wrapper.find('[data-testid="more-actions-button"]').trigger('click');
    await wrapper.find('[data-testid="compact-context-button"]').trigger('click');
    await wrapper.findComponent({ name: 'ContextCompactSettingsDialog' }).vm.$emit('confirm', {
      keepCount: 6,
      instruction: 'Edited compact prompt',
    });
    await flushPromises();

    expect(wrapper.find('[data-testid="context-compact-neural-sync-effect"]').exists()).toBe(true);

    mockCurrentChat.value = {
      ...(mockCurrentChat.value as Chat),
      id: toChatId({ raw: 'chat-2' }),
      title: 'Chat 2',
    };
    await wrapper.setProps({
      chatId: toChatId({ raw: 'chat-2' }),
    });

    expect(wrapper.find('[data-testid="context-compact-neural-sync-effect"]').exists()).toBe(false);
  });

  it('should show the abort button and hide the send button during streaming', async () => {
    mockStreaming.value = true;
    if (mockCurrentChat.value) {
      mockActiveGenerations.set(mockCurrentChat.value.id, { controller: new AbortController(), chat: mockCurrentChat.value });
    }
    wrapper = mountChatPane( {
      global: { plugins: [router] },
    });

    const abortBtn = wrapper.find('[data-testid="abort-button"]');
    expect(abortBtn.exists()).toBe(true);
    expect(abortBtn.text()).toContain('Esc');
    expect(wrapper.find('[data-testid="send-button"]').exists()).toBe(false);
  });

  it('should display the shortcut text with correct casing (not all uppercase)', () => {
    wrapper = mountChatPane( {
      global: {
        plugins: [router],
        stubs: {
          'router-link': true,
          'Logo': true,
          'MessageItem': true,
          'WelcomeScreen': true,
          'ChatSettingsPanel': true,
        },
      },
    });
    const sendBtn = wrapper.find('[data-testid="send-button"]');
    const shortcutText = sendBtn.text();

    // Check for "Enter" with capital E and lowercase nter,
    // ensuring "uppercase" class isn't transforming it.
    expect(shortcutText).toContain('Enter');
    expect(shortcutText).not.toContain('ENTER');
  });

  it('should display the model name with correct casing (not forced to uppercase)', async () => {
    // Set a specifically lowercase model name in settings to test for uppercase transformation
    const testModelName = 'gemma3:1b-lowercase';
    if (mockCurrentChat.value) {
      mockCurrentChat.value.modelId = testModelName;
    }

    wrapper = mountChatPane( {
      global: {
        plugins: [router],
        stubs: {
          'router-link': true,
          'Logo': true,
          'MessageItem': true,
          'WelcomeScreen': true,
          'ChatSettingsPanel': true,
        },
      },
    });

    await nextTick();

    const headerText = wrapper.text();
    expect(headerText).toContain(testModelName);
    // Explicitly check that it's NOT transformed to uppercase
    expect(headerText).not.toContain(testModelName.toUpperCase());
  });

  it('should call abortChat when Esc is pressed during streaming', async () => {
    mockStreaming.value = true;
    if (mockCurrentChat.value) {
      mockActiveGenerations.set(mockCurrentChat.value.id, { controller: new AbortController(), chat: mockCurrentChat.value });
    }
    wrapper = mountChatPane( {
      global: { plugins: [router] },
    });

    const textarea = wrapper.find('[data-testid="chat-input"]');
    await textarea.trigger('keydown.esc');
    expect(mockAbortChat).toHaveBeenCalled();
  });

  it('should call abortChat when the abort button in MessageItem is clicked', async () => {
    mockStreaming.value = true;
    const assistantMsgId = 'msg-2';
    if (mockCurrentChat.value) {
      mockCurrentChat.value.currentLeafId = toMessageId({ raw: assistantMsgId });
      mockActiveGenerations.set(mockCurrentChat.value.id, { controller: new AbortController(), chat: mockCurrentChat.value });
    }
    mockActiveMessages.value = [
      createTextNode({ id: toMessageId({ raw: 'msg-1' }), role: 'user', text: 'hello', createdAt: 0 }),
      createTextNode({ id: toMessageId({ raw: assistantMsgId }), role: 'assistant', text: 'generating...', createdAt: 0 }),
    ];

    wrapper = mountChatPane( {
      global: {
        plugins: [router],
        stubs: {
          // We need MessageItem to NOT be stubbed or to emit the event if stubbed
          MessageItem: false,
        },
      },
    });

    await nextTick();

    const abortBtn = wrapper.find('[data-testid="message-abort-button"]');
    expect(abortBtn.exists()).toBe(true);

    await abortBtn.trigger('click');
    expect(mockAbortChat).toHaveBeenCalled();
  });

  it('should show the send button with shortcut text when not streaming', async () => {
    mockStreaming.value = false;
    wrapper = mountChatPane( {
      global: { plugins: [router] },
    });

    const sendBtn = wrapper.find('[data-testid="send-button"]');
    expect(sendBtn.exists()).toBe(true);
    // Shortcut text depends on OS, but should contain either 'Enter' or 'Cmd'/'Ctrl'
    expect(sendBtn.text()).toMatch(/(Enter|Cmd|Ctrl)/);
  });

  it('should open and close the chat inspector independently of debug mode', async () => {
    if (mockCurrentChat.value) {
      mockCurrentChat.value.debugEnabled = true;
    }
    wrapper = mountChatPane( {
      global: {
        plugins: [router],
        stubs: {
          ChatDebugInspector: {
            template: '<button data-testid="chat-inspector" @click="$emit(\'close\')">Chat Inspector</button>',
          },
        },
      },
    });
    await flushPromises();

    expect(wrapper.find('[data-testid="chat-inspector"]').exists()).toBe(false);
    await wrapper.find('[data-testid="more-actions-button"]').trigger('click');
    await wrapper.find('[data-testid="open-chat-inspector-button"]').trigger('click');
    await flushPromises();
    const inspector = wrapper.find('[data-testid="chat-inspector"]');
    expect(inspector.exists()).toBe(true);
    expect(inspector.text()).toContain('Chat Inspector');
    await inspector.trigger('click');
    expect(wrapper.find('[data-testid="chat-inspector"]').exists()).toBe(false);
    expect(mockCurrentChat.value?.debugEnabled).toBe(true);
  });

  it('passes undefined to an open inspector after its chat record disappears', async () => {
    wrapper = mountChatPane({
      global: {
        plugins: [router],
        stubs: {
          ChatDebugInspector: {
            name: 'ChatDebugInspector',
            props: ['show', 'chat', 'activeMessages'],
            template: '<div data-testid="empty-chat-inspector"></div>',
          },
        },
      },
    });
    await flushPromises();
    await wrapper.find('[data-testid="more-actions-button"]').trigger('click');
    await wrapper.find('[data-testid="open-chat-inspector-button"]').trigger('click');
    await flushPromises();
    expect(wrapper.findComponent({ name: 'ChatDebugInspector' }).props('chat')).toMatchObject({ id: mockCurrentChat.value!.id });
    mockCurrentChat.value = null;
    await flushPromises();
    expect(wrapper.findComponent({ name: 'ChatDebugInspector' }).props('chat')).toBeUndefined();
  });

  it('should configure the current chat for fake LM from the inspector shortcut', async () => {
    if (mockCurrentChat.value) {
      mockCurrentChat.value.debugEnabled = false;
      mockCurrentChat.value.endpoint = { type: 'openai', url: 'https://example.com' };
    }

    wrapper = mountChatPane({
      global: {
        plugins: [router],
      },
    });
    await flushPromises();

    await wrapper.find('[data-testid="more-actions-button"]').trigger('click');
    await wrapper.find('[data-testid="open-chat-inspector-button"]').trigger('click');
    await flushPromises();
    await wrapper.find('[data-testid="chat-inspector-enable-fake-lm"]').trigger('click');
    await flushPromises();

    expect(mockSetFakeLmDebugModeStatus).toHaveBeenCalledWith({ status: 'enabled' });
    expect(mockUpdateChatScopedSettings).toHaveBeenCalledWith({
      chatId: toChatId({ raw: '1' }),
      changes: [{
        field: 'endpoint',
        behavior: 'override',
        value: {
          type: 'ollama',
          url: 'https://fake-lm.invalid',
        },
      }],
    });
    expect(mockCurrentChat.value?.endpoint).toEqual({
      type: 'ollama',
      url: 'https://fake-lm.invalid',
    });
    expect(mockAddToast).toHaveBeenCalledWith({
      message: 'Fake LM enabled for this chat via https://fake-lm.invalid',
      duration: 3000,
    });
  });

  it('should not configure fake LM from the inspector shortcut when the facade is unavailable', async () => {
    mockFakeLmDebugModeAvailability.value = 'unavailable_in_standalone';
    if (mockCurrentChat.value) {
      mockCurrentChat.value.debugEnabled = false;
      mockCurrentChat.value.endpoint = { type: 'openai', url: 'https://example.com' };
    }

    wrapper = mountChatPane({
      global: {
        plugins: [router],
      },
    });
    await flushPromises();

    await wrapper.find('[data-testid="more-actions-button"]').trigger('click');
    await wrapper.find('[data-testid="open-chat-inspector-button"]').trigger('click');
    await flushPromises();
    await wrapper.find('[data-testid="chat-inspector-enable-fake-lm"]').trigger('click');
    await flushPromises();

    expect(mockSetFakeLmDebugModeStatus).not.toHaveBeenCalled();
    expect(mockUpdateChatScopedSettings).not.toHaveBeenCalled();
    expect(mockCurrentChat.value?.endpoint).toEqual({
      type: 'openai',
      url: 'https://example.com',
    });
  });

  it('should open the title dialog and save a manual title', async () => {
    vi.useFakeTimers();
    using _cleanupResource = {
      [Symbol.dispose]() {
        vi.useRealTimers();
      },
    };
    mockActiveMessages.value = [createTextNode({ id: toMessageId({ raw: 'm1' }), role: 'user', text: 'test', createdAt: 0 })];
    wrapper = mountChatPane( {
      global: { plugins: [router] },
    });

    expect(wrapper.find('[data-testid="regenerate-title-button"]').exists()).toBe(false);

    await wrapper.find('[data-testid="edit-title-button"]').trigger('click');
    await flushPromises();
    expect(wrapper.find('[data-testid="chat-title-dialog"]').exists()).toBe(true);

    await wrapper.find('[data-testid="chat-title-input"]').setValue('Manual Title');
    await vi.advanceTimersByTimeAsync(600);
    await flushPromises();

    expect(mockRenameChat).toHaveBeenCalledWith({ id: toChatId({ raw: '1' }), newTitle: 'Manual Title' });
  });

  it('should generate a title from the title dialog using the selected global title model', async () => {
    mockActiveMessages.value = [createTextNode({ id: toMessageId({ raw: 'm1' }), role: 'user', text: 'test', createdAt: 0 })];
    mockGenerateChatTitle.mockResolvedValue('Generated Title');
    const modelId = 'provider/title-model';
    mockAvailableModels.value = ['model-1', modelId];
    wrapper = mountChatPane( {
      attachTo: document.body,
      global: { plugins: [router] },
    });

    await wrapper.find('[data-testid="edit-title-button"]').trigger('click');
    await flushPromises();
    await wrapper.find('[data-testid="title-options-toggle"]').trigger('click');
    const trigger = wrapper.get('[data-testid="chat-title-model-select"] [data-testid="model-selector-trigger"]');
    await trigger.trigger('click');
    const popup = new DOMWrapper(document.body);
    await popup.get(`[data-testid="model-selector-option"][title="${modelId}"]`).trigger('click');
    expect(trigger.attributes('aria-expanded')).toBe('false');
    expect(trigger.attributes('title')).toBe(modelId);
    const metadata = trigger.get('[data-testid="model-selector-trigger-metadata"]');
    expect(metadata.text()).toBe('provider');
    expect(metadata.element.previousElementSibling?.textContent).toBe('title-model');
    expect(mockSaveSettings).not.toHaveBeenCalled();
    await wrapper.find('[data-testid="generate-chat-title-button"]').trigger('click');

    expect(mockSaveSettings).toHaveBeenCalledWith({
      patch: { titleGeneration: { endpoint: 'same_scope', model: { id: modelId }, lmParameters: EMPTY_LM_PARAMETERS } },
      modelRefresh: 'await',
    });
    expect(mockGenerateChatTitle).toHaveBeenCalledWith({ chatId: toChatId({ raw: '1' }), signal: undefined, titleModelIdOverride: modelId });
  });

  it('can return to the chat model when the title endpoint supplies its own model', async () => {
    mockActiveMessages.value = [createTextNode({ id: toMessageId({ raw: 'm1' }), role: 'user', text: 'test', createdAt: 0 })];
    const endpoint = { type: 'browser_provided_lm' } as const;
    const modelId = BROWSER_PROVIDED_LM_MODEL_ID;
    mockResolvedSettings.value.titleGeneration = { endpoint, modelId, lmParameters: EMPTY_LM_PARAMETERS };
    mockSettings.value.titleGeneration = { endpoint, model: { id: modelId }, lmParameters: EMPTY_LM_PARAMETERS };
    mockFetchModelsForEndpoint.mockResolvedValue([modelId]);
    wrapper = mountChatPane({ attachTo: document.body, global: { plugins: [router] } });

    await wrapper.get('[data-testid="edit-title-button"]').trigger('click');
    await flushPromises();
    await wrapper.get('[data-testid="title-options-toggle"]').trigger('click');
    const trigger = wrapper.get('[data-testid="chat-title-model-select"] [data-testid="model-selector-trigger"]');
    await trigger.trigger('click');
    const popup = new DOMWrapper(document.body);
    mockFetchModelsForEndpoint.mockClear();
    await popup.get('[data-testid="model-selector-refresh"]').trigger('click');
    await flushPromises();
    expect(mockFetchModelsForEndpoint).toHaveBeenCalledExactlyOnceWith({ endpoint });
    expect(popup.findAll('[data-testid="model-selector-option"]').map(option => option.attributes('title'))).toEqual([modelId]);

    await popup.get('[data-testid="model-selector-clear"]').trigger('click');
    expect(trigger.text()).toBe('Use chat model');
    await wrapper.get('[data-testid="generate-chat-title-button"]').trigger('click');
    expect(mockSaveSettings).toHaveBeenCalledWith({
      patch: { titleGeneration: { endpoint: 'same_scope', model: 'same_scope', lmParameters: EMPTY_LM_PARAMETERS } },
      modelRefresh: 'await',
    });
  });

  it('should keep title model and generated title history hidden until options are opened', async () => {
    mockActiveMessages.value = [createTextNode({ id: toMessageId({ raw: 'm1' }), role: 'user', text: 'test', createdAt: 0 })];
    wrapper = mountChatPane( {
      global: { plugins: [router] },
    });

    await wrapper.find('[data-testid="edit-title-button"]').trigger('click');
    await flushPromises();

    expect(wrapper.find('[data-testid="chat-title-model-select"]').exists()).toBe(false);
    expect(wrapper.text()).not.toContain('Generated in this dialog');

    await wrapper.find('[data-testid="title-options-toggle"]').trigger('click');

    expect(wrapper.find('[data-testid="chat-title-model-select"]').exists()).toBe(true);
    expect(wrapper.text()).toContain('Generated in this dialog');
  });

  it('should show Stop and the title scan animation while title generation is running', async () => {
    mockActiveMessages.value = [createTextNode({ id: toMessageId({ raw: 'm1' }), role: 'user', text: 'test', createdAt: 0 })];
    mockGeneratingTitle.value = true;
    wrapper = mountChatPane( {
      global: { plugins: [router] },
    });

    await wrapper.find('[data-testid="edit-title-button"]').trigger('click');
    await flushPromises();

    expect(wrapper.find('[data-testid="generate-chat-title-button"]').exists()).toBe(false);
    expect(wrapper.find('[data-testid="abort-title-generation-button"]').exists()).toBe(true);
    expect(wrapper.find('[data-testid="title-magic-scan"]').exists()).toBe(true);
  });

  it('should preserve the previous title in dialog history when generation replaces it', async () => {
    mockActiveMessages.value = [createTextNode({ id: toMessageId({ raw: 'm1' }), role: 'user', text: 'test', createdAt: 0 })];
    mockGenerateChatTitle.mockImplementation(async () => {
      if (mockCurrentChat.value) {
        mockCurrentChat.value.title = 'Generated Title';
      }
      return 'Generated Title';
    });
    wrapper = mountChatPane( {
      global: { plugins: [router] },
    });

    await wrapper.find('[data-testid="edit-title-button"]').trigger('click');
    await flushPromises();
    await wrapper.find('[data-testid="generate-chat-title-button"]').trigger('click');
    await flushPromises();
    await wrapper.find('[data-testid="title-options-toggle"]').trigger('click');

    const historyOptions = wrapper.findAll('[data-testid="generated-title-option"]').map(option => option.text());
    expect(historyOptions).toContain('Generated Title');
    expect(historyOptions).toContain('Test Chat');
  });

  it('should keep generating the title in the background after the dialog is closed', async () => {
    mockActiveMessages.value = [createTextNode({ id: toMessageId({ raw: 'm1' }), role: 'user', text: 'test', createdAt: 0 })];
    let resolveTitleGeneration: ((title: string) => void) | undefined;
    mockGenerateChatTitle.mockImplementation(async () => new Promise<string>((resolve) => {
      resolveTitleGeneration = (title) => {
        if (mockCurrentChat.value) {
          mockCurrentChat.value.title = title;
        }
        resolve(title);
      };
    }));
    wrapper = mountChatPane( {
      global: { plugins: [router] },
    });

    await wrapper.find('[data-testid="edit-title-button"]').trigger('click');
    await flushPromises();
    await wrapper.find('[data-testid="generate-chat-title-button"]').trigger('click');
    await wrapper.find('[data-testid="chat-title-dialog-close"]').trigger('click');
    await flushPromises();

    expect(wrapper.find('[data-testid="chat-title-dialog"]').exists()).toBe(false);
    expect(mockAbortTitleGeneration).not.toHaveBeenCalled();

    resolveTitleGeneration?.('Background Generated Title');
    await flushPromises();

    expect(wrapper.find('[data-testid="chat-header-title"]').text()).toContain('Background Generated Title');
  });

  it('should apply a generated history title to the input and save it when Use is clicked', async () => {
    mockActiveMessages.value = [createTextNode({ id: toMessageId({ raw: 'm1' }), role: 'user', text: 'test', createdAt: 0 })];
    mockGenerateChatTitle.mockResolvedValue('Generated Title');
    wrapper = mountChatPane( {
      global: { plugins: [router] },
    });

    await wrapper.find('[data-testid="edit-title-button"]').trigger('click');
    await flushPromises();
    await wrapper.find('[data-testid="generate-chat-title-button"]').trigger('click');
    await flushPromises();
    await wrapper.find('[data-testid="title-options-toggle"]').trigger('click');
    await wrapper.find('[data-testid="use-generated-title-button"]').trigger('click');

    expect((wrapper.find('[data-testid="chat-title-input"]').element as HTMLInputElement).value).toBe('Generated Title');
    expect(mockRenameChat).toHaveBeenCalledWith({ id: toChatId({ raw: '1' }), newTitle: 'Generated Title' });
  });

  it('should update the chat title model override when the active title model source is chat', async () => {
    mockActiveMessages.value = [createTextNode({ id: toMessageId({ raw: 'm1' }), role: 'user', text: 'test', createdAt: 0 })];
    mockResolvedSettings.value = {
      endpoint: { type: 'openai', url: 'http://localhost' },
      modelId: 'global-default-model',
      titleGeneration: { endpoint: { type: 'openai', url: 'http://localhost' }, modelId: 'model-2', lmParameters: { temperature: undefined, topP: undefined, maxCompletionTokens: undefined, presencePenalty: undefined, frequencyPenalty: undefined, stop: undefined, reasoning: { effort: undefined } } },
      sources: { modelId: 'global', titleGeneration: 'chat' },
    };
    mockCurrentChat.value = {
      ...mockCurrentChat.value!,
      titleGeneration: { endpoint: 'same_scope', model: { id: 'model-2' }, lmParameters: { temperature: undefined, topP: undefined, maxCompletionTokens: undefined, presencePenalty: undefined, frequencyPenalty: undefined, stop: undefined, reasoning: { effort: undefined } } },
    };
    wrapper = mountChatPane( {
      global: { plugins: [router] },
    });

    await wrapper.find('[data-testid="edit-title-button"]').trigger('click');
    await flushPromises();
    await wrapper.find('[data-testid="generate-chat-title-button"]').trigger('click');

    expect(mockUpdateChatScopedSettings).toHaveBeenCalledWith({
      chatId: toChatId({ raw: '1' }),
      changes: [{
        field: 'title_generation',
        behavior: 'override',
        value: { endpoint: 'same_scope', model: { id: 'model-2' }, lmParameters: { temperature: undefined, topP: undefined, maxCompletionTokens: undefined, presencePenalty: undefined, frequencyPenalty: undefined, stop: undefined, reasoning: { effort: undefined } } },
      }],
    });
    expect(mockSaveSettings).not.toHaveBeenCalled();
    expect(mockUpdateChatGroupMetadata).not.toHaveBeenCalled();
  });

  it('should update the group title model override when the active title model source is group', async () => {
    mockActiveMessages.value = [createTextNode({ id: toMessageId({ raw: 'm1' }), role: 'user', text: 'test', createdAt: 0 })];
    mockResolvedSettings.value = {
      endpoint: { type: 'openai', url: 'http://localhost' },
      modelId: 'global-default-model',
      titleGeneration: { endpoint: { type: 'openai', url: 'http://localhost' }, modelId: 'model-2', lmParameters: { temperature: undefined, topP: undefined, maxCompletionTokens: undefined, presencePenalty: undefined, frequencyPenalty: undefined, stop: undefined, reasoning: { effort: undefined } } },
      sources: { modelId: 'global', titleGeneration: 'chat_group' },
    };
    mockCurrentChat.value = {
      ...mockCurrentChat.value!,
      groupId: toChatGroupId({ raw: 'group-1' }),
    };
    mockCurrentChatGroup.value = {
      id: 'group-1',
      name: 'Group 1',
      titleGeneration: { endpoint: 'same_scope', model: { id: 'model-2' }, lmParameters: { temperature: undefined, topP: undefined, maxCompletionTokens: undefined, presencePenalty: undefined, frequencyPenalty: undefined, stop: undefined, reasoning: { effort: undefined } } },
    };
    wrapper = mountChatPane( {
      global: { plugins: [router] },
    });

    await wrapper.find('[data-testid="edit-title-button"]').trigger('click');
    await flushPromises();
    await wrapper.find('[data-testid="generate-chat-title-button"]').trigger('click');

    expect(mockUpdateChatGroupScopedSettings).toHaveBeenCalledWith({
      chatGroupId: 'group-1',
      changes: [{
        field: 'title_generation',
        behavior: 'override',
        value: { endpoint: 'same_scope', model: { id: 'model-2' }, lmParameters: { temperature: undefined, topP: undefined, maxCompletionTokens: undefined, presencePenalty: undefined, frequencyPenalty: undefined, stop: undefined, reasoning: { effort: undefined } } },
      }],
    });
    expect(mockSaveSettings).not.toHaveBeenCalled();
    expect(mockUpdateChatScopedSettings).not.toHaveBeenCalled();
  });

  it('should abort title generation from the title dialog', async () => {
    mockActiveMessages.value = [createTextNode({ id: toMessageId({ raw: 'm1' }), role: 'user', text: 'test', createdAt: 0 })];
    mockGeneratingTitle.value = true;
    wrapper = mountChatPane( {
      global: { plugins: [router] },
    });

    await wrapper.find('[data-testid="edit-title-button"]').trigger('click');
    await flushPromises();
    await wrapper.find('[data-testid="abort-title-generation-button"]').trigger('click');

    expect(mockAbortTitleGeneration).toHaveBeenCalledWith({ chatId: toChatId({ raw: '1' }) });
  });

  it('should open a conversation outline and jump to a selected message', async () => {
    mockActiveMessages.value = [
      createTextNode({ id: toMessageId({ raw: 'u1' }), role: 'user', text: 'First long user message to revisit later', createdAt: 0 }),
      createTextNode({ id: toMessageId({ raw: 'a1' }), role: 'assistant', text: 'Assistant response with useful details', createdAt: 0 }),
    ];
    wrapper = mountChatPane( {
      global: { plugins: [router] },
      attachTo: document.body,
    });
    await nextTick();

    const outlineButton = wrapper.find('[data-testid="conversation-outline-button"]');
    expect(outlineButton.exists()).toBe(true);
    await outlineButton.trigger('click');
    await flushPromises();

    const panel = wrapper.find('[data-testid="conversation-outline-panel"]');
    expect(panel.exists()).toBe(true);
    expect(panel.text()).toContain('First long user message');
    expect(panel.text()).toContain('Assistant response');

    const items = wrapper.findAll('[data-testid="conversation-outline-jump-button"]');
    expect(items).toHaveLength(2);
    await items[1]!.trigger('click');
    await nextTick();

    expect(wrapper.find('[data-testid="conversation-outline-panel"]').exists()).toBe(false);
  });

  it('should expose Super Edit from the more actions menu', async () => {
    mockActiveMessages.value = [createTextNode({ id: toMessageId({ raw: 'm1' }), role: 'user', text: 'test', createdAt: 0 })];
    wrapper = mountChatPane( {
      global: { plugins: [router] },
    });

    await wrapper.find('[data-testid="more-actions-button"]').trigger('click');
    const superEditButton = wrapper.find('[data-testid="super-edit-button"]');

    expect(superEditButton.exists()).toBe(true);
    expect(superEditButton.text()).toContain('Super Edit');
  });

  it('should open file explorer from the more actions menu with terminal-equivalent mounts', async () => {
    const globalHandle = { kind: 'directory', name: 'global-vol' } as FileSystemDirectoryHandle;
    const chatGroupHandle = { kind: 'directory', name: 'group-vol' } as FileSystemDirectoryHandle;
    const chatHandle = { kind: 'directory', name: 'chat-vol' } as FileSystemDirectoryHandle;

    mockSettings.value = {
      ...mockSettings.value,
      storageType: 'opfs',
      mounts: [
        { type: 'volume', volumeId: toVolumeId({ raw: 'global-vol' }), mountPath: '/home/user/global', readOnly: true },
      ],
    };
    mockCurrentChat.value = {
      ...(mockCurrentChat.value as Chat),
      id: toChatId({ raw: 'chat-1' }),
      groupId: toChatGroupId({ raw: 'group-1' }),
      mounts: [
        { type: 'volume', volumeId: toVolumeId({ raw: 'chat-vol' }), mountPath: '/home/user/chat', readOnly: false },
      ],
    } as Chat;
    mockCurrentChatGroup.value = {
      id: toChatGroupId({ raw: 'group-1' }),
      name: 'Research',
      mounts: [
        { type: 'volume', volumeId: toVolumeId({ raw: 'group-vol' }), mountPath: '/home/user/group', readOnly: true },
      ],
      items: [],
      isCollapsed: false,
      updatedAt: Date.now(),
    };
    mockGetVolumeDirectoryHandle.mockImplementation(({ volumeId }: { volumeId: string }) => {
      switch (volumeId) {
      case 'global-vol':
        return Promise.resolve(globalHandle);
      case 'group-vol':
        return Promise.resolve(chatGroupHandle);
      case 'chat-vol':
        return Promise.resolve(chatHandle);
      default:
        return Promise.resolve(undefined);
      }
    });

    wrapper = mountChatPane( {
      global: { plugins: [router] },
    });

    await wrapper.find('[data-testid="more-actions-button"]').trigger('click');
    await wrapper.find('[data-testid="open-chat-file-explorer-button"]').trigger('click');
    await flushPromises();

    expect(mockOpenFileExplorer).toHaveBeenCalledTimes(1);
    const [{ options }] = mockOpenFileExplorer.mock.calls[0] as [{ options: {
      kind: string,
      title: string,
      rootName: string,
      mounts: WeshMount[],
      initialPath: string[] | undefined,
    }, }];
    expect(options.kind).toBe('wesh-mounts');
    expect(options.title).toBe('Chat file system');
    expect(options.rootName).toBe('Chat file system');
    expect(options.initialPath).toBe(undefined);
    expect(options.mounts).toEqual([
      { type: 'directory', path: '/tmp', handle: mockTmpHandle, readOnly: false },
      {
        type: 'naidan_sysfs',
        path: '/sys/fs/naidan',
        readOnly: true,
        storageType: 'opfs',
        visibility: 'current_chat_with_chat_group',
        binaryObjectAccess: 'data',
        currentChatId: 'chat-1',
        currentChatGroupId: 'group-1',
      },
      { type: 'directory', path: '/home/user/global', handle: globalHandle, readOnly: true },
      { type: 'directory', path: '/home/user/group', handle: chatGroupHandle, readOnly: true },
      { type: 'directory', path: '/home/user/chat', handle: chatHandle, readOnly: false },
    ]);
  });

  it('should omit naidan sysfs from header file explorer when the shared access scope is none', async () => {
    mockGetNaidanSysfsAccessScope.mockReturnValue('none');
    mockCurrentChat.value = {
      id: toChatId({ raw: 'chat-1' }),
      title: 'Test Chat',
      groupId: toChatGroupId({ raw: 'group-1' }),
      root: { items: [] },
      debugEnabled: false,
      lmParameters: EMPTY_LM_PARAMETERS,
      mounts: [],
      createdAt: Date.now(),
      updatedAt: Date.now(),
    };

    wrapper = mountChatPane( {
      global: { plugins: [router] },
    });

    await wrapper.find('[data-testid="more-actions-button"]').trigger('click');
    await wrapper.find('[data-testid="open-chat-file-explorer-button"]').trigger('click');
    await flushPromises();

    const [{ options }] = mockOpenFileExplorer.mock.calls[0] as [{ options: { mounts: WeshMount[] } }];
    expect(options.mounts.some(mount => mount.type === 'naidan_sysfs')).toBe(false);
  });

  it('should pass the shared naidan sysfs access scope to the header wesh terminal', async () => {
    mockGetNaidanSysfsAccessScope.mockReturnValue('current_chat_only');
    wrapper = mountChatPane( {
      global: {
        plugins: [router],
        stubs: {
          ChatWeshTerminalModal: {
            name: 'ChatWeshTerminalModal',
            props: ['naidanSysfsAccessScope'],
            template: '<div data-testid="stub-chat-wesh-terminal" :data-access-scope="naidanSysfsAccessScope"></div>',
          },
        },
      },
    });

    expect(wrapper.find('[data-testid="stub-chat-wesh-terminal"]').attributes('data-access-scope')).toBe('current_chat_only');
  });

  it('should keep the menu open through debug updates and close the inspector on chat navigation', async () => {
    wrapper = mountChatPane({
      global: {
        plugins: [router],
        stubs: {
          ChatDebugInspector: { template: '<div data-testid="chat-inspector"></div>' },
        },
      },
    });
    await flushPromises();
    await wrapper.find('[data-testid="more-actions-button"]').trigger('click');
    await wrapper.find('[data-testid="toggle-debug-button"]').trigger('click');
    await flushPromises();
    expect(mockCurrentChat.value?.debugEnabled).toBe(true);
    expect(wrapper.find('[data-testid="chat-debug-enabled"]').exists()).toBe(true);
    expect(wrapper.find('[data-testid="chat-inspector"]').exists()).toBe(false);
    expect(wrapper.find('[data-testid="more-actions-button"]').attributes('aria-expanded')).toBe('true');
    expect(wrapper.find('[data-testid="toggle-debug-button"]').attributes('aria-checked')).toBe('true');
    await wrapper.find('[data-testid="toggle-debug-button"]').trigger('click');
    await flushPromises();
    expect(mockCurrentChat.value?.debugEnabled).toBe(false);
    expect(wrapper.find('[data-testid="chat-debug-enabled"]').exists()).toBe(false);
    expect(wrapper.find('[data-testid="chat-inspector"]').exists()).toBe(false);
    expect(wrapper.find('[data-testid="more-actions-button"]').attributes('aria-expanded')).toBe('true');
    expect(wrapper.find('[data-testid="toggle-debug-button"]').attributes('aria-checked')).toBe('false');
    expect(mockToggleChatDebug).toHaveBeenCalledTimes(2);
    await wrapper.find('[data-testid="open-chat-inspector-button"]').trigger('click');
    await flushPromises();
    expect(wrapper.find('[data-testid="chat-inspector"]').exists()).toBe(true);
    expect(mockCurrentChat.value?.debugEnabled).toBe(false);
    expect(wrapper.find('[data-testid="more-actions-button"]').attributes('aria-expanded')).toBe('false');
    await wrapper.setProps({ chatId: toChatId({ raw: 'other-chat' }) });
    await flushPromises();
    expect(wrapper.find('[data-testid="chat-inspector"]').exists()).toBe(false);
  });

  it('should keep the chat inspector closed until explicitly opened', async () => {
    if (mockCurrentChat.value) {
      mockCurrentChat.value.debugEnabled = false;
    }
    wrapper = mountChatPane( {
      global: { plugins: [router] },
    });

    expect(wrapper.find('[data-testid="chat-inspector"]').exists()).toBe(false);
  });

  it('should render header icons (Settings, Outline, More)', async () => {
    mockActiveMessages.value = [createTextNode({ id: toMessageId({ raw: 'm1' }), role: 'user', text: 'test', createdAt: 0 })];
    wrapper = mountChatPane( {
      global: { plugins: [router] },
    });

    expect(wrapper.find('[data-testid="conversation-outline-button"]').exists()).toBe(true);
    expect(wrapper.find('button[title="Chat Settings & Model Override"]').exists()).toBe(true);
    expect(wrapper.find('button[title="More Actions"]').exists()).toBe(true);
  });

  it('should show jump to origin button when originChatId is present', async () => {
    if (mockCurrentChat.value) {
      mockCurrentChat.value.originChatId = toChatId({ raw: 'original-id' });
    }
    wrapper = mountChatPane( {
      global: { plugins: [router] },
    });

    expect(wrapper.find('button[title="Jump to original chat"]').exists()).toBe(true);
  });

  it('should show move to group menu and call moveChatToGroup when a group is selected', async () => {
    mockChatGroups.value = [{ id: 'group-1', name: 'Group 1' }];
    wrapper = mountChatPane( {
      global: { plugins: [router] },
    });

    const btn = wrapper.find('[data-testid="move-to-group-button"]');
    expect(btn.exists()).toBe(true);

    // Open menu
    await btn.trigger('click');
    expect(wrapper.text()).toContain('Move to Group');
    expect(wrapper.text()).toContain('Group 1');
    expect(wrapper.text()).toContain('Top Level');

    // Select group
    const groupBtn = wrapper.findAll('button').find(b => b.text().includes('Group 1'));
    await groupBtn?.trigger('click');

    expect(mockMoveChatToGroup).toHaveBeenCalledWith({ chatId: toChatId({ raw: '1' }), targetGroupId: 'group-1' });
  });

  describe('Custom Overrides Indicator', () => {
    it('shows indicator when endpoint is overridden', async () => {
      mockCurrentChat.value = reactive({
        id: 'c1',
        title: 'T',
        root: { items: [] },
        endpoint: { type: 'ollama', url: 'http://localhost:11434' },
        currentLeafId: undefined,
        debugEnabled: false,
        originChatId: undefined,
        modelId: undefined,
        createdAt: 0,
        updatedAt: 0,
      }) as any;
      wrapper = mountChatPane( { global: { plugins: [router] } });
      expect(wrapper.find('[data-testid="custom-overrides-indicator"]').exists()).toBe(true);
    });

    it('shows indicator when systemPrompt is overridden', async () => {
      mockCurrentChat.value = reactive({
        id: 'c1',
        title: 'T',
        root: { items: [] },
        systemPrompt: { content: 'test', behavior: 'override' },
        currentLeafId: undefined,
        debugEnabled: false,
        originChatId: undefined,
        modelId: undefined,
        createdAt: 0,
        updatedAt: 0,
      }) as any;
      wrapper = mountChatPane( { global: { plugins: [router] } });
      expect(wrapper.find('[data-testid="custom-overrides-indicator"]').exists()).toBe(true);
    });

    it('shows indicator when lmParameters are overridden', async () => {
      mockCurrentChat.value = reactive({
        id: 'c1',
        title: 'T',
        root: { items: [] },
        lmParameters: { temperature: 0.5 },
        currentLeafId: undefined,
        debugEnabled: false,
        originChatId: undefined,
        modelId: undefined,
        createdAt: 0,
        updatedAt: 0,
      }) as any;
      wrapper = mountChatPane( { global: { plugins: [router] } });
      expect(wrapper.find('[data-testid="custom-overrides-indicator"]').exists()).toBe(true);
    });

    it('does not show indicator when no overrides are present', async () => {
      mockCurrentChat.value = reactive({
        id: 'c1',
        title: 'T',
        root: { items: [] },
        currentLeafId: undefined,
        debugEnabled: false,
        originChatId: undefined,
        modelId: undefined,
        createdAt: 0,
        updatedAt: 0,
      }) as any;
      wrapper = mountChatPane( { global: { plugins: [router] } });
      expect(wrapper.find('[data-testid="custom-overrides-indicator"]').exists()).toBe(false);
    });
  });
});

// Mount the real ChatInput as well as ChatPane: a correct endpoint selector
// alone does not guarantee that the composer admits the selected endpoint.
describe.each([
  { mode: 'hosted', standalone: false },
  { mode: 'standalone', standalone: true },
])('ChatPane endpoint submission in $mode', ({ standalone }) => {
  beforeEach(async () => {
    resetMocks();
    mockSendMessage.mockResolvedValue(true);
    vi.stubGlobal('__BUILD_MODE_IS_STANDALONE__', standalone);
    vi.stubGlobal('__BUILD_MODE_IS_HOSTED__', !standalone);
    promptApiRuntimeTestOnly.reset();
    document.body.innerHTML = '<div id="app"></div>';
    setupScrollToMock();
    await ensureAllStringsForTest({ locale: 'en' });
  });

  afterEach(() => {
    wrapper?.unmount();
    wrapper = null;
    promptApiRuntimeTestOnly.reset();
    vi.unstubAllGlobals();
    document.body.innerHTML = '';
  });

  it.each([
    { label: 'OpenAI', endpoint: { type: 'openai', url: 'https://example.invalid' }, enabled: true },
    { label: 'Ollama', endpoint: { type: 'ollama', url: 'http://localhost:11434' }, enabled: true },
    { label: 'llama.cpp browser', endpoint: { type: 'llama_cpp_browser' }, enabled: true },
    { label: 'Transformers.js', endpoint: { type: 'transformers_js' }, enabled: !standalone },
    { label: 'unconfigured OpenAI', endpoint: { type: 'openai', url: '' }, enabled: false },
    { label: 'unconfigured Ollama', endpoint: { type: 'ollama', url: '' }, enabled: false },
    { label: 'unsupported endpoint', endpoint: { type: 'unsupported_experimental_endpoint', persistedType: 'future_engine' }, enabled: false },
    { label: 'missing resolved settings', endpoint: undefined, enabled: false },
  ] satisfies { label: string, endpoint: Endpoint | undefined, enabled: boolean }[])(
    'enforces $label availability in both the send button and handler',
    async ({ endpoint, enabled }) => {
      mockResolvedSettings.value = endpoint === undefined ? undefined : { ...mockResolvedSettings.value, endpoint };
      wrapper = mountChatPane({ global: { plugins: [router] } });
      await flushPromises();
      const textarea = wrapper.get<HTMLTextAreaElement>('[data-testid="chat-input"]');
      await textarea.setValue('hello');
      const sendButton = wrapper.get<HTMLButtonElement>('[data-testid="send-button"]');
      const needsSelection = wrapper.getComponent(ChatInput).props('textSubmissionAction') === 'select-model';
      expect(sendButton.element.disabled).toBe(!enabled && !needsSelection);
      await sendButton.trigger('click');
      await flushPromises();
      if (enabled) {
        expect(mockSendMessage).toHaveBeenCalledExactlyOnceWith({
          chatId: toChatId({ raw: '1' }),
          content: 'hello',
          parentId: undefined,
          attachments: [],
          lmParameters: expect.anything(),
        });
        expect(textarea.element.value).toBe('');
      } else {
        await textarea.trigger('keydown', { key: 'Enter', ctrlKey: true });
        await textarea.trigger('keydown', { key: 'Enter', metaKey: true });
        expect(mockSendMessage).not.toHaveBeenCalled();
        expect(textarea.element.value).toBe('hello');
      }
    },
  );

  it.each([
    {
      label: 'endpoint only missing',
      endpoint: { type: 'openai', url: '' },
      modelId: 'global-default-model',
    },
    {
      label: 'model only missing',
      endpoint: { type: 'openai', url: 'http://localhost' },
      modelId: '',
    },
    {
      label: 'both missing',
      endpoint: { type: 'openai', url: '' },
      modelId: '',
    },
  ] satisfies { label: string, endpoint: Endpoint, modelId: string }[])(
    'opens model selection from the real send button when $label, preserving the draft',
    async ({ endpoint, modelId }) => {
      mockSettings.value = { ...mockSettings.value, endpoint, defaultModelId: modelId };
      mockResolvedSettings.value = { ...mockResolvedSettings.value, endpoint, modelId };
      wrapper = mountChatPane({ global: { plugins: [router] } });
      await flushPromises();
      const textarea = wrapper.get<HTMLTextAreaElement>('[data-testid="chat-input"]');
      await textarea.setValue('hello');
      const sendButton = wrapper.get<HTMLButtonElement>('[data-testid="send-button"]');
      expect(sendButton.element.disabled).toBe(false);
      expect(wrapper.getComponent(ChatInput).props('textSubmissionAction')).toBe('select-model');

      await sendButton.trigger('click');
      await flushPromises();
      const modelTrigger = wrapper.get('[data-testid="model-selector-trigger"]');
      expect(modelTrigger.attributes('aria-expanded')).toBe('true');
      expect(mockOpenModelSelection).not.toHaveBeenCalled();
      expect(mockSetIsOnboardingDismissed).not.toHaveBeenCalled();
      expect(mockSendMessage).not.toHaveBeenCalled();
      expect(textarea.element.value).toBe('hello');

      await modelTrigger.trigger('click');
      expect(modelTrigger.attributes('aria-expanded')).toBe('false');
      await sendButton.trigger('click');
      expect(modelTrigger.attributes('aria-expanded')).toBe('true');
      expect(mockSendMessage).not.toHaveBeenCalled();

      mockSettings.value = { ...mockSettings.value, endpoint: { type: 'openai', url: 'http://localhost' }, defaultModelId: 'model-1' };
      mockResolvedSettings.value = { ...mockResolvedSettings.value, endpoint: mockSettings.value.endpoint, modelId: 'model-1' };
      await nextTick();
      expect(wrapper.getComponent(ChatInput).props('textSubmissionAction')).toBe('send');
      expect(mockSendMessage).not.toHaveBeenCalled();
      await sendButton.trigger('click');
      await flushPromises();
      expect(mockSendMessage).toHaveBeenCalledOnce();
    },
  );

  it('offers chat-scoped model selection for a broken chat-scoped endpoint override', async () => {
    mockSettings.value = { ...mockSettings.value, endpoint: { type: 'openai', url: '' }, defaultModelId: '' };
    mockResolvedSettings.value = {
      ...mockResolvedSettings.value,
      endpoint: { type: 'openai', url: '' },
      modelId: 'model-1',
      sources: { ...mockResolvedSettings.value.sources, endpoint: 'chat', modelId: 'chat' },
    };
    wrapper = mountChatPane({ global: { plugins: [router] } });
    await flushPromises();
    await wrapper.get('[data-testid="chat-input"]').setValue('hello');
    expect(wrapper.get<HTMLButtonElement>('[data-testid="send-button"]').element.disabled).toBe(false);
    expect(wrapper.getComponent(ChatInput).props('textSubmissionAction')).toBe('select-model');
    expect(mockSetIsOnboardingDismissed).not.toHaveBeenCalled();
  });

  it.each([
    { shortcut: 'Ctrl+Enter', ctrlKey: true, metaKey: false },
    { shortcut: 'Cmd+Enter', ctrlKey: false, metaKey: true },
  ])('submits llama.cpp browser through $shortcut', async ({ ctrlKey, metaKey }) => {
    mockResolvedSettings.value = { ...mockResolvedSettings.value, endpoint: { type: 'llama_cpp_browser' } };
    wrapper = mountChatPane({ global: { plugins: [router] } });
    await flushPromises();
    const textarea = wrapper.get<HTMLTextAreaElement>('[data-testid="chat-input"]');
    await textarea.setValue('hello');
    await textarea.trigger('keydown', { key: 'Enter', ctrlKey, metaKey });
    await flushPromises();
    expect(mockSendMessage).toHaveBeenCalledTimes(1);
    expect(mockSendMessage).toHaveBeenCalledWith(expect.objectContaining({ content: 'hello' }));
    expect(textarea.element.value).toBe('');
  });

  it('submits a llama.cpp browser auto-send prompt without waiting for model discovery', async () => {
    mockResolvedSettings.value = { ...mockResolvedSettings.value, endpoint: { type: 'llama_cpp_browser' } };
    let finishModelDiscovery: (() => void) | undefined;
    mockFetchAvailableModels.mockImplementationOnce(() => new Promise<void>(resolve => {
      finishModelDiscovery = resolve;
    }));
    using _cleanupResource = {
      [Symbol.dispose]() {
        finishModelDiscovery?.();
      },
    };
    wrapper = mountChatPane({
      props: { autoSendPrompt: 'hello from a link' },
      global: { plugins: [router] },
    });
    await flushPromises();
    expect(mockSendMessage).toHaveBeenCalledTimes(1);
    expect(mockSendMessage).toHaveBeenCalledWith(expect.objectContaining({ content: 'hello from a link' }));
    expect(wrapper.emitted('auto-sent')).toHaveLength(1);
  });

  it('keeps empty and whitespace-only llama.cpp browser messages disabled', async () => {
    mockResolvedSettings.value = { ...mockResolvedSettings.value, endpoint: { type: 'llama_cpp_browser' } };
    wrapper = mountChatPane({ global: { plugins: [router] } });
    await flushPromises();
    const textarea = wrapper.get<HTMLTextAreaElement>('[data-testid="chat-input"]');
    const sendButton = wrapper.get<HTMLButtonElement>('[data-testid="send-button"]');
    expect(sendButton.element.disabled).toBe(true);
    await textarea.setValue('   ');
    expect(sendButton.element.disabled).toBe(true);
    await textarea.trigger('keydown', { key: 'Enter', ctrlKey: true });
    expect(mockSendMessage).not.toHaveBeenCalled();
  });

  it('reacts to effective endpoint changes without remounting or discarding the draft', async () => {
    mockResolvedSettings.value = { ...mockResolvedSettings.value, endpoint: { type: 'transformers_js' } };
    wrapper = mountChatPane({ global: { plugins: [router] } });
    await flushPromises();
    const textarea = wrapper.get<HTMLTextAreaElement>('[data-testid="chat-input"]');
    await textarea.setValue('keep this draft');
    const sendButton = wrapper.get<HTMLButtonElement>('[data-testid="send-button"]');
    expect(sendButton.element.disabled).toBe(standalone);
    mockResolvedSettings.value = { ...mockResolvedSettings.value, endpoint: { type: 'llama_cpp_browser' } };
    await nextTick();
    expect(sendButton.element.disabled).toBe(false);
    mockResolvedSettings.value = { ...mockResolvedSettings.value, endpoint: { type: 'transformers_js' } };
    await nextTick();
    expect(sendButton.element.disabled).toBe(standalone);
    expect(textarea.element.value).toBe('keep this draft');
    expect(mockSendMessage).not.toHaveBeenCalled();
  });

  it('keeps stopping an existing generation available when new submissions are blocked', async () => {
    mockResolvedSettings.value = { ...mockResolvedSettings.value, endpoint: { type: 'openai', url: '' } };
    mockStreaming.value = true;
    wrapper = mountChatPane({ global: { plugins: [router] } });
    await flushPromises();
    const abortButton = wrapper.get<HTMLButtonElement>('[data-testid="abort-button"]');
    expect(abortButton.element.disabled).toBe(false);
    await abortButton.trigger('click');
    expect(mockAbortChat).toHaveBeenCalledTimes(1);
    await wrapper.get('[data-testid="chat-input"]').trigger('keydown', { key: 'Enter', ctrlKey: true });
    expect(mockSendMessage).not.toHaveBeenCalled();
  });

  it('still requires the browser-provided model to become ready', async () => {
    const availability = vi.fn().mockResolvedValue('unavailable');
    const create = vi.fn();
    vi.stubGlobal('LanguageModel', { availability, create });
    mockResolvedSettings.value = { ...mockResolvedSettings.value, endpoint: { type: 'browser_provided_lm' } };
    wrapper = mountChatPane({ global: { plugins: [router] } });
    await flushPromises();
    await wrapper.get('[data-testid="chat-input"]').setValue('hello');
    const sendButton = wrapper.get<HTMLButtonElement>('[data-testid="send-button"]');
    expect(sendButton.element.disabled).toBe(true);
    availability.mockResolvedValue('available');
    await refreshPromptApiAvailability({ showCheckingState: 'yes' });
    await nextTick();
    expect(sendButton.element.disabled).toBe(false);
    availability.mockResolvedValue('unavailable');
    await refreshPromptApiAvailability({ showCheckingState: 'yes' });
    await nextTick();
    expect(sendButton.element.disabled).toBe(true);
    expect(create).not.toHaveBeenCalled();
    expect(mockSendMessage).not.toHaveBeenCalled();
  });
});

describe('ChatPane Scrolling Logic', () => {
  let scrollTopSetterSpy: Mock;
  let scrollIntoViewSpy: Mock;
  let requestAnimationFrameSpy: Mock;

  beforeEach(() => {
    resetMocks();
    document.body.innerHTML = '<div id="app"></div>';
    scrollTopSetterSpy = vi.fn();
    scrollIntoViewSpy = vi.fn();
    requestAnimationFrameSpy = vi.fn((callback: FrameRequestCallback) => {
      callback(0);
      return 1;
    });
    setupScrollToMock();
    HTMLElement.prototype.scrollIntoView = scrollIntoViewSpy;
    vi.stubGlobal('requestAnimationFrame', requestAnimationFrameSpy);
  });

  afterEach(() => {
    if (wrapper) {
      wrapper.unmount();
      wrapper = null;
    }
    document.body.innerHTML = '';
    delete (HTMLElement.prototype as any).scrollIntoView;
    delete (HTMLElement.prototype as any).scrollTo;
    vi.unstubAllGlobals();
  });

  function setupScrollMock(element: HTMLElement) {
    Object.defineProperty(element, 'scrollHeight', { configurable: true, value: 1000 });
    Object.defineProperty(element, 'clientHeight', { configurable: true, value: 500 });
    element.getBoundingClientRect = vi.fn().mockReturnValue({ top: 0, bottom: 500, height: 500, left: 0, right: 1000, width: 1000 });

    let internalScrollTop = 0;
    Object.defineProperty(element, 'scrollTop', {
      configurable: true,
      get: () => internalScrollTop,
      set: (val) => {
        internalScrollTop = val;
        scrollTopSetterSpy(val);
      },
    });

    const preparationRows = new Map<string, number>();
    // Mock querySelector to find our mocked messages
    const originalQuerySelector = element.querySelector.bind(element);
    element.querySelector = vi.fn().mockImplementation((selector: string) => {
      if (selector.startsWith('#message-') || selector.startsWith('#process-sequence-') || selector.startsWith('#tool-group-')) {
        const id = selector.replace(/^#(?:message|process-sequence|tool-group)-/, '');
        const mockEl = document.createElement('div');
        mockEl.id = selector.slice(1);
        const positions: Record<string, number> = {
          'u2': 250,
          'a1': 450,
          'a2': 550,
          'msg-asst': 450,
          'u1': 100,
          'user-1': 100,
          'seq-1': 350,
          'group-1': 300,
        };
        const top = preparationRows.get(id) ?? positions[id] ?? 0;
        if (preparationRows.has(id)) {
          const progress = document.createElement('div');
          progress.setAttribute('data-chat-preparation', '');
          progress.getBoundingClientRect = () => mockEl.getBoundingClientRect();
          mockEl.append(progress);
        }
        mockEl.getBoundingClientRect = vi.fn().mockImplementation(() => ({
          top: top - internalScrollTop,
          bottom: top + 100 - internalScrollTop,
          height: 100,
        }));
        return mockEl;
      }
      return originalQuerySelector(selector);
    });
    return preparationRows;
  }

  it('does not scroll when a new user turn starts without an assistant-visible target yet', async () => {
    wrapper = mountChatPane( {
      attachTo: document.body,
      global: { plugins: [router] },
    });
    const container = wrapper.find('[data-testid="scroll-container"]').element as HTMLElement;
    setupScrollMock(container);

    // 1. Initial load phase
    mockActiveMessages.value = [createTextNode({ id: toMessageId({ raw: 'init' }), role: 'assistant', text: 'hello', createdAt: Date.now() })];
    await flushPromises();
    await nextTick();
    scrollTopSetterSpy.mockClear();

    // 2. User sends message
    mockActiveMessages.value = [
      createTextNode({ id: toMessageId({ raw: 'init' }), role: 'assistant', text: 'hello', createdAt: Date.now() }),
      createTextNode({ id: toMessageId({ raw: 'user-1' }), role: 'user', text: 'how are you?', createdAt: Date.now() }),
    ];

    await flushPromises();
    await nextTick();
    await nextTick();

    // Should NOT scroll on user message — scrolling is deferred until the first assistant message appears
    expect(scrollTopSetterSpy).not.toHaveBeenCalled();
  });

  it('scrolls to the latest user message on initial open', async () => {
    wrapper = mountChatPane( {
      attachTo: document.body,
      global: { plugins: [router] },
    });
    const container = wrapper.find('[data-testid="scroll-container"]').element as HTMLElement;
    setupScrollMock(container);

    await flushPromises();
    await nextTick();
    await nextTick();

    scrollTopSetterSpy.mockClear();
    container.scrollTop = 0;
    scrollTopSetterSpy.mockClear();
    mockCurrentChat.value = {
      ...mockCurrentChat.value!,
      currentLeafId: toMessageId({ raw: 'leaf-open-user' }),
    };
    mockActiveMessages.value = [
      createTextNode({ id: toMessageId({ raw: 'u1' }), role: 'user', text: 'Hello', createdAt: Date.now() }),
      createTextNode({ id: toMessageId({ raw: 'a1' }), role: 'assistant', text: 'Hi', createdAt: Date.now() }),
      createTextNode({ id: toMessageId({ raw: 'u2' }), role: 'user', text: 'Last user message', createdAt: Date.now() }),
      createTextNode({ id: toMessageId({ raw: 'a2' }), role: 'assistant', text: 'Final assistant message', createdAt: Date.now() }),
    ];

    await flushPromises();
    await nextTick();
    await nextTick();
    expect(scrollTopSetterSpy).toHaveBeenCalledWith(200);
  });

  it('scrolls to and highlights the target message from a message-id link', async () => {
    mockActiveMessages.value = [
      createTextNode({ id: toMessageId({ raw: 'target-message' }), role: 'assistant', text: 'Target message', createdAt: Date.now() }),
    ];
    wrapper = mountChatPane( {
      attachTo: document.body,
      global: { plugins: [router] },
    });
    const container = wrapper.find('[data-testid="scroll-container"]').element as HTMLElement;
    setupScrollMock(container);

    const targetEl = document.createElement('div');
    targetEl.id = 'message-target-message';
    targetEl.getBoundingClientRect = vi.fn().mockImplementation(() => ({ top: 250 - container.scrollTop, bottom: 350 - container.scrollTop, height: 100 }));
    container.querySelector = vi.fn().mockImplementation((selector: string) => {
      if (selector === '#message-target-message') {
        return targetEl;
      }
      return null;
    });

    await wrapper.setProps({ targetMessageId: toMessageId({ raw: 'target-message' }) });
    await flushPromises();
    await nextTick();

    expect(scrollTopSetterSpy).toHaveBeenCalled();
    expect(targetEl.className).toContain('bg-blue-50/50');
  });

  it('retries message-id link scrolling after the target message is rendered', async () => {
    wrapper = mountChatPane( {
      props: { targetMessageId: toMessageId({ raw: 'late-message' }) },
      attachTo: document.body,
      global: { plugins: [router] },
    });
    const container = wrapper.find('[data-testid="scroll-container"]').element as HTMLElement;
    setupScrollMock(container);

    const targetEl = document.createElement('div');
    targetEl.id = 'message-late-message';
    targetEl.getBoundingClientRect = vi.fn().mockImplementation(() => ({ top: 250 - container.scrollTop, bottom: 350 - container.scrollTop, height: 100 }));
    container.querySelector = vi.fn().mockImplementation((selector: string) => {
      if (selector === '#message-late-message') {
        return targetEl;
      }
      return null;
    });
    scrollTopSetterSpy.mockClear();

    mockActiveMessages.value = [
      createTextNode({ id: toMessageId({ raw: 'late-message' }), role: 'assistant', text: 'Late target message', createdAt: Date.now() }),
    ];

    await flushPromises();
    await nextTick();

    expect(scrollTopSetterSpy).toHaveBeenCalled();
    expect(scrollTopSetterSpy.mock.calls.at(-1)?.[0]).toBe(50);
    expect(targetEl.className).toContain('bg-blue-50/50');
  });

  it.each([
    { scenario: 'an ordinary assistant placeholder', preparationTop: undefined, scrollHeight: 550, expectedScroll: 100 },
    { scenario: 'a preparation row after a short prompt', preparationTop: 450, scrollHeight: 550, expectedScroll: 100 },
    { scenario: 'a preparation row below the fold', preparationTop: 730, scrollHeight: 830, expectedScroll: 330 },
  ])('reserves the response viewport and keeps the new user turn in view with $scenario', async ({ preparationTop, scrollHeight, expectedScroll }) => {
    wrapper = mountChatPane( {
      attachTo: document.body,
      global: { plugins: [router] },
    });
    const container = wrapper.find('[data-testid="scroll-container"]').element as HTMLElement;
    const preparationRows = setupScrollMock(container);
    if (preparationTop !== undefined) {
      preparationRows.set('a1', preparationTop);
    }

    await flushPromises();
    await nextTick();
    await nextTick();
    scrollTopSetterSpy.mockClear();
    container.scrollTop = 0;
    scrollTopSetterSpy.mockClear();
    Object.defineProperty(container, 'scrollHeight', { configurable: true, value: scrollHeight });

    const assistantId = toMessageId({ raw: 'a1' });
    mockActiveMessages.value = [
      createTextNode({ id: toMessageId({ raw: 'u1' }), role: 'user', text: 'hi', createdAt: Date.now() }),
      createTextNode({ id: assistantId, role: 'assistant', text: '', createdAt: Date.now() }),
    ];
    mockChatFlowOverride.value = [
      {
        type: 'message',
        key: JSON.stringify([idToRaw({ id: mockActiveMessages.value[0]!.id }), 'content']),
        node: mockActiveMessages.value[0]!,
        mode: 'content',
        flow: { position: 'standalone', nesting: 'none' },
        isFirstInNode: true,
        isLastInNode: true,
        isFirstInTurn: true,
      },
      {
        type: 'message',
        key: JSON.stringify([idToRaw({ id: mockActiveMessages.value[1]!.id }), 'content']),
        node: mockActiveMessages.value[1]!,
        mode: 'content',
        flow: { position: 'standalone', nesting: 'none' },
        isFirstInNode: true,
        isLastInNode: true,
        isFirstInTurn: true,
      },
    ];

    await flushPromises();
    await nextTick();
    await nextTick();

    expect(scrollTopSetterSpy).toHaveBeenCalledWith(expectedScroll);
    const reserve = wrapper.find('[data-testid="response-viewport-reserve"]');
    if (scrollHeight === 550) {
      expect(reserve.exists()).toBe(true);
      expect((reserve.element as HTMLElement).style.height).toBe('50px');
    } else {
      expect(reserve.exists()).toBe(false);
    }
  });

  it('keeps the response viewport reserve stable until the next send or branch change', async () => {
    wrapper = mountChatPane( {
      attachTo: document.body,
      global: { plugins: [router] },
    });
    const container = wrapper.find('[data-testid="scroll-container"]').element as HTMLElement;
    setupScrollMock(container);

    await flushPromises();
    await nextTick();
    await nextTick();
    scrollTopSetterSpy.mockClear();
    container.scrollTop = 0;
    scrollTopSetterSpy.mockClear();
    Object.defineProperty(container, 'scrollHeight', { configurable: true, value: 550 });

    const userMessage = createTextNode({ id: toMessageId({ raw: 'u1' }), role: 'user', text: 'hi', createdAt: Date.now() });
    const assistantMessage = createTextNode({ id: toMessageId({ raw: 'a1' }), role: 'assistant', text: '', createdAt: Date.now() });
    mockStreaming.value = true;
    mockActiveMessages.value = [userMessage, assistantMessage];
    mockChatFlowOverride.value = [
      {
        type: 'message',
        key: JSON.stringify([idToRaw({ id: userMessage.id }), 'content']),
        node: userMessage,
        mode: 'content',
        flow: { position: 'standalone', nesting: 'none' },
        isFirstInNode: true,
        isLastInNode: true,
        isFirstInTurn: true,
      },
      {
        type: 'message',
        key: JSON.stringify([idToRaw({ id: assistantMessage.id }), 'content']),
        node: assistantMessage,
        mode: 'content',
        flow: { position: 'standalone', nesting: 'none' },
        isFirstInNode: true,
        isLastInNode: true,
        isFirstInTurn: true,
      },
    ];

    await flushPromises();
    await nextTick();
    await nextTick();

    const reserve = wrapper.find('[data-testid="response-viewport-reserve"]');
    expect(reserve.exists()).toBe(true);
    expect((reserve.element as HTMLElement).style.height).toBe('50px');

    Object.defineProperty(container, 'scrollHeight', { configurable: true, value: 650 });
    assistantMessage.parts[0]!.text = 'Assistant content now occupies the planned response viewport.';
    mockChatFlowOverride.value = [
      mockChatFlowOverride.value[0]!,
      {
        type: 'message',
        key: JSON.stringify([idToRaw({ id: assistantMessage.id }), 'content']),
        node: assistantMessage,
        mode: 'content',
        partContent: assistantMessage.parts[0]!.text,
        flow: { position: 'standalone', nesting: 'none' },
        isFirstInNode: true,
        isLastInNode: true,
        isFirstInTurn: true,
      },
    ];

    await flushPromises();
    await nextTick();
    await nextTick();

    const updatedReserve = wrapper.find('[data-testid="response-viewport-reserve"]');
    expect(updatedReserve.exists()).toBe(true);
    expect((updatedReserve.element as HTMLElement).style.height).toBe('50px');

    mockStreaming.value = false;

    await flushPromises();
    await nextTick();
    await nextTick();

    const completedReserve = wrapper.find('[data-testid="response-viewport-reserve"]');
    expect(completedReserve.exists()).toBe(true);
    expect((completedReserve.element as HTMLElement).style.height).toBe('50px');

    const secondUserMessage = createTextNode({ id: toMessageId({ raw: 'u2' }), role: 'user', text: 'next question', createdAt: Date.now() });
    const secondAssistantMessage = createTextNode({ id: toMessageId({ raw: 'a2' }), role: 'assistant', text: '', createdAt: Date.now() });
    mockStreaming.value = true;
    Object.defineProperty(container, 'scrollHeight', { configurable: true, value: 730 });
    mockActiveMessages.value = [userMessage, assistantMessage, secondUserMessage, secondAssistantMessage];
    mockChatFlowOverride.value = [
      mockChatFlowOverride.value[0]!,
      mockChatFlowOverride.value[1]!,
      {
        type: 'message',
        key: JSON.stringify([idToRaw({ id: secondUserMessage.id }), 'content']),
        node: secondUserMessage,
        mode: 'content',
        flow: { position: 'standalone', nesting: 'none' },
        isFirstInNode: true,
        isLastInNode: true,
        isFirstInTurn: true,
      },
      {
        type: 'message',
        key: JSON.stringify([idToRaw({ id: secondAssistantMessage.id }), 'content']),
        node: secondAssistantMessage,
        mode: 'content',
        flow: { position: 'standalone', nesting: 'none' },
        isFirstInNode: true,
        isLastInNode: true,
        isFirstInTurn: true,
      },
    ];

    await flushPromises();
    await nextTick();
    await nextTick();

    const nextSendReserve = wrapper.find('[data-testid="response-viewport-reserve"]');
    expect(nextSendReserve.exists()).toBe(true);
    expect((nextSendReserve.element as HTMLElement).style.height).toBe('20px');

    mockStreaming.value = false;
    mockCurrentChat.value = {
      ...mockCurrentChat.value!,
      currentLeafId: toMessageId({ raw: 'changed-branch' }),
    };

    await flushPromises();
    await nextTick();
    await nextTick();

    expect(wrapper.find('[data-testid="response-viewport-reserve"]').exists()).toBe(false);
  });

  it('does not treat a processing leaf update as an initial open', async () => {
    mockCurrentChat.value = {
      ...mockCurrentChat.value!,
      currentLeafId: toMessageId({ raw: 'old-leaf' }),
    };
    mockActiveMessages.value = [
      createTextNode({ id: toMessageId({ raw: 'old-user' }), role: 'user', text: 'before', createdAt: Date.now() }),
      createTextNode({ id: toMessageId({ raw: 'old-assistant' }), role: 'assistant', text: 'before reply', createdAt: Date.now() }),
    ];

    wrapper = mountChatPane( {
      attachTo: document.body,
      global: { plugins: [router] },
    });
    const container = wrapper.find('[data-testid="scroll-container"]').element as HTMLElement;
    setupScrollMock(container);

    await flushPromises();
    await nextTick();
    await nextTick();
    scrollTopSetterSpy.mockClear();
    container.scrollTop = 0;
    scrollTopSetterSpy.mockClear();
    Object.defineProperty(container, 'scrollHeight', { configurable: true, value: 550 });

    mockStreaming.value = true;
    mockCurrentChat.value = {
      ...mockCurrentChat.value!,
      currentLeafId: toMessageId({ raw: 'streaming-assistant-leaf' }),
    };
    mockActiveMessages.value = [
      ...mockActiveMessages.value,
      createTextNode({ id: toMessageId({ raw: 'u1' }), role: 'user', text: 'hello, world', createdAt: Date.now() }),
      createTextNode({ id: toMessageId({ raw: 'a1' }), role: 'assistant', text: '', createdAt: Date.now() }),
    ];
    mockChatFlowOverride.value = [
      {
        type: 'message',
        key: JSON.stringify([idToRaw({ id: mockActiveMessages.value[0]!.id }), 'content']),
        node: mockActiveMessages.value[0]!,
        mode: 'content',
        flow: { position: 'standalone', nesting: 'none' },
        isFirstInNode: true,
        isLastInNode: true,
        isFirstInTurn: true,
      },
      {
        type: 'message',
        key: JSON.stringify([idToRaw({ id: mockActiveMessages.value[1]!.id }), 'content']),
        node: mockActiveMessages.value[1]!,
        mode: 'content',
        flow: { position: 'standalone', nesting: 'none' },
        isFirstInNode: true,
        isLastInNode: true,
        isFirstInTurn: true,
      },
      {
        type: 'message',
        key: JSON.stringify([idToRaw({ id: mockActiveMessages.value[2]!.id }), 'content']),
        node: mockActiveMessages.value[2]!,
        mode: 'content',
        flow: { position: 'standalone', nesting: 'none' },
        isFirstInNode: true,
        isLastInNode: true,
        isFirstInTurn: true,
      },
      {
        type: 'message',
        key: JSON.stringify([idToRaw({ id: mockActiveMessages.value[3]!.id }), 'content']),
        node: mockActiveMessages.value[3]!,
        mode: 'content',
        flow: { position: 'standalone', nesting: 'none' },
        isFirstInNode: true,
        isLastInNode: true,
        isFirstInTurn: true,
      },
    ];

    await flushPromises();
    await nextTick();
    await nextTick();

    expect(scrollTopSetterSpy).toHaveBeenCalledWith(100);
    expect(scrollTopSetterSpy).not.toHaveBeenCalledWith(50);
    const reserve = wrapper.find('[data-testid="response-viewport-reserve"]');
    expect(reserve.exists()).toBe(true);
    expect((reserve.element as HTMLElement).style.height).toBe('50px');
  });

  it('scrolls again after abort when a new user turn starts', async () => {
    wrapper = mountChatPane( {
      attachTo: document.body,
      global: { plugins: [router] },
    });
    const container = wrapper.find('[data-testid="scroll-container"]').element as HTMLElement;
    setupScrollMock(container);

    await flushPromises();
    await nextTick();
    await nextTick();
    scrollTopSetterSpy.mockClear();
    container.scrollTop = 0;
    scrollTopSetterSpy.mockClear();

    const firstUser = createTextNode({ id: toMessageId({ raw: 'u1' }), role: 'user', text: 'first', createdAt: Date.now() });
    const abortedAssistant = createTextNode({ id: toMessageId({ raw: 'a1' }), role: 'assistant', text: '[Generation Aborted]', createdAt: Date.now() });
    const retryUser = createTextNode({ id: toMessageId({ raw: 'u2' }), role: 'user', text: 'retry', createdAt: Date.now() });
    const retryAssistant = createTextNode({ id: toMessageId({ raw: 'a2' }), role: 'assistant', text: '', createdAt: Date.now() });

    mockActiveMessages.value = [firstUser, abortedAssistant];
    mockChatFlowOverride.value = [
      {
        type: 'message',
        key: JSON.stringify([idToRaw({ id: firstUser.id }), 'content']),
        node: firstUser,
        mode: 'content',
        flow: { position: 'standalone', nesting: 'none' },
        isFirstInNode: true,
        isLastInNode: true,
        isFirstInTurn: true,
      },
      {
        type: 'message',
        key: JSON.stringify([idToRaw({ id: abortedAssistant.id }), 'content']),
        node: abortedAssistant,
        mode: 'content',
        flow: { position: 'standalone', nesting: 'none' },
        isFirstInNode: true,
        isLastInNode: true,
        isFirstInTurn: true,
      },
    ];

    await flushPromises();
    await nextTick();
    await nextTick();
    expect(scrollTopSetterSpy).toHaveBeenCalledWith(100);

    scrollTopSetterSpy.mockClear();
    container.scrollTop = 0;
    scrollTopSetterSpy.mockClear();
    mockActiveMessages.value = [firstUser, abortedAssistant, retryUser, retryAssistant];
    mockChatFlowOverride.value = [
      {
        type: 'message',
        key: JSON.stringify([idToRaw({ id: firstUser.id }), 'content']),
        node: firstUser,
        mode: 'content',
        flow: { position: 'standalone', nesting: 'none' },
        isFirstInNode: true,
        isLastInNode: true,
        isFirstInTurn: true,
      },
      {
        type: 'message',
        key: JSON.stringify([idToRaw({ id: abortedAssistant.id }), 'content']),
        node: abortedAssistant,
        mode: 'content',
        flow: { position: 'standalone', nesting: 'none' },
        isFirstInNode: true,
        isLastInNode: true,
        isFirstInTurn: true,
      },
      {
        type: 'message',
        key: JSON.stringify([idToRaw({ id: retryUser.id }), 'content']),
        node: retryUser,
        mode: 'content',
        flow: { position: 'standalone', nesting: 'none' },
        isFirstInNode: true,
        isLastInNode: true,
        isFirstInTurn: true,
      },
      {
        type: 'message',
        key: JSON.stringify([idToRaw({ id: retryAssistant.id }), 'content']),
        node: retryAssistant,
        mode: 'content',
        flow: { position: 'standalone', nesting: 'none' },
        isFirstInNode: true,
        isLastInNode: true,
        isFirstInTurn: true,
      },
    ];

    await flushPromises();
    await nextTick();
    await nextTick();
    expect(scrollTopSetterSpy).toHaveBeenCalledWith(250);
  });

  it('only scrolls once for the same user turn', async () => {
    const userMessage = createTextNode({ id: toMessageId({ raw: 'u1' }), role: 'user', text: 'hi', createdAt: Date.now() });
    const firstAssistant = createTextNode({ id: toMessageId({ raw: 'a1' }), role: 'assistant', text: 'first reply', createdAt: Date.now() });
    const toolMessage = { id: toMessageId({ raw: 't1' }), role: 'tool', createdAt: Date.now(), parts: [], modelId: undefined, lmParameters: undefined, replies: { items: [] } } satisfies MessageNode;
    const secondAssistant = createTextNode({ id: toMessageId({ raw: 'a2' }), role: 'assistant', text: 'follow-up', createdAt: Date.now() });

    wrapper = mountChatPane( {
      attachTo: document.body,
      global: { plugins: [router] },
    });
    const container = wrapper.find('[data-testid="scroll-container"]').element as HTMLElement;
    setupScrollMock(container);

    await flushPromises();
    await nextTick();
    await nextTick();
    scrollTopSetterSpy.mockClear();
    container.scrollTop = 0;
    scrollTopSetterSpy.mockClear();

    mockActiveMessages.value = [userMessage, firstAssistant];
    mockChatFlowOverride.value = [
      {
        type: 'message',
        key: JSON.stringify([idToRaw({ id: userMessage.id }), 'content']),
        node: userMessage,
        mode: 'content',
        flow: { position: 'standalone', nesting: 'none' },
        isFirstInNode: true,
        isLastInNode: true,
        isFirstInTurn: true,
      },
      {
        type: 'message',
        key: JSON.stringify([idToRaw({ id: firstAssistant.id }), 'content']),
        node: firstAssistant,
        mode: 'content',
        flow: { position: 'standalone', nesting: 'none' },
        isFirstInNode: true,
        isLastInNode: true,
        isFirstInTurn: true,
      },
    ];

    await flushPromises();
    await nextTick();
    await nextTick();

    expect(scrollTopSetterSpy).toHaveBeenCalledWith(100);

    scrollTopSetterSpy.mockClear();
    container.scrollTop = 0;
    scrollTopSetterSpy.mockClear();
    mockChatFlowOverride.value = [
      {
        type: 'message',
        key: JSON.stringify([idToRaw({ id: userMessage.id }), 'content']),
        node: userMessage,
        mode: 'content',
        flow: { position: 'standalone', nesting: 'none' },
        isFirstInNode: true,
        isLastInNode: true,
        isFirstInTurn: true,
      },
      {
        type: 'message',
        key: JSON.stringify([idToRaw({ id: firstAssistant.id }), 'content']),
        node: firstAssistant,
        mode: 'content',
        flow: { position: 'standalone', nesting: 'none' },
        isFirstInNode: true,
        isLastInNode: true,
        isFirstInTurn: true,
      },
      {
        type: 'message',
        key: JSON.stringify([idToRaw({ id: toolMessage.id }), 'content']),
        node: toolMessage,
        mode: 'content',
        flow: { position: 'standalone', nesting: 'none' },
        isFirstInNode: true,
        isLastInNode: true,
        isFirstInTurn: false,
      },
    ];

    await flushPromises();
    await nextTick();
    await nextTick();

    expect(scrollTopSetterSpy).not.toHaveBeenCalled();

    mockChatFlowOverride.value = [
      {
        type: 'message',
        key: JSON.stringify([idToRaw({ id: userMessage.id }), 'content']),
        node: userMessage,
        mode: 'content',
        flow: { position: 'standalone', nesting: 'none' },
        isFirstInNode: true,
        isLastInNode: true,
        isFirstInTurn: true,
      },
      {
        type: 'message',
        key: JSON.stringify([idToRaw({ id: firstAssistant.id }), 'content']),
        node: firstAssistant,
        mode: 'content',
        flow: { position: 'standalone', nesting: 'none' },
        isFirstInNode: true,
        isLastInNode: true,
        isFirstInTurn: true,
      },
      {
        type: 'message',
        key: JSON.stringify([idToRaw({ id: toolMessage.id }), 'content']),
        node: toolMessage,
        mode: 'content',
        flow: { position: 'standalone', nesting: 'none' },
        isFirstInNode: true,
        isLastInNode: true,
        isFirstInTurn: false,
      },
      {
        type: 'message',
        key: JSON.stringify([idToRaw({ id: secondAssistant.id }), 'content']),
        node: secondAssistant,
        mode: 'content',
        flow: { position: 'standalone', nesting: 'none' },
        isFirstInNode: true,
        isLastInNode: true,
        isFirstInTurn: false,
      },
    ];

    await flushPromises();
    await nextTick();
    await nextTick();

    expect(scrollTopSetterSpy).not.toHaveBeenCalled();
  });

  it('scrolls to the bottom on initial open if no user messages are found', async () => {
    wrapper = mountChatPane( {
      attachTo: document.body,
      global: { plugins: [router] },
    });
    const container = wrapper.find('[data-testid="scroll-container"]').element as HTMLElement;
    setupScrollMock(container);

    await flushPromises();
    await nextTick();
    await nextTick();

    scrollTopSetterSpy.mockClear();
    container.scrollTop = 0;
    scrollTopSetterSpy.mockClear();
    mockCurrentChat.value = {
      ...mockCurrentChat.value!,
      currentLeafId: toMessageId({ raw: 'leaf-open-bottom' }),
    };
    mockActiveMessages.value = [
      createTextNode({ id: toMessageId({ raw: 'a1' }), role: 'assistant', text: 'Hi', createdAt: Date.now() }),
    ];

    await flushPromises();
    await nextTick();
    await nextTick();
    expect(scrollTopSetterSpy).toHaveBeenCalledWith(1000);
  });

  it('reserves response viewport and scrolls the latest user turn to the top when a process sequence appears', async () => {
    wrapper = mountChatPane( {
      attachTo: document.body,
      global: { plugins: [router] },
    });
    const container = wrapper.find('[data-testid="scroll-container"]').element as HTMLElement;
    setupScrollMock(container);

    await flushPromises();
    await nextTick();
    await nextTick();
    scrollTopSetterSpy.mockClear();
    container.scrollTop = 0;
    scrollTopSetterSpy.mockClear();
    Object.defineProperty(container, 'scrollHeight', { configurable: true, value: 550 });

    mockActiveMessages.value = [
      createTextNode({ id: toMessageId({ raw: 'u1' }), role: 'user', text: 'hi', createdAt: Date.now() }),
      createTextNode({ id: toMessageId({ raw: 'a1' }), role: 'assistant', text: '', createdAt: Date.now() }),
    ];
    mockChatFlowOverride.value = [
      {
        type: 'message',
        key: JSON.stringify([idToRaw({ id: mockActiveMessages.value[0]!.id }), 'content']),
        node: mockActiveMessages.value[0]!,
        mode: 'content',
        flow: { position: 'standalone', nesting: 'none' },
        isFirstInNode: true,
        isLastInNode: true,
        isFirstInTurn: true,
      },
      {
        type: 'process_sequence',
        id: 'seq-1',
        items: [],
        flow: { position: 'standalone', nesting: 'none' },
        stats: {
          thinkingSteps: 0,
          toolCallCount: 1,
          toolNames: ['shell_execute'],
          isCurrentlyThinking: false,
          isCurrentlyToolRunning: true,
          isWaiting: false,
        },
        isFirstInTurn: true,
      },
    ];

    await flushPromises();
    await nextTick();
    await nextTick();
    expect(scrollTopSetterSpy).toHaveBeenCalledWith(100);
    const reserve = wrapper.find('[data-testid="response-viewport-reserve"]');
    expect(reserve.exists()).toBe(true);
    expect((reserve.element as HTMLElement).style.height).toBe('50px');
  });

  it('re-runs the initial open scroll when the active leaf changes in the same chat', async () => {
    mockCurrentChat.value = {
      ...mockCurrentChat.value!,
      currentLeafId: toMessageId({ raw: 'leaf-1' }),
    };
    mockActiveMessages.value = [
      createTextNode({ id: toMessageId({ raw: 'u1' }), role: 'user', text: 'first leaf', createdAt: Date.now() }),
      createTextNode({ id: toMessageId({ raw: 'a1' }), role: 'assistant', text: 'reply', createdAt: Date.now() }),
    ];

    wrapper = mountChatPane( {
      attachTo: document.body,
      global: { plugins: [router] },
    });
    const container = wrapper.find('[data-testid="scroll-container"]').element as HTMLElement;
    setupScrollMock(container);

    await flushPromises();
    await nextTick();
    await nextTick();
    scrollTopSetterSpy.mockClear();
    container.scrollTop = 0;
    scrollTopSetterSpy.mockClear();

    mockCurrentChat.value = {
      ...mockCurrentChat.value!,
      currentLeafId: toMessageId({ raw: 'leaf-2' }),
    };
    mockActiveMessages.value = [
      createTextNode({ id: toMessageId({ raw: 'u2' }), role: 'user', text: 'second leaf', createdAt: Date.now() }),
      createTextNode({ id: toMessageId({ raw: 'a2' }), role: 'assistant', text: 'reply', createdAt: Date.now() }),
    ];

    await flushPromises();
    await nextTick();
    await nextTick();
    expect(scrollTopSetterSpy).toHaveBeenCalledWith(200);
  });

  it('should not scroll to bottom on window resize (resize event suppression)', async () => {
    wrapper = mountChatPane( {
      attachTo: document.body,
      global: { plugins: [router] },
    });
    const container = wrapper.find('[data-testid="scroll-container"]').element as HTMLElement;
    setupScrollMock(container);

    await flushPromises();
    await nextTick();
    container.scrollTop = 0;
    scrollTopSetterSpy.mockClear();

    window.dispatchEvent(new Event('resize'));

    await flushPromises();
    await nextTick();
    expect(scrollTopSetterSpy).not.toHaveBeenCalled();
  });
});

describe('ChatPane Focus', () => {
  beforeEach(() => {
    resetMocks();
    document.body.innerHTML = '<div id="app"></div>';
    setupScrollToMock();
  });

  afterEach(() => {
    if (wrapper) {
      wrapper.unmount();
      wrapper = null;
    }
    document.body.innerHTML = '';
  });

  it('should focus the textarea after sending a message', async () => {
    wrapper = mountChatPane( {
      attachTo: document.getElementById('app')!,
      global: { plugins: [router] },
    });

    const textarea = wrapper.find<HTMLTextAreaElement>('[data-testid="chat-input"]');

    // Find ChatInput component to access handleSend
    const chatInput = wrapper.findComponent(ChatInput);

    // Manually trigger the send logic to verify focus behavior
    // We already tested UI states separately
    await (chatInput.vm as any).handleSend();

    // Wait for focusInput nextTick
    await nextTick();
    await nextTick();

    expect(document.activeElement).toBe(textarea.element);
  });

  it('should focus the textarea when chat is opened', async () => {
    wrapper = mountChatPane( {
      attachTo: document.getElementById('app')!,
      global: { plugins: [router] },
    });

    await nextTick();
    await nextTick(); // Add extra nextTick for stability
    const textarea = wrapper.find('[data-testid="chat-input"]');
    expect(document.activeElement).toBe(textarea.element);
  });
});

describe('ChatPane Header Delete Action', () => {
  beforeEach(async () => {
    resetMocks();
    await router.push('/');
    await router.isReady();
  });

  afterEach(() => {
    if (wrapper) {
      wrapper.unmount();
    }
    wrapper = null;
  });

  it('deletes an ungrouped current chat through the lifecycle and navigates home', async () => {
    const chatId = toChatId({ raw: 'delete-from-header' });
    mockCurrentChat.value = {
      id: chatId,
      title: 'Delete me',
      root: { items: [] },
      currentLeafId: undefined,
      debugEnabled: false,
      originChatId: undefined,
      modelId: undefined,
      createdAt: Date.now(),
      updatedAt: Date.now(),
    };
    await router.push(`/chat/${idToRaw({ id: chatId })}`);
    expect(router.currentRoute.value.path).toBe(`/chat/${idToRaw({ id: chatId })}`);

    wrapper = mountChatPane({
      props: { chatId },
      global: { plugins: [router] },
    });
    await nextTick();

    await wrapper.find('[data-testid="more-actions-button"]').trigger('click');
    await wrapper.find('[data-testid="delete-chat-button"]').trigger('click');
    await flushPromises();

    expect(mockDeleteChat).toHaveBeenCalledWith({
      id: chatId,
      injectAddToast: undefined,
    });
    expect(router.currentRoute.value.path).toBe('/');
  });

  it('navigates to the previous chat group after deleting a grouped current chat', async () => {
    const chatId = toChatId({ raw: 'delete-grouped-from-header' });
    const groupId = toChatGroupId({ raw: 'delete-grouped-header-group' });
    mockCurrentChat.value = {
      id: chatId,
      title: 'Delete grouped chat',
      root: { items: [] },
      currentLeafId: undefined,
      debugEnabled: false,
      originChatId: undefined,
      groupId,
      modelId: undefined,
      createdAt: Date.now(),
      updatedAt: Date.now(),
    };
    await router.push(`/chat/${idToRaw({ id: chatId })}`);

    wrapper = mountChatPane({
      props: { chatId },
      global: { plugins: [router] },
    });
    await nextTick();

    await wrapper.find('[data-testid="more-actions-button"]').trigger('click');
    await wrapper.find('[data-testid="delete-chat-button"]').trigger('click');
    await flushPromises();

    expect(mockDeleteChat).toHaveBeenCalledWith({
      id: chatId,
      injectAddToast: undefined,
    });
    expect(router.currentRoute.value.path).toBe(`/chat-group/${idToRaw({ id: groupId })}`);
  });
});

describe('ChatPane Export Functionality', () => {
  beforeEach(async () => {
    await ensureAllStringsForTest({ locale: 'en' });
  });

  // Mock browser APIs for file download
  const exported: Array<{ filename: string; text: string }> = [];

  beforeEach(() => {
    resetMocks();
    exported.length = 0;
    document.body.innerHTML = '<div id="app"></div>';
    setupScrollToMock();
    // Replace only the browser's sink; exercise the real text producer/encoder.
    mockStreamDownload.mockImplementation(async ({ filename, openStream }: {
      filename: string; openStream: () => Promise<ReadableStream<Uint8Array>>;
    }) => {
      exported.push({ filename, text: await new Response(await openStream()).text() });
    });
  });

  afterEach(() => {
    vi.restoreAllMocks();
    if (wrapper) {
      wrapper.unmount();
      wrapper = null;
    }
    document.body.innerHTML = '';
  });

  it('hides a separate process summary while editing its message and restores it on cancel', async () => {
    const node: AssistantMessageNode = {
      id: toMessageId({ raw: 'edit-thinking' }),
      role: 'assistant',
      createdAt: 1,
      modelId: undefined,
      lmParameters: undefined,
      interruption: undefined,
      replies: { items: [] },
      parts: [
        { type: 'reasoning', text: 'Recorded thought', completeness: 'complete' },
        { type: 'text', text: 'Visible answer', completeness: 'complete' },
      ],
    };
    mockActiveMessages.value = [node];
    mockChatFlowOverride.value = [
      {
        type: 'process_sequence',
        id: 'edit-process',
        items: [
          { type: 'message', key: 'separate-thinking', node, mode: 'thinking', partContent: 'Recorded thought', flow: { position: 'standalone', nesting: 'inside-group' }, isFirstInNode: true, isLastInNode: false, isFirstInTurn: true, isCompletedThinking: true },
        ],
        flow: { position: 'start', nesting: 'none' },
        stats: { thinkingSteps: 1, toolCallCount: 0, toolNames: [], isCurrentlyThinking: false, isCurrentlyToolRunning: false, isWaiting: false },
        isFirstInTurn: true,
      },
      { type: 'message', key: 'edited-body', node, mode: 'content', partContent: 'Visible answer', flow: { position: 'end', nesting: 'none' }, isFirstInNode: false, isLastInNode: true, isFirstInTurn: false },
    ];
    wrapper = mountChatPane({ global: { plugins: [router] } });
    await nextTick();
    expect(wrapper.find('[data-testid="assistant-process-toggle"]').exists()).toBe(true);
    await wrapper.get('[data-testid="edit-message-button"]').trigger('click');
    expect(wrapper.find('[data-testid="assistant-process-toggle"]').exists()).toBe(false);
    expect(wrapper.find('[data-testid="thinking-block"]').exists()).toBe(false);
    expect(wrapper.get<HTMLTextAreaElement>('[data-part-kind="reasoning"] textarea').element.value).toBe('Recorded thought');
    await wrapper.get('[data-testid="cancel-edit"]').trigger('click');
    expect(wrapper.find('[data-testid="edit-mode"]').exists()).toBe(false);
    expect(wrapper.find('[data-testid="assistant-process-toggle"]').exists()).toBe(true);
  });

  it('renders volatile tool arguments but excludes their row from Markdown export', async () => {
    const node = createTextNode({ id: toMessageId({ raw: 'draft-owner' }), role: 'assistant', text: 'Visible answer', createdAt: 1 });
    mockActiveMessages.value = [node];
    mockChatFlowOverride.value = [
      { type: 'message', key: 'body', node, mode: 'content', partContent: 'Visible answer', flow: { position: 'start', nesting: 'none' }, isFirstInNode: true, isLastInNode: false, isFirstInTurn: true },
      { type: 'message', key: 'draft', node, mode: 'tool_calls', toolCalls: [], toolCallDrafts: [{ partId: 'pending', index: 1, beforePartIndex: 1, name: 'weather', arguments: '{"city":"Draft-only value' }], flow: { position: 'end', nesting: 'none' }, isFirstInNode: false, isLastInNode: true, isFirstInTurn: false },
    ];
    wrapper = mountChatPane({ global: { plugins: [router] } });
    await nextTick();
    expect(wrapper.get('[data-testid="tool-call-draft"]').text()).toContain('Draft-only value');
    await wrapper.get('[data-testid="more-actions-button"]').trigger('click');
    await wrapper.get('[data-testid="export-markdown-button"]').trigger('click');
    await flushPromises();
    const text = exported.at(-1)!.text;
    expect(text.match(/Visible answer/g)).toHaveLength(1);
    expect(text).not.toContain('Draft-only value');
    expect(text.match(/## AI:/g)).toHaveLength(1);
    expect(node.parts).toEqual([{ type: 'text', text: 'Visible answer', completeness: 'complete' }]);
  });

  it('should export chat as Markdown (.txt)', async () => {
    mockCurrentChat.value = {
      id: toChatId({ raw: 'test-chat-id' }),
      title: 'Predefined Chat Title',
      root: { items: [] },
      currentLeafId: toMessageId({ raw: 'msg-2' }),
      debugEnabled: false,
      originChatId: undefined,
      modelId: undefined,
      createdAt: Date.now(),
      updatedAt: Date.now(),
    };
    mockActiveMessages.value = [
      createTextNode({ id: toMessageId({ raw: 'msg-1' }), role: 'user', text: 'Hello AI', createdAt: Date.now() }),
      createTextNode({ id: toMessageId({ raw: 'msg-2' }), role: 'assistant', text: 'Hello User', createdAt: Date.now() }),
    ];

    wrapper = mountChatPane( {
      global: { plugins: [router] },
    });

    await nextTick(); // Ensure component is rendered and mocks are applied

    await wrapper.find('[data-testid="more-actions-button"]').trigger('click');
    const exportButton = wrapper.find('[data-testid="export-markdown-button"]');
    expect(exportButton.exists()).toBe(true);
    await exportButton.trigger('click');
    await flushPromises();

    expect(mockStreamDownload).toHaveBeenCalled();

    const text = exported[0]!.text;
    expect(text).toContain('# Predefined Chat Title');
    expect(text).toContain(`\
## User:
Hello AI`);
    expect(text).toContain(`\
## AI:
Hello User`);

    // Verify filename
    expect(exported[0]!.filename).toBe('Predefined Chat Title.txt');
  });

  it('should handle empty chat for markdown export (no current chat)', async () => {
    mockCurrentChat.value = null;
    mockActiveMessages.value = [];

    wrapper = mountChatPane( {
      global: { plugins: [router] },
    });

    await nextTick();

    // Header (and export button) should not exist if currentChat is null
    const exportButton = wrapper.find('[data-testid="export-markdown-button"]');
    expect(exportButton.exists()).toBe(false);

    expect(mockStreamDownload).not.toHaveBeenCalled();
  });

  it('should export with default title if current chat title is empty', async () => {
    mockCurrentChat.value = {
      id: toChatId({ raw: 'test-chat-id-2' }),
      title: '', // Empty title
      root: { items: [] },
      currentLeafId: toMessageId({ raw: 'msg-3' }),
      debugEnabled: false,
      originChatId: undefined,
      modelId: undefined,
      createdAt: Date.now(),
      updatedAt: Date.now(),
    };
    mockActiveMessages.value = [
      createTextNode({ id: toMessageId({ raw: 'msg-3' }), role: 'user', text: 'Another message', createdAt: Date.now() }),
    ];

    wrapper = mountChatPane( {
      global: { plugins: [router] },
    });

    await nextTick();

    await wrapper.find('[data-testid="more-actions-button"]').trigger('click');
    const exportButton = wrapper.find('[data-testid="export-markdown-button"]');
    await exportButton.trigger('click');
    await flushPromises();

    // Just verify the calls happened
    expect(mockStreamDownload).toHaveBeenCalled();

    const text = exported[0]!.text;
    expect(text).toContain('# New Chat');
    expect(text).toContain(`\
## User:
Another message`);

    expect(exported[0]!.filename).toBe('new_chat.txt');
  });

  it('should handle empty active messages for export', async () => {
    mockCurrentChat.value = {
      id: toChatId({ raw: 'test-chat-id-3' }),
      title: 'Chat with no messages',
      root: { items: [] },
      currentLeafId: undefined,
      debugEnabled: false,
      originChatId: undefined,
      modelId: undefined,
      createdAt: Date.now(),
      updatedAt: Date.now(),
    };
    mockActiveMessages.value = []; // Empty messages

    wrapper = mountChatPane( {
      global: { plugins: [router] },
    });

    await nextTick();

    await wrapper.find('[data-testid="more-actions-button"]').trigger('click');
    const exportButton = wrapper.find('[data-testid="export-markdown-button"]');
    await exportButton.trigger('click');
    await flushPromises();

    expect(mockStreamDownload).toHaveBeenCalled();

    const text = exported[0]!.text;
    expect(text).toContain('# Chat with no messages');

    expect(exported[0]!.filename).toBe('Chat with no messages.txt');
  });

  it('should export chat as URL', async () => {
    const mockUrl = 'http://localhost/#/?data-zip=mock-base64';
    mockGenerateChatShareURL.mockResolvedValue(mockUrl);

    wrapper = mountChatPane( {
      global: { plugins: [router] },
    });

    await nextTick();

    // Open more menu
    const moreBtn = wrapper.find('[data-testid="more-actions-button"]');
    await moreBtn.trigger('click');

    const exportUrlBtn = wrapper.find('[data-testid="export-url-button"]');
    expect(exportUrlBtn.exists()).toBe(true);
    await exportUrlBtn.trigger('click');
    await flushPromises();

    expect(mockGenerateChatShareURL).toHaveBeenCalledWith({ chatId: toChatId({ raw: '1' }) });
    expect(navigator.clipboard.writeText).toHaveBeenCalledWith(mockUrl);
    expect(mockAddToast).toHaveBeenCalledWith({
      message: 'Share URL copied to clipboard!',
      duration: 3000,
    });
  });
});

describe('ChatPane Textarea Sizing', () => {
  const mockWindowInnerHeight = 1000; // Mock viewport height for 80vh calculation
  let originalGetComputedStyle: any;

  // Helper to mock textarea dimensions (scrollHeight, offsetHeight)
  function mockTextareaDimensions(textarea: HTMLTextAreaElement, scrollHeight: number, offsetHeight?: number) {
    Object.defineProperty(textarea, 'scrollHeight', { configurable: true, value: scrollHeight });
    Object.defineProperty(textarea, 'offsetHeight', { configurable: true, value: offsetHeight ?? scrollHeight }); // For clientHeight to be non-zero
    // For clientHeight calculation (offsetHeight - border - padding)
    // verticalPadding in mock getComputedStyle is 12+12+1+1 = 26
    Object.defineProperty(textarea, 'clientHeight', { configurable: true, value: (offsetHeight ?? scrollHeight) - 26 });
  }

  beforeAll(() => {
    originalGetComputedStyle = window.getComputedStyle; // Initialized once
  });

  beforeEach(() => {
    resetMocks();
    document.body.innerHTML = '<div id="app"></div>';
    setupScrollToMock();

    // Mock window.innerHeight for 80vh calculation
    Object.defineProperty(window, 'innerHeight', { configurable: true, writable: true, value: mockWindowInnerHeight });

    // Mock getComputedStyle for textarea to control line-height, padding, border
    // This is crucial for the new adjustTextareaHeight logic
    vi.spyOn(window, 'getComputedStyle').mockImplementation((elt: Element) => {
      // Only return custom computed style for textarea with data-testid='chat-input'
      if (elt instanceof HTMLTextAreaElement && (elt.dataset.testid === 'chat-input' || elt.tagName === 'TEXTAREA')) {
        // Use a base computed style and override
        return {
          lineHeight: '24px', // Mock line-height for calculation
          paddingTop: '12px',
          paddingBottom: '12px',
          borderTopWidth: '1px',
          borderBottomWidth: '1px',
          boxSizing: 'border-box', // Crucial for offsetHeight/clientHeight calculation consistency
        } as any;
      }
      // For all other elements or if not our target, call the original method
      return originalGetComputedStyle.call(window, elt);
    });
  });

  afterEach(() => {
    if (wrapper) {
      wrapper.unmount();
      wrapper = null;
    }
    document.body.innerHTML = '';
  });

  it('should initialize textarea height to a single line height', async () => {
    wrapper = mountChatPane( {
      attachTo: document.getElementById('app')!,
      global: { plugins: [router] },
    });
    await nextTick();
    const textarea = wrapper.find<HTMLTextAreaElement>('[data-testid="chat-input"]').element;

    // Mock initial dimensions (single line)
    mockTextareaDimensions(textarea, 24); // scrollHeight for 1 line of text
    // Manually trigger adjustTextareaHeight after mocking dimensions for initial state
    const chatInput = wrapper.findComponent(ChatInput);
    (chatInput.vm as any).TEST_ONLY.adjustTextareaHeight({});
    await nextTick();

    const expectedHeight = 50; // 1 line (24) + padding (24) + border (2) = 50
    expect(parseFloat(textarea.style.height)).toBeCloseTo(expectedHeight);
    expect(textarea.style.overflowY).toBe('hidden');
  });

  it('should disable standard textarea resize handle', async () => {
    wrapper = mountChatPane( {
      global: { plugins: [router] },
    });
    const textarea = wrapper.find('[data-testid="chat-input"]');
    expect(textarea.classes()).toContain('resize-none');
  });

  it('should show maximize button only when content exceeds 6 lines', async () => {
    wrapper = mountChatPane( {
      attachTo: document.getElementById('app')!,
      global: { plugins: [router] },
    });
    await nextTick();
    const textarea = wrapper.find<HTMLTextAreaElement>('[data-testid="chat-input"]').element;

    // Initial state: empty input, no button
    expect(wrapper.find('[data-testid="maximize-button"]').exists()).toBe(false);

    // Typing 3 lines: still no button
    (wrapper.findComponent(ChatInput).vm as any).input = `\
Line 1
Line 2
Line 3`;
    mockTextareaDimensions(textarea, 24 * 3);
    await flushPromises();
    expect(wrapper.find('[data-testid="maximize-button"]').exists()).toBe(false);

    // Typing 7 lines: button appears
    (wrapper.findComponent(ChatInput).vm as any).input = `\
Line 1
Line 2
Line 3
Line 4
Line 5
Line 6
Line 7`;
    mockTextareaDimensions(textarea, 24 * 7 + 26); // scrollHeight > maxSixLinesHeight (170)
    await nextTick();
    await nextTick();
    expect(wrapper.find('[data-testid="maximize-button"]').exists()).toBe(true);
  });

  it('should expand textarea to 80% viewport height when maximized and stay there even with small input', async () => {
    wrapper = mountChatPane( {
      attachTo: document.getElementById('app')!,
      global: { plugins: [router] },
    });
    await nextTick();
    const textarea = wrapper.find<HTMLTextAreaElement>('[data-testid="chat-input"]').element;

    // Make it long enough to show button
    (wrapper.findComponent(ChatInput).vm as any).input = 'A'.repeat(500);
    mockTextareaDimensions(textarea, 500);
    await nextTick();
    await nextTick();

    const maximizeButton = wrapper.find('[data-testid="maximize-button"]');
    expect(maximizeButton.exists()).toBe(true);

    // Click maximize button
    await maximizeButton.trigger('click');
    await nextTick();
    await new Promise(resolve => setTimeout(resolve, 150));
    await nextTick();

    const expected70vh = mockWindowInnerHeight * 0.7;
    expect(parseFloat(textarea.style.height)).toBeCloseTo(expected70vh);

    // Typing small content should NOT shrink it while maximized
    (wrapper.findComponent(ChatInput).vm as any).input = 'small content';
    mockTextareaDimensions(textarea, 24);
    await nextTick();
    await nextTick();
    expect(parseFloat(textarea.style.height)).toBeCloseTo(expected70vh);

    // Click minimize button
    await maximizeButton.trigger('click');
    await nextTick();
    await new Promise(resolve => setTimeout(resolve, 150));
    await nextTick();

    // After minimize, it should shrink to content size (single line since input is 'small content')
    const expectedHeightAfterMinimize = 50;
    expect(parseFloat(textarea.style.height)).toBeCloseTo(expectedHeightAfterMinimize);
  });

  it('should reset maximized state after sending a message', async () => {
    wrapper = mountChatPane( {
      attachTo: document.getElementById('app')!,
      global: { plugins: [router] },
    });
    await nextTick();
    const textarea = wrapper.find<HTMLTextAreaElement>('[data-testid="chat-input"]').element;

    // Fill content and maximize
    (wrapper.findComponent(ChatInput).vm as any).input = 'Message to send';
    mockTextareaDimensions(textarea, 500);
    await nextTick();
    await nextTick();

    const maximizeButton = wrapper.find('[data-testid="maximize-button"]');
    await maximizeButton.trigger('click');
    await nextTick();
    await new Promise(resolve => setTimeout(resolve, 150));
    await nextTick();

    expect(parseFloat(textarea.style.height)).toBeCloseTo(mockWindowInnerHeight * 0.7);

    // Mock sendMessage to be a slow promise so we can control the flow
    let resolveSendMessage: (val: boolean) => void;
    mockSendMessage.mockReturnValue(new Promise<boolean>(resolve => {
      resolveSendMessage = resolve;
    }));

    // Send the message
    const sendPromise = (wrapper.findComponent(ChatInput).vm as any).handleSend();
    await nextTick();
    await new Promise(resolve => setTimeout(resolve, 150)); // Wait for handleSend async part

    // After sending, the input is cleared, so we must mock the scrollHeight accordingly
    mockTextareaDimensions(textarea, 24);

    resolveSendMessage!(true);
    await sendPromise;
    await nextTick();
    await nextTick();

    // After send, maximized should be false and height should be reset to single line
    expect((wrapper.findComponent(ChatInput).vm as any).isMaximized).toBe(false);
    expect(parseFloat(textarea.style.height)).toBeCloseTo(50);
    expect(wrapper.find('[data-testid="maximize-button"]').exists()).toBe(false);
  });

  it('should reset height to minimum when handleSend starts even if it was at 6 lines', async () => {
    wrapper = mountChatPane( {
      attachTo: document.getElementById('app')!,
      global: { plugins: [router] },
    });
    await nextTick();
    const textarea = wrapper.find<HTMLTextAreaElement>('[data-testid="chat-input"]').element;

    // Fill content to 6 lines (not maximized)
    (wrapper.findComponent(ChatInput).vm as any).input = `\
Line 1
Line 2
Line 3
Line 4
Line 5
Line 6`;
    mockTextareaDimensions(textarea, 24 * 6 + 26);
    await nextTick();
    await nextTick();
    expect(parseFloat(textarea.style.height)).toBeCloseTo(170);

    // Start sending
    const sendPromise = (wrapper.findComponent(ChatInput).vm as any).handleSend();

    // Height reset now happens AFTER sendMessage resolves
    await mockSendMessage.mock.results[0]?.value;
    await sendPromise;

    // Clear mock dimensions to represent cleared input
    mockTextareaDimensions(textarea, 24);
    await nextTick();
    await nextTick();

    expect(parseFloat(textarea.style.height)).toBeCloseTo(50);
  });

  it('should reset maximized state IMMEDIATELY when handleSend starts', async () => {
    wrapper = mountChatPane( {
      attachTo: document.getElementById('app')!,
      global: { plugins: [router] },
    });
    await nextTick();
    const textarea = wrapper.find<HTMLTextAreaElement>('[data-testid="chat-input"]').element;

    // Fill content and maximize
    (wrapper.findComponent(ChatInput).vm as any).input = 'Message to send';
    mockTextareaDimensions(textarea, 500);
    await nextTick();

    const maximizeButton = wrapper.find('[data-testid="maximize-button"]');
    await maximizeButton.trigger('click');
    await nextTick();
    await new Promise(resolve => setTimeout(resolve, 150));
    await nextTick();
    expect((wrapper.findComponent(ChatInput).vm as any).isMaximized).toBe(true);

    // Mock sendMessage to be a slow promise
    let resolveSendMessage: (val: boolean) => void;
    mockSendMessage.mockReturnValue(new Promise<boolean>(resolve => {
      resolveSendMessage = resolve;
    }));

    // Start sending but do not await yet
    const sendPromise = (wrapper.findComponent(ChatInput).vm as any).handleSend();
    await nextTick();
    await new Promise(resolve => setTimeout(resolve, 150));

    // Immediate check
    expect((wrapper.findComponent(ChatInput).vm as any).isMaximized).toBe(false);

    // Resolve sendMessage
    resolveSendMessage!(true);
    await sendPromise;

    // After nextTick, height should already be adjusting back
    mockTextareaDimensions(textarea, 24);
    await nextTick();
    expect(parseFloat(textarea.style.height)).toBeCloseTo(50);
  });

  it('should hide maximize button when content is deleted below 6 lines', async () => {
    wrapper = mountChatPane( {
      attachTo: document.getElementById('app')!,
      global: { plugins: [router] },
    });
    await nextTick();
    const textarea = wrapper.find<HTMLTextAreaElement>('[data-testid="chat-input"]').element;

    // Fill content to show button
    (wrapper.findComponent(ChatInput).vm as any).input = `\
Line 1
Line 2
Line 3
Line 4
Line 5
Line 6
Line 7`;
    mockTextareaDimensions(textarea, 24 * 7 + 26);
    await nextTick();
    await nextTick();
    expect(wrapper.find('[data-testid="maximize-button"]').exists()).toBe(true);

    // Clear content
    (wrapper.findComponent(ChatInput).vm as any).input = '';
    mockTextareaDimensions(textarea, 24);
    await nextTick();
    await nextTick();
    expect(wrapper.find('[data-testid="maximize-button"]').exists()).toBe(false);
  });

  it('should scroll to bottom when textarea height increases to keep messages visible', async () => {
    wrapper = mountChatPane( {
      attachTo: document.body,
      global: { plugins: [router] },
    });
    const container = wrapper.find('[data-testid="scroll-container"]').element as HTMLElement;
    // Setup scroll mock for container
    Object.defineProperty(container, 'scrollHeight', { configurable: true, value: 1000 });
    Object.defineProperty(container, 'clientHeight', { configurable: true, value: 500 });
    let internalScrollTop = 500; // already at bottom
    const scrollTopSpy = vi.fn();
    Object.defineProperty(container, 'scrollTop', {
      configurable: true,
      get: () => internalScrollTop,
      set: (val) => {
        internalScrollTop = val;
        scrollTopSpy(val);
      },
    });

    const input = wrapper.getComponent(ChatInput);
    container.getBoundingClientRect = () => new DOMRect(0, 0, 800, 500);
    input.element.getBoundingClientRect = () => new DOMRect(0, 400, 800, 100);
    await input.trigger('transitionend');
    const textarea = wrapper.find<HTMLTextAreaElement>('[data-testid="chat-input"]').element;
    mockTextareaDimensions(textarea, 24);
    await nextTick();
    scrollTopSpy.mockClear();

    // Simulate textarea expansion (1 line -> 3 lines).
    input.element.getBoundingClientRect = () => new DOMRect(0, 352, 800, 148);
    (wrapper.findComponent(ChatInput).vm as any).input = `\
Line 1
Line 2
Line 3`;
    mockTextareaDimensions(textarea, 24 * 3);
    await flushPromises();

    // It should trigger scrollToBottom to compensate for the smaller container
    expect(scrollTopSpy).toHaveBeenCalled();
  });

  it('should not be extremely small when input is empty (reproduce and fix bug)', async () => {
    wrapper = mountChatPane( {
      attachTo: document.getElementById('app')!,
      global: { plugins: [router] },
    });
    await nextTick();
    const textarea = wrapper.find<HTMLTextAreaElement>('[data-testid="chat-input"]').element;

    // Type some content to make it expand
    (wrapper.findComponent(ChatInput).vm as any).input = `\
Some content to expand textarea
Line 2
Line 3
Line 4
Line 5
Line 6`;
    mockTextareaDimensions(textarea, 24 * 6 + 26); // Mock full 6 lines
    const chatInput = wrapper.findComponent(ChatInput);
    (chatInput.vm as any).TEST_ONLY.adjustTextareaHeight({});
    await nextTick();
    const expandedHeight = parseFloat(textarea.style.height);
    expect(expandedHeight).toBeCloseTo(170);

    // Clear the input
    (wrapper.findComponent(ChatInput).vm as any).input = '';
    mockTextareaDimensions(textarea, 24); // After clearing, scrollHeight should be single line
    await nextTick(); // Trigger input watcher
    await nextTick(); // Allow adjustTextareaHeight to run

    // After clearing, height should revert to initial single-line height, not 0
    expect(parseFloat(textarea.style.height)).toBeCloseTo(50);
    expect(textarea.style.overflowY).toBe('hidden');
  });

  it('should NOT clear input if sendMessage returns false (regression: onboarding)', async () => {
    mockSendMessage.mockResolvedValueOnce(false);
    wrapper = mountChatPane( {
      global: { plugins: [router] },
    });

    const textarea = wrapper.find<HTMLTextAreaElement>('[data-testid="chat-input"]');
    await textarea.setValue('Keep this text');

    const sendBtn = wrapper.find('[data-testid="send-button"]');
    await sendBtn.trigger('click');

    await flushPromises();

    expect(textarea.element.value).toBe('Keep this text');
  });

  it('removes message-id from the URL after sending a new message', async () => {
    await router.push('/?message-id=target-message&leaf=leaf-1');
    const replaceSpy = vi.spyOn(router, 'replace').mockResolvedValue(undefined);
    wrapper = mountChatPane( {
      props: { targetMessageId: toMessageId({ raw: 'target-message' }) },
      global: { plugins: [router] },
    });

    const textarea = wrapper.find<HTMLTextAreaElement>('[data-testid="chat-input"]');
    await textarea.setValue('Continue from here');

    await wrapper.find('[data-testid="send-button"]').trigger('click');
    await flushPromises();

    expect(replaceSpy).toHaveBeenCalledWith({ query: { leaf: 'leaf-1' } });
  });

  it('should clear input IMMEDIATELY after handleSend returns, even if streaming continues (Regression Test)', async () => {
    // 1. Setup: mockSendMessage returns immediately while setting streaming to true
    mockSendMessage.mockImplementationOnce(async () => {
      // Simulate that generation starts in background
      mockStreaming.value = true;
      return true; //sendMessage returns success immediately after storage commit
    });

    wrapper = mountChatPane( {
      global: { plugins: [router] },
    });

    const textarea = wrapper.find<HTMLTextAreaElement>('[data-testid="chat-input"]');
    await textarea.setValue('This should be cleared');

    // 2. Act: Click send
    const sendBtn = wrapper.find('[data-testid="send-button"]');
    await sendBtn.trigger('click');

    // 3. Assert: Input is cleared even if mockStreaming is still true
    await flushPromises();
    expect(textarea.element.value).toBe('');
    expect(mockStreaming.value).toBe(true);
  });

  it('should reset maximized state when switching to a different chat', async () => {
    wrapper = mountChatPane( {
      global: { plugins: [router] },
    });

    // Set to maximized
    (wrapper.findComponent(ChatInput).vm as any).isMaximized = true;

    // Simulate chat ID change
    mockCurrentChat.value = { ...mockCurrentChat.value!, id: toChatId({ raw: 'chat-2' }) };
    await nextTick();
    await nextTick();

    expect((wrapper.findComponent(ChatInput).vm as any).isMaximized).toBe(false);
  });

  it('should have touch-visible class on attachment remove buttons', async () => {
    wrapper = mountChatPane( {
      global: { plugins: [router] },
    });

    // Manually add an attachment
    (wrapper.findComponent(ChatInput).vm as any).attachments = [{
      id: 'att-1',
      status: 'memory',
      blob: new Blob([''], { type: 'image/png' }),
      originalName: 'mem.png',
      mimeType: 'image/png',
      size: 10,
      uploadedAt: Date.now(),
    }];

    await nextTick();

    const removeBtn = wrapper.find('.group\\/att button');
    expect(removeBtn.classes()).toContain('touch-visible');
  });

  it('should handle large text paste by showing the maximize button immediately', async () => {
    wrapper = mountChatPane( {
      attachTo: document.getElementById('app')!,
      global: { plugins: [router] },
    });
    await nextTick();
    const textarea = wrapper.find<HTMLTextAreaElement>('[data-testid="chat-input"]').element;

    // Simulate pasting 50 lines
    (wrapper.findComponent(ChatInput).vm as any).input = 'Line\n'.repeat(50);
    mockTextareaDimensions(textarea, 24 * 50);
    await nextTick();
    await nextTick();

    expect(wrapper.find('[data-testid="maximize-button"]').exists()).toBe(true);
    expect(parseFloat(textarea.style.height)).toBeCloseTo(170); // Max 6 lines
  });

  it('should recalculate maximized height on window resize', async () => {
    wrapper = mountChatPane( {
      attachTo: document.getElementById('app')!,
      global: { plugins: [router] },
    });
    await nextTick();
    const textarea = wrapper.find<HTMLTextAreaElement>('[data-testid="chat-input"]').element;

    // Maximize
    (wrapper.findComponent(ChatInput).vm as any).isMaximized = true;
    await nextTick();
    await nextTick();

    expect(parseFloat(textarea.style.height)).toBeCloseTo(700); // 70% of 1000

    // Change window height and trigger resize
    Object.defineProperty(window, 'innerHeight', { writable: true, value: 500 });
    window.dispatchEvent(new Event('resize'));
    await nextTick();

    expect(parseFloat(textarea.style.height)).toBeCloseTo(350); // 70% of 500
  });

  it('should not use transition-all on textarea to avoid height flickering', async () => {
    wrapper = mountChatPane( {
      global: { plugins: [router] },
    });
    const textarea = wrapper.find('[data-testid="chat-input"]');
    expect(textarea.classes()).not.toContain('transition-all');
    expect(textarea.classes()).toContain('transition-colors');
  });

  it('should remain at minimum height for any 1-line content', async () => {
    wrapper = mountChatPane( {
      attachTo: document.getElementById('app')!,
      global: { plugins: [router] },
    });
    await nextTick();
    const textarea = wrapper.find<HTMLTextAreaElement>('[data-testid="chat-input"]').element;

    // lineHeight (24) + verticalPadding (12+12+1+1 = 26) = 50
    // Actually in the test's getComputedStyle mock, padding/border sum to 26px
    // Let's use 50 as the expected minimum based on the mock values.
    const expectedMinHeight = 50;

    // Test with very short text
    (wrapper.vm as any).input = 'a';
    mockTextareaDimensions(textarea, 24); // scrollHeight for 1 line content
    await nextTick();
    await nextTick();
    expect(parseFloat(textarea.style.height)).toBeCloseTo(expectedMinHeight);

    // Test with longer text that still fits in 1 line
    (wrapper.vm as any).input = 'This is a longer string but still only one line';
    mockTextareaDimensions(textarea, 24);
    await nextTick();
    await nextTick();
    expect(parseFloat(textarea.style.height)).toBeCloseTo(expectedMinHeight);

    // Even if scrollHeight is slightly less (e.g., 20px), it should stay at minHeight (50px)
    mockTextareaDimensions(textarea, 20);
    await nextTick();
    await nextTick();
    expect(parseFloat(textarea.style.height)).toBeCloseTo(expectedMinHeight);
  });
});

describe('ChatPane Welcome Screen & Suggestions', () => {
  beforeEach(() => {
    resetMocks();
    document.body.innerHTML = '<div id="app"></div>';
    setupScrollToMock();
  });

  afterEach(() => {
    if (wrapper) {
      wrapper.unmount();
      wrapper = null;
    }
    document.body.innerHTML = '';
  });

  it('should show the welcome screen when there are no messages', async () => {
    wrapper = mountChatPane( {
      global: {
        plugins: [router],
        stubs: { WelcomeScreen: { template: '<div data-testid="welcome-screen-stub">Welcome</div>' } },
      },
    });

    expect(wrapper.find('[data-testid="welcome-screen-stub"]').exists()).toBe(true);
  });

  it('should fill the input and focus when WelcomeScreen emits select-suggestion', async () => {
    wrapper = mountChatPane( {
      attachTo: document.body,
      global: {
        plugins: [router],
        stubs: { WelcomeScreen: true },
      },
    });

    const textarea = wrapper.find<HTMLTextAreaElement>('[data-testid="chat-input"]');
    const focusSpy = vi.spyOn(textarea.element, 'focus');

    const welcomeScreen = wrapper.findComponent({ name: 'WelcomeScreen' });
    await welcomeScreen.vm.$emit('select-suggestion', 'Test Suggestion');

    await nextTick();
    await nextTick();

    expect((textarea.element as HTMLTextAreaElement).value).toBe('Test Suggestion');
    expect(focusSpy).toHaveBeenCalled();
  });

  it('should hide the welcome screen when messages are present', async () => {
    mockActiveMessages.value = [createTextNode({ id: toMessageId({ raw: '1' }), role: 'user', text: 'hi', createdAt: Date.now() })];
    wrapper = mountChatPane( {
      global: {
        plugins: [router],
        stubs: { WelcomeScreen: { template: '<div data-testid="welcome-screen-stub">Welcome</div>' } },
      },
    });

    expect(wrapper.find('[data-testid="welcome-screen-stub"]').exists()).toBe(false);
  });
});

describe('ChatPane Model Selection', () => {
  beforeEach(() => {
    resetMocks();
    mockAvailableModels.value = ['model-1', 'model-2'];
    mockFetchingModels.value = false;
    document.body.innerHTML = '<div id="app"></div>';
    setupScrollToMock();
  });

  afterEach(() => {
    if (wrapper) {
      wrapper.unmount();
      wrapper = null;
    }
    document.body.innerHTML = '';
  });

  it('should render available models in the dropdown', async () => {
    wrapper = mountChatPane( {
      global: { plugins: [router] },
    });

    const trigger = wrapper.find('[data-testid="model-selector-trigger"]');
    expect(trigger.exists()).toBe(true);

    await trigger.trigger('click');

    // The items are buttons in ModelSelector, teleported to body
    const modelButtons = Array.from(document.body.querySelectorAll('button'))
      .filter(b => mockAvailableModels.value.includes(b.textContent || ''));

    expect(modelButtons.length).toBe(2);
    expect(modelButtons[0]!.textContent).toBe('model-1');
    expect(modelButtons[1]!.textContent).toBe('model-2');
  });

  it('should pass a naturally sorted list of models to ModelSelector', async () => {
    mockAvailableModels.value = ['model-10', 'model-2', 'model-1'];
    wrapper = mountChatPane( {
      global: { plugins: [router] },
    });

    const selector = wrapper.getComponent(ModelSelector);
    expect(selector.props('models').map(model => model.id)).toEqual(['model-1', 'model-2', 'model-10']);
  });

  it('displays the inherited global model separately from its source', async () => {
    wrapper = mountChatPane( {
      global: { plugins: [router] },
    });

    const selector = wrapper.getComponent(ModelSelector);
    expect(selector.props('modelValue')).toBeUndefined();
    expect(selector.props('inheritedModel')).toMatchObject({ id: 'global-default-model', source: { label: 'Global' } });
    const trigger = selector.get('[data-testid="model-selector-trigger"]');
    expect(trigger.text()).toContain('global-default-model');
    expect(trigger.get('[data-testid="model-selector-trigger-metadata"]').text()).toBe('Global');
  });

  it('invites model selection in the composer and offers None in the list when no model is inherited', async () => {
    mockSettings.value = { ...mockSettings.value, defaultModelId: undefined };
    mockResolvedSettings.value = { ...mockResolvedSettings.value, modelId: undefined };
    mockInheritedSettings.value = { ...mockInheritedSettings.value, modelId: undefined };
    wrapper = mountChatPane({ global: { plugins: [router] } });

    const trigger = wrapper.get('[data-testid="model-selector-trigger"]');
    expect(trigger.text()).toBe('Select a model');
    expect(trigger.attributes('aria-label')).toBe('Select a model');
    await trigger.trigger('click');
    expect(document.body.querySelector('[data-testid="model-selector-clear"]')?.textContent?.trim()).toBe('None');
  });

  it('should trigger updateChatModel when a model is selected in ModelSelector', async () => {
    wrapper = mountChatPane( {
      global: { plugins: [router] },
    });

    // Open dropdown
    const trigger = wrapper.find('[data-testid="model-selector-trigger"]');
    await trigger.trigger('click');

    // Select 'model-2' from document.body
    const model2Btn = Array.from(document.body.querySelectorAll('button'))
      .find(b => b.textContent === 'model-2');

    (model2Btn as HTMLElement).click();
    await new Promise(resolve => setTimeout(resolve, 0));

    expect(mockUpdateChatModel).toHaveBeenCalledWith({ id: toChatId({ raw: '1' }), modelId: 'model-2' });
    expect(mockCurrentChat.value!.modelId).toBe('model-2');
  });

  it('should show loader when fetching models', async () => {
    mockFetchingModels.value = true;
    wrapper = mountChatPane( {
      global: { plugins: [router] },
    });

    expect(wrapper.find('.animate-spin').exists()).toBe(true);
  });

  it('should trigger fetchAvailableModels on mount if chat exists', async () => {
    wrapper = mountChatPane( {
      global: { plugins: [router] },
    });

    expect(mockFetchAvailableModels).toHaveBeenCalled();
  });

  it('should trigger fetchAvailableModels when switching chats', async () => {
    wrapper = mountChatPane( {
      global: { plugins: [router] },
    });
    mockFetchAvailableModels.mockClear();
    mockRenameChat.mockClear();
    mockSaveSettings.mockClear();

    // Simulate chat ID change
    if (mockCurrentChat.value) {
      mockCurrentChat.value = { ...mockCurrentChat.value, id: toChatId({ raw: 'chat-new' }) };
    }
    await nextTick();

    expect(mockFetchAvailableModels).toHaveBeenCalled();
  });

  it('automatically sends message when autoSendPrompt is provided', async () => {
    mockCurrentChat.value = {
      id: toChatId({ raw: '1' }),
      title: 'Test Chat',
      root: { items: [] },
      createdAt: Date.now(),
      updatedAt: Date.now(),
      debugEnabled: false,
    } as Chat;

    wrapper = mountChatPane( {
      props: {
        autoSendPrompt: 'automatic message',
      },
      global: {
        plugins: [router],
        stubs: { 'Logo': true, 'MessageItem': true, 'WelcomeScreen': true, 'ChatSettingsPanel': true },
      },
    });

    await flushPromises();
    await nextTick();
    await nextTick();
    await nextTick();

    expect(mockSendMessage).toHaveBeenCalledWith({ chatId: toChatId({ raw: '1' }), content: 'automatic message', parentId: undefined, attachments: [], lmParameters: expect.anything() });
    expect(wrapper.emitted('auto-sent')).toBeTruthy();
  });

  it('should sync reasoning effort between model selection and settings panel in real-time', async () => {
    await mockFetchAvailableModels.withImplementation(async () => [...mockAvailableModels.value], async () => {
      wrapper = mountChatPane( {
        global: {
          plugins: [router],
          stubs: { 'Logo': true, 'MessageItem': true, 'WelcomeScreen': true },
        },
      });
      await flushPromises();

      // 1. Initial state
      mockCurrentChat.value = {
        id: toChatId({ raw: '1' }),
        title: 'Test Chat',
        root: { items: [] },
        lmParameters: EMPTY_LM_PARAMETERS,
        createdAt: Date.now(),
        updatedAt: Date.now(),
        debugEnabled: false,
      } as Chat;
      await nextTick();

      // 2. Open model selection and change its chat-owned reasoning override.
      const modelSelector = wrapper.getComponent(ChatInput).getComponent(ModelSelector);
      await modelSelector.get('[data-testid="model-selector-trigger"]').trigger('click');
      await flushPromises();
      const inputReasoning = modelSelector.getComponent({ name: 'ReasoningSettings' });
      await inputReasoning.vm.$emit('update:effort', 'high');
      await nextTick();

      // Verify currentChat was updated via the updateChatSettings call from ChatInput
      expect(mockCurrentChat.value.lmParameters?.reasoning?.effort).toBe('high');

      // 3. Open Settings Panel
      const settingsBtn = wrapper.find('button[data-testid="model-trigger"]');
      await settingsBtn.trigger('click');
      await vi.dynamicImportSettled();
      await flushPromises();
      await nextTick();

      await vi.waitFor(() => {
        expect(wrapper!.findComponent({ name: 'ChatSettingsPanel' }).exists()).toBe(true);
      });
      const settingsPanel = wrapper!.findComponent({ name: 'ChatSettingsPanel' });

      // Verify Settings Panel UI is synced
      const reasoningSettings = settingsPanel.findComponent({ name: 'ReasoningSettings' });
      expect(reasoningSettings.exists()).toBe(true);
      expect(reasoningSettings.props('selectedEffort')).toBe('high');

      // 4. Change reasoning effort in Settings Panel
      await reasoningSettings.vm.$emit('update:effort', 'low');
      await flushPromises();
      await nextTick();

      // Verify currentChat was updated via the panel's save mechanism
      expect(mockCurrentChat.value.lmParameters?.reasoning?.effort).toBe('low');

      // 5. The model selector reflects the same saved override.
      expect(inputReasoning.props('selectedEffort')).toBe('low');
    });
  }, 20_000);
});

describe('chat-local model entry wiring', () => {
  beforeEach(async () => {
    resetMocks();
    setupScrollToMock();
    await ensureAllStringsForTest({ locale: 'en' });
  });

  afterEach(() => {
    wrapper?.unmount();
    wrapper = null;
    const session = localModelLaunchSession({ chatId: toChatId({ raw: '1' }) });
    if (session !== undefined) {
      retireLocalModelLaunchSession({ session });
    }
    chatLocalOperationOverride.value = undefined;
  });

  function reservePreparation({ chatId }: { chatId: ChatId }) {
    const reservation = openChatLocalModelInput({ chatId });
    if (reservation === undefined) {
      throw new Error('The test chat must accept a local preparation');
    }
    return {
      reservation,
      [Symbol.dispose]() {
        reservation.release();
      },
    };
  }

  function fileTransfer({ file }: { file: File }): DataTransfer {
    const item = { kind: 'file', type: file.type, getAsFile: () => file, webkitGetAsEntry: () => null } as unknown as DataTransferItem;
    return { types: ['Files'], files: [file], items: [item], dropEffect: 'none' } as unknown as DataTransfer;
  }

  function attachmentDropApi({ input }: { input: { vm: { $: { exposed: object | null } } } }): Pick<InstanceType<typeof ChatInput>, 'processDropItems'> {
    const exposed = input.vm.$.exposed;
    if (exposed === null) {
      throw new Error('ChatInput must expose its attachment drop boundary');
    }
    // The parent template ref reads defineExpose, while VTU's vm can read the
    // setup binding instead. Observe exactly the API the real parent invokes.
    return exposed as Pick<InstanceType<typeof ChatInput>, 'processDropItems'>;
  }

  it('adds an expandable entry to the existing welcome without changing its configured model or draft', async () => {
    wrapper = mountChatPane({ global: { plugins: [router] } });
    await flushPromises();
    const input = wrapper.getComponent(ChatInput);
    const textarea = input.get<HTMLTextAreaElement>('[data-testid="chat-input"]');
    await textarea.setValue('Keep the current provider until a model is prepared');
    expect(wrapper.getComponent(WelcomeScreen).text()).toContain('All conversations are stored locally.');
    const opener = wrapper.get('[data-testid="chat-open-local-model"]');
    expect(opener.attributes('aria-expanded')).toBe('false');
    await opener.trigger('click');
    expect(opener.attributes('aria-expanded')).toBe('true');
    expect(wrapper.getComponent(WelcomeScreen).classes()).toContain('chat-local-model-expanded');
    expect(mockChatLocalAccept).not.toHaveBeenCalled();
    expect(mockCurrentChat.value?.modelId).toBeUndefined();
    expect(mockResolvedSettings.value.modelId).toBe('global-default-model');
    expect(input.props('isSubmissionEnabled')).toBe(true);
    expect(wrapper.getComponent(ChatInput).element).toBe(input.element);
    expect(textarea.element.value).toBe('Keep the current provider until a model is prepared');
  });

  it('keeps the welcome layout and candidate tab when an undownloaded model is selected', async () => {
    mockResolvedSettings.value = { ...mockResolvedSettings.value, endpoint: { type: 'llama_cpp_browser' } };
    wrapper = mountChatPane({ global: { plugins: [router] } });
    await flushPromises();
    const input = wrapper.getComponent(ChatInput);
    const welcome = wrapper.getComponent(WelcomeScreen);
    const notice = welcome.get('[data-testid="welcome-storage-introduction"]').element;
    const modelId = 'hf.co/owner/example-gguf:Q4_K_M';
    expect(welcome.classes()).toContain('chat-local-model-welcome');
    expect(wrapper.find('[data-testid="chat-open-local-model"]').exists()).toBe(true);

    input.vm.$emit('choose-deferred-repository-model', {
      modelId,
      source: { kind: 'bundled', repository: 'owner/example-gguf', variant: 'Q4_K_M', companionPath: undefined },
      destination: { kind: 'opfs' },
      authorizeDestination: undefined,
    });
    await flushPromises();

    expect(welcome.classes()).toContain('chat-local-model-welcome');
    expect(welcome.get('[data-testid="welcome-storage-introduction"]').element).toBe(notice);
    expect(wrapper.find('[data-testid="chat-open-local-model"]').exists()).toBe(false);
    const selector = input.getComponent(ModelSelector);
    expect(selector.props('initialPanel')).toBe('chat-candidates');
    expect(selector.props('modelValue')).toBe(modelId);
    expect(selector.props('models').some(model => model.id === modelId)).toBe(false);

    mockResolvedSettings.value = { ...mockResolvedSettings.value, endpoint: { type: 'ollama', url: 'http://localhost:11434' } };
    await nextTick();
    expect(input.props('deferredRepositoryModel')).toBeUndefined();
    expect(input.props('prepareModelForSubmission')).toBeUndefined();
  });

  it('includes files added for this session in the local inventory, while API connections use their own list', async () => {
    const saved = ['~user/uncommitted', 'hf.co/owner/example-gguf:Q4_K_M', 'host/Folders/owner/other-gguf:Q8_0', 'user/local-model'];
    mockAvailableModels.value = [...saved, 'temp/one-off'];
    mockResolvedSettings.value = { ...mockResolvedSettings.value, endpoint: { type: 'llama_cpp_browser' } };
    wrapper = mountChatPane({ global: { plugins: [router] } });
    await flushPromises();
    const selector = wrapper.getComponent(ModelSelector);
    expect(selector.props('modelsLabel')).toBe('On this device');
    expect(selector.props('panels')?.map(panel => panel.id)).toEqual(['chat-candidates', 'huggingface', 'files']);
    expect(new Set(selector.props('models').map(model => model.id))).toEqual(new Set(saved));

    mockAvailableModels.value = ['provider/model'];
    for (const endpoint of [{ type: 'openai', url: 'https://configured.example/v1' }, { type: 'ollama', url: 'http://localhost:11434' }, { type: 'transformers_js' }]) {
      mockResolvedSettings.value = { ...mockResolvedSettings.value, endpoint };
      await nextTick();
      expect(selector.props('modelsLabel')).toBeUndefined();
      expect(selector.props('panels')).toBeUndefined();
      expect(selector.props('initialPanel')).toBeUndefined();
      expect(selector.props('models')).toMatchObject([{ id: 'provider/model', availability: 'remote' }]);
    }
  });

  it('opens local file and folder choices inside the selector', async () => {
    mockResolvedSettings.value = { ...mockResolvedSettings.value, endpoint: { type: 'llama_cpp_browser' } };
    wrapper = mountChatPane({ attachTo: document.body, global: { plugins: [router] } });
    await flushPromises();
    await wrapper.getComponent(ModelSelector).get('[data-testid="model-selector-trigger"]').trigger('click');
    const tabs = Array.from(document.body.querySelectorAll<HTMLButtonElement>('[data-testid="model-selector-tabs"] button'));
    const addFiles = tabs.at(-1);
    expect(addFiles?.textContent).toBe('Add files');
    addFiles?.click();
    await vi.dynamicImportSettled();
    await flushPromises();
    const sources = document.body.querySelector('[data-testid="model-selector-sources"]');
    expect(sources?.querySelector('[data-testid="local-model-save-in-browser"]')).not.toBeNull();
    expect(sources?.querySelector('[data-testid="llama-cpp-browser-choose-files"]')).not.toBeNull();
    expect(sources?.querySelector('[data-testid="llama-cpp-browser-choose-directory"]')).not.toBeNull();
    expect(sources).not.toBeNull();
    const input = wrapper.getComponent(ChatInput);
    using attachmentDrop = vi.spyOn(attachmentDropApi({ input }), 'processDropItems').mockResolvedValue(undefined);
    const transfer = fileTransfer({ file: new File(['data'], 'model.gguf') });
    await wrapper.trigger('dragover', { dataTransfer: transfer });
    expect(wrapper.find('[data-testid="drag-overlay"]').exists()).toBe(false);
    await wrapper.trigger('drop', { dataTransfer: transfer });
    expect(attachmentDrop).not.toHaveBeenCalled();
    tabs.find(tab => tab.textContent === 'On this device')?.click();
    await nextTick();
    expect(sources?.parentElement?.getAttribute('aria-hidden')).toBe('true');
    addFiles?.click();
    await nextTick();
    expect(document.body.querySelector('[data-testid="model-selector-sources"]')).toBe(sources);
    expect(mockOpenModelSelection).not.toHaveBeenCalled();
  });

  it.each([600, 240])('keeps the model picker outside history scrolling through composer transitions in a %ipx viewport', async height => {
    wrapper = mountChatPane({ attachTo: document.body, global: { plugins: [router] } });
    await flushPromises();
    const history = wrapper.get<HTMLElement>('[data-testid="scroll-container"]');
    const emptyViewport = wrapper.get<HTMLElement>('[data-testid="chat-empty-viewport"]');
    const input = wrapper.getComponent(ChatInput);
    const textarea = input.get<HTMLTextAreaElement>('[data-testid="chat-input"]');
    await textarea.setValue('Keep this draft while choosing a model');
    await wrapper.get('[data-testid="chat-open-local-model"]').trigger('click');
    const picker = wrapper.get('[data-testid="chat-local-model-input"]');
    const opener = wrapper.get('[data-testid="chat-open-local-model"]');
    expect(emptyViewport.element.contains(picker.element)).toBe(true);
    expect(history.element.contains(picker.element)).toBe(false);
    expect(history.classes()).toContain('overflow-clip');
    expect(history.classes()).not.toContain('overflow-y-auto');
    expect(emptyViewport.classes()).toContain('overflow-clip');
    expect(wrapper.classes()).toContain('overflow-clip');
    expect(picker.classes()).toEqual(expect.arrayContaining(['max-h-full', 'min-h-0', 'flex-col']));
    const sourceViewport = picker.get('[data-testid="chat-model-source-viewport"]');
    expect(sourceViewport.classes()).toContain('min-h-0');
    expect(picker.get('[role="tablist"]').classes()).toContain('shrink-0');
    history.element.getBoundingClientRect = () => new DOMRect(0, 0, 800, height);
    let inputTop = height - 128;
    input.element.getBoundingClientRect = () => new DOMRect(0, inputTop, 800, 128);
    await input.trigger('transitionend', { propertyName: 'transform' });
    expect(emptyViewport.element.style.paddingBottom).toBe('136px');

    await input.get('[data-testid="submerge-button"]').trigger('click');
    await input.trigger('transitionrun', { propertyName: 'transform' });
    inputTop = height - 32;
    await input.trigger('transitionend', { propertyName: 'transform' });
    expect(input.props('visibility')).toBe('submerged');
    expect(emptyViewport.element.style.paddingBottom).toBe('40px');

    await input.get('[data-testid="chat-input-card"]').trigger('mouseenter');
    inputTop = height - 128;
    await input.trigger('transitionend', { propertyName: 'transform' });
    expect(input.props('visibility')).toBe('peeking');
    expect(emptyViewport.element.style.paddingBottom).toBe('136px');
    await input.get('[data-testid="chat-input-card"]').trigger('mouseleave');
    inputTop = height - 32;
    await input.trigger('transitionend', { propertyName: 'transform' });
    expect(input.props('visibility')).toBe('submerged');
    expect(emptyViewport.element.style.paddingBottom).toBe('40px');

    await input.get('[data-testid="submerge-button"]').trigger('click');
    inputTop = height - 128;
    await input.trigger('transitionend', { propertyName: 'transform' });
    expect(input.props('visibility')).toBe('active');
    expect(emptyViewport.element.style.paddingBottom).toBe('136px');
    expect(wrapper.get('[data-testid="chat-local-model-input"]').element).toBe(picker.element);
    expect(wrapper.get('[data-testid="chat-open-local-model"]').element).toBe(opener.element);
    expect(opener.attributes('aria-expanded')).toBe('true');
    expect(history.element.contains(opener.element)).toBe(false);
    expect(wrapper.get('[data-testid="chat-empty-viewport"]').element).toBe(emptyViewport.element);
    expect(textarea.element.value).toBe('Keep this draft while choosing a model');

    const message = createTextNode({ id: toMessageId({ raw: 'first-message' }), role: 'user', text: 'The conversation starts', createdAt: 1 });
    mockCurrentChat.value!.root.items = [message];
    mockActiveMessages.value = [message];
    await flushPromises();
    expect(wrapper.find('[data-testid="chat-empty-viewport"]').exists()).toBe(false);
    expect(wrapper.find('[data-testid="chat-open-local-model"]').exists()).toBe(false);
    expect(history.classes()).toContain('overflow-y-auto');
    expect(history.classes()).not.toContain('overflow-clip');
    expect(history.element.querySelector('[id="message-first-message"]')).toBeTruthy();
    expect(wrapper.getComponent(ChatInput).element).toBe(input.element);
    expect(textarea.element.value).toBe('Keep this draft while choosing a model');
  });

  it('does not offer the entry over an empty selected branch in a chat that has other messages', async () => {
    mockCurrentChat.value!.root.items = [createTextNode({ id: toMessageId({ raw: 'unselected-message' }), role: 'user', text: 'An existing branch', createdAt: 1 })];
    mockActiveMessages.value = [];
    wrapper = mountChatPane({ global: { plugins: [router] } });
    await flushPromises();
    expect(wrapper.findComponent(WelcomeScreen).exists()).toBe(true);
    expect(wrapper.find('[data-testid="chat-open-local-model"]').exists()).toBe(false);
  });

  it.each(['model.gguf', 'photo.png', 'folder'] as const)('routes an ordinary %s drop to attachments even while the model area is open', async name => {
    wrapper = mountChatPane({ global: { plugins: [router] } });
    await flushPromises();
    await wrapper.get('[data-testid="chat-open-local-model"]').trigger('click');
    const input = wrapper.getComponent(ChatInput);
    using attachmentDrop = vi.spyOn(attachmentDropApi({ input }), 'processDropItems').mockResolvedValue(undefined);
    const transfer = fileTransfer({ file: new File(['data'], name, { type: 'application/octet-stream' }) });
    if (name === 'folder') {
      Object.defineProperty(transfer.items[0], 'webkitGetAsEntry', { value: () => ({ isDirectory: true, name: 'models' }) });
    }
    await wrapper.trigger('dragover', { dataTransfer: transfer });
    expect(wrapper.find('[data-testid="drag-overlay"]').exists()).toBe(true);
    await wrapper.trigger('drop', { dataTransfer: transfer });
    expect(attachmentDrop).toHaveBeenCalledExactlyOnceWith({ items: Array.from(transfer.items) });
    expect(mockChatLocalAccept).not.toHaveBeenCalled();
    expect(wrapper.find('[data-testid="drag-overlay"]').exists()).toBe(false);
  });

  it('uses only the dedicated model drop area and clears the parent attachment overlay', async () => {
    wrapper = mountChatPane({ global: { plugins: [router] } });
    await flushPromises();
    await wrapper.get('[data-testid="chat-open-local-model"]').trigger('click');
    using attachmentDrop = vi.spyOn(attachmentDropApi({ input: wrapper.getComponent(ChatInput) }), 'processDropItems').mockResolvedValue(undefined);
    const file = new File(['GGUF'], 'Model-Q4_K_M.gguf', { type: 'application/octet-stream' });
    const transfer = fileTransfer({ file });
    await wrapper.trigger('dragover', { dataTransfer: transfer });
    expect(wrapper.find('[data-testid="drag-overlay"]').exists()).toBe(true);
    const dropArea = wrapper.get('[data-testid="chat-local-model-drop-zone"] [data-testid="llama-cpp-browser-drop-zone"]');
    await dropArea.trigger('dragover', { dataTransfer: transfer });
    expect(wrapper.find('[data-testid="drag-overlay"]').exists()).toBe(false);
    const dropping = dropArea.trigger('drop', { dataTransfer: transfer });
    Object.defineProperty(transfer, 'files', { value: [] });
    Object.defineProperty(transfer, 'items', { value: [] });
    await dropping;
    expect(mockChatLocalAccept).toHaveBeenCalledOnce();
    const accepted = mockChatLocalAccept.mock.calls[0]![0];
    const directories = await accepted.directories;
    expect(directories[0]?.files[0]?.file).toBe(file);
    expect(attachmentDrop).not.toHaveBeenCalled();
    expect(wrapper.find('[data-testid="drag-overlay"]').exists()).toBe(false);
  });

  it('keeps disabled model drops inside their dedicated area instead of turning them into attachments', async () => {
    wrapper = mountChatPane({ global: { plugins: [router] } });
    await flushPromises();
    await wrapper.get('[data-testid="chat-open-local-model"]').trigger('click');
    using _preparation = reservePreparation({ chatId: mockCurrentChat.value!.id });
    chatLocalOperationOverride.value = { id: 1, phase: 'reading', candidates: [], model: undefined, downloadJobId: undefined, error: undefined };
    await nextTick();
    using attachmentDrop = vi.spyOn(attachmentDropApi({ input: wrapper.getComponent(ChatInput) }), 'processDropItems').mockResolvedValue(undefined);
    const dropArea = wrapper.get('[data-testid="llama-cpp-browser-drop-zone"]');
    expect(dropArea.attributes('aria-disabled')).toBe('true');
    await dropArea.trigger('drop', { dataTransfer: fileTransfer({ file: new File(['GGUF'], 'model.gguf') }) });
    expect(mockChatLocalAccept).not.toHaveBeenCalled();
    expect(attachmentDrop).not.toHaveBeenCalled();
    expect(hasChatLocalModelPreparation({ chatId: mockCurrentChat.value!.id })).toBe(true);
    expect(wrapper.getComponent(ChatInput).props('isSubmissionEnabled')).toBe(false);
  });

  it('keeps the same draft and attachments through preparation, ready, and file reselection', async () => {
    using _warmup = vi.spyOn((await import('@/features/llama-cpp-browser')).llamaCppBrowserService, 'prepareModel').mockResolvedValue('ready');
    wrapper = mountChatPane({ global: { plugins: [router] } });
    await flushPromises();
    const input = wrapper.getComponent(ChatInput);
    const inputElement = input.element;
    const textarea = input.get<HTMLTextAreaElement>('[data-testid="chat-input"]');
    await textarea.setValue('A message written before local preparation');
    const attachment = { id: 'local-ui-attachment', binaryObjectId: 'local-ui-binary', status: 'memory' as const, blob: new Blob(['image']), originalName: 'keep.png', mimeType: 'image/png', size: 5, uploadedAt: 1 };
    input.vm.TEST_ONLY.attachments.value = [attachment];
    const selected = { modelId: 'temp/LocalModel:Q4_K_M', size: 1024, importedAt: 1 };
    using preparation = reservePreparation({ chatId: mockCurrentChat.value!.id });
    chatLocalOperationOverride.value = { id: 2, phase: 'downloading', candidates: [selected], model: selected, downloadJobId: undefined, error: undefined };
    await flushPromises();
    expect(input.props('isSubmissionEnabled')).toBe(false);
    expect(input.props('textSubmissionAction')).toBe('blocked');
    expect(textarea.element.disabled).toBe(false);
    expect(wrapper.get('[data-testid="model-preparation-input-hint"]').text()).toContain('write a message');
    expect(wrapper.get('[data-testid="back-to-model-selection"]').text()).toBe('Cancel');
    expect(wrapper.get('[data-testid="model-preparation-navigation"]').element.closest('[data-testid="scroll-container"]')).toBeNull();
    await textarea.trigger('keydown', { key: 'Enter', ctrlKey: true });
    expect(mockSendMessage).not.toHaveBeenCalled();

    mockCurrentChat.value!.endpoint = { type: 'llama_cpp_browser' };
    mockCurrentChat.value!.modelId = selected.modelId;
    mockResolvedSettings.value = { ...mockResolvedSettings.value, endpoint: { type: 'llama_cpp_browser' }, modelId: selected.modelId, sources: { ...mockResolvedSettings.value.sources, endpoint: 'chat', modelId: 'chat' } };
    registerLocalModelLaunchSession({ chat: mockCurrentChat.value!, model: selected, homeOriginId: undefined, isCurrent: () => true, readBinding: () => ({ chatGroupId: mockCurrentChat.value!.groupId, endpoint: mockResolvedSettings.value.endpoint, modelId: mockResolvedSettings.value.modelId }) });
    chatLocalOperationOverride.value = undefined;
    preparation.reservation.release();
    await flushPromises();
    expect(wrapper.getComponent(ChatInput).element).toBe(inputElement);
    expect(textarea.element.value).toBe('A message written before local preparation');
    expect(input.vm.TEST_ONLY.attachments.value).toEqual([attachment]);
    expect(input.props('isSubmissionEnabled')).toBe(true);
    const chooseAgain = wrapper.get('[data-testid="back-to-model-selection"]');
    expect(chooseAgain.text()).toBe('Choose model files again');
    await chooseAgain.trigger('click');
    await flushPromises();
    expect(wrapper.get('[data-testid="chat-open-local-model"]').attributes('aria-expanded')).toBe('true');
    expect(wrapper.find('[data-testid="local-model-preparation"]').exists()).toBe(false);
    expect(mockCurrentChat.value!.modelId).toBe(selected.modelId);
    expect(mockResolvedSettings.value.endpoint.type).toBe('llama_cpp_browser');
    expect(mockSettings.value.defaultModelId).toBe('global-default-model');
    expect(wrapper.getComponent(ChatInput).element).toBe(inputElement);
    expect(textarea.element.value).toBe('A message written before local preparation');
    expect(input.vm.TEST_ONLY.attachments.value).toEqual([attachment]);
    expect(mockChatLocalCancel).not.toHaveBeenCalled();
    expect(mockSendMessage).not.toHaveBeenCalled();
  });

  it('shows cancellation above the conversation and keeps the real guard until cleanup finishes', async () => {
    wrapper = mountChatPane({ global: { plugins: [router] } });
    await flushPromises();
    const input = wrapper.getComponent(ChatInput);
    const textarea = input.get<HTMLTextAreaElement>('[data-testid="chat-input"]');
    await textarea.setValue('Keep writing during cancellation');
    using preparation = reservePreparation({ chatId: mockCurrentChat.value!.id });
    const selected = { modelId: 'temp/FailedModel', size: 1024, importedAt: 1 };
    chatLocalOperationOverride.value = { id: 3, phase: 'error', candidates: [selected], model: selected, downloadJobId: undefined, error: 'not-empty' };
    await flushPromises();
    expect(input.props('isSubmissionEnabled')).toBe(false);
    await wrapper.get('[data-testid="back-to-model-selection"]').trigger('click');
    expect(mockChatLocalCancel).toHaveBeenCalledOnce();
    chatLocalOperationOverride.value.phase = 'cancelling';
    await nextTick();
    expect(wrapper.get<HTMLButtonElement>('[data-testid="back-to-model-selection"]').element.disabled).toBe(true);
    expect(wrapper.get('[data-testid="model-preparation-input-hint"]').text()).toContain('Cancelling');
    expect(input.props('isSubmissionEnabled')).toBe(false);
    expect(textarea.element.disabled).toBe(false);
    chatLocalOperationOverride.value = undefined;
    preparation.reservation.release();
    await flushPromises();
    expect(wrapper.find('[data-testid="model-preparation-navigation"]').exists()).toBe(false);
    expect(input.props('isSubmissionEnabled')).toBe(true);
    expect(wrapper.get('textarea').element).toBe(textarea.element);
    expect(textarea.element.value).toBe('Keep writing during cancellation');
  });

  it.each(['reading', 'downloading'] as const)('keeps cancellation reachable after foreign messages arrive during %s', async phase => {
    wrapper = mountChatPane({ global: { plugins: [router] } });
    await flushPromises();
    const input = wrapper.getComponent(ChatInput);
    const inputElement = input.element;
    const textarea = input.get<HTMLTextAreaElement>('[data-testid="chat-input"]');
    await textarea.setValue('Keep this draft after the other tab writes');
    using preparation = reservePreparation({ chatId: mockCurrentChat.value!.id });
    const selected = { modelId: 'temp/ForeignWriteModel', size: 1024, importedAt: 1 };
    chatLocalOperationOverride.value = { id: 4, phase, candidates: [selected], model: phase === 'downloading' ? selected : undefined, downloadJobId: undefined, error: undefined };
    await nextTick();
    expect(input.props('isSubmissionEnabled')).toBe(false);

    const foreignMessage = createTextNode({ id: toMessageId({ raw: 'other-tab-message' }), role: 'user', text: 'A message saved in the other tab', createdAt: 2 });
    mockCurrentChat.value!.root.items = [foreignMessage];
    mockCurrentChat.value!.currentLeafId = foreignMessage.id;
    mockActiveMessages.value = [foreignMessage];
    await flushPromises();
    expect(wrapper.findComponent(WelcomeScreen).exists()).toBe(false);
    expect(wrapper.find('[data-testid="model-preparation-navigation"]').exists()).toBe(false);
    if (phase === 'reading') {
      await wrapper.get('[data-testid="model-recovery-select"]').trigger('click');
    }
    await vi.dynamicImportSettled();
    await flushPromises();
    const cancelTestId = phase === 'reading' ? 'chat-local-model-cancel' : 'chat-model-prepare-cancel';
    expect(wrapper.get<HTMLButtonElement>(`[data-testid="${cancelTestId}"]`).element.disabled).toBe(false);
    expect(wrapper.find('[data-testid="chat-local-model-history-error"]').exists()).toBe(false);
    expect(input.props('textSubmissionAction')).toBe('blocked');

    chatLocalOperationOverride.value.phase = 'error';
    chatLocalOperationOverride.value.error = 'not-empty';
    await nextTick();
    const alert = wrapper.findAll('[role="alert"]').find(candidate => candidate.text().includes('already has messages'));
    expect(alert).toBeDefined();
    if (alert === undefined) {
      throw new Error('The interrupted preparation must explain the foreign write');
    }
    expect(alert.attributes('role')).toBe('alert');
    expect(alert.text()).toContain('already has messages');
    expect(alert.text()).not.toContain('model link');
    expect(hasChatLocalModelPreparation({ chatId: mockCurrentChat.value!.id })).toBe(true);
    await textarea.trigger('keydown', { key: 'Enter', ctrlKey: true });
    expect(mockSendMessage).not.toHaveBeenCalled();

    mockChatLocalCancel.mockImplementation(async () => {
      chatLocalOperationOverride.value = undefined;
      preparation.reservation.release();
    });
    await wrapper.get(`[data-testid="${cancelTestId}"]`).trigger('click');
    await flushPromises();
    expect(mockChatLocalCancel).toHaveBeenCalledOnce();
    expect(hasChatLocalModelPreparation({ chatId: mockCurrentChat.value!.id })).toBe(false);
    expect(wrapper.find('[data-testid="model-preparation-navigation"]').exists()).toBe(false);
    expect(wrapper.find('[data-testid="chat-local-model-history-error"]').exists()).toBe(false);
    expect(input.props('isSubmissionEnabled')).toBe(true);
    expect(mockCurrentChat.value!.root.items).toEqual([foreignMessage]);
    expect(mockCurrentChat.value!.modelId).toBeUndefined();
    expect(mockResolvedSettings.value).toMatchObject({ endpoint: { type: 'openai', url: 'http://localhost' }, modelId: 'global-default-model' });
    expect(wrapper.text()).toContain('A message saved in the other tab');
    expect(wrapper.getComponent(ChatInput).element).toBe(inputElement);
    expect(textarea.element.value).toBe('Keep this draft after the other tab writes');
    expect(mockSendMessage).not.toHaveBeenCalled();
  });

  it('routes the upper home-origin action back to its model selection without remounting the draft', async () => {
    launchVisibilityOverride.value = true;
    launchHomeOriginOverride.value = 'home-origin';
    launchSendOverride.value = false;
    wrapper = mountChatPane({ global: { plugins: [router], stubs: { LlamaCppBrowserModelLaunchCard: { template: '<section data-testid="linked-model-progress">Progress</section>' } } } });
    await flushPromises();
    const input = wrapper.getComponent(ChatInput);
    const textarea = input.get<HTMLTextAreaElement>('[data-testid="chat-input"]');
    await textarea.setValue('Keep the home-origin draft');
    const navigation = wrapper.get('[data-testid="model-preparation-navigation"]');
    expect(navigation.element.closest('[data-testid="scroll-container"]')).toBeNull();
    expect(navigation.findComponent({ name: 'LlamaCppBrowserModelLaunchPrivacy' }).props('fileSource')).toBe('hugging-face');
    await navigation.get('[data-testid="back-to-model-selection"]').trigger('click');
    expect(mockLaunchReturnHome).toHaveBeenCalledOnce();
    expect(mockChatLocalCancel).not.toHaveBeenCalled();
    expect(wrapper.getComponent(ChatInput).element).toBe(input.element);
    expect(textarea.element.value).toBe('Keep the home-origin draft');
  });
});

describe('model-link composer visibility wiring', () => {
  beforeEach(() => {
    resetMocks();
    document.body.innerHTML = '<div id="app"></div>';
    setupScrollToMock();
  });

  afterEach(() => {
    wrapper?.unmount();
    wrapper = null;
    launchComposerOverride.value = undefined;
    document.body.innerHTML = '';
  });

  it('keeps preparation compact and shows conversation suggestions only after sending is ready', async () => {
    launchVisibilityOverride.value = true;
    launchSendOverride.value = false;
    wrapper = mountChatPane({ global: { plugins: [router] } });
    await flushPromises();
    expect(wrapper.getComponent(WelcomeScreen).classes()).toContain('model-preparation-welcome');
    expect(wrapper.getComponent(ChatInput).isVisible()).toBe(true);
    expect(wrapper.find('[data-testid="suggestions-container"]').exists()).toBe(false);
    launchSendOverride.value = true;
    await nextTick();
    expect(wrapper.find('[data-testid="suggestions-container"]').exists()).toBe(true);
  });

  it('keeps the same input instance and draft while setup hides the composer and suggestions', async () => {
    wrapper = mountChatPane({ attachTo: document.body, global: { plugins: [router] } });
    await flushPromises();
    const input = wrapper.getComponent(ChatInput);
    const instance = input.element;
    const textarea = input.get<HTMLTextAreaElement>('[data-testid="chat-input"]');
    await textarea.setValue('Draft survives model setup');
    const selector = input.getComponent(ModelSelector);
    await selector.get('[data-testid="model-selector-trigger"]').trigger('click');
    expect(document.body.querySelector('[data-testid="model-selector-dropdown"]')).toBeTruthy();
    launchComposerOverride.value = 'hidden';
    await nextTick();
    expect(wrapper.getComponent(ChatInput).element).toBe(instance);
    expect(input.isVisible()).toBe(false);
    expect(document.body.querySelector('[data-testid="model-selector-dropdown"]')).toBeNull();
    expect(wrapper.find('[data-testid="suggestions-container"]').exists()).toBe(false);
    launchComposerOverride.value = 'visible';
    await nextTick();
    expect(wrapper.getComponent(ChatInput).element).toBe(instance);
    expect(input.isVisible()).toBe(true);
    expect(textarea.element.value).toBe('Draft survives model setup');
    expect(wrapper.find('[data-testid="suggestions-container"]').exists()).toBe(true);
    await selector.get('[data-testid="model-selector-trigger"]').trigger('click');
    expect(document.body.querySelector('[data-testid="model-selector-dropdown"]')).toBeTruthy();
  });
});

describe('ordinary Chat missing browser model notice', () => {
  beforeEach(() => {
    resetMocks();
    setupScrollToMock();
  });

  afterEach(() => {
    wrapper?.unmount();
    wrapper = null;
    useApproval().TEST_ONLY.clearAll();
    useChoices().TEST_ONLY.clearAll();
    recoveryAvailability.value = 'available';
  });

  function setExistingRecoveryConversation(): MessageNode[] {
    mockResolvedSettings.value = { ...mockResolvedSettings.value, endpoint: { type: 'llama_cpp_browser' }, modelId: 'temp/LiquidAI_LFM2.5-VL-3B-GGUF' };
    const messages = Array.from({ length: 7 }, (_, index) => createTextNode({ id: toMessageId({ raw: `recovery-message-${index}` }), role: index % 2 === 0 ? 'user' : 'assistant', text: `Existing conversation ${index}`, createdAt: index + 1 }));
    messages.forEach((message, index) => {
      message.replies.items = messages[index + 1] ? [messages[index + 1]!] : [];
    });
    mockActiveMessages.value = messages;
    mockCurrentChat.value!.root.items = [messages[0]!];
    mockCurrentChat.value!.currentLeafId = messages.at(-1)!.id;
    recoveryAvailability.value = 'unreadable';
    return messages;
  }

  it.each(['unconfigured', 'missing', 'unreadable'] as const)('does not show any model notice in an empty chat: %s', async reason => {
    if (reason === 'unconfigured') {
      mockResolvedSettings.value = { ...mockResolvedSettings.value, endpoint: { type: 'openai', url: '' }, modelId: undefined };
    } else {
      mockResolvedSettings.value = { ...mockResolvedSettings.value, endpoint: { type: 'llama_cpp_browser' }, modelId: 'temp/unavailable' };
      recoveryAvailability.value = reason;
    }
    wrapper = mountChatPane({ global: { plugins: [router] } });
    await flushPromises();
    expect(wrapper.find('[data-testid="model-recovery"]').exists()).toBe(false);
    expect(wrapper.find('[data-testid="model-recovery-footprint"]').exists()).toBe(false);
    expect(wrapper.getComponent(WelcomeScreen).text()).toContain('All conversations are stored locally.');
    expect(wrapper.find('[data-testid="chat-open-local-model"]').exists()).toBe(true);
  });

  it('opens the existing file picker for an unconfigured remote chat with history and uses its chat binding', async () => {
    setExistingRecoveryConversation();
    mockResolvedSettings.value = { ...mockResolvedSettings.value, endpoint: { type: 'openai', url: '' }, modelId: 'remote/complete:Q4_K_M' };
    wrapper = mountChatPane({ global: { plugins: [router] } });
    await flushPromises();
    const textarea = wrapper.get<HTMLTextAreaElement>('textarea');
    await textarea.setValue('Keep this unsent message');
    const input = wrapper.getComponent(ChatInput).element;
    const frame = wrapper.get('[data-testid="model-recovery"]');
    expect(frame.get('[data-testid="model-recovery-name"]').text()).toBe('remote/complete:Q4_K_M');
    await frame.trigger('click');
    await vi.dynamicImportSettled();
    await flushPromises();
    expect(frame.text()).toContain('Model for this chat');
    const files = wrapper.get<HTMLInputElement>('[data-testid="llama-cpp-browser-file"]');
    Object.defineProperty(files.element, 'files', { configurable: true, value: [new File(['GGUF'], 'local.gguf')] });
    await files.trigger('change');
    expect(mockChatModelAccept).toHaveBeenCalledOnce();
    expect(mockChatLocalAccept).not.toHaveBeenCalled();
    expect(wrapper.getComponent(ChatInput).element).toBe(input);
    expect(textarea.element.value).toBe('Keep this unsent message');
    expect(wrapper.text()).toContain('Existing conversation 6');
    await wrapper.get('[data-testid="send-button"]').trigger('click');
    expect(wrapper.get('[data-testid="model-selector-trigger"]').attributes('aria-expanded')).toBe('true');
    expect(mockOpenModelSelection).not.toHaveBeenCalled();
    expect(mockSendMessage).not.toHaveBeenCalled();
    mockModelSelection.value = 'open';
    await flushPromises();
    expect(frame.isVisible()).toBe(false);
  });

  it('does not call a configured remote model missing just because its fetched model list is empty', async () => {
    setExistingRecoveryConversation();
    mockResolvedSettings.value = { ...mockResolvedSettings.value, endpoint: { type: 'openai', url: 'https://example.invalid' }, modelId: 'remote-model' };
    mockAvailableModels.value = [];
    wrapper = mountChatPane({ global: { plugins: [router] } });
    await flushPromises();
    expect(wrapper.find('[data-testid="model-recovery"]').exists()).toBe(false);
    expect(wrapper.getComponent(ChatInput).props('textSubmissionAction')).toBe('send');
  });

  it('closes the picker after a final choice and prepares through the existing session without losing history or the composer', async () => {
    setExistingRecoveryConversation();
    recoveryAvailability.value = 'missing';
    const pending = Promise.withResolvers<'ready'>();
    using prepare = vi.spyOn((await import('@/features/llama-cpp-browser')).llamaCppBrowserService, 'prepareModel').mockReturnValue(pending.promise);
    using _session = {
      [Symbol.dispose]() {
        const session = localModelLaunchSession({ chatId: toChatId({ raw: '1' }) });
        if (session !== undefined) {
          retireLocalModelLaunchSession({ session });
        }
      },
    };
    wrapper = mountChatPane({ attachTo: document.body, global: { plugins: [router] } });
    await flushPromises();
    const input = wrapper.getComponent(ChatInput);
    const textarea = input.get<HTMLTextAreaElement>('textarea');
    await textarea.setValue('Continue after preparing');
    const attachment = { id: 'recovery-attachment', binaryObjectId: 'recovery-binary', status: 'memory' as const, blob: new Blob(['image']), originalName: 'keep.png', mimeType: 'image/png', size: 5, uploadedAt: 1 };
    input.vm.TEST_ONLY.attachments.value = [attachment];
    const original = input.element;
    const frame = wrapper.get('[data-testid="model-recovery"]');
    await frame.get('[data-testid="model-recovery-select"]').trigger('click');
    using reservation = openChatLocalModelInput({ chatId: toChatId({ raw: '1' }) });
    const selected = { modelId: 'user/recovered', size: 128, importedAt: 1 };
    chatLocalOperationOverride.value = { id: 2, phase: 'choosing', candidates: [selected, { ...selected, modelId: 'user/other' }], model: undefined, downloadJobId: undefined, error: undefined };
    await flushPromises();
    expect(frame.get('[data-testid="model-recovery-select"]').attributes('aria-expanded')).toBe('true');
    expect(wrapper.find('[data-testid="chat-history-model-preparation"]').exists()).toBe(false);
    chatLocalOperationOverride.value = { ...chatLocalOperationOverride.value, phase: 'reading', model: selected };
    await vi.dynamicImportSettled();
    await flushPromises();
    expect(frame.isVisible()).toBe(false);
    expect(wrapper.get('[data-testid="chat-history-model-preparation"]').isVisible()).toBe(true);
    const hint = wrapper.get('[data-testid="model-preparation-input-hint"]');
    expect(hint.text()).toContain('write a message');
    expect(hint.find('svg').exists()).toBe(true);
    expect(input.find('[data-testid="chat-history-model-preparation"]').exists()).toBe(true);
    expect(wrapper.get('[data-testid="scroll-container"]').attributes('inert')).toBeUndefined();
    expect(wrapper.get('[data-testid="scroll-container"]').attributes('aria-hidden')).toBeUndefined();
    expect(wrapper.text()).toContain('Existing conversation 6');
    expect(prepare).not.toHaveBeenCalled();

    mockCurrentChat.value!.endpoint = { type: 'llama_cpp_browser' };
    mockCurrentChat.value!.modelId = selected.modelId;
    mockResolvedSettings.value = { ...mockResolvedSettings.value, endpoint: { type: 'llama_cpp_browser' }, modelId: selected.modelId };
    recoveryAvailability.value = 'available';
    registerLocalModelLaunchSession({ chat: mockCurrentChat.value!, model: selected, homeOriginId: undefined, isCurrent: () => true, readBinding: () => ({ chatGroupId: mockCurrentChat.value!.groupId, endpoint: mockResolvedSettings.value.endpoint, modelId: mockResolvedSettings.value.modelId }) });
    chatLocalOperationOverride.value = undefined;
    reservation.release();
    await flushPromises();
    expect(prepare).toHaveBeenCalledOnce();
    expect(input.props('isSubmissionEnabled')).toBe(false);
    pending.resolve('ready');
    await flushPromises();
    expect(wrapper.find('[data-testid="chat-history-model-preparation"]').exists()).toBe(false);
    expect(wrapper.get('[data-testid="scroll-container"]').attributes('inert')).toBeUndefined();
    expect(wrapper.getComponent(ChatInput).element).toBe(original);
    expect(textarea.element.value).toBe('Continue after preparing');
    expect(input.vm.TEST_ONLY.attachments.value).toEqual([attachment]);
    expect(wrapper.text()).toContain('Existing conversation 6');
    expect(input.props('textSubmissionAction')).toBe('send');
    expect(mockSendMessage).not.toHaveBeenCalled();
  });

  it('returns to the same inline selection after pausing preparation without rolling back the chosen model', async () => {
    setExistingRecoveryConversation();
    recoveryAvailability.value = 'missing';
    wrapper = mountChatPane({ attachTo: document.body, global: { plugins: [router] } });
    await flushPromises();
    const input = wrapper.getComponent(ChatInput);
    const textarea = input.get<HTMLTextAreaElement>('textarea');
    await textarea.setValue('Keep this draft');
    await wrapper.get('[data-testid="model-recovery-select"]').trigger('click');
    await vi.dynamicImportSettled();
    await flushPromises();
    const originalPicker = wrapper.getComponent(ChatLocalModelInput);
    const originalPickerUid = originalPicker.vm.$.uid;
    const selection = wrapper.getComponent(ChatModelRecovery).props('state');
    using pause = vi.spyOn(selection, 'pauseDownload');
    const model = { modelId: 'user/chosen', size: 128, importedAt: 1 };
    chatLocalOperationOverride.value = { id: 1, phase: 'reading', candidates: [model], model, downloadJobId: undefined, error: undefined };
    mockCurrentChat.value!.endpoint = { type: 'llama_cpp_browser' };
    mockCurrentChat.value!.modelId = model.modelId;
    mockResolvedSettings.value = { ...mockResolvedSettings.value, endpoint: { type: 'llama_cpp_browser' }, modelId: model.modelId };
    recoveryAvailability.value = 'available';
    mockChatLocalCancel.mockImplementationOnce(async () => {
      chatLocalOperationOverride.value = undefined;
    });
    await vi.dynamicImportSettled();
    await flushPromises();
    await wrapper.get('[data-testid="chat-model-prepare-choose"]').trigger('click');
    await flushPromises();
    expect(pause).toHaveBeenCalledOnce();
    expect(mockChatLocalCancel).toHaveBeenCalledOnce();
    expect(mockOpenModelSelection).not.toHaveBeenCalled();
    expect(wrapper.get('[data-testid="model-recovery-select"]').attributes('aria-expanded')).toBe('true');
    expect(wrapper.getComponent(ChatLocalModelInput).vm.$.uid).toBe(originalPickerUid);
    expect(wrapper.getComponent(ChatLocalModelInput).element).toBe(originalPicker.element);
    expect(mockCurrentChat.value!.modelId).toBe(model.modelId);
    expect(textarea.element.value).toBe('Keep this draft');
    expect(wrapper.text()).toContain('Existing conversation 6');
  });

  it('returns to the composer model selector when preparation started there', async () => {
    setExistingRecoveryConversation();
    recoveryAvailability.value = 'missing';
    wrapper = mountChatPane({ attachTo: document.body, global: { plugins: [router] } });
    await flushPromises();
    const modelTrigger = wrapper.get('[data-testid="model-selector-trigger"]');
    await modelTrigger.trigger('click');
    expect(modelTrigger.attributes('aria-expanded')).toBe('true');
    await modelTrigger.trigger('click');
    const model = { modelId: 'user/chosen', size: 128, importedAt: 1 };
    chatLocalOperationOverride.value = { id: 1, phase: 'reading', candidates: [model], model, downloadJobId: undefined, error: undefined };
    mockChatLocalCancel.mockImplementationOnce(async () => {
      chatLocalOperationOverride.value = undefined;
    });
    await vi.dynamicImportSettled();
    await flushPromises();
    await wrapper.get('[data-testid="chat-model-prepare-choose"]').trigger('click');
    await flushPromises();
    expect(modelTrigger.attributes('aria-expanded')).toBe('true');
    expect(mockOpenModelSelection).not.toHaveBeenCalled();
    expect(wrapper.get('[data-testid="model-recovery-select"]').attributes('aria-expanded')).toBe('false');
  });

  it.each([
    { action: 'cancel', change: 'chat' },
    { action: 'choose', change: 'chat' },
    { action: 'cancel', change: 'storage' },
    { action: 'choose', change: 'storage' },
  ] as const)('keeps a delayed $action bound to its original chat after a $change change', async ({ action, change }) => {
    setExistingRecoveryConversation();
    const model = { modelId: 'user/chosen', size: 128, importedAt: 1 };
    chatLocalOperationOverride.value = { id: 1, phase: 'reading', candidates: [model], model, downloadJobId: undefined, error: undefined };
    const pending = Promise.withResolvers<void>();
    using _cancelCompletion = {
      [Symbol.dispose]() {
        pending.resolve();
      },
    };
    mockChatLocalCancel.mockReturnValueOnce(pending.promise);
    using suspend = vi.spyOn(await import('@/features/llama-cpp-browser/composables/useLocalModelLaunchChat'), 'suspendLocalModelLaunchPreparation').mockResolvedValue(undefined);
    wrapper = mountChatPane({ attachTo: document.body, global: { plugins: [router] } });
    await vi.dynamicImportSettled();
    await flushPromises();
    await wrapper.get(`[data-testid="chat-model-prepare-${action}"]`).trigger('click');
    expect(mockChatLocalCancel).toHaveBeenCalledOnce();
    switch (change) {
    case 'chat':
      mockCurrentChat.value = { ...mockCurrentChat.value!, id: toChatId({ raw: '2' }) };
      await wrapper.setProps({ chatId: toChatId({ raw: '2' }) });
      break;
    case 'storage': mockModelStorage.revision++;
      break;
    default: {
      const exhaustive: never = change;
      throw new Error(String(exhaustive));
    }
    }
    pending.resolve();
    await flushPromises();
    expect(mockOpenModelSelection).not.toHaveBeenCalled();
    switch (change) {
    case 'chat': expect(suspend).toHaveBeenCalledExactlyOnceWith({ chatId: toChatId({ raw: '1' }) });
      break;
    case 'storage': expect(suspend).not.toHaveBeenCalled();
      break;
    default: {
      const exhaustive: never = change;
      throw new Error(String(exhaustive));
    }
    }
  });

  it('opens model selection on Send for missing files while preserving the input and draft', async () => {
    mockResolvedSettings.value = { ...mockResolvedSettings.value, endpoint: { type: 'llama_cpp_browser' }, modelId: 'hf.co/owner/Model:Model-Q4_K_M.gguf' };
    recoveryAvailability.value = 'checking';
    const wrapper = mount(ChatPane, { props: { chatId: toChatId({ raw: '1' }) }, global: { plugins: [router] } });
    await flushPromises();
    const textarea = wrapper.get<HTMLTextAreaElement>('textarea');
    await textarea.setValue('keep writing while the model is prepared');
    const original = textarea.element;
    expect(wrapper.find('[data-testid="model-recovery"]').exists()).toBe(false);
    recoveryAvailability.value = 'missing';
    await flushPromises();
    expect(wrapper.find('[data-testid="model-recovery"]').exists()).toBe(false);
    expect(wrapper.getComponent(ChatInput).props('textSubmissionAction')).toBe('select-model');
    await wrapper.get('[data-testid="send-button"]').trigger('click');
    expect(wrapper.get('[data-testid="model-selector-trigger"]').attributes('aria-expanded')).toBe('true');
    expect(mockOpenModelSelection).not.toHaveBeenCalled();
    expect(wrapper.get('textarea').isVisible()).toBe(true);
    expect(wrapper.get('textarea').element).toBe(original);
    expect(textarea.element.value).toBe('keep writing while the model is prepared');
    expect(wrapper.getComponent(ChatInput).props('isSubmissionEnabled')).toBe(false);
    expect(wrapper.find('[data-testid="suggestions-container"]').exists()).toBe(true);
    recoveryAvailability.value = 'available';
    await flushPromises();
    expect(wrapper.find('[data-testid="model-recovery"]').exists()).toBe(false);
    expect(wrapper.getComponent(ChatInput).props('isSubmissionEnabled')).toBe(true);
    expect(wrapper.get('textarea').element).toBe(original);
    expect(mockSendMessage).not.toHaveBeenCalled();
    wrapper.unmount();
  });

  it('docks unreadable-storage recovery inside the measured composer over a long selected branch and releases its submission gate after recovery', async () => {
    const messages = setExistingRecoveryConversation();
    wrapper = mountChatPane({ global: { plugins: [router] } });
    await flushPromises();
    const textarea = wrapper.get<HTMLTextAreaElement>('textarea');
    await textarea.setValue('Keep this branch draft');
    const inputElement = wrapper.getComponent(ChatInput).element;
    const notice = wrapper.get('[data-testid="model-recovery"]');
    expect(notice.element.closest('[data-testid="model-recovery-overlay"]')).not.toBeNull();
    expect(wrapper.get('[data-testid="model-recovery-footprint"]').element.closest('[data-testid="chat-input-above-slot"]')).not.toBeNull();
    expect(notice.element.closest('[data-testid="scroll-container"]')).toBeNull();
    expect(notice.get('[data-testid="model-recovery-name"]').text()).toBe('temp/LiquidAI_LFM2.5-VL-3B-GGUF');
    expect(wrapper.findAll('[data-testid="model-recovery"]')).toHaveLength(1);
    expect(wrapper.getComponent(ChatInput).props('isSubmissionEnabled')).toBe(false);
    expect(wrapper.text()).toContain('Existing conversation 6');

    const alternate = createTextNode({ id: toMessageId({ raw: 'recovery-alternate' }), role: 'assistant', text: 'Selected alternate reply', createdAt: 10 });
    messages[0]!.replies.items.push(alternate);
    mockCurrentChat.value!.currentLeafId = alternate.id;
    mockActiveMessages.value = [messages[0]!, alternate];
    await flushPromises();
    expect(wrapper.text()).toContain('Selected alternate reply');
    expect(wrapper.findAll('[data-testid="model-recovery"]')).toHaveLength(1);
    expect(wrapper.getComponent(ChatInput).element).toBe(inputElement);
    expect(textarea.element.value).toBe('Keep this branch draft');
    await wrapper.get('[data-testid="send-button"]').trigger('click');
    expect(mockSendMessage).not.toHaveBeenCalled();

    recoveryAvailability.value = 'available';
    await flushPromises();
    expect(wrapper.find('[data-testid="model-recovery"]').exists()).toBe(false);
    const aboveInput = wrapper.get('[data-testid="chat-input-above-slot"]');
    expect(aboveInput.element.matches(':not(:has(> *))'), JSON.stringify({ html: aboveInput.element.innerHTML, nodes: Array.from(aboveInput.element.childNodes, node => ({ type: node.nodeType, text: node.textContent })) })).toBe(true);
    expect(aboveInput.element.childElementCount).toBe(0);
    expect(aboveInput.element.textContent).toBe('');
    expect(wrapper.getComponent(ChatInput).props('isSubmissionEnabled')).toBe(true);
    expect(wrapper.get('textarea').element).toBe(textarea.element);
    expect(textarea.element.value).toBe('Keep this branch draft');
    expect(mockSendMessage).not.toHaveBeenCalled();
  });

  it.each(['submerged', 'setup-hidden'] as const)('keeps recovery outside the transformed input when the composer is %s', async mode => {
    setExistingRecoveryConversation();
    wrapper = mountChatPane({ attachTo: document.body, global: { plugins: [router] } });
    await flushPromises();
    const input = wrapper.getComponent(ChatInput);
    const original = input.element;
    const textarea = input.get<HTMLTextAreaElement>('textarea');
    await textarea.setValue('Draft survives a hidden input');
    switch (mode) {
    case 'submerged': await input.get('[data-testid="submerge-button"]').trigger('click');
      break;
    case 'setup-hidden': launchComposerOverride.value = 'hidden';
      break;
    default: {
      const exhaustive: never = mode;
      throw new Error(String(exhaustive));
    }
    }
    await flushPromises();
    const fallback = wrapper.get('[data-testid="model-recovery-outside-composer"]');
    expect(fallback.find('[data-testid="model-recovery-footprint"]').exists()).toBe(true);
    expect(wrapper.get('[data-testid="model-recovery"]').isVisible()).toBe(true);
    expect(fallback.element.closest('.chat-composer')).toBeNull();
    expect(fallback.element.closest('[data-testid="scroll-container"]')).toBeNull();
    expect(wrapper.findAll('[data-testid="model-recovery"]')).toHaveLength(1);
    if (mode === 'submerged') {
      expect(fallback.classes()).toContain('mb-[calc(32px+env(safe-area-inset-bottom))]');
      expect(fallback.classes()).toContain('sm:mb-[calc(40px+env(safe-area-inset-bottom))]');
      await input.get('[data-testid="submerge-button"]').trigger('click');
    } else {
      expect(input.isVisible()).toBe(false);
      launchComposerOverride.value = 'visible';
    }
    await flushPromises();
    expect(wrapper.find('[data-testid="model-recovery-outside-composer"]').exists()).toBe(false);
    expect(input.isVisible()).toBe(true);
    expect(wrapper.find('[data-testid="chat-input-above-slot"] [data-testid="model-recovery-footprint"]').exists()).toBe(true);
    expect(wrapper.get('[data-testid="model-recovery"]').isVisible()).toBe(true);
    expect(wrapper.getComponent(ChatInput).element).toBe(original);
    expect(textarea.element.value).toBe('Draft survives a hidden input');
    expect(input.props('isSubmissionEnabled')).toBe(false);
  });

  it.each(['approval', 'choice'] as const)('keeps a pending %s ahead of recovery and restores recovery after the decision', async kind => {
    setExistingRecoveryConversation();
    wrapper = mountChatPane({ attachTo: document.body, global: { plugins: [router] } });
    await flushPromises();
    using request = {
      controller: new AbortController(),
      [Symbol.dispose]() {
        this.controller.abort();
      },
    };
    const chatId = toChatId({ raw: '1' });
    const completion = kind === 'approval'
      ? useApproval().ensureApproval({ chatId, action: APPROVAL_ACTIONS.toolWikipediaSearch, preview: undefined, signal: request.controller.signal })
      : useChoices().requestChoice({ chatId, prompt: 'Choose an option', choices: ['First', 'Second'], signal: request.controller.signal });
    void completion.catch(() => {});
    await flushPromises();
    expect(wrapper.get('[data-testid="model-recovery"]').isVisible()).toBe(false);
    switch (kind) {
    case 'approval':
      expect(wrapper.get('[data-testid="chat-approval-panel"]').isVisible()).toBe(true);
      wrapper.getComponent({ name: 'ChatApprovalPanel' }).vm.$emit('decide', 'deny');
      break;
    case 'choice':
      expect(wrapper.get('[data-testid="chat-choices-panel"]').isVisible()).toBe(true);
      wrapper.getComponent({ name: 'ChatChoicesPanel' }).vm.$emit('select', 0);
      break;
    default: {
      const exhaustive: never = kind;
      throw new Error(String(exhaustive));
    }
    }
    await completion;
    await flushPromises();
    expect(wrapper.find('[data-testid="chat-input-above-slot"] [data-testid="model-recovery-footprint"]').exists()).toBe(true);
    expect(wrapper.getComponent({ name: 'ChatModelRecovery' }).props('presentation')).toBe('visible');
    expect(wrapper.get('[data-testid="model-recovery"]').attributes('style')).not.toContain('display: none');
    expect(wrapper.get('[data-testid="model-recovery"]').isVisible()).toBe(true);
    expect(wrapper.getComponent(ChatInput).props('isSubmissionEnabled')).toBe(false);
  });
});

describe('Welcome Screen Firefox WebGPU advisory wiring', () => {
  beforeEach(() => {
    resetMocks();
    setupScrollToMock();
    mockResolvedSettings.value = { ...mockResolvedSettings.value, endpoint: { type: 'llama_cpp_browser' }, modelId: 'user/local-model' };
    firefoxWebGpuWarningCandidate.value = true;
  });

  afterEach(() => {
    wrapper?.unmount();
    wrapper = null;
  });

  it.each(['privacy', 'model-launch'] as const)('supplements the %s welcome without replacing its primary content', async appearance => {
    launchVisibilityOverride.value = appearance === 'model-launch';
    wrapper = mountChatPane({
      global: {
        plugins: [router],
        stubs: { LlamaCppBrowserModelLaunchCard: { template: '<section data-testid="model-launch-hero">Linked model</section>' } },
      },
    });
    await flushPromises();
    expect(wrapper.findAll('[data-testid="firefox-webgpu-warning"]')).toHaveLength(1);
    expect(wrapper.find('[data-testid="suggestions-container"]').exists()).toBe(true);
    expect(wrapper.getComponent(WelcomeScreen).classes()).toContain('relative');
    switch (appearance) {
    case 'privacy': expect(wrapper.getComponent(WelcomeScreen).text()).toContain('All conversations are stored locally.');
      break;
    case 'model-launch': expect(wrapper.find('[data-testid="model-launch-hero"]').exists()).toBe(true);
      break;
    default: {
      const exhaustive: never = appearance;
      throw new Error(String(exhaustive));
    }
    }
  });

  it('keeps the draft and submission policy intact when the advisory appears and disappears', async () => {
    firefoxWebGpuWarningCandidate.value = false;
    wrapper = mountChatPane({ global: { plugins: [router] } });
    await flushPromises();
    const textarea = wrapper.get<HTMLTextAreaElement>('textarea');
    await textarea.setValue('Keep this draft while changing runtime options');
    const input = wrapper.getComponent(ChatInput);
    expect(input.props('isSubmissionEnabled')).toBe(true);
    firefoxWebGpuWarningCandidate.value = true;
    await nextTick();
    expect(wrapper.find('[data-testid="firefox-webgpu-warning"]').exists()).toBe(true);
    expect(wrapper.get('textarea').element).toBe(textarea.element);
    expect(textarea.element.value).toBe('Keep this draft while changing runtime options');
    expect(input.isVisible()).toBe(true);
    expect(input.props('isSubmissionEnabled')).toBe(true);
    firefoxWebGpuWarningCandidate.value = false;
    await nextTick();
    expect(wrapper.find('[data-testid="firefox-webgpu-warning"]').exists()).toBe(false);
    // The ordinary file entry remains available after the advisory ends.
    expect(wrapper.find('[data-testid="chat-open-local-model"]').exists()).toBe(true);
    expect(wrapper.get('textarea').element).toBe(textarea.element);
    expect(mockSendMessage).not.toHaveBeenCalled();
  });

  it('keeps the advisory while offering model selection for missing files', async () => {
    recoveryAvailability.value = 'missing';
    wrapper = mountChatPane({ global: { plugins: [router] } });
    await flushPromises();
    expect(wrapper.findAll('[data-testid="firefox-webgpu-warning"]')).toHaveLength(1);
    expect(wrapper.findAll('[data-testid="model-recovery"]')).toHaveLength(0);
    expect(wrapper.getComponent(ChatInput).props('textSubmissionAction')).toBe('select-model');
    expect(wrapper.getComponent(ChatInput).props('isSubmissionEnabled')).toBe(false);
    recoveryAvailability.value = 'available';
    await nextTick();
    expect(wrapper.find('[data-testid="firefox-webgpu-warning"]').exists()).toBe(true);
    expect(wrapper.find('[data-testid="model-recovery"]').exists()).toBe(false);
    expect(wrapper.getComponent(ChatInput).props('isSubmissionEnabled')).toBe(true);
  });

  it('uses the resolved endpoint and removes the slot when the chat switches providers', async () => {
    // A chat-local override can differ from the resolved inherited context.
    mockCurrentChat.value!.endpoint = { type: 'openai', url: 'https://example.invalid' };
    wrapper = mountChatPane({ global: { plugins: [router] } });
    await flushPromises();
    expect(wrapper.find('[data-testid="firefox-webgpu-warning"]').exists()).toBe(true);
    mockResolvedSettings.value = { ...mockResolvedSettings.value, endpoint: { type: 'transformers_js' } };
    await flushPromises();
    expect(wrapper.find('[data-testid="firefox-webgpu-warning"]').exists()).toBe(false);
    expect(wrapper.find('[data-testid="chat-open-local-model"]').exists()).toBe(true);
    mockResolvedSettings.value = { ...mockResolvedSettings.value, endpoint: { type: 'llama_cpp_browser' } };
    await flushPromises();
    expect(wrapper.find('[data-testid="firefox-webgpu-warning"]').exists()).toBe(true);
  });

  it('does not show the welcome advisory over an existing conversation', async () => {
    const node = createTextNode({ id: toMessageId({ raw: 'warning-existing-user' }), role: 'user', text: 'Existing conversation', createdAt: 1 });
    mockActiveMessages.value = [node];
    mockCurrentChat.value!.root.items = [node];
    wrapper = mountChatPane({ global: { plugins: [router] } });
    await flushPromises();
    expect(wrapper.find('[data-testid="firefox-webgpu-warning"]').exists()).toBe(false);
    expect(wrapper.findComponent(WelcomeScreen).exists()).toBe(false);
  });

  it('does not create a warning for an unresolved chat', async () => {
    mockCurrentChat.value = null;
    wrapper = mountChatPane({ global: { plugins: [router] } });
    await flushPromises();
    expect(wrapper.find('[data-testid="firefox-webgpu-warning"]').exists()).toBe(false);
  });
});
