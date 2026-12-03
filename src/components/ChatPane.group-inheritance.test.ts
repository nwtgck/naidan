import type { ChatId, MessageId } from '@/01-models/ids';
import { toChatId } from '@/01-models/ids';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { mount } from '@vue/test-utils';
import { ref, reactive, nextTick, computed } from 'vue';
import ChatPane from './ChatPane.vue';
import ModelSelector from './ModelSelector.vue';
import { createRouter, createWebHistory } from 'vue-router';
import { useChatWhichExistsOnlyForLegacyTestsThatMustNotBeRemovedAndMustNeverBeUsedInProduction } from '@/composables/useChatWhichExistsOnlyForLegacyTestsThatMustNotBeRemovedAndMustNeverBeUsedInProduction.test-support';
import { ensureAllStringsForTest } from '@/strings/utils.test-support';


import { setupScrollToMock } from '@/utils/utils.test-support';
import type { Attachment, Chat, LmParameters } from '@/01-models/types';



vi.mock('@/composables/useAppPresentation', () => ({
  isAppInteractionEnabled: ({ interaction }: { interaction: string }) => interaction === 'enabled',
  useAppPresentation: () => ({
    appInteraction: {
      __v_isRef: true,
      value: 'enabled',
    },
  }),
}));

// --- Mocks ---

const mockCurrentChat = ref<any>(null);
const mockCurrentChatGroup = ref(null);
const mockChatGroups = ref<any[]>([]);
const mockResolvedSettings = ref<any>(null);
const mockInheritedSettings = ref<any>(null);
const mockActiveMessages = ref<any[]>([]);

