import { FILE_SYSTEM_HANDLE_CLONING_REQUIRES_SUCCESSFUL_RUNTIME_FEATURE_DETECTION } from '@/utils/worker-transport-capabilities';
import { prepareWorkerCapability, type WorkerCapability } from '@/utils/worker-transport';
import { createSha256Hasher } from '@/utils/sha256';
import type { StoredModelFile } from '@/logic/model-file-system';
import { portableResolvedModelSchema, type PortableModelRequest, type PortableResolvedModel, type PortableModelFile, type WorkerResolvedModel } from './model-transport-schema';

/** Shared Workers identify managed files by their storage path. Dedicated
 * Workers preserve their existing handle-based fallback. A temporary
 * registration revision only identifies files within its owning client.
 */
export function createModelTransport({ multiple, shareAcrossTabs, sourceScopeId }: { multiple: boolean, shareAcrossTabs: boolean, sourceScopeId?: string } = { multiple: false, shareAcrossTabs: false }) {
  let epoch = 0;
  let temporarySourceScopeId: string | undefined;
  let identity: string | undefined;
  let previous = new Map<string, { entry: StoredModelFile, snapshotId: string }>();
  const byModel = new Map<string, typeof previous>();
  async function portable({ model, signal }: { model: WorkerResolvedModel, signal: AbortSignal | undefined }): Promise<PortableResolvedModel> {
    signal?.throwIfAborted();
    const acceptedEpoch = epoch;
    const sourceKey = JSON.stringify([model.modelId, model.location]);
    const candidates = multiple ? byModel.get(sourceKey) : identity === sourceKey ? previous : undefined;
    const next = new Map<string, { entry: StoredModelFile, snapshotId: string }>();
    const files: PortableModelFile[] = [];
    for (const entry of model.directory.files) {
      signal?.throwIfAborted();
      if ('snapshotId' in entry) {
        files.push(entry);
        continue;
      }
      switch (entry.storageKind) {
      case 'temp':
        if (shareAcrossTabs) {
          temporarySourceScopeId ??= sourceScopeId ?? crypto.randomUUID();
          files.push({
            ...entry,
            snapshotId: `${temporarySourceScopeId}:${entry.registrationRevision}`,
            sourceScopeId: temporarySourceScopeId,
          });
        } else {
          files.push(entry);
        }
        continue;
      case 'opfs': case 'host': break;
      default: {
        const exhaustive: never = entry;
        throw new Error(String(exhaustive));
      }
      }
      const { relativePath, file, storageKind, handle: _handle, ...unhandledEntry } = entry;
      unhandledEntry satisfies Record<PropertyKey, never>;
      if (shareAcrossTabs) {
        // Keep a fixed-size identifier for arbitrarily nested model paths. No
        // file bytes are read to decide which Shared resident to use.
        const pathHasher = createSha256Hasher();
        pathHasher.update({ bytes: new TextEncoder().encode(JSON.stringify([model.location, relativePath])) });
        files.push({ relativePath, file, storageKind, snapshotId: pathHasher.digestHex() });
        continue;
      }
      const old = candidates?.get(relativePath);
      let same = false;
      if (old && old.entry.storageKind === entry.storageKind
        && old.entry.file.size === entry.file.size && old.entry.file.lastModified === entry.file.lastModified) {
        try {
          same = old.entry.handle === entry.handle || await old.entry.handle.isSameEntry(entry.handle);
        } catch { /* Unknown identity must reload, never reuse a resident model. */ }
      }
      signal?.throwIfAborted();
      const snapshotId = same && old ? old.snapshotId : crypto.randomUUID();
      next.set(relativePath, { entry, snapshotId });
      files.push({ relativePath, file, storageKind, snapshotId });
    }
    const { directory, ...root } = model;
    const { primaryFile, projectorFile, files: _files, ...unhandledDirectory } = directory;
    unhandledDirectory satisfies Record<PropertyKey, never>;
    const resolved = portableResolvedModelSchema.parse({
      ...root,
      directory: {
        files,
        primaryFile: files.find(entry => entry.relativePath === primaryFile.relativePath),
        projectorFile: files.find(entry => entry.relativePath === projectorFile?.relativePath),
      },
    });
    if (!shareAcrossTabs && acceptedEpoch === epoch) {
      if (multiple) {
        byModel.set(sourceKey, next);
      } else {
        identity = sourceKey;
        previous = next;
      }
    }
    return resolved;
  }
  return {
    portable,
    async prepare<T extends { resolvedModel: WorkerResolvedModel }>({ request, signal }: { request: T, signal: AbortSignal | undefined }): Promise<WorkerCapability<T, typeof FILE_SYSTEM_HANDLE_CLONING_REQUIRES_SUCCESSFUL_RUNTIME_FEATURE_DETECTION> | PortableModelRequest<T>> {
      signal?.throwIfAborted();
      const makePortable = async () => ({ ...request, resolvedModel: await portable({ model: request.resolvedModel, signal }) });
      const prepared = shareAcrossTabs ? await makePortable() : await prepareWorkerCapability({
        value: request,
        capability: FILE_SYSTEM_HANDLE_CLONING_REQUIRES_SUCCESSFUL_RUNTIME_FEATURE_DETECTION,
        fallback: makePortable,
      });
      signal?.throwIfAborted();
      return prepared;
    },
    clear() {
      epoch++;
      identity = undefined;
      temporarySourceScopeId = undefined;
      previous.clear();
      byModel.clear();
    },
  };
}

export const TEST_ONLY = {
};
