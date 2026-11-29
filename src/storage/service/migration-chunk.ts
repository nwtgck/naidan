import type { ChatDto } from '@/00-format/00-dto/dto';
import type { ChatGroup, ChatMeta, Hierarchy, Settings } from '@/01-models/types';
import type { BackupDirectorySection, BackupFileSection } from './backup-types';

/** A unit of content streamed during provider migration or ZIP backup.
 * Settings, hierarchy, chat metadata, and chat groups travel in the snapshot structure. */
export type MigrationChunkDto =
  | { type: 'chat', data: ChatDto }
  | { type: 'binary_object', id: string, name: string, mimeType: string, size: number, createdAt: number,
    blob: Blob, requiredBy?: 'imageGeneration',
  }
  | { type: 'backup_directory', section: BackupDirectorySection, path: readonly string[] }
  | { type: 'backup_file', section: BackupDirectorySection, path: readonly string[], blob: Blob }
  | { type: 'backup_registry', section: BackupFileSection, text: string };

export type BinaryMigrationChunkDto = Extract<MigrationChunkDto, { type: 'binary_object' }>;
export type ProviderMigrationChunkDto = Extract<MigrationChunkDto, { type: 'chat' | 'binary_object' }>;

export interface StorageSnapshot {
  structure: {
    settings: Settings,
    hierarchy: Hierarchy,
    chatMetas: ChatMeta[],
    chatGroups: ChatGroup[],
  },
  contentStream: AsyncGenerator<ProviderMigrationChunkDto>,
}

export const TEST_ONLY = {
};
