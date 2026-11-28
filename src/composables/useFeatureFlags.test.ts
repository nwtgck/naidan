import { describe, it, expect, beforeEach, vi } from 'vitest';
import { useFeatureFlags } from './useFeatureFlags';
import { useSettings } from './useSettings';
import { storageService } from '@/storage/service';
import * as opfs from '@/utils/opfs-detection';

async function initializeSettings() {
  await useSettings().init({ storageTypeOverride: 'local', dataZipBase64: undefined, modelRefresh: 'deferred' });
}

function storeSettingsWithFlags({ featureFlags }: { featureFlags: unknown }): void {
  localStorage.setItem('naidan:lsp:settings', JSON.stringify({
    endpoint: { type: 'openai', url: 'https://example.invalid' },
    storageType: 'local',
    experimental: { featureFlags },
  }));
}

const futureVolume = { status: 'future-volume-mode', params: { volumeMode: 'new' } };

describe('useFeatureFlags', () => {
  beforeEach(() => {
    localStorage.clear();
    useSettings().TEST_ONLY.__testOnlyReset();
  });

  it('defaults all feature flags to enabled', async () => {
    await initializeSettings();
    const { featureFlags, isFeatureEnabled } = useFeatureFlags();

    expect(featureFlags.value.volume.status).toBe('enabled');
    expect(featureFlags.value.volume.compatibilityRiskAcknowledgedAt).toBe(0);
    expect(featureFlags.value.weshTool.status).toBe('enabled');
    expect(featureFlags.value.weshTool.compatibilityRiskAcknowledgedAt).toBe(0);
    expect(isFeatureEnabled({ feature: 'volume' })).toBe(true);
    expect(isFeatureEnabled({ feature: 'weshTool' })).toBe(true);
    expect(localStorage.getItem('naidan:feature_flags')).toBeNull();
  });

  it('falls back to defaults when localStorage contains invalid data', async () => {
    const source = '{"volume":{"status":"broken"}}';
    localStorage.setItem('naidan:feature_flags', source);
    await initializeSettings();
    const { featureFlags } = useFeatureFlags();

    expect(featureFlags.value.volume.status).toBe('enabled');
    expect(featureFlags.value.volume.compatibilityRiskAcknowledgedAt).toBe(0);
    expect(featureFlags.value.weshTool.status).toBe('enabled');
    expect(featureFlags.value.weshTool.compatibilityRiskAcknowledgedAt).toBe(0);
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
    const { featureFlags } = useFeatureFlags();

    expect(featureFlags.value.volume.status).toBe('enabled');
    expect(featureFlags.value.volume.compatibilityRiskAcknowledgedAt).toBe(123);
    expect(featureFlags.value.weshTool.status).toBe('enabled');
    expect(featureFlags.value.weshTool.compatibilityRiskAcknowledgedAt).toBe(0);
    expect(localStorage.getItem('naidan:feature_flags')).toBe(source);
  });

  it('persists compatibility acknowledgment when enabling a feature', async () => {
    await initializeSettings();
    const { featureFlags, setFeatureEnabled } = useFeatureFlags();

    await setFeatureEnabled({
      feature: 'volume',
      enabled: true,
      isCurrent: useSettings().captureExperimentalStorage(),
    });

    expect(featureFlags.value.volume.status).toBe('enabled');
    expect(featureFlags.value.volume.compatibilityRiskAcknowledgedAt).toEqual(expect.any(Number));

    const raw = JSON.parse(localStorage.getItem('naidan:lsp:settings')!);
    expect(raw.experimental.featureFlags.volume).toEqual({
      status: 'enabled',
      compatibilityRiskAcknowledgedAt: expect.any(Number),
      params: {},
    });
    expect(localStorage.getItem('naidan:feature_flags')).toBeNull();
  });

  it('clears previous feature flags through settings synchronization when the saved record is gone', async () => {
    await initializeSettings();
    const { setFeatureEnabled, isFeatureEnabled } = useFeatureFlags();
    const { updateExperimental, captureExperimentalStorage } = useSettings();
    const isCurrent = captureExperimentalStorage();
    await setFeatureEnabled({ feature: 'volume', enabled: false, isCurrent });
    expect(isFeatureEnabled({ feature: 'volume' })).toBe(false);
    const stored = JSON.parse(localStorage.getItem('naidan:lsp:settings')!);
    expect(stored.experimental.featureFlags.volume).toEqual({ status: 'disabled', params: {} });

    await storageService.clearAll();
    expect(isFeatureEnabled({ feature: 'volume' })).toBe(true);
    await expect(setFeatureEnabled({ feature: 'volume', enabled: false, isCurrent })).resolves.toBe('changed');

    await updateExperimental({ updater: ({ experimental }) => ({ ...experimental, fakeLm: 'enabled' }) });
    expect(JSON.parse(localStorage.getItem('naidan:lsp:settings')!).experimental).toEqual({ fakeLm: 'enabled' });
  });

  it('does not overwrite unreadable settings from a feature toggle', async () => {
    await initializeSettings();
    const unreadable = 'private-connection-secret';
    localStorage.setItem('naidan:lsp:settings', unreadable);

    await expect(useFeatureFlags().setFeatureEnabled({
      feature: 'volume',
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
    storeSettingsWithFlags({ featureFlags: { volume: futureVolume, weshTool } });
    localStorage.setItem('naidan:feature_flags', legacy);
    await initializeSettings();

    expect(useFeatureFlags().isFeatureEnabled({ feature: 'volume' })).toBe(true);
    expect(JSON.stringify(useSettings().settings.value)).not.toContain('future-volume-mode');
    await useSettings().updateExperimental({ updater: ({ experimental }) => ({ ...experimental, sidebarSendMessageReorder: 'move_sent_chat' }) });
    await storageService.init({ type: 'local' });

    expect(JSON.parse(localStorage.getItem('naidan:lsp:settings')!).experimental).toEqual({
      featureFlags: { volume: futureVolume, weshTool },
      sidebarSendMessageReorder: 'move_sent_chat',
    });
    expect(localStorage.getItem('naidan:feature_flags')).toBe(legacy);
  });

  it('replaces only the edited flag when the sibling is also unreadable', async () => {
    storeSettingsWithFlags({ featureFlags: { volume: futureVolume, weshTool: { status: 'future-tool-mode' } } });
    await initializeSettings();

    await useFeatureFlags().setFeatureEnabled({
      feature: 'weshTool',
      enabled: false,
      isCurrent: useSettings().captureExperimentalStorage(),
    });

    expect(JSON.parse(localStorage.getItem('naidan:lsp:settings')!).experimental.featureFlags).toEqual({
      volume: futureVolume,
      weshTool: { status: 'disabled', params: {} },
    });
  });

  it('preserves the unreadable flag collection until a flag is edited', async () => {
    storeSettingsWithFlags({ featureFlags: null });
    await initializeSettings();

    await useSettings().updateExperimental({ updater: ({ experimental }) => ({ ...experimental, sidebarSendMessageReorder: 'move_sent_chat' }) });
    expect(JSON.parse(localStorage.getItem('naidan:lsp:settings')!).experimental.featureFlags).toBeNull();

    await useFeatureFlags().setFeatureEnabled({
      feature: 'weshTool',
      enabled: false,
      isCurrent: useSettings().captureExperimentalStorage(),
    });
    expect(JSON.parse(localStorage.getItem('naidan:lsp:settings')!).experimental.featureFlags).toEqual({
      volume: { status: 'enabled', compatibilityRiskAcknowledgedAt: 0, params: {} },
      weshTool: { status: 'disabled', params: {} },
    });
  });

  it('refreshes mounted flags when switching from Memory to durable Settings', async () => {
    localStorage.setItem('naidan:feature_flags', JSON.stringify({ volume: { status: 'disabled', params: {} } }));
    const { init, updateStorageType, settings } = useSettings();
    const { isFeatureEnabled } = useFeatureFlags();
    await init({ storageTypeOverride: 'memory', dataZipBase64: undefined, modelRefresh: 'deferred' });
    expect(isFeatureEnabled({ feature: 'volume' })).toBe(true);
    expect(settings.value.storageType).toBe('memory');

    await updateStorageType({ type: 'local' });

    expect(isFeatureEnabled({ feature: 'volume' })).toBe(false);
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
