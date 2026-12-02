<script setup lang="ts">
import { computed, nextTick, onScopeDispose, reactive, ref, shallowRef, useId, watch } from 'vue';
import { ActivityIcon, ChevronDownIcon, InfoIcon, PowerOffIcon, RefreshCwIcon } from 'lucide-vue-next';
import type { BrowserInferenceLoadedModel, BrowserInferenceLoadedModels, BrowserInferenceResourceControl, BrowserInferenceResourceReleaseResult, BrowserInferenceResourceSnapshot, BrowserInferenceWebGpuBufferCapacity } from '@/01-models/browser-inference-resources';
import type { BrowserInferenceWorkerEngine } from '@/01-models/types';
import { useBrowserInferenceMemory } from '@/composables/useBrowserInferenceMemory';
import { llamaCppBrowserResources } from '@/features/llama-cpp-browser';
import { speechCppBrowserResources } from '@/features/speech-cpp-browser/resources';
import { stableDiffusionCppBrowserResources } from '@/features/stable-diffusion-cpp-browser/inference/engine';
import { BROWSER_INFERENCE_WORKER_ENGINES, getBrowserInferenceWorkerActualMode, subscribeBrowserInferenceWorkerState } from '@/logic/browser-inference-worker-config';
import { lazyStrings } from '@/strings';

const controls: Record<BrowserInferenceWorkerEngine, BrowserInferenceResourceControl> = {
  llamaCppBrowser: llamaCppBrowserResources,
  stableDiffusionCppBrowser: stableDiffusionCppBrowserResources,
  speechCppBrowser: speechCppBrowserResources,
};
const names = { llamaCppBrowser: 'llama.cpp', stableDiffusionCppBrowser: 'stable-diffusion.cpp', speechCppBrowser: 'speech.cpp' };
const paneId = useId();
const rows = BROWSER_INFERENCE_WORKER_ENGINES.map(engine => reactive({
  engine,
  status: controls[engine].getStatus(),
  mode: getBrowserInferenceWorkerActualMode({ engine })?.mode,
  loadedModels: controls[engine].getLoadedModels?.(),
  modelActivity: controls[engine].getModelActivity?.(),
  releaseResult: undefined as BrowserInferenceResourceReleaseResult | undefined,
  releasing: false,
}));
type EngineRow = (typeof rows)[number];

const showEngines = ref(false);
const showSampleNote = ref(false);
const expandedMemory = reactive(new Set<string>());
const releasingModels = reactive(new Set<string>());
const failedModels = reactive(new Set<string>());
const anyBusy = computed(() => rows.some(row => row.status === 'busy'));
const anyInference = computed(() => rows.some(row => row.status === 'busy' && isInferenceRunning({ row })));
const anyReleasing = computed(() => rows.some(row => row.releasing));
const numberFormat = new Intl.NumberFormat(undefined, { maximumFractionDigits: 1 });

for (const row of rows) {
  onScopeDispose(controls[row.engine].subscribe({ listener: () => readStatus({ row }) }));
}
onScopeDispose(subscribeBrowserInferenceWorkerState({
  listener: () => {
    for (const row of rows) {
      readStatus({ row });
    }
  },
}));
const { snapshots, pending, attempted, refresh } = useBrowserInferenceMemory({ controls });

function getDisplayModels({ row, snapshot }: { row: EngineRow, snapshot: BrowserInferenceResourceSnapshot | undefined }): BrowserInferenceLoadedModels | undefined {
  if (controls[row.engine].getLoadedModels) {
    return row.loadedModels;
  }
  const { loadedModelCount, modelIds } = snapshot ?? {};
  const count = loadedModelCount ?? modelIds?.length;
  return count === undefined ? undefined : { loadedModelCount: count, modelIds };
}

