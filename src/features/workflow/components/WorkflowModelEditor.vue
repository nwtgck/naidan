<script setup lang="ts">
import { computed, ref, watch, onBeforeUnmount, inject } from 'vue';
import { workflowModelReviewKey } from '@/features/workflow/composables/model-review';
import { fetchEndpointModelIds, readCachedEndpointModelIds, type ModelIdRequestMode } from '@/features/lm/endpoint-model-ids';
import type { WorkflowModelConfiguration } from '@/01-models/workflow';
import type { Endpoint } from '@/01-models/types';
import { cloneEndpoint, areEndpointsEqual } from '@/01-models/endpoint';
import { useSettings } from '@/composables/useSettings';
import { naturalSort } from '@/utils/string';
import HttpHeadersEditor from '@/components/HttpHeadersEditor.vue';
import ModelSelector from '@/components/ModelSelector.vue';
import type { ModelSelectorItem } from '@/components/model-selector-item';
import SettingsFormSelect from '@/components/SettingsFormSelect.vue';
import LmParametersEditor from '@/components/LmParametersEditor.vue';
import WorkflowDisclosure from './WorkflowDisclosure.vue';
import { lazyStrings } from '@/strings';
import { workflowInputText } from '@/features/workflow/logic/forms';
const props = defineProps<{ value: WorkflowModelConfiguration, disabled: boolean, showParameters: boolean }>();
const emit = defineEmits<{ change: [value: WorkflowModelConfiguration] }>();
const { settings } = useSettings();
const review = inject(workflowModelReviewKey, undefined);

function changeConnection({ target }: { target: WorkflowModelConfiguration }): void {
  if (!props.disabled) {
    emit('change', target);
    review?.({ target });
  }
}

const modelIds = ref<string[]>([]), loading = ref(false), failed = ref(false);
const selectorRevision = ref(0);
const usesSavedModels = computed(() => {
  const type = props.value.endpoint.type;
  switch (type) {
  case 'llama_cpp_browser': return true;
  case 'openai': case 'ollama': case 'transformers_js': case 'browser_provided_lm': case 'naidan_rpc': case 'unsupported_experimental_endpoint': return false;
  default: throw new Error(String(type satisfies never));
  }
});
const modelOptions = computed<ModelSelectorItem[]>(() => modelIds.value.map(id => ({
  id,
  label: id,
  description: undefined,
  availability: usesSavedModels.value ? 'local' : 'remote',
})));
let controller: AbortController | undefined;
let alive = true;
const endpointOptions = computed(() => [
  { value: 'openai', label: 'OpenAI compatible' }, { value: 'ollama', label: 'Ollama' },
  { value: 'llama_cpp_browser', label: 'llama.cpp browser' }, { value: 'transformers_js', label: 'Transformers.js' },
  { value: 'browser_provided_lm', label: 'Browser LM' },
  ...(!['openai', 'ollama', 'llama_cpp_browser', 'transformers_js', 'browser_provided_lm'].includes(props.value.endpoint.type) ? [{ value: props.value.endpoint.type, label: props.value.endpoint.type, disabled: true }] : []),
]);
watch(() => cloneEndpoint({ endpoint: props.value.endpoint }), (endpoint, previous) => {
  // The workflow editor reparses the definition after each edit, including changes to the model ID.
  if (areEndpointsEqual({ left: endpoint, right: previous })) {
    return;
  }
  controller?.abort();
  controller = undefined;
  modelIds.value = [];
  loading.value = false;
  failed.value = false;
  selectorRevision.value++;
}, { flush: 'sync' });
watch(() => props.disabled, disabled => {
  if (disabled) {
    controller?.abort();
    controller = undefined;
    loading.value = false;
  }
});
onBeforeUnmount(() => {
  alive = false;
  controller?.abort();
});

function endpointType({ type }: { type: string }): void {
  if (props.disabled) {
    return;
  }
  let endpoint: Endpoint;
  switch (type) {
  case 'openai': endpoint = { type, url: 'http://localhost:1234/v1' };
    break;
  case 'ollama': endpoint = { type, url: 'http://localhost:11434' };
    break;
  case 'llama_cpp_browser': case 'transformers_js': case 'browser_provided_lm': endpoint = { type };
    break;
  default: return;
  }
  // A model ID belongs to its connection. Never silently keep a remote ID when
  // switching to another backend; the caller chooses a matching candidate.
  changeConnection({ target: { ...props.value, endpoint, modelId: '' } });
}

watch(() => settings.value.experimental?.fakeLm ?? 'disabled', () => {
  controller?.abort();
  controller = undefined;
  modelIds.value = [];
  loading.value = false;
  failed.value = false;
}, { flush: 'sync' });

