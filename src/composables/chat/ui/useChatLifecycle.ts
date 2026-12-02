import { generationMetricsState } from '@/composables/chat/global/generation-metrics-state';
import { contextUsageState } from '@/composables/chat/global/context-usage-state';
import { autoTitleScheduler } from '@/composables/chat/global/auto-title-runtime';
import { reactive, toRaw } from 'vue';
import { generateId } from '@/01-models/id';
import type { ChatGroupId, ChatId } from '@/01-models/ids';
import { copyImportedChatHistory } from '@/logic/imported-chat-history';
import { BUILTIN_TOOL_KEYS, createDefaultToolConfigForBuiltinToolKey } from '@/features/tools/tool-config';
import { cloneEndpoint } from '@/01-models/endpoint';
import type { Chat, ChatMessage, Endpoint, LmParameters, ChatContent, Hierarchy, HierarchyChatGroupNode, SystemPrompt } from '@/01-models/types';
import { storageService } from '@/storage/service';
import { getEffectiveToolConfigsForChat, useChatTools } from '@/features/tools/composables/useChatTools';
import { useToast } from '@/composables/useToast';
import { isLmToolEnabledInToolConfigs } from '@/features/tools/tool-config';
import { ensureChatWorkspaceMounted } from '@/features/tools/wesh/chat-workspace';
import { ensureStrings } from '@/strings';
import {
  chatRuntimeStore,
  clearChatTmpDirectories,
  creatingChat,
  currentChatGroupRef,
  currentChatRef,
  deleteChatTmpDirectory,
  liveChatRegistry,
  loadData,
  registerLiveInstance,
  updateChatContent,
  updateChatMeta,
} from '@/composables/chat/global/chat-core-singletons';
import { useChatNavigation } from './useChatNavigation';

export interface AddToastOptions {
  message: string,
  actionLabel?: string,
  onAction?: () => void | Promise<void>,
  onClose?: ({ reason }: { reason: 'timeout' | 'dismiss' | 'action' }) => void | Promise<void>,
  duration?: number,
}

export type ChatLifecycleAdapter = {
  createChatFromHistory({ messages, endpoint, modelId, lmParameters }: { messages: readonly ChatMessage[], endpoint: Endpoint, modelId: string | undefined, lmParameters: LmParameters | undefined }): Promise<Chat | null>,
  createChatWithoutSelecting({ groupId, modelId, systemPrompt }: {
    groupId: ChatGroupId | undefined, modelId: string | undefined, systemPrompt: SystemPrompt | undefined,
  }): Promise<Chat | null>,

  createNewChat({
    groupId,
    modelId,
    systemPrompt,
  }: {
    groupId: ChatGroupId | undefined,
    modelId: string | undefined,
    systemPrompt: SystemPrompt | undefined,
  }): Promise<Chat | null>,

  createChatForEmptyHistory({ isCurrent }: { isCurrent(): boolean }): Promise<Chat | undefined>,

  deleteChat({
    id,
    injectAddToast,
  }: {
    id: ChatId,
    injectAddToast: (({ message, actionLabel, onAction, onClose, duration }: { message: AddToastOptions['message'], actionLabel?: AddToastOptions['actionLabel'], onAction?: AddToastOptions['onAction'], onClose?: AddToastOptions['onClose'], duration?: AddToastOptions['duration'] }) => string) | undefined,
  }): Promise<void>,

  deleteAllChats(): Promise<void>,

  TEST_ONLY: Record<never, never>,
};

