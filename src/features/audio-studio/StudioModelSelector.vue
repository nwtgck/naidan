<script setup lang="ts">
import { computed, defineAsyncComponent, onScopeDispose, ref, useId, watch } from 'vue';
import { DownloadIcon } from 'lucide-vue-next';
import ModelSelector from '@/components/ModelSelector.vue';
import ModelSelectorVariantDownload from '@/components/ModelSelectorVariantDownload.vue';
import type { ModelSelectorItem } from '@/components/model-selector-item';
import { localModelInventoryFailed, localModelInventoryIds, localModelInventoryPhase, readModelInventory, useLocalModelInventoryUpdates } from '@/features/llama-cpp-browser/composables/model-inventory';
import { formatDownloadBytes } from '@/features/llama-cpp-browser/hugging-face/presentation';
import type { RepositoryModelSelection } from '@/features/llama-cpp-browser/model-launch/bundled-repository-target';
import type { LocalModel } from '@/features/llama-cpp-browser/types';
import { parseRepositoryModelId } from '@/01-models/llama-cpp-browser-model-id';
import { lazyStrings } from '@/strings';
import { naturalSort } from '@/utils/string';
import { localModels, modelFor, rememberStudioTarget, studioDownloadActive, studioDownloadRequest, studioSelection, type Purpose } from './models';
import StudioModelSuggestions from './StudioModelSuggestions.vue';

const ModelSelectorFileImport = defineAsyncComponent(() => import('@/components/ModelSelectorFileImport.vue'));
const RepositoryModelPicker = defineAsyncComponent(() => import('@/features/llama-cpp-browser/components/LlamaCppBrowserRepositoryPicker.vue'));
const props = defineProps<{
  purpose: Purpose,
  label?: string,
  busy?: boolean,
  popupTarget?: HTMLElement,
  remoteModelIds?: readonly string[],
}>();
const selected = defineModel<string>({ required: true });
const inputId = useId();
const local = computed(() => props.remoteModelIds === undefined);
useLocalModelInventoryUpdates({ enabled: local });
const displayedIds = computed(() => props.remoteModelIds ?? localModelInventoryIds.value ?? []);
const installed = computed<ModelSelectorItem[]>(() => naturalSort({ values: displayedIds.value }).map(id => ({
  id,
  label: id,
  availability: local.value ? 'local' : 'remote',
  description: undefined,
})));
const panels = computed(() => local.value ? [
  {
    id: 'suggestions',
    label: {
      synthesis: lazyStrings.StudioModelSelector__for_speech_synthesis(),
      enhancement: lazyStrings.StudioModelSelector__for_audio_enhancement(),
      subtitles: lazyStrings.StudioModelSelector__for_subtitles(),
      drama: lazyStrings.StudioModelSelector__for_audio_drama(),
    }[props.purpose],
    placement: 'before-models' as const,
  },
  { id: 'search', label: 'Hugging Face' },
  { id: 'files', label: lazyStrings.ModelSelector__add_files() },
] : undefined);
const addedModels = ref<readonly LocalModel[]>([]);
const lifetime = new AbortController();
onScopeDispose(() => lifetime.abort());
watch(local, () => {
  addedModels.value = [];
});

async function refreshModels(): Promise<void> {
  if (local.value && !lifetime.signal.aborted) {
    // The inventory exposes its failure state to the shared selector.
    await readModelInventory({ mode: 'reload', signal: lifetime.signal }).catch(() => {});
  }
}

const firstUse = computed(() => local.value && !localModels.has(selected.value) ? studioSelection({ modelId: selected.value }) : undefined);
const downloadHint = computed(() => {
  if (!firstUse.value || localModelInventoryPhase.value !== 'ready') {
    return undefined;
  }
  const request = studioDownloadRequest({ modelId: selected.value });
  if (!request?.prepared) {
    return undefined;
  }
  // The synthesis editor needs a speech profile before it can construct the
  // first run. For unknown repositories only the local GGUF can provide it.
  const profile = modelFor({ modelId: selected.value })?.speech;
  const checkFirst = (props.purpose === 'synthesis' || props.purpose === 'drama')
    && (profile === undefined || profile === 'unknown');
  const active = studioDownloadActive({ request });
  if (!checkFirst && (active || props.busy)) {
    return undefined;
  }
  const { source } = parseRepositoryModelId({ modelId: selected.value });
  const destination = (() => {
    switch (source.kind) {
    case 'hugging-face': return 'OPFS';
    case 'host': return source.alias;
    default: throw new Error(String(source satisfies never));
    }
  })();
  return {
    checkFirst,
    request,
    active,
    bytes: request.prepared.files.reduce((sum, file) => sum + file.size, 0),
    destination,
  };
});

function chooseLocal({ modelId, close }: { modelId: string, close?: () => void }): void {
  if (local.value && !lifetime.signal.aborted) {
    selected.value = modelId;
    close?.();
  }
}

