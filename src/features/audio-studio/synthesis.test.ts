// @vitest-environment node
import { beforeEach, expect, it, vi } from 'vitest';
import type { AudioInference, AudioOutput, AudioProgressCallback } from '@/01-models/audio-inference';
import { decodeAudio } from './audio-io';
import { ensureStudioModel } from './models';
import { synthesize } from './synthesis';

vi.mock('./audio-io', () => ({ decodeAudio: vi.fn() }));
vi.mock('./models', () => ({ ensureStudioModel: vi.fn() }));

const audio = { sampleRate: 24000, samples: new Float32Array([0.25, -0.25]) };
const output: AudioOutput = { ...audio, seed: 100, reason: 'complete' };
const reference = new Blob(['reference']);
const voiceFile = new File([new Uint8Array([1, 2, 3])], 'prepared.voice.gguf');

function request({ remote }: { remote: boolean }) {
  const controller = new AbortController();
  const synthesizeSpeech = vi.fn<AudioInference['synthesizeSpeech']>().mockResolvedValue(output);
  const args: Parameters<typeof synthesize>[0] = {
    target: { inference: { synthesizeSpeech }, remote },
    modelId: 'user/voice',
    profile: 'qwen-instruct',
    language: 'en',
    voice: 'Ono Anna',
    instructions: 'Read slowly',
    voiceCaption: '',
    text: 'Hello!',
    reference: undefined,
    voiceFile: undefined,
    seed: ' 0 ',
    signal: controller.signal,
    onProgress: vi.fn<AudioProgressCallback>(),
  };
  return { controller, synthesizeSpeech, args };
}

beforeEach(() => {
  vi.resetAllMocks();
  vi.mocked(ensureStudioModel).mockResolvedValue(undefined);
  vi.mocked(decodeAudio).mockResolvedValue(audio);
});

it('prepares the requested local model before inference and preserves a zero seed', async () => {
  const { args, synthesizeSpeech } = request({ remote: false });
  const { signal, onProgress, modelId } = args;
  const result = await synthesize(args);
  expect(ensureStudioModel).toHaveBeenCalledWith({ modelId, signal, onProgress });
  expect(ensureStudioModel).toHaveBeenCalledBefore(synthesizeSpeech);
  expect(synthesizeSpeech).toHaveBeenCalledWith({
    signal,
    onProgress,
    input: {
      kind: 'synthesis',
      modelId,
      text: 'Hello!',
      options: { kind: 'qwen3-tts-custom-voice', language: 'en', voice: 'ono_anna', instructions: 'Read slowly', seed: 0 },
    },
  });
  expect(result).toEqual(output);
});

it('leaves acquisition to the remote provider and does not retry locally if it disconnects', async () => {
  const { args, synthesizeSpeech } = request({ remote: true });
  synthesizeSpeech.mockRejectedValueOnce(new Error('Disconnected'));
  await expect(synthesize({ ...args, profile: 'qwen', voice: 'Uncle Fu', language: '', seed: '' })).rejects.toThrow('Disconnected');
  expect(ensureStudioModel).not.toHaveBeenCalled();
  expect(synthesizeSpeech).toHaveBeenCalledOnce();
  const options = synthesizeSpeech.mock.calls[0]?.[0].input.options;
  expect(options).toEqual({ kind: 'qwen3-tts-custom-voice', voice: 'uncle_fu' });
});

it.each(['1.2', '-1', '1e2', '0x123', '9007199254740992'])('rejects invalid seed %s before requesting model bytes', async seed => {
  const { args, synthesizeSpeech } = request({ remote: false });
  await expect(synthesize({ ...args, seed })).rejects.toThrow();
  expect(ensureStudioModel).not.toHaveBeenCalled();
  expect(synthesizeSpeech).not.toHaveBeenCalled();
});

it('preserves inline Irodori tags separately from the spoken style and voice caption', async () => {
  const { args, synthesizeSpeech } = request({ remote: true });
  const text = `\
[calm]A quiet night.[pause]
<whisper>Someone is here.</whisper>`;
  await synthesize({ ...args, profile: 'irodori-v5', text, voiceCaption: 'A warm voice', seed: String(Number.MAX_SAFE_INTEGER) });
  const input = synthesizeSpeech.mock.calls[0]?.[0].input;
  expect(input?.text).toBe(text);
  expect(input?.options).toEqual({
    kind: 'irodori-tts',
    instructions: 'Read slowly',
    voice_caption: 'A warm voice',
    seed: Number.MAX_SAFE_INTEGER,
  });
  expect(ensureStudioModel).not.toHaveBeenCalled();
});

it.each(['irodori-v4', 'irodori-v5-mf'] as const)('uses the recording without a voice caption for %s', async profile => {
  const { args, synthesizeSpeech } = request({ remote: false });
  await synthesize({ ...args, profile, reference });
  expect(decodeAudio).toHaveBeenCalledWith({ file: reference, signal: args.signal });
  const input = synthesizeSpeech.mock.calls[0]?.[0].input;
  expect(input?.reference).toEqual(audio);
  expect(input?.options).toEqual({ kind: 'irodori-tts', instructions: 'Read slowly', seed: 0 });
});

it('sends Drama 3 speaker cues and a prepared voice file without decoding it as a recording', async () => {
  const { args, synthesizeSpeech } = request({ remote: true });
  const text = `\
<|speaker:0|> Hello.
<|speaker:1|> [laughs] Hi!`;
  await synthesize({ ...args, profile: 'drama3', voiceFile, text });
  expect(decodeAudio).not.toHaveBeenCalled();
  expect(ensureStudioModel).not.toHaveBeenCalled();
  expect(synthesizeSpeech.mock.calls[0]?.[0].input).toEqual({
    modelId: args.modelId,
    kind: 'synthesis',
    text,
    options: { kind: 'drama3', seed: 0 },
    voiceFile: new Uint8Array([1, 2, 3]),
  });
});

it('rejects conflicting voice sources before reading audio, acquiring models or starting inference', async () => {
  const { args, synthesizeSpeech } = request({ remote: false });
  await expect(synthesize({ ...args, profile: 'drama3', reference })).rejects.toThrow();
  await expect(synthesize({ ...args, profile: 'qwen', voiceFile })).rejects.toThrow();
  await expect(synthesize({ ...args, profile: 'irodori-v5', voiceFile, reference })).rejects.toThrow();
  await expect(synthesize({ ...args, profile: 'irodori-v5', voiceCaption: 'Deep', reference })).rejects.toThrow();
  await expect(synthesize({ ...args, profile: 'irodori-v5', voiceCaption: 'Deep', voiceFile })).rejects.toThrow();
  expect(decodeAudio).not.toHaveBeenCalled();
  expect(ensureStudioModel).not.toHaveBeenCalled();
  expect(synthesizeSpeech).not.toHaveBeenCalled();
});

it('does not enter inference if cancellation wins a race with model acquisition', async () => {
  const { args, controller, synthesizeSpeech } = request({ remote: false });
  vi.mocked(ensureStudioModel).mockImplementationOnce(async () => controller.abort());
  await expect(synthesize(args)).rejects.toMatchObject({ name: 'AbortError' });
  expect(synthesizeSpeech).not.toHaveBeenCalled();
});

it('discards the result of a remote call that completed after cancellation', async () => {
  const { args, controller, synthesizeSpeech } = request({ remote: true });
  synthesizeSpeech.mockImplementationOnce(async () => {
    controller.abort();
    return output;
  });
  await expect(synthesize(args)).rejects.toMatchObject({ name: 'AbortError' });
  expect(ensureStudioModel).not.toHaveBeenCalled();
});
