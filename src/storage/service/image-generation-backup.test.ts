import { Blob as NodeBlob, File as NodeFile } from 'node:buffer';
import { describe, expect, it, vi } from 'vitest';
import { idToRaw, toBinaryObjectId, toImageGenerationId, toImageGenerationOperationId } from '@/01-models/ids';
import { openDirectoryPath } from '@/utils/file-system-directory-path';
import type { BackupEntry } from './backup-types';
import { captureImageGenerationBackup, clearImageGenerationBackup, restoreImageGenerationBackup, validateImageGenerationBackup } from './image-generation-backup';
import { createImageGenerationRun, commitImageGenerationAsset, loadImageGenerationAsset, openImageGenerationStore, saveImageGenerationDraft, saveImageGenerationSession, setImageGenerationAssetTags, updateImageGenerationRunExecution } from './image-generation';
import { deleteImageGenerationRecord, loadImageGenerationRecord, saveImageGenerationRecord } from './image-generation-history';
import { imageGenerationToDto } from '@/00-format/mapper/image-generation-history';
import { saveImageGenerationComposition } from './image-generation/composition';
import { markImageGenerationBinariesDeleted } from './image-generation/deletions';
import { generationAssetFixture, generationDraftFixture, generationRunFixture, generationSessionFixture } from './image-generation/index.test-support';
import { saveImageGenerationOperation } from './image-generation/operations';
import { captureOptionalOpfsBackupBinary, restoreOpfsBackupBinary } from './opfs-backup-binary';
import { OPFSStorageProvider } from './opfs-storage';
import { createWorkflowTestFileSystem } from './workflow-files.test-support';

const imagePath = ['naidan-storage', 'experimental', 'image-generation'];

function installImageStorage({ root }: { root: FileSystemDirectoryHandle }) {
  vi.stubGlobal('Blob', NodeBlob);
  vi.stubGlobal('File', NodeFile);
  const getDirectory = vi.fn(async () => root);
  vi.stubGlobal('navigator', {
    storage: { getDirectory },
    locks: {
      request: async <T>(_name: string, operation: () => Promise<T>) => operation(),
    },
  });
  return {
    getDirectory,
    [Symbol.dispose]() {
      vi.unstubAllGlobals();
    },
  };
}

function archiveFile({ path, blob }: { path: readonly string[], blob: Blob }): Extract<BackupEntry, { kind: 'file' }> {
  return {
    path,
    kind: 'file',
    size: blob.size,
    openStream: async () => blob.stream(),
    async readText({ maxBytes }) {
      if (blob.size > maxBytes) {
        throw new Error('Metadata exceeds declared limit.');
      }
      return blob.text();
    },
  };
}

