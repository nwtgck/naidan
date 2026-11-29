import type { MigrationChunkDto, StorageSnapshot } from './migration-chunk';
import { opfsFormat } from '@/00-format/01-layout/layout';
import { LOCK_IMAGE_GENERATION_OPERATION_PREFIX, LOCK_IMAGE_GENERATION_SAVE_PREFIX, LOCK_WORKFLOW_RUN_OWNER_PREFIX } from '@/constants';
import { idToRaw, toBinaryObjectId, type BinaryObjectId } from '@/01-models/ids';
import type { BinaryObject, Settings } from '@/01-models/types';
import { promiseAllKeyed } from '@/utils/promise';
import { checkOPFSSupport } from '@/utils/opfs-detection';
import { iterateZipStreamChunks } from '@/utils/zip-stream';
import { captureBackupRegistries, prepareBackupRegistries } from './backup-registries';
import { openExistingBackupDirectory } from './backup-opfs-files';
import type { BackupBinary, BackupDirectorySection, BackupRestoreData, BackupSource, BackupSourceEntry } from './backup-types';
import type { IStorageProvider } from './interface';
import { retireLegacyFeatureFlagsAfterReplace } from './legacy-feature-flags-migration';
import { captureImageGenerationBackup, clearImageGenerationBackup, restoreImageGenerationBackup, validateImageGenerationBackup } from './image-generation-backup';
import { captureOpfsBackupBinary, captureOptionalOpfsBackupBinary, preflightOpfsBackupBinaryRestore, restoreOpfsBackupBinary } from './opfs-backup-binary';
import { captureVolumeBackup, clearVolumeBackup, prepareVolumeBackup } from './volume-backup';
import { captureWorkflowBackup, clearWorkflowBackup, prepareWorkflowBackup } from './workflow-backup';

function usesOpfsProvider({ storageType }: { storageType: Settings['storageType'] }): boolean {
  switch (storageType) {
  case 'opfs': return true;
  case 'local': case 'memory': return false;
  default: {
    const exhaustive: never = storageType;
    throw new Error(String(exhaustive));
  }
  }
}

async function openBackupOpfs({ storageType }: { storageType: Settings['storageType'] }): Promise<FileSystemDirectoryHandle | undefined> {
  const selectedOpfs = usesOpfsProvider({ storageType });
  if (typeof navigator !== 'undefined' && typeof navigator.storage?.getDirectory === 'function') {
    try {
      return await navigator.storage.getDirectory();
    } catch (error) {
      if (selectedOpfs || !(error instanceof DOMException) || !['SecurityError', 'NotSupportedError'].includes(error.name)) {
        throw error;
      }
    }
  }
  if (selectedOpfs) {
    throw new Error('The current storage provider requires access to OPFS');
  }
  return undefined;
}

async function hasIndependentOpfsData({ opfsRoot }: { opfsRoot: FileSystemDirectoryHandle }): Promise<boolean> {
  const { volumes, experimental } = opfsFormat.storage;
  for (const { path } of [volumes, experimental.workflows.documents, experimental.workflows.runs, experimental.imageGeneration]) {
    if (await openExistingBackupDirectory({ root: opfsRoot, path }) !== undefined) {
      return true;
    }
  }
  return false;
}

async function* directoryChunks({ section, entries }: {
  section: BackupDirectorySection,
  entries: AsyncIterable<BackupSourceEntry> | Iterable<BackupSourceEntry>,
}): AsyncGenerator<MigrationChunkDto> {
  for await (const entry of entries) {
    const kind = entry.kind;
    switch (kind) {
    case 'directory': yield { type: 'backup_directory', section, path: entry.path };
      break;
    case 'file': yield { type: 'backup_file', section, path: entry.path, blob: entry.blob };
      break;
    default: {
      const exhaustive: never = kind;
      throw new Error(String(exhaustive));
    }
    }
  }
}

