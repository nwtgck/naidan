<script setup lang="ts">
import { ensureStrings, lazyStrings } from '@/strings';
import { ref, computed, watch } from 'vue';
import { BugIcon, XIcon, MessageSquareIcon, NetworkIcon, FileCodeIcon, HighlighterIcon, ZapOffIcon, ChevronLeftIcon, ChevronRightIcon, EyeIcon, EyeOffIcon, CornerUpRightIcon, CopyIcon, CheckIcon } from 'lucide-vue-next';
import ChatDebugTreeNode from './ChatDebugTreeNode.vue';
import BinaryObjectPreviewModal from './BinaryObjectPreviewModal.vue';
import type { BinaryObjectPreviewItem } from '@/composables/useImagePreview';
import { storageService } from '@/storage/service';
import { useRouter } from 'vue-router';
import { useGlobalEvents } from '@/composables/useGlobalEvents';
import type { Attachment, Chat, MessageBranch, MessageNode } from '@/01-models/types';
import AllowedHtmlView from '@/components/common/AllowedHtmlView.vue';
import { allowedHtml, jsonToHighlightedHtml } from '@/logic/security/allowedHtml';
import { FAKE_LM_ENDPOINT_URL, useFakeLmDebugMode } from '@/features/fake-lm';
import { useSettings } from '@/composables/useSettings';
import { idToRaw, toBinaryObjectId } from '@/01-models/ids';
import type { BinaryObjectId, MessageId } from '@/01-models/ids';
import { inspectDebugImages } from '@/logic/chat-debug-images';
import { getChatBranchIterator } from '@/logic/chat-tree';
import { onUnmounted } from 'vue';

const props = defineProps<{
  show: boolean,
  chat: Readonly<Chat> | undefined,
  activeMessages: ReadonlyArray<MessageNode>,
}>();

const emit = defineEmits<{
  (e: 'close'): void,
  (e: 'enable-fake-lm'): void,
}>();

const router = useRouter();
const { addErrorEvent } = useGlobalEvents();
const { fakeLmDebugModeAvailability } = useFakeLmDebugMode();
const { settings } = useSettings();
const fakeLmDebugModeStatus = computed(() => settings.value.experimental?.fakeLm ?? 'disabled');
const mode = ref<'active' | 'tree' | 'raw'>('active');
const isHighlightEnabled = ref(true);
const isContentCollapsed = ref(false);
const selectedNode = ref<Readonly<MessageNode> | null>(null);
const isTreeMapCollapsed = ref(false);
const rawJsonScope = ref<'full-chat' | 'current-thread'>('full-chat');
const rawJsonCopied = ref(false);
let rawJsonCopyRequestId = 0;

const activeIds = computed(() => new Set(props.activeMessages.map(m => m.id)));
const canEnableFakeLmForChat = computed(() => fakeLmDebugModeAvailability.value === 'available');
const fakeLmButtonTitle = computed(() => {
  if (!canEnableFakeLmForChat.value) {
    return lazyStrings.ChatDebugInspector__fake_lm_is_only_available_in_hosted_builds();
  }

  return lazyStrings.ChatDebugInspector__set_this_chat_to_ollama_and_enable_global_fake_lm_debug_mode({ endpointUrl: FAKE_LM_ENDPOINT_URL });
});

function handleSelectNode({ node }: { node: Readonly<MessageNode> }) {
  selectedNode.value = node;
}

function handleOpenMessage({ messageId }: { messageId: MessageId }) {
  const query = { ...(router.currentRoute.value.query ?? {}) };
  delete query.leaf;
  router.push({ query: { ...query, 'message-id': idToRaw({ id: messageId }) } });
  emit('close');
}

// Resolve only the selected branch; a removed node must not silently select a sibling.
const selectedPath = computed(() => {
  if (!selectedNode.value || !props.chat) {
    return [];
  }
  const path = [...getChatBranchIterator({ chat: { ...props.chat, currentLeafId: selectedNode.value.id } })];
  return path.at(-1)?.id === selectedNode.value.id ? path : [];
});

