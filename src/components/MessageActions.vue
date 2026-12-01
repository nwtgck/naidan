<script setup lang="ts">
import { computed, ref } from 'vue';
import { GitForkIcon, PencilIcon, CopyIcon, CheckIcon, RefreshCwIcon, SendIcon, MoreVerticalIcon, HistoryIcon, MoreHorizontalIcon, LinkIcon } from 'lucide-vue-next';
import type { MessageNode, LmParameters } from '@/01-models/types';
import type { ChatId, MessageId } from '@/01-models/ids';
import { getMessageText } from '@/01-models/message-text';
import { isImageGenerationPending } from '@/utils/image-generation';
import { generateMessageLink } from '@/logic/chat-links';
import { useToast } from '@/composables/useToast';
import { ensureStrings, lazyStrings } from '@/strings';
import SpeechControl from '@/features/speech/components/SpeechControl.vue';
import MessageActionsMenu from './MessageActionsMenu.vue';
import SpeechLanguageSelector from '@/features/speech/components/SpeechLanguageSelector.vue';

const props = defineProps<{
  chatId?: ChatId,
  message: MessageNode,
  isImageResponse: boolean,
  isUser: boolean,
  isGenerating: boolean,
  canEdit?: boolean,
  speechText: string,
  displayContent: string,
  showExtensions: boolean,
}>();

const emit = defineEmits<{
  (e: 'regenerate', messageId: MessageId): void,
  (e: 'edit', messageId: MessageId, content: string, lmParameters: LmParameters | undefined): void,
  (e: 'fork', messageId: MessageId): void,
  (e: 'enter-edit-mode'): void,
  (e: 'show-diff'): void,
  (e: 'update:showExtensions', val: boolean): void,
}>();

const rawContent = computed(() => getMessageText({ message: props.message }));
const copied = ref(false);
const showMoreMenu = ref(false);
const moreActionsTriggerRef = ref<HTMLElement | null>(null);
const { addToast } = useToast();

async function handleCopy() {
  try {
    await navigator.clipboard.writeText(props.displayContent);
    copied.value = true;
    setTimeout(() => {
      copied.value = false;
    }, 2000);
  } catch (err) {
    console.error('Failed to copy text: ', err);
  }
}

async function handleCopyRaw() {
  try {
    await navigator.clipboard.writeText(rawContent.value);
    // Use a temporary visual feedback or just close the menu
    // For now, let's just close the menu which is handled by the click
  } catch (err) {
    console.error('Failed to copy raw text: ', err);
  }
}