export async function captureStorageBackup({ provider, storageType }: {
  provider: IStorageProvider, storageType: Settings['storageType'],
}): Promise<BackupSource> {
  const opfsRoot = await openBackupOpfs({ storageType });
  const selectedOpfs = usesOpfsProvider({ storageType });
  const snapshot = await provider.dumpForBackup();
  snapshot.structure.settings = { ...snapshot.structure.settings, storageType };
  const images = opfsRoot === undefined ? undefined : await captureImageGenerationBackup({ opfsRoot });

  async function* contentStream(): AsyncGenerator<MigrationChunkDto> {
    const pendingImageBinaryIds = new Set<BinaryObjectId>(images?.binaryObjectIds);
    const pendingLegacyBinaryIds = new Set<BinaryObjectId>(images?.legacyBinaryObjectIds);
    for await (const chunk of snapshot.contentStream) {
      if (chunk.type !== 'binary_object' || opfsRoot === undefined) {
        yield chunk;
        continue;
      }
      const id = toBinaryObjectId({ raw: chunk.id });
      const required = pendingImageBinaryIds.delete(id);
      const legacy = pendingLegacyBinaryIds.delete(id);
      if (!required && !legacy) {
        yield chunk;
        continue;
      }
      if (!selectedOpfs) {
        const imageBinary = required ? await captureOpfsBackupBinary({ opfsRoot, id }) : await captureOptionalOpfsBackupBinary({ opfsRoot, id });
        if (imageBinary === undefined || imageBinary.name !== chunk.name || imageBinary.mimeType !== chunk.mimeType
          || imageBinary.createdAt !== chunk.createdAt || !await sameFileBytes({ left: chunk.blob, right: imageBinary.blob })) {
          throw new Error(`The selected provider and OPFS do not share the same saved binary: ${chunk.id}`);
        }
      }
      yield { ...chunk, requiredBy: 'imageGeneration' };
    }

    if (opfsRoot !== undefined) {
      for (const id of pendingImageBinaryIds) {
        yield { type: 'binary_object', ...await captureOpfsBackupBinary({ opfsRoot, id }), requiredBy: 'imageGeneration' };
      }
      for (const id of pendingLegacyBinaryIds) {
        const binary = await captureOptionalOpfsBackupBinary({ opfsRoot, id });
        if (binary !== undefined) {
          yield { type: 'binary_object', ...binary, requiredBy: 'imageGeneration' };
        }
      }
      yield* directoryChunks({ section: 'workflowDocuments', entries: captureWorkflowBackup({ area: 'workflowDocuments', opfsRoot }) });
      yield* directoryChunks({ section: 'workflowRuns', entries: captureWorkflowBackup({ area: 'workflowRuns', opfsRoot }) });
      yield* directoryChunks({ section: 'volumes', entries: captureVolumeBackup({ opfsRoot }) });
      if (images !== undefined) {
        yield* directoryChunks({ section: 'imageGeneration', entries: images.files });
      }
    }
    yield* captureBackupRegistries({ provider });
  }

  return { structure: snapshot.structure, contentStream: contentStream() };
}

async function sameFileBytes({ left, right }: { left: Blob, right: Blob }): Promise<boolean> {
  if (left.size !== right.size) {
    return false;
  }
  const chunkSize = 64 * 1024;
  for (let offset = 0; offset < left.size; offset += chunkSize) {
    const { leftBytes, rightBytes } = await promiseAllKeyed({
      leftBytes: left.slice(offset, offset + chunkSize).arrayBuffer(),
      rightBytes: right.slice(offset, offset + chunkSize).arrayBuffer(),
    });
    const rightView = new Uint8Array(rightBytes);
    if (new Uint8Array(leftBytes).some((value, index) => value !== rightView[index])) {
      return false;
    }
  }
  return true;
}

function objectForRestore({ binary }: { binary: BackupBinary }): BinaryObject {
  return {
    id: toBinaryObjectId({ raw: binary.id }),
    mimeType: binary.mimeType,
    size: binary.size,
    createdAt: binary.createdAt,
    name: binary.name,
  };
}

