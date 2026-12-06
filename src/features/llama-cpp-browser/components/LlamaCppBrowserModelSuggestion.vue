<script setup lang="ts">
import { useLlamaCppBrowserSettingsTypography } from '@/features/llama-cpp-browser/composables/useLlamaCppBrowserSettingsTypography';
import CspMessageHint from '@/components/csp/CspMessageHint.vue';
import { artifactRole } from '@/features/llama-cpp-browser/hugging-face/artifact-role';
import { quantizationName } from '@/features/llama-cpp-browser/hugging-face/presentation';
import { formatHuggingFaceModelId } from '@/01-models/llama-cpp-browser-model-id';
import { computed, onUnmounted, ref, shallowRef, useId, watch } from 'vue';
import { AlertCircleIcon, ArrowRightIcon, BrainCircuitIcon, ChevronDownIcon, DownloadIcon, ExternalLinkIcon, Loader2Icon, RefreshCcwIcon, SearchIcon } from 'lucide-vue-next';
import SettingsSelect from '@/components/SettingsSelect.vue';
import { lazyStrings } from '@/strings';
import type { AuthorizedModelDestination } from '@/features/llama-cpp-browser/composables/useModelDownloadDestination';
import { destinationKey, type ModelDestination } from '@/features/llama-cpp-browser/runtime/model-destination';
import type { LocalModel } from '@/features/llama-cpp-browser/types';
import type { DefaultModelContext } from '@/features/llama-cpp-browser/default-model';
import { downloadJobKey, getDownloadQueue, jobIsBusy, type DownloadJob } from '@/features/llama-cpp-browser/hugging-face/download-queue';
import { getMetadataSession } from '@/features/llama-cpp-browser/hugging-face/metadata-session';
import type { RepositoryCatalog } from '@/features/llama-cpp-browser/hugging-face/catalog';
import { preferredQuantizationHint, suggestedQuantizationLabel, suggestionDownloadKey, type ModelSuggestion, type MultimodalDownload } from '@/features/llama-cpp-browser/hugging-face/model-suggestions';
import { findLocalSuggestedModel, resolveSuggestionPlan } from '@/features/llama-cpp-browser/hugging-face/suggestion-plan';
import { installedSelection, repositoryDirectories } from '@/features/llama-cpp-browser/hugging-face/storage';
import { formatDownloadBytes } from '@/features/llama-cpp-browser/hugging-face/download-plan';
import { repositoryUrlPath, type DownloadSelection } from '@/features/llama-cpp-browser/hugging-face/types';
import LlamaCppBrowserDefaultModelAction from './LlamaCppBrowserDefaultModelAction.vue';
import LlamaCppBrowserModelAction from './LlamaCppBrowserModelAction.vue';
import LlamaCppBrowserModelActionButton from './LlamaCppBrowserModelActionButton.vue';
import { downloadFailureDetails } from '@/features/llama-cpp-browser/error-details';
import LlamaCppBrowserErrorDetails from './LlamaCppBrowserErrorDetails.vue';
import LlamaCppBrowserDownloadJob from './LlamaCppBrowserDownloadJob.vue';
import LlamaCppBrowserDownloadPlanFiles from './LlamaCppBrowserDownloadPlanFiles.vue';
const props = defineProps<{ suggestion: ModelSuggestion, models: LocalModel[], disabled: boolean, defaultModel: DefaultModelContext | undefined, defaultActionDisabled: boolean, selectionAction?: 'default' | 'select', destination?: ModelDestination, destinationUnavailable?: boolean, destinationRevision?: number, destinationLabel?: ({ destination }: { destination: ModelDestination }) => string, authorizeDestination?: ({ destination }: { destination: ModelDestination }) => Promise<AuthorizedModelDestination>, createChatGroup?: ({ model }: { model: LocalModel }) => Promise<void>, creatingChatGroupModelId?: string }>();
const emit = defineEmits<{ selectDefault: [model: LocalModel], select: [model: LocalModel] }>();
const id = useId();
const queue = getDownloadQueue();
const destination = computed<ModelDestination>(() => props.destination ?? { kind: 'opfs' });
const authorizing = ref(false);
const authorizationFailed = ref(false);
const companionRequired = computed(() => {
  const requirement = props.suggestion.companion;
  switch (requirement) {
  case 'required': return true;
  case undefined: return false;
  default: {
    const exhaustive: never = requirement;
    throw new Error(String(exhaustive));
  }
  }
});
const optionalMultimodal = ref<MultimodalDownload>('off');
const multimodal = computed<MultimodalDownload>({
  get: () => companionRequired.value ? 'on' : optionalMultimodal.value,
  set: value => {
    optionalMultimodal.value = value;
  },
});
const quantizationId = ref(preferredQuantizationHint({ suggestion: props.suggestion }).id);
const quantization = computed(() => props.suggestion.quantizationHints.find(choice => choice.id === quantizationId.value) ?? preferredQuantizationHint({ suggestion: props.suggestion }));
const quantizationOptions = computed(() => props.suggestion.quantizationHints.map(choice => ({ value: choice.id, label: suggestedQuantizationLabel({ quantization: choice }) })));
const quantizationLabel = computed(() => {
  const label = lazyStrings.LlamaCppBrowserHuggingFaceManager__quantization();
  return label === undefined ? undefined : `${props.suggestion.name} · ${label}`;
});
const detailsOpen = ref(false);
// Preview snapshots belong to a repository, not a row. Switching to a different
// source must not expose or download the previous source's files/projector.
// Same-source option changes can recompute a plan locally without another request.
const catalogs = shallowRef<ReadonlyMap<string, RepositoryCatalog>>(new Map());
const catalog = computed(() => catalogs.value.get(quantization.value.hfRepository.toLowerCase()));
const inspecting = shallowRef<AbortController>();
const previewError = ref<{ details: string | undefined }>();
const localError = ref(false);
const checkingLocal = ref(false);
const installed = shallowRef<LocalModel>();
let disposed = false;
const intentKey = computed(() => suggestionDownloadKey({ suggestionId: props.suggestion.id, quantization: quantization.value, multimodal: multimodal.value }));
const jobKey = computed(() => downloadJobKey({ key: intentKey.value, destination: destination.value }));
const job = computed(() => queue.jobs.value.find(entry => entry.key === jobKey.value));
// A new destination must not hide cancellation or resume for already-bound jobs.
const otherDestinationJobs = computed(() => queue.jobs.value.filter(entry => entry.source === 'suggestion'
  && entry.key.startsWith(`suggestion:${props.suggestion.id}:`)
  && destinationKey({ destination: entry.destination }) !== destinationKey({ destination: destination.value })
  && entry.status !== 'complete' && entry.status !== 'cancelled'));