function chooseRepository({ selection, close }: { selection: RepositoryModelSelection, close?: () => void }): void {
  if (!local.value || lifetime.signal.aborted) {
    return;
  }
  const { source, destination } = selection;
  switch (source.kind) {
  case 'resolved':
    chooseLocal({ modelId: rememberStudioTarget({ target: source.target, destination }), close });
    break;
  // Bundled suggestions are handled separately with their exact pinned paths.
  case 'bundled': break;
  default: throw new Error(String(source satisfies never));
  }
}

defineExpose({ ...((__BUILD_MODE_IS_TEST__ && { TEST_ONLY: {} }) || {}) });
</script>

<template>
  <div class="ms-field">
    <label :for="inputId">{{ label ?? lazyStrings.StudioModelSelector__model() }}</label>
    <ModelSelector
      :key="local ? 'local' : 'remote'" :input-id="inputId" surface="settings" trigger-size="compact"
      :model-value="selected || undefined" :models="installed" :popup-target="popupTarget"
      :panels="panels" :initial-panel="local && !localModels.has(selected) ? 'suggestions' : undefined"
      :models-label="local ? lazyStrings.ModelSelector__models_on_this_device() : undefined"
      :refresh-visibility="local ? 'visible' : 'hidden'" :loading="local && localModelInventoryPhase === 'refreshing'"
      :model-list-status="local && localModelInventoryFailed ? 'failed' : undefined"
      :refresh-after-file-explorer="local ? refreshModels : undefined"
      hide-first-use-download-hint @refresh="refreshModels" @update:model-value="id => { if (id) { selected = id } }"
    >
      <template #panel="{ panel, active, close, popupTarget: target }">
        <div v-if="panel === 'files'" tw-class="py-3">
          <ModelSelectorFileImport
            v-model:added="addedModels"
            :available-model-ids="displayedIds" :selected-model-id="selected || undefined" :disabled="!active"
            @choose="model => chooseLocal({ modelId: model.modelId, close })"
            @inventory-changed="refreshModels"
          />
        </div>
        <RepositoryModelPicker
          v-else-if="panel === 'search'"
          layout="inline-results" :disabled="!active" :popup-target="target" :suggestions="[]"
          repository-usage="audio-generation" selection-policy="first-use-download"
          :selected-for-first-use="firstUse" :current-model-id="selected || undefined"
          :refresh-inventory="refreshModels"
          @select-model="(model, presentation) => chooseLocal({ modelId: model.modelId, close: presentation === 'keep-open' ? undefined : close })"
          @select-for-first-use="(selection, presentation) => chooseRepository({ selection, close: presentation === 'keep-open' ? undefined : close })"
          @close="close()"
        />
        <StudioModelSuggestions
          v-else :purpose="purpose" :selected="selected" :active="active" :popup-target="target"
          :refresh-inventory="refreshModels"
          @select="(modelId, presentation) => chooseLocal({ modelId, close: presentation === 'keep-open' ? undefined : close })"
        />
      </template>
    </ModelSelector>
    <small v-if="!selected">{{ lazyStrings.ModelSelector__select_a_model() }}</small>
    <div v-else-if="downloadHint?.checkFirst" class="ms-row" tw-class="min-h-8" data-testid="studio-check-model">
      <ModelSelectorVariantDownload :request="downloadHint.request" :label="selected" :disabled="false" :refresh-inventory="refreshModels" />
      <small v-if="!downloadHint.active">{{ lazyStrings.StudioModelSelector__download_to_check_compatibility() }}</small>
      <small tw-class="shrink-0">{{ formatDownloadBytes({ bytes: downloadHint.bytes }) }}</small>
      <span class="ms-badge" tw-class="min-w-0"><span tw-class="truncate">{{ downloadHint.destination }}</span></span>
    </div>
    <small v-else-if="downloadHint" class="ms-row" :title="lazyStrings.ModelSelector__download_before_first_use()">
      <DownloadIcon :size="13" />{{ lazyStrings.ModelSelector__downloads_automatically() }}
      <span>{{ formatDownloadBytes({ bytes: downloadHint.bytes }) }}</span>
      <span class="ms-badge">{{ downloadHint.destination }}</span>
    </small>
    <small v-else-if="local && localModels.has(selected)">{{ lazyStrings.StudioModelSelector__stored_on_this_device() }}</small>
    <small v-else-if="local && !firstUse && localModelInventoryPhase === 'ready'">{{ lazyStrings.StudioModelSelector__select_the_model_again() }}</small>
    <small v-else-if="!local && displayedIds.length && !displayedIds.includes(selected)">{{ lazyStrings.StudioModelSelector__select_the_model_again() }}</small>
    <small v-else aria-hidden="true">&nbsp;</small>
  </div>
</template>
