import type { Core } from 'speech-cpp-browser-core/speech-cpp/host';
import { maxAudioOutputSamples, maxReferenceSeconds, synthesisSourceError, type AudioPcm, type ProductionInput, type SynthesisInput } from '@/01-models/audio-inference';
import { speechError } from '@/features/speech-cpp-browser/types';
import { speechAllocationAddress, type SpeechModelHandle, type SpeechRequestHandle } from '@/features/speech-cpp-browser/worker/native-memory';
import { encodeWavBytes } from '@/utils/audio-wav';

type Helpers = typeof import('speech-cpp-browser-core/speech-cpp/host');
type Check = ({ status }: { status: number }) => void;
type StringOption = Parameters<Core['api']['speech_request_set_string']>[1];

const referenceName = 'reference';

function validateAudio({ audio }: { audio: AudioPcm }): void {
  if (audio.samples.length === 0 || audio.samples.some(sample => !Number.isFinite(sample) || sample < -1 || sample > 1)) {
    throw speechError({ code: 'invalid_audio', message: 'Expected finite mono PCM in the range [-1, 1]' });
  }
}

/** Reject combinations which would silently drop an input before loading the
 * weights. The actual model decides which optional controls it implements. */
export function validateProductionInput({ input }: { input: ProductionInput }): void {
  switch (input.kind) {
  case 'enhancement': {
    const outputRate = input.options.bwe ?? input.audio.sampleRate;
    if (input.audio.samples.length * outputRate > maxAudioOutputSamples * input.audio.sampleRate) {
      throw speechError({ code: 'invalid_audio', message: 'The enhanced audio would exceed the output sample limit' });
    }
    validateAudio({ audio: input.audio });
    return;
  }
  case 'synthesis': {
    const { reference, voiceFile, continuation, options } = input;
    const message = synthesisSourceError({ options, reference: reference !== undefined, voiceFile: voiceFile !== undefined, continuation: continuation !== undefined });
    if (message !== undefined) {
      throw speechError({ code: 'invalid_audio', message });
    }
    if (reference !== undefined) {
      if (reference.samples.length > reference.sampleRate * maxReferenceSeconds) {
        throw speechError({ code: 'invalid_audio', message: `Irodori-TTS reference recordings may be at most ${maxReferenceSeconds} seconds` });
      }
      validateAudio({ audio: reference });
    }
    if (continuation !== undefined) {
      validateAudio({ audio: continuation.audio });
    }
    return;
  }
  default: {
    const exhaustive: never = input;
    throw new Error(String(exhaustive));
  }
  }
}

/** speech_voice_add reads the file while registering the voice on the model.
 * The in-memory recording and the generated voice name stay Worker-local. */
export async function addProductionVoice({ core, helpers, model, input, check }: {
  core: Core, helpers: Helpers, model: SpeechModelHandle, input: SynthesisInput, check: Check,
}): Promise<void> {
  const bytes = input.reference === undefined ? input.voiceFile : encodeWavBytes({ audio: input.reference });
  if (bytes === undefined) {
    return;
  }
  const mounted = helpers.mountReadOnlyFile(core, input.reference === undefined ? '/reference.voice.gguf' : '/reference.wav', {
    size: bytes.byteLength,
    read(destination, offset) {
      const slice = bytes.subarray(offset, offset + destination.byteLength);
      destination.set(slice);
      return slice.byteLength;
    },
  });
  let name: ReturnType<Core['utf8']> | 0n = 0n, path: ReturnType<Core['utf8']> | 0n = 0n;
  try {
    name = core.utf8(referenceName);
    path = core.utf8(mounted.path);
    check({ status: await core.api.speech_voice_add(model, name, path) });
  } finally {
    if (path !== 0n) {
      core.free(path);
    }
    if (name !== 0n) {
      core.free(name);
    }
    mounted.remove();
  }
}

