import type { StorageSnapshot } from './migration-chunk';
import { storedChatGroup, storedChatMeta, type StoredChatGroup, type StoredChatMeta } from '@/00-format/core-records';
import { buildChatGroup, buildSidebarItemsFromHierarchy } from './sidebar-items';
import { ExperimentalModelGraphRegistryDtoSchema, type ExperimentalModelGraphRegistryDto } from '@/00-format/00-dto/experimental-model-graph.dto';
import { iterateAttachmentParts } from './message-attachments';
import { DEFAULT_SETTINGS_ENDPOINT, type Chat, type Settings, type ChatGroup, type MessageNode, type ChatMeta, type ChatContent, type SidebarItem, type BinaryObject, type Hierarchy } from '@/01-models/types';
import type { AttachmentId, BinaryObjectId, ChatGroupId, ChatId, VolumeId } from '@/01-models/ids';
import {
  type ChatMetaDto,
  type ChatGroupDto,
  type HierarchyDto,
  type ChatContentDto,
  ChatMetaDtoSchema,
  ChatGroupDtoSchema,
  SettingsDtoSchema,
  HierarchyDtoSchema,
  ChatContentDtoSchema,
} from '@/00-format/00-dto/dto';
import {
  chatToDomain,
  chatToDto,
  chatGroupConfigurationToDomain,
  chatGroupToDto,
  settingsToDto,
  hierarchyToDomain,
  hierarchyToDto,
  chatMetaToDto,
  chatMetaToDomain,
  chatContentToDto,
  chatContentToDomain,
} from '@/00-format/mapper/mappers';
import { IStorageProvider } from './interface';
import { idToRaw, toBinaryObjectId, toChatGroupId } from '@/01-models/ids';
import { ExperimentalNaidanRpcRegistryDtoSchema, type ExperimentalNaidanRpcRegistryDto } from '@/00-format/00-dto/experimental-naidan-rpc.dto';

/**
 * Memory Storage Implementation
 * Volatile storage that lasts only for the duration of the page session.
 * Useful for ephemeral conversations or testing.
 */
export class MemoryStorageProvider extends IStorageProvider {
  readonly canPersistBinary = true;

  private hierarchy: HierarchyDto = { items: [] };
  private settings: Settings | null = null;
  private chatMetas = new Map<ChatId, ChatMetaDto>();
  private chatGroups = new Map<ChatGroupId, ChatGroupDto>();
  private chatContents = new Map<ChatId, ChatContentDto>();
  private binaryObjects = new Map<BinaryObjectId, { blob: Blob, meta: BinaryObject }>();
  private blobCache = new Map<AttachmentId, Blob>();
  private modelGraphRegistry: ExperimentalModelGraphRegistryDto | undefined;
  private naidanRpcRegistry: ExperimentalNaidanRpcRegistryDto | undefined;

  async readNaidanRpcRegistryForTransfer(): Promise<ExperimentalNaidanRpcRegistryDto | undefined> {
    return this.naidanRpcRegistry === undefined ? undefined : ExperimentalNaidanRpcRegistryDtoSchema.parse(this.naidanRpcRegistry);
  }

  async writeNaidanRpcRegistryForTransfer({ registry }: { registry: ExperimentalNaidanRpcRegistryDto | undefined }): Promise<void> {
    this.naidanRpcRegistry = registry === undefined ? undefined : ExperimentalNaidanRpcRegistryDtoSchema.parse(registry);
  }

  async readModelGraphRegistryForTransfer(): Promise<ExperimentalModelGraphRegistryDto | undefined> {
    return this.modelGraphRegistry === undefined ? undefined : ExperimentalModelGraphRegistryDtoSchema.parse(this.modelGraphRegistry);
  }

  async writeModelGraphRegistryForTransfer({ registry }: { registry: ExperimentalModelGraphRegistryDto | undefined }): Promise<void> {
    this.modelGraphRegistry = registry === undefined ? undefined : ExperimentalModelGraphRegistryDtoSchema.parse(registry);
  }

  private restoreBlobs({ nodes }: { nodes: MessageNode[] }): void {
    for (const part of iterateAttachmentParts({ nodes })) {
      const att = part.attachment;
      switch (att.status) {
      case 'memory': {
        const cached = this.blobCache.get(att.id);
        if (cached) {
          part.attachment = { ...att, blob: cached };
        }
        break;
      }
      case 'persisted':
      case 'missing':
        break;
      default: {
        const _ex: never = att;
        throw new Error(`Unhandled attachment status: ${_ex}`);
      }
      }
    }
  }

