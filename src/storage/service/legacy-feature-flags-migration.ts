import { localStorageFormat } from '@/00-format/01-layout/local-storage.layout';
import type { StorageType } from '@/01-models/types';
import type { IStorageProvider } from './interface';

function legacyFeatureFlagsStorage({ type }: { type: StorageType }): Storage | undefined {
  switch (type) {
  case 'local': case 'opfs':
    return typeof localStorage === 'undefined' ? undefined : localStorage;
  case 'memory': return undefined;
  default: {
    const exhaustive: never = type;
    return exhaustive;
  }
  }
}

export function readLegacyFeaturePreferences({ type }: { type: StorageType }) {
  try {
    const storage = legacyFeatureFlagsStorage({ type });
    const legacy = storage === undefined ? undefined : localStorageFormat.legacyFeatureFlags.capture({ storage });
    return legacy && { volume: legacy.volume, weshTool: legacy.weshTool };
  } catch {
    return undefined;
  }
}

export async function migrateLegacyFeatureFlags({ type, provider }: { type: StorageType, provider: IStorageProvider }): Promise<void> {
  try {
    const storage = legacyFeatureFlagsStorage({ type });
    if (storage === undefined) {
      return;
    }
    const legacy = localStorageFormat.legacyFeatureFlags.capture({ storage });
    if (legacy === undefined) {
      return;
    }

    await provider.migrateLegacyFeatureFlags({ volume: legacy.volume, weshTool: legacy.weshTool });
    legacy.retire({ storage });
  } catch {
    // Retry on a later startup. Keep loading Settings through its normal reader.
    console.warn('Could not migrate legacy feature flags');
  }
}

export function retireLegacyFeatureFlagsAfterReplace({ type }: { type: StorageType }): void {
  try {
    const storage = legacyFeatureFlagsStorage({ type });
    if (storage !== undefined) {
      localStorageFormat.legacyFeatureFlags.remove({ storage });
    }
  } catch {
    console.warn('Could not retire legacy feature flags after restoring Settings');
  }
}

export const TEST_ONLY = {
};
