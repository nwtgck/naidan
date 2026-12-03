import { describe, it, expect, vi, beforeEach } from 'vitest';
import { OPFSStorageProvider } from './opfs-storage';
import type { MessageNode } from '@/01-models/types';
import { toAttachmentId, toBinaryObjectId, toChatId, toMessageId } from '@/01-models/ids';

// --- Reusable Mocks ---
class MockFileSystemFileHandle {
  kind = 'file' as const;

  constructor(public name: string, private blob: Blob = new Blob()) {}

  async getFile() {
    return this.blob;
  }

  createWritable() {
    return Promise.resolve({
      write: async (data: any) => {
        if (data instanceof Blob) {
          this.blob = data;
        } else if (typeof data === 'string') {
          this.blob = new Blob([data], { type: 'text/plain' });
        } else {
          this.blob = new Blob([data]);
        }
      },
      close: () => Promise.resolve(),
    });
  }
}

class MockFileSystemDirectoryHandle {
  kind = 'directory' as const;
  entries = new Map<string, MockFileSystemDirectoryHandle | MockFileSystemFileHandle>();

  constructor(public name: string) {}

  async getDirectoryHandle(name: string, options?: { create?: boolean }): Promise<MockFileSystemDirectoryHandle> {
    if (!this.entries.has(name)) {
      if (options?.create) {
        this.entries.set(name, new MockFileSystemDirectoryHandle(name));
      } else {
        const err = new Error('Not found');
        err.name = 'NotFoundError';
        throw err;
      }
    }
    const entry = this.entries.get(name);
    if (entry instanceof MockFileSystemFileHandle) {
      throw new Error('Not a directory');
    }
    return entry as MockFileSystemDirectoryHandle;
  }

  async getFileHandle(name: string, options?: { create?: boolean }): Promise<MockFileSystemFileHandle> {
    if (!this.entries.has(name)) {
      if (options?.create) {
        this.entries.set(name, new MockFileSystemFileHandle(name));
      } else {
        const err = new Error('Not found');
        err.name = 'NotFoundError';
        throw err;
      }
    }
    const entry = this.entries.get(name);
    if (entry instanceof MockFileSystemDirectoryHandle) {
      throw new Error('Not a file');
    }
    return entry as MockFileSystemFileHandle;
  }

  async removeEntry(name: string, _options?: { recursive?: boolean }) {
    this.entries.delete(name);
  }

  async *values() {
    for (const entry of this.entries.values()) {
      yield entry;
    }
  }

  async *keys() {
    for (const key of this.entries.keys()) {
      yield key;
    }
  }
}

const mockRoot = new MockFileSystemDirectoryHandle('root');
vi.stubGlobal('navigator', { storage: { getDirectory: () => Promise.resolve(mockRoot) } });

// Polyfills for happy-dom
if (!Blob.prototype.text) {
  Blob.prototype.text = async function() {
    return new Promise((resolve) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result as string);
      reader.readAsText(this);
    });
  };
}
if (!Blob.prototype.arrayBuffer) {
  Blob.prototype.arrayBuffer = async function() {
    return new Promise((resolve) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result as ArrayBuffer);
      reader.readAsArrayBuffer(this);
    });
  };
}

