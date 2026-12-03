<script setup lang="ts">
import { lazyStrings } from '@/strings';
import { ref, computed, inject } from 'vue';
import { ShapesIcon, BirdIcon, PencilIcon, ChevronLeftIcon, ChevronRightIcon } from 'lucide-vue-next';
import { idToRaw } from '@/01-models/ids';
import type { ChatId, MessageId, ToolCallId } from '@/01-models/ids';
import type { CombinedToolCall, MessageNode } from '@/01-models/types';
import type { FlowMetadata } from '@/composables/useChatDisplayFlow';
import type { MessageEditSubmission } from '@/composables/chat/chat-scoped/chat-history-flow';
import type { ChatContentWrite } from '@/storage/service';
import { defineAsyncComponentAndLoadOnMounted } from '@/utils/vue';
import { isMessageEditPending } from '@/composables/chat/ui/message-edit-drafts';
import ToolCallItem from './ToolCallItem.vue';

const MessageItem = defineAsyncComponentAndLoadOnMounted({ loader: () => import('@/components/MessageItem.vue') });
const props = withDefaults(defineProps<{
  toolCalls: CombinedToolCall[],
  node?: MessageNode,
  chatId?: ChatId,
  siblings?: MessageNode[],
  isProcessing?: boolean,
  precedingToolNames?: ReadonlyMap<ToolCallId, string>,
  beginEdit?: ({ messageId }: { messageId: MessageId }) => ChatContentWrite | undefined,
  flow?: FlowMetadata,
  isFirstInTurn?: boolean,
}>(), {
  flow: () => ({ position: 'standalone', nesting: 'none' }),
  isFirstInTurn: false,
});
const emit = defineEmits<{ editDraft: [request: MessageEditSubmission], switchVersion: [request: { messageId: MessageId }] }>();
const editing = ref(false);
const editPending = computed(() => props.node !== undefined && props.chatId !== undefined && isMessageEditPending({ chatId: props.chatId, messageId: props.node.id }));
const siblingIndex = computed(() => props.siblings?.findIndex(node => node.id === props.node?.id) ?? -1);
const previous = computed(() => siblingIndex.value > 0 ? props.siblings?.[siblingIndex.value - 1] : undefined);
const next = computed(() => siblingIndex.value >= 0 ? props.siblings?.[siblingIndex.value + 1] : undefined);

const inSequence = inject<boolean>('inSequence', false);

// Auto-expand inside a sequence so tool details are visible (height-limited by ToolCallItem)
const isExpanded = ref(inSequence);

const toggleExpand = () => {
  isExpanded.value = !isExpanded.value;
};

const toolNamesDisplay = computed(() => {
  const names = props.toolCalls.map(tc => tc.call.function.name);
  const limit = 3;
  const displayedNames = names.slice(0, limit);
  const remainingCount = names.length - limit;

  return lazyStrings.ToolCallGroupItem__used_tools({
    toolNames: displayedNames,
    remainingCount,
  });
});

const isNested = computed(() => props.flow.nesting === 'inside-group');

defineExpose({
  ...((__BUILD_MODE_IS_TEST__ && {
    TEST_ONLY: {
      isExpanded,
      toggleExpand,
    },
  }) || {}),
});
</script>

