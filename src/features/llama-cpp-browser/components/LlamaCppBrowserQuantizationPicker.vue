<script setup lang="ts">
import { computed, onScopeDispose, ref, shallowRef, watch } from 'vue';
import { Loader2Icon, RefreshCcwIcon } from 'lucide-vue-next';
import { lazyStrings } from '@/strings';
import CspMessageHint from '@/components/csp/CspMessageHint.vue';
import type { RepositoryCatalog } from '@/features/llama-cpp-browser/hugging-face/catalog';
import { artifactRole } from '@/features/llama-cpp-browser/hugging-face/artifact-role';
import { compareModelVariantsBySize, formatDownloadBytes, quantizationChoices, selectedQuantizationChoice } from '@/features/llama-cpp-browser/hugging-face/presentation';
import LlamaCppBrowserModelPagePicker from './LlamaCppBrowserModelPagePicker.vue';

const props = defineProps<{ repository: string, variant: string | undefined, disabled: boolean, inspection: 'model-url' | 'on-request' }>();
const emit = defineEmits<{ select: [path: string], inspected: [catalog: RepositoryCatalog | undefined] }>();
const status = ref<'idle' | 'loading' | 'ready' | 'failed'>('idle');
const catalog = shallowRef<RepositoryCatalog>();
let controller: AbortController | undefined;
const choices = computed(() => catalog.value === undefined ? [] : quantizationChoices({ repository: catalog.value.repository, models: catalog.value.models })
  .filter(choice => artifactRole({ path: choice.primaryRelativePath }) === 'model'));
const options = computed(() => {
  const current = status.value;
  switch (current) {
  case 'idle': case 'loading': case 'failed': return [];
  case 'ready': return choices.value.map(choice => ({ choice, path: choice.primaryRelativePath, bytes: choice.models.reduce((total, model) => total + model.size, 0) }))
    .sort((left, right) => compareModelVariantsBySize({ left, right }))
    .map(({ choice, path, bytes }) => ({ value: path, label: choice.label, detail: formatDownloadBytes({ bytes }) }));
  default: throw new Error(String(current satisfies never));
  }
});
const selectedPath = computed(() => props.variant === undefined ? choices.value[0]?.primaryRelativePath
  : selectedQuantizationChoice({ choices: choices.value, variant: props.variant })?.primaryRelativePath);
const selectedLabel = computed(() => choices.value.find(choice => choice.primaryRelativePath === selectedPath.value)?.label ?? props.variant);

function cancelInspection(): void {
  controller?.abort();
  controller = undefined;
}

async function inspect({ freshness }: { freshness: 'reuse' | 'refresh' }): Promise<void> {
  if (controller !== undefined || !props.repository) {
    return;
  }
  const inspection = props.inspection;
  switch (inspection) {
  case 'model-url': break;
  case 'on-request':
    if (props.disabled) {
      return;
    }
    break;
  default: {
    const exhaustive: never = inspection;
    throw new Error(String(exhaustive));
  }
  }
  const input = props.repository;
  const request = new AbortController();
  controller = request;
  status.value = 'loading';
  try {
    // The model-url policy is a privacy exception authorized by the URL itself.
    // It only inspects metadata; downloading files still requires Start.
    const { getMetadataSession } = await import('@/features/llama-cpp-browser/hugging-face/metadata-session');
    if (request.signal.aborted) {
      return;
    }
    const result = await getMetadataSession().inspect({ input, signal: request.signal, freshness });
    if (controller !== request || request.signal.aborted || props.repository !== input) {
      return;
    }
    catalog.value = result;
    status.value = 'ready';
    emit('inspected', result);
  } catch {
    if (controller === request && !request.signal.aborted) {
      status.value = 'failed';
    }
  } finally {
    if (controller === request) {
      controller = undefined;
    }
  }
}

