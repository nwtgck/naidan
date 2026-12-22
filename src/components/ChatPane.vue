<script setup lang="ts">
import { useTransformersJsDocumentTitle } from '@/features/transformers-js/composables/useTransformersJsDocumentTitle';
import { downloadStream } from "@/utils/stream-download";
import { createTextExportStream } from "@/utils/text-export-stream";
import { currentLocale, ensureStrings, lazyStrings } from '@/strings';
import { cloneDownloadDestination } from '@/01-models/download';
import { ref, watch, nextTick, computed, defineAsyncComponent, shallowRef } from 'vue';
import { useRouter } from 'vue-router';
import { useChatPaneAutoScroll, type ChatPaneInitialOpenTarget, type ChatPaneScrollTarget } from '@/composables/useChatPaneAutoScroll';
import { useChatPaneSession } from '@/composables/chat/ui/useChatPaneSession';
import { useChatConversation } from '@/composables/chat/useChatConversation';
import { beginMessageEditForChat, commitMessageEditForChat, type MessageEditSubmission } from '@/composables/chat/chat-scoped/chat-history-flow';
import { toolNamesByResultMessage } from '@/logic/chat-tool-history';
import { useChatBranches } from '@/composables/chat/useChatBranches';
import { useChatCompaction } from '@/composables/chat/useChatCompaction';
import { contextUsageState } from '@/composables/chat/global/context-usage-state';
import { useChatGroups } from '@/composables/chat/useChatGroups';
import { useChatModels } from '@/composables/chat/useChatModels';
import { useChatTitle } from '@/composables/chat/useChatTitle';
import { useChatMetadata } from '@/composables/chat/useChatMetadata';
import { provideChatViewScope } from '@/composables/chat/ui/chat-view-scope';
import { useChatPaneState } from '@/composables/chat/ui/useChatPaneState';
import { useChatComposerLayout } from '@/composables/chat/ui/useChatComposerLayout';
import { useChatLifecycle } from '@/composables/chat/ui/useChatLifecycle';
import { getSiblingsInChatBranch } from '@/composables/chat/chat-branch-helpers';
import {
  getChatContextCompactProgress,
  isChatGeneratingTitle,
  isChatProcessing,
} from '@/composables/chat/chat-activity-queries';
import { getDisplayedMessageText } from '@/logic/message-display';
import { useToolCallDrafts } from '@/composables/chat/ui/useToolCallDrafts';
import { calculateProcessSequenceStats, useChatDisplayFlow, type ChatFlowItem } from '@/composables/useChatDisplayFlow';
import { prefetchImageGenerationRuntime, useImageGeneration } from '@/composables/useImageGeneration';
import { useSettings } from '@/composables/useSettings';
import { useAppEntry } from '@/composables/useAppEntry';
import { useLayout } from '@/composables/useLayout';
import { useBrowserInferenceMemory } from '@/composables/useBrowserInferenceMemory';
import { llamaCppBrowserResources } from '@/features/llama-cpp-browser';
import { defineAsyncComponentAndLoadOnMounted } from '@/utils/vue';
import { createModuleLoader } from '@/utils/module-loader';
import { scheduleIdleTask } from '@/utils/idle-task';
import { prefetchLmProvider } from '@/features/lm/providerFactory';
import { prefetchEnabledToolModules } from '@/features/tools/factory';
import { lmToolNamesFromToolConfigs, resolveToolConfigsForChat } from '@/features/tools/tool-config';

// IMPORTANT: MessageItem is the core of the chat experience. We import it synchronously
// to ensure the chat history displays immediately and smoothly without individual components popping in.
import MessageItem from './MessageItem.vue';
import ToolCallGroupItem from '@/features/tools/components/ToolCallGroupItem.vue';
import MessageThinking from './MessageThinking.vue';
import AssistantWaitingIndicator from './AssistantWaitingIndicator.vue';
import AssistantProcessSequence from './AssistantProcessSequence.vue';
import GenerationSpeed from './GenerationSpeed.vue';
import { useGenerationMetrics } from '@/composables/useGenerationMetrics';
import GeneratingIndicator from './GeneratingIndicator.vue';
// IMPORTANT: WelcomeScreen is the first thing users see in a new chat. We import it synchronously for an instant landing.
import WelcomeScreen from './WelcomeScreen.vue';
import { useChatLocalModel, type ChatRepositoryModelSelection } from '@/composables/chat/chat-scoped/useChatLocalModel';
const ChatLocalModelInput = defineAsyncComponent(() => import('@/features/llama-cpp-browser/components/ChatLocalModelInput.vue'));
const ModelSelectorFileImport = defineAsyncComponent(() => import('@/components/ModelSelectorFileImport.vue'));
import type { LocalModel } from '@/features/llama-cpp-browser/types';
import LlamaCppBrowserModelLaunchCard from '@/features/llama-cpp-browser/components/LlamaCppBrowserModelLaunchCard.vue';
import LlamaCppBrowserModelLaunchPrivacy from '@/features/llama-cpp-browser/components/LlamaCppBrowserModelLaunchPrivacy.vue';
import { modelLaunchPreparationStage } from '@/features/llama-cpp-browser/model-launch/presentation';
import { useModelLaunchChat } from '@/features/llama-cpp-browser/composables/useModelLaunchChat';
import { suspendLocalModelLaunchPreparation, useLocalModelLaunchChat, type LocalModelLaunchChatUi } from '@/features/llama-cpp-browser/composables/useLocalModelLaunchChat';
import LocalModelPreparation from './LocalModelPreparation.vue';
import { useTemporaryModelSave } from '@/features/llama-cpp-browser/composables/useTemporaryModelSave';
const TemporaryModelSaveNotice = defineAsyncComponent(() => import('./TemporaryModelSaveNotice.vue'));
import { useMissingLlamaCppBrowserModel } from '@/features/llama-cpp-browser/composables/useMissingLlamaCppBrowserModel';
import ChatModelRecovery from './ChatModelRecovery.vue';
const ChatModelPreparation = defineAsyncComponentAndLoadOnMounted({ loader: () => import('./ChatModelPreparation.vue') });
import type { ChatModelRecoveryNotice } from './ChatModelRecoverySummary.vue';
import LlamaCppBrowserFirefoxWebGpuWarning from '@/features/llama-cpp-browser/components/LlamaCppBrowserFirefoxWebGpuWarning.vue';
import { useFirefoxWebGpuWarning } from '@/features/llama-cpp-browser/composables/useFirefoxWebGpuWarning';
import ChatInput from './ChatInput.vue';
import CspLmEndpointHint from '@/features/lm/components/CspLmEndpointHint.vue';
import ChatApprovalPanel from '@/features/tools/components/chat-approval/ChatApprovalPanel.vue';
import ChatChoicesPanel from '@/features/tools/components/chat-choices/ChatChoicesPanel.vue';
import ChatPaneHeader from './ChatPaneHeader.vue';
import ContextCompactProgressStrip from './ContextCompactProgressStrip.vue';
import ContextCompactSettingsDialog from './ContextCompactSettingsDialog.vue';
const ContextUsageDialog = defineAsyncComponent(() => import('./ContextUsageDialog.vue'));
import TransformersJsLoadingIndicator from '@/features/transformers-js/components/TransformersJsLoadingIndicator.vue';
import PromptApiStatus from '@/features/prompt-api/components/PromptApiStatus.vue';
import { promptApiRuntimeState } from '@/features/prompt-api/runtime';
// Lazily load modals and panels that are only shown on-demand, but prefetch them when idle.
const BinaryObjectPreviewModal = defineAsyncComponentAndLoadOnMounted({ loader: () => import('./BinaryObjectPreviewModal.vue') });
// Lazily load the outline overlay, prefetch on mounted.
const ConversationOutlineOverlay = defineAsyncComponentAndLoadOnMounted({ loader: () => import('./ConversationOutlineOverlay.vue') });
import { useImagePreview, type BinaryObjectPreviewItem } from '@/composables/useImagePreview';
import { useBinaryActions } from '@/composables/useBinaryActions';
import type { Endpoint, LmParameters, ScopedTitleGeneration, SettingsTitleGeneration } from '@/01-models/types';
import { EMPTY_LM_PARAMETERS } from '@/01-models/types';
import { areEndpointsEqual, cloneEndpoint, getSupportedEndpointType, isConfiguredEndpoint } from '@/01-models/endpoint';
import type { ChatId } from '@/01-models/ids';
import { idToRaw, toMessageId } from '@/01-models/ids';
import type { ChatGroupId, MessageId } from '@/01-models/ids';

// Only chats in a group can open this panel. Fetch it on first use.
const ChatGroupSettingsPanel = defineAsyncComponent(() => import('./ChatGroupSettingsPanel.vue'));
const ChatSettingsPanel = defineAsyncComponentAndLoadOnMounted({ loader: () => import('./ChatSettingsPanel.vue') });
// Lazily load modals and panels that are only shown on-demand, but prefetch them when idle.
const ChatTitleDialog = defineAsyncComponentAndLoadOnMounted({ loader: () => import('./ChatTitleDialog.vue') });
// Lazily load modals and panels that are only shown on-demand, but prefetch them when idle.
const HistoryManipulationModal = defineAsyncComponentAndLoadOnMounted({ loader: () => import('./HistoryManipulationModal.vue') });
// Lazily load modals and panels that are only shown on-demand, but prefetch them when idle.
const ChatDebugInspector = defineAsyncComponentAndLoadOnMounted({ loader: () => import('./ChatDebugInspector.vue') });
// Lazily load the media shelf, prefetch on mounted.
const ChatMediaShelf = defineAsyncComponentAndLoadOnMounted({ loader: () => import('./ChatMediaShelf.vue') });
// Lazily load modals and panels that are only shown on-demand, but prefetch them when idle.
const ChatWeshTerminalModal = defineAsyncComponentAndLoadOnMounted({ loader: () => import('@/features/wesh-terminal/components/ChatWeshTerminalModal.vue') });
import {
  ArrowLeftIcon, FolderInputIcon, PencilLineIcon,
} from 'lucide-vue-next';
import { usePrint } from '@/composables/usePrint';
import { useGlobalSearch } from '@/features/global-search/composables/useGlobalSearch';
import { useFileExplorerModal } from '@/features/file-explorer/composables/useFileExplorerModal';
import { useChatWeshPreferences } from '@/features/tools/composables/useChatWeshPreferences';
import { loadChatWorkerMountsModule, prefetchChatWorkerMountsModule } from '@/features/wesh/chat-worker-mounts-loader';
import { shouldIncludeWritableTmpMount } from '@/features/wesh/mount-policy';
import { hasChatOverrides } from '@/logic/chat-settings-resolver';
import { getEndpointBuildAvailability } from '@/logic/endpoint-build-availability';
import { formatSettingsSourceLabel, settingsSourcePresentation, type SettingsSource } from '@/logic/settings-labels';
import { resolveChatTextSubmissionAction, type ChatTextSubmissionAction } from '@/logic/chat-text-submission';
import { scrollIntoViewSafe } from '@/utils/dom';
import { tw } from 'virtual:naidan-tailwind';
import { useToast } from '@/composables/useToast';
import { ChatContentBindingChangedError, storageService } from '@/storage/service';
import { createCompactInstruction, type ContextCompactProgress, type ContextCompactPromptMode } from '@/logic/context-compact';
import { useApproval } from '@/features/tools/composables/useApproval';
import { useChoices } from '@/features/tools/composables/useChoices';
import { FAKE_LM_ENDPOINT_URL, useFakeLmDebugMode } from '@/features/fake-lm';
import type { ApprovalUiDecision } from '@/features/tools/approval';

const chatUrlShareModuleLoader = createModuleLoader({
  importModule: () => import('@/features/import-export/chat-url-share'),
  onPrefetchError: ({ error }) => {
    console.error('Failed to prefetch chat URL sharing:', error);
  },
});

const { addToast } = useToast();
const { fakeLmDebugModeAvailability } = useFakeLmDebugMode();
const { openFileExplorer } = useFileExplorerModal();
const { getNaidanSysfsAccessScope } = useChatWeshPreferences();
const { state: previewState, closePreview } = useImagePreview({ scoped: true });
const { deleteBinaryObject, downloadBinaryObject } = useBinaryActions();
const {
  mediaShelfVisibility,
  setMediaShelfVisibility,
  toggleMediaShelf,
  isChatWeshTerminalOpen,
  toggleChatWeshTerminal,
} = useLayout();
const approval = useApproval();
const choices = useChoices();
const chatConversation = useChatConversation();
const chatBranches = useChatBranches();
const chatCompaction = useChatCompaction();
const chatGroups = useChatGroups();
const chatTitle = useChatTitle();
const chatMetadata = useChatMetadata();
const chatLifecycle = useChatLifecycle();
const { getSortedImageModelIds, isImageMode: isChatImageMode } = useImageGeneration();
const props = defineProps<{
  chatId: ChatId,
  autoSendPrompt?: string,
  targetMessageId?: MessageId,
}>();

const emit = defineEmits<{
  (e: 'auto-sent'): void,
}>();