describe('OPFSStorageProvider - Binary Object Operations', () => {
  let provider: OPFSStorageProvider;

  beforeEach(async () => {
    mockRoot.entries.clear();
    provider = await OPFSStorageProvider.create();
  });

  it.each(['file', 'marker'] as const)('preserves the index and rejects a %s removal error, then permits a retry', async failure => {
    const raw = 'selected-a1', binaryObjectId = toBinaryObjectId({ raw });
    await provider.init();
    await provider.saveFile({ binaryObjectId, blob: new Blob(['PNG']), name: 'image.png', mimeType: 'image/png' });
    const root = await mockRoot.getDirectoryHandle('naidan-storage');
    const binaries = await root.getDirectoryHandle('binary-objects');
    const shard = await binaries.getDirectoryHandle('a1');
    const index = await shard.getFileHandle('index.json');
    const before = await (await index.getFile()).text();
    const target = failure === 'file' ? `${raw}.bin` : `.${raw}.bin.complete`;
    const remove = vi.spyOn(shard, 'removeEntry').mockImplementation(async name => {
      if (name === target) {
        throw new DOMException('Permission denied', 'NotAllowedError');
      }
      if (!shard.entries.delete(name)) {
        throw new DOMException('Missing', 'NotFoundError');
      }
    });
    const onBodyAbsent = vi.fn();
    await expect(provider.deleteBinaryObject({ binaryObjectId, onBodyAbsent })).rejects.toThrow('Permission denied');
    expect(onBodyAbsent).toHaveBeenCalledTimes(failure === 'marker' ? 1 : 0);
    expect(await (await index.getFile()).text()).toBe(before);
    expect(shard.entries.has(`.${raw}.bin.complete`)).toBe(true);
    if (failure === 'file') {
      expect(shard.entries.has(`${raw}.bin`)).toBe(true);
    }
    remove.mockImplementation(async name => {
      if (!shard.entries.delete(name)) {
        throw new DOMException('Missing', 'NotFoundError');
      }
    });
    await provider.deleteBinaryObject({ binaryObjectId });
    expect(await provider.getBinaryObject({ binaryObjectId })).toBeNull();
    remove.mockRestore();
  });

  it('allows missing binary files while removing only their own index entry', async () => {
    const removed = toBinaryObjectId({ raw: 'missing-a1' }), retained = toBinaryObjectId({ raw: 'retained-a1' });
    await provider.init();
    for (const binaryObjectId of [removed, retained]) {
      await provider.saveFile({ binaryObjectId, blob: new Blob(['PNG']), name: 'image.png', mimeType: 'image/png' });
    }
    const root = await mockRoot.getDirectoryHandle('naidan-storage');
    const binaries = await root.getDirectoryHandle('binary-objects');
    const shard = await binaries.getDirectoryHandle('a1');
    shard.entries.delete('missing-a1.bin');
    shard.entries.delete('.missing-a1.bin.complete');
    const remove = vi.spyOn(shard, 'removeEntry').mockImplementation(async name => {
      if (!shard.entries.delete(name)) {
        throw new DOMException('Missing', 'NotFoundError');
      }
    });
    await provider.deleteBinaryObject({ binaryObjectId: removed });
    expect(await provider.getBinaryObject({ binaryObjectId: removed })).toBeNull();
    expect(await provider.getBinaryObject({ binaryObjectId: retained })).toBeDefined();
    expect(await provider.getFile({ binaryObjectId: retained })).not.toBeNull();
    remove.mockRestore();
  });

  it('should save a file with shard directory, atomic marker, and index entry', async () => {
    await provider.init();
    const id = '550e8400-e29b-41d4-a716-4466554400a1'; // Shard 'a1'
    const blob = new Blob(['HELLO'], { type: 'image/png' });

    await provider.saveFile({
      blob,
      binaryObjectId: toBinaryObjectId({ raw: id }),
      name: 'test.png',
      mimeType: undefined,
    });

    const naidanDir = await mockRoot.getDirectoryHandle('naidan-storage');
    const binDir = await naidanDir.getDirectoryHandle('binary-objects');
    const shardDir = await binDir.getDirectoryHandle('a1');

    // 1. Verify file content
    const file = await shardDir.getFileHandle(`${id}.bin`);
    expect((await file.getFile()).size).toBe(5);

    // 2. Verify marker existence
    const marker = await shardDir.getFileHandle(`.${id}.bin.complete`);
    expect(marker).toBeDefined();

    // 3. Verify index entry
    const indexFile = await shardDir.getFileHandle('index.json');
    const index = JSON.parse(await (await indexFile.getFile()).text());
    expect(index.objects[id]).toMatchObject({
      mimeType: 'image/png',
      size: 5,
      name: 'test.png',
    });
  });

  it('should only return the file if the atomic completion marker exists', async () => {
    await provider.init();
    const id = '550e8400-e29b-41d4-a716-4466554400b2'; // Shard 'b2'
    const blob = new Blob(['DATA'], { type: 'text/plain' });

    // Manually setup file WITHOUT marker
    const naidanDir = await mockRoot.getDirectoryHandle('naidan-storage', { create: true });
    const binDir = await naidanDir.getDirectoryHandle('binary-objects', { create: true });
    const shardDir = await binDir.getDirectoryHandle('b2', { create: true });
    const fileHandle = await shardDir.getFileHandle(`${id}.bin`, { create: true });
    const w = await fileHandle.createWritable();
    await w.write(blob);
    await w.close();

    // Attempt to get file should return null because marker is missing
    const result = await provider.getFile({ binaryObjectId: toBinaryObjectId({ raw: id }) });
    expect(result).toBeNull();

    // Now add the marker
    await shardDir.getFileHandle(`.${id}.bin.complete`, { create: true });

    const resultAfterMarker = await provider.getFile({ binaryObjectId: toBinaryObjectId({ raw: id }) });
    expect(resultAfterMarker).not.toBeNull();
    expect(await resultAfterMarker!.text()).toBe('DATA');
    expect(resultAfterMarker!.type).toBe('text/plain');
  });

  it('should restore the indexed MIME type when loading a binary object', async () => {
    await provider.init();
    const id = '550e8400-e29b-41d4-a716-4466554400c3';

    await provider.saveFile({
      blob: new Blob(['PNG'], { type: 'application/octet-stream' }),
      binaryObjectId: toBinaryObjectId({ raw: id }),
      name: 'image.png',
      mimeType: 'image/png',
    });

    const result = await provider.getFile({
      binaryObjectId: toBinaryObjectId({ raw: id }),
    });

    expect(result).not.toBeNull();
    expect(await result!.text()).toBe('PNG');
    expect(result!.type).toBe('image/png');
  });

  it('lists the recorded ID and backs up bytes using the index key', async () => {
    const lookupId = 'stored-a1';
    const recordedId = 'recorded-b2';
    await provider.init();
    await provider.saveFile({
      binaryObjectId: toBinaryObjectId({ raw: lookupId }),
      blob: new Blob(['stored bytes']),
      name: 'stored.txt',
      mimeType: 'text/plain',
    });
    const root = await mockRoot.getDirectoryHandle('naidan-storage');
    const binaries = await root.getDirectoryHandle('binary-objects');
    const shard = await binaries.getDirectoryHandle('a1');
    const index = await shard.getFileHandle('index.json');
    const writable = await index.createWritable();
    await writable.write(JSON.stringify({
      objects: {
        [lookupId]: { id: recordedId, name: 'stored.txt', mimeType: 'text/plain', size: 12, createdAt: 1 },
      },
    }));
    await writable.close();

    const listed = [];
    for await (const object of provider.listBinaryObjects()) {
      listed.push(object.id);
    }
    expect(listed).toEqual([toBinaryObjectId({ raw: recordedId })]);
    const snapshot = await provider.dump();
    const chunks = [];
    for await (const chunk of snapshot.contentStream) {
      if (chunk.type === 'binary_object') {
        chunks.push({ id: chunk.id, text: await chunk.blob.text() });
      }
    }
    expect(chunks).toEqual([{ id: lookupId, text: 'stored bytes' }]);
  });

  it('should correctly hydrate multiple attachments in a message tree', async () => {
    await provider.init();
    const id1 = '00000000-0000-4000-a000-0000000000a1';
    const id2 = '00000000-0000-4000-a000-0000000000a2';

    await provider.saveFile({
      blob: new Blob(['1'], { type: 'image/png' }),
      binaryObjectId: toBinaryObjectId({ raw: id1 }),
      name: 'img1.png',
      mimeType: undefined,
    });
    await provider.saveFile({
      blob: new Blob(['22'], { type: 'application/pdf' }),
      binaryObjectId: toBinaryObjectId({ raw: id2 }),
      name: 'doc2.pdf',
      mimeType: undefined,
    });

    const nodes: MessageNode[] = [{ id: toMessageId({ raw: '11111111-1111-4111-a111-111111111111' }), role: 'user', createdAt: Date.now(), modelId: undefined, lmParameters: undefined, parts: [{ type: 'text', text: 'hello', completeness: 'complete' }, { type: 'attachment', attachment: { id: toAttachmentId({ raw: '22222222-2222-4222-a222-222222222222' }), binaryObjectId: toBinaryObjectId({ raw: id1 }), originalName: 'img1.png', mimeType: '', size: 0, status: 'persisted', uploadedAt: 0 } }, { type: 'attachment', attachment: { id: toAttachmentId({ raw: '33333333-3333-4333-a333-333333333333' }), binaryObjectId: toBinaryObjectId({ raw: id2 }), originalName: 'doc2.pdf', mimeType: '', size: 0, status: 'persisted', uploadedAt: 0 } }], replies: { items: [] } }];

    // Hydrate
    // @ts-expect-error: Accessing private for test
    await provider.hydrateAttachments({ nodes });

    const atts = nodes[0]!.parts.filter(part => part.type === 'attachment').map(part => part.attachment)!;
    expect(atts[0]!.mimeType).toBe('image/png');
    expect(atts[0]!.size).toBe(1);
    expect(atts[1]!.mimeType).toBe('application/pdf');
    expect(atts[1]!.size).toBe(2);
  });

  it('should load chat content without hydrating attachment metadata', async () => {
    await provider.init();
    const chatId = toChatId({ raw: '00000000-0000-4000-a000-000000000010' });
    const binaryObjectId = toBinaryObjectId({ raw: '00000000-0000-4000-a000-000000000011' });

    await provider.saveFile({
      blob: new Blob(['attachment'], { type: 'text/plain' }),
      binaryObjectId,
      name: 'attachment.txt',
      mimeType: undefined,
    });
    await provider.saveChatContent({
      id: chatId,
      content: {
        root: {
          items: [{
            id: toMessageId({ raw: '00000000-0000-4000-a000-000000000012' }),
            role: 'user',
            createdAt: 1,
            modelId: undefined,
            lmParameters: undefined,
            parts: [{ type: 'text', text: 'hello', completeness: 'complete' }, {
              type: 'attachment',
              attachment: {
                id: toAttachmentId({ raw: '00000000-0000-4000-a000-000000000013' }),
                binaryObjectId,
                originalName: 'attachment.txt',
                mimeType: 'text/plain',
                size: 10,
                uploadedAt: 1,
                status: 'persisted',
              },
            }],
            replies: { items: [] },
          }],
        },
      },
    });

    const unhydrated = await provider.loadChatContentWithoutAttachments({ id: chatId });
    const hydrated = await provider.loadChatContent({ id: chatId });

    expect(unhydrated?.root.items[0]?.parts.filter(part => part.type === 'attachment').map(part => part.attachment)?.[0]).toMatchObject({
      mimeType: 'application/octet-stream',
      size: 0,
    });
    expect(hydrated?.root.items[0]?.parts.filter(part => part.type === 'attachment').map(part => part.attachment)?.[0]).toMatchObject({
      mimeType: 'text/plain',
      size: 10,
    });
  });

  it('should report correct status in hasAttachments', async () => {
    await provider.init();
    expect(await provider.hasAttachments()).toBe(false);

    await provider.saveFile({
      blob: new Blob(['test']),
      binaryObjectId: toBinaryObjectId({ raw: '550e8400-e29b-41d4-a716-4466554400a1' }),
      name: 't.txt',
      mimeType: undefined,
    });
    expect(await provider.hasAttachments()).toBe(true);
  });

  it('should wipe binary-objects directory during clearAll', async () => {
    await provider.init();
    await provider.saveFile({
      blob: new Blob(['test']),
      binaryObjectId: toBinaryObjectId({ raw: '550e8400-e29b-41d4-a716-4466554400a1' }),
      name: 't.txt',
      mimeType: undefined,
    });
    const naidanDir = await mockRoot.getDirectoryHandle('naidan-storage');
    expect(naidanDir.entries.has('binary-objects')).toBe(true);

    await provider.clearAll();
    expect(naidanDir.entries.has('binary-objects')).toBe(false);
  });
});
