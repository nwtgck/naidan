import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { StorageService } from './index';
import { retireLegacyFeatureFlagsAfterReplace } from './legacy-feature-flags-migration';
import { createImageGenerationStorageHarness } from './image-generation/index.test-support';

const legacyValue = JSON.stringify({
  volume: { status: 'disabled', params: {} },
  wesh_tool: { status: 'enabled', compatibilityRiskAcknowledgedAt: 321, params: {} },
});
const migratedFlags = {
  volume: { status: 'disabled', params: {} },
  weshTool: { status: 'enabled', compatibilityRiskAcknowledgedAt: 321, params: {} },
};
const legacySettings = {
  endpoint: { type: 'openai', url: 'https://example.invalid' },
  storageType: 'opfs',
  autoTitleEnabled: false,
  futureField: ['preserve'],
  experimental: { locale: 'ja', futureSetting: { source: 'preserve' } },
};

async function prepareOpfsSettings() {
  const { root, faults } = createImageGenerationStorageHarness();
  const dir = await root.getDirectoryHandle('naidan-storage', { create: true });
  const migrationState = await dir.getFileHandle('migration-state.json', { create: true });
  migrationState.text = JSON.stringify({
    completedMigrations: [{ name: 'v1_uploaded_files_to_binary_objects', completedAt: 1 }],
  });
  const file = await dir.getFileHandle('settings.json', { create: true });
  file.text = JSON.stringify(legacySettings);
  return { dir, file, faults };
}

