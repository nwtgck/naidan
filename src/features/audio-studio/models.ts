import { computed, shallowReactive, watch } from 'vue';
import type { AudioProgressCallback } from '@/01-models/audio-inference';
import type { DownloadDestination } from '@/01-models/download';
import { idToRaw } from '@/01-models/ids';
import { formatRepositoryModelId, parseRepositoryModelId } from '@/01-models/llama-cpp-browser-model-id';
import type { ModelLaunchTarget } from '@/01-models/llama-cpp-browser-model-launch';
import { useSettings } from '@/composables/useSettings';
import { localModelInventoryIds, readModelInventory } from '@/features/llama-cpp-browser/composables/model-inventory';
import { selectionKey } from '@/features/llama-cpp-browser/hugging-face/download-plan';
import { findModelDownloadJob, getDownloadQueue, jobIsBusy } from '@/features/llama-cpp-browser/hugging-face/download-queue';
import type { RepositoryModelDownloadRequest } from '@/features/llama-cpp-browser/hugging-face/repository-row-download';
import { acquireRepositoryModel } from '@/features/llama-cpp-browser/model-launch/acquire-repository-model';
import type { RepositoryModelSelection } from '@/features/llama-cpp-browser/model-launch/bundled-repository-target';
import { targetForSelection } from '@/features/llama-cpp-browser/model-launch/target';
import { formatHostModelId, resolveHostModelLocation } from '@/features/llama-cpp-browser/runtime/host-model-aliases';
import { hostModelRoot } from '@/features/llama-cpp-browser/runtime/model-destination';
import { LlamaCppBrowserError } from '@/features/llama-cpp-browser/types';
import { lazyStrings } from '@/strings';

export type Purpose = 'synthesis' | 'drama' | 'subtitles' | 'enhancement';
export type SpeechProfile = 'qwen' | 'qwen-instruct' | 'irodori-v4' | 'irodori-v5' | 'irodori-v5-mf' | 'drama3' | 'unknown';
type Model = {
  speech?: SpeechProfile,
  name: string, purpose: Purpose, description: () => string | undefined, repository: string, revision: string,
  files: { label: string, filePath: string, bytes: number }[],
};

