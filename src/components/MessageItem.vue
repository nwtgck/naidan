<script setup lang="ts">
import { computed, ref, shallowRef, onMounted, nextTick, watch, onUnmounted, provide, type VNodeRef } from 'vue';
import BlockMarkdownRenderer from './block-markdown/BlockMarkdownRenderer.vue';
import GeneratingIndicator from './GeneratingIndicator.vue';
import { markRaw } from 'vue';
import 'katex/dist/katex.min.css';
import type { MessageNode, Attachment, Endpoint, EndpointType, LmParameters, Reasoning } from '@/01-models/types';
import CspLmEndpointHint from '@/features/lm/components/CspLmEndpointHint.vue';
import ResourceLoadCspHint from './ResourceLoadCspHint.vue';
import type { ToolCallDraft } from '@/01-models/lm';
import ToolCallDraftItem from '@/features/tools/components/ToolCallDraftItem.vue';
import type { FlowMetadata, MessageMode } from '@/composables/useChatDisplayFlow';
import { EMPTY_LM_PARAMETERS } from '@/01-models/types';
import { UserIcon, BirdIcon, ChevronLeftIcon, ChevronRightIcon, AlertTriangleIcon, DownloadIcon, RefreshCwIcon, Settings2Icon, XCircleIcon, SquareIcon, FileEditIcon, MoreHorizontalIcon, BrainIcon } from 'lucide-vue-next';
import { storageService } from '@/storage/service';
// IMPORTANT: SpeechControl is used in every message and should be immediately available.
import SpeechControl from '@/features/speech/components/SpeechControl.vue';
// IMPORTANT: ImageConjuringLoader is essential for showing image generation progress immediately.
import ImageConjuringLoader from './ImageConjuringLoader.vue';
import ImageIndexBadge from './ImageIndexBadge.vue';
import MessageThinking from './MessageThinking.vue';
import { getMessageText } from '@/01-models/message-text';
import { getAssistantDisplayParts, getDisplayedMessageText } from '@/logic/message-display';
import { useChatMessageError } from '@/composables/chat/useChatMessageError';
import { parseLlamaCppBrowserErrorMessage } from '@/features/llama-cpp-browser/types';
import LlamaCppBrowserErrorDetails from '@/features/llama-cpp-browser/components/LlamaCppBrowserErrorDetails.vue';
import AssistantWaitingIndicator from './AssistantWaitingIndicator.vue';
import MessageActions from './MessageActions.vue';
import GenerationSpeed from './GenerationSpeed.vue';
import type { GenerationMetricsPresentation } from '@/01-models/generation-metrics';
import SpeechLanguageSelector from '@/features/speech/components/SpeechLanguageSelector.vue';
import { transformersJsService } from '@/features/transformers-js';
import LlamaCppBrowserLoadingIndicator from '@/features/llama-cpp-browser/components/LlamaCppBrowserLoadingIndicator.vue';
import { defineAsyncComponentAndLoadOnMounted } from '@/utils/vue';
import { idToRaw, toBinaryObjectId } from '@/01-models/ids';
import type { AttachmentId, BinaryObjectId, ChatId, MessageId } from '@/01-models/ids';
const ImageGenerationSettings = defineAsyncComponentAndLoadOnMounted({ loader: () => import('./ImageGenerationSettings.vue') });
const ReasoningSettings = defineAsyncComponentAndLoadOnMounted({ loader: () => import('./ReasoningSettings.vue') });
const MessageDiffModal = defineAsyncComponentAndLoadOnMounted({ loader: () => import('./MessageDiffModal.vue') });
const AdvancedTextEditor = defineAsyncComponentAndLoadOnMounted({ loader: () => import('@/features/advanced-text-editor-v3/components/AdvancedTextEditorV3.vue') });
import { useImagePreview, MESSAGE_CONTEXTUAL_PREVIEW_KEY, type BinaryObjectPreviewItem } from '@/composables/useImagePreview';
import { useLayout } from '@/composables/useLayout';
import { lazyStrings } from '@/strings';
import { useSettings } from '@/composables/useSettings';
import { useChatImageProgress } from '@/composables/chat/useChatImageProgress';
import { useChatMetadata } from '@/composables/chat/useChatMetadata';
import {
  isImageGenerationPending,
  isImageGenerationProcessed,
  getImageGenerationProgress,
  stripNaidanSentinels,
  isImageRequest,
  parseImageRequest,
  createImageRequestMarker,
} from '@/utils/image-generation';

const props = withDefaults(defineProps<{
  chatId: ChatId,
  message: MessageNode,
  siblings?: MessageNode[],
  canGenerateImage?: boolean,
  isProcessing?: boolean,
  isGenerating?: boolean,
  isThinkingActive?: boolean,
  availableImageModelIds?: string[],
  endpointType?: EndpointType,
  endpoint: Endpoint | undefined,
  flow?: FlowMetadata,
  mode?: MessageMode,
  partContent?: string,
  toolCallDrafts?: readonly ToolCallDraft[],
  isFirstInNode?: boolean,
  isLastInNode?: boolean,
  isFirstInTurn?: boolean,
  showGeneratingIndicator?: boolean,
  generationMetrics?: GenerationMetricsPresentation,
}>(), {
  flow: () => ({ position: 'standalone', nesting: 'none' }),
  isGenerating: false,
  isThinkingActive: undefined,
  mode: 'content',
  isFirstInNode: true,
  isLastInNode: true,
  isFirstInTurn: false,
  showGeneratingIndicator: false,
});