const displayedRows = computed(() => rows.map(row => {
  const snapshot = row.status === 'idle' || row.status === 'unavailable' || row.releasing ? undefined : snapshots[row.engine];
  const models = getDisplayModels({ row, snapshot });
  return { row, snapshot, models, modelMemory: summarizeModelMemory({ snapshot, models }) };
}));
const capacityScale = computed(() => {
  const largest = Math.max(0, ...displayedRows.value.map(({ snapshot }) => snapshot?.wasmCapacityBytes ?? 0));
  return 2 ** Math.ceil(Math.log2(Math.max(1048576, largest)));
});
const modelGroups = computed(() => displayedRows.value.map(({ row, models }) => {
  const entries: readonly BrowserInferenceLoadedModel[] = models?.models ?? models?.modelIds?.map(modelId => ({ resourceId: modelId, modelId })) ?? [];
  return { row, entries, known: models !== undefined, unlistedCount: Math.max(0, (models?.loadedModelCount ?? 0) - entries.length) };
}));
const currentModelRows = computed(() => modelGroups.value.flatMap(({ row, entries }) => {
  const loadedIds = new Set(entries.map(entry => entry.resourceId));
  const loading = row.modelActivity?.loadingModels ?? [];
  const loadingIds = new Set(loading.map(entry => entry.resourceId));
  const runningIds = new Set(row.modelActivity?.runningResourceIds);
  return [
    ...loading.filter(entry => !loadedIds.has(entry.resourceId)).map(entry => ({
      row,
      entry,
      key: `${row.engine}:${entry.resourceId}`,
      loaded: false,
      loading: true,
      running: false,
    })),
    ...entries.map(entry => ({
      row,
      entry,
      key: `${row.engine}:${entry.resourceId}`,
      loaded: true,
      loading: loadingIds.has(entry.resourceId),
      running: runningIds.has(entry.resourceId),
    })),
  ];
}));
type ModelRow = (typeof currentModelRows.value)[number];
const unlistedModels = computed(() => modelGroups.value.reduce((count, group) => count + group.unlistedCount, 0));
const hasUnknownInventory = computed(() => modelGroups.value.some(({ row, known }) => !known && canRelease({ row })));
const modelOrder = shallowRef<{ key: string, engine: BrowserInferenceWorkerEngine, loaded: boolean }[]>([]);
const modelRows = computed(() => {
  const byKey = new Map(currentModelRows.value.map(item => [item.key, item]));
  const memoryByKey = new Map<string, BrowserInferenceWebGpuBufferCapacity>(displayedRows.value.flatMap(({ row, snapshot }) => (
    snapshot?.models?.map(({ resourceId, webGpu }) => [`${row.engine}:${resourceId}`, webGpu] as const) ?? []
  )));
  return modelOrder.value.flatMap(({ key }) => {
    const item = byKey.get(key);
    const memory = item?.loaded && !item.loading && !releasingModels.has(key) ? memoryByKey.get(key) : undefined;
    return item ? [{ ...item, memory, memoryDetails: getMemoryDetails({ memory }) }] : [];
  });
});

watch(currentModelRows, current => {
  const currentOrder = current.map(({ key, row, loaded }) => ({ key, engine: row.engine, loaded }));
  const byKey = new Map(currentOrder.map(item => [item.key, item]));
  const unconfirmed = new Set(modelGroups.value.filter(group => !group.known).map(group => group.row.engine));
  const retained = modelOrder.value.flatMap(item => {
    const observed = byKey.get(item.key);
    // A retiring Worker can temporarily hide its engine's entire inventory.
    const rememberConfirmedLoad = item.loaded && unconfirmed.has(item.engine);
    if (observed) {
      byKey.delete(item.key);
      return [{ ...observed, loaded: observed.loaded || rememberConfirmedLoad }];
    }
    return rememberConfirmedLoad ? [item] : [];
  });
  modelOrder.value = [...retained, ...byKey.values()];
  const keys = new Set(modelOrder.value.map(item => item.key));
  for (const key of failedModels) {
    if (!keys.has(key)) {
      failedModels.delete(key);
    }
  }
  for (const key of expandedMemory) {
    if (!keys.has(key)) {
      expandedMemory.delete(key);
    }
  }
}, { immediate: true });

function formatCapacity({ bytes }: { bytes: number }): string {
  return `${numberFormat.format(bytes / 1048576)} MiB`;
}

function formatWebGpuCapacity({ bytes }: { bytes: bigint }): string {
  const units = bytes >= 1073741824n ? { size: 1073741824n, label: 'GiB' }
    : bytes >= 1048576n ? { size: 1048576n, label: 'MiB' }
      : bytes >= 1024n ? { size: 1024n, label: 'KiB' }
        : { size: 1n, label: 'B' };
  const roundedTenths = (bytes * 10n + units.size / 2n) / units.size;
  return `${numberFormat.format(Number(roundedTenths) / 10)} ${units.label}`;
}

