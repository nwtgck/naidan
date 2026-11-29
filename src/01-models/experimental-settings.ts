export type VolumeSettings = {
  status: 'enabled' | 'disabled',
  compatibilityRiskAcknowledgedAt?: number,
  params: Record<string, never>,
  /** Saved by a version whose setting this build cannot read. */
  readonly unreadable?: { readonly value: unknown },
};

export type WeshToolSettings = {
  status: 'enabled' | 'disabled',
  compatibilityRiskAcknowledgedAt?: number,
  params: Record<string, never>,
  /** Saved by a version whose setting this build cannot read. */
  readonly unreadable?: { readonly value: unknown },
};

export function defaultVolumeSettings(): VolumeSettings {
  return { status: 'enabled', compatibilityRiskAcknowledgedAt: 0, params: {} };
}

export function defaultWeshToolSettings(): WeshToolSettings {
  return { status: 'enabled', compatibilityRiskAcknowledgedAt: 0, params: {} };
}

export const TEST_ONLY = {
};
