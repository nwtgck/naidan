<script setup lang="ts">
import ModelExecutionBadge from './ModelExecutionBadge.vue';
import LlamaCppBrowserScopedResults from './LlamaCppBrowserScopedResults.vue';
import PerformanceTrialResources from './PerformanceTrialResources.vue';
import { observedModelExecution, observedQwen4Optimization } from '@/features/llama-cpp-browser/performance/model-execution';
import { useRouter } from 'vue-router';
import { useDiagnosticsQuery } from '@/features/llama-cpp-browser/composables/useDiagnosticsQuery';
import type { DiagnosticsQueryConfig } from '@/features/llama-cpp-browser/diagnostics/query-parameters';
import { minimumChatContextTokens, maximumChatContextTokens, visionBf16StorageSchema } from '@/features/llama-cpp-browser/types';
import SettingsChoiceControl from '@/components/SettingsChoiceControl.vue';
import { profileFeatures } from '@/features/llama-cpp-browser/runtime/profile-capabilities';
import { ArrowLeftIcon, ChevronDownIcon, ChevronRightIcon, CopyIcon, DownloadIcon, GaugeIcon, PlayIcon, SquareIcon, XIcon } from 'lucide-vue-next';
import LlamaCppBrowserModelLoadProgress from './LlamaCppBrowserModelLoadProgress.vue';
import { computed, onBeforeUnmount, onMounted, ref } from 'vue';
import { lazyStrings } from '@/strings';
import { useLlamaCppDiagnostics } from '@/features/llama-cpp-browser/composables/useLlamaCppDiagnostics';
import { selectableProfiles } from '@/features/llama-cpp-browser/runtime/profile-policy';
import { trialRates } from '@/features/llama-cpp-browser/performance/summary';
import { isGpuProfileTrial } from '@/features/llama-cpp-browser/performance/gpu-profile-summary';
import { observeLongContext } from '@/features/llama-cpp-browser/performance/long-context';
import { optimizationValue, optimizationVariantSchema, type OptimizationVariant } from '@/features/llama-cpp-browser/performance/optimization-variants';
import { isQwen4DiagnosticModel } from '@/features/llama-cpp-browser/performance/production-profile-probe';
import { memoryPolicyVariantSchema, type Qwen4Preference, type MemoryPolicyVariant, type PerformanceTrial } from '@/features/llama-cpp-browser/performance/types';
import type { LlamaCppBrowserMemoryPolicy } from '@/01-models/llama-cpp-browser-memory-policy';

const workerModeLabels = { dedicated: 'DedicatedWorker', shared: 'SharedWorker' } satisfies Record<NonNullable<PerformanceTrial['workerMode']>, string>;

const props = defineProps<{ defaultModel: string | undefined }>();
const router = useRouter();
const view = useLlamaCppDiagnostics();
const { contextTokens, visionBf16Storage, profileConflict, includeText, includeImages, canInterruptCurrent, interruptionPending, mode, workerMode, canSelectSharedWorker, availableWorkerModes, probingWorkerProfiles, comparing, q2Placement, qwen4Comparison, qwen4ComparisonSupported, plannedQwen4, qwen4Variants, globalQwen4, swaCache, swaCacheConflicts, profilingUnavailableReason, profilingSupported, modelDraft, modelInputError, diagnostics, models, selected, query, repeats, maxTokens, timeoutMinutes, longContext, notes, profile, running, stopping, exporting,
  loading, error, downloadStarted, pageHidden, snapshot, current, preview, filteredModels, otherWork, canStart, callCount, selectedModels, memoryPolicyVariants, globalMemoryPolicy, scopedExports, directDownload } = view;
const memoryPolicyLabels = computed(() => ({
  'memory-saving': lazyStrings.LlamaCppBrowserMemorySettings__memory_saving(),
  balanced: lazyStrings.LlamaCppBrowserMemorySettings__balanced(),
  'speed-priority': lazyStrings.LlamaCppBrowserMemorySettings__speed_priority(),
}) satisfies Record<LlamaCppBrowserMemoryPolicy, string | undefined>);

function memoryPolicyText({ variant, global }: { variant: MemoryPolicyVariant, global: LlamaCppBrowserMemoryPolicy | undefined }): string | undefined {
  switch (variant) {
  case 'global': {
    const label = lazyStrings.llamaCppDiagnostics__use_global_memory_preference();
    const policy = global === undefined ? undefined : memoryPolicyLabels.value[global];
    return label && policy ? `${label} (${policy})` : label;
  }
  default: return memoryPolicyLabels.value[variant];
  }
}

const plannedMemoryPolicyText = computed(() => memoryPolicyVariants.value
  .flatMap(variant => memoryPolicyText({ variant, global: globalMemoryPolicy.value }) ?? []).join(' · '));

function toggleMemoryPolicy({ variant }: { variant: MemoryPolicyVariant }): void {
  const selected = memoryPolicyVariants.value;
  const next = selected.includes(variant) ? selected.filter(value => value !== variant) : [...selected, variant];
  if (next.length) {
    settingsEdited({ patch: { memoryPolicyVariants: next.length === 1 && next[0] === 'global' ? undefined : next } });
  }
}

const longContextEnabled = computed({
  get: () => longContext.value === '16k',
  set: (enabled: boolean) => {
    longContext.value = enabled ? '16k' : undefined;
  },
});

function optimizationLabel({ value }: { value: Qwen4Preference }): string | undefined {
  const states = { enabled: 'option-on', disabled: 'option-off' } as const;
  return lazyStrings.llamaCppPerformance__qwen4_optimization_status({ state: states[value] });
}

function optimizationVariantText({ variant, global }: { variant: OptimizationVariant, global: Qwen4Preference | undefined }): string | undefined {
  switch (variant) {
  case 'global': {
    const label = lazyStrings.llamaCppDiagnostics__use_global_memory_preference();
    const value = global && optimizationLabel({ value: global });
    return label && value ? `${label} (${value})` : label;
  }
  default: return optimizationLabel({ value: variant });
  }
}

function toggleQwen4Variant({ variant }: { variant: OptimizationVariant }): void {
  const selected = qwen4Variants.value;
  const next = selected.includes(variant) ? selected.filter(value => value !== variant) : [...selected, variant];
  if (next.length) {
    settingsEdited({ patch: { qwen4Comparison: undefined, qwen4OptimizationVariants: next.length === 1 && next[0] === 'global' ? undefined : next } });
  }
}