const chatId = computed(() => props.chatId);
const temporaryModelSave = useTemporaryModelSave({ chatId });
const temporaryModelSaveInProgress = computed(() => {
  const phase = temporaryModelSave.notice.value?.phase ?? temporaryModelSave.hiddenNotice.value?.phase;
  switch (phase) {
  case 'saving': case 'finalizing': return true;
  case 'offered': case 'saved': case 'failed': case undefined: return false;
  default: {
    const exhaustive: never = phase;
    throw new Error(String(exhaustive));
  }
  }
});
provideChatViewScope({ chatId });
const chatPaneState = useChatPaneState({
  chatId,
});
const chat = chatPaneState.chat;
const chatGroup = chatPaneState.chatGroup;
const activeMessages = chatPaneState.activeMessages;
const toolNames = computed(() => toolNamesByResultMessage({ messages: activeMessages.value }));
const { print } = usePrint();
const documentRoutePath = computed(() => `/chat/${idToRaw({ id: props.chatId })}`);
useTransformersJsDocumentTitle({
  routePath: documentRoutePath,
  visibility: computed(() => activeMessages.value.length > 0 && chatPaneState.resolvedSettings.value?.endpoint.type === 'transformers_js' ? 'visible' : 'hidden'),
});
const allMessages = chatPaneState.allMessages;
const resolvedSettings = chatPaneState.resolvedSettings;
const chatModels = useChatModels({ scope: chatId, endpoint: computed(() => resolvedSettings.value?.endpoint) });
const modelLaunch = useModelLaunchChat({ chat, resolved: computed(() => resolvedSettings.value ?? undefined) });
const localModelLaunch = useLocalModelLaunchChat({ chat, resolved: computed(() => resolvedSettings.value ?? undefined) });
const chatLocalModel = useChatLocalModel({ chatId: computed(() => props.chatId), binding: 'empty-chat' });
const chatModelSelection = useChatLocalModel({ chatId: computed(() => props.chatId), binding: 'chat' });
const deferredRepositoryModel = shallowRef<{ selection: ChatRepositoryModelSelection, isCurrent(): boolean }>();

function chooseDeferredRepositoryModel({ selection }: { selection: ChatRepositoryModelSelection }): void {
  if (chatModelSelection.maySend.value) {
    modelSelectionOrigin.value = 'selector';
    deferredRepositoryModel.value = {
      selection: { ...selection, destination: cloneDownloadDestination({ destination: selection.destination }) },
      isCurrent: storageService.captureSettingsStorage(),
    };
  }
}

function clearDeferredRepositoryModel(): void {
  deferredRepositoryModel.value = undefined;
}

const addedChatModels = shallowRef<readonly LocalModel[]>([]);

function chooseStoredSelectorModel({ model }: { model: LocalModel }): void {
  modelSelectionOrigin.value = 'selector';
  clearDeferredRepositoryModel();
  void chatModelSelection.useModel({ model });
}

async function prepareDeferredRepositoryModel(): Promise<boolean> {
  const pending = deferredRepositoryModel.value;
  if (pending === undefined || !pending.isCurrent() || !chatModelSelection.maySend.value) {
    return false;
  }
  const preparingChatId = props.chatId;
  let applied = false;
  await chatModelSelection.prepareRepositoryModel({
    selection: pending.selection,
    onApplied: () => {
      if (deferredRepositoryModel.value === pending && props.chatId === preparingChatId && pending.isCurrent()) {
        applied = true;
        clearDeferredRepositoryModel();
      }
    },
  });
  return applied && props.chatId === preparingChatId && pending.isCurrent();
}

const localModelInputExpansion = ref<'closed' | 'open'>('closed');
const localModelReselection = ref(false);
const chatLocalModelPreparing = computed(() => chatLocalModel.operation.value?.model !== undefined);
const showLocalModelPreparation = computed(() => chat.value?.root.items.length === 0 && localModelLaunch.visible.value && !localModelReselection.value && chatLocalModel.operation.value === undefined);
const hasModelPreparation = computed(() => modelLaunch.visible.value || showLocalModelPreparation.value || chatLocalModelPreparing.value);
const showLocalModelWelcome = computed(() => chat.value !== null && chat.value.root.items.length === 0 && !hasModelPreparation.value);
const showLocalModelInput = computed(() => showLocalModelWelcome.value && deferredRepositoryModel.value === undefined);
const localModelPreparation: LocalModelLaunchChatUi = {
  visible: chatLocalModelPreparing,
  model: computed(() => chatLocalModel.operation.value?.model),
  homeOriginId: computed(() => undefined),
  status: computed(() => {
    const phase = chatLocalModel.operation.value?.phase;
    switch (phase) {
    case 'error': return 'error';
    case undefined: case 'reading': case 'choosing': case 'downloading': case 'committing': case 'cancelling': return 'loading';
    default: {
      const exhaustive: never = phase;
      return exhaustive;
    }
    }
  }),
  progress: computed(() => undefined),
  errorDetails: computed(() => undefined),
  error: computed(() => {
    const error = chatLocalModel.operation.value?.error;
    switch (error) {
    case 'not-empty': return 'aborted';
    case undefined: case 'unavailable': case 'invalid-gguf': case 'duplicate-model': case 'missing-model': case 'storage-error':
    case 'runtime-error': case 'template-unsupported': case 'reasoning-unsupported': case 'context-full': case 'unsupported-input':
    case 'resident-model-limit': case 'busy': case 'aborted': case 'worker-failed': case 'audio-model-unsupported': case 'audio-reference-required': case 'audio-reference-invalid': case 'audio-output-empty': return error;
    default: {
      const exhaustive: never = error;
      return exhaustive;
    }
    }
  }),
  maySend: chatLocalModel.maySend,
  retry: chatLocalModel.retry,
  back: chatLocalModel.cancel,
  ...((__BUILD_MODE_IS_TEST__ && { TEST_ONLY: {} }) || {}),
};
watch(() => props.chatId, () => {
  localModelInputExpansion.value = 'closed';
  localModelReselection.value = false;
});
watch(chatLocalModel.operation, (operation, previous) => {
  if (operation !== undefined) {
    localModelInputExpansion.value = 'open';
  } else if (previous?.model !== undefined && localModelLaunch.model.value?.modelId === previous.model.modelId) {
    localModelReselection.value = false;
  }
});

function chooseModelFilesAgain(): void {
  localModelReselection.value = true;
  localModelInputExpansion.value = 'open';
}

const isModelPreparing = computed(() => {
  const phase = chatLocalModel.operation.value?.phase;
  if (phase === 'reading' || phase === 'downloading' || phase === 'committing' || phase === 'cancelling') {
    return true;
  }
  if (localModelLaunch.visible.value && localModelLaunch.status.value === 'loading') {
    return true;
  }
  if (!modelLaunch.visible.value) {
    return false;
  }
  const stage = modelLaunchPreparationStage({ state: modelLaunch });
  return stage === 'download' || stage === 'loading';
});
const welcomeSuggestionsVisibility = computed(() => chatLocalModel.operation.value !== undefined || hasModelPreparation.value && (!modelLaunch.maySend.value || !localModelLaunch.maySend.value)
  ? 'hidden' : modelLaunch.composerVisibility.value);
const modelRecovery = useMissingLlamaCppBrowserModel({
  chat,
  resolved: computed(() => resolvedSettings.value ?? undefined),
  enabled: computed(() => !hasModelPreparation.value && chatLocalModel.operation.value === undefined || (chat.value?.root.items.length ?? 0) > 0),
});
const firefoxWebGpuWarning = useFirefoxWebGpuWarning({
  enabled: computed(() => chat.value !== null && activeMessages.value.length === 0
    && resolvedSettings.value?.endpoint.type === 'llama_cpp_browser'),
});
const inheritedSettings = chatPaneState.inheritedSettings;
const availableChatGroups = chatPaneState.chatGroups;
const availableModelIds = chatModels.availableModelIds;
const fetchingModelIds = chatModels.fetchingModelIds;
const titleDialogModelIds = ref<string[]>([]);
const isFetchingTitleDialogModelIds = ref(false);
const isProcessing = computed(() => isChatProcessing({ chatId: props.chatId }));
const {
  chatFlow,
  isThinkingActive,
  isWaitingResponse,
} = useChatDisplayFlow({
  chat,
  getToolCallDrafts: useToolCallDrafts().getToolCallDrafts,
  isProcessing: ({ chatId }) => isChatProcessing({ chatId }),
});
const editingMessageIds = ref(new Set<MessageId>());
watch(() => props.chatId, () => editingMessageIds.value.clear());

function updateEditingMessage({ chatId, messageId, active }: { chatId: ChatId, messageId: MessageId, active: boolean }) {
  if (chatId === props.chatId) {
    if (active) {
      editingMessageIds.value.add(messageId);
    } else {
      editingMessageIds.value.delete(messageId);
    }
  }
}

function isEditingFlowMessage({ item }: { item: ChatFlowItem }): boolean {
  return item.type === 'message' && editingMessageIds.value.has(item.node.id);
}

function isVisibleFlowPart({ item }: { item: ChatFlowItem }): boolean {
  return item.type !== 'message' || item.isLastInNode || !isEditingFlowMessage({ item });
}

const visibleProcessSequences = computed(() => {
  const sequences = new Map<string, { items: ChatFlowItem[], stats: Extract<ChatFlowItem, { type: 'process_sequence' }>['stats'], onlyEditor: boolean }>();
  for (const item of chatFlow.value) {
    switch (item.type) {
    case 'process_sequence': {
      const readOnly = item.items.filter(part => !isEditingFlowMessage({ item: part }));
      const items = item.items.filter(part => isVisibleFlowPart({ item: part }));
      sequences.set(item.id, {
        items,
        stats: readOnly.length === item.items.length ? item.stats : calculateProcessSequenceStats({ items: readOnly }),
        onlyEditor: items.length > 0 && readOnly.length === 0,
      });
      break;
    }
    case 'message':
    case 'tool_group': break;
    default: throw new Error(String(item satisfies never));
    }
  }
  return sequences;
});
const contextCompactProgress = computed<ContextCompactProgress>(() => getChatContextCompactProgress({ chatId: props.chatId }));
const activeApprovalRequest = computed(() => approval.getActiveApprovalRequest({ chatId: props.chatId }).value);
const activeChoiceRequest = computed(() => choices.getActiveChoiceRequest({ chatId: props.chatId }).value);
const isGeneratingTitle = computed(() => isChatGeneratingTitle({ chatId: props.chatId }));
const showChatInspector = ref(false);
const showContextUsage = ref(false);
const contextUsageOpener = shallowRef<HTMLElement>();
const contextUsagePresentation = computed(() => chat.value ? contextUsageState.presentation({ chat: chat.value }) : undefined);
const displayedContextUsage = computed(() => {
  const presentation = contextUsagePresentation.value;
  switch (presentation?.status) {
  case 'recorded': return presentation.contextUsage;
  case 'pending': return presentation.previousMeasurement?.contextUsage;
  case 'interrupted': case 'unavailable': case undefined: return undefined;
  default: {
    const exhaustive: never = presentation;
    throw new Error(`Unhandled context usage presentation: ${exhaustive}`);
  }
  }
});
const contextUsagePercentFormat = computed(() => new Intl.NumberFormat(currentLocale.value, { style: 'percent', maximumFractionDigits: 1 }));
const contextUsageMenuPercent = computed(() => {
  const usage = displayedContextUsage.value;
  return usage === undefined ? undefined : contextUsagePercentFormat.value.format(usage.inputContextSlots / usage.contextCapacityTokens);
});
const contextUsageAllocation = computed(() => showContextUsage.value ? displayedContextUsage.value?.modelAllocation : undefined);
const { snapshots: contextUsageMemory } = useBrowserInferenceMemory({
  controls: { llamaCppBrowser: llamaCppBrowserResources },
  enabled: computed(() => contextUsageAllocation.value !== undefined),
});
const contextUsageKvCache = computed(() => {
  const id = contextUsageAllocation.value;
  if (id === undefined) {
    return undefined;
  }
  const capacity = contextUsageMemory.llamaCppBrowser?.allocations?.find(({ runtimeId, allocationId }) =>
    runtimeId === id.runtimeId && allocationId === id.allocationId)?.webGpu;
  switch (capacity?.status) {
  case 'measured': case 'partial':
    return capacity.kvCacheBytes === undefined ? undefined : { bytes: BigInt(capacity.kvCacheBytes), status: capacity.status };
  case 'not_used': case 'unsupported': case 'unavailable': case undefined: return undefined;
  default: {
    const exhaustive: never = capacity;
    throw new Error(`Unhandled WebGPU capacity: ${exhaustive}`);
  }
  }
});

function openContextUsage({ opener }: { opener: HTMLElement | undefined }): void {
  contextUsageOpener.value = opener;
  showContextUsage.value = true;
}

watch(() => props.chatId, () => {
  showChatInspector.value = false;
  showContextUsage.value = false;
});
const { generationMetrics } = useGenerationMetrics({ chat, chatFlow });

const chatIdentityKey = computed(() => {
  const chatId = props.chatId;
  const leafId = chat.value?.currentLeafId ?? 'no-leaf';
  return `${idToRaw({ id: chatId })}:${leafId === 'no-leaf' ? leafId : idToRaw({ id: leafId })}`;
});

const chatAreaSession = useChatPaneSession({
  chatIdentityKey,
});
const {
  showCompactSettings,
  showNeuralSyncEffect,
  outlineVisibility,
  initialOutlineMessageId,
  openCompactSettings,
  closeCompactSettings,
  closeOutline,
  playNeuralSyncEffect,
} = chatAreaSession;

const availableImageModelIds = computed(() => {
  return getSortedImageModelIds({ availableModelIds: availableModelIds.value });
});

const chatAreaNaidanSysfsAccessScope = computed(() => {
  return getNaidanSysfsAccessScope({ chatId: props.chatId });
});

const contextCompactPromptMode = computed<ContextCompactPromptMode>(() => {
  const accessScope = chatAreaNaidanSysfsAccessScope.value;
  switch (accessScope) {
  case 'none':
    return 'without_message_ids';
  case 'current_chat_only':
  case 'current_chat_with_chat_group':
  case 'main_chats':
    return 'with_message_ids';
  default: {
    const _ex: never = accessScope;
    throw new Error(`Unhandled naidan sysfs access scope: ${_ex}`);
  }
  }
});

const initialContextCompactInstruction = computed(() => {
  return createCompactInstruction({
    promptMode: contextCompactPromptMode.value,
  });
});

const { setActiveFocusArea } = useLayout();
type ChatInputVisibility = 'submerged' | 'peeking' | 'active';
type ScrollForce = 'force' | 'if-near-bottom';
const inputVisibility = ref<ChatInputVisibility>('active');
const hasChatHistory = computed(() => (chat.value?.root.items.length ?? 0) > 0);
const recoveryExpansion = ref<'closed' | 'open'>('closed');
const recoveryVisited = ref(false);
const modelSelectionOrigin = ref<'inline' | 'selector'>('selector');

