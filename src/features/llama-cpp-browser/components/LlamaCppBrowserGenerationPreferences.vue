<script setup lang="ts">
import { computed, useId } from 'vue';
import SettingsInlineHelp from '@/components/SettingsInlineHelp.vue';
import SettingsSelect from '@/components/SettingsSelect.vue';
import SettingsSourceBadge from '@/components/SettingsSourceBadge.vue';
import { settingsSourcePresentation } from '@/logic/settings-labels';
import { lazyStrings } from '@/strings';

type PreferenceField = 'llama_cpp_browser_image' | 'llama_cpp_browser_mtp';
type PreferenceValue = 'when_available' | 'disabled' | undefined;
type Preferences = {
  multimodalInput?: { image: PreferenceValue } | undefined,
  mtp?: { mode: PreferenceValue } | undefined,
};

const props = defineProps<{
  preferences: Preferences | undefined,
  inherited?: { global: Preferences | undefined, chatGroup?: Preferences | undefined },
  disabled?: boolean,
}>();
const emit = defineEmits<{
  change: [update: { field: PreferenceField, value: PreferenceValue }],
}>();
const id = useId();
const scoped = computed(() => props.inherited !== undefined);

const fields = computed(() => [
  {
    field: 'llama_cpp_browser_image',
    testId: 'llama-cpp-browser-image-input',
    label: lazyStrings.LlamaCppBrowserGenerationPreferences__image_input(),
    description: undefined,
    value: props.preferences?.multimodalInput?.image,
    chatGroupValue: props.inherited?.chatGroup?.multimodalInput?.image,
    globalValue: props.inherited?.global?.multimodalInput?.image,
  },
  {
    field: 'llama_cpp_browser_mtp',
    testId: 'llama-cpp-browser-mtp',
    label: lazyStrings.LlamaCppBrowserGenerationPreferences__multi_token_prediction(),
    description: lazyStrings.LlamaCppBrowserGenerationPreferences__mtp_support_is_pending(),
    value: props.preferences?.mtp?.mode,
    chatGroupValue: props.inherited?.chatGroup?.mtp?.mode,
    globalValue: props.inherited?.global?.mtp?.mode,
  },
] as const);

const options = computed(() => [
  { value: 'when_available', label: lazyStrings.LlamaCppBrowserGenerationPreferences__when_available() },
  { value: 'disabled', label: lazyStrings.LlamaCppBrowserGenerationPreferences__disabled() },
] as const);

const controls = computed(() => fields.value.map(field => {
  if (props.inherited === undefined) {
    return { ...field, selected: field.value ?? 'when_available', source: undefined, options: options.value };
  }
  const inheritedValue = field.chatGroupValue ?? field.globalValue ?? 'when_available';
  const inheritedLabel = options.value.find(option => option.value === inheritedValue)?.label;
  const source = settingsSourcePresentation({ source: field.chatGroupValue === undefined ? 'global' : 'chat_group' });
  return {
    ...field,
    selected: field.value ?? 'inherit',
    source: field.value === undefined ? source : undefined,
    options: [
      {
        value: 'inherit',
        label: lazyStrings.LlamaCppBrowserGenerationPreferences__inherit({ value: inheritedLabel }),
        source,
      },
      ...options.value,
    ],
  };
}));

function change({ field, value }: { field: PreferenceField, value: string }): void {
  switch (value) {
  case 'inherit':
    if (props.inherited !== undefined) {
      emit('change', { field, value: undefined });
    }
    return;
  case 'when_available':
  case 'disabled':
    emit('change', { field, value });
  }
}

defineExpose({ ...((__BUILD_MODE_IS_TEST__ && { TEST_ONLY: {} }) || {}) });
</script>

<template>
  <div :tw-class="scoped ? 'grid min-w-0 grid-cols-1 items-start gap-3 sm:grid-cols-2' : 'space-y-2 border-t border-gray-100 pt-3 dark:border-gray-800/70'">
    <div
      v-for="control in controls"
      :key="control.field"
      :tw-class="scoped ? 'min-w-0 space-y-1' : 'grid gap-1 sm:grid-cols-[minmax(0,10rem)_minmax(0,1fr)] sm:items-center sm:gap-4'"
    >
      <div tw-class="flex min-h-4 min-w-0 items-center gap-2">
        <label
          :for="`${id}-${control.field}`"
          :tw-class="['text-gray-500 dark:text-gray-400', scoped ? 'text-xs leading-4' : 'text-sm font-medium']"
        >
          {{ control.label }}
        </label>
        <SettingsInlineHelp v-if="control.description !== undefined" :text="control.description" :test-id="`${control.testId}-help`" />
        <SettingsSourceBadge :source="control.source" />
        <span v-if="control.description !== undefined" :id="`${id}-${control.field}-description`" tw-class="sr-only">{{ control.description }}</span>
      </div>
      <div :tw-class="!scoped && 'flex h-9 min-w-0 rounded-lg border border-gray-200/80 bg-white/70 transition-colors focus-within:border-blue-300 dark:border-gray-700/70 dark:bg-gray-800/40 dark:focus-within:border-blue-500/40'">
        <SettingsSelect
          :id="`${id}-${control.field}`"
          :aria-describedby="control.description === undefined ? undefined : `${id}-${control.field}-description`"
          :model-value="control.selected"
          :options="control.options"
          :label="control.label"
          :disabled="props.disabled"
          :surface="scoped ? undefined : 'embedded'"
          presentation="toolbar"
          size="compact"
          :tw-class="!scoped && '[&_.settings-select-value]:text-sm [&_.settings-select-value]:leading-5 dark:[&_.settings-select-value]:text-gray-300'"
          :data-testid="control.testId"
          @update:model-value="value => change({ field: control.field, value })"
        />
      </div>
    </div>
  </div>
</template>