// A default is the first pinned GGUF in each list. Selecting it needs no network access.
export const catalog: Model[] = [
  {
    name: 'Qwen3-TTS 0.6B',
    speech: 'qwen',
    purpose: 'synthesis',
    description: () => lazyStrings.StudioModelSelector__nine_built_in_voices(),
    repository: 'sakasegawa/Qwen3-TTS-12Hz-0.6B-CustomVoice-GGUF',
    revision: 'fd9df9364613a92a86b4137074bc281204823033',
    files: [
      { label: 'Q8_0', filePath: 'Qwen3-TTS-12Hz-0.6B-CustomVoice-Q8_0.gguf', bytes: 1213534464 },
      { label: 'Q6_K', filePath: 'Qwen3-TTS-12Hz-0.6B-CustomVoice-Q6_K.gguf', bytes: 994183424 },
      { label: 'Q5_K', filePath: 'Qwen3-TTS-12Hz-0.6B-CustomVoice-Q5_K.gguf', bytes: 873894144 },
      { label: 'Q4_K', filePath: 'Qwen3-TTS-12Hz-0.6B-CustomVoice-Q4_K.gguf', bytes: 760680704 },
    ],
  },
  {
    name: 'Qwen3-TTS 1.7B',
    speech: 'qwen-instruct',
    purpose: 'synthesis',
    description: () => lazyStrings.StudioModelSelector__describe_the_speaking_style(),
    repository: 'sakasegawa/Qwen3-TTS-12Hz-1.7B-CustomVoice-GGUF',
    revision: 'a72e6c6575d67652488cdffc1c863215a9899978',
    files: [
      { label: 'Q8_0', filePath: 'Qwen3-TTS-12Hz-1.7B-CustomVoice-Q8_0.gguf', bytes: 2287780352 },
      { label: 'Q6_K', filePath: 'Qwen3-TTS-12Hz-1.7B-CustomVoice-Q6_K.gguf', bytes: 1823619584 },
      { label: 'Q5_K', filePath: 'Qwen3-TTS-12Hz-1.7B-CustomVoice-Q5_K.gguf', bytes: 1569079808 },
      { label: 'Q4_K', filePath: 'Qwen3-TTS-12Hz-1.7B-CustomVoice-Q4_K.gguf', bytes: 1329512960 },
    ],
  },
  {
    name: 'Irodori-TTS v5 MF',
    speech: 'irodori-v5-mf',
    purpose: 'synthesis',
    description: () => lazyStrings.StudioModelSelector__japanese_narration_with_cues(),
    repository: 'sakasegawa/Irodori-TTS-v5-Small-MF-GGUF',
    revision: '6b7f6db8ff613a2c176af66abca74abef3164246',
    files: [
      { label: 'Q8_0', filePath: 'Irodori-TTS-1.3B-MF-v5-Q8_0.gguf', bytes: 1647491296 },
      { label: 'F16', filePath: 'Irodori-TTS-1.3B-MF-v5-F16.gguf', bytes: 2727357792 },
      { label: 'Q6_K', filePath: 'Irodori-TTS-1.3B-MF-v5-Q6_K.gguf', bytes: 1386549216 },
      { label: 'Q5_K', filePath: 'Irodori-TTS-1.3B-MF-v5-Q5_K.gguf', bytes: 1243450720 },
      { label: 'Q4_K', filePath: 'Irodori-TTS-1.3B-MF-v5-Q4_K.gguf', bytes: 1108770528 },
    ],
  },
  {
    name: 'Irodori-TTS v5 Small',
    speech: 'irodori-v5',
    purpose: 'synthesis',
    description: () => lazyStrings.StudioModelSelector__voice_description_reference_audio_and_cues(),
    repository: 'sakasegawa/Irodori-TTS-v5-Small-GGUF',
    revision: '2ee8d8a2446038ea34ef09d55f5c0ad51251af33',
    files: [
      { label: 'Q8_0', filePath: 'Irodori-TTS-1.3B-v5-Q8_0.gguf', bytes: 1658369632 },
      { label: 'F16', filePath: 'Irodori-TTS-1.3B-v5-F16.gguf', bytes: 2747820800 },
      { label: 'Q6_K', filePath: 'Irodori-TTS-1.3B-v5-Q6_K.gguf', bytes: 1394951520 },
      { label: 'Q5_K', filePath: 'Irodori-TTS-1.3B-v5-Q5_K.gguf', bytes: 1250495200 },
      { label: 'Q4_K', filePath: 'Irodori-TTS-1.3B-v5-Q4_K.gguf', bytes: 1114537056 },
    ],
  },
  {
    name: 'Irodori-TTS Large',
    speech: 'irodori-v4',
    purpose: 'synthesis',
    description: () => lazyStrings.StudioModelSelector__japanese_speech_synthesis(),
    repository: 'sakasegawa/Irodori-TTS-v4-Large-GGUF',
    revision: '79cae5947a97e941c62912749e1387c8b35ec16b',
    files: [
      { label: 'Q8_0', filePath: 'Irodori-TTS-3.4B-v4-Q8_0.gguf', bytes: 3875154272 },
      { label: 'F16', filePath: 'Irodori-TTS-3.4B-v4-F16.gguf', bytes: 6957138240 },
      { label: 'Q6_K', filePath: 'Irodori-TTS-3.4B-v4-Q6_K.gguf', bytes: 3265717088 },
      { label: 'Q5_K', filePath: 'Irodori-TTS-3.4B-v4-Q5_K.gguf', bytes: 2931509600 },
      { label: 'Q4_K', filePath: 'Irodori-TTS-3.4B-v4-Q4_K.gguf', bytes: 2616961376 },
    ],
  },
  {
    name: 'Drama 3',
    speech: 'drama3',
    purpose: 'drama',
    description: () => lazyStrings.StudioModelSelector__generate_multiple_characters_together(),
    repository: 'sakasegawa/drama-3-GGUF',
    revision: '9a01354d04ab6eb521bc9cdfc56ab6824c474af2',
    files: [
      { label: 'Q4_K', filePath: 'Drama-35B-A3B-v3-Q4_K.gguf', bytes: 20787264352 },
      { label: 'F16', filePath: 'Drama-35B-A3B-v3-F16.gguf', bytes: 71612483232 },
      { label: 'Q8_0', filePath: 'Drama-35B-A3B-v3-Q8_0.gguf', bytes: 38465601376 },
      { label: 'Q6_K', filePath: 'Drama-35B-A3B-v3-Q6_K.gguf', bytes: 29902656896 },
      { label: 'Q5_K', filePath: 'Drama-35B-A3B-v3-Q5_K.gguf', bytes: 25206848608 },
    ],
  },
  {
    name: 'Qwen3-ASR 0.6B',
    purpose: 'subtitles',
    description: () => lazyStrings.StudioModelSelector__multilingual_transcription(),
    repository: 'sakasegawa/Qwen3-ASR-0.6B-GGUF',
    revision: 'e6744a19008a6296a361d58868077101e85d210b',
    files: [
      { label: 'Q8_0', filePath: 'Qwen3-ASR-0.6B-Q8_0.gguf', bytes: 841502336 },
      { label: 'Q6_K', filePath: 'Qwen3-ASR-0.6B-Q6_K.gguf', bytes: 681496704 },
      { label: 'Q5_K', filePath: 'Qwen3-ASR-0.6B-Q5_K.gguf', bytes: 593751680 },
      { label: 'Q4_K', filePath: 'Qwen3-ASR-0.6B-Q4_K.gguf', bytes: 511168128 },
    ],
  },
  {
    name: 'Qwen3-ASR 1.7B',
    purpose: 'subtitles',
    description: () => lazyStrings.StudioModelSelector__multilingual_transcription(),
    repository: 'sakasegawa/Qwen3-ASR-1.7B-GGUF',
    revision: '0403ffb5f8dd48f1e8b8dfc21544a9f4ae98dee5',
    files: [
      { label: 'Q8_0', filePath: 'Qwen3-ASR-1.7B-Q8_0.gguf', bytes: 2176109216 },
      { label: 'Q6_K', filePath: 'Qwen3-ASR-1.7B-Q6_K.gguf', bytes: 1683632800 },
      { label: 'Q5_K', filePath: 'Qwen3-ASR-1.7B-Q5_K.gguf', bytes: 1413565088 },
      { label: 'Q4_K', filePath: 'Qwen3-ASR-1.7B-Q4_K.gguf', bytes: 1159383712 },
    ],
  },
  {
    name: 'Parakeet TDT-CTC 0.6B JA',
    purpose: 'subtitles',
    description: () => lazyStrings.StudioModelSelector__japanese_transcription(),
    repository: 'sakasegawa/parakeet-tdt_ctc-0.6b-ja-GGUF',
    revision: 'a9bbd064d7bfb57804f5a919bb0446292e600e0d',
    files: [
      { label: 'Q8_0', filePath: 'parakeet-tdt_ctc-0.6B-ja-Q8_0.gguf', bytes: 661012416 },
      { label: 'F16', filePath: 'parakeet-tdt_ctc-0.6B-ja-F16.gguf', bytes: 1240656832 },
      { label: 'Q6_K', filePath: 'parakeet-tdt_ctc-0.6B-ja-Q6_K.gguf', bytes: 513910720 },
      { label: 'Q5_K', filePath: 'parakeet-tdt_ctc-0.6B-ja-Q5_K.gguf', bytes: 433242048 },
      { label: 'Q4_K', filePath: 'parakeet-tdt_ctc-0.6B-ja-Q4_K.gguf', bytes: 357318592 },
    ],
  },
  {
    name: 'RE-USE',
    purpose: 'enhancement',
    description: () => lazyStrings.StudioModelSelector__reduce_noise_and_echo(),
    repository: 'sakasegawa/NVIDIA-NemotronLabs-RE-USE-GGUF',
    revision: '117011d06bba5522006f5fcfeadfdb714b58b236',
    files: [
      { label: 'F32', filePath: 'NVIDIA-NemotronLabs-RE-USE-10M-F32.gguf', bytes: 38519136 },
    ],
  },
  {
    name: 'RE-USE Laughter',
    purpose: 'enhancement',
    description: () => lazyStrings.StudioModelSelector__reduce_noise_and_keep_laughter(),
    repository: 'sakasegawa/NVIDIA-NemotronLabs-RE-USE-laughter-GGUF',
    revision: '452f2af2f689e3b273bd9c550170217ec4fba978',
    files: [
      { label: 'F32', filePath: 'NVIDIA-NemotronLabs-RE-USE-10M-laughter-F32.gguf', bytes: 38519200 },
    ],
  },
];

