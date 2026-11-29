import { opfsFormat } from '@/00-format/01-layout/layout';
import { parseImageGenerationRawId } from '@/00-format/image-generation-record';
import { toBinaryObjectId, type BinaryObjectId } from '@/01-models/ids';
import { openDirectoryPath } from '@/utils/file-system-directory-path';
import type { BackupEntry, BackupSourceEntry } from './backup-types';
import { isBackupEntryNotFound, needsBackupFileAppend, openExistingBackupDirectory, openExistingBackupFile, writeBackupFileStream } from './backup-opfs-files';

type ImageBackupFile = Extract<BackupSourceEntry, { kind: 'file' }>;
type ImageRestoreFile = Extract<BackupEntry, { kind: 'file' }>;
type ImageBinaryReferences = { binaryObjectIds: ReadonlySet<BinaryObjectId>, legacyBinaryObjectIds: ReadonlySet<BinaryObjectId> };

async function* listFiles({ directory, path }: { directory: FileSystemDirectoryHandle, path: readonly string[] }): AsyncIterable<{ path: readonly string[], handle: FileSystemHandle }> {
  for await (const [name, handle] of directory.entries()) {
    const childPath = [...path, name];
    yield { path: childPath, handle };
    const kind = handle.kind;
    switch (kind) {
    case 'directory':
      yield* listFiles({ directory: handle as FileSystemDirectoryHandle, path: childPath });
      break;
    case 'file': break;
    default: {
      const exhaustive: never = kind;
      throw new Error(`Unhandled Image Generation entry kind: ${exhaustive}`);
    }
    }
  }
}

export async function validateImageGenerationBackup({ files }: { files: readonly BackupEntry[] }): Promise<ImageBinaryReferences & {
  deletedBinaryIds: ReadonlySet<BinaryObjectId>,
}> {
  const imageGeneration = (await opfsFormat.storage.experimental.load()).imageGeneration;
  const required = new Set<BinaryObjectId>();
  const legacy = new Set<BinaryObjectId>();
  const deleted = new Set<BinaryObjectId>();
  for (const file of files) {
    const savedFile = imageGeneration.savedFile({ path: file.path });
    switch (file.kind) {
    case 'directory':
      if (savedFile !== undefined) {
        throw new Error(`Expected Image Generation metadata file: ${file.path.join('/')}`);
      }
      continue;
    case 'file': break;
    default: {
      const exhaustive: never = file;
      throw new Error(`Unhandled Image Generation backup entry: ${exhaustive}`);
    }
    }
    if (savedFile === undefined) {
      throw new Error(`Invalid Image Generation backup entry: ${file.path.join('/')}`);
    }
    // Workspace records have a format limit. Direct history records predate it.
    const text = await file.readText({ maxBytes: savedFile.maxBytes ?? file.size });
    const { binaryIds, legacyBinaryIds, deletedBinaryId } = savedFile.inspect({ text });
    for (const id of binaryIds ?? []) {
      required.add(toBinaryObjectId({ raw: parseImageGenerationRawId({ raw: id }) }));
    }
    for (const id of legacyBinaryIds ?? []) {
      legacy.add(toBinaryObjectId({ raw: parseImageGenerationRawId({ raw: id }) }));
    }
    if (deletedBinaryId !== undefined) {
      deleted.add(toBinaryObjectId({ raw: deletedBinaryId }));
    }
  }
  for (const id of deleted) {
    required.delete(id);
    legacy.delete(id);
  }
  // Direct history permits removing image bytes while keeping the history record.
  for (const id of required) {
    legacy.delete(id);
  }
  return { binaryObjectIds: required, legacyBinaryObjectIds: legacy, deletedBinaryIds: deleted };
}

/** Called under the shared storage lock, which serializes the workspace and history writers. */
export async function captureImageGenerationBackup({ opfsRoot }: { opfsRoot: FileSystemDirectoryHandle }): Promise<{
  files: readonly ImageBackupFile[],
} & ImageBinaryReferences> {
  const directory = await openExistingBackupDirectory({ root: opfsRoot, path: opfsFormat.storage.experimental.imageGeneration.path });
  if (directory === undefined) {
    return { files: [], binaryObjectIds: new Set(), legacyBinaryObjectIds: new Set() };
  }

  const files: ImageBackupFile[] = [];
  const imageGeneration = (await opfsFormat.storage.experimental.load()).imageGeneration;
  for await (const { path, handle } of listFiles({ directory, path: [] })) {
    if (imageGeneration.savedFile({ path }) === undefined) {
      continue;
    }
    const kind = handle.kind;
    switch (kind) {
    case 'file':
      files.push({ path, kind: 'file', blob: await (handle as FileSystemFileHandle).getFile() });
      break;
    case 'directory':
      throw new Error(`Expected Image Generation metadata file: ${path.join('/')}`);
    default: {
      const exhaustive: never = kind;
      throw new Error(`Unhandled Image Generation entry kind: ${exhaustive}`);
    }
    }
  }
  const { binaryObjectIds, legacyBinaryObjectIds } = await validateImageGenerationBackup({
    files: files.map(({ path, blob }): ImageRestoreFile => ({
      path,
      kind: 'file',
      size: blob.size,
      async openStream() {
        return blob.stream();
      },
      async readText({ maxBytes }) {
        if (blob.size > maxBytes) {
          throw new Error(`Image Generation metadata exceeds the read limit: ${path.join('/')}`);
        }
        return blob.text();
      },
    })),
  });
  return { files, binaryObjectIds, legacyBinaryObjectIds };
}

