import { describe, expect, it } from 'vitest';
import { SettingsDtoSchema } from '@/00-format/00-dto/dto';
import { ExperimentalLlamaCppBrowserSettingsDtoSchema } from '@/00-format/00-dto/experimental.dto';
import { toHostModelDirectoryId } from '@/01-models/ids';
import { DEFAULT_SETTINGS, type LlamaCppBrowserSettings, type Settings } from '@/01-models/types';
import { settingsToDomain, settingsToDto } from './mappers';

const base: Settings = { ...DEFAULT_SETTINGS, endpoint: { type: 'openai', url: '' }, storageType: 'local' };

it('keeps an unknown MTP preference isolated from unrelated settings', () => {
  const parsed = SettingsDtoSchema.parse({
    ...settingsToDto({ domain: base }),
    experimental: { locale: 'ja', llamaCppBrowser: { mtp: { mode: 'future_mode' } } },
  });
  expect(parsed.experimental?.llamaCppBrowser).toBeUndefined();
  expect(parsed.experimental?.locale).toBe('ja');
});

describe('llama.cpp browser model download destination settings', () => {
  it('keeps legacy settings without the llama.cpp group readable and absent on disk', () => {
    const saved = settingsToDto({ domain: base });
    const read = settingsToDomain({ dto: SettingsDtoSchema.parse(JSON.parse(JSON.stringify(saved))) });

    expect(read.experimental?.llamaCppBrowser).toBeUndefined();
    expect(JSON.stringify(saved)).not.toContain('llamaCppBrowser');
  });

  it('materializes a missing nested destination as undefined without selecting a default', () => {
    expect(ExperimentalLlamaCppBrowserSettingsDtoSchema.parse({})).toStrictEqual({ modelDownloadDestination: undefined, contextTokens: undefined, architectureOptimizations: undefined, memoryPolicy: undefined, visionBf16Storage: undefined, modelPlacement: undefined, maxResidentModels: undefined, multimodalInput: undefined, mtp: undefined });
    const dto = SettingsDtoSchema.parse({ ...settingsToDto({ domain: base }), experimental: { llamaCppBrowser: {} } });
    const read = settingsToDomain({ dto });

    expect(read.experimental?.llamaCppBrowser).toStrictEqual({ modelDownloadDestination: undefined, contextTokens: undefined, architectureOptimizations: undefined, memoryPolicy: undefined, visionBf16Storage: undefined, modelPlacement: undefined, maxResidentModels: undefined, multimodalInput: undefined, mtp: undefined });
    expect(settingsToDto({ domain: read }).experimental?.llamaCppBrowser).toStrictEqual({ modelDownloadDestination: undefined, contextTokens: undefined, architectureOptimizations: undefined, memoryPolicy: undefined, visionBf16Storage: undefined, modelPlacement: undefined, maxResidentModels: undefined, multimodalInput: undefined, mtp: undefined });
  });

  it.each<LlamaCppBrowserSettings['modelDownloadDestination']>([
    { kind: 'opfs' },
    { kind: 'host', directoryId: toHostModelDirectoryId({ raw: 'linked-lm-models' }) },
    // An unresolved identifier is still a string; using the directory is a
    // separate operation and must not be inferred from successful DTO parsing.
    { kind: 'host', directoryId: toHostModelDirectoryId({ raw: '' }) },
  ])('roundtrips the explicit destination independently of image generation preferences: %j', modelDownloadDestination => {
    const imageDirectoryId = toHostModelDirectoryId({ raw: 'linked-image-models' });
    const saved = settingsToDto({
      domain: {
        ...base,
        experimental: {
          locale: 'ja',
          llamaCppBrowser: { modelDownloadDestination },
          browserImageGeneration: { modelDownloadDestination: { kind: 'host', directoryId: imageDirectoryId }, width: 512 },
          hostModelDirectories: [{ id: imageDirectoryId, name: 'image models' }],
        },
      },
    });
    const parsed = SettingsDtoSchema.parse(JSON.parse(JSON.stringify(saved)));
    const restored = settingsToDomain({ dto: parsed });

    expect(saved.experimental?.llamaCppBrowser).toStrictEqual({ modelDownloadDestination, contextTokens: undefined, architectureOptimizations: undefined, memoryPolicy: undefined, visionBf16Storage: undefined, modelPlacement: undefined, maxResidentModels: undefined, multimodalInput: undefined, mtp: undefined });
    expect(restored.experimental?.llamaCppBrowser).toStrictEqual({ modelDownloadDestination, contextTokens: undefined, architectureOptimizations: undefined, memoryPolicy: undefined, visionBf16Storage: undefined, modelPlacement: undefined, maxResidentModels: undefined, multimodalInput: undefined, mtp: undefined });
    expect(restored.experimental?.browserImageGeneration?.modelDownloadDestination).toStrictEqual({ kind: 'host', directoryId: imageDirectoryId });
    expect(restored.experimental?.browserImageGeneration?.width).toBe(512);
    expect(restored.experimental?.locale).toBe('ja');
    expect(settingsToDto({ domain: restored })).toStrictEqual(saved);
  });

  it('persists only the host registration ID even when the source has display or handle metadata', () => {
    const directoryId = toHostModelDirectoryId({ raw: 'stable-registration-id' });
    const destination = {
      kind: 'host' as const,
      directoryId,
      name: 'private folder display name',
      handle: { kind: 'directory', name: 'private folder handle' },
    };
    const saved = settingsToDto({ domain: { ...base, experimental: { llamaCppBrowser: { modelDownloadDestination: destination } } } });

    expect(saved.experimental?.llamaCppBrowser).toStrictEqual({
      modelDownloadDestination: { kind: 'host', directoryId: 'stable-registration-id' },
      contextTokens: undefined,
      architectureOptimizations: undefined,
      memoryPolicy: undefined,
      visionBf16Storage: undefined,
      modelPlacement: undefined,
      maxResidentModels: undefined,
      multimodalInput: undefined,
      mtp: undefined,
    });
    expect(JSON.stringify(saved)).not.toContain('private folder');
    expect(JSON.stringify(saved)).not.toContain('handle');
  });

  it('drops unrecognized nested metadata while keeping a valid registration ID', () => {
    const dto = SettingsDtoSchema.parse({
      ...settingsToDto({ domain: base }),
      experimental: {
        llamaCppBrowser: {
          modelDownloadDestination: { kind: 'host', directoryId: 'linked-models', name: 'models', handle: { kind: 'directory' } },
        },
      },
    });
    const read = settingsToDomain({ dto });

    expect(read.experimental?.llamaCppBrowser).toStrictEqual({
      modelDownloadDestination: { kind: 'host', directoryId: toHostModelDirectoryId({ raw: 'linked-models' }) },
      contextTokens: undefined,
      architectureOptimizations: undefined,
      memoryPolicy: undefined,
      visionBf16Storage: undefined,
      modelPlacement: undefined,
      maxResidentModels: undefined,
      multimodalInput: undefined,
      mtp: undefined,
    });
    expect(read.experimental?.unreadable).toBeUndefined();
  });

  it.each([
    null,
    [],
    'host',
    { modelDownloadDestination: null },
    { modelDownloadDestination: [] },
    { modelDownloadDestination: {} },
    { modelDownloadDestination: { kind: 'future_destination' } },
    { modelDownloadDestination: { kind: 'host' } },
    { modelDownloadDestination: { kind: 'host', directoryId: 42 } },
  ])('isolates an unreadable llama.cpp group without discarding unrelated settings: %j', invalid => {
    const dto = SettingsDtoSchema.parse({
      ...settingsToDto({ domain: base }),
      experimental: {
        locale: 'ja',
        llamaCppBrowser: invalid,
        browserImageGeneration: { modelDownloadDestination: { kind: 'opfs' }, width: 512 },
        hostModelDirectories: [{ id: 'linked-models', name: 'models' }],
      },
    });
    const restored = settingsToDomain({ dto });

    expect(restored.experimental?.llamaCppBrowser).toBeUndefined();
    expect(restored.experimental?.unreadable).toStrictEqual({ llamaCppBrowser: invalid });
    expect(restored.experimental?.locale).toBe('ja');
    expect(restored.experimental?.browserImageGeneration?.modelDownloadDestination).toStrictEqual({ kind: 'opfs' });
    expect(restored.experimental?.browserImageGeneration?.width).toBe(512);
    expect(restored.experimental?.hostModelDirectories).toStrictEqual([{ id: toHostModelDirectoryId({ raw: 'linked-models' }), name: 'models' }]);
  });
});

