import { Blob as NodeBlob, File as NodeFile } from 'node:buffer';
import JSZip from 'jszip';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { toBinaryObjectId, toImageGenerationId } from '@/01-models/ids';
import { createDefaultFeatureFlags } from '@/01-models/feature-flags';
import { DEFAULT_SETTINGS, DEFAULT_SETTINGS_ENDPOINT } from '@/01-models/types';
import { StorageService } from '@/storage/service';
import { loadImageGenerationRecord, saveImageGenerationRecord } from '@/storage/service/image-generation-history';
import { generationAssetFixture, generationRunFixture, generationSessionFixture } from '@/storage/service/image-generation/index.test-support';
import { OPFSStorageProvider } from '@/storage/service/opfs-storage';
import { createWorkflowTestFileSystem } from '@/storage/service/workflow-files.test-support';
import { ensureAllStringsForTest } from '@/strings/utils.test-support';
import { openDirectoryPath } from '@/utils/file-system-directory-path';
import { ImportExportService } from './service';
import type { ImportConfig } from './types';

const replace: ImportConfig = {
  data: { mode: 'replace' },
  settings: { endpoint: 'replace', model: 'replace', titleModel: 'replace', systemPrompt: 'replace', lmParameters: 'replace', providerProfiles: 'replace' },
};
const workflowPath = ['naidan-storage', 'experimental', 'workflows', 'documents'];
const workflow = '{ "id": "example", "kind": "workflow", "createdAt": 1, "updatedAt": 2, "definition": { "name": "Example", "steps": [] } }';

function installStorage({ root }: { root: FileSystemDirectoryHandle }) {
  const getDirectory = vi.fn(async () => root);
  const query = vi.fn<LockManager['query']>().mockResolvedValue({ held: [], pending: [] });
  vi.stubGlobal('navigator', {
    storage: { getDirectory },
    locks: {
      request: async <T>(_name: string, operation: () => Promise<T>) => operation(),
      query,
    },
  });
  vi.stubGlobal('isSecureContext', true);
  vi.stubGlobal('Blob', NodeBlob);
  vi.stubGlobal('File', NodeFile);
  return {
    getDirectory,
    query,
    [Symbol.dispose]() {
      vi.unstubAllGlobals();
    },
  };
}

async function exportBytes({ service }: { service: ImportExportService }): Promise<ArrayBuffer> {
  const { stream } = await service.exportData({ exclude: ['binary_object'] });
  return new Response(stream).arrayBuffer();
}

beforeEach(async () => {
  localStorage.clear();
  await ensureAllStringsForTest({ locale: 'en' });
});