function setRecoveryExpansion({ expansion }: { expansion: 'closed' | 'open' }): void {
  recoveryExpansion.value = expansion;
  switch (expansion) {
  case 'open':
    recoveryVisited.value = true;
    modelSelectionOrigin.value = 'inline';
    break;
  case 'closed': break;
  default: {
    const exhaustive: never = expansion;
    throw new Error(String(exhaustive));
  }
  }
}

const chatModelNotice = computed<ChatModelRecoveryNotice | undefined>(() => {
  const resolved = resolvedSettings.value;
  if (!hasChatHistory.value || resolved === null || resolved === undefined) {
    return undefined;
  }
  const connection = (() => {
    const type = resolved.endpoint.type;
    switch (type) {
    case 'llama_cpp_browser': case 'transformers_js': case 'browser_provided_lm': return 'browser' as const;
    case 'openai': case 'ollama': case 'naidan_rpc': case 'unsupported_experimental_endpoint': return 'server' as const;
    default: {
      const exhaustive: never = type;
      return exhaustive;
    }
    }
  })();
  if (!isConfiguredEndpoint({ endpoint: resolved.endpoint }) || !resolved.modelId) {
    return { reason: 'unconfigured', connection, modelId: resolved.modelId };
  }
  if (connection === 'browser' && modelRecovery.visible.value) {
    switch (modelRecovery.availability.value) {
    case 'missing': return { reason: 'missing-files', connection, modelId: resolved.modelId };
    case 'unreadable': return { reason: 'unreadable', connection, modelId: resolved.modelId };
    case 'inactive': case 'checking': case 'available': return undefined;
    default: {
      const exhaustive: never = modelRecovery.availability.value;
      return exhaustive;
    }
    }
  }
  // Remote model lists are neither an availability probe nor a prerequisite
  // for sending. Ordinary chat rendering must not initiate external requests.
  return undefined;
});
const historyModelPreparation = computed(() => chatLocalModelPreparing.value ? localModelPreparation : localModelLaunch.visible.value && localModelLaunch.status.value !== 'ready' ? localModelLaunch : undefined);
const historyModelPreparationVisible = computed(() => (hasChatHistory.value
  && (historyModelPreparation.value !== undefined || chatModelSelection.operation.value?.downloadJobId !== undefined)
  || deferredRepositoryModel.value !== undefined && chatModelSelection.operation.value !== undefined)
  && appEntry.modelSelection.value === undefined && activeApprovalRequest.value === undefined && activeChoiceRequest.value === undefined);
const historyModelRecoveryVisible = computed(() => hasChatHistory.value && (chatModelNotice.value !== undefined || chatModelSelection.operation.value !== undefined || recoveryExpansion.value === 'open'));
const recoveryPresentation = computed(() => historyModelPreparationVisible.value || appEntry.modelSelection.value !== undefined || activeApprovalRequest.value !== undefined || activeChoiceRequest.value !== undefined ? 'suppressed' as const : 'visible' as const);
const modelControlsOutsideComposer = computed(() => inputVisibility.value === 'submerged' || modelLaunch.composerVisibility.value === 'hidden');
const modelRecoveryOutsideComposer = computed(() => historyModelRecoveryVisible.value && modelControlsOutsideComposer.value);
const isAnimatingHeight = ref(false);
const isDragging = ref(false);

function handleDragOver({ event }: { event: DragEvent }) {
  event.preventDefault();
  isDragging.value = !chatInputRef.value?.isModelFileImportOpen();
}

function handleDragLeave({ event }: { event: DragEvent }) {
  // Only set to false if we are leaving the main container
  const rect = (event.currentTarget as HTMLElement).getBoundingClientRect();
  if (
    event.clientX <= rect.left ||
    event.clientX >= rect.right ||
    event.clientY <= rect.top ||
    event.clientY >= rect.bottom
  ) {
    isDragging.value = false;
  }
}

async function handleDrop({ event }: { event: DragEvent }) {
  event.preventDefault();
  isDragging.value = false;

  if (!chatInputRef.value?.isModelFileImportOpen() && event.dataTransfer?.items) {
    // Pass DataTransferItem[] to processDropItems which handles files AND directories.
    // Items must be collected here (synchronously) before any await, as the DataTransfer
    // object is cleared when control returns to the browser event loop.
    await chatInputRef.value?.processDropItems({ items: Array.from(event.dataTransfer.items) });
  }
}

const container = ref<HTMLElement | null>(null);

const {
  settings,
  save: saveSettings,
  setFakeLmDebugModeStatus,
} = useSettings();
watch([() => props.chatId, () => settings.value.storageType], clearDeferredRepositoryModel, { flush: 'sync' });
watch(() => resolvedSettings.value?.endpoint.type, endpointType => {
  if (endpointType !== 'llama_cpp_browser' && deferredRepositoryModel.value !== undefined) {
    clearDeferredRepositoryModel();
    void chatModelSelection.cancel();
  }
}, { flush: 'sync' });

watch([() => props.chatId, () => settings.value.storageType], () => {
  recoveryExpansion.value = 'closed';
  recoveryVisited.value = false;
  modelSelectionOrigin.value = 'selector';
});
const router = useRouter();
const appEntry = useAppEntry();

const isChatStreaming = computed(() => {
  return chat.value ? isProcessing.value : false;
});

// The index of the single flow item that should display the GeneratingIndicator.
// Only the very last item during streaming gets the indicator — never more than one.
const generatingIndicatorIndex = computed(() => {
  if (!isChatStreaming.value) {
    return -1;
  }
  return chatFlow.value.length - 1;
});

const chatInputRef = ref<InstanceType<typeof ChatInput> | null>(null);
const recoveryComposerHost = ref<HTMLElement>();
const recoveryFallbackHost = ref<HTMLElement>();
const recoveryOverlayRoot = ref<HTMLElement>();
const recoveryPlacement = computed(() => ({
  overlayRoot: recoveryOverlayRoot.value ?? undefined,
  anchorHost: (modelRecoveryOutsideComposer.value ? recoveryFallbackHost.value : recoveryComposerHost.value) ?? undefined,
  anchorViewport: (modelRecoveryOutsideComposer.value ? recoveryFallbackHost.value : chatInputRef.value?.aboveInputElement) ?? undefined,
  anchorClip: (modelRecoveryOutsideComposer.value ? recoveryFallbackHost.value : chatInputRef.value?.rootElement) ?? undefined,
  messageViewport: container.value ?? undefined,
}));
const composerLayout = useChatComposerLayout({
  composer: computed(() => chatInputRef.value?.rootElement),
  editor: computed(() => chatInputRef.value?.textareaElement),
  viewport: container,
  visibility: inputVisibility,
  display: modelLaunch.composerVisibility,
});

const showChatSettings = ref(false);
const chatGroupSettingsPanel = ref<InstanceType<typeof ChatGroupSettingsPanel>>();
const settingsChatGroupId = ref<ChatGroupId>();
watch([() => chat.value?.id, () => chatGroup.value?.id], () => {
  settingsChatGroupId.value = undefined;
}, { flush: 'sync' });
const showHistoryModal = ref(false);
const showTitleDialog = ref(false);
const generatedTitleHistory = ref<string[]>([]);

function getCurrentViewportMessageId() {
  const scrollContainer = container.value;
  if (!scrollContainer) {
    return undefined;
  }

  const containerRect = scrollContainer.getBoundingClientRect();
  const targetY = containerRect.top + Math.min(120, containerRect.height * 0.25);
  const messageElements = Array.from(scrollContainer.querySelectorAll('[id^="message-"]'));

  let closest: { id: MessageId, distance: number } | undefined;
  for (const element of messageElements) {
    if (!(element instanceof HTMLElement)) {
      continue;
    }
    const rect = element.getBoundingClientRect();
    if (rect.bottom < containerRect.top || rect.top > containerRect.bottom) {
      continue;
    }

    const distance = Math.abs(rect.top - targetY);
    if (!closest || distance < closest.distance) {
      closest = {
        id: toMessageId({ raw: element.id.replace(/^message-/, '') }),
        distance,
      };
    }
  }

  return closest?.id;
}

function toggleOutline() {
  chatAreaSession.toggleOutline({
    getCurrentViewportMessageId: () => getCurrentViewportMessageId(),
  });
}

function jumpToOutlineMessage({ messageId }: { messageId: MessageId }) {
  jumpToMessage({ messageId });
  closeOutline();
}

function clearTargetMessageQuery() {
  const currentQuery = router.currentRoute?.value?.query ?? {};
  if (!currentQuery['message-id']) {
    return;
  }

  const query = { ...currentQuery };
  delete query['message-id'];
  router.replace({ query });
}

async function handleMoveToGroup({ groupId }: { groupId: ChatGroupId | null }) {
  const chatValue = chat.value;
  if (!chatValue) {
    return;
  }
  await chatGroups.moveChatToGroup({
    chatId: chatValue.id,
    chatGroupId: groupId ?? undefined,
  });
}

async function handleDeleteChat() {
  const chatValue = chat.value;
  if (!chatValue) {
    return;
  }
  const redirectAfterDelete = chatValue.groupId
    ? `/chat-group/${idToRaw({ id: chatValue.groupId })}`
    : '/';
  await chatLifecycle.deleteChat({
    id: chatValue.id,
    injectAddToast: undefined,
  });
  await router.push(redirectAfterDelete);
}

async function handleSaveTitle({ title }: { title: string }) {
  const chatValue = chat.value;
  if (!chatValue) {
    return;
  }
  await chatMetadata.rename({
    chatId: chatValue.id,
    title,
  });
}

async function handleGenerateTitle({ modelId }: { modelId: string | undefined }) {
  const chatValue = chat.value;
  if (!chatValue) {
    return;
  }
  const chatId = chatValue.id;
  const chatGroupId = chatValue.groupId ?? undefined;
  const titleBeforeGeneration = chatValue.title?.trim();
  await updateActiveTitleModel({
    source: activeTitleModelSource.value,
    chatId,
    chatGroupId,
    modelId,
  });
  const generatedTitle = await chatTitle.generateTitle({
    chatId,
    signal: undefined,
    titleModelIdOverride: modelId,
  });
  if (!generatedTitle) {
    return;
  }
  const nextHistory = titleBeforeGeneration
    ? [generatedTitle, titleBeforeGeneration, ...generatedTitleHistory.value]
    : [generatedTitle, ...generatedTitleHistory.value];
  generatedTitleHistory.value = Array.from(new Set(nextHistory));
}

function handleAbortTitleGeneration() {
  const chatValue = chat.value;
  if (!chatValue) {
    return;
  }
  chatTitle.abortTitleGeneration({
    chatId: chatValue.id,
  });
}

async function exportChat() {
  const snapshot = chat.value;
  const flow = chatFlow.value;
  if (!snapshot || !flow) {
    return;
  }

  const newChatTitle = await ensureStrings.SHARED__new_chat();
  const userLabel = await ensureStrings.ChatPane__user();
  const aiLabel = await ensureStrings.ChatPane__ai();
  const systemLabel = await ensureStrings.ChatPane__system();
  const toolLabel = await ensureStrings.ChatPane__tool();
  const thoughtLabel = await ensureStrings.ChatPane__thought();
  const toolExecutionsLabel = await ensureStrings.ChatPane__tool_executions();
  const binaryObjectMissing = await ensureStrings.ChatPane__binary_object_missing();
  const binaryErrorDetailMissing = await ensureStrings.ChatPane__binary_error_detail_missing();
  const toolStillExecuting = await ensureStrings.ChatPane__tool_still_executing();
  const argumentsLabel = await ensureStrings.ChatPane__arguments();
  const resultLabel = await ensureStrings.ChatPane__result();
  const processSequenceLabel = await ensureStrings.ChatPane__process_sequence();
  try {
    await downloadStream({
      filename: `${snapshot.title || 'new_chat'}.txt`,
      size: undefined,
      signal: undefined,
      openStream: async () => createTextExportStream({
        produce: async ({ write }) => {
          await write({ text: `# ${snapshot.title || newChatTitle}\n\n` });

          const processFlowItems = async ({ items }: { items: ChatFlowItem[] }) => {
            for (const item of items) {
              const itemType = item.type;
              switch (itemType) {
              case 'message': {
              // Generating tool arguments are presentation-only and must not enter exports.
                if (item.toolCallDrafts?.length) {
                  continue;
                }
                const msg = item.node;
                const role = (() => {
                  const r = msg.role;
                  switch (r) {
                  case 'user': return userLabel;
                  case 'assistant': return aiLabel;
                  case 'system': return systemLabel;
                  case 'tool': return toolLabel;
                  default: {
                    const _ex: never = r;
                    return (_ex as string);
                  }
                  }
                })();
                const prefix = (() => {
                  const mode = item.mode;
                  switch (mode) {
                  case 'thinking': return `[${thoughtLabel}]: `;
                  case 'content':
                  case 'tool_calls':
                  case 'waiting':
                    return '';
                  default: {
                    const _ex: never = mode;
                    return _ex;
                  }
                  }
                })();
                await write({ text: `## ${role}:\n${prefix}` });
                await write({ text: item.partContent ?? getDisplayedMessageText({ message: msg }) });
                await write({ text: '\n\n' });
                break;
              }
              case 'tool_group': {
                await write({ text: `## ${toolExecutionsLabel}:\n` });
                for (const tc of item.toolCalls) {
                  let resultStr: string | Blob = '';
                  let errorPrefix = '';
                  const status = tc.result.status;
                  switch (status) {
                  case 'success': {
                    const contentType = tc.result.content.type;
                    switch (contentType) {
                    case 'text':
                      resultStr = tc.result.content.text;
                      break;
                    case 'binary_object': {
                      const blob = await storageService.getFile({ binaryObjectId: tc.result.content.id });
                      resultStr = blob ?? binaryObjectMissing;
                      break;
                    }
                    default: {
                      const _ex: never = contentType;
                      resultStr = `[Unknown content type: ${_ex}]`;
                    }
                    }
                    break;
                  }
                  case 'error': {
                    const messageType = tc.result.error.message.type;
                    switch (messageType) {
                    case 'text':
                      resultStr = tc.result.error.message.text;
                      break;
                    case 'binary_object': {
                      const blob = await storageService.getFile({ binaryObjectId: tc.result.error.message.id });
                      resultStr = blob ?? binaryErrorDetailMissing;
                      errorPrefix = `Error [${tc.result.error.code}]: `;
                      break;
                    }
                    default: {
                      const _ex: never = messageType;
                      resultStr = `[Unknown error message type: ${_ex}]`;
                    }
                    }
                    break;
                  }
                  case 'executing':
                    resultStr = toolStillExecuting;
                    break;
                  default: {
                    const _ex: never = status;
                    resultStr = `[Unknown status: ${_ex}]`;
                  }
                  }
                  await write({ text: `### ${tc.call.function.name}\n${argumentsLabel}: ` });
                  await write({ text: tc.call.function.arguments });
                  await write({ text: `\n${resultLabel}: ${errorPrefix}` });
                  await write({ text: resultStr });
                  await write({ text: '\n\n' });
                }
                break;
              }
              case 'process_sequence': {
                const summaryParts: string[] = [];
                if (item.stats.thinkingSteps > 0) {
                  summaryParts.push(await ensureStrings.AssistantProcessSequence__thinking_steps({ count: item.stats.thinkingSteps }));
                }
                if (item.stats.toolCallCount > 0) {
                  summaryParts.push(await ensureStrings.AssistantProcessSequence__tool_executions({ count: item.stats.toolCallCount }));
                }
                if (item.stats.toolNames.length > 0) {
                  const displayedToolNames = item.stats.toolNames.slice(0, 2);
                  let toolSummary = await ensureStrings.AssistantProcessSequence__used_tools({ toolNames: displayedToolNames.join(', ') });
                  if (item.stats.toolNames.length > displayedToolNames.length) {
                    toolSummary += ` ${await ensureStrings.AssistantProcessSequence__and_more({ count: item.stats.toolNames.length - displayedToolNames.length })}`;
                  }
                  summaryParts.push(toolSummary);
                }
                const summary = summaryParts.length > 0
                  ? summaryParts.join(' • ')
                  : await ensureStrings.AssistantProcessSequence__process_details();
                await write({ text: `## ${processSequenceLabel}: ${summary}\n` });
                await processFlowItems({ items: item.items });
                break;
              }
              default: {
                const _ex: never = itemType;
                console.warn(`Unhandled ChatFlowItem type: ${_ex}`);
              }
              }
            }
          };

          await processFlowItems({ items: flow });
        },
      }),
    });
  } catch (error) {
    addToast({ message: error instanceof Error ? error.message : String(error), duration: 5000 });
  }
}