const measurementProfile = computed({
  get: () => {
    if (comparing.value || qwen4Comparison.value !== undefined) {
      return 'webgpu-wasm64-jspi';
    }
    switch (mode.value) {
    case 'standard': return profile.value;
    case 'both': case 'gpu-profile': return 'webgpu-wasm64-jspi';
    default: {
      const exhaustive: never = mode.value;
      throw new Error(String(exhaustive));
    }
    }
  },
  set: (value: typeof profile.value) => {
    switch (mode.value) {
    case 'standard': profile.value = value;
      break;
    case 'both': case 'gpu-profile': break;
    default: {
      const exhaustive: never = mode.value;
      throw new Error(String(exhaustive));
    }
    }
  },
});
const outputLimit = computed({
  get: () => includeText.value ? maxTokens.value : Math.min(32, maxTokens.value),
  set: (value: number) => {
    maxTokens.value = value;
  },
});
const operationDiagnostic = computed({
  get: () => includeText.value && diagnostics.value,
  set: (value: boolean) => {
    diagnostics.value = value;
  },
});
const heading = ref<HTMLElement>();
// Lock the form throughout Start, including the URL commit before running is
// set. Ordinary URL edits stay editable so rapid typing does not lose focus.
const preparingRun = ref(false);
const visibleTrialCount = ref(100);
const visibleTrials = computed(() => snapshot.value?.trials.slice(0, visibleTrialCount.value) ?? []);
// Publications replace the snapshot shell, but the frozen plan keeps its identity.
const plan = computed(() => snapshot.value?.plan);
const stepsById = computed(() => new Map(plan.value?.steps.map(step => [step.id, step])));
const finishedCount = computed(() => snapshot.value?.trials.filter(trial => trial.status !== 'running').length ?? 0);
const currentStep = computed(() => current.value ? stepsById.value.get(current.value.stepId) : undefined);
const profilingUnavailableText = computed(() => {
  if (loading.value) {
    return lazyStrings.llamaCppPerformance__checking_profiling_support();
  }
  const reason = profilingUnavailableReason.value;
  switch (reason) {
  case undefined: return undefined;
  case 'standalone': return lazyStrings.llamaCppPerformance__profiling_requires_hosted_mode();
  case 'profiling-artifact': return lazyStrings.llamaCppPerformance__profiling_runtime_not_installed();
  case 'wasm': case 'memory64': case 'jspi': case 'webgpu': case 'shader-f16': case 'brotli': case 'storage': case 'worker': case 'timestamp-query':
    return lazyStrings.llamaCppBrowser__unavailable_feature({ feature: profileFeatures[reason] });
  default: {
    const exhaustive: never = reason;
    throw new Error(String(exhaustive));
  }
  }
});
const phaseLabel = computed(() => {
  const phase = current.value?.lastProgress?.phase;
  switch (phase) {
  case undefined: return undefined;
  case 'initializing': return lazyStrings.llamaCppBrowser__initializing();
  case 'loading': return lazyStrings.llamaCppBrowser__loading();
  case 'prefill': return lazyStrings.llamaCppBrowser__prefill();
  case 'importing': return lazyStrings.llamaCppBrowser__importing();
  case 'generating': case 'decoding-audio': return lazyStrings.llamaCppBrowser__generating();
  default: {
    const exhaustive: never = phase;
    throw new Error(String(exhaustive));
  }
  }
});

function stepFor({ trial }: { trial: PerformanceTrial }) {
  return stepsById.value.get(trial.stepId);
}

const qwen4StateBySelection = {
  enabled: { enabled: 'using', disabled: 'using' },
  disabled: { enabled: 'fallback', disabled: 'off' },
} as const;

function qwen4OptimizationText({ trial }: { trial: PerformanceTrial }) {
  const optimization = observedQwen4Optimization({ summary: trial.summary }) ?? trial.qwen4Optimization;
  if (optimization === undefined) {
    return undefined;
  }
  const selected = qwen4StateBySelection[optimization.selected][optimization.requested];
  // Model selection can arrive before the decoder runs. Show its path only
  // when the trial supplies evidence, including attempts later discarded.
  const metrics = trial.summary?.performance;
  const state = selected === 'using' && stepFor({ trial })?.scenario === 'placement' ? 'using-placement'
    : selected === 'using' && metrics?.qwen4DecodePolicy === 'single-token' ? 'using-single-token'
      : selected === 'using' && (metrics?.qwen4DecodeWindow?.evaluated || metrics?.qwen4DecodePair?.tickets) ? 'using-lookahead' : selected;
  return lazyStrings.llamaCppPerformance__qwen4_optimization_status({ state });
}

function trialQwen4Request({ trial }: { trial: PerformanceTrial }): string | undefined {
  const model = plan.value?.models[trial.modelIndex];
  const preference = trial.options.architectureOptimizations?.qwen4;
  const actual = observedQwen4Optimization({ summary: trial.summary }) ?? trial.qwen4Optimization;
  if (!preference || (!actual && !(model && isQwen4DiagnosticModel({ model, matching: plan.value?.settings.qwen4NameMatching })))) {
    return undefined;
  }
  const selection = plan.value?.settings.qwen4Selection;
  const variants = selection?.variants.filter(variant => optimizationValue({ variant, global: selection.global }) === preference) ?? ['global'];
  return variants.flatMap(variant => optimizationVariantText({ variant, global: preference }) ?? []).join(' · ');
}

function trialMemoryPolicyText({ trial }: { trial: PerformanceTrial }): string | undefined {
  return memoryPolicyText({ variant: stepFor({ trial })?.memoryPolicyVariant ?? 'global', global: trial.options.memoryPolicy });
}

function embeddingPlacementText({ trial }: { trial: PerformanceTrial }): string | undefined {
  const placement = trial.summary?.performance?.modelMemoryPlacement?.plePlacement;
  switch (placement) {
  case 'file-backed': case 'gpu-resident': return lazyStrings.llamaCppDiagnostics__layer_embedding_placement({ placement });
  case 'unchanged': case undefined: return undefined;
  default: {
    const exhaustive: never = placement;
    throw new Error(String(exhaustive));
  }
  }
}

function longContextResult({ trial }: { trial: PerformanceTrial }): string | undefined {
  const evidence = observeLongContext({ step: stepFor({ trial }), trial });
  if (!evidence) {
    return undefined;
  }
  return lazyStrings.llamaCppPerformance__long_context_result({
    confirmed: evidence.status === 'confirmed',
    input: String(evidence.promptTokens ?? '—'),
    capacity: String(evidence.effectiveContextTokens ?? '—'),
    kv: String(evidence.qsaPaddedKvRows ?? '—'),
  });
}

function measurementLaneLabel({ lane }: { lane: PerformanceTrial['lane'] }): string | undefined {
  switch (lane) {
  case 'q2-baseline': return 'Q2 A · baseline';
  case 'q2-gpu': return 'Q2 B · GPU';
  case 'swa-full': return 'SWA A · full';
  case 'swa-compact': return 'SWA B · compact';
  case 'gpu-profile': return lazyStrings.llamaCppPerformance__gpu_profiling();
  case 'standard': case undefined: return lazyStrings.llamaCppPerformance__standard_measurement();
  default: {
    const exhaustive: never = lane;
    throw new Error(String(exhaustive));
  }
  }
}

function numberText({ value }: { value: number | undefined }): string {
  return value === undefined ? '—' : value.toFixed(1);
}

function interruptDisplayed({ event }: { event: MouseEvent }): void {
  // Use the rendered button's identity, not a reactive current value that may
  // already refer to the next attempt before Vue flushes its DOM update.
  const target = event.currentTarget;
  if (target instanceof HTMLButtonElement && target.dataset.trialId) {
    view.interruptCurrent({ trialId: target.dataset.trialId });
  }
}

const querySync = useDiagnosticsQuery({
  load: ({ config }) => {
    view.stop();
    view.applyConfiguration({ config });
    modelDraft.value = '';
  },
});
const { syncing: syncingQuery, error: queryError } = querySync;
const contextInput = computed({
  get: () => contextTokens.value ?? '',
  set: (value: number | string) => {
    contextTokens.value = value === '' ? undefined : Number(value);
  },
});
const storageInput = computed({
  get: () => visionBf16Storage.value ?? '',
  set: (value: string) => {
    visionBf16Storage.value = visionBf16StorageSchema.safeParse(value).data;
  },
});

function settingsEdited({ patch }: { patch: DiagnosticsQueryConfig }): void {
  // Only the edited fields can become implicit again. Untouched incoming
  // parameters (including explicit defaults) are preserved.
  const normalized = { ...patch };
  function normalize<K extends keyof typeof view.defaults.value>({ field }: { field: K }): void {
    if (Object.hasOwn(patch, field) && patch[field] === view.defaults.value[field]) {
      normalized[field] = undefined;
    }
  }
  for (const field of Object.keys(view.defaults.value) as (keyof typeof view.defaults.value)[]) {
    normalize({ field });
  }
  if (querySync.edit({ patch: normalized })) {
    view.configurationEdited({ config: querySync.config.value });
  }
}

function modelsEdited(): void {
  querySync.edit({ patch: { allModels: undefined, modelIds: [...selected.value] } });
}

