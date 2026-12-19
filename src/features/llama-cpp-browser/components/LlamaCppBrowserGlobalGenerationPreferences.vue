<script setup lang="ts">
import { computed, ref, watch } from 'vue';
import type { LlamaCppBrowserSettings } from '@/01-models/types';
import { useSettings } from '@/composables/useSettings';
import { setScopedLlamaCppBrowserPreference } from '@/logic/scoped-setting-changes';
import { lazyStrings } from '@/strings';
import LlamaCppBrowserGenerationPreferences from './LlamaCppBrowserGenerationPreferences.vue';

type PreferenceUpdate = Omit<Parameters<typeof setScopedLlamaCppBrowserPreference>[0], 'current'>;

const props = defineProps<{ suspended?: boolean }>();
const { settings, initialized, captureExperimentalStorage, updateExperimentalForStorage } = useSettings();
const pending = ref<PreferenceUpdate>();
const saveFailed = ref(false);
const disabled = computed(() => !initialized.value || props.suspended === true || pending.value !== undefined);
const preferences = computed(() => {
  const current = settings.value.experimental?.llamaCppBrowser;
  return pending.value === undefined ? current : withPreference({ current, update: pending.value });
});

watch(() => settings.value.storageType, () => {
  saveFailed.value = false;
});

function withPreference({ current, update }: {
  current: LlamaCppBrowserSettings | undefined,
  update: PreferenceUpdate,
}): LlamaCppBrowserSettings {
  return {
    ...current,
    ...setScopedLlamaCppBrowserPreference({
      current: { multimodalInput: current?.multimodalInput, mtp: current?.mtp },
      ...update,
    }),
  };
}

async function changePreference({ update }: { update: PreferenceUpdate }): Promise<void> {
  if (disabled.value || update.value === undefined) {
    return;
  }
  const isCurrent = captureExperimentalStorage();
  pending.value = update;
  saveFailed.value = false;
  try {
    await updateExperimentalForStorage({
      isCurrent,
      updater: ({ experimental }) => ({
        ...experimental,
        llamaCppBrowser: withPreference({ current: experimental?.llamaCppBrowser, update }),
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
  <div>
    <LlamaCppBrowserGenerationPreferences :preferences="preferences" :disabled="disabled" @change="update => changePreference({ update })" />
    <p v-if="saveFailed" role="alert" tw-class="mt-1 text-xs leading-5 text-red-600 dark:text-red-400">
      {{ lazyStrings.LlamaCppBrowserGlobalGenerationPreferences__could_not_save() }}
    </p>
  </div>
</template>