  private loadUnhydratedChatContent({ id }: { id: ChatId }): ChatContent | null {
    const rawContent = this.chatContents.get(id);
    if (!rawContent) {
      return null;
    }

    try {
      return chatContentToDomain({
        dto: ChatContentDtoSchema.parse(rawContent),
      });
    } catch {
      return null;
    }
  }

  async init(): Promise<void> {
    // No-op for memory storage
  }

  // --- Internal Data Access ---

  protected async listStoredChatMetas(): Promise<StoredChatMeta[]> {
    return Array.from(this.chatMetas.values(), dto => storedChatMeta({ dto }));
  }

  protected async listStoredChatGroups(): Promise<StoredChatGroup[]> {
    return Array.from(this.chatGroups.values(), dto => storedChatGroup({ dto }));
  }

  // --- Hierarchy Management ---

  async loadHierarchy(): Promise<Hierarchy> {
    return hierarchyToDomain({ dto: this.hierarchy });
  }

  async saveHierarchy({ hierarchy }: { hierarchy: Hierarchy }): Promise<void> {
    this.hierarchy = HierarchyDtoSchema.parse(hierarchyToDto({ domain: hierarchy }));
  }

  // --- Persistence Implementation ---

  async saveChatMeta({ meta }: { meta: ChatMeta }): Promise<void> {
    const dto = chatMetaToDto({ domain: meta });
    JSON.stringify(ChatMetaDtoSchema.parse(dto));
    this.chatMetas.set(meta.id, dto);
  }

  async saveChatContent({ id, content }: { id: ChatId, content: ChatContent }): Promise<void> {
    for (const part of iterateAttachmentParts({ nodes: content.root.items })) {
      const att = part.attachment;
      switch (att.status) {
      case 'memory':
        if (att.blob) {
          this.blobCache.set(att.id, att.blob);
        }
        break;
      case 'persisted':
      case 'missing':
        break;
      default: {
        const _ex: never = att;
        throw new Error(`Unhandled attachment status: ${_ex}`);
      }
      }
    }

    const dto = chatContentToDto({ domain: content });
    ChatContentDtoSchema.parse(dto);
    this.chatContents.set(id, dto);
  }

  async loadChat({ id }: { id: ChatId }): Promise<Chat | null> {
    const rawMeta = this.chatMetas.get(id);
    const rawContent = this.chatContents.get(id);
    if (!rawMeta || !rawContent) {
      return null;
    }

    const meta = ChatMetaDtoSchema.parse(rawMeta);
    const content = ChatContentDtoSchema.parse(rawContent);
    const chat = chatToDomain({ dto: { ...meta, ...content, experimental: meta.experimental, messages: undefined } });

    // Resolve groupId from hierarchy
    const group = this.hierarchy.items.find(i => i.type === 'chat_group' && i.chat_ids.includes(idToRaw({ id })));
    if (group) {
      chat.groupId = toChatGroupId({ raw: group.id });
    }

    this.restoreBlobs({ nodes: chat.root.items });

    return chat;
  }

  async loadChatMeta({ id }: { id: ChatId }): Promise<ChatMeta | null> {
    const rawMeta = this.chatMetas.get(id);
    if (!rawMeta) {
      return null;
    }
    try {
      const meta = chatMetaToDomain({ dto: ChatMetaDtoSchema.parse(rawMeta) });
      // Resolve groupId from hierarchy
      const group = this.hierarchy.items.find(i => i.type === 'chat_group' && i.chat_ids.includes(idToRaw({ id })));
      if (group) {
        meta.groupId = toChatGroupId({ raw: group.id });
      }
      return meta;
    } catch {
      return null;
    }
  }

  async loadChatContent({ id }: { id: ChatId }): Promise<ChatContent | null> {
    const content = this.loadUnhydratedChatContent({ id });
    if (content === null) {
      return null;
    }

    this.restoreBlobs({ nodes: content.root.items });
    return content;
  }

  async loadChatContentWithoutAttachments({ id }: { id: ChatId }): Promise<ChatContent | null> {
    return this.loadUnhydratedChatContent({ id });
  }

  async deleteChat({ id }: { id: ChatId }): Promise<void> {
    this.chatMetas.delete(id);
    this.chatContents.delete(id);
  }

  async saveChatGroup({ chatGroup }: { chatGroup: ChatGroup }): Promise<void> {
    const dto = chatGroupToDto({ domain: chatGroup });
    JSON.stringify(ChatGroupDtoSchema.parse(dto));
    this.chatGroups.set(chatGroup.id, dto);
  }

