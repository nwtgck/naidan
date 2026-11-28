import { openDirectoryPath } from '@/utils/file-system-directory-path';
import { optionalFile } from '@/utils/file-system-publication';
import { writeReadableStreamToFileHandle } from '@/utils/file-system-stream';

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