async function shareAsURL() {
  if (!chat.value) {
    return;
  }

  try {
    const { generateChatShareURL } = await chatUrlShareModuleLoader.load();
    const url = await generateChatShareURL({ chatId: chat.value.id });
    await navigator.clipboard.writeText(url);
    addToast({
      message: await ensureStrings.ChatPane__share_url_copied_to_clipboard(),
      duration: 3000,
    });
  } catch (err) {
    addToast({
      message: await ensureStrings.ChatPane__failed_to_generate_share_url({ errorMessage: err instanceof Error ? err.message : String(err) }),
      duration: 5000,
    });
  }
}

async function openChatFileExplorer() {
  if (!chat.value) {
    return;
  }

  const { buildWorkerMountsForChat } = await loadChatWorkerMountsModule();
  const mounts = await buildWorkerMountsForChat({
    chatMounts: chat.value.mounts ?? [],
    chatGroupMounts: chatGroup.value?.mounts,
    chatId: chat.value.id,
    chatGroupId: chat.value.groupId ?? undefined,
    naidanSysfsAccessScope: chatAreaNaidanSysfsAccessScope.value,
  });
  const fileSystemName = await ensureStrings.fileExplorer__chat_file_system();

  openFileExplorer({
    options: {
      kind: 'wesh-mounts',
      title: fileSystemName,
      rootName: fileSystemName,
      mounts,
      initialPath: undefined,
    },
  });
}

async function handlePrint(): Promise<void> {
  if (chat.value) {
    print({
      title: chat.value.title || await ensureStrings.ChatPane__chat(),
      mode: 'chat',
    });
  }
}

function scrollToBottom({ scrollForce, behavior }: { scrollForce: ScrollForce, behavior: ScrollBehavior }) {
  if (container.value) {
    const { scrollTop, scrollHeight, clientHeight } = container.value;
    // Only auto-scroll if forced (new message) or already near the bottom
    if (scrollForce === 'force' || scrollHeight - scrollTop - clientHeight < 150) {
      container.value.scrollTo({ top: scrollHeight, behavior });
    }
  }
}

async function waitForPaint({ frames }: { frames: number }) {
  if (typeof window === 'undefined') {
    return;
  }
  for (let index = 0; index < frames; index++) {
    await new Promise<void>((resolve) => {
      window.requestAnimationFrame(() => resolve());
    });
  }
}

async function scrollAnchorToTop({ target, behavior, offset }: { target: ChatPaneScrollTarget, behavior: ScrollBehavior, offset: number }) {
  if (!container.value) {
    return false;
  }

  let el: HTMLElement | null = null;
  for (let i = 0; i < 5; i++) {
    await nextTick();
    el = container.value.querySelector(`#${target.anchorId}`) as HTMLElement | null;
    if (el) {
      break;
    }
  }

  if (!(el instanceof HTMLElement)) {
    return false;
  }

  scrollIntoViewSafe({
    container: container.value,
    element: el,
    behavior,
    block: 'start',
    offset,
  });
  return true;
}

async function scrollUserTurnToTop({ userTurnId, response, behavior }: { userTurnId: MessageId, response: ChatPaneScrollTarget, behavior: ScrollBehavior }) {
  const anchorId = `message-${idToRaw({ id: userTurnId })}`;
  // Preserve the normal top alignment for short turns. For a long prompt,
  // include the first preparation row above the floating composer in this
  // same scroll. Later progress updates must never pull a reader back down.
  const viewport = container.value;
  const reply = (() => {
    switch (response.kind) {
    case 'message': return viewport?.querySelector(`#${response.anchorId}`);
    case 'process_sequence': case 'tool_group': return undefined;
    default: return response satisfies never;
    }
  })();
  let offset = 0;
  const preparation = reply?.querySelector('[data-chat-preparation]');
  if (viewport && preparation) {
    const prompt = viewport.querySelector(`#${anchorId}`);
    const visibleHeight = viewport.clientHeight - composerLayout.bottomPaddingPx.value;
    if (prompt && visibleHeight > 0) {
      const height = preparation.getBoundingClientRect().bottom - prompt.getBoundingClientRect().top;
      offset = Math.min(0, visibleHeight - height);
    }
  }
  return scrollAnchorToTop({
    target: { kind: 'message', anchorId, messageId: userTurnId },
    behavior,
    offset,
  });
}

async function scrollInitialOpenTarget({ target }: { target: ChatPaneInitialOpenTarget }) {
  switch (target.kind) {
  case 'bottom':
    scrollToBottom({ scrollForce: 'force', behavior: 'instant' });
    return;
  case 'message':
  case 'process_sequence':
  case 'tool_group': {
    const didScroll = await scrollAnchorToTop({ target, behavior: 'instant', offset: 50 });
    if (!didScroll) {
      scrollToBottom({ scrollForce: 'force', behavior: 'instant' });
    }
    return;
  }
  default: {
    const _ex: never = target;
    throw new Error(`Unhandled initial scroll target: ${_ex}`);
  }
  }
}

function jumpToMessage({ messageId }: { messageId: MessageId }): boolean {
  if (!container.value) {
    return false;
  }
  const el = container.value.querySelector(`#message-${idToRaw({ id: messageId })}`);
  if (el instanceof HTMLElement) {
    scrollIntoViewSafe({
      container: container.value,
      element: el,
      behavior: 'smooth',
      block: 'center',
    });
    el.classList.add(tw('bg-blue-50/50'), tw('dark:bg-blue-900/20'));
    setTimeout(() => {
      el.classList.remove(tw('bg-blue-50/50'), tw('dark:bg-blue-900/20'));
    }, 2000);
    return true;
  }
  return false;
}

const lastJumpedTargetMessageKey = ref<string | undefined>(undefined);

watch(
  () => {
    const flowKey = chatFlow.value.map((item) => {
      switch (item.type) {
      case 'message':
        return `${idToRaw({ id: item.node.id })}:${item.mode}`;
      case 'process_sequence':
        return `${item.id}:${item.items.length}`;
      case 'tool_group':
        return item.id;
      default: {
        const _ex: never = item;
        return _ex;
      }
      }
    }).join('|');
    return {
      messageId: props.targetMessageId,
      chatId: props.chatId,
      leafId: chat.value?.currentLeafId,
      flowKey,
    };
  },
  async ({ messageId, chatId, leafId, flowKey }) => {
    if (!messageId) {
      lastJumpedTargetMessageKey.value = undefined;
      return;
    }
    const targetKey = `${chatId === undefined ? '' : idToRaw({ id: chatId })}:${leafId === undefined ? '' : idToRaw({ id: leafId })}:${idToRaw({ id: messageId })}:${flowKey}`;
    if (lastJumpedTargetMessageKey.value === targetKey) {
      return;
    }

    await nextTick();
    await waitForPaint({ frames: 1 });
    if (jumpToMessage({ messageId })) {
      lastJumpedTargetMessageKey.value = targetKey;
    }
  },
  { flush: 'post', immediate: true },
);

// Expose for testing and current chat pane forwarding.
defineExpose({
  scrollToBottom,
  container,
  ...((__BUILD_MODE_IS_TEST__ && {
    TEST_ONLY: {
      // Export internal state and logic used only for testing here. Do not reference these in production logic.
      inputVisibility,
    },
  }) || {}),
});

const canGenerateImage = computed(() => {
  const type = resolvedSettings.value?.endpoint.type;
  if (!type) {
    return false;
  }

  const isOllama = (() => {
    switch (type) {
    case 'ollama':
      return true;
    case 'naidan_rpc':
    case 'openai':
    case 'transformers_js':
    case 'llama_cpp_browser':
    case 'browser_provided_lm':
    case 'unsupported_experimental_endpoint':
      return false;
    default: {
      const _ex: never = type;
      throw new Error(`Unhandled endpoint type: ${_ex}`);
    }
    }
  })();

  if (!isOllama) {
    return false;
  }
  return availableImageModelIds.value.length > 0;
});
const hasImageModel = computed(() => availableImageModelIds.value.length > 0);

const resolvedEndpointType = computed(() => {
  const endpoint = resolvedSettings.value?.endpoint;
  return endpoint === undefined ? undefined : getSupportedEndpointType({ endpoint });
});

const isChatSubmissionEnabled = computed(() => {
  if (!chatLocalModel.maySend.value) {
    return false;
  }
  if (!modelLaunch.maySend.value || !localModelLaunch.maySend.value || !modelRecovery.maySend.value) {
    return false;
  }
  const endpoint = resolvedSettings.value?.endpoint;
  const type = resolvedEndpointType.value;
  if (endpoint === undefined || type === undefined || !isConfiguredEndpoint({ endpoint })) {
    return false;
  }

  // Selection and submission must follow the same distribution policy, even
  // when the effective endpoint comes from saved settings or a chat override.
  const buildAvailability = getEndpointBuildAvailability({ type });
  switch (buildAvailability) {
  case 'unavailable-in-standalone':
    return false;
  case 'available':
    break;
  default: {
    const _ex: never = buildAvailability;
    throw new Error(`Unhandled endpoint build availability: ${_ex}`);
  }
  }

  switch (type) {
  case 'naidan_rpc':
  case 'openai':
  case 'ollama':
  case 'transformers_js':
  case 'llama_cpp_browser':
    return true;
  case 'browser_provided_lm':
    return promptApiRuntimeState.value.status === 'ready';
  default: {
    const _ex: never = type;
    throw new Error(`Unhandled endpoint type: ${_ex}`);
  }
  }
});

const chatTextSubmissionAction = computed<ChatTextSubmissionAction>(() => {
  if (!chatLocalModel.maySend.value) {
    return 'blocked';
  }
  if (deferredRepositoryModel.value !== undefined) {
    return modelLaunch.runtimeUnavailable.value ? 'blocked' : 'send';
  }
  const resolved = resolvedSettings.value;
  const type = resolvedEndpointType.value;
  if (!resolved) {
    return 'blocked';
  }
  if (!isConfiguredEndpoint({ endpoint: resolved.endpoint }) || !resolved.modelId) {
    return 'select-model';
  }
  const availability = modelRecovery.availability.value;
  switch (availability) {
  case 'missing': return 'select-model';
  case 'inactive': case 'checking': case 'unreadable': case 'available': break;
  default: {
    const exhaustive: never = availability;
    return exhaustive;
  }
  }
  if (type === undefined || !modelLaunch.maySend.value || !localModelLaunch.maySend.value || !modelRecovery.maySend.value) {
    return 'blocked';
  }
  const buildAvailability = getEndpointBuildAvailability({ type });
  switch (buildAvailability) {
  case 'unavailable-in-standalone':
    return 'blocked';
  case 'available':
    break;
  default: {
    const _ex: never = buildAvailability;
    throw new Error(`Unhandled endpoint build availability: ${_ex}`);
  }
  }
  if (type === 'browser_provided_lm' && promptApiRuntimeState.value.status !== 'ready') {
    return 'blocked';
  }

  return resolveChatTextSubmissionAction({ endpoint: resolved.endpoint, modelId: resolved.modelId, canSubmit: isChatSubmissionEnabled.value });
});

async function cancelChatModelPreparation(): Promise<void> {
  clearDeferredRepositoryModel();
  const targetChatId = props.chatId;
  const isStorageCurrent = storageService.captureModelLaunchStorage();
  chatModelSelection.pauseDownload();
  await chatModelSelection.cancel();
  if (isStorageCurrent()) {
    await suspendLocalModelLaunchPreparation({ chatId: targetChatId });
  }
}

