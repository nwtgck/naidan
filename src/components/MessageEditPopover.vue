<script setup lang="ts">
import { nextTick, ref, useId, watch } from 'vue';
import { onClickOutside, useResizeObserver } from '@vueuse/core';
import { useAnchoredPopup } from '@/composables/useAnchoredPopup';

defineOptions({ inheritAttrs: false });

const props = defineProps<{
  label: string | undefined,
  kind: 'icon' | 'text',
  align: 'left' | 'right',
  widthRem: number,
  disabled?: boolean,
}>();
const open = ref(false);
const trigger = ref<HTMLButtonElement | null>(null);
const portal = ref<HTMLElement>();
const panel = ref<HTMLElement>();
const content = ref<HTMLElement>();
const height = ref(0);
const id = useId();
const popup = useAnchoredPopup({
  anchor: trigger,
  preferredWidth: { unit: 'rem', value: props.widthRem },
  maxWidthPx: undefined,
  preferredPlacement: { direction: 'bottom', minHeightPx: height },
  horizontalAlignment: () => props.align,
});

useResizeObserver(content, () => {
  height.value = content.value?.offsetHeight ?? 0;
});

function close({ restoreFocus, afterUpdate }: { restoreFocus: boolean, afterUpdate?: boolean }) {
  open.value = false;
  if (restoreFocus) {
    if (afterUpdate) {
      void nextTick(() => trigger.value?.focus());
    } else {
      trigger.value?.focus();
    }
  }
}

async function toggle() {
  if (open.value) {
    close({ restoreFocus: false });
    return;
  }
  open.value = true;
  popup.refresh();
  await nextTick();
  if (open.value) {
    height.value = content.value?.offsetHeight ?? 0;
    panel.value?.focus();
  }
}

function escape({ event }: { event: KeyboardEvent }) {
  if (open.value && !event.isComposing && event.keyCode !== 229) {
    event.preventDefault();
    event.stopPropagation();
    close({ restoreFocus: true });
  }
}

function tab({ event }: { event: KeyboardEvent }) {
  const controls = [...(panel.value?.querySelectorAll<HTMLElement>('button:not(:disabled), input:not(:disabled), textarea:not(:disabled), summary') ?? [])]
    .filter(control => !control.closest('[inert], [hidden]') && (!control.closest('details:not([open])') || control.tagName === 'SUMMARY'));
  const edge = event.shiftKey ? controls[0] : controls.at(-1);
  if (!edge || event.target === edge || (event.shiftKey && event.target === panel.value)) {
    close({ restoreFocus: true });
  }
}

function focusOut({ event }: { event: FocusEvent }) {
  const next = event.relatedTarget;
  if (open.value && next instanceof Node && next !== trigger.value && !portal.value?.contains(next)) {
    close({ restoreFocus: false });
  }
}

watch(() => props.disabled, disabled => {
  if (disabled) {
    close({ restoreFocus: false });
  }
});

onClickOutside(portal, () => close({ restoreFocus: false }), { ignore: [trigger] });
defineExpose({ ...((__BUILD_MODE_IS_TEST__ && { TEST_ONLY: {} }) || {}) });
</script>

<template>
  <button
    v-bind="$attrs"
    ref="trigger"
    type="button"
    :disabled="disabled"
    :aria-label="label"
    :aria-expanded="open"
    :aria-controls="open ? id : undefined"
    aria-haspopup="dialog"
    :title="label"
    :tw-class="['inline-flex h-7 min-w-0 shrink-0 items-center justify-center gap-1.5 rounded-md text-gray-600 outline-none transition-colors hover:bg-gray-100 hover:text-blue-700 focus-visible:ring-2 focus-visible:ring-blue-500/40 dark:text-gray-400 dark:hover:bg-gray-700/80 dark:hover:text-blue-300', kind === 'icon' ? 'w-7' : 'px-1.5 text-xs font-medium', open && 'bg-gray-100 text-blue-700 dark:bg-gray-700 dark:text-blue-300']"
    @click="toggle"
    @keydown.esc="escape({ event: $event })"
  ><slot name="trigger" :open="open" /></button>

  <Teleport to="body">
    <div v-if="open && !disabled" ref="portal" @focusout="focusOut({ event: $event })">
      <div
        :id="id"
        ref="panel"
        role="dialog"
        :aria-label="label"
        tabindex="-1"
        :style="popup.placement.value.style"
        tw-class="overflow-y-auto overscroll-contain rounded-xl border border-gray-200 bg-white text-sm text-gray-700 shadow-xl outline-none dark:border-gray-600/70 dark:bg-gray-800 dark:text-gray-200"
        @keydown.esc="escape({ event: $event })"
        @keydown.tab="tab({ event: $event })"
      >
        <div ref="content" tw-class="p-1.5"><slot :close="close" :popup-target="portal" /></div>
      </div>
    </div>
  </Teleport>
</template>
