<script setup lang="ts">
import { computed } from 'vue';
import SettingsSelect from '@/components/SettingsSelect.vue';
import { lazyStrings } from '@/strings';

const selected = defineModel<string>({ required: true });
const props = defineProps<{
  label: string | undefined,
  options: readonly string[],
  inline?: boolean,
  labels?: Record<string, string | undefined>,
  details?: Record<string, string | undefined>,
}>();
const choices = computed(() => props.options.map(value => ({
  value,
  label: props.labels?.[value] ?? value,
  detail: props.details?.[value],
})));

defineExpose({ ...((__BUILD_MODE_IS_TEST__ && { TEST_ONLY: {} }) || {}) });
</script>

<template>
  <SettingsSelect v-model="selected" :options="choices" :label="label" size="compact"
                  :presentation="inline ? 'inline' : details ? 'default' : 'toolbar'" :menu-width-rem="inline ? 11 : 17"
                  :search="options.length > 7 ? { label: lazyStrings.StudioSelect__filter_options(), noResults: lazyStrings.StudioSelect__no_matching_options() } : undefined" />
</template>