// Attachment Preview Logic
const previewObjects = ref<BinaryObjectPreviewItem[]>([]);
const previewInitialId = ref<BinaryObjectId | null>(null);

let previewRequest = 0;
watch([() => props.show, mode, () => props.chat, () => selectedNode.value?.id], () => {
  previewRequest += 1;
  previewObjects.value = [];
  previewInitialId.value = null;
});
onUnmounted(() => {
  previewRequest += 1;
});

function previewItemForAttachment({ attachment }: { attachment: Exclude<Attachment, { status: 'missing' }> }): BinaryObjectPreviewItem {
  const memoryBlob = (() => {
    switch (attachment.status) {
    case 'memory': return attachment.blob;
    case 'persisted': return undefined;
    default: throw new Error(String(attachment satisfies never));
    }
  })();
  return {
    id: attachment.binaryObjectId,
    name: attachment.originalName,
    mimeType: attachment.mimeType,
    size: attachment.size,
    createdAt: attachment.uploadedAt,
    memoryBlob,
  };
}

async function handlePreviewAttachment({ binaryObjectId, source }: {
  binaryObjectId: BinaryObjectId, source: Exclude<Attachment, { status: 'missing' }> | 'stored' | undefined,
}) {
  const request = ++previewRequest;
  const allImageIds = new Set<BinaryObjectId>();
  const attachmentImages = new Map<BinaryObjectId, BinaryObjectPreviewItem>();

  // Determine which nodes to scan based on the current mode
  const nodesToScan = (() => {
    const m = mode.value;
    switch (m) {
    case 'tree': return selectedPath.value;
    case 'active': return props.activeMessages;
    case 'raw': return [];
    default: {
      const _ex: never = m;
      return _ex;
    }
    }
  })();

  // Helper to extract IDs from a node
  const extractIds = async ({ node }: { node: MessageNode }): Promise<void> => {
    for (const part of node.parts) {
      if (part.type === 'attachment' && part.attachment.status !== 'missing' && part.attachment.mimeType.startsWith('image/')) {
        const attachment = part.attachment;
        allImageIds.add(attachment.binaryObjectId);
        const preview = previewItemForAttachment({ attachment });
        if (typeof source === 'string' && attachment.binaryObjectId === binaryObjectId && preview.memoryBlob !== undefined) {
          continue;
        }
        attachmentImages.set(attachment.binaryObjectId, preview);
      }
    }
    const inspection = inspectDebugImages({ message: node });
    for (const { image } of inspection.images) {
      allImageIds.add(toBinaryObjectId({ raw: image.binaryObjectId }));
    }
    for (const details of inspection.errors) {
      addErrorEvent({ source: 'ChatDebugInspector:handlePreviewAttachment', message: await ensureStrings.ChatDebugInspector__failed_to_parse_image_metadata_during_preview_collection(), details });
    }
  };

  // Traverse the relevant nodes
  for (const node of nodesToScan) {
    await extractIds({ node });
  }

  // Ensure the clicked one is in the set
  allImageIds.add(binaryObjectId);
  if (typeof source === 'object') {
    attachmentImages.set(binaryObjectId, previewItemForAttachment({ attachment: source }));
  }

  // Fetch metadata for all found images
  const objects: BinaryObjectPreviewItem[] = [];
  for (const id of allImageIds) {
    const attachment = attachmentImages.get(id);
    if (attachment) {
      objects.push(attachment);
      continue;
    }
    const obj = await storageService.getBinaryObject({ binaryObjectId: id });
    if (request !== previewRequest) {
      return;
    }
    if (obj && obj.mimeType.startsWith('image/')) {
      objects.push({ ...obj, memoryBlob: undefined });
    }
  }

  // Sort by creation date if available, otherwise keep order
  objects.sort((a, b) => (a.createdAt || 0) - (b.createdAt || 0));

  if (request === previewRequest && props.show && objects.length > 0) {
    previewObjects.value = objects;
    previewInitialId.value = binaryObjectId;
  }
}

function handleEnableFakeLm() {
  if (!canEnableFakeLmForChat.value) {
    return;
  }

  emit('enable-fake-lm');
}

function handleClose() {
  emit('close');
}