function selectAll(): void {
  view.modelSelection.value = { kind: 'all' };
  modelDraft.value = '';
  querySync.edit({ patch: { allModels: true, modelIds: undefined } });
}

function selectFiltered(): void {
  selected.value = [...new Set([...selected.value, ...filteredModels.value.map(model => model.modelId)])];
  modelsEdited();
}

function clearModels(): void {
  selected.value = [];
  modelDraft.value = '';
  modelsEdited();
}

function removeModel({ id }: { id: string }): void {
  selected.value = selected.value.filter(value => value !== id);
  modelsEdited();
}

function pasteModels({ event }: { event: ClipboardEvent }): void {
  const selection = view.modelSelection.value;
  view.pasteModels({ event });
  if (selection !== view.modelSelection.value) {
    modelsEdited();
  }
}

function keydownModels({ event }: { event: KeyboardEvent }): void {
  const selection = view.modelSelection.value;
  view.keydownModels({ event });
  if (selection !== view.modelSelection.value) {
    modelsEdited();
  }
}

async function start(): Promise<void> {
  if (preparingRun.value || !canStart.value || queryError.value) {
    return;
  }
  preparingRun.value = true;
  try {
    const selection = view.modelSelection.value;
    if (!view.commitModels()) {
      return;
    }
    if (selection !== view.modelSelection.value) {
      modelsEdited();
    }
    const revision = querySync.revision.value;
    if (await querySync.flush() && revision === querySync.revision.value) {
      visibleTrialCount.value = 100;
      await view.start();
    }
  } finally {
    preparingRun.value = false;
  }
}

function close(): void {
  view.stop();
  const back = router.options.history.state.back;
  // history.length may include an external site. Only Router's internal path
  // is a usable back target; a direct link returns to the app's top page.
  if (typeof back === 'string' && /^\/(?!\/)/.test(back) && !back.includes('\\') && router.resolve(back).matched.length) {
    router.back();
  } else {
    void router.replace('/').catch(cause => {
      error.value = String(cause);
    });
  }
}

onMounted(() => {
  heading.value?.focus();
  void view.refresh({ defaultModel: props.defaultModel });
});
onBeforeUnmount(() => view.stop());
defineExpose({ ...((__BUILD_MODE_IS_TEST__ && { TEST_ONLY: { view } }) || {}) });
</script>