export function useChatLifecycle(): ChatLifecycleAdapter {
  const { addToast } = useToast();
  const { setCurrentChatId } = useChatTools();
  const chatNavigation = useChatNavigation();

  async function createChat({
    activation,
    imported,
    groupId,
    modelId,
    systemPrompt,
  }: {
    activation: 'activate' | 'preserve',
    imported: { content: ChatContent, endpoint: Endpoint, lmParameters: LmParameters | undefined } | undefined,
    groupId: ChatGroupId | undefined,
    modelId: string | undefined,
    systemPrompt: SystemPrompt | undefined,
  }): Promise<Chat | null> {
    if (creatingChat.value) {
      return null;
    }

    const activate = (() => {
      switch (activation) {
      case 'activate': return true;
      case 'preserve': return false;
      default: {
        const exhaustive: never = activation;
        throw new Error(String(exhaustive));
      }
      }
    })();
    if (activate) {
      currentChatGroupRef.value = null;
    }
    creatingChat.value = true;
    const chatId = generateId<ChatId>();

    try {
      const chat: Chat = reactive({
        id: chatId,
        title: null,
        groupId: groupId ?? null,
        root: imported?.content.root ?? { items: [] },
        currentLeafId: imported?.content.currentLeafId,
        ...(imported ? {
          endpoint: imported.endpoint,
          lmParameters: imported.lmParameters,
          mounts: [],
          toolConfigs: BUILTIN_TOOL_KEYS.map(key => createDefaultToolConfigForBuiltinToolKey({ key, status: 'disabled' })),
          titleGeneration: 'disabled' as const,
        } : {}),
        createdAt: Date.now(),
        updatedAt: Date.now(),
        debugEnabled: false,
        modelId: modelId ?? undefined,
        systemPrompt,
      });

      registerLiveInstance({ chat });
      const write = storageService.createChatContentWrite({ id: chatId, content: undefined, binding: undefined });
      await updateChatContent({
        id: chatId,
        write,
        updater: () => ({ root: chat.root, currentLeafId: chat.currentLeafId }),
      });
      await updateChatMeta({
        id: chatId,
        write,
        creation: 'new-chat',
        updater: () => chat,
      });

      // Provision only as part of creating this new chat. Changing a Chat Group
      // override must not retroactively add workspaces to existing member chats.
      const effectiveToolConfigs = imported ? [] : getEffectiveToolConfigsForChat({ chat });
      if (isLmToolEnabledInToolConfigs({ toolConfigs: effectiveToolConfigs, name: 'shell_execute' })) {
        try {
          await ensureChatWorkspaceMounted({ chat });
        } catch (error) {
          console.error('[ChatWorkspace] Failed to provision workspace for new chat:', error);
        }
      }

      await storageService.updateHierarchy({
        contentWrite: { id: chatId, write },
        updater: ({ current }) => {
          if (groupId !== undefined) {
            const group = current.items.find((item) => item.type === 'chat_group' && item.id === groupId) as HierarchyChatGroupNode | undefined;
            if (group !== undefined) {
              group.chat_ids.unshift(chatId);
              return current;
            }
          }

          const firstChatIndex = current.items.findIndex((item) => item.type === 'chat');
          const insertIndex = firstChatIndex !== -1 ? firstChatIndex : current.items.length;
          current.items.splice(insertIndex, 0, { type: 'chat', id: chatId });
          return current;
        },
      });

      if (activate) {
        setCurrentChatId({ chatId });
        currentChatRef.value = chat;
      }
      await loadData();
      return chat;
    } finally {
      creatingChat.value = false;
    }
  }

  function createNewChat({ groupId, modelId, systemPrompt }: { groupId: ChatGroupId | undefined, modelId: string | undefined, systemPrompt: SystemPrompt | undefined }): Promise<Chat | null> {
    return createChat({ groupId, modelId, systemPrompt, activation: 'activate', imported: undefined });
  }
  function createChatWithoutSelecting({ groupId, modelId, systemPrompt }: { groupId: ChatGroupId | undefined, modelId: string | undefined, systemPrompt: SystemPrompt | undefined }): Promise<Chat | null> {
    return createChat({ groupId, modelId, systemPrompt, activation: 'preserve', imported: undefined });
  }

  async function createChatFromHistory({ messages, endpoint, modelId, lmParameters }: {
    messages: readonly ChatMessage[], endpoint: Endpoint, modelId: string | undefined, lmParameters: LmParameters | undefined,
  }): Promise<Chat | null> {
    // Snapshot before any await. A copied transcript carries no mounts, enabled
    // tools, title-generation request, active operation, or approval state.
    const content = copyImportedChatHistory({ messages });
    return createChat({
      activation: 'preserve',
      groupId: undefined,
      modelId,
      systemPrompt: { behavior: 'override', content: null },
      imported: {
        content,
        endpoint: cloneEndpoint({ endpoint }),
        lmParameters: lmParameters === undefined ? undefined : structuredClone(lmParameters),
      },
    });
  }

  async function createChatForEmptyHistory({ isCurrent }: { isCurrent(): boolean }): Promise<Chat | undefined> {
    const chat = await storageService.createChatIfHistoryEmpty({
      isCurrent,
      create: async () => (await createChat({ groupId: undefined, modelId: undefined, systemPrompt: undefined, activation: 'preserve', imported: undefined })) ?? undefined,
    });
    if (chat === undefined) {
      // Another tab may have published a chat or chat group while this page
      // waited for the shared creation lock. Reconcile before retrying locally.
      await loadData();
    }
    return chat;
  }

  async function deleteChat({
    id,
    injectAddToast,
  }: {
    id: ChatId,
    injectAddToast: (({ message, actionLabel, onAction, onClose, duration }: { message: AddToastOptions['message'], actionLabel?: AddToastOptions['actionLabel'], onAction?: AddToastOptions['onAction'], onClose?: AddToastOptions['onClose'], duration?: AddToastOptions['duration'] }) => string) | undefined,
  }): Promise<void> {
    autoTitleScheduler.cancel({ chatId: id });
    chatRuntimeStore.getActiveTitleGeneration({ chatId: id })?.abort();
    chatRuntimeStore.deleteActiveTitleGeneration({ chatId: id });
    const chat = await storageService.loadChat({ id });
    if (chat === null) {
      return;
    }

    await storageService.updateHierarchy({
      updater: ({ current }) => {
        current.items = current.items.filter((item) => {
          switch (item.type) {
          case 'chat':
            return item.id !== id;
          case 'chat_group':
            item.chat_ids = item.chat_ids.filter((chatId) => chatId !== id);
            return true;
          default: {
            const _ex: never = item;
            throw new Error(`Unhandled hierarchy node type: ${_ex}`);
          }
          }
        });
        return current;
      },
    });

    if (currentChatRef.value !== null && toRaw(currentChatRef.value).id === id) {
      currentChatRef.value = null;
    }
    await loadData();

    const cleanup = async () => {
      if (chatRuntimeStore.activeGenerations.has(id)) {
        chatRuntimeStore.getActiveGeneration({ chatId: id })?.controller.abort();
        chatRuntimeStore.deleteActiveGeneration({ chatId: id });
      }
      chatRuntimeStore.clearTasksForChat({ chatId: id });
      liveChatRegistry.delete(id);
      deleteChatTmpDirectory({ chatId: id });
      await storageService.deleteChat({ id });
      generationMetricsState.clearChat({ chatId: id });
      contextUsageState.clearChat({ chatId: id });
    };

    const toastId = (injectAddToast ?? addToast)({
      message: await ensureStrings.useChatLifecycle__chat_was_deleted({
        chatTitle: chat.title === null
          ? { type: 'untitled' }
          : { type: 'titled', value: chat.title },
      }),
      actionLabel: await ensureStrings.useChatLifecycle__undo(),
      onAction: async () => {
        const originalGroupId = chat.groupId;
        await storageService.updateHierarchy({
          updater: ({ current }) => {
            if (originalGroupId !== null) {
              const group = current.items.find((item) => {
                switch (item.type) {
                case 'chat_group':
                  return item.id === originalGroupId;
                case 'chat':
                  return false;
                default: {
                  const _ex: never = item;
                  throw new Error(`Unhandled hierarchy node type: ${_ex}`);
                }
                }
              }) as HierarchyChatGroupNode | undefined;
              if (group !== undefined) {
                group.chat_ids.push(chat.id);
                return current;
              }
            }

            current.items.push({ type: 'chat', id: chat.id });
            return current;
          },
        });
        await loadData();
        await chatNavigation.openChat({
          chatId: chat.id,
          leafId: undefined,
        });
      },
      onClose: async ({ reason }) => {
        switch (reason) {
        case 'action':
          return;
        case 'timeout':
        case 'dismiss':
          await cleanup();
          return;
        default: {
          const _ex: never = reason;
          throw new Error(`Unhandled close reason: ${_ex}`);
        }
        }
      },
    });

    if (!toastId) {
      await cleanup();
    }
  }

  async function deleteAllChats(): Promise<void> {
    autoTitleScheduler.reset();
    for (const controller of chatRuntimeStore.activeTitleGenerations.values()) {
      controller.abort();
    }
    chatRuntimeStore.activeTitleGenerations.clear();
    for (const [, item] of chatRuntimeStore.activeGenerations.entries()) {
      item.controller.abort();
    }
    chatRuntimeStore.clearActiveGenerations();
    chatRuntimeStore.clearActiveTaskCounts();
    liveChatRegistry.clear();
    clearChatTmpDirectories();

    const chats = await storageService.listChats();
    const chatGroups = await storageService.listChatGroups();

    await Promise.all(chats.map(async ({ id }) => {
      await storageService.deleteChat({ id });
      generationMetricsState.clearChat({ chatId: id });
      contextUsageState.clearChat({ chatId: id });
    }));
    await Promise.all(chatGroups.map(async ({ id }) => {
      await storageService.deleteChatGroup({ id });
    }));
    await storageService.updateHierarchy({ updater: ({ current: _current }) => ({ items: [] } as Hierarchy) });

    currentChatRef.value = null;
    currentChatGroupRef.value = null;
    setCurrentChatId({ chatId: null });
    await loadData();
  }

  return {
    createNewChat,
    createChatFromHistory,
    createChatWithoutSelecting,
    createChatForEmptyHistory,
    deleteChat,
    deleteAllChats,
    ...((__BUILD_MODE_IS_TEST__ && {
      TEST_ONLY: {},
    }) || {}),
  };
}

// Export internal state and logic used only for testing here. Do not reference these in production logic.
// ESLint-required for TypeScript modules.
export const TEST_ONLY = {
};
