<script setup lang="ts">
import { computed, onScopeDispose, ref, shallowRef, useId, watch } from 'vue';
import { ChevronDownIcon } from 'lucide-vue-next';
import type { BrowserInferenceWorkerEngine, BrowserInferenceWorkerMode, BrowserInferenceWorkerModes, LlamaCppBrowserModelPlacement, LlamaCppBrowserSettings, Settings } from '@/01-models/types';
import { useSettings } from '@/composables/useSettings';
import LlamaCppBrowserModelActionButton from '@/features/llama-cpp-browser/components/LlamaCppBrowserModelActionButton.vue';
import { defaultMaxResidentModels, maxResidentModelsSchema } from '@/features/llama-cpp-browser/types';
import {
  BROWSER_INFERENCE_WORKER_ENGINES,
  DEFAULT_LLAMA_CPP_BROWSER_MODEL_PLACEMENT,
  getBrowserInferenceWorkerActualMode,
  getBrowserInferenceWorkerAvailability,
  subscribeBrowserInferenceWorkerState,
  type BrowserInferenceWorkerAvailability,
  type BrowserInferenceWorkerUnavailableReason,
} from '@/logic/browser-inference-worker-config';
import { lazyStrings } from '@/strings';
import RadioButton from './RadioButton.vue';
import ModelActivitySettings from './ModelActivitySettings.vue';

type SettingChange =
  | { kind: 'modes', modes: BrowserInferenceWorkerModes }
  | { kind: 'placement', placement: LlamaCppBrowserModelPlacement | undefined }
  | { kind: 'resident_model_limit', value: LlamaCppBrowserSettings['maxResidentModels'] };
type SettingField = BrowserInferenceWorkerEngine | 'placement' | 'resident_model_limit';
type PendingChange = { change: SettingChange, fields: SettingField[], isCurrent(): boolean };

const { settings, initialized, captureExperimentalStorage, updateExperimentalForStorage } = useSettings();
const groupName = useId();
const detailsExpanded = ref(false);
const pendingChanges = shallowRef<PendingChange[]>([]);
let saveQueue = Promise.resolve();
const failedSaves = shallowRef(new Map<SettingField, () => boolean>());
const title = computed(() => lazyStrings.BrowserInferenceWorkerSettings__how_browser_inference_runs());
const detailsAriaLabel = computed(() => title.value === undefined ? undefined : lazyStrings.ExperimentalFeatureRow__details_for({ title: title.value }));
const modeLabels = computed(() => ({
  dedicated: lazyStrings.BrowserInferenceWorkerSettings__run_in_each_tab(),
  shared: lazyStrings.BrowserInferenceWorkerSettings__share_across_tabs(),
}));
const placementLabels = computed(() => ({
  per_engine: lazyStrings.BrowserInferenceWorkerSettings__switch_between_models(),
  per_model: lazyStrings.BrowserInferenceWorkerSettings__use_different_models_at_the_same_time(),
}));
const engineLabels = {
  llamaCppBrowser: 'llama.cpp',
  stableDiffusionCppBrowser: 'stable-diffusion.cpp',
  speechCppBrowser: 'speech.cpp',
} as const satisfies Record<BrowserInferenceWorkerEngine, string>;

function readEngineStates() {
  return BROWSER_INFERENCE_WORKER_ENGINES.map(engine => ({
    engine,
    availability: getBrowserInferenceWorkerAvailability({ engine }),
    actualMode: getBrowserInferenceWorkerActualMode({ engine }),
  }));
}

function allowsSharing({ availability }: { availability: BrowserInferenceWorkerAvailability }): boolean {
  switch (availability.status) {
  case 'available': return true;
  case 'unavailable': return availability.reason === 'startup-failed';
  default: {
    const exhaustive: never = availability;
    return exhaustive;
  }
  }
}