function buildCurrentThreadRoot({ messages }: { messages: ReadonlyArray<MessageNode> }): MessageBranch {
  let items: MessageNode[] = [];

  for (let index = messages.length - 1; index >= 0; index -= 1) {
    const message = messages[index];
    if (message === undefined) {
      continue;
    }

    items = [{
      ...message,
      replies: {
        ...message.replies,
        items,
      },
    }];
  }

  return { items };
}

const rawJsonText = computed(() => {
  const scope = rawJsonScope.value;
  switch (scope) {
  case 'full-chat':
    return JSON.stringify(props.chat, null, 2) ?? '';
  case 'current-thread': {
    if (props.chat === null || props.chat === undefined) {
      return JSON.stringify(props.chat, null, 2) ?? '';
    }

    return JSON.stringify({
      ...props.chat,
      root: buildCurrentThreadRoot({ messages: props.activeMessages }),
    }, null, 2) ?? '';
  }
  default: {
    const _ex: never = scope;
    throw new Error(`Unhandled raw JSON scope: ${_ex}`);
  }
  }
});

watch(
  () => {
    const m = mode.value;
    switch (m) {
    case 'active':
    case 'tree':
      return null;
    case 'raw':
      return rawJsonText.value;
    default: {
      const _ex: never = m;
      throw new Error(`Unhandled mode: ${_ex}`);
    }
    }
  },
  () => {
    rawJsonCopyRequestId += 1;
    rawJsonCopied.value = false;
  },
);

const rawJsonOutput = computed(() => {
  const m = mode.value;
  switch (m) {
  case 'active':
  case 'tree':
    return allowedHtml``;
  case 'raw':
    return jsonToHighlightedHtml({
      json: rawJsonText.value,
      highlight: isHighlightEnabled.value,
      keyStyle: 'raw',
    });
  default: {
    const _ex: never = m;
    throw new Error(`Unhandled mode: ${_ex}`);
  }
  }
});

async function handleCopyRawJson(): Promise<void> {
  const json = rawJsonText.value;
  const requestId = rawJsonCopyRequestId + 1;
  rawJsonCopyRequestId = requestId;
  rawJsonCopied.value = false;

  try {
    await navigator.clipboard.writeText(json);
    if (requestId !== rawJsonCopyRequestId) {
      return;
    }

    rawJsonCopied.value = true;
    setTimeout(() => {
      if (requestId === rawJsonCopyRequestId) {
        rawJsonCopied.value = false;
      }
    }, 2000);
  } catch (error) {
    if (requestId === rawJsonCopyRequestId) {
      rawJsonCopied.value = false;
    }
    console.error('Failed to copy Chat Inspector JSON:', error);
  }
}


defineExpose({
  ...((__BUILD_MODE_IS_TEST__ && {
    TEST_ONLY: {
      // Export internal state and logic used only for testing here. Do not reference these in production logic.
    },
  }) || {}),
});
</script>

