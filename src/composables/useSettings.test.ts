import { installSecretEqualityTester } from '@/utils/secret.test-support';
import { Secret } from '@/utils/secret';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { TEST_ONLY as endpointModelIdsTest } from '@/features/lm/endpoint-model-ids';
import { useSettings } from './useSettings';
import { DEFAULT_SETTINGS, EMPTY_LM_PARAMETERS, type Settings, type StorageType } from '@/01-models/types';
import { flushPromises } from '@vue/test-utils';
import {
  currentLocale,
  ensureStrings,
  registerStringBoundary,
  setLocale as setStringLocale,
  TEST_ONLY as stringRuntimeTest,
  type StringBoundaryModule,
} from '@/strings/runtime';
import { ensureAllStringsForTest } from '@/strings/utils.test-support';
import type { ChangeListener } from '@/storage/service/synchronizer';
import { getBrowserInferenceWorkerMode, getLlamaCppBrowserMaxResidentModelsPreference, getLlamaCppBrowserModelPlacementPreference } from '@/logic/browser-inference-worker-config';

installSecretEqualityTester();

const { mockAddErrorEvent, mockListModels, mockShowConfirm, mockImportFromBase64, mockPreloadFakeLmRuntime, mockScheduledIdleTasks } = vi.hoisted(() => ({
  mockAddErrorEvent: vi.fn(),
  mockListModels: vi.fn().mockResolvedValue(['model-1', 'model-2']),
  mockShowConfirm: vi.fn(),
  mockImportFromBase64: vi.fn().mockResolvedValue(undefined),
  mockPreloadFakeLmRuntime: vi.fn(),
  mockScheduledIdleTasks: [] as (() => Promise<void>)[],
}));


vi.mock('../utils/idle-task', () => ({
  scheduleIdleTask: ({ task }: { task: () => Promise<void> }) => {
    mockScheduledIdleTasks.push(task);
    return { cancel: vi.fn() };
  },
}));

async function runScheduledIdleTasks(): Promise<void> {
  const tasks = mockScheduledIdleTasks.splice(0);
  for (const task of tasks) {
    await task();
  }
}

vi.mock('../features/import-export/url-logic', () => ({
  urlImportExportLogic: {
    importFromBase64: mockImportFromBase64,
  },
}));

vi.mock('@/features/fake-lm', async (importOriginal) => ({
  ...(await importOriginal<typeof import('@/features/fake-lm')>()),
  preloadFakeLmRuntime: mockPreloadFakeLmRuntime,
}));

vi.mock('./useGlobalEvents', () => ({
  useGlobalEvents: () => ({
    addErrorEvent: mockAddErrorEvent,
    addInfoEvent: vi.fn(),
  }),
}));

vi.mock('./useConfirm', () => ({
  useConfirm: () => ({
    showConfirm: mockShowConfirm,
  }),
}));

// Mock storageService using vi.hoisted for the implementation
const mocks = vi.hoisted(() => ({
  init: vi.fn(),
  loadSettings: vi.fn(),
  updateSettings: vi.fn().mockImplementation(async ({ updater }) => {
    const current = await mocks.loadSettings();
    return await updater({ current: current });
  }),
  switchProvider: vi.fn(),
  getCurrentType: vi.fn().mockReturnValue('local'),
  captureSettingsStorage: () => () => true,
  loadHostModelDirectories: async () => [],
  changeListeners: new Set<ChangeListener>(),
  subscribeLocalModelPromotions: () => () => {},
  subscribeToChanges: vi.fn<({ listener }: { listener: ChangeListener }) => () => void>(({ listener }) => {
    mocks.changeListeners.add(listener);
    return () => mocks.changeListeners.delete(listener);
  }),
  notify: vi.fn(),
}));

vi.mock('../storage/service', () => ({
  storageService: mocks,
}));

async function synchronizeSettings({ event }: { event: Parameters<ChangeListener>[0]['event'] }): Promise<void> {
  for (const listener of mocks.changeListeners) {
    await listener({ event });
  }
}

vi.mock('../utils/opfs-detection', () => ({
  checkOPFSSupport: vi.fn().mockResolvedValue(true),
}));

vi.mock('../features/lm/openai', () => ({
  OpenAIProvider: class {
    constructor() {}

    listModelIds = mockListModels;
  },
}));

vi.mock('../features/lm/ollama', () => ({
  OllamaProvider: class {
    constructor() {}

    listModelIds = mockListModels;
  },
}));

