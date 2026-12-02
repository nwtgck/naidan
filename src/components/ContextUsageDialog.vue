<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref, useId } from 'vue';
import { XIcon } from 'lucide-vue-next';
import type { ContextUsagePresentation } from '@/composables/chat/global/context-usage-state';
import { useLayout } from '@/composables/useLayout';
import { currentLocale, lazyStrings } from '@/strings';

const props = defineProps<{
  presentation: ContextUsagePresentation | undefined,
  kvCache: { bytes: bigint, status: 'measured' | 'partial' } | undefined,
  restoreFocusTo: HTMLElement | undefined,
}>();
const emit = defineEmits<{ (e: 'close'): void }>();
const headingId = useId();
const closeButton = ref<HTMLButtonElement>();
const { activeFocusArea, setActiveFocusArea } = useLayout();
const previousFocusArea = activeFocusArea.value;
const restoreFocusTo = props.restoreFocusTo;

onMounted(() => {
  setActiveFocusArea({ area: 'dialog' });
  closeButton.value?.focus();
});

onUnmounted(() => {
  const area = activeFocusArea.value;
  switch (area) {
  case 'dialog':
    setActiveFocusArea({ area: previousFocusArea });
    if (restoreFocusTo?.isConnected) {
      restoreFocusTo.focus({ preventScroll: true });
    }
    return;
  case 'sidebar': case 'chat': case 'chat-group-settings': case 'chat-settings': case 'settings': case 'onboarding': case 'none': case 'search':
    return;
  default: {
    const exhaustive: never = area;
    throw new Error(`Unhandled focus area: ${exhaustive}`);
  }
  }
});

const countFormat = computed(() => new Intl.NumberFormat(currentLocale.value));
const capacityFormat = computed(() => new Intl.NumberFormat(currentLocale.value, { maximumFractionDigits: 1 }));
const percentFormat = computed(() => new Intl.NumberFormat(currentLocale.value, { style: 'percent', maximumFractionDigits: 1 }));
const display = computed(() => {
  const presentation = props.presentation;
  switch (presentation?.status) {
  case 'recorded': return { measurement: presentation };
  case 'pending': return {
    measurement: presentation.previousMeasurement,
    message: lazyStrings.ContextUsageDialog__usage_updates_when_this_request_finishes(),
  };
  case 'interrupted': return { message: lazyStrings.ContextUsageDialog__no_usage_was_recorded_for_this_interrupted_request() };
  case 'unavailable': return { message: lazyStrings.ContextUsageDialog__usage_is_unavailable_for_this_request() };
  case undefined: return { message: lazyStrings.ContextUsageDialog__no_usage_has_been_recorded_for_this_branch() };
  default: {
    const exhaustive: never = presentation;
    throw new Error(`Unhandled context usage status: ${exhaustive}`);
  }
  }
});
const usage = computed(() => display.value.measurement?.contextUsage);
const usedFraction = computed(() => usage.value === undefined ? 0 : usage.value.inputContextSlots / usage.value.contextCapacityTokens);

const cacheCapacity = computed(() => {
  const bytes = props.kvCache?.bytes;
  if (bytes === undefined) {
    return undefined;
  }
  const [scale, unit] = bytes >= 1024n ** 3n ? [1024n ** 3n, 'GiB'] as const
    : bytes >= 1024n ** 2n ? [1024n ** 2n, 'MiB'] as const
      : bytes >= 1024n ? [1024n, 'KiB'] as const
        : [1n, 'B'] as const;
  const tenths = (bytes * 10n + scale / 2n) / scale;
  return `${capacityFormat.value.format(Number(tenths) / 10)} ${unit}`;
});

function close(): void {
  emit('close');
}

defineExpose({ ...((__BUILD_MODE_IS_TEST__ && { TEST_ONLY: {} }) || {}) });
</script>

