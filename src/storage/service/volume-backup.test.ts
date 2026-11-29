// @vitest-environment node

import { describe, expect, it, vi } from 'vitest';
import { toVolumeId } from '@/01-models/ids';
import { openDirectoryPath } from '@/utils/file-system-directory-path';
import type { BackupEntry, BackupSourceEntry } from './backup-types';
import { OPFSStorageProvider } from './opfs-storage';
import { captureVolumeBackup, clearVolumeBackup, prepareVolumeBackup } from './volume-backup';
import { createWorkflowTestFileSystem } from './workflow-files.test-support';

const volumesPath = ['naidan-storage', 'volumes'];
const local = { id: 'documents-a1', name: 'Documents', type: 'opfs', createdAt: 1 } as const;
const host = { id: 'mixed-a1', name: 'Host folder', type: 'host', createdAt: 2 } as const;
const index = { volumes: { [local.id]: local, [host.id]: host } };

function archiveEntry({ entry }: { entry: BackupSourceEntry }): BackupEntry {
  if (entry.kind === 'directory') {
    return entry;
  }
  const { blob, path } = entry;
  return {
    kind: 'file',
    path,
    size: blob.size,
    async openStream() {
      return blob.stream();
    },
    async readText({ maxBytes }) {
      if (blob.size > maxBytes) {
        throw new Error('Text is too large');
      }
      return blob.text();
    },
  };
}

function archivedVolumeIndex({ shard, text }: { shard: string, text: string }): BackupEntry {
  return archiveEntry({ entry: { path: [shard, 'index.json'], kind: 'file', blob: new Blob([text]) } });
}

function successfulRequest<T>({ result }: { result: T }) {
  const request: { result: T, onsuccess?: () => void } = { result };
  queueMicrotask(() => request.onsuccess?.());
  return request;
}

function mockRetainedHostHandles({ ids }: { ids: readonly string[] }) {
  const reads: string[] = [];
  const close = vi.fn();
  const transaction = vi.fn(() => ({
    objectStore: vi.fn(() => ({
      // Native IndexedDB request signature used by the driver.
      get(raw: string) {
        reads.push(raw);
        return successfulRequest({ result: ids.includes(raw) ? { kind: 'directory' } : undefined });
      },
    })),
  }));
  vi.stubGlobal('indexedDB', { open: vi.fn(() => successfulRequest({ result: { transaction, close } })) });
  return {
    reads,
    transaction,
    close,
    [Symbol.dispose]() {
      vi.unstubAllGlobals();
    },
  };
}

