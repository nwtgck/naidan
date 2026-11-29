import { opfsFormat } from '@/00-format/01-layout/layout';
import { indexedDbFormat } from '@/00-format/01-layout/indexed-db.layout';
import { idToRaw, type VolumeId } from '@/01-models/ids';
import type { Volume } from '@/01-models/types';
import { openDirectoryPath } from '@/utils/file-system-directory-path';
import { iterateZipStreamChunks } from '@/utils/zip-stream';
import type { BackupEntry, BackupSourceEntry } from './backup-types';
import { deleteIndexedDbHandle, readExistingIndexedDbHandle } from './indexed-db';
import { withVolumeFilesLock } from './volume-files-lock';
import { needsBackupFileAppend, openExistingBackupDirectory, writeBackupFileStream } from './backup-opfs-files';
import { optionalFile } from '@/utils/file-system-publication';

const MAX_VOLUME_INDEX_BYTES = 16 * 1024 * 1024;

export interface PreparedVolumeBackup {
  readonly volumes: readonly Volume[],
  verifyTarget({ opfsRoot }: { opfsRoot: FileSystemDirectoryHandle }): Promise<void>,
  replace({ opfsRoot }: { opfsRoot: FileSystemDirectoryHandle }): Promise<void>,
  verifyAppend({ opfsRoot }: { opfsRoot: FileSystemDirectoryHandle }): Promise<void>,
  append({ opfsRoot }: { opfsRoot: FileSystemDirectoryHandle }): Promise<void>,
}

function isNotFound({ error }: { error: unknown }): boolean {
  return (error instanceof Error || error instanceof DOMException) && error.name === 'NotFoundError';
}

function validatePathSegment({ name }: { name: string }): void {
  if (name.length === 0 || name === '.' || name === '..' || /[/\\\0]/.test(name)) {
    throw new Error(`Invalid volume backup path component: ${name}`);
  }
}

function registeredVolumes({ shard, entries }: {
  shard: string, entries: Iterable<{ lookupId: VolumeId, volume: Volume }>,
}): Volume[] {
  const volumes: Volume[] = [];
  for (const { lookupId, volume } of entries) {
    const rawId = idToRaw({ id: volume.id });
    validatePathSegment({ name: rawId });
    const root = opfsFormat.storage.volumes.root({ id: volume.id });
    if (lookupId !== volume.id || root.path.at(-2) !== shard || root.name === opfsFormat.storage.volumes.indexName) {
      throw new Error(`Volume index identity does not match its path: ${shard}/${rawId}`);
    }
    volumes.push(volume);
  }
  return volumes;
}

async function captureDirectory({ directory, path, entries }: {
  directory: FileSystemDirectoryHandle, path: readonly string[], entries: BackupSourceEntry[],
}): Promise<void> {
  entries.push({ kind: 'directory', path });
  for await (const [name, handle] of directory.entries()) {
    validatePathSegment({ name });
    const childPath = [...path, name];
    const kind = handle.kind;
    switch (kind) {
    case 'directory':
      await captureDirectory({ directory: handle as FileSystemDirectoryHandle, path: childPath, entries });
      break;
    case 'file':
      entries.push({ kind: 'file', path: childPath, blob: await (handle as FileSystemFileHandle).getFile() });
      break;
    default: {
      const exhaustive: never = kind;
      throw new Error(`Unhandled volume entry kind: ${exhaustive}`);
    }
    }
  }
}

