<script setup lang="ts">
import { computed, ref, useId } from 'vue';
import { ChevronDownIcon } from 'lucide-vue-next';
import { currentLocale, lazyStrings } from '@/strings';
import type { PerformanceTrial } from '@/features/llama-cpp-browser/performance/types';
import { gpuProfileMemoryCheckpoints, wasmCapacityMaxObserved } from '@/features/llama-cpp-browser/performance/observations';
import { gpuProfilePhaseSchema } from '@/features/llama-cpp-browser/performance/gpu-profile-schema';

const props = defineProps<{ trial: PerformanceTrial, gpuProfile: boolean }>();
const expanded = ref(false);
const detailsId = useId();
const usage = computed(() => props.trial.output?.contextUsage);
const webGpu = computed(() => props.trial.residentMemory?.webGpu);
const wasm = computed(() => props.trial.residentMemory?.wasmCapacityBytes);
const wasmMax = computed(() => wasmCapacityMaxObserved({ trial: props.trial }));
const checkpoints = computed(() => expanded.value && props.gpuProfile ? gpuProfileMemoryCheckpoints({ trial: props.trial }) : []);
const count = computed(() => new Intl.NumberFormat(currentLocale.value));
const decimal = computed(() => new Intl.NumberFormat(currentLocale.value, { maximumFractionDigits: 1 }));
const percent = computed(() => new Intl.NumberFormat(currentLocale.value, { style: 'percent', maximumFractionDigits: 1 }));

function byteText({ value }: { value: string | number | undefined }): string {
  if (value === undefined) {
    return '—';
  }
  const bytes = BigInt(value);
  const [unit, scale] = bytes >= 2n ** 30n ? ['GiB', 2n ** 30n] as const
    : bytes >= 2n ** 20n ? ['MiB', 2n ** 20n] as const
      : bytes >= 2n ** 10n ? ['KiB', 2n ** 10n] as const : ['B', 1n] as const;
  const tenths = (bytes * 10n + scale / 2n) / scale;
  return `${decimal.value.format(Number(tenths) / 10)} ${unit}`;
}

const webGpuText = computed(() => {
  const memory = webGpu.value;
  switch (memory?.status) {
  case 'measured': return byteText({ value: memory.trackedBytes });
  case 'partial': return lazyStrings.llamaCppPerformance__partially_measured_capacity({ capacity: byteText({ value: memory.trackedBytes }) });
  case 'not_used': case 'unsupported': case 'unavailable': return lazyStrings.llamaCppPerformance__webgpu_capacity_unavailable({ status: memory.status });
  case undefined: return '—';
  default: {
    const exhaustive: never = memory;
    throw new Error(`Unhandled WebGPU capacity: ${exhaustive}`);
  }
  }
});

const webGpuDetails = computed(() => {
  const memory = webGpu.value;
  if (memory?.status !== 'measured' && memory?.status !== 'partial') {
    return [];
  }
  const { weightsBytes, stateBytes, kvCacheBytes, computeBytes, projectorBytes } = memory;
  return ([
    { key: 'weights', value: weightsBytes },
    { key: 'state', value: stateBytes === kvCacheBytes ? undefined : stateBytes },
    { key: stateBytes === kvCacheBytes ? 'kv' : 'kvPart', value: kvCacheBytes },
    { key: 'compute', value: computeBytes },
    { key: 'projector', value: projectorBytes },
  ] as const).flatMap(({ key, value }) => value === undefined ? [] : [{ key, value: byteText({ value }) }]);
});

const contextDetails = computed(() => {
  const observation = usage.value;
  if (observation === undefined) {
    return [];
  }
  const { contextCapacityTokens, inputContextSlots, inputTokens, maximumOutputTokens, reusedInputTokens, mediaInputTokens, outputTokens } = observation;
  return [
    { key: 'remaining', value: count.value.format(contextCapacityTokens - inputContextSlots) },
    { key: 'input', value: count.value.format(inputTokens) },
    { key: 'images', value: mediaInputTokens === undefined ? undefined : count.value.format(mediaInputTokens) },
    { key: 'reused', value: `${count.value.format(reusedInputTokens)} · ${percent.value.format(reusedInputTokens / inputTokens)}` },
    { key: 'outputLimit', value: count.value.format(maximumOutputTokens) },
    { key: 'output', value: outputTokens === undefined ? undefined : count.value.format(outputTokens) },
  ] as const;
});

const gpuPhaseTimes = computed(() => {
  const profile = props.trial.summary?.performance?.gpuProfile;
  if (!expanded.value || !profile?.rows.length) {
    return [];
  }
  return gpuProfilePhaseSchema.options.flatMap(phase => {
    const rows = profile.rows.filter(row => row.phase === phase);
    return rows.length === 0 ? [] : [{ phase, milliseconds: rows.reduce((sum, row) => sum + row.totalGpuMs, 0) }];
  });
});

defineExpose({ ...((__BUILD_MODE_IS_TEST__ && { TEST_ONLY: {} }) || {}) });
</script>