export async function clearImageGenerationBackup({ opfsRoot }: { opfsRoot: FileSystemDirectoryHandle }): Promise<void> {
  const { path, name } = opfsFormat.storage.experimental.imageGeneration;
  const parent = await openExistingBackupDirectory({ root: opfsRoot, path: path.slice(0, -1) });
  try {
    await parent?.removeEntry(name, { recursive: true });
  } catch (error) {
    if (!isBackupEntryNotFound({ error })) {
      throw error;
    }
  }
}

/** Writes a previously validated archive section while the shared storage lock is held. */
export async function restoreImageGenerationBackup({ opfsRoot, files }: { opfsRoot: FileSystemDirectoryHandle, files: readonly BackupEntry[] }): Promise<void> {
  const imageGeneration = (await opfsFormat.storage.experimental.load()).imageGeneration;
  for (const file of files) {
    switch (file.kind) {
    case 'directory': continue;
    case 'file': break;
    default: {
      const exhaustive: never = file;
      throw new Error(`Unhandled Image Generation backup entry: ${exhaustive}`);
    }
    }
    const { path, openStream, size } = file;
    const name = path.at(-1);
    if (name === undefined || imageGeneration.savedFile({ path }) === undefined) {
      throw new Error(`Invalid Image Generation backup entry: ${path.join('/')}`);
    }
    const parent = await openDirectoryPath({ root: opfsRoot, path: [...imageGeneration.path, ...path.slice(0, -1)], create: true });
    await writeBackupFileStream({ parent, name, openStream, size });
  }
}

export async function planImageGenerationAppend({ opfsRoot, files, remapChat }: {
  opfsRoot: FileSystemDirectoryHandle, files: readonly BackupEntry[], remapChat({ id }: { id: string }): string | undefined,
}): Promise<() => Promise<void>> {
  const imageGeneration = (await opfsFormat.storage.experimental.load()).imageGeneration;
  const additions: ImageRestoreFile[] = [];
  for (const file of files) {
    switch (file.kind) {
    case 'directory': continue;
    case 'file': break;
    default: {
      const exhaustive: never = file;
      throw new Error(String(exhaustive));
    }
    }
    const { path } = file;
    const saved = imageGeneration.savedFile({ path });
    if (saved === undefined) {
      throw new Error(`Invalid Image Generation backup entry: ${path.join('/')}`);
    }
    const targetPath = [...imageGeneration.path, ...path];
    if (saved.conflictsWith !== undefined && await openExistingBackupFile({ root: opfsRoot, path: saved.conflictsWith.path })) {
      throw new Error(`A saved Image Generation record conflicts with the backup file: ${path.join('/')}`);
    }
    if (saved.appendText === undefined) {
      if (await needsBackupFileAppend({ root: opfsRoot, path: targetPath, file })) {
        additions.push(file);
      }
      continue;
    }
    const existing = await openExistingBackupFile({ root: opfsRoot, path: targetPath });
    const maxBytes = saved.maxBytes ?? Number.MAX_SAFE_INTEGER;
    if (existing !== undefined && existing.size > maxBytes) {
      throw new Error(`Saved Image Generation metadata exceeds the read limit: ${path.join('/')}`);
    }
    const current = await existing?.text();
    const incoming = await file.readText({ maxBytes });
    const merged = saved.appendText({ current, incoming, remapChat });
    if (merged === current) {
      continue;
    }
    const blob = new Blob([merged]);
    if (blob.size > maxBytes) {
      throw new Error(`Merged Image Generation metadata exceeds the backup size limit: ${path.join('/')}`);
    }
    additions.push({
      path,
      kind: 'file',
      size: blob.size,
      openStream: async () => blob.stream(),
      readText: () => blob.text(),
    });
  }
  return () => restoreImageGenerationBackup({ opfsRoot, files: additions });
}

// Export internal state and logic used only for testing here. Do not reference these in production logic.
export const TEST_ONLY = {
};
