import { idToRaw, toChatId, toChatGroupId, type ChatGroupId, type ChatId, type VolumeId } from '@/01-models/ids';
import type { Chat, ChatContent, ChatGroup, ChatMeta, Hierarchy, Settings } from '@/01-models/types';
import { DEFAULT_SETTINGS, DEFAULT_SETTINGS_ENDPOINT } from '@/01-models/types';
import type { FeatureFlags } from '@/01-models/feature-flags';
import type { localModelGraphRegistryKey, localRpcRegistryKey } from './01-layout/registries';
import {
  ChatContentDtoSchema, ChatGroupDtoSchema, ChatMetaDtoSchema, HierarchyDtoSchema, SettingsDtoSchema,
  type ChatGroupDto, type ChatMetaDto,
} from './00-dto/dto';
import {
  chatContentToDomain, chatContentToDto, chatGroupConfigurationToDomain, chatGroupToDto,
  chatMetaToDomain, chatMetaToDto, chatToDomain, hierarchyToDomain, hierarchyToDto, settingsToDomain, settingsToDto,
} from './mapper/mappers';
import { featureFlagsToDto } from './mapper/feature-flags';

export function readSettings({ text }: { text: string }): Settings {
  let value: unknown;
  try {
    value = JSON.parse(text);
  } catch {
    // Engine syntax errors can include fragments of stored connection secrets.
    throw new SyntaxError('Could not parse saved Settings JSON');
  }
  return settingsToDomain({ dto: SettingsDtoSchema.parse(value) });
}

export function settingsText({ settings }: { settings: Settings }): string {
  const dto = SettingsDtoSchema.parse(settingsToDto({ domain: settings }));
  const experimental = dto.experimental;
  const flags = settings.experimental?.featureFlags;
  if (experimental?.featureFlags !== undefined && flags !== undefined) {
    const volume = flags.volume.unreadable;
    const weshTool = flags.weshTool.unreadable;
    const root = flags.unreadable;
    // Carry unreadable values through storage while the domain uses defaults.
    if (root !== undefined) {
      Object.assign(experimental, { featureFlags: root.value });
    } else if (volume !== undefined || weshTool !== undefined) {
      Object.assign(experimental, {
        featureFlags: {
          volume: volume === undefined ? experimental.featureFlags.volume : volume.value,
          weshTool: weshTool === undefined ? experimental.featureFlags.weshTool : weshTool.value,
        },
      });
    }
  }
  return JSON.stringify(dto);
}

export function settingsTextWithLegacyFeatureFlags({ text, featureFlags, storageType }: {
  text: string | undefined, featureFlags: FeatureFlags, storageType: 'local' | 'opfs',
}): string | undefined {
  if (text === undefined) {
    return settingsText({ settings: { ...DEFAULT_SETTINGS, endpoint: DEFAULT_SETTINGS_ENDPOINT, storageType, experimental: { featureFlags } } });
  }
  const original: unknown = JSON.parse(text);
  const parsed = SettingsDtoSchema.parse(original);

  // Upgrade this field in place so older Settings versions and fields unknown
  // to this Naidan build survive the startup migration.
  const document = original as { experimental?: unknown };
  const experimental = Object.hasOwn(document, 'experimental') ? document.experimental : {};
  if (typeof experimental !== 'object' || experimental === null || Array.isArray(experimental)) {
    throw new Error('Stored experimental Settings cannot be migrated');
  }
  if ('featureFlags' in experimental) {
    const saved = experimental.featureFlags;
    if (typeof saved !== 'object' || saved === null || Array.isArray(saved)) {
      throw new Error('Stored feature flags cannot be migrated');
    }
    const unreadable = parsed.experimental?.featureFlags?.unreadable;
    if (unreadable !== undefined && (Object.hasOwn(unreadable, 'volume') || Object.hasOwn(unreadable, 'weshTool'))) {
      throw new Error('Stored feature flags cannot be migrated');
    }
    return undefined;
  }
  document.experimental = Object.assign(experimental, { featureFlags: featureFlagsToDto({ domain: featureFlags }) });
  return JSON.stringify(document);
}

export function readHierarchy({ text }: { text: string }): Hierarchy {
  return hierarchyToDomain({ dto: HierarchyDtoSchema.parse(JSON.parse(text)) });
}

export function groupIdForChat({ text, id }: { text: string, id: ChatId }): ChatGroupId | undefined {
  const rawId = idToRaw({ id });
  const { items } = HierarchyDtoSchema.parse(JSON.parse(text));
  const group = items.find(item => item.type === 'chat_group' && item.chat_ids.includes(rawId));
  return group === undefined ? undefined : toChatGroupId({ raw: group.id });
}

