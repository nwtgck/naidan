import { opfsRegistryFiles } from './registries';
import { opfsFormat } from './layout';
import {
  chatContentText, chatGroupText, chatMetaText, decodeChat, groupIdForChat, hierarchyText, readChatContent, readHierarchy, readSettings,
  settingsText, settingsTextWithLegacyFeatureFlags, storedChatGroup, storedChatMeta, type StoredChatGroup, type StoredChatMeta,
} from '@/00-format/core-records';
import { ChatGroupDtoSchema, ChatMetaDtoSchema } from '@/00-format/00-dto/dto';
import { chatMetaToDomain } from '@/00-format/mapper/mappers';
import { layoutEntry } from './layout-entries';
import { binaryObjectRecord } from '@/00-format/binary-object-record';
import { binaryShardIndexFormat, volumeShardIndexFormat } from '@/00-format/shard-indexes';
import { mergeLegacyUploadedFileMetadata, readLegacyUploadedFileMetadata, remapLegacyUploadedFileReferences, selectMigratedUploadedFileMetadata } from '@/00-format/migrations/legacy-uploaded-file-content';
import { listLegacyAttachmentSources } from '@/00-format/migrations/legacy-uploaded-file-sources';
import { migrationStateFile } from '@/00-format/migrations/migration-state';
import { createLegacyUploadedFileId } from '@/00-format/migrations/legacy-uploaded-file-id';
import type { FileLocation, ReadFileText, WriteFileText } from '@/00-format/file-record';
import type { ChatContent, ChatGroup, ChatMeta, Hierarchy, Settings } from '@/01-models/types';
import type { VolumeSettings, WeshToolSettings } from '@/01-models/experimental-settings';
import { idToRaw, type BinaryObjectId, type ChatGroupId, type ChatId, type VolumeId } from '@/01-models/ids';

function fileRecords<I extends ChatId | ChatGroupId>({ directory }: { directory: FileLocation }) {
  return {
    path: directory.path,
    file({ id }: { id: I }) {
      return layoutEntry({ parent: directory.path, name: idToRaw({ id }) + '.json' });
    },
  };
}

type ListFiles = ({ path }: { path: readonly string[] }) => AsyncIterable<{ name: string, readText(): Promise<string> }>;

async function listRecords<T>({ path, listFiles, decode }: {
  path: readonly string[], listFiles: ListFiles, decode({ text }: { text: string }): T,
}): Promise<T[]> {
  const records: T[] = [];
  for await (const { name, readText } of listFiles({ path })) {
    if (name.endsWith('.json')) {
      records.push(decode({ text: await readText() }));
    }
  }
  return records;
}

