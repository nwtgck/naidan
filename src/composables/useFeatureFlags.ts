import { computed } from 'vue';
import { createDefaultFeatureFlags, type FeatureFlagName } from '@/01-models/feature-flags';
import { useSettings } from '@/composables/useSettings';

export function useFeatureFlags() {
  const { settings, updateExperimentalForStorage } = useSettings();
  const featureFlags = computed(() => settings.value.experimental?.featureFlags ?? createDefaultFeatureFlags());

  const isFeatureEnabled = ({ feature }: { feature: FeatureFlagName }) => featureFlags.value[feature].status === 'enabled';

  const setFeatureEnabled = ({ feature, enabled, isCurrent }: {
    feature: FeatureFlagName,
    enabled: boolean,
    isCurrent(): boolean,
  }) => updateExperimentalForStorage({
    isCurrent,
    updater: ({ experimental }) => {
      const current = experimental?.featureFlags ?? createDefaultFeatureFlags();
      return {
        ...experimental,
        featureFlags: {
          volume: current.volume,
          weshTool: current.weshTool,
          [feature]: {
            status: enabled ? 'enabled' : 'disabled',
            compatibilityRiskAcknowledgedAt: enabled ? Date.now() : undefined,
            params: current[feature].params,
          },
        },
      };
    },
  });

  return {
    featureFlags,
    isFeatureEnabled,
    setFeatureEnabled,
    ...((__BUILD_MODE_IS_TEST__ && {
      TEST_ONLY: {
        // Export internal state and logic used only for testing here. Do not reference these in production logic.
        // ESLint-required for useXxx return objects.
      },
    }) || {}),
  };
}

export const TEST_ONLY = {
};
