<script setup lang="ts">
import { computed, ref, useId, watch } from 'vue';
import SettingsChoiceControl from '@/components/SettingsChoiceControl.vue';
import { DEFAULT_LLAMA_CPP_BROWSER_ARCHITECTURE_OPTIMIZATIONS } from '@/01-models/types';
import { useSettings } from '@/composables/useSettings';
import { lazyStrings } from '@/strings';

const props = defineProps<{ suspended?: boolean }>();
const { settings, initialized, captureExperimentalStorage, updateExperimentalForStorage } = useSettings();
const descriptionId = useId();
const pendingQwen4 = ref<'enabled' | 'disabled'>();
const saveFailed = ref(false);
const disabled = computed(() => !initialized.value || props.suspended === true || pendingQwen4.value !== undefined);
const qwen4 = computed(() => pendingQwen4.value ?? settings.value.experimental?.llamaCppBrowser?.architectureOptimizations?.qwen4
  ?? DEFAULT_LLAMA_CPP_BROWSER_ARCHITECTURE_OPTIMIZATIONS.qwen4);

watch(() => settings.value.storageType, () => {
  saveFailed.value = false;
});

async function changeQwen4({ event }: { event: Event }): Promise<void> {
  if (disabled.value || !(event.target instanceof HTMLInputElement)) {
    return;
  }
  const next = event.target.checked ? 'enabled' : 'disabled';
  const isCurrent = captureExperimentalStorage();
  pendingQwen4.value = next;
  saveFailed.value = false;
  try {
    await updateExperimentalForStorage({
      isCurrent,
      updater: ({ experimental }) => ({
        ...experimental,
        llamaCppBrowser: {
          ...experimental?.llamaCppBrowser,
          architectureOptimizations: {
            ...experimental?.llamaCppBrowser?.architectureOptimizations,
            qwen4: next,
          },
        },
      }),
    });
  } catch {
    saveFailed.value = isCurrent();
  } finally {
    pendingQwen4.value = undefined;
  }
}

defineExpose({ ...((__BUILD_MODE_IS_TEST__ && { TEST_ONLY: {} }) || {}) });
</script>

<template>
  <div tw-class="rounded-xl border border-gray-200/70 bg-white/60 p-4 dark:border-gray-800/80 dark:bg-gray-900/20">
    <label tw-class="flex items-start gap-2.5 text-sm text-gray-700 dark:text-gray-300">
      <SettingsChoiceControl presentation="checkbox">
        <input
          type="checkbox"
          :checked="qwen4 === 'enabled'"
          :disabled="disabled"
          :aria-describedby="descriptionId"
          data-testid="llama-cpp-browser-qwen4-optimization"
          @change="changeQwen4({ event: $event })"
        />
      </SettingsChoiceControl>
      <span>{{ lazyStrings.LlamaCppBrowserArchitectureSettings__optimize_qwen4_inference() }}</span>
    </label>
    <p :id="descriptionId" tw-class="ml-7 mt-1 text-xs leading-5 text-gray-500 dark:text-gray-400">
      {{ lazyStrings.LlamaCppBrowserArchitectureSettings__applies_on_next_qwen4_use() }}
    </p>
    <p v-if="saveFailed" role="alert" tw-class="ml-7 mt-1 text-xs leading-5 text-red-600 dark:text-red-400">
      {{ lazyStrings.LlamaCppBrowserArchitectureSettings__could_not_save_optimization_settings() }}
    </p>
  </div>
</template>