describe('Volume backup', () => {
  it('keeps shard registrations, local bytes, and empty directories in their original locations', async () => {
    using source = createWorkflowTestFileSystem();
    using target = createWorkflowTestFileSystem();
    const makeSourceDirectory = ({ path }: { path: string[] }) => openDirectoryPath({ root: source.root, path: [...volumesPath, ...path], create: true });
    await makeSourceDirectory({ path: ['a1', local.id, 'empty'] });
    await makeSourceDirectory({ path: ['a1', local.id, '.wesh'] });
    await makeSourceDirectory({ path: ['a1', host.id] });
    await makeSourceDirectory({ path: ['a1', 'unpublished-a1'] });
    const indexPath = [...volumesPath, 'a1/index.json'].join('/');
    const indexText = JSON.stringify(index, undefined, 2) + '\n';
    source.setText({ path: indexPath, text: indexText });
    const metadataPath = [...volumesPath, 'a1', local.id, '.wesh/meta.json'].join('/');
    source.setText({ path: metadataPath, text: 'stored wesh metadata' });
    const bodyPath = [...volumesPath, 'a1', local.id, 'data.bin'].join('/');
    source.files.set(bodyPath, new Uint8Array([0, 1, 2, 255]));
    source.setText({ path: [...volumesPath, 'a1', host.id, 'host.txt'].join('/'), text: 'not portable' });
    source.setText({ path: [...volumesPath, 'a1/unpublished-a1/pending.txt'].join('/'), text: 'not published' });
    source.setText({ path: [...volumesPath, 'a1/temp.txt'].join('/'), text: 'not in a volume' });

    const captured = await Array.fromAsync(captureVolumeBackup({ opfsRoot: source.root }));
    expect(captured.map(({ kind, path }) => [kind, path.join('/')])).toEqual(expect.arrayContaining([
      ['file', 'a1/index.json'],
      ['directory', 'a1/documents-a1'],
      ['directory', 'a1/documents-a1/empty'],
      ['directory', 'a1/documents-a1/.wesh'],
      ['file', 'a1/documents-a1/.wesh/meta.json'],
      ['file', 'a1/documents-a1/data.bin'],
    ]));
    expect(captured).toHaveLength(6);
    expect(source.calls).toEqual([]);

    const prepared = await prepareVolumeBackup({ entries: captured.map(entry => archiveEntry({ entry })) });
    expect(prepared.volumes).toEqual([local, host]);
    await prepared.replace({ opfsRoot: target.root });
    expect(target.text({ path: indexPath })).toBe(indexText);
    expect(target.text({ path: metadataPath })).toBe('stored wesh metadata');
    expect(target.files.get(bodyPath)).toEqual(new Uint8Array([0, 1, 2, 255]));
    expect(target.files.size).toBe(3);
    await expect(openDirectoryPath({ root: target.root, path: [...volumesPath, 'a1', local.id, 'empty'], create: undefined })).resolves.toMatchObject({ kind: 'directory' });
    expect(target.calls.indexOf('close:' + bodyPath)).toBeLessThan(target.calls.indexOf('close:' + indexPath));

    vi.stubGlobal('navigator', { storage: { getDirectory: async () => target.root } });
    using _stub = {
      [Symbol.dispose]() {
        vi.unstubAllGlobals();
      },
    };
    const provider = await OPFSStorageProvider.create();
    await expect(Array.fromAsync(provider.listVolumes())).resolves.toEqual([local, host]);
    await expect(provider.probeVolumeAccess({ volumeId: toVolumeId({ raw: local.id }) })).resolves.toMatchObject({ kind: 'native', volume: local });
  });

  it('does not create storage while capturing or clearing a missing volume area', async () => {
    using files = createWorkflowTestFileSystem();
    await expect(Array.fromAsync(captureVolumeBackup({ opfsRoot: files.root }))).resolves.toEqual([]);
    await clearVolumeBackup({ opfsRoot: files.root });
    await expect(files.root.getDirectoryHandle('naidan-storage')).rejects.toMatchObject({ name: 'NotFoundError' });
  });

  it('reports a missing root for a published local volume during capture', async () => {
    using files = createWorkflowTestFileSystem();
    await openDirectoryPath({ root: files.root, path: [...volumesPath, 'a1'], create: true });
    files.setText({ path: 'naidan-storage/volumes/a1/index.json', text: JSON.stringify(index) });
    await expect(Array.fromAsync(captureVolumeBackup({ opfsRoot: files.root }))).rejects.toMatchObject({ name: 'NotFoundError' });
  });

  it('rejects a misplaced registration and preserves the distinction between local and host volumes', async () => {
    await expect(prepareVolumeBackup({ entries: [archivedVolumeIndex({ shard: 'b1', text: JSON.stringify(index) })] })).rejects.toThrow('identity does not match');
    await expect(prepareVolumeBackup({ entries: [archivedVolumeIndex({ shard: 'a1', text: JSON.stringify(index) })] })).rejects.toThrow('missing its local directory');
    await expect(prepareVolumeBackup({
      entries: [
        archivedVolumeIndex({ shard: 'a1', text: JSON.stringify(index) }),
        { path: ['a1', local.id], kind: 'directory' },
        { path: ['a1', host.id], kind: 'directory' },
      ],
    })).rejects.toThrow('unregistered local path');
    await expect(prepareVolumeBackup({ entries: [archivedVolumeIndex({ shard: 'a1', text: JSON.stringify({ volumes: { [host.id]: local } }) })] })).rejects.toThrow('identity does not match');
  });

  it('rejects an unreadable streamed file in preflight', async () => {
    const entries: BackupEntry[] = [
      archivedVolumeIndex({ shard: 'a1', text: JSON.stringify(index) }),
      { path: ['a1', local.id], kind: 'directory' },
      {
        kind: 'file',
        path: ['a1', local.id, 'data.bin'],
        size: 1,
        async openStream() {
          throw new Error('CRC mismatch');
        },
        async readText() {
          throw new Error('Unexpected text read');
        },
      },
    ];
    await expect(prepareVolumeBackup({ entries })).rejects.toThrow('CRC mismatch');
  });

  it('holds the volume lock from removal through publication and keeps a later creation', async () => {
    using files = createWorkflowTestFileSystem();
    const oldPath = [...volumesPath, 'old-shard'];
    const nextPath = [...volumesPath, 'b2', 'later-b2'];
    await openDirectoryPath({ root: files.root, path: oldPath, create: true });
    const prepared = await prepareVolumeBackup({
      entries: [
        archivedVolumeIndex({ shard: 'a1', text: JSON.stringify(index) }),
        { path: ['a1', local.id], kind: 'directory' },
      ],
    });
    vi.stubGlobal('navigator', { storage: { getDirectory: async () => files.root } });
    using _stub = {
      [Symbol.dispose]() {
        vi.unstubAllGlobals();
      },
    };
    const provider = await OPFSStorageProvider.create();

    const closing = Promise.withResolvers<void>();
    const finish = Promise.withResolvers<void>();
    files.beforeClose({
      hook: async () => {
        closing.resolve();
        await finish.promise;
      },
    });
    const replacing = prepared.replace({ opfsRoot: files.root });
    await closing.promise;
    const creating = provider.ensureVolumeDirectory({ volumeId: toVolumeId({ raw: 'later-b2' }) });
    try {
      await new Promise(resolve => setTimeout(resolve, 0));
      await expect(openDirectoryPath({ root: files.root, path: oldPath, create: undefined })).rejects.toMatchObject({ name: 'NotFoundError' });
      await expect(openDirectoryPath({ root: files.root, path: nextPath, create: undefined })).rejects.toMatchObject({ name: 'NotFoundError' });
    } finally {
      finish.resolve();
      await Promise.all([replacing, creating]);
    }
    await expect(openDirectoryPath({ root: files.root, path: nextPath, create: undefined })).resolves.toMatchObject({ kind: 'directory' });
  });

  it('cleans up its unpublished files if replacement fails', async () => {
    using files = createWorkflowTestFileSystem();
    const prepared = await prepareVolumeBackup({
      entries: [
        archivedVolumeIndex({ shard: 'a1', text: JSON.stringify(index) }),
        { path: ['a1', local.id], kind: 'directory' },
        archiveEntry({ entry: { path: ['a1', local.id, 'data.bin'], kind: 'file', blob: new Blob(['contents']) } }),
      ],
    });
    files.failClose({ error: new Error('Quota exceeded') });
    await expect(prepared.replace({ opfsRoot: files.root })).rejects.toThrow('Quota exceeded');
    await expect(openDirectoryPath({ root: files.root, path: volumesPath, create: undefined })).rejects.toMatchObject({ name: 'NotFoundError' });
    expect(files.files.size).toBe(0);
  });

  it('keeps other folders sharing the same shard after appending a folder', async () => {
    using files = createWorkflowTestFileSystem();
    const retained = { id: 'retained-a1', name: 'Retained', type: 'opfs', createdAt: 1 } as const;
    const indexPath = [...volumesPath, 'a1', 'index.json'].join('/');
    const retainedFile = [...volumesPath, 'a1', retained.id, 'keep.txt'].join('/');
    await openDirectoryPath({ root: files.root, path: [...volumesPath, 'a1', retained.id], create: true });
    files.setText({ path: indexPath, text: JSON.stringify({ volumes: { [retained.id]: retained } }) });
    files.setText({ path: retainedFile, text: 'keep' });
    const prepared = await prepareVolumeBackup({
      entries: [
        archivedVolumeIndex({ shard: 'a1', text: JSON.stringify({ volumes: { [local.id]: local } }) }),
        { path: ['a1', local.id], kind: 'directory' },
        archiveEntry({ entry: { path: ['a1', local.id, 'data.txt'], kind: 'file', blob: new Blob(['add']) } }),
      ],
    });

    await prepared.verifyAppend({ opfsRoot: files.root });
    await prepared.append({ opfsRoot: files.root });
    expect(JSON.parse(files.text({ path: indexPath })!)).toEqual({ volumes: { [retained.id]: retained, [local.id]: local } });
    expect(files.text({ path: retainedFile })).toBe('keep');
    expect(files.text({ path: [...volumesPath, 'a1', local.id, 'data.txt'].join('/') })).toBe('add');
  });

  it('rejects a mismatched or orphan retained host handle before removing the destination volume tree', async () => {
    using files = createWorkflowTestFileSystem();
    using retained = mockRetainedHostHandles({ ids: [host.id, 'other-folder'] });
    const indexPath = 'naidan-storage/volumes/a1/index.json';
    const prepared = await prepareVolumeBackup({
      entries: [
        archivedVolumeIndex({ shard: 'a1', text: JSON.stringify({ volumes: { [host.id]: host } }) }),
      ],
    });
    await openDirectoryPath({ root: files.root, path: [...volumesPath, 'a1'], create: true });
    await expect(prepared.verifyTarget({ opfsRoot: files.root })).rejects.toThrow('conflicts with a folder linked in this browser');
    const otherIndex = JSON.stringify({ volumes: { [host.id]: { ...host, createdAt: 10 } } });
    files.setText({ path: indexPath, text: otherIndex });
    await expect(prepared.replace({ opfsRoot: files.root })).rejects.toThrow('conflicts with a folder linked in this browser');
    expect(files.text({ path: indexPath })).toBe(otherIndex);
    expect(retained.reads).toEqual([host.id, host.id]);
    expect(retained.transaction.mock.calls).toEqual([['handles', 'readonly'], ['handles', 'readonly']]);
    expect(retained.close).toHaveBeenCalledTimes(2);
  });

  it('retains a matched host connection even if the backed-up display name differs', async () => {
    using files = createWorkflowTestFileSystem();
    using retained = mockRetainedHostHandles({ ids: [host.id, 'other-folder'] });
    const indexPath = 'naidan-storage/volumes/a1/index.json';
    const archived = JSON.stringify({ volumes: { [host.id]: host } });
    const prepared = await prepareVolumeBackup({ entries: [archivedVolumeIndex({ shard: 'a1', text: archived })] });
    await openDirectoryPath({ root: files.root, path: [...volumesPath, 'a1'], create: true });
    files.setText({ path: indexPath, text: JSON.stringify({ volumes: { [host.id]: { ...host, name: 'New display name' } } }) });

    await prepared.verifyTarget({ opfsRoot: files.root });
    await prepared.replace({ opfsRoot: files.root });
    expect(files.text({ path: indexPath })).toBe(archived);
    expect(retained.reads).toEqual([host.id, host.id]);
  });

  it('leaves an absent host database uncreated during target verification', async () => {
    using files = createWorkflowTestFileSystem();
    const prepared = await prepareVolumeBackup({
      entries: [
        archivedVolumeIndex({ shard: 'a1', text: JSON.stringify({ volumes: { [host.id]: host } }) }),
      ],
    });
    const open = vi.fn();
    const request = {
      onupgradeneeded: undefined as (() => void) | undefined,
      onerror: undefined as (() => void) | undefined,
      error: new DOMException('Opening was aborted', 'AbortError'),
      transaction: { abort: vi.fn(() => queueMicrotask(() => request.onerror?.())) },
    };
    open.mockImplementation(() => {
      queueMicrotask(() => request.onupgradeneeded?.());
      return request;
    });
    vi.stubGlobal('indexedDB', { open });
    using _stub = {
      [Symbol.dispose]() {
        vi.unstubAllGlobals();
      },
    };
    await prepared.verifyTarget({ opfsRoot: files.root });
    expect(open).toHaveBeenCalledWith('naidan-volumes');
    expect(request.transaction.abort).toHaveBeenCalledOnce();
    await expect(files.root.getDirectoryHandle('naidan-storage')).rejects.toMatchObject({ name: 'NotFoundError' });
  });
});
