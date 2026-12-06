<script setup lang="ts">
import { computed, useId } from 'vue';
import SettingsSelect from '@/components/SettingsSelect.vue';
import { formatDownloadBytes } from '@/features/llama-cpp-browser/hugging-face/presentation';
import type { RepositoryFile } from '@/features/llama-cpp-browser/hugging-face/types';
import { ngramTableName } from '@/features/llama-cpp-browser/ngram-table';
import { lazyStrings } from '@/strings';

const props = defineProps<{ files: readonly RepositoryFile[], disabled: boolean }>();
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
  <div v-if="files.length" tw-class="flex max-w-full items-center gap-2">
    <label :for="id" tw-class="shrink-0 text-xs font-medium text-gray-500 dark:text-gray-400">{{ lazyStrings.LlamaCppBrowserNgramTableSelect__ngram_table() }}</label>
    <div tw-class="w-28 min-w-0 max-w-full">
      <SettingsSelect :id="id" v-model="selected" :options="options" :label="lazyStrings.LlamaCppBrowserNgramTableSelect__ngram_table()" :disabled="disabled" data-testid="llama-model-ngram-table" size="compact" presentation="toolbar" :menu-width-rem="14">
        <template #option="{ option }"><span tw-class="min-w-0 flex-1 break-words text-xs font-medium">{{ option.label }}</span><span tw-class="shrink-0 text-xs tabular-nums text-gray-500 dark:text-gray-400">{{ option.detail }}</span></template>
      </SettingsSelect>
    </div>
  </div>
</template>