async function requestModelIds({ mode }: { mode: ModelIdRequestMode }): Promise<void> {
  if (props.disabled) {
    return;
  }
  controller?.abort();
  const request = new AbortController();
  controller = request;
  const endpoint = cloneEndpoint({ endpoint: props.value.endpoint });
  const current = () => alive && !props.disabled && controller === request && !request.signal.aborted && areEndpointsEqual({ left: props.value.endpoint, right: endpoint });
  loading.value = true;
  failed.value = false;
  try {
    // Candidate discovery only happens after an explicit selector/open/refresh
    // interaction, never merely by rendering an imported connection.
    const fakeLmDebugModeStatus = settings.value.experimental?.fakeLm ?? 'disabled';
    const known = readCachedEndpointModelIds({ endpoint, fakeLmDebugModeStatus });
    if (known !== undefined) {
      modelIds.value = naturalSort({ values: [...new Set(known.filter(id => id.trim()))] });
    }
    const foundModelIds = await fetchEndpointModelIds({ endpoint, fakeLmDebugModeStatus, mode, signal: request.signal });
    if (current() && fakeLmDebugModeStatus === (settings.value.experimental?.fakeLm ?? 'disabled')) {
      modelIds.value = naturalSort({ values: [...new Set(foundModelIds.filter(id => id.trim()))] });
    }
  } catch {
    if (current()) {
      failed.value = true;
    }
  } finally {
    if (controller === request) {
      loading.value = false;
      controller = undefined;
    }
  }
}

function opened({ open }: { open: boolean }): void {
  if (open && !loading.value) {
    void requestModelIds({ mode: 'ensure' });
  }
}

function setId({ modelId }: { modelId: string | undefined }): void {
  if (!props.disabled) {
    changeConnection({ target: { ...props.value, modelId: modelId ?? '' } });
  }
}

function typeId({ modelId }: { modelId: string }): void {
  if (!props.disabled) {
    emit('change', { ...props.value, modelId });
  }
}

function confirmId({ modelId }: { modelId: string }): void {
  // Intermediate keystrokes are editable content, not selected model authority.
  // Confirm on change without adding a duplicate undo entry for the same value.
  if (!props.disabled) {
    review?.({ target: { ...props.value, modelId } });
  }
}

const parameterSummary = computed(() => props.value.lmParameters ? JSON.stringify(props.value.lmParameters) : '');
defineExpose({ ...((__BUILD_MODE_IS_TEST__ && { TEST_ONLY: {} }) || {}) });
</script>
<template>
  <div tw-class="space-y-3" data-testid="workflow-model-editor">
    <SettingsFormSelect :model-value="value.endpoint.type" :options="endpointOptions" :disabled="disabled" :label="lazyStrings.workflow__endpoint()" @update:model-value="endpointType({ type: $event })" />
    <input v-if="value.endpoint.type === 'openai' || value.endpoint.type === 'ollama'" :value="value.endpoint.url" :disabled="disabled" :aria-label="lazyStrings.workflow__endpoint()" @change="changeConnection({ target: { ...value, endpoint: { ...value.endpoint, url: workflowInputText({ event: $event }) } } })" type="url" spellcheck="false" tw-class="w-full min-w-0 rounded-xl border border-gray-200/80 dark:border-gray-700/70 bg-gray-50/60 dark:bg-gray-800/40 px-3 py-2.5 text-sm outline-none focus:ring-2 focus:ring-blue-500/40 transition-colors disabled:opacity-45" />
    <fieldset v-if="value.endpoint.type === 'openai' || value.endpoint.type === 'ollama'" :disabled="disabled"><HttpHeadersEditor :model-value="value.endpoint.httpHeaders ?? []" test-id-prefix="workflow-headers" @update:model-value="changeConnection({ target: { ...value, endpoint: { ...value.endpoint, httpHeaders: $event } } })" /></fieldset>
    <ModelSelector
      :key="selectorRevision"
      data-testid="workflow-model-selector"
      surface="settings"
      :model-value="value.modelId || undefined"
      :models="modelOptions"
      :models-label="usesSavedModels ? lazyStrings.ModelSelector__models_on_this_device() : undefined"
      :loading="loading"
      :disabled="disabled"
      @update:model-value="setId({ modelId: $event })"
      @update:open="opened({ open: $event })"
      @refresh="requestModelIds({ mode: 'reload' })"
    />
    <input data-testid="workflow-model-id" :value="value.modelId" :disabled="disabled" @input="typeId({ modelId: workflowInputText({ event: $event }) })" @change="confirmId({ modelId: workflowInputText({ event: $event }) })" :placeholder="lazyStrings.workflow__model_id()" :aria-label="lazyStrings.workflow__model_id()" spellcheck="false" tw-class="w-full min-w-0 rounded-xl border border-gray-200/80 dark:border-gray-700/70 bg-gray-50/60 dark:bg-gray-800/40 px-3 py-2 text-xs font-mono outline-none focus:ring-2 focus:ring-blue-500/40 transition-colors disabled:opacity-45" />
    <p v-if="failed" role="status" tw-class="text-xs text-amber-700 dark:text-amber-300">{{ lazyStrings.workflow__model_candidates_failed() }}</p>
    <WorkflowDisclosure v-if="showParameters" :title="lazyStrings.workflow__parameters()" :initially-open="!!value.lmParameters">
      <template #summary><span v-if="parameterSummary" tw-class="max-w-32 truncate text-xs font-normal text-gray-500">{{ parameterSummary }}</span></template>
      <fieldset :disabled="disabled"><LmParametersEditor :model-value="value.lmParameters" @update:model-value="emit('change', { ...value, lmParameters: $event })" /></fieldset>
    </WorkflowDisclosure>
  </div>
</template>