<template>
  <section aria-labelledby="llama-performance-heading" data-testid="llama-diagnostics-page" tw-class="h-full min-h-0 overflow-hidden bg-[#fcfcfd] text-gray-900 dark:bg-gray-900 dark:text-gray-300">
    <!-- One bounded body owns page scrolling. A min-height-only frame plus a
         second overscroll-contained body traps wheel/touch after details grow. -->
    <div data-testid="llama-diagnostics-frame" tw-class="mx-auto flex h-full min-h-0 w-full max-w-6xl flex-col">
      <header data-testid="llama-diagnostics-header" tw-class="flex shrink-0 flex-wrap items-center justify-between gap-3 border-b border-gray-100 bg-white/70 px-4 py-4 md:px-6 dark:border-gray-800 dark:bg-gray-900/60">
        <div tw-class="flex min-w-0 items-center gap-3"><span tw-class="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-blue-50/80 text-blue-500 dark:bg-blue-500/10 dark:text-blue-400"><GaugeIcon aria-hidden="true" tw-class="h-4 w-4" /></span><div tw-class="min-w-0 space-y-0.5"><p tw-class="text-xs font-medium text-gray-400 dark:text-gray-400">{{ lazyStrings.llamaCppBrowser__endpoint_label() }}</p><h2 id="llama-performance-heading" ref="heading" tabindex="-1" tw-class="text-base font-semibold tracking-tight outline-none">{{ lazyStrings.llamaCppDiagnostics__inference_diagnostics() }}</h2></div></div>
        <button type="button" data-testid="llama-performance-back" tw-class="group inline-flex min-h-9 items-center gap-1.5 rounded-lg px-2.5 py-2 text-sm font-medium text-gray-500 transition-colors hover:bg-gray-100 hover:text-gray-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-400/40 dark:text-gray-400 dark:hover:bg-gray-800 dark:hover:text-gray-200" @click="close"><ArrowLeftIcon aria-hidden="true" tw-class="h-3.5 w-3.5 transition-transform duration-200 group-hover:-translate-x-0.5 motion-reduce:transform-none" />{{ running ? lazyStrings.llamaCppDiagnostics__stop_and_go_back() : lazyStrings.llamaCppDiagnostics__go_back() }}</button>
      </header>
      <main data-testid="llama-diagnostics-scroll" tw-class="min-h-0 flex-1 space-y-5 overflow-y-auto overscroll-contain p-4 md:p-6">
        <p tw-class="max-w-3xl text-xs leading-6 text-gray-500 dark:text-gray-400">{{ lazyStrings.llamaCppPerformance__measure_saved_models() }}</p>
        <div tw-class="grid items-start gap-4 md:grid-cols-2">
          <fieldset :disabled="preparingRun || running || exporting" tw-class="min-w-0 space-y-3 rounded-2xl border border-gray-200/70 bg-white/70 p-4 disabled:opacity-65 dark:border-gray-800/80 dark:bg-gray-900/40">
            <legend tw-class="sr-only">{{ lazyStrings.llamaCppPerformance__model_input() }}</legend>
            <div tw-class="flex items-center justify-between gap-3">
              <div>
                <p tw-class="text-sm font-semibold text-gray-800 dark:text-gray-300">{{ lazyStrings.ModelSupportInvestigationModal__targets() }}</p>
                <p id="llama-performance-model-input-help" tw-class="text-xs text-gray-500 dark:text-gray-400">{{ lazyStrings.llamaCppPerformance__model_input() }}</p>
              </div>
              <button type="button" :disabled="!selectedModels.length || !!modelInputError" data-testid="llama-performance-copy-models" tw-class="inline-flex min-h-8 items-center gap-1.5 rounded-lg border border-gray-200 bg-gray-50/70 px-2.5 py-1.5 text-sm font-medium text-gray-600 transition-colors hover:border-gray-300 hover:bg-gray-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-400/40 disabled:cursor-not-allowed disabled:opacity-40 dark:border-gray-700/70 dark:bg-gray-800/40 dark:text-gray-300 dark:hover:bg-gray-800" @click="view.copyModels">
                <CopyIcon tw-class="h-3.5 w-3.5" />{{ lazyStrings.ModelSupportInvestigationModal__copy_model_list() }}
              </button>
            </div>
            <div v-if="selected.length" data-testid="llama-performance-target-list" tw-class="space-y-1.5">
              <div v-for="modelId in selected" :key="modelId" data-testid="llama-performance-target-row" tw-class="flex items-center gap-2 rounded-lg border border-gray-200/70 bg-gray-50/60 px-3 py-2.5 dark:border-gray-700/60 dark:bg-gray-800/30">
                <span :title="modelId" tw-class="min-w-0 flex-1 break-words text-sm text-gray-800 dark:text-gray-300">{{ modelId }}</span>
                <button type="button" :aria-label="`${lazyStrings.llamaCppPerformance__remove_model()}: ${modelId}`" data-testid="llama-performance-target-remove" tw-class="shrink-0 rounded-lg p-1 text-gray-400 hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-950/20" @click="removeModel({ id: modelId })">
                  <XIcon tw-class="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
            <textarea v-model="modelDraft" rows="2" maxlength="32768" data-testid="llama-performance-model-input" :aria-label="lazyStrings.llamaCppPerformance__model_input()" :aria-invalid="!!modelInputError" aria-describedby="llama-performance-model-input-help llama-performance-model-input-scope" :placeholder="lazyStrings.ModelSupportInvestigationModal__add_models_placeholder()" tw-class="min-h-24 w-full resize-y rounded-xl border border-gray-200 bg-white px-3 py-3 font-mono text-sm leading-6 text-gray-800 outline-none transition-colors placeholder:text-gray-400 hover:border-gray-300 focus:border-blue-400 focus:ring-2 focus:ring-blue-500/10 dark:border-gray-700/70 dark:bg-gray-800/25 dark:text-gray-300 dark:hover:border-gray-600 dark:focus:border-blue-500" @paste="pasteModels({ event: $event })" @keydown="keydownModels({ event: $event })" />
            <div v-if="modelInputError" role="alert" data-testid="llama-performance-model-input-errors" tw-class="space-y-1 rounded-xl border border-red-200 bg-red-50/60 px-3 py-2 dark:border-red-900 dark:bg-red-950/20">
              <p tw-class="whitespace-pre-wrap break-words text-xs text-red-600 dark:text-red-300">{{ modelInputError }}</p>
            </div>
            <p id="llama-performance-model-input-scope" tw-class="text-xs leading-5 text-gray-500 dark:text-gray-400">{{ lazyStrings.llamaCppPerformance__model_input_help() }}</p>
            <details data-testid="llama-performance-saved-models" tw-class="group/performance-models border-t border-gray-100 pt-3 dark:border-gray-800">
              <summary tw-class="flex min-h-8 cursor-pointer list-none items-center justify-between gap-2 text-sm font-medium text-gray-600 outline-none focus-visible:text-blue-600 dark:text-gray-300 [&::-webkit-details-marker]:hidden">{{ lazyStrings.llamaCppPerformance__saved_models() }}<ChevronRightIcon aria-hidden="true" tw-class="h-3.5 w-3.5 shrink-0 text-gray-400 transition-transform duration-200 group-open/performance-models:rotate-90 motion-reduce:transition-none" /></summary>
              <div tw-class="mt-3 space-y-3">
                <input v-model="query" type="search" maxlength="200" @input="settingsEdited({ patch: { modelFilter: query } })" :placeholder="lazyStrings.llamaCppPerformance__search_models()" :aria-label="lazyStrings.llamaCppPerformance__search_models()" tw-class="min-h-9 w-full rounded-lg border border-gray-200 bg-gray-50/60 px-3 py-2 text-sm outline-none transition-colors placeholder:text-gray-400 focus:border-blue-400 focus:ring-2 focus:ring-blue-500/10 dark:border-gray-700/70 dark:bg-gray-800/30" />
                <div tw-class="flex flex-wrap gap-1 text-xs font-medium text-gray-500 dark:text-gray-400 [&>button]:min-h-8 [&>button]:rounded-lg [&>button]:px-2 [&>button]:transition-colors [&>button:hover]:bg-gray-100 dark:[&>button:hover]:bg-gray-800 [&>button:focus-visible]:outline-2 [&>button:focus-visible]:outline-blue-400">
                  <button type="button" data-testid="llama-diagnostics-all-models" @click="selectAll">{{ lazyStrings.llamaCppDiagnostics__select_all_saved_models() }}</button>
                  <button type="button" @click="selectFiltered">{{ lazyStrings.llamaCppDiagnostics__select_search_results() }}</button>
                  <button type="button" @click="clearModels">{{ lazyStrings.llamaCppPerformance__clear_selection() }}</button>
                  <button type="button" :disabled="loading" @click="view.refresh({ defaultModel: props.defaultModel })">{{ lazyStrings.llamaCppPerformance__refresh_models() }}</button>
                </div>
                <p v-if="loading" role="status" tw-class="text-sm">{{ lazyStrings.llamaCppPerformance__loading_models() }}</p>
                <p v-else-if="!models.length" tw-class="text-sm">{{ lazyStrings.llamaCppPerformance__no_saved_models() }}</p>
                <div tw-class="max-h-72 space-y-2 overflow-y-auto">
                  <label v-for="model in filteredModels" :key="model.modelId" tw-class="flex cursor-pointer items-start gap-3 rounded-lg border border-gray-200/70 bg-white/70 p-3 text-sm leading-5 transition-colors hover:border-blue-200 hover:bg-blue-50/30 dark:border-gray-800 dark:bg-gray-900/20 dark:hover:border-blue-900 dark:hover:bg-blue-500/5">
                    <SettingsChoiceControl presentation="checkbox"><input v-model="selected" type="checkbox" @change="modelsEdited" :value="model.modelId" data-testid="llama-performance-model" /></SettingsChoiceControl>
                    <span tw-class="min-w-0 break-all">{{ model.modelId }}<small tw-class="mt-1 block text-xs leading-5 text-gray-500 dark:text-gray-400">{{ (model.size / 1024 ** 3).toFixed(2) }} GiB</small></span>
                  </label>
                </div>
              </div>
            </details>
          </fieldset>
          <section tw-class="min-w-0 space-y-3">
            <fieldset :disabled="preparingRun || running || exporting || comparing" data-testid="llama-performance-workload" tw-class="space-y-2 text-sm">
              <legend>{{ lazyStrings.llamaCppPerformance__workload() }}</legend>
              <label tw-class="mr-4 inline-flex items-center gap-2"><input v-model="includeText" @change="settingsEdited({ patch: { includeText } })" type="checkbox" data-testid="llama-performance-workload-text" />{{ lazyStrings.llamaCppPerformance__text() }}</label>
              <label tw-class="inline-flex items-center gap-2"><input v-model="includeImages" @change="settingsEdited({ patch: { includeImages } })" type="checkbox" data-testid="llama-performance-workload-vision" />{{ lazyStrings.llamaCppPerformance__image_input() }}</label>
              <p v-if="includeImages" data-testid="llama-performance-vision-help" tw-class="text-xs text-gray-500 dark:text-gray-400">{{ lazyStrings.llamaCppPerformance__fixed_image_measurement_help() }}</p>
            </fieldset>
            <p v-if="swaCache !== undefined" data-testid="llama-performance-swa-ab" tw-class="rounded-xl border border-gray-200/70 p-3.5 text-sm font-semibold dark:border-gray-800/80">SWA A/B</p>
            <p v-else-if="q2Placement !== undefined" data-testid="llama-performance-q2-ab" tw-class="rounded-xl border border-gray-200/70 p-3.5 text-sm font-semibold dark:border-gray-800/80">Q2 A/B</p>
            <fieldset v-else :disabled="preparingRun || running || exporting || loading" data-testid="llama-performance-modes" tw-class="space-y-2 rounded-xl border border-gray-200/70 bg-white/70 p-3.5 text-sm leading-5 dark:border-gray-800/80 dark:bg-gray-900/40">
              <legend tw-class="px-1 font-semibold">{{ lazyStrings.llamaCppPerformance__measurement_mode() }}</legend>
              <label tw-class="flex items-start gap-2.5 rounded-lg px-2.5 py-2 transition-colors hover:bg-gray-50 dark:hover:bg-gray-800/40"><input v-model="mode" @change="settingsEdited({ patch: { mode } })" value="gpu-profile" type="radio" name="llama-performance-mode" :disabled="!profilingSupported" data-testid="llama-performance-mode-gpu-profile" tw-class="mt-1 h-3.5 w-3.5 shrink-0 accent-blue-500" /><span>{{ lazyStrings.llamaCppPerformance__gpu_profiling() }}<small tw-class="mt-1 block text-xs leading-5 text-gray-500 dark:text-gray-400">{{ lazyStrings.llamaCppPerformance__gpu_profiling_help() }}</small></span></label>
              <label tw-class="flex items-start gap-2.5 rounded-lg px-2.5 py-2 transition-colors hover:bg-gray-50 dark:hover:bg-gray-800/40"><input v-model="mode" @change="settingsEdited({ patch: { mode } })" value="standard" type="radio" name="llama-performance-mode" data-testid="llama-performance-mode-standard" tw-class="mt-1 h-3.5 w-3.5 shrink-0 accent-blue-500" /><span>{{ lazyStrings.llamaCppPerformance__standard_measurement() }}<small tw-class="mt-1 block text-xs leading-5 text-gray-500 dark:text-gray-400">{{ lazyStrings.llamaCppPerformance__standard_runtime_measurement_help() }}</small></span></label>
              <label tw-class="flex items-start gap-2.5 rounded-lg px-2.5 py-2 transition-colors hover:bg-gray-50 dark:hover:bg-gray-800/40"><input v-model="mode" @change="settingsEdited({ patch: { mode } })" value="both" type="radio" name="llama-performance-mode" :disabled="!profilingSupported" data-testid="llama-performance-mode-both" tw-class="mt-1 h-3.5 w-3.5 shrink-0 accent-blue-500" /><span>{{ lazyStrings.llamaCppPerformance__measure_both() }}<small tw-class="mt-1 block text-xs leading-5 text-gray-500 dark:text-gray-400">{{ lazyStrings.llamaCppPerformance__measure_both_help() }}</small></span></label>
              <p v-if="loading" role="status" tw-class="text-xs leading-5 text-gray-500 dark:text-gray-400">{{ lazyStrings.llamaCppPerformance__checking_profiling_support() }}</p>
              <p v-else-if="profilingUnavailableText" role="status" data-testid="llama-performance-profiling-unavailable" tw-class="text-xs text-amber-700 dark:text-amber-400">{{ profilingUnavailableText }}</p>
            </fieldset>
            <p v-if="includeText && !comparing" tw-class="text-sm text-gray-600 dark:text-gray-400">{{ lazyStrings.llamaCppPerformance__standard_measurement_help() }}</p>
            <details data-testid="llama-diagnostics-conditions" tw-class="group/performance-conditions rounded-xl border border-gray-200/70 bg-white/60 p-3.5 dark:border-gray-800/80 dark:bg-gray-900/20">
              <summary tw-class="flex min-h-7 cursor-pointer list-none items-center justify-between gap-2 text-sm font-medium text-gray-700 outline-none focus-visible:text-blue-600 dark:text-gray-300 [&::-webkit-details-marker]:hidden">{{ lazyStrings.llamaCppPerformance__advanced_conditions() }}<ChevronRightIcon aria-hidden="true" tw-class="h-3.5 w-3.5 text-gray-400 transition-transform duration-200 group-open/performance-conditions:rotate-90 motion-reduce:transition-none" /></summary>
              <fieldset :disabled="preparingRun || running || exporting" tw-class="mt-3 grid gap-3 text-sm disabled:opacity-60 sm:grid-cols-2">
                <label tw-class="grid gap-1.5">{{ lazyStrings.llamaCppPerformance__repeats() }}<input v-model.number="repeats" @change="settingsEdited({ patch: { repeats } })" type="number" min="1" max="5" step="1" tw-class="min-h-10 w-full rounded-lg border border-gray-200 bg-gray-50/60 px-3 py-2 text-sm tabular-nums outline-none transition-colors focus:border-blue-400 focus:ring-2 focus:ring-blue-500/10 dark:border-gray-700/70 dark:bg-gray-800/35" /></label>
                <label tw-class="grid gap-1.5">{{ lazyStrings.llamaCppPerformance__maximum_output_tokens() }}<input v-model.number="outputLimit" @change="settingsEdited({ patch: { maxTokens } })" type="number" min="1" :max="includeText ? 512 : 32" step="1" tw-class="min-h-10 w-full rounded-lg border border-gray-200 bg-gray-50/60 px-3 py-2 text-sm tabular-nums outline-none transition-colors focus:border-blue-400 focus:ring-2 focus:ring-blue-500/10 dark:border-gray-700/70 dark:bg-gray-800/35" /></label>
                <label tw-class="grid gap-1.5">{{ lazyStrings.llamaCppPerformance__per_request_timeout_minutes() }}<input data-testid="llama-diagnostics-timeout" v-model.number="timeoutMinutes" @change="settingsEdited({ patch: { timeoutMinutes } })" type="number" min="1" max="60" step="1" tw-class="min-h-10 w-full rounded-lg border border-gray-200 bg-gray-50/60 px-3 py-2 text-sm tabular-nums outline-none transition-colors focus:border-blue-400 focus:ring-2 focus:ring-blue-500/10 dark:border-gray-700/70 dark:bg-gray-800/35" /></label>
                <label tw-class="grid min-w-0 gap-1.5">{{ lazyStrings.llamaCppPerformance__runtime_profile() }}<span tw-class="relative block"><select v-model="measurementProfile" @change="settingsEdited({ patch: { profile } })" :disabled="mode !== 'standard' || comparing || qwen4Comparison !== undefined" tw-class="min-h-10 w-full appearance-none rounded-lg border border-gray-200 bg-gray-50/60 py-2 pl-3 pr-8 text-sm text-gray-700 outline-none transition-colors focus:border-blue-400 focus:ring-2 focus:ring-blue-500/10 disabled:opacity-50 dark:border-gray-700/70 dark:bg-gray-800/35 dark:text-gray-300"><option v-for="item in selectableProfiles" :key="item" :value="item">{{ item }}</option></select><ChevronDownIcon aria-hidden="true" tw-class="pointer-events-none absolute right-3 top-1/2 h-3 w-3 -translate-y-1/2 text-gray-400" /></span></label>
                <label tw-class="grid gap-1.5 sm:col-span-2">{{ lazyStrings.llamaCppPerformance__environment_notes() }}<textarea v-model="notes" @input="settingsEdited({ patch: { notes } })" rows="3" maxlength="10000" tw-class="w-full resize-y rounded-lg border border-gray-200 bg-gray-50/60 px-3 py-2 text-sm leading-6 outline-none transition-colors focus:border-blue-400 focus:ring-2 focus:ring-blue-500/10 dark:border-gray-700/70 dark:bg-gray-800/35" /></label>
                <p tw-class="text-xs leading-5 text-gray-500 sm:col-span-2 dark:text-gray-400">{{ lazyStrings.llamaCppPerformance__notes_help() }}</p>
              </fieldset>
            </details>
            <fieldset v-if="!comparing" :disabled="preparingRun || running || exporting" tw-class="space-y-2 rounded-xl border border-gray-200/70 bg-white/60 p-3.5 text-sm leading-5 dark:border-gray-800/80 dark:bg-gray-900/20">
              <label tw-class="flex items-start gap-2.5 rounded-lg px-2.5 py-2 transition-colors hover:bg-gray-50 dark:hover:bg-gray-900/40">
                <SettingsChoiceControl presentation="checkbox"><input v-model="longContextEnabled" @change="settingsEdited({ patch: { longContext } })" :disabled="!includeText" type="checkbox" data-testid="llama-performance-long-context" /></SettingsChoiceControl>
                {{ lazyStrings.llamaCppPerformance__use_a_16k_long_context_trial() }}
              </label>
              <label tw-class="flex items-start gap-2.5 rounded-lg px-2.5 py-2 transition-colors hover:bg-gray-50 dark:hover:bg-gray-800/40"><SettingsChoiceControl presentation="checkbox"><input v-model="operationDiagnostic" @change="settingsEdited({ patch: { placement: diagnostics } })" :disabled="!includeText" type="checkbox" data-testid="llama-performance-diagnostic" /></SettingsChoiceControl>{{ lazyStrings.llamaCppPerformance__operation_diagnostic() }}</label>
              <p tw-class="text-xs leading-5 text-gray-500 dark:text-gray-400">{{ lazyStrings.llamaCppPerformance__operation_diagnostic_help() }}</p>
            </fieldset>
            <p tw-class="flex items-center gap-2 rounded-lg bg-blue-50/70 px-3 py-2.5 text-xs font-medium text-gray-700 dark:bg-blue-500/8 dark:text-gray-300"><GaugeIcon aria-hidden="true" tw-class="h-3.5 w-3.5 shrink-0 text-blue-500 dark:text-blue-400" />{{ lazyStrings.llamaCppPerformance__planned_calls({ models: selectedModels.length, calls: callCount }) }}</p>
            <p tw-class="break-words text-xs text-gray-500">{{ selectedModels.map(model => model.modelId).join(' → ') }}</p>
          </section>
        </div>
        <p v-if="otherWork" role="status" tw-class="rounded-lg bg-amber-50 p-3 text-sm text-amber-900 dark:bg-amber-950 dark:text-amber-100">{{ lazyStrings.llamaCppPerformance__wait_for_other_work() }}</p>
        <p tw-class="text-xs leading-5 text-gray-500 dark:text-gray-400">{{ lazyStrings.llamaCppPerformance__keep_page_visible() }}</p>
        <p id="llama-performance-prepare-engines" tw-class="text-xs leading-5 text-gray-500 dark:text-gray-400">{{ lazyStrings.llamaCppDiagnostics__starting_diagnostics_stops_cpp_engines() }}</p>
        <fieldset :disabled="preparingRun || running || exporting" data-testid="llama-diagnostics-runtime" tw-class="flex min-w-0 flex-wrap gap-4 rounded-xl border border-gray-200 p-4 text-sm dark:border-gray-800">
          <legend>{{ lazyStrings.llamaCppDiagnostics__runtime_options() }}</legend>
          <fieldset tw-class="min-w-0 space-y-2" aria-describedby="llama-diagnostics-worker-status">
            <legend tw-class="font-medium">{{ lazyStrings.llamaCppDiagnostics__diagnostics_worker() }}</legend>
            <div tw-class="flex flex-wrap gap-x-4 gap-y-2">
              <label v-for="(label, value) in workerModeLabels" :key="value" tw-class="flex items-center gap-2">
                <input v-model="workerMode" type="radio" name="llama-diagnostics-worker" :value="value" :disabled="value === 'shared' && !canSelectSharedWorker" :data-testid="`llama-diagnostics-worker-${value}`" tw-class="h-3.5 w-3.5 shrink-0 accent-blue-500" @change="settingsEdited({ patch: { workerMode } })" />
                {{ label }}
              </label>
            </div>
            <p id="llama-diagnostics-worker-status" role="status" tw-class="text-xs text-gray-600 dark:text-gray-400">
              <template v-if="!canSelectSharedWorker">{{ lazyStrings.llamaCppDiagnostics__shared_worker_unavailable() }}</template>
              <template v-else-if="workerMode === 'shared' && probingWorkerProfiles">{{ lazyStrings.llamaCppDiagnostics__checking_shared_worker() }}</template>
              <template v-else-if="workerMode === 'shared' && !availableWorkerModes.shared">{{ lazyStrings.llamaCppDiagnostics__shared_worker_could_not_start() }}</template>
            </p>
          </fieldset>
          <label tw-class="flex min-w-0 max-w-full flex-col gap-1">{{ lazyStrings.llamaCppDiagnostics__context_tokens() }}<input v-model.number="contextInput" type="number" :min="minimumChatContextTokens" :max="maximumChatContextTokens" :placeholder="lazyStrings.llamaCppDiagnostics__runtime_default()" data-testid="llama-diagnostics-context" tw-class="min-w-0 w-full rounded-lg border bg-transparent px-3 py-2" @change="settingsEdited({ patch: { contextTokens } })" /></label>
          <label tw-class="flex min-w-0 max-w-full flex-col gap-1">{{ lazyStrings.llamaCppDiagnostics__image_bf16_storage() }}<select v-model="storageInput" data-testid="llama-diagnostics-vision-storage" tw-class="min-w-0 w-full rounded-lg border bg-transparent px-3 py-2" @change="settingsEdited({ patch: { visionBf16Storage } })"><option value="">{{ lazyStrings.llamaCppDiagnostics__runtime_default() }}</option><option v-for="value in visionBf16StorageSchema.options" :key="value" :value="value">{{ value }}</option></select></label>
          <fieldset tw-class="min-w-0 basis-full space-y-2">
            <legend tw-class="font-medium">{{ lazyStrings.LlamaCppBrowserMemorySettings__model_memory_preference() }}</legend>
            <div tw-class="flex flex-wrap gap-x-4 gap-y-2">
              <label v-for="variant in memoryPolicyVariantSchema.options" :key="variant" tw-class="flex items-center gap-2">
                <SettingsChoiceControl presentation="checkbox"><input type="checkbox" :checked="memoryPolicyVariants.includes(variant)" :disabled="memoryPolicyVariants.length === 1 && memoryPolicyVariants.includes(variant)" :data-testid="`llama-diagnostics-memory-policy-${variant}`" @change="toggleMemoryPolicy({ variant })" /></SettingsChoiceControl>
                {{ memoryPolicyText({ variant, global: globalMemoryPolicy }) }}
              </label>
            </div>
          </fieldset>
          <fieldset :disabled="loading || comparing" tw-class="min-w-0 basis-full space-y-2" data-testid="llama-diagnostics-qwen4">
            <legend tw-class="font-medium">{{ lazyStrings.llamaCppPerformance__compare_qwen4_optimization() }}</legend>
            <div tw-class="flex flex-wrap gap-x-4 gap-y-2">
              <label v-for="variant in optimizationVariantSchema.options" :key="variant" tw-class="flex items-center gap-2">
                <SettingsChoiceControl presentation="checkbox"><input type="checkbox" :checked="qwen4Variants.includes(variant)" :disabled="qwen4Variants.length === 1 && qwen4Variants.includes(variant)" :data-testid="`llama-diagnostics-qwen4-${variant}`" @change="toggleQwen4Variant({ variant })" /></SettingsChoiceControl>
                {{ optimizationVariantText({ variant, global: globalQwen4 }) }}
              </label>
            </div>
            <p v-if="qwen4Comparison !== undefined && includeText" data-testid="llama-performance-qwen4-sampling" tw-class="text-sm text-gray-600 dark:text-gray-400">{{ lazyStrings.llamaCppPerformance__qwen4_comparison_uses_matched_sampling() }}</p>
            <p v-if="!loading && !qwen4ComparisonSupported" role="status" data-testid="llama-performance-qwen4-ab-unavailable" tw-class="text-xs text-amber-700 dark:text-amber-400">{{ lazyStrings.llamaCppBrowser__unavailable_feature({ feature: 'webgpu-wasm64-jspi' }) }}</p>
          </fieldset>
          <button type="button" data-testid="llama-diagnostics-reset" tw-class="rounded-lg border px-3 py-2" @click="querySync.reset">{{ lazyStrings.llamaCppDiagnostics__reset_settings() }}</button>
          <p tw-class="w-full text-xs text-gray-500">{{ lazyStrings.llamaCppDiagnostics__settings_are_in_the_url() }}</p>
        </fieldset>
        <p v-if="swaCacheConflicts.length" role="alert" data-testid="llama-diagnostics-swa-conflict" tw-class="text-sm text-red-700 dark:text-red-300">{{ lazyStrings.llamaCppDiagnostics__swa_cache_url_conflict({ parameters: swaCacheConflicts.join(', ') }) }}</p>
        <p v-if="profileConflict" role="alert" data-testid="llama-diagnostics-profile-conflict" tw-class="text-sm text-red-700 dark:text-red-300"><code>{{ profile }}</code>: {{ lazyStrings.llamaCppDiagnostics__profiling_requires_wasm64_profile() }}</p>
        <div v-if="queryError" role="alert" data-testid="llama-diagnostics-query-error" tw-class="text-sm text-red-700 dark:text-red-300"><p>{{ lazyStrings.llamaCppDiagnostics__url_update_failed() }} {{ queryError }}</p><button type="button" tw-class="underline" @click="querySync.retry">{{ lazyStrings.llamaCppDiagnostics__retry_url_update() }}</button></div>
        <p v-if="error" role="alert" tw-class="break-words rounded-lg bg-red-50 p-3 text-sm text-red-800 dark:bg-red-950 dark:text-red-100">{{ error }}</p>
        <p v-if="running" data-testid="llama-performance-interruption-help" tw-class="text-xs leading-5 text-gray-500 dark:text-gray-400">{{ lazyStrings.llamaCppPerformance__interrupt_current_help() }}</p>
        <section v-if="snapshot" tw-class="space-y-3 border-t border-gray-200 pt-4 dark:border-gray-800">
          <div role="status" aria-live="polite" tw-class="flex flex-wrap justify-between gap-2 text-sm">
            <span>{{ lazyStrings.llamaCppPerformance__completed_trials() }}: {{ finishedCount }} / {{ snapshot.plan.steps.length }}</span>
            <span v-if="stopping">{{ lazyStrings.llamaCppPerformance__stopping() }}</span>
            <span v-else-if="interruptionPending" data-testid="llama-performance-interrupting">{{ lazyStrings.llamaCppPerformance__interrupting_and_preparing_next() }}</span>
            <span v-else-if="running && pageHidden">{{ lazyStrings.llamaCppPerformance__waiting_for_visible_page() }}</span>
          </div>
          <LlamaCppBrowserScopedResults v-if="scopedExports" :progress="scopedExports" :exporting="exporting" :direct-download="directDownload" @download="view.download({ selection: $event })" />
          <p v-if="snapshot.q8KernelDiagnostic?.status === 'running'" role="status" data-testid="llama-performance-kernel-progress" tw-class="text-sm text-gray-600 dark:text-gray-400">
            {{ lazyStrings.llamaCppPerformance__gpu_profiling() }}
            <template v-if="snapshot.q8KernelDiagnostic.progress"> · {{ snapshot.q8KernelDiagnostic.progress.completedSamples }} / {{ snapshot.q8KernelDiagnostic.progress.totalSamples }}</template>
          </p>
          <template v-if="current && currentStep">
            <p tw-class="break-words font-medium">{{ snapshot.plan.models[current.modelIndex]?.modelId }}</p>
            <p tw-class="text-sm">{{ currentStep.vision ? lazyStrings.llamaCppPerformance__image_residency({ value: currentStep.vision.residency }) : lazyStrings.llamaCppPerformance__initial_short_long_or_continuation({ value: currentStep.scenario }) }} · {{ lazyStrings.llamaCppPerformance__preparation_or_measurement({ value: currentStep.role }) }} {{ currentStep.repetition }} · {{ current.lane === 'gpu-profile' ? lazyStrings.llamaCppPerformance__gpu_profiling() : lazyStrings.llamaCppPerformance__standard_measurement() }}<template v-if="trialQwen4Request({ trial: current })"> · Qwen4 {{ trialQwen4Request({ trial: current }) }}</template><template v-if="current.workerMode"> · {{ workerModeLabels[current.workerMode] }}</template></p>
            <p v-if="current.qwen4Optimization" data-testid="llama-performance-qwen4-actual" tw-class="text-sm font-medium">{{ qwen4OptimizationText({ trial: current }) }}</p>
            <p data-testid="llama-performance-memory-policy-actual" tw-class="text-sm">{{ lazyStrings.LlamaCppBrowserMemorySettings__model_memory_preference() }} · {{ trialMemoryPolicyText({ trial: current }) }}</p>
            <p v-if="currentStep.chatSamplingProbe" tw-class="text-sm">{{ lazyStrings.llamaCppDiagnostics__chat_sampling() }}</p>
            <LlamaCppBrowserModelLoadProgress v-if="current.lastProgress?.phase === 'loading' || current.lastProgress?.phase === 'initializing'" :progress="current.lastProgress" />
            <p v-else-if="phaseLabel" role="status" data-testid="llama-performance-phase" tw-class="text-sm text-gray-600 dark:text-gray-400">{{ phaseLabel }}</p>
            <details open><summary tw-class="text-sm leading-5 text-gray-500 dark:text-gray-400">{{ lazyStrings.llamaCppPerformance__output_preview() }}</summary><pre tw-class="mt-2 max-h-36 overflow-auto whitespace-pre-wrap break-words rounded-lg bg-gray-50 p-3 text-xs dark:bg-gray-900">{{ preview }}</pre></details>
          </template>
          <details v-if="!running" open data-testid="llama-diagnostics-results">
            <summary tw-class="cursor-pointer text-sm font-medium">{{ lazyStrings.llamaCppPerformance__result_details() }}</summary>
            <div tw-class="mt-3 overflow-x-auto rounded-xl border border-gray-200/70 dark:border-gray-800">
              <table tw-class="w-full border-collapse bg-white/60 text-left text-xs leading-5 tabular-nums dark:bg-gray-900/20 [&_th]:bg-gray-50 [&_th]:font-medium [&_th]:text-gray-500 dark:[&_th]:bg-gray-800/40 dark:[&_th]:text-gray-400">
                <thead><tr tw-class="border-b border-gray-200 dark:border-gray-800"><th tw-class="p-2">{{ lazyStrings.llamaCppPerformance__saved_models() }}</th><th tw-class="p-2">{{ lazyStrings.llamaCppPerformance__standard_measurement() }}</th><th tw-class="p-2">{{ lazyStrings.llamaCppPerformance__first_received_ms() }}</th><th tw-class="p-2">{{ lazyStrings.llamaCppPerformance__generation_tokens_per_second() }}</th><th tw-class="p-2">{{ lazyStrings.llamaCppPerformance__elapsed_ms() }}</th><th tw-class="p-2">{{ lazyStrings.llamaCppPerformance__gpu_pass_time_ms() }}</th><th tw-class="p-2">{{ lazyStrings.llamaCppPerformance__memory_and_context() }}</th></tr></thead>
                <tbody><tr v-for="trial in visibleTrials" :key="trial.id" tw-class="border-b border-gray-100 align-top dark:border-gray-900">
                  <td tw-class="max-w-56 break-words p-2">{{ snapshot.plan.models[trial.modelIndex]?.modelId }}<div tw-class="mt-1.5"><ModelExecutionBadge :execution="observedModelExecution({ summary: trial.summary })" /></div></td>
                  <td tw-class="p-2"><template v-if="stepFor({ trial })">{{ trial.vision ? lazyStrings.llamaCppPerformance__image_residency({ value: trial.vision.residency }) : lazyStrings.llamaCppPerformance__initial_short_long_or_continuation({ value: stepFor({ trial })!.scenario }) }} ({{ stepFor({ trial })!.position }}) · {{ lazyStrings.llamaCppPerformance__preparation_or_measurement({ value: stepFor({ trial })!.role }) }}</template><br />{{ measurementLaneLabel({ lane: trial.lane }) }}<span v-if="trial.workerMode" data-testid="llama-performance-worker-mode"> · {{ workerModeLabels[trial.workerMode] }}</span><br />{{ lazyStrings.llamaCppPerformance__trial_status({ value: trial.status }) }}
                    <span v-if="trialQwen4Request({ trial })" tw-class="block" data-testid="llama-performance-qwen4-request">Qwen4 {{ trialQwen4Request({ trial }) }}</span>
                    <span tw-class="block empty:hidden" data-testid="llama-performance-qwen4-result">{{ qwen4OptimizationText({ trial }) }}</span>
                    <span tw-class="block empty:hidden" data-testid="llama-performance-memory-policy-result">{{ trialMemoryPolicyText({ trial }) }}</span>
                    <span tw-class="block empty:hidden" data-testid="llama-performance-memory-placement-result">{{ embeddingPlacementText({ trial }) }}</span>
                    <span v-if="stepFor({ trial })?.chatSamplingProbe" tw-class="block" data-testid="llama-performance-chat-sampling-result">{{ lazyStrings.llamaCppDiagnostics__chat_sampling() }}</span>
                    <span v-if="stepFor({ trial })?.promptFixture && trial.status !== 'running'" tw-class="block" data-testid="llama-performance-long-context-result">{{ longContextResult({ trial }) }}</span>
                    <span v-if="trial.error || trial.exclusion.length || trial.warnings.length" tw-class="block max-w-64 break-words text-amber-700 dark:text-amber-400">{{ trial.skipReason === 'missing-projector' || trial.skipReason === 'native-no-vision' ? lazyStrings.llamaCppPerformance__image_skip_reason({ value: trial.skipReason }) : trial.error }} {{ trial.exclusion.join(', ') }} {{ trial.warnings.join(', ') }}</span></td>
                  <td tw-class="p-2">{{ numberText({ value: trial.firstReceivedMs }) }}</td><td tw-class="p-2">{{ trial.exclusion.includes('instrumented') ? '—' : numberText({ value: trialRates({ trial }).generationTokensPerSecond }) }}</td><td tw-class="p-2">{{ numberText({ value: trial.elapsedMs }) }}</td><td tw-class="p-2">{{ numberText({ value: trial.summary?.performance?.gpuProfile?.status === 'unavailable' ? undefined : trial.summary?.performance?.gpuProfile?.totalGpuMs }) }}</td>
                  <td tw-class="p-2"><PerformanceTrialResources :trial="trial" :gpu-profile="isGpuProfileTrial({ trial, snapshot, stepsById })" /></td>
                </tr></tbody>
              </table>
            </div>
            <button v-if="visibleTrials.length < snapshot.trials.length" type="button" data-testid="llama-diagnostics-more-trials" tw-class="mt-3 rounded-lg border px-3 py-2 text-sm" @click="visibleTrialCount += 100">{{ lazyStrings.llamaCppDiagnostics__show_more_results() }} ({{ visibleTrials.length }} / {{ snapshot.trials.length }})</button>
            <p v-for="failure in snapshot.modelErrors" :key="`${failure.modelIndex}-${failure.lane}-${failure.qwen4Optimization}-${failure.memoryPolicyVariant}-${failure.runtimeSegment}`" tw-class="mt-2 break-words text-xs text-red-700 dark:text-red-300">{{ snapshot.plan.models[failure.modelIndex]?.modelId }} ({{ failure.lane }}<template v-if="failure.qwen4Optimization"> · Qwen4 {{ optimizationLabel({ value: failure.qwen4Optimization }) }}</template><template v-if="failure.memoryPolicyVariant"> · {{ memoryPolicyText({ variant: failure.memoryPolicyVariant, global: snapshot.plan.options.memoryPolicy }) }}</template>): {{ failure.error }}</p>
          </details>
        </section>
        <p tw-class="text-xs leading-5 text-gray-500 dark:text-gray-400">{{ lazyStrings.llamaCppPerformance__results_are_memory_only() }}</p>
      </main>
      <footer data-testid="llama-diagnostics-actions" tw-class="flex shrink-0 flex-wrap items-center justify-end gap-2 border-t border-gray-100 bg-white/70 px-4 py-3.5 md:px-6 dark:border-gray-800 dark:bg-gray-900/60">
        <span v-if="downloadStarted" role="status" tw-class="mr-auto text-xs text-gray-500">{{ lazyStrings.llamaCppPerformance__download_requested() }}</span>
        <p v-if="!running" id="llama-performance-qwen4-run-plan" role="status" tw-class="text-sm font-medium text-gray-700 dark:text-gray-300">
          <span v-if="qwen4Comparison !== undefined" data-testid="llama-performance-qwen4-ab">{{ lazyStrings.llamaCppPerformance__qwen4_optimization_status({ state: qwen4Comparison === 'ab' ? 'compare-off-first' : 'compare-on-first' }) }}</span>
          <span v-else data-testid="llama-performance-qwen4-plan">{{ lazyStrings.llamaCppPerformance__qwen4_optimization_status({ state: plannedQwen4 }) }}</span>
          <span v-if="plannedMemoryPolicyText" data-testid="llama-performance-memory-policy-plan" tw-class="block text-xs text-gray-500 dark:text-gray-400">{{ lazyStrings.LlamaCppBrowserMemorySettings__model_memory_preference() }} · {{ plannedMemoryPolicyText }}</span>
        </p>
        <button v-if="running" :key="current?.id ?? 'inactive-trial'" type="button" :data-trial-id="current?.id" :disabled="!canInterruptCurrent" data-testid="llama-performance-interrupt" tw-class="min-h-10 rounded-lg border border-gray-200 bg-gray-50 px-3.5 py-2 text-sm font-medium text-gray-600 transition-colors hover:border-gray-300 hover:bg-gray-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-400/40 disabled:opacity-45 dark:border-gray-700/70 dark:bg-gray-800/40 dark:text-gray-300 dark:hover:bg-gray-800" @click="interruptDisplayed({ event: $event })">{{ lazyStrings.llamaCppPerformance__interrupt_current_and_continue() }}</button>
        <button v-if="running" type="button" :disabled="stopping" data-testid="llama-performance-stop" tw-class="inline-flex min-h-10 items-center gap-2 rounded-lg border border-red-200/70 bg-red-50/50 px-4 py-2 text-sm font-medium text-red-600 transition-colors hover:bg-red-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-400/40 disabled:opacity-45 dark:border-red-900/50 dark:bg-red-500/10 dark:text-red-400 dark:hover:bg-red-500/20" @click="view.stop"><SquareIcon aria-hidden="true" tw-class="h-3.5 w-3.5" />{{ stopping ? lazyStrings.llamaCppPerformance__stopping() : lazyStrings.llamaCppPerformance__stop_measurement() }}</button>
        <button v-else type="button" :disabled="preparingRun || !canStart || syncingQuery || !!queryError" aria-describedby="llama-performance-qwen4-run-plan llama-performance-prepare-engines" data-testid="llama-performance-start" :tw-class="['inline-flex min-h-10 items-center justify-center gap-2 rounded-lg border px-4 py-2 text-sm font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-400/40 disabled:opacity-40', snapshot ? 'border-gray-200 bg-gray-50 text-gray-700 hover:border-gray-300 hover:bg-gray-100 dark:border-gray-700/70 dark:bg-gray-800/50 dark:text-gray-300 dark:hover:bg-gray-800' : 'border-blue-300/80 bg-blue-50/60 text-gray-800 hover:border-blue-400 hover:bg-blue-50 dark:border-blue-500/40 dark:bg-gray-800/90 dark:text-gray-300 dark:hover:border-blue-400/60 dark:hover:bg-gray-800']" @click="start"><PlayIcon aria-hidden="true" tw-class="h-3.5 w-3.5 text-blue-500 dark:text-blue-400" />{{ snapshot ? lazyStrings.llamaCppPerformance__replace_results_and_measure() : lazyStrings.llamaCppPerformance__start_measurement() }}</button>
        <button v-if="snapshot" type="button" :disabled="exporting || (preparingRun && !running)" data-testid="llama-performance-download" tw-class="inline-flex min-h-10 items-center justify-center gap-2 rounded-lg border px-4 py-2 text-sm font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-400/40 disabled:opacity-45 border-blue-300/80 bg-blue-50/60 text-gray-800 hover:border-blue-400 hover:bg-blue-50 dark:border-blue-500/40 dark:bg-gray-800/90 dark:text-gray-300 dark:hover:border-blue-400/60 dark:hover:bg-gray-800" @click="view.download({ selection: undefined })"><DownloadIcon aria-hidden="true" tw-class="h-3.5 w-3.5 text-blue-500 dark:text-blue-400" />{{ exporting ? lazyStrings.llamaCppPerformance__creating_zip() : snapshot.status === 'running' ? lazyStrings.llamaCppPerformance__save_partial_results_zip() : lazyStrings.llamaCppPerformance__save_zip() }}</button>
      </footer>
    </div>
  </section>
</template>