const emit = defineEmits<{
  (e: 'fork', messageId: MessageId): void,
  (e: 'edit', messageId: MessageId, newContent: string, lmParameters: LmParameters | undefined): void,
  (e: 'switch-version', messageId: MessageId): void,
  (e: 'regenerate', messageId: MessageId): void,
  (e: 'abort'): void,
}>();

const showLlamaCppStatus = computed(() => props.isGenerating && props.showGeneratingIndicator && props.endpointType === 'llama_cpp_browser');

const isEditing = ref(false);
const isAdvancedEditorOpen = ref(false);
const showExtensions = ref(false);
const rawContent = computed(() => getMessageText({ message: props.message }));
const attachments = computed<Attachment[]>(() => props.message.parts.flatMap(part => {
  switch (part.type) {
  case 'attachment': return [part.attachment];
  case 'text':
  case 'reasoning':
  case 'tool_call':
  case 'tool_result': return [];
  default: {
    const _ex: never = part;
    throw new Error(`Unhandled message part: ${_ex}`);
  }
  }
}));
const messageError = useChatMessageError({ chatId: computed(() => props.chatId), message: computed(() => props.message) });
const llamaError = computed(() => messageError.value === undefined ? undefined : parseLlamaCppBrowserErrorMessage({ message: messageError.value }));
const editContent = ref(rawContent.value);
const textareaRef = ref<HTMLTextAreaElement | null>(null);

const showDiffModal = ref(false);

const transformersStatus = ref(transformersJsService.getState().status);
let transformersUnsubscribe: (() => void) | null = null;

const isImageRequestMsg = computed(() => isImageRequest({ content: rawContent.value }));
const showImageSettings = ref(false);
const editImageMode = ref(false);
const editImageParams = ref({
  width: 512,
  height: 512,
  model: undefined as string | undefined,
  count: 1,
  steps: undefined as number | undefined,
  seed: undefined as number | 'browser_random' | undefined,
  persistAs: 'original' as 'original' | 'webp' | 'jpeg' | 'png',
});

const attachmentUrls = ref(new Map<AttachmentId, string>());
const attachmentImageElements = shallowRef<ReadonlyMap<AttachmentId, HTMLImageElement>>(new Map());
const attachmentImageRefs = new Map<AttachmentId, VNodeRef>();

function attachmentImageRef({ id }: { id: AttachmentId }): VNodeRef | undefined {
  const existing = attachmentImageRefs.get(id);
  if (existing !== undefined) {
    return existing;
  }
  if (attachmentImageRefs.size >= 16) {
    return undefined;
  }
  const callback: VNodeRef = value => {
    try {
      const element = value instanceof HTMLImageElement ? value : undefined;
      if (attachmentImageElements.value.get(id) === element) {
        return;
      }
      const updated = new Map(attachmentImageElements.value);
      if (element === undefined) {
        updated.delete(id);
        attachmentImageRefs.delete(id);
      } else {
        updated.set(id, element);
      }
      attachmentImageElements.value = updated;
    } catch { /* Optional image refs cannot interrupt message rendering. */ }
  };
  attachmentImageRefs.set(id, callback);
  return callback;
}

const attachmentLoadSources = computed(() => attachments.value.length > 16 ? [] : attachments.value.map(attachment => ({ element: attachmentImageElements.value.get(attachment.id), url: attachmentUrls.value.get(attachment.id), destination: 'image' as const })));
const messageChatId = computed(() => props.chatId);

const { openPreview } = useImagePreview();
const chatMetadata = useChatMetadata();
const chatImageProgress = useChatImageProgress({
  chatId: messageChatId,
});
const chatReasoningEffort = chatMetadata.reasoningEffort({
  chatId: messageChatId,
});
const { preferredEditorMode, setPreferredEditorMode } = useLayout();
const { settings } = useSettings();
const imageProgressCurrentStep = computed(() => chatImageProgress.currentStep.value);
const imageProgressTotalSteps = computed(() => chatImageProgress.totalSteps.value);

const editReasoningEffort = ref<Reasoning['effort']>(undefined);

function openAdvancedEditor() {
  isAdvancedEditorOpen.value = true;
}

function closeAdvancedEditor() {
  isAdvancedEditorOpen.value = false;
}

function handleAdvancedEditorUpdate({ content: newContent }: { content: string }) {
  editContent.value = newContent;
}

function handleAdvancedEditorModeUpdate({ mode }: { mode: 'advanced' | 'textarea' }) {
  setPreferredEditorMode({ mode });
}

let previewRequest = 0;
watch([() => props.chatId, () => props.message], () => {
  previewRequest += 1;
});
onUnmounted(() => {
  previewRequest += 1;
});

