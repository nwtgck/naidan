<script setup lang="ts">
import { nextTick, ref, useId, watch } from 'vue';
import { onClickOutside } from '@vueuse/core';
import { CheckIcon, ChevronDownIcon, Loader2Icon } from 'lucide-vue-next';
import { useAnchoredPopup } from '@/composables/useAnchoredPopup';
import { useEventTargetListener } from '@/composables/useEventTargetListener';

const props = defineProps<{
  control: 'quantization' | 'ngram', label: string | undefined, valueLabel: string | undefined,
  selected: string | undefined, disabled: boolean, busy: boolean,
  options: readonly { value: string, label: string, detail: string }[],
}>();
const emit = defineEmits<{ select: [value: string] }>();
const trigger = ref<HTMLElement | null>(null);
const panel = ref<HTMLElement | null>(null);
const panelId = useId();
const open = ref(false);
const popup = useAnchoredPopup({ anchor: trigger, preferredWidth: { unit: 'rem', value: 21 }, maxWidthPx: 400 });

function close({ restoreFocus }: { restoreFocus: boolean }): void {
  open.value = false;
  if (restoreFocus) {
    trigger.value?.focus();
  }
}

function focusPicker(): void {
  const selected = panel.value?.querySelector<HTMLElement>('[aria-selected="true"]');
  (selected ?? panel.value?.querySelector<HTMLElement>('[data-picker-autofocus], [role="option"]'))?.focus();
}

async function toggle(): Promise<void> {
  if (props.disabled) {
    return;
  }
  if (open.value) {
    close({ restoreFocus: false });
    return;
  }
  popup.refresh();
  open.value = true;
  await nextTick();
  if (open.value) {
    popup.refresh();
    focusPicker();
  }
}

function select({ value }: { value: string }): void {
  if (props.disabled || props.busy || !props.options.some(option => option.value === value)) {
    return;
  }
  emit('select', value);
  close({ restoreFocus: true });
}

useEventTargetListener(document, 'keydown', event => {
  if (event.isComposing || event.defaultPrevented || !open.value) {
    return;
  }
  if (event.key === 'Escape') {
    event.preventDefault();
    event.stopPropagation();
    close({ restoreFocus: true });
    return;
  }
  // Native Tab can reach the guidance actions in the quantization menu.
  const options = Array.from(panel.value?.querySelectorAll<HTMLElement>('[role="option"]') ?? []);
  const index = options.findIndex(option => option === document.activeElement);
  if (index < 0) {
    return;
  }
  const next = event.key === 'ArrowDown' ? (index + 1) % options.length : event.key === 'ArrowUp' ? (index - 1 + options.length) % options.length
    : event.key === 'Home' ? 0 : event.key === 'End' ? options.length - 1 : undefined;
  if (next !== undefined) {
    event.preventDefault();
    options[next]?.focus();
  }
});
useEventTargetListener(document, 'focusin', event => {
  if (open.value && event.target instanceof Node && !panel.value?.contains(event.target) && !trigger.value?.contains(event.target)) {
    close({ restoreFocus: false });
  }
});
onClickOutside(panel, () => close({ restoreFocus: false }), { ignore: [trigger] });
watch(() => props.disabled, disabled => {
  if (disabled) {
    close({ restoreFocus: false });
  }
}, { flush: 'sync' });
watch([() => props.busy, () => props.options], () => {
  if (open.value && !props.busy) {
    popup.refresh();
    focusPicker();
  }
}, { flush: 'post' });

defineExpose({ ...((__BUILD_MODE_IS_TEST__ && { TEST_ONLY: {} }) || {}) });
</script>

<template>
  <button ref="trigger" type="button" :disabled="disabled" :title="valueLabel ?? label" :aria-label="label" aria-haspopup="dialog" :aria-expanded="open" :aria-controls="open ? panelId : undefined" :data-testid="`model-preview-${control}`" tw-class="inline-flex h-6 max-w-[12rem] items-center gap-1 rounded-md border border-transparent bg-transparent py-0 pl-1.5 pr-1 text-[11px] leading-4 font-normal text-gray-500 dark:text-gray-400 enabled:hover:border-gray-200 dark:enabled:hover:border-gray-700 enabled:hover:bg-gray-100/70 dark:enabled:hover:bg-gray-800/70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed transition-colors" @click="toggle"><Loader2Icon v-if="busy" aria-hidden="true" tw-class="h-2.5 w-2.5 shrink-0 animate-spin motion-reduce:animate-none" /><span tw-class="min-w-0 truncate">{{ valueLabel ?? label }}</span><ChevronDownIcon aria-hidden="true" :tw-class="['h-2.5 w-2.5 shrink-0 text-gray-400 dark:text-gray-500 transition-transform motion-reduce:transition-none', open ? 'rotate-180' : '']" /></button>
  <Teleport to="body">
    <Transition tw-enter-active-class="transition-[opacity,transform] duration-150 motion-reduce:transition-none" tw-leave-active-class="transition-opacity duration-100 motion-reduce:transition-none" tw-enter-from-class="opacity-0 translate-y-1" tw-leave-to-class="opacity-0">
      <section v-if="open" :id="panelId" ref="panel" role="dialog" :aria-label="label" :aria-busy="busy" :style="popup.placement.value.style" :data-testid="`${control}-picker`" tw-class="flex flex-col overflow-hidden rounded-xl border border-gray-200 bg-white text-left shadow-xl shadow-gray-950/15 dark:border-gray-700 dark:bg-gray-900 dark:shadow-black/40">
        <header tw-class="flex min-h-10 shrink-0 items-center justify-between gap-3 border-b border-gray-100 px-3 py-1.5 dark:border-gray-800">
          <h3 tw-class="text-xs font-medium text-gray-500 dark:text-gray-400">{{ label }}</h3>
          <slot name="header-actions" />
        </header>
        <div :data-testid="`${control}-picker-content`" tw-class="min-h-0 overflow-y-auto overscroll-contain">
          <slot name="before-options" />
          <div v-if="options.length" role="listbox" :aria-label="label" tw-class="p-1.5">
            <button v-for="option in options" :key="option.value" type="button" role="option" :aria-selected="selected === option.value" :data-testid="`${control}-option-${option.value}`" :tw-class="['flex min-h-9 w-full items-center gap-2 rounded-md px-2.5 py-2 text-left text-xs outline-none transition-colors focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-blue-400/50', selected === option.value ? 'bg-blue-50 text-blue-600 dark:bg-blue-500/10 dark:text-blue-400' : 'text-gray-700 hover:bg-gray-100 dark:text-gray-200 dark:hover:bg-gray-800']" @click="select({ value: option.value })"><span tw-class="min-w-0 flex-1 break-words font-medium">{{ option.label }}</span><span tw-class="shrink-0 text-[11px] tabular-nums text-gray-500 dark:text-gray-400">{{ option.detail }}</span><CheckIcon v-if="selected === option.value" aria-hidden="true" tw-class="h-3 w-3 shrink-0" /></button>
          </div>
        </div>
      </section>
    </Transition>
  </Teleport>
</template>
