<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref, shallowRef, useId, useTemplateRef, watch } from 'vue';
import ChatPreparationProgress from './ChatPreparationProgress.vue';
import LlamaCppBrowserModelLoadProgress from './LlamaCppBrowserModelLoadProgress.vue';
import AssistantWaitingIndicator from '@/components/AssistantWaitingIndicator.vue';
import { Loader2Icon } from 'lucide-vue-next';
import { lazyStrings } from '@/strings';
import { llamaCppBrowserService } from '@/features/llama-cpp-browser';
import type { ChatPreparation, EngineState } from '@/features/llama-cpp-browser/types';

const props = defineProps<{ scope: 'import' | 'inference', waiting?: boolean, isNested?: boolean }>();
const state = shallowRef<EngineState>(llamaCppBrowserService.getState());
let unsubscribe: (() => void) | undefined;
onMounted(() => {
  unsubscribe = llamaCppBrowserService.subscribe({
    listener: ({ state: next }) => {
      state.value = next;
    },
  });
});
onUnmounted(() => unsubscribe?.());
const importScope = computed(() => {
  switch (props.scope) {
  case 'import': return true;
  case 'inference': return false;
  default: {
    const exhaustive: never = props.scope;
    throw new Error(`Unhandled scope: ${exhaustive}`);
  }
  }
});
const progress = computed(() => {
  const current = state.value;
  switch (current.status) {
  case 'idle': case 'error': case 'unavailable': return undefined;
  case 'working': break;
  default: {
    const exhaustive: never = current;
    throw new Error(`Unhandled state: ${exhaustive}`);
  }
  }
  const value = current.progress;
  switch (value.phase) {
  case 'importing': return importScope.value ? value : undefined;
  case 'initializing':
    if (value.total > 0 && value.completed >= value.total) {
      return undefined;
    }
    return importScope.value ? undefined : value;
  case 'loading': return importScope.value ? undefined : value;
  // The chat already has a streaming indicator. maxTokens is not a completion estimate.
  case 'prefill': case 'generating': case 'decoding-audio': return undefined;
  default: {
    const exhaustive: never = value;
    throw new Error(`Unhandled phase: ${exhaustive}`);
  }
  }
});

function preparationLabel({ preparation }: { preparation: ChatPreparation }) {
  const { stage, nativeStep, retrying } = preparation;
  if (retrying) {
    return lazyStrings.ChatPreparationProgress__adjusting_settings_and_retrying();
  }
  switch (stage) {
  case 'runtime': return lazyStrings.ChatPreparationProgress__starting_runtime();
  case 'weights': return lazyStrings.llamaCppBrowser__loading();
  case 'projector': return lazyStrings.ChatPreparationProgress__loading_image_model();
  case 'context':
    switch (nativeStep) {
    case 'output': return lazyStrings.ChatPreparationProgress__preparing_outputs();
    case 'cache': return lazyStrings.ChatPreparationProgress__preparing_cache();
    case 'graph': return lazyStrings.ChatPreparationProgress__preparing_graph();
    case 'qwen4': return lazyStrings.ChatPreparationProgress__loading_additional_weights();
    case undefined: return lazyStrings.ChatPreparationProgress__preparing_for_inference();
    default: return nativeStep satisfies never;
    }
  default: return stage satisfies never;
  }
}

const phase = computed(() => {
  if (progress.value?.chatPreparation) {
    return preparationLabel({ preparation: progress.value.chatPreparation });
  }
  const value = progress.value?.phase;
  switch (value) {
  case 'importing': return lazyStrings.llamaCppBrowser__importing();
  case 'initializing': return lazyStrings.llamaCppBrowser__initializing();
  case 'loading': return lazyStrings.llamaCppBrowser__loading();
  case 'prefill': return lazyStrings.llamaCppBrowser__prefill();
  case 'decoding-audio': case 'generating': case undefined: return undefined;
  default: {
    const exhaustive: never = value;
    return exhaustive;
  }
  }
});
const percentage = computed(() => progress.value && progress.value.total > 0
  ? Math.min(100, Math.max(0, Math.round(progress.value.completed / progress.value.total * 100))) : undefined);