async function handleCopyLink() {
  if (!props.chatId) {
    return;
  }

  try {
    const url = generateMessageLink({ chatId: props.chatId, messageId: props.message.id });
    await navigator.clipboard.writeText(url);
    addToast({
      message: await ensureStrings.MessageActions__message_link_copied(),
      duration: 3000,
    });
  } catch (err) {
    console.error('Failed to copy message link: ', err);
    addToast({
      message: await ensureStrings.MessageActions__failed_to_copy_message_link(),
      duration: 5000,
    });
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
  <div tw-class="flex items-center gap-1 group/msg-footer-tools">
    <!-- Generic More Button (Left Anchor for Footer) -->
    <button
      @click="emit('update:showExtensions', !showExtensions)"
      :tw-class="['p-1.5 rounded-md transition-colors', showExtensions ? 'text-blue-600 bg-blue-100/50 dark:bg-blue-800/50' : 'text-blue-600/40 dark:text-blue-400/40 hover:text-blue-600']"
      :title="lazyStrings.MessageActions__more_message_tools()"
    >
      <MoreHorizontalIcon tw-class="w-3.5 h-3.5" />
    </button>

    <!-- Footer Extensions Slot (Seamless transition) -->
    <div v-if="showExtensions" class="animate-in slide-in-from-right-1 fade-in" tw-class="flex items-center gap-1 mx-1 duration-200">
      <SpeechLanguageSelector :message-id="message.id" :content="speechText" align="up" />
      <!-- Future tools here -->
    </div>

    <!-- Speech Controls -->
    <SpeechControl v-if="!isImageResponse && !isImageGenerationPending({ content: rawContent })" :message-id="message.id" :content="speechText" :is-generating="isGenerating" show-full-controls />

    <button
      v-if="!isUser"
      @click="emit('regenerate', message.id)"
      tw-class="p-1.5 text-gray-400 hover:text-blue-600 dark:hover:text-blue-400 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors"
      :title="lazyStrings.MessageActions__regenerate_response()"
      data-testid="regenerate-button"
    >
      <RefreshCwIcon tw-class="w-3.5 h-3.5" />
    </button>
    <button
      v-if="isUser"
      @click="emit('edit', message.id, rawContent, message.lmParameters)"
      tw-class="p-1.5 text-gray-400 hover:text-blue-600 dark:hover:text-blue-400 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors"
      :title="lazyStrings.MessageActions__resend_message()"
      data-testid="resend-button"
    >
      <SendIcon tw-class="w-3.5 h-3.5" />
    </button>
    <button
      @click="handleCopy"
      tw-class="p-1.5 text-gray-400 hover:text-blue-600 dark:hover:text-blue-400 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors"
      :title="copied ? lazyStrings.MessageActions__copied() : lazyStrings.MessageActions__copy_message()"
      data-testid="copy-message-button"
    >
      <CheckIcon v-if="copied" tw-class="w-3.5 h-3.5" />
      <CopyIcon v-else tw-class="w-3.5 h-3.5" />
    </button>
    <button
      v-if="canEdit !== false"
      @click="emit('enter-edit-mode')"
      tw-class="p-1.5 text-gray-400 hover:text-blue-600 dark:hover:text-blue-400 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors"
      :title="lazyStrings.MessageActions__edit_message()"
      data-testid="edit-message-button"
    >
      <PencilIcon tw-class="w-3.5 h-3.5" />
    </button>

    <!-- More Actions Menu -->
    <div tw-class="relative">
      <button
        ref="moreActionsTriggerRef"
        @click="showMoreMenu = !showMoreMenu"
        tw-class="p-1.5 text-gray-400 hover:text-blue-600 dark:hover:text-blue-400 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors"
        :title="lazyStrings.MessageActions__more_actions()"
        data-testid="message-more-actions-button"
      >
        <MoreVerticalIcon tw-class="w-3.5 h-3.5" />
      </button>

      <MessageActionsMenu
        :is-open="showMoreMenu"
        :trigger-el="moreActionsTriggerRef"
        @close="showMoreMenu = false"
      >
        <button
          @click="emit('fork', message.id); showMoreMenu = false"
          tw-class="w-full flex items-center gap-2.5 px-3 py-1.5 text-xs font-medium whitespace-nowrap transition-colors text-gray-600 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700 hover:text-blue-600 dark:hover:text-blue-400"
          data-testid="fork-message-button"
        >
          <GitForkIcon tw-class="w-3.5 h-3.5" />
          <span>{{ lazyStrings.MessageActions__fork_chat() }}</span>
        </button>

        <button
          @click="handleCopyRaw(); showMoreMenu = false"
          tw-class="w-full flex items-center gap-2.5 px-3 py-1.5 text-xs font-medium whitespace-nowrap transition-colors text-gray-600 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700 hover:text-blue-600 dark:hover:text-blue-400"
          data-testid="copy-raw-button"
        >
          <CopyIcon tw-class="w-3.5 h-3.5" />
          <span>{{ lazyStrings.MessageActions__copy_raw() }}</span>
        </button>

        <button
          v-if="chatId"
          @click="handleCopyLink(); showMoreMenu = false"
          tw-class="w-full flex items-center gap-2.5 px-3 py-1.5 text-xs font-medium whitespace-nowrap transition-colors text-gray-600 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700 hover:text-blue-600 dark:hover:text-blue-400"
          data-testid="copy-message-link-button"
        >
          <LinkIcon tw-class="w-3.5 h-3.5" />
          <span>{{ lazyStrings.MessageActions__copy_link() }}</span>
        </button>

        <button
          @click="emit('show-diff'); showMoreMenu = false"
          tw-class="w-full flex items-center gap-2.5 px-3 py-1.5 text-xs font-medium whitespace-nowrap transition-colors text-gray-600 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700 hover:text-blue-600 dark:hover:text-blue-400"
          data-testid="compare-versions-button"
        >
          <HistoryIcon tw-class="w-3.5 h-3.5" />
          <span>{{ lazyStrings.MessageActions__compare_versions() }}</span>
        </button>
      </MessageActionsMenu>
    </div>
  </div>
</template>
