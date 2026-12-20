// @vitest-environment node
import { expect, it, vi } from 'vitest';
import { maxAudioOutputSamples, type AudioProgressCallback, type ProductionInput, type SynthesisInput } from '@/01-models/audio-inference';
import { observedNativeFixture } from '@/features/speech-cpp-browser/worker/native-observation.test-support';
import { readMonoPcm16Wav } from '@/utils/audio-wav';
import { runNativeAudio } from './native';

const qwen = {
  kind: 'synthesis',
  modelId: 'qwen',
  text: 'Good evening.',
  options: { kind: 'qwen3-tts-custom-voice', voice: 'ono_anna', language: 'en', instructions: 'Slowly', seed: Number.MAX_SAFE_INTEGER },
} satisfies SynthesisInput;
const recording = { sampleRate: 16000, samples: new Float32Array([0, -0.25, 0.5, 0]).subarray(1, 3) };

function fixture({ pointerBytes, architecture }: { pointerBytes: 4 | 8, architecture: string }) {
  const native = observedNativeFixture({ pointerBytes });
  const { core, api, heap, strings, helpers, addFunction, remove } = native;
  const controller = new AbortController();
  const onProgress = vi.fn<AudioProgressCallback>();
  const mounted = vi.mocked(helpers.mountReadOnlyFile);
  mounted.mockImplementation((_core, path) => ({ path, remove }));
  const file = new File([new Uint8Array(512)], 'model.gguf');
  const readBlob = vi.fn(({ blob }: { blob: Blob }) => new ArrayBuffer(blob.size));
  const text = vi.fn(async () => 0);
  const stringOptions = new Map<number, string | undefined>();
  api.speech_request_set_string = vi.fn(async (_request, option, pointer) => {
    stringOptions.set(option, strings.get(pointer));
    return 0;
  });
  strings.set(900n, architecture);
  api.speech_model_info_architecture = vi.fn(async () => 900n);
  api.speech_model_info_task = vi.fn(async () => core.constant(architecture === 'semamba' ? 'SPEECH_TASK_ENHANCEMENT' : 'SPEECH_TASK_SYNTHESIS'));
  api.speech_model_info_sample_rate = vi.fn(async () => architecture === 'semamba' ? 0 : 24000);
  api.speech_request_set_text = text;
  api.speech_voice_add = vi.fn(async () => 0);
  api.speech_request_set_int = vi.fn(async () => 0);
  api.speech_request_set_float = vi.fn(async () => 0);
  api.speech_result_seed = vi.fn(async () => BigInt(Number.MAX_SAFE_INTEGER));
  api.speech_result_samples = vi.fn(async () => 4n);
  function render(): number {
    const progress = addFunction.mock.calls[0]![0], emit = addFunction.mock.calls[1]![0];
    const view = new Float32Array(heap.buffer, 16000, 2);
    progress(0.5, pointerBytes === 4 ? 0 : 0n);
    for (const pair of [[0.25, -1.25], [-0.5, 1.5]]) {
      view.set(pair);
      const result = pointerBytes === 4 ? emit(16000, 2, 0) : emit(16000n, 2n, 0n);
      if (result !== 0) {
        return core.constant('SPEECH_CANCELLED');
      }
    }
    view.fill(0);
    return 0;
  }
  api.speech_synthesize = vi.fn(async () => render());
  api.speech_enhance = vi.fn(async () => render());
  const run = ({ input }: { input: ProductionInput }) => runNativeAudio({ file, input, core, helpers, readBlob, onProgress, signal: controller.signal });
  return { ...native, onProgress, controller, file, mounted, readBlob, stringOptions, run };
}

it.each([4, 8] as const)('copies reused PCM before each callback returns on a %s-byte ABI and frees all request resources', async pointerBytes => {
  const { run, api, addFunction, removeFunction, remove, calls, onProgress, core, heap, stringOptions, strings } = fixture({ pointerBytes, architecture: 'qwen3-tts' });
  const output = await run({ input: qwen });
  expect(output).toEqual({ sampleRate: 24000, samples: new Float32Array([0.25, -1, -0.5, 1]), seed: Number.MAX_SAFE_INTEGER, reason: 'complete' });
  expect(output.samples.buffer).not.toBe(heap.buffer);
  expect(addFunction.mock.calls.map(call => call[1])).toEqual(pointerBytes === 4 ? ['idi', 'iiii'] : ['idj', 'ijjj']);
  expect(onProgress).toHaveBeenCalledWith({ value: { phase: 'computing', completed: 0.5, total: 1 } });
  expect(onProgress).toHaveBeenLastCalledWith({ value: { phase: 'computing', completed: 1, total: 1 } });
  expect(api.speech_request_set_int).toHaveBeenCalledWith(40n, core.constant('SPEECH_OPT_SEED'), BigInt(Number.MAX_SAFE_INTEGER));
  expect(stringOptions).toEqual(new Map([
    [core.constant('SPEECH_OPT_VOICE'), 'ono_anna'],
    [core.constant('SPEECH_OPT_LANGUAGE'), 'en'],
    [core.constant('SPEECH_OPT_INSTRUCTIONS'), 'Slowly'],
  ]));
  expect(strings.get(vi.mocked(api.speech_load_params_set_device!).mock.calls[0]![1])).toBe('gpu');
  expect(api.speech_enhance).not.toHaveBeenCalled();
  expect(api.speech_voice_add).not.toHaveBeenCalled();
  expect(calls.filter(name => name.startsWith('free_'))).toEqual(['free_request', 'free_info', 'free_model', 'free_params']);
  expect(removeFunction).toHaveBeenCalledTimes(2);
  expect(remove).toHaveBeenCalledOnce();
});

