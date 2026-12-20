// @vitest-environment node
import { beforeEach, expect, it, vi } from 'vitest';
import { effectScope, shallowRef } from 'vue';
import type { SpeechSynthesisModel, SynthesisInput } from '@/01-models/audio-inference';
import {
  boolMetadata, concatenateGguf, ggufFixture, ggufInteger, ggufString, textMetadata, type MetadataFixtureEntry,
} from '@/features/audio-generation/test-utils/gguf.test-support';
import { readGgufMetadata, readGgufMetadataWithStringArrays } from '@/utils/gguf-metadata';
import { audioInventory, openProductionModel } from './inventory';
import { useSpeechProfile } from './speech-profile';

const files = new Map<string, File>();
const { capture, list } = vi.hoisted(() => ({ capture: vi.fn(), list: vi.fn() }));
vi.mock('@/features/llama-cpp-browser/model-files', () => ({
  llamaCppBrowserModelFiles: { listModelEntries: list, inspectModelFiles: capture },
}));
vi.mock('./models', () => ({
  localModels: { has: () => true },
  modelFor: () => ({ speech: 'qwen' }),
}));

beforeEach(() => {
  files.clear();
  list.mockReset().mockImplementation(async () => Array.from(files.keys(), modelId => ({ modelId })));
  capture.mockReset().mockImplementation(async ({ modelId }: { modelId: string }) => {
    const file = files.get(modelId);
    if (file === undefined) {
      throw new Error('Missing file');
    }
    const primaryFile = { relativePath: file.name, file };
    return { modelId, location: { kind: 'temp', rootPath: 'fixture' }, directory: { primaryFile, files: [primaryFile] } };
  });
});

function strings({ key, values }: { key: string, values: string[] }): MetadataFixtureEntry {
  return {
    key,
    type: 9,
    value: concatenateGguf({
      parts: [ggufInteger({ value: 8, bytes: 4 }), ggufInteger({ value: values.length, bytes: 8 }), ...values.map(value => ggufString({ value }))],
    }),
  };
}

function numberMetadata({ key, value }: { key: string, value: number }): MetadataFixtureEntry {
  return { key, type: 4, value: ggufInteger({ value, bytes: 4 }) };
}

async function register({ id, architecture, task = 'synthesis', layout = 1, extra = [] }: {
  id: string, architecture: string, task?: string, layout?: number, extra?: MetadataFixtureEntry[],
}) {
  const data = ggufFixture({
    entries: [
      textMetadata({ key: 'general.architecture', value: architecture }),
      textMetadata({ key: 'speech.task', value: task }),
      textMetadata({ key: 'speech.requires', value: '0.11.0' }),
      numberMetadata({ key: 'speech.layout', value: layout }),
      ...task === 'enhancement' ? [] : [numberMetadata({ key: 'speech.sample_rate', value: 24000 })],
      strings({ key: 'general.languages', values: ['en', 'ja'] }),
      ...extra,
    ],
  });
  const file = new File([await data.arrayBuffer()], 'model.gguf');
  files.set(id, file);
  return file;
}

async function qwen({ size }: { size: string }) {
  return register({
    id: 'registered',
    architecture: 'qwen3-tts',
    extra: [
      textMetadata({ key: 'general.size_label', value: size }),
      textMetadata({ key: 'general.finetune', value: 'CustomVoice' }),
      strings({ key: 'speech.voices', values: ['aiden', 'ono_anna'] }),
    ],
  });
}

const signal = new AbortController().signal;
const audio = { sampleRate: 24000, samples: new Float32Array([0.1]) };
const qwenInput: SynthesisInput = {
  kind: 'synthesis',
  modelId: 'registered',
  text: 'Hello',
  options: { kind: 'qwen3-tts-custom-voice', voice: 'aiden', instructions: 'Calm' },
};