const expanded = ref(false);
const panelId = useId();
const toggle = useTemplateRef<HTMLButtonElement>('toggle');
watch(() => progress.value?.chatPreparation?.startedAt, () => {
  expanded.value = false;
});
const awaitingSession = computed(() => state.value.status === 'working' && state.value.awaitingSession);
defineExpose({ ...((__BUILD_MODE_IS_TEST__ && { TEST_ONLY: {} }) || {}) });
</script>
<template>
  <div v-if="(progress?.phase === 'initializing' && progress.stage) || (progress?.phase === 'loading' && progress.unit === 'bytes')" role="status" tw-class="py-3" data-testid="llama-cpp-browser-status">
    <LlamaCppBrowserModelLoadProgress :progress="progress" appearance="compact" />
  </div>
  <div v-else-if="progress" data-testid="llama-cpp-browser-status" :data-chat-preparation="progress.chatPreparation ? '' : undefined">
    <div role="status" tw-class="relative flex flex-col gap-2.5 py-3">
      <div tw-class="flex items-start justify-between gap-3 text-xs leading-5">
        <div tw-class="flex min-w-0 items-start gap-2">
          <Loader2Icon aria-hidden="true" tw-class="mt-0.5 h-4 w-4 shrink-0 text-gray-400 animate-spin motion-reduce:animate-none" />
          <!-- Keep the same layout as the non-interactive status. The label's
               hit area also covers the percentage and thin progress bar. -->
          <button
            v-if="progress.chatPreparation"
            ref="toggle"
            type="button"
            data-testid="chat-preparation-toggle"
            :aria-expanded="expanded"
            :aria-controls="panelId"
            :title="lazyStrings.ChatPreparationProgress__details()"
            tw-class="cursor-pointer text-start font-medium text-gray-600 after:absolute after:inset-0 focus-visible:outline-none focus-visible:after:rounded-md focus-visible:after:ring-2 focus-visible:after:ring-blue-500 dark:text-gray-300"
            @click="expanded = !expanded"
          >{{ phase }}</button>
          <span v-else tw-class="font-medium text-gray-600 dark:text-gray-300">{{ phase }}</span>
        </div>
        <span v-if="percentage !== undefined" data-testid="chat-preparation-overall" tw-class="shrink-0 tabular-nums text-gray-500 dark:text-gray-400">{{ percentage }}%</span>
      </div>
      <div
        v-if="percentage !== undefined"
        role="progressbar"
        data-testid="chat-preparation-track"
        :aria-label="phase"
        :aria-valuenow="percentage"
        :aria-valuemin="0"
        :aria-valuemax="100"
        tw-class="h-1 rounded-full overflow-hidden bg-gray-100 dark:bg-gray-800"
      >
        <div data-testid="chat-preparation-fill" tw-class="h-full rounded-full bg-blue-500/80 dark:bg-blue-400/80 transition-[width] duration-300 ease-out motion-reduce:transition-none" :style="{ width: `${percentage}%` }"></div>
      </div>
    </div>
    <ChatPreparationProgress
      v-if="progress.chatPreparation"
      :key="progress.chatPreparation.startedAt"
      :id="panelId"
      :preparation="progress.chatPreparation"
      :current-label="phase"
      :open="expanded"
      :toggle="toggle ?? undefined"
    />
  </div>
  <!-- Input processing and token waits are not model loading. The same existing
       waiting UI remains visible until text/thinking arrives, without a bar. -->
  <AssistantWaitingIndicator v-else-if="scope === 'inference' && waiting && !awaitingSession" :is-nested="isNested" data-testid="loading-indicator" />
</template>
