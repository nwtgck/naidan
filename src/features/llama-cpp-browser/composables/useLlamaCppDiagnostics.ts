import { conflictingSwaCacheSettings, isDiagnosticsEditValid, type DiagnosticsQueryConfig } from '@/features/llama-cpp-browser/diagnostics/query-parameters';
import { diagnosticsModelSelection, resolveDiagnosticsModels, type DiagnosticsModelSelection } from '@/features/llama-cpp-browser/diagnostics/model-selection';
import { buildAllowsGpuProfiling, gpuProfilingUnavailableReason } from '@/features/llama-cpp-browser/performance/profiling-mode';
import { resolvePerformanceModelInput } from '@/features/llama-cpp-browser/performance/model-input';
import { runtimeBuild } from 'virtual:llama-cpp-browser-core/runtime-build';
import { computed, onScopeDispose, ref, shallowRef, watch } from 'vue';
import { nanoid } from 'nanoid';
import { llamaCppBrowserResources, llamaCppBrowserService as service } from '@/features/llama-cpp-browser';
import { speechCppBrowserResources } from '@/features/speech-cpp-browser/resources';
import { stableDiffusionCppBrowserResources } from '@/features/stable-diffusion-cpp-browser/inference/engine';
import { promiseAllKeyed } from '@/utils/promise';
import { DEFAULT_LLAMA_CPP_BROWSER_ARCHITECTURE_OPTIMIZATIONS, type BrowserInferenceWorkerMode } from '@/01-models/types';
import { DEFAULT_LLAMA_CPP_BROWSER_MEMORY_POLICY } from '@/01-models/llama-cpp-browser-memory-policy';
import { useSettings } from '@/composables/useSettings';
import { getDownloadQueue, jobIsBusy } from '@/features/llama-cpp-browser/hugging-face/download-queue';
import { gpuProfilingProfile, mayUseQwen4Optimization, type LocalModel, type RuntimeOptions, runtimeOptionsSchema, usesWebGpu } from '@/features/llama-cpp-browser/types';
import { resolveProfilePreference, type ProfileCapabilities } from '@/features/llama-cpp-browser/runtime/profile-capabilities';
import { createCombinedPerformancePlan, createPerformancePlan, createVisionPerformancePlan } from '@/features/llama-cpp-browser/performance/plan';
import { createPerformanceRunner } from '@/features/llama-cpp-browser/performance/runner';
import { captureScopedArchive, createScopedExportTracker, type ScopedExport, type ScopedExportProgress } from '@/features/llama-cpp-browser/performance/scoped-export';
import { canDownloadDirectly, downloadReadableStream, downloadStreamDirectly } from '@/utils/stream-download';
import { runQ8Diagnostic } from '@/features/llama-cpp-browser/performance/run-q8-diagnostic';
import { currentQwen4NameMatching } from '@/features/llama-cpp-browser/performance/production-profile-probe';
import { qwen4ComparisonValues, resolveQwen4Selection, type OptimizationVariant } from '@/features/llama-cpp-browser/performance/optimization-variants';
import { protocolSchema, type MeasurementMode, type MemoryPolicyVariant, type PerformanceSnapshot, type PerformanceTrial } from '@/features/llama-cpp-browser/performance/types';

