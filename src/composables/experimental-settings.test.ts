import { describe, it, expect, beforeEach, vi } from 'vitest';
import { useVolumeSettings } from './useVolumeSettings';
import { useWeshToolSettings } from './useWeshToolSettings';
import { useSettings } from './useSettings';
import { storageService } from '@/storage/service';
import * as opfs from '@/utils/opfs-detection';

async function initializeSettings() {
  await useSettings().init({ storageTypeOverride: 'local', dataZipBase64: undefined, modelRefresh: 'deferred' });
}

function storeExperimentalSettings({ experimental }: { experimental: object }): void {
  localStorage.setItem('naidan:lsp:settings', JSON.stringify({
    endpoint: { type: 'openai', url: 'https://example.invalid' },
    storageType: 'local',
    experimental,
  }));
}

const futureVolume = { status: 'future-volume-mode', params: { volumeMode: 'new' } };

describe('Volume and Wesh tool settings', () => {
  beforeEach(() => {
    localStorage.clear();
    useSettings().TEST_ONLY.__testOnlyReset();
  });

  it('defaults both settings to enabled', async () => {
    await initializeSettings();
    expect(useVolumeSettings().isEnabled.value).toBe(true);
    expect(useWeshToolSettings().isEnabled.value).toBe(true);
    expect(localStorage.getItem('naidan:feature_flags')).toBeNull();
  });

  it('falls back to defaults when localStorage contains invalid data', async () => {
    const source = '{"volume":{"status":"broken"}}';
    localStorage.setItem('naidan:feature_flags', source);
    await initializeSettings();
    expect(useVolumeSettings().isEnabled.value).toBe(true);
    expect(useWeshToolSettings().isEnabled.value).toBe(true);
    expect(localStorage.getItem('naidan:feature_flags')).toBe(source);
    expect(localStorage.getItem('naidan:lsp:settings')).toBeNull();
  });

  it('falls back only the invalid feature while preserving other valid features', async () => {
    const source = JSON.stringify({
      volume: {
        status: 'enabled',
        compatibilityRiskAcknowledgedAt: 123,
        params: {},
      },
      wesh_tool: {
        status: 'broken',
        compatibilityRiskAcknowledgedAt: 456,
        params: {},
      },
    });
    localStorage.setItem('naidan:feature_flags', source);

    await initializeSettings();
    const experimental = useSettings().settings.value.experimental;

    expect(experimental?.volume?.status).toBe('enabled');
    expect(experimental?.volume?.compatibilityRiskAcknowledgedAt).toBe(123);
    expect(experimental?.weshTool?.status).toBe('enabled');
    expect(experimental?.weshTool?.compatibilityRiskAcknowledgedAt).toBe(0);
    expect(localStorage.getItem('naidan:feature_flags')).toBe(source);
  });

  it('persists compatibility acknowledgment when enabling a feature', async () => {
    await initializeSettings();
    const { setEnabled } = useVolumeSettings();

    await setEnabled({
      enabled: true,
      isCurrent: useSettings().captureExperimentalStorage(),
    });

    expect(useVolumeSettings().isEnabled.value).toBe(true);
    expect(useSettings().settings.value.experimental?.volume?.compatibilityRiskAcknowledgedAt).toEqual(expect.any(Number));

    const raw = JSON.parse(localStorage.getItem('naidan:lsp:settings')!);
    expect(raw.experimental.volume).toEqual({
      status: 'enabled',
      compatibilityRiskAcknowledgedAt: expect.any(Number),
      params: {},
    });
    expect(localStorage.getItem('naidan:feature_flags')).toBeNull();
  });

  it('clears previous Volume and Wesh tool settings through synchronization when the saved record is gone', async () => {
    await initializeSettings();
    const { setEnabled, isEnabled } = useVolumeSettings();
    const { updateExperimental, captureExperimentalStorage } = useSettings();
    const isCurrent = captureExperimentalStorage();
    await setEnabled({ enabled: false, isCurrent });
    expect(isEnabled.value).toBe(false);
    const stored = JSON.parse(localStorage.getItem('naidan:lsp:settings')!);
    expect(stored.experimental.volume).toEqual({ status: 'disabled', params: {} });

    await storageService.clearAll();
    expect(isEnabled.value).toBe(true);
    await expect(setEnabled({ enabled: false, isCurrent })).resolves.toBe('changed');

    await updateExperimental({ updater: ({ experimental }) => ({ ...experimental, fakeLm: 'enabled' }) });
    expect(JSON.parse(localStorage.getItem('naidan:lsp:settings')!).experimental).toEqual({ fakeLm: 'enabled' });
  });

  it('does not overwrite unreadable settings from a feature toggle', async () => {
    await initializeSettings();
    const unreadable = 'private-connection-secret';
    localStorage.setItem('naidan:lsp:settings', unreadable);

    await expect(useVolumeSettings().setEnabled({
      enabled: false,
      isCurrent: useSettings().captureExperimentalStorage(),
    })).rejects.toThrow('Could not parse saved Settings JSON');
    expect(localStorage.getItem('naidan:lsp:settings')).toBe(unreadable);
  });

  it('does not overwrite unreadable settings from another experimental settings edit', async () => {
    await initializeSettings();
    const unreadable = '{private-connection-secret';
    localStorage.setItem('naidan:lsp:settings', unreadable);
    const updater = vi.fn(() => ({ fakeLm: 'enabled' as const }));

    await expect(useSettings().updateExperimental({ updater })).rejects.toThrow('Could not parse saved Settings JSON');

    expect(updater).not.toHaveBeenCalled();
    expect(localStorage.getItem('naidan:lsp:settings')).toBe(unreadable);
  });

  it('round-trips an unreadable flag through another settings edit and leaves its legacy bytes recoverable', async () => {
    const legacy = JSON.stringify({ volume: { status: 'disabled', params: {} } });
    const weshTool = { status: 'disabled', params: {} };
    storeExperimentalSettings({ experimental: { volume: futureVolume, weshTool } });
    localStorage.setItem('naidan:feature_flags', legacy);
    await initializeSettings();

    expect(useVolumeSettings().isEnabled.value).toBe(true);
    expect(JSON.stringify(useSettings().settings.value)).not.toContain('future-volume-mode');
    await useSettings().updateExperimental({ updater: ({ experimental }) => ({ ...experimental, sidebarSendMessageReorder: 'move_sent_chat' }) });
    await storageService.init({ type: 'local' });

    expect(JSON.parse(localStorage.getItem('naidan:lsp:settings')!).experimental).toEqual({
      volume: futureVolume,
      weshTool,
      sidebarSendMessageReorder: 'move_sent_chat',
    });
    expect(localStorage.getItem('naidan:feature_flags')).toBe(legacy);
  });

  it('replaces only the edited flag when the sibling is also unreadable', async () => {
    storeExperimentalSettings({ experimental: { volume: futureVolume, weshTool: { status: 'future-tool-mode' } } });
    await initializeSettings();

    await useWeshToolSettings().setEnabled({
      enabled: false,
      isCurrent: useSettings().captureExperimentalStorage(),
    });

    expect(JSON.parse(localStorage.getItem('naidan:lsp:settings')!).experimental).toMatchObject({
      volume: futureVolume,
      weshTool: { status: 'disabled', params: {} },
    });
  });

  it('preserves an unreadable Wesh tool setting until it is edited', async () => {
    storeExperimentalSettings({ experimental: { weshTool: null } });
    await initializeSettings();

    await useSettings().updateExperimental({ updater: ({ experimental }) => ({ ...experimental, sidebarSendMessageReorder: 'move_sent_chat' }) });
    expect(JSON.parse(localStorage.getItem('naidan:lsp:settings')!).experimental.weshTool).toBeNull();

    await useWeshToolSettings().setEnabled({
      enabled: false,
      isCurrent: useSettings().captureExperimentalStorage(),
    });
    expect(JSON.parse(localStorage.getItem('naidan:lsp:settings')!).experimental).toMatchObject({
      weshTool: { status: 'disabled', params: {} },
    });
  });

  it('refreshes mounted settings when switching from Memory to durable Settings', async () => {
    localStorage.setItem('naidan:feature_flags', JSON.stringify({ volume: { status: 'disabled', params: {} } }));
    const { init, updateStorageType, settings } = useSettings();
    const { isEnabled } = useVolumeSettings();
    await init({ storageTypeOverride: 'memory', dataZipBase64: undefined, modelRefresh: 'deferred' });
    expect(isEnabled.value).toBe(true);
    expect(settings.value.storageType).toBe('memory');

    await updateStorageType({ type: 'local' });

    expect(isEnabled.value).toBe(false);
    expect(settings.value.storageType).toBe('local');
    expect((await storageService.loadSettings())?.storageType).toBe('local');
    expect(localStorage.getItem('naidan:feature_flags')).toBeNull();
  });

  it('keeps the actual provider in mounted Settings and the saved patch when OPFS is unavailable', async () => {
    const opfsSupport = vi.spyOn(opfs, 'checkOPFSSupport').mockResolvedValue(false);
    using cleanup = {
      [Symbol.dispose]() {
        opfsSupport.mockRestore();
      },
    };
    const { init, save, settings } = useSettings();
    await init({ storageTypeOverride: 'memory', dataZipBase64: undefined, modelRefresh: 'deferred' });

    await save({ patch: { storageType: 'opfs', systemPrompt: 'keeps the other patch' }, modelRefresh: 'await' });

    expect(storageService.getCurrentType()).toBe('local');
    expect(settings.value).toMatchObject({ storageType: 'local', systemPrompt: 'keeps the other patch' });
    expect((await storageService.loadSettings())).toMatchObject({ storageType: 'local', systemPrompt: 'keeps the other patch' });
    expect(localStorage.getItem('naidan:storage_type')).toBe('local');
    void cleanup;
  });

  it.each([false, true])('publishes and persists the actual provider on startup fallback (saved Settings: %s)', async (savedSettings) => {
    const opfsSupport = vi.spyOn(opfs, 'checkOPFSSupport').mockResolvedValue(false);
    using cleanup = {
      [Symbol.dispose]() {
        opfsSupport.mockRestore();
      },
    };
    localStorage.setItem('naidan:storage_type', 'opfs');
    if (savedSettings) {
      localStorage.setItem('naidan:lsp:settings', JSON.stringify({
        endpoint: { type: 'openai', url: 'https://example.invalid' },
        storageType: 'opfs',
      }));
    }
    const { init, settings } = useSettings();

    await init({ storageTypeOverride: undefined, dataZipBase64: undefined, modelRefresh: 'deferred' });

    expect(storageService.getCurrentType()).toBe('local');
    expect(settings.value.storageType).toBe('local');
    expect(localStorage.getItem('naidan:storage_type')).toBe('local');
    void cleanup;
  });
});
