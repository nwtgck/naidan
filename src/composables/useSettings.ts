import { clonePlainData } from '@/utils/clone-plain-data';
import { sameLocalModelBinding } from '@/storage/service/local-model-references';
import { configureRpcFeature } from '@/features/naidan-rpc-integration/runtime/feature';
import { canInitializeModelLaunchDefaults, type ModelLaunchDefaultSnapshot } from '@/features/llama-cpp-browser/model-launch/defaults';
import { invalidateLocalModelInventoryStorage, localModelInventoryIds, useLocalModelInventoryUpdates } from '@/features/llama-cpp-browser/composables/model-inventory';
import { ref, readonly, computed, watch, type ComputedRef, type Ref } from 'vue';
import {
  ensureStrings,
  prepareLocale,
  resolveBrowserLocale,
  setLocale as setStringLocale,
  trackLocalePreparation,
} from '@/strings';
import {
  type Settings,
  type Endpoint,
  type EndpointType,
  DEFAULT_SETTINGS,
  DEFAULT_SETTINGS_ENDPOINT,
  EMPTY_LM_PARAMETERS,
  type Reasoning,
  type StorageType,
  type ProviderProfile,
  type UiLocale,
} from '@/01-models/types';
import { storageService } from '@/storage/service';
import { applyLocalModelPromotion, normalizeSavedLocalModelFields, type LocalModelPromotionFields } from '@/features/llama-cpp-browser/model-reference-promotion';
import { checkOPFSSupport } from '@/utils/opfs-detection';
import { prefetchLmProvider } from '@/features/lm/providerFactory';
import { fetchEndpointModelIds, readCachedEndpointModelIds, type ModelIdRequestMode } from '@/features/lm/endpoint-model-ids';
import type { FakeLmDebugModeStatus } from '@/features/fake-lm';
import { prefetchFakeLmRuntime } from '@/features/lm/fetchFactory';
import { transformersJsService } from '@/features/transformers-js';
import { scheduleIdleTask, type ScheduledIdleTask } from '@/utils/idle-task';
import {
  readStoredBootstrapStorageType,
  writeStoredBootstrapStorageType,
} from '@/storage/service/bootstrap-storage-type';
import { useGlobalEvents } from './useGlobalEvents';
import { useConfirm } from './useConfirm';
import { areEndpointsEqual, cloneEndpoint, isConfiguredEndpoint, isHttpEndpoint, isSupportedEndpoint } from '@/01-models/endpoint';
import { setBrowserInferenceWorkerPreferences } from '@/logic/browser-inference-worker-config';

async function initializeSettingsLocale({ savedLocale }: { savedLocale: UiLocale | undefined }): Promise<void> {
  const preferred = savedLocale ?? resolveBrowserLocale();
  try {
    await setStringLocale({ locale: preferred });
  } catch (error) {
    if (!__BUILD_MODE_IS_HOSTED__ || savedLocale !== undefined || typeof navigator === 'undefined') {
      throw error;
    }
    const worker = navigator.serviceWorker?.controller;
    if (!worker) {
      throw error;
    }
    const { requestCachedLocales } = await import('@/logic/pwa/worker-request');
    const locales = await requestCachedLocales({ worker, buildId: __PWA_BUILD_ID__, signal: AbortSignal.timeout(1200) }).catch(() => []);
    const cached = locales.find(locale => locale !== preferred);
    if (cached === undefined || navigator.serviceWorker.controller !== worker) {
      throw error;
    }
    await setStringLocale({ locale: cached });
  }
}

const _settings = ref<Settings>({
  ...DEFAULT_SETTINGS,
  storageType: 'local',
  endpoint: { ...DEFAULT_SETTINGS_ENDPOINT },
} as Settings);

watch(() => _settings.value.experimental?.naidanRpc ?? 'disabled', status => {
  void configureRpcFeature({ status, settings: () => _settings.value }).catch(() => {
    console.warn('[naidan-rpc] stop-confirmation-failed');
  });
}, { immediate: true, flush: 'sync' });

let globalDefaultRevision = 0;
let unsavedGlobalDefaultRevision: number | undefined;
let settingsPublishedWithoutPrefetch: Settings | undefined;

function normalizeLocalSettings(): void {
  const current = _settings.value;
  const fields: LocalModelPromotionFields = { modelId: current.defaultModelId, titleGeneration: current.titleGeneration };
  normalizeSavedLocalModelFields({ target: fields, endpoint: current.endpoint });
  if (fields.titleGeneration !== undefined && fields.titleGeneration !== 'inherit'
    && (fields.modelId !== current.defaultModelId || fields.titleGeneration !== current.titleGeneration)) {
    _settings.value = { ...current, defaultModelId: fields.modelId, titleGeneration: fields.titleGeneration };
  }
}

watch(() => ({ endpoint: _settings.value.endpoint, modelId: _settings.value.defaultModelId, titleGeneration: _settings.value.titleGeneration }), normalizeLocalSettings, { flush: 'sync' });
storageService.subscribeLocalModelPromotions({
  listener: ({ promotion }) => {
    if (promotion.owner.kind !== 'global' || !promotion.isCurrent()) {
      return;
    }
    const current = _settings.value;
    const fields: LocalModelPromotionFields = { modelId: current.defaultModelId, titleGeneration: current.titleGeneration };
    applyLocalModelPromotion({ target: fields, endpoint: current.endpoint, changes: promotion.changes });
    if (fields.titleGeneration !== undefined && fields.titleGeneration !== 'inherit') {
      _settings.value = { ...current, defaultModelId: fields.modelId, titleGeneration: fields.titleGeneration };
    }
  },
});
watch(() => ({ endpoint: cloneEndpoint({ endpoint: _settings.value.endpoint }), modelId: _settings.value.defaultModelId }), (next, previous) => {
  if (!sameLocalModelBinding({ left: next, right: previous })) {
    globalDefaultRevision++;
  }
}, { flush: 'sync' });

const _initialized = ref(false);
watch(() => ({
  modes: _initialized.value ? _settings.value.experimental?.browserInferenceWorkers : undefined,
  modelPlacement: _initialized.value ? _settings.value.experimental?.llamaCppBrowser?.modelPlacement : undefined,
  memoryLimits: _initialized.value ? _settings.value.experimental?.browserInferenceMemory : undefined,
  maxResidentModels: _initialized.value ? _settings.value.experimental?.llamaCppBrowser?.maxResidentModels : undefined,
}), setBrowserInferenceWorkerPreferences, { immediate: true, flush: 'sync' });
const _isOnboardingDismissed = ref(false);
const _onboardingDraft = ref<{ url: string, type: EndpointType, headers?: [string, string][], modelIds: string[], selectedModelId: string } | null>(null);
const availableModelIds = ref<string[]>([]);
const isFetchingModelIds = ref(false);
// Entry views can read settings without authorizing their saved connection.
// Explicit fetchModelIds requests remain scoped to the requested endpoint.
const automaticModelRefresh = ref<'background' | 'deferred'>('background');
let initialModelRefreshStarted = false;
let pendingModelRefresh = false;
let nextModelFetchRequestId = 0;
let latestModelFetchRequestId = 0;
let activeModelFetchCount = 0;