<template>
  <div tw-class="min-w-44 space-y-1">
    <div tw-class="flex justify-between gap-3">
      <span tw-class="text-gray-500 dark:text-gray-400">{{ lazyStrings.llamaCppPerformance__memory_and_context_metric({ metric: 'webgpuEnd' }) }}</span>
      <span data-testid="performance-webgpu-capacity" tw-class="text-right font-medium">{{ webGpuText }}</span>
    </div>
    <div tw-class="flex justify-between gap-3">
      <span tw-class="text-gray-500 dark:text-gray-400">{{ lazyStrings.llamaCppPerformance__memory_and_context_metric({ metric: 'wasmEnd' }) }}</span>
      <span data-testid="performance-wasm-capacity" tw-class="text-right font-medium">{{ byteText({ value: wasm }) }}</span>
    </div>
    <div tw-class="flex justify-between gap-3">
      <span tw-class="text-gray-500 dark:text-gray-400">{{ lazyStrings.llamaCppPerformance__memory_and_context_metric({ metric: 'context' }) }}</span>
      <span data-testid="performance-context-occupancy" tw-class="text-right font-medium">{{ usage ? `${count.format(usage.inputContextSlots)} / ${count.format(usage.contextCapacityTokens)}` : '—' }}</span>
    </div>
    <button
      v-if="webGpuDetails.length || contextDetails.length || wasmMax !== undefined || gpuProfile"
      type="button" :aria-expanded="expanded" :aria-controls="expanded ? detailsId : undefined"
      tw-class="mt-1 inline-flex items-center gap-1 rounded px-1.5 py-0.5 text-xs font-medium text-blue-600 hover:bg-blue-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-400/40 dark:text-blue-400 dark:hover:bg-blue-900/30"
      data-testid="performance-resource-details" @click="expanded = !expanded"
    >
      <ChevronDownIcon aria-hidden="true" :tw-class="['h-3.5 w-3.5', expanded && 'rotate-180']" />
      {{ lazyStrings.llamaCppPerformance__memory_and_context_details() }}
    </button>
    <div v-if="expanded" :id="detailsId" tw-class="space-y-3 border-t border-gray-100 pt-2 dark:border-gray-800">
      <dl v-if="wasmMax !== undefined || webGpuDetails.length || contextDetails.length" tw-class="space-y-1">
        <div v-if="wasmMax !== undefined" tw-class="flex justify-between gap-3">
          <dt tw-class="text-gray-500 dark:text-gray-400">{{ lazyStrings.llamaCppPerformance__memory_and_context_metric({ metric: 'wasmMax' }) }}</dt>
          <dd data-testid="performance-wasm-observed-maximum" tw-class="shrink-0 font-medium">{{ byteText({ value: wasmMax }) }}</dd>
        </div>
        <template v-for="row in [...webGpuDetails, ...contextDetails]" :key="row.key">
          <div v-if="row.value !== undefined" tw-class="flex justify-between gap-3">
            <dt tw-class="text-gray-500 dark:text-gray-400">{{ lazyStrings.llamaCppPerformance__memory_and_context_metric({ metric: row.key }) }}</dt>
            <dd tw-class="shrink-0 font-medium">{{ row.value }}</dd>
          </div>
        </template>
      </dl>
      <div v-if="gpuPhaseTimes.length" tw-class="space-y-1">
        <p tw-class="font-medium">{{ lazyStrings.llamaCppPerformance__gpu_pass_time_ms() }}</p>
        <dl tw-class="space-y-1">
          <div v-for="row in gpuPhaseTimes" :key="row.phase" tw-class="flex justify-between gap-3">
            <dt tw-class="text-gray-500 dark:text-gray-400">{{ lazyStrings.llamaCppPerformance__profile_checkpoint({ stage: row.phase }) }}</dt>
            <dd tw-class="shrink-0 font-medium">{{ decimal.format(row.milliseconds) }}</dd>
          </div>
        </dl>
      </div>
      <div v-if="gpuProfile" data-testid="performance-memory-checkpoints" tw-class="max-h-48 overflow-auto">
        <table v-if="checkpoints.length" tw-class="w-full text-left">
          <caption tw-class="pb-1 text-left font-medium">{{ lazyStrings.llamaCppPerformance__memory_checkpoints() }}</caption>
          <thead tw-class="text-gray-500 dark:text-gray-400"><tr>
            <th scope="col">{{ lazyStrings.llamaCppPerformance__memory_and_context_metric({ metric: 'checkpoint' }) }}</th>
            <th scope="col" tw-class="px-2 text-right">Wasm</th>
            <th scope="col" tw-class="text-right">{{ lazyStrings.llamaCppPerformance__webgpu_buffer_requests_since_previous_checkpoint() }}</th>
          </tr></thead>
          <tbody>
            <tr v-for="(row, index) in checkpoints" :key="index">
              <th scope="row" tw-class="font-normal">{{ lazyStrings.llamaCppPerformance__profile_checkpoint({ stage: row.checkpoint }) }}</th>
              <td tw-class="whitespace-nowrap px-2 text-right">{{ byteText({ value: row.wasmCapacityBytes }) }}</td>
              <td tw-class="whitespace-nowrap text-right">{{ byteText({ value: row.gpuBufferRequestedBytesSincePreviousCheckpoint }) }}</td>
            </tr>
          </tbody>
        </table>
        <p v-else tw-class="text-gray-500 dark:text-gray-400">{{ lazyStrings.llamaCppPerformance__not_collected() }}</p>
      </div>
    </div>
  </div>
</template>
