<script setup lang="ts">
import { computed, onScopeDispose, ref, watch } from 'vue';
import { Settings2Icon, Columns2Icon, BoxIcon } from 'lucide-vue-next';
import { automaticCpuGiB, defaultGpuGiB, displayGiB, gibibyte, memoryLimitsSchema } from '@/01-models/browser-inference-memory';
import { DEFAULT_LLAMA_CPP_BROWSER_MEMORY_POLICY } from '@/01-models/llama-cpp-browser-memory-policy';
import type { BrowserInferenceWorkerMode, BrowserInferenceWorkerModes, Settings } from '@/01-models/types';
import { useSettings } from '@/composables/useSettings';
import { defaultMaxResidentModels, maxResidentModelsSchema, memoryPolicySchema } from '@/features/llama-cpp-browser/types';
import { BROWSER_INFERENCE_WORKER_ENGINES, DEFAULT_LLAMA_CPP_BROWSER_MODEL_PLACEMENT, canShareBrowserInferenceWorker, defaultBrowserInferenceWorkerMode, getBrowserInferenceWorkerAvailability, subscribeBrowserInferenceWorkerState } from '@/logic/browser-inference-worker-config';
import { lazyStrings } from '@/strings';
import SettingsChoiceControl from './SettingsChoiceControl.vue';
import SettingsSelect from './SettingsSelect.vue';

const props = defineProps<{ memoryOnly?: boolean, popupTarget?: HTMLElement }>();
const emit = defineEmits<{ saved: [] }>();
const { settings, initialized, captureExperimentalStorage, updateExperimentalForStorage } = useSettings();
const saving = ref(false);
const failed = ref(false);
const devices = [{ key: 'gpu', label: 'GPU' }, { key: 'cpu', label: 'CPU' }] as const;
const names = { llamaCppBrowser: 'llama.cpp', stableDiffusionCppBrowser: 'stable-diffusion.cpp', speechCppBrowser: 'speech.cpp' };
const cpuDefault = automaticCpuGiB({ deviceMemory: Reflect.get(navigator, 'deviceMemory') });
const options = computed(() => [
  { value: 'manual', label: lazyStrings.ModelActivity__custom() },
  { value: 'unlimited', label: lazyStrings.ModelActivity__unlimited() },
]);
const cpuOptions = computed(() => [{ value: 'auto', label: lazyStrings.ModelActivity__automatic() }, ...options.value]);
const placements = computed(() => [
  { value: 'per_engine', label: lazyStrings.BrowserInferenceWorkerSettings__switch_between_models() },
  { value: 'per_model', label: lazyStrings.BrowserInferenceWorkerSettings__use_different_models_at_the_same_time() },
]);
const policies = computed(() => [
  { value: 'memory-saving', label: lazyStrings.LlamaCppBrowserMemorySettings__memory_saving() },
  { value: 'balanced', label: lazyStrings.LlamaCppBrowserMemorySettings__balanced() },
  { value: 'speed-priority', label: lazyStrings.LlamaCppBrowserMemorySettings__speed_priority() },
]);
const modes = computed(() => [
  { value: 'dedicated', label: lazyStrings.BrowserInferenceWorkerSettings__run_in_each_tab() },
  { value: 'shared', label: lazyStrings.BrowserInferenceWorkerSettings__share_across_tabs() },
  { value: 'individual', label: lazyStrings.ModelActivity__by_engine() },
] as const);

function available() {
  return BROWSER_INFERENCE_WORKER_ENGINES.filter(engine => canShareBrowserInferenceWorker({ availability: getBrowserInferenceWorkerAvailability({ engine }) }));
}

const shareable = ref(available());
onScopeDispose(subscribeBrowserInferenceWorkerState({
  listener: () => {
    shareable.value = available();
  },
}));