async function handlePreviewImage({ id }: { id: BinaryObjectId }) {
  const request = ++previewRequest;
  // Capture local attachment bytes before waiting for generated-image metadata.
  const allImages: BinaryObjectPreviewItem[] = attachments.value
    .filter((attachment): attachment is Exclude<Attachment, { status: 'missing' }> => attachment.status !== 'missing' && attachment.mimeType.startsWith('image/'))
    .map(attachment => ({
      id: attachment.binaryObjectId,
      mimeType: attachment.mimeType,
      size: attachment.size,
      createdAt: attachment.uploadedAt,
      name: attachment.originalName,
      memoryBlob: (() => {
        switch (attachment.status) {
        case 'memory': return attachment.blob;
        case 'persisted': return undefined;
        default: {
          const unhandled: never = attachment;
          throw new Error(`Unhandled attachment: ${unhandled}`);
        }
        }
      })(),
    }));
  const ids = new Set<BinaryObjectId>([id]);
  for (const element of messageRef.value?.querySelectorAll<HTMLElement>('.naidan-generated-image') ?? []) {
    if (element.dataset.id) {
      ids.add(toBinaryObjectId({ raw: element.dataset.id }));
    }
  }
  for (const binaryObjectId of ids) {
    if (allImages.some(image => image.id === binaryObjectId)) {
      continue;
    }
    const object = await storageService.getBinaryObject({ binaryObjectId });
    if (request !== previewRequest) {
      return;
    }
    if (object?.mimeType.startsWith('image/')) {
      allImages.push({ ...object, memoryBlob: undefined });
    }
  }
  if (request !== previewRequest || !allImages.some(image => image.id === id)) {
    return;
  }
  openPreview({ objects: allImages, initialId: id });
}

provide(MESSAGE_CONTEXTUAL_PREVIEW_KEY, handlePreviewImage);

type AttachmentImage = { attachment: Attachment, read?: ReturnType<typeof storageService.beginBinaryObjectRead> };
const attachmentImages = new Map<AttachmentId, AttachmentImage>();
const attachmentStorageRevision = ref(0);

function clearAttachmentUrl({ id }: { id: AttachmentId }): void {
  const url = attachmentUrls.value.get(id);
  if (url !== undefined) {
    attachmentUrls.value.delete(id);
    URL.revokeObjectURL(url);
  }
}

function releaseAttachmentImage({ id }: { id: AttachmentId }): void {
  attachmentImages.get(id)?.read?.release();
  attachmentImages.delete(id);
  clearAttachmentUrl({ id });
}

function sameAttachmentImage({ left, right }: { left: Attachment, right: Attachment }): boolean {
  if (left.binaryObjectId !== right.binaryObjectId || left.status !== right.status) {
    return false;
  }
  switch (left.status) {
  case 'memory': return right.status === 'memory' && left.blob === right.blob;
  case 'persisted': case 'missing': return true;
  default: throw new Error(String(left satisfies never));
  }
}

async function loadAttachmentImage({ entry }: { entry: AttachmentImage }): Promise<void> {
  const { attachment } = entry;
  const { id } = attachment;
  if (attachmentImages.get(id) !== entry) {
    return;
  }
  switch (attachment.status) {
  case 'memory':
    attachmentUrls.value.set(id, URL.createObjectURL(attachment.blob));
    break;
  case 'persisted':
    try {
      const read = storageService.beginBinaryObjectRead({
        binaryObjectId: attachment.binaryObjectId,
        onInvalidate({ reason }) {
          if (attachmentImages.get(id) !== entry) {
            return;
          }
          switch (reason) {
          case 'deleted': clearAttachmentUrl({ id });
            break;
          case 'provider-replaced':
            releaseAttachmentImage({ id });
            attachmentStorageRevision.value++;
            break;
          default: throw new Error(String(reason satisfies never));
          }
        },
      });
      entry.read = read;
      const blob = await read.readFile();
      if (blob && read.isCurrent() && attachmentImages.get(id) === entry) {
        attachmentUrls.value.set(id, URL.createObjectURL(blob));
      } else {
        read.stopWatchingFile();
      }
    } catch (error) {
      if (attachmentImages.get(id) === entry && (entry.read?.isCurrent() ?? true)) {
        entry.read?.stopWatchingFile();
        console.error('Failed to load persisted attachment:', error);
      }
    }
    break;
  case 'missing': break;
  default: throw new Error(String(attachment satisfies never));
  }
}

watch([() => attachments.value.map(attachment => ({ ...attachment })), () => props.isFirstInNode, attachmentStorageRevision], async ([items, first]) => {
  const visible = new Map((first ? items : []).map(attachment => [attachment.id, attachment]));
  for (const [id, entry] of attachmentImages) {
    const attachment = visible.get(id);
    if (attachment === undefined || !sameAttachmentImage({ left: entry.attachment, right: attachment })) {
      releaseAttachmentImage({ id });
    }
  }
  const pending: AttachmentImage[] = [];
  for (const [id, attachment] of visible) {
    if (!attachmentImages.has(id)) {
      const entry = { attachment };
      attachmentImages.set(id, entry);
      pending.push(entry);
    }
  }
  for (const entry of pending) {
    await loadAttachmentImage({ entry });
  }
}, { immediate: true });

const isMac = (() => {
  const t = typeof window;
  switch (t) {
  case 'undefined': return false;
  case 'object':
  case 'boolean':
  case 'string':
  case 'number':
  case 'function':
  case 'symbol':
  case 'bigint':
    return /Mac|iPod|iPhone|iPad/.test(navigator.platform);
  default: {
    const _ex: never = t;
    return _ex;
  }
  }
})();
const sendShortcutText = isMac ? 'Cmd + Enter' : 'Ctrl + Enter';

