<script setup lang="ts">
import { DownloadIcon } from 'lucide-vue-next';
import { ref } from 'vue';
import { lazyStrings } from '@/strings';
import type { ScopedExport, ScopedExportProgress } from '@/features/llama-cpp-browser/performance/scoped-export';

defineProps<{
  progress: ScopedExportProgress,
  exporting: boolean,
  directDownload: 'checking' | 'available' | 'unavailable',
}>();
const emit = defineEmits<{ download: [selection: ScopedExport] }>();
const open = ref(false);

function toggle({ event }: { event: Event }): void {
  if (event.currentTarget instanceof HTMLDetailsElement) {
    open.value = event.currentTarget.open;
  }
}

function kindLabel({ kind }: { kind: ScopedExport['kind'] }): string | undefined {
  switch (kind) {
  case 'standard': return lazyStrings.llamaCppPerformance__standard_measurement();
  case 'gpu-profile': return lazyStrings.llamaCppPerformance__gpu_profiling();
  case 'model': return lazyStrings.llamaCppDiagnostics__whole_model();
  default: {
    const exhaustive: never = kind;
    throw new Error(String(exhaustive));
  }
  }
}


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
  <details data-testid="llama-diagnostics-scoped-results" tw-class="rounded-lg border border-gray-200 px-3 py-2 dark:border-gray-800" @toggle="toggle({ event: $event })">
    <summary tw-class="cursor-pointer text-sm">
      <span tw-class="font-medium">{{ lazyStrings.llamaCppDiagnostics__results_by_model() }}</span>
      <span tw-class="ml-2 text-xs text-gray-600 dark:text-gray-400">{{ lazyStrings.llamaCppDiagnostics__zips_available({ count: progress.count }) }}</span>
      <span v-if="progress.latest" data-testid="llama-diagnostics-latest-scope" tw-class="block truncate pl-4 text-xs text-gray-600 dark:text-gray-400" :title="progress.latest.modelId">
        {{ lazyStrings.llamaCppDiagnostics__latest_completed_result() }} · {{ progress.latest.modelId }} · {{ kindLabel({ kind: progress.latest.kind }) }}
      </span>
    </summary>
    <template v-if="open">
      <p v-if="directDownload === 'unavailable'" id="llama-diagnostics-streaming-unavailable" data-testid="llama-diagnostics-streaming-unavailable" tw-class="mt-2 text-xs text-gray-600 dark:text-gray-400">{{ lazyStrings.llamaCppDiagnostics__streaming_zip_unavailable() }}</p>
      <ul v-if="progress.rows.length" tw-class="mt-2 max-h-52 divide-y divide-gray-200 overflow-auto dark:divide-gray-800">
        <li v-for="row in progress.rows" :key="row.modelIndex" data-testid="llama-diagnostics-scoped-model" tw-class="flex flex-wrap items-center justify-between gap-x-3 gap-y-1 py-2">
          <p :id="`llama-diagnostics-scope-model-${row.modelIndex}`" tw-class="min-w-0 break-words text-sm">{{ row.modelId }}</p>
          <div tw-class="flex flex-wrap gap-1.5">
            <button v-for="action in row.actions" :key="action.kind" type="button" :disabled="exporting || directDownload !== 'available'" :data-testid="`llama-diagnostics-scope-${row.modelIndex}-${action.kind}`" :aria-describedby="`llama-diagnostics-scope-model-${row.modelIndex}${directDownload === 'unavailable' ? ' llama-diagnostics-streaming-unavailable' : ''}`" tw-class="inline-flex min-h-8 items-center gap-1 rounded-md border border-gray-200 px-2 py-1 text-xs hover:bg-gray-100 disabled:opacity-45 dark:border-gray-700 dark:hover:bg-gray-800" @click="emit('download', action)">
              <DownloadIcon aria-hidden="true" tw-class="h-3.5 w-3.5 shrink-0" />
              {{ kindLabel({ kind: action.kind }) }}<template v-if="action.status === 'partial'"> ({{ lazyStrings.llamaCppDiagnostics__partial_results() }})</template>
            </button>
          </div>
        </li>
      </ul>
    </template>
  </details>
</template>