export async function* captureVolumeBackup({ opfsRoot }: {
  opfsRoot: FileSystemDirectoryHandle,
}): AsyncIterable<BackupSourceEntry> {
  const entries = await withVolumeFilesLock({
    operation: async () => {
      let directory: FileSystemDirectoryHandle;
      try {
        directory = await openDirectoryPath({ root: opfsRoot, path: opfsFormat.storage.volumes.path, create: undefined });
      } catch (error) {
        if (isNotFound({ error })) {
          return [];
        }
        throw error;
      }

      const index = (await opfsFormat.storage.load()).volumes.index;
      const entries: BackupSourceEntry[] = [];
      for await (const [shard, handle] of directory.entries()) {
        const kind = handle.kind;
        switch (kind) {
        case 'file': continue;
        case 'directory': break;
        default: {
          const exhaustive: never = kind;
          throw new Error(`Unhandled volume shard kind: ${exhaustive}`);
        }
        }
        const shardDirectory = handle as FileSystemDirectoryHandle;
        let indexBlob: Blob | undefined;
        const records = await index.readShard({
          shard,
          readText: async ({ file }) => {
            let handle: FileSystemFileHandle;
            try {
              handle = await shardDirectory.getFileHandle(file.name);
            } catch (error) {
              if (isNotFound({ error })) {
                return undefined;
              }
              throw error;
            }
            const indexFile = await handle.getFile();
            if (indexFile.size > MAX_VOLUME_INDEX_BYTES) {
              throw new Error(`Volume index is too large: ${shard}/${file.name}`);
            }
            const bytes = await indexFile.arrayBuffer();
            indexBlob = new Blob([bytes]);
            return new TextDecoder('utf-8', { fatal: true }).decode(bytes);
          },
        });
        if (indexBlob === undefined) {
          continue;
        }
        validatePathSegment({ name: shard });
        entries.push({ kind: 'file', path: [shard, opfsFormat.storage.volumes.indexName], blob: indexBlob });
        for (const volume of registeredVolumes({ shard, entries: records.entries() })) {
          switch (volume.type) {
          case 'host': break;
          case 'opfs': {
            const { name } = opfsFormat.storage.volumes.root({ id: volume.id });
            const root = await shardDirectory.getDirectoryHandle(name);
            await captureDirectory({ directory: root, path: [shard, name], entries });
            break;
          }
          default: {
            const exhaustive: never = volume.type;
            throw new Error(`Unhandled volume type: ${exhaustive}`);
          }
          }
        }
      }
      return entries;
    },
  });
  yield* entries;
}

async function clearVolumeTree({ opfsRoot }: { opfsRoot: FileSystemDirectoryHandle }): Promise<void> {
  try {
    const parent = await openDirectoryPath({ root: opfsRoot, path: opfsFormat.storage.volumes.path.slice(0, -1), create: undefined });
    await parent.removeEntry(opfsFormat.storage.volumes.name, { recursive: true });
  } catch (error) {
    if (!isNotFound({ error })) {
      throw error;
    }
  }
}

export async function clearVolumeBackup({ opfsRoot }: { opfsRoot: FileSystemDirectoryHandle }): Promise<void> {
  await withVolumeFilesLock({ operation: () => clearVolumeTree({ opfsRoot }) });
}

async function verifyHostRegistrations({ opfsRoot, hostVolumes }: {
  opfsRoot: FileSystemDirectoryHandle, hostVolumes: readonly Volume[],
}): Promise<VolumeId[]> {
  const index = (await opfsFormat.storage.load()).volumes.index;
  const orphanedHandles: VolumeId[] = [];
  for (const { id, createdAt } of hostVolumes) {
    const retainedHandle = await indexedDbFormat.hostVolumes.get({ id, read: readExistingIndexedDbHandle });
    if (retainedHandle === undefined) {
      continue;
    }
    const existing = await index.forId({ id }).read({
      readText: async ({ file }) => {
        try {
          const directory = await openDirectoryPath({ root: opfsRoot, path: file.path.slice(0, -1), create: undefined });
          return await (await (await directory.getFileHandle(file.name)).getFile()).text();
        } catch (error) {
          if (isNotFound({ error })) {
            return undefined;
          }
          throw error;
        }
      },
    });
    if (existing === undefined) {
      // Old Replace operations could remove the registration and leave the
      // handle. Restore this registration disconnected in that case.
      orphanedHandles.push(id);
      continue;
    }
    // A registration can be renamed without changing which local folder it refers to.
    if (existing.type !== 'host' || existing.id !== id || existing.createdAt !== createdAt) {
      throw new Error(`Host volume in the backup conflicts with a folder linked in this browser: ${idToRaw({ id })}`);
    }
  }
  return orphanedHandles;
}