describe('Image Generation backup', () => {
  it('round-trips workspace records, the activity journal, tombstones and direct history at their OPFS paths', async () => {
    using original = createWorkflowTestFileSystem();
    using restored = createWorkflowTestFileSystem();
    using storage = installImageStorage({ root: original.root });
    const catalog = await openImageGenerationStore({ storageType: 'opfs', creation: 'allow' });
    const store = { storageType: 'opfs' as const, storeId: catalog!.id };
    const session = generationSessionFixture({ id: 'session-aa' });
    await saveImageGenerationSession({ store, session, expectedRevision: undefined });
    await saveImageGenerationDraft({ store, draft: generationDraftFixture({ sessionId: session.id }), expectedRevision: undefined, writeInputs: async () => {} });
    await saveImageGenerationComposition({ store, draft: { sessionId: session.id, revision: 0, updatedAt: 2, mode: 'single', jobs: [], slots: [] }, expectedRevision: undefined });
    const operationId = toImageGenerationOperationId({ raw: 'operation-aa' });
    const run = { ...generationRunFixture({ id: 'run-aa', sessionId: session.id, count: 1, seed: '42' }), operationId };
    await createImageGenerationRun({ store, run, writeInputs: async () => {} });
    await saveImageGenerationOperation({ store, operation: { id: operationId, sessionId: session.id, createdAt: 1, runIds: [run.id] } });
    await updateImageGenerationRunExecution({ store, sessionId: session.id, runId: run.id, execution: { type: 'running', startedAt: 3 }, expectedRevision: 0 });
    const asset = generationAssetFixture({ id: 'asset-aa', run, index: 0 });
    await commitImageGenerationAsset({ store, asset, writeImages: async () => {} });
    await setImageGenerationAssetTags({ store, sessionId: session.id, assetId: asset.id, tags: [], assignedAt: 4, expectedRevision: 0 });
    const history = {
      id: toImageGenerationId({ raw: 'history-bB' }),
      createdAt: 1,
      request: run.request,
      result: { ...asset.result, binaryObjectId: toBinaryObjectId({ raw: 'legacy-binary' }) },
      previews: [],
    };
    await saveImageGenerationRecord({ storageType: 'opfs', record: history, writeImages: async () => {} });
    const deletedHistory = { ...history, id: toImageGenerationId({ raw: 'deleted-bB' }) };
    await saveImageGenerationRecord({ storageType: 'opfs', record: deletedHistory, writeImages: async () => {} });
    await deleteImageGenerationRecord({ storageType: 'opfs', id: deletedHistory.id });
    const directory = await openDirectoryPath({ root: original.root, path: imagePath, create: false });
    await markImageGenerationBinariesDeleted({ directory, ids: [asset.result.binaryObjectId] });
    original.setText({ path: [...imagePath, 'sessions', 'aa', 'index.dirty'].join('/'), text: 'record-first' });
    original.setText({ path: [...imagePath, 'catalog.json.tmp'].join('/'), text: 'unfinished publication' });
    const callsBefore = original.calls.length;

    const capture = await captureImageGenerationBackup({ opfsRoot: original.root });
    expect(capture.files.map(entry => entry.path.join('/'))).toEqual(expect.arrayContaining([
      'catalog.json', 'session-activity.json', 'sessions/aa/session-aa/session.json', 'sessions/aa/index.json',
      'sessions/aa/index.dirty', 'sessions/aa/session-aa/draft.json', 'sessions/aa/session-aa/operations/aa/operation-aa.json',
      'sessions/aa/session-aa/composition-draft.json',
      'sessions/aa/session-aa/runs/aa/run-aa.json', 'sessions/aa/session-aa/assets/aa/asset-aa.json',
      'sessions/aa/session-aa/annotations/aa/asset-aa.json', 'generations/bb/index.json', 'generations/bb/history-bB.json', 'generations/bb/deleted-bB.deleted',
      'deleted-binaries/aa/binary-asset-aa.json',
    ]));
    expect(capture.files.some(entry => entry.path.includes('catalog.json.tmp'))).toBe(false);
    expect([...capture.binaryObjectIds].map(id => idToRaw({ id })).sort()).toEqual(['input-aa', 'preview-asset-aa', 'reference-aa']);
    expect([...capture.legacyBinaryObjectIds]).toEqual(['legacy-binary']);
    expect(original.calls).toHaveLength(callsBefore);

    const files = capture.files.map(({ path, blob }) => archiveFile({ path, blob }));
    const references = await validateImageGenerationBackup({ files });
    expect(references.binaryObjectIds).toEqual(capture.binaryObjectIds);
    expect(references.legacyBinaryObjectIds).toEqual(capture.legacyBinaryObjectIds);
    await restoreImageGenerationBackup({ opfsRoot: restored.root, files });
    for (const file of capture.files) {
      const path = [...imagePath, ...file.path].join('/');
      expect(Array.from(restored.files.get(path)!)).toEqual(Array.from(original.files.get(path)!));
    }

    storage.getDirectory.mockResolvedValue(restored.root);
    const restoredCatalog = await openImageGenerationStore({ storageType: 'opfs', creation: 'forbid' });
    expect(restoredCatalog?.id).toBe(store.storeId);
    expect(await loadImageGenerationAsset({ store, sessionId: session.id, assetId: asset.id })).toEqual(asset);
    expect(await loadImageGenerationRecord({ storageType: 'opfs', id: history.id })).toEqual(history);
  });

  it('retains binary references in a direct history record with an unavailable RPC runtime', async () => {
    using original = createWorkflowTestFileSystem();
    using _storage = installImageStorage({ root: original.root });
    const session = generationSessionFixture({ id: 'session-aa' });
    const run = generationRunFixture({ id: 'run-aa', sessionId: session.id, count: 1, seed: '42' });
    const asset = generationAssetFixture({ id: 'asset-aa', run, index: 0 });
    const record = imageGenerationToDto({
      record: {
        id: toImageGenerationId({ raw: 'history-bB' }),
        createdAt: 1,
        request: run.request,
        result: asset.result,
        previews: asset.previews,
      },
    });
    const path = ['generations', 'bb', 'history-bB.json'];
    const source = JSON.stringify({
      ...record,
      request: {
        ...record.request,
        runtime: { profile: 'naidan-rpc', label: 'Example' },
      },
    });
    await openDirectoryPath({ root: original.root, path: [...imagePath, ...path.slice(0, -1)], create: true });
    original.setText({ path: [...imagePath, ...path].join('/'), text: source });

    const capture = await captureImageGenerationBackup({ opfsRoot: original.root });
    expect(capture.files.map(entry => entry.path)).toEqual([path]);
    expect(await capture.files[0]?.blob.text()).toBe(source);
    expect(capture.binaryObjectIds.size).toBe(0);
    expect([...capture.legacyBinaryObjectIds].map(id => idToRaw({ id })).sort()).toEqual(['binary-asset-aa', 'input-aa', 'preview-asset-aa', 'reference-aa']);
  });

  it('can back up a direct history record after its image was deleted through normal storage', async () => {
    using original = createWorkflowTestFileSystem();
    using _storage = installImageStorage({ root: original.root });
    const provider = await OPFSStorageProvider.create();
    const session = generationSessionFixture({ id: 'session-aa' });
    const run = generationRunFixture({ id: 'run-aa', sessionId: session.id, count: 1, seed: '42' });
    const asset = generationAssetFixture({ id: 'asset-aa', run, index: 0 });
    const record = { id: toImageGenerationId({ raw: 'history-bB' }), createdAt: 1, request: run.request, result: asset.result, previews: [] };
    const id = record.result.binaryObjectId;
    const blob = new Blob(['result']);
    await saveImageGenerationRecord({
      storageType: 'opfs',
      record,
      async writeImages() {
        await restoreOpfsBackupBinary({ opfsRoot: original.root, object: { id, name: 'result.png', size: blob.size, mimeType: 'image/png', createdAt: 1 }, openStream: async () => blob.stream() });
      },
    });
    expect((await captureOptionalOpfsBackupBinary({ opfsRoot: original.root, id }))?.blob.size).toBe(6);

    await provider.deleteBinaryObject({ binaryObjectId: id });
    expect(await captureOptionalOpfsBackupBinary({ opfsRoot: original.root, id })).toBeUndefined();
    const backup = await captureImageGenerationBackup({ opfsRoot: original.root });
    expect(backup.binaryObjectIds.size).toBe(0);
    expect(backup.legacyBinaryObjectIds.has(id)).toBe(true);
    expect(backup.files.map(entry => entry.path.join('/'))).toContain('generations/bb/history-bB.json');
  });

  it('validates a marker against its binary ID and leaves an absent source untouched', async () => {
    using original = createWorkflowTestFileSystem();
    using _storage = installImageStorage({ root: original.root });
    expect(await captureImageGenerationBackup({ opfsRoot: original.root })).toEqual({ files: [], binaryObjectIds: new Set(), legacyBinaryObjectIds: new Set() });
    await expect(original.root.getDirectoryHandle('naidan-storage')).rejects.toMatchObject({ name: 'NotFoundError' });

    const invalid = archiveFile({ path: ['deleted-binaries', 'aa', 'binary-aa.json'], blob: new Blob(['{"binaryObjectId":"other-aa"}']) });
    await expect(validateImageGenerationBackup({ files: [invalid] })).rejects.toThrow('binary deletion identity mismatch');
    await expect(validateImageGenerationBackup({ files: [{ kind: 'directory', path: ['session-activity.json'] }] })).rejects.toThrow('Expected Image Generation metadata file');
    const badOrder = archiveFile({ path: ['session-activity.json'], blob: new Blob(['{"version":1,"sequence":-1,"pending":[]}']) });
    await expect(validateImageGenerationBackup({ files: [badOrder] })).rejects.toThrow('activity');
  });

  it('clears only the owned metadata tree, keeping inactive-provider binary and sibling data', async () => {
    using original = createWorkflowTestFileSystem();
    await openDirectoryPath({ root: original.root, path: imagePath, create: true });
    original.setText({ path: [...imagePath, 'session-activity.json'].join('/'), text: '{}' });
    original.setText({ path: 'naidan-storage/binary-objects/aa/shared-aa.bin', text: 'shared image bytes' });
    original.setText({ path: 'naidan-storage/experimental/workflows/documents/example.json', text: '{}' });

    await clearImageGenerationBackup({ opfsRoot: original.root });
    await clearImageGenerationBackup({ opfsRoot: original.root });

    expect([...original.files.keys()]).toEqual(['naidan-storage/binary-objects/aa/shared-aa.bin', 'naidan-storage/experimental/workflows/documents/example.json']);
  });
});

export const TEST_ONLY = {
};
