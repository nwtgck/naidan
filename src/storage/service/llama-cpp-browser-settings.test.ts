import { beforeEach, describe, expect, it } from 'vitest';
import { toHostModelDirectoryId } from '@/01-models/ids';
import { DEFAULT_SETTINGS, type LlamaCppBrowserSettings, type Settings } from '@/01-models/types';
import { LocalStorageProvider } from './local-storage';

const settingsKey = `naidan:lsp:settings`;

describe('persisted llama.cpp browser destination preferences', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it.each<NonNullable<LlamaCppBrowserSettings['modelDownloadDestination']>>([
    { kind: 'opfs' },
    { kind: 'host', directoryId: toHostModelDirectoryId({ raw: 'lm-model-directory' }) },
  ])('preserves the selected destination and unrelated image settings after provider recreation: %j', async modelDownloadDestination => {
    const imageDirectoryId = toHostModelDirectoryId({ raw: 'image-model-directory' });
    const settings: Settings = {
      ...DEFAULT_SETTINGS,
      endpoint: { type: 'llama_cpp_browser' },
      storageType: 'local',
      experimental: {
        locale: 'ja',
        llamaCppBrowser: { modelDownloadDestination },
        browserImageGeneration: {
          modelDownloadDestination: { kind: 'host', directoryId: imageDirectoryId },
          width: 512,
          height: 768,
          debug: 'on',
        },
        hostModelDirectories: [
          { id: toHostModelDirectoryId({ raw: 'lm-model-directory' }), name: 'language models' },
          { id: imageDirectoryId, name: 'image models' },
        ],
      },
    };
    const provider = new LocalStorageProvider();

    await provider.saveSettings({ settings });
    const raw = localStorage.getItem(settingsKey);

    expect(raw).not.toBeNull();
    expect(JSON.parse(raw!).experimental.llamaCppBrowser).toStrictEqual({ modelDownloadDestination });

    const reopenedProvider = new LocalStorageProvider();
    const restored = await reopenedProvider.loadSettings();

    expect(restored).not.toBeNull();
    expect(restored?.experimental?.llamaCppBrowser).toStrictEqual({ modelDownloadDestination, multimodalInput: undefined, mtp: undefined, contextTokens: undefined, architectureOptimizations: undefined, memoryPolicy: undefined, visionBf16Storage: undefined, modelPlacement: undefined, maxResidentModels: undefined });
    expect(restored?.experimental?.browserImageGeneration).toMatchObject(settings.experimental!.browserImageGeneration!);
    expect(restored?.experimental?.hostModelDirectories).toStrictEqual(settings.experimental!.hostModelDirectories);
    expect(restored?.experimental?.locale).toBe('ja');

    await reopenedProvider.saveSettings({ settings: restored! });

    expect(localStorage.getItem(settingsKey)).toBe(raw);
  });
});

describe('persisted experimental chat capacity', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('round-trips the context target, Qwen4 optimization and model memory preferences without replacing other experimental fields', async () => {
    const settings: Settings = {
      ...DEFAULT_SETTINGS,
      endpoint: { type: 'llama_cpp_browser' },
      storageType: 'local',
      experimental: {
        locale: 'ja',
        llamaCppBrowser: { contextTokens: 131072, modelDownloadDestination: { kind: 'opfs' }, architectureOptimizations: { qwen4: 'disabled' }, memoryPolicy: 'speed-priority' },
        browserImageGeneration: { width: 768 },
      },
    };
    const provider = new LocalStorageProvider();
    await provider.saveSettings({ settings });
    const raw = localStorage.getItem(settingsKey)!;
    expect(JSON.parse(raw).experimental.llamaCppBrowser).toStrictEqual({ contextTokens: 131072, modelDownloadDestination: { kind: 'opfs' }, architectureOptimizations: { qwen4: 'disabled' }, memoryPolicy: 'speed-priority' });
    const reopened = new LocalStorageProvider();
    const restored = await reopened.loadSettings();
    expect(restored?.experimental?.llamaCppBrowser).toStrictEqual({ ...settings.experimental!.llamaCppBrowser, multimodalInput: undefined, mtp: undefined, visionBf16Storage: undefined, modelPlacement: undefined, maxResidentModels: undefined });
    expect(restored?.experimental?.locale).toBe('ja');
    expect(restored?.experimental?.browserImageGeneration?.width).toBe(768);
    await reopened.saveSettings({ settings: restored! });
    expect(localStorage.getItem(settingsKey)).toBe(raw);
  });
});