async function chooseAnotherChatModel(): Promise<void> {
  const targetChatId = props.chatId;
  const isStorageCurrent = storageService.captureModelLaunchStorage();
  const origin = modelSelectionOrigin.value;
  await cancelChatModelPreparation();
  if (props.chatId === targetChatId && isStorageCurrent()) {
    switch (origin) {
    case 'inline': setRecoveryExpansion({ expansion: 'open' });
      break;
    case 'selector': chatInputRef.value?.openModelSelector();
      break;
    default: {
      const exhaustive: never = origin;
      throw new Error(String(exhaustive));
    }
    }
  }
}

const enabledToolNames = computed(() => {
  const chatValue = chat.value;
  if (chatValue === null) {
    return [];
  }
  const toolConfigs = resolveToolConfigsForChat({
    globalToolConfigs: settings.value.experimental?.toolConfigs,
    chatGroupToolConfigs: chatGroup.value?.toolConfigs,
    chatToolConfigs: chatValue.toolConfigs,
  });
  return lmToolNamesFromToolConfigs({ toolConfigs });
});

const shouldPrepareWeshMountRuntime = computed(() => {
  const chatValue = chat.value;
  if (chatValue === null) {
    return false;
  }
  if (enabledToolNames.value.includes('shell_execute')) {
    return true;
  }
  const storageType = settings.value.storageType;
  // This is a performance-only decision. Incomplete settings must skip the
  // optional prefetch instead of affecting application correctness.
  if (storageType !== undefined && shouldIncludeWritableTmpMount({ storageType })) {
    return true;
  }
  if ((settings.value.mounts?.length ?? 0) > 0 || (chatGroup.value?.mounts?.length ?? 0) > 0 || (chatValue.mounts?.length ?? 0) > 0) {
    return true;
  }
  return getNaidanSysfsAccessScope({ chatId: chatValue.id }) !== 'none';
});

// Performance-only watcher: this does not maintain application correctness.
// It only prefetches the selected provider and enabled feature modules during
// idle time to reduce the latency of the first related action.
watch(
  () => ({
    endpointType: resolvedEndpointType.value,
    enabledToolNames: enabledToolNames.value,
    canGenerateImage: canGenerateImage.value,
    shouldPrepareWeshMountRuntime: shouldPrepareWeshMountRuntime.value,
  }),
  ({ endpointType, enabledToolNames: names, canGenerateImage: shouldPrepareImageRuntime, shouldPrepareWeshMountRuntime }, _previous, onCleanup) => {
    if (endpointType === undefined) {
      return;
    }

    const scheduled = scheduleIdleTask({
      task: async () => {
        await prefetchLmProvider({ endpointType });
        await prefetchEnabledToolModules({ enabledNames: names });
        if (shouldPrepareImageRuntime) {
          await prefetchImageGenerationRuntime();
        }
        if (shouldPrepareWeshMountRuntime) {
          await prefetchChatWorkerMountsModule();
        }
        await chatUrlShareModuleLoader.prefetch();
      },
      timeoutMs: 3_000,
      fallbackDelayMs: 800,
    });
    onCleanup(() => {
      scheduled.cancel();
    });
  },
  { immediate: true, flush: 'post' },
);

const chatGroupBadge = computed(() => {
  const groupId = chat.value?.groupId;
  if (!groupId) {
    return undefined;
  }
  return availableChatGroups.value.find(group => group.id === groupId);
});

const currentModelLabel = computed(() => formatSettingsSourceLabel({
  value: resolvedSettings.value?.modelId,
  source: undefined,
}));

const currentModelSource = computed(() => {
  const source = resolvedSettings.value?.sources.modelId;
  switch (source) {
  case 'global':
  case 'chat_group':
    return settingsSourcePresentation({ source });
  case 'chat':
  case undefined:
    return undefined;
  default: {
    const _ex: never = source;
    return _ex;
  }
  }
});

const activeTitleModelSource = computed<SettingsSource>(() => resolvedSettings.value?.sources.titleGeneration ?? 'global');

const activeTitleModelId = computed(() => {
  const titleGeneration = resolvedSettings.value?.titleGeneration;
  return titleGeneration === undefined || titleGeneration === 'disabled'
    ? undefined
    : titleGeneration.modelId;
});

const activeTitleEndpoint = computed<Endpoint | undefined>(() => {
  const titleGeneration = resolvedSettings.value?.titleGeneration;
  return titleGeneration === undefined || titleGeneration === 'disabled'
    ? undefined
    : titleGeneration.endpoint;
});

const titleDialogAvailableModelIds = computed(() => {
  const titleEndpoint = activeTitleEndpoint.value;
  const generationEndpoint = resolvedSettings.value?.endpoint;
  if (titleEndpoint === undefined || generationEndpoint === undefined) {
    return availableModelIds.value;
  }
  return areEndpointsEqual({ left: titleEndpoint, right: generationEndpoint })
    ? availableModelIds.value
    : titleDialogModelIds.value;
});

const titleDialogFetching = computed(() => {
  const titleEndpoint = activeTitleEndpoint.value;
  const generationEndpoint = resolvedSettings.value?.endpoint;
  if (titleEndpoint === undefined || generationEndpoint === undefined) {
    return fetchingModelIds.value;
  }
  return areEndpointsEqual({ left: titleEndpoint, right: generationEndpoint })
    ? fetchingModelIds.value
    : isFetchingTitleDialogModelIds.value;
});

function emptyTitleLmParameters(): LmParameters {
  return {
    ...EMPTY_LM_PARAMETERS,
    reasoning: { ...EMPTY_LM_PARAMETERS.reasoning },
  };
}

function titleGenerationWithModel({
  titleGeneration,
  modelId,
}: {
  titleGeneration: SettingsTitleGeneration | ScopedTitleGeneration | undefined,
  modelId: string | undefined,
}): Exclude<ScopedTitleGeneration, 'inherit'> | SettingsTitleGeneration {
  const existing = titleGeneration !== undefined && typeof titleGeneration !== 'string'
    ? titleGeneration
    : undefined;

  if (modelId === undefined || modelId === '') {
    return {
      endpoint: 'same_scope',
      model: 'same_scope',
      lmParameters: existing?.endpoint === 'same_scope' ? existing.lmParameters : emptyTitleLmParameters(),
    };
  }

  if (existing !== undefined) {
    return {
      ...existing,
      model: { id: modelId },
    };
  }

  return {
    endpoint: 'same_scope',
    model: { id: modelId },
    lmParameters: emptyTitleLmParameters(),
  };
}

async function updateActiveTitleModel({
  source,
  chatId,
  chatGroupId,
  modelId,
}: {
  source: SettingsSource,
  chatId: ChatId,
  chatGroupId: ChatGroupId | undefined,
  modelId: string | undefined,
}) {
  switch (source) {
  case 'chat':
    await chatMetadata.updateScopedSettings({
      chatId,
      changes: [{
        field: 'title_generation',
        behavior: 'override',
        value: titleGenerationWithModel({ titleGeneration: chat.value?.titleGeneration, modelId }) as Exclude<ScopedTitleGeneration, 'inherit'>,
      }],
    });
    return;
  case 'chat_group':
    if (chatGroupId === undefined) {
      await saveSettings({
        patch: { titleGeneration: titleGenerationWithModel({ titleGeneration: settings.value.titleGeneration, modelId }) as SettingsTitleGeneration },
        modelRefresh: 'await',
      });
      return;
    }
    await chatGroups.updateScopedSettings({
      chatGroupId,
      changes: [{
        field: 'title_generation',
        behavior: 'override',
        value: titleGenerationWithModel({ titleGeneration: chatGroup.value?.titleGeneration, modelId }) as Exclude<ScopedTitleGeneration, 'inherit'>,
      }],
    });
    return;
  case 'global':
    await saveSettings({
      patch: { titleGeneration: titleGenerationWithModel({ titleGeneration: settings.value.titleGeneration, modelId }) as SettingsTitleGeneration },
      modelRefresh: 'await',
    });
    return;
  default: {
    const _ex: never = source;
    throw new Error(`Unhandled title model source: ${_ex}`);
  }
  }
}


function handleSearchChatFromHeader() {
  if (chat.value) {
    useGlobalSearch().openSearch({ chatId: idToRaw({ id: chat.value.id }) });
  }
}

watch(
  showTitleDialog,
  (isOpen) => {
    if (isOpen) {
      generatedTitleHistory.value = [];
    }
  },
);

const autoScroll = useChatPaneAutoScroll({
  chat,
  activeMessages,
  chatFlow,
  processingStatus: computed(() => isChatStreaming.value ? 'processing' : 'idle'),
});

const responseViewportReserve = ref<{ chatId: ChatId, navigationKey: string, userTurnId: MessageId, heightPx: number } | undefined>(undefined);

const isResponseViewportReserveActive = computed(() => {
  if (props.targetMessageId) {
    return false;
  }

  const snapshot = autoScroll.snapshot.value;
  return !!responseViewportReserve.value
    && responseViewportReserve.value.chatId === snapshot.chatId
    && responseViewportReserve.value.navigationKey === snapshot.navigationKey
    && responseViewportReserve.value.userTurnId === snapshot.latestUserTurnId;
});

const responseViewportReserveHeightPx = computed(() => {
  if (!isResponseViewportReserveActive.value) {
    return 0;
  }
  return responseViewportReserve.value?.heightPx ?? 0;
});

function getElementTopInContainer({
  element,
  scrollContainer,
}: {
  element: HTMLElement,
  scrollContainer: HTMLElement,
}) {
  const containerRect = scrollContainer.getBoundingClientRect();
  const elementRect = element.getBoundingClientRect();
  return scrollContainer.scrollTop + elementRect.top - containerRect.top;
}

function calculateResponseViewportReserveHeight({ userTurnId }: { userTurnId: MessageId }) {
  const scrollContainer = container.value;
  if (!scrollContainer) {
    return 0;
  }

  const userElement = scrollContainer.querySelector(`#message-${idToRaw({ id: userTurnId })}`);
  if (!(userElement instanceof HTMLElement)) {
    return 0;
  }

  const userTop = getElementTopInContainer({
    element: userElement,
    scrollContainer,
  });
  const currentReserveHeight = responseViewportReserve.value?.heightPx ?? 0;
  const scrollHeightWithoutReserve = scrollContainer.scrollHeight - currentReserveHeight;
  const maxScrollTopWithoutReserve = scrollHeightWithoutReserve - scrollContainer.clientHeight;
  return Math.max(0, Math.ceil(userTop - maxScrollTopWithoutReserve));
}

async function handleEdit({ messageId, newContent, lmParameters }: { messageId: MessageId, newContent: string, lmParameters?: LmParameters }) {
  const chatValue = chat.value;
  if (!chatValue) {
    return;
  }
  await chatBranches.editMessage({
    chatId: chatValue.id,
    messageId,
    newContent,
    lmParameters,
  });
}

function beginEdit({ messageId }: { messageId: MessageId }) {
  return beginMessageEditForChat({ chatId: props.chatId, messageId });
}

async function handleEditDraft({ request }: { request: MessageEditSubmission }) {
  const { chatId, message, action, write, complete } = request;
  if (chatId === undefined || write === undefined || chatId !== props.chatId) {
    complete({ outcome: 'chat_changed' });
    return;
  }
  try {
    const succeeded = await commitMessageEditForChat({ chatId, message, action, write });
    complete({ outcome: succeeded ? 'saved' : 'failed' });
  } catch (error) {
    if (error instanceof ChatContentBindingChangedError) {
      complete({ outcome: 'chat_changed' });
    } else {
      console.error('Unable to save edited message:', error);
      complete({ outcome: 'failed' });
    }
  }
}

async function handleRegenerate({ messageId }: { messageId: MessageId }) {
  const chatValue = chat.value;
  if (!chatValue) {
    return;
  }
  await chatConversation.regenerateMessage({
    chatId: chatValue.id,
    failedMessageId: messageId,
  });
}

async function handleCompactContext() {
  openCompactSettings();
}

async function handleConfirmCompact({
  keepCount,
  instruction,
}: {
  keepCount: number,
  instruction: string,
}) {
  closeCompactSettings();
  const chatValue = chat.value;
  if (!chatValue) {
    return;
  }
  const didCompact = await chatCompaction.compactCurrentBranch({
    chatId: chatValue.id,
    keepRecentMessages: keepCount,
    instructionOverride: instruction,
  });
  if (didCompact) {
    playNeuralSyncEffect();
  }
}

function handleAbortContextCompact() {
  const chatValue = chat.value;
  if (!chatValue) {
    return;
  }
  chatCompaction.abort({
    chatId: chatValue.id,
  });
}

async function handleSwitchVersion({ messageId }: { messageId: MessageId }) {
  const chatValue = chat.value;
  if (!chatValue) {
    return;
  }
  await chatBranches.switchVersion({
    chatId: chatValue.id,
    messageId,
  });
}

async function handleFork({ messageId }: { messageId: MessageId }) {
  const chatValue = chat.value;
  if (!chatValue) {
    return;
  }
  const newId = await chatBranches.forkChat({
    chatId: chatValue.id,
    messageId,
  });
  if (newId) {
    router.push(`/chat/${idToRaw({ id: newId })}`);
  }
}

async function handleForkLastMessage() {
  // We need to find the last message across all potential levels of nesting in chatFlow
  const findLastMessage = ({ items }: { items: ChatFlowItem[] }): ChatFlowItem | null => {
    for (let i = items.length - 1; i >= 0; i--) {
      const item = items[i]!;
      const type = item.type;
      switch (type) {
      case 'message': return item;
      case 'process_sequence': {
        const nested = findLastMessage({ items: item.items });
        if (nested) {
          return nested;
        }
        break;
      }
      case 'tool_group':
        break;
      default: {
        const _ex: never = type;
        return _ex;
      }
      }
    }
    return null;
  };

  const lastMsgItem = findLastMessage({ items: chatFlow.value });
  if (lastMsgItem && lastMsgItem.type === 'message') {
    await handleFork({ messageId: lastMsgItem.node.id });
  }
}

