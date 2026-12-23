<script setup lang="ts">
import { onScopeDispose, reactive, shallowRef, useId } from 'vue';
import { LoaderCircleIcon, PowerIcon } from 'lucide-vue-next';
import type { BrowserInferenceWorkerEngine } from '@/01-models/types';
import { BROWSER_INFERENCE_WORKER_ENGINES } from '@/logic/browser-inference-worker-config';
import { forceStopInferenceWorkers, inferenceWorkerState, subscribeInferenceWorkerLifetime } from '@/logic/browser-inference-worker-lifetime';
import { lazyStrings } from '@/strings';
import ActionButton from './ActionButton.vue';

const names = { llamaCppBrowser: 'llama.cpp', stableDiffusionCppBrowser: 'stable-diffusion.cpp', speechCppBrowser: 'speech.cpp' };
const id = useId();
const failures = reactive(new Set<BrowserInferenceWorkerEngine>());

function readWorkers() {
  return BROWSER_INFERENCE_WORKER_ENGINES.map(engine => ({ engine, state: inferenceWorkerState({ engine }) }));
}

const workers = shallowRef(readWorkers());
onScopeDispose(subscribeInferenceWorkerLifetime({
  listener() {
    workers.value = readWorkers();
    for (const { engine, state } of workers.value) {
      switch (state) {
      case 'stopped': failures.delete(engine);
        break;
      case 'running': case 'stopping': break;
      default: {
        const exhaustive: never = state;
        throw new Error(String(exhaustive));
      }
      }
    }
  },
}));

async function forceStop({ engine }: { engine: BrowserInferenceWorkerEngine }): Promise<void> {
  failures.delete(engine);
  try {
    await forceStopInferenceWorkers({ engine });
  } catch {
    failures.add(engine);
  }
}

defineExpose({ ...((__BUILD_MODE_IS_TEST__ && { TEST_ONLY: {} }) || {}) });
</script>

<template>
  <section tw-class="space-y-3 border-t border-gray-200/70 pt-5 dark:border-gray-800">
    <div>
      <h3 tw-class="text-sm font-medium text-gray-700 dark:text-gray-200">{{ lazyStrings.DeveloperInferenceWorkers__inference_workers() }}</h3>
      <p :id="id" tw-class="mt-1.5 max-w-2xl text-xs leading-relaxed text-gray-600 dark:text-gray-300">
        {{ lazyStrings.DeveloperInferenceWorkers__stop_workers_for_this_engine() }}
      </p>
    </div>
    <ul tw-class="divide-y divide-gray-200/70 rounded-xl border border-gray-200/80 px-3 dark:divide-gray-800 dark:border-gray-800">
      <li v-for="{ engine, state } in workers" :key="engine" tw-class="flex flex-wrap items-center justify-between gap-x-3 gap-y-1.5 py-2">
        <div tw-class="min-w-0 flex-1 basis-32">
          <span :id="`${id}-${engine}`" tw-class="text-sm font-medium wrap-anywhere text-gray-700 dark:text-gray-200">{{ names[engine] }}</span>
          <p v-if="failures.has(engine)" role="alert" tw-class="mt-1 text-xs text-red-600 dark:text-red-400">{{ lazyStrings.DeveloperInferenceWorkers__could_not_confirm_shutdown() }}</p>
        </div>
        <ActionButton
          :data-testid="`force-stop-${engine}`"
          :aria-labelledby="`${id}-stop-${engine} ${id}-${engine}`"
          :aria-describedby="id"
          :aria-busy="state === 'stopping'"
          :appearance="state === 'running' ? 'danger' : 'secondary'"
          :icon-tone="undefined"
          :disabled="state !== 'running'"
          @click="forceStop({ engine })"
        >
          <LoaderCircleIcon v-if="state === 'stopping'" aria-hidden="true" tw-class="h-3.5 w-3.5 shrink-0 motion-safe:animate-spin" />
          <PowerIcon v-else aria-hidden="true" tw-class="h-3.5 w-3.5 shrink-0" />
          <span :id="`${id}-stop-${engine}`">{{ state === 'stopping' ? lazyStrings.DeveloperInferenceWorkers__stopping() : lazyStrings.DeveloperInferenceWorkers__force_stop() }}</span>
        </ActionButton>
      </li>
    </ul>
  </section>
</template>
