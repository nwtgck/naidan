<script setup lang="ts">
import { computed, nextTick, ref, useId, useTemplateRef } from 'vue';
import { ArrowLeftIcon, ChevronRightIcon, LayersIcon, AudioLinesIcon, ImageIcon, MessageSquareIcon, SlidersHorizontalIcon, XIcon } from 'lucide-vue-next';
import { useAnchoredPopup } from '@/composables/useAnchoredPopup';
import { useEventTargetListener } from '@/composables/useEventTargetListener';
import { useModelActivity, type ActivityModel } from '@/composables/useModelActivity';
import { displayGiB, gibibyte, memoryBudgets } from '@/01-models/browser-inference-memory';
import { splitModelIdDisplay } from '@/01-models/llama-cpp-browser-model-id';
import { getBrowserInferenceMemoryLimits } from '@/logic/browser-inference-worker-config';
import { lazyStrings } from '@/strings';
import ModelActivitySettings from './ModelActivitySettings.vue';

const props = defineProps<{ expanded: boolean, surface?: 'selector' }>();
const emit = defineEmits<{ 'update:open': [open: boolean] }>();
const embedded = computed(() => props.surface === 'selector');
const { models: inventory, release: unload, failed } = useModelActivity();
const engines = { llamaCppBrowser: 'llama.cpp', stableDiffusionCppBrowser: 'stable-diffusion.cpp', speechCppBrowser: 'speech.cpp' };
const devices = [{ key: 'gpu', label: 'GPU' }, { key: 'cpu', label: 'CPU' }] as const;

function amount({ bytes, partial }: { bytes: number | undefined, partial?: boolean }) {
  if (bytes === undefined) {
    return '—';
  }
  if (bytes > 0 && bytes < gibibyte / 10 && !partial) {
    return '<0.1';
  }
  return partial ? '≥' + (Math.floor(bytes * 10 / gibibyte) / 10).toFixed(1) : (bytes / gibibyte).toFixed(1);
}

function modelName({ model }: { model: ActivityModel }) {
  if (model.modelId) {
    const { name, variant } = splitModelIdDisplay({ modelId: model.modelId });
    return [name, variant].filter(Boolean).join(' · ');
  }
  switch (model.role) {
  case 'image': return lazyStrings.ModelActivity__image_generation();
  case 'speech_recognition': return lazyStrings.ModelActivity__speech_recognition();
  case 'speech_dialogue': return lazyStrings.ModelActivity__voice_chat();
  case undefined:
    switch (model.engine) {
    case 'speechCppBrowser': return lazyStrings.audioGeneration__audio_generation();
    case 'stableDiffusionCppBrowser': return lazyStrings.ModelActivity__image_generation();
    case 'llamaCppBrowser': return lazyStrings.ModelActivity__language_model();
    default: return model.engine satisfies never;
    }
  default: return model.role satisfies never;
  }
}

function stateLabel({ model }: { model: ActivityModel }) {
  if (!model.busy) {
    return undefined;
  }
  if (model.loading) {
    return lazyStrings.ModelActivity__loading();
  }
  switch (model.phase) {
  case 'prefill': return lazyStrings.ModelActivity__processing_prompt();
  case 'image': case 'generating': case 'audio': return lazyStrings.ModelActivity__generating();
  case 'done': case 'loading': case undefined: return lazyStrings.ModelActivity__running();
  default: return model.phase satisfies never;
  }
}

function sourceLabel({ source }: { source: ActivityModel['source'] }) {
  switch (source) {
  case 'other': return lazyStrings.ModelActivity__another_tab();
  case 'shared': return lazyStrings.ModelActivity__shared();
  case 'local': return lazyStrings.ModelActivity__this_tab();
  default: return source satisfies never;
  }
}