function getChatSiblings({ messageId }: { messageId: MessageId }) {
  const chatValue = chat.value;
  if (!chatValue) {
    return [];
  }
  return [...getSiblingsInChatBranch({
    root: chatValue.root,
    messageId,
  })];
}

async function fetchTitleDialogModelIds(): Promise<void> {
  const chatValue = chat.value;
  if (!chatValue) {
    return;
  }
  const titleEndpoint = activeTitleEndpoint.value;
  const generationEndpoint = resolvedSettings.value?.endpoint;
  if (titleEndpoint === undefined || generationEndpoint === undefined || areEndpointsEqual({ left: titleEndpoint, right: generationEndpoint })) {
    await chatModels.fetchModelIdsForChat({ chatId: chatValue.id });
    return;
  }

  if (!isConfiguredEndpoint({ endpoint: titleEndpoint })) {
    titleDialogModelIds.value = [];
    return;
  }

  const endpoint = cloneEndpoint({ endpoint: titleEndpoint });
  isFetchingTitleDialogModelIds.value = true;
  try {
    const modelIds = await chatModels.fetchModelIdsForEndpoint({ endpoint });
    if (activeTitleEndpoint.value === undefined || !areEndpointsEqual({ left: endpoint, right: activeTitleEndpoint.value })) {
      return;
    }
    if (modelIds !== undefined) {
      titleDialogModelIds.value = modelIds;
    }
  } finally {
    isFetchingTitleDialogModelIds.value = false;
  }
}

watch(
  () => [showTitleDialog.value, activeTitleEndpoint.value] as const,
  ([isOpen]) => {
    if (!isOpen) {
      return;
    }
    void fetchTitleDialogModelIds();
  },
);

function handleApprovalDecision({
  decision,
}: {
  decision: ApprovalUiDecision,
}): void {
  const request = activeApprovalRequest.value;
  if (request === undefined) {
    return;
  }
  approval.resolveApprovalRequest({
    requestId: request.requestId,
    decision,
  });
}

function handleChoiceSelection({
  index,
}: {
  index: number,
}): void {
  const request = activeChoiceRequest.value;
  if (request === undefined) {
    return;
  }
  choices.resolveChoiceRequest({
    requestId: request.requestId,
    index,
  });
}

function handleAbortGeneration() {
  const chatValue = chat.value;
  if (!chatValue) {
    return;
  }
  chatConversation.abort({
    chatId: chatValue.id,
  });
}

async function handleToggleDebug() {
  const chatValue = chat.value;
  if (!chatValue) {
    return;
  }
  await chatMetadata.toggleDebug({
    chatId: chatValue.id,
  });
}

function canUseFakeLmDebugModeInChatPane(): boolean {
  const availability = fakeLmDebugModeAvailability.value;
  switch (availability) {
  case 'available':
    return true;
  case 'unavailable_in_standalone':
    return false;
  default: {
    const _ex: never = availability;
    throw new Error(`Unhandled fake LM debug mode availability: ${_ex}`);
  }
  }
}

async function handleEnableFakeLmForChat() {
  const chatValue = chat.value;
  if (!chatValue) {
    return;
  }
  if (!canUseFakeLmDebugModeInChatPane()) {
    return;
  }

  await setFakeLmDebugModeStatus({ status: 'enabled' });

  await chatMetadata.updateScopedSettings({
    chatId: chatValue.id,
    changes: [{
      field: 'endpoint',
      behavior: 'override',
      value: {
        type: 'ollama',
        url: FAKE_LM_ENDPOINT_URL,
      },
    }],
  });

  addToast({
    message: await ensureStrings.ChatPane__fake_lm_enabled_for_this_chat_via({ endpointUrl: FAKE_LM_ENDPOINT_URL }),
    duration: 3000,
  });
}

function jumpToOrigin() {
  if (chat.value?.originChatId) {
    router.push(`/chat/${idToRaw({ id: chat.value.originChatId })}`);
  }
}

watch(
  () => {
    const snapshot = autoScroll.snapshot.value;
    return [
      snapshot.chatId,
      snapshot.navigationKey,
      snapshot.processingStatus,
      snapshot.latestUserTurnId,
      snapshot.firstAssistantVisibleTarget?.kind,
      snapshot.firstAssistantVisibleTarget?.anchorId,
    ];
  },
  async () => {
    await nextTick();

    const action = autoScroll.consumeScrollAction();
    if (!action) {
      return;
    }
    if (props.targetMessageId) {
      return;
    }

    switch (action.kind) {
    case 'initial_open':
      responseViewportReserve.value = undefined;
      await scrollInitialOpenTarget({ target: action.target });
      break;
    case 'assistant': {
      const snapshot = autoScroll.snapshot.value;
      if (!snapshot.chatId || !snapshot.navigationKey) {
        return;
      }
      responseViewportReserve.value = {
        chatId: snapshot.chatId,
        navigationKey: snapshot.navigationKey,
        userTurnId: action.userTurnId,
        heightPx: 0,
      };
      await nextTick();
      const reserve = responseViewportReserve.value;
      if (!reserve) {
        return;
      }
      responseViewportReserve.value = {
        ...reserve,
        heightPx: calculateResponseViewportReserveHeight({ userTurnId: action.userTurnId }),
      };
      await nextTick();
      await waitForPaint({ frames: 2 });
      const didScroll = await scrollUserTurnToTop({ userTurnId: action.userTurnId, response: action.target, behavior: 'smooth' });
      if (didScroll) {
        autoScroll.markAssistantAutoScrolled({
          chatId: snapshot.chatId,
          navigationKey: snapshot.navigationKey,
          userTurnId: action.userTurnId,
        });
      }
      break;
    }
    default: {
      const _ex: never = action;
      throw new Error(`Unhandled auto-scroll action: ${_ex}`);
    }
    }
  },
  { flush: 'post', immediate: true },
);
</script>

