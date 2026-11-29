import type { VolumeSettings, WeshToolSettings } from '@/01-models/experimental-settings';
import * as dtozod from '@/utils/dtozod';
import { missingAsUndefined, resolveMissingAsUndefined } from '@/utils/dtozod/missingAsUndefined';

// These are the formats of the old key, independent of the current Settings DTO.
const LegacyFeatureFlagsDtoSchema = dtozod.object({
  volume: resolveMissingAsUndefined(dtozod.object({
    status: dtozod.enum(['enabled', 'disabled']),
    compatibilityRiskAcknowledgedAt: missingAsUndefined(dtozod.number()),
    params: dtozod.object({}),
  })),
  wesh_tool: resolveMissingAsUndefined(dtozod.object({
    status: dtozod.enum(['enabled', 'disabled']),
    compatibilityRiskAcknowledgedAt: missingAsUndefined(dtozod.number()),
    params: dtozod.object({}),
  })),
});

function readLegacyFeatureFlags({ text }: { text: string }): { volume: VolumeSettings, weshTool: WeshToolSettings, hasUnreadableFlags: boolean } | undefined {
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
  const volume = Object.hasOwn(record, 'volume') ? LegacyFeatureFlagsDtoSchema.shape.volume.safeParse(record.volume) : undefined;
  const weshTool = Object.hasOwn(record, 'wesh_tool') ? LegacyFeatureFlagsDtoSchema.shape.wesh_tool.safeParse(record.wesh_tool) : undefined;
  const hasUnreadableFlags = volume?.success === false || weshTool?.success === false;
  if (hasUnreadableFlags && !volume?.success && !weshTool?.success) {
    return undefined;
  }

  return {
    volume: volume?.data ?? { status: 'enabled', compatibilityRiskAcknowledgedAt: 0, params: {} },
    weshTool: weshTool?.data ?? { status: 'enabled', compatibilityRiskAcknowledgedAt: 0, params: {} },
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
        volume: saved.volume,
        weshTool: saved.weshTool,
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