// Recover the exact source/quantization/options of an in-flight or paused intent
// after a settings-tab remount. Never inspect or resume just to render this row.
for (const choice of props.suggestion.quantizationHints) {
  for (const requestedMultimodal of ['off', 'on'] as const) {
    if (companionRequired.value && requestedMultimodal === 'off') {
      continue;
    }
    const key = downloadJobKey({ key: suggestionDownloadKey({ suggestionId: props.suggestion.id, quantization: choice, multimodal: requestedMultimodal }), destination: destination.value });
    if (queue.jobs.value.some(entry => entry.key === key && (jobIsBusy({ job: entry }) || entry.status === 'paused'))) {
      quantizationId.value = choice.id;
      multimodal.value = requestedMultimodal;
    }
  }
}
const busy = computed(() => jobIsBusy({ job: job.value }));
// Keep one row's submitted intent immutable, including while paused for resume.
// Other rows remain selectable/queueable. Waiting cancellation unlocks this row.
const optionsLocked = computed(() => props.disabled || authorizing.value || busy.value || inspecting.value !== undefined || job.value?.status === 'paused');
const preview = computed(() => {
  if (!catalog.value) {
    return { status: 'unchecked' } as const;
  }
  try {
    return { status: 'ready', selection: resolveSuggestionPlan({ quantization: quantization.value, catalog: catalog.value, multimodal: multimodal.value }) } as const;
  } catch {
    return { status: 'unavailable' } as const;
  }
});
const previewSelection = computed(() => {
  const current = preview.value;
  switch (current.status) {
  case 'ready': return current.selection;
  case 'unchecked': case 'unavailable': return undefined;
  default: {
    const exhaustive: never = current;
    throw new Error(String(exhaustive));
  }
  }
});
const plan = computed<DownloadSelection | undefined>(() => {
  // A queued/resumed job keeps its exact revision and option snapshot. The
  // plan displayed while it runs is the plan the writer actually receives.
  if (job.value?.selection) {
    return job.value.selection;
  }
  return previewSelection.value;
});
// An absent upstream projector may prevent enabling multimodal, but must never
// prevent turning it OFF to recover from stale hints or a source change.
const canUseMultimodal = computed(() => catalog.value ? catalog.value.projectors.length > 0 : quantization.value.approximateMultimodalBytes !== undefined);
const totalLabel = computed(() => {
  if (plan.value) {
    return formatDownloadBytes({ bytes: plan.value.files.reduce((sum, file) => sum + file.size, 0) });
  }
  let bytes = quantization.value.approximateModelBytes;
  switch (multimodal.value) {
  case 'off': break;
  case 'on': bytes += quantization.value.approximateMultimodalBytes ?? 0;
    break;
  default: {
    const exhaustive: never = multimodal.value;
    throw new Error(String(exhaustive));
  }
  }
  return lazyStrings.llamaCppBrowserDownloads__approximately_size({ size: formatDownloadBytes({ bytes }) });
});