describe('Legacy feature flags migration through StorageService', () => {
  beforeEach(() => {
    localStorage.clear();
    localStorage.setItem('naidan:feature_flags', legacyValue);
  });

  afterEach(() => {
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
  });

  it('uses canonical settings when the legacy key reappears', async () => {
    const canonical = {
      ...legacySettings,
      storageType: 'local',
      experimental: {
        ...legacySettings.experimental,
        volume: { status: 'enabled', compatibilityRiskAcknowledgedAt: 45, params: {} },
        weshTool: migratedFlags.weshTool,
        futureFlag: { status: 'enabled' },
      },
    };
    const source = JSON.stringify(canonical);
    localStorage.setItem('naidan:lsp:settings', source);

    const service = new StorageService();
    await service.init({ type: 'local' });

    expect((await service.loadSettings())?.experimental?.volume?.status).toBe('enabled');
    expect(localStorage.getItem('naidan:lsp:settings')).toBe(source);
    expect(localStorage.getItem('naidan:feature_flags')).toBeNull();
  });

  it('fills only the missing setting when the other setting is already saved', async () => {
    const volume = { status: 'enabled', compatibilityRiskAcknowledgedAt: 45, params: {} };
    const saved = { ...legacySettings, storageType: 'local', experimental: { ...legacySettings.experimental, volume } };
    localStorage.setItem('naidan:lsp:settings', JSON.stringify(saved));

    const service = new StorageService();
    await service.init({ type: 'local' });

    expect(JSON.parse(localStorage.getItem('naidan:lsp:settings')!)).toEqual({
      ...saved,
      experimental: { ...saved.experimental, weshTool: migratedFlags.weshTool },
    });
    expect(localStorage.getItem('naidan:feature_flags')).toBeNull();
  });

  it.each(['not-json', 'null', '[{"volume":{"status":"disabled","params":{}}}]'])('keeps unreadable legacy roots without creating Settings: %s', async (source) => {
    localStorage.setItem('naidan:feature_flags', source);
    const service = new StorageService();
    await service.init({ type: 'local' });

    expect(await service.loadSettings()).toBeNull();
    expect(localStorage.getItem('naidan:feature_flags')).toBe(source);
    expect(localStorage.getItem('naidan:lsp:settings')).toBeNull();
  });

  it('uses defaults for absent legacy members and retires a wholly readable record', async () => {
    const volume = { status: 'disabled', params: {} };
    localStorage.setItem('naidan:feature_flags', JSON.stringify({ volume }));
    const service = new StorageService();
    await service.init({ type: 'local' });

    expect((await service.loadSettings())?.experimental).toMatchObject({
      volume,
      weshTool: { status: 'enabled', compatibilityRiskAcknowledgedAt: 0, params: {} },
    });
    expect(localStorage.getItem('naidan:feature_flags')).toBeNull();
  });

  it('preserves legacy Settings fields outside the added preference in OPFS', async () => {
    const { file } = await prepareOpfsSettings();
    const service = new StorageService();
    await service.init({ type: 'opfs' });

    expect(service.getCurrentType()).toBe('opfs');
    expect(JSON.parse(file.text)).toEqual({
      ...legacySettings,
      experimental: { ...legacySettings.experimental, ...migratedFlags },
    });
    expect((await service.loadSettings())?.experimental).toMatchObject({ locale: 'ja', ...migratedFlags });
    expect(localStorage.getItem('naidan:lsp:settings')).toBeNull();
    expect(localStorage.getItem('naidan:feature_flags')).toBeNull();
  });

  it.each(['read', 'close'] as const)('retains the legacy key when a Settings %s fails', async (operation) => {
    const { file, faults } = await prepareOpfsSettings();
    const source = file.text;
    faults.add(`${operation}:/naidan-storage/settings.json`);
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});

    const service = new StorageService();
    await service.init({ type: 'opfs' });

    expect(warn).toHaveBeenCalledWith('Could not migrate legacy feature flags');
    expect(localStorage.getItem('naidan:feature_flags')).toBe(legacyValue);
    expect(file.text).toBe(source);
    expect((await service.loadSettings())?.experimental).toMatchObject(migratedFlags);

    await service.init({ type: 'opfs' });
    expect((await service.loadSettings())?.experimental).toMatchObject(migratedFlags);
    expect(localStorage.getItem('naidan:feature_flags')).toBeNull();
  });

  it('leaves an unreadable LocalStorage Settings record and the legacy key intact', async () => {
    const source = '{"broken-settings';
    localStorage.setItem('naidan:lsp:settings', source);
    vi.spyOn(console, 'warn').mockImplementation(() => {});

    const service = new StorageService();
    await service.init({ type: 'local' });

    expect(localStorage.getItem('naidan:lsp:settings')).toBe(source);
    expect(localStorage.getItem('naidan:feature_flags')).toBe(legacyValue);
  });

  it.each([{ volume: null }, { volume: 'unknown' }, { volume: [] }])('retains legacy flags when the saved Volume setting is unreadable: $volume', async ({ volume }) => {
    const source = JSON.stringify({
      ...legacySettings,
      storageType: 'local',
      experimental: { ...legacySettings.experimental, volume },
    });
    localStorage.setItem('naidan:lsp:settings', source);
    vi.spyOn(console, 'warn').mockImplementation(() => {});
    const service = new StorageService();
    await service.init({ type: 'local' });

    expect(localStorage.getItem('naidan:lsp:settings')).toBe(source);
    expect(localStorage.getItem('naidan:feature_flags')).toBe(legacyValue);
  });

  it.each([
    { unreadable: 'volume', readable: 'weshTool' },
    { unreadable: 'weshTool', readable: 'volume' },
  ] as const)('retains legacy flags when the saved $unreadable flag is unreadable', async ({ unreadable, readable }) => {
    const savedFlag = { status: 'disabled', params: {} };
    const source = JSON.stringify({
      ...legacySettings,
      storageType: 'local',
      experimental: {
        ...legacySettings.experimental,
        [unreadable]: { status: 'unknown', params: {} },
        [readable]: savedFlag,
        futureFlag: { status: 'enabled' },
      },
    });
    localStorage.setItem('naidan:lsp:settings', source);
    vi.spyOn(console, 'warn').mockImplementation(() => {});
    const service = new StorageService();
    await service.init({ type: 'local' });

    expect((await service.loadSettings())?.experimental?.[readable]).toEqual(savedFlag);
    expect(localStorage.getItem('naidan:lsp:settings')).toBe(source);
    expect(localStorage.getItem('naidan:feature_flags')).toBe(legacyValue);
  });

  it('retries Settings creation after a failed first write in OPFS', async () => {
    const { dir, faults } = await prepareOpfsSettings();
    await dir.removeEntry('settings.json');
    faults.add('close:/naidan-storage/settings.json');
    vi.spyOn(console, 'warn').mockImplementation(() => {});

    const service = new StorageService();
    await service.init({ type: 'opfs' });
    expect(localStorage.getItem('naidan:feature_flags')).toBe(legacyValue);
    await expect(dir.getFileHandle('settings.json')).rejects.toMatchObject({ name: 'NotFoundError' });

    await service.init({ type: 'opfs' });
    expect((await service.loadSettings())?.experimental).toMatchObject(migratedFlags);
    expect(localStorage.getItem('naidan:feature_flags')).toBeNull();
  });

  it('keeps the legacy key in Memory and migrates when switching to a persistent provider', async () => {
    const service = new StorageService();
    await service.init({ type: 'memory' });

    expect(await service.loadSettings()).toBeNull();
    expect(localStorage.getItem('naidan:feature_flags')).toBe(legacyValue);

    await service.switchProvider({ type: 'local' });

    expect((await service.loadSettings())?.experimental).toMatchObject(migratedFlags);
    expect(localStorage.getItem('naidan:feature_flags')).toBeNull();
  });

  it('refuses to copy defaults over a destination when source Settings cannot be read', async () => {
    localStorage.removeItem('naidan:feature_flags');
    const { file } = await prepareOpfsSettings();
    file.text = '{unreadable-settings';
    const destination = JSON.stringify({ ...legacySettings, storageType: 'local', systemPrompt: 'preserve destination' });
    localStorage.setItem('naidan:lsp:settings', destination);
    const service = new StorageService();
    await service.init({ type: 'opfs' });
    localStorage.setItem('naidan:storage_type', 'opfs');

    await expect(service.switchProvider({ type: 'local' })).rejects.toThrow('Could not parse saved Settings JSON');

    expect(service.getCurrentType()).toBe('opfs');
    expect(file.text).toBe('{unreadable-settings');
    expect(localStorage.getItem('naidan:lsp:settings')).toBe(destination);
    expect(localStorage.getItem('naidan:storage_type')).toBe('opfs');
  });

  it('retains unreadable flag values and the legacy key through a provider switch', async () => {
    const experimental = { volume: { status: 'future-volume-mode' }, weshTool: { status: 'disabled', params: {} } };
    localStorage.setItem('naidan:lsp:settings', JSON.stringify({
      ...legacySettings,
      storageType: 'local',
      experimental: { ...legacySettings.experimental, ...experimental },
    }));
    vi.spyOn(console, 'warn').mockImplementation(() => {});
    const service = new StorageService();
    await service.init({ type: 'local' });

    await service.switchProvider({ type: 'memory' });
    localStorage.removeItem('naidan:lsp:settings');
    await service.switchProvider({ type: 'local' });

    expect(JSON.parse(localStorage.getItem('naidan:lsp:settings')!).experimental).toMatchObject(experimental);
    expect(localStorage.getItem('naidan:feature_flags')).toBe(legacyValue);
  });

  it('only retires a remaining legacy key after Replace targets persistent storage', () => {
    retireLegacyFeatureFlagsAfterReplace({ type: 'memory' });
    expect(localStorage.getItem('naidan:feature_flags')).toBe(legacyValue);
    retireLegacyFeatureFlagsAfterReplace({ type: 'opfs' });
    expect(localStorage.getItem('naidan:feature_flags')).toBeNull();
  });
});