it('discovers only complete registered models, using speech headers rather than filenames', async () => {
  await qwen({ size: '1.7B' });
  await register({ id: 'broken-layout', architecture: 'drama3', layout: 2 });
  await register({ id: 'split', architecture: 'drama3', extra: [numberMetadata({ key: 'split.count', value: 2 })] });
  await register({ id: 'other', architecture: 'llama' });
  await register({ id: 'missing-voices', architecture: 'qwen3-tts' });
  files.set('corrupt', new File(['truncated'], 'qwen3-tts.gguf'));
  await register({ id: 'drama', architecture: 'drama3' });
  await register({ id: 'asr', architecture: 'qwen3-asr', task: 'recognition' });
  await register({ id: 'fast', architecture: 'fastconformer', task: 'recognition' });
  await register({ id: 'dialogue', architecture: 'haru', task: 'dialogue', extra: [numberMetadata({ key: 'haru.frame_samples', value: 3200 })] });
  const file = await register({ id: 'enhance', architecture: 'semamba', task: 'enhancement' });
  expect(await audioInventory.listSpeechSynthesisModels({ signal })).toMatchObject([
    { modelId: 'registered', voices: ['aiden', 'ono_anna'], languages: ['en', 'ja'], instructions: true, reference: 'unsupported' },
    { modelId: 'drama', notation: 'cues', voiceFile: true, instructions: false },
  ]);
  expect(await audioInventory.listSpeechRecognitionModels({ signal })).toMatchObject([
    { modelId: 'asr', languages: ['en', 'ja'], languageSelection: true, streaming: false, timestamps: false, maxSeconds: 180 },
    { modelId: 'fast', languages: ['en', 'ja'], languageSelection: false },
  ]);
  expect(await audioInventory.listSpeechDialogueModels({ signal })).toMatchObject([{ modelId: 'dialogue', kind: 'haru', maxSeconds: 3600 }]);
  expect(await audioInventory.listAudioEnhancementModels({ signal })).toEqual([{ modelId: 'enhance', kind: 're-use' }]);
  const input = { kind: 'enhancement', modelId: 'enhance', options: { kind: 're-use' }, audio } as const;
  expect(await openProductionModel({ input, signal })).toBe(file);
  await expect(openProductionModel({ input: { ...input, modelId: 'drama' }, signal })).rejects.toThrow();
});

it('does not resolve arbitrary IDs and revalidates the selected file after discovery', async () => {
  await expect(openProductionModel({ input: qwenInput, signal })).rejects.toThrow();
  expect(capture).not.toHaveBeenCalled();
  const file = await qwen({ size: '1.7B' });
  expect(await openProductionModel({ input: qwenInput, signal })).toBe(file);
  await qwen({ size: '0.6B' });
  await expect(openProductionModel({ input: qwenInput, signal })).rejects.toThrow();
  for (const options of [{ voice: 'unavailable' }, { voice: 'aiden', language: 'unknown' }]) {
    await expect(openProductionModel({ input: { ...qwenInput, options: { kind: 'qwen3-tts-custom-voice', ...options } }, signal })).rejects.toThrow();
  }
  await register({ id: 'registered', architecture: 'drama3' });
  await expect(openProductionModel({ input: qwenInput, signal })).rejects.toThrow();
  const drama = { ...qwenInput, options: { kind: 'drama3' } } as const;
  await expect(openProductionModel({ input: { ...drama, reference: audio }, signal })).rejects.toThrow();
  capture.mockResolvedValueOnce({ modelId: 'registered', directory: { files: [{ file }, { file }] } });
  await expect(openProductionModel({ input: drama, signal })).rejects.toThrow();
});

