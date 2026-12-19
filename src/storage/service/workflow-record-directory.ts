import { opfsFormat } from '@/00-format/01-layout/layout';
import { SYNC_LOCK_KEY } from '@/constants';
import { workflowFileNotFound } from './workflow-files';

export type WorkflowRecordDirectory = <T>({ mode, create, operation }: {
  operation({ directory }: { directory: FileSystemDirectoryHandle | undefined }): Promise<T>,
} & ({ mode: 'read', create: false } | { mode: 'mutate', create: boolean })) => Promise<T>;

export function createWorkflowRecordDirectory({ kind }: { kind: 'documents' | 'runs' }): WorkflowRecordDirectory {
  const lock = { documents: 'naidan-experimental-workflows', runs: 'naidan-experimental-workflow-runs' }[kind];
  return ({ mode, create, operation }) => {
    const access = async () => {
      let directory = await navigator.storage.getDirectory();
      for (const name of opfsFormat.storage.experimental.workflows[kind].path) {
        try {
          directory = await directory.getDirectoryHandle(name, { create });
        } catch (error) {
          if (!create && workflowFileNotFound({ error })) {
            return operation({ directory: undefined });
          }
          throw error;
        }
      }
      return operation({ directory });
    };
    switch (mode) {
    case 'read': return access();
    case 'mutate': return navigator.locks.request(SYNC_LOCK_KEY, () => navigator.locks.request(lock, access));
    default: return mode satisfies never;
    }
  };
}

export const TEST_ONLY = {
};
