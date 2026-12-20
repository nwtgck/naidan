import {
  audioEnhancementModelSchema, audioRateSchema, dialogueMaxSeconds, productionInputSchema, recognitionMaxSeconds,
  speechDialogueModelSchema, speechRecognitionModelSchema, speechSynthesisModelSchema, synthesisSourceError,
  type AudioEnhancementModel, type AudioInference, type ProductionInput, type SpeechDialogueModel,
  type SpeechRecognitionModel, type SpeechSynthesisModel, type SynthesisInput,
} from '@/01-models/audio-inference';
import { llamaCppBrowserModelFiles } from '@/features/llama-cpp-browser/model-files';
import { rememberStoredSpeechModel } from '@/features/speech-cpp-browser/model-source';
import { inspectSpeechRecognitionCandidate } from '@/features/speech-cpp-browser/recognition/model-file';
import { speechDialogueLanguages, speechError } from '@/features/speech-cpp-browser/types';
import { inspectSpeechCandidate } from '@/features/speech-cpp-browser/worker/model-file';
import { readGgufMetadata, readGgufMetadataWithStringArrays } from '@/utils/gguf-metadata';

async function capture({ modelId, signal }: { modelId: string, signal: AbortSignal }) {
  const resolved = await llamaCppBrowserModelFiles.inspectModelFiles({ modelId, signal });
  signal.throwIfAborted();
  if (resolved.modelId !== modelId || resolved.directory.files.length !== 1) {
    throw speechError({ code: 'invalid_model', message: 'Expected one complete registered speech model' });
  }
  return resolved;
}

/** Resolve one registered model at a time. The shared inventory also contains
 * unrelated GGUFs, and a file can disappear between enumeration and capture. */
async function list<T>({ signal, inspect }: {
  signal: AbortSignal,
  inspect: ({ modelId, file, signal }: { modelId: string, file: File, signal: AbortSignal }) => Promise<T | undefined>,
}): Promise<T[]> {
  signal.throwIfAborted();
  const entries = await llamaCppBrowserModelFiles.listModelEntries({ signal });
  const models: T[] = [];
  for (const { modelId } of entries) {
    signal.throwIfAborted();
    try {
      const { directory } = await capture({ modelId, signal });
      const model = await inspect({ modelId, file: directory.primaryFile.file, signal });
      if (model !== undefined) {
        models.push(model);
      }
    } catch {
      signal.throwIfAborted();
    }
  }
  signal.throwIfAborted();
  return models;
}

async function inspectRecognition({ modelId, file, signal }: { modelId: string, file: File, signal: AbortSignal }): Promise<SpeechRecognitionModel | undefined> {
  const candidate = await inspectSpeechRecognitionCandidate({ file, name: file.name, signal });
  switch (candidate.kind) {
  case 'other': return undefined;
  case 'recognition': break;
  default: throw new Error(String(candidate satisfies never));
  }
  const { stringArrays } = await readGgufMetadataWithStringArrays({
    file,
    signal,
    keys: [],
    stringArrayKeys: ['general.languages'],
    maxStringBytes: 256,
    validation: undefined,
  });
  return speechRecognitionModelSchema.parse({
    modelId,
    languages: stringArrays.get('general.languages') ?? [],
    languageSelection: candidate.info.architecture === 'qwen3-asr',
    timestamps: false,
    streaming: false,
    maxSeconds: recognitionMaxSeconds,
  });
}

async function inspectDialogue({ modelId, file, signal }: { modelId: string, file: File, signal: AbortSignal }): Promise<SpeechDialogueModel | undefined> {
  const candidate = await inspectSpeechCandidate({ file, name: file.name, signal });
  switch (candidate.kind) {
  case 'other': return undefined;
  case 'speech': return speechDialogueModelSchema.parse({ modelId, kind: 'haru', languages: speechDialogueLanguages, maxSeconds: dialogueMaxSeconds });
  default: throw new Error(String(candidate satisfies never));
  }
}