describe('experimental chat context persistence', () => {
  it.each([65536, 131072, 0, -1, 1.5])('roundtrips numeric target %s structurally, independently from runtime validation', contextTokens => {
    const saved = settingsToDto({ domain: { ...base, experimental: { llamaCppBrowser: { contextTokens, modelDownloadDestination: { kind: 'opfs' } }, locale: 'ja' } } });
    const restored = settingsToDomain({ dto: SettingsDtoSchema.parse(JSON.parse(JSON.stringify(saved))) });
    expect(restored.experimental?.llamaCppBrowser).toStrictEqual({ contextTokens, architectureOptimizations: undefined, memoryPolicy: undefined, visionBf16Storage: undefined, modelPlacement: undefined, maxResidentModels: undefined, multimodalInput: undefined, mtp: undefined, modelDownloadDestination: { kind: 'opfs' } });
    expect(restored.experimental?.locale).toBe('ja');
    expect(settingsToDto({ domain: restored })).toStrictEqual(saved);
  });

  it('isolates an unreadable context field without discarding unrelated preferences', () => {
    const invalid = { contextTokens: '65536', modelDownloadDestination: { kind: 'opfs' } };
    const restored = settingsToDomain({ dto: SettingsDtoSchema.parse({ ...settingsToDto({ domain: base }), experimental: { llamaCppBrowser: invalid, locale: 'ja' } }) });
    expect(restored.experimental?.llamaCppBrowser).toBeUndefined();
    expect(restored.experimental?.unreadable).toStrictEqual({ llamaCppBrowser: invalid });
    expect(restored.experimental?.locale).toBe('ja');
  });
});