<template>
  <div
    v-if="toolCalls.length > 0"
    :tw-class="['flex flex-col transition-colors',
                !isNested ? 'bg-gray-50/30 dark:bg-gray-800/20' : '',
                (!isNested && (flow.position === 'standalone' || flow.position === 'start')) ? 'border-t border-gray-100 dark:border-gray-800/50 pt-4' : 'pt-2',
                (!isNested && (flow.position === 'standalone' || flow.position === 'end')) ? 'border-b border-gray-100 dark:border-gray-800/50' : '',
                isNested ? 'pb-2' : ''
    ]"
    data-testid="tool-call-group"
  >
    <!-- Turn Header (Icon + Model ID) -->
    <div v-if="isFirstInTurn && !isNested" tw-class="flex items-center gap-3 mb-1 px-5 pt-1 pb-2">
      <div tw-class="w-8 h-8 rounded-xl flex items-center justify-center shadow-sm border border-gray-100 dark:border-gray-700 bg-white dark:bg-gray-800">
        <BirdIcon tw-class="w-4 h-4 text-blue-600 dark:text-blue-400" />
      </div>
      <div tw-class="text-[10px] font-bold text-gray-400 dark:text-gray-500 flex items-center gap-2">
        <span>{{ lazyStrings.SHARED__assistant() }}</span>
      </div>
    </div>

    <MessageItem v-if="editing && node && chatId" :chat-id="chatId" :message="node" :endpoint="undefined" :begin-edit="beginEdit" :preceding-tool-names="precedingToolNames" :start-in-edit-mode="true" :flow="flow" @edit-draft="emit('editDraft', $event)" @cancel-edit="editing = false" />
    <div v-else :tw-class="['px-5', (!isNested && (flow.position === 'standalone' || flow.position === 'end')) ? 'pb-3' : 'pb-2']">      <div
      @click="toggleExpand"
      :tw-class="['transition-all duration-500 ease-in-out relative group/tool-group w-full cursor-pointer overflow-hidden border shadow-sm',
                  /* Shape & Background */
                  isExpanded
                    ? 'p-5 rounded-2xl bg-gradient-to-br from-blue-50/50 to-sky-50/50 dark:from-blue-950/20 dark:to-sky-950/20 border-blue-100/50 dark:border-blue-800/30 shadow-inner'
                    : 'px-3 py-1.5 rounded-xl bg-white dark:bg-gray-800/50 border-blue-100/50 dark:border-blue-800/30 hover:border-blue-200 dark:hover:border-blue-800'
      ]"
    >
      <!-- Header -->
      <div
        data-testid="tool-call-group-header"
        :tw-class="['flex items-center gap-2 text-[10px] font-bold transition-colors tracking-wider relative z-20',
                    isExpanded
                      ? 'mb-2 text-blue-600 dark:text-blue-400'
                      : 'text-gray-500 dark:text-gray-400 group-hover/tool-group:text-blue-600'
        ]"
      >
        <ShapesIcon tw-class="w-3.5 h-3.5" />
        <span>{{ isExpanded ? lazyStrings.toolCall__hide_tool_executions() : toolNamesDisplay }}</span>
        <div v-if="node && chatId && beginEdit" tw-class="ml-auto flex items-center gap-1" @click.stop>
          <button v-if="previous" type="button" :disabled="isProcessing" :aria-label="lazyStrings.MessagePartsEditor__previous_version()" tw-class="rounded p-1 hover:bg-blue-100 disabled:opacity-40 dark:hover:bg-blue-900/40" @click="emit('switchVersion', { messageId: previous.id })"><ChevronLeftIcon tw-class="h-4 w-4" aria-hidden="true" /></button>
          <span v-if="siblings && siblings.length > 1" tw-class="tabular-nums">{{ siblingIndex + 1 }} / {{ siblings.length }}</span>
          <button v-if="next" type="button" :disabled="isProcessing" :aria-label="lazyStrings.MessagePartsEditor__next_version()" tw-class="rounded p-1 hover:bg-blue-100 disabled:opacity-40 dark:hover:bg-blue-900/40" @click="emit('switchVersion', { messageId: next.id })"><ChevronRightIcon tw-class="h-4 w-4" aria-hidden="true" /></button>
          <button type="button" :disabled="isProcessing || editPending" :title="lazyStrings.MessageActions__edit_message()" :aria-label="lazyStrings.MessageActions__edit_message()" data-testid="edit-tool-results" tw-class="rounded p-1 hover:bg-blue-100 disabled:opacity-40 dark:hover:bg-blue-900/40" @click="editing = true"><PencilIcon tw-class="h-4 w-4" aria-hidden="true" /></button>
        </div>
      </div>

      <!-- Content -->
      <Transition
        tw-enter-active-class="transition-all duration-300 ease-out"
        tw-leave-active-class="transition-all duration-200 ease-in"
        tw-enter-from-class="opacity-0 translate-y-[-10px]"
        tw-enter-to-class="opacity-100 translate-y-0"
        tw-leave-from-class="opacity-100 translate-y-0"
        tw-leave-to-class="opacity-0 translate-y-[-10px]"
      >
        <div v-if="isExpanded" class="animate-in fade-in slide-in-from-top-1" tw-class="mt-1 duration-200" @click.stop>
          <div tw-class="flex flex-col gap-3">
            <ToolCallItem
              v-for="(tc, index) in toolCalls"
              :key="JSON.stringify([idToRaw({ id: tc.nodeId }), index])"
              :tool-call="tc"
            />
          </div>
        </div>
      </Transition>
    </div>
    </div>
  </div>
</template>