export async function prepareStorageBackupRestore({ data, storageType }: {
  data: BackupRestoreData, storageType: Settings['storageType'],
}): Promise<{
  verifyTarget(): Promise<void>,
  apply({ provider, snapshot }: { provider: IStorageProvider, snapshot: StorageSnapshot }): Promise<{ volumeFilesRemoved: true | undefined }>,
}> {
  const opfsRoot = await openBackupOpfs({ storageType });
  const selectedOpfs = usesOpfsProvider({ storageType });
  const { workflowDocuments, workflowRuns, imageGeneration, volumes, ...unhandled } = data.contents.directories;
  unhandled satisfies Record<PropertyKey, never>;
  const hasOpfsRecords = Object.values(data.contents.directories).some(entries => entries.length > 0);
  const replacesOpfs = selectedOpfs || hasOpfsRecords || (opfsRoot !== undefined && await hasIndependentOpfsData({ opfsRoot }));
  if (replacesOpfs && (opfsRoot === undefined || !await checkOPFSSupport())) {
    throw new Error('Restoring this backup requires writable OPFS storage.');
  }

  const preparedImage = imageGeneration === undefined ? undefined : await validateImageGenerationBackup({ files: imageGeneration });
  const imageBinaryIds = new Set(Array.from(preparedImage?.binaryObjectIds ?? [], id => idToRaw({ id })));
  for (const id of imageBinaryIds) {
    if (!data.binaries.has(id)) {
      throw new Error(`Image generation data references a missing backup binary: ${id}`);
    }
  }
  for (const id of preparedImage?.legacyBinaryObjectIds ?? []) {
    const rawId = idToRaw({ id });
    if (data.binaries.has(rawId)) {
      imageBinaryIds.add(rawId);
    }
  }
  for (const binary of data.binaries.values()) {
    if (storageType === 'local' && (!imageBinaryIds.has(binary.id) || data.chatBinaryIds.has(binary.id))) {
      throw new Error('This backup contains chat files. Choose storage that supports binary files before replacing your data.');
    }
    let size = 0;
    for await (const bytes of iterateZipStreamChunks({ stream: await binary.openStream() })) {
      size += bytes.byteLength;
    }
    if (size !== binary.size) {
      throw new Error(`Backup binary size changed: ${binary.id}`);
    }
  }

  const documents = workflowDocuments === undefined ? undefined : await prepareWorkflowBackup({ area: 'workflowDocuments', entries: workflowDocuments });
  const runs = workflowRuns === undefined ? undefined : await prepareWorkflowBackup({ area: 'workflowRuns', entries: workflowRuns });
  const preparedVolumes = volumes === undefined ? undefined : await prepareVolumeBackup({ entries: volumes });
  const registries = await prepareBackupRegistries({ files: data.contents.files });

  return {
    async verifyTarget() {
      if (opfsRoot !== undefined) {
        // The caller checks again under SYNC_LOCK_KEY before replacing these stores.
        const locks = await navigator.locks?.query?.();
        if (locks?.held?.some(({ name }) => name?.startsWith(LOCK_WORKFLOW_RUN_OWNER_PREFIX)
          || name?.startsWith(LOCK_IMAGE_GENERATION_OPERATION_PREFIX) || name?.startsWith(LOCK_IMAGE_GENERATION_SAVE_PREFIX))) {
          throw new Error('Finish or cancel active Workflows and image generation before replacing your data.');
        }
        await preparedVolumes?.verifyTarget({ opfsRoot });
      }
      if (opfsRoot !== undefined && !selectedOpfs) {
        for (const id of imageBinaryIds) {
          const binary = data.binaries.get(id)!;
          await preflightOpfsBackupBinaryRestore({ opfsRoot, object: objectForRestore({ binary }), openStream: binary.openStream });
        }
      }
    },
    async apply({ provider, snapshot }) {
      if (opfsRoot !== undefined) {
        if (preparedVolumes === undefined) {
          await clearVolumeBackup({ opfsRoot });
        } else {
          await preparedVolumes.replace({ opfsRoot });
        }
      }
      if (opfsRoot !== undefined && !selectedOpfs) {
        await clearWorkflowBackup({ area: 'workflowDocuments', opfsRoot });
        await clearWorkflowBackup({ area: 'workflowRuns', opfsRoot });
        await clearImageGenerationBackup({ opfsRoot });
      }
      await provider.clearForReplaceBackup();

      snapshot.structure.settings = { ...snapshot.structure.settings, storageType };
      switch (storageType) {
      case 'opfs': case 'local': break;
      case 'memory': {
        const contents = snapshot.contentStream;
        snapshot.contentStream = (async function* (): StorageSnapshot['contentStream'] {
          yield* contents;
          for (const binary of data.binaries.values()) {
            if (!imageBinaryIds.has(binary.id) || data.chatBinaryIds.has(binary.id)) {
              const { id, name, mimeType, size, createdAt } = binary;
              const stream = await binary.openStream();
              const blob = await new Response(stream).blob();
              yield { type: 'binary_object', id, name, mimeType, size, createdAt, blob };
            }
          }
        })();
        break;
      }
      default: {
        const exhaustive: never = storageType;
        throw new Error(String(exhaustive));
      }
      }
      await provider.restore({ snapshot });

      if (opfsRoot !== undefined) {
        for (const binary of data.binaries.values()) {
          if (selectedOpfs || imageBinaryIds.has(binary.id)) {
            await restoreOpfsBackupBinary({ opfsRoot, object: objectForRestore({ binary }), openStream: binary.openStream });
          }
        }
        await documents?.restore({ opfsRoot });
        await runs?.restore({ opfsRoot });
        if (imageGeneration !== undefined) {
          await restoreImageGenerationBackup({ opfsRoot, files: imageGeneration });
        }
      }
      await registries.restore({ provider });
      retireLegacyFeatureFlagsAfterReplace({ type: storageType });
      return { volumeFilesRemoved: opfsRoot === undefined ? undefined : true };
    },
  };
}

export const TEST_ONLY = {
};