describe('experimental resident model limit persistence', () => {
  it.each([undefined, 2, 4, 7, 'unlimited'] as const)('roundtrips %s across unrelated settings saves', maxResidentModels => {
    const experimental = { llamaCppBrowser: { maxResidentModels }, locale: 'ja' } as const;
    const stored = JSON.stringify(settingsToDto({ domain: { ...base, experimental } }));
    const restored = settingsToDomain({ dto: SettingsDtoSchema.parse(JSON.parse(stored)) });
    expect(restored.experimental?.llamaCppBrowser?.maxResidentModels).toBe(maxResidentModels);
    const savedAgain = settingsToDto({ domain: { ...restored, experimental: { ...restored.experimental, locale: 'en' } } });
    const reread = JSON.parse(JSON.stringify(savedAgain));
    expect(reread.experimental.llamaCppBrowser).toEqual(maxResidentModels === undefined ? {} : { maxResidentModels });
  });
});

it.each(['legacy-expand', 'retain-checked'] as const)('roundtrips the explicit BF16 vision preference %s without materializing defaults', visionBf16Storage => {
  const saved = settingsToDto({ domain: { ...base, experimental: { llamaCppBrowser: { visionBf16Storage } } } });
  expect(saved.experimental?.llamaCppBrowser?.visionBf16Storage).toBe(visionBf16Storage);
  const restored = settingsToDomain({ dto: SettingsDtoSchema.parse(JSON.parse(JSON.stringify(saved))) });
  expect(restored.experimental?.llamaCppBrowser?.visionBf16Storage).toBe(visionBf16Storage);
  expect(JSON.stringify(saved)).not.toContain('retain-only');
});

it.each([undefined, 'enabled', 'disabled'] as const)('roundtrips the optional Qwen4 preference %s without materializing a default', qwen4 => {
  const domain = { ...base, experimental: { llamaCppBrowser: { architectureOptimizations: { qwen4 }, contextTokens: 8192 }, locale: 'ja' as const } };
  const saved = settingsToDto({ domain });
  const restored = settingsToDomain({ dto: SettingsDtoSchema.parse(JSON.parse(JSON.stringify(saved))) });

  const disk = JSON.parse(JSON.stringify(settingsToDto({ domain: restored })));
  expect(disk.experimental.llamaCppBrowser.architectureOptimizations).toStrictEqual(qwen4 === undefined ? {} : { qwen4 });
  expect(restored.experimental?.llamaCppBrowser?.contextTokens).toBe(8192);
  expect(restored.experimental?.locale).toBe('ja');
});

it.each([undefined, 'memory-saving', 'balanced', 'speed-priority'] as const)('roundtrips the model memory preference %s', memoryPolicy => {
  const domain = { ...base, experimental: { llamaCppBrowser: { memoryPolicy, architectureOptimizations: { qwen4: 'disabled' } } } } as const;
  const disk = JSON.parse(JSON.stringify(settingsToDto({ domain })));
  expect(disk.experimental.llamaCppBrowser).toEqual({
    architectureOptimizations: { qwen4: 'disabled' },
    ...(memoryPolicy === undefined ? {} : { memoryPolicy }),
  });
  const restored = settingsToDomain({ dto: SettingsDtoSchema.parse(disk) });
  expect(restored.experimental?.llamaCppBrowser?.memoryPolicy).toBe(memoryPolicy);
});