describe('useSettings Initialization and Bootstrap', () => {
  const { TEST_ONLY: { __testOnlyReset } } = useSettings();

  beforeEach(async () => {
    vi.clearAllMocks();
    endpointModelIdsTest.reset();
    mocks.getCurrentType.mockReturnValue('local');
    mocks.init.mockImplementation(async ({ type }: { type: StorageType }) => {
      mocks.getCurrentType.mockReturnValue(type);
    });
    mockScheduledIdleTasks.length = 0;
    mockListModels.mockReset();
    mockListModels.mockResolvedValue(['model-1', 'model-2']);
    localStorage.clear();
    __testOnlyReset();
    mocks.loadSettings.mockResolvedValue(null);
    await setStringLocale({ locale: 'en' });
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('does not let a draft connection overwrite or supersede the saved connection model list', async () => {
    const api = useSettings();
    const endpoint = { type: 'openai', url: 'https://saved.invalid/v1' } as const;
    api.TEST_ONLY.__testOnlySetSettings({ newSettings: { ...DEFAULT_SETTINGS, storageType: 'local', endpoint } });
    const pending = Promise.withResolvers<string[]>();
    mockListModels.mockReturnValueOnce(pending.promise).mockResolvedValueOnce(['draft']);
    const saved = api.fetchModelIds({});
    await vi.waitFor(() => expect(mockListModels).toHaveBeenCalledOnce());
    await expect(api.fetchModelIds({ overrides: { type: 'ollama', url: 'https://draft.invalid' } })).resolves.toEqual(['draft']);
    expect(api.availableModelIds.value).toEqual([]);
    pending.resolve(['saved']);
    await expect(saved).resolves.toEqual(['saved']);
    expect(api.availableModelIds.value).toEqual(['saved']);
  });

  it('merges global reasoning into the latest persisted parameters without fetching models', async () => {
    const { settings, updateGlobalReasoningEffort, TEST_ONLY } = useSettings();
    const initial: Settings = { ...DEFAULT_SETTINGS, endpoint: { type: 'openai', url: '' }, storageType: 'local', lmParameters: { ...EMPTY_LM_PARAMETERS, temperature: 0.3 } };
    TEST_ONLY.__testOnlySetSettings({ newSettings: initial });
    mocks.loadSettings.mockResolvedValue({ ...initial, lmParameters: { ...EMPTY_LM_PARAMETERS, temperature: 0.8, maxCompletionTokens: 123 } });
    await updateGlobalReasoningEffort({ effort: 'high' });
    const updater = mocks.updateSettings.mock.calls.at(-1)![0].updater;
    const saved = await updater({ current: await mocks.loadSettings() });
    expect(saved.lmParameters).toMatchObject({ temperature: 0.8, maxCompletionTokens: 123, reasoning: { effort: 'high' } });
    expect(settings.value.lmParameters).toMatchObject({ temperature: 0.3, reasoning: { effort: 'high' } });
    expect(mockListModels).not.toHaveBeenCalled();
    await updateGlobalReasoningEffort({ effort: undefined });
    expect(settings.value.lmParameters?.reasoning.effort).toBeUndefined();
  });

  it('does not publish failed global reasoning saves and can retry them', async () => {
    const { settings, updateGlobalReasoningEffort, TEST_ONLY } = useSettings();
    TEST_ONLY.__testOnlySetSettings({ newSettings: { ...DEFAULT_SETTINGS, endpoint: { type: 'openai', url: '' }, storageType: 'local', lmParameters: { ...EMPTY_LM_PARAMETERS, reasoning: { effort: 'low' } } } });
    mocks.updateSettings.mockRejectedValueOnce(new Error('Write failed'));
    await expect(updateGlobalReasoningEffort({ effort: 'high' })).rejects.toThrow('Write failed');
    expect(settings.value.lmParameters?.reasoning.effort).toBe('low');
    await updateGlobalReasoningEffort({ effort: 'high' });
    expect(settings.value.lmParameters?.reasoning.effort).toBe('high');
  });

  it('preserves another parameter edited while a reasoning save is pending', async () => {
    const { settings, updateGlobalReasoningEffort, TEST_ONLY } = useSettings();
    TEST_ONLY.__testOnlySetSettings({ newSettings: { ...DEFAULT_SETTINGS, endpoint: { type: 'openai', url: '' }, storageType: 'local', lmParameters: { ...EMPTY_LM_PARAMETERS, temperature: 0.2 } } });
    const completed = Promise.withResolvers<void>();
    mocks.updateSettings.mockImplementationOnce(async ({ updater }) => {
      await updater({ current: { ...settings.value, lmParameters: { ...EMPTY_LM_PARAMETERS, temperature: 0.8 } } });
      await completed.promise;
    });
    const saving = updateGlobalReasoningEffort({ effort: 'high' });
    TEST_ONLY.__testOnlySetSettings({ newSettings: { ...settings.value, lmParameters: { ...EMPTY_LM_PARAMETERS, temperature: 0.9 } } });
    completed.resolve();
    await saving;
    expect(settings.value.lmParameters).toMatchObject({ temperature: 0.9, reasoning: { effort: 'high' } });
  });

  it('republishes the editor storage boundary after migration removes the saved Settings record', async () => {
    const { init, settings } = useSettings();
    await init({ storageTypeOverride: undefined, dataZipBase64: undefined, modelRefresh: 'background' });
    const previous = settings.value;
    mocks.loadSettings.mockResolvedValue(null);
    await synchronizeSettings({ event: { type: 'settings', timestamp: 1 } });
    expect(settings.value).toBe(previous);
    await synchronizeSettings({ event: { type: 'migration', timestamp: 2 } });
    expect(settings.value).not.toBe(previous);
    expect(settings.value).toEqual(previous);
    expect(mocks.updateSettings).not.toHaveBeenCalled();
  });

  it.each([
    { supported: true, defaultMode: 'shared', savedMode: 'dedicated' },
    { supported: false, defaultMode: 'dedicated', savedMode: 'shared' },
  ] as const)('publishes saved and cross-tab worker preferences and returns to $defaultMode for empty storage', async ({ supported, defaultMode, savedMode }) => {
    vi.stubGlobal('SharedWorker', supported ? class {} : undefined);
    const { init, settings } = useSettings();
    const saved = {
      ...DEFAULT_SETTINGS,
      endpoint: { type: 'llama_cpp_browser' },
      storageType: 'local',
      experimental: { browserInferenceWorkers: { llamaCppBrowser: savedMode }, llamaCppBrowser: { modelPlacement: 'per_model', contextTokens: 8192, maxResidentModels: 'unlimited' }, debugPanelTab: 'engine_resources' },
    } satisfies Settings;
    expect(getBrowserInferenceWorkerMode({ engine: 'llamaCppBrowser' })).toBe(defaultMode);
    mocks.loadSettings.mockResolvedValue(saved);
    await init({ storageTypeOverride: undefined, dataZipBase64: undefined, modelRefresh: 'deferred' });
    expect(getBrowserInferenceWorkerMode({ engine: 'llamaCppBrowser' })).toBe(savedMode);
    expect(getLlamaCppBrowserModelPlacementPreference()).toBe('per_model');
    expect(getLlamaCppBrowserMaxResidentModelsPreference()).toBe('unlimited');
    expect(settings.value.experimental?.debugPanelTab).toBe('engine_resources');
    mocks.loadSettings.mockResolvedValue({ ...saved, experimental: { ...saved.experimental, browserInferenceWorkers: { speechCppBrowser: savedMode }, llamaCppBrowser: { ...saved.experimental.llamaCppBrowser, maxResidentModels: 4 } } });
    await synchronizeSettings({ event: { type: 'settings', timestamp: 1 } });
    expect(getBrowserInferenceWorkerMode({ engine: 'llamaCppBrowser' })).toBe(defaultMode);
    expect(getBrowserInferenceWorkerMode({ engine: 'speechCppBrowser' })).toBe(savedMode);
    expect(getLlamaCppBrowserMaxResidentModelsPreference()).toBe(4);
    mocks.loadSettings.mockResolvedValue(null);
    await synchronizeSettings({ event: { type: 'migration', timestamp: 2 } });
    expect(getBrowserInferenceWorkerMode({ engine: 'speechCppBrowser' })).toBe(defaultMode);
    expect(getLlamaCppBrowserModelPlacementPreference()).toBeUndefined();
    expect(getLlamaCppBrowserMaxResidentModelsPreference()).toBeUndefined();
    expect(settings.value.experimental?.debugPanelTab).toBeUndefined();
    expect(settings.value.experimental?.llamaCppBrowser?.contextTokens).toBe(8192);
    expect(mocks.updateSettings).not.toHaveBeenCalled();
  });

  it('uses thinking off only when no settings have been saved, without persisting a migration', async () => {
    mocks.loadSettings.mockResolvedValue(null);
    const { init, settings } = useSettings();
    await init({ storageTypeOverride: undefined, dataZipBase64: undefined, modelRefresh: 'background' });
    expect(settings.value.titleGeneration).toMatchObject({ lmParameters: { reasoning: { effort: 'none' } } });
    expect(mocks.updateSettings).not.toHaveBeenCalled();
  });

  it.each([undefined, 'none', 'low', 'medium', 'high'] as const)('loads saved title reasoning %s verbatim without a migration', async effort => {
    const saved: Settings = {
      ...DEFAULT_SETTINGS,
      storageType: 'local',
      endpoint: { type: 'openai', url: '' },
      titleGeneration: { endpoint: 'same_scope', model: 'same_scope', lmParameters: { ...EMPTY_LM_PARAMETERS, reasoning: { effort } } },
    };
    mocks.loadSettings.mockResolvedValue(saved);
    const { init, settings } = useSettings();
    await init({ storageTypeOverride: undefined, dataZipBase64: undefined, modelRefresh: 'background' });
    expect(settings.value.titleGeneration).toEqual(saved.titleGeneration);
    expect(mocks.updateSettings).not.toHaveBeenCalled();
  });

  it('does not schedule provider prefetch before settings initialization completes', async () => {
    expect(mockScheduledIdleTasks).toHaveLength(0);

    const { init } = useSettings();
    await init({ storageTypeOverride: undefined, dataZipBase64: undefined, modelRefresh: 'background' });
    await flushPromises();

    expect(mockScheduledIdleTasks).toHaveLength(1);
  });

  it.each([
    ['ja-JP', 'ja'],
    ['zh', 'zh-Hans'],
    ['zh-CN', 'zh-Hans'],
    ['pt-BR', 'pt-BR'],
  ] as const)(
    'uses browser locale %s as %s without persisting it during initialization',
    async (browserLocale, expectedLocale) => {
      vi.stubGlobal('navigator', { language: browserLocale });
      localStorage.setItem('naidan:storage_type', 'local');

      const { init, settings } = useSettings();
      await init({ storageTypeOverride: undefined, dataZipBase64: undefined, modelRefresh: 'background' });

      expect(currentLocale.value).toBe(expectedLocale);
      expect(settings.value.experimental?.locale).toBeUndefined();
      expect(mocks.updateSettings).not.toHaveBeenCalled();
    },
  );

  it.each(['ja', 'zh-Hans', 'pt-BR'] as const)(
    'persists explicitly selected locale %s in experimental settings',
    async (locale) => {
      const current = {
        ...DEFAULT_SETTINGS,
        endpoint: { type: 'openai' as const, url: '' },
        storageType: 'local' as const,
        experimental: {
          fakeLm: 'disabled' as const,
        },
      };
      mocks.loadSettings.mockResolvedValue(current);
      const { setLocale, settings, TEST_ONLY: { __testOnlySetSettings } } = useSettings();
      __testOnlySetSettings({ newSettings: current });

      await setLocale({ locale });

      expect(settings.value.experimental).toEqual({
        fakeLm: 'disabled',
        locale,
      });
      expect(currentLocale.value).toBe(locale);
    },
  );

  it('applies overlapping explicit locale changes in request order', async () => {
    const current = {
      ...DEFAULT_SETTINGS,
      endpoint: { type: 'openai' as const, url: '' },
      storageType: 'local' as const,
      experimental: {
        fakeLm: 'disabled' as const,
      },
    };
    mocks.loadSettings.mockResolvedValue(current);
    const { setLocale, settings, TEST_ONLY: { __testOnlySetSettings } } = useSettings();
    __testOnlySetSettings({ newSettings: current });

    let resolveJapaneseModule: ((module: StringBoundaryModule) => void) | undefined;
    const japaneseModule = new Promise<StringBoundaryModule>((resolve) => {
      resolveJapaneseModule = resolve;
    });
    const japaneseLoader = vi.fn(async () => japaneseModule);
    registerStringBoundary({
      boundaryId: 'language-selector',
      keys: ['Test__locale_change_queue'],
      loaders: {
        en: async () => ({
          Test__locale_change_queue: () => 'Language',
        }),
        ja: japaneseLoader,
        'zh-Hans': async () => ({ Test__locale_change_queue: () => 'Language' }),
        'pt-BR': async () => ({ Test__locale_change_queue: () => 'Language' }),
        es: async () => ({ Test__locale_change_queue: () => 'Language' }),
        ko: async () => ({ Test__locale_change_queue: () => 'Language' }),
        de: async () => ({ Test__locale_change_queue: () => 'Language' }),
      },
    });

    const firstChange = setLocale({ locale: 'ja' });
    await vi.waitFor(() => {
      expect(japaneseLoader).toHaveBeenCalledOnce();
    });
    const secondChange = setLocale({ locale: 'en' });

    resolveJapaneseModule?.({
      Test__locale_change_queue: () => '言語',
    });
    await Promise.all([firstChange, secondChange]);

    expect(currentLocale.value).toBe('en');
    expect(settings.value.experimental?.locale).toBe('en');
  });

  it('keeps the current locale unchanged when persistence fails', async () => {
    const current = {
      ...DEFAULT_SETTINGS,
      endpoint: { type: 'openai' as const, url: '' },
      storageType: 'local' as const,
      experimental: {
        fakeLm: 'disabled' as const,
      },
    };
    mocks.loadSettings.mockResolvedValue(current);
    mocks.updateSettings.mockRejectedValueOnce(new Error('Failed to persist settings'));
    const { setLocale, settings, TEST_ONLY: { __testOnlySetSettings } } = useSettings();
    __testOnlySetSettings({ newSettings: current });

    await expect(setLocale({ locale: 'ja' })).rejects.toThrow('Failed to persist settings');

    expect(currentLocale.value).toBe('en');
    expect(settings.value.experimental?.locale).toBeUndefined();
  });

  it('should initialize StorageService with correct type from bootstrap key', async () => {
    localStorage.setItem('naidan:storage_type', 'opfs');
    const { init } = useSettings();
    await init({ storageTypeOverride: undefined, dataZipBase64: undefined, modelRefresh: 'background' });
    expect(mocks.init).toHaveBeenCalledWith({ type: 'opfs' });
  });

  it('should determine, persist and pass opfs to StorageService if bootstrap key is missing (new user)', async () => {
    localStorage.removeItem('naidan:storage_type');

    const { init } = useSettings();
    await init({ storageTypeOverride: undefined, dataZipBase64: undefined, modelRefresh: 'background' });

    expect(mocks.init).toHaveBeenCalledWith({ type: 'opfs' });
    expect(localStorage.getItem('naidan:storage_type')).toBe('opfs');
  });

  it('should sync settings.value.storageType with detected bootstrapType during init', async () => {
    localStorage.removeItem('naidan:storage_type');
    localStorage.clear();

    const { init, settings } = useSettings();
    // Before init it is local
    expect(settings.value.storageType).toBe('local');

    await init({ storageTypeOverride: undefined, dataZipBase64: undefined, modelRefresh: 'background' });

    // After init, it should have been updated to 'opfs' (from detection)
    expect(settings.value.storageType).toBe('opfs');
  });

  it('should preserve detected storageType when saving settings (onboarding simulation)', async () => {
    localStorage.removeItem('naidan:storage_type');
    localStorage.clear();

    const { init, save, settings } = useSettings();
    await init({ storageTypeOverride: undefined, dataZipBase64: undefined, modelRefresh: 'background' }); // This detects 'opfs' and sets settings.value.storageType = 'opfs'

    // The simulated onboarding form includes the detected storage type along with the connection.
    await save({
      patch: {
        ...JSON.parse(JSON.stringify(settings.value)),
        endpoint: { type: 'ollama', url: 'http://new-endpoint' },
      },
      modelRefresh: 'await',
    });

    expect(settings.value.storageType).toBe('opfs');
    expect(mocks.updateSettings).toHaveBeenCalled();
    // Verify the result of the updater (which we know in this test)
    const updater = mocks.updateSettings.mock.calls[0]![0].updater;
    const updated = await updater({ current: settings.value });
    expect(updated).toEqual(expect.objectContaining({
      storageType: 'opfs',
      endpoint: { type: 'ollama', url: 'http://new-endpoint' },
    }));
  });

  it('rejects an explicit undefined global endpoint without mutating or persisting settings', async () => {
    const { save, settings } = useSettings();
    const previousEndpoint = settings.value.endpoint;

    await expect(save({
      patch: { endpoint: undefined },
      modelRefresh: 'await',
    })).rejects.toThrow('Global settings endpoint cannot be undefined');

    expect(settings.value.endpoint).toBe(previousEndpoint);
    expect(mocks.updateSettings).not.toHaveBeenCalled();
  });

  it('refreshes models when only HTTP headers change', async () => {
    const current = {
      ...DEFAULT_SETTINGS,
      endpoint: {
        type: 'openai' as const,
        url: 'http://example.test/v1',
        httpHeaders: [['Authorization', Secret.from({ value: 'Bearer old' })]] as [name: string, value: Secret<string>][],
      },
      storageType: 'local' as const,
    };
    const { save, TEST_ONLY: { __testOnlySetSettings } } = useSettings();
    __testOnlySetSettings({ newSettings: current });
    mockListModels.mockClear();

    await save({
      patch: {
        endpoint: {
          type: 'openai',
          url: 'http://example.test/v1',
          httpHeaders: [['Authorization', Secret.from({ value: 'Bearer new' })]],
        },
      },
      modelRefresh: 'await',
    });

    expect(mockListModels).toHaveBeenCalledTimes(1);
  });

  it('updates one experimental field against the latest persisted settings', async () => {
    const local = {
      ...DEFAULT_SETTINGS,
      endpoint: { type: 'openai' as const, url: '' },
      storageType: 'local' as const,
      experimental: {
        toolConfigPersistence: 'enabled' as const,
      },
    };
    const persisted = {
      ...local,
      experimental: {
        ...local.experimental,
        fakeLm: 'enabled' as const,
      },
    };
    mocks.loadSettings.mockResolvedValue(persisted);
    const { updateExperimental, settings, TEST_ONLY: { __testOnlySetSettings } } = useSettings();
    __testOnlySetSettings({ newSettings: local });

    await updateExperimental({
      updater: ({ experimental }) => ({
        ...experimental,
        toolConfigs: [{ key: 'builtin.calculator', status: 'enabled' }],
      }),
    });

    expect(settings.value.experimental).toEqual({
      toolConfigPersistence: 'enabled',
      fakeLm: 'enabled',
      toolConfigs: [{ key: 'builtin.calculator', status: 'enabled' }],
    });
  });

  it('persists fake LM mode without overwriting other experimental settings', async () => {
    const current = {
      ...DEFAULT_SETTINGS,
      endpoint: { type: 'openai' as const, url: '' },
      storageType: 'local' as const,
      experimental: {
        toolConfigPersistence: 'enabled' as const,
        sidebarSendMessageReorder: 'move_sent_chat' as const,
        fakeLm: 'disabled' as const,
      },
    };
    mocks.loadSettings.mockResolvedValue(current);
    const { setFakeLmDebugModeStatus, settings, TEST_ONLY: { __testOnlySetSettings } } = useSettings();
    __testOnlySetSettings({ newSettings: current });

    await setFakeLmDebugModeStatus({ status: 'enabled' });

    expect(settings.value.experimental).toEqual({
      toolConfigPersistence: 'enabled',
      sidebarSendMessageReorder: 'move_sent_chat',
      fakeLm: 'enabled',
    });
    const updater = mocks.updateSettings.mock.calls[0]![0].updater;
    const updated = await updater({ current });
    expect(updated).toEqual(expect.objectContaining({
      experimental: {
        toolConfigPersistence: 'enabled',
        sidebarSendMessageReorder: 'move_sent_chat',
        fakeLm: 'enabled',
      },
    }));
    await runScheduledIdleTasks();
    expect(mockPreloadFakeLmRuntime).toHaveBeenCalledOnce();
  });

  it('preloads fake LM language data when persisted mode is enabled during initialization', async () => {
    localStorage.setItem('naidan:storage_type', 'local');
    mocks.loadSettings.mockResolvedValue({
      ...DEFAULT_SETTINGS,
      endpoint: { type: 'openai', url: '' },
      storageType: 'local',
      experimental: {
        fakeLm: 'enabled',
      },
    });

    const { init } = useSettings();
    await init({ storageTypeOverride: undefined, dataZipBase64: undefined, modelRefresh: 'background' });

    await runScheduledIdleTasks();
    expect(mockPreloadFakeLmRuntime).toHaveBeenCalledOnce();
  });

  it('should report error and fallback if invalid storage type is in localStorage', async () => {
    await ensureAllStringsForTest({ locale: 'en' });
    const consoleSpy = vi.spyOn(console, 'warn').mockImplementation(() => {});
    localStorage.setItem('naidan:storage_type', 'invalid-type');

    const { init } = useSettings();
    await init({ storageTypeOverride: undefined, dataZipBase64: undefined, modelRefresh: 'background' });

    expect(consoleSpy).toHaveBeenCalled();
    expect(mockAddErrorEvent).toHaveBeenCalledWith(expect.objectContaining({
      source: 'SettingsService',
      message: expect.stringContaining('Invalid storage type'),
    }));
    // Should fallback to detection (opfs in this mock environment)
    expect(mocks.init).toHaveBeenCalledWith({ type: 'opfs' });

    consoleSpy.mockRestore();
  });

  describe('Storage Type Query Parameter', () => {
    it('should use storage-type from override if not already initialized', async () => {
      localStorage.removeItem('naidan:storage_type');

      const { init } = useSettings();
      await init({ storageTypeOverride: 'memory', dataZipBase64: undefined, modelRefresh: 'background' });

      expect(mocks.init).toHaveBeenCalledWith({ type: 'memory' });
      expect(localStorage.getItem('naidan:storage_type')).toBe('memory');
    });

    it('should ignore storage-type from override if already initialized and show confirm', async () => {
      await ensureAllStringsForTest({ locale: 'en' });
      localStorage.setItem('naidan:storage_type', 'local');

      const { init } = useSettings();
      await init({ storageTypeOverride: 'memory', dataZipBase64: undefined, modelRefresh: 'background' });

      expect(mocks.init).toHaveBeenCalledWith({ type: 'local' });
      expect(localStorage.getItem('naidan:storage_type')).toBe('local');
      expect(mockShowConfirm).toHaveBeenCalledWith(expect.objectContaining({
        title: 'Storage Already Initialized',
      }));
    });

    it('should NOT show confirm if storage-type from override matches already initialized type', async () => {
      localStorage.setItem('naidan:storage_type', 'local');

      const { init } = useSettings();
      await init({ storageTypeOverride: 'local', dataZipBase64: undefined, modelRefresh: 'background' });

      expect(mocks.init).toHaveBeenCalledWith({ type: 'local' });
      expect(mockShowConfirm).not.toHaveBeenCalled();
    });

    it('should ignore invalid storage-type from override', async () => {
      localStorage.removeItem('naidan:storage_type');

      const { init } = useSettings();
      await init({ storageTypeOverride: 'invalid', dataZipBase64: undefined, modelRefresh: 'background' });

      // Should fallback to detection (opfs in this mock environment)
      expect(mocks.init).toHaveBeenCalledWith({ type: 'opfs' });
      expect(localStorage.getItem('naidan:storage_type')).toBe('opfs');
    });

    it('should successfully initialize with "memory" when provided as a string override (simulating router query param)', async () => {
      // This mimics the flow in main.ts:
      // const storageTypeOverride = router.currentRoute.value.query['storage-type'];
      // await settingsStore.init({ storageTypeOverride });

      localStorage.removeItem('naidan:storage_type');
      const { init } = useSettings();

      await init({ storageTypeOverride: 'memory', dataZipBase64: undefined, modelRefresh: 'background' });

      expect(mocks.init).toHaveBeenCalledWith({ type: 'memory' });
      expect(localStorage.getItem('naidan:storage_type')).toBe('memory');
    });

    it('should import data from dataZipBase64 during init', async () => {
      await ensureAllStringsForTest({ locale: 'en' });
      const { init } = useSettings();
      await init({ storageTypeOverride: undefined, dataZipBase64: 'mock-base64-data', modelRefresh: 'background' });

      expect(mockImportFromBase64).toHaveBeenCalledWith({ zipBase64: 'mock-base64-data' });
    });

    it('waits for the saved locale before startup notices and ZIP errors are translated', async () => {
      await ensureAllStringsForTest({ locale: 'en' });
      await setStringLocale({ locale: 'zh-Hans' });
      stringRuntimeTest.holdInitialLocale();
      const persisted: Settings = {
        ...DEFAULT_SETTINGS,
        storageType: 'local',
        endpoint: { type: 'openai', url: '' },
        experimental: { ...DEFAULT_SETTINGS.experimental, locale: 'en' },
      };
      const read = Promise.withResolvers<Settings>();
      mocks.loadSettings.mockReturnValueOnce(read.promise).mockResolvedValue(persisted);
      localStorage.setItem('naidan:storage_type', 'local');
      let importLocale: string | undefined;
      let translated: string | undefined;
      const zipFailure = new Error('Invalid ZIP fixture');
      mockImportFromBase64.mockImplementationOnce(async () => {
        importLocale = currentLocale.value;
        translated = await ensureStrings.useSettings__ok();
        throw zipFailure;
      });
      const { init } = useSettings();
      const initialization = init({ storageTypeOverride: 'memory', dataZipBase64: 'bad-zip', modelRefresh: 'deferred' });
      await flushPromises();
      expect(mockShowConfirm).not.toHaveBeenCalled();
      expect(mockImportFromBase64).not.toHaveBeenCalled();
      read.resolve(persisted);
      await initialization;

      expect(importLocale).toBe('en');
      expect(translated).toBe('OK');
      expect(mockShowConfirm).toHaveBeenCalledOnce();
      expect(mockAddErrorEvent).toHaveBeenCalledWith(expect.objectContaining({ details: zipFailure }));
    });
  });

  it('should set isOnboardingDismissed to true if endpointUrl AND defaultModelId are present in loaded settings', async () => {
    // Setup mock to return settings WITH endpointUrl and defaultModelId
    mocks.loadSettings.mockResolvedValue({
      ...DEFAULT_SETTINGS,
      storageType: 'local',
      endpoint: { type: 'openai', url: 'http://localhost:11434' },
      defaultModelId: 'gpt-3.5',
    });

    // Act
    const { init, isOnboardingDismissed, settings } = useSettings();
    await init({ storageTypeOverride: undefined, dataZipBase64: undefined, modelRefresh: 'background' });

    // Assert
    expect(isOnboardingDismissed.value).toBe(true);
    expect(settings.value.endpoint).toEqual({
      type: 'openai',
      url: 'http://localhost:11434',
    });
  });

  it('requires a persisted model ID for a browser-provided endpoint', async () => {
    mocks.loadSettings.mockResolvedValue({
      ...DEFAULT_SETTINGS,
      storageType: 'local',
      endpoint: { type: 'browser_provided_lm' },
      defaultModelId: undefined,
    });

    const { init, isOnboardingDismissed } = useSettings();
    await init({ storageTypeOverride: undefined, dataZipBase64: undefined, modelRefresh: 'background' });

    expect(isOnboardingDismissed.value).toBe(false);
  });

  it('should not show onboarding for a persisted unsupported experimental endpoint', async () => {
    mocks.loadSettings.mockResolvedValue({
      ...DEFAULT_SETTINGS,
      storageType: 'local',
      endpoint: {
        type: 'unsupported_experimental_endpoint',
        persistedType: 'prompt_api',
      },
      defaultModelId: undefined,
    });

    const { init, isOnboardingDismissed } = useSettings();
    await init({ storageTypeOverride: undefined, dataZipBase64: undefined, modelRefresh: 'background' });

    expect(isOnboardingDismissed.value).toBe(true);
  });

  it('should NOT set isOnboardingDismissed to true if endpointUrl is present but defaultModelId is missing', async () => {
    mocks.loadSettings.mockResolvedValue({
      ...DEFAULT_SETTINGS,
      storageType: 'local',
      endpoint: { type: 'openai', url: 'http://localhost:11434' },
      defaultModelId: undefined,
    });

    const { init, isOnboardingDismissed } = useSettings();
    await init({ storageTypeOverride: undefined, dataZipBase64: undefined, modelRefresh: 'background' });

    expect(isOnboardingDismissed.value).toBe(false);
  });

  it('should NOT set isOnboardingDismissed to true if endpointUrl is missing', async () => {
    // Setup mock to return settings WITHOUT endpointUrl
    mocks.loadSettings.mockResolvedValue({
      ...DEFAULT_SETTINGS,
      endpoint: { type: 'openai', url: '' },
    });

    // Act
    const { init, isOnboardingDismissed } = useSettings();
    await init({ storageTypeOverride: undefined, dataZipBase64: undefined, modelRefresh: 'background' });

    // Assert
    expect(isOnboardingDismissed.value).toBe(false);
  });

  it('starts with llama.cpp browser and keeps onboarding available for a new user choosing a model', async () => {
    // Setup mock to return null
    mocks.loadSettings.mockResolvedValue(null);

    // Act
    const { init, settings, isOnboardingDismissed } = useSettings();
    await init({ storageTypeOverride: undefined, dataZipBase64: undefined, modelRefresh: 'deferred' });

    // Assert
    expect(isOnboardingDismissed.value).toBe(false);
    expect(settings.value.endpoint).toEqual({ type: 'llama_cpp_browser' });
    expect(settings.value.defaultModelId).toBeUndefined();
    expect(mocks.updateSettings).not.toHaveBeenCalled();
  });

  it('should handle parallel init calls correctly using the promise guard', async () => {
    let resolveStorageInit: (value: void | PromiseLike<void>) => void;
    const storageInitPromise = new Promise<void>((resolve) => {
      resolveStorageInit = resolve;
    });

    // Make storageService.init hang until we manually resolve it
    mocks.init.mockReturnValue(storageInitPromise);

    const { init, initialized } = useSettings();

    // Trigger multiple calls in parallel
    const p1 = init({ storageTypeOverride: undefined, dataZipBase64: undefined, modelRefresh: 'background' });
    const p2 = init({ storageTypeOverride: undefined, dataZipBase64: undefined, modelRefresh: 'background' });
    const p3 = init({ storageTypeOverride: undefined, dataZipBase64: undefined, modelRefresh: 'background' });

    // Wait for microtasks (like checkOPFSSupport) to settle
    await flushPromises();

    // Verify storageService.init was only called once despite multiple calls to init()
    expect(mocks.init).toHaveBeenCalledTimes(1);
    expect(localStorage.getItem('naidan:storage_type')).toBeNull();

    // Resolve the first call
    resolveStorageInit!();

    await Promise.all([p1, p2, p3]);

    expect(initialized.value).toBe(true);
  });

  it('does not persist a requested provider when startup fails', async () => {
    mocks.init.mockRejectedValueOnce(new Error('Provider could not open'));
    const { init, settings } = useSettings();

    await expect(init({ storageTypeOverride: 'memory', dataZipBase64: undefined, modelRefresh: 'deferred' })).rejects.toThrow('Provider could not open');

    expect(localStorage.getItem('naidan:storage_type')).toBeNull();
    expect(settings.value.storageType).toBe('local');
  });

  describe('fetchModelIds', () => {
    it('should use saved settings when no overrides are provided', async () => {
      mocks.loadSettings.mockResolvedValue({
        ...DEFAULT_SETTINGS,
        storageType: 'local',
        endpoint: { type: 'openai', url: 'http://saved-url' },
      });

      const { init, fetchModelIds } = useSettings();
      await init({ storageTypeOverride: undefined, dataZipBase64: undefined, modelRefresh: 'background' });
      mockListModels.mockClear();

      await fetchModelIds({});

      expect(mockListModels).toHaveBeenCalledWith({ signal: expect.any(AbortSignal) });
    });

    it('should use provided overrides instead of saved settings', async () => {
      mocks.loadSettings.mockResolvedValue({
        ...DEFAULT_SETTINGS,
        storageType: 'local',
        endpoint: { type: 'openai', url: 'http://saved-url' },
      });

      const { init, fetchModelIds } = useSettings();
      await init({ storageTypeOverride: undefined, dataZipBase64: undefined, modelRefresh: 'background' });
      await vi.waitFor(() => {
        expect(mockListModels).toHaveBeenCalledOnce();
      });
      mockListModels.mockClear();

      await fetchModelIds({
        overrides: {
          url: 'http://override-url',
          type: 'ollama',
          httpHeaders: [['X-Test', Secret.from({ value: 'true' })]],
        },
      });

      expect(mockListModels).toHaveBeenCalledWith({ signal: expect.any(AbortSignal) });
      expect(mockListModels).toHaveBeenCalledTimes(1);
    });

    it('keeps the latest model list when overlapping requests finish out of order', async () => {
      let resolveFirst!: (models: string[]) => void;
      let resolveSecond!: (models: string[]) => void;
      const firstModels = new Promise<string[]>((resolve) => {
        resolveFirst = resolve;
      });
      const secondModels = new Promise<string[]>((resolve) => {
        resolveSecond = resolve;
      });
      mockListModels
        .mockReturnValueOnce(firstModels)
        .mockReturnValueOnce(secondModels);

      const {
        fetchModelIds,
        availableModelIds,
        isFetchingModelIds,
      } = useSettings();
      const { TEST_ONLY } = useSettings();
      TEST_ONLY.__testOnlySetSettings({ newSettings: { ...DEFAULT_SETTINGS, storageType: 'local', endpoint: { type: 'openai', url: 'http://old-endpoint' } } });
      const firstRequest = fetchModelIds({});
      await vi.waitFor(() => expect(mockListModels).toHaveBeenCalledOnce());
      TEST_ONLY.__testOnlySetSettings({ newSettings: { ...DEFAULT_SETTINGS, storageType: 'local', endpoint: { type: 'openai', url: 'http://new-endpoint' } } });
      const secondRequest = fetchModelIds({});

      expect(isFetchingModelIds.value).toBe(true);
      resolveSecond(['new-model']);
      await secondRequest;
      expect(availableModelIds.value).toEqual(['new-model']);
      expect(isFetchingModelIds.value).toBe(true);

      resolveFirst(['old-model']);
      await firstRequest;
      expect(availableModelIds.value).toEqual(['new-model']);
      expect(isFetchingModelIds.value).toBe(false);
    });
  });

  describe('Explicit Actions and Onboarding Dismissal', () => {
    const { TEST_ONLY: { __testOnlyReset } } = useSettings();

    beforeEach(() => {
      vi.clearAllMocks();
      localStorage.clear();
      __testOnlyReset();
    });

    it('should set isOnboardingDismissed to true when BOTH endpoint and model are set', async () => {
      const { updateGlobalEndpoint, updateGlobalModel, isOnboardingDismissed } = useSettings();

      expect(isOnboardingDismissed.value).toBe(false);

      await updateGlobalEndpoint({
        endpoint: {
          type: 'ollama',
          url: 'http://localhost:11434',
        },
      });

      // Still false because model is missing
      expect(isOnboardingDismissed.value).toBe(false);

      await updateGlobalModel({ modelId: 'test-model' });

      // Now true because both are present
      expect(isOnboardingDismissed.value).toBe(true);
    });
  });
});