function bindOpfsStorageFormat({ storage }: {
  storage: {
    settings: FileLocation,
    hierarchy: FileLocation,
    chatMetas: FileLocation,
    chatContents: FileLocation,
    chatGroups: FileLocation,
    binaryObjects: {
      path: readonly string[],
      indexName: string,
      shardName({ id }: { id: BinaryObjectId }): string,
      files({ id }: { id: BinaryObjectId }): { parentPath: readonly string[], body: string, complete: string },
    },
    volumes: {
      path: readonly string[],
      indexName: string,
      root({ id }: { id: VolumeId }): FileLocation,
    },
    uploadedFiles: FileLocation,
    migrationState: FileLocation,
    experimental: { modelGraph: FileLocation, rpcConnections: FileLocation },
  },
}) {
  const storageMigrations = {
    uploadedFilesToBinaryObjects: {
      id: 'v1_uploaded_files_to_binary_objects',
      from: storage.uploadedFiles,
      listSources: listLegacyAttachmentSources,
      chatContentsPath: storage.chatContents.path,
      isChatContentFile: ({ name }: { name: string }) => name.endsWith('.json'),
      readMetadata: readLegacyUploadedFileMetadata,
      mergeMetadata: mergeLegacyUploadedFileMetadata,
      selectMetadata: selectMigratedUploadedFileMetadata,
      rewriteReferences: remapLegacyUploadedFileReferences,
      toBinaryObjectId: createLegacyUploadedFileId,
    },
  } as const;

  const metas = fileRecords<ChatId>({ directory: storage.chatMetas });
  const contents = fileRecords<ChatId>({ directory: storage.chatContents });
  const groups = fileRecords<ChatGroupId>({ directory: storage.chatGroups });
  return {
    settings: {
      path: storage.settings.path,
      async read({ readText }: { readText: ReadFileText }): Promise<Settings | undefined> {
        const text = await readText({ file: storage.settings });
        return text === undefined ? undefined : readSettings({ text });
      },
      write({ settings: value, writeText }: { settings: Settings, writeText: WriteFileText }) {
        return writeText({ file: storage.settings, text: settingsText({ settings: value }) });
      },
      async migrateLegacyFeatureFlags({ volume, weshTool, readText, writeText }: {
        volume: VolumeSettings, weshTool: WeshToolSettings, readText: ReadFileText, writeText: WriteFileText,
      }) {
        const text = settingsTextWithLegacyFeatureFlags({ text: await readText({ file: storage.settings }), volume, weshTool, storageType: 'opfs' });
        if (text !== undefined) {
          await writeText({ file: storage.settings, text });
        }
      },
    },
    hierarchy: {
      path: storage.hierarchy.path,
      async read({ readText }: { readText: ReadFileText }): Promise<Hierarchy | undefined> {
        const text = await readText({ file: storage.hierarchy });
        return text === undefined ? undefined : readHierarchy({ text });
      },
      async findChatGroupId({ id, readText }: { id: ChatId, readText: ReadFileText }): Promise<ChatGroupId | undefined> {
        const text = await readText({ file: storage.hierarchy });
        return text === undefined ? undefined : groupIdForChat({ text, id });
      },
      write({ hierarchy: value, writeText }: { hierarchy: Hierarchy, writeText: WriteFileText }) {
        return writeText({ file: storage.hierarchy, text: hierarchyText({ hierarchy: value }) });
      },
    },
    chatMetas: {
      path: metas.path,
      file: metas.file,
      async read({ id, readText }: { id: ChatId, readText: ReadFileText }): Promise<ChatMeta | undefined> {
        const text = await readText({ file: metas.file({ id }) });
        return text === undefined ? undefined : chatMetaToDomain({ dto: ChatMetaDtoSchema.parse(JSON.parse(text)) });
      },
      list({ listFiles }: { listFiles: ListFiles }): Promise<StoredChatMeta[]> {
        return listRecords({
          path: metas.path,
          listFiles,
          decode: ({ text }) => storedChatMeta({ dto: ChatMetaDtoSchema.parse(JSON.parse(text)) }),
        });
      },
      write({ meta, writeText }: { meta: ChatMeta, writeText: WriteFileText }) {
        return writeText({ file: metas.file({ id: meta.id }), text: chatMetaText({ meta }) });
      },
    },
    chatContents: {
      path: contents.path,
      file: contents.file,
      async read({ id, readText }: { id: ChatId, readText: ReadFileText }): Promise<ChatContent | undefined> {
        const text = await readText({ file: contents.file({ id }) });
        return text === undefined ? undefined : readChatContent({ text });
      },
      write({ id, content, writeText }: { id: ChatId, content: ChatContent, writeText: WriteFileText }) {
        return writeText({ file: contents.file({ id }), text: chatContentText({ content }) });
      },
    },
    chatGroups: {
      path: groups.path,
      file: groups.file,
      async read({ id, readText }: { id: ChatGroupId, readText: ReadFileText }): Promise<StoredChatGroup | undefined> {
        const text = await readText({ file: groups.file({ id }) });
        return text === undefined ? undefined : storedChatGroup({ dto: ChatGroupDtoSchema.parse(JSON.parse(text)) });
      },
      list({ listFiles }: { listFiles: ListFiles }): Promise<StoredChatGroup[]> {
        return listRecords({
          path: groups.path,
          listFiles,
          decode: ({ text }) => storedChatGroup({ dto: ChatGroupDtoSchema.parse(JSON.parse(text)) }),
        });
      },
      write({ chatGroup, writeText }: { chatGroup: ChatGroup, writeText: WriteFileText }) {
        return writeText({ file: groups.file({ id: chatGroup.id }), text: chatGroupText({ chatGroup }) });
      },
    },
    chats: {
      async read({ id, readText }: { id: ChatId, readText: ReadFileText }) {
        const metaText = await readText({ file: metas.file({ id }) });
        const contentText = await readText({ file: contents.file({ id }) });
        return decodeChat({ metaText, contentText });
      },
    },
    binaryObjects: {
      path: storage.binaryObjects.path,
      shardName: storage.binaryObjects.shardName,
      index: binaryShardIndexFormat({
        parent: storage.binaryObjects.path,
        name: storage.binaryObjects.indexName,
      }),
      files({ id }: { id: BinaryObjectId }) {
        return binaryObjectRecord(storage.binaryObjects.files({ id }));
      },
    },
    volumes: {
      path: storage.volumes.path,
      root: storage.volumes.root,
      index: volumeShardIndexFormat({
        parent: storage.volumes.path,
        name: storage.volumes.indexName,
      }),
    },
    experimental: opfsRegistryFiles({
      modelGraph: storage.experimental.modelGraph,
      rpcConnections: storage.experimental.rpcConnections,
    }),
    migrationState: migrationStateFile({ file: storage.migrationState }),
    migrations: storageMigrations,
  };
}

export type OpfsStorageRecords = ReturnType<typeof bindOpfsStorageFormat>;
export const opfsStorageRecords: OpfsStorageRecords = bindOpfsStorageFormat({ storage: opfsFormat.storage });

// Export internal state and logic used only for testing here. Do not reference these in production logic.
export const TEST_ONLY = {
};
