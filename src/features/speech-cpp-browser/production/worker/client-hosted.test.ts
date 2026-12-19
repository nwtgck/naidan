import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { runProductionAudio } from '@/features/speech-cpp-browser/production/client';
import { runProductionWorker as runStandalone } from './client-standalone';
import type { ProductionWorker } from './types';

const remote = vi.hoisted(() => ({ run: vi.fn<ProductionWorker['run']>(), release: vi.fn(), notify: vi.fn() }));
vi.mock('virtual:speech-cpp-browser/config', () => ({
  default: { kind: 'available', artifact: { profile: 'webgpu-wasm32-jspi' } },
}));
vi.mock('@/utils/worker-transport', async importOriginal => ({
  ...await importOriginal<typeof import('@/utils/worker-transport')>(),
  wrapWorkerRemote: () => remote,
  releaseWorkerRemote: remote.release,
  postWorkerNotification: remote.notify,
}));

const workers: WorkerDouble[] = [];
class WorkerDouble extends EventTarget {
  terminate = vi.fn();

  constructor() {
    super();
    workers.push(this);
  }
}

function requestFixture() {
  const controller = new AbortController();
  const request = {
    file: new File(['model'], 'voice.gguf'),
    signal: controller.signal,
    input: { kind: 'synthesis', modelId: 'voice', text: 'Hello', options: { kind: 'drama3' } },
    onProgress: vi.fn(),
  } satisfies Parameters<typeof runProductionAudio>[0];
  return { request, controller };
}

beforeEach(() => {
  workers.length = 0;
  remote.run.mockReset();
  remote.release.mockClear();
  remote.notify.mockClear();
  vi.stubGlobal('Worker', WorkerDouble);
  vi.stubGlobal('navigator', { gpu: {} });
  vi.stubGlobal('WebAssembly', { Suspending: class {}, promising() {} });
});

afterEach(() => {
  vi.unstubAllGlobals();
});

it('forwards validated progress only during the request and releases the dedicated Worker after success', async () => {
  const { request } = requestFixture();
  const output = { samples: new Float32Array([0.5]), sampleRate: 24000, reason: 'complete' } as const;
  remote.run.mockResolvedValueOnce({ kind: 'completed', output });
  const pending = runProductionAudio(request);
  const worker = workers[0]!;
  const progress = { phase: 'computing', completed: 0.5, total: 1 };
  const notify = ({ value }: { value: unknown }) => worker.dispatchEvent(new MessageEvent('message', { data: { type: 'naidan_speech_production_progress_v1', progress: value } }));
  notify({ value: { ...progress, completed: -1 } });
  notify({ value: progress });
  await expect(pending).resolves.toEqual(output);
  notify({ value: progress });
  expect(remote.run).toHaveBeenCalledWith(expect.objectContaining({ file: request.file, input: request.input }));
  expect(request.onProgress).toHaveBeenCalledExactlyOnceWith({ value: progress });
  expect(worker.terminate).toHaveBeenCalledOnce();
  expect(remote.release).toHaveBeenCalledOnce();
});

it('does not detach caller-owned enhancement samples and rejects malformed output', async () => {
  const { request } = requestFixture();
  const samples = new Float32Array([0.75]);
  const input = { kind: 'enhancement', modelId: 'enhancer', audio: { sampleRate: 24000, samples }, options: { kind: 're-use' } } as const;
  remote.run.mockResolvedValueOnce({ kind: 'completed', output: { samples: new Float32Array(), sampleRate: 24000, reason: 'complete' } });
  await expect(runProductionAudio({ ...request, input })).rejects.toThrow();
  expect(remote.run).toHaveBeenCalledWith(expect.objectContaining({ input }));
  expect(samples[0]).toBe(0.75);
  expect(workers[0]!.terminate).toHaveBeenCalledOnce();
});

it('propagates speech failure details across the Worker boundary', async () => {
  const { request } = requestFixture();
  const failure = { code: 'invalid_model', message: 'Cannot load the model', nativeStatus: 9, nativeInput: 'voice' } as const;
  remote.run.mockResolvedValueOnce({ kind: 'failed', failure });
  await expect(runProductionAudio(request)).rejects.toMatchObject({ details: failure });
  expect(workers[0]!.terminate).toHaveBeenCalledOnce();
});

it('interrupts blocked native calls and does not spawn Workers for cancelled or invalid requests', async () => {
  const { request, controller } = requestFixture();
  await expect(runProductionAudio({ ...request, input: { ...request.input, text: '' } })).rejects.toThrow();
  expect(workers).toHaveLength(0);
  remote.run.mockReturnValueOnce(new Promise(() => {}));
  const pending = runProductionAudio(request);
  controller.abort(new Error('cancelled'));
  await expect(pending).rejects.toThrow('cancelled');
  expect(remote.notify).toHaveBeenCalledOnce();
  expect(workers[0]!.terminate).toHaveBeenCalledOnce();
  await expect(runProductionAudio(request)).rejects.toThrow('cancelled');
  expect(workers).toHaveLength(1);
});

it.each(['error', 'messageerror'])('rejects and releases the Worker when it reports %s', async event => {
  const { request } = requestFixture();
  remote.run.mockReturnValueOnce(new Promise(() => {}));
  const pending = runProductionAudio(request);
  workers[0]!.dispatchEvent(new Event(event));
  await expect(pending).rejects.toMatchObject({ details: { code: 'runtime_failed' } });
  expect(workers[0]!.terminate).toHaveBeenCalledOnce();
});

it('keeps standalone and unsupported hosted environments Worker-free', async () => {
  const { request } = requestFixture();
  await expect(runStandalone(request)).rejects.toMatchObject({ details: { code: 'unavailable' } });
  vi.stubGlobal('navigator', {});
  await expect(runProductionAudio(request)).rejects.toMatchObject({ details: { code: 'unavailable' } });
  expect(workers).toHaveLength(0);
});
