import { installSecretEqualityTester } from '@/utils/secret.test-support';
import { Secret } from '@/utils/secret';
import { Blob as NodeBlob } from 'node:buffer';
import { beforeEach, expect, it } from 'vitest';
import { vi } from 'vitest';
import { idToRaw, toImageGenerationTagId } from '@/01-models/ids';
import * as service from './image-generation';
import { collectImageGenerationSessionMetadata } from './image-generation-export';
import { StorageService } from './index';
import { OPFSStorageProvider } from './opfs-storage';
import { loadImageGenerationComposition } from './image-generation/composition';
import { createImageGenerationStorageHarness, generationRunFixture, generationSessionFixture, generationAssetFixture, generationDraftFixture } from './image-generation/index.test-support';

installSecretEqualityTester();
let fs: ReturnType<typeof createImageGenerationStorageHarness>;

beforeEach(() => {
  fs = createImageGenerationStorageHarness();
  vi.stubGlobal('Blob', NodeBlob);
});

async function setup() {
  const catalog = await service.openImageGenerationStore({ storageType: 'opfs', creation: 'allow' });
  if (!catalog) {
    throw new Error('Missing catalog.');
  }
  const store = { storageType: 'opfs' as const, storeId: catalog.id };
  const session = generationSessionFixture({ id: 'session-aa' });
  await service.saveImageGenerationSession({ store, session, expectedRevision: undefined });
  const run = generationRunFixture({ id: 'run-aa', sessionId: session.id, count: 2, seed: '42' });
  await service.createImageGenerationRun({ store, run, writeInputs: async () => {} });
  await service.updateImageGenerationRunExecution({ store, sessionId: session.id, runId: run.id, expectedRevision: 0, execution: { type: 'running', startedAt: 3 } });
  const asset = generationAssetFixture({ id: 'asset-aa', run, index: 0 });
  await service.commitImageGenerationAsset({ store, asset, writeImages: async () => {} });
  const tagId = toImageGenerationTagId({ raw: 'tag-aa' });
  await service.saveImageGenerationCatalog({
    store,
    expectedRevision: 0,
    catalog: {
      ...catalog,
      revision: 1,
      tags: [
        { id: tagId, name: '夜景', createdAt: 1, updatedAt: 1, state: 'active' },
        { id: toImageGenerationTagId({ raw: 'tag-bb' }), name: 'unrelated-private-tag', createdAt: 1, updatedAt: 1, state: 'active' },
      ],
    },
  });
  await service.setImageGenerationAssetTags({ store, sessionId: session.id, assetId: asset.id, tags: [{ type: 'user', tagId }], assignedAt: 3, expectedRevision: 0 });
  await service.saveImageGenerationDraft({ store, draft: generationDraftFixture({ sessionId: session.id }), expectedRevision: undefined, writeInputs: async () => {} });
  return { store, session, run, asset };
}

it('captures canonical metadata plus all input, result and preview references without leaking unused tags', async () => {
  const h = await setup();
  const snapshot = await collectImageGenerationSessionMetadata({ store: h.store, sessionId: h.session.id });
  expect(snapshot.binaryObjectIds.map(id => idToRaw({ id })).sort()).toEqual(['input-aa', 'reference-aa', 'binary-asset-aa', 'preview-asset-aa'].sort());
  expect(snapshot.metadata.map(entry => entry.path).sort()).toEqual(['session.json', 'draft.json', 'runs/aa/run-aa.json', 'assets/aa/asset-aa.json', 'annotations/aa/asset-aa.json', 'catalog.json'].sort());
  const catalog = await snapshot.metadata.find(entry => entry.path === 'catalog.json')!.blob.text();
  expect(catalog).toContain('夜景');
  expect(catalog).not.toContain('unrelated-private-tag');
  const run = await snapshot.metadata.find(entry => entry.path === 'runs/aa/run-aa.json')!.blob.text();
  expect(run).toContain('running'); // Partial runs remain exportable, never fabricated as completed.
});