export async function configureProductionRequest({ core, request, input, check }: {
  core: Core, request: SpeechRequestHandle, input: ProductionInput, check: Check,
}): Promise<void> {
  async function setString({ option, value }: { option: StringOption | undefined, value: string | undefined }): Promise<void> {
    if (value === undefined) {
      return;
    }
    if (value.includes('\0')) {
      throw speechError({ code: 'invalid_state', message: 'Speech request strings cannot contain NUL characters' });
    }
    const pointer = core.utf8(value);
    try {
      check({ status: option === undefined ? await core.api.speech_request_set_text(request, pointer) : await core.api.speech_request_set_string(request, option, pointer) });
    } finally {
      core.free(pointer);
    }
  }
  async function setAudio({ audio }: { audio: AudioPcm }): Promise<void> {
    const { samples, sampleRate } = audio;
    const staging = core.alloc(samples.byteLength);
    try {
      core.bytes(staging, samples.byteLength).set(new Uint8Array(samples.buffer, samples.byteOffset, samples.byteLength));
      const pointer = speechAllocationAddress<Parameters<Core['api']['speech_request_set_audio']>[1]>({ allocation: staging, byteOffset: 0n });
      check({ status: await core.api.speech_request_set_audio(request, pointer, BigInt(samples.length), sampleRate) });
    } finally {
      // The request now owns its native copy.
      core.free(staging);
    }
  }
  switch (input.kind) {
  case 'enhancement': {
    const { kind: _kind, audio, options, modelId: _modelId, ...unhandled } = input;
    unhandled satisfies Record<PropertyKey, never>;
    const { kind: _model, bwe, chunkSizeInSeconds, hopLengthPortion, ...rest } = options;
    rest satisfies Record<PropertyKey, never>;
    if (bwe !== undefined) {
      check({ status: await core.api.speech_request_set_int(request, core.constant('SPEECH_OPT_BWE'), BigInt(bwe)) });
    }
    if (chunkSizeInSeconds !== undefined) {
      check({ status: await core.api.speech_request_set_float(request, core.constant('SPEECH_OPT_CHUNK_SIZE_IN_SECONDS'), chunkSizeInSeconds) });
    }
    if (hopLengthPortion !== undefined) {
      check({ status: await core.api.speech_request_set_float(request, core.constant('SPEECH_OPT_HOP_LENGTH_PORTION'), hopLengthPortion) });
    }
    await setAudio({ audio });
    return;
  }
  case 'synthesis': {
    const { kind: _kind, modelId: _modelId, text, reference, voiceFile, continuation, options, ...unhandled } = input;
    unhandled satisfies Record<PropertyKey, never>;
    await setString({ option: undefined, value: text });
    if (options.seed !== undefined) {
      check({ status: await core.api.speech_request_set_int(request, core.constant('SPEECH_OPT_SEED'), BigInt(options.seed)) });
    }
    const voice = reference === undefined && voiceFile === undefined ? 'none' : referenceName;
    switch (options.kind) {
    case 'qwen3-tts-custom-voice': {
      const { kind: _model, voice: speaker, language, instructions, seed: _seed, ...rest } = options;
      rest satisfies Record<PropertyKey, never>;
      await setString({ option: core.constant('SPEECH_OPT_VOICE'), value: speaker });
      await setString({ option: core.constant('SPEECH_OPT_LANGUAGE'), value: language });
      await setString({ option: core.constant('SPEECH_OPT_INSTRUCTIONS'), value: instructions });
      return;
    }
    case 'irodori-tts': {
      const { kind: _model, instructions, voice_caption: caption, seed: _seed, ...rest } = options;
      rest satisfies Record<PropertyKey, never>;
      await setString({ option: core.constant('SPEECH_OPT_VOICE'), value: voice });
      await setString({ option: core.constant('SPEECH_OPT_INSTRUCTIONS'), value: instructions });
      await setString({ option: core.constant('SPEECH_OPT_VOICE_CAPTION'), value: caption });
      if (continuation !== undefined) {
        await setString({ option: core.constant('SPEECH_OPT_ORIGINAL_TEXT'), value: continuation.text });
        await setAudio({ audio: continuation.audio });
      }
      return;
    }
    case 'drama3': {
      const { kind: _model, seed: _seed, ...rest } = options;
      rest satisfies Record<PropertyKey, never>;
      await setString({ option: core.constant('SPEECH_OPT_VOICE'), value: voice });
      return;
    }
    default: {
      const exhaustive: never = options;
      throw new Error(String(exhaustive));
    }
    }
  }
  default: {
    const exhaustive: never = input;
    throw new Error(String(exhaustive));
  }
  }
}

export const TEST_ONLY = {
};
