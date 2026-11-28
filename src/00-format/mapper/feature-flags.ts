import { createDefaultFeatureFlags, type FeatureFlagName, type FeatureFlags } from '@/01-models/feature-flags';
import { readUnreadableExperimentalRoot } from '@/00-format/00-dto/compatibility/experimental-field';
import type { SettingsDto } from '@/00-format/00-dto/dto';
import { exactObject } from '@/utils/exact-object';

type FeatureFlagsDto = NonNullable<NonNullable<SettingsDto['experimental']>['featureFlags']>;
type FeatureFlagDto = NonNullable<FeatureFlagsDto['volume']>;
type FeatureFlag = FeatureFlags['volume'];

function keepUnreadableFlagValue({ flags, value }: { flags: FeatureFlag | FeatureFlags, value: unknown }): void {
  Object.defineProperty(flags, 'unreadable', {
    value: { value },
    enumerable: false,
    configurable: true,
  });
}

export function featureFlagsToDomain({ dto }: { dto: FeatureFlagsDto | undefined }): FeatureFlags | undefined {
  if (dto === undefined) {
    return undefined;
  }
  const { volume, weshTool, unreadable, ...unhandled } = dto;
  unhandled satisfies Record<PropertyKey, never>;

  const defaults = createDefaultFeatureFlags();
  const readFlag = ({ flag, name }: { flag: FeatureFlagDto | undefined, name: FeatureFlagName }): FeatureFlag => {
    if (flag === undefined) {
      const fallback = defaults[name];
      if (unreadable !== undefined && Object.hasOwn(unreadable, name)) {
        keepUnreadableFlagValue({ flags: fallback, value: unreadable[name] });
      }
      return fallback;
    }
    const { status, compatibilityRiskAcknowledgedAt, params, ...unhandled } = flag;
    unhandled satisfies Record<PropertyKey, never>;
    return exactObject<Omit<FeatureFlag, 'unreadable'>>()({ status, compatibilityRiskAcknowledgedAt, params });
  };
  const flags = exactObject<Omit<FeatureFlags, 'unreadable'>>()({
    volume: readFlag({ flag: volume, name: 'volume' }),
    weshTool: readFlag({ flag: weshTool, name: 'weshTool' }),
  });
  const unreadableRoot = readUnreadableExperimentalRoot({ unreadable });
  if (unreadableRoot !== undefined) {
    keepUnreadableFlagValue({ flags, value: unreadableRoot.value });
  }
  return flags;
}

export function featureFlagsToDto({ domain }: { domain: FeatureFlags | undefined }): FeatureFlagsDto | undefined {
  if (domain === undefined) {
    return undefined;
  }
  const { volume, weshTool, unreadable: _unreadable, ...unhandled } = domain;
  unhandled satisfies Record<PropertyKey, never>;

  const writeFlag = ({ flag }: { flag: FeatureFlag }): FeatureFlagDto => {
    const { status, compatibilityRiskAcknowledgedAt, params, unreadable: _unreadable, ...unhandled } = flag;
    unhandled satisfies Record<PropertyKey, never>;
    return exactObject<FeatureFlagDto>()({ status, compatibilityRiskAcknowledgedAt, params });
  };
  return exactObject<FeatureFlagsDto>()({
    volume: writeFlag({ flag: volume }),
    weshTool: writeFlag({ flag: weshTool }),
    unreadable: undefined,
  });
}

export const TEST_ONLY = {
};