watch([() => props.repository, () => props.inspection], ([repository, inspection]) => {
  cancelInspection();
  const hadCatalog = catalog.value !== undefined;
  catalog.value = undefined;
  status.value = 'idle';
  if (hadCatalog) {
    emit('inspected', undefined);
  }
  switch (inspection) {
  case 'model-url':
    // This exception must not spread to ordinary home/discovery views. Merely
    // opening/closing the choices does not start, repeat, or cancel this read.
    if (repository) {
      void inspect({ freshness: 'reuse' });
    }
    break;
  case 'on-request': break;
  default: {
    const exhaustive: never = inspection;
    throw new Error(String(exhaustive));
  }
  }
}, { immediate: true, flush: 'sync' });
onScopeDispose(cancelInspection);
defineExpose({ ...((__BUILD_MODE_IS_TEST__ && { TEST_ONLY: {} }) || {}) });
</script>

<template>
  <LlamaCppBrowserModelPagePicker :key="`${repository}:${inspection}`" control="quantization" :label="lazyStrings.LlamaCppBrowserModelLaunch__quantization()" :value-label="selectedLabel" :selected="selectedPath" :disabled="disabled" :busy="status === 'loading'" :options="options" @select="emit('select', $event)">
    <template #header-actions>
      <button v-if="status === 'ready'" type="button" :disabled="disabled" :aria-label="lazyStrings.LlamaCppBrowserQuantizationPicker__fetch_options()" data-testid="quantization-check-again" tw-class="-mr-1 grid h-7 w-7 shrink-0 place-items-center rounded-lg text-gray-400 transition-colors hover:bg-gray-100 hover:text-gray-600 focus-visible:outline-2 focus-visible:outline-blue-500 disabled:opacity-50 dark:hover:bg-gray-800 dark:hover:text-gray-200" @click="inspect({ freshness: 'refresh' })"><RefreshCcwIcon aria-hidden="true" tw-class="h-3 w-3" /></button>
    </template>
    <template #before-options>
      <CspMessageHint v-if="status !== 'failed'" :target="{ kind: 'huggingface-metadata' }" activity-for-display-only="quantization-options" presentation="compact" />
      <div v-if="status === 'loading'" role="status" tw-class="flex items-center gap-2 p-4 text-xs text-gray-500 dark:text-gray-400"><Loader2Icon aria-hidden="true" tw-class="h-3.5 w-3.5 animate-spin motion-reduce:animate-none" />{{ lazyStrings.LlamaCppBrowserQuantizationPicker__fetching_options() }}</div>
      <div v-else-if="status === 'idle' || status === 'failed'" tw-class="space-y-3 p-3">
        <p v-if="status === 'failed'" role="alert" tw-class="text-xs leading-relaxed text-red-600 dark:text-red-400">{{ lazyStrings.LlamaCppBrowserQuantizationPicker__could_not_fetch_options() }}</p>
        <CspMessageHint v-if="status === 'failed'" :target="{ kind: 'huggingface-metadata' }" activity-for-display-only="quantization-options" presentation="error" />
        <button type="button" :disabled="disabled" data-testid="quantization-fetch-options" data-picker-autofocus tw-class="min-h-9 rounded-lg border border-gray-200 px-3 py-2 text-xs font-medium text-blue-600 transition-colors hover:bg-gray-50 focus-visible:outline-2 focus-visible:outline-blue-500 disabled:opacity-50 dark:border-gray-700 dark:text-blue-400 dark:hover:bg-gray-800" @click="inspect({ freshness: 'refresh' })">{{ lazyStrings.LlamaCppBrowserQuantizationPicker__fetch_options() }}</button>
      </div>
      <p v-else-if="!options.length" tw-class="p-4 text-xs leading-relaxed text-gray-500 dark:text-gray-400">{{ lazyStrings.LlamaCppBrowserHuggingFaceManager__no_complete_gguf_models_found() }}</p>
    </template>
  </LlamaCppBrowserModelPagePicker>
</template>
