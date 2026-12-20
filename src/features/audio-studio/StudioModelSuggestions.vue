<script setup lang="ts">
import { computed, ref, watch } from 'vue';
import { SearchIcon } from 'lucide-vue-next';
import ModelSelectorConfiguration from '@/components/ModelSelectorConfiguration.vue';
import ModelSelectorConfigurationSummary from '@/components/ModelSelectorConfigurationSummary.vue';
import ModelSelectorRepositoryRow from '@/components/ModelSelectorRepositoryRow.vue';
import ModelSelectorFileOptions from '@/components/ModelSelectorFileOptions.vue';
import ModelSelectorRepositorySource from '@/components/ModelSelectorRepositorySource.vue';
import ModelSelectorDownloadAction from '@/components/ModelSelectorDownloadAction.vue';
import ModelSelectorVariantDownload from '@/components/ModelSelectorVariantDownload.vue';
import { modelSearchFilter } from '@/components/model-selector-item';
import LlamaCppBrowserDownloadDestination from '@/features/llama-cpp-browser/components/LlamaCppBrowserDownloadDestination.vue';
import { useModelDownloadDestination } from '@/features/llama-cpp-browser/composables/useModelDownloadDestination';
import { fileDownloadUrl } from '@/features/llama-cpp-browser/hugging-face/download-plan';
import { formatDownloadBytes } from '@/features/llama-cpp-browser/hugging-face/presentation';
import { destinationKey } from '@/features/llama-cpp-browser/runtime/model-destination';
import { lazyStrings } from '@/strings';
import { catalog, localModels, modelIdFor, studioDownloadActive, studioDownloadRequest, type Purpose } from './models';

const props = defineProps<{
  purpose: Purpose,
  active: boolean,
  selected: string,
  popupTarget?: HTMLElement,
  refreshInventory: () => Promise<void>,
}>();
const emit = defineEmits<{ select: [modelId: string, presentation?: 'keep-open'] }>();
const filter = ref('');
const expanded = ref('');
const editing = ref(false);
const download = useModelDownloadDestination({ blocked: () => !props.active, changed: () => {} });
const { destination, unavailable, failure, persistence } = download;
const blocked = computed(() => !props.active || unavailable.value || download.view.busy.value);

const candidates = computed(() => catalog.filter(model => model.purpose === props.purpose
  || (props.purpose === 'synthesis' && model.purpose === 'drama')).map(model => {
  const choices = model.files.map(file => ({ ...file, id: modelIdFor({ model, file, destination: destination.value }) }));
  const standard = choices[0]!;
  const current = choices.find(file => file.id === props.selected) ?? choices.find(file => localModels.has(file.id)) ?? standard;
  const { repository } = model;
  const prepared = studioDownloadRequest({ modelId: current.id })?.prepared;
  const revision = prepared?.revision ?? model.revision;
  const files = prepared?.files ?? [{ path: current.filePath, size: current.bytes }];
  return {
    ...model,
    description: model.description(),
    choices,
    current,
    standard,
    url: 'https://huggingface.co/' + repository,
    sources: files.map(file => ({ name: file.path, url: fileDownloadUrl({ repository, revision, file }), bytes: file.size })),
  };
}));
const matched = computed(() => {
  const matches = modelSearchFilter({ query: filter.value });
  return candidates.value.filter(model => matches({ fields: [model.name, model.description, model.repository] }));
});

// Retarget only the current uninstalled choice, and only when changing its
// destination here. A different mounted selector must not change this model.
watch(destination, (next, previous) => {
  if (!props.active || !expanded.value || !props.selected || localModels.has(props.selected)
    || destinationKey({ destination: next }) === destinationKey({ destination: previous })
    || studioDownloadActive({ request: studioDownloadRequest({ modelId: props.selected }) })) {
    return;
  }
  const model = catalog.find(item => item.repository === expanded.value);
  if (model === undefined) {
    return;
  }
  const file = model.files.find(file => modelIdFor({ model, file, destination: previous }) === props.selected);
  if (file !== undefined) {
    const modelId = modelIdFor({ model, file, destination: next });
    if (modelId) {
      emit('select', modelId, 'keep-open');
    }
  }
});