const engineStates = shallowRef(readEngineStates());
onScopeDispose(subscribeBrowserInferenceWorkerState({
  listener: () => {
    engineStates.value = readEngineStates();
  },
}));
const savedModes = computed(() => settings.value.experimental?.browserInferenceWorkers);
const displayedChoices = computed(() => {
  let experimental = settings.value.experimental;
  for (const { change, isCurrent } of pendingChanges.value) {
    if (isCurrent()) {
      experimental = applyChange({ experimental, change });
    }
  }
  return {
    modes: experimental?.browserInferenceWorkers ?? {},
    placement: experimental?.llamaCppBrowser?.modelPlacement,
    maxResidentModels: maxResidentModelsSchema.safeParse(experimental?.llamaCppBrowser?.maxResidentModels).data,
  };
});
const limitInputValue = computed(() => {
  const value = displayedChoices.value.maxResidentModels;
  return typeof value === 'number' ? String(value) : '';
});
const limitDraft = ref<number | string>(limitInputValue.value);
watch([() => displayedChoices.value.maxResidentModels, () => settings.value.storageType], () => {
  limitDraft.value = limitInputValue.value;
});
const limitSaveFailed = computed(() => failedSaves.value.get('resident_model_limit')?.() === true);
const availableEngines = computed(() => engineStates.value.filter(({ availability }) => allowsSharing({ availability })));
const currentMode = computed<BrowserInferenceWorkerMode | 'mixed'>(() => {
  const engines = availableEngines.value;
  const { modes } = displayedChoices.value;
  if (engines.length === 0 || engines.every(({ engine }) => (modes[engine] ?? 'dedicated') === 'dedicated')) {
    return 'dedicated';
  }
  if (engines.every(({ engine }) => modes[engine] === 'shared')) {
    return 'shared';
  }
  return 'mixed';
});
const savingUnavailable = computed(() => !initialized.value);
const limitDisabled = computed(() => savingUnavailable.value || (displayedChoices.value.placement ?? DEFAULT_LLAMA_CPP_BROWSER_MODEL_PLACEMENT) !== 'per_engine');
const presetDisabled = computed(() => savingUnavailable.value || availableEngines.value.length === 0);
const unavailableReason = computed(() => engineStates.value.find(({ availability }) => availability.status === 'unavailable')?.availability);

function reasonLabel({ reason }: { reason: BrowserInferenceWorkerUnavailableReason }) {
  switch (reason) {
  case 'standalone': return lazyStrings.BrowserInferenceWorkerSettings__tab_sharing_unavailable_in_standalone();
  case 'missing-api': case 'not-implemented': return lazyStrings.BrowserInferenceWorkerSettings__tab_sharing_unavailable();
  case 'startup-failed': return lazyStrings.BrowserInferenceWorkerSettings__could_not_start_sharing_across_tabs();
  default: {
    const exhaustive: never = reason;
    return exhaustive;
  }
  }
}

function actualModeLabel({ engine, mode }: { engine: BrowserInferenceWorkerEngine, mode: BrowserInferenceWorkerMode | 'mixed' }) {
  let label: string | undefined;
  switch (mode) {
  case 'dedicated': case 'shared':
    label = modeLabels.value[mode];
    break;
  case 'mixed': {
    const { dedicated, shared } = modeLabels.value;
    label = dedicated === undefined || shared === undefined ? undefined : `${dedicated} / ${shared}`;
    break;
  }
  default: {
    const exhaustive: never = mode;
    return exhaustive;
  }
  }
  return label === undefined ? undefined : lazyStrings.BrowserInferenceWorkerSettings__currently_using_inference_mode({ engine: engineLabels[engine], mode: label });
}

function choose({ mode, engines }: { mode: BrowserInferenceWorkerMode, engines: readonly BrowserInferenceWorkerEngine[] }): void {
  if (engines.length === 0 || (mode === 'shared' && engines.some(engine => !allowsSharing({ availability: getBrowserInferenceWorkerAvailability({ engine }) })))) {
    return;
  }
  const patch: BrowserInferenceWorkerModes = {};
  for (const engine of engines) {
    patch[engine] = mode;
  }
  save({ change: { kind: 'modes', modes: patch } });
}