function makeDraft({ experimental }: { experimental: Settings['experimental'] }) {
  const { gpuBytes, cpuBytes } = memoryLimitsSchema.safeParse(experimental?.browserInferenceMemory).data ?? {};
  const count = maxResidentModelsSchema.safeParse(experimental?.llamaCppBrowser?.maxResidentModels).data;
  const engines = BROWSER_INFERENCE_WORKER_ENGINES.map(engine => {
    const defaultMode = defaultBrowserInferenceWorkerMode({ availability: getBrowserInferenceWorkerAvailability({ engine }) });
    return {
      engine,
      name: names[engine],
      // Reset clears the override so a different environment can choose its own default.
      mode: experimental?.browserInferenceWorkers?.[engine],
      get shared(): boolean {
        return (this.mode ?? defaultMode) === 'shared';
      },
    };
  });
  const enabled = engines.filter(item => shareable.value.includes(item.engine));
  return {
    gpu: { mode: gpuBytes === 'unlimited' ? 'unlimited' : 'manual', value: typeof gpuBytes === 'number' ? displayGiB({ bytes: gpuBytes }) : defaultGpuGiB },
    cpu: { mode: cpuBytes === undefined ? 'auto' : cpuBytes === 'unlimited' ? 'unlimited' : 'manual', value: typeof cpuBytes === 'number' ? displayGiB({ bytes: cpuBytes }) : cpuDefault },
    count: { mode: count === 'unlimited' ? 'unlimited' : 'manual', value: typeof count === 'number' ? count : defaultMaxResidentModels },
    placement: experimental?.llamaCppBrowser?.modelPlacement ?? DEFAULT_LLAMA_CPP_BROWSER_MODEL_PLACEMENT,
    policy: experimental?.llamaCppBrowser?.memoryPolicy ?? DEFAULT_LLAMA_CPP_BROWSER_MEMORY_POLICY,
    sharing: !enabled.some(item => item.shared) ? 'dedicated' : enabled.every(item => item.shared) ? 'shared' : 'individual',
    engines,
  };
}

const draft = ref(makeDraft({ experimental: settings.value.experimental }));
let original = makeDraft({ experimental: settings.value.experimental });

function reset() {
  draft.value = makeDraft({ experimental: undefined });
}

watch([() => settings.value.storageType, initialized, () => settings.value.experimental?.browserInferenceMemory], () => {
  original = makeDraft({ experimental: settings.value.experimental });
  draft.value = makeDraft({ experimental: settings.value.experimental });
  failed.value = false;
});

function chooseSharing({ mode }: { mode: BrowserInferenceWorkerMode | 'individual' }) {
  draft.value.sharing = mode;
  switch (mode) {
  case 'individual': return;
  case 'shared': case 'dedicated':
    for (const item of draft.value.engines) {
      if (shareable.value.includes(item.engine) && item.shared !== (mode === 'shared')) {
        item.mode = mode;
      }
    }
    return;
  default: throw new Error(String(mode satisfies never));
  }
}

function limit({ mode, value }: { mode: string, value: number }) {
  return mode === 'auto' ? undefined : mode === 'unlimited' ? 'unlimited' : value;
}

async function save() {
  if (!initialized.value || saving.value) {
    return;
  }
  const { gpu, cpu, placement, count, policy, engines } = draft.value;
  const limits = memoryLimitsSchema.safeParse({
    gpuBytes: limit({ mode: gpu.mode, value: Math.round(gpu.value * gibibyte) }),
    cpuBytes: limit({ mode: cpu.mode, value: Math.round(cpu.value * gibibyte) }),
  });
  const maximum = maxResidentModelsSchema.safeParse(limit(count));
  if (!limits.success || (!props.memoryOnly && placement !== 'per_model' && !maximum.success)) {
    failed.value = true;
    return;
  }
  const isCurrent = captureExperimentalStorage();
  const changes: BrowserInferenceWorkerModes = {};
  for (const item of engines) {
    if (shareable.value.includes(item.engine) && item.mode !== original.engines.find(row => row.engine === item.engine)?.mode) {
      changes[item.engine] = item.mode;
    }
  }
  const before = original;
  saving.value = true;
  failed.value = false;
  try {
    const status = await updateExperimentalForStorage({
      isCurrent,
      updater: ({ experimental }) => ({
        ...experimental,
        browserInferenceMemory: {
          gpuBytes: limits.data.gpuBytes === defaultGpuGiB * gibibyte ? undefined : limits.data.gpuBytes,
          cpuBytes: limits.data.cpuBytes,
        },
        ...props.memoryOnly ? {} : {
          ...(Object.keys(changes).length && { browserInferenceWorkers: { ...experimental?.browserInferenceWorkers, ...changes } }),
          llamaCppBrowser: {
            ...experimental?.llamaCppBrowser,
            ...(placement !== before.placement && { modelPlacement: placement === DEFAULT_LLAMA_CPP_BROWSER_MODEL_PLACEMENT ? undefined : placement }),
            ...(policy !== before.policy && { memoryPolicy: policy === DEFAULT_LLAMA_CPP_BROWSER_MEMORY_POLICY ? undefined : policy }),
            ...(maximum.success && maximum.data !== limit(before.count) && { maxResidentModels: maximum.data === defaultMaxResidentModels ? undefined : maximum.data }),
          },
        },
      }),
    });
    switch (status) {
    case 'saved': emit('saved');
      break;
    case 'changed': break;
    default: throw new Error(String(status satisfies never));
    }
  } catch {
    failed.value = isCurrent();
  } finally {
    saving.value = false;
  }
}

