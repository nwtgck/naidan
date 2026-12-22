import type { ProviderMigrationChunkDto } from './migration-chunk';
import { describe, it, expect, vi } from 'vitest';
import { LocalStorageProvider } from './local-storage';
import { OPFSStorageProvider } from './opfs-storage';
import type { Chat, ChatGroup, Settings } from '@/01-models/types';
import { toChatGroupId, toChatId } from '@/01-models/ids';

// --- Mocks for OPFS ---
class MockFileSystemFileHandle {
  kind = 'file' as const;

  constructor(public name: string, private content: Blob = new Blob()) {}

  getFile(): Promise<File> {
    return Promise.resolve(new File([this.content], this.name));
  }

  createWritable() {
    return Promise.resolve({
      write: (data: BlobPart) => {
        this.content = new Blob([data]);
        return Promise.resolve();
      },
      close: () => Promise.resolve(),
    });
  }
}

class MockFileSystemDirectoryHandle {
  kind = 'directory' as const;
  private entries = new Map<string, MockFileSystemDirectoryHandle | MockFileSystemFileHandle>();

  constructor(public name: string) {}

  async getDirectoryHandle(name: string, options?: { create?: boolean }) {
    if (!this.entries.has(name)) {
      if (options?.create) {
        this.entries.set(name, new MockFileSystemDirectoryHandle(name));
      } else {
        const err = new Error(`Directory not found: ${name}`);
        err.name = 'NotFoundError';
        throw err;
      }
    }
    const entry = this.entries.get(name);
    if (entry?.kind !== 'directory') {
      throw new Error(`Not a directory: ${name}`);
    }
    return entry;
  }

  async getFileHandle(name: string, options?: { create?: boolean }) {
    if (!this.entries.has(name)) {
      if (options?.create) {
        this.entries.set(name, new MockFileSystemFileHandle(name));
      } else {
        const err = new Error(`File not found: ${name}`);
        err.name = 'NotFoundError';
        throw err;
      }
    }
    const entry = this.entries.get(name);
    if (entry?.kind !== 'file') {
      throw new Error(`Not a file: ${name}`);
    }
    return entry;
  }

  async removeEntry(name: string, _options?: { recursive?: boolean }) {
    this.entries.delete(name);
  }

  // async generator for values()
  async *values() {
    for (const entry of this.entries.values()) {
      yield entry;
    }
  }

  // async generator for keys()
  async *keys() {
    for (const key of this.entries.keys()) {
      yield key;
    }
  }
}

const mockRoot = new MockFileSystemDirectoryHandle('root');
// Mock global navigator.storage
const mockNavigatorStorage = {
  getDirectory: () => Promise.resolve(mockRoot),
};
vi.stubGlobal('navigator', { storage: mockNavigatorStorage });


// --- Test Data ---
const mockChat: Chat = {
  id: toChatId({ raw: '123e4567-e89b-12d3-a456-426614174000' }),
  title: 'Test Chat',
  groupId: toChatGroupId({ raw: '987fcdeb-51a2-43d1-9456-426614174000' }),
  root: { items: [] },
  createdAt: Date.now(),
  updatedAt: Date.now(),
  systemPrompt: undefined,
  debugEnabled: false,
  currentLeafId: undefined,
  endpoint: undefined,
  lmParameters: undefined,
  modelId: undefined,
  originChatId: undefined,
  originMessageId: undefined,
  titleGeneration: 'inherit',
};

const mockChatGroup: ChatGroup = {
  id: toChatGroupId({ raw: '987fcdeb-51a2-43d1-9456-426614174000' }),
  name: 'Test Group',
  updatedAt: Date.now(),
  items: [],
  isCollapsed: false,
};

const mockSettings: Settings = {
  endpoint: { type: 'openai', url: '' },
  titleGeneration: { endpoint: 'same_scope', model: 'same_scope', lmParameters: { temperature: undefined, topP: undefined, maxCompletionTokens: undefined, presencePenalty: undefined, frequencyPenalty: undefined, stop: undefined, reasoning: { effort: undefined } } },
  storageType: 'local',
  mounts: [],
  providerProfiles: [],
  lmParameters: undefined,
  experimental: {
    sidebarSendMessageReorder: 'disabled',
  },
};

const normalizedMockSettings: Settings = {
  ...mockSettings,
  defaultModelId: undefined,
  heavyContentAlertDismissed: undefined,
  systemPrompt: undefined,
  experimental: {
    ...mockSettings.experimental,
    fakeLm: 'disabled',
    toolConfigPersistence: 'enabled',
    naidanRpc: 'disabled',
  },
};

// --- Test Suite ---

describe('Storage Migration (Round-Trip)', () => {
  const runRoundTripTest = async (provider: LocalStorageProvider | OPFSStorageProvider) => {
    // 1. Setup Data
    await provider.init();
    await provider.clearAll();
    await provider.saveSettings({ settings: mockSettings });
    await provider.saveChatGroup({ chatGroup: mockChatGroup });
    await provider.saveChatContent({ id: mockChat.id, content: mockChat });
    await provider.saveChatMeta({ meta: mockChat });
    await provider.saveHierarchy({
      hierarchy: {
        items: [
          { type: 'chat_group', id: mockChatGroup.id, chat_ids: [mockChat.id] },
        ],
      },
    });

    // 2. Dump
    const snapshot = await provider.dump();
    const chunks: ProviderMigrationChunkDto[] = [];
    for await (const chunk of snapshot.contentStream) {
      chunks.push(chunk);
    }

    // Verify snapshot structure
    expect(snapshot.structure.settings).toEqual(normalizedMockSettings);
    expect(snapshot.structure.chatGroups).toHaveLength(1);
    expect(snapshot.structure.chatMetas).toHaveLength(1);
    expect(snapshot.structure.hierarchy.items).toHaveLength(1);

    // 3. Clear (Simulate fresh install)
    await provider.clearAll();
    const emptyChats = await provider.listChats();
    expect(emptyChats).toHaveLength(0);

    // 4. Restore
    async function* arrayToGenerator(array: ProviderMigrationChunkDto[]) {
      for (const item of array) {
        yield item;
      }
    }
    await provider.restore({
      snapshot: {
        structure: snapshot.structure,
        contentStream: arrayToGenerator(chunks),
      },
    });

    // 5. Verify Data Integrity
    const loadedSettings = await provider.loadSettings();
    expect(loadedSettings).toEqual(normalizedMockSettings);

    const chatGroups = await provider.listChatGroups();
    expect(chatGroups).toHaveLength(1);
    expect(chatGroups[0]?.id).toBe(mockChatGroup.id);
    expect(chatGroups[0]?.name).toBe(mockChatGroup.name);

    // Check Chat
    const loadedChat = await provider.loadChat({ id: mockChat.id });
    expect(loadedChat).toEqual(expect.objectContaining(mockChat));

    // Check Hierarchy
    const loadedHierarchy = await provider.loadHierarchy();
    expect(loadedHierarchy?.items).toBeDefined();
    expect(loadedHierarchy?.items.length).toBeGreaterThan(0);
  };

  describe('LocalStorageProvider', () => {
    it('should pass dump-restore round trip', async () => {
      localStorage.clear();
      const provider = new LocalStorageProvider();
      await runRoundTripTest(provider);
    });
  });

  describe('OPFSStorageProvider', () => {
    it('should pass dump-restore round trip', async () => {
      // Clear mock OPFS
      // @ts-expect-error: Accessing private property for testing
      mockRoot.entries.clear();
      const provider = await OPFSStorageProvider.create();
      await runRoundTripTest(provider);
    });
  });
});