export function hierarchyText({ hierarchy }: { hierarchy: Hierarchy }): string {
  return JSON.stringify(hierarchyToDto({ domain: hierarchy }));
}

export function chatMetaText({ meta }: { meta: ChatMeta }): string {
  return JSON.stringify(ChatMetaDtoSchema.parse(chatMetaToDto({ domain: meta })));
}

export function chatContentText({ content }: { content: ChatContent }): string {
  const dto = chatContentToDto({ domain: content });
  ChatContentDtoSchema.parse(dto);
  return JSON.stringify(dto);
}

export function readChatContent({ text }: { text: string }): ChatContent {
  return chatContentToDomain({ dto: ChatContentDtoSchema.parse(JSON.parse(text)) });
}

export function capturePersistedChatContent({ content }: { content: ChatContent }): ChatContent {
  return chatContentToDomain({ dto: chatContentToDto({ domain: { root: content.root, currentLeafId: content.currentLeafId } }) });
}

export function chatContentFingerprint({ content }: { content: ChatContent }): string {
  return JSON.stringify(chatContentToDto({ domain: { root: content.root, currentLeafId: content.currentLeafId } }));
}

export function chatGroupText({ chatGroup }: { chatGroup: ChatGroup }): string {
  return JSON.stringify(ChatGroupDtoSchema.parse(chatGroupToDto({ domain: chatGroup })));
}

export function storedChatMeta({ dto }: { dto: ChatMetaDto }) {
  return {
    id: toChatId({ raw: dto.id }),
    toDomain: () => chatMetaToDomain({ dto }),
    referencesVolume: ({ volumeId }: { volumeId: VolumeId }) =>
      dto.mounts?.some(mount => mount.volumeId === idToRaw({ id: volumeId })) ?? false,
  };
}

export function storedChatGroup({ dto }: { dto: ChatGroupDto }) {
  return {
    configuration: () => chatGroupConfigurationToDomain({ dto }),
    referencesVolume: ({ volumeId }: { volumeId: VolumeId }) =>
      dto.mounts?.some(mount => mount.volumeId === idToRaw({ id: volumeId })) ?? false,
  };
}

export type StoredChatMeta = ReturnType<typeof storedChatMeta>;
export type StoredChatGroup = ReturnType<typeof storedChatGroup>;

export function decodeChat({ metaText, contentText }: {
  metaText: string | undefined, contentText: string | undefined,
}): Chat | undefined {
  const meta = metaText === undefined ? undefined : ChatMetaDtoSchema.parse(JSON.parse(metaText));
  const content = contentText === undefined ? undefined : ChatContentDtoSchema.parse(JSON.parse(contentText));
  if (meta === undefined || content === undefined) {
    return undefined;
  }
  return chatToDomain({ dto: { ...meta, ...content, experimental: meta.experimental, messages: undefined } });
}

export function inspectChatContentRoundTrip({ content }: { content: ChatContent }) {
  const serialized = chatContentText({ content });
  return { serialized, restored: readChatContent({ text: serialized }) };
}

type ReadStorage = Pick<Storage, 'getItem'>;
type WriteStorage = Pick<Storage, 'setItem'>;
type ListStorage = Pick<Storage, 'getItem' | 'key' | 'length'>;

function listRecords<T>({ prefix, storage, decode }: {
  prefix: string, storage: ListStorage, decode({ text }: { text: string }): T,
}): T[] {
  const records: T[] = [];
  for (let i = 0; i < storage.length; i++) {
    const key = storage.key(i);
    if (key !== null && key.startsWith(prefix)) {
      const text = storage.getItem(key);
      if (text !== null) {
        records.push(decode({ text }));
      }
    }
  }
  return records;
}