defineExpose({ ...((__BUILD_MODE_IS_TEST__ && { TEST_ONLY: {} }) || {}) });
</script>

<template>
  <form tw-class="flex min-h-0 flex-col text-xs" data-testid="memory-settings" @submit.prevent="save">
    <!-- Keep scrolling on a regular flex item. A fieldset can overflow its anonymous content box. -->
    <div tw-class="min-h-0 min-w-0 flex-auto overflow-y-auto overscroll-contain">
      <fieldset :disabled="!initialized || saving" tw-class="min-w-0 divide-y divide-gray-100 px-4 dark:divide-gray-800">
        <section tw-class="space-y-2.5 py-4">
          <h3 tw-class="flex flex-wrap items-center gap-2 text-[13px] font-semibold">
            <Settings2Icon aria-hidden="true" tw-class="h-4 w-4 text-blue-500 dark:text-blue-400" />
            {{ lazyStrings.ModelActivity__memory_targets() }}
            <span tw-class="ml-auto text-[11px] font-normal text-gray-500 dark:text-gray-400">{{ lazyStrings.ModelActivity__all_engines() }}</span>
          </h3>
          <div v-for="{ key, label } in devices" :key="key" tw-class="flex flex-wrap items-center justify-between gap-2">
            <span tw-class="font-medium">{{ label }}</span>
            <div tw-class="ml-auto flex items-center gap-2">
              <label v-if="draft[key].mode === 'manual'" tw-class="flex h-8 items-center gap-1 rounded-lg border border-gray-200 px-2 focus-within:border-blue-500 dark:border-gray-700">
                <input v-model.number="draft[key].value" :aria-label="label + ' (GiB)'" :data-testid="'memory-' + key + '-value'" type="number" required :min="1 / gibibyte" step="any" tw-class="w-14 bg-transparent text-right font-medium tabular-nums outline-none" />
                <span tw-class="text-[11px] text-gray-500 dark:text-gray-400">GiB</span>
              </label>
              <span v-else-if="draft[key].mode === 'auto'" tw-class="text-gray-500 tabular-nums dark:text-gray-400">{{ cpuDefault }} GiB</span>
              <SettingsSelect v-model="draft[key].mode" :label="lazyStrings.ModelActivity__device_memory({ device: label })" :data-testid="'memory-' + key + '-mode'" :options="key === 'gpu' ? options : cpuOptions" size="compact" presentation="inline" palette="neutral" :popup-target="popupTarget" />
            </div>
          </div>
          <p tw-class="text-[11px] leading-relaxed text-gray-500 dark:text-gray-400">{{ lazyStrings.ModelActivity__when_loading_exceeds_a_target() }}</p>
        </section>
        <section v-if="!memoryOnly" tw-class="space-y-2.5 py-4">
          <h3 tw-class="flex items-center gap-2 text-[13px] font-semibold"><BoxIcon aria-hidden="true" tw-class="h-4 w-4 text-blue-500 dark:text-blue-400" />llama.cpp</h3>
          <div tw-class="flex flex-wrap items-center justify-between gap-2">
            {{ lazyStrings.ModelActivity__model_usage() }}
            <SettingsSelect :model-value="draft.placement" :label="lazyStrings.ModelActivity__model_usage()" data-testid="memory-placement" :options="placements" size="compact" presentation="inline" palette="neutral" :popup-target="popupTarget" @update:model-value="draft.placement = $event === 'per_model' ? 'per_model' : 'per_engine'" />
          </div>
          <fieldset :disabled="draft.placement === 'per_model'" tw-class="min-w-0 disabled:opacity-50">
            <div tw-class="flex flex-wrap items-center justify-between gap-2">
              <span>{{ lazyStrings.ModelActivity__per_worker() }}</span>
              <div tw-class="ml-auto flex items-center gap-2">
                <input v-if="draft.count.mode === 'manual'" v-model.number="draft.count.value" :aria-label="lazyStrings.BrowserInferenceWorkerSettings__maximum_models_in_one_worker()" data-testid="memory-count-value" type="number" min="1" step="1" required tw-class="h-8 w-14 rounded-lg border border-gray-200 bg-transparent px-2 text-right tabular-nums focus-visible:outline-blue-500 dark:border-gray-700" />
                <SettingsSelect v-model="draft.count.mode" :label="lazyStrings.ModelActivity__per_worker()" data-testid="memory-count-mode" :options="options" size="compact" presentation="inline" palette="neutral" :popup-target="popupTarget" />
              </div>
            </div>
          </fieldset>
          <p v-if="draft.placement === 'per_model'" tw-class="text-[11px] leading-relaxed text-gray-500 dark:text-gray-400">{{ lazyStrings.BrowserInferenceWorkerSettings__model_limit_applies_when_models_use_one_worker() }}</p>
          <div tw-class="flex flex-wrap items-center justify-between gap-2">
            {{ lazyStrings.LlamaCppBrowserMemorySettings__model_memory_preference() }}
            <SettingsSelect :model-value="draft.policy" :label="lazyStrings.LlamaCppBrowserMemorySettings__model_memory_preference()" data-testid="memory-policy" :options="policies" size="compact" presentation="inline" palette="neutral" :popup-target="popupTarget" @update:model-value="draft.policy = memoryPolicySchema.parse($event)" />
          </div>
        </section>
        <section v-if="!memoryOnly" tw-class="space-y-2.5 py-4">
          <h3 tw-class="flex items-center gap-2 text-[13px] font-semibold"><Columns2Icon aria-hidden="true" tw-class="h-4 w-4 text-blue-500 dark:text-blue-400" />{{ lazyStrings.ModelActivity__sharing_across_tabs() }}</h3>
          <div role="group" :aria-label="lazyStrings.BrowserInferenceWorkerSettings__how_browser_inference_runs()" tw-class="flex rounded-xl bg-gray-100 p-1 dark:bg-gray-800">
            <button v-for="mode in modes" :key="mode.value" type="button" :disabled="!shareable.length" :aria-pressed="draft.sharing === mode.value" :data-testid="'memory-sharing-' + mode.value" @click="chooseSharing({ mode: mode.value })" tw-class="min-h-8 flex-1 rounded-lg px-1 text-[11px] font-medium text-gray-500 hover:text-gray-900 focus-visible:outline-blue-500 disabled:opacity-50 aria-pressed:bg-white aria-pressed:text-gray-900 aria-pressed:shadow-sm dark:text-gray-400 dark:hover:text-gray-100 dark:aria-pressed:bg-gray-700 dark:aria-pressed:text-white">{{ mode.label }}</button>
          </div>
          <div v-if="draft.sharing === 'individual'" tw-class="space-y-1">
            <label v-for="engine in draft.engines" :key="engine.name" tw-class="flex min-h-8 cursor-pointer items-center justify-between gap-2">
              {{ engine.name }}
              <SettingsChoiceControl presentation="switch"><input :checked="engine.shared" type="checkbox" role="switch" :disabled="!shareable.includes(engine.engine)" @change="engine.mode = engine.shared ? 'dedicated' : 'shared'" /></SettingsChoiceControl>
            </label>
          </div>
          <p tw-class="text-[11px] leading-relaxed text-gray-500 dark:text-gray-400">{{ shareable.length ? lazyStrings.BrowserInferenceWorkerSettings__reuse_loaded_models_across_tabs() : lazyStrings.BrowserInferenceWorkerSettings__tab_sharing_unavailable() }}</p>
        </section>
      </fieldset>
      <p v-if="failed" role="alert" tw-class="px-4 py-2 text-amber-700 dark:text-amber-400">{{ lazyStrings.BrowserInferenceWorkerSettings__could_not_save_inference_settings() }}</p>
    </div>
    <footer tw-class="flex shrink-0 flex-wrap items-center justify-between gap-2 border-t border-gray-100 px-4 py-3 dark:border-gray-800">
      <button type="button" :disabled="saving || !initialized" data-testid="memory-reset" tw-class="min-h-8 rounded-lg px-1 font-medium text-gray-500 hover:text-gray-900 focus-visible:outline-blue-500 dark:text-gray-400 dark:hover:text-gray-100" @click="reset">{{ lazyStrings.LlamaCppBrowserRuntimeSettings__reset_to_default() }}</button>
      <button type="submit" :disabled="saving || !initialized" data-testid="memory-apply" tw-class="min-h-8 rounded-lg bg-blue-600 px-4 font-semibold text-white hover:bg-blue-500 focus-visible:outline-blue-500 disabled:opacity-50">{{ lazyStrings.ModelActivity__save() }}</button>
    </footer>
  </form>
</template>