<template>
  <Transition name="modal">
    <div
      v-if="show"
      tw-class="fixed inset-0 z-[100] flex items-center justify-center p-2 bg-black/60 backdrop-blur-sm focus:outline-none"
      @click.self="handleClose"
      @keydown.esc="handleClose"
      tabindex="-1"
      data-testid="chat-inspector"
    >
      <div class="modal-content-zoom inspector-shell" tw-class="bg-white dark:bg-gray-900 rounded-[24px] shadow-2xl max-w-7xl w-full h-[98vh] flex flex-col overflow-hidden border border-gray-100 dark:border-white/5 font-mono text-xs">
        <!-- Header -->
        <div class="inspector-header" tw-class="bg-gray-50/50 dark:bg-white/5 border-b border-gray-100 dark:border-white/5 shrink-0 font-sans" data-testid="chat-inspector-header">
          <div class="inspector-heading" tw-class="min-w-0 flex items-center gap-2" data-testid="chat-inspector-heading">
            <div tw-class="w-[32px] h-[32px] shrink-0 flex items-center justify-center bg-blue-500/10 rounded-lg">
              <BugIcon tw-class="w-4 h-4 shrink-0 text-blue-500" aria-hidden="true" />
            </div>
            <div tw-class="min-w-0">
              <h3 tw-class="truncate text-sm leading-tight font-bold text-gray-800 dark:text-white" :title="lazyStrings.ChatDebugInspector__chat_inspector()">{{ lazyStrings.ChatDebugInspector__chat_inspector() }}</h3>
              <p tw-class="truncate text-xs leading-tight text-gray-500 dark:text-gray-400" :title="lazyStrings.ChatDebugInspector__data_explorer()">{{ lazyStrings.ChatDebugInspector__data_explorer() }}</p>
            </div>
          </div>

          <div class="inspector-toolbar" tw-class="min-w-0 flex flex-wrap items-center gap-2" data-testid="chat-inspector-toolbar">
            <!-- Mode Switcher -->
            <div tw-class="grid grid-cols-3 min-w-0 flex-[1_1_16rem] gap-0.5 bg-gray-100 dark:bg-gray-800 rounded-lg p-0.5" data-testid="chat-inspector-mode-selector">
              <button
                v-for="m in ([{id: 'active', icon: MessageSquareIcon, label: lazyStrings.ChatDebugInspector__active()}, {id: 'tree', icon: NetworkIcon, label: lazyStrings.ChatDebugInspector__tree()}, {id: 'raw', icon: FileCodeIcon, label: lazyStrings.ChatDebugInspector__json()}] as const)"
                :key="m.id"
                type="button"
                @click="mode = m.id"
                :aria-pressed="mode === m.id"
                :aria-label="m.label"
                :title="m.label"
                :data-testid="`chat-inspector-mode-${m.id}`"
                :tw-class="['min-w-0 h-[36px] px-2 rounded-md transition-colors flex items-center justify-center gap-1.5 text-xs font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-inset', mode === m.id ? 'bg-white dark:bg-gray-700 shadow-sm text-blue-600 dark:text-blue-400' : 'text-gray-500 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white hover:bg-white/60 dark:hover:bg-white/5']"
              >
                <component :is="m.icon" tw-class="w-4 h-4 shrink-0" aria-hidden="true" />
                <span tw-class="truncate">{{ m.label }}</span>
              </button>
            </div>

            <div tw-class="min-w-0 max-w-full flex flex-wrap items-center gap-2" data-testid="chat-inspector-utility-actions">
              <!-- Fake LM Shortcut -->
              <button
                type="button"
                @click="handleEnableFakeLm"
                :tw-class="['min-w-0 max-w-full h-[36px] px-2 rounded-lg border transition-colors flex items-center justify-center gap-1.5 text-xs font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2 dark:focus-visible:ring-offset-gray-900', canEnableFakeLmForChat ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-700 dark:text-emerald-400 hover:bg-emerald-500/20' : 'bg-gray-100 dark:bg-gray-800 border-transparent text-gray-400 dark:text-gray-500 cursor-not-allowed']"
                :disabled="!canEnableFakeLmForChat"
                :title="fakeLmButtonTitle"
                data-testid="chat-inspector-enable-fake-lm"
              >
                <BugIcon tw-class="w-4 h-4 shrink-0" aria-hidden="true" />
                <span tw-class="truncate">{{ lazyStrings.ChatDebugInspector__fake_lm() }}</span>
                <span
                  v-if="fakeLmDebugModeStatus === 'enabled'"
                  tw-class="shrink-0 rounded-full bg-emerald-500/15 px-1.5 py-0.5 text-xs"
                  data-testid="chat-inspector-fake-lm-status"
                >{{ lazyStrings.ChatDebugInspector__on() }}</span>
              </button>

              <!-- Global Highlighting Toggle -->
              <button
                type="button"
                @click="isHighlightEnabled = !isHighlightEnabled"
                :tw-class="['w-[36px] h-[36px] shrink-0 rounded-lg border transition-colors flex items-center justify-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2 dark:focus-visible:ring-offset-gray-900', isHighlightEnabled ? 'bg-blue-500/10 border-blue-500/20 text-blue-600 dark:text-blue-400 hover:bg-blue-500/20' : 'bg-gray-100 dark:bg-gray-800 border-transparent text-gray-500 dark:text-gray-400 hover:bg-gray-200 dark:hover:bg-gray-700']"
                :aria-pressed="isHighlightEnabled"
                :aria-label="lazyStrings.ChatDebugInspector__toggle_highlighting()"
                :title="lazyStrings.ChatDebugInspector__toggle_highlighting()"
                data-testid="chat-inspector-toggle-highlighting"
              >
                <component :is="isHighlightEnabled ? HighlighterIcon : ZapOffIcon" tw-class="w-4 h-4 shrink-0" aria-hidden="true" />
              </button>

              <!-- Content Collapse Toggle -->
              <button
                type="button"
                @click="isContentCollapsed = !isContentCollapsed"
                :tw-class="['w-[36px] h-[36px] shrink-0 rounded-lg border transition-colors flex items-center justify-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2 dark:focus-visible:ring-offset-gray-900', isContentCollapsed ? 'bg-blue-500/10 border-blue-500/20 text-blue-600 dark:text-blue-400 hover:bg-blue-500/20' : 'bg-gray-100 dark:bg-gray-800 border-transparent text-gray-500 dark:text-gray-400 hover:bg-gray-200 dark:hover:bg-gray-700']"
                :aria-pressed="isContentCollapsed"
                :aria-label="lazyStrings.ChatDebugInspector__toggle_content_collapse()"
                :title="lazyStrings.ChatDebugInspector__toggle_content_collapse()"
                data-testid="chat-inspector-toggle-content-collapse"
              >
                <component :is="isContentCollapsed ? EyeOffIcon : EyeIcon" tw-class="w-4 h-4 shrink-0" aria-hidden="true" />
              </button>
            </div>
          </div>

          <button
            class="inspector-close"
            type="button"
            @click="handleClose"
            tw-class="w-[36px] h-[36px] shrink-0 flex items-center justify-center rounded-lg text-gray-500 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white hover:bg-gray-200/70 dark:hover:bg-white/10 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2 dark:focus-visible:ring-offset-gray-900"
            :aria-label="lazyStrings.ChatDebugInspector__close_inspector()"
            :title="lazyStrings.ChatDebugInspector__close_inspector()"
            data-testid="chat-inspector-close"
          >
            <XIcon tw-class="w-4 h-4 shrink-0" aria-hidden="true" />
          </button>
        </div>

        <!-- Content Area (Lazy) -->
        <div tw-class="flex-1 overflow-hidden bg-white dark:bg-gray-950 flex">

          <!-- Tab 1: Active Thread (Direct List) -->
          <div v-if="mode === 'active'" class="thin-scrollbar" tw-class="flex-1 overflow-y-auto p-6 space-y-2 max-w-4xl mx-auto">
            <ChatDebugTreeNode
              v-for="m in activeMessages"
              :key="idToRaw({ id: m.id })"
              :node="{ ...m, replies: { items: [] } }"
              :active-ids="activeIds"
              :highlight="isHighlightEnabled"
              :is-content-collapsed="isContentCollapsed"
              :is-last="true"
              mode="active"
              @preview-attachment="(binaryObjectId, source) => handlePreviewAttachment({ binaryObjectId, source })"
            />
          </div>

          <!-- Tab 2: Tree Structure (Split View) -->
          <div v-else-if="mode === 'tree'" tw-class="flex-1 flex overflow-hidden">
            <!-- Left: Visual Map -->
            <div
              class="thin-scrollbar"
              :tw-class="['relative overflow-y-auto border-r border-gray-100 dark:border-white/5 bg-gray-50/10 dark:bg-white/[0.005] transition-all duration-300 ease-in-out', isTreeMapCollapsed ? 'w-12 p-2 overflow-x-hidden' : 'w-[45%] p-8']"
            >
              <!-- Collapse Toggle -->
              <button
                @click="isTreeMapCollapsed = !isTreeMapCollapsed"
                tw-class="absolute right-2 top-2 p-1.5 rounded-lg text-gray-400 hover:text-indigo-500 hover:bg-white dark:hover:bg-gray-800 transition-all z-20"
                :title="isTreeMapCollapsed ? lazyStrings.ChatDebugInspector__expand_tree() : lazyStrings.ChatDebugInspector__collapse_tree()"
              >
                <component :is="isTreeMapCollapsed ? ChevronRightIcon : ChevronLeftIcon" tw-class="w-4 h-4" />
              </button>

              <div v-if="!isTreeMapCollapsed && chat?.root?.items" :tw-class="['relative', chat.root.items.length > 1 ? 'ml-6' : '']">
                <ChatDebugTreeNode
                  v-for="(node, index) in chat.root.items"
                  :key="idToRaw({ id: node.id })"
                  :node="node"
                  :active-ids="activeIds"
                  :highlight="isHighlightEnabled"
                  :is-content-collapsed="isContentCollapsed"
                  :is-last="index === chat.root.items.length - 1"
                  :is-root="chat.root.items.length <= 1"
                  mode="compact"
                  @preview-attachment="(binaryObjectId, source) => handlePreviewAttachment({ binaryObjectId, source })"
                  @select-node="handleSelectNode({ node: $event })"
                />
              </div>
              <div v-else tw-class="h-full flex flex-col items-center pt-12 text-gray-300">
                <NetworkIcon tw-class="w-4 h-4 opacity-30" />
              </div>
            </div>

            <!-- Right: Detail Panel -->
            <div class="thin-scrollbar" tw-class="flex-1 overflow-y-auto p-8">
              <div v-if="selectedPath.length > 0" tw-class="space-y-4">
                <div v-if="selectedPath.length > 1" tw-class="mb-8 border-b border-gray-100 dark:border-white/5 pb-4 flex justify-between items-end">
                  <span tw-class="text-[9px] font-black uppercase tracking-widest text-gray-400">{{ lazyStrings.ChatDebugInspector__context_path() }}</span>
                  <button
                    @click="handleOpenMessage({ messageId: selectedNode!.id })"
                    tw-class="flex items-center gap-2 px-3 py-1.5 bg-indigo-500 text-white rounded-lg text-[10px] font-black uppercase tracking-wider hover:bg-indigo-600 transition-all shadow-lg shadow-indigo-500/20 active:scale-95"
                  >
                    <CornerUpRightIcon tw-class="w-3 h-3" />
                    <span>{{ lazyStrings.ChatDebugInspector__open_at_this_message() }}</span>
                  </button>
                </div>
                <ChatDebugTreeNode
                  v-for="m in selectedPath"
                  :key="idToRaw({ id: m.id })"
                  :node="{ ...m, replies: { items: [] } }"
                  :active-ids="activeIds"
                  :highlight="isHighlightEnabled"
                  :is-content-collapsed="isContentCollapsed"
                  :is-root="true"
                  mode="active"
                  @preview-attachment="(binaryObjectId, source) => handlePreviewAttachment({ binaryObjectId, source })"
                />
              </div>
              <div v-else tw-class="h-full flex flex-col items-center justify-center text-gray-400 opacity-30">
                <NetworkIcon tw-class="w-16 h-16 mb-4 stroke-[0.5px]" />
                <p tw-class="text-[10px] font-black uppercase tracking-[0.2em]">{{ lazyStrings.ChatDebugInspector__select_a_node_to_inspect() }}</p>
              </div>
            </div>
          </div>

          <!-- Tab 3: JSON -->
          <div v-else-if="mode === 'raw'" tw-class="flex-1 p-6 overflow-hidden flex flex-col gap-3">
            <div tw-class="shrink-0 flex items-center justify-between gap-3">
              <div tw-class="flex bg-gray-100 dark:bg-gray-800 rounded-xl p-1 shadow-inner" data-testid="raw-json-scope-selector">
                <button
                  @click="rawJsonScope = 'full-chat'"
                  :aria-pressed="rawJsonScope === 'full-chat'"
                  :tw-class="['px-3 py-1.5 rounded-lg transition-all font-black uppercase text-[9px] tracking-wider', rawJsonScope === 'full-chat' ? 'bg-white dark:bg-gray-700 shadow-sm text-indigo-500' : 'text-gray-400 hover:text-gray-600 dark:hover:text-gray-200']"
                  data-testid="raw-json-scope-full-chat"
                >
                  {{ lazyStrings.ChatDebugInspector__full_json() }}
                </button>
                <button
                  @click="rawJsonScope = 'current-thread'"
                  :aria-pressed="rawJsonScope === 'current-thread'"
                  :tw-class="['px-3 py-1.5 rounded-lg transition-all font-black uppercase text-[9px] tracking-wider', rawJsonScope === 'current-thread' ? 'bg-white dark:bg-gray-700 shadow-sm text-indigo-500' : 'text-gray-400 hover:text-gray-600 dark:hover:text-gray-200']"
                  data-testid="raw-json-scope-current-thread"
                >
                  {{ lazyStrings.ChatDebugInspector__current_thread() }}
                </button>
              </div>

              <button
                @click="handleCopyRawJson"
                tw-class="px-3 py-2 rounded-xl border border-indigo-500/20 bg-indigo-500/10 text-indigo-500 transition-all flex items-center gap-2 font-black uppercase text-[9px] tracking-wider hover:scale-105 active:scale-95"
                :title="lazyStrings.ChatDebugInspector__copy_json()"
                data-testid="copy-raw-json"
              >
                <CheckIcon v-if="rawJsonCopied" tw-class="w-4 h-4" />
                <CopyIcon v-else tw-class="w-4 h-4" />
                <span>{{ lazyStrings.ChatDebugInspector__copy_json() }}</span>
              </button>
            </div>

            <AllowedHtmlView
              as="pre"
              :html="rawJsonOutput"
              class="thin-scrollbar" tw-class="bg-gray-50/50 dark:bg-black/40 p-6 rounded-2xl border border-gray-100 dark:border-white/5 text-[11px] overflow-auto flex-1 min-h-0 text-gray-700 dark:text-gray-300 leading-relaxed font-mono"
              data-testid="raw-json-output"
            />
          </div>

        </div>
      </div>

      <!-- Attachment Preview Modal -->
      <BinaryObjectPreviewModal
        v-if="previewInitialId"
        :objects="previewObjects"
        :initial-id="previewInitialId"
        @close="previewInitialId = null"
      />
    </div>
  </Transition>
