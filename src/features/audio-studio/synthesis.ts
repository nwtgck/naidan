import { synthesisInputSchema, synthesisSourceError, type AudioInference, type AudioOutput, type AudioProgressCallback, type SynthesisInput } from '@/01-models/audio-inference';
import { decodeAudio } from './audio-io';
import { ensureStudioModel, type SpeechProfile } from './models';

function options({ profile, voice, language, instructions, voiceCaption, seed: rawSeed }: {
  profile: SpeechProfile, voice: string, language: string, instructions: string, voiceCaption: string, seed: string,
}): SynthesisInput['options'] {
  const seed = rawSeed.trim() === '' ? undefined : Number(rawSeed);
  if (seed !== undefined && (!Number.isSafeInteger(seed) || seed < 0 || !/^\d+$/u.test(rawSeed.trim()))) {
    throw new Error('Invalid speech seed');
  }
  switch (profile) {
  case 'qwen':
  case 'qwen-instruct':
    return {
      kind: 'qwen3-tts-custom-voice',
      voice: voice.toLowerCase().replaceAll(' ', '_'),
      language: language || undefined,
      instructions: profile === 'qwen-instruct' && instructions || undefined,
      seed,
    };
  case 'irodori-v4':
  case 'irodori-v5':
  case 'irodori-v5-mf':
    return {
      kind: 'irodori-tts',
      instructions: instructions || undefined,
      voice_caption: profile === 'irodori-v5' && voiceCaption || undefined,
      seed,
    };
  case 'drama3': return { kind: 'drama3', seed };
  case 'unknown': throw new Error('Unknown speech synthesis model');
  default: {
    const exhaustive: never = profile;
    throw new Error(String(exhaustive));
  }
  }
}

// Bind the whole run to one inference session before reading files or downloading
// a model. A disappearing peer must not cause a retry on another device.
export async function synthesize({ target, modelId, profile, text, voice, language, instructions, voiceCaption, reference, voiceFile, seed, signal, onProgress }: {
  profile: SpeechProfile, voice: string, language: string, instructions: string, voiceCaption: string, seed: string,
  target: { inference: Pick<AudioInference, 'synthesizeSpeech'>, remote: boolean },
  modelId: string, text: string, reference: Blob | undefined, voiceFile: File | undefined,
  signal: AbortSignal, onProgress: AudioProgressCallback,
}): Promise<AudioOutput> {
  signal.throwIfAborted();
  const config = options({ profile, voice, language, instructions, voiceCaption, seed });
  if (voiceFile && (voiceFile.size === 0 || voiceFile.size > 16 * 1024 * 1024)) {
    throw new Error('Expected a voice file of at most 16 MiB');
  }
  const problem = synthesisSourceError({ options: config, reference: !!reference, voiceFile: !!voiceFile, continuation: false });
  if (problem) {
    throw new Error(problem);
  }
  const input = synthesisInputSchema.parse({
    kind: 'synthesis',
    modelId,
    text,
    options: config,
    reference: reference && await decodeAudio({ file: reference, signal }),
    voiceFile: voiceFile && new Uint8Array(await voiceFile.arrayBuffer()),
  });
  signal.throwIfAborted();
  if (!target.remote) {
    await ensureStudioModel({ modelId, signal, onProgress });
    signal.throwIfAborted();
  }
  const result = await target.inference.synthesizeSpeech({ input, signal, onProgress });
  signal.throwIfAborted();
  return result;
}

export const TEST_ONLY = {
};