it('distinguishes voice caption, style, reference and continuation by the Irodori encoders', async () => {
  const extra = [
    textMetadata({ key: 'irodori-tts.text.normalizer', value: 'v5' }),
    boolMetadata({ key: 'irodori-tts.text.tags', value: true }),
    boolMetadata({ key: 'irodori-tts.duration.null_speaker', value: true }),
    boolMetadata({ key: 'irodori-tts.style_condition', value: true }),
    boolMetadata({ key: 'irodori-tts.prefix_condition', value: true }),
  ];
  const file = await register({ id: 'v5', architecture: 'irodori-tts', layout: 4, extra: [...extra, boolMetadata({ key: 'irodori-tts.caption_condition', value: true })] });
  await register({ id: 'mf', architecture: 'irodori-tts', layout: 5, extra: [...extra, boolMetadata({ key: 'irodori-tts.caption_condition', value: false })] });
  await register({ id: 'v4', architecture: 'irodori-tts' });
  expect(await audioInventory.listSpeechSynthesisModels({ signal })).toMatchObject([
    { modelId: 'v5', voiceCaption: true, notation: 'tags', instructions: true, continuation: true, reference: 'optional' },
    { modelId: 'mf', voiceCaption: false, notation: 'tags', instructions: true, continuation: true },
    { modelId: 'v4', voiceCaption: false, notation: 'emoji', instructions: false, continuation: false, reference: 'required' },
  ]);
  const input: SynthesisInput = { kind: 'synthesis', modelId: 'v5', options: { kind: 'irodori-tts', voice_caption: 'Quiet' }, text: 'Hello', continuation: { text: 'Earlier', audio } };
  expect(await openProductionModel({ input, signal })).toBe(file);
  await expect(openProductionModel({ input: { ...input, modelId: 'mf' }, signal })).rejects.toThrow();
  await expect(openProductionModel({ input: { ...input, reference: audio }, signal })).rejects.toThrow();
  await expect(openProductionModel({ input: { ...input, voiceFile: new Uint8Array([1]) }, signal })).rejects.toThrow();
  const voice: SynthesisInput = { ...input, options: { kind: 'irodori-tts' }, reference: audio };
  expect(await openProductionModel({ input: voice, signal })).toBe(file);
  await expect(openProductionModel({ input: { ...voice, voiceFile: new Uint8Array([1]) }, signal })).rejects.toThrow();
  await expect(openProductionModel({ input: { ...voice, modelId: 'v4' }, signal })).rejects.toThrow();
});

it('propagates cancellation even when an individual model disappears during enumeration', async () => {
  await qwen({ size: '1.7B' });
  const controller = new AbortController();
  capture.mockImplementationOnce(() => {
    controller.abort();
    throw new Error('File removed');
  });
  await expect(audioInventory.listSpeechSynthesisModels({ signal: controller.signal })).rejects.toMatchObject({ name: 'AbortError' });
});

it('retains only explicitly requested small string arrays and keeps scalar callers unchanged', async () => {
  const file = ggufFixture({
    entries: [
      strings({ key: 'tokenizer', values: Array.from({ length: 257 }, () => 'word') }),
      strings({ key: 'labels', values: ['first', 'second'] }),
    ],
  });
  const args = { file, keys: [], signal, maxStringBytes: 256, validation: 'complete' } as const;
  const result = await readGgufMetadataWithStringArrays({ ...args, stringArrayKeys: ['labels'] });
  expect([...result.stringArrays]).toEqual([['labels', ['first', 'second']]]);
  await expect(readGgufMetadataWithStringArrays({ ...args, stringArrayKeys: ['tokenizer'] })).rejects.toThrow();
  expect(await readGgufMetadata({ ...args, keys: ['labels'], validation: undefined })).toEqual(new Map());
  await expect(readGgufMetadata({ ...args, keys: ['labels'] })).rejects.toThrow();
});

it('uses advertised remote capabilities without inspecting a same-named local file', () => {
  const remote = shallowRef<SpeechSynthesisModel[]>([]);
  const scope = effectScope();
  using cleanup = {
    scope,
    [Symbol.dispose]() {
      scope.stop();
    },
  };
  const profile = cleanup.scope.run(() => useSpeechProfile({ getId: () => 'registered', getRemote: () => remote.value }));
  expect(profile?.value.profile).toBe('unknown');
  remote.value = [{
    modelId: 'registered',
    kind: 'irodori-tts',
    languages: ['ja'],
    voices: [],
    notation: 'tags',
    instructions: true,
    voiceCaption: false,
    reference: 'optional',
    voiceFile: true,
    continuation: true,
  }];
  expect(profile?.value).toMatchObject({ profile: 'irodori-v5-mf', notation: 'tags', instructions: true, caption: false });
  expect(capture).not.toHaveBeenCalled();
});
