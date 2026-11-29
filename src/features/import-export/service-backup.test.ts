import { Blob as NodeBlob, File as NodeFile } from 'node:buffer';
import JSZip from 'jszip';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { idToRaw, toBinaryObjectId, toChatId, toImageGenerationId } from '@/01-models/ids';
import { defaultWeshToolSettings } from '@/01-models/experimental-settings';
import { DEFAULT_SETTINGS, DEFAULT_SETTINGS_ENDPOINT } from '@/01-models/types';
import { StorageService } from '@/storage/service';
import { loadImageGenerationRecord, saveImageGenerationRecord } from '@/storage/service/image-generation-history';
import { loadImageGenerationSession, openImageGenerationStore, saveImageGenerationSession } from '@/storage/service/image-generation';
import { generationAssetFixture, generationRunFixture, generationSessionFixture } from '@/storage/service/image-generation/index.test-support';
import { OPFSStorageProvider } from '@/storage/service/opfs-storage';
import { WORKFLOW_LIST_RECORD_LIMIT } from '@/storage/service/workflow-files';
import { createWorkflowTestFileSystem } from '@/storage/service/workflow-files.test-support';
import { ensureAllStringsForTest } from '@/strings/utils.test-support';
import { openDirectoryPath } from '@/utils/file-system-directory-path';
import { ImportExportService } from './service';
import type { ImportConfig } from './types';

