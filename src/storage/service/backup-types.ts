import type { BinaryMigrationChunkDto, MigrationChunkDto, StorageSnapshot } from './migration-chunk';
import type { Hierarchy, Settings } from '@/01-models/types';

export type BackupDirectorySection = 'workflowDocuments' | 'workflowRuns' | 'imageGeneration' | 'volumes';
export type BackupFileSection = 'modelGraph' | 'rpcConnections';
export type BackupSection = BackupDirectorySection | BackupFileSection;

export type BackupEntry =
  | { path: readonly string[], kind: 'directory' }
  | { path: readonly string[], kind: 'file', size: number,
    openStream(): Promise<ReadableStream<Uint8Array>>,
    readText({ maxBytes }: { maxBytes: number }): Promise<string>,
  };

export type BackupSourceEntry =
  | { path: readonly string[], kind: 'directory' }
  | { path: readonly string[], kind: 'file', blob: Blob };

export interface BackupContents {
  directories: Readonly<Partial<Record<BackupDirectorySection, readonly BackupEntry[]>>>,
  files: Readonly<Partial<Record<BackupFileSection, Extract<BackupEntry, { kind: 'file' }>>>>,
}

export type BackupSourceBinary = Omit<BinaryMigrationChunkDto, 'type' | 'requiredBy'>;

export interface BackupSource {
  structure: StorageSnapshot['structure'],
  contentStream: AsyncIterable<MigrationChunkDto>,
}

export type BackupBinary = Omit<BackupSourceBinary, 'blob'> & {
  openStream(): Promise<ReadableStream<Uint8Array>>,
};

export interface BackupRestoreData {
  contents: BackupContents,
  binaries: ReadonlyMap<string, BackupBinary>,
  chatBinaryIds: ReadonlySet<string>,
}

export type BuildBackupAppendSnapshot = ({ settings, hierarchy, imageBinaryIds, storageType }: {
  settings: Settings | null,
  hierarchy: Hierarchy,
  imageBinaryIds: ReadonlySet<string>,
  storageType: Settings['storageType'],
}) => Promise<{
  snapshot: StorageSnapshot,
  remapBinary({ id }: { id: string }): string,
  remapChat({ id }: { id: string }): string | undefined,
}>;

export interface StorageBackupAccess {
  withBackupSource({ consume }: { consume({ source }: { source: BackupSource }): Promise<void> }): Promise<void>,
  verifyBackupRestore({ data }: { data: BackupRestoreData }): Promise<void>,
  replaceBackup({ snapshot, data }: { snapshot: StorageSnapshot, data: BackupRestoreData }): Promise<void>,
  verifyBackupAppend({ data }: { data: BackupRestoreData }): Promise<void>,
  appendBackup({ data, buildSnapshot }: { data: BackupRestoreData, buildSnapshot: BuildBackupAppendSnapshot }): Promise<void>,
}

export const TEST_ONLY = {
};