it('persists independent worker preferences and model placement through the normal settings record', async () => {
  using cleanup = {
    [Symbol.dispose]() {
      localStorage.removeItem(settingsKey);
    },
  };
  const provider = new LocalStorageProvider();
  const browserInferenceMemory = { gpuBytes: 16.5 * 2 ** 30, cpuBytes: 'unlimited' } as const;
  const browserInferenceWorkers = { llamaCppBrowser: 'shared', stableDiffusionCppBrowser: 'dedicated', speechCppBrowser: 'shared' } as const;
  await provider.saveSettings({
    settings: {
      ...DEFAULT_SETTINGS,
      endpoint: { type: 'llama_cpp_browser' },
      storageType: 'local',
      experimental: { browserInferenceWorkers, browserInferenceMemory, llamaCppBrowser: { modelPlacement: 'per_model' } },
    },
  });
  const raw = localStorage.getItem(settingsKey)!;
  expect(JSON.parse(raw).experimental).toStrictEqual({ browserInferenceWorkers, browserInferenceMemory, llamaCppBrowser: { modelPlacement: 'per_model' } });
  const reopened = new LocalStorageProvider();
  const restored = await reopened.loadSettings();
  expect(restored?.experimental?.browserInferenceMemory).toStrictEqual(browserInferenceMemory);
  expect(restored?.experimental?.browserInferenceWorkers).toStrictEqual(browserInferenceWorkers);
  expect(restored?.experimental?.llamaCppBrowser?.modelPlacement).toBe('per_model');
  await reopened.saveSettings({ settings: restored! });
  expect(localStorage.getItem(settingsKey)).toBe(raw);
  void cleanup;
});

it('leaves default inference preferences absent after rewriting an older settings record', async () => {
  using cleanup = {
    [Symbol.dispose]() {
      localStorage.removeItem(settingsKey);
    },
  };
  const provider = new LocalStorageProvider();
  await provider.saveSettings({
    settings: {
      ...DEFAULT_SETTINGS,
      endpoint: { type: 'llama_cpp_browser' },
      storageType: 'local',
      experimental: { locale: 'ja', llamaCppBrowser: { contextTokens: 8192 } },
    },
  });
  const reopened = new LocalStorageProvider();
  const restored = await reopened.loadSettings();
  if (!restored) {
    throw new Error('Expected persisted settings');
  }
  expect(restored.experimental?.browserInferenceWorkers).toBeUndefined();
  expect(restored.experimental?.browserInferenceMemory).toBeUndefined();
  expect(restored.experimental?.llamaCppBrowser?.modelPlacement).toBeUndefined();
  expect(restored.experimental?.llamaCppBrowser?.maxResidentModels).toBeUndefined();
  expect(restored.experimental?.llamaCppBrowser?.architectureOptimizations).toBeUndefined();
  expect(restored.experimental?.llamaCppBrowser?.memoryPolicy).toBeUndefined();
  await reopened.saveSettings({
    settings: { ...restored, experimental: { ...restored.experimental, debugPanelTab: 'engine_resources' } },
  });
  const raw = localStorage.getItem(settingsKey);
  if (raw === null) {
    throw new Error('Expected a rewritten settings record');
  }
  expect(JSON.parse(raw).experimental).toStrictEqual({ locale: 'ja', llamaCppBrowser: { contextTokens: 8192 }, debugPanelTab: 'engine_resources' });
  void cleanup;
});