// Only local storage is read here. Approximate sizes cannot determine installed
// state, and having Q8_0 (or an auxiliary GGUF) must not satisfy Q4_K_M.
watch([() => props.models, quantization, multimodal, plan, queue.changed, destination, () => props.destinationRevision], async (_values, _old, onCleanup) => {
  let cancelled = false;
  onCleanup(() => {
    cancelled = true;
  });
  installed.value = undefined;
  localError.value = false;
  checkingLocal.value = true;
  try {
    const known = findLocalSuggestedModel({ quantization: quantization.value, models: props.models, destination: destination.value });
    let found: LocalModel | undefined;
    if (plan.value) {
      found = await installedSelection({ selection: plan.value, destination: destination.value });
    } else if (known) {
      const directories = await repositoryDirectories({ repository: quantization.value.hfRepository, destination: destination.value });
      // A public variant can omit repository prefixes such as "mtp". Confirm
      // role and quantization from the resolved main file, including text-only use.
      const matching = directories.filter(directory => {
        const path = directory.primaryFile.relativePath;
        const sameSelection = (() => {
          const source = known.source;
          if (!source) {
            return formatHuggingFaceModelId({ repository: quantization.value.hfRepository, mainFilePath: path }) === known.modelId;
          }
          const kind = source.kind;
          switch (kind) {
          case 'host': return path === source.primaryRelativePath;
          default: {
            const exhaustive: never = kind;
            throw new Error(String(exhaustive));
          }
          }
        })();
        return sameSelection && artifactRole({ path }) === 'model'
          && quantizationName({ path }) === quantization.value.preferredQuantization
          && (multimodal.value === 'off' || directory.projectorFile !== undefined);
      });
      if (matching.length === 1) {
        found = known;
      }
    }
    if (!cancelled && !disposed) {
      installed.value = found ? props.models.find(model => model.modelId === found.modelId) ?? found : undefined;
    }
  } catch {
    if (!cancelled && !disposed) {
      localError.value = true;
    }
  } finally {
    if (!cancelled && !disposed) {
      checkingLocal.value = false;
    }
  }
}, { immediate: true });