<template>
  <div
    class="chat-pane" tw-class="flex min-h-0 flex-col h-full overflow-clip bg-[#fcfcfd] dark:bg-gray-900 transition-colors relative"
    @dragover="handleDragOver({ event: $event })"
    @dragleave="handleDragLeave({ event: $event })"
    @drop="handleDrop({ event: $event })"
    @dragend="isDragging = false"
    @click="setActiveFocusArea({ area: 'chat' })"
  >
    <!-- Drag Overlay -->
    <div
      v-if="isDragging"
      tw-class="absolute inset-0 z-50 bg-blue-500/10 border-2 border-dashed border-blue-500 pointer-events-none flex items-center justify-center"
      data-testid="drag-overlay"
    >
      <div class="animate-in zoom-in" tw-class="bg-white dark:bg-gray-800 p-4 rounded-2xl shadow-xl flex items-center gap-3 duration-200">
        <FolderInputIcon tw-class="w-6 h-6 text-blue-500" />
        <span tw-class="text-lg font-bold text-gray-800 dark:text-gray-100">{{ lazyStrings.ChatPane__drop_files_or_folders_to_attach() }}</span>
      </div>
    </div>

    <ChatPaneHeader
      :chat="chat"
      :chat-groups="availableChatGroups"
      :chat-group-badge="chatGroupBadge"
      :active-message-count="activeMessages.length"
      :model-label="currentModelLabel"
      :model-source="currentModelSource"
      :has-overrides="!!(chat && hasChatOverrides({ chat }))"
      :show-chat-settings="showChatSettings"
      :outline-visibility="outlineVisibility"
      :generating-title="isGeneratingTitle"
      :media-shelf-visibility="mediaShelfVisibility"
      :is-chat-wesh-terminal-open="isChatWeshTerminalOpen"
      @jump-origin="jumpToOrigin"
      @edit-title="showTitleDialog = true"
      @open-chat-group-settings="settingsChatGroupId = chatGroup?.id"
      @update:show-chat-settings="showChatSettings = $event"
      @fork-last-message="handleForkLastMessage"
      @move-to-group="groupId => handleMoveToGroup({ groupId })"
      @toggle-outline="toggleOutline()"
      @print="handlePrint"
      @search-chat="handleSearchChatFromHeader"
      @open-history="showHistoryModal = true"
      @open-context-usage="openContextUsage({ opener: $event })"
      @compact-context="handleCompactContext()"
      @export-chat="exportChat"
      @toggle-media-shelf="toggleMediaShelf"
      @share-url="shareAsURL"
      @open-file-explorer="openChatFileExplorer()"
      @toggle-wesh-terminal="toggleChatWeshTerminal"
      @toggle-debug="handleToggleDebug()"
      @open-chat-inspector="showChatInspector = true"
      @delete-chat="handleDeleteChat()"
    >
      <template #context-usage-summary>
        <span v-if="contextUsageMenuPercent" tw-class="ms-auto shrink-0 text-xs tabular-nums text-gray-500 dark:text-gray-400" data-testid="context-usage-menu-percent">{{ contextUsageMenuPercent }}</span>
      </template>
    </ChatPaneHeader>

    <!-- Empty chats use the full preparation presentation; history keeps its
         preparation controls beside the existing composer. -->
    <div v-if="!hasChatHistory && (chatLocalModel.operation.value !== undefined || hasModelPreparation)" data-testid="model-preparation-navigation" tw-class="mt-3 flex shrink-0 items-center justify-between gap-3 px-4 py-1 sm:px-6">
      <button v-if="chatLocalModel.operation.value !== undefined || modelLaunch.homeOriginId.value !== undefined || showLocalModelPreparation" type="button" :disabled="chatLocalModel.operation.value?.phase === 'cancelling' || chatLocalModel.operation.value?.phase === 'committing'" data-testid="back-to-model-selection" tw-class="inline-flex min-h-9 shrink-0 items-center gap-1.5 rounded-lg px-1 text-xs text-gray-500 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800 hover:text-gray-800 dark:hover:text-gray-200 transition-colors motion-reduce:transition-none focus-visible:outline-2 focus-visible:outline-blue-500 disabled:opacity-50" @click="chatLocalModel.operation.value !== undefined ? chatLocalModel.cancel() : modelLaunch.visible.value ? modelLaunch.returnToHome() : localModelLaunch.homeOriginId.value !== undefined ? localModelLaunch.back() : chooseModelFilesAgain()"><ArrowLeftIcon aria-hidden="true" tw-class="h-3.5 w-3.5" />{{ chatLocalModel.operation.value !== undefined ? lazyStrings.SHARED__cancel() : showLocalModelPreparation && localModelLaunch.homeOriginId.value === undefined ? lazyStrings.ChatPane__choose_model_files_again() : lazyStrings.BrowserModelPreparation__back_to_model_selection() }}</button>
      <LlamaCppBrowserModelLaunchPrivacy appearance="compact" :file-source="modelLaunch.visible.value ? 'hugging-face' : 'local'" tw-class="ml-auto" />
    </div>

    <Teleport to="body">
      <div v-if="settingsChatGroupId && settingsChatGroupId === chatGroup?.id" tw-class="fixed inset-0 z-[100] flex items-center justify-center bg-black/50 p-2 backdrop-blur-[2px] md:p-6" @click.self="chatGroupSettingsPanel?.closeDialog()">
        <ChatGroupSettingsPanel ref="chatGroupSettingsPanel" from-chat @close="settingsChatGroupId = undefined" />
      </div>
    </Teleport>

    <!-- Chat Settings Panel -->
    <ChatSettingsPanel
      :show="showChatSettings"
      @close="showChatSettings = false"
    />

    <ChatTitleDialog
      :is-open="showTitleDialog"
      :title="chat?.title ?? null"
      :available-model-ids="titleDialogAvailableModelIds"
      :selected-title-model="activeTitleModelId"
      :endpoint="activeTitleEndpoint"
      :model-endpoint-type="(activeTitleEndpoint ?? resolvedSettings?.endpoint)?.type"
      :refresh-models="fetchTitleDialogModelIds"
      :title-model-source="activeTitleModelSource"
      :generated-titles="generatedTitleHistory"
      :generating-title="isGeneratingTitle"
      :fetching-model-ids="titleDialogFetching"
      @close="showTitleDialog = false"
      @save-title="title => handleSaveTitle({ title })"
      @generate-title="modelId => handleGenerateTitle({ modelId })"
      @abort-title="handleAbortTitleGeneration()"
    />

    <!-- History Manipulation Modal -->
    <HistoryManipulationModal
      :is-open="showHistoryModal"
      :model-ids="availableModelIds"
      @close="showHistoryModal = false"
    />

    <!-- Context Compact Settings Dialog -->
    <ContextCompactSettingsDialog
      :is-open="showCompactSettings"
      :endpoint="resolvedSettings?.endpoint"
      :total-messages="activeMessages.length"
      :initial-keep-count="6"
      :initial-instruction="initialContextCompactInstruction"
      @close="closeCompactSettings()"
      @confirm="({ keepCount, instruction }) => handleConfirmCompact({ keepCount, instruction })"
    />
    <ContextUsageDialog
      v-if="showContextUsage"
      :presentation="contextUsagePresentation"
      :kv-cache="contextUsageKvCache"
      :restore-focus-to="contextUsageOpener"
      @close="showContextUsage = false"
    />

    <!-- Chat Wesh Terminal Modal -->
    <ChatWeshTerminalModal
      :is-open="isChatWeshTerminalOpen"
      :chat-mounts="chat?.mounts"
      :chat-group-mounts="chatGroup?.mounts"
      :chat-id="props.chatId"
      :chat-group-id="chat?.groupId ?? undefined"
      :naidan-sysfs-access-scope="chatAreaNaidanSysfsAccessScope"
      @close="toggleChatWeshTerminal()"
    />

    <!-- Messages Layer -->
    <div tw-class="min-h-0 flex-1 relative overflow-hidden">
      <div
        tw-class="absolute inset-x-0 top-0 z-40 flex max-h-full flex-col pointer-events-none"
        data-testid="context-compact-progress-overlay"
      >
        <div tw-class="min-h-0 overflow-y-auto overscroll-contain pointer-events-auto">
          <ContextCompactProgressStrip
            :progress="contextCompactProgress"
            :endpoint="resolvedSettings?.endpoint"
            @abort="handleAbortContextCompact()"
          />
        </div>
      </div>

      <!-- Neural Sync Effect Overlay -->
      <div
        v-if="showNeuralSyncEffect"
        tw-class="absolute inset-0 z-50 pointer-events-none overflow-hidden"
        data-testid="context-compact-neural-sync-effect"
      >
        <div class="neural-scan-line"></div>
        <div class="neural-flash-overlay"></div>
      </div>

      <ConversationOutlineOverlay
        v-if="chat"
        :chat-id="props.chatId"
        :visibility="outlineVisibility"
        :flow-items="chatFlow"
        :initial-message-id="initialOutlineMessageId"
        @close="closeOutline()"
        @select-message="(messageId) => jumpToOutlineMessage({ messageId })"
      />
      <div
        ref="container"
        data-testid="scroll-container"
        :tw-class="['absolute inset-0 overscroll-contain', activeMessages.length > 0 ? 'overflow-y-auto' : 'overflow-clip']"
        style="overflow-anchor: none;"
        :style="{ paddingBottom: `${composerLayout.bottomPaddingPx.value}px` }"
      >
        <template v-if="chat">
          <div v-if="activeMessages.length > 0" tw-class="relative p-2">
            <template v-for="(flowItem, flowIdx) in chatFlow" :key="flowItem.type === 'process_sequence' ? flowItem.id : (flowItem.type === 'message' ? flowItem.key : flowItem.id)">
              <!-- AI Process Sequence (Collapsible Group) -->
              <AssistantProcessSequence
                v-if="flowItem.type === 'process_sequence' && (visibleProcessSequences.get(flowItem.id)?.items.length ?? 0) > 0"
                :id="'process-sequence-' + flowItem.id"
                :items="visibleProcessSequences.get(flowItem.id)?.items ?? []"
                :is-processing="isChatStreaming"
                :flow="flowItem.flow"
                :stats="visibleProcessSequences.get(flowItem.id)?.stats ?? flowItem.stats"
                :hide-summary="visibleProcessSequences.get(flowItem.id)?.onlyEditor"
                :is-first-in-turn="flowItem.isFirstInTurn"
              >
                <template #cursor>
                  <GeneratingIndicator v-if="flowIdx === generatingIndicatorIndex" tw-class="ml-1" />
                </template>
                <template #peek>
                  <template v-if="flowItem.type === 'process_sequence' && flowItem.items.length > 0">
                    <template v-for="lastItem in ([flowItem.items[flowItem.items.length - 1]] as ChatFlowItem[])" :key="lastItem.type === 'message' ? lastItem.key : lastItem.id">
                      <!-- Active Thinking Peek -->
                      <MessageThinking
                        v-if="lastItem.type === 'message' && !isEditingFlowMessage({ item: lastItem }) && isThinkingActive({ item: lastItem })"
                        :message="lastItem.node"
                        :part-content="lastItem.partContent"
                        no-margin
                      />
                      <!-- Waiting Peek (Initial loading within sequence) -->
                      <AssistantWaitingIndicator
                        v-else-if="lastItem.type === 'message' && isWaitingResponse({ item: lastItem })"
                        no-padding
                      />
                    </template>
                  </template>
                </template>
                <template #generation-metrics>
                  <GenerationSpeed v-if="generationMetrics.get(flowItem.id) !== undefined" :presentation="generationMetrics.get(flowItem.id)!" />
                </template>
                <template #default="{ isExpanded }">
                  <template v-for="subItem in visibleProcessSequences.get(flowItem.id)?.items ?? []" :key="subItem.type === 'message' ? subItem.key : subItem.id">
                    <MessageItem
                      v-if="subItem.type === 'message' && isExpanded"
                      :id="'message-' + subItem.node.id"
                      :chat-id="props.chatId"
                      :message="subItem.node"
                      :siblings="getChatSiblings({ messageId: subItem.node.id })"
                      :can-generate-image="canGenerateImage && hasImageModel"
                      :is-processing="isChatStreaming"
                      :is-generating="isChatStreaming && subItem.node.id === chat?.currentLeafId"
                      :is-thinking-active="isThinkingActive({ item: subItem })"
                      :available-image-model-ids="availableImageModelIds"
                      :available-model-ids="availableModelIds"
                      @editing-change="updateEditingMessage"
                      :endpoint-type="resolvedEndpointType"
                      :endpoint="resolvedSettings?.endpoint"
                      :flow="subItem.flow"
                      :mode="subItem.mode"
                      :part-content="subItem.partContent"
                      :tool-call-drafts="subItem.toolCallDrafts"
                      :is-first-in-node="subItem.isFirstInNode"
                      :is-last-in-node="subItem.isLastInNode"
                      :is-first-in-turn="subItem.isFirstInTurn"
                      @fork="messageId => handleFork({ messageId })"
                      :begin-edit="beginEdit"
                      :inherited-lm-parameters="resolvedSettings?.lmParameters"
                      :preceding-tool-names="toolNames.get(subItem.node.id)"
                      @edit-draft="request => handleEditDraft({ request })"
                      @edit="(id, content, params) => handleEdit({ messageId: id, newContent: content, lmParameters: params })"
                      @switch-version="messageId => handleSwitchVersion({ messageId })"
                      @regenerate="messageId => handleRegenerate({ messageId })"
                      @abort="handleAbortGeneration()"
                    />
                    <ToolCallGroupItem
                      v-else-if="subItem.type === 'tool_group' && isExpanded"
                      :tool-calls="subItem.toolCalls"
                      :node="subItem.node"
                      :chat-id="props.chatId"
                      :siblings="getChatSiblings({ messageId: subItem.node.id })"
                      :is-processing="isProcessing"
                      :begin-edit="beginEdit"
                      :preceding-tool-names="toolNames.get(subItem.node.id)"
                      @edit-draft="request => handleEditDraft({ request })"
                      @switch-version="handleSwitchVersion"
                      :flow="subItem.flow"
                      :is-first-in-turn="subItem.isFirstInTurn"
                    />
                  </template>
                </template>
              </AssistantProcessSequence>

              <!-- Standard Message -->
              <MessageItem
                v-else-if="flowItem.type === 'message' && isVisibleFlowPart({ item: flowItem })"
                :id="'message-' + flowItem.node.id"
                :chat-id="props.chatId"
                :message="flowItem.node"
                :siblings="getChatSiblings({ messageId: flowItem.node.id })"
                :can-generate-image="canGenerateImage && hasImageModel"
                :is-processing="isChatStreaming"
                :is-generating="isChatStreaming && flowItem.node.id === chat?.currentLeafId"
                :is-thinking-active="isThinkingActive({ item: flowItem })"
                :available-image-model-ids="availableImageModelIds"
                :available-model-ids="availableModelIds"
                @editing-change="updateEditingMessage"
                :endpoint-type="resolvedEndpointType"
                :endpoint="resolvedSettings?.endpoint"
                :flow="flowItem.flow"
                :mode="flowItem.mode"
                :part-content="flowItem.partContent"
                :tool-call-drafts="flowItem.toolCallDrafts"
                :is-first-in-node="flowItem.isFirstInNode"
                :is-last-in-node="flowItem.isLastInNode"
                :is-first-in-turn="flowItem.isFirstInTurn"
                :show-generating-indicator="flowIdx === generatingIndicatorIndex"
                :generation-metrics="generationMetrics.get(flowItem.key)"
                @fork="messageId => handleFork({ messageId })"
                :begin-edit="beginEdit"
                :inherited-lm-parameters="resolvedSettings?.lmParameters"
                :preceding-tool-names="toolNames.get(flowItem.node.id)"
                @edit-draft="request => handleEditDraft({ request })"
                @edit="(id, content, params) => handleEdit({ messageId: id, newContent: content, lmParameters: params })"
                @switch-version="messageId => handleSwitchVersion({ messageId })"
                @regenerate="messageId => handleRegenerate({ messageId })"
                @abort="handleAbortGeneration()"
              />

              <!-- Standalone Tool Group -->
              <ToolCallGroupItem
                v-else-if="flowItem.type === 'tool_group'"
                :id="'tool-group-' + flowItem.id"
                :tool-calls="flowItem.toolCalls"
                :node="flowItem.node"
                :chat-id="props.chatId"
                :siblings="getChatSiblings({ messageId: flowItem.node.id })"
                :is-processing="isProcessing"
                :begin-edit="beginEdit"
                :preceding-tool-names="toolNames.get(flowItem.node.id)"
                @edit-draft="request => handleEditDraft({ request })"
                @switch-version="handleSwitchVersion"
                :flow="flowItem.flow"
                :is-first-in-turn="flowItem.isFirstInTurn"
              />
            </template>

            <!-- Global Transformers.js Loading Indicator in the scroll flow -->
            <TransformersJsLoadingIndicator
              v-if="resolvedSettings?.endpoint.type === 'transformers_js'"
              mode="full"
            />
            <div
              v-if="isResponseViewportReserveActive && responseViewportReserveHeightPx > 0"
              tw-class="shrink-0 pointer-events-none"
              :style="{ height: `${responseViewportReserveHeightPx}px` }"
              data-testid="response-viewport-reserve"
            ></div>
          </div>
        </template>
      </div>

      <!-- Welcome controls must not move with history scrolling, including the
           scroll following a composer resize or its submerged transition. -->
      <div v-if="chat && activeMessages.length === 0" data-testid="chat-empty-viewport" :tw-class="['absolute inset-0', showLocalModelWelcome ? 'overflow-clip' : 'overflow-y-auto overscroll-contain']" :style="{ paddingBottom: `${composerLayout.bottomPaddingPx.value}px` }">
        <WelcomeScreen
          :class="{ 'model-preparation-welcome': hasModelPreparation, 'chat-local-model-welcome': showLocalModelWelcome, 'chat-local-model-expanded': showLocalModelInput && localModelInputExpansion === 'open' }"
          :has-input="(chatInputRef?.input || '').trim().length > 0"
          :suggestions-visibility="welcomeSuggestionsVisibility"
          @select-suggestion="(text) => chatInputRef?.applySuggestion({ text })"
        >
          <template v-if="hasModelPreparation" #primary>
            <LlamaCppBrowserModelLaunchCard v-if="modelLaunch.visible.value" :state="modelLaunch" :route-path="documentRoutePath" />
            <LocalModelPreparation v-else-if="chatLocalModelPreparing" :state="localModelPreparation" :error-message="chatLocalModel.operation.value?.error === 'not-empty' ? lazyStrings.ChatLocalModelInput__this_chat_already_has_messages() : undefined" />
            <LocalModelPreparation v-else :state="localModelLaunch" />
          </template>
          <template v-if="showLocalModelWelcome" #actions>
            <ChatLocalModelInput v-if="showLocalModelInput" v-model:expansion="localModelInputExpansion" :state="chatLocalModel" :availability="modelLaunch.runtimeUnavailable.value ? 'unavailable' : 'available'" layout="welcome" scroll-mode="source" :source-tabs-host="undefined" @model-drop-area-active="isDragging = false" />
            <!-- Keep the collapsed import control's space while a repository model is selected. -->
            <div v-else aria-hidden="true" tw-class="h-9 shrink-0" />
          </template>
          <template v-if="firefoxWebGpuWarning.visible.value" #notice>
            <LlamaCppBrowserFirefoxWebGpuWarning v-if="firefoxWebGpuWarning.visible.value" />
          </template>
        </WelcomeScreen>
      </div>

      <!-- Chat State Inspector -->
      <ChatDebugInspector
        v-if="showChatInspector"
        :show="showChatInspector"
        :chat="chat ?? undefined"
        :active-messages="activeMessages"
        @close="showChatInspector = false"
        @enable-fake-lm="handleEnableFakeLmForChat()"
        data-testid="chat-inspector"
      />
    </div>

    <!-- A submerged composer translates its whole slot offscreen. Keep the
         recovery above its visible handle, outside that transformed layer. -->
    <div v-if="historyModelPreparationVisible && modelControlsOutsideComposer" data-testid="model-preparation-outside-composer" :tw-class="['max-h-[40dvh] overflow-y-auto overscroll-contain shrink-0 px-2 sm:px-3', modelLaunch.composerVisibility.value === 'visible' ? 'mb-[calc(32px+env(safe-area-inset-bottom))] sm:mb-[calc(40px+env(safe-area-inset-bottom))]' : 'mb-2']"><ChatModelPreparation data-testid="chat-history-model-preparation" :selection="chatModelSelection" :local-state="historyModelPreparation" @cancel="cancelChatModelPreparation()" @choose-again="chooseAnotherChatModel()" /></div>
    <div v-else-if="modelRecoveryOutsideComposer && recoveryPresentation === 'visible'" data-testid="model-recovery-outside-composer" :tw-class="['shrink-0 px-2 sm:px-3', modelLaunch.composerVisibility.value === 'visible' ? 'mb-[calc(32px+env(safe-area-inset-bottom))] sm:mb-[calc(40px+env(safe-area-inset-bottom))]' : 'mb-2']"><div ref="recoveryFallbackHost" tw-class="max-h-[40dvh] overflow-y-auto" /></div>
    <!-- Input Layer -->
    <ChatMediaShelf
      v-if="chat && mediaShelfVisibility === 'visible'"
      :chat-id="chat.id"
      :messages="allMessages"
      @close="setMediaShelfVisibility({ visibility: 'hidden' })"
      @jump-to-message="(id) => jumpToMessage({ messageId: id })"
    />
    <PromptApiStatus
      v-if="resolvedSettings?.endpoint.type === 'browser_provided_lm'"
      tw-class="mx-4 mb-2"
    />
    <!-- Keep the same composer throughout model preparation and presentation
         changes so the draft and attachments remain with this chat. -->
    <ChatInput
      v-if="chat"
      v-show="modelLaunch.composerVisibility.value === 'visible'"
      ref="chatInputRef"
      :chat-id="chat.id"
      :chat="chat"
      :chat-group="chatGroup"
      :endpoint="resolvedSettings?.endpoint"
      :browser-model-selection="modelLaunch.runtimeUnavailable.value ? 'unavailable' : 'available'"
      :deferred-repository-model="deferredRepositoryModel?.selection"
      :prepare-model-for-submission="deferredRepositoryModel ? prepareDeferredRepositoryModel : undefined"
      :model-selection-busy="deferredRepositoryModel !== undefined && !chatModelSelection.maySend.value"
      @choose-deferred-repository-model="chooseDeferredRepositoryModel({ selection: $event })"
      @clear-deferred-repository-model="clearDeferredRepositoryModel"
      @use-local-model="chooseStoredSelectorModel"
      :resolved-lm-parameters="resolvedSettings?.lmParameters"
      :inherited-model-id="inheritedSettings?.modelId"
      :inherited-model-source="inheritedSettings?.sources.modelId"
      :inherited-reasoning-effort="inheritedSettings?.lmParameters?.reasoning.effort"
      :available-space="composerLayout.availableSpace.value"
      :presentation="modelLaunch.composerVisibility.value"
      @transitionrun="composerLayout.beginTransition({ event: $event })"
      @transitionend="composerLayout.finishTransition({ event: $event })"
      @transitioncancel="composerLayout.finishTransition({ event: $event })"
      @layout-change="composerLayout.measure()"
      v-model:visibility="inputVisibility"
      v-model:is-animating-height="isAnimatingHeight"
      :above-input-visibility="modelLaunch.composerVisibility.value === 'visible' || activeApprovalRequest !== undefined || activeChoiceRequest !== undefined || (!modelControlsOutsideComposer && (historyModelPreparationVisible || historyModelRecoveryVisible || isModelPreparing)) || chatLocalModel.operation.value !== undefined || temporaryModelSave.notice.value !== undefined ? 'visible' : 'hidden'"
      :is-streaming="isChatStreaming"
      :is-submission-enabled="isChatSubmissionEnabled"
      :text-submission-action="chatTextSubmissionAction"
      :can-generate-image="canGenerateImage"
      :has-image-model="hasImageModel"
      :available-image-model-ids="availableImageModelIds"
      :auto-send-prompt="autoSendPrompt"
      @auto-sent="emit('auto-sent')"
      @sent="clearTargetMessageQuery"
      @scroll-to-bottom="(force) => scrollToBottom({ scrollForce: force ? 'force' : 'if-near-bottom', behavior: 'smooth' })"
    >
      <template #model-files="{ close, refreshInventory, availableModelIds }">
        <ModelSelectorFileImport v-model:added="addedChatModels" :available-model-ids="availableModelIds" :selected-model-id="deferredRepositoryModel?.selection.modelId ?? resolvedSettings?.modelId" :disabled="isChatStreaming" @choose="model => { chooseStoredSelectorModel({ model }); close(); }" @inventory-changed="refreshInventory()" />
      </template>
      <template #above-input>
        <ChatApprovalPanel
          v-if="activeApprovalRequest !== undefined"
          :request="activeApprovalRequest"
          @decide="decision => handleApprovalDecision({ decision })"
        />
        <ChatChoicesPanel
          v-else-if="activeChoiceRequest !== undefined"
          :request="activeChoiceRequest"
          @select="index => handleChoiceSelection({ index })"
        />
        <template v-else>
          <!-- The measured composer slot reserves history space for this notice;
             a normal-flow sibling can be covered by the floating input. -->
          <ChatModelPreparation v-if="historyModelPreparationVisible && !modelControlsOutsideComposer" data-testid="chat-history-model-preparation" :selection="chatModelSelection" :local-state="historyModelPreparation" @cancel="cancelChatModelPreparation()" @choose-again="chooseAnotherChatModel()" />
          <div v-else-if="historyModelRecoveryVisible && recoveryPresentation === 'visible' && !modelRecoveryOutsideComposer" ref="recoveryComposerHost" />
          <p v-if="isModelPreparing && (!hasChatHistory || historyModelPreparationVisible) && !modelControlsOutsideComposer && !temporaryModelSaveInProgress" role="status" data-testid="model-preparation-input-hint" tw-class="flex items-center gap-2 rounded-lg bg-[#fcfcfd] px-4 py-1 text-xs leading-relaxed text-gray-500 dark:bg-gray-900 dark:text-gray-400"><PencilLineIcon aria-hidden="true" tw-class="h-4 w-4 shrink-0" /><span>{{ chatLocalModel.operation.value?.phase === 'cancelling' ? lazyStrings.ChatPane__cancelling_model_preparation() : lazyStrings.ChatPane__write_a_message_while_the_model_prepares() }}</span></p>
          <button v-else-if="!historyModelPreparationVisible && !historyModelRecoveryVisible && temporaryModelSave.hiddenNotice.value" type="button" data-testid="temporary-model-show-progress" tw-class="mb-2 rounded-lg px-3 py-2 text-xs text-gray-500 hover:bg-gray-100 dark:text-gray-400 dark:hover:bg-gray-800 focus-visible:outline-2 focus-visible:outline-blue-500" @click="temporaryModelSave.show()">{{ lazyStrings.TemporaryModelSaveNotice__saving_in_your_browser() }}</button>
          <TemporaryModelSaveNotice v-else-if="!historyModelPreparationVisible && !historyModelRecoveryVisible && temporaryModelSave.notice.value !== undefined" :state="temporaryModelSave.notice.value" @save="temporaryModelSave.save()" @retry="temporaryModelSave.retry()" @dismiss="temporaryModelSave.dismiss()" @cancel="temporaryModelSave.cancel()" />
        </template>
        <CspLmEndpointHint :activity-for-display-only="undefined" v-if="modelLaunch.composerVisibility.value === 'visible'" data-chat-csp-notice :fake-lm-debug-mode-status="undefined" :endpoint="resolvedSettings?.endpoint" :operation="isChatImageMode({ chatId: props.chatId }) ? 'image' : 'chat'" presentation="compact" tw-class="rounded-lg bg-white px-4 py-1 dark:bg-gray-900" />
      </template>
    </ChatInput>

    <div ref="recoveryOverlayRoot" data-testid="model-recovery-overlay" tw-class="pointer-events-none absolute inset-0 z-40" />
    <ChatModelRecovery v-if="hasChatHistory && (historyModelRecoveryVisible || recoveryVisited)" :key="`${chatId}:${settings.storageType}`" :notice="chatModelNotice" :state="chatModelSelection" :expansion="recoveryExpansion" @update:expansion="setRecoveryExpansion({ expansion: $event })" :availability="modelLaunch.runtimeUnavailable.value ? 'unavailable' : 'available'" :presentation="recoveryPresentation" :placement="recoveryPlacement" @recheck="modelRecovery.retry()" @model-drop-area-active="isDragging = false" />

    <!-- Preview Modal -->
    <BinaryObjectPreviewModal
      v-if="previewState"
      :objects="previewState.objects"
      :initial-id="previewState.initialId"
      :initial-index="previewState.initialIndex"
      @close="closePreview"
      @delete="(obj: BinaryObjectPreviewItem) => deleteBinaryObject({ id: obj.id })"
      @download="(obj: BinaryObjectPreviewItem) => downloadBinaryObject({ obj, memoryBlob: obj.memoryBlob })"
    />
  </div>