const replace: ImportConfig = {
  data: { mode: 'replace' },
  settings: { endpoint: 'replace', model: 'replace', titleModel: 'replace', systemPrompt: 'replace', lmParameters: 'replace', providerProfiles: 'replace' },
};
const append: ImportConfig = {
  data: { mode: 'append' },
  settings: { endpoint: 'initial', model: 'initial', titleModel: 'initial', systemPrompt: 'initial', lmParameters: 'initial', providerProfiles: 'append' },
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
  it.each([replace, append])('round-trips LocalStorage settings and independent OPFS data with $data.mode', async config => {
    using original = createWorkflowTestFileSystem();
    using restored = createWorkflowTestFileSystem();
    using browser = installStorage({ root: original.root });
    const sourceStorage = new StorageService();
    await sourceStorage.init({ type: 'opfs' });
    const sourceCatalog = await openImageGenerationStore({ storageType: 'opfs', creation: 'allow' });
    await sourceStorage.updateSettings({
      updater: () => ({
        ...DEFAULT_SETTINGS,
        endpoint: DEFAULT_SETTINGS_ENDPOINT,
        storageType: 'opfs',
        systemPrompt: 'From backup',
        experimental: { volume: { status: 'disabled', params: {} }, weshTool: defaultWeshToolSettings() },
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
    const chatId = toChatId({ raw: 'source-chat' });
    await sourceProvider.saveChatMeta({ meta: { id: chatId, title: 'Image assistant', createdAt: 1, updatedAt: 1, debugEnabled: false } });
    await sourceProvider.saveChatContent({ id: chatId, content: { root: { items: [] } } });
    await sourceProvider.saveHierarchy({ hierarchy: { items: [{ type: 'chat', id: chatId }] } });
    await saveImageGenerationSession({
      store: { storageType: 'opfs', storeId: sourceCatalog!.id },
      session: { ...session, assistantChatId: chatId },
      expectedRevision: undefined,
    });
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
    // Startup may have saved a settings record that still contains only defaults.
    await destinationStorage.updateSettings({ updater: () => ({ ...DEFAULT_SETTINGS, endpoint: DEFAULT_SETTINGS_ENDPOINT, storageType: 'opfs' }) });
    const existingSession = generationSessionFixture({ id: 'existing-session-01' });
    let savedSession: typeof existingSession | undefined;
    if (config.data.mode === 'append') {
      const existingCatalog = await openImageGenerationStore({ storageType: 'opfs', creation: 'allow' });
      const store = { storageType: 'opfs' as const, storeId: existingCatalog!.id };
      await saveImageGenerationSession({
        store,
        session: existingSession,
        expectedRevision: undefined,
      });
      savedSession = await loadImageGenerationSession({ store, sessionId: existingSession.id });
    }
    const destination = new ImportExportService({ storage: destinationStorage, backup: destinationStorage });
    const zipFile = new Blob([bytes]);
    await expect(destination.analyze({ zipFile })).resolves.toMatchObject({
      backupSections: expect.arrayContaining(['workflowDocuments', 'imageGeneration', 'volumes', 'modelGraph', 'rpcConnections']),
    });
    await destination.verify({ zipFile, config });
    await destination.executeImport({ zipFile, config });

    expect(await destinationStorage.loadSettings()).toMatchObject({ storageType: 'opfs', systemPrompt: 'From backup', experimental: { volume: { status: 'disabled' } } });
    expect(restored.text({ path: [...workflowPath, 'example.json'].join('/') })).toBe(workflow);
    expect(await loadImageGenerationRecord({ storageType: 'opfs', id: history.id })).toEqual(history);
    const restoredCatalog = await openImageGenerationStore({ storageType: 'opfs', creation: 'forbid' });
    const imageStore = { storageType: 'opfs' as const, storeId: restoredCatalog!.id };
    const importedSession = await loadImageGenerationSession({ store: imageStore, sessionId: session.id });
    const [importedChat] = await destinationStorage.listChats();
    expect(importedSession?.assistantChatId).toBe(importedChat?.id);
    if (config.data.mode === 'append') {
      expect(importedChat?.id).not.toBe(chatId);
      expect(savedSession).toBeDefined();
      expect(await loadImageGenerationSession({ store: imageStore, sessionId: existingSession.id })).toEqual(savedSession);
    }
    expect(await (await destinationStorage.getFile({ binaryObjectId }))?.text()).toBe('image bytes');
    const volume = await destinationStorage.getVolumeDirectoryHandle({ volumeId: folder.id });
    const inside = await volume?.getDirectoryHandle('inside');
    expect(await (await (await inside?.getFileHandle('example.txt'))?.getFile())?.text()).toBe('volume bytes');
    const destinationProvider = await OPFSStorageProvider.create();
    expect(await destinationProvider.readModelGraphRegistryForTransfer()).toEqual(graph);
    expect(await destinationProvider.readNaidanRpcRegistryForTransfer()).toEqual(rpc);
    expect(restored.text({ path: 'models/keep.txt' })).toBe('keep');
  });

  it('appends an unreferenced binary and leaves existing workflow files and edited Settings in place', async () => {
    using destination = createWorkflowTestFileSystem();
    using browser = installStorage({ root: destination.root });
    const storage = new StorageService();
    await storage.init({ type: 'opfs' });
    await storage.updateSettings({ updater: () => ({ ...DEFAULT_SETTINGS, endpoint: DEFAULT_SETTINGS_ENDPOINT, storageType: 'opfs', systemPrompt: 'Keep my edit' }) });
    await openDirectoryPath({ root: destination.root, path: workflowPath, create: true });
    destination.setText({ path: [...workflowPath, 'example.json'].join('/'), text: workflow });
    browser.query.mockResolvedValue({ held: [{ name: 'naidan-image-operation:store:operation', mode: 'exclusive' }], pending: [] });

    const zip = new JSZip();
    const id = 'standalone-ab';
    zip.file('export-manifest.json', '{}');
    zip.file('settings.json', JSON.stringify({ endpoint: { type: 'openai', url: 'https://example.invalid' }, storageType: 'local', systemPrompt: 'From the backup' }));
    zip.file('experimental/workflows/documents/imported.json', workflow.replace('"example"', '"imported"'));
    zip.file(`binary-objects/ab/${id}.bin`, 'bytes');
    zip.file('binary-objects/ab/index.json', JSON.stringify({
      objects: { [id]: { id, name: 'standalone.txt', mimeType: 'text/plain', size: 5, createdAt: 12 } },
    }));

    const service = new ImportExportService({ storage, backup: storage });
    const zipFile = new Blob([await zip.generateAsync({ type: 'arraybuffer' })]);
    await service.verify({ zipFile, config: append });
    await service.executeImport({ zipFile, config: append });

    expect(await storage.loadSettings()).toMatchObject({ storageType: 'opfs', systemPrompt: 'Keep my edit' });
    expect(destination.text({ path: [...workflowPath, 'example.json'].join('/') })).toBe(workflow);
    expect(destination.text({ path: [...workflowPath, 'imported.json'].join('/') })).toContain('"imported"');
    const binaries = [];
    for await (const object of storage.listBinaryObjects()) {
      binaries.push(object);
    }
    expect(binaries).toHaveLength(1);
    expect(binaries[0]).toMatchObject({ name: 'standalone.txt', size: 5, createdAt: 12 });
    expect(idToRaw({ id: binaries[0]!.id })).not.toBe(id);
    expect(await (await storage.getFile({ binaryObjectId: binaries[0]!.id }))?.text()).toBe('bytes');
  });

  it.each([true, false])('honors Keep current settings when defaults are already stored: %s', async saved => {
    using destination = createWorkflowTestFileSystem();
    using _browser = installStorage({ root: destination.root });
    const storage = new StorageService();
    await storage.init({ type: 'local' });
    if (saved) {
      await storage.updateSettings({ updater: () => ({ ...DEFAULT_SETTINGS, endpoint: DEFAULT_SETTINGS_ENDPOINT, storageType: 'local' }) });
    }
    const zip = new JSZip();
    zip.file('export-manifest.json', '{}');
    zip.file('settings.json', JSON.stringify({ endpoint: { type: 'openai', url: 'https://example.invalid' }, storageType: 'local', systemPrompt: 'From backup' }));
    const service = new ImportExportService({ storage, backup: storage });
    await service.executeImport({
      zipFile: new Blob([await zip.generateAsync({ type: 'arraybuffer' })]),
      config: { ...append, settings: { ...append.settings, endpoint: 'none' } },
    });
    expect(await storage.loadSettings()).toMatchObject({ endpoint: DEFAULT_SETTINGS_ENDPOINT, systemPrompt: 'From backup' });
  });

  it('rejects an invalid registry before clearing existing settings for Replace', async () => {
    using destination = createWorkflowTestFileSystem();
    using _browser = installStorage({ root: destination.root });
    const storage = new StorageService();
    await storage.init({ type: 'local' });
    await storage.updateSettings({ updater: () => ({ ...DEFAULT_SETTINGS, endpoint: DEFAULT_SETTINGS_ENDPOINT, storageType: 'local', systemPrompt: 'Keep this' }) });

    const zip = new JSZip();
    zip.file('export-manifest.json', '{}');
    zip.file('experimental/naidan-rpc-connections.json', JSON.stringify({ version: 1, id: 'x', registrations: [] }));
    const service = new ImportExportService({ storage, backup: storage });
    const zipFile = new Blob([await zip.generateAsync({ type: 'arraybuffer' })]);
    await expect(service.verify({ zipFile, config: replace })).rejects.toThrow('Invalid RPC registry identity');
    await expect(service.executeImport({ zipFile, config: replace })).rejects.toThrow('Invalid RPC registry identity');
    expect(await storage.loadSettings()).toMatchObject({ systemPrompt: 'Keep this' });
  });

  it('reports an Append collision before changing the destination', async () => {
    using destination = createWorkflowTestFileSystem();
    using _browser = installStorage({ root: destination.root });
    const storage = new StorageService();
    await storage.init({ type: 'opfs' });
    await openDirectoryPath({ root: destination.root, path: workflowPath, create: true });
    const path = [...workflowPath, 'example.json'].join('/');
    destination.setText({ path, text: workflow });

    const zip = new JSZip();
    zip.file('export-manifest.json', '{}');
    zip.file('settings.json', JSON.stringify({ endpoint: { type: 'openai', url: 'https://example.invalid' }, storageType: 'local', systemPrompt: 'From backup' }));
    zip.file('experimental/workflows/documents/example.json', workflow.replace('"Example"', '"Conflict"'));
    const service = new ImportExportService({ storage, backup: storage });
    const zipFile = new Blob([await zip.generateAsync({ type: 'arraybuffer' })]);
    await expect(service.verify({ zipFile, config: append })).rejects.toThrow('A different saved file');
    await expect(service.executeImport({ zipFile, config: append })).rejects.toThrow('A different saved file');
    expect(await storage.loadSettings()).toBeNull();
    expect(destination.text({ path })).toBe(workflow);
  });

  it('checks the Workflow list limit before adding another document', async () => {
    using destination = createWorkflowTestFileSystem();
    using _browser = installStorage({ root: destination.root });
    const storage = new StorageService();
    await storage.init({ type: 'local' });
    await openDirectoryPath({ root: destination.root, path: workflowPath, create: true });
    for (let index = 0; index < WORKFLOW_LIST_RECORD_LIMIT; index++) {
      destination.setText({ path: [...workflowPath, `existing-${index}.json`].join('/'), text: workflow });
    }
    const zip = new JSZip();
    zip.file('export-manifest.json', '{}');
    zip.file('experimental/workflows/documents/example.json', workflow);
    const service = new ImportExportService({ storage, backup: storage });
    await expect(service.executeImport({
      zipFile: new Blob([await zip.generateAsync({ type: 'arraybuffer' })]),
      config: append,
    })).rejects.toThrow('Appending would exceed the limit');
    expect(destination.files.has([...workflowPath, 'example.json'].join('/'))).toBe(false);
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
    localStorage.setItem(settingsKey, JSON.stringify({ ...saved, experimental: { volume } }));

    const service = new ImportExportService({ storage, backup: storage });
    const zipFile = new Blob([await exportBytes({ service })]);
    await service.executeImport({ zipFile, config: replace });

    expect(JSON.parse(localStorage.getItem(settingsKey)!)).toMatchObject({ experimental: { volume } });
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
