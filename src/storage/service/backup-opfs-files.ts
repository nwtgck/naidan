import { openDirectoryPath } from '@/utils/file-system-directory-path';
import { optionalFile } from '@/utils/file-system-publication';
import { writeReadableStreamToFileHandle } from '@/utils/file-system-stream';
import { iterateZipStreamChunks } from '@/utils/zip-stream';
import type { BackupEntry } from './backup-types';

export function isBackupEntryNotFound({ error }: { error: unknown }): boolean {
  return (error instanceof DOMException || error instanceof Error) && error.name === 'NotFoundError';
}

export async function openExistingBackupDirectory({ root, path }: { root: FileSystemDirectoryHandle, path: readonly string[] }): Promise<FileSystemDirectoryHandle | undefined> {
  try {
    return await openDirectoryPath({ root, path, create: undefined });
  } catch (error) {
    if (isBackupEntryNotFound({ error })) {
      return undefined;
    }
    throw error;
  }
}

export async function openExistingBackupFile({ root, path }: {
  root: FileSystemDirectoryHandle, path: readonly string[],
}): Promise<File | undefined> {
  const parent = await openExistingBackupDirectory({ root, path: path.slice(0, -1) });
  const handle = parent === undefined ? undefined : await optionalFile({ directory: parent, name: path.at(-1)! });
  return handle?.getFile();
}

/** Allows a byte-identical record to be reused when appending existing IDs. */
export async function needsBackupFileAppend({ root, path, file }: {
  root: FileSystemDirectoryHandle, path: readonly string[], file: Extract<BackupEntry, { kind: 'file' }>,
}): Promise<boolean> {
  const existing = await openExistingBackupFile({ root, path });
  if (existing === undefined) {
    return true;
  }
  const conflict = () => new Error(`A different saved file uses the backup path: ${path.join('/')}`);
  if (existing.size !== file.size) {
    throw conflict();
  }
  let offset = 0;
  for await (const bytes of iterateZipStreamChunks({ stream: await file.openStream() })) {
    const retained = new Uint8Array(await existing.slice(offset, offset + bytes.byteLength).arrayBuffer());
    if (retained.length !== bytes.length || retained.some((byte, index) => byte !== bytes[index])) {
      throw conflict();
    }
    offset += bytes.byteLength;
  }
  if (offset !== existing.size) {
    throw conflict();
  }
  return false;
}

export async function writeBackupFileStream({ parent, name, openStream, size }: {
  parent: FileSystemDirectoryHandle,
  name: string,
  openStream(): Promise<ReadableStream<Uint8Array>>,
  size: number,
}): Promise<void> {
  const existing = await optionalFile({ directory: parent, name });
  const targetHandle = existing ?? await parent.getFileHandle(name, { create: true });
  let written = 0;
  try {
    const source = (await openStream()).pipeThrough(new TransformStream<Uint8Array, Uint8Array>({
      transform(chunk, controller) {
        written += chunk.byteLength;
        if (written > size) {
          throw new Error(`Backup file exceeds its declared size: ${name}`);
        }
        controller.enqueue(chunk);
      },
      flush() {
        if (written !== size) {
          throw new Error(`Backup file did not match its declared size: ${name}`);
        }
      },
    }));
    await writeReadableStreamToFileHandle({ source, targetHandle, signal: undefined });
  } catch (error) {
    if (existing === undefined) {
      await parent.removeEntry(name).catch(() => undefined);
    }
    throw error;
  }
}

// Export internal state and logic used only for testing here. Do not reference these in production logic.
export const TEST_ONLY = {
};
