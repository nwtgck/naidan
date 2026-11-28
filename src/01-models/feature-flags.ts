type FeatureFlag = {
  status: 'enabled' | 'disabled',
  compatibilityRiskAcknowledgedAt?: number,
  params: Record<string, never>,
  /** Saved by a version whose flag value this build cannot read. */
  readonly unreadable?: { readonly value: unknown },
};

export type FeatureFlags = {
  volume: FeatureFlag,
  weshTool: FeatureFlag,
  /** Opaque original values that cannot be read as a flag collection. */
  readonly unreadable?: { readonly value: unknown },
};

export type FeatureFlagName = Exclude<keyof FeatureFlags, 'unreadable'>;

export function createDefaultFeatureFlags(): FeatureFlags {
  return {
    volume: { status: 'enabled', compatibilityRiskAcknowledgedAt: 0, params: {} },
    weshTool: { status: 'enabled', compatibilityRiskAcknowledgedAt: 0, params: {} },
  };
}

export const TEST_ONLY = {
};