const installed = computed(() => new Set(localModelInventoryIds.value));
export const localModels: Pick<ReadonlySet<string>, 'has' | 'keys'> = {
  has: modelId => installed.value.has(modelId),
  keys: () => installed.value.keys(),
};

const settings = computed(() => useSettings().settings.value.experimental);
const directories = computed(() => settings.value?.hostModelDirectories ?? []);
const defaultDestination = computed<DownloadDestination>(() => {
  const stored = settings.value?.llamaCppBrowser?.modelDownloadDestination;
  switch (stored?.kind) {
  case undefined: case 'opfs': return { kind: 'opfs' };
  case 'host': return { kind: 'host', directoryId: idToRaw({ id: stored.directoryId }) };
  default: throw new Error(String(stored satisfies never));
  }
});

function idAtDestination({ repository, path, destination }: { repository: string, path: string, destination: DownloadDestination }): string {
  switch (destination.kind) {
  case 'opfs': return formatRepositoryModelId({ source: { kind: 'hugging-face' }, repository, mainFilePath: path });
  case 'host': return formatHostModelId({ directoryId: destination.directoryId, repository, primaryRelativePath: path, directories: directories.value });
  default: throw new Error(String(destination satisfies never));
  }
}

export function modelIdFor({ model, file = model.files[0]!, destination = defaultDestination.value }: { model: Model, file?: Model['files'][number], destination?: DownloadDestination }): string {
  // A disconnected folder has no public alias. Never silently switch a saved
  // download preference to browser storage.
  if (destination.kind === 'host' && !directories.value.some(entry => idToRaw({ id: entry.id }) === destination.directoryId)) {
    return '';
  }
  return idAtDestination({ repository: model.repository, path: file.filePath, destination });
}

