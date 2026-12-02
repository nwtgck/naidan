import { generationMetricsState } from './generation-metrics-state';
import { contextUsageState } from './context-usage-state';
import { ref, toRaw, triggerRef } from 'vue';
import { autoTitleScheduler, observeAutoTitleForeground } from './auto-title-runtime';
import { type ContextCompactProgress } from '@/logic/context-compact';
import { createChatDataStore } from './chat-data-store';
import { createChatRuntimeFacade } from './chat-runtime-facade';
import { createChatRuntimeStore } from './chat-runtime-store';
import { createChatVolatileState } from './chat-volatile-state';
import { createContextCompactRuntime } from './context-compact-runtime';
import type { ChatId } from '@/01-models/ids';
import {
  chatTmpDirectories,
  clearChatTmpDirectories,
  deleteChatTmpDirectory,
  ensureChatTmpDirectory,
  getChatTmpDirectory,
} from './chat-tmp-directory-store';

export const chatRuntimeStore = createChatRuntimeStore();
observeAutoTitleForeground({ isBusy: () => chatRuntimeStore.hasForegroundTasks() });
export const contextCompactRuntime = createContextCompactRuntime();
export const chatVolatileState = createChatVolatileState();
export const availableModelIds = ref<string[]>([]);
export const creatingChat = ref(false);

export function isTaskRunning({
  chatId,
}: {
  chatId: ChatId,
}) {
  return chatRuntimeStore.isTaskRunning({ chatId });
}

export function isProcessing({
  chatId,
}: {
  chatId: ChatId,
}) {
  return chatRuntimeStore.isProcessing({ chatId });
}

export function setContextCompactProgress({
  chatId,
  progress,
}: {
  chatId: ChatId,
  progress: ContextCompactProgress,
}) {
  contextCompactRuntime.setProgress({ chatId, progress });
}

export function getContextCompactProgress({
  chatId,
}: {
  chatId: ChatId | undefined,
}): ContextCompactProgress {
  return contextCompactRuntime.getProgress({ chatId });
}

export const chatDataStore = createChatDataStore({
  pruneVolatileAssistantErrorsForChat: ({ chat }) => {
    chatVolatileState.pruneVolatileAssistantErrorsForChat({ chat });
    generationMetricsState.prune({ chat });
    contextUsageState.prune({ chat });
  },
  hasActiveGeneration: ({ chatId }) => chatRuntimeStore.activeGenerations.has(chatId),
  isTaskRunning,
  onExternalGenerationStarted: ({ chatId }) => {
    chatRuntimeStore.setExternalGeneration({ chatId });
  },
  onExternalGenerationStopped: ({ chatId }) => {
    chatRuntimeStore.deleteExternalGeneration({ chatId });
  },
  onExternalGenerationAbortRequest: ({ chatId }) => {
    chatRuntimeStore.getActiveGeneration({ chatId })?.controller.abort();
  },
  onMigration: () => {
    generationMetricsState.clear();
    contextUsageState.clear();
    autoTitleScheduler.reset();
    for (const controller of chatRuntimeStore.activeTitleGenerations.values()) {
      controller.abort();
    }
    chatRuntimeStore.activeTitleGenerations.clear();
    for (const item of chatRuntimeStore.activeGenerations.values()) {
      item.controller.abort();
    }
    chatRuntimeStore.clearActiveGenerations();
    chatRuntimeStore.clearActiveTaskCounts();
    clearChatTmpDirectories();
  },
});

export const rootItems = chatDataStore.rootItems;
export const currentChatRef = chatDataStore.currentChatRef;
export const currentChatGroupRef = chatDataStore.currentChatGroupRef;
export const liveChatRegistry = chatDataStore.liveChatRegistry;
export const registerLiveInstance = chatDataStore.registerLiveInstance;
export const unregisterLiveInstance = chatDataStore.unregisterLiveInstance;
export const getLiveChat = chatDataStore.getLiveChat;
export const getLiveChatById = chatDataStore.getLiveChatById;
export const getReadonlyChat = chatDataStore.getReadonlyChat;
export const loadData = chatDataStore.loadData;
export const replaceSidebarItems = chatDataStore.replaceSidebarItems;
export const updateChatContent = chatDataStore.updateChatContent;
export const synchronizeModelBindingContent = chatDataStore.synchronizeModelBindingContent;
export const updateChatMeta = chatDataStore.updateChatMeta;
export const updateChatScopedSettings = chatDataStore.updateChatScopedSettings;
export const updateEmptyChatScopedSettings = chatDataStore.updateEmptyChatScopedSettings;

export function getChatTargetByOptionalId({
  chatId,
}: {
  chatId: ChatId | undefined,
}) {
  if (chatId === undefined) {
    return null;
  }

  return getLiveChatById({ chatId });
}

export function triggerCurrentChat({
  chatId,
}: {
  chatId: ChatId,
}) {
  if (currentChatRef.value && toRaw(currentChatRef.value).id === chatId) {
    triggerRef(currentChatRef);
  }
}

export const chatRuntimeFacade = createChatRuntimeFacade({
  currentChatRef,
  runtimeStore: chatRuntimeStore,
  contextCompactRuntime,
});
export const streaming = chatRuntimeFacade.streaming;
export const generatingTitle = chatRuntimeFacade.generatingTitle;
export const fetchingModelIds = chatRuntimeFacade.fetchingModelIds;
export const contextCompactProgress = chatRuntimeFacade.contextCompactProgress;
export const isGeneratingTitle = chatRuntimeFacade.isGeneratingTitle;
export { chatTmpDirectories, clearChatTmpDirectories, deleteChatTmpDirectory, ensureChatTmpDirectory, getChatTmpDirectory };

// Export internal state and logic used only for testing here. Do not reference these in production logic.
// ESLint-required for TypeScript modules.
export const TEST_ONLY = {
};
