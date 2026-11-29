import { hostModelDirectoryRecords, hostVolumeHandleRecords, rpcIdentityRecord } from '@/00-format/indexed-db-records';

export const indexedDbFormat = {
  hostVolumes: hostVolumeHandleRecords({
    name: 'naidan-volumes',
    version: 1,
    store: {
      name: 'handles',
      options: { keyPath: null, autoIncrement: false },
    },
  }),
  hostModelDirectories: hostModelDirectoryRecords({
    name: 'naidan-experimental-model-handles',
    version: 1,
    store: {
      name: 'handles',
      options: { keyPath: null, autoIncrement: false },
    },
  }),
  rpcIdentity: rpcIdentityRecord({
    name: 'naidan-experimental-rpc-identity',
    version: 1,
    store: {
      name: 'identity',
      options: { keyPath: null, autoIncrement: false },
    },
    key: 'self',
  }),
} as const;

// Export internal state and logic used only for testing here. Do not reference these in production logic.
export const TEST_ONLY = {
};