export function defaultModel({ name }: { name: string }): string {
  const model = catalog.find(item => item.name === name);
  if (model === undefined) {
    throw new Error('Unknown audio model');
  }
  return modelIdFor({ model });
}

function repositoryReference({ modelId }: { modelId: string }) {
  try {
    return parseRepositoryModelId({ modelId });
  } catch {
    // Dropped files and remote model IDs do not have a repository reference.
    return undefined;
  }
}

export function modelFor({ modelId }: { modelId: string }): Model | undefined {
  const reference = repositoryReference({ modelId });
  return catalog.find(item => item.repository === reference?.repository);
}

// Remember resolved files, never a callback closing over the chooser or a folder
// handle. An arbitrary model ID pasted into a script cannot authorize a lookup.
const chosenTargets = shallowReactive(new Map<string, ModelLaunchTarget>());

export function rememberStudioTarget({ target, destination }: { target: ModelLaunchTarget, destination: DownloadDestination }): string {
  const modelId = idAtDestination({ repository: target.selection.repository, path: target.mainFilePath, destination });
  chosenTargets.delete(modelId);
  chosenTargets.set(modelId, target);
  if (chosenTargets.size > 32) {
    chosenTargets.delete(chosenTargets.keys().next().value!);
  }
  return modelId;
}