const icons = { llamaCppBrowser: MessageSquareIcon, stableDiffusionCppBrowser: ImageIcon, speechCppBrowser: AudioLinesIcon };
const models = computed(() => inventory.value.map(model => ({
  ...model,
  name: modelName({ model }) ?? engines[model.engine],
  engine: engines[model.engine],
  icon: icons[model.engine],
  source: sourceLabel({ source: model.source }),
  state: stateLabel({ model }),
  progress: model.busy ? model.percent : undefined,
  detail: model.speed !== undefined ? model.speed.toFixed(1) + ' tok/s' : model.percent === undefined ? undefined : model.percent + '%',
})));
const releasable = computed(() => models.value.filter(model => model.releasable));
const idle = computed(() => releasable.value.filter(model => !model.busy));
const canUnloadAll = computed(() => releasable.value.length > 1 && releasable.value.length === models.value.length);
const active = computed(() => models.value.some(model => model.busy));
const loadedCount = computed(() => models.value.filter(model => !model.loading).length);
const activityLabel = computed(() => models.value.map(model => [model.name, model.state, model.detail].filter(Boolean).join(' · ')).join('\n'));
// The totals intentionally exclude Transformers.js. They cover the three
// native browser engines whose model lifetimes are managed here.
const memory = computed(() => devices.map(({ key, label }) => {
  const total = models.value.reduce((sum, model) => sum + (model[key] ?? 0), 0);
  const measured = models.value.some(model => model[key] !== undefined);
  const partial = models.value.some(model => model[key] === undefined || (key === 'gpu' && model.partial));
  return { key, label, total, measured, value: amount({ bytes: measured || !models.value.length ? total : undefined, partial }) };
}));
const summary = computed(() => {
  switch (view.value) {
  case 'overview': break;
  case 'settings': case undefined: return undefined;
  default: return view.value satisfies never;
  }
  const limits = getBrowserInferenceMemoryLimits();
  const budgets = memoryBudgets({ limits, deviceMemory: Reflect.get(navigator, 'deviceMemory') });
  return devices.map(({ key, label }) => label + ' ' + (Number.isFinite(budgets[key]) ? displayGiB({ bytes: budgets[key] }) + ' GiB' : lazyStrings.ModelActivity__unlimited())).join(' · ');
});

const trigger = useTemplateRef<HTMLButtonElement>('trigger');
const panel = ref<HTMLElement>();
const menuTarget = ref<HTMLElement>();
const panelId = useId();
const view = ref<'overview' | 'settings'>();
const popup = useAnchoredPopup({
  anchor: trigger,
  preferredWidth: { unit: 'rem', value: 24 },
  maxWidthPx: 420,
  preferredPlacement: { direction: 'top', minHeightPx: 360 },
});

async function show({ page }: { page: 'overview' | 'settings' }) {
  if (!embedded.value) {
    popup.refresh();
  }
  // Keep the select menus inside the popup for outside-click and focus handling.
  menuTarget.value = panel.value;
  view.value = page;
  emit('update:open', true);
  await nextTick();
  panel.value?.focus({ preventScroll: true });
}

function close({ restoreFocus }: { restoreFocus: boolean }) {
  menuTarget.value = undefined;
  view.value = undefined;
  emit('update:open', false);
  if (restoreFocus) {
    const selector = embedded.value ? trigger.value?.closest('dialog') : undefined;
    void nextTick(() => (trigger.value ?? selector)?.focus({ preventScroll: true }));
  }
}

function goBack() {
  switch (view.value) {
  case 'settings': void show({ page: 'overview' });
    return;
  case 'overview': close({ restoreFocus: true });
    return;
  case undefined: return;
  default: return view.value satisfies never;
  }
}

function dismissOutside({ event }: { event: Event }) {
  if (view.value && event.target instanceof Node && !trigger.value?.contains(event.target) && !panel.value?.contains(event.target)) {
    close({ restoreFocus: false });
  }
}

useEventTargetListener(document, 'pointerdown', event => dismissOutside({ event }));
useEventTargetListener(document, 'focusin', event => dismissOutside({ event }));

function release({ keys, mode }: { keys: string[], mode: 'idle' | 'selected' }) {
  panel.value?.focus({ preventScroll: true });
  void unload({ keys, mode });
}

defineExpose({ ...((__BUILD_MODE_IS_TEST__ && { TEST_ONLY: {} }) || {}) });
</script>