// Focus and move cursor to end when editing starts
watch(isEditing, (editing) => {
  if (editing) {
    editContent.value = stripNaidanSentinels({ content: rawContent.value });

    // Initialize reasoning effort from message if available, otherwise from current chat
    if (props.message.role === 'user' && props.message.lmParameters?.reasoning) {
      editReasoningEffort.value = props.message.lmParameters.reasoning.effort;
    } else {
      editReasoningEffort.value = chatReasoningEffort.value;
    }

    // Initialize image generation settings if it's an image request
    if (isImageRequestMsg.value) {
      editImageMode.value = true;
      const parsed = parseImageRequest({ content: rawContent.value });
      if (parsed) {
        editImageParams.value = {
          width: parsed.width ?? 512,
          height: parsed.height ?? 512,
          model: parsed.model || undefined,
          count: parsed.count ?? 1,
          steps: parsed.steps,
          seed: parsed.seed,
          persistAs: parsed.persistAs ?? 'original',
        };
      }
    } else {
      editImageMode.value = false;
    }

    // Auto-open tools if either image mode or non-default reasoning is active
    showImageSettings.value = editImageMode.value || editReasoningEffort.value !== undefined;

    nextTick(() => {
      if (textareaRef.value) {
        textareaRef.value.focus();
        // Move cursor to end
        textareaRef.value.selectionStart = textareaRef.value.value.length;
        textareaRef.value.selectionEnd = textareaRef.value.value.length;
      }
    });
  }
});

const versionInfo = computed(() => {
  if (!props.siblings || props.siblings.length <= 1) {
    return null;
  }
  const index = props.siblings.findIndex(m => m.id === props.message.id);
  return {
    current: index + 1,
    total: props.siblings.length,
    hasPrev: index > 0,
    hasNext: index < props.siblings.length - 1,
    prevId: index > 0 ? props.siblings[index - 1]?.id : null,
    nextId: index < props.siblings.length - 1 ? props.siblings[index + 1]?.id : null,
  };
});

function handleSaveEdit() {
  if (editContent.value.trim()) {
    let finalContent = editContent.value;
    if (editImageMode.value) {
      const marker = createImageRequestMarker({
        width: editImageParams.value.width,
        height: editImageParams.value.height,
        model: editImageParams.value.model,
        count: editImageParams.value.count,
        steps: editImageParams.value.steps,
        seed: editImageParams.value.seed,
        persistAs: editImageParams.value.persistAs,
      });
      finalContent = marker + '\n' + finalContent;
    }
    const lmParameters: LmParameters = {
      ...(settings.value.lmParameters || EMPTY_LM_PARAMETERS),
      stop: settings.value.lmParameters?.stop ? [...settings.value.lmParameters.stop] : undefined,
      reasoning: { effort: editReasoningEffort.value },
    };
    emit('edit', props.message.id, finalContent, lmParameters);
  }
  isEditing.value = false;
}

function handleCancelEdit() {
  editContent.value = stripNaidanSentinels({ content: rawContent.value });
  isEditing.value = false;
}

function handleClearContent() {
  editContent.value = '';
  nextTick(() => {
    textareaRef.value?.focus();
  });
}

onMounted(() => {
  transformersUnsubscribe = transformersJsService.subscribe({
    listener: ({ status: s }) => {
      transformersStatus.value = s;
    },
  });

});

onUnmounted(() => {
  for (const id of attachmentImages.keys()) {
    releaseAttachmentImage({ id });
  }

  if (transformersUnsubscribe) {
    transformersUnsubscribe();
  }
});

const messageRef = ref<HTMLElement | null>(null);

const displayContent = computed(() => {
  const mode = props.mode;
  switch (mode) {
  case 'content': {
    if (props.partContent !== undefined) {
      return props.partContent;
    }
    return getDisplayedMessageText({ message: props.message });
  }
  case 'thinking':
  case 'waiting':
  case 'tool_calls':
    return '';
  default: {
    const _ex: never = mode;
    return _ex;
  }
  }
});

const isImageResponse = computed(() => isImageGenerationProcessed({ content: rawContent.value }));

const speechText = computed(() => {
  const mode = props.mode;
  switch (mode) {
  case 'content': {
    const text = props.partContent !== undefined ? props.partContent : displayContent.value;
    if (!text) {
      return '';
    }
    if (isImageResponse.value) {
      return lazyStrings.MessageItem__image_generated();
    }
    return text.replace(/<[^>]*>/g, '');
  }
  case 'thinking':
  case 'waiting':
  case 'tool_calls':
    return '';
  default: {
    const _ex: never = mode;
    return _ex;
  }
  }
});

const isUser = computed((): boolean => {
  const node = props.message;
  switch (node.role) {
  case 'user': return true;
  case 'assistant':
  case 'system':
  case 'tool':
    return false;
  default: {
    const _ex: never = node;
    return (_ex as { role: string }).role === 'user';
  }
  }
});