export function useLlamaCppDiagnostics() {
  const { settings, initialized } = useSettings();
  const models = shallowRef<LocalModel[]>([]), query = ref('');
  const defaultModelId = ref<string>();
  const inventoryReady = ref(false);
  const modelSelection = ref<DiagnosticsModelSelection>({ kind: 'default' });
  const selected = computed({
    get: () => resolveDiagnosticsModels({ selection: modelSelection.value, ids: models.value.map(model => model.modelId), defaultModel: defaultModelId.value }),
    set: (ids: string[]) => {
      modelSelection.value = { kind: 'explicit', ids: [...ids] };
    },
  });
  const includeText = ref(true), includeImages = ref(true);
  const repeats = ref(1), maxTokens = ref(64), timeoutMinutes = ref(15), notes = ref('');
  const longContext = ref<DiagnosticsQueryConfig['longContext']>();
  const modelDraft = ref('');
  const diagnostics = ref(true);
  const q2Placement = ref<DiagnosticsQueryConfig['q2Placement']>();
  const swaCache = ref<DiagnosticsQueryConfig['swaCache']>();
  const explicitQwen4Variants = shallowRef<DiagnosticsQueryConfig['qwen4OptimizationVariants']>();
  const qwen4Variants = computed<readonly OptimizationVariant[]>(() => explicitQwen4Variants.value ?? ['global']);
  const legacyQwen4Order = ref<DiagnosticsQueryConfig['qwen4Comparison']>();
  const explicitMode = ref<DiagnosticsQueryConfig['mode']>();
  const explicitMemoryPolicyVariants = shallowRef<DiagnosticsQueryConfig['memoryPolicyVariants']>();
  const memoryPolicyVariants = computed<readonly MemoryPolicyVariant[]>(() => explicitMemoryPolicyVariants.value ?? ['global']);
  const globalMemoryPolicy = computed(() => settings.value.experimental?.llamaCppBrowser?.memoryPolicy ?? DEFAULT_LLAMA_CPP_BROWSER_MEMORY_POLICY);
  const swaCacheConflicts = shallowRef<string[]>([]);
  const comparing = computed(() => q2Placement.value !== undefined || swaCache.value !== undefined);
  const chatSamplingProbe = computed(() => includeText.value && !comparing.value && qwen4Comparison.value === undefined);
  const qwen4DecodeProbe = computed(() => chatSamplingProbe.value && mode.value !== 'standard'
    && maxTokens.value >= 4 && requestedQwen4.value !== 'disabled');
  const hosted = buildAllowsGpuProfiling();
  const mode = ref<MeasurementMode>(hosted ? 'gpu-profile' : 'standard');
  const canSelectSharedWorker = hosted && typeof SharedWorker === 'function';
  const workerMode = ref<BrowserInferenceWorkerMode>('dedicated');
  const workerProfileProbeFailed = ref(false), probingWorkerProfiles = ref(false);
  const availableWorkerModes = computed(() => ({ dedicated: true, shared: canSelectSharedWorker && !workerProfileProbeFailed.value }));
  const measuredProfiles = shallowRef<{ workerMode: BrowserInferenceWorkerMode, capabilities: ProfileCapabilities }>();
  const capabilities = computed(() => measuredProfiles.value?.workerMode === workerMode.value ? measuredProfiles.value.capabilities : undefined);
  let profiledWorker: BrowserInferenceWorkerMode | undefined;
  let workerProfileProbe: AbortController | undefined;
  let modeInitialized = false;
  let refreshController: AbortController | undefined;
  const profilingUnavailableReason = computed(() => gpuProfilingUnavailableReason({ hosted, capabilities: capabilities.value }));
  const profilingSupported = computed(() => profilingUnavailableReason.value === undefined);
  const qwen4ComparisonSupported = computed(() => qwen4Comparison.value === undefined
    || capabilities.value?.profiles.some(entry => entry.profile === 'webgpu-wasm64-jspi' && entry.status === 'available') === true);
  const defaultProfile = service.getOptions().profile;
  const profile = ref<RuntimeOptions['profile']>(defaultProfile);
  const globalQwen4 = computed(() => initialized.value
    ? settings.value.experimental?.llamaCppBrowser?.architectureOptimizations?.qwen4
      ?? DEFAULT_LLAMA_CPP_BROWSER_ARCHITECTURE_OPTIMIZATIONS.qwen4
    : undefined);
  const qwen4Selection = computed(() => {
    const global = globalQwen4.value, variants = explicitQwen4Variants.value;
    return global && variants ? { global, variants } : undefined;
  });
  const qwen4Run = computed(() => qwen4Selection.value && resolveQwen4Selection({ selection: qwen4Selection.value, models: selectedModels.value, matching: currentQwen4NameMatching }));
  const qwen4Comparison = computed(() => qwen4Run.value?.order);
  const requestedQwen4 = computed(() => qwen4Run.value?.preference ?? globalQwen4.value);
  const qwen4ProfileSupported = computed(() => {
    const preference = mode.value === 'standard' && !comparing.value && qwen4Comparison.value === undefined ? profile.value : 'webgpu-wasm64-jspi';
    const plannedProfile = resolveProfilePreference({ preference, capabilities: capabilities.value }) ?? preference;
    return mayUseQwen4Optimization({ profile: plannedProfile });
  });
  const plannedQwen4 = computed(() => {
    if (!qwen4ProfileSupported.value) {
      return 'profile-unavailable';
    }
    switch (requestedQwen4.value) {
    case 'enabled': return 'planned-on';
    case 'disabled': return 'planned-off';
    case undefined: return 'checking';
    default: {
      const exhaustive: never = requestedQwen4.value;
      throw new Error(String(exhaustive));
    }
    }
  });
  const contextTokens = ref<number>();
  const visionBf16Storage = ref<RuntimeOptions['visionBf16Storage']>();
  const profileExplicit = ref(false);
  const profileConflict = computed(() => !comparing.value && qwen4Comparison.value === undefined
    && profileExplicit.value && mode.value !== 'standard' && profile.value !== 'auto' && profile.value !== 'webgpu-wasm64-jspi');
  const defaults = computed(() => ({
    includeText: true,
    includeImages: true,
    workerMode: 'dedicated' as const,
    mode: qwen4Comparison.value === undefined && profilingSupported.value ? 'gpu-profile' as const : 'standard' as const,
    repeats: 1,
    maxTokens: 64,
    timeoutMinutes: 15,
    longContext: undefined,
    placement: legacyQwen4Order.value === undefined,
    modelFilter: '',
    profile: defaultProfile,
    contextTokens: undefined,
    visionBf16Storage: undefined,
    notes: '',
  }));
  function applyMeasurementConfiguration({ variants, order, measurementMode, placement }: {
    variants: DiagnosticsQueryConfig['qwen4OptimizationVariants'], order: DiagnosticsQueryConfig['qwen4Comparison'],
    measurementMode: DiagnosticsQueryConfig['mode'], placement: boolean | undefined,
  }): void {
    legacyQwen4Order.value = comparing.value ? undefined : order;
    explicitQwen4Variants.value = comparing.value ? undefined : variants
      ?? (order === undefined ? undefined : qwen4ComparisonValues[order]);
    explicitMode.value = measurementMode;
    mode.value = swaCache.value !== undefined ? 'standard' : (measurementMode ?? defaults.value.mode);
    diagnostics.value = swaCache.value === undefined && (placement ?? defaults.value.placement);
  }
  function applyConfiguration({ config }: { config: DiagnosticsQueryConfig }): void {
    const { modelIds: _modelIds, allModels: _allModels, modelFilter, includeText: text, includeImages: images, mode: measurementMode, workerMode: workerSelection, repeats: count, maxTokens: limit,
      timeoutMinutes: timeout, longContext: contextWorkload, placement, q2Placement: placementComparison, swaCache: cacheComparison, qwen4Comparison: optimizationComparison, qwen4OptimizationVariants, memoryPolicyVariants: variants, profile: preference, contextTokens: context, visionBf16Storage: storage, notes: memo, ...unhandled } = config;
    unhandled satisfies Record<PropertyKey, never>;
    workerMode.value = workerSelection ?? defaults.value.workerMode;
    modelSelection.value = diagnosticsModelSelection({ config });
    query.value = modelFilter ?? defaults.value.modelFilter;
    q2Placement.value = placementComparison;
    swaCache.value = cacheComparison;
    swaCacheConflicts.value = conflictingSwaCacheSettings({ config });
    includeText.value = comparing.value || (text ?? defaults.value.includeText);
    includeImages.value = !comparing.value && (images ?? defaults.value.includeImages);
    applyMeasurementConfiguration({ variants: qwen4OptimizationVariants, order: optimizationComparison, measurementMode, placement });
    explicitMemoryPolicyVariants.value = variants;
    modeInitialized = cacheComparison !== undefined || measurementMode !== undefined;
    repeats.value = count ?? defaults.value.repeats;
    maxTokens.value = limit ?? defaults.value.maxTokens;
    timeoutMinutes.value = timeout ?? defaults.value.timeoutMinutes;
    longContext.value = contextWorkload;
    profile.value = preference ?? defaults.value.profile;
    profileExplicit.value = preference !== undefined;
    contextTokens.value = context;
    visionBf16Storage.value = storage;
    notes.value = memo ?? defaults.value.notes;
  }
  function configurationEdited({ config }: { config: DiagnosticsQueryConfig }): void {
    workerMode.value = config.workerMode ?? defaults.value.workerMode;
    explicitMemoryPolicyVariants.value = config.memoryPolicyVariants;
    explicitMode.value = config.mode;
    if (!comparing.value && (config.qwen4Comparison !== legacyQwen4Order.value
      || config.qwen4OptimizationVariants && config.qwen4OptimizationVariants !== explicitQwen4Variants.value
      || !config.qwen4Comparison && !config.qwen4OptimizationVariants && explicitQwen4Variants.value)) {
      applyMeasurementConfiguration({ variants: config.qwen4OptimizationVariants, order: config.qwen4Comparison, measurementMode: config.mode, placement: config.placement });
    }
    // Only explicit actions, not probes or inventory updates, establish intent.
    modeInitialized = swaCache.value !== undefined || config.mode !== undefined;
    profileExplicit.value = config.profile !== undefined;
  }
  const running = ref(false), stopping = ref(false), exporting = ref(false), loading = ref(false), error = ref('');
  const downloadStarted = ref(false), pageHidden = ref(document.hidden);
  const snapshot = shallowRef<PerformanceSnapshot>(), current = shallowRef<PerformanceTrial>();
  const preview = ref('');
  const scopedExports = shallowRef<ScopedExportProgress>();
  const directDownload = ref<'checking' | 'available' | 'unavailable'>('checking');
  let exportTracker: ReturnType<typeof createScopedExportTracker> | undefined;
  const queue = getDownloadQueue();
  let disposed = false;
  let currentLive: PerformanceTrial | undefined;
  let startController: AbortController | undefined;
  let exportController: AbortController | undefined;
  let downloadProbe: AbortController | undefined;
  let partialExportCount = 0;
  const filteredModels = computed(() => models.value.filter(model => model.modelId.toLocaleLowerCase().includes(query.value.trim().toLocaleLowerCase())));
  const draftResolution = computed(() => resolvePerformanceModelInput({ text: modelDraft.value, models: models.value, selected: selected.value }));
  const modelInputError = computed(() => draftResolution.value.errors.join('\n'));
  const modelsById = computed(() => new Map(models.value.map(model => [model.modelId, model])));
  const selectedModels = computed(() => draftResolution.value.selected.flatMap(id => {
    const model = modelsById.value.get(id);
    return model ? [model] : [];
  }));
  const otherWork = computed(() => !running.value && queue.jobs.value.some(job => jobIsBusy({ job })));
  const valid = computed(() => !draftResolution.value.errors.length && selectedModels.value.length > 0 && selectedModels.value.length === draftResolution.value.selected.length
    && notes.value.length <= 10000 && new Set(selectedModels.value.map(model => model.modelId)).size === selectedModels.value.length
    && !swaCacheConflicts.value.length
    && !profileConflict.value && runtimeOptionsSchema.safeParse({ profile: profile.value, contextTokens: contextTokens.value, visionBf16Storage: visionBf16Storage.value }).success
    // The runner accepts millisecond precision; the page/URL accepts whole
    // minutes. Do not run a fractional draft that the URL codec rejected.
    && isDiagnosticsEditValid({ patch: { timeoutMinutes: timeoutMinutes.value } })
    && protocolSchema.safeParse({ mode: mode.value, repeats: repeats.value, maxTokens: maxTokens.value, timeoutMs: timeoutMinutes.value * 60000 }).success);
  const canStart = computed(() => inventoryReady.value && !running.value && !exporting.value && !loading.value && !otherWork.value && valid.value
    && (includeText.value || includeImages.value)
    && initialized.value && !probingWorkerProfiles.value && availableWorkerModes.value[workerMode.value]
    && qwen4ComparisonSupported.value
    && (comparing.value || mode.value === 'standard' || profilingSupported.value));
  // Resolve a newly selected model or a changed global preference without
  // rewriting the URL or overriding an explicitly selected measurement mode.
  watch(qwen4Comparison, () => {
    if (!running.value && !comparing.value && explicitMode.value === undefined) {
      mode.value = defaults.value.mode;
    }
  });
  // Preview and execute the same steps. This includes model-specific probes,
  // continuations, and placement observations outside the timed comparisons.
  const plannedWorkload = computed(() => {
    if (!valid.value || !initialized.value || !(includeText.value || includeImages.value)) {
      return undefined;
    }
    const createPlan = includeText.value
      ? (includeImages.value ? createCombinedPerformancePlan : createPerformancePlan)
      : createVisionPerformancePlan;
    const qwen4 = globalQwen4.value;
    const memoryPolicy = globalMemoryPolicy.value;
    return createPlan({
      id: 'preview',
      createdAt: '',
      models: selectedModels.value,
      settings: {
        mode: mode.value,
        workerMode: workerMode.value,
        repeats: repeats.value,
        maxTokens: maxTokens.value,
        timeoutMs: timeoutMinutes.value * 60000,
        diagnostics: diagnostics.value ? 'placement' : 'none',
        ...(!includeText.value || comparing.value || longContext.value === undefined ? {} : { longContext: longContext.value, prefillMicrobatchProbe: true }),
        ...(q2Placement.value === undefined ? {} : { q2Placement: q2Placement.value }),
        ...(swaCache.value === undefined ? {} : { swaCache: swaCache.value }),
        ...(qwen4Selection.value === undefined ? {} : { qwen4Selection: qwen4Selection.value }),
        ...(explicitMemoryPolicyVariants.value === undefined ? {} : { memoryPolicyVariants: explicitMemoryPolicyVariants.value }),
        ...(chatSamplingProbe.value ? { chatSamplingProbe: true } : {}),
        ...(includeText.value && chatSamplingProbe.value ? { gpuProductionProbe: true } : {}),
        ...(qwen4DecodeProbe.value ? { qwen4DecodeProbe: true } : {}),
      },
      options: { profile: profile.value, memoryPolicy, ...(contextTokens.value !== undefined ? { contextTokens: contextTokens.value } : {}), ...(visionBf16Storage.value !== undefined ? { visionBf16Storage: visionBf16Storage.value } : {}), ...(qwen4 === undefined ? {} : { architectureOptimizations: { qwen4 } }) },
      notes: '',
    });
  });
  const callCount = computed(() => plannedWorkload.value?.steps.length ?? 0);
  const runner = createPerformanceRunner({
    service,
    runKernelDiagnostic: runQ8Diagnostic,
    now: () => performance.now(),
    date: () => new Date().toISOString(),
    hidden: () => document.hidden,
    waitUntilVisible: async ({ signal }) => {
      signal.throwIfAborted();
      if (!document.hidden) {
        return;
      }
      await new Promise<void>((resolve, reject) => {
        const clean = () => {
          document.removeEventListener('visibilitychange', changed);
          signal.removeEventListener('abort', aborted);
        };
        const changed = () => {
          if (!document.hidden) {
            clean();
            resolve();
          }
        };
        const aborted = () => {
          clean();
          reject(new DOMException('Aborted', 'AbortError'));
        };
        document.addEventListener('visibilitychange', changed);
        signal.addEventListener('abort', aborted, { once: true });
        if (signal.aborted) {
          aborted();
        } else {
          changed();
        }
      });
    },
    scopeFinished: ({ scope }) => {
      if (!disposed && exportTracker?.record({ scope })) {
        scopedExports.value = exportTracker.progress({ ended: false });
      }
    },
    publish: ({ snapshot: value, current: trial }) => {
      if (disposed) {
        return;
      }
      // Trials are append-only; a fresh shell notifies the UI without copying
      // all previous attempts on each publication. Download takes its own copy.
      snapshot.value = { ...value };
      switch (value.status) {
      case 'running': break;
      case 'completed': case 'cancelled':
        scopedExports.value = exportTracker?.progress({ ended: true });
        break;
      default: {
        const exhaustive: never = value.status;
        throw new Error(String(exhaustive));
      }
      }
      currentLive = trial;
      current.value = trial ? { ...trial } : undefined;
    },
  });
  const canInterruptCurrent = computed(() => !!current.value && running.value && !stopping.value
    && runner.canInterruptCurrent({ trialId: current.value.id }));
  const interruptionPending = computed(() => running.value && snapshot.value?.trials.some(trial => trial.interruption?.recovery === 'pending') === true);
  function interruptCurrent({ trialId }: { trialId: string }): boolean {
    return !disposed && running.value && !stopping.value && runner.interruptCurrent({ trialId });
  }
  const visibilityChanged = () => {
    pageHidden.value = document.hidden;
    runner.visibilityChanged();
  };
  document.addEventListener('visibilitychange', visibilityChanged);
  const previewTimer = setInterval(() => {
    if (!running.value || document.hidden) {
      return;
    }
    current.value = currentLive ? { ...currentLive } : undefined;
    preview.value = currentLive ? `${currentLive.partialReasoning}\n${currentLive.partialText}`.slice(-3000) : '';
  }, 250);
  async function probeMeasurementProfiles(): Promise<void> {
    workerProfileProbe?.abort();
    const requested = workerMode.value;
    const controller = new AbortController();
    workerProfileProbe = controller;
    probingWorkerProfiles.value = true;
    workerProfileProbeFailed.value = false;
    try {
      if (!availableWorkerModes.value[requested]) {
        measuredProfiles.value = undefined;
        return;
      }
      const detected = await service.probeProfiles({ signal: controller.signal, purpose: 'measurement', workerMode: requested });
      if (!disposed && !controller.signal.aborted) {
        measuredProfiles.value = { workerMode: requested, capabilities: detected };
      }
    } catch {
      if (!disposed && !controller.signal.aborted) {
        measuredProfiles.value = undefined;
        workerProfileProbeFailed.value = true;
      }
    } finally {
      if (workerProfileProbe === controller) {
        workerProfileProbe = undefined;
        probingWorkerProfiles.value = false;
        profiledWorker = requested;
        // An explicit URL choice remains visible even if this Worker cannot run it.
        if (!modeInitialized && !disposed) {
          mode.value = defaults.value.mode;
          modeInitialized = true;
        }
      }
    }
  }
  watch([workerMode, running], ([requested, measuring], [previous]) => {
    if (!measuring && inventoryReady.value && (requested !== previous || requested !== profiledWorker)) {
      void probeMeasurementProfiles();
    }
  });
  async function refresh({ defaultModel }: { defaultModel: string | undefined }): Promise<void> {
    if (running.value || loading.value || disposed) {
      return;
    }
    loading.value = true;
    inventoryReady.value = false;
    error.value = '';
    const control = new AbortController();
    refreshController = control;
    try {
      const found = await service.listModelEntries({ signal: control.signal });
      if (disposed) {
        return;
      }
      models.value = found;
      inventoryReady.value = true;
      defaultModelId.value = defaultModel;
      await probeMeasurementProfiles();
    } catch (cause) {
      if (!disposed) {
        error.value = cause instanceof Error ? cause.message : String(cause);
      }
    } finally {
      if (!disposed) {
        loading.value = false;
      }
      refreshController = undefined;
    }
  }
  async function refreshDownloadAvailability(): Promise<void> {
    downloadProbe?.abort();
    const probe = new AbortController();
    downloadProbe = probe;
    try {
      const available = await canDownloadDirectly({ signal: probe.signal });
      if (!disposed && !probe.signal.aborted) {
        directDownload.value = available ? 'available' : 'unavailable';
      }
    } catch {
      if (!disposed && !probe.signal.aborted) {
        directDownload.value = 'unavailable';
      }
    } finally {
      if (downloadProbe === probe) {
        downloadProbe = undefined;
      }
    }
  }
  const downloadWorkers = navigator.serviceWorker;
  downloadWorkers?.addEventListener('controllerchange', refreshDownloadAvailability);
  void refreshDownloadAvailability();
  async function download({ selection }: { selection: ScopedExport | undefined }): Promise<void> {
    const value = snapshot.value;
    if (!value || exporting.value || disposed) {
      return;
    }
    const available = scopedExports.value?.rows.find(row => row.modelIndex === selection?.modelIndex)
      ?.actions.find(action => action.kind === selection?.kind);
    if (selection && (!available || directDownload.value !== 'available')) {
      return;
    }
    exporting.value = true;
    error.value = '';
    downloadStarted.value = false;
    const control = new AbortController();
    exportController = control;
    try {
      const capturedAt = new Date();
      // Fix the input before imports or the destination picker can yield. Closed
      // model scopes only need to copy their containers, even during a live run.
      const capture = () => {
        if (available) {
          const capture = captureScopedArchive({ snapshot: value, selection: available });
          let statusSuffix: string;
          switch (capture.scope.status) {
          case 'complete': statusSuffix = '';
            break;
          case 'partial': statusSuffix = '-partial';
            break;
          default: {
            const exhaustive: never = capture.scope.status;
            throw new Error(String(exhaustive));
          }
          }
          return { ...capture, suffix: `-model-${capture.scope.modelIndex + 1}-${capture.scope.kind}${statusSuffix}` };
        }
        switch (value.status) {
        case 'running': return { snapshot: structuredClone(value), scope: undefined, suffix: `-partial-${++partialExportCount}` };
        case 'completed': case 'cancelled': return { snapshot: value, scope: undefined, suffix: '' };
        default: {
          const exhaustive: never = value.status;
          throw new Error(String(exhaustive));
        }
        }
      };
      const { snapshot: captured, scope, suffix } = (() => {
        // Copying the evidence can compete with inference. End this interval
        // before waiting for either the destination or the archive module.
        runner.beginArchiveExport();
        try {
          return capture();
        } finally {
          runner.endArchiveExport();
        }
      })();
      const filename = `naidan-llama-cpp-browser-diagnostics-${captured.plan.id}${suffix}.zip`;
      const openStream = async () => {
        const { createPerformanceArchiveStream } = await import('@/features/llama-cpp-browser/performance/archive');
        control.signal.throwIfAborted();
        runner.beginArchiveExport();
        return createPerformanceArchiveStream({ snapshot: captured, scope, capturedAt, signal: control.signal });
      };
      if (scope === undefined) {
        await downloadReadableStream({ stream: await openStream(), filename, size: undefined, signal: control.signal });
      } else {
        // Call before awaiting imports to preserve the native picker's activation.
        const outcome = await downloadStreamDirectly({ openStream, filename, signal: control.signal });
        switch (outcome) {
        case 'saved': break;
        case 'cancelled': return;
        default: {
          const exhaustive: never = outcome;
          throw new Error(String(exhaustive));
        }
        }
      }
      if (!disposed) {
        downloadStarted.value = true;
      }
    } catch (cause) {
      if (!disposed) {
        error.value = cause instanceof Error ? cause.message : String(cause);
      }
    } finally {
      runner.endArchiveExport();
      exportController = undefined;
      if (!disposed) {
        exporting.value = false;
      }
    }
  }
  function commitModels(): boolean {
    if (running.value || exporting.value) {
      return false;
    }
    if (!modelDraft.value.trim()) {
      return !draftResolution.value.errors.length;
    }
    const result = draftResolution.value;
    if (result.errors.length) {
      return false;
    }
    selected.value = [...result.selected];
    modelDraft.value = '';
    return true;
  }
  function pasteModels({ event }: { event: ClipboardEvent }): void {
    if (running.value || exporting.value) {
      return;
    }
    const pasted = event.clipboardData?.getData('text') ?? '';
    if (!pasted.length) {
      return;
    }
    // Match the Transformers.js investigation: paste appends whole model lines,
    // not text at the caret. A malformed batch remains an editable draft.
    const combined = modelDraft.value.trim().length ? `${modelDraft.value}\n${pasted}` : pasted;
    event.preventDefault();
    modelDraft.value = combined;
    commitModels();
  }
  function keydownModels({ event }: { event: KeyboardEvent }): void {
    if (running.value || exporting.value || event.key !== 'Enter' || event.shiftKey || event.isComposing || event.keyCode === 229) {
      return;
    }
    event.preventDefault();
    commitModels();
  }
  async function copyModels(): Promise<void> {
    if (draftResolution.value.errors.length || !selectedModels.value.length) {
      return;
    }
    try {
      // Copy the same modelId values that are displayed and accepted on paste.
      // Include a valid uncommitted draft.
      await navigator.clipboard.writeText(selectedModels.value.map(model => model.modelId).join('\n'));
    } catch { /* Clipboard failure is non-semantic and must not change the list. */ }
  }
  function stop(): void {
    if (!running.value) {
      return;
    }
    stopping.value = true;
    startController?.abort();
    runner.stop();
  }
  async function start(): Promise<void> {
    if (!canStart.value || disposed || !commitModels()) {
      return;
    }
    // Capture the form before any await, including capability detection.
    const prepared = plannedWorkload.value;
    if (!prepared) {
      return;
    }
    let plan = { ...prepared, id: nanoid(), createdAt: new Date().toISOString(), notes: notes.value };
    const environment: PerformanceSnapshot['environment'] = {
      appVersion: __APP_VERSION__,
      appSource: { ...__APP_SOURCE__ },
      buildMode: hosted ? 'hosted' : 'standalone',
      userAgent: navigator.userAgent,
      hardwareConcurrency: navigator.hardwareConcurrency,
      crossOriginIsolated: globalThis.crossOriginIsolated === true,
      timeOrigin: performance.timeOrigin,
      runtimeBuild,
    };
    running.value = true;
    stopping.value = false;
    downloadStarted.value = false;
    error.value = '';
    preview.value = '';
    snapshot.value = undefined;
    scopedExports.value = undefined;
    exportTracker = undefined;
    partialExportCount = 0;
    const control = new AbortController();
    startController = control;
    let wakeLock: WakeLockSentinel | undefined;
    let acceptWakeLock = true;
    let startedRunner = false;
    try {
      // A diagnostic deliberately stops even active C++ inference. Waiting for
      // every release keeps chat, image and speech allocations out of the run.
      const releases = await promiseAllKeyed({
        'llama.cpp': llamaCppBrowserResources.release().catch(() => 'failed' as const),
        'stable-diffusion.cpp': stableDiffusionCppBrowserResources.release().catch(() => 'failed' as const),
        'speech.cpp': speechCppBrowserResources.release().catch(() => 'failed' as const),
      });
      control.signal.throwIfAborted();
      const unsuccessful = Object.entries(releases).flatMap(([engine, result]) => result === 'failed' || result === 'busy' ? [engine] : []);
      if (unsuccessful.length) {
        throw new Error(`Could not release ${unsuccessful.join(', ')} before measurement`);
      }
      // The comparison pins the ordinary profile. Let each scope report any
      // load or capability failure into that arm's archive evidence.
      if (plan.settings.q2Placement === undefined && plan.settings.swaCache === undefined) {
        const capabilities = await service.probeProfiles({ signal: control.signal, purpose: 'measurement', workerMode: plan.settings.workerMode });
        control.signal.throwIfAborted();
        if (plan.settings.mode === 'gpu-profile' || plan.settings.mode === 'both') {
          for (const required of [gpuProfilingProfile, 'webgpu-wasm64-jspi'] as const) {
            const entry = capabilities.profiles.find(entry => entry.profile === required);
            switch (entry?.status) {
            case 'available': break;
            case 'unavailable': throw new Error(`GPU profiling is unavailable: ${entry.reason}`);
            case undefined: throw new Error('GPU profiling is unavailable: profiling-artifact');
            default: {
              const exhaustive: never = entry;
              throw new Error(String(exhaustive));
            }
            }
          }
        }
        const concrete = resolveProfilePreference({ preference: plan.options.profile, capabilities });
        if (!concrete || (plan.options.profile === 'auto' && !usesWebGpu({ profile: concrete }))) {
          throw new Error('WebGPU is unavailable. Select an explicit CPU profile only for a CPU measurement.');
        }
        plan = { ...plan, options: { ...plan.options, profile: concrete } };
      }
      try {
        // Optional browser cooperation must not block starting or stopping a run.
        void navigator.wakeLock?.request('screen').then(lock => {
          if (!acceptWakeLock || control.signal.aborted || disposed) {
            void lock.release().catch(() => {});
          } else {
            wakeLock = lock;
          }
        }).catch(() => {});
      } catch { /* Optional; visibility is recorded independently. */ }
      control.signal.throwIfAborted();
      exportTracker = createScopedExportTracker({ plan });
      scopedExports.value = exportTracker.progress({ ended: false });
      startedRunner = true;
      await runner.start({ plan, environment });
    } catch (cause) {
      if (!disposed) {
        error.value = cause instanceof Error ? cause.message : String(cause);
        if (!startedRunner) {
          snapshot.value = {
            plan,
            environment,
            status: control.signal.aborted ? 'cancelled' : 'completed',
            trials: [],
            modelErrors: plan.models.map((_, modelIndex) => ({ modelIndex, error: error.value })),
          };
        }
      }
    } finally {
      acceptWakeLock = false;
      // Optional browser cooperation must not hold completed results hostage.
      // A pending release has no ownership of the inference lane.
      try {
        void wakeLock?.release().catch(() => {});
      } catch { /* Best effort, including synchronous platform errors. */ }
      startController = undefined;
      if (!disposed) {
        running.value = false;
        stopping.value = false;
        current.value = undefined;
      }
    }
    // Export is intentionally a user action, never completion/cleanup work.
  }
  onScopeDispose(() => {
    disposed = true;
    startController?.abort();
    refreshController?.abort();
    workerProfileProbe?.abort();
    exportController?.abort();
    downloadProbe?.abort();
    downloadWorkers?.removeEventListener('controllerchange', refreshDownloadAvailability);
    runner.stop();
    clearInterval(previewTimer);
    document.removeEventListener('visibilitychange', visibilityChanged);
  });
  return {
    applyConfiguration,
    configurationEdited,
    defaults,
    modelSelection,
    contextTokens,
    visionBf16Storage,
    profileConflict,
    includeText,
    includeImages,
    canInterruptCurrent,
    interruptionPending,
    interruptCurrent,
    mode,
    workerMode,
    canSelectSharedWorker,
    probingWorkerProfiles,
    availableWorkerModes,
    comparing,
    q2Placement,
    qwen4Comparison,
    qwen4ComparisonSupported,
    qwen4Variants,
    globalQwen4,
    memoryPolicyVariants,
    globalMemoryPolicy,
    plannedQwen4,
    swaCache,
    swaCacheConflicts,
    profilingUnavailableReason,
    profilingSupported,
    modelDraft,
    modelInputError,
    diagnostics,
    commitModels,
    pasteModels,
    keydownModels,
    copyModels,
    models,
    selected,
    query,
    repeats,
    maxTokens,
    timeoutMinutes,
    longContext,
    notes,
    profile,
    running,
    stopping,
    exporting,
    loading,
    error,
    downloadStarted,
    pageHidden,
    snapshot,
    current,
    preview,
    filteredModels,
    selectedModels,
    otherWork,
    canStart,
    callCount,
    scopedExports,
    directDownload,
    refresh,
    download,
    start,
    stop,
    ...((__BUILD_MODE_IS_TEST__ && { TEST_ONLY: {} }) || {}),
  };
}

export const TEST_ONLY = {
};
