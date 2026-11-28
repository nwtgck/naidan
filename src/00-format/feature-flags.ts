import { createDefaultFeatureFlags, type FeatureFlags } from '@/01-models/feature-flags';
import { ExperimentalFeatureFlagDtoV1Schema } from './00-dto/experimental.dto';

function readLegacyFeatureFlags({ text }: { text: string }): { featureFlags: FeatureFlags, hasUnreadableFlags: boolean } | undefined {
  let value: unknown;
  try {
    value = JSON.parse(text);
  } catch {
    return undefined;
  }
  if (typeof value !== 'object' || value === null || Array.isArray(value)) {
    return undefined;
  }

  const record = value as { volume?: unknown, wesh_tool?: unknown };
  const volume = Object.hasOwn(record, 'volume') ? ExperimentalFeatureFlagDtoV1Schema.safeParse(record.volume) : undefined;
  const weshTool = Object.hasOwn(record, 'wesh_tool') ? ExperimentalFeatureFlagDtoV1Schema.safeParse(record.wesh_tool) : undefined;
  const hasUnreadableFlags = volume?.success === false || weshTool?.success === false;
  if (hasUnreadableFlags && !volume?.success && !weshTool?.success) {
    return undefined;
  }

  const defaults = createDefaultFeatureFlags();
  return {
    featureFlags: {
      volume: volume?.success ? volume.data : defaults.volume,
      weshTool: weshTool?.success ? weshTool.data : defaults.weshTool,
    },
    hasUnreadableFlags,
  };
}

export function legacyFeatureFlagsRecord({ key }: { key: string }) {
  return {
    key,
    remove({ storage }: { storage: Pick<Storage, 'removeItem'> }) {
      storage.removeItem(key);
    },
    capture({ storage }: { storage: Pick<Storage, 'getItem'> }) {
      const text = storage.getItem(key);
      if (text === null) {
        return undefined;
      }
      const saved = readLegacyFeatureFlags({ text });
      if (saved === undefined) {
        return undefined;
      }
      return {
        featureFlags: saved.featureFlags,
        retire({ storage }: { storage: Pick<Storage, 'getItem' | 'removeItem'> }) {
          if (!saved.hasUnreadableFlags && storage.getItem(key) === text) {
            storage.removeItem(key);
          }
        },
      };
    },
  };
}

export const TEST_ONLY = {
};