  async loadChatGroupConfiguration({ id }: { id: ChatGroupId }): Promise<Omit<ChatGroup, 'items'> | null> {
    const raw = this.chatGroups.get(id);
    return raw ? chatGroupConfigurationToDomain({ dto: ChatGroupDtoSchema.parse(raw) }) : null;
  }

  async loadChatGroup({ id }: { id: ChatGroupId }): Promise<ChatGroup | null> {
    const raw = this.chatGroups.get(id);
    if (!raw) {
      return null;
    }
    const chatMetas = Array.from(this.chatMetas.values()).map(dto => chatMetaToDomain({ dto }));
    return buildChatGroup({ configuration: chatGroupConfigurationToDomain({ dto: ChatGroupDtoSchema.parse(raw) }), hierarchy: hierarchyToDomain({ dto: this.hierarchy }), chatMetas });
  }

  async deleteChatGroup({ id }: { id: ChatGroupId }): Promise<void> {
    this.chatGroups.delete(id);
  }

  public override async getSidebarStructure(): Promise<SidebarItem[]> {
    const hierarchy = hierarchyToDomain({ dto: this.hierarchy });
    const chatMetas = Array.from(this.chatMetas.values()).map(dto => chatMetaToDomain({ dto }));
    const chatGroups = Array.from(this.chatGroups.values()).map(dto => chatGroupConfigurationToDomain({ dto }));

    return buildSidebarItemsFromHierarchy({ hierarchy, chatMetas, chatGroups });
  }

  async saveSettings({ settings }: { settings: Settings }): Promise<void> {
    const dto = settingsToDto({ domain: settings });
    JSON.stringify(SettingsDtoSchema.parse(dto));
    this.settings = settings;
  }

  async loadSettings(): Promise<Settings | null> {
    return this.settings;
  }

  // --- Volume Management ---

  async *listVolumes(): AsyncIterable<import('@/01-models/types').Volume> {
    // MemoryStorage doesn't support volumes
  }

  async createVolume({ name: _name, type: _type, sourceHandle: _sourceHandle }: {
    name: string,
    type: import('@/01-models/types').VolumeType,
    sourceHandle: FileSystemDirectoryHandle,
  }): Promise<import('@/01-models/types').Volume> {
    throw new Error('Volume management is not supported in MemoryStorage provider.');
  }

  async createVolumeFromFiles({ name: _name, entries: _entries, onProgress: _onProgress, signal: _signal }: {
    name: string,
    entries: Array<{ file: File, relativePath: string }>,
    onProgress?: ({ processed, total }: { processed: number, total: number }) => void,
    signal?: AbortSignal,
  }): Promise<import('@/01-models/types').Volume> {
    throw new Error('Volume management is not supported in MemoryStorage provider.');
  }

  async getVolumeDirectoryHandle({ volumeId: _volumeId }: {
    volumeId: VolumeId,
  }): Promise<FileSystemDirectoryHandle | null> {
    return null;
  }

  async deleteVolume({ volumeId: _volumeId }: {
    volumeId: VolumeId,
  }): Promise<void> {
    throw new Error('Volume management is not supported in MemoryStorage provider.');
  }

  async renameVolume({ volumeId: _volumeId, name: _name }: {
    volumeId: VolumeId,
    name: string,
  }): Promise<void> {
    throw new Error('Volume management is not supported in MemoryStorage provider.');
  }

  // --- File Storage ---

  private async saveFileWithMetadata({ blob, binaryObjectId, name, mimeType, createdAt }: {
    blob: Blob,
    binaryObjectId: BinaryObjectId,
    name: string,
    mimeType: string | undefined,
    createdAt: number,
  }): Promise<void> {
    const meta: BinaryObject = {
      id: binaryObjectId,
      mimeType: mimeType ?? (blob.type || 'application/octet-stream'),
      size: blob.size,
      createdAt,
      name,
    };

    this.binaryObjects.set(binaryObjectId, { blob, meta });
  }

  async saveFile({ blob, binaryObjectId, name, mimeType }: {
    blob: Blob,
    binaryObjectId: BinaryObjectId,
    name: string,
    mimeType?: string,
  }): Promise<void> {
    await this.saveFileWithMetadata({
      blob,
      binaryObjectId,
      name,
      mimeType,
      createdAt: Date.now(),
    });
  }