</template>

<style scoped>
.inspector-shell {
  container-type: inline-size;
}

.inspector-header {
  display: grid;
  grid-template-columns: minmax(0, 1fr) 36px;
  align-items: center;
  gap: 8px;
  padding: 8px 12px;
}

.inspector-heading {
  grid-area: 1 / 1;
}

.inspector-toolbar {
  grid-area: 2 / 1 / auto / -1;
}

.inspector-close {
  grid-area: 1 / 2;
}

@container (min-width: 48rem) {
  .inspector-header {
    grid-template-columns: minmax(0, 1fr) minmax(0, 32rem) 36px;
  }

  .inspector-toolbar {
    grid-area: 1 / 2;
  }

  .inspector-close {
    grid-area: 1 / 3;
  }
}

.modal-enter-active,
.modal-leave-active {
  transition: all 0.3s cubic-bezier(0.16, 1, 0.3, 1);
}

.modal-enter-active .modal-content-zoom,
.modal-leave-active .modal-content-zoom {
  transition: all 0.3s cubic-bezier(0.34, 1.56, 0.64, 1);
}

.modal-enter-from,
.modal-leave-to {
  opacity: 0;
}

.modal-enter-from .modal-content-zoom,
.modal-leave-to .modal-content-zoom {
  transform: scale(0.98) translateY(10px);
  opacity: 0;
}

.thin-scrollbar::-webkit-scrollbar {
  width: 6px;
  height: 6px;
}
.thin-scrollbar::-webkit-scrollbar-track {
  background: transparent;
}
.thin-scrollbar::-webkit-scrollbar-thumb {
  background: rgba(156, 163, 175, 0.2);
  border-radius: 10px;
}
.thin-scrollbar::-webkit-scrollbar-thumb:hover {
  background: rgba(156, 163, 175, 0.4);
}
</style>
