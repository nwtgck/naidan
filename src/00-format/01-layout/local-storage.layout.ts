import { localModelGraphRegistryKey, localRpcRegistryKey } from './registries';
import { localProviderRecords } from '@/00-format/core-records';
import { bootstrapStorageTypeRecord } from '@/00-format/bootstrap-storage-type';
import { featureFlagsRecord } from '@/00-format/feature-flags';
import { themeModeFormat } from '@/00-format/theme-mode';
import { idToRaw, toOPFSTmpOwnerScopeId, type OPFSTmpOwnerScopeId } from '@/01-models/ids';
import * as dtozod from '@/utils/dtozod';

export const STORAGE_KEY_PREFIX = 'naidan:';
export const FEATURE_FLAGS_STORAGE_KEY = `${STORAGE_KEY_PREFIX}feature_flags`;
export const STORAGE_BOOTSTRAP_KEY = `${STORAGE_KEY_PREFIX}storage_type`;
export const OPFS_TMP_PENDING_OWNER_CLEANUPS_KEY = `${STORAGE_KEY_PREFIX}opfs_tmp:pending_owner_cleanups`;

const lspPrefix = STORAGE_KEY_PREFIX + 'lsp:';

const PendingOwnerCleanupSchema = dtozod.object({
  ownerScopeIds: dtozod.array(dtozod.string()),
});

export const localStorageFormat = {
  prefix: STORAGE_KEY_PREFIX,
  provider: localProviderRecords({
    prefix: lspPrefix,
    settings: lspPrefix + 'settings',
    hierarchy: lspPrefix + 'hierarchy',
    chatMetas: lspPrefix + 'chat_meta:',
    chatGroups: lspPrefix + 'chat_group:',
    chatContents: lspPrefix + 'chat_content:',
    modelGraph: localModelGraphRegistryKey({ key: lspPrefix + 'experimental-model-graph-registry' }),
    rpcConnections: localRpcRegistryKey({ key: lspPrefix + 'experimental-naidan-rpc-connections' }),
  }),
  featureFlags: featureFlagsRecord({ key: FEATURE_FLAGS_STORAGE_KEY }),
  themeMode: themeModeFormat,
  storageType: bootstrapStorageTypeRecord({ key: STORAGE_BOOTSTRAP_KEY }),
  pendingTmpCleanups: {
    key: OPFS_TMP_PENDING_OWNER_CLEANUPS_KEY,
    read({ storage }: { storage: Pick<Storage, 'getItem'> }): OPFSTmpOwnerScopeId[] {
      const text = storage.getItem(OPFS_TMP_PENDING_OWNER_CLEANUPS_KEY);
      return text ? PendingOwnerCleanupSchema.parse(JSON.parse(text)).ownerScopeIds.map(raw => toOPFSTmpOwnerScopeId({ raw })) : [];
    },
    write({ storage, ownerScopeIds }: { storage: Pick<Storage, 'setItem'>, ownerScopeIds: readonly OPFSTmpOwnerScopeId[] }): void {
      const dto = PendingOwnerCleanupSchema.parse({ ownerScopeIds: Array.from(new Set(ownerScopeIds), id => idToRaw({ id })) });
      storage.setItem(OPFS_TMP_PENDING_OWNER_CLEANUPS_KEY, JSON.stringify(dto));
    },
  },
};

// Export internal state and logic used only for testing here. Do not reference these in production logic.
export const TEST_ONLY = {
};
