import { computed, shallowRef, watch } from 'vue';
import type { SpeechSynthesisModel } from '@/01-models/audio-inference';
import { inspectStoredSynthesisModel } from './inventory';
import { localModels, modelFor, type SpeechProfile } from './models';

export type Notation = SpeechSynthesisModel['notation'];

const profileDefaults = {
  qwen: { notation: 'plain', custom: false, builtin: true, caption: false, instructions: false },
  'qwen-instruct': { notation: 'plain', custom: false, builtin: true, caption: false, instructions: true },
  'irodori-v4': { notation: 'emoji', custom: true, builtin: false, caption: false, instructions: true },
  'irodori-v5': { notation: 'tags', custom: true, builtin: false, caption: true, instructions: true },
  'irodori-v5-mf': { notation: 'tags', custom: true, builtin: false, caption: false, instructions: true },
  drama3: { notation: 'cues', custom: false, builtin: false, caption: false, instructions: false },
  unknown: { notation: 'plain', custom: false, builtin: false, caption: false, instructions: false },
} satisfies Record<SpeechProfile, { notation: Notation, custom: boolean, builtin: boolean, caption: boolean, instructions: boolean }>;

function profileFor({ model }: { model: SpeechSynthesisModel }): SpeechProfile {
  switch (model.kind) {
  case 'irodori-tts':
    switch (model.notation) {
    case 'emoji': return 'irodori-v4';
    case 'tags': return model.voiceCaption ? 'irodori-v5' : 'irodori-v5-mf';
    case 'plain': case 'cues': return 'unknown';
    default: throw new Error(String(model.notation satisfies never));
    }
  case 'drama3': return 'drama3';
  case 'qwen3-tts-custom-voice': return model.instructions ? 'qwen-instruct' : 'qwen';
  default: {
    const exhaustive: never = model.kind;
    throw new Error(String(exhaustive));
  }
  }
}

export function useSpeechProfile({ getId, getRemote }: {
  getId: () => string,
  getRemote?: () => readonly SpeechSynthesisModel[] | undefined,
}) {
  const selected = computed(() => {
    const modelId = getId();
    const remote = getRemote?.();
    return { modelId, remote, installed: remote === undefined && localModels.has(modelId) };
  });
  const stored = shallowRef<SpeechSynthesisModel>();
  watch(selected, async ({ modelId, installed }, _, onCleanup) => {
    stored.value = undefined;
    if (!installed) {
      return;
    }
    const controller = new AbortController();
    onCleanup(() => controller.abort());
    try {
      const model = await inspectStoredSynthesisModel({ modelId, signal: controller.signal });
      if (!controller.signal.aborted) {
        stored.value = model;
      }
    } catch {
      // A missing or unfamiliar header leaves the original text editable.
    }
  }, { immediate: true, flush: 'sync' });
  return computed(() => {
    const { modelId, remote } = selected.value;
    // A peer can use the same ID for another file. Even an empty peer catalog
    // is authoritative and must never trigger a local lookup or download.
    const model = remote === undefined ? stored.value : remote.find(item => item.modelId === modelId);
    const profile = model ? profileFor({ model }) : remote === undefined ? modelFor({ modelId })?.speech ?? 'unknown' : 'unknown';
    const defaults = profileDefaults[profile];
    return {
      profile,
      notation: model?.notation ?? defaults.notation,
      custom: defaults.custom,
      referenceRequired: model?.reference === 'required',
      caption: model?.voiceCaption ?? defaults.caption,
      instructions: model?.instructions ?? defaults.instructions,
      builtin: defaults.builtin,
    };
  });
}

export const TEST_ONLY = {
};
