import { beforeEach, describe, expect, it } from 'vitest';
import { toChatGroupId, toChatId } from '@/01-models/ids';
import { DEFAULT_SETTINGS, type Chat, type ChatGroup, type Settings } from '@/01-models/types';
import { resolveChatSettings } from '@/logic/chat-settings-resolver';
import { applyScopedSettingChangesToChatMeta } from '@/logic/scoped-setting-changes';
import { LocalStorageProvider } from '@/storage/service/local-storage';
import { promiseAllKeyed } from '@/utils/promise';

const chatGroup: ChatGroup = {
  id: toChatGroupId({ raw: 'feature-group' }),
  name: 'Browser models',
  isCollapsed: false,
  items: [],
  updatedAt: 1,
};
const chat: Chat = {
  id: toChatId({ raw: 'feature-chat' }),
  groupId: chatGroup.id,
  title: null,
  createdAt: 1,
  updatedAt: 1,
  root: { items: [] },
  debugEnabled: false,
  modelId: 'hf.co/example/example-GGUF:Q4_K_M',
};
const globalSettings: Settings = { ...DEFAULT_SETTINGS, storageType: 'local', endpoint: { type: 'llama_cpp_browser' } };

describe('scoped llama.cpp image input and MTP settings', () => {
  beforeEach(() => localStorage.clear());

  it('resolves defaults for an old chat using the browser endpoint', async () => {
    const storage = new LocalStorageProvider();
    await storage.saveSettings({ settings: globalSettings });
    await storage.saveChatMeta({ meta: chat });
    await storage.saveChatContent({ id: chat.id, content: { root: chat.root } });
    await storage.saveChatGroup({ chatGroup });
    const initialRecords = Object.entries(localStorage);
    const { settings, savedChatGroup, savedMeta, savedChat } = await promiseAllKeyed({
      settings: storage.loadSettings(),
      savedChatGroup: storage.loadChatGroup({ id: chatGroup.id }),
      savedMeta: storage.loadChatMeta({ id: chat.id }),
      savedChat: storage.loadChat({ id: chat.id }),
    });
    if (!settings || !savedChatGroup || !savedMeta || !savedChat) {
      throw new Error('Existing chat and settings must remain readable');
    }
    expect(settings.experimental?.llamaCppBrowser).toBeUndefined();
    const inherited = { multimodalInput: undefined, mtp: undefined };
    expect(savedChatGroup.llamaCppBrowser).toStrictEqual(inherited);
    expect(savedMeta.llamaCppBrowser).toStrictEqual(inherited);
    expect(savedChat.llamaCppBrowser).toStrictEqual(inherited);
    await storage.saveChatGroup({ chatGroup: savedChatGroup });
    await storage.saveChatMeta({ meta: savedMeta });
    expect(Object.entries(localStorage)).toStrictEqual(initialRecords);
    expect(resolveChatSettings({ chat: savedChat, groups: [savedChatGroup], globalSettings: settings }).llamaCppBrowser).toEqual({
      multimodalInput: { image: 'when_available' },
      mtp: { mode: 'when_available' },
    });
    expect(resolveChatSettings({ chat: { ...chat, endpoint: { type: 'openai', url: 'https://example.invalid' } }, groups: [chatGroup], globalSettings }).llamaCppBrowser).toBeUndefined();
  });

  it('roundtrips all scopes through the persisted records and inherits each key independently', async () => {
    const writer = new LocalStorageProvider();
    await writer.saveSettings({
      settings: {
        ...globalSettings,
        experimental: { llamaCppBrowser: { multimodalInput: { image: 'when_available' }, mtp: { mode: 'disabled' } } },
      },
    });
    await writer.saveChatGroup({ chatGroup: { ...chatGroup, llamaCppBrowser: { multimodalInput: { image: 'disabled' }, mtp: undefined } } });
    await writer.saveChatMeta({ meta: { ...chat, llamaCppBrowser: { multimodalInput: undefined, mtp: { mode: 'when_available' } } } });
    await writer.saveChatContent({ id: chat.id, content: { root: chat.root } });
    await writer.saveHierarchy({ hierarchy: { items: [{ type: 'chat_group', id: chatGroup.id, chat_ids: [chat.id] }] } });
    const reader = new LocalStorageProvider();
    const { settings, savedChatGroup, savedMeta, savedChat } = await promiseAllKeyed({
      settings: reader.loadSettings(),
      savedChatGroup: reader.loadChatGroup({ id: chatGroup.id }),
      savedMeta: reader.loadChatMeta({ id: chat.id }),
      savedChat: reader.loadChat({ id: chat.id }),
    });
    expect(settings?.experimental?.llamaCppBrowser?.mtp?.mode).toBe('disabled');
    expect(savedChatGroup?.llamaCppBrowser?.multimodalInput?.image).toBe('disabled');
    expect(savedChatGroup?.llamaCppBrowser?.mtp).toBeUndefined();
    expect(savedMeta?.llamaCppBrowser).toEqual({ multimodalInput: undefined, mtp: { mode: 'when_available' } });
    expect(savedChat?.llamaCppBrowser).toEqual(savedMeta?.llamaCppBrowser);
    if (!settings || !savedChatGroup || !savedMeta || !savedChat) {
      throw new Error('The configured chat and settings must be readable');
    }
    expect(resolveChatSettings({ chat: savedChat, groups: [savedChatGroup], globalSettings: settings })).toMatchObject({
      modelId: chat.modelId,
      llamaCppBrowser: { multimodalInput: { image: 'disabled' }, mtp: { mode: 'when_available' } },
    });
    await writer.saveChatMeta({ meta: applyScopedSettingChangesToChatMeta({ current: savedMeta, changes: [{ field: 'llama_cpp_browser_mtp', behavior: 'inherit' }], updatedAt: 2 }) });
    const inherited = await reader.loadChat({ id: chat.id });
    if (!inherited) {
      throw new Error('The inherited chat must remain readable');
    }
    expect(inherited.llamaCppBrowser).toStrictEqual({ multimodalInput: undefined, mtp: undefined });
    expect(resolveChatSettings({ chat: inherited, groups: [savedChatGroup], globalSettings: settings }).llamaCppBrowser?.mtp.mode).toBe('disabled');
  });

  it('keeps both keys independent when applying queued overrides and preserves other experimental data', async () => {
    const configured = applyScopedSettingChangesToChatMeta({
      current: { ...chat, toolConfigs: [{ key: 'builtin.calculator', status: 'enabled' }], llamaCppBrowser: { multimodalInput: undefined, mtp: { mode: 'disabled' } } },
      changes: [{ field: 'llama_cpp_browser_image', behavior: 'override', value: 'when_available' }],
      updatedAt: 2,
    });
    const storage = new LocalStorageProvider();
    await storage.saveChatMeta({ meta: configured });
    const restored = await storage.loadChatMeta({ id: chat.id });
    expect(restored?.llamaCppBrowser).toEqual({ multimodalInput: { image: 'when_available' }, mtp: { mode: 'disabled' } });
    expect(restored?.toolConfigs).toEqual(configured.toolConfigs);
  });
});