async function detachOrphanedHostHandles({ ids }: { ids: readonly VolumeId[] }): Promise<void> {
  for (const id of ids) {
    await indexedDbFormat.hostVolumes.remove({ id, deleteHandle: deleteIndexedDbHandle });
  }
}

type VolumeBackupFile = Extract<BackupEntry, { kind: 'file' }>;

async function verifyFileSize({ entry }: { entry: VolumeBackupFile }): Promise<void> {
  let size = 0;
  for await (const chunk of iterateZipStreamChunks({ stream: await entry.openStream() })) {
    size += chunk.byteLength;
    if (size > entry.size) {
      break;
    }
  }
  if (size !== entry.size) {
    throw new Error(`Volume backup size does not match: ${entry.path.join('/')}`);
  }
}

async function restoreVolumeEntries({ opfsRoot, contents, indexes, onFailure }: {
  opfsRoot: FileSystemDirectoryHandle, contents: readonly BackupEntry[], indexes: Iterable<VolumeBackupFile>,
  onFailure({ parent, root }: { parent: FileSystemDirectoryHandle, root: FileSystemDirectoryHandle }): Promise<void>,
}): Promise<void> {
  const parent = await openDirectoryPath({ root: opfsRoot, path: opfsFormat.storage.volumes.path.slice(0, -1), create: true });
  const root = await parent.getDirectoryHandle(opfsFormat.storage.volumes.name, { create: true });
  const directories = new Map<string, FileSystemDirectoryHandle>([['', root]]);

  async function ensureDirectory({ path }: { path: readonly string[] }): Promise<FileSystemDirectoryHandle> {
    let directory = root;
    let key = '';
    for (const name of path) {
      key += '/' + name;
      const existing = directories.get(key);
      if (existing !== undefined) {
        directory = existing;
      } else {
        directory = await directory.getDirectoryHandle(name, { create: true });
        directories.set(key, directory);
      }
    }
    return directory;
  }

  async function writeFile({ entry }: { entry: VolumeBackupFile }): Promise<void> {
    const directory = await ensureDirectory({ path: entry.path.slice(0, -1) });
    await writeBackupFileStream({ parent: directory, name: entry.path.at(-1)!, openStream: entry.openStream, size: entry.size });
  }

  try {
    for (const entry of contents) {
      switch (entry.kind) {
      case 'directory': await ensureDirectory({ path: entry.path });
        break;
      case 'file': await writeFile({ entry });
        break;
      default: {
        const exhaustive: never = entry;
        throw new Error(`Unhandled volume backup entry: ${exhaustive}`);
      }
      }
    }
    // As in normal volume creation, publish each index after the local tree exists.
    for (const index of indexes) {
      await writeFile({ entry: index });
    }
  } catch (error) {
    await onFailure({ parent, root });
    throw error;
  }
}