</template>

<style scoped>
.chat-local-model-welcome {
  height: 100%;
  min-height: 0;
  padding-block: clamp(12px, 2dvh, 20px);
  transition: padding-top 350ms cubic-bezier(0.22, 1, 0.36, 1);
}
.chat-local-model-expanded {
  padding-top: 4px;
}
/* Collapse the introduction's space to place open model controls just below
   the chat header. Only the subdued introduction moves beyond the top edge;
   controls stay in normal flow rather than using a viewport-sized transform. */
.chat-local-model-welcome::before,
.chat-local-model-welcome::after {
  content: '';
  min-height: 0;
}
.chat-local-model-welcome::before {
  flex: 1 1 0;
  transition: flex-grow 350ms cubic-bezier(0.22, 1, 0.36, 1);
}
.chat-local-model-welcome::after {
  flex: 3 1 0;
}
.chat-local-model-welcome > :deep(div) {
  min-height: 0;
  max-height: 100%;
  flex-shrink: 1;
  row-gap: 20px;
  transition: row-gap 350ms cubic-bezier(0.22, 1, 0.36, 1);
}
.chat-local-model-welcome > :deep(div > *) {
  margin-block: 0;
}
.chat-local-model-welcome :deep([data-testid="suggestions-container"]) {
  padding-top: 0;
  transition: opacity 160ms ease;
}
.chat-local-model-expanded :deep([data-testid="suggestions-container"]) {
  opacity: 0;
  visibility: hidden;
  pointer-events: none;
}
.chat-local-model-welcome :deep(.welcome-storage-region) {
  display: grid;
  grid-template-rows: 1fr;
  transition: grid-template-rows 350ms cubic-bezier(0.22, 1, 0.36, 1);
}
.chat-local-model-welcome :deep(.welcome-storage-region-content) {
  min-height: 0;
}
.chat-local-model-welcome :deep(.welcome-storage-notice) {
  row-gap: 20px;
  transform: translateY(0);
  transition: row-gap 350ms cubic-bezier(0.22, 1, 0.36, 1), transform 350ms cubic-bezier(0.22, 1, 0.36, 1);
}
.chat-local-model-welcome :deep(.welcome-storage-notice > *),
.chat-local-model-welcome :deep(.welcome-storage-copy > *) {
  margin-block: 0;
}
.chat-local-model-welcome :deep(.welcome-storage-copy) {
  display: flex;
  flex-direction: column;
  align-items: center;
  row-gap: 16px;
  transition: row-gap 350ms cubic-bezier(0.22, 1, 0.36, 1);
}
.chat-local-model-welcome :deep(.welcome-storage-title),
.chat-local-model-welcome :deep(.welcome-storage-description),
.chat-local-model-welcome :deep(.welcome-portable-download) {
  opacity: 1;
  transition: opacity 350ms cubic-bezier(0.22, 1, 0.36, 1);
}
.chat-local-model-welcome :deep(.welcome-portable-download) {
  transition-property: opacity, background-color, border-color, color, box-shadow;
}
.chat-local-model-expanded :deep(.welcome-storage-title) {
  opacity: 0.45;
}
.chat-local-model-expanded :deep(.welcome-storage-description),
.chat-local-model-expanded :deep(.welcome-portable-download) {
  opacity: 0.35;
}
.chat-local-model-expanded :deep(.welcome-portable-download:hover),
.chat-local-model-expanded :deep(.welcome-portable-download:focus-visible) {
  opacity: 1;
}
.chat-local-model-expanded :deep(.welcome-portable-download-status) {
  animation-play-state: paused;
}
.chat-local-model-welcome :deep(.welcome-storage-accent) {
  display: grid;
  grid-template-rows: 1fr;
  opacity: 1;
  transition: grid-template-rows 350ms cubic-bezier(0.22, 1, 0.36, 1), opacity 250ms ease;
}
.chat-local-model-welcome :deep(.welcome-storage-accent-content) {
  min-height: 0;
  overflow: hidden;
}
.chat-local-model-expanded > :deep(div),
.chat-local-model-expanded :deep(.welcome-storage-copy) {
  row-gap: 8px;
}
.chat-local-model-expanded::before {
  flex-grow: 0;
}
.chat-local-model-expanded :deep(.welcome-storage-region) {
  grid-template-rows: 0fr;
}
.chat-local-model-expanded :deep(.welcome-storage-notice) {
  row-gap: 0;
  transform: translateY(-100%);
}
.chat-local-model-expanded :deep(.welcome-storage-accent) {
  grid-template-rows: 0fr;
  opacity: 0;
}
@media (prefers-reduced-motion: reduce) {
  .chat-local-model-welcome,
  .chat-local-model-welcome::before,
  .chat-local-model-welcome > :deep(div),
  .chat-local-model-welcome :deep(.welcome-storage-region),
  .chat-local-model-welcome :deep(.welcome-storage-notice),
  .chat-local-model-welcome :deep(.welcome-storage-copy),
  .chat-local-model-welcome :deep(.welcome-storage-title),
  .chat-local-model-welcome :deep(.welcome-storage-description),
  .chat-local-model-welcome :deep(.welcome-portable-download),
  .chat-local-model-welcome :deep(.welcome-storage-accent) {
    transition: none;
  }
}
.model-preparation-welcome {
  padding-block: clamp(12px, 2dvh, 24px);
}
.model-preparation-welcome > :deep(div) {
  row-gap: 16px;
}
.model-preparation-welcome > :deep(div > *) {
  margin-block: 0;
}
.model-preparation-welcome :deep([data-testid="suggestions-container"]) {
  padding-top: 0;
}

/* Neural Sync Effect Animations */
@keyframes neural-scan {
  0% {
    transform: translateY(-100%);
    opacity: 0;
  }
  10% {
    opacity: 1;
  }
  90% {
    opacity: 1;
  }
  100% {
    transform: translateY(100vh);
    opacity: 0;
  }
}

@keyframes neural-flash {
  0% {
    opacity: 0;
  }
  20% {
    opacity: 0.15;
    background-color: #6366f1;
  } /* indigo-500 */
  100% {
    opacity: 0;
  }
}

.neural-scan-line {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  height: 120px;
  background: linear-gradient(to bottom, transparent, #6366f1, transparent);
  box-shadow: 0 0 50px rgba(99, 102, 241, 0.4);
  animation: neural-scan 1s cubic-bezier(0.65, 0, 0.35, 1) forwards;
  z-index: 60;
}

.neural-flash-overlay {
  position: absolute;
  inset: 0;
  animation: neural-flash 1s ease-out forwards;
  z-index: 55;
}

/* Dropdown Transition */
.dropdown-enter-active,
.dropdown-leave-active {
  transition: all 0.2s ease;
}

.dropdown-enter-from,
.dropdown-leave-to {
  opacity: 0;
  transform: scale(0.95) translateY(-10px);
}
</style>