function applyChange({ experimental, change }: { experimental: Settings['experimental'], change: SettingChange }): Settings['experimental'] {
  switch (change.kind) {
  case 'modes': return { ...experimental, browserInferenceWorkers: { ...experimental?.browserInferenceWorkers, ...change.modes } };
  case 'placement': return { ...experimental, llamaCppBrowser: { ...experimental?.llamaCppBrowser, modelPlacement: change.placement } };
  case 'resident_model_limit': return { ...experimental, llamaCppBrowser: { ...experimental?.llamaCppBrowser, maxResidentModels: change.value } };
  default: {
    const exhaustive: never = change;
    return exhaustive;
  }
  }
}

function chooseLimit({ value }: { value: LlamaCppBrowserSettings['maxResidentModels'] }): void {
  if (limitDisabled.value || displayedChoices.value.maxResidentModels === value) {
    return;
  }
  save({ change: { kind: 'resident_model_limit', value } });
}

function editLimit({ event }: { event: Event }): void {
  if (!limitDisabled.value && event.target instanceof HTMLInputElement) {
    const value = maxResidentModelsSchema.safeParse(event.target.valueAsNumber).data;
    if (typeof value === 'number') {
      chooseLimit({ value });
    } else if (event.target.value === '' && !event.target.validity.badInput) {
      chooseLimit({ value: undefined });
    } else {
      limitDraft.value = limitInputValue.value;
      event.target.value = limitInputValue.value;
    }
  }
}

function save({ change }: { change: SettingChange }): void {
  if (savingUnavailable.value) {
    return;
  }
  const isCurrent = captureExperimentalStorage();
  const fields = ((): SettingField[] => {
    switch (change.kind) {
    case 'placement': return ['placement'];
    case 'resident_model_limit': return ['resident_model_limit'];
    case 'modes': return BROWSER_INFERENCE_WORKER_ENGINES.filter(engine => change.modes[engine] !== undefined);
    default: {
      const exhaustive: never = change;
      return exhaustive;
    }
    }
  })();
  const pending = { change, fields, isCurrent };
  pendingChanges.value = [...pendingChanges.value, pending];
  const remainingFailures = new Map(failedSaves.value);
  for (const field of fields) {
    remainingFailures.delete(field);
  }
  failedSaves.value = remainingFailures;
  // Keep the radios interactive while storage catches up with the displayed choices.
  saveQueue = saveQueue.then(async () => {
    try {
      await updateExperimentalForStorage({ isCurrent, updater: ({ experimental }) => applyChange({ experimental, change }) });
    } catch {
      if (isCurrent()) {
        const failures = new Map(failedSaves.value);
        for (const field of fields) {
          if (!pendingChanges.value.some(candidate => candidate !== pending && candidate.isCurrent() && candidate.fields.includes(field))) {
            failures.set(field, isCurrent);
          }
        }
        failedSaves.value = failures;
      }
    } finally {
      pendingChanges.value = pendingChanges.value.filter(candidate => candidate !== pending);
    }
  });
}

defineExpose({ ...((__BUILD_MODE_IS_TEST__ && { TEST_ONLY: {} }) || {}) });
</script>