vi.mock('../composables/useChatWhichExistsOnlyForLegacyTestsThatMustNotBeRemovedAndMustNeverBeUsedInProduction.test-support', () => ({
  useChatWhichExistsOnlyForLegacyTestsThatMustNotBeRemovedAndMustNeverBeUsedInProduction: () => ({
    currentChat: mockCurrentChat,
    chatGroups: mockChatGroups,
    resolvedSettings: mockResolvedSettings,
    inheritedSettings: mockInheritedSettings,
    activeMessages: mockActiveMessages,
    activeGenerations: reactive(new Map()),
    streaming: ref(false),
    generatingTitle: ref(false),
    availableModelIds: ref([]),
    fetchingModelIds: ref(false),
    fetchAvailableModels: vi.fn(),
    updateChatModel: vi.fn(),
    saveChat: vi.fn(),
    generateChatTitle: vi.fn(),
    abortTitleGeneration: vi.fn(),
    toggleDebug: vi.fn(),
    getSiblings: vi.fn().mockReturnValue([]),
    moveChatToGroup: vi.fn(),
    isTaskRunning: vi.fn().mockReturnValue(false),
    isProcessing: vi.fn().mockReturnValue(false),
    abortChat: vi.fn(),
    isImageMode: vi.fn(() => false),
    toggleImageMode: vi.fn(),
    getResolution: vi.fn(() => ({ width: 512, height: 512 })),
    getCount: vi.fn(() => 1),
    updateCount: vi.fn(),
    getSteps: vi.fn(() => undefined),
    updateSteps: vi.fn(),
    getSeed: vi.fn(() => 'browser_random'),
    updateSeed: vi.fn(),
    getPersistAs: vi.fn(() => 'original'),
    updatePersistAs: vi.fn(),
    updateResolution: vi.fn(),
    setImageModel: vi.fn(),
    getSelectedImageModelId: vi.fn(),
    getSortedImageModelIds: vi.fn(() => []),
    imageModeMap: ref({}),
    imageResolutionMap: ref({}),
    imageCountMap: ref({}),
    imagePersistAsMap: ref({}),
    imageModelOverrideMap: ref({}),
    getReasoningEffort: vi.fn(),
    updateReasoningEffort: vi.fn(),
    updateChatSettings: vi.fn(),
    getLiveChat: vi.fn().mockImplementation((c) => c),
    chatFlow: computed(() => mockActiveMessages.value.map(m => ({
      type: 'message',
      node: m,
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
  global?: Record<string, unknown>,
} = {}) {
  return mount(ChatPane, {
    props: {
      chatId: props?.chatId ?? mockCurrentChat.value?.id ?? toChatId({ raw: '1' }),
      autoSendPrompt: props?.autoSendPrompt,
      targetMessageId: props?.targetMessageId,
    },
    attachTo,
    global,
  });
}

vi.mock('../composables/useChatDisplayFlow', () => ({
  useChatDisplayFlow: () => ({
    chatFlow: computed(() => mockActiveMessages.value.map(m => ({
      type: 'message',
      node: m,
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
    sendMessage: ({
      content,
      parentId,
      attachments,
      lmParameters,
    }: {
      chatId: string,
      content: string,
      parentId: string | null | undefined,
      attachments: Attachment[] | undefined,
      lmParameters: LmParameters | undefined,
    }) => useChatWhichExistsOnlyForLegacyTestsThatMustNotBeRemovedAndMustNeverBeUsedInProduction().sendMessage({
      content,
      parentId,
      attachments: attachments ?? [],
      chatTarget: undefined,
      lmParameters,
    }),
    regenerateMessage: vi.fn(),
    abort: vi.fn(),
  }),
}));

vi.mock('../composables/chat/useChatModels', () => ({
  useChatModels: () => ({
    availableModelIds: ref([]),
    fetchingModelIds: computed(() => false),
    fetchModelIdsForChat: vi.fn(),
    fetchModelIdsForGlobalEndpoint: vi.fn(),
    fetchModelIdsForEndpoint: vi.fn(),
  }),
}));

vi.mock('../composables/chat/useChatMounts', () => ({
  useChatMounts: () => ({
    getMounts: () => computed(() => []),
    addMount: vi.fn(),
    removeMount: vi.fn(),
    updateMount: vi.fn(),
  }),
}));

vi.mock('../composables/chat/useChatMetadata', () => ({
  useChatMetadata: () => ({
    reasoningEffort: () => computed(() => undefined),
    updateReasoningEffort: vi.fn(),
    updateModel: vi.fn(),
  }),
}));

vi.mock('../composables/chat/chat-scoped/useChatGeneration', () => ({
  useChatGeneration: () => ({
    sendMessage: ({
      content,
      parentId,
      attachments,
      lmParameters,
    }: {
      content: string,
      parentId: string | null | undefined,
      attachments: Attachment[] | undefined,
      lmParameters: LmParameters | undefined,
    }) => useChatWhichExistsOnlyForLegacyTestsThatMustNotBeRemovedAndMustNeverBeUsedInProduction().sendMessage({
      content,
      parentId,
      attachments: attachments ?? [],
      chatTarget: undefined,
      lmParameters,
    }),
    regenerateMessage: vi.fn(),
    abort: vi.fn(),
  }),
}));

vi.mock('../composables/chat/chat-scoped/useChatModelSelection', () => ({
  useChatModelSelection: () => ({
    availableModelIds: ref([]),
    fetchingModelIds: computed(() => false),
    fetchModelIds: vi.fn(),
    updateModel: vi.fn(),
  }),
}));

vi.mock('../composables/chat/useChatImageGeneration', () => ({
  useChatImageGeneration: () => ({
    availableModelIds: ref([]),
    isImageMode: computed(() => false),
    resolution: computed(() => ({ width: 512, height: 512 })),
    count: computed(() => 1),
    persistAs: computed(() => 'original'),
    steps: computed(() => undefined),
    seed: computed(() => undefined),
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

vi.mock('../composables/chat/useChatImageProgress', () => ({
  useChatImageProgress: () => ({
    progress: computed(() => undefined),
    currentStep: computed(() => undefined),
    totalSteps: computed(() => undefined),
  }),
}));

vi.mock('../composables/useSettings', () => ({
  useSettings: () => ({
    settings: ref({
      endpoint: { type: 'openai', url: 'http://localhost:1234' },
      defaultModelId: 'global-model',
    }),
  }),
}));

// Mock router
const router = createRouter({
  history: createWebHistory(),
  routes: [{ path: '/', component: { template: 'div' } }],
});

describe('ChatPane Group Inheritance UI', () => {
  beforeEach(async () => {
    await ensureAllStringsForTest({ locale: 'en' });
    setupScrollToMock();
    vi.clearAllMocks();
    mockCurrentChat.value = {
      id: toChatId({ raw: 'chat-1' }),
      title: 'Test Chat',
      modelId: undefined, // Inheriting
      groupId: undefined,
      root: { items: [] },
      createdAt: 1,
      updatedAt: 1,
      debugEnabled: false,
    } satisfies Chat;
    mockChatGroups.value = [];

    // Default resolution (Global)
    mockResolvedSettings.value = {
      endpoint: { type: 'openai', url: 'http://localhost:1234' },
      modelId: 'global-model',
      sources: { modelId: 'global' },
    };
    mockInheritedSettings.value = {
      modelId: 'global-model',
      sources: { modelId: 'global' },
    };
  });

  it('displays the global model with its separate source when inheriting from global settings', async () => {
    const wrapper = mountChatPane( {
      global: { plugins: [router], stubs: { Logo: true, MessageItem: true, WelcomeScreen: true, ChatSettingsPanel: true } },
    });
    await nextTick();

    const modelBadge = wrapper.find('[data-testid="model-trigger"]');
    expect(modelBadge.get('[data-testid="chat-model-name"]').text()).toBe('global-model');
    expect(modelBadge.get('[data-testid="chat-model-source"]').text()).toBe('Global');

    const selector = wrapper.getComponent(ModelSelector);
    expect(selector.props('modelValue')).toBeUndefined();
    expect(selector.props('inheritedModel')).toMatchObject({ id: 'global-model', source: { label: 'Global' } });
    expect(selector.get('[data-testid="model-selector-trigger-metadata"]').text()).toBe('Global');
  });

  it('displays the chat group model with its separate source when inheriting from a chat group', async () => {
    mockCurrentChat.value.groupId = 'group-1';
    mockResolvedSettings.value = {
      endpoint: { type: 'openai', url: 'http://localhost:1234' },
      modelId: 'group-model',
      sources: { modelId: 'chat_group' },
    };
    mockInheritedSettings.value = {
      modelId: 'group-model',
      sources: { modelId: 'chat_group' },
    };

    const wrapper = mountChatPane( {
      global: { plugins: [router], stubs: { Logo: true, MessageItem: true, WelcomeScreen: true, ChatSettingsPanel: true } },
    });
    await nextTick();

    const modelBadge = wrapper.find('[data-testid="model-trigger"]');
    expect(modelBadge.get('[data-testid="chat-model-name"]').text()).toBe('group-model');
    expect(modelBadge.get('[data-testid="chat-model-source"]').text()).toBe('Chat group');

    const selector = wrapper.getComponent(ModelSelector);
    expect(selector.props('modelValue')).toBeUndefined();
    expect(selector.props('inheritedModel')).toMatchObject({ id: 'group-model', source: { label: 'Chat group' } });
    expect(selector.get('[data-testid="model-selector-trigger-metadata"]').text()).toBe('Chat group');
  });

  it('displays only the model name when a chat-specific override is set', async () => {
    mockCurrentChat.value.modelId = 'specific-model';
    mockResolvedSettings.value = {
      endpoint: { type: 'openai', url: 'http://localhost:1234' },
      modelId: 'specific-model',
      sources: { modelId: 'chat' },
    };
    // Inherited would still be global-model
    mockInheritedSettings.value = {
      modelId: 'global-model',
      sources: { modelId: 'global' },
    };

    const wrapper = mountChatPane( {
      global: { plugins: [router], stubs: { Logo: true, MessageItem: true, WelcomeScreen: true, ChatSettingsPanel: true } },
    });
    await nextTick();

    // A direct model has no inheritance badge.
    const modelBadge = wrapper.find('[data-testid="model-trigger"]');
    expect(modelBadge.get('[data-testid="chat-model-name"]').text()).toBe('specific-model');
    expect(modelBadge.attributes('aria-label')).toBe('Model and chat settings');
    expect(modelBadge.find('[data-testid="chat-model-source"]').exists()).toBe(false);
    expect(modelBadge.attributes('aria-description')).toBe('specific-model');

    // Keep the inherited choice available while displaying the explicit model.
    const selector = wrapper.getComponent(ModelSelector);
    expect(selector.props('modelValue')).toBe('specific-model');
    expect(selector.props('inheritedModel')).toMatchObject({ id: 'global-model', source: { label: 'Global' } });
    expect(selector.get('[data-testid="model-selector-trigger"]').text()).toBe('specific-model');
    expect(selector.find('[data-testid="model-selector-trigger-metadata"]').exists()).toBe(false);
  });

  it('updates labels immediately when inherited settings change (e.g. moving between groups)', async () => {
    const wrapper = mountChatPane( {
      global: { plugins: [router], stubs: { Logo: true, MessageItem: true, WelcomeScreen: true, ChatSettingsPanel: true } },
    });
    await nextTick();

    // 1. Initially Global
    expect(wrapper.get('[data-testid="chat-model-name"]').text()).toBe('global-model');
    expect(wrapper.get('[data-testid="chat-model-source"]').text()).toBe('Global');
    const selector = wrapper.getComponent(ModelSelector);
    expect(selector.props('inheritedModel')).toMatchObject({ id: 'global-model', source: { label: 'Global' } });

    // 2. Simulate moving to a group with a different model
    mockResolvedSettings.value = {
      endpoint: { type: 'openai', url: 'http://localhost:1234' },
      modelId: 'new-group-model',
      sources: { modelId: 'chat_group' },
    };
    mockInheritedSettings.value = {
      modelId: 'new-group-model',
      sources: { modelId: 'chat_group' },
    };

    await nextTick();

    expect(wrapper.get('[data-testid="chat-model-name"]').text()).toBe('new-group-model');
    expect(wrapper.get('[data-testid="chat-model-source"]').text()).toBe('Chat group');
    expect(selector.props('modelValue')).toBeUndefined();
    expect(selector.props('inheritedModel')).toMatchObject({ id: 'new-group-model', source: { label: 'Chat group' } });
    expect(selector.get('[data-testid="model-selector-trigger-metadata"]').text()).toBe('Chat group');
  });

  it.each([
    { modelId: undefined, source: 'global', label: 'None', sourceLabel: 'Global' },
    { modelId: 'unscoped-model', source: undefined, label: 'unscoped-model', sourceLabel: undefined },
  ])('keeps the model fallback and optional source for $label', async ({ modelId, source, label, sourceLabel }) => {
    mockResolvedSettings.value = {
      endpoint: { type: 'openai', url: 'http://localhost:1234' },
      modelId,
      sources: { modelId: source },
    };
    const wrapper = mountChatPane({
      global: { plugins: [router], stubs: { Logo: true, MessageItem: true, WelcomeScreen: true, ChatSettingsPanel: true } },
    });
    await nextTick();
    expect(wrapper.get('[data-testid="chat-model-name"]').text()).toBe(label);
    const badge = wrapper.find('[data-testid="chat-model-source"]');
    expect(badge.exists()).toBe(sourceLabel !== undefined);
    if (sourceLabel !== undefined) {
      expect(badge.text()).toBe(sourceLabel);
    }
  });

  it('should pass inherited reasoning effort to sendMessage when not overridden at chat level', async () => {
    const mockSendMessage = vi.fn().mockResolvedValue(true);
    // Use an inline spy to verify sendMessage arguments
    vi.spyOn(await import('@/composables/useChatWhichExistsOnlyForLegacyTestsThatMustNotBeRemovedAndMustNeverBeUsedInProduction.test-support'), 'useChatWhichExistsOnlyForLegacyTestsThatMustNotBeRemovedAndMustNeverBeUsedInProduction').mockReturnValue({
      currentChat: mockCurrentChat,
      chatGroups: mockChatGroups,
      resolvedSettings: mockResolvedSettings,
      inheritedSettings: mockInheritedSettings,
      activeMessages: ref([]),
      availableModelIds: ref([]),
      fetchingModelIds: ref(false),
      sendMessage: mockSendMessage,
      isTaskRunning: vi.fn().mockReturnValue(false),
      isProcessing: vi.fn().mockReturnValue(false),
      getReasoningEffort: vi.fn(() => undefined), // No chat override
      updateReasoningEffort: vi.fn(),
      updateChatSettings: vi.fn(),
      getLiveChat: vi.fn().mockImplementation((c) => c),
      isImageMode: vi.fn(() => false),
      getResolution: vi.fn(() => ({ width: 512, height: 512 })),
      getCount: vi.fn(() => 1),
      getPersistAs: vi.fn(() => 'original'),
      getSteps: vi.fn(() => undefined),
      getSeed: vi.fn(() => undefined),
      getSelectedImageModelId: vi.fn(),

      getSortedImageModelIds: vi.fn(() => []),
      fetchAvailableModels: vi.fn(),
      chatFlow: ref([]),
      isThinkingActive: vi.fn(() => false),
      isWaitingResponse: vi.fn(() => false),
    } as any);

    // 1. Setup Group-level reasoning effort
    mockResolvedSettings.value = {
      endpoint: { type: 'openai', url: 'http://localhost:1234' },
      modelId: 'm',
      lmParameters: { reasoning: { effort: 'medium' } },
      sources: { modelId: 'global' },
    };

    const wrapper = mountChatPane( {
      global: { plugins: [router], stubs: { Logo: true, MessageItem: true, WelcomeScreen: true, ChatSettingsPanel: true } },
    });
    await nextTick();

    // 2. Send a message
    const textarea = wrapper.find('[data-testid="chat-input"]');
    await textarea.setValue('Hello');
    await wrapper.find('[data-testid="send-button"]').trigger('click');

    // 3. Verify sendMessage was called with 'medium' (inherited from resolvedSettings)
    // BUG: Currently it will be called with undefined because ChatInput overrides it manually
    expect(mockSendMessage).toHaveBeenCalledWith({
      content: 'Hello',
      parentId: undefined,
      attachments: [],
      chatTarget: undefined,
      lmParameters: expect.objectContaining({
        reasoning: { effort: 'medium' },
      }),
    });
  });
});