  async getFile({ binaryObjectId }: { binaryObjectId: BinaryObjectId }): Promise<Blob | null> {
    return this.binaryObjects.get(binaryObjectId)?.blob || null;
  }

  async getBinaryObject({ binaryObjectId }: { binaryObjectId: BinaryObjectId }): Promise<BinaryObject | null> {
    return this.binaryObjects.get(binaryObjectId)?.meta || null;
  }

  async hasAttachments(): Promise<boolean> {
    return this.binaryObjects.size > 0;
  }

  async *listBinaryObjects(): AsyncIterable<BinaryObject> {
    for (const { meta } of this.binaryObjects.values()) {
      yield meta;
    }
  }

  async deleteBinaryObject({ binaryObjectId }: { binaryObjectId: BinaryObjectId }): Promise<void> {
    this.binaryObjects.delete(binaryObjectId);
  }

  async clearAll(): Promise<void> {
    this.naidanRpcRegistry = undefined;
    this.modelGraphRegistry = undefined;
    this.hierarchy = { items: [] };
    this.settings = null;
    this.chatMetas.clear();
    this.chatGroups.clear();
    this.chatContents.clear();
    this.binaryObjects.clear();
    this.blobCache.clear();
  }

  // --- Migration Implementation ---

  async dump(): Promise<StorageSnapshot> {
    const settings = await this.loadSettings();
    const chatMetas = Array.from(this.chatMetas.values()).map(dto => chatMetaToDomain({ dto }));
    const hierarchy = hierarchyToDomain({ dto: this.hierarchy });
    const chatGroups = Array.from(this.chatGroups.values()).map(dto => buildChatGroup({ configuration: chatGroupConfigurationToDomain({ dto }), hierarchy, chatMetas: [] }));

    const contentStream = async function* (this: MemoryStorageProvider) {
      // 1. Stream all chats
      for (const id of this.chatMetas.keys()) {
        const chat = await this.loadChat({ id });
        if (chat) {
          yield { type: 'chat' as const, data: chatToDto({ domain: chat }) };
        }
      }

      // 2. Stream all binary objects
      for (const [id, { blob, meta }] of this.binaryObjects.entries()) {
        yield {
          type: 'binary_object' as const,
          id: idToRaw({ id }),
          name: meta.name ?? 'file',
          mimeType: meta.mimeType,
          size: meta.size,
          createdAt: meta.createdAt,
          blob,
        };
      }
    };

    return {
      structure: {
        settings: settings || {
          titleGeneration: { endpoint: 'same_scope', model: 'same_scope', lmParameters: { temperature: undefined, topP: undefined, maxCompletionTokens: undefined, presencePenalty: undefined, frequencyPenalty: undefined, stop: undefined, reasoning: { effort: undefined } } },
          providerProfiles: [],
          mounts: [],
          storageType: 'memory',
          endpoint: { ...DEFAULT_SETTINGS_ENDPOINT },
        } satisfies Settings,
        hierarchy,
        chatMetas,
        chatGroups,
      },
      contentStream: contentStream.call(this),
    };
  }

  async restore({ snapshot }: { snapshot: StorageSnapshot }): Promise<void> {
    const { structure, contentStream } = snapshot;

    if (structure.settings) {
      await this.saveSettings({ settings: structure.settings });
    }
    if (structure.hierarchy) {
      await this.saveHierarchy({ hierarchy: structure.hierarchy });
    }
    if (structure.chatMetas) {
      for (const meta of structure.chatMetas) {
        await this.saveChatMeta({ meta });
      }
    }
    if (structure.chatGroups) {
      for (const group of structure.chatGroups) {
        await this.saveChatGroup({ chatGroup: group });
      }
    }

    for await (const chunk of contentStream) {
      const type = chunk.type;
      switch (type) {
      case 'chat': {
        const domainChat = chatToDomain({ dto: chunk.data });
        await this.saveChatContent({ id: domainChat.id, content: domainChat });
        await this.saveChatMeta({ meta: domainChat });
        break;
      }
      case 'binary_object':
        await this.saveFileWithMetadata({
          blob: chunk.blob,
          binaryObjectId: toBinaryObjectId({ raw: chunk.id }),
          name: chunk.name,
          mimeType: chunk.mimeType,
          createdAt: chunk.createdAt,
        });
        break;
      default: {
        const _ex: never = type;
        throw new Error(`Unknown chunk type: ${_ex}`);
      }
      }
    }
  }
}

// Export internal state and logic used only for testing here. Do not reference these in production logic.
// ESLint-required for TypeScript modules.
export const TEST_ONLY = {
};