async function inspectProduction({ modelId, file, signal }: { modelId: string, file: File, signal: AbortSignal }): Promise<SpeechSynthesisModel | AudioEnhancementModel | undefined> {
  // Stop before the tokenizer of a non-speech model. For accepted architectures
  // validate the entire metadata section, never the much larger tensor data.
  const header = await readGgufMetadata({ file, signal, keys: ['general.architecture'], maxStringBytes: 4096, validation: undefined });
  const architecture = header.get('general.architecture');
  if (architecture !== 'qwen3-tts' && architecture !== 'irodori-tts' && architecture !== 'drama3' && architecture !== 'semamba') {
    return undefined;
  }
  const { values, stringArrays } = await readGgufMetadataWithStringArrays({
    file,
    signal,
    maxStringBytes: 4096,
    validation: 'complete',
    keys: [
      'general.architecture', 'general.size_label', 'general.finetune', 'speech.task', 'speech.layout', 'speech.requires', 'speech.sample_rate', 'split.count',
      'irodori-tts.text.normalizer', 'irodori-tts.text.tags', 'irodori-tts.duration.null_speaker',
      'irodori-tts.caption_condition', 'irodori-tts.style_condition', 'irodori-tts.prefix_condition',
    ],
    stringArrayKeys: ['general.languages', 'speech.voices'],
  });
  const layout = values.get('speech.layout');
  if (values.get('general.architecture') !== architecture || typeof values.get('speech.requires') !== 'string'
    || typeof layout !== 'number' || !Number.isInteger(layout) || layout < 1
    || (values.get('split.count') ?? 1) !== 1) {
    return undefined;
  }
  const synthesis = values.get('speech.task') === 'synthesis' && audioRateSchema.safeParse(values.get('speech.sample_rate')).success;
  const languages = stringArrays.get('general.languages') ?? [];
  switch (architecture) {
  case 'semamba':
    return layout === 1 && values.get('speech.task') === 'enhancement' ? audioEnhancementModelSchema.parse({ modelId, kind: 're-use' }) : undefined;
  case 'qwen3-tts': {
    const size = values.get('general.size_label');
    const voices = stringArrays.get('speech.voices');
    if (!synthesis || layout !== 1 || values.get('general.finetune') !== 'CustomVoice' || (size !== '0.6B' && size !== '1.7B') || !voices?.length) {
      return undefined;
    }
    return speechSynthesisModelSchema.parse({
      modelId,
      kind: 'qwen3-tts-custom-voice',
      languages,
      voices,
      notation: 'plain',
      instructions: size === '1.7B',
      voiceCaption: false,
      reference: 'unsupported',
      voiceFile: false,
      continuation: false,
    });
  }
  case 'irodori-tts': {
    // Layouts 1–3 predate the normalizer key. Newer files share the same
    // architecture but carry different encoders for voice, style and history.
    const normalizer = layout < 4 ? 'v4' : values.get('irodori-tts.text.normalizer');
    if (!synthesis || layout > 6 || (normalizer !== 'v4' && (normalizer !== 'v5' || values.get('irodori-tts.text.tags') !== true))) {
      return undefined;
    }
    const v5 = normalizer === 'v5';
    const caption = layout >= 2 && values.get('irodori-tts.caption_condition') === true;
    return speechSynthesisModelSchema.parse({
      modelId,
      kind: 'irodori-tts',
      languages,
      voices: [],
      notation: v5 ? 'tags' : 'emoji',
      instructions: v5 ? values.get('irodori-tts.style_condition') === true : caption,
      voiceCaption: v5 && caption,
      reference: layout >= 2 && values.get('irodori-tts.duration.null_speaker') === true ? 'optional' : 'required',
      voiceFile: true,
      continuation: v5 && values.get('irodori-tts.prefix_condition') === true,
    });
  }
  case 'drama3':
    if (!synthesis || layout !== 1) {
      return undefined;
    }
    return speechSynthesisModelSchema.parse({
      modelId,
      kind: 'drama3',
      languages,
      voices: [],
      notation: 'cues',
      instructions: false,
      voiceCaption: false,
      reference: 'unsupported',
      voiceFile: true,
      continuation: false,
    });
  default: {
    const exhaustive: never = architecture;
    throw new Error(String(exhaustive));
  }
  }
}