async function handleCreateChatGroup(): Promise<void> {
  if (disposed || optionsLocked.value || checkingLocal.value || localError.value || props.destinationUnavailable || !installed.value || !props.createChatGroup) {
    return;
  }
  await props.createChatGroup({ model: installed.value });
}

function selectQuantization({ value }: { value: string }): void {
  const choice = props.suggestion.quantizationHints.find(entry => entry.id === value);
  if (optionsLocked.value || !choice) {
    return;
  }
  quantizationId.value = choice.id;
  previewError.value = undefined;
  // No inspect(), prefetch or fallback source lookup: this selection is local.
}

async function checkContents(): Promise<void> {
  if (optionsLocked.value) {
    return;
  }
  const requested = quantization.value;
  const requestedKey = jobKey.value;
  const controller = new AbortController();
  inspecting.value = controller;
  previewError.value = undefined;
  try {
    // Privacy boundary: ONLY this button or Download authorizes metadata I/O.
    // Details expansion and quantization/multimodal changes never call it.
    const result = await getMetadataSession().inspect({ input: requested.hfRepository, signal: controller.signal, freshness: catalog.value ? 'refresh' : 'reuse' });
    if (!disposed && !controller.signal.aborted) {
      if (job.value && jobKey.value === requestedKey && !busy.value) {
        queue.forget({ id: job.value.id });
      }
      catalogs.value = new Map(catalogs.value).set(requested.hfRepository.toLowerCase(), result);
    }
  } catch (error) {
    if (!disposed && !controller.signal.aborted && jobKey.value === requestedKey) {
      previewError.value = { details: downloadFailureDetails({ error }) };
    }
  } finally {
    if (!disposed && inspecting.value === controller) {
      inspecting.value = undefined;
    }
  }
}

async function download(): Promise<void> {
  if (props.disabled || props.destinationUnavailable || authorizing.value || busy.value || inspecting.value || checkingLocal.value || localError.value) {
    return;
  }
  // Capture all mutable UI options BEFORE asking permission. A section can
  // change destination while the browser prompt is open without redirecting it.
  const requestedQuantization = quantization.value;
  const requestedMultimodal = multimodal.value;
  const requestedDestination = job.value?.destination ?? destination.value;
  const requestedKey = intentKey.value;
  const pinned = job.value?.selection ?? previewSelection.value;
  previewError.value = undefined;
  authorizationFailed.value = false;
  authorizing.value = true;
  try {
    const authorized = props.authorizeDestination ? await props.authorizeDestination({ destination: requestedDestination }) : { destination: requestedDestination, expectedRoot: undefined };
    if (disposed) {
      return;
    }
    queue.enqueue({
      key: requestedKey,
      repository: requestedQuantization.hfRepository,
      source: 'suggestion',
      destination: authorized.destination,
      expectedRoot: authorized.expectedRoot,
      prepare: async ({ signal }) => {
        if (pinned) {
          return pinned;
        }
        const resolved = await getMetadataSession().inspect({ input: requestedQuantization.hfRepository, signal, freshness: 'reuse' });
        return resolveSuggestionPlan({ quantization: requestedQuantization, catalog: resolved, multimodal: requestedMultimodal });
      },
    });
  } catch {
    if (!disposed) {
      authorizationFailed.value = true;
    }
  } finally {
    authorizing.value = false;
  }
}

