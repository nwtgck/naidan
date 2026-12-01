<script setup lang="ts">
import { lazyStrings } from '@/strings';
import { generateId } from '@/01-models/id';
import { ref, watch, onBeforeUnmount, onUnmounted, computed } from 'vue';
import draggable from 'vuedraggable';
import {
  XIcon, SaveIcon, PlusIcon, Trash2Icon,
  UserIcon, BotIcon, HammerIcon, CpuIcon,
  HistoryIcon,
  CopyIcon, GripVerticalIcon, MessageSquareQuoteIcon, InfoIcon,
} from 'lucide-vue-next';
import { toolNamesByResultMessage } from '@/logic/chat-tool-history';
import { copyMessageWithoutReplies } from '@/logic/copy-message-node';
import MessagePartsEditor from './MessagePartsEditor.vue';
import { cloneLmParameters } from '@/utils/lm-parameters';
import { useEventTargetListener } from '@/composables/useEventTargetListener';
import { useLayout } from '@/composables/useLayout';
import { EMPTY_LM_PARAMETERS } from '@/01-models/types';
import type { MessageNode, SystemPrompt } from '@/01-models/types';
import { ChatContentBindingChangedError, type ChatContentWrite } from '@/storage/service';
import { useCurrentChatState } from '@/composables/chat/ui/useCurrentChatState';
import { captureChatContentWrite } from '@/composables/chat/chat-scoped/chat-model-binding-operations';
import { commitFullHistoryManipulationForChat } from '@/composables/chat/chat-scoped/chat-history-flow';
import type { ChatId, EditableHistoryItemId, MessageId, ToolCallId } from '@/01-models/ids';

const props = defineProps<{
  isOpen: boolean,
  modelIds?: readonly string[],
}>();

const emit = defineEmits<{
  (e: 'close'): void,
}>();

const { currentChat, activeMessages, resolvedSettings, inheritedSettings } = useCurrentChatState();
const { setActiveFocusArea } = useLayout();

type EditableHistoryItem = {
  localId: EditableHistoryItemId,
  message: MessageNode,
};

const editableMessages = ref<EditableHistoryItem[]>([]);
const toolNames = computed(() => toolNamesByResultMessage({ messages: editableMessages.value.map(item => item.message) }));
const isDragging = ref(false);
const isSaving = ref(false);
const saveError = ref<'chat_binding_changed' | 'save_failed' | 'system_prompt_failed'>();
const historySaved = ref(false);
const editingChatId = ref<ChatId | undefined>(undefined);
const editingContentWrite = ref<ChatContentWrite | undefined>(undefined);
const systemPromptChanged = ref(false);
const localSystemPrompt = ref<SystemPrompt | undefined>(undefined);
const inheritedSystemPromptMessages = ref<string[]>([]);
let editSession = 0;
let disposed = false;

let orderBeforeDrag: EditableHistoryItem[] | undefined;
let dragPointerId: number | undefined;
let dropTimer: ReturnType<typeof setTimeout> | undefined;

function trackMessageDrag({ pointerId }: { pointerId: number | undefined }) {
  if (orderBeforeDrag === undefined && !isSaving.value && !historySaved.value) {
    orderBeforeDrag = [...editableMessages.value];
    dragPointerId = pointerId;
  }
}

function beginMessageDrag({ event }: { event: { originalEvent?: Event } | undefined }) {
  const original = event?.originalEvent;
  const pointerId = typeof PointerEvent !== 'undefined' && original instanceof PointerEvent ? original.pointerId : undefined;
  trackMessageDrag({ pointerId });
  isDragging.value = true;
}

function endMessageDrag() {
  clearTimeout(dropTimer);
  orderBeforeDrag = undefined;
  dragPointerId = undefined;
  isDragging.value = false;
  dropTimer = undefined;
}

function releaseMessageDrag({ keepOrder }: { keepOrder: boolean }) {
  const originalOrder = orderBeforeDrag;
  if (originalOrder === undefined) {
    return;
  }
  // Sortable's fallback mode ends on a document mouseup. Forward a release if
  // the browser delivers only a pointer event or the window loses that release.
  document.dispatchEvent(new MouseEvent('mouseup', { cancelable: true }));
  endMessageDrag();
  if (!keepOrder) {
    editableMessages.value = originalOrder;
  }
}