<template>
  <div tw-class="border-t border-gray-100 px-4 py-3 dark:border-gray-800 sm:px-5" data-testid="browser-inference-worker-row">
    <fieldset :disabled="presetDisabled" tw-class="min-w-0 space-y-2 text-xs sm:ml-12" data-testid="browser-inference-worker-settings">
      <legend tw-class="mb-2 font-medium text-gray-600 dark:text-gray-300">{{ title }}</legend>
      <div tw-class="flex flex-wrap gap-x-4 gap-y-2">
        <label v-for="(label, mode) in modeLabels" :key="mode" tw-class="flex cursor-pointer items-center gap-1.5 text-gray-600 dark:text-gray-400">
          <RadioButton tone="amber" :name="groupName" :value="mode" :checked="currentMode === mode" :data-testid="`browser-inference-worker-${mode}`" :aria-describedby="`${groupName}-help`" @change="choose({ mode, engines: availableEngines.map(({ engine }) => engine) })" />
          <span>{{ label }}</span>
        </label>
      </div>
      <p :id="`${groupName}-help`" tw-class="leading-relaxed text-gray-600 dark:text-gray-500">{{ lazyStrings.BrowserInferenceWorkerSettings__reuse_loaded_models_across_tabs() }}</p>
      <p v-if="availableEngines.length === 0 && unavailableReason?.status === 'unavailable'" tw-class="leading-relaxed text-gray-600 dark:text-gray-400" data-testid="browser-inference-worker-unavailable">{{ reasonLabel({ reason: unavailableReason.reason }) }}</p>
      <p v-if="availableEngines.length > 0 && availableEngines.length < engineStates.length" tw-class="leading-relaxed text-gray-600 dark:text-gray-400" data-testid="browser-inference-worker-preset-scope">{{ lazyStrings.BrowserInferenceWorkerSettings__preset_applies_to_engines_that_can_share() }}</p>
      <template v-if="currentMode === 'mixed'">
        <p tw-class="leading-relaxed text-gray-600 dark:text-gray-400" data-testid="browser-inference-worker-mixed">{{ lazyStrings.BrowserInferenceWorkerSettings__inference_settings_differ_by_engine() }}</p>
        <ul tw-class="space-y-1 text-gray-600 dark:text-gray-400">
          <li v-for="{ engine } in availableEngines" :key="engine">{{ engineLabels[engine] }} · {{ modeLabels[displayedChoices.modes[engine] ?? 'dedicated'] }}</li>
        </ul>
      </template>
      <template v-for="{ engine, actualMode } in engineStates" :key="engine">
        <p
          v-if="actualMode !== undefined && (actualMode.reason !== undefined || actualMode.mode !== (savedModes?.[engine] ?? 'dedicated'))"
          :tw-class="['leading-relaxed', actualMode.reason === undefined ? 'text-gray-600 dark:text-gray-400' : 'text-amber-700 dark:text-amber-400']"
          :data-testid="actualMode.reason === undefined ? 'browser-inference-worker-in-use' : 'browser-inference-worker-fallback'"
        >
          {{ actualModeLabel({ engine, mode: actualMode.mode }) }} <template v-if="actualMode.reason !== undefined">{{ reasonLabel({ reason: actualMode.reason }) }}</template>
        </p>
      </template>
    </fieldset>
    <div tw-class="mt-1 sm:ml-12">
      <button
        type="button"
        tw-class="inline-flex items-center gap-1 rounded-lg px-2 py-1.5 text-xs font-medium text-gray-600 transition-colors hover:bg-gray-100 hover:text-gray-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gray-400/40 dark:text-gray-400 dark:hover:bg-gray-800 dark:hover:text-gray-200"
        :aria-expanded="detailsExpanded"
        :aria-controls="`${groupName}-details`"
        data-testid="browser-inference-worker-details-toggle"
        @click="detailsExpanded = !detailsExpanded"
      >
        {{ lazyStrings.ExperimentalFeatureRow__details() }}
        <ChevronDownIcon aria-hidden="true" :tw-class="['h-3.5 w-3.5 transition-transform duration-200 motion-reduce:transition-none', detailsExpanded ? 'rotate-180' : '']" />
      </button>
      <div
        :id="`${groupName}-details`"
        :tw-class="['grid transition-[grid-template-rows] duration-200 ease-out motion-reduce:transition-none', detailsExpanded ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]']"
        role="region"
        :aria-hidden="!detailsExpanded"
        :aria-label="detailsAriaLabel"
        data-testid="browser-inference-worker-details"
      >
        <div tw-class="overflow-hidden">
          <div v-if="detailsExpanded" tw-class="mt-1 space-y-3 rounded-lg border border-gray-200/80 bg-gray-50/80 px-3 py-2 text-xs text-gray-600 dark:border-gray-800 dark:bg-gray-950/35 dark:text-gray-400">
            <p tw-class="leading-relaxed">{{ lazyStrings.BrowserInferenceWorkerSettings__dedicatedworker_and_sharedworker() }}</p>
            <fieldset v-for="{ engine, availability } in engineStates" :key="engine" :disabled="savingUnavailable" tw-class="min-w-0 space-y-1.5">
              <legend tw-class="mb-1 font-medium text-gray-600 dark:text-gray-300">{{ engineLabels[engine] }}</legend>
              <div tw-class="flex flex-wrap gap-x-4 gap-y-2">
                <label v-for="(label, mode) in modeLabels" :key="mode" tw-class="flex cursor-pointer items-center gap-1.5 text-gray-600 dark:text-gray-400">
                  <RadioButton tone="amber" :name="`${groupName}-${engine}`" :value="mode" :checked="(displayedChoices.modes[engine] ?? 'dedicated') === mode" :disabled="mode === 'shared' && !allowsSharing({ availability })" :data-testid="`browser-inference-worker-${engine}-${mode}`" :aria-describedby="availability.status === 'unavailable' ? `${groupName}-${engine}-reason` : undefined" @change="choose({ mode, engines: [engine] })" />
                  <span>{{ label }}</span>
                </label>
              </div>
              <p v-if="availability.status === 'unavailable'" :id="`${groupName}-${engine}-reason`" tw-class="leading-relaxed">{{ reasonLabel({ reason: availability.reason }) }}</p>
            </fieldset>
          </div>
        </div>
      </div>
    </div>
    <p v-if="BROWSER_INFERENCE_WORKER_ENGINES.some(engine => failedSaves.get(engine)?.())" role="alert" tw-class="mt-2 text-xs leading-relaxed text-amber-700 dark:text-amber-400 sm:ml-12" data-testid="browser-inference-worker-save-failed">{{ lazyStrings.BrowserInferenceWorkerSettings__could_not_save_inference_settings() }}</p>
  </div>
  <div tw-class="border-t border-gray-100 px-4 py-3 dark:border-gray-800 sm:px-5" data-testid="browser-inference-model-placement-row">
    <fieldset :disabled="savingUnavailable" tw-class="min-w-0 space-y-2 text-xs sm:ml-12" data-testid="browser-inference-model-placement-settings">
      <legend tw-class="mb-2 font-medium text-gray-600 dark:text-gray-300">{{ lazyStrings.BrowserInferenceWorkerSettings__how_to_use_llama_cpp_models() }}</legend>
      <div tw-class="flex flex-wrap gap-x-4 gap-y-2">
        <label v-for="(label, placement) in placementLabels" :key="placement" tw-class="flex cursor-pointer items-center gap-1.5 text-gray-600 dark:text-gray-400">
          <RadioButton tone="amber" :name="`${groupName}-placement`" :value="placement" :checked="(displayedChoices.placement ?? DEFAULT_LLAMA_CPP_BROWSER_MODEL_PLACEMENT) === placement" :data-testid="`browser-inference-model-placement-${placement}`" :aria-describedby="`${groupName}-placement-help`" @change="save({ change: { kind: 'placement', placement } })" />
          <span>{{ label }}</span>
        </label>
      </div>
      <p :id="`${groupName}-placement-help`" tw-class="leading-relaxed text-gray-600 dark:text-gray-400">{{ lazyStrings.BrowserInferenceWorkerSettings__keep_loaded_models_or_use_them_together() }}</p>
      <LlamaCppBrowserModelActionButton :disabled="savingUnavailable || displayedChoices.placement === undefined" data-testid="browser-inference-model-placement-reset" @click="save({ change: { kind: 'placement', placement: undefined } })">
        {{ lazyStrings.LlamaCppBrowserRuntimeSettings__reset_to_default() }}
      </LlamaCppBrowserModelActionButton>
      <p v-if="failedSaves.get('placement')?.()" role="alert" tw-class="leading-relaxed text-amber-700 dark:text-amber-400" data-testid="browser-inference-model-placement-save-failed">{{ lazyStrings.BrowserInferenceWorkerSettings__could_not_save_inference_settings() }}</p>
    </fieldset>
    <fieldset :disabled="limitDisabled" tw-class="mt-3 min-w-0 space-y-2 text-xs sm:ml-12" data-testid="browser-inference-resident-model-limit-settings">
      <legend tw-class="mb-2 font-medium text-gray-600 dark:text-gray-300">{{ lazyStrings.BrowserInferenceWorkerSettings__maximum_models_in_one_worker() }}</legend>
      <div tw-class="flex flex-wrap items-center gap-x-4 gap-y-2 text-gray-600 dark:text-gray-400">
        <input v-model.number="limitDraft" type="number" min="1" step="1" :placeholder="displayedChoices.maxResidentModels === undefined ? String(defaultMaxResidentModels) : undefined" :aria-label="lazyStrings.BrowserInferenceWorkerSettings__maximum_models_in_one_worker()" :aria-describedby="`${groupName}-resident-limit-help`" tw-class="h-8 w-20 rounded-lg border border-gray-200 bg-white/70 px-2 tabular-nums focus-visible:border-amber-500/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500/40 disabled:opacity-40 dark:border-gray-700 dark:bg-gray-900/35" data-testid="browser-inference-resident-model-limit-value" @change="editLimit({ event: $event })" @keydown.enter.prevent="editLimit({ event: $event })" />
        <LlamaCppBrowserModelActionButton tone="amber" :disabled="limitDisabled || displayedChoices.maxResidentModels === undefined" :aria-pressed="displayedChoices.maxResidentModels === undefined" data-testid="browser-inference-resident-model-limit-default" @click="chooseLimit({ value: undefined })">
          {{ lazyStrings.BrowserInferenceWorkerSettings__default_model_limit({ count: defaultMaxResidentModels }) }}
        </LlamaCppBrowserModelActionButton>
        <LlamaCppBrowserModelActionButton tone="amber" :disabled="limitDisabled || displayedChoices.maxResidentModels === 'unlimited'" :aria-pressed="displayedChoices.maxResidentModels === 'unlimited'" data-testid="browser-inference-resident-model-limit-unlimited" @click="chooseLimit({ value: 'unlimited' })">
          {{ lazyStrings.BrowserInferenceWorkerSettings__no_model_limit() }}
        </LlamaCppBrowserModelActionButton>
      </div>
      <div :id="`${groupName}-resident-limit-help`" tw-class="grid">
        <p :aria-hidden="limitSaveFailed" :tw-class="['col-start-1 row-start-1 leading-relaxed text-gray-600 dark:text-gray-400', limitSaveFailed && 'invisible']">{{ lazyStrings.BrowserInferenceWorkerSettings__model_limit_applies_when_models_use_one_worker() }}</p>
        <p :role="limitSaveFailed ? 'alert' : undefined" :aria-hidden="!limitSaveFailed" :tw-class="['col-start-1 row-start-1 leading-relaxed text-amber-700 dark:text-amber-400', !limitSaveFailed && 'invisible']" data-testid="browser-inference-resident-model-limit-save-failed">{{ lazyStrings.BrowserInferenceWorkerSettings__could_not_save_inference_settings() }}</p>
      </div>
    </fieldset>
    <div tw-class="mt-3 rounded-xl border border-gray-100 dark:border-gray-800 sm:ml-12"><ModelActivitySettings memory-only /></div>
  </div>
</template>