function getMemoryDetails({ memory }: { memory: BrowserInferenceWebGpuBufferCapacity | undefined }) {
  if (memory?.status !== 'measured' && memory?.status !== 'partial') {
    return [];
  }
  const { weightsBytes, stateBytes, kvCacheBytes, computeBytes, projectorBytes } = memory;
  const entries = [
    { key: 'weights', bytes: weightsBytes, label: lazyStrings.EngineResourcesPanel__model_weights() },
    { key: 'state', bytes: stateBytes === kvCacheBytes ? undefined : stateBytes, label: lazyStrings.EngineResourcesPanel__inference_state() },
    { key: 'kv', bytes: kvCacheBytes, label: stateBytes !== undefined && stateBytes !== kvCacheBytes ? lazyStrings.EngineResourcesPanel__kv_cache_within_state() : lazyStrings.EngineResourcesPanel__kv_cache() },
    { key: 'compute', bytes: computeBytes, label: lazyStrings.EngineResourcesPanel__compute_buffers() },
    { key: 'projector', bytes: projectorBytes, label: lazyStrings.EngineResourcesPanel__model_projector() },
  ];
  return entries.flatMap(({ bytes, ...entry }) => bytes === undefined ? [] : [{ ...entry, capacity: formatWebGpuCapacity({ bytes: BigInt(bytes) }) }]);
}

function summarizeModelMemory({ snapshot, models }: { snapshot: BrowserInferenceResourceSnapshot | undefined, models: BrowserInferenceLoadedModels | undefined }): BrowserInferenceWebGpuBufferCapacity | undefined {
  if (!snapshot?.models?.length) {
    return undefined;
  }
  const loadedModelCount = snapshot.loadedModelCount ?? models?.loadedModelCount;
  const inventoryIncomplete = loadedModelCount === undefined || loadedModelCount > (snapshot.allocations?.length ?? snapshot.models.length);
  let total = 0n;
  let hasMeasurement = false;
  let missing = inventoryIncomplete;
  const states = new Set<BrowserInferenceWebGpuBufferCapacity['status']>();
  for (const { webGpu } of snapshot.models) {
    states.add(webGpu.status);
    if (webGpu.status === 'measured' || webGpu.status === 'partial') {
      hasMeasurement = true;
      total += BigInt(webGpu.trackedBytes);
    }
    missing ||= webGpu.status !== 'measured' && webGpu.status !== 'not_used';
  }
  if (hasMeasurement) {
    return { status: missing ? 'partial' : 'measured', trackedBytes: total.toString() };
  }
  if (states.has('unavailable') || states.size > 1 || inventoryIncomplete) {
    return { status: 'unavailable' };
  }
  return { status: states.has('not_used') ? 'not_used' : 'unsupported' };
}

function memoryValue({ memory }: { memory: BrowserInferenceWebGpuBufferCapacity }): string | undefined {
  switch (memory.status) {
  case 'measured': return formatWebGpuCapacity({ bytes: BigInt(memory.trackedBytes) });
  case 'partial': return lazyStrings.EngineResourcesPanel__partial_memory_capacity({ capacity: formatWebGpuCapacity({ bytes: BigInt(memory.trackedBytes) }) });
  case 'not_used': return lazyStrings.EngineResourcesPanel__webgpu_not_in_use();
  case 'unsupported': return lazyStrings.EngineResourcesPanel__webgpu_measurement_unsupported();
  case 'unavailable': return lazyStrings.EngineResourcesPanel__memory_data_unavailable();
  default: {
    const exhaustive: never = memory;
    throw new Error(String(exhaustive));
  }
  }
}

function modelMemorySummary({ memory }: { memory: BrowserInferenceWebGpuBufferCapacity }): string | undefined {
  const capacity = memoryValue({ memory });
  if ((memory.status !== 'measured' && memory.status !== 'partial') || capacity === undefined) {
    return capacity;
  }
  return lazyStrings.EngineResourcesPanel__webgpu_buffers_to_release({ capacity });
}

function toggleMemoryDetails({ key }: { key: string }): void {
  if (expandedMemory.has(key)) {
    expandedMemory.delete(key);
  } else {
    expandedMemory.add(key);
  }
}

function isInferenceRunning({ row }: { row: EngineRow }): boolean {
  return (row.modelActivity?.runningResourceIds?.length ?? 0) > 0;
}

function statusLabel({ row }: { row: EngineRow }): string | undefined {
  const { status } = row;
  switch (status) {
  case 'unavailable': return lazyStrings.EngineResourcesPanel__unavailable();
  case 'idle': return lazyStrings.EngineResourcesPanel__nothing_loaded();
  case 'resident': return lazyStrings.EngineResourcesPanel__resources_loaded();
  case 'busy':
    if (isInferenceRunning({ row })) {
      return lazyStrings.EngineResourcesPanel__inference_running();
    }
    return row.modelActivity?.loadingModels?.length
      ? lazyStrings.EngineResourcesPanel__loading_model()
      : lazyStrings.EngineResourcesPanel__processing();
  default: {
    const exhaustive: never = status;
    return exhaustive;
  }
  }
}