const reasoningEffortLabel = computed(() => {
  const effort = (() => {
    switch (props.message.role) {
    case 'assistant':
      return props.message.lmParameters?.reasoning?.effort;
    case 'user':
    case 'system':
    case 'tool':
      return undefined;
    default: {
      const _ex: never = props.message;
      throw new Error(`Unhandled role: ${(_ex as { role: string }).role}`);
    }
    }
  })();

  if (effort === undefined) {
    return undefined;
  }

  switch (effort) {
  case 'none':
    return lazyStrings.MessageItem__off();
  case 'low':
  case 'medium':
  case 'high':
    return lazyStrings.MessageItem__think();
  default: {
    const _ex: never = effort;
    return _ex;
  }
  }
});

const reasoningEffortTooltip = computed(() => {
  const effort = (() => {
    switch (props.message.role) {
    case 'assistant':
      return props.message.lmParameters?.reasoning?.effort;
    case 'user':
    case 'system':
    case 'tool':
      return undefined;
    default: {
      const _ex: never = props.message;
      throw new Error(`Unhandled role: ${(_ex as { role: string }).role}`);
    }
    }
  })();

  if (effort === undefined) {
    return undefined;
  }

  switch (effort) {
  case 'none':
    return lazyStrings.MessageItem__think_disabled();
  case 'low':
  case 'medium':
  case 'high': {
    const effortLabel = (() => {
      switch (effort) {
      case 'low':
        return lazyStrings.MessageItem__low();
      case 'medium':
        return lazyStrings.MessageItem__medium();
      case 'high':
        return lazyStrings.MessageItem__high();
      default: {
        const _ex: never = effort;
        return _ex;
      }
      }
    })();
    if (effortLabel === undefined) {
      return undefined;
    }
    return lazyStrings.MessageItem__think_effort_note({ effortLabel });
  }
  default: {
    const _ex: never = effort;
    return _ex;
  }
  }
});

const hasThinking = computed(() => props.message.role === 'assistant' && getAssistantDisplayParts({ message: props.message }).some(part => part.type === 'reasoning'));

const thinkingIsActive = computed(() => props.isThinkingActive ?? (props.isGenerating && !messageError.value && props.message.role === 'assistant' && props.message.interruption === undefined && getAssistantDisplayParts({ message: props.message }).some(part => part.type === 'reasoning' && part.completeness === 'partial')));

function formatSize({ bytes }: { bytes: number | undefined }): string {
  if (bytes === undefined) {
    return '0 B';
  }
  const units = ['B', 'KB', 'MB', 'GB'];
  let size = bytes;
  let unitIndex = 0;
  while (size >= 1024 && unitIndex < units.length - 1) {
    size /= 1024;
    unitIndex++;
  }
  return `${size.toFixed(1)} ${units[unitIndex]}`;
}

const showHeader = computed(() => props.flow.position === 'standalone' || props.flow.position === 'start');
const isNested = computed(() => props.flow.nesting === 'inside-group');

defineExpose({
  ...((__BUILD_MODE_IS_TEST__ && {
    TEST_ONLY: {
      openAdvancedEditor,
      handleAdvancedEditorModeUpdate,
    },
  }) || {}),
});
</script>

