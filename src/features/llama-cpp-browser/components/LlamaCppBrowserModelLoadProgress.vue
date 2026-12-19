<script setup lang="ts">
import { computed } from 'vue';
import { Loader2Icon } from 'lucide-vue-next';
import type { Progress } from '@/features/llama-cpp-browser/types';
import { lazyStrings } from '@/strings';
const props = defineProps<{ progress: Progress | undefined, appearance?: 'full' | 'compact' }>();
// Native loading counts model weights, not all runtime/context setup. Unknown
// work must remain indeterminate; never invent a timer-derived percentage.
const percentage = computed(() => {
  const progress = props.progress;
  if (progress?.phase !== 'loading' || !Number.isFinite(progress.total) || progress.total <= 0 || !Number.isFinite(progress.completed)) {
    return undefined;
  }
  return Math.floor(Math.min(1, Math.max(0, progress.completed / progress.total)) * 100);
});
const label = computed(() => {
  const progress = props.progress;
  if (percentage.value !== undefined) {
    return lazyStrings.LlamaCppBrowserModelLaunch__loading_model_weights();
  }
  return lazyStrings.LlamaCppBrowserModelLaunch__initializing_runtime_and_context({ stage: progress && 'stage' in progress ? progress.stage : undefined });
});
const weightBytes = computed(() => {
  const value = props.progress;
  if (value?.phase !== 'loading' || value.unit !== 'bytes' || percentage.value === undefined) {
    return undefined;
  }
  const [unit, scale] = value.total >= 1024 ** 3 ? ['GiB', 1024 ** 3] as const
    : value.total >= 1024 ** 2 ? ['MiB', 1024 ** 2] as const
      : value.total >= 1024 ? ['KiB', 1024] as const : ['B', 1] as const;
  const digits = scale === 1 ? 0 : 2;
  return `${(value.completed / scale).toFixed(digits)} / ${(value.total / scale).toFixed(digits)} ${unit}`;
});
defineExpose({ ...((__BUILD_MODE_IS_TEST__ && { TEST_ONLY: {} }) || {}) });
</script>
<template>
  <div data-testid="model-launch-loading" :tw-class="['text-left', appearance === 'compact' ? 'space-y-1.5' : 'min-h-14 space-y-2']">
    <p v-if="appearance !== 'compact' && !(progress?.phase === 'initializing' && progress.stage === 'lookahead')" role="status" tw-class="flex items-center gap-2 text-sm font-medium text-gray-700 dark:text-gray-200">
      <Loader2Icon aria-hidden="true" tw-class="w-4 h-4 text-blue-500 animate-spin motion-reduce:animate-none" />
      {{ lazyStrings.LlamaCppBrowserModelLaunch__loading_model() }}
    </p>
    <div :tw-class="['flex flex-wrap items-center justify-between gap-x-3 gap-y-1 text-gray-500 dark:text-gray-400', appearance === 'compact' ? 'text-[11px]' : 'text-xs']">
      <span aria-live="polite">{{ label }}</span>
      <span v-if="weightBytes" tw-class="tabular-nums" data-testid="model-load-bytes">{{ weightBytes }}</span>
      <span v-if="percentage !== undefined" data-testid="model-load-percentage" :tw-class="['tabular-nums', appearance === 'compact' ? 'text-[10px] text-gray-500 dark:text-gray-400' : 'text-blue-600 dark:text-blue-400']">{{ percentage }}%</span>
    </div>
    <div role="progressbar" :aria-label="label" :aria-valuenow="percentage" :aria-valuemin="percentage === undefined ? undefined : 0" :aria-valuemax="percentage === undefined ? undefined : 100" :tw-class="['rounded-full overflow-hidden', appearance === 'compact' ? 'h-1 bg-gray-100 dark:bg-gray-800' : 'h-1.5 bg-gray-200/70 dark:bg-gray-700/60']">
      <div :class="{ 'indeterminate': percentage === undefined }" tw-class="h-full rounded-full bg-blue-600 dark:bg-blue-500 transition-[width] duration-150 motion-reduce:transition-none" :style="{ width: percentage === undefined ? '28%' : `${percentage}%` }" />
    </div>
  </div>
</template>
<style scoped>
.indeterminate {
  animation: model-load-indeterminate 1.5s ease-in-out infinite alternate;
}
@keyframes model-load-indeterminate {
  from {
    transform: translateX(0);
  }
  to {
    transform: translateX(250%);
  }
}
@media (prefers-reduced-motion: reduce) {
  .indeterminate {
    animation: none;
  }
}
</style>