defineExpose({ ...((__BUILD_MODE_IS_TEST__ && { TEST_ONLY: {} }) || {}) });
</script>

<template>
  <div tw-class="sticky top-0 z-10 bg-[var(--model-selector-panel-background)] pb-2 pt-3 text-xs">
    <label tw-class="flex min-w-0 items-center gap-2 rounded-lg border border-gray-200 px-2.5 py-2 text-gray-400 focus-within:border-blue-400 dark:border-gray-600">
      <SearchIcon :size="15" />
      <input v-model="filter" type="search" :placeholder="lazyStrings.ModelSelector__filter_models()" :aria-label="lazyStrings.ModelSelector__filter_models()" tw-class="min-w-0 flex-1 bg-transparent text-gray-800 outline-none dark:text-gray-100" />
    </label>
  </div>
  <p v-if="failure || (unavailable && persistence === 'saved')" role="status" tw-class="px-2 py-1 text-xs text-gray-500 dark:text-gray-400">
    {{ lazyStrings.LlamaCppBrowserDownloadDestination__reconnect_in_folder_settings() }}
  </p>
  <LlamaCppBrowserDownloadDestination v-if="unavailable && persistence === 'saved'" layout="compact" :view="download.view" :disabled="!active" :popup-target="popupTarget" />
  <p v-else-if="!matched.length" tw-class="py-8 text-center text-xs text-gray-500 dark:text-gray-400">{{ lazyStrings.ModelSelector__no_models_found() }}</p>
  <ul v-else tw-class="space-y-1">
    <ModelSelectorRepositoryRow
      v-for="item in matched" :key="item.repository" :row-id="item.repository"
      :disabled="!active" :expanded="expanded === item.repository" :checked="selected === item.current.id" :choose-label="item.name"
      @choose="emit('select', item.current.id)" @toggle="expanded = expanded === item.repository ? '' : item.repository; editing = false"
    >
      <span tw-class="block truncate font-medium">{{ item.name }}</span>
      <span tw-class="mt-0.5 flex flex-wrap items-center gap-x-2 text-[11px] text-gray-500 dark:text-gray-400">
        <span>{{ formatDownloadBytes({ bytes: item.current.bytes }) }}</span><span>{{ item.current.label }}</span><span>{{ item.description }}</span>
      </span>
      <template #actions>
        <ModelSelectorDownloadAction v-if="localModels.has(item.current.id)" :label="item.name" :disabled="false" state="complete" />
        <ModelSelectorVariantDownload v-else :request="studioDownloadRequest({ modelId: item.current.id })" :label="item.name" :disabled="blocked" :destination-label="download.label" :refresh-inventory="refreshInventory" />
      </template>
      <template #configuration>
        <ModelSelectorConfiguration @collapse="expanded = ''">
          <template #summary>
            <ModelSelectorConfigurationSummary :status="item.current.id === item.standard.id ? 'standard' : 'selected'" :bytes="item.current.bytes" :quantization="item.current.label" :expanded="editing" :checked="item.current.id === selected" selectable @toggle="editing = !editing" @choose="emit('select', item.current.id)" />
          </template>
          <div v-if="editing" tw-class="space-y-2 pt-2">
            <ModelSelectorFileOptions :choices="item.choices" :model-name="item.name" :selected="item.current.id" :disabled="!active" @select="emit('select', $event, 'keep-open')">
              <template #action="{ choice }">
                <ModelSelectorDownloadAction v-if="localModels.has(choice.id)" :label="choice.filePath" :disabled="false" state="complete" />
                <ModelSelectorVariantDownload v-else :request="studioDownloadRequest({ modelId: choice.id })" :label="choice.filePath" :disabled="blocked" :refresh-inventory="refreshInventory" />
              </template>
            </ModelSelectorFileOptions>
            <ModelSelectorRepositorySource :repository="item.repository" :url="item.url" :files="item.sources" />
          </div>
          <div tw-class="mt-3">
            <LlamaCppBrowserDownloadDestination layout="compact" :view="download.view" :disabled="!active" :layout-file="{ repository: item.repository, path: item.current.filePath }" :popup-target="popupTarget" />
          </div>
        </ModelSelectorConfiguration>
      </template>
    </ModelSelectorRepositoryRow>
  </ul>
</template>
