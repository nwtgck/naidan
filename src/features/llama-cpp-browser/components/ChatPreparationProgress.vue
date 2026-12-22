<script setup lang="ts">
import { computed, ref, watch } from 'vue';
import { CircleIcon, CircleCheckIcon, CircleDotIcon } from 'lucide-vue-next';
import SettingsCollapse from '@/components/SettingsCollapse.vue';
import type { ChatPreparation } from '@/features/llama-cpp-browser/types';
import { lazyStrings } from '@/strings';

const props = defineProps<{
  preparation: ChatPreparation,
  currentLabel: string | undefined,
  open: boolean,
  toggle: HTMLButtonElement | undefined,
}>();
const visited = ref(false);

// Worker and page clocks have different origins. Keep ticking on the page
// even while a synchronous initialization step can't publish progress.
const now = ref(performance.timeOrigin + performance.now());
watch(() => props.open, (open, _previous, onCleanup) => {
  if (open) {
    visited.value = true;
    const tick = () => {
      now.value = performance.timeOrigin + performance.now();
    };
    tick();
    const timer = setInterval(tick, 1000);
    onCleanup(() => clearInterval(timer));
  }
});

function duration({ seconds }: { seconds: number }) {
  const total = Math.max(0, Math.floor(seconds));
  return total < 60
    ? lazyStrings.ChatPreparationProgress__seconds({ value: total })
    : lazyStrings.ChatPreparationProgress__minutes_seconds({ minutes: Math.floor(total / 60), seconds: total % 60 });
}

const elapsed = computed(() => duration({ seconds: (now.value - props.preparation.startedAt) / 1000 }));
const stageElapsed = computed(() => duration({ seconds: (now.value - props.preparation.stageStartedAt) / 1000 }));
// A loader may reach the end of its own byte counter and still need to
// finalize or load another encoder. Only a stage change marks it complete.
const stepPercentage = computed(() => {
  const { fraction, checking } = props.preparation;
  return !checking && fraction !== undefined && fraction < 1 ? Math.min(99, Math.round(fraction * 100)) : undefined;
});

const stages = computed(() => {
  const { stage, finished, withProjector } = props.preparation;
  const sequence: ChatPreparation['stage'][] = ['runtime', 'weights'];
  if (withProjector) {
    sequence.push('projector');
  }
  sequence.push('context');
  const labels = {
    runtime: lazyStrings.ChatPreparationProgress__runtime_startup(),
    weights: lazyStrings.ChatPreparationProgress__model_loading(),
    projector: lazyStrings.ChatPreparationProgress__image_model(),
    context: lazyStrings.ChatPreparationProgress__inference_setup(),
  };
  const active = sequence.indexOf(stage);
  return sequence.map((key, index) => ({
    key,
    label: labels[key],
    durationMs: finished.find(entry => entry.stage === key)?.durationMs,
    current: index === active,
    upcoming: index > active,
  })).filter(step => step.current || step.upcoming || step.durationMs !== undefined);
});

defineExpose({ ...((__BUILD_MODE_IS_TEST__ && { TEST_ONLY: {} }) || {}) });
</script>

<template>
  <SettingsCollapse :open="open" v-bind="toggle ? { returnFocus: toggle } : {}">
    <section v-if="visited" :aria-label="lazyStrings.ChatPreparationProgress__preparing_model()" tw-class="@container/preparation w-full min-w-0 text-gray-600 dark:text-gray-300">
      <div data-testid="chat-preparation-elapsed" tw-class="mb-1 text-right text-xs leading-5 tabular-nums text-gray-500 dark:text-gray-400">{{ elapsed && lazyStrings.ChatPreparationProgress__duration_elapsed({ duration: elapsed }) }}</div>
      <ol data-testid="chat-preparation-stages" tw-class="text-[13px]">
        <li
          v-for="step in stages"
          :key="step.key"
          :data-testid="'chat-preparation-' + step.key"
          :aria-current="step.current ? 'step' : undefined"
          :tw-class="['flex min-h-8 items-center gap-2.5 py-1', { 'font-medium text-blue-600 dark:text-blue-400': step.current }]"
        >
          <component
            :is="step.current ? CircleDotIcon : step.upcoming ? CircleIcon : CircleCheckIcon"
            aria-hidden="true"
            :tw-class="['size-4 shrink-0', {
              'motion-safe:animate-pulse': step.current && stepPercentage === undefined,
              'text-gray-500 dark:text-gray-400': !step.current,
            }]"
          />
          <span tw-class="min-w-0 flex-1 break-words">
            {{ step.label }}
            <span v-if="step.durationMs !== undefined" tw-class="sr-only">{{ lazyStrings.ChatPreparationProgress__completed() }}</span>
            <span v-if="step.current && (preparation.retrying || preparation.nativeStep)" tw-class="block text-xs text-gray-600 dark:text-gray-400">{{ currentLabel }}</span>
            <span v-else-if="step.current && step.key === 'projector'" tw-class="block text-xs text-gray-600 dark:text-gray-400">{{ lazyStrings.ChatPreparationProgress__this_companion_model_lets_the_language_model_read_images() }}</span>
          </span>
          <span v-if="step.current && stepPercentage !== undefined" tw-class="flex shrink-0 items-center gap-2 tabular-nums">
            <span aria-hidden="true" tw-class="hidden h-1 w-16 overflow-hidden rounded-full bg-gray-200 @min-[22rem]/preparation:block dark:bg-gray-700">
              <span tw-class="block h-full rounded-full bg-blue-600 motion-safe:transition-[width] dark:bg-blue-400" :style="{ width: stepPercentage + '%' }" />
            </span>
            {{ stepPercentage }}%
          </span>
          <span tw-class="min-w-14 shrink-0 text-right text-xs font-normal tabular-nums text-gray-500 dark:text-gray-400">
            <template v-if="step.upcoming">{{ lazyStrings.ChatPreparationProgress__pending() }}</template>
            <template v-else-if="step.current">{{ stageElapsed }}</template>
            <template v-else-if="step.durationMs !== undefined">
              <template v-if="step.durationMs < 1000">&lt; </template>{{ duration({ seconds: Math.max(1, Math.round(step.durationMs / 1000)) }) }}
            </template>
          </span>
        </li>
      </ol>
    </section>
  </SettingsCollapse>
</template>
