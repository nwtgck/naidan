<script setup lang="ts">
import { computed, useId } from 'vue';
import SettingsSelect from '@/components/SettingsSelect.vue';
import { formatDownloadBytes } from '@/features/llama-cpp-browser/hugging-face/presentation';
import type { RepositoryFile } from '@/features/llama-cpp-browser/hugging-face/types';
import { ngramTableName } from '@/features/llama-cpp-browser/ngram-table';
import { lazyStrings } from '@/strings';
import LlamaCppBrowserModelPagePicker from './LlamaCppBrowserModelPagePicker.vue';

const props = defineProps<{ files: readonly RepositoryFile[], disabled: boolean, presentation?: 'model-page' }>();
const choice = defineModel<string>({ required: true });
const id = useId();
const options = computed(() => props.files.map(file => ({
  value: file.path,
  label: ngramTableName({ path: file.path })?.precision ?? file.path,
  detail: formatDownloadBytes({ bytes: file.size }),
})));
const selected = computed({
  get() {
    return props.files.some(file => file.path === choice.value) ? choice.value : props.files[0]?.path ?? '';
  },
  set(value: string) {
    choice.value = value;
  },
});
const label = computed(() => lazyStrings.LlamaCppBrowserNgramTableSelect__ngram_table());
const selectedLabel = computed(() => {
  const precision = options.value.find(option => option.value === selected.value)?.label;
  return label.value && precision ? `${label.value} · ${precision}` : precision;
});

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
  <LlamaCppBrowserModelPagePicker v-if="files.length && presentation === 'model-page'" control="ngram" :label="label" :value-label="selectedLabel" :selected="selected" :options="options" :disabled="disabled" :busy="false" @select="selected = $event" />
  <div v-else-if="files.length" tw-class="flex max-w-full items-center gap-2">
    <label :for="id" tw-class="shrink-0 text-xs font-medium text-gray-500 dark:text-gray-400">{{ label }}</label>
    <div tw-class="w-28 min-w-0 max-w-full">
      <SettingsSelect :id="id" v-model="selected" :options="options" :label="label" :disabled="disabled" data-testid="llama-model-ngram-table" size="compact" presentation="toolbar" :menu-width-rem="14">
        <template #option="{ option }"><span tw-class="min-w-0 flex-1 break-words text-xs font-medium">{{ option.label }}</span><span tw-class="shrink-0 text-xs tabular-nums text-gray-500 dark:text-gray-400">{{ option.detail }}</span></template>
      </SettingsSelect>
    </div>
  </div>
</template>