it('reports distinct bytes read through the range mount and keeps the mounted file alive through generation', async () => {
  const native = fixture({ pointerBytes: 4, architecture: 'qwen3-tts' });
  const load = native.api.speech_model_load!;
  native.api.speech_model_load = vi.fn(async (...args: Parameters<typeof load>) => {
    const [, , source, options] = native.mounted.mock.calls[0]!;
    expect(options?.maxChunkBytes).toBe(4 * 1024 * 1024);
    expect(source.read(new Uint8Array(24), 0)).toBe(24);
    expect(source.read(new Uint8Array(16), 8)).toBe(16);
    expect(source.read(new Uint8Array(48), 48)).toBe(48);
    return load(...args);
  });
  await native.run({ input: qwen });
  expect(native.onProgress).toHaveBeenCalledWith({ value: { phase: 'loading', completed: 72, total: native.file.size } });
  expect(native.readBlob).toHaveBeenCalledOnce();
  expect(native.remove).toHaveBeenCalledAfter(vi.mocked(native.api.speech_model_free!));
});

it('passes Irodori raw tags, caption and continuation without relabelling or extending the PCM view', async () => {
  const { run, core, api, stringOptions, strings, heap } = fixture({ pointerBytes: 4, architecture: 'irodori-tts' });
  const text = '[calm]A <whisper>whisper</whisper>.';
  await run({
    input: {
      kind: 'synthesis',
      modelId: 'v5',
      text,
      options: { kind: 'irodori-tts', instructions: 'Quiet', voice_caption: 'Deep' },
      continuation: { audio: recording, text: 'Earlier.' },
    },
  });
  expect(strings.get(vi.mocked(api.speech_request_set_text!).mock.calls[0]![1])).toBe(text);
  expect(stringOptions.get(core.constant('SPEECH_OPT_VOICE'))).toBe('none');
  expect(stringOptions.get(core.constant('SPEECH_OPT_VOICE_CAPTION'))).toBe('Deep');
  expect(stringOptions.get(core.constant('SPEECH_OPT_ORIGINAL_TEXT'))).toBe('Earlier.');
  expect(stringOptions.get(core.constant('SPEECH_OPT_INSTRUCTIONS'))).toBe('Quiet');
  const [, address, count, rate] = vi.mocked(api.speech_request_set_audio!).mock.calls[0]!;
  expect([count, rate]).toEqual([2n, 16000]);
  expect(new Float32Array(heap.buffer, Number(address), 2)).toEqual(recording.samples);
});

it('registers a reference as a WAVE file before creating the Irodori request', async () => {
  const { run, core, api, stringOptions, mounted, remove } = fixture({ pointerBytes: 4, architecture: 'irodori-tts' });
  await run({ input: { kind: 'synthesis', modelId: 'v4', text: 'Hello', options: { kind: 'irodori-tts' }, reference: recording } });
  const [, path, source] = mounted.mock.calls[1]!;
  expect(path).toBe('/reference.wav');
  const bytes = new Uint8Array(source.size);
  expect(source.read(bytes, 0)).toBe(source.size);
  expect(readMonoPcm16Wav({ buffer: bytes.buffer, maxSamples: recording.samples.length })).toEqual(recording);
  expect(api.speech_voice_add).toHaveBeenCalledBefore(vi.mocked(api.speech_request_new!));
  expect(stringOptions.get(core.constant('SPEECH_OPT_VOICE'))).toBe('reference');
  expect(api.speech_request_set_audio).not.toHaveBeenCalled();
  expect(remove).toHaveBeenCalledTimes(2);
});

it('uses a prepared Drama 3 voice file and preserves speaker indices in the raw text', async () => {
  const { run, api, strings, mounted } = fixture({ pointerBytes: 4, architecture: 'drama3' });
  const text = '<|speaker:0|>Hi!<|speaker:1|>[laughs]Hi!';
  const voiceFile = new Uint8Array([71, 71, 85, 70, 5, 6]);
  await run({ input: { kind: 'synthesis', modelId: 'drama', text, options: { kind: 'drama3' }, voiceFile } });
  const [, path, source] = mounted.mock.calls[1]!;
  expect(path).toBe('/reference.voice.gguf');
  const bytes = new Uint8Array(4);
  expect(source.read(bytes, 4)).toBe(2);
  expect(bytes).toEqual(new Uint8Array([5, 6, 0, 0]));
  expect(strings.get(vi.mocked(api.speech_request_set_text!).mock.calls[0]![1])).toBe(text);
});

