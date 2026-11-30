import { opfsFormat } from '@/00-format/01-layout/layout';
import type { FileLocation } from '@/00-format/file-record';
import { idToRaw, type BinaryObjectId } from '@/01-models/ids';
import type { BinaryObject } from '@/01-models/types';
import { openDirectoryPath } from '@/utils/file-system-directory-path';
import { optionalFile } from '@/utils/file-system-publication';
import { isBackupEntryNotFound, openExistingBackupDirectory, writeBackupFileStream } from './backup-opfs-files';
import type { BackupSourceBinary } from './backup-types';

async function readIndexText({ opfsRoot, file }: { opfsRoot: FileSystemDirectoryHandle, file: FileLocation }): Promise<string | undefined> {
  const directory = await openExistingBackupDirectory({ root: opfsRoot, path: file.path.slice(0, -1) });
  if (directory === undefined) {
    return undefined;
  }
  const handle = await optionalFile({ directory, name: file.name });
  return (await handle?.getFile())?.text();
}

async function readOpfsBackupBinary({ opfsRoot, id }: { opfsRoot: FileSystemDirectoryHandle, id: BinaryObjectId }): Promise<{
  object: BinaryObject, blob: Blob,
} | undefined> {
  const rawId = idToRaw({ id });
  if (!rawId || rawId === '.' || rawId === '..' || rawId === '__proto__' || /[/\\\0]/.test(rawId)) {
    throw new Error('Invalid OPFS backup binary ID');
  }
  const { binaryObjects } = await opfsFormat.storage.load();
  const files = binaryObjects.files({ id });
  const directory = await openExistingBackupDirectory({ root: opfsRoot, path: files.parentPath });
  if (directory === undefined) {
    return undefined;
  }
  const object = await binaryObjects.index.forId({ id }).read({ readText: ({ file }) => readIndexText({ opfsRoot, file }) });
  let markerFound = false;
  try {
    const body = await files.open({
      async openFile({ name }) {
        const handle = await directory.getFileHandle(name);
        markerFound = true;
        return handle;
      },
    });
    const blob = await body.getFile();
    if (object === undefined || blob.size !== object.size) {
      throw new Error(`Incomplete saved OPFS backup binary: ${rawId}`);
    }
    return { object, blob };
  } catch (error) {
    if (isBackupEntryNotFound({ error })) {
      if (object === undefined && !markerFound) {
        const { body } = opfsFormat.storage.binaryObjects.files({ id });
        if (await optionalFile({ directory, name: body }) === undefined) {
          return undefined;
        }
      }
      throw new Error(`Incomplete saved OPFS backup binary: ${rawId}`, { cause: error });
    }
    throw error;
  }
}

export async function captureOptionalOpfsBackupBinary({ opfsRoot, id }: { opfsRoot: FileSystemDirectoryHandle, id: BinaryObjectId }): Promise<BackupSourceBinary | undefined> {
  const result = await readOpfsBackupBinary({ opfsRoot, id });
  if (result === undefined) {
    return undefined;
  }
  const { object, blob } = result;
  return { id: idToRaw({ id }), name: object.name ?? 'file', mimeType: object.mimeType, size: object.size, createdAt: object.createdAt, blob };
}

export async function captureOpfsBackupBinary({ opfsRoot, id }: { opfsRoot: FileSystemDirectoryHandle, id: BinaryObjectId }): Promise<BackupSourceBinary> {
  const binary = await captureOptionalOpfsBackupBinary({ opfsRoot, id });
  if (binary === undefined) {
    throw new Error(`A referenced OPFS backup binary is missing: ${idToRaw({ id })}`);
  }
  return binary;
}

async function hasMatchingOpfsBackupBinary({ opfsRoot, object, openStream }: {
  opfsRoot: FileSystemDirectoryHandle, object: BinaryObject, openStream(): Promise<ReadableStream<Uint8Array>>,
}): Promise<boolean> {
  const current = await readOpfsBackupBinary({ opfsRoot, id: object.id });
  if (current === undefined) {
    return false;
  }
  const conflict = new Error(`A different saved OPFS binary uses the backup binary ID: ${idToRaw({ id: object.id })}`);
  if (current.object.size !== object.size || current.object.mimeType !== object.mimeType
    || current.object.createdAt !== object.createdAt || (current.object.name ?? 'file') !== (object.name ?? 'file')) {
    throw conflict;
  }
  const reader = (await openStream()).getReader();
  let offset = 0;
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) {
        if (offset !== object.size) {
          throw conflict;
        }
        return true;
      }
      const end = offset + value.byteLength;
      const previous = new Uint8Array(await current.blob.slice(offset, end).arrayBuffer());
      if (previous.length !== value.byteLength || previous.some((byte, index) => byte !== value[index])) {
        throw conflict;
      }
      offset = end;
    }
  } finally {
    await reader.cancel().catch(() => undefined);
    reader.releaseLock();
  }
}

/** Protects bytes shared with inactive OPFS chats before the active provider is cleared. */
export async function preflightOpfsBackupBinaryRestore({ opfsRoot, object, openStream }: {
  opfsRoot: FileSystemDirectoryHandle, object: BinaryObject, openStream(): Promise<ReadableStream<Uint8Array>>,
}): Promise<void> {
  await hasMatchingOpfsBackupBinary({ opfsRoot, object, openStream });
}

export async function restoreOpfsBackupBinary({ opfsRoot, object, openStream }: {
  opfsRoot: FileSystemDirectoryHandle, object: BinaryObject, openStream(): Promise<ReadableStream<Uint8Array>>,
}): Promise<void> {
  if (await hasMatchingOpfsBackupBinary({ opfsRoot, object, openStream })) {
    return;
  }
  const { id, size, mimeType, name, createdAt } = object;
  const { binaryObjects } = await opfsFormat.storage.load();
  const files = binaryObjects.files({ id });
  const directory = await openDirectoryPath({ root: opfsRoot, path: files.parentPath, create: true });
  const index = await binaryObjects.index.forId({ id }).edit({ readText: ({ file }) => readIndexText({ opfsRoot, file }) });
  try {
    await files.write({
      writeBody: ({ name }) => writeBackupFileStream({ parent: directory, name, openStream, size }),
      async createMarker({ name }) {
        await directory.getFileHandle(name, { create: true });
      },
    });
    await index.put({
      object: { size, mimeType, name, createdAt },
      async writeText({ file, text }) {
        const parent = await openDirectoryPath({ root: opfsRoot, path: file.path.slice(0, -1), create: true });
        const data = new Blob([text]);
        await writeBackupFileStream({ parent, name: file.name, openStream: async () => data.stream(), size: data.size });
      },
    });
  } catch (error) {
    await files.remove({ removeFile: ({ name }) => directory.removeEntry(name).catch(() => undefined) }).catch(() => undefined);
    throw error;
  }
}

// Export internal state and logic used only for testing here. Do not reference these in production logic.
export const TEST_ONLY = {
};