function canRefreshModelsAutomatically(): boolean {
  const status = automaticModelRefresh.value;
  switch (status) {
  case 'background': return true;
  case 'deferred': return false;
  default: {
    const exhaustive: never = status;
    throw new Error(String(exhaustive));
  }
  }
}

type GlobalSearchSettings = NonNullable<NonNullable<Settings['experimental']>['globalSearch']>;
export type SearchPreviewMode = NonNullable<GlobalSearchSettings['previewMode']>;
export type SearchContextSize = NonNullable<GlobalSearchSettings['previewContextSize']>;
type GlobalSearchScopeSetting = NonNullable<GlobalSearchSettings['scope']>;
type GlobalSearchRoleFilterSetting = NonNullable<GlobalSearchSettings['roleFilter']>;

const globalSearchScope = computed<GlobalSearchScopeSetting>(() => (
  _settings.value.experimental?.globalSearch?.scope ?? 'title_only'
));
const globalSearchRoleFilter = computed<GlobalSearchRoleFilterSetting>(() => (
  _settings.value.experimental?.globalSearch?.roleFilter ?? 'all'
));
const searchPreviewMode = computed<SearchPreviewMode>(() => (
  _settings.value.experimental?.globalSearch?.previewMode ?? 'always'
));
const searchContextSize = computed<SearchContextSize>(() => (
  _settings.value.experimental?.globalSearch?.previewContextSize ?? 2
));

interface UseSettingsApi {
  settings: Readonly<Ref<Settings>>,
  captureModelLaunchDefaults(): Promise<ModelLaunchDefaultSnapshot>,
  initializeModelLaunchDefaults({ modelId, expected }: { modelId: string, expected: ModelLaunchDefaultSnapshot }): Promise<'applied' | 'changed'>,
  captureGlobalModelBinding({ sourceModelId }: { sourceModelId: string }): Promise<ModelLaunchDefaultSnapshot | undefined>,
  promoteGlobalModelBinding({ modelId, expected }: { modelId: string, expected: ModelLaunchDefaultSnapshot }): Promise<'applied' | 'changed'>,
  promoteTemporaryModelDefault({ sourceModelId, modelId, isCurrent }: { sourceModelId: string, modelId: string, isCurrent(): boolean }): Promise<void>,
  synchronizeModelBindingSettings({ isCurrent }: { isCurrent: () => boolean }): Promise<'synchronized' | 'changed'>,
  initialized: Readonly<Ref<boolean>>,
  isOnboardingDismissed: ComputedRef<boolean>,
  onboardingDraft: Readonly<Ref<{ url: string, type: EndpointType, headers?: [string, string][], modelIds: string[], selectedModelId: string } | null>>,
  availableModelIds: Readonly<Ref<string[]>>,
  isFetchingModelIds: Readonly<Ref<boolean>>,
  globalSearchScope: ComputedRef<GlobalSearchScopeSetting>,
  globalSearchRoleFilter: ComputedRef<GlobalSearchRoleFilterSetting>,
  searchPreviewMode: ComputedRef<SearchPreviewMode>,
  searchContextSize: ComputedRef<SearchContextSize>,
  init: ({ storageTypeOverride, dataZipBase64, modelRefresh }: { storageTypeOverride: string | undefined, dataZipBase64: string | undefined, modelRefresh: 'background' | 'deferred' }) => Promise<void>,
  deferModelRefresh(): void,
  resumeModelRefresh(): void,
  save: ({ patch, modelRefresh }: {
    patch: Partial<Settings>,
    modelRefresh: 'await' | 'background',
  }) => Promise<void>,
  captureExperimentalStorage(): () => boolean,
  updateExperimentalForStorage: ({ isCurrent, updater }: {
    isCurrent(): boolean,
    updater: ({ experimental }: { experimental: Settings['experimental'] }) => Settings['experimental'],
  }) => Promise<'saved' | 'changed'>,
  updateExperimental: ({ updater }: {
    updater: ({ experimental }: { experimental: Settings['experimental'] }) => Settings['experimental'],
  }) => Promise<void>,
  fetchModelIds: ({ overrides, mode }: { overrides?: Endpoint, mode?: ModelIdRequestMode }) => Promise<string[]>,
  updateProviderProfiles: ({ profiles }: { profiles: ProviderProfile[] }) => Promise<void>,
  updateGlobalModel: ({ modelId }: { modelId: string }) => Promise<void>,
  updateGlobalReasoningEffort: ({ effort }: { effort: Reasoning['effort'] }) => Promise<void>,
  commitGlobalModelConnection: ({ endpoint, modelId, isCurrent }: { endpoint: Endpoint, modelId: string, isCurrent(): boolean }) => Promise<'applied' | 'changed'>,
  updateGlobalModelAndEndpoint: ({ endpoint, modelId, expected }: {
    endpoint: Endpoint, modelId: string, expected: { endpoint: Endpoint, modelId: string | undefined },
  }) => Promise<'applied' | 'changed'>,
  updateGlobalEndpoint: ({ endpoint }: { endpoint: Endpoint }) => Promise<void>,
  updateSystemPrompt: ({ prompt }: { prompt: string }) => Promise<void>,
  updateStorageType: ({ type }: { type: StorageType }) => Promise<void>,
  setIsOnboardingDismissed: ({ dismissed }: { dismissed: boolean }) => void,
  setOnboardingDraft: ({ draft }: { draft: { url: string, type: EndpointType, headers?: [string, string][], modelIds: string[], selectedModelId: string } | null }) => void,
  setHeavyContentAlertDismissed: ({ dismissed }: { dismissed: boolean }) => void,
  setFakeLmDebugModeStatus: ({ status }: { status: FakeLmDebugModeStatus }) => Promise<void>,
  setLocale: ({ locale }: { locale: UiLocale }) => Promise<void>,
  setGlobalSearchScope: ({ scope }: { scope: GlobalSearchScopeSetting }) => Promise<void>,
  setGlobalSearchRoleFilter: ({ roleFilter }: { roleFilter: GlobalSearchRoleFilterSetting }) => Promise<void>,
  setSearchPreviewMode: ({ mode }: { mode: SearchPreviewMode }) => Promise<void>,
  setSearchContextSize: ({ size }: { size: SearchContextSize }) => Promise<void>,
  TEST_ONLY: {
    __testOnlyReset: () => void,
    __testOnlySetSettings: ({ newSettings }: { newSettings: Settings }) => void,
  },
}

