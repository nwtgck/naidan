<script setup lang="ts">
import { computed, ref, watch } from 'vue';
import SettingsSelect from '@/components/SettingsSelect.vue';
import { DEFAULT_LLAMA_CPP_BROWSER_MEMORY_POLICY, LLAMA_CPP_BROWSER_MEMORY_POLICIES, type LlamaCppBrowserMemoryPolicy } from '@/01-models/llama-cpp-browser-memory-policy';
import { useSettings } from '@/composables/useSettings';
import { lazyStrings } from '@/strings';
import { memoryPolicySchema } from '@/features/llama-cpp-browser/types';

const props = defineProps<{ suspended?: boolean }>();
const { settings, initialized, captureExperimentalStorage, updateExperimentalForStorage } = useSettings();
const pending = ref<LlamaCppBrowserMemoryPolicy>();
const saveFailed = ref(false);
const disabled = computed(() => !initialized.value || props.suspended === true || pending.value !== undefined);
const policy = computed(() => pending.value ?? settings.value.experimental?.llamaCppBrowser?.memoryPolicy ?? DEFAULT_LLAMA_CPP_BROWSER_MEMORY_POLICY);
const choices = computed(() => {
  const labels = {
    'memory-saving': lazyStrings.LlamaCppBrowserMemorySettings__memory_saving(),
    balanced: lazyStrings.LlamaCppBrowserMemorySettings__balanced(),
    'speed-priority': lazyStrings.LlamaCppBrowserMemorySettings__speed_priority(),
  } satisfies Record<LlamaCppBrowserMemoryPolicy, string | undefined>;
  return LLAMA_CPP_BROWSER_MEMORY_POLICIES.map(value => ({ value, label: labels[value] }));
});

watch(() => settings.value.storageType, () => {
  saveFailed.value = false;
});

async function changePolicy({ value }: { value: string }): Promise<void> {
  const next = memoryPolicySchema.safeParse(value);
  if (disabled.value || !next.success || next.data === policy.value) {
    return;
  }
  const isCurrent = captureExperimentalStorage();
  pending.value = next.data;
  saveFailed.value = false;
  try {
    await updateExperimentalForStorage({
      isCurrent,
      updater: ({ experimental }) => ({
        ...experimental,
        llamaCppBrowser: { ...experimental?.llamaCppBrowser, memoryPolicy: next.data },
      }),
    });
  } catch {
    saveFailed.value = isCurrent();
  } finally {
    pending.value = undefined;
  }
}

defineExpose({ ...((__BUILD_MODE_IS_TEST__ && { TEST_ONLY: {} }) || {}) });
</script>

<template>
  <div tw-class="rounded-xl border border-gray-200/70 bg-white/60 p-4 dark:border-gray-800/80 dark:bg-gray-900/20">
    <div tw-class="flex items-center justify-between gap-3 text-sm text-gray-700 dark:text-gray-300">
      <span>{{ lazyStrings.LlamaCppBrowserMemorySettings__model_memory_preference() }}</span>
      <SettingsSelect
        :model-value="policy"
        :options="choices"
        :label="lazyStrings.LlamaCppBrowserMemorySettings__model_memory_preference()"
        :disabled="disabled"
        surface="embedded"
        presentation="toolbar"
        size="compact"
        data-testid="llama-cpp-browser-memory-policy"
        @update:model-value="changePolicy({ value: $event })"
      />
    </div>
    <p tw-class="mt-1 text-xs leading-5 text-gray-500 dark:text-gray-400">
      {{ lazyStrings.LlamaCppBrowserMemorySettings__applies_when_a_model_loads() }}
    </p>
    <p v-if="saveFailed" role="alert" tw-class="mt-1 text-xs leading-5 text-red-600 dark:text-red-400">
      {{ lazyStrings.LlamaCppBrowserMemorySettings__could_not_save_memory_preference() }}
    </p>
  </div>
</template>
