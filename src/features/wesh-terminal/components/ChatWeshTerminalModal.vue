<script setup lang="ts">
import { ensureStrings, lazyStrings } from '@/strings';
import { computed, nextTick, onBeforeUnmount, ref, watch } from 'vue';
import { TerminalIcon, XIcon } from 'lucide-vue-next';
import WeshTerminalPane from '@/features/wesh-terminal/components/WeshTerminalPane.vue';
import { useChatWeshTerminalSessions } from '@/composables/useChatWeshTerminalSessions';
import { chatTmpDirectoryEpoch } from '@/composables/chat/global/chat-tmp-directory-store';
import { useConfirm } from '@/composables/useConfirm';
import { useSettings } from '@/composables/useSettings';
import type { ChatGroupId, ChatId } from '@/01-models/ids';
import type { Mount } from '@/01-models/types';
import type { NaidanSysfsAccessScope } from '@/features/wesh/types';

const props = defineProps<{
  isOpen: boolean,
  chatMounts: readonly Mount[] | undefined,
  chatGroupMounts: readonly Mount[] | undefined,
  chatId: ChatId | undefined,
  chatGroupId: ChatGroupId | undefined,
  naidanSysfsAccessScope: NaidanSysfsAccessScope,
}>();
const emit = defineEmits<{ (e: 'close'): void }>();

const {
  sessions,
  activeSessionId,
  runCommand,
  completeInput,
  cancelRunningCommand,
  closeSession,
  closeAllSessions,
  createChatWorkerSession,
  reopenSessionIfNeeded,
} = useChatWeshTerminalSessions();
const { showConfirm } = useConfirm();

const paneRef = ref<InstanceType<typeof WeshTerminalPane> | null>(null);

const { settings } = useSettings();
const context = computed(() => ({
  chatMounts: props.chatMounts,
  chatGroupMounts: props.chatGroupMounts,
  chatId: props.chatId,
  chatGroupId: props.chatGroupId,
  naidanSysfsAccessScope: props.naidanSysfsAccessScope,
}));
const environmentKey = computed(() => JSON.stringify([
  props.chatId,
  props.chatGroupId,
  props.naidanSysfsAccessScope,
  settings.value.storageType,
  chatTmpDirectoryEpoch.value,
  settings.value.mounts,
  props.chatGroupMounts ?? [],
  props.chatMounts ?? [],
]));

watch([() => props.isOpen, environmentKey], async ([open, key], [, previousKey], onCleanup) => {
  let current = true;
  onCleanup(() => {
    current = false;
  });
  if (previousKey !== undefined && key !== previousKey) {
    await closeAllSessions();
  }
  if (!open || !current) {
    return;
  }
  await reopenSessionIfNeeded({ context: context.value });
  await nextTick();
  if (current) {
    paneRef.value?.focusInput();
  }
}, { immediate: true });

onBeforeUnmount(() => {
  void closeAllSessions();
});

async function handleCloseSession({ sessionId }: { sessionId: string }) {
  const confirmed = await showConfirm({
    title: await ensureStrings.weshTerminal__close_session_question(),
    message: await ensureStrings.weshTerminal__this_will_dispose_the_worker_and_lose_the_session_history_continue(),
    confirmButtonText: await ensureStrings.weshTerminal__close_session(),
    cancelButtonText: await ensureStrings.weshTerminal__cancel(),
    confirmButtonVariant: 'danger',
  });
  if (!confirmed) {
    return;
  }
  await closeSession({ sessionId });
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
      v-if="isOpen"
      tw-class="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/50"
    >
      <div
        tw-class="w-full max-w-4xl h-[85vh] flex flex-col rounded-2xl overflow-hidden border border-gray-700 shadow-2xl bg-gray-950"
      >
        <!-- Header -->
        <div tw-class="flex items-center justify-between gap-3 px-4 py-2.5 border-b border-gray-700/60 shrink-0">
          <div tw-class="flex items-center gap-2">
            <TerminalIcon tw-class="w-4 h-4 text-blue-500 shrink-0" />
            <span tw-class="font-mono text-sm font-bold text-gray-200">{{ lazyStrings.weshTerminal__wesh_terminal() }}</span>
          </div>
          <button
            tw-class="p-1 rounded-lg hover:bg-gray-800 transition-colors text-gray-500 hover:text-gray-300"
            :aria-label="lazyStrings.weshTerminal__close_terminal()"
            @click="emit('close')"
          >
            <XIcon tw-class="w-4 h-4" />
          </button>
        </div>

        <!-- Terminal pane fills remaining space -->
        <WeshTerminalPane
          ref="paneRef"
          tw-class="flex-1 min-h-0 flex flex-col"
          :sessions="sessions"
          :active-session-id="activeSessionId"
          :complete-input="completeInput"
          @update:active-session-id="(id) => (activeSessionId = id)"
          @run="({ script }) => runCommand({ script })"
          @create-session="createChatWorkerSession({ context })"
          @close-session="handleCloseSession"
          @cancel="({ sessionId }) => cancelRunningCommand({ sessionId })"
        />
      </div>
    </div>
  </Transition>
</template>

<style scoped>
.modal-enter-active,
.modal-leave-active {
  transition: opacity 0.2s ease;
}
.modal-enter-from,
.modal-leave-to {
  opacity: 0;
}
</style>