let initPromise: Promise<void> | null = null;
let localeChangeQueue: Promise<void> = Promise.resolve();
let scheduledFakeLmRuntimePrefetch: ScheduledIdleTask | undefined;

// --- Synchronization ---

storageService.subscribeToChanges({
  includeLocalSettingsStorageChanges: true,
  listener: async ({ event }) => {
    if (event.type === 'settings' || event.type === 'migration') {
      try {
        const fresh = await storageService.loadSettings();
        if (fresh) {
          if (!canRefreshModelsAutomatically() && !areEndpointsEqual({ left: _settings.value.endpoint, right: fresh.endpoint })) {
            pendingModelRefresh = true;
          }
          const storageType = storageService.getCurrentType();
          _settings.value = fresh.storageType === storageType ? fresh : { ...fresh, storageType };
          scheduleFakeLmRuntimePrefetch({ status: fresh.experimental?.fakeLm ?? 'disabled' });
          await setStringLocale({
            locale: fresh.experimental?.locale ?? resolveBrowserLocale(),
          });
        } else {
          const type = event.type;
          switch (type) {
          case 'settings': break;
          case 'migration': {
            // Republish the provider boundary for mounted editors and clear the
            // Volume and Wesh tool preferences, browser inference preferences,
            // and the last debug panel tab from the removed Settings record.
            const previous = _settings.value;
            const experimental = previous.experimental;
            _settings.value = experimental === undefined
              ? { ...previous }
              : {
                ...previous,
                experimental: {
                  ...experimental,
                  volume: undefined,
                  weshTool: undefined,
                  debugPanelTab: undefined,
                  browserInferenceWorkers: undefined,
                  browserInferenceMemory: undefined,
                  llamaCppBrowser: experimental.llamaCppBrowser === undefined ? undefined : { ...experimental.llamaCppBrowser, modelPlacement: undefined, maxResidentModels: undefined },
                },
              };
            break;
          }
          default: {
            const unreachable: never = type;
            throw new Error(String(unreachable));
          }
          }
        }
      } catch (error) {
        console.error('Failed to synchronize settings:', error);
      }
    }
  },
});

// Performance-only watcher: this does not maintain application correctness.
// It only prefetches the selected provider during idle time to reduce the
// latency of the first request.
watch(
  () => ({
    initialized: _initialized.value,
    settings: _settings.value,
    endpoint: _settings.value.endpoint,
    modelRefresh: canRefreshModelsAutomatically(),
  }),
  ({ initialized, settings, endpoint, modelRefresh }, _previous, onCleanup) => {
    if (settings === settingsPublishedWithoutPrefetch) {
      settingsPublishedWithoutPrefetch = undefined;
      return;
    }
    if (!initialized || !modelRefresh || !isSupportedEndpoint(endpoint)) {
      return;
    }

    const scheduled = scheduleIdleTask({
      task: async () => {
        if (!canRefreshModelsAutomatically()) {
          return;
        }
        await prefetchLmProvider({ endpointType: endpoint.type });
      },
      timeoutMs: 2_000,
      fallbackDelayMs: 500,
    });

    onCleanup(() => {
      scheduled.cancel();
    });
  },
  { immediate: true },
);

useLocalModelInventoryUpdates({
  enabled: computed(() => _initialized.value && canRefreshModelsAutomatically() && _settings.value.endpoint.type === 'llama_cpp_browser'),
});
watch(() => JSON.stringify(_settings.value.experimental?.hostModelDirectories ?? []), invalidateLocalModelInventoryStorage);
watch(localModelInventoryIds, modelIds => {
  if (_settings.value.endpoint.type === 'llama_cpp_browser' && canRefreshModelsAutomatically()) {
    availableModelIds.value = modelIds ?? [];
  }
});
watch(() => cloneEndpoint({ endpoint: _settings.value.endpoint }), (current, previous) => {
  if (current.type !== previous.type || !areEndpointsEqual({ left: current, right: previous })) {
    latestModelFetchRequestId = ++nextModelFetchRequestId;
    switch (current.type) {
    case 'llama_cpp_browser': availableModelIds.value = localModelInventoryIds.value ?? [];
      break;
    case 'openai': case 'ollama': case 'transformers_js': case 'browser_provided_lm': case 'naidan_rpc': case 'unsupported_experimental_endpoint':
      availableModelIds.value = [];
      break;
    default: throw new Error(String(current satisfies never));
    }
  }
}, { flush: 'sync' });
watch(() => _settings.value.experimental?.fakeLm ?? 'disabled', () => {
  if (isHttpEndpoint(_settings.value.endpoint)) {
    latestModelFetchRequestId = ++nextModelFetchRequestId;
    availableModelIds.value = [];
  }
}, { flush: 'sync' });

watch(
  () => _settings.value.endpoint.type,
  (endpointType, _previousType, onCleanup) => {
    switch (endpointType) {
    case 'transformers_js': break;
    case 'llama_cpp_browser': case 'naidan_rpc': case 'openai': case 'ollama': case 'browser_provided_lm': case 'unsupported_experimental_endpoint': return;
    default: throw new Error(String(endpointType satisfies never));
    }
    const unsubscribe = transformersJsService.subscribeModelList({
      listener: async () => {
        if (!canRefreshModelsAutomatically()) {
          pendingModelRefresh = true;
          return;
        }
        const { fetchModelIds } = useSettings();
        try {
          await fetchModelIds({ mode: 'ensure' });
        } catch { /* The request already records its error. */ }
      },
    });
    onCleanup(unsubscribe);
  },
  { immediate: true },
);

function scheduleFakeLmRuntimePrefetch({ status }: {
  status: FakeLmDebugModeStatus,
}): void {
  scheduledFakeLmRuntimePrefetch?.cancel();
  scheduledFakeLmRuntimePrefetch = undefined;
  if (!canRefreshModelsAutomatically()) {
    return;
  }

  switch (status) {
  case 'enabled': {
    scheduledFakeLmRuntimePrefetch = scheduleIdleTask({
      task: async () => {
        if (!canRefreshModelsAutomatically()) {
          return;
        }
        await prefetchFakeLmRuntime({ status });
      },
      timeoutMs: 2_000,
      fallbackDelayMs: 500,
    });
    break;
  }
  case 'disabled':
    break;
  default: {
    const _ex: never = status;
    throw new Error(`Unhandled fake LM debug mode status: ${_ex}`);
  }
  }
}