<template>
  <Transition name="resident" :css="!embedded">
    <div v-if="models.length || view" class="resident-row" tw-class="shrink-0 overflow-hidden">
      <div tw-class="min-h-0 min-w-0 overflow-hidden">
        <button
          ref="trigger"
          type="button"
          :data-testid="embedded ? 'model-selector-memory' : 'sidebar-model-memory'"
          :inert="embedded && !!view || undefined"
          :title="[lazyStrings.ModelActivity__models_and_memory(), activityLabel].join('\n')"
          :aria-label="[lazyStrings.ModelActivity__models_and_memory(), loadedCount, ...memory.map(item => item.label + ' ' + item.value + (item.measured ? ' GiB' : '')), activityLabel].join(' ')"
          aria-haspopup="dialog"
          :aria-expanded="!!view"
          :aria-controls="view ? panelId : undefined"
          :tw-class="[
            'flex w-full shrink-0 items-center overflow-hidden whitespace-nowrap border-t border-gray-100 py-2 text-gray-500 tabular-nums transition-colors hover:bg-gray-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-blue-500/50 aria-expanded:bg-blue-50 dark:text-gray-400 dark:aria-expanded:bg-blue-500/10',
            embedded ? 'gap-2 px-3.5 dark:border-gray-700 dark:hover:bg-gray-700/50' : 'dark:border-gray-800 dark:hover:bg-gray-800/70',
            !embedded && (expanded ? 'justify-between px-5' : 'flex-col gap-2'),
          ]"
          @click="view ? close({ restoreFocus: true }) : show({ page: 'overview' })"
          @focusin.stop
        >
          <span tw-class="flex min-w-0 items-center gap-1 text-[11px] font-medium leading-4 text-gray-600 dark:text-gray-300">
            <span tw-class="relative">
              <LayersIcon aria-hidden="true" tw-class="h-3.5 w-3.5 text-blue-500 dark:text-blue-400" />
              <span v-if="embedded && active" data-testid="memory-active-dot" tw-class="absolute -right-0.5 -top-0.5 h-1.5 w-1.5 rounded-full bg-emerald-500 ring-1 ring-white dark:bg-emerald-400 dark:ring-gray-900" />
            </span>
            <span v-if="embedded" tw-class="truncate">{{ lazyStrings.ModelActivity__memory() }}</span>
            <span v-else :key="loadedCount" class="model-count">{{ loadedCount }}<template v-if="expanded">{{ ' ' + (loadedCount === 1 ? lazyStrings.ModelActivity__model() : lazyStrings.ModelActivity__models()) }}</template></span>
          </span>
          <span :tw-class="['flex items-center', expanded ? 'gap-3' : 'flex-col gap-1.5', embedded && 'ml-auto']">
            <span v-for="item in memory" :key="item.key" :tw-class="['flex', expanded ? 'items-baseline gap-1 leading-4' : 'flex-col items-center leading-3']">
              <span :tw-class="['font-medium', expanded ? 'text-[10px]' : 'text-[9px]']">{{ item.label }}</span>
              <span :tw-class="['flex items-baseline', expanded ? 'gap-0.5 text-[10px]' : 'gap-px text-[8px]']">
                <span :tw-class="['font-semibold text-gray-700 dark:text-gray-200', expanded ? 'text-[12px]' : 'text-[10px]']">{{ item.value }}</span>
                <span v-if="item.measured">GiB</span>
              </span>
            </span>
          </span>
          <ChevronRightIcon v-if="embedded" aria-hidden="true" tw-class="h-3.5 w-3.5 shrink-0 text-gray-400" />
        </button>
      </div>
    </div>
  </Transition>

  <Teleport to="body" :disabled="embedded">
    <section
      v-if="view"
      :id="panelId"
      ref="panel"
      data-testid="memory-panel"
      role="dialog"
      tabindex="-1"
      :aria-labelledby="panelId + '-title'"
      :style="embedded ? undefined : popup.placement.value.style"
      :tw-class="[
        'flex flex-col overflow-hidden bg-white text-gray-800 outline-none dark:bg-gray-900 dark:text-gray-100',
        embedded ? 'absolute inset-0 z-50' : 'rounded-2xl border border-gray-200 shadow-2xl dark:border-gray-700',
      ]"
      @keydown.stop
      @keydown.esc.prevent="goBack"
    >
      <header tw-class="flex shrink-0 items-center gap-2 border-b border-gray-100 px-4 py-2.5 dark:border-gray-800">
        <button v-if="view === 'settings' || embedded" type="button" :aria-label="lazyStrings.ModelActivity__back()" data-testid="memory-back" tw-class="-ml-1 grid h-7 w-7 place-items-center rounded-lg hover:bg-gray-100 focus-visible:outline-blue-500 dark:hover:bg-gray-800" @click="goBack"><ArrowLeftIcon aria-hidden="true" tw-class="h-4 w-4" /></button>
        <LayersIcon v-else aria-hidden="true" tw-class="h-4 w-4 text-blue-500 dark:text-blue-400" />
        <h2 :id="panelId + '-title'" tw-class="min-w-0 flex-1 text-sm font-semibold">{{ view === 'settings' ? lazyStrings.ModelActivity__retention_and_execution() : lazyStrings.ModelActivity__models_and_memory() }}</h2>
        <button v-if="!embedded" type="button" :aria-label="lazyStrings.ModelActivity__close()" data-testid="memory-close" tw-class="-mr-1 grid h-7 w-7 place-items-center rounded-lg text-gray-500 hover:bg-gray-100 focus-visible:outline-blue-500 dark:text-gray-400 dark:hover:bg-gray-800" @click="close({ restoreFocus: true })"><XIcon aria-hidden="true" tw-class="h-4 w-4" /></button>
      </header>

      <ModelActivitySettings v-if="view === 'settings'" :popup-target="menuTarget" @saved="show({ page: 'overview' })" />
      <template v-else>
        <div :tw-class="['min-h-0 overflow-y-auto overscroll-contain px-4', embedded && 'flex-1']">
          <div tw-class="grid grid-cols-2 gap-5 py-4">
            <div v-for="item in memory" :key="item.key">
              <div tw-class="text-[11px] font-medium text-gray-500 dark:text-gray-400">{{ lazyStrings.ModelActivity__device_memory({ device: item.label }) }}</div>
              <div tw-class="mt-0.5 flex items-baseline gap-1.5 text-2xl font-semibold tracking-tight tabular-nums">{{ item.value }}<span v-if="item.measured" tw-class="text-xs font-medium tracking-normal text-gray-500 dark:text-gray-400">GiB</span></div>
              <!-- Color shows each model's share of the total, not progress towards a limit. -->
              <div aria-hidden="true" tw-class="mt-2 flex h-1.5 overflow-hidden rounded-full bg-gray-100 dark:bg-gray-800">
                <span v-for="model in models" :key="model.key" :title="model.name + ' · ' + item.label + ' ' + amount({ bytes: model[item.key], partial: item.key === 'gpu' && model.partial }) + ' GiB'" tw-class="overflow-hidden transition-[width] duration-300 ease-out motion-reduce:transition-none" :style="{ width: item.total ? (model[item.key] ?? 0) / item.total * 100 + '%' : '0%' }">
                  <span :tw-class="['mx-px block h-full rounded-full', model.color === 0 ? 'bg-blue-500 dark:bg-blue-400' : model.color === 1 ? 'bg-violet-500 dark:bg-violet-400' : 'bg-teal-500 dark:bg-teal-400']" />
                </span>
              </div>
            </div>
          </div>
          <p v-if="models.length" tw-class="pb-3 text-[11px] leading-relaxed text-gray-500 dark:text-gray-400">{{ lazyStrings.ModelActivity__measured_buffers() }}</p>
          <p v-if="failed" role="alert" tw-class="pb-2 text-xs text-amber-700 dark:text-amber-400">{{ lazyStrings.ModelActivity__could_not_unload() }}</p>
          <div tw-class="flex min-h-10 items-center justify-between border-t border-gray-100 pt-3 dark:border-gray-800">
            <h3 tw-class="text-xs font-medium text-gray-500 dark:text-gray-400">{{ lazyStrings.ModelActivity__by_model() }}</h3>
            <div tw-class="flex flex-wrap justify-end gap-x-2">
              <button v-if="idle.length > 1 && idle.length < models.length" type="button" tw-class="min-h-7 rounded-md px-1 text-[11px] text-gray-500 hover:text-blue-600 focus-visible:outline-blue-500 dark:text-gray-400 dark:hover:text-blue-400" data-testid="memory-release-unused" @click="release({ keys: idle.map(model => model.key), mode: 'idle' })">{{ lazyStrings.ModelActivity__unload_unused() }}</button>
              <button v-if="canUnloadAll" type="button" tw-class="min-h-7 rounded-md px-1 text-[11px] text-gray-500 hover:text-blue-600 focus-visible:outline-blue-500 dark:text-gray-400 dark:hover:text-blue-400" data-testid="memory-release-all" @click="release({ keys: releasable.map(model => model.key), mode: 'selected' })">{{ lazyStrings.ModelActivity__unload_all() }}</button>
            </div>
          </div>
          <TransitionGroup tag="ul" name="resident" tw-class="divide-y divide-gray-100 pb-1 dark:divide-gray-800">
            <li v-for="model in models" :key="model.key" class="resident-row" data-testid="memory-model">
              <div tw-class="min-h-0 overflow-hidden">
                <div tw-class="flex items-start gap-2.5 py-3">
                  <span :tw-class="['grid h-8 w-8 shrink-0 place-items-center rounded-xl', model.color === 0 ? 'bg-blue-50 text-blue-600 dark:bg-blue-400/10 dark:text-blue-400' : model.color === 1 ? 'bg-violet-50 text-violet-600 dark:bg-violet-400/10 dark:text-violet-400' : 'bg-teal-50 text-teal-700 dark:bg-teal-400/10 dark:text-teal-400']">
                    <component :is="model.icon" aria-hidden="true" tw-class="h-4 w-4" />
                  </span>
                  <div tw-class="min-w-0 flex-1">
                    <p tw-class="truncate text-[13px] font-semibold" :title="model.name">{{ model.name }}</p>
                    <p tw-class="mt-0.5 text-[11px] leading-4 text-gray-500 dark:text-gray-400">{{ model.engine }} · {{ model.source }}</p>
                    <div v-if="model.progress !== undefined" :key="model.state" role="progressbar" :aria-label="model.name + ' ' + model.state" :aria-valuenow="model.progress" tw-class="mt-2 h-1 overflow-hidden rounded-full bg-gray-100 dark:bg-gray-800">
                      <div :style="{ width: model.progress + '%' }" tw-class="h-full rounded-full bg-violet-500 transition-[width] duration-300 motion-reduce:transition-none dark:bg-violet-400" />
                    </div>
                    <div tw-class="mt-1.5 flex flex-wrap gap-x-3 gap-y-1 text-[11px] tabular-nums">
                      <span v-for="{ key, label } in devices" :key="key"><span tw-class="mr-1 text-gray-500 dark:text-gray-400">{{ label }}</span>{{ amount({ bytes: model[key], partial: key === 'gpu' && model.partial }) }}<span v-if="model[key] !== undefined"> GiB</span></span>
                    </div>
                  </div>
                  <div v-if="model.busy" tw-class="shrink-0 text-right text-[11px] leading-4">
                    <p :tw-class="['font-medium', model.color === 0 ? 'text-blue-600 dark:text-blue-400' : 'text-violet-600 dark:text-violet-400']">{{ model.state }}</p>
                    <p tw-class="mt-1 font-semibold tabular-nums">{{ model.detail }}</p>
                  </div>
                  <span v-if="model.releasing" role="status" data-testid="memory-releasing" tw-class="shrink-0 text-[11px] text-gray-500 dark:text-gray-400">{{ lazyStrings.ModelActivity__releasing() }}</span>
                  <button v-else-if="model.releasable" type="button" :aria-label="lazyStrings.ModelActivity__unload_model({ name: model.name })" data-testid="memory-release" tw-class="min-h-7 shrink-0 rounded-lg border border-gray-200 px-2.5 text-[11px] font-medium text-gray-600 hover:bg-gray-100 focus-visible:outline-blue-500 dark:border-gray-700 dark:text-gray-300 dark:hover:bg-gray-800" @click="release({ keys: [model.key], mode: model.busy ? 'selected' : 'idle' })">{{ lazyStrings.ModelActivity__release() }}</button>
                </div>
              </div>
            </li>
            <li v-if="!models.length" key="empty" class="resident-row">
              <div tw-class="min-h-0 overflow-hidden">
                <p tw-class="py-6 text-center text-xs text-gray-500 dark:text-gray-400">{{ lazyStrings.ModelActivity__no_models_loaded() }}</p>
              </div>
            </li>
          </TransitionGroup>
        </div>
        <button type="button" data-testid="memory-open-settings" tw-class="flex w-full shrink-0 items-center gap-2.5 border-t border-gray-100 bg-gray-50/70 px-4 py-3 text-left hover:bg-gray-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-blue-500/50 dark:border-gray-800 dark:bg-gray-800/40 dark:hover:bg-gray-800" @click="show({ page: 'settings' })">
          <SlidersHorizontalIcon aria-hidden="true" tw-class="h-4 w-4 shrink-0 text-gray-500 dark:text-gray-400" />
          <span tw-class="min-w-0 flex-1">
            <span tw-class="block text-xs font-medium">{{ lazyStrings.ModelActivity__retention_and_execution() }}</span>
            <span tw-class="mt-1 block text-[11px] leading-4 text-gray-500 dark:text-gray-400">{{ summary }}</span>
          </span>
          <ChevronRightIcon aria-hidden="true" tw-class="h-4 w-4 shrink-0 text-gray-400" />
        </button>
      </template>
    </section>
  </Teleport>
</template>

<style scoped>
.resident-row {
  display: grid;
  grid-template-rows: 1fr;
}

.resident-leave-active {
  pointer-events: none;
}

@keyframes count-in {
  from {
    opacity: 0;
    transform: translateY(3px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

@media (prefers-reduced-motion: no-preference) {
  .model-count {
    animation: count-in 180ms ease-out;
  }

  .resident-enter-active,
  .resident-leave-active {
    transition: grid-template-rows 260ms cubic-bezier(0.22, 1, 0.36, 1), opacity 150ms ease-out;
  }

  .resident-enter-from,
  .resident-leave-to {
    grid-template-rows: 0fr;
    opacity: 0;
  }
}
</style>
