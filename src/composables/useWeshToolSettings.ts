import { computed } from 'vue';
import { defaultWeshToolSettings } from '@/01-models/experimental-settings';
import { useSettings } from '@/composables/useSettings';

export function useWeshToolSettings() {
  const { settings, updateExperimentalForStorage } = useSettings();
  const isEnabled = computed(() => (settings.value.experimental?.weshTool ?? defaultWeshToolSettings()).status === 'enabled');

  const setEnabled = ({ enabled, isCurrent }: { enabled: boolean, isCurrent(): boolean }) =>
    updateExperimentalForStorage({
      isCurrent,
      updater: ({ experimental }) => ({
        ...experimental,
        weshTool: {
          status: enabled ? 'enabled' : 'disabled',
          compatibilityRiskAcknowledgedAt: enabled ? Date.now() : undefined,
          params: (experimental?.weshTool ?? defaultWeshToolSettings()).params,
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