export function useSettings(): UseSettingsApi {
  const loading = ref(false);

  const isOnboardingDismissed = computed(() => {
    const endpoint = _settings.value.endpoint;
    const hasPersistedUnsupportedEndpoint = endpoint.type === 'unsupported_experimental_endpoint';
    const hasEndpoint = isConfiguredEndpoint({ endpoint });
    const hasModel = !!_settings.value.defaultModelId;
    return _isOnboardingDismissed.value
      || hasPersistedUnsupportedEndpoint
      || (hasEndpoint && hasModel);
  });

  async function init({ storageTypeOverride, dataZipBase64, modelRefresh }: { storageTypeOverride: string | undefined, dataZipBase64: string | undefined, modelRefresh: 'background' | 'deferred' }) {
    if (_initialized.value) {
      return;
    }
    if (initPromise) {
      return initPromise;
    }
    automaticModelRefresh.value = modelRefresh;
    console.log("storageTypeOverride", storageTypeOverride);

    initPromise = (async () => {
      loading.value = true;
      try {
        const startupNotices: (() => Promise<void>)[] = [];
        // Determine storage type from persisted flag
        const savedStorageType = readStoredBootstrapStorageType();
        let bootstrapType: 'local' | 'opfs' | 'memory' | null = null;
        let savedTypeLabel: string | null = null;
        let invalidSavedType: Extract<typeof savedStorageType, { status: 'invalid' }> | undefined;
        switch (savedStorageType.status) {
        case 'valid':
          bootstrapType = savedStorageType.savedStorageType;
          savedTypeLabel = bootstrapType;
          break;
        case 'invalid':
          savedTypeLabel = savedStorageType.rawSavedStorageType;
          invalidSavedType = savedStorageType;
          break;
        case 'missing':
          break;
        default: {
          const exhaustive: never = savedStorageType;
          throw new Error(`Unhandled bootstrap storage type status: ${String(exhaustive)}`);
        }
        }

        if (storageTypeOverride) {
          if (savedTypeLabel !== null) {
            if (storageTypeOverride !== savedTypeLabel) {
              const preservedTypeLabel = savedTypeLabel;
              startupNotices.push(async () => {
                const { addInfoEvent } = useGlobalEvents();
                addInfoEvent({
                  source: 'SettingsService',
                  message: await ensureStrings.useSettings__storage_type_is_already_set_and_requested_type_was_ignored({
                    savedStorageType: preservedTypeLabel,
                    requestedStorageType: storageTypeOverride,
                  }),
                });

                const { showConfirm } = useConfirm();
                // Do not await the user's confirmation during initialization.
                showConfirm({
                  title: await ensureStrings.useSettings__storage_already_initialized(),
                  message: await ensureStrings.useSettings__request_to_use_storage_type_was_ignored({
                    savedStorageType: preservedTypeLabel,
                    requestedStorageType: storageTypeOverride,
                  }),
                  confirmButtonText: await ensureStrings.useSettings__ok(),
                });
              });
            }
          } else {
            switch (storageTypeOverride) {
            case 'local':
            case 'opfs':
            case 'memory':
              bootstrapType = storageTypeOverride;
              break;
            default:
              console.warn(`Invalid storage-type override: "${storageTypeOverride}". Ignoring.`);
            }
          }
        }

        if (invalidSavedType !== undefined) {
          console.warn(`Invalid storage type found in localStorage: "${invalidSavedType.rawSavedStorageType}". Falling back to detection.`, invalidSavedType.savedStorageTypeValidationError);
          const { savedStorageTypeValidationError } = invalidSavedType;
          startupNotices.push(async () => {
            const { addErrorEvent } = useGlobalEvents();
            addErrorEvent({
              source: 'SettingsService',
              message: await ensureStrings.useSettings__invalid_storage_type_falling_back_to_default_detection(),
              details: savedStorageTypeValidationError,
            });
          });
        }

        if (!bootstrapType) {
          // First run or cleared state: detect best available storage
          const isSupported = await checkOPFSSupport();
          bootstrapType = isSupported ? 'opfs' : 'local';
        }

        await storageService.init({ type: bootstrapType });
        const actualType = storageService.getCurrentType();
        if (savedTypeLabel !== actualType) {
          writeStoredBootstrapStorageType({ type: actualType });
        }
        _settings.value.storageType = actualType;

        let s = await storageService.loadSettings();
        const initialSavedLocale = s?.experimental?.locale;
        await initializeSettingsLocale({ savedLocale: initialSavedLocale });
        for (const notify of startupNotices) {
          await notify();
        }

        // The ZIP importer can emit translated errors while verifying the archive.
        if (dataZipBase64) {
          try {
            const { urlImportExportLogic } = await import('@/features/import-export/url-logic');
            await urlImportExportLogic.importFromBase64({ zipBase64: dataZipBase64 });
            // Clear local reference to large data to help GC
            dataZipBase64 = undefined;
            const { addInfoEvent } = useGlobalEvents();
            addInfoEvent({
              source: 'SettingsService',
              message: await ensureStrings.useSettings__data_successfully_imported_from_url(),
            });
          } catch (err) {
            console.error('Failed to import data from URL:', err);
            const { addErrorEvent } = useGlobalEvents();
            addErrorEvent({
              source: 'SettingsService',
              message: await ensureStrings.useSettings__failed_to_import_data_from_url(),
              details: err instanceof Error ? err : String(err),
            });
          }
          s = await storageService.loadSettings();
          if (s?.experimental?.locale !== initialSavedLocale) {
            await initializeSettingsLocale({ savedLocale: s?.experimental?.locale });
          }
        }

        if (s) {
          _settings.value = { ...s, storageType: storageService.getCurrentType() };
          scheduleFakeLmRuntimePrefetch({ status: s.experimental?.fakeLm ?? 'disabled' });
        } else {
          // If no settings saved yet (new user), ensure defaults are clean but functional
          _settings.value.endpoint = { ...DEFAULT_SETTINGS_ENDPOINT };
        }
        flushAutomaticModelRefresh();
      } finally {
        loading.value = false;
        _initialized.value = true;
        initPromise = null;
      }
    })();

    return initPromise;
  }

  function deferModelRefresh(): void {
    automaticModelRefresh.value = 'deferred';
    scheduledFakeLmRuntimePrefetch?.cancel();
    scheduledFakeLmRuntimePrefetch = undefined;
  }

  function flushAutomaticModelRefresh(): void {
    if (!canRefreshModelsAutomatically() || (initialModelRefreshStarted && !pendingModelRefresh)) {
      return;
    }
    initialModelRefreshStarted = true;
    pendingModelRefresh = false;
    if (isConfiguredEndpoint({ endpoint: _settings.value.endpoint })) {
      void fetchModelIds({ mode: 'ensure' }).catch(() => {});
    }
  }

  function resumeModelRefresh(): void {
    const wasDeferred = !canRefreshModelsAutomatically();
    automaticModelRefresh.value = 'background';
    if (_initialized.value) {
      flushAutomaticModelRefresh();
      if (wasDeferred) {
        scheduleFakeLmRuntimePrefetch({ status: _settings.value.experimental?.fakeLm ?? 'disabled' });
      }
    }
  }

  async function fetchModelIds({ overrides, mode }: { overrides?: Endpoint, mode?: ModelIdRequestMode }): Promise<string[]> {
    const endpoint = cloneEndpoint({ endpoint: overrides ?? _settings.value.endpoint });
    const fakeLmDebugModeStatus = _settings.value.experimental?.fakeLm ?? 'disabled';
    const matchesSavedConnection = () => endpoint.type === _settings.value.endpoint.type
      && areEndpointsEqual({ left: endpoint, right: _settings.value.endpoint })
      && fakeLmDebugModeStatus === (_settings.value.experimental?.fakeLm ?? 'disabled');
    const requestId = matchesSavedConnection() ? ++nextModelFetchRequestId : undefined;
    if (requestId !== undefined) {
      latestModelFetchRequestId = requestId;
    }
    const canPublish = () => requestId !== undefined && requestId === latestModelFetchRequestId && matchesSavedConnection();
    activeModelFetchCount += 1;
    isFetchingModelIds.value = true;
    try {
      const known = readCachedEndpointModelIds({ endpoint, fakeLmDebugModeStatus });
      if (known !== undefined && canPublish()) {
        availableModelIds.value = known;
      }
      const modelIds = isHttpEndpoint(endpoint) && endpoint.url === '' ? [] : await fetchEndpointModelIds({
        endpoint,
        fakeLmDebugModeStatus,
        mode: mode ?? 'reload',
        signal: undefined,
      });
      if (canPublish()) {
        availableModelIds.value = modelIds;
      }
      return modelIds;
    } catch (err) {
      if (requestId === undefined || canPublish()) {
        const { addErrorEvent } = useGlobalEvents();
        addErrorEvent({
          source: 'useSettings:fetchModels',
          message: await ensureStrings.useSettings__failed_to_fetch_models_for_settings(),
          details: err instanceof Error ? err.message : String(err),
        });
        console.error('Failed to fetch models:', err);
      }
      throw err;
    } finally {
      activeModelFetchCount -= 1;
      isFetchingModelIds.value = activeModelFetchCount > 0;
    }
  }

  async function save({ patch, modelRefresh }: {
    patch: Partial<Settings>,
    modelRefresh: 'await' | 'background',
  }) {
    if (Object.hasOwn(patch, 'endpoint') && patch.endpoint === undefined) {
      throw new Error('Global settings endpoint cannot be undefined');
    }

    const previousEndpoint = _settings.value.endpoint;
    let normalizedPatch: Partial<Settings> = patch.endpoint === undefined
      ? patch
      : { ...patch, endpoint: cloneEndpoint({ endpoint: patch.endpoint }) };

    const requestedStorageType = normalizedPatch.storageType;
    if (requestedStorageType !== undefined) {
      await updateStorageType({ type: requestedStorageType });
      if (Object.keys(normalizedPatch).length === 1) {
        return;
      }
      normalizedPatch = { ...normalizedPatch, storageType: storageService.getCurrentType() };
    }

    // Update local reactive state
    _settings.value = { ..._settings.value, ...normalizedPatch };
    const writesDefault = normalizedPatch.endpoint !== undefined || Object.hasOwn(normalizedPatch, 'defaultModelId');
    const defaultRevision = globalDefaultRevision;
    if (writesDefault) {
      unsavedGlobalDefaultRevision = defaultRevision;
    }

    // Persist as a patch to ensure we don't overwrite concurrent changes to other fields
    await storageService.updateSettings({
      updater: ({ current: curr }) => {
        const base = curr || _settings.value;
        const updated = { ...base, ...normalizedPatch };
        if (requestedStorageType !== undefined) {
          updated.storageType = storageService.getCurrentType();
        }
        return updated;
      },
    });
    if (writesDefault && unsavedGlobalDefaultRevision === defaultRevision) {
      unsavedGlobalDefaultRevision = undefined;
    }

    // Re-fetch models if connection changed
    const endpointChanged = normalizedPatch.endpoint !== undefined
      && !areEndpointsEqual({ left: previousEndpoint, right: normalizedPatch.endpoint });
    if (endpointChanged && canRefreshModelsAutomatically()) {
      switch (modelRefresh) {
      case 'await':
        await fetchModelIds({ mode: 'ensure' });
        break;
      case 'background':
        // URL-provided connection settings must become usable before a network
        // model-list request completes. Waiting here would put endpoint latency
        // back on the onboarding critical path that this startup refactor removes.
        (async () => {
          try {
            await fetchModelIds({ mode: 'ensure' });
          } catch {
            // fetchModelIds already records the user-visible/global error details.
          }
        })();
        break;
      default: {
        const _ex: never = modelRefresh;
        return _ex;
      }
      }
    } else if (endpointChanged) {
      pendingModelRefresh = true;
    }
  }

  async function updateExperimental({
    updater,
  }: {
    updater: ({ experimental }: { experimental: Settings['experimental'] }) => Settings['experimental'],
  }): Promise<void> {
    let savedSettings: Settings | undefined;
    await storageService.updateSettings({
      updater: ({ current }) => {
        const base = current ?? _settings.value;
        savedSettings = {
          ...base,
          experimental: updater({ experimental: base.experimental }),
        };
        return savedSettings;
      },
    });

    if (savedSettings !== undefined) {
      _settings.value = savedSettings;
    }
  }

  function captureExperimentalStorage(): () => boolean {
    return storageService.captureSettingsStorage();
  }

  async function updateExperimentalForStorage({ isCurrent, updater }: {
    isCurrent(): boolean,
    updater: ({ experimental }: { experimental: Settings['experimental'] }) => Settings['experimental'],
  }): Promise<'saved' | 'changed'> {
    let savedSettings: Settings | undefined;
    const outcome = await storageService.updateSettingsForStorage({
      isCurrent,
      updater: ({ current }) => {
        const base = current ?? _settings.value;
        savedSettings = { ...base, experimental: updater({ experimental: base.experimental }) };
        return savedSettings;
      },
    });
    switch (outcome) {
    case 'changed': return outcome;
    case 'saved':
      if (!isCurrent()) {
        return 'changed';
      }
      if (savedSettings) {
        _settings.value = savedSettings;
      }
      return outcome;
    default: {
      const exhaustive: never = outcome;
      throw new Error(String(exhaustive));
    }
    }
  }

  // --- Explicit Actions ---

  async function updateProviderProfiles({ profiles }: { profiles: ProviderProfile[] }) {
    const patch = { providerProfiles: [...profiles] };
    _settings.value.providerProfiles = patch.providerProfiles;
    await storageService.updateSettings({ updater: ({ current: curr }) => ({ ...(curr || _settings.value), ...patch } as Settings) });
  }

  async function captureModelLaunchDefaults(): Promise<ModelLaunchDefaultSnapshot> {
    const isStorageCurrent = storageService.captureSettingsStorage();
    const snapshot = { endpoint: cloneEndpoint({ endpoint: _settings.value.endpoint }), modelId: _settings.value.defaultModelId, revision: globalDefaultRevision, isStorageCurrent };
    const stored = await storageService.loadSettings();
    const matches = stored === null || (areEndpointsEqual({ left: stored.endpoint, right: snapshot.endpoint }) && stored.defaultModelId === snapshot.modelId);
    return { ...snapshot, storedMatches: matches };
  }

  async function initializeModelLaunchDefaults({ modelId, expected }: { modelId: string, expected: ModelLaunchDefaultSnapshot }): Promise<'applied' | 'changed'> {
    const stillExpected = ({ current }: { current: Settings }): boolean => (
      expected.isStorageCurrent() && expected.revision === globalDefaultRevision
      && current.defaultModelId === expected.modelId
      && areEndpointsEqual({ left: current.endpoint, right: expected.endpoint })
      && canInitializeModelLaunchDefaults({ endpoint: current.endpoint, modelId: current.defaultModelId })
    );
    if (!expected.storedMatches || !stillExpected({ current: _settings.value })) {
      return 'changed';
    }
    let applied = false;
    const outcome = await storageService.updateSettingsForStorage({
      isCurrent: expected.isStorageCurrent,
      updater: ({ current }) => {
        const base = current ?? _settings.value;
        if (!stillExpected({ current: base })) {
          return base;
        }
        applied = true;
        return { ...base, endpoint: { type: 'llama_cpp_browser' }, defaultModelId: modelId };
      },
    });
    switch (outcome) {
    case 'changed': return 'changed';
    case 'saved': break;
    default: {
      const exhaustive: never = outcome;
      throw new Error(String(exhaustive));
    }
    }
    if (!applied || !expected.isStorageCurrent()) {
      return 'changed';
    }
    // A newer explicit in-memory selection must not be overwritten by the
    // completion of this write. It owns its own settings save.
    if (stillExpected({ current: _settings.value })) {
      _settings.value = { ..._settings.value, endpoint: { type: 'llama_cpp_browser' }, defaultModelId: modelId };
      if (!canRefreshModelsAutomatically()) {
        pendingModelRefresh = true;
      }
    }
    return 'applied';
  }

  async function captureGlobalModelBinding({ sourceModelId }: { sourceModelId: string }): Promise<ModelLaunchDefaultSnapshot | undefined> {
    const snapshot = await captureModelLaunchDefaults();
    if (!snapshot.storedMatches || !snapshot.isStorageCurrent() || snapshot.revision !== globalDefaultRevision
      || snapshot.endpoint.type !== 'llama_cpp_browser' || snapshot.modelId !== sourceModelId) {
      return undefined;
    }
    return snapshot;
  }

  async function synchronizeModelBindingSettings({ isCurrent }: { isCurrent: () => boolean }): Promise<'synchronized' | 'changed'> {
    if (!isCurrent() || unsavedGlobalDefaultRevision === globalDefaultRevision) {
      return 'changed';
    }
    const isStorageCurrent = storageService.captureSettingsStorage();
    const revision = globalDefaultRevision;
    const fresh = await storageService.loadSettings();
    if (!isCurrent() || !isStorageCurrent() || revision !== globalDefaultRevision
      || unsavedGlobalDefaultRevision === globalDefaultRevision) {
      return 'changed';
    }
    if (fresh === null) {
      // First use does not persist settings until something is changed. A
      // chat-scoped model can already be usable with this untouched global pair.
      return areEndpointsEqual({ left: _settings.value.endpoint, right: DEFAULT_SETTINGS_ENDPOINT })
        && !_settings.value.defaultModelId ? 'synchronized' : 'changed';
    }
    const endpointChanged = !areEndpointsEqual({ left: fresh.endpoint, right: _settings.value.endpoint });
    if (endpointChanged || fresh.defaultModelId !== _settings.value.defaultModelId) {
      // Admission refreshes the binding pair without authorizing connection work.
      _settings.value = { ..._settings.value, endpoint: cloneEndpoint({ endpoint: fresh.endpoint }), defaultModelId: fresh.defaultModelId };
      settingsPublishedWithoutPrefetch = _settings.value;
      if (endpointChanged && !canRefreshModelsAutomatically()) {
        pendingModelRefresh = true;
      }
    }
    return 'synchronized';
  }

  async function promoteGlobalModelBinding({ modelId, expected }: { modelId: string, expected: ModelLaunchDefaultSnapshot }): Promise<'applied' | 'changed'> {
    const hasPromotionLock = (): boolean => {
      const storageType = storageService.getCurrentType();
      switch (storageType) {
      case 'memory': return true;
      case 'local':
      case 'opfs':
        // Persistent promotion requires coordination with other tabs.
        return typeof navigator !== 'undefined' && typeof navigator.locks?.request === 'function';
      default: {
        const exhaustive: never = storageType;
        throw new Error(String(exhaustive));
      }
      }
    };
    const stillExpected = ({ current }: { current: Settings }): boolean => (
      expected.storedMatches && expected.isStorageCurrent() && expected.revision === globalDefaultRevision
      && hasPromotionLock()
      && expected.endpoint.type === 'llama_cpp_browser' && expected.modelId !== undefined
      && current.defaultModelId === expected.modelId
      && areEndpointsEqual({ left: current.endpoint, right: expected.endpoint })
    );
    if (!stillExpected({ current: _settings.value })) {
      return 'changed';
    }
    let applied = false;
    const outcome = await storageService.updateSettingsForStorage({
      isCurrent: expected.isStorageCurrent,
      updater: ({ current }) => {
        const base = current ?? _settings.value;
        if (!stillExpected({ current: base })) {
          return base;
        }
        applied = true;
        return { ...base, defaultModelId: modelId };
      },
    });
    switch (outcome) {
    case 'changed': return 'changed';
    case 'saved': break;
    default: {
      const exhaustive: never = outcome;
      throw new Error(String(exhaustive));
    }
    }
    if (!applied || !expected.isStorageCurrent()) {
      return 'changed';
    }
    if (stillExpected({ current: _settings.value })) {
      _settings.value = { ..._settings.value, defaultModelId: modelId };
    } else if (_settings.value.defaultModelId !== modelId || !areEndpointsEqual({ left: _settings.value.endpoint, right: expected.endpoint })) {
      return 'changed';
    }
    return 'applied';
  }

  async function promoteTemporaryModelDefault({ sourceModelId, modelId, isCurrent }: { sourceModelId: string, modelId: string, isCurrent(): boolean }): Promise<void> {
    let applied = false;
    await storageService.updateSettingsForStorage({
      isCurrent,
      updater: ({ current }) => {
        const base = current ?? _settings.value;
        if (base.endpoint.type !== 'llama_cpp_browser' || base.defaultModelId !== sourceModelId) {
          return base;
        }
        applied = true;
        return { ...base, defaultModelId: modelId };
      },
    });
    if (applied && isCurrent() && _settings.value.endpoint.type === 'llama_cpp_browser' && _settings.value.defaultModelId === sourceModelId) {
      _settings.value = { ..._settings.value, defaultModelId: modelId };
    }
  }

  async function updateGlobalModel({ modelId }: { modelId: string }) {
    _settings.value.defaultModelId = modelId;
    const revision = globalDefaultRevision;
    unsavedGlobalDefaultRevision = revision;
    await storageService.updateSettings({ updater: ({ current: curr }) => ({ ...(curr || _settings.value), defaultModelId: modelId }) });
    if (unsavedGlobalDefaultRevision === revision) {
      unsavedGlobalDefaultRevision = undefined;
    }
  }

  async function updateGlobalReasoningEffort({ effort }: { effort: Reasoning['effort'] }) {
    // Merge this single field against the latest persisted parameters. Do not
    // publish an unsaved value or replace concurrent edits to other parameters.
    await storageService.updateSettings({
      updater: ({ current }) => {
        const base = current ?? _settings.value;
        const parameters = base.lmParameters ?? EMPTY_LM_PARAMETERS;
        return { ...base, lmParameters: { ...parameters, reasoning: { ...parameters.reasoning, effort } } };
      },
    });
    const parameters = _settings.value.lmParameters ?? EMPTY_LM_PARAMETERS;
    _settings.value = { ..._settings.value, lmParameters: { ...parameters, reasoning: { ...parameters.reasoning, effort } } };
  }

  /** Apply an explicit connection choice without replacing unrelated settings. */
  async function commitGlobalModelConnection({ endpoint, modelId, isCurrent }: { endpoint: Endpoint, modelId: string, isCurrent(): boolean }): Promise<'applied' | 'changed'> {
    if (!isCurrent()) {
      return 'changed';
    }
    const nextEndpoint = cloneEndpoint({ endpoint });
    const outcome = await storageService.updateSettingsForStorage({
      isCurrent,
      updater: ({ current }) => ({ ...(current ?? _settings.value), endpoint: nextEndpoint, defaultModelId: modelId }),
    });
    switch (outcome) {
    case 'changed': return 'changed';
    case 'saved':
      if (!isCurrent()) {
        return 'changed';
      }
      if (!areEndpointsEqual({ left: _settings.value.endpoint, right: nextEndpoint })) {
        pendingModelRefresh = true;
      }
      _settings.value = { ..._settings.value, endpoint: nextEndpoint, defaultModelId: modelId };
      return 'applied';
    default: {
      const exhaustive: never = outcome;
      throw new Error(String(exhaustive));
    }
    }
  }

  /** Commit both default fields together, without optimistic half-updates. */
  async function updateGlobalModelAndEndpoint({ endpoint, modelId, expected }: {
    endpoint: Endpoint, modelId: string, expected: { endpoint: Endpoint, modelId: string | undefined },
  }): Promise<'applied' | 'changed'> {
    const matchesExpected = ({ current }: { current: Settings }): boolean => (
      current.defaultModelId === expected.modelId && areEndpointsEqual({ left: current.endpoint, right: expected.endpoint })
    );
    if (!matchesExpected({ current: _settings.value })) {
      return 'changed';
    }
    const nextEndpoint = cloneEndpoint({ endpoint });
    let applied = false;
    let observedDefault: { endpoint: Endpoint, modelId: string | undefined } | undefined;
    await storageService.updateSettings({
      updater: ({ current }) => {
        const base = current ?? _settings.value;
        // A dialog may be open while another settings action or browser tab saves.
        if (!matchesExpected({ current: base })) {
          observedDefault = { endpoint: cloneEndpoint({ endpoint: base.endpoint }), modelId: base.defaultModelId };
          return base;
        }
        applied = true;
        return { ...base, endpoint: nextEndpoint, defaultModelId: modelId };
      },
    });
    if (!applied) {
      // Show the newly observed default before requesting another confirmation.
      if (observedDefault) {
        _settings.value = { ..._settings.value, endpoint: observedDefault.endpoint, defaultModelId: observedDefault.modelId };
      }
      return 'changed';
    }
    _settings.value = { ..._settings.value, endpoint: nextEndpoint, defaultModelId: modelId };
    // Selection is already committed. A model-list failure must not report it
    // as a failed settings write. The local-model caller only lists local files.
    if (canRefreshModelsAutomatically()) {
      void fetchModelIds({ mode: 'ensure' }).catch(() => {});
    } else {
      pendingModelRefresh = true;
    }
    return 'applied';
  }

  async function updateGlobalEndpoint({ endpoint }: { endpoint: Endpoint }) {
    const previousEndpoint = _settings.value.endpoint;
    const nextEndpoint = cloneEndpoint({ endpoint });

    _settings.value.endpoint = nextEndpoint;
    const revision = globalDefaultRevision;
    unsavedGlobalDefaultRevision = revision;

    await storageService.updateSettings({
      updater: ({ current: curr }) => ({
        ...(curr || _settings.value),
        endpoint: cloneEndpoint({ endpoint: nextEndpoint }),
      }),
    });
    if (unsavedGlobalDefaultRevision === revision) {
      unsavedGlobalDefaultRevision = undefined;
    }

    if (!areEndpointsEqual({ left: previousEndpoint, right: nextEndpoint })) {
      await fetchModelIds({ mode: 'ensure' });
    }
  }

  async function updateSystemPrompt({ prompt }: { prompt: string }) {
    _settings.value.systemPrompt = prompt;
    await storageService.updateSettings({ updater: ({ current: curr }) => ({ ...(curr || _settings.value), systemPrompt: prompt }) });
  }

  async function updateStorageType({ type }: { type: StorageType }) {
    if (storageService.getCurrentType() !== type) {
      await storageService.switchProvider({ type });
    }
    const actualType = storageService.getCurrentType();
    if (_settings.value.storageType !== actualType) {
      _settings.value = { ..._settings.value, storageType: actualType };
    }
  }

  function setIsOnboardingDismissed({ dismissed }: { dismissed: boolean }) {
    _isOnboardingDismissed.value = dismissed;
  }

  function setOnboardingDraft({ draft }: { draft: { url: string, type: EndpointType, headers?: [string, string][], modelIds: string[], selectedModelId: string } | null }) {
    _onboardingDraft.value = draft;
  }

  function setHeavyContentAlertDismissed({ dismissed }: { dismissed: boolean }) {
    _settings.value.heavyContentAlertDismissed = dismissed;
    storageService.updateSettings({ updater: ({ current: curr }) => ({ ...(curr || _settings.value), heavyContentAlertDismissed: dismissed }) });
  }

  async function setFakeLmDebugModeStatus({ status }: {
    status: FakeLmDebugModeStatus,
  }): Promise<void> {
    _settings.value.experimental = {
      ..._settings.value.experimental,
      fakeLm: status,
    };

    await storageService.updateSettings({
      updater: ({ current: curr }) => {
        const base = curr ?? _settings.value;
        return {
          ...base,
          experimental: {
            ...base.experimental,
            fakeLm: status,
          },
        };
      },
    });

    scheduleFakeLmRuntimePrefetch({ status });
  }

  async function setLocale({ locale }: {
    locale: UiLocale,
  }): Promise<void> {
    const release = trackLocalePreparation({ locale });
    const operation = localeChangeQueue.catch(() => {
      // A failed locale change must not prevent a later explicit request.
    }).then(async () => {
      await prepareLocale({ locale });
      await updateExperimental({
        updater: ({ experimental }) => ({
          ...experimental,
          locale,
        }),
      });
      await setStringLocale({ locale });
    });
    localeChangeQueue = operation;
    try {
      await operation;
    } finally {
      release();
    }
  }

  async function setGlobalSearchScope({ scope }: {
    scope: GlobalSearchScopeSetting,
  }): Promise<void> {
    await updateExperimental({
      updater: ({ experimental }) => ({
        ...experimental,
        globalSearch: {
          ...experimental?.globalSearch,
          scope,
        },
      }),
    });
  }

  async function setGlobalSearchRoleFilter({ roleFilter }: {
    roleFilter: GlobalSearchRoleFilterSetting,
  }): Promise<void> {
    await updateExperimental({
      updater: ({ experimental }) => ({
        ...experimental,
        globalSearch: {
          ...experimental?.globalSearch,
          roleFilter,
        },
      }),
    });
  }

  async function setSearchPreviewMode({ mode }: {
    mode: SearchPreviewMode,
  }): Promise<void> {
    await updateExperimental({
      updater: ({ experimental }) => ({
        ...experimental,
        globalSearch: {
          ...experimental?.globalSearch,
          previewMode: mode,
        },
      }),
    });
  }

  async function setSearchContextSize({ size }: {
    size: SearchContextSize,
  }): Promise<void> {
    await updateExperimental({
      updater: ({ experimental }) => ({
        ...experimental,
        globalSearch: {
          ...experimental?.globalSearch,
          previewContextSize: size,
        },
      }),
    });
  }

  function __testOnlySetSettings({ newSettings }: { newSettings: Settings }) {
    _settings.value = clonePlainData({ value: newSettings });
  }

  function __testOnlyReset() {
    scheduledFakeLmRuntimePrefetch?.cancel();
    scheduledFakeLmRuntimePrefetch = undefined;
    _initialized.value = false;
    automaticModelRefresh.value = 'background';
    initialModelRefreshStarted = false;
    pendingModelRefresh = false;
    unsavedGlobalDefaultRevision = undefined;
    settingsPublishedWithoutPrefetch = undefined;
    _isOnboardingDismissed.value = false;
    _onboardingDraft.value = null;
    _settings.value = {
      ...DEFAULT_SETTINGS,
      storageType: 'local',
      endpoint: { ...DEFAULT_SETTINGS_ENDPOINT },
    } as Settings;
    availableModelIds.value = [];
    isFetchingModelIds.value = false;
    nextModelFetchRequestId = 0;
    latestModelFetchRequestId = 0;
    activeModelFetchCount = 0;
    initPromise = null;
    localeChangeQueue = Promise.resolve();
  }

  return {
    settings: readonly(_settings) as Readonly<Ref<Settings>>,
    captureModelLaunchDefaults,
    initializeModelLaunchDefaults,
    captureGlobalModelBinding,
    promoteGlobalModelBinding,
    promoteTemporaryModelDefault,
    synchronizeModelBindingSettings,
    initialized: readonly(_initialized),
    isOnboardingDismissed,
    onboardingDraft: readonly(_onboardingDraft) as Readonly<Ref<{ url: string, type: EndpointType, headers?: [string, string][], modelIds: string[], selectedModelId: string } | null>>,
    availableModelIds: readonly(availableModelIds) as Readonly<Ref<string[]>>,
    isFetchingModelIds: readonly(isFetchingModelIds),
    globalSearchScope,
    globalSearchRoleFilter,
    searchPreviewMode,
    searchContextSize,
    init,
    deferModelRefresh,
    resumeModelRefresh,
    save,
    updateExperimental,
    captureExperimentalStorage,
    updateExperimentalForStorage,
    fetchModelIds,
    updateProviderProfiles,
    updateGlobalModel,
    updateGlobalReasoningEffort,
    commitGlobalModelConnection,
    updateGlobalEndpoint,
    updateGlobalModelAndEndpoint,
    updateSystemPrompt,
    updateStorageType,
    setIsOnboardingDismissed,
    setOnboardingDraft,
    setHeavyContentAlertDismissed,
    setFakeLmDebugModeStatus,
    setLocale,
    setGlobalSearchScope,
    setGlobalSearchRoleFilter,
    setSearchPreviewMode,
    setSearchContextSize,
    ...((__BUILD_MODE_IS_TEST__ && {
      TEST_ONLY: {
        __testOnlyReset,
        __testOnlySetSettings,
      },
    }) || {}),
  };
}

// Export internal state and logic used only for testing here. Do not reference these in production logic.
// ESLint-required for TypeScript modules.
export const TEST_ONLY = {
};