async function resumeOtherDestination({ job: requestedJob }: { job: DownloadJob }): Promise<void> {
  if (props.disabled || authorizing.value || jobIsBusy({ job: requestedJob })) {
    return;
  }
  const requestedDestination = requestedJob.destination;
  const options = props.suggestion.quantizationHints.flatMap(quantization => (['off', 'on'] as const).map(multimodal => ({ quantization, multimodal })));
  const requested = options.find(option => downloadJobKey({ key: suggestionDownloadKey({ suggestionId: props.suggestion.id, ...option }), destination: requestedDestination }) === requestedJob.key);
  if (!requested) {
    return;
  }
  authorizing.value = true;
  authorizationFailed.value = false;
  try {
    const authorized = props.authorizeDestination ? await props.authorizeDestination({ destination: requestedDestination }) : { destination: requestedDestination, expectedRoot: undefined };
    if (disposed) {
      return;
    }
    queue.enqueue({
      key: requestedJob.key,
      repository: requestedJob.repository,
      source: 'suggestion',
      destination: authorized.destination,
      expectedRoot: authorized.expectedRoot,
      prepare: async ({ signal }) => {
        if (requestedJob.selection) {
          return requestedJob.selection;
        }
        const resolved = await getMetadataSession().inspect({ input: requestedJob.repository, signal, freshness: 'reuse' });
        return resolveSuggestionPlan({ quantization: requested.quantization, catalog: resolved, multimodal: requested.multimodal });
      },
    });
  } catch {
    if (!disposed) {
      authorizationFailed.value = true;
    }
  } finally {
    authorizing.value = false;
  }
}

onUnmounted(() => {
  disposed = true;
  inspecting.value?.abort();
});
const isSettingsTypography = useLlamaCppBrowserSettingsTypography();