export function studioSelection({ modelId }: { modelId: string }): RepositoryModelSelection | undefined {
  const reference = repositoryReference({ modelId });
  if (reference === undefined) {
    return undefined;
  }
  let destination: DownloadDestination;
  switch (reference.source.kind) {
  case 'hugging-face': destination = { kind: 'opfs' };
    break;
  case 'host':
    try {
      const { directoryId } = resolveHostModelLocation({ modelId, directories: directories.value });
      destination = { kind: 'host', directoryId };
    } catch {
      return undefined;
    }
    break;
  default: throw new Error(String(reference.source satisfies never));
  }
  let target = chosenTargets.get(modelId);
  if (target === undefined) {
    const model = modelFor({ modelId });
    const file = model?.files.find(file => modelIdFor({ model, file, destination }) === modelId);
    if (model === undefined || file === undefined) {
      return undefined;
    }
    target = targetForSelection({
      selection: { repository: model.repository, revision: model.revision, files: [{ path: file.filePath, size: file.bytes }] },
    });
  }
  return {
    modelId: target.modelId,
    source: { kind: 'resolved', target },
    destination,
    authorizeDestination: async ({ destination }) => {
      switch (destination.kind) {
      case 'opfs': return { destination, expectedRoot: undefined };
      case 'host': return { destination, expectedRoot: await hostModelRoot({ destination, mode: 'readwrite' }) };
      default: throw new Error(String(destination satisfies never));
      }
    },
  };
}

export function studioDownloadRequest({ modelId }: { modelId: string }): RepositoryModelDownloadRequest | undefined {
  if (localModels.has(modelId)) {
    return undefined;
  }
  const selected = studioSelection({ modelId });
  if (selected === undefined) {
    return undefined;
  }
  const { source } = selected;
  switch (source.kind) {
  case 'bundled': return undefined;
  case 'resolved': break;
  default: throw new Error(String(source satisfies never));
  }
  const { selection } = source.target;
  return {
    repository: selection.repository,
    key: selectionKey({ selection }),
    destination: selected.destination,
    source: 'repository',
    prepared: selection,
    prepare: async () => selection,
  };
}

export function studioDownloadActive({ request }: { request: RepositoryModelDownloadRequest | undefined }): boolean {
  if (request === undefined) {
    return false;
  }
  const { key, prepared, destination } = request;
  return jobIsBusy({
    job: findModelDownloadJob({
      jobs: getDownloadQueue().jobs.value,
      key,
      selection: prepared,
      destination,
    }),
  });
}

/** Only a local Run action can start a first-use download. A cancelled run
 * releases its wait, leaving a shared transfer controllable in Downloads. */
export async function ensureStudioModel({ modelId, signal, onProgress }: { modelId: string, signal: AbortSignal, onProgress: AudioProgressCallback }): Promise<void> {
  signal.throwIfAborted();
  const { models } = await readModelInventory({ mode: 'ensure', signal });
  signal.throwIfAborted();
  if (models.some(model => model.modelId === modelId)) {
    return;
  }
  const selection = studioSelection({ modelId });
  if (selection === undefined) {
    throw new LlamaCppBrowserError({ code: 'missing-model' });
  }
  let stop: (() => void) | undefined;
  try {
    const model = await acquireRepositoryModel({
      selection,
      models,
      signal,
      usage: 'audio-generation',
      capturedRoot: undefined,
      onDownload({ id }) {
        stop?.();
        const queue = getDownloadQueue();
        stop = watch(() => queue.jobs.value.find(job => job.id === id)?.progress, progress => {
          onProgress({ value: { phase: 'loading', completed: progress?.completed ?? 0, total: progress?.total ?? 0 } });
        }, { immediate: true });
      },
    });
    signal.throwIfAborted();
    if (model.modelId !== modelId) {
      throw new LlamaCppBrowserError({ code: 'missing-model' });
    }
    await readModelInventory({ mode: 'reload', signal });
  } finally {
    stop?.();
  }
}

export const TEST_ONLY = {
  reset: () => chosenTargets.clear(),
};