it('does not open another image after cancellation during a session export read', async () => {
  vi.stubGlobal('BroadcastChannel', undefined);
  const storage = new StorageService();
  await storage.init({ type: 'opfs' });
  const { store, session } = await setup();
  const entered = Promise.withResolvers<void>();
  const release = Promise.withResolvers<void>();
  const blob = new Blob(['PNG'], { type: 'image/png' });
  using getFile = vi.spyOn(OPFSStorageProvider.prototype, 'getFile').mockResolvedValue(blob).mockImplementationOnce(async () => {
    entered.resolve();
    await release.promise;
    return blob;
  });
  const abort = new AbortController();
  const request = { store, sessionId: session.id, signal: abort.signal };
  const finished = storage.captureImageGenerationExport(request).catch((error: unknown) => error);

  await Promise.race([entered.promise, finished]);
  abort.abort();
  release.resolve();
  const result = await finished;

  expect(getFile).toHaveBeenCalledTimes(1);
  expect(result).toBe(abort.signal.reason);
});

it('retains a snapshot even if the original file changes afterwards', async () => {
  const h = await setup();
  const snapshot = await collectImageGenerationSessionMetadata({ store: h.store, sessionId: h.session.id });
  const file = await fs.file({ path: '/naidan-storage/experimental/image-generation/sessions/aa/session-aa/session.json' });
  file.text = '{broken';
  expect(await snapshot.metadata.find(entry => entry.path === 'session.json')!.blob.text()).toContain('雨の夜景');
});

it('retains reported execution values in canonical asset metadata without changing the accepted run', async () => {
  const h = await setup();
  const asset = generationAssetFixture({ id: 'asset-bb', run: h.run, index: 1 });
  asset.result.resolvedParameters = { steps: 6, guidance: 1, vaeTileSize: 16 };
  asset.result.sampling = { sampler: { id: 9, name: 'native-method' }, scheduler: { id: 7, name: 'flux' } };
  await service.commitImageGenerationAsset({ store: h.store, asset, writeImages: async () => {} });
  const snapshot = await collectImageGenerationSessionMetadata({ store: h.store, sessionId: h.session.id });
  const metadata = JSON.parse(await snapshot.metadata.find(entry => entry.path === 'assets/bb/asset-bb.json')!.blob.text());
  expect(metadata.result.resolvedParameters).toEqual(asset.result.resolvedParameters);
  expect(metadata.result.sampling).toEqual(asset.result.sampling);
  const run = JSON.parse(await snapshot.metadata.find(entry => entry.path === 'runs/aa/run-aa.json')!.blob.text());
  expect(run.request.parameters).toEqual(h.run.request.parameters);
});

it.each(['auto', 32] as const)('retains draft tile preference %s and its numeric fallback in archive metadata', async vaeTileSizePreference => {
  const h = await setup();
  const draft = generationDraftFixture({ sessionId: h.session.id });
  draft.revision = 1;
  draft.vaeTileSizePreference = vaeTileSizePreference;
  draft.request.parameters.vaeTileSize = 16;
  await service.saveImageGenerationDraft({ store: h.store, draft, expectedRevision: 0, writeInputs: async () => {} });
  const snapshot = await collectImageGenerationSessionMetadata({ store: h.store, sessionId: h.session.id });
  const metadata = JSON.parse(await snapshot.metadata.find(entry => entry.path === 'draft.json')!.blob.text());
  expect(metadata.vaeTileSizePreference).toBe(vaeTileSizePreference);
  expect(metadata.request.parameters.vaeTileSize).toBe(16);
  expect((await service.loadImageGenerationDraft({ store: h.store, sessionId: h.session.id }))?.vaeTileSizePreference).toBe(vaeTileSizePreference);
});