function releaseLabel({ row }: { row: EngineRow }): string | undefined {
  const { status } = row;
  switch (status) {
  case 'unavailable': case 'idle': case 'resident': return lazyStrings.EngineResourcesPanel__release();
  case 'busy': return isInferenceRunning({ row }) ? lazyStrings.EngineResourcesPanel__stop_inference_and_release() : lazyStrings.EngineResourcesPanel__stop_and_release();
  default: {
    const exhaustive: never = status;
    return exhaustive;
  }
  }
}

const releaseAllLabel = computed(() => {
  if (anyReleasing.value) {
    return lazyStrings.EngineResourcesPanel__releasing();
  }
  if (anyInference.value) {
    return lazyStrings.EngineResourcesPanel__stop_inference_and_release_all();
  }
  return anyBusy.value ? lazyStrings.EngineResourcesPanel__stop_and_release_all() : lazyStrings.EngineResourcesPanel__release_all();
});

function modelLabel({ role, engine }: { role: BrowserInferenceLoadedModel['role'], engine: BrowserInferenceWorkerEngine }): string | undefined {
  switch (role) {
  case 'image': return lazyStrings.EngineResourcesPanel__image_model();
  case 'speech_dialogue': return lazyStrings.EngineResourcesPanel__voice_conversation_model();
  case 'speech_recognition': return lazyStrings.EngineResourcesPanel__speech_recognition_model();
  case undefined: return names[engine];
  default: {
    const exhaustive: never = role;
    return exhaustive;
  }
  }
}

function readStatus({ row }: { row: EngineRow }): void {
  row.loadedModels = controls[row.engine].getLoadedModels?.();
  row.modelActivity = controls[row.engine].getModelActivity?.();
  row.status = controls[row.engine].getStatus();
  row.mode = getBrowserInferenceWorkerActualMode({ engine: row.engine })?.mode;
}

const refreshing = computed(() => rows.some(({ engine }) => pending[engine]));
const refreshableRows = computed(() => rows.filter(row => row.status === 'resident'
  && !row.releasing && !pending[row.engine] && (controls[row.engine].inspectMemory !== undefined || controls[row.engine].readMemorySnapshot !== undefined)
  && ![...releasingModels].some(key => key.startsWith(`${row.engine}:`))));

async function refreshMemory(): Promise<void> {
  await Promise.all(refreshableRows.value.map(({ engine }) => refresh({ engine })));
}

function canRelease({ row }: { row: EngineRow }): boolean {
  return !row.releasing && (row.status === 'resident' || row.status === 'busy'
    || (row.status === 'idle' && (row.mode === 'shared' || row.mode === 'mixed')));
}

async function release({ row }: { row: EngineRow }): Promise<void> {
  if (row.releasing || row.status === 'unavailable') {
    return;
  }
  row.releasing = true;
  row.releaseResult = undefined;
  try {
    row.releaseResult = await controls[row.engine].release();
  } catch {
    row.releaseResult = 'failed';
  } finally {
    readStatus({ row });
    row.releasing = false;
  }
}

async function releaseAll(): Promise<void> {
  await Promise.all(rows.map(row => release({ row })));
}

async function releaseModel({ item, event }: { item: ModelRow, event: MouseEvent }): Promise<void> {
  const { row, entry, key } = item;
  const releaseResource = controls[row.engine].releaseModel;
  if (!releaseResource || !item.loaded || row.releasing || releasingModels.has(key)) {
    return;
  }
  const button = event.currentTarget;
  const modelItem = button instanceof HTMLButtonElement && document.activeElement === button ? button.closest('li') : undefined;
  const releaseSelector = 'button[data-release-model]';
  const adjacentAction = modelItem?.nextElementSibling?.querySelector<HTMLButtonElement>(releaseSelector) ?? modelItem?.previousElementSibling?.querySelector<HTMLButtonElement>(releaseSelector);
  releasingModels.add(key);
  failedModels.delete(key);
  try {
    const result = await releaseResource({ resourceId: entry.resourceId });
    switch (result) {
    case 'released': case 'idle': break;
    case 'failed': case 'busy':
      failedModels.add(key);
      break;
    default: {
      const exhaustive: never = result;
      throw new Error(String(exhaustive));
    }
    }
  } catch {
    failedModels.add(key);
  } finally {
    readStatus({ row });
    releasingModels.delete(key);
  }
  await nextTick();
  if (modelItem && !modelItem.isConnected && document.activeElement === document.body) {
    if (adjacentAction?.isConnected && !adjacentAction.disabled) {
      adjacentAction.focus();
    } else {
      document.getElementById(`${paneId}-engine-toggle`)?.focus();
    }
  }
}

