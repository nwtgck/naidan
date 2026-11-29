import { computed } from 'vue';
import { defaultVolumeSettings } from '@/01-models/experimental-settings';
import { useSettings } from '@/composables/useSettings';

export function useVolumeSettings() {
  const { settings, updateExperimentalForStorage } = useSettings();
  const isEnabled = computed(() => (settings.value.experimental?.volume ?? defaultVolumeSettings()).status === 'enabled');

  const setEnabled = ({ enabled, isCurrent }: { enabled: boolean, isCurrent(): boolean }) =>
    updateExperimentalForStorage({
      isCurrent,
      updater: ({ experimental }) => ({
        ...experimental,
        volume: {
          status: enabled ? 'enabled' : 'disabled',
          compatibilityRiskAcknowledgedAt: enabled ? Date.now() : undefined,
          params: (experimental?.volume ?? defaultVolumeSettings()).params,
        },
      }),
    });

  return {
    isEnabled,
    setEnabled,
    ...((__BUILD_MODE_IS_TEST__ && {
      TEST_ONLY: {
        // Export internal state and logic used only for testing here. Do not reference these in production logic.
      },
    }) || {}),
  };
}

// Export internal state and logic used only for testing here. Do not reference these in production logic.
export const TEST_ONLY = {
};