it.each([
  { stepsPreference: 'auto', guidancePreference: 'auto' },
  { stepsPreference: 20, guidancePreference: 7 },
] as const)('retains model-following preferences in archive metadata: %j', async preferences => {
  const h = await setup();
  const draft = generationDraftFixture({ sessionId: h.session.id });
  Object.assign(draft, preferences);
  draft.revision = 1;
  draft.request.parameters.steps = 6;
  draft.request.parameters.guidance = 1;
  await service.saveImageGenerationDraft({ store: h.store, draft, expectedRevision: 0, writeInputs: async () => {} });
  const snapshot = await collectImageGenerationSessionMetadata({ store: h.store, sessionId: h.session.id });
  const metadata = JSON.parse(await snapshot.metadata.find(entry => entry.path === 'draft.json')!.blob.text());
  expect(metadata).toMatchObject({ ...preferences, request: { parameters: { steps: 6, guidance: 1 } } });
  expect(await service.loadImageGenerationDraft({ store: h.store, sessionId: h.session.id })).toMatchObject(preferences);
});

it.each(['draft', 'asset', 'annotations'])('exports %s file snapshots with future fields without rewriting canonical data', async kind => {
  const h = await setup();
  const part = kind === 'draft' ? 'draft.json' : kind === 'asset' ? 'assets/aa/asset-aa.json' : 'annotations/aa/asset-aa.json';
  const file = await fs.file({ path: `/naidan-storage/experimental/image-generation/sessions/aa/session-aa/${part}` });
  file.text = JSON.stringify({ ...JSON.parse(file.text), future: true });
  if (kind !== 'draft') {
    const directory = await fs.directory({ path: `/naidan-storage/experimental/image-generation/sessions/aa/session-aa/${kind === 'asset' ? 'assets' : 'annotations'}/aa` });
    await directory.removeEntry('index.json'); // Require reconstruction from canonical data.
  }
  const snapshot = await collectImageGenerationSessionMetadata({ store: h.store, sessionId: h.session.id });
  const exported = snapshot.metadata.find(entry => entry.path === part);
  expect(exported).toBeDefined();
  expect(await exported!.blob.text()).toBe(file.text);
  expect(file.text).toContain('future');
});

it('retains structurally readable composition drafts that fail editor validation', async () => {
  const h = await setup();
  const directory = await fs.directory({ path: '/naidan-storage/experimental/image-generation/sessions/aa/session-aa' });
  const file = await directory.getFileHandle('composition-draft.json', { create: true });
  file.text = JSON.stringify({
    version: 1,
    sessionId: 'session-aa',
    mode: 'multiple',
    revision: -1,
    updatedAt: 1,
    jobs: [],
    slots: [],
    future: true,
  });

  await expect(loadImageGenerationComposition({ store: h.store, sessionId: h.session.id })).rejects.toThrow('Invalid image generation composition draft');
  const snapshot = await collectImageGenerationSessionMetadata({ store: h.store, sessionId: h.session.id });
  const composition = snapshot.metadata.find(entry => entry.path === 'composition-draft.json');
  expect(await composition?.blob.text()).toBe(file.text);
});

it('excludes translation destinations and authentication from shareable session exports', async () => {
  const h = await setup();
  const translation = { endpoint: { type: 'openai' as const, url: 'https://private-translator.test', httpHeaders: [['Authorization', Secret.from({ value: 'private-secret' })]] as [name: string, value: Secret<string>][] }, modelId: 'private-model', lmParameters: undefined };
  const catalog = await service.loadImageGenerationCatalog({ store: h.store });
  await service.saveImageGenerationCatalog({ store: h.store, expectedRevision: catalog.revision, catalog: { ...catalog, revision: catalog.revision + 1, preferences: { ...catalog.preferences, translation } } });
  await service.saveImageGenerationSession({ store: h.store, session: { ...h.session, revision: 1, translation }, expectedRevision: 0 });
  const snapshot = await collectImageGenerationSessionMetadata({ store: h.store, sessionId: h.session.id });
  for (const entry of snapshot.metadata) {
    const text = await entry.blob.text();
    expect(text).not.toContain('private-secret');
    expect(text).not.toContain('private-translator');
    expect(text).not.toContain('private-model');
  }
  expect((await service.loadImageGenerationCatalog({ store: h.store })).preferences.translation).toEqual(translation);
});
