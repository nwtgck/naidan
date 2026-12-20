import { nanoid } from 'nanoid';
import { opfsFormat } from '@/00-format/01-layout/layout';
import { mapAudioSessions, type AudioSessions, type AudioWorkspace, type AudioWorkspaceKind } from '@/01-models/audio-workspace';
import type { StorageType } from '@/01-models/types';
import { SYNC_LOCK_KEY } from '@/constants';
import { openDirectoryPath } from '@/utils/file-system-directory-path';
import { optionalFile } from '@/utils/file-system-publication';

export class AudioWorkspaceConflictError extends Error {
  constructor() {
    super('This audio workspace was changed by another editor.');
  }
}

// A Blob is immutable. Reuse a saved file on subsequent edits, but only while
// the workspace under the lock still owns that file.
const savedTakes = new WeakMap<Blob, { kind: AudioWorkspaceKind, name: string }>();
const scanOnNextSave = new Set<AudioWorkspaceKind>();

function withStorageLock<T>({ storageType, operation }: {
  storageType: StorageType, operation: () => Promise<T>,
}): Promise<T> {
  switch (storageType) {
  case 'opfs': break;
  case 'memory': case 'local': throw new Error('Audio workspaces require OPFS storage.');
  default: {
    const exhaustive: never = storageType;
    throw new Error(`Unsupported storage type: ${exhaustive}`);
  }
  }
  if (!navigator.locks?.request) {
    throw new Error('Audio workspaces require Web Locks.');
  }
  return navigator.locks.request(SYNC_LOCK_KEY, operation);
}

async function findDirectory({ path }: { path: readonly string[] }) {
  const root = await navigator.storage.getDirectory();
  try {
    return await openDirectoryPath({ root, path, create: undefined });
  } catch (error) {
    if ((error instanceof Error || error instanceof DOMException) && error.name === 'NotFoundError') {
      return undefined;
    }
    throw error;
  }
}

async function write({ handle, value }: { handle: FileSystemFileHandle, value: Blob | string }) {
  const writer = await handle.createWritable();
  try {
    await writer.write(value);
    await writer.close();
  } catch (error) {
    await writer.abort(error).catch(() => undefined);
    throw error;
  }
}

export async function loadAudioWorkspace<K extends AudioWorkspaceKind>({ kind, storageType }: {
  kind: K, storageType: StorageType,
}): Promise<AudioWorkspace<K>> {
  const format = (await opfsFormat.storage.experimental.load()).audioGeneration.workspace({ kind });
  return withStorageLock<AudioWorkspace<K>>({
    storageType,
    async operation() {
      scanOnNextSave.add(kind);
      const directory = await findDirectory({ path: format.path });
      const index = directory && await optionalFile({ directory, name: format.index.name });
      if (!directory || !index) {
        return { revision: 0, selected: 0, sessions: [] };
      }
      const saved = format.decode({ text: await (await index.getFile()).text() });
      return saved.load({
        async read({ name, type, size }) {
          const file = await (await directory.getFileHandle(name)).getFile();
          if (file.size !== size) {
            throw new Error('Incomplete generated audio file.');
          }
          const audio = file.slice(0, size, type);
          savedTakes.set(audio, { kind, name });
          return audio;
        },
      });
    },
  });
}

export async function saveAudioWorkspace<K extends AudioWorkspaceKind>({ kind, storageType, expectedRevision, selected, sessions }: {
  kind: K, storageType: StorageType, expectedRevision: number, selected: number, sessions: AudioSessions[K],
}): Promise<number> {
  // The editor can keep changing while the format loads or another tab writes.
  const snapshot = mapAudioSessions[kind]<Blob, Blob>({ sessions, convert: ({ audio }) => audio });
  const revision = expectedRevision + 1;
  const format = (await opfsFormat.storage.experimental.load()).audioGeneration.workspace({ kind });
  return withStorageLock({
    storageType,
    async operation() {
      const root = await navigator.storage.getDirectory();
      const directory = await openDirectoryPath({ root, path: format.path, create: true });
      const index = await optionalFile({ directory, name: format.index.name });
      const previous = index && format.decode({ text: await (await index.getFile()).text() });
      if ((previous?.revision ?? 0) !== expectedRevision) {
        throw new AudioWorkspaceConflictError();
      }
      const additions = new Map<Blob, string>();
      const prepared = format.prepare({
        workspace: { revision, selected, sessions: snapshot },
        identify({ audio }) {
          const saved = savedTakes.get(audio);
          if (saved?.kind === kind && previous?.names.has(saved.name)) {
            return saved.name;
          }
          const name = additions.get(audio) ?? format.takeName({ id: nanoid() });
          additions.set(audio, name);
          return name;
        },
      });
      // Publish the index last. If any write fails, the previous index and
      // every take it refers to remain intact.
      const created: string[] = [];
      try {
        for (const [audio, name] of additions) {
          if (await optionalFile({ directory, name })) {
            throw new Error('Generated audio filename collision.');
          }
          const handle = await directory.getFileHandle(name, { create: true });
          created.push(name);
          await write({ handle, value: audio });
        }
        const handle = index ?? await directory.getFileHandle(format.index.name, { create: true });
        if (!index) {
          created.push(format.index.name);
        }
        await write({ handle, value: prepared.text });
      } catch (error) {
        scanOnNextSave.add(kind);
        for (const name of created) {
          await directory.removeEntry(name).catch(() => undefined);
        }
        throw error;
      }
      for (const [audio, name] of additions) {
        savedTakes.set(audio, { kind, name });
      }
      // Avoid enumerating every OPFS file on each edit. Scan once after
      // opening the editor or a failed write to collect abandoned files.
      try {
        if (!previous || scanOnNextSave.has(kind)) {
          for await (const [name, entry] of directory.entries()) {
            if (entry.kind === 'file' && format.isTakeFile({ name }) && !prepared.names.has(name)) {
              await directory.removeEntry(name);
            }
          }
          scanOnNextSave.delete(kind);
        } else {
          for (const name of previous.names) {
            if (!prepared.names.has(name)) {
              await directory.removeEntry(name);
            }
          }
        }
      } catch {
        // Cleanup failure must not roll back an already committed revision.
        scanOnNextSave.add(kind);
      }
      return revision;
    },
  });
}

export const TEST_ONLY = {
};