function recoverPointerRelease({ event }: { event: PointerEvent }) {
  if (orderBeforeDrag === undefined || (dragPointerId !== undefined && dragPointerId !== event.pointerId)) {
    return;
  }
  if (event.type === 'pointercancel') {
    releaseMessageDrag({ keepOrder: false });
    return;
  }
  // A move with no pressed button also recovers releases outside the viewport.
  if (event.type === 'pointermove' && (event.pointerType === 'touch' || event.buttons !== 0)) {
    return;
  }
  if (dropTimer === undefined) {
    dropTimer = setTimeout(() => {
      dropTimer = undefined;
      releaseMessageDrag({ keepOrder: true });
    }, 0);
  }
}

useEventTargetListener(document, 'pointerup', event => recoverPointerRelease({ event }), { capture: true });
useEventTargetListener(document, 'pointermove', event => recoverPointerRelease({ event }), { capture: true, passive: true });
useEventTargetListener(document, 'pointercancel', event => recoverPointerRelease({ event }), { capture: true });
useEventTargetListener(document, 'touchcancel', () => releaseMessageDrag({ keepOrder: false }), { capture: true });
useEventTargetListener(window, 'blur', () => releaseMessageDrag({ keepOrder: false }));
onBeforeUnmount(() => releaseMessageDrag({ keepOrder: false }));

watch(() => props.isOpen, (open, wasOpen) => {
  editSession++;
  if (!open) {
    releaseMessageDrag({ keepOrder: false });
  }
  isSaving.value = false;
  saveError.value = undefined;
  systemPromptChanged.value = false;
  historySaved.value = false;
  if (open && currentChat.value) {
    setActiveFocusArea({ area: 'dialog' });
    editingChatId.value = currentChat.value.id;
    editingContentWrite.value = captureChatContentWrite({ chat: currentChat.value, dependency: 'model', bindingOperation: undefined });
    inheritedSystemPromptMessages.value = [...(inheritedSettings.value?.systemPromptMessages ?? [])];
    localSystemPrompt.value = currentChat.value.systemPrompt === undefined ? undefined : { ...currentChat.value.systemPrompt };
    // Tool results and reasoning are part of the selected history, not disposable
    // presentation fields. Unchanged parts retain their order, state and metadata.
    editableMessages.value = activeMessages.value.map(message => ({
      localId: generateId<EditableHistoryItemId>(),
      message: copyMessageWithoutReplies({ message }),
    }));
  } else {
    editingChatId.value = undefined;
    editingContentWrite.value = undefined;
    inheritedSystemPromptMessages.value = [];
    editableMessages.value = [];
    // Lazy mounting a closed modal must not move focus away from the current area.
    if (!open && wasOpen) {
      setActiveFocusArea({ area: 'chat' });
    }
  }
}, { immediate: true });

onUnmounted(() => {
  disposed = true;
  editSession++;
});

function predictNextRole({ index }: { index: number }): 'user' | 'assistant' {
  const role = editableMessages.value[index]?.message.role ?? editableMessages.value[0]?.message.role;
  switch (role) {
  case 'user': return 'assistant';
  case 'assistant':
  case 'system':
  case 'tool':
  case undefined: return 'user';
  default: {
    const _ex: never = role;
    throw new Error(`Unhandled role: ${_ex}`);
  }
  }
}

function addMessage({ index }: { index: number }) {
  const role = predictNextRole({ index });
  const common = {
    id: generateId<MessageId>(),
    createdAt: Date.now(),
    replies: { items: [] },
    modelId: undefined,
    lmParameters: cloneLmParameters({ lmParameters: EMPTY_LM_PARAMETERS }),
    parts: [{ type: 'text' as const, text: '', completeness: 'complete' as const }],
  };
  editableMessages.value.splice(index + 1, 0, {
    localId: generateId<EditableHistoryItemId>(),
    message: (() => {
      switch (role) {
      case 'user': return { ...common, role };
      case 'assistant': return { ...common, role, interruption: undefined };
      default: {
        const _ex: never = role;
        throw new Error(`Unhandled role: ${_ex}`);
      }
      }
    })(),
  });
}

function removeMessage({ index }: { index: number }) {
  editableMessages.value.splice(index, 1);
}

