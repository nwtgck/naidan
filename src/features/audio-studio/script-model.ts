import { computed, ref, watch } from 'vue';
import type { SpeechSynthesisModel } from '@/01-models/audio-inference';
import { matchModelIdPatterns } from '@/01-models/model-id-pattern';
import { catalog, localModels, modelFor, modelIdFor } from './models';
import type { ScriptModelRequest } from './script-data';
import { useSpeechProfile } from './speech-profile';

type Match =
  | { kind: 'current' | 'exact' | 'missing' | 'unmatched' | 'unavailable', id: string }
  | { kind: 'matched' | 'invalid', id: string, index: number };

// On this device an available file wins ties with downloads. An RPC target
// owns its inventory, even while that inventory is empty or still loading.
function localCandidates({ current }: { current: string }) {
  const ids = new Set<string>();
  for (const modelId of localModels.keys()) {
    const model = modelFor({ modelId });
    if (!model || model.speech) {
      ids.add(modelId);
    }
  }
  if (current) {
    ids.add(current);
  }
  for (const model of catalog) {
    if (!model.speech) {
      continue;
    }
    for (const file of model.files) {
      const id = modelIdFor({ model, file });
      if (id) {
        ids.add(id);
      }
    }
  }
  return [...ids];
}

function resolveModel({ request, current, remoteIds }: {
  request: ScriptModelRequest | undefined, current: string, remoteIds: readonly string[] | undefined,
}): Match {
  if (!request) {
    if (!current || (remoteIds && !remoteIds.includes(current))) {
      return { id: '', kind: 'unavailable' };
    }
    return { id: current, kind: 'current' };
  }
  const availableModelIds = remoteIds ?? localCandidates({ current });
  if ('modelId' in request) {
    return availableModelIds.includes(request.modelId)
      ? { id: request.modelId, kind: 'exact' }
      : { id: '', kind: 'missing' };
  }
  const result = matchModelIdPatterns({ patterns: request.models, availableModelIds });
  switch (result.kind) {
  case 'matched': return { id: result.modelId, kind: 'matched', index: result.index + 1 };
  case 'invalid': return { id: '', kind: 'invalid', index: result.index + 1 };
  case 'unmatched': return { id: '', kind: 'unmatched' };
  default: throw new Error(String(result satisfies never));
  }
}

export function useScriptModel({ input, current, getRemote }: {
  input: () => { kind: 'invalid' } | { kind: 'dialogue' | 'scripts', request?: ScriptModelRequest },
  current: () => string,
  getRemote: () => readonly SpeechSynthesisModel[] | undefined,
}) {
  const manual = ref<string>();
  const reset = () => {
    manual.value = undefined;
  };
  const remoteIds = computed(() => getRemote()?.map(model => model.modelId));
  // Retain the last valid criteria while a sentence is being edited, e.g.
  // between deleting and retyping a closing quote in a JSON record.
  const request = computed<ScriptModelRequest | undefined>(previous => {
    const document = input();
    switch (document.kind) {
    case 'invalid': return previous;
    case 'dialogue':
    case 'scripts': return JSON.stringify(document.request) === JSON.stringify(previous) ? previous : document.request;
    default: throw new Error(String(document satisfies never));
    }
  });
  watch(request, reset, { flush: 'sync' });
  watch(remoteIds, (ids, before) => {
    if ((ids === undefined) !== (before === undefined) || (manual.value && ids && !ids.includes(manual.value))) {
      reset();
    }
  }, { flush: 'sync' });
  const match = computed(() => resolveModel({ request: request.value, current: current(), remoteIds: remoteIds.value }));
  const id = computed(() => {
    if (manual.value === undefined) {
      return match.value.id;
    }
    if (remoteIds.value && !remoteIds.value.includes(manual.value)) {
      return '';
    }
    return manual.value;
  });
  const profile = useSpeechProfile({ getId: () => id.value, getRemote });
  return { id, profile, match, manual, remoteIds, reset, ...((__BUILD_MODE_IS_TEST__ && { TEST_ONLY: {} }) || {}) };
}

export const TEST_ONLY = {
};