<template>
  <Teleport to="body">
    <div
      tw-class="fixed inset-0 z-[200] flex items-center justify-center bg-black/40 p-4 backdrop-blur-[2px]"
      @click.self="close" @keydown.esc.stop.prevent="close"
    >
      <section
        role="dialog" aria-modal="true" :aria-labelledby="headingId"
        tw-class="max-h-[calc(100dvh-2rem)] w-full max-w-md overflow-auto rounded-2xl border border-gray-200 bg-white shadow-xl dark:border-gray-700 dark:bg-gray-900"
        data-testid="context-usage-dialog" @keydown.tab.prevent="closeButton?.focus()"
      >
        <header tw-class="flex items-center justify-between gap-4 border-b border-gray-200/70 px-5 py-3.5 dark:border-gray-800">
          <h2 :id="headingId" tw-class="text-base font-semibold text-gray-900 dark:text-gray-100">{{ lazyStrings.ContextUsageDialog__context_usage() }}</h2>
          <button
            ref="closeButton" type="button"
            :aria-label="lazyStrings.ContextUsageDialog__close()"
            tw-class="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-gray-500 hover:bg-gray-100 hover:text-gray-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500/30 dark:hover:bg-gray-800 dark:hover:text-gray-200"
            data-testid="context-usage-close" @click="close"
          >
            <XIcon aria-hidden="true" tw-class="h-4 w-4" />
          </button>
        </header>

        <p
          v-if="!usage || presentation?.status === 'pending'"
          role="status"
          :tw-class="['px-5 pt-4 text-sm leading-relaxed text-gray-600 dark:text-gray-300', usage ? 'pb-0' : 'pb-4']"
        >{{ display.message }}</p>
        <div v-if="usage" tw-class="space-y-4 px-5 py-4 text-sm">
          <div tw-class="flex items-center gap-4">
            <div
              aria-hidden="true"
              class="context-usage-gauge"
              tw-class="flex h-16 w-16 shrink-0 rounded-full bg-gray-200 p-1.5 text-blue-600 dark:bg-gray-700 dark:text-blue-400"
              :style="{ '--context-usage-angle': `${usedFraction}turn` }"
            >
              <span data-testid="context-usage-percent" tw-class="grid flex-1 place-items-center rounded-full bg-white text-xs font-semibold tabular-nums text-gray-900 dark:bg-gray-900 dark:text-gray-100">
                {{ percentFormat.format(usedFraction) }}
              </span>
            </div>
            <div tw-class="min-w-0 space-y-1">
              <p v-if="display.measurement?.modelId" tw-class="break-all text-xs text-gray-500 dark:text-gray-400">{{ display.measurement.modelId }}</p>
              <p tw-class="text-xs text-gray-500 dark:text-gray-400">{{ lazyStrings.ContextUsageDialog__at_the_start_of_the_last_measured_request() }}</p>
              <p tw-class="break-words text-base font-semibold tabular-nums text-gray-900 dark:text-gray-100" data-testid="context-usage-window">
                {{ usage.inputContextSlots === usage.inputTokens
                  ? lazyStrings.ContextUsageDialog__used_of_capacity_tokens({ used: countFormat.format(usage.inputContextSlots), capacity: countFormat.format(usage.contextCapacityTokens) })
                  : lazyStrings.ContextUsageDialog__used_of_capacity_context_positions({ used: countFormat.format(usage.inputContextSlots), capacity: countFormat.format(usage.contextCapacityTokens) }) }}
              </p>
            </div>
            <meter
              min="0" :max="usage.contextCapacityTokens" :value="usage.inputContextSlots"
              :aria-label="lazyStrings.ContextUsageDialog__context_usage()"
              tw-class="sr-only"
            />
          </div>
          <dl tw-class="space-y-2 border-t border-gray-200/70 pt-3 tabular-nums dark:border-gray-800">
            <div tw-class="flex items-baseline justify-between gap-3">
              <dt tw-class="text-gray-600 dark:text-gray-300">{{ lazyStrings.ContextUsageDialog__remaining_context_capacity() }}</dt>
              <dd data-testid="context-usage-remaining" tw-class="shrink-0 font-medium">{{ countFormat.format(usage.contextCapacityTokens - usage.inputContextSlots) }}</dd>
            </div>
            <div tw-class="flex items-baseline justify-between gap-3">
              <dt tw-class="text-gray-600 dark:text-gray-300">{{ lazyStrings.ContextUsageDialog__input_tokens() }}</dt>
              <dd tw-class="shrink-0 font-medium">{{ countFormat.format(usage.inputTokens) }}</dd>
            </div>
            <div v-if="usage.mediaInputTokens !== undefined" tw-class="flex items-baseline justify-between gap-3">
              <dt tw-class="text-gray-600 dark:text-gray-300">{{ lazyStrings.ContextUsageDialog__image_input_tokens() }}</dt>
              <dd tw-class="shrink-0 font-medium">{{ countFormat.format(usage.mediaInputTokens) }}</dd>
            </div>
            <div tw-class="flex items-baseline justify-between gap-3">
              <dt tw-class="text-gray-600 dark:text-gray-300">{{ lazyStrings.ContextUsageDialog__reused_input_tokens() }}</dt>
              <dd data-testid="context-usage-reused" tw-class="shrink-0 font-medium">{{ countFormat.format(usage.reusedInputTokens) }}</dd>
            </div>
            <div tw-class="flex items-baseline justify-between gap-3">
              <dt tw-class="text-gray-600 dark:text-gray-300">{{ lazyStrings.ContextUsageDialog__maximum_output_tokens() }}</dt>
              <dd tw-class="shrink-0 font-medium">{{ countFormat.format(usage.maximumOutputTokens) }}</dd>
            </div>
            <div v-if="usage.outputTokens !== undefined" tw-class="flex items-baseline justify-between gap-3">
              <dt tw-class="text-gray-600 dark:text-gray-300">{{ lazyStrings.ContextUsageDialog__output_tokens() }}</dt>
              <dd tw-class="shrink-0 font-medium">{{ countFormat.format(usage.outputTokens) }}</dd>
            </div>
          </dl>
          <dl v-if="cacheCapacity !== undefined" tw-class="border-t border-gray-200/70 pt-3 tabular-nums dark:border-gray-800">
            <div tw-class="flex items-baseline justify-between gap-3">
              <dt tw-class="text-gray-600 dark:text-gray-300">
                {{ kvCache?.status === 'partial'
                  ? lazyStrings.ContextUsageDialog__measured_part_of_models_webgpu_kv_cache()
                  : lazyStrings.ContextUsageDialog__models_webgpu_kv_cache_capacity() }}
              </dt>
              <dd data-testid="context-usage-kv-cache" tw-class="shrink-0 font-medium">{{ cacheCapacity }}</dd>
            </div>
          </dl>
        </div>
      </section>
    </div>
  </Teleport>
</template>

<style scoped>
.context-usage-gauge {
  background-image: conic-gradient(currentColor var(--context-usage-angle), transparent 0);
}
</style>