it.each([undefined, 48000])('uses the actual output rate when RE-USE bandwidth extension is %s', async bwe => {
  const { run, api, core } = fixture({ pointerBytes: 4, architecture: 'semamba' });
  const output = await run({
    input: {
      kind: 'enhancement',
      modelId: 're-use',
      audio: recording,
      options: { kind: 're-use', bwe, chunkSizeInSeconds: 4, hopLengthPortion: 0.5 },
    },
  });
  expect(output.sampleRate).toBe(bwe ?? recording.sampleRate);
  expect(output.seed).toBeUndefined();
  expect(api.speech_request_set_audio).toHaveBeenCalledWith(40n, expect.any(BigInt), 2n, recording.sampleRate);
  expect(api.speech_request_set_float).toHaveBeenCalledWith(40n, core.constant('SPEECH_OPT_CHUNK_SIZE_IN_SECONDS'), 4);
  expect(api.speech_request_set_float).toHaveBeenCalledWith(40n, core.constant('SPEECH_OPT_HOP_LENGTH_PORTION'), 0.5);
  if (bwe === undefined) {
    expect(api.speech_request_set_int).not.toHaveBeenCalled();
  } else {
    expect(api.speech_request_set_int).toHaveBeenCalledWith(40n, core.constant('SPEECH_OPT_BWE'), BigInt(bwe));
  }
  expect(api.speech_synthesize).not.toHaveBeenCalled();
  expect(api.speech_enhance).toHaveBeenCalledOnce();
});

it('cancels a suspended request via the synchronous ABI leaf and never returns partial audio', async () => {
  const { run, api, core, addFunction, removeFunction, controller, sync } = fixture({ pointerBytes: 4, architecture: 'qwen3-tts' });
  api.speech_synthesize = vi.fn(async () => {
    controller.abort();
    expect(addFunction.mock.calls[0]![0](0.5, 0)).toBe(1);
    expect(addFunction.mock.calls[1]![0](16000, 2, 0)).toBe(1);
    return core.constant('SPEECH_CANCELLED');
  });
  await expect(run({ input: qwen })).rejects.toMatchObject({ name: 'AbortError' });
  expect(sync).toHaveBeenCalledWith({ name: 'speech_request_cancel', args: [40n] });
  expect(removeFunction).toHaveBeenCalledTimes(2);
  expect(api.speech_request_free).toHaveBeenCalledOnce();
  expect(api.speech_request_result).not.toHaveBeenCalled();
});

it('rejects incompatible inputs before loading weights and a mismatched architecture before making a request', async () => {
  const { run, api } = fixture({ pointerBytes: 4, architecture: 'drama3' });
  await expect(run({ input: { ...qwen, reference: recording } })).rejects.toThrow('built-in voice');
  await expect(run({ input: { ...qwen, options: { kind: 'irodori-tts', voice_caption: 'Quiet' }, reference: recording } })).rejects.toThrow('caption');
  expect(api.speech_model_load).not.toHaveBeenCalled();
  await expect(run({ input: qwen })).rejects.toThrow('architecture');
  expect(api.speech_model_free).toHaveBeenCalledOnce();
  expect(api.speech_request_new).not.toHaveBeenCalled();
});

it('keeps the native failure details and releases both files if voice registration fails', async () => {
  const { run, api, core, remove } = fixture({ pointerBytes: 4, architecture: 'irodori-tts' });
  const status = core.constant('SPEECH_ERROR_MODEL_FILE');
  api.speech_voice_add = vi.fn(async () => status);
  await expect(run({ input: { ...qwen, options: { kind: 'irodori-tts' }, reference: recording } })).rejects.toMatchObject({
    details: { code: 'runtime_failed', nativeStatus: status, message: 'native error', nativeInput: 'audio' },
  });
  expect(remove).toHaveBeenCalledTimes(2);
  expect(api.speech_model_free).toHaveBeenCalledOnce();
});

it.each([0, 1, maxAudioOutputSamples + 1])('stops at an invalid PCM callback of size %i without throwing across Wasm', async count => {
  const { run, api, core, addFunction, heap } = fixture({ pointerBytes: 4, architecture: 'qwen3-tts' });
  api.speech_synthesize = vi.fn(async () => {
    new Float32Array(heap.buffer, 16000, 1)[0] = NaN;
    expect(addFunction.mock.calls[1]![0](16000, count, 0)).toBe(1);
    return core.constant('SPEECH_CANCELLED');
  });
  await expect(run({ input: qwen })).rejects.toThrow(count === 1 ? 'non-finite' : 'sample limit');
  expect(api.speech_request_result).not.toHaveBeenCalled();
});

it('requires a complete callback stream and preserves model-limited stop results', async () => {
  const native = fixture({ pointerBytes: 4, architecture: 'qwen3-tts' });
  native.api.speech_result_stop = vi.fn(async () => native.core.constant('SPEECH_STOP_MODEL_LIMIT'));
  expect((await native.run({ input: qwen })).reason).toBe('model_limit');
  native.api.speech_result_samples = vi.fn(async () => 5n);
  await expect(native.run({ input: qwen })).rejects.toThrow('incomplete');
});