function duplicateMessage({ index }: { index: number }) {
  const item = editableMessages.value[index];
  if (!item) {
    return;
  }
  const message = copyMessageWithoutReplies({ message: item.message });
  switch (message.role) {
  case 'assistant':
    for (const part of message.parts) {
      switch (part.type) {
      case 'tool_call': part.toolCall.id = generateId<ToolCallId>();
        break;
      case 'text':
      case 'reasoning': break;
      default: throw new Error(String(part satisfies never));
      }
    }
    break;
  case 'user':
  case 'system':
  case 'tool': break;
  default: throw new Error(String(message satisfies never));
  }
  editableMessages.value.splice(index + 1, 0, {
    localId: generateId<EditableHistoryItemId>(),
    message: { ...message, id: generateId<MessageId>() },
  });
}

function canSwitchRole({ message }: { message: MessageNode }): boolean {
  // Switching a structured row must not silently discard reasoning, attachments,
  // completed calls, results, or the recorded interruption.
  return message.role !== 'tool'
    && message.parts.every(part => part.type === 'text')
    && (message.role !== 'assistant' || message.interruption === undefined);
}

function switchRole({ item }: { item: EditableHistoryItem }) {
  const message = item.message;
  if (!canSwitchRole({ message })) {
    return;
  }
  const parts = message.parts.map(part => {
    switch (part.type) {
    case 'text': return { ...part };
    case 'reasoning':
    case 'attachment':
    case 'tool_call':
    case 'tool_result': throw new Error('Only text-only messages can switch roles.');
    default: {
      const _ex: never = part;
      throw new Error(`Unhandled part: ${_ex}`);
    }
    }
  });
  const common = {
    id: message.id,
    createdAt: message.createdAt,
    replies: { items: [] },
    parts,
    lmParameters: cloneLmParameters({ lmParameters: message.lmParameters }),
  };
  switch (message.role) {
  case 'user': item.message = { ...common, role: 'assistant', modelId: undefined, interruption: undefined };
    break;
  case 'assistant':
  case 'system': item.message = { ...common, role: 'user', modelId: undefined };
    break;
  case 'tool': throw new Error('Tool results cannot switch roles.');
  default: {
    const _ex: never = message;
    throw new Error(`Unhandled message: ${_ex}`);
  }
  }
}

const systemPromptBehavior = computed({
  get: () => {
    if (!localSystemPrompt.value) {
      return 'inherit';
    }
    if (localSystemPrompt.value.behavior === 'override' && localSystemPrompt.value.content === null) {
      return 'clear';
    }
    return localSystemPrompt.value.behavior;
  },
  set: (val: 'inherit' | 'clear' | 'override' | 'append') => {
    if (val === systemPromptBehavior.value) {
      return;
    }
    systemPromptChanged.value = true;
    switch (val) {
    case 'inherit':
      localSystemPrompt.value = undefined;
      break;
    case 'clear':
      localSystemPrompt.value = { behavior: 'override', content: null };
      break;
    case 'override': {
      const content = (localSystemPrompt.value && localSystemPrompt.value.content !== null) ? localSystemPrompt.value.content : '';
      localSystemPrompt.value = { behavior: 'override', content };
      break;
    }
    case 'append': {
      const content = (localSystemPrompt.value && localSystemPrompt.value.content !== null) ? localSystemPrompt.value.content : '';
      localSystemPrompt.value = { behavior: 'append', content };
      break;
    }
    default: {
      const _ex: never = val;
      throw new Error(`Unhandled behavior: ${_ex}`);
    }
    }
  },
});

async function handleSave() {
  const chatId = editingChatId.value;
  if (chatId === undefined || isSaving.value || isDragging.value || (editableMessages.value.length === 0 && !systemPromptChanged.value)) {
    return;
  }
  const session = editSession;
  const write = editingContentWrite.value;
  if (currentChat.value?.id !== chatId) {
    saveError.value = 'chat_binding_changed';
    return;
  }
  const messages = (historySaved.value ? [] : editableMessages.value).map(item => copyMessageWithoutReplies({ message: item.message }));
  const systemPrompt = localSystemPrompt.value === undefined ? undefined : { ...localSystemPrompt.value };
  isSaving.value = true;
  saveError.value = undefined;
  try {
    const result = await commitFullHistoryManipulationForChat({ chatId, messages, systemPrompt, systemPromptChange: systemPromptChanged.value ? 'replace' : 'preserve', write });
    if (disposed || session !== editSession || !props.isOpen) {
      return;
    }
    switch (result) {
    case 'cancelled': break;
    case 'unavailable': saveError.value = 'chat_binding_changed';
      break;
    case 'saved_without_system_prompt':
      historySaved.value = true;
      saveError.value = 'system_prompt_failed';
      break;
    case 'saved': emit('close');
      break;
    default: throw new Error(String(result satisfies never));
    }
  } catch (error) {
    const changed = error instanceof ChatContentBindingChangedError;
    if (!changed) {
      console.error('Unable to save edited history:', error);
    }
    if (!disposed && session === editSession && props.isOpen) {
      saveError.value = changed ? 'chat_binding_changed' : 'save_failed';
    }
  } finally {
    if (!disposed && session === editSession) {
      isSaving.value = false;
    }
  }
}

