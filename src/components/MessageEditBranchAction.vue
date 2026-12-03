<script setup lang="ts">
import { ChevronDownIcon, CheckIcon, GitBranchIcon } from 'lucide-vue-next';
import { nextTick, ref, useId, watch } from 'vue';
import { useResizeObserver } from '@vueuse/core';
import { useAnchoredPopup } from '@/composables/useAnchoredPopup';
import type { MessageEditAction } from '@/composables/chat/chat-scoped/chat-history-flow';
import { lazyStrings } from '@/strings';

const action = defineModel<MessageEditAction>({ required: true });
const props = defineProps<{ canSend: boolean, disabled: boolean, canSave: boolean, shortcut: string }>();
const emit = defineEmits<{ submit: [] }>();
const trigger = ref<HTMLElement | null>(null);
const panel = ref<HTMLElement>();
const options = ref<HTMLElement>();
const primary = ref<HTMLButtonElement>();
const open = ref(false);
const height = ref(0);
const id = useId();
const popup = useAnchoredPopup({ anchor: trigger, preferredWidth: { unit: 'rem', value: 16 }, maxWidthPx: undefined, preferredPlacement: { direction: 'bottom', minHeightPx: height }, horizontalAlignment: 'right' });

useResizeObserver(options, () => {
  height.value = options.value?.offsetHeight ?? 0;
});

function close({ restoreFocus }: { restoreFocus: boolean }) {
  open.value = false;
  if (restoreFocus) {
    trigger.value?.focus();
  }
}

async function show() {
  open.value = true;
  popup.refresh();
  await nextTick();
  if (open.value) {
    height.value = options.value?.offsetHeight ?? 0;
    panel.value?.querySelector<HTMLButtonElement>('[aria-checked="true"]')?.focus();
  }
}

async function choose({ value }: { value: MessageEditAction }) {
  action.value = value;
  close({ restoreFocus: false });
  await nextTick();
  (primary.value?.disabled ? trigger.value : primary.value)?.focus();
}

function menuKey({ event }: { event: KeyboardEvent }) {
  switch (event.key) {
  case 'Escape':
    event.preventDefault();
    event.stopPropagation();
    close({ restoreFocus: true });
    break;
  case 'Tab':
    close({ restoreFocus: true });
    break;
  case 'ArrowDown':
  case 'ArrowUp':
  case 'Home':
  case 'End': {
    event.preventDefault();
    const buttons = [...(panel.value?.querySelectorAll<HTMLButtonElement>('button[role="menuitemradio"]') ?? [])];
    const selected = buttons.findIndex(button => button === document.activeElement);
    if (buttons.length > 0) {
      const key = event.key;
      let next: number;
      switch (key) {
      case 'Home': next = 0;
        break;
      case 'End': next = buttons.length - 1;
        break;
      case 'ArrowDown': next = (selected + 1) % buttons.length;
        break;
      case 'ArrowUp': next = (Math.max(0, selected) - 1 + buttons.length) % buttons.length;
        break;
      default: throw new Error(String(key satisfies never));
      }
      buttons[next]?.focus();
    }
    break;
  }
  }
}

watch(() => props.disabled || !props.canSend, disabled => {
  if (disabled) {
    close({ restoreFocus: false });
  }
});


defineExpose({
  ...((__BUILD_MODE_IS_TEST__ && {
    TEST_ONLY: {
      // Export internal state and logic used only for testing here. Do not reference these in production logic.
      // ESLint-required for defineExpose.
    },
  }) || {}),
});
</script>

<template>
  <div tw-class="inline-flex min-w-0 shrink-0 items-stretch rounded-lg bg-blue-600 text-white">
    <button ref="primary" type="button" data-testid="save-edit" :disabled="disabled || !canSave" :title="shortcut" :tw-class="['flex min-h-9 min-w-0 items-center gap-1.5 px-3 text-sm font-medium hover:bg-blue-700 focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-blue-200 disabled:opacity-50', canSend ? 'rounded-l-lg' : 'rounded-lg']" @click="emit('submit')">
      <GitBranchIcon tw-class="h-4 w-4 shrink-0" aria-hidden="true" />
      <span v-if="canSend" tw-class="grid">
        <span :aria-hidden="action !== 'send'" :tw-class="['col-start-1 row-start-1', action !== 'send' && 'invisible']">{{ lazyStrings.MessageItem__send_and_branch() }}</span>
        <span :aria-hidden="action !== 'save'" :tw-class="['col-start-1 row-start-1', action !== 'save' && 'invisible']">{{ lazyStrings.MessageEditBranchAction__save_and_branch() }}</span>
      </span>
      <span v-else>{{ lazyStrings.MessageItem__update_and_branch() }}</span>
    </button>
    <template v-if="canSend">
      <span aria-hidden="true" tw-class="my-auto h-3.5 w-px bg-white/25" />
      <button ref="trigger" type="button" data-testid="edit-branch-options" :disabled="disabled" :aria-controls="open ? id : undefined" :aria-expanded="open" aria-haspopup="menu" :aria-label="lazyStrings.MessageEditBranchAction__choose_how_to_branch()" tw-class="grid min-h-9 w-8 shrink-0 place-items-center rounded-r-lg hover:bg-blue-700 focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-blue-200 disabled:opacity-50" @click="open ? close({ restoreFocus: true }) : show()" @keydown.down.prevent="show" @keydown.up.prevent="show">
        <ChevronDownIcon aria-hidden="true" :tw-class="['h-4 w-4 transition-transform', open && 'rotate-180']" />
      </button>
    </template>
  </div>

  <Teleport to="body">
    <template v-if="open">
      <div aria-hidden="true" data-testid="edit-branch-dismiss" tw-class="fixed inset-0 z-[9998]" @click.stop.prevent="close({ restoreFocus: true })" />
      <div :id="id" ref="panel" role="menu" :aria-label="lazyStrings.MessageEditBranchAction__choose_how_to_branch()" :style="popup.placement.value.style" tw-class="overflow-auto overscroll-contain rounded-xl border border-gray-200 bg-white shadow-xl dark:border-gray-700 dark:bg-gray-800" @keydown="menuKey({ event: $event })">
        <div ref="options" tw-class="p-1">
          <button v-for="value in (['send', 'save'] as const)" :key="value" type="button" role="menuitemradio" :aria-checked="action === value" data-testid="edit-branch-choice" :tw-class="['flex w-full items-center justify-between gap-2 rounded-lg px-3 py-2 text-left text-sm outline-none hover:bg-blue-50 focus-visible:bg-blue-50 dark:hover:bg-blue-900/40 dark:focus-visible:bg-blue-900/40', action === value ? 'bg-blue-50/80 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300' : 'text-gray-700 dark:text-gray-200']" @click="choose({ value })">
            <span>
              <span tw-class="block font-medium">{{ value === 'send' ? lazyStrings.MessageItem__send_and_branch() : lazyStrings.MessageEditBranchAction__save_and_branch() }}</span>
              <span tw-class="block text-xs text-gray-500 dark:text-gray-400">{{ value === 'send' ? lazyStrings.MessageEditBranchAction__generate_a_reply_after_saving() : lazyStrings.MessageEditBranchAction__save_without_generating_a_reply() }}</span>
            </span>
            <CheckIcon v-if="action === value" aria-hidden="true" tw-class="h-4 w-4 shrink-0" />
          </button>
        </div>
      </div>
    </template>
  </Teleport>
</template>