function isSynthesisModel(model: SpeechSynthesisModel | AudioEnhancementModel): model is SpeechSynthesisModel {
  const { kind } = model;
  switch (kind) {
  case 're-use': return false;
  case 'qwen3-tts-custom-voice': case 'irodori-tts': case 'drama3': return true;
  default: throw new Error(String(kind satisfies never));
  }
}

async function inspectSynthesis({ modelId, file, signal }: { modelId: string, file: File, signal: AbortSignal }) {
  const model = await inspectProduction({ modelId, file, signal });
  return model && isSynthesisModel(model) ? model : undefined;
}

export async function inspectStoredSynthesisModel({ modelId, signal }: { modelId: string, signal: AbortSignal }) {
  const { directory } = await capture({ modelId, signal });
  return inspectSynthesis({ modelId, file: directory.primaryFile.file, signal });
}

export const audioInventory: Pick<AudioInference, 'listSpeechSynthesisModels' | 'listSpeechRecognitionModels' | 'listAudioEnhancementModels' | 'listSpeechDialogueModels'> = {
  listSpeechSynthesisModels: ({ signal }) => list({ signal, inspect: inspectSynthesis }),
  listSpeechRecognitionModels: ({ signal }) => list({ signal, inspect: inspectRecognition }),
  listSpeechDialogueModels: ({ signal }) => list({ signal, inspect: inspectDialogue }),
  listAudioEnhancementModels: ({ signal }) => list({
    signal,
    async inspect({ modelId, file, signal }) {
      const model = await inspectProduction({ modelId, file, signal });
      return model && !isSynthesisModel(model) ? model : undefined;
    },
  }),
};

function acceptsSynthesis({ model, input }: { model: SpeechSynthesisModel, input: SynthesisInput }): boolean {
  const { options, reference, voiceFile, continuation } = input;
  const sourceError = synthesisSourceError({ options, reference: reference !== undefined, voiceFile: voiceFile !== undefined, continuation: continuation !== undefined });
  if (sourceError !== undefined) {
    throw speechError({ code: 'invalid_audio', message: sourceError });
  }
  if (model.kind !== options.kind || !input.text.trim() || input.text.includes('\0')
    || (!reference && !voiceFile && model.reference === 'required')
    || (continuation && (!model.continuation || !continuation.text.trim() || continuation.text.includes('\0')))
    || ('instructions' in options && options.instructions !== undefined && (!model.instructions || options.instructions.includes('\0')))) {
    return false;
  }
  switch (options.kind) {
  case 'qwen3-tts-custom-voice':
    return model.voices.includes(options.voice) && (options.language === undefined || options.language === 'auto' || model.languages.includes(options.language));
  case 'irodori-tts':
    return options.voice_caption === undefined || (model.voiceCaption && !options.voice_caption.includes('\0'));
  case 'drama3': return true;
  default: {
    const exhaustive: never = options;
    throw new Error(String(exhaustive));
  }
  }
}

/** Discovery is advisory. Revalidate the registered ID, the exact file and
 * its options at acceptance without asking a catalog to acquire anything. */
export async function openProductionModel({ input, signal }: { input: ProductionInput, signal: AbortSignal }): Promise<File> {
  signal.throwIfAborted();
  const request = productionInputSchema.parse(input);
  const { modelId } = request;
  const entries = await llamaCppBrowserModelFiles.listModelEntries({ signal });
  signal.throwIfAborted();
  if (!entries.some(entry => entry.modelId === modelId)) {
    throw speechError({ code: 'invalid_model', message: 'The selected audio model is not registered' });
  }
  const resolved = await capture({ modelId, signal });
  const { file } = resolved.directory.primaryFile;
  const model = await inspectProduction({ modelId, file, signal });
  signal.throwIfAborted();
  const supported = (() => {
    switch (request.kind) {
    case 'enhancement': return model && !isSynthesisModel(model);
    case 'synthesis': return model && isSynthesisModel(model) && acceptsSynthesis({ model, input: request });
    default: throw new Error(String(request satisfies never));
    }
  })();
  if (!supported) {
    throw speechError({ code: 'invalid_model', message: 'The selected audio model does not support the requested operation or options' });
  }
  rememberStoredSpeechModel({ resolved });
  return file;
}

export const TEST_ONLY = {
};