export function localProviderRecords({ prefix, settings, hierarchy, chatMetas, chatContents, chatGroups, modelGraph, rpcConnections }: {
  prefix: string, settings: string, hierarchy: string, chatMetas: string, chatContents: string, chatGroups: string,
  modelGraph: ReturnType<typeof localModelGraphRegistryKey>, rpcConnections: ReturnType<typeof localRpcRegistryKey>,
}) {
  const metaKey = ({ id }: { id: ChatId }) => chatMetas + idToRaw({ id });
  const contentKey = ({ id }: { id: ChatId }) => chatContents + idToRaw({ id });
  const groupKey = ({ id }: { id: ChatGroupId }) => chatGroups + idToRaw({ id });
  return {
    prefix,
    ownsKey({ key }: { key: string }): boolean {
      return key.startsWith(prefix);
    },
    settings: {
      // The provider handles persisted-value errors separately from getItem errors.
      capture({ storage }: { storage: ReadStorage }): (() => Settings) | undefined {
        const text = storage.getItem(settings);
        return text === null ? undefined : () => readSettings({ text });
      },
      write({ settings: value, storage }: { settings: Settings, storage: WriteStorage }) {
        storage.setItem(settings, settingsText({ settings: value }));
      },
      migrateLegacyFeatureFlags({ featureFlags, storage }: { featureFlags: FeatureFlags, storage: ReadStorage & WriteStorage }) {
        const text = settingsTextWithLegacyFeatureFlags({ text: storage.getItem(settings) ?? undefined, featureFlags, storageType: 'local' });
        if (text !== undefined) {
          storage.setItem(settings, text);
        }
      },
    },
    hierarchy: {
      read({ storage }: { storage: ReadStorage }): Hierarchy | undefined {
        const text = storage.getItem(hierarchy);
        return text === null ? undefined : readHierarchy({ text });
      },
      findChatGroupId({ id, storage }: { id: ChatId, storage: ReadStorage }): ChatGroupId | undefined {
        const text = storage.getItem(hierarchy);
        return text === null ? undefined : groupIdForChat({ text, id });
      },
      write({ hierarchy: value, storage }: { hierarchy: Hierarchy, storage: WriteStorage }) {
        storage.setItem(hierarchy, hierarchyText({ hierarchy: value }));
      },
    },
    chatMetas: {
      read({ id, storage }: { id: ChatId, storage: ReadStorage }): ChatMeta | undefined {
        const text = storage.getItem(metaKey({ id }));
        return text === null ? undefined : chatMetaToDomain({ dto: ChatMetaDtoSchema.parse(JSON.parse(text)) });
      },
      list({ storage }: { storage: ListStorage }) {
        return listRecords({ prefix: chatMetas, storage, decode: ({ text }) => storedChatMeta({ dto: ChatMetaDtoSchema.parse(JSON.parse(text)) }) });
      },
      write({ meta, storage }: { meta: ChatMeta, storage: WriteStorage }) {
        storage.setItem(metaKey({ id: meta.id }), chatMetaText({ meta }));
      },
    },
    chatContents: {
      read({ id, storage }: { id: ChatId, storage: ReadStorage }): ChatContent | undefined {
        const text = storage.getItem(contentKey({ id }));
        return text === null ? undefined : readChatContent({ text });
      },
      write({ id, content, storage }: { id: ChatId, content: ChatContent, storage: WriteStorage }) {
        storage.setItem(contentKey({ id }), chatContentText({ content }));
      },
    },
    chatGroups: {
      capture({ id, storage }: { id: ChatGroupId, storage: ReadStorage }): (() => StoredChatGroup) | undefined {
        const text = storage.getItem(groupKey({ id }));
        return text === null ? undefined : () => storedChatGroup({ dto: ChatGroupDtoSchema.parse(JSON.parse(text)) });
      },
      list({ storage }: { storage: ListStorage }) {
        return listRecords({ prefix: chatGroups, storage, decode: ({ text }) => storedChatGroup({ dto: ChatGroupDtoSchema.parse(JSON.parse(text)) }) });
      },
      write({ chatGroup, storage }: { chatGroup: ChatGroup, storage: WriteStorage }) {
        storage.setItem(groupKey({ id: chatGroup.id }), chatGroupText({ chatGroup }));
      },
      remove({ id, storage }: { id: ChatGroupId, storage: Pick<Storage, 'removeItem'> }) {
        storage.removeItem(groupKey({ id }));
      },
    },
    chats: {
      read({ id, storage }: { id: ChatId, storage: ReadStorage }) {
        const metaText = storage.getItem(metaKey({ id }));
        const contentText = storage.getItem(contentKey({ id }));
        return decodeChat({ metaText: metaText ?? undefined, contentText: contentText ?? undefined });
      },
      remove({ id, storage }: { id: ChatId, storage: Pick<Storage, 'removeItem'> }) {
        storage.removeItem(metaKey({ id }));
        storage.removeItem(contentKey({ id }));
      },
    },
    modelGraph,
    rpcConnections,
  };
}

// Export internal state and logic used only for testing here. Do not reference these in production logic.
export const TEST_ONLY = {
};