function handleCancel() {
  if (!isSaving.value) {
    releaseMessageDrag({ keepOrder: false });
    emit('close');
  }
}

function capitalize({ s }: { s: string }) {
  return s.charAt(0).toUpperCase() + s.slice(1);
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
    <div v-if="isOpen" tw-class="fixed inset-0 z-[120] flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 md:p-6" @click.self="handleCancel">
      <div class="modal-content-zoom" tw-class="bg-white dark:bg-gray-900 rounded-3xl shadow-2xl w-full max-w-5xl h-[90vh] flex flex-col border border-gray-100 dark:border-gray-800 overflow-hidden">

        <!-- Header -->
        <div tw-class="flex items-center justify-between px-4 py-3.5 sm:px-6 border-b border-gray-100 dark:border-gray-800 shrink-0 bg-white dark:bg-gray-900 z-10">
          <div tw-class="flex items-center gap-4">
            <div tw-class="p-2.5 bg-orange-500/10 rounded-xl border border-orange-200 dark:border-orange-500/20">
              <HammerIcon tw-class="w-5 h-5 text-orange-500" />
            </div>
            <div>
              <h2 tw-class="text-base font-bold text-gray-800 dark:text-white tracking-tight">{{ lazyStrings.HistoryManipulationModal__super_edit() }}</h2>
              <p tw-class="text-[11px] text-gray-500 dark:text-gray-400 font-medium">{{ lazyStrings.HistoryManipulationModal__manipulate_full_chat_history_a_new_branch_will_be_created() }}</p>
            </div>
          </div>
          <button @click="handleCancel" :disabled="isSaving" tw-class="p-2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 hover:bg-gray-50 dark:hover:bg-gray-800 rounded-xl transition-colors">
            <XIcon tw-class="w-5 h-5" />
          </button>
        </div>

        <div :inert="isSaving || historySaved ? true : undefined" tw-class="flex-1 overflow-y-auto flex flex-col overscroll-contain bg-gray-50/30 dark:bg-black/10">

          <!-- Banner -->
          <div tw-class="px-4 pt-4 sm:px-6">
            <div tw-class="flex items-center gap-3 px-4 py-3 bg-blue-50/50 dark:bg-blue-900/10 border border-blue-100/50 dark:border-blue-900/20 rounded-2xl">
              <InfoIcon tw-class="w-4 h-4 text-blue-500 shrink-0" />
              <p tw-class="text-[11px] text-blue-700/70 dark:text-blue-300/70 font-medium leading-relaxed">
                {{ lazyStrings.HistoryManipulationModal__applying_changes_creates_a() }} <span tw-class="font-bold text-blue-600 dark:text-blue-400">{{ lazyStrings.HistoryManipulationModal__new_branch() }}</span> {{ lazyStrings.HistoryManipulationModal__from_the_root_the_original_conversation_remains_preserved() }}
              </p>
            </div>
          </div>

          <!-- Chat System Prompt Section -->
          <div tw-class="px-4 py-4 sm:px-6">
            <div tw-class="space-y-4">
              <p tw-class="text-sm text-gray-500 dark:text-gray-400">{{ lazyStrings.HistoryManipulationModal__system_prompt_changes_apply_to_all_branches() }}</p>
              <div tw-class="flex items-center justify-between px-1">
                <label tw-class="text-[10px] font-bold text-gray-400 dark:text-gray-500 uppercase tracking-widest flex items-center gap-2">
                  <MessageSquareQuoteIcon tw-class="w-3.5 h-3.5" />
                  {{ lazyStrings.HistoryManipulationModal__chat_system_prompt() }}
                </label>

                <div tw-class="flex items-center gap-2 bg-gray-100 dark:bg-gray-800 p-1 rounded-lg">
                  <button
                    v-for="b in (['inherit', 'clear', 'override', 'append'] as const)"
                    :key="b"
                    @click="systemPromptBehavior = b"
                    :tw-class="['px-2 py-0.5 text-[9px] font-bold rounded transition-all', systemPromptBehavior === b ? 'bg-white dark:bg-gray-700 text-blue-600 shadow-sm' : 'text-gray-400 hover:text-gray-600']"
                  >
                    {{ capitalize({ s: b }) }}
                  </button>
                </div>
              </div>

              <div v-if="systemPromptBehavior === 'override' || systemPromptBehavior === 'append'" class="animate-in fade-in slide-in-from-top-1" tw-class="duration-200">
                <textarea
                  v-model="localSystemPrompt!.content"
                  @input="systemPromptChanged = true"
                  tw-class="w-full bg-white dark:bg-gray-800 border border-gray-100 dark:border-gray-700 rounded-xl px-4 py-3 text-sm font-medium text-gray-800 focus:ring-4 focus:ring-blue-500/10 outline-none transition-all dark:text-white shadow-sm resize-none min-h-[120px]"
                  :placeholder="lazyStrings.HistoryManipulationModal__enter_system_prompt_content()"
                ></textarea>
              </div>

              <div v-else-if="systemPromptBehavior === 'clear'" class="animate-in fade-in slide-in-from-top-1" tw-class="w-full bg-gray-50 dark:bg-gray-800/50 border border-dashed border-gray-200 dark:border-gray-700 rounded-xl px-4 py-8 text-center duration-200">
                <p tw-class="text-xs font-bold text-gray-400 dark:text-gray-500 uppercase tracking-widest">{{ lazyStrings.HistoryManipulationModal__parent_prompt_cleared() }}</p>
                <p tw-class="text-[10px] text-gray-400 dark:text-gray-500 mt-1">{{ lazyStrings.HistoryManipulationModal__this_chat_will_not_use_any_system_instructions() }}</p>
              </div>

              <div v-else class="animate-in fade-in slide-in-from-top-1" tw-class="p-4 bg-white dark:bg-gray-800/50 border border-gray-100 dark:border-gray-800 rounded-2xl space-y-3 duration-200">
                <div tw-class="flex items-center justify-between text-[10px] font-bold">
                  <span tw-class="text-gray-400 uppercase tracking-widest">{{ lazyStrings.HistoryManipulationModal__system_prompt_resolution() }}</span>
                  <span tw-class="text-gray-300">{{ lazyStrings.HistoryManipulationModal__inherited() }}</span>
                </div>
                <div tw-class="pt-2 border-t border-gray-50 dark:border-gray-800/50">
                  <div tw-class="text-xs text-gray-500 dark:text-gray-400 leading-relaxed italic font-medium">
                    {{ inheritedSystemPromptMessages.join('\n---\n') || lazyStrings.HistoryManipulationModal__no_system_prompt_inherited() }}
                  </div>
                </div>
              </div>
            </div>
          </div>

          <!-- Message List -->
          <div tw-class="space-y-3 px-4 pb-3 sm:px-6">
            <label tw-class="text-[10px] font-bold text-gray-400 dark:text-gray-500 uppercase tracking-widest ml-1 flex items-center gap-2">
              <HistoryIcon tw-class="w-3.5 h-3.5" />
              {{ lazyStrings.HistoryManipulationModal__message_list() }}
            </label>

            <div v-if="editableMessages.length === 0" tw-class="p-16 bg-white dark:bg-gray-900 border border-dashed border-gray-200 dark:border-gray-700 rounded-2xl flex flex-col items-center justify-center text-gray-400 gap-5 shadow-sm">
              <div tw-class="p-5 bg-orange-50 dark:bg-orange-900/20 rounded-full border border-orange-100 dark:border-orange-800">
                <HammerIcon tw-class="w-8 h-8 text-orange-500 opacity-40" />
              </div>
              <p tw-class="text-xs font-bold uppercase tracking-widest opacity-60">{{ lazyStrings.HistoryManipulationModal__forge_empty_history() }}</p>
              <button @click="addMessage({ index: -1 })" tw-class="flex items-center gap-2 px-8 py-3 bg-blue-600 text-white rounded-2xl hover:bg-blue-700 transition-all font-bold text-[11px] uppercase tracking-widest shadow-xl shadow-blue-500/20 active:scale-95">
                <PlusIcon tw-class="w-4 h-4" />
                {{ lazyStrings.HistoryManipulationModal__add_first_message() }}
              </button>
            </div>

            <draggable
              v-model="editableMessages"
              item-key="localId"
              handle=".handle"
              tag="div"
              :animation="250"
              :delay="200"
              :delay-on-touch-only="true"
              @start="(event: { originalEvent?: Event } | undefined) => beginMessageDrag({ event })"
              @unchoose="endMessageDrag"
              @end="endMessageDrag"
              ghost-class="sortable-ghost"
              :tw-class="['space-y-3', isDragging ? 'pb-40' : 'pb-4']"
              :scroll="true"
              :disabled="isSaving || historySaved"
              :force-fallback="true"
              tw-fallback-class="opacity-0"
            >
              <template #item="{ element: msg, index }">
                <div tw-class="relative group">
                  <div data-testid="history-edit-row" tw-class="grid grid-cols-[2.5rem_minmax(0,1fr)_2rem] items-start gap-2 sm:gap-3">
                    <!-- Control Column -->
                    <div tw-class="flex shrink-0 flex-col items-center gap-1.5 pt-1.5">
                      <div class="handle" data-testid="history-drag-handle" @pointerdown="event => { if (event.isPrimary !== false && event.button === 0) trackMessageDrag({ pointerId: event.pointerId }); }" @mousedown="event => { if (event.button === 0) trackMessageDrag({ pointerId: undefined }); }" @touchstart.passive="trackMessageDrag({ pointerId: undefined })" tw-class="touch-none select-none p-1.5 text-gray-300 dark:text-gray-700 cursor-grab active:cursor-grabbing hover:text-blue-500 transition-colors bg-white dark:bg-gray-900 rounded-lg border border-gray-100 dark:border-gray-800 shadow-sm">
                        <GripVerticalIcon tw-class="w-3.5 h-3.5" />
                      </div>

                      <button
                        @click="switchRole({ item: msg })"
                        :disabled="!canSwitchRole({ message: msg.message })"
                        :tw-class="['w-10 h-10 flex items-center justify-center rounded-xl transition-all shadow-sm border', {
                          'bg-blue-50 dark:bg-blue-900/20 text-blue-600 border-blue-100 dark:border-blue-800/50': msg.message.role === 'user',
                          'bg-purple-50 dark:bg-purple-900/20 text-purple-600 border-purple-100 dark:border-purple-800/50': msg.message.role === 'assistant'
                        }]"
                        :title="lazyStrings.HistoryManipulationModal__switch_role()"
                      >
                        <UserIcon v-if="msg.message.role === 'user'" tw-class="w-5 h-5" />
                        <BotIcon v-else-if="msg.message.role === 'assistant'" tw-class="w-5 h-5" />
                        <CpuIcon v-else-if="msg.message.role === 'system'" tw-class="w-5 h-5" />
                        <HammerIcon v-else tw-class="w-5 h-5" />
                      </button>
                      <div tw-class="text-[9px] font-bold text-gray-400 tracking-tight" data-testid="role-label">{{ capitalize({ s: msg.message.role }) }}</div>
                    </div>

                    <MessagePartsEditor v-model="msg.message" :disabled="isSaving || historySaved" :compact="true" :model-ids="modelIds" :inherited-effort="resolvedSettings?.lmParameters?.reasoning?.effort" :inherited-lm-parameters="resolvedSettings?.lmParameters" :preceding-tool-names="toolNames.get(msg.message.id)" tw-class="w-full min-w-0" />

                    <!-- Side Action Column -->
                    <div tw-class="flex shrink-0 flex-col gap-1 pt-1.5">
                      <button @click="removeMessage({ index })" tw-class="grid h-8 w-8 place-items-center rounded-md text-gray-500 transition-colors hover:bg-red-50 hover:text-red-600 dark:text-gray-400 dark:hover:bg-red-900/25 dark:hover:text-red-400" :title="lazyStrings.HistoryManipulationModal__remove_message()">
                        <Trash2Icon tw-class="w-4.5 h-4.5" />
                      </button>
                      <button @click="duplicateMessage({ index })" tw-class="grid h-8 w-8 place-items-center rounded-md text-gray-500 transition-colors hover:bg-gray-100 hover:text-blue-600 dark:text-gray-400 dark:hover:bg-gray-800 dark:hover:text-blue-400" :title="lazyStrings.HistoryManipulationModal__copy_message()">
                        <CopyIcon tw-class="w-4.5 h-4.5" />
                      </button>
                      <button @click="addMessage({ index })" tw-class="grid h-8 w-8 place-items-center rounded-md text-gray-500 transition-colors hover:bg-gray-100 hover:text-blue-600 dark:text-gray-400 dark:hover:bg-gray-800 dark:hover:text-blue-400" :title="lazyStrings.HistoryManipulationModal__add_message_after()">
                        <PlusIcon tw-class="w-4.5 h-4.5" />
                      </button>
                    </div>
                  </div>


                </div>
              </template>
            </draggable>

            <div v-if="editableMessages.length > 0" tw-class="flex justify-center pt-4 pb-8">
              <button
                @click="addMessage({ index: editableMessages.length - 1 })"
                tw-class="flex items-center gap-2 px-6 py-2.5 bg-white dark:bg-gray-800 border border-gray-100 dark:border-gray-700 rounded-xl text-gray-500 hover:text-blue-600 hover:border-blue-200 dark:hover:border-blue-900/50 hover:bg-blue-50/30 dark:hover:bg-blue-900/10 transition-all shadow-sm font-bold text-xs uppercase tracking-widest active:scale-95"
              >
                <PlusIcon tw-class="w-4 h-4" />
                {{ lazyStrings.HistoryManipulationModal__append_message() }}
              </button>
            </div>
          </div>
        </div>

        <!-- Footer -->
        <p v-if="saveError" data-testid="history-save-error" role="alert" tw-class="px-8 py-3 text-sm text-red-700 dark:text-red-300 bg-white dark:bg-gray-900 shrink-0">
          {{ saveError === 'chat_binding_changed' ? lazyStrings.HistoryManipulationModal__chat_changed_your_edits_are_kept() :
            saveError === 'system_prompt_failed' ? lazyStrings.HistoryManipulationModal__branch_saved_retry_system_prompt() :
            lazyStrings.MessagePartsEditor__could_not_apply_the_edit_your_draft_is_kept() }}
        </p>
        <div tw-class="px-4 py-3 sm:px-6 border-t border-gray-100 dark:border-gray-800 flex items-center justify-end gap-3 bg-white dark:bg-gray-900 shrink-0">
          <button @click="handleCancel" :disabled="isSaving" tw-class="inline-flex min-h-9 items-center gap-1.5 rounded-md px-3 py-2 text-sm font-medium text-gray-600 transition-colors hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-gray-800">
            <XIcon tw-class="h-3.5 w-3.5" aria-hidden="true" />{{ lazyStrings.HistoryManipulationModal__discard() }}
          </button>
          <button
            @click="handleSave"
            data-testid="history-apply-changes"
            :disabled="(editableMessages.length === 0 && !systemPromptChanged) || isSaving || isDragging"
            tw-class="flex min-h-9 items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <SaveIcon tw-class="w-4 h-4" />
            {{ historySaved ? lazyStrings.HistoryManipulationModal__retry_system_prompt() : lazyStrings.HistoryManipulationModal__apply_changes() }}
          </button>
        </div>
      </div>
    </div>
  </Transition>
</template>

<style scoped>
.modal-enter-active,
.modal-leave-active {
  transition: opacity 0.3s ease;
}

.modal-enter-active .modal-content-zoom,
.modal-leave-active .modal-content-zoom {
  transition: all 0.3s cubic-bezier(0.34, 1.05, 0.64, 1);
}

.modal-enter-from,
.modal-leave-to {
  opacity: 0;
}

.modal-enter-from .modal-content-zoom,
.modal-leave-to .modal-content-zoom {
  transform: scale(0.95);
  opacity: 0;
}

textarea {
  scrollbar-width: thin;
}

.animate-in {
  animation-fill-mode: forwards;
}
@keyframes fade-in {
  from {
    opacity: 0;
  }
  to {
    opacity: 1;
  }
}
@keyframes slide-in-from-top {
  from {
    transform: translateY(-0.5rem);
  }
  to {
    transform: translateY(0);
  }
}
.fade-in {
  animation-name: fade-in;
}
.slide-in-from-top-1 {
  animation-name: slide-in-from-top;
}
</style>
