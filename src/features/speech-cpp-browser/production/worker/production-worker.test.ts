import { beforeEach, expect, it, vi } from 'vitest';
import type { AudioProgressCallback, AudioOutput } from '@/01-models/audio-inference';
import type { SpeechLoadProgress } from '@/features/speech-cpp-browser/types';
import { SpeechRuntimeError } from '@/features/speech-cpp-browser/types';
import { createProductionWorker } from './production-worker';
import type { ProductionWorker } from './types';

const fixture = vi.hoisted(() => ({
  load: vi.fn(),
  readBlob: vi.fn(),
  run: vi.fn(),
  transfer: vi.fn(({ value }: { value: object }) => value),
}));
vi.mock('@/features/speech-cpp-browser/worker/core-loader', () => ({ loadSpeechCore: fixture.load }));
vi.mock('@/features/speech-cpp-browser/worker/model-file', () => ({ createSpeechBlobReader: () => fixture.readBlob }));
vi.mock('@/utils/worker-transport', () => ({ workerTransfer: fixture.transfer }));
vi.mock('./native', () => ({ runNativeAudio: fixture.run }));

function requestFixture() {
  const controller = new AbortController();
  const onProgress = vi.fn<AudioProgressCallback>();
  const api = createProductionWorker({ signal: controller.signal, onProgress });
  const request = {
    file: new File(['model'], 'voice.gguf'),
    baseUrl: 'https://localhost/',
    artifact: {
      profile: 'webgpu-wasm32-jspi',
      modulePath: 'core.mjs',
      wasmPath: 'core.wasm.gz',
      helpersPath: 'helpers.js',
      wasmSha256: 'b'.repeat(64),
      schemaSha256: 'a'.repeat(64),
      wasmBytes: 20,
    },
    input: { kind: 'synthesis', modelId: 'voice', text: 'Hello', options: { kind: 'drama3' } },
  } satisfies Parameters<ProductionWorker['run']>[0];
  return { api, request, controller, onProgress };
}

beforeEach(() => {
  fixture.load.mockReset().mockResolvedValue({ core: {}, helpers: {} });
  fixture.run.mockReset();
  fixture.transfer.mockClear();
});

it('combines runtime and model byte progress, passes the chunk reader and transfers the returned PCM buffer', async () => {
  const { api, request, controller, onProgress } = requestFixture();
  const output: AudioOutput = { samples: new Float32Array([0.25]), sampleRate: 24000, reason: 'complete' };
  fixture.load.mockImplementationOnce(async ({ onProgress }: { onProgress: ({ progress }: { progress: SpeechLoadProgress }) => void }) => {
    onProgress({ progress: { stage: 'loading_runtime', fetchedBytes: 12, decompressedBytes: 20, totalDecompressedBytes: 20 } });
    return { core: {}, helpers: {} };
  });
  fixture.run.mockImplementationOnce(async ({ onProgress }: { onProgress: AudioProgressCallback }) => {
    onProgress({ value: { phase: 'loading', completed: 5, total: 5 } });
    onProgress({ value: { phase: 'computing', completed: 0.5, total: 1 } });
    return output;
  });
  const result = await api.run(request);
  expect(result).toEqual({ kind: 'completed', output });
  expect(fixture.run).toHaveBeenCalledExactlyOnceWith(expect.objectContaining({
    file: request.file,
    input: request.input,
    signal: controller.signal,
    readBlob: fixture.readBlob,
  }));
  expect(onProgress.mock.calls.map(([{ value }]) => value)).toEqual([
    { phase: 'loading', completed: 0, total: 25 },
    { phase: 'loading', completed: 20, total: 25 },
    { phase: 'loading', completed: 25, total: 25 },
    { phase: 'computing', completed: 0.5, total: 1 },
  ]);
  expect(fixture.transfer).toHaveBeenCalledExactlyOnceWith({ value: result, transferables: [output.samples.buffer] });
  await expect(api.run(request)).resolves.toMatchObject({ kind: 'failed', failure: { code: 'invalid_state' } });
  expect(fixture.load).toHaveBeenCalledOnce();
});

it('rejects invalid requests before loading the runtime', async () => {
  const { api, request } = requestFixture();
  await expect(api.run({ ...request, input: { ...request.input, text: '' } })).resolves.toMatchObject({ kind: 'failed' });
  expect(fixture.load).not.toHaveBeenCalled();
  expect(fixture.run).not.toHaveBeenCalled();
});

it('does not start inference if cancelled while loading the runtime', async () => {
  const { api, request, controller } = requestFixture();
  const pending = api.run(request);
  controller.abort();
  await expect(pending).resolves.toMatchObject({ kind: 'failed' });
  expect(fixture.load).toHaveBeenCalledOnce();
  expect(fixture.run).not.toHaveBeenCalled();
});

it('reports native failures for enhancement without transferring a partial output', async () => {
  const { api, request } = requestFixture();
  const failure = { code: 'invalid_audio', message: 'Cannot decode input', nativeStatus: 5, nativeInput: 'audio' } as const;
  fixture.run.mockRejectedValueOnce(new SpeechRuntimeError({ details: failure }));
  const input = { kind: 'enhancement', modelId: 'enhancer', audio: { samples: new Float32Array([0.5]), sampleRate: 24000 }, options: { kind: 're-use' } } as const;
  await expect(api.run({ ...request, input })).resolves.toEqual({ kind: 'failed', failure });
  expect(fixture.transfer).not.toHaveBeenCalled();
});