<template>
  <div
    v-if="!(isGenerating && (transformersStatus === 'loading' || transformersStatus === 'error') && endpointType === 'transformers_js')"
    ref="messageRef"
    :tw-class="['flex flex-col gap-2 group transition-colors',
                isNested ? 'px-5' : 'p-5',
                {
                  'bg-gray-50/30 dark:bg-gray-800/20': !isUser && !isNested,
                  'border-t border-gray-100 dark:border-gray-800/50': !isUser && !isNested && (flow.position === 'standalone' || flow.position === 'start'),
                  'border-b border-gray-100 dark:border-gray-800/50': !isUser && !isNested && (flow.position === 'standalone' || flow.position === 'end'),
                  'pt-2': !isUser && (isNested || flow.position === 'middle' || flow.position === 'end'),
                  'pb-2': !isUser && (isNested || flow.position === 'start' || flow.position === 'middle')
                }
    ]"
  >
    <div v-if="showHeader && isFirstInTurn && !isNested" tw-class="flex items-center gap-3 mb-1">
      <div tw-class="w-8 h-8 rounded-xl flex items-center justify-center shadow-sm border border-gray-100 dark:border-gray-700 bg-white dark:bg-gray-800">
        <UserIcon v-if="isUser" tw-class="w-4 h-4 text-gray-500" />
        <BirdIcon v-else tw-class="w-4 h-4 text-blue-600 dark:text-blue-400" />
      </div>
      <div tw-class="text-[10px] font-bold text-gray-400 dark:text-gray-500 flex items-center gap-2">
        <span v-if="isUser" tw-class="text-gray-800 dark:text-gray-200 uppercase tracking-widest">{{ lazyStrings.MessageItem__you() }}</span>
        <template v-else>
          <span>{{ message.modelId || lazyStrings.SHARED__assistant() }}</span>
          <div
            v-if="reasoningEffortLabel"
            tw-class="flex items-center gap-1 ml-1 text-[8px] font-mono text-gray-400 dark:text-gray-500 leading-none cursor-help"
            :title="reasoningEffortTooltip"
            data-testid="reasoning-effort-badge"
          >
            <BrainIcon tw-class="w-2.5 h-2.5" />
            <span>{{ reasoningEffortLabel }}</span>
          </div>
          <div tw-class="flex items-center gap-1 group/msg-header-tools">
            <SpeechControl v-if="speechText !== undefined && !isImageResponse && !isImageGenerationPending({ content: rawContent })" :message-id="message.id" :content="speechText" :is-generating="isGenerating" />

            <!-- Header Extensions Slot (Seamless transition) -->
            <div v-if="showExtensions && speechText !== undefined" class="animate-in slide-in-from-left-1 fade-in" tw-class="flex items-center gap-1 mx-1 duration-200">
              <SpeechLanguageSelector :message-id="message.id" :content="speechText" is-mini align="down" />
              <!-- Future tools here -->
            </div>

            <button
              v-if="isGenerating"
              @click="emit('abort')"
              tw-class="p-1 rounded-lg text-gray-400 hover:text-red-500 dark:text-gray-500 dark:hover:text-red-400 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
              :title="lazyStrings.MessageItem__stop_generation()"
              data-testid="message-abort-button"
            >
              <SquareIcon tw-class="w-3 h-3" />
            </button>

            <!-- Generic More Button (Absolute Right Anchor for Header) -->
            <button
              v-if="!isImageResponse && !isImageGenerationPending({ content: rawContent })"
              @click="showExtensions = !showExtensions"
              :tw-class="['p-1 rounded-lg transition-colors', showExtensions ? 'text-blue-600 bg-blue-50 dark:bg-blue-900/20' : 'text-gray-400 hover:text-gray-600 dark:hover:text-gray-300']"
              :title="lazyStrings.MessageItem__more_message_tools()"
            >
              <MoreHorizontalIcon tw-class="w-3.5 h-3.5" />
            </button>
          </div>
        </template>
      </div>
    </div>

    <div :tw-class="isEditing ? 'overflow-visible' : 'overflow-hidden'">
      <!-- Attachments (Only shown in the first part of a node if any) -->
      <div v-if="isFirstInNode && attachments && attachments.length > 0" tw-class="flex flex-wrap gap-2 mb-3">
        <div v-for="(att, idx) in attachments" :key="idToRaw({ id: att.id })" tw-class="relative group/att">
          <template v-if="att.status !== 'missing' && attachmentUrls.get(att.id)">
            <img
              :ref="attachmentImageRef({ id: att.id })"
              :src="attachmentUrls.get(att.id)"
              data-testid="message-attachment-image"
              @click="handlePreviewImage({ id: att.binaryObjectId })"
              tw-class="max-w-[300px] max-h-[300px] object-contain rounded-xl border border-gray-100 dark:border-gray-700 shadow-sm cursor-pointer hover:opacity-95 transition-opacity"
            />
            <div v-if="attachments.length > 1" tw-class="absolute bottom-2 left-2 z-10">
              <ImageIndexBadge :index="idx + 1" :total="attachments.length" />
            </div>
            <a
              :href="attachmentUrls.get(att.id)"
              :download="att.originalName"
              class="touch-visible" tw-class="absolute top-2 right-2 p-1.5 bg-white/90 dark:bg-gray-800/90 backdrop-blur-sm border border-gray-100 dark:border-gray-700 rounded-lg text-gray-500 hover:text-blue-600 dark:hover:text-blue-400 shadow-sm opacity-0 group-hover/att:opacity-100 transition-all z-10"
              :title="lazyStrings.MessageItem__download_image()"
              data-testid="download-attachment"
            >
              <DownloadIcon tw-class="w-4 h-4" />
            </a>
          </template>
          <template v-else>
            <div tw-class="flex items-center gap-2 px-3 py-2 bg-gray-50 dark:bg-gray-800 rounded-xl border border-gray-100 dark:border-gray-700 text-xs text-gray-500">
              <AlertTriangleIcon tw-class="w-3.5 h-3.5 text-amber-500" />
              <span>{{ lazyStrings.MessageItem__image_missing({ fileName: att.originalName, fileSize: formatSize({ bytes: att.size }) }) }}</span>
            </div>
          </template>
        </div>
      </div>

      <ResourceLoadCspHint :resources="attachmentLoadSources" tw-class="mb-3" />

      <MessageThinking
        v-if="mode === 'thinking'"
        :message="message"
        :part-content="partContent"
        :is-active="thinkingIsActive"
        :no-margin="isNested"
        :trailing-inline="showGeneratingIndicator ? markRaw(GeneratingIndicator) : undefined"
      />

      <!-- Content -->
      <div v-if="isEditing" tw-class="mt-1" data-testid="edit-mode">
        <!-- Edit mode remains full-content for now -->
        <div tw-class="border border-gray-200 dark:border-gray-600 rounded-xl bg-white dark:bg-gray-800 shadow-sm focus-within:ring-2 focus-within:ring-blue-500/20 focus-within:border-blue-500 transition-all overflow-visible">
          <textarea
            ref="textareaRef"
            v-model="editContent"
            @keydown.enter.ctrl.prevent="handleSaveEdit"
            @keydown.enter.meta.prevent="handleSaveEdit"
            @keydown.esc.prevent="handleCancelEdit"
            tw-class="w-full p-4 bg-transparent text-gray-800 dark:text-gray-100 text-sm focus:outline-none h-32 resize-none"
            data-testid="edit-textarea"
          ></textarea>

          <div tw-class="flex items-center justify-between px-3 pb-3">
            <div tw-class="flex items-center gap-1">
              <button
                v-if="canGenerateImage || true"
                @click="showImageSettings = !showImageSettings"
                :tw-class="['p-2 rounded-xl transition-colors', showImageSettings || editImageMode || editReasoningEffort !== undefined ? 'text-blue-600 bg-blue-50 dark:bg-blue-900/20 ring-2 ring-blue-500/20' : 'text-gray-400 hover:text-blue-600 dark:hover:text-blue-400 hover:bg-gray-50 dark:hover:bg-gray-800']"
                :title="lazyStrings.MessageItem__tools()"
                data-testid="toggle-edit-image-mode"
              >
                <Settings2Icon tw-class="w-5 h-5" />
              </button>
              <button
                @click="openAdvancedEditor"
                tw-class="p-2 rounded-xl text-gray-400 hover:text-blue-600 dark:hover:text-blue-400 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors"
                :title="lazyStrings.MessageItem__open_advanced_editor()"
                data-testid="open-advanced-editor-button"
              >
                <FileEditIcon tw-class="w-5 h-5" />
              </button>
            </div>
            <div tw-class="flex items-center gap-2">
              <button
                v-if="editContent"
                @click="handleClearContent"
                tw-class="flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800 rounded-lg transition-colors"
                :title="lazyStrings.MessageItem__clear_all_text()"
                data-testid="clear-edit-content"
              >
                <XCircleIcon tw-class="w-3.5 h-3.5" />
                <span>{{ lazyStrings.MessageItem__clear() }}</span>
              </button>
              <button @click="handleCancelEdit" tw-class="px-3 py-1.5 text-xs font-bold text-gray-500 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg transition-colors">{{ lazyStrings.MessageItem__cancel() }}</button>
              <button @click="handleSaveEdit" tw-class="px-4 py-1.5 text-xs font-bold bg-blue-600 text-white rounded-xl hover:bg-blue-700 transition-all flex items-center gap-2 shadow-lg shadow-blue-500/30" data-testid="save-edit">
                <span>{{ isUser ? lazyStrings.MessageItem__send_and_branch() : lazyStrings.MessageItem__update_and_branch() }}</span>
                <span tw-class="opacity-60 text-[9px] border border-white/20 px-1 rounded font-medium">{{ sendShortcutText }}</span>
              </button>
            </div>
          </div>

          <!-- Inline Experimental Tools (if active) -->
          <div v-if="showImageSettings" tw-class="border-t border-gray-100 dark:border-gray-700 bg-gray-50/50 dark:bg-gray-900/20 py-1" data-testid="embedded-experimental-tools">
            <div tw-class="px-3 py-1.5 text-[10px] font-bold text-gray-400 uppercase tracking-widest border-b dark:border-gray-700 mb-1">
              {{ lazyStrings.MessageItem__options_tools() }}
            </div>
            <ReasoningSettings
              :selected-effort="editReasoningEffort"
              @update:effort="e => editReasoningEffort = e"
            />
            <ImageGenerationSettings
              :can-generate-image="canGenerateImage ?? false"
              :is-processing="isProcessing ?? false"
              :is-image-mode="editImageMode"
              :selected-width="editImageParams.width"
              :selected-height="editImageParams.height"
              :selected-count="editImageParams.count"
              :selected-steps="editImageParams.steps"
              :selected-seed="editImageParams.seed"
              :selected-persist-as="editImageParams.persistAs"
              :available-image-model-ids="availableImageModelIds ?? []"
              :selected-image-model-id="editImageParams.model"
              @toggle-image-mode="editImageMode = !editImageMode"
              @update:resolution="(w, h) => { editImageParams.width = w; editImageParams.height = h; }"
              @update:count="c => editImageParams.count = c"
              @update:steps="s => editImageParams.steps = s"
              @update:seed="s => editImageParams.seed = s"
              @update:persist-as="f => editImageParams.persistAs = f"
              @update:model="m => editImageParams.model = m"
            />
          </div>
        </div>
      </div>
      <div v-else>
        <LlamaCppBrowserLoadingIndicator
          v-if="showLlamaCppStatus"
          scope="inference"
          :waiting="mode === 'waiting' && !displayContent && !hasThinking && message.role === 'assistant' && !messageError && !isImageGenerationPending({ content: rawContent })"
          :is-nested="isNested"
        />
        <!-- Content Display (Always shown if present) -->
        <div v-if="displayContent" data-testid="message-content">
          <BlockMarkdownRenderer
            :content="displayContent"
            :trailing-inline="showGeneratingIndicator && !!displayContent ? markRaw(GeneratingIndicator) : undefined"
          />
        </div>

        <ToolCallDraftItem
          v-for="draft in toolCallDrafts"
          :key="draft.partId"
          :draft="draft"
        />

        <!-- AI Image Synthesis Loader (Componentized) -->
        <!-- Show the image loader for both initial waiting and incremental content updates. -->
        <ImageConjuringLoader
          v-if="(mode === 'content' || mode === 'waiting') && isImageGenerationPending({ content: rawContent }) && message.role === 'assistant' && !messageError"
          v-bind="getImageGenerationProgress({ content: rawContent })"
          :current-step="isGenerating ? imageProgressCurrentStep : undefined"
          :total-steps="isGenerating ? imageProgressTotalSteps : undefined"
        />

        <!-- Loading State (Initial Wait for regular text) -->
        <AssistantWaitingIndicator
          v-else-if="!showLlamaCppStatus && mode === 'waiting' && !displayContent && !hasThinking && message.role === 'assistant' && !messageError && !isImageGenerationPending({ content: rawContent })"
          :is-nested="isNested"
          data-testid="loading-indicator"
        />

        <!-- Error State (Appended below content) -->
        <div v-if="isLastInNode && messageError" tw-class="mt-2 p-3 bg-red-50 dark:bg-red-900/20 border border-red-100 dark:border-red-800 rounded-xl text-red-600 dark:text-red-400 text-sm flex flex-col gap-2 items-start" data-testid="error-message">
          <div tw-class="flex items-center gap-2 font-bold">
            <AlertTriangleIcon tw-class="w-4 h-4" />
            <span>{{ lazyStrings.MessageItem__generation_failed() }}</span>
          </div>
          <LlamaCppBrowserErrorDetails v-if="llamaError" :summary="llamaError.summary" :details="llamaError.details" tw-class="w-full" />
          <div v-else tw-class="opacity-90">{{ messageError }}</div>
          <CspLmEndpointHint :activity-for-display-only="undefined" :fake-lm-debug-mode-status="undefined" :endpoint="endpoint" :operation="isImageRequestMsg ? 'image' : 'chat'" presentation="error" />
          <button
            @click="emit('regenerate', message.id)"
            tw-class="mt-1 px-3 py-1.5 bg-white dark:bg-gray-800 border border-red-200 dark:border-red-700 hover:bg-red-50 dark:hover:bg-red-900/30 text-red-600 dark:text-red-400 rounded-lg text-xs font-bold transition-colors flex items-center gap-2"
            data-testid="retry-button"
          >
            <RefreshCwIcon tw-class="w-3.5 h-3.5" />
            <span>{{ lazyStrings.MessageItem__retry() }}</span>
          </button>
        </div>

        <div v-if="isLastInNode" :tw-class="['flex items-center justify-between min-h-[28px]', isNested ? 'mt-1' : 'mt-3']" data-testid="message-actions-wrapper">
          <!-- Version Paging -->
          <div v-if="versionInfo" class="message-version-paging" tw-class="flex items-center gap-2 text-[10px] font-bold text-gray-400 uppercase tracking-widest bg-gray-50 dark:bg-gray-800 px-2 py-0.5 rounded-lg border border-gray-100 dark:border-gray-700" data-testid="version-paging">
            <button
              @click="versionInfo.prevId && emit('switch-version', versionInfo.prevId)"
              :disabled="!versionInfo.hasPrev"
              tw-class="p-1 hover:text-blue-600 disabled:opacity-20 transition-colors"
            >
              <ChevronLeftIcon tw-class="w-3 h-3" />
            </button>
            <span tw-class="min-w-[2.5rem] text-center">{{ versionInfo.current }} / {{ versionInfo.total }}</span>
            <button
              @click="versionInfo.nextId && emit('switch-version', versionInfo.nextId)"
              :disabled="!versionInfo.hasNext"
              tw-class="p-1 hover:text-blue-600 disabled:opacity-20 transition-colors"
            >
              <ChevronRightIcon tw-class="w-3 h-3" />
            </button>
          </div>
          <div v-else></div>

          <!-- Metrics stay before the entire actions/extension group. -->
          <div tw-class="ml-auto flex min-w-0 flex-wrap items-center justify-end gap-1">
            <GenerationSpeed v-if="generationMetrics !== undefined" :presentation="generationMetrics" />
            <MessageActions
              v-if="speechText !== undefined"
              :chat-id="chatId"
              :message="message"
              :is-image-response="isImageResponse"
              :is-user="isUser"
              :is-generating="isGenerating"
              v-model:show-extensions="showExtensions"
              :speech-text="speechText"
              :display-content="displayContent"
              @regenerate="id => emit('regenerate', id)"
              @edit="(id, content, params) => emit('edit', id, content, params)"
              @fork="id => emit('fork', id)"
              @enter-edit-mode="isEditing = true"
              @show-diff="showDiffModal = true"
            />
          </div>

        </div>
      </div>
    </div>

    <!-- Version History Diff Modal -->
    <MessageDiffModal
      v-if="showDiffModal"
      :is-open="showDiffModal"
      :siblings="siblings || []"
      :current-message-id="message.id"
      @close="showDiffModal = false"
      data-testid="message-diff-modal"
    />

    <Teleport to="body">
      <div v-if="isAdvancedEditorOpen" tw-class="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-10 bg-black/50 backdrop-blur-sm">
        <div tw-class="w-full max-w-5xl h-full max-h-[90vh]">
          <AdvancedTextEditor
            :initial-value="editContent"
            :title="undefined"
            :mode="preferredEditorMode"
            @update:content="handleAdvancedEditorUpdate"
            @update:mode="handleAdvancedEditorModeUpdate"
            @close="closeAdvancedEditor"
          />
        </div>
      </div>
    </Teleport>
  </div>
</template>

<style scoped>
/* Dropdown Transition */
.dropdown-enter-active,
.dropdown-leave-active {
  transition: all 0.2s ease;
}

.dropdown-enter-from,
.dropdown-leave-to {
  opacity: 0;
  transform: scale(0.95) translateY(10px);
}
</style>