defineExpose({ ...((__BUILD_MODE_IS_TEST__ && { TEST_ONLY: {} }) || {}) });
</script>

<template>
  <div tw-class="space-y-2.5 text-xs text-gray-700 dark:text-gray-200" data-testid="engine-resources-panel">
    <div tw-class="flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
      <button
        type="button" :id="`${paneId}-engine-toggle`" :aria-expanded="showEngines" :aria-controls="`${paneId}-engines`" @click="showEngines = !showEngines"
        data-testid="engine-resources-by-engine"
        tw-class="inline-flex items-center gap-1 rounded-lg px-2 py-1.5 font-medium text-gray-600 transition-colors hover:bg-gray-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-400/40 dark:text-gray-300 dark:hover:bg-gray-800"
      >
        {{ lazyStrings.EngineResourcesPanel__by_engine() }}
        <ChevronDownIcon aria-hidden="true" :tw-class="['h-3.5 w-3.5 transition-transform motion-reduce:transition-none', showEngines ? 'rotate-180' : '']" />
      </button>
      <div tw-class="ml-auto flex flex-wrap gap-2">
        <button
          v-if="showEngines" type="button" :disabled="refreshableRows.length === 0" :aria-busy="refreshing" @click="refreshMemory"
          data-testid="engine-resources-refresh"
          tw-class="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 font-medium text-gray-600 transition-colors enabled:hover:bg-gray-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-400/40 disabled:opacity-40 dark:text-gray-300 dark:enabled:hover:bg-gray-800"
        >
          <RefreshCwIcon aria-hidden="true" tw-class="h-3.5 w-3.5" />
          {{ lazyStrings.EngineResourcesPanel__refresh_information() }}
        </button>
        <button
          type="button" :disabled="anyReleasing || !rows.some(row => canRelease({ row }))" :aria-busy="anyReleasing" @click="releaseAll"
          data-testid="engine-resources-release-all"
          tw-class="inline-flex items-center gap-1.5 rounded-lg border border-gray-200 bg-white px-2.5 py-1.5 font-medium text-gray-700 transition-colors enabled:hover:border-amber-300 enabled:hover:text-amber-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-400/40 disabled:opacity-40 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-200 dark:enabled:hover:border-amber-600 dark:enabled:hover:text-amber-300"
        >
          <PowerOffIcon aria-hidden="true" tw-class="h-3.5 w-3.5" />
          {{ releaseAllLabel }}
        </button>
      </div>
    </div>
    <div v-if="showEngines" :id="`${paneId}-engines`" tw-class="space-y-2">
      <button
        type="button" :aria-expanded="showSampleNote" :aria-controls="`${paneId}-sample-note`" @click="showSampleNote = !showSampleNote"
        data-testid="engine-resources-memory-info"
        tw-class="inline-flex items-center gap-1.5 rounded-md px-1.5 py-1 text-[11px] text-gray-500 hover:text-gray-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-400/40 dark:text-gray-400 dark:hover:text-gray-200"
      >
        <InfoIcon aria-hidden="true" tw-class="h-3.5 w-3.5" />
        {{ lazyStrings.EngineResourcesPanel__about_memory_sampling() }}
      </button>
      <div v-show="showSampleNote" :id="`${paneId}-sample-note`" tw-class="max-w-xl space-y-1 px-1.5 text-[11px] leading-relaxed text-gray-500 dark:text-gray-400">
        <p>{{ lazyStrings.EngineResourcesPanel__memory_sample_note() }}</p>
        <p>{{ lazyStrings.EngineResourcesPanel__webgpu_buffer_capacity_note() }}</p>
        <template v-for="{ row, snapshot } in displayedRows" :key="row.engine">
          <p v-if="snapshot?.runtimeProfiles?.length" tw-class="break-words">{{ names[row.engine] }} · <code>{{ snapshot.runtimeProfiles.join(' · ') }}</code></p>
        </template>
      </div>
      <div tw-class="grid auto-rows-fr gap-2 md:grid-cols-3" data-testid="engine-resources-cards">
        <section
          v-for="{ row, snapshot, models, modelMemory } in displayedRows" :key="row.engine" :aria-labelledby="`${paneId}-${row.engine}`" :data-testid="`engine-resources-${row.engine}`"
          tw-class="flex min-w-0 flex-col gap-1.5 rounded-xl border border-gray-200/80 bg-white px-2.5 py-2 dark:border-gray-700/70 dark:bg-gray-800/30"
        >
          <div tw-class="flex flex-wrap items-center gap-x-2 gap-y-0.5">
            <h3 :id="`${paneId}-${row.engine}`" tw-class="font-semibold text-gray-900 dark:text-gray-100">{{ names[row.engine] }}</h3>
            <p role="status" :tw-class="['flex items-center gap-1 text-[11px]', row.status === 'busy' ? 'font-medium text-amber-800 dark:text-amber-300' : 'text-gray-500 dark:text-gray-400']">
              <ActivityIcon v-if="row.status === 'busy'" aria-hidden="true" tw-class="h-3 w-3 shrink-0" />
              {{ row.releasing ? lazyStrings.EngineResourcesPanel__releasing() : statusLabel({ row }) }}
            </p>
            <span v-if="row.mode !== undefined" :tw-class="['ml-auto rounded-md px-1 py-0.5 text-[10px] font-medium', row.mode === 'dedicated' ? 'bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-300' : 'bg-blue-50 text-blue-700 dark:bg-blue-950/60 dark:text-blue-300']">
              {{ row.mode === 'shared' ? lazyStrings.EngineResourcesPanel__shared_worker() : row.mode === 'mixed' ? lazyStrings.EngineResourcesPanel__shared_and_dedicated_workers() : lazyStrings.EngineResourcesPanel__dedicated_worker() }}
            </span>
          </div>
          <div tw-class="tabular-nums" data-testid="engine-resources-memory">
            <div tw-class="flex h-4 min-w-0 items-baseline justify-between gap-2 text-[11px]">
              <span :id="`${paneId}-${row.engine}-wasm`" :title="lazyStrings.EngineResourcesPanel__wasm_linear_memory()" tw-class="truncate text-gray-500 dark:text-gray-400">{{ lazyStrings.EngineResourcesPanel__wasm_linear_memory() }}</span>
              <strong v-if="snapshot?.wasmCapacityBytes !== undefined" tw-class="shrink-0 font-semibold text-gray-900 dark:text-gray-100">{{ formatCapacity({ bytes: snapshot.wasmCapacityBytes }) }}</strong>
              <span v-else-if="row.status === 'resident' || row.status === 'busy'" tw-class="shrink-0 text-gray-500 dark:text-gray-400">{{ attempted[row.engine] || (controls[row.engine].inspectMemory === undefined && controls[row.engine].readMemorySnapshot === undefined) ? lazyStrings.EngineResourcesPanel__memory_data_unavailable() : lazyStrings.EngineResourcesPanel__memory_not_measured() }}</span>
              <span v-else aria-hidden="true" tw-class="text-gray-400">—</span>
            </div>
            <div tw-class="mt-0.5 h-1">
              <meter v-if="snapshot?.wasmCapacityBytes !== undefined" :value="snapshot.wasmCapacityBytes" :max="capacityScale" :aria-labelledby="`${paneId}-${row.engine}-wasm`" class="engine-memory-meter" />
            </div>
            <div tw-class="h-4">
              <div v-if="modelMemory" tw-class="flex min-w-0 items-baseline justify-between gap-2 text-[11px] text-gray-500 dark:text-gray-400" data-testid="engine-resources-webgpu-models">
                <span :title="lazyStrings.EngineResourcesPanel__model_webgpu_buffers()" tw-class="truncate">{{ lazyStrings.EngineResourcesPanel__model_webgpu_buffers() }}</span>
                <span tw-class="shrink-0">{{ memoryValue({ memory: modelMemory }) }}</span>
              </div>
              <div v-else-if="snapshot?.trackedDeviceBufferBytes !== undefined" tw-class="flex min-w-0 items-baseline justify-between gap-2 text-[11px] text-gray-500 dark:text-gray-400">
                <span :title="lazyStrings.EngineResourcesPanel__model_manager_device_buffers()" tw-class="truncate">{{ lazyStrings.EngineResourcesPanel__model_manager_device_buffers() }}</span>
                <span tw-class="shrink-0">{{ formatWebGpuCapacity({ bytes: BigInt(snapshot.trackedDeviceBufferBytes) }) }}</span>
              </div>
            </div>
            <div tw-class="h-4">
              <div v-if="snapshot?.webGpu" tw-class="flex min-w-0 items-baseline justify-between gap-2 text-[11px] text-gray-500 dark:text-gray-400" data-testid="engine-resources-webgpu-common">
                <span :title="lazyStrings.EngineResourcesPanel__engine_wide_webgpu_buffers()" tw-class="truncate">{{ lazyStrings.EngineResourcesPanel__engine_wide_webgpu_buffers() }}</span>
                <span tw-class="shrink-0">{{ memoryValue({ memory: snapshot.webGpu }) }}</span>
              </div>
            </div>
          </div>
          <div tw-class="border-t border-gray-100 pt-1 dark:border-gray-700/60">
            <div tw-class="flex h-7 items-center">
              <p v-if="models" tw-class="px-1.5 py-1 font-medium tabular-nums text-gray-600 dark:text-gray-300">{{ lazyStrings.EngineResourcesPanel__loaded_models({ count: models.loadedModelCount }) }}</p>
            </div>
          </div>
          <p v-if="row.releaseResult === 'failed' || row.releaseResult === 'busy'" role="alert" tw-class="text-amber-800 dark:text-amber-300">
            {{ row.releaseResult === 'busy' ? lazyStrings.EngineResourcesPanel__could_not_stop_engine_yet() : lazyStrings.EngineResourcesPanel__could_not_release_engine() }}
          </p>
          <button
            type="button" :disabled="!canRelease({ row })" :aria-labelledby="`${paneId}-${row.engine}-release ${paneId}-${row.engine}`"
            :data-testid="`engine-resources-release-${row.engine}`" @click="release({ row })"
            tw-class="mt-auto inline-flex items-center gap-1.5 self-start rounded-lg bg-gray-50 px-2.5 py-1.5 font-medium text-gray-700 transition-colors enabled:hover:bg-amber-50 enabled:hover:text-amber-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-400/40 disabled:opacity-40 dark:bg-gray-800 dark:text-gray-300 dark:enabled:hover:bg-amber-950/40 dark:enabled:hover:text-amber-300"
          >
            <PowerOffIcon aria-hidden="true" tw-class="h-3.5 w-3.5 shrink-0" />
            <span :id="`${paneId}-${row.engine}-release`">{{ releaseLabel({ row }) }}</span>
          </button>
        </section>
      </div>
      <p tw-class="h-4 text-[11px] text-gray-500 dark:text-gray-400"><template v-if="displayedRows.some(({ snapshot }) => snapshot?.wasmCapacityBytes !== undefined)">{{ lazyStrings.EngineResourcesPanel__wasm_bar_scale({ capacity: formatCapacity({ bytes: capacityScale }) }) }}</template></p>
    </div>
    <div v-else data-testid="engine-resources-model-list">
      <p v-if="modelRows.length === 0 && unlistedModels === 0" role="status" tw-class="rounded-xl border border-dashed border-gray-200 px-3 py-4 text-center text-gray-500 dark:border-gray-700 dark:text-gray-400">
        {{ anyReleasing || releasingModels.size > 0 ? lazyStrings.EngineResourcesPanel__releasing() : hasUnknownInventory ? lazyStrings.EngineResourcesPanel__model_list_unavailable() : lazyStrings.EngineResourcesPanel__no_loaded_models() }}
      </p>
      <ul v-else tw-class="divide-y divide-gray-100 rounded-xl border border-gray-200/80 bg-white dark:divide-gray-800 dark:border-gray-700/70 dark:bg-gray-800/30">
        <li v-for="(item, index) in modelRows" :key="item.key" tw-class="flex items-center gap-3 px-3 py-2" data-testid="engine-resources-model">
          <div tw-class="min-w-0 flex-1 space-y-0.5">
            <p :id="`${paneId}-model-name-${index}`" tw-class="min-w-0 break-all font-medium leading-relaxed text-gray-900 dark:text-gray-100">
              <code v-if="item.entry.modelId !== undefined">{{ item.entry.modelId }}</code>
              <template v-else>{{ modelLabel({ role: item.entry.role, engine: item.row.engine }) }}</template>
            </p>
            <p tw-class="flex flex-wrap items-center gap-x-2 text-[11px] text-gray-500 dark:text-gray-400">
              <span>{{ names[item.row.engine] }}</span>
              <span v-if="item.row.releasing && !releasingModels.has(item.key)">{{ lazyStrings.EngineResourcesPanel__releasing() }}</span>
              <span v-else-if="item.loading" tw-class="text-blue-700 dark:text-blue-300">{{ lazyStrings.EngineResourcesPanel__loading_model() }}</span>
              <span v-else-if="item.running" tw-class="text-amber-800 dark:text-amber-300">{{ lazyStrings.EngineResourcesPanel__inference_running() }}</span>
              <span v-if="item.row.mode === 'shared'">{{ lazyStrings.EngineResourcesPanel__shared_worker() }}</span>
              <span v-else-if="item.row.mode === 'mixed'">{{ lazyStrings.EngineResourcesPanel__shared_and_dedicated_workers() }}</span>
            </p>
            <div v-if="item.memory" tw-class="flex flex-wrap items-center gap-x-2 text-[11px] text-gray-500 dark:text-gray-400">
              <p tw-class="tabular-nums" data-testid="engine-resources-model-memory">{{ modelMemorySummary({ memory: item.memory }) }}</p>
              <button
                v-if="item.memoryDetails.length" type="button" :aria-expanded="expandedMemory.has(item.key)" :aria-controls="`${paneId}-memory-details-${index}`"
                :aria-labelledby="`${paneId}-memory-label-${index} ${paneId}-model-name-${index}`" @click="toggleMemoryDetails({ key: item.key })"
                tw-class="inline-flex min-h-6 items-center gap-1 rounded px-1.5 text-gray-600 hover:bg-gray-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-400/40 dark:text-gray-300 dark:hover:bg-gray-700/50"
                data-testid="engine-resources-memory-details-toggle"
              >
                <span :id="`${paneId}-memory-label-${index}`">{{ lazyStrings.EngineResourcesPanel__memory_details() }}</span>
                <ChevronDownIcon aria-hidden="true" :tw-class="['h-3 w-3 transition-transform motion-reduce:transition-none', expandedMemory.has(item.key) ? 'rotate-180' : '']" />
              </button>
            </div>
            <dl v-if="item.memoryDetails.length" v-show="expandedMemory.has(item.key)" :id="`${paneId}-memory-details-${index}`" tw-class="grid max-w-xs grid-cols-[minmax(0,1fr)_auto] gap-x-3 gap-y-0.5 py-1 pr-2 text-[11px] text-gray-500 dark:text-gray-400">
              <template v-for="detail in item.memoryDetails" :key="detail.key">
                <dt>{{ detail.label }}</dt>
                <dd tw-class="text-right tabular-nums">{{ detail.capacity }}</dd>
              </template>
            </dl>
            <p v-if="failedModels.has(item.key)" role="alert" tw-class="text-[11px] text-amber-800 dark:text-amber-300">{{ lazyStrings.EngineResourcesPanel__could_not_release_model() }}</p>
          </div>
          <button
            v-if="item.loaded && controls[item.row.engine].releaseModel" type="button" :disabled="item.row.releasing || releasingModels.has(item.key)"
            :aria-labelledby="`${paneId}-model-action-${index} ${paneId}-model-name-${index}`"
            :aria-busy="releasingModels.has(item.key)" @click="releaseModel({ item, event: $event })"
            tw-class="inline-flex shrink-0 items-center gap-1.5 self-start rounded-lg bg-gray-50 px-2.5 py-1.5 font-medium text-gray-700 transition-colors enabled:hover:bg-amber-50 enabled:hover:text-amber-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-400/40 disabled:opacity-40 dark:bg-gray-800 dark:text-gray-300 dark:enabled:hover:bg-amber-950/40 dark:enabled:hover:text-amber-300"
            data-release-model data-testid="engine-resources-release-model"
          >
            <PowerOffIcon aria-hidden="true" tw-class="h-3.5 w-3.5 shrink-0" />
            <span :id="`${paneId}-model-action-${index}`">{{ releasingModels.has(item.key) ? lazyStrings.EngineResourcesPanel__releasing() : lazyStrings.EngineResourcesPanel__release() }}</span>
          </button>
        </li>
        <li v-if="unlistedModels > 0" tw-class="px-3 py-2 text-[11px] text-gray-500 dark:text-gray-400">{{ lazyStrings.EngineResourcesPanel__other_loaded_models({ count: unlistedModels }) }}</li>
      </ul>
      <template v-for="row in rows" :key="row.engine">
        <p v-if="row.releaseResult === 'failed' || row.releaseResult === 'busy'" role="alert" tw-class="mt-1 text-[11px] text-amber-800 dark:text-amber-300">
          {{ names[row.engine] }} · {{ row.releaseResult === 'busy' ? lazyStrings.EngineResourcesPanel__could_not_stop_engine_yet() : lazyStrings.EngineResourcesPanel__could_not_release_engine() }}
        </p>
      </template>
    </div>
  </div>
</template>

<style scoped>
.engine-memory-meter {
  display: block;
  width: 100%;
  height: 0.25rem;
  accent-color: #3b82f6;
}

.engine-memory-meter::-webkit-meter-bar {
  background: color-mix(in srgb, currentColor 12%, transparent);
  border: 0;
}

.engine-memory-meter::-webkit-meter-optimum-value {
  background: #3b82f6;
  border-radius: 9999px;
}

.engine-memory-meter::-moz-meter-bar {
  background: #3b82f6;
  border-radius: 9999px;
}
</style>