describe('Naidan ZIP backup', () => {
  it('round-trips LocalStorage settings and independent OPFS data in a single ZIP', async () => {
    using original = createWorkflowTestFileSystem();
    using restored = createWorkflowTestFileSystem();
    using browser = installStorage({ root: original.root });
    const sourceStorage = new StorageService();
    await sourceStorage.init({ type: 'opfs' });
    await sourceStorage.updateSettings({
      updater: () => ({
        ...DEFAULT_SETTINGS,
        endpoint: DEFAULT_SETTINGS_ENDPOINT,
        storageType: 'opfs',
        systemPrompt: 'From backup',
        experimental: { featureFlags: { ...createDefaultFeatureFlags(), volume: { status: 'disabled', params: {}, compatibilityRiskAcknowledgedAt: undefined } } },
      }),
    });
    await openDirectoryPath({ root: original.root, path: workflowPath, create: true });
    original.setText({ path: [...workflowPath, 'example.json'].join('/'), text: workflow });

    const folder = await sourceStorage.createVolumeFromFiles({
      name: 'Sample folder',
      entries: [{ relativePath: 'inside/example.txt', file: new File(['volume bytes'], 'example.txt') }],
    });
    const binaryObjectId = toBinaryObjectId({ raw: 'backed-image-01' });
    await sourceStorage.saveFile({ binaryObjectId, blob: new Blob(['image bytes'], { type: 'image/png' }), name: 'image.png' });
    await sourceStorage.saveFile({ binaryObjectId: toBinaryObjectId({ raw: 'excluded-file-02' }), blob: new Blob(['excluded']), name: 'excluded.txt' });
    const session = generationSessionFixture({ id: 'session-01' });
    const run = generationRunFixture({ id: 'run-01', sessionId: session.id, count: 1, seed: '42' });
    const asset = generationAssetFixture({ id: 'asset-01', run, index: 0 });
    const history = { id: toImageGenerationId({ raw: 'image-history-01' }), createdAt: 1, request: run.request, result: { ...asset.result, binaryObjectId }, previews: [] };
    await saveImageGenerationRecord({ storageType: 'opfs', record: history, writeImages: async () => {} });

    const sourceProvider = await OPFSStorageProvider.create();
    const graph = { version: 1, id: 'graph-registry', revision: 1, registrations: [] } as const;
    const rpc = { version: 1, id: 'rpc-registry', registrations: [] } as const;
    await sourceProvider.writeModelGraphRegistryForTransfer({ registry: { ...graph, registrations: [] } });
    await sourceProvider.writeNaidanRpcRegistryForTransfer({ registry: { ...rpc, registrations: [] } });

    await sourceStorage.switchProvider({ type: 'local' });
    const source = new ImportExportService({ storage: sourceStorage, backup: sourceStorage });
    const bytes = await exportBytes({ service: source });
    const archive = await JSZip.loadAsync(bytes);
    const paths = Object.keys(archive.files);
    expect(paths.some(path => path.endsWith('/experimental/workflows/documents/example.json'))).toBe(true);
    expect(paths.some(path => path.endsWith('/experimental/image-generation/generations/01/image-history-01.json'))).toBe(true);
    expect(paths.some(path => path.endsWith('/binary-objects/01/backed-image-01.bin'))).toBe(true);
    expect(paths.some(path => path.endsWith('/binary-objects/02/excluded-file-02.bin'))).toBe(false);

    browser.getDirectory.mockResolvedValue(restored.root);
    await openDirectoryPath({ root: restored.root, path: ['models'], create: true });
    restored.setText({ path: 'models/keep.txt', text: 'keep' });
    const destinationStorage = new StorageService();
    await destinationStorage.init({ type: 'opfs' });
    const destination = new ImportExportService({ storage: destinationStorage, backup: destinationStorage });
    const zipFile = new Blob([bytes]);
    await expect(destination.analyze({ zipFile })).resolves.toMatchObject({
      backupSections: expect.arrayContaining(['workflowDocuments', 'imageGeneration', 'volumes', 'modelGraph', 'rpcConnections']),
    });
    await destination.executeImport({ zipFile, config: replace });

    expect(await destinationStorage.loadSettings()).toMatchObject({ storageType: 'opfs', systemPrompt: 'From backup', experimental: { featureFlags: { volume: { status: 'disabled' } } } });
    expect(restored.text({ path: [...workflowPath, 'example.json'].join('/') })).toBe(workflow);
    expect(await loadImageGenerationRecord({ storageType: 'opfs', id: history.id })).toEqual(history);
    expect(await (await destinationStorage.getFile({ binaryObjectId }))?.text()).toBe('image bytes');
    const volume = await destinationStorage.getVolumeDirectoryHandle({ volumeId: folder.id });
    const inside = await volume?.getDirectoryHandle('inside');
    expect(await (await (await inside?.getFileHandle('example.txt'))?.getFile())?.text()).toBe('volume bytes');
    const destinationProvider = await OPFSStorageProvider.create();
    expect(await destinationProvider.readModelGraphRegistryForTransfer()).toEqual(graph);
    expect(await destinationProvider.readNaidanRpcRegistryForTransfer()).toEqual(rpc);
    expect(restored.text({ path: 'models/keep.txt' })).toBe('keep');
  });

  it('uses the same fixed replacement scope for a ZIP made before OPFS sections were added', async () => {
    using destination = createWorkflowTestFileSystem();
    using _browser = installStorage({ root: destination.root });
    const storage = new StorageService();
    await storage.init({ type: 'local' });
    await storage.updateSettings({ updater: () => ({ ...DEFAULT_SETTINGS, endpoint: DEFAULT_SETTINGS_ENDPOINT, storageType: 'local', systemPrompt: 'Replace this' }) });
    await openDirectoryPath({ root: destination.root, path: workflowPath, create: true });
    destination.setText({ path: [...workflowPath, 'example.json'].join('/'), text: workflow });
    await openDirectoryPath({ root: destination.root, path: ['naidan-chat-wesh'], create: true });
    destination.setText({ path: 'naidan-chat-wesh/keep.txt', text: 'keep' });

    const archive = new JSZip();
    archive.file('naidan-data-old/export-manifest.json', '{"app_version":"legacy","exportedAt":123}');
    archive.file('naidan-data-old/hierarchy.json', '{"items":[]}');
    const service = new ImportExportService({ storage, backup: storage });
    await service.executeImport({ zipFile: new Blob([await archive.generateAsync({ type: 'arraybuffer' })]), config: replace });

    expect(await storage.loadSettings()).toMatchObject({ storageType: 'local', systemPrompt: undefined });
    await expect(openDirectoryPath({ root: destination.root, path: workflowPath, create: false })).rejects.toMatchObject({ name: 'NotFoundError' });
    expect(destination.text({ path: 'naidan-chat-wesh/keep.txt' })).toBe('keep');
  });

  it('preserves an unreadable Feature Flag from newer Settings across ZIP export and Replace', async () => {
    using destination = createWorkflowTestFileSystem();
    using _browser = installStorage({ root: destination.root });
    const storage = new StorageService();
    await storage.init({ type: 'local' });
    await storage.updateSettings({ updater: () => ({ ...DEFAULT_SETTINGS, endpoint: DEFAULT_SETTINGS_ENDPOINT, storageType: 'local' }) });
    const settingsKey = 'naidan:lsp:settings';
    const saved = JSON.parse(localStorage.getItem(settingsKey)!) as Record<string, unknown>;
    const volume = { status: 'future', params: { behavior: 'keep' } };
    localStorage.setItem(settingsKey, JSON.stringify({ ...saved, experimental: { featureFlags: { volume } } }));

    const service = new ImportExportService({ storage, backup: storage });
    const zipFile = new Blob([await exportBytes({ service })]);
    await service.executeImport({ zipFile, config: replace });

    expect(JSON.parse(localStorage.getItem(settingsKey)!)).toMatchObject({ experimental: { featureFlags: { volume } } });
  });

  it.each(['naidan-workflow-run-owner:live-id', 'naidan-image-operation:store:operation', 'naidan-image-operation-save:store:operation'])('does not clear storage while another tab holds %s', async name => {
    using destination = createWorkflowTestFileSystem();
    using browser = installStorage({ root: destination.root });
    const storage = new StorageService();
    await storage.init({ type: 'local' });
    await storage.updateSettings({ updater: () => ({ ...DEFAULT_SETTINGS, endpoint: DEFAULT_SETTINGS_ENDPOINT, storageType: 'local', systemPrompt: 'Keep while active' }) });
    browser.query.mockResolvedValue({ held: [{ name, mode: 'exclusive' }], pending: [] });
    const archive = new JSZip();
    archive.file('export-manifest.json', '{"app_version":"legacy"}');
    const service = new ImportExportService({ storage, backup: storage });
    const zipFile = new Blob([await archive.generateAsync({ type: 'arraybuffer' })]);
    await expect(service.executeImport({ zipFile, config: replace })).rejects.toThrow('Finish or cancel active');
    expect(await storage.loadSettings()).toMatchObject({ systemPrompt: 'Keep while active' });
  });

  it.each([{ incoming: true, existing: false }, { incoming: false, existing: true }])('preflights write access for incoming $incoming and existing $existing OPFS data', async ({ incoming, existing }) => {
    using destination = createWorkflowTestFileSystem();
    using _browser = installStorage({ root: destination.root });
    const storage = new StorageService();
    await storage.init({ type: 'local' });
    await storage.updateSettings({ updater: () => ({ ...DEFAULT_SETTINGS, endpoint: DEFAULT_SETTINGS_ENDPOINT, storageType: 'local', systemPrompt: 'Keep local settings' }) });
    if (existing) {
      await openDirectoryPath({ root: destination.root, path: workflowPath, create: true });
      destination.setText({ path: [...workflowPath, 'example.json'].join('/'), text: workflow });
    }
    vi.spyOn(destination.root, 'getFileHandle').mockRejectedValue(new DOMException('Read-only destination', 'NotAllowedError'));
    using _warnings = {
      [Symbol.dispose]() {
        vi.restoreAllMocks();
      },
    };
    vi.spyOn(console, 'warn').mockImplementation(() => {});
    const archive = new JSZip();
    archive.file('export-manifest.json', '{"app_version":"legacy"}');
    if (incoming) {
      archive.file('experimental/workflows/documents/example.json', workflow);
    }
    const service = new ImportExportService({ storage, backup: storage });
    const zipFile = new Blob([await archive.generateAsync({ type: 'arraybuffer' })]);
    await expect(service.executeImport({ zipFile, config: replace })).rejects.toThrow('writable OPFS');
    expect(await storage.loadSettings()).toMatchObject({ systemPrompt: 'Keep local settings' });
    if (existing) {
      expect(destination.text({ path: [...workflowPath, 'example.json'].join('/') })).toBe(workflow);
    }
  });
});