export async function prepareVolumeBackup({ entries }: { entries: readonly BackupEntry[] }): Promise<PreparedVolumeBackup> {
  const paths = new Map<string, BackupEntry>();
  const indexes = new Map<string, VolumeBackupFile>();
  const contents: BackupEntry[] = [];
  const shardDirectories: string[] = [];
  for (const entry of entries) {
    const [shard, root] = entry.path;
    if (shard === undefined) {
      throw new Error('Missing volume backup shard');
    }
    for (const name of entry.path) {
      validatePathSegment({ name });
    }
    const path = entry.path.join('/') + '/';
    if (paths.has(path)) {
      throw new Error(`Duplicate volume backup entry: ${path}`);
    }
    paths.set(path, entry);
    if (root === undefined) {
      switch (entry.kind) {
      case 'file': throw new Error(`Volume backup shard is not a directory: ${shard}`);
      case 'directory': shardDirectories.push(shard);
        break;
      default: {
        const exhaustive: never = entry;
        throw new Error(`Unhandled volume backup entry: ${exhaustive}`);
      }
      }
    } else if (root === opfsFormat.storage.volumes.indexName) {
      if (entry.kind !== 'file' || entry.path.length !== 2) {
        throw new Error(`Invalid volume backup index path: ${path}`);
      }
      indexes.set(shard, entry);
    } else {
      if (entry.path.length === 2 && entry.kind !== 'directory') {
        throw new Error(`Volume backup root is not a directory: ${path}`);
      }
      contents.push(entry);
    }
  }

  const sortedPaths = [...paths.keys()].sort();
  for (const [index, path] of sortedPaths.entries()) {
    if (paths.get(path)?.kind === 'file' && sortedPaths[index + 1]?.startsWith(path)) {
      throw new Error(`Volume backup uses a file as a directory: ${path}`);
    }
  }
  for (const shard of shardDirectories) {
    if (!indexes.has(shard)) {
      throw new Error(`Volume backup shard has no index: ${shard}`);
    }
  }

  const format = (await opfsFormat.storage.load()).volumes.index;
  const volumes: Volume[] = [];
  const hostVolumes: Volume[] = [];
  const expected = new Map<string, Volume>();
  for (const [shard, entry] of indexes) {
    const records = await format.readShard({ shard, readText: () => entry.readText({ maxBytes: MAX_VOLUME_INDEX_BYTES }) });
    for (const volume of registeredVolumes({ shard, entries: records.entries() })) {
      volumes.push(volume);
      switch (volume.type) {
      case 'host': hostVolumes.push(volume);
        break;
      case 'opfs': expected.set(`${shard}/${idToRaw({ id: volume.id })}`, volume);
        break;
      default: {
        const exhaustive: never = volume.type;
        throw new Error(`Unhandled volume type: ${exhaustive}`);
      }
      }
    }
  }

  const seen = new Set<string>();
  for (const entry of contents) {
    const path = entry.path.slice(0, 2).join('/');
    if (!expected.has(path)) {
      throw new Error(`Volume backup has an unregistered local path: ${path}`);
    }
    seen.add(path);
    switch (entry.kind) {
    case 'directory': break;
    case 'file': await verifyFileSize({ entry });
      break;
    default: {
      const exhaustive: never = entry;
      throw new Error(`Unhandled volume backup entry: ${exhaustive}`);
    }
    }
  }
  for (const path of expected.keys()) {
    if (!seen.has(path)) {
      throw new Error(`Volume backup is missing its local directory: ${path}`);
    }
  }

  async function planAppend({ opfsRoot }: { opfsRoot: FileSystemDirectoryHandle }) {
    const orphanedHandles = await verifyHostRegistrations({ opfsRoot, hostVolumes });
    const byShard = new Map<string, {
      index: VolumeBackupFile | undefined, contents: BackupEntry[], roots: string[], retainedIds: ReadonlySet<string>,
    }>();
    for (const [shard, incoming] of indexes) {
      const { file, text, conflicts } = await format.prepareShardAppend({
        shard,
        readText: async ({ file }) => {
          const directory = await openExistingBackupDirectory({ root: opfsRoot, path: file.path.slice(0, -1) });
          const handle = directory && await optionalFile({ directory, name: file.name });
          const saved = await handle?.getFile();
          if (saved !== undefined && saved.size > MAX_VOLUME_INDEX_BYTES) {
            throw new Error(`Saved folder index exceeds the backup size limit: ${shard}`);
          }
          return saved?.text();
        },
        readIncomingText: () => incoming.readText({ maxBytes: MAX_VOLUME_INDEX_BYTES }),
      });
      for (const [id, { saved, incoming }] of conflicts) {
        if (saved.id !== incoming.id || saved.type !== incoming.type || saved.createdAt !== incoming.createdAt || saved.name !== incoming.name) {
          throw new Error(`A saved folder already uses the backup volume ID: ${id}`);
        }
      }
      let index: VolumeBackupFile | undefined;
      if (text !== undefined) {
        const blob = new Blob([text]);
        if (blob.size > MAX_VOLUME_INDEX_BYTES) {
          throw new Error(`Merged folder index exceeds the backup size limit: ${shard}`);
        }
        index = { kind: 'file', path: [shard, file.name], size: blob.size, openStream: async () => blob.stream(), readText: () => blob.text() };
      }
      byShard.set(shard, { index, contents: [], roots: [], retainedIds: new Set(conflicts.keys()) });
    }
    for (const volume of expected.values()) {
      const { name, path } = opfsFormat.storage.volumes.root({ id: volume.id });
      const shard = byShard.get(path.at(-2)!)!;
      const existing = await openExistingBackupDirectory({ root: opfsRoot, path });
      if (shard.retainedIds.has(name)) {
        if (existing === undefined) {
          throw new Error(`A saved volume is missing its directory: ${name}`);
        }
      } else {
        // An unindexed directory can contain recoverable user files.
        if (existing !== undefined) {
          throw new Error(`A saved folder already uses the backup volume path: ${name}`);
        }
        shard.roots.push(name);
      }
    }
    for (const entry of contents) {
      const shard = byShard.get(entry.path[0]!)!;
      if (shard.retainedIds.has(entry.path[1]!)) {
        // A retry may keep a published volume only if every backed-up entry
        // is already there. Leave additions and edits in that volume alone.
        const path = [...opfsFormat.storage.volumes.path, ...entry.path];
        let missing: boolean;
        switch (entry.kind) {
        case 'file': missing = await needsBackupFileAppend({ root: opfsRoot, path, file: entry });
          break;
        case 'directory': missing = await openExistingBackupDirectory({ root: opfsRoot, path }) === undefined;
          break;
        default: {
          const exhaustive: never = entry;
          throw new Error(`Unhandled volume backup entry: ${exhaustive}`);
        }
        }
        if (missing) {
          throw new Error(`A saved volume differs from the backup at: ${path.join('/')}`);
        }
      } else {
        shard.contents.push(entry);
      }
    }
    return { byShard, orphanedHandles };
  }

  return {
    volumes,
    async verifyTarget({ opfsRoot }) {
      if (hostVolumes.length > 0) {
        await withVolumeFilesLock({ operation: () => verifyHostRegistrations({ opfsRoot, hostVolumes }) });
      }
    },
    async replace({ opfsRoot }) {
      await withVolumeFilesLock({
        operation: async () => {
          if (hostVolumes.length > 0) {
            const ids = await verifyHostRegistrations({ opfsRoot, hostVolumes });
            await detachOrphanedHostHandles({ ids });
          }
          await clearVolumeTree({ opfsRoot });
          if (indexes.size > 0) {
            await restoreVolumeEntries({
              opfsRoot,
              contents,
              indexes: indexes.values(),
              onFailure: ({ parent }) => parent.removeEntry(opfsFormat.storage.volumes.name, { recursive: true }).catch(() => undefined),
            });
          }
        },
      });
    },
    async verifyAppend({ opfsRoot }) {
      await withVolumeFilesLock({ operation: () => planAppend({ opfsRoot }) });
    },
    async append({ opfsRoot }) {
      await withVolumeFilesLock({
        operation: async () => {
          const { byShard, orphanedHandles } = await planAppend({ opfsRoot });
          await detachOrphanedHostHandles({ ids: orphanedHandles });
          for (const [shard, { index, contents, roots }] of byShard) {
            if (index === undefined) {
              continue;
            }
            await restoreVolumeEntries({
              opfsRoot,
              contents,
              indexes: [index],
              async onFailure({ root }) {
                const directory = await openExistingBackupDirectory({ root, path: [shard] }).catch(() => undefined);
                for (const name of roots) {
                  await directory?.removeEntry(name, { recursive: true }).catch(() => undefined);
                }
              },
            });
          }
        },
      });
    },
  };
}

export const TEST_ONLY = {
};