defineExpose({ ...((__BUILD_MODE_IS_TEST__ && { TEST_ONLY: {} }) || {}) });
</script>
<template>
  <article :data-testid="`llama-suggestion-${suggestion.id}`" tw-class="group/suggestion min-w-0 rounded-xl border border-gray-200/70 bg-white/60 p-3 transition-[background-color,border-color] duration-200 hover:border-gray-300/80 hover:bg-gray-50/80 focus-within:border-blue-300/70 dark:border-gray-800/80 dark:bg-gray-900/20 dark:hover:border-gray-700/80 dark:hover:bg-gray-800/30 dark:focus-within:border-blue-500/30 motion-reduce:transition-none">
    <div tw-class="flex flex-wrap items-center gap-x-3 gap-y-2" data-testid="llama-suggestion-heading">
      <div tw-class="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-blue-50/60 text-blue-400 transition-colors duration-200 group-hover/suggestion:bg-blue-100/70 group-hover/suggestion:text-blue-600 group-focus-within/suggestion:text-blue-600 dark:bg-blue-500/5 dark:text-blue-400 dark:group-hover/suggestion:bg-blue-500/15 dark:group-hover/suggestion:text-blue-300 dark:group-focus-within/suggestion:text-blue-300 motion-reduce:transition-none"><BrainCircuitIcon aria-hidden="true" tw-class="h-4 w-4" /></div>
      <div tw-class="flex min-w-0 max-w-full flex-[1_1_10rem] flex-wrap items-center gap-x-2 gap-y-1" data-testid="llama-suggestion-title-options">
        <h4 :id="`${id}-name`" :tw-class="['min-w-0 break-words text-sm font-semibold leading-5 text-gray-800', isSettingsTypography ? 'dark:text-gray-300' : 'dark:text-gray-100']">{{ suggestion.name }}</h4>
        <div tw-class="min-w-0 max-w-full">
          <label :id="`${id}-quantization-label`" :for="`${id}-quantization`" tw-class="sr-only">{{ lazyStrings.LlamaCppBrowserHuggingFaceManager__quantization() }}</label>
          <SettingsSelect :tw-class="[isSettingsTypography && '[&_.settings-select-value]:text-xs dark:[&_.settings-select-value]:text-gray-300']"
                          :id="`${id}-quantization`"
                          :model-value="quantization.id"
                          :options="quantizationOptions"
                          :label="quantizationLabel"
                          :disabled="optionsLocked || suggestion.quantizationHints.length === 1"
                          data-testid="llama-suggestion-quantization"
                          size="compact"
                          presentation="inline"
                          @update:model-value="selectQuantization({ value: $event })"
          />
        </div>
      </div>
      <LlamaCppBrowserModelActionButton v-if="installed && !busy && selectionAction === 'select'" data-testid="llama-suggestion-use" :disabled="disabled || defaultActionDisabled" tw-class="ml-auto" @click="emit('select', installed)">{{ lazyStrings.llamaCppBrowserDownloads__use_this_model() }}<ArrowRightIcon aria-hidden="true" tw-class="h-3.5 w-3.5 shrink-0 text-blue-500 transition-transform duration-200 group-hover:translate-x-0.5 dark:text-blue-400 motion-reduce:transform-none" /></LlamaCppBrowserModelActionButton>
      <LlamaCppBrowserModelAction v-else-if="installed && !busy && props.createChatGroup" :key="installed.modelId" :model="installed" :current="defaultModel" :disabled="optionsLocked || checkingLocal || localError || destinationUnavailable === true" :default-action-disabled="defaultActionDisabled" :creating="creatingChatGroupModelId === installed.modelId" tw-class="ml-auto" @create-chat-group="handleCreateChatGroup" @select-default="emit('selectDefault', $event)" />
      <LlamaCppBrowserDefaultModelAction v-else-if="installed && !busy" :model="installed" :current="defaultModel" :disabled="disabled || defaultActionDisabled" tw-class="ml-auto" @select="emit('selectDefault', $event)" />
      <LlamaCppBrowserModelActionButton
        v-else-if="!busy && job?.status !== 'paused' && job?.status !== 'failed'"
        data-testid="llama-suggestion-download"
        :disabled="disabled || destinationUnavailable === true || authorizing || checkingLocal || inspecting !== undefined || localError"
        tw-class="ml-auto"
        @click="download"
      >
        <Loader2Icon v-if="checkingLocal || authorizing" aria-hidden="true" tw-class="h-3.5 w-3.5 shrink-0 animate-spin text-blue-500 dark:text-blue-400 motion-reduce:animate-none" />
        <DownloadIcon v-else aria-hidden="true" tw-class="h-3.5 w-3.5 shrink-0 text-blue-500 dark:text-blue-400" />
        {{ lazyStrings.llamaCppBrowserDownloads__download() }}
      </LlamaCppBrowserModelActionButton>
    </div>
    <!-- Keep options and Details together instead of allocating a row to each.
         Wrap the metadata first on narrow panels or in longer translations. -->
    <div tw-class="ml-11 mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1" data-testid="llama-suggestion-metadata">
      <p :tw-class="['min-w-0 break-words text-gray-500 dark:text-gray-400 tabular-nums', isSettingsTypography ? 'text-xs' : 'text-[11px]']">{{ suggestion.developer }} · {{ totalLabel }}</p>
      <CspMessageHint v-if="!installed && !previewError && job?.status !== 'failed' && job?.status !== 'paused'" :target="{ kind: 'huggingface-download' }" activity-for-display-only="download" presentation="compact" />
      <div tw-class="flex max-w-full flex-wrap items-center gap-x-2 gap-y-1" data-testid="llama-suggestion-options">
        <span v-if="companionRequired" data-testid="llama-suggestion-companion-required" :tw-class="['text-gray-500 dark:text-gray-400', isSettingsTypography ? 'text-xs' : 'text-[11px]']">{{ lazyStrings.llamaCppBrowserDownloads__required_companion_included() }}</span>
        <div v-else-if="quantization.approximateMultimodalBytes !== undefined || canUseMultimodal || multimodal === 'on'" tw-class="flex items-center gap-2">
          <span :id="`${id}-multimodal`" :tw-class="['font-medium text-gray-500 dark:text-gray-400', isSettingsTypography ? 'text-xs' : 'text-[11px]']">{{ lazyStrings.LlamaCppBrowserHuggingFaceManager__multimodal_support() }}</span>
          <button type="button" role="switch" :aria-checked="multimodal === 'on'" :aria-labelledby="`${id}-multimodal`" data-testid="llama-suggestion-multimodal" :disabled="optionsLocked || (!canUseMultimodal && multimodal === 'off')" :tw-class="['relative inline-flex h-5 w-9 shrink-0 items-center rounded-full transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500/40 disabled:opacity-50 disabled:cursor-not-allowed motion-reduce:transition-none', multimodal === 'on' ? 'bg-blue-500' : 'bg-gray-200 dark:bg-gray-700']" @click="multimodal = multimodal === 'off' ? 'on' : 'off'"><span :tw-class="['h-3.5 w-3.5 rounded-full bg-white shadow-sm transition-transform duration-200 motion-reduce:transition-none', multimodal === 'on' ? 'translate-x-[18px]' : 'translate-x-[3px]']" /></button>
        </div>
        <button
          type="button"
          :aria-expanded="detailsOpen"
          :aria-controls="`${id}-details`"
          data-testid="llama-suggestion-details-toggle"
          :tw-class="['inline-flex shrink-0 items-center gap-1 rounded-md px-1.5 py-1 font-medium text-gray-500 transition-colors duration-200 hover:bg-gray-100 hover:text-gray-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500/40 dark:text-gray-400 dark:hover:bg-gray-800 dark:hover:text-gray-200 motion-reduce:transition-none', isSettingsTypography ? 'text-xs' : 'text-[11px]']"
          @click="detailsOpen = !detailsOpen"
        >
          {{ lazyStrings.llamaCppBrowserDownloads__details() }}
          <ChevronDownIcon aria-hidden="true" :tw-class="['w-3 h-3 shrink-0 transition-transform duration-200 motion-reduce:transition-none', { 'rotate-180': detailsOpen }]" />
        </button>
      </div>
    </div>
    <LlamaCppBrowserDownloadJob :accept-local-input="undefined" appearance="manager" v-if="job && (!installed || busy) && job.status !== 'complete' && job.status !== 'cancelled'" :job="job" :disabled="disabled || destinationUnavailable || authorizing || checkingLocal || localError" tw-class="mt-2" @resume="download" />
    <div v-for="boundJob in otherDestinationJobs" :key="boundJob.id" data-testid="llama-suggestion-other-destination-job" tw-class="mt-2 space-y-1">
      <p :tw-class="['text-gray-500 dark:text-gray-400', isSettingsTypography ? 'text-xs' : 'text-[10px]']">{{ destinationLabel ? destinationLabel({ destination: boundJob.destination }) : destinationKey({ destination: boundJob.destination }) }} · {{ boundJob.repository }}</p>
      <LlamaCppBrowserDownloadJob :accept-local-input="undefined" appearance="manager" :job="boundJob" :disabled="disabled || authorizing" @resume="resumeOtherDestination({ job: boundJob })" />
    </div>
    <p v-if="authorizationFailed" role="alert" data-testid="llama-suggestion-destination-error" tw-class="mt-2 text-xs text-red-600 dark:text-red-400">{{ lazyStrings.llamaCppBrowser__operation_failed() }}</p>
    <p v-if="localError" role="alert" tw-class="mt-2 text-xs text-red-600 dark:text-red-400">{{ lazyStrings.llamaCppBrowser__operation_failed() }}</p>
    <!-- Expansion is local presentation only. Keeping the panel mounted preserves
         its plan, but inert removes hidden links/buttons from keyboard focus. -->
    <div :id="`${id}-details`" class="suggestion-details" :class="{ 'suggestion-details-open': detailsOpen }" :inert="detailsOpen ? undefined : true" :aria-hidden="!detailsOpen" data-testid="llama-suggestion-details">
      <div class="suggestion-details-inner">
        <div tw-class="mt-3 space-y-3 border-t border-gray-200/70 pt-3 text-xs text-gray-500 dark:border-gray-800 dark:text-gray-400">
          <!-- A dedicated row keeps long repository names separate from actions. -->
          <div tw-class="min-w-0" data-testid="llama-suggestion-repository-row">
            <a :href="`https://huggingface.co/${repositoryUrlPath({ repository: quantization.hfRepository })}`" target="_blank" rel="noopener noreferrer" data-testid="llama-suggestion-repository" :tw-class="['flex w-fit max-w-full min-w-0 items-start gap-1.5 rounded-sm text-gray-500 transition-colors hover:text-blue-600 hover:underline underline-offset-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500/40 dark:text-gray-400 dark:hover:text-blue-400', isSettingsTypography ? 'text-xs' : 'text-[11px]']">
              <span tw-class="min-w-0 break-all leading-relaxed">Hugging Face · {{ quantization.hfRepository }}</span>
              <ExternalLinkIcon aria-hidden="true" tw-class="mt-0.5 w-3 h-3 shrink-0" />
            </a>
          </div>
          <div tw-class="flex flex-wrap items-center justify-between gap-2" data-testid="llama-suggestion-plan-toolbar">
            <h5 tw-class="font-medium text-gray-600 dark:text-gray-300">{{ lazyStrings.llamaCppBrowserDownloads__download_contents() }}</h5>
            <LlamaCppBrowserModelActionButton data-testid="llama-suggestion-check" :disabled="optionsLocked" @click="checkContents">
              <Loader2Icon v-if="inspecting" aria-hidden="true" tw-class="h-3.5 w-3.5 shrink-0 animate-spin text-blue-500 dark:text-blue-400 motion-reduce:animate-none" /><RefreshCcwIcon v-else-if="plan" aria-hidden="true" tw-class="h-3.5 w-3.5 shrink-0 text-blue-500 dark:text-blue-400" /><SearchIcon v-else aria-hidden="true" tw-class="h-3.5 w-3.5 shrink-0 text-blue-500 dark:text-blue-400" />
              {{ inspecting ? lazyStrings.llamaCppBrowserDownloads__checking_hugging_face() : plan ? lazyStrings.llamaCppBrowserDownloads__refresh_download_contents() : lazyStrings.llamaCppBrowserDownloads__check_download_contents() }}
            </LlamaCppBrowserModelActionButton>
          </div>
          <CspMessageHint v-if="installed && !previewError" :target="{ kind: 'huggingface-metadata' }" activity-for-display-only="model-information" presentation="compact" />
          <template v-if="plan">
            <LlamaCppBrowserDownloadPlanFiles :repository="plan.repository" :revision="plan.revision" :files="plan.files" />
            <p tw-class="text-right tabular-nums font-medium">{{ lazyStrings.llamaCppBrowserDownloads__total() }} {{ formatDownloadBytes({ bytes: plan.files.reduce((sum, file) => sum + file.size, 0) }) }}</p>
          </template>
          <p v-if="preview.status === 'unavailable'" role="alert" tw-class="flex gap-2 text-amber-700 dark:text-amber-400"><AlertCircleIcon tw-class="w-3.5 h-3.5 shrink-0" />{{ lazyStrings.llamaCppBrowserDownloads__plan_needs_review() }}</p>
          <LlamaCppBrowserErrorDetails v-if="previewError" :summary="lazyStrings.LlamaCppBrowserHuggingFaceManager__download_failed_retry_or_resume()" :details="previewError.details" />
          <CspMessageHint v-if="previewError" :target="{ kind: 'huggingface-metadata' }" activity-for-display-only="model-information" presentation="error" />
        </div>
      </div>
    </div>
  </article>
</template>
<style scoped>
.suggestion-details {
  display: grid;
  grid-template-rows: 0fr;
  opacity: 0;
  transition: grid-template-rows 220ms ease, opacity 180ms ease;
}
.suggestion-details-open {
  grid-template-rows: 1fr;
  opacity: 1;
}
.suggestion-details-inner {
  min-height: 0;
  overflow: hidden;
}
@media (prefers-reduced-motion: reduce) {
  .suggestion-details {
    transition: none;
  }
}
</style>
