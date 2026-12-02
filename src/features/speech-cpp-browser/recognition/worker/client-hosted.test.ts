import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import type { SpeechRecognitionWorker } from './protocol';
import { createSpeechRecognitionClient } from './client-hosted';
import { recognitionInfo } from '@/features/speech-cpp-browser/recognition/recognition.test-support';
import { createSpeechRecognitionController } from '@/features/speech-cpp-browser/recognition/controller';
import { setBrowserInferenceWorkerPreferences } from '@/logic/browser-inference-worker-config';
import { speechCppBrowserResources } from '@/features/speech-cpp-browser/resources';
import type { SharedRecognitionWorker } from '@/features/speech-cpp-browser/worker/shared-protocol';
import { SharedWorkerConnectionError } from '@/utils/shared-worker-connection';

const selectedProfile = vi.hoisted(() => ({ value: 'webgpu-wasm64-jspi' }));
const transport = vi.hoisted(() => ({ remotes: [] as SpeechRecognitionWorker[], post: vi.fn(), transfers: vi.fn() }));
const attachShared = vi.hoisted(() => vi.fn());
vi.mock('@/utils/shared-worker-connection', async importOriginal => ({
  ...await importOriginal<typeof import('@/utils/shared-worker-connection')>(),
  openSharedWorkerConnection: attachShared,
}));
vi.mock('virtual:speech-cpp-browser/config', () => ({
  default: {
    kind: 'available',
    artifact: {
      get profile() {
        return selectedProfile.value;
      },
    },
  },
}));
vi.mock('@/utils/worker-transport', async importOriginal => ({
  subscribeWorkerNotifications: (await importOriginal<typeof import('@/utils/worker-transport')>()).subscribeWorkerNotifications,
  wrapWorkerRemote: () => transport.remotes.shift()!,
  releaseWorkerRemote: () => undefined,
  postWorkerNotification: transport.post,
  workerTransfer: ({ value, transferables }: { value: object, transferables: Transferable[] }) => {
    transport.transfers({ value, transferables });
    return structuredClone(value, { transfer: transferables });
  },
}));
const workers: WorkerDouble[] = [];
class WorkerDouble extends EventTarget {
  terminate = vi.fn();

  constructor() {
    super();
    workers.push(this);
  }
}

function remoteFixture(): SpeechRecognitionWorker {
  return { loadModel: vi.fn<SpeechRecognitionWorker['loadModel']>(async () => ({ kind: 'loaded', model: recognitionInfo })), transcribe: vi.fn<SpeechRecognitionWorker['transcribe']>(async () => ({ kind: 'recognized', result: { text: 'こんにちは', languages: ['ja'], status: 'complete' } })), releaseModel: vi.fn(async () => {}) };
}

function clientFixture() {
  const client = createSpeechRecognitionClient({ observers: { onState() {} } });
  return {
    client,
    async [Symbol.asyncDispose]() {
      await client.dispose();
    },
  };
}

beforeEach(() => {
  selectedProfile.value = 'webgpu-wasm64-jspi';
  workers.length = 0;
  transport.remotes.length = 0;
  transport.post.mockClear();
  transport.transfers.mockClear();
  attachShared.mockReset();
  vi.stubGlobal('Worker', WorkerDouble);
  vi.stubGlobal('navigator', { gpu: {} });
  vi.stubGlobal('WebAssembly', { validate: () => true, Suspending: class {}, promising() {} });
});

afterEach(() => {
  vi.unstubAllGlobals();
  vi.useRealTimers();
});

it('stops an active recognition Worker and reloads its selected model only on next use', async () => {
  const first = remoteFixture();
  const second = remoteFixture();
  const loading = Promise.withResolvers<Awaited<ReturnType<SpeechRecognitionWorker['loadModel']>>>();
  const running = Promise.withResolvers<Awaited<ReturnType<SpeechRecognitionWorker['transcribe']>>>();
  vi.mocked(first.loadModel).mockReturnValueOnce(loading.promise);
  vi.mocked(first.transcribe).mockReturnValueOnce(running.promise);
  vi.mocked(first.releaseModel).mockImplementationOnce(async () => {
    running.resolve({ kind: 'recognized', result: { text: '', languages: [], status: 'cancelled' } });
  });
  transport.remotes.push(first, second);
  await using fixture = clientFixture();
  const file = new File(['asr'], 'model.gguf');
  const opening = fixture.client.loadModel({ file });
  let loadingResourceId: string | undefined;
  try {
    await vi.waitFor(() => expect(first.loadModel).toHaveBeenCalledOnce());
    const models = speechCppBrowserResources.getModelActivity?.()?.loadingModels;
    expect(models).toMatchObject([{ role: 'speech_recognition' }]);
    loadingResourceId = models?.[0]?.resourceId;
  } finally {
    loading.resolve({ kind: 'loaded', model: recognitionInfo });
    await opening;
  }
  expect(speechCppBrowserResources.getStatus()).toBe('resident');
  expect(speechCppBrowserResources.getLoadedModels?.()).toMatchObject({ loadedModelCount: 1, models: [{ role: 'speech_recognition' }] });
  const loaded = speechCppBrowserResources.getLoadedModels?.()?.models?.[0];
  if (loaded === undefined) {
    throw new Error('Recognition did not list its loaded model');
  }
  expect(loaded.resourceId).toBe(loadingResourceId);
  expect(speechCppBrowserResources.getModelActivity?.()?.loadingModels).toEqual([]);

  const pending = fixture.client.transcribe({ samples: new Float32Array([0]), sampleRate: 16000, language: undefined });
  expect(speechCppBrowserResources.getStatus()).toBe('busy');
  expect(speechCppBrowserResources.getModelActivity?.()?.runningResourceIds).toEqual([loaded.resourceId]);
  await expect(speechCppBrowserResources.releaseModel?.({ resourceId: loaded.resourceId })).resolves.toBe('released');
  await expect(pending).resolves.toMatchObject({ status: 'cancelled' });
  expect(first.releaseModel).toHaveBeenCalledOnce();
  expect(workers[0]?.terminate).toHaveBeenCalledOnce();
  expect(workers).toHaveLength(1);
  expect(speechCppBrowserResources.getStatus()).toBe('idle');
  expect(speechCppBrowserResources.getLoadedModels?.()).toEqual({ loadedModelCount: 0, models: [] });
  expect(speechCppBrowserResources.getModelActivity?.()?.runningResourceIds).toEqual([]);
  expect(fixture.client.getState().phase).toBe('ready');

  await expect(fixture.client.transcribe({ samples: new Float32Array([0]), sampleRate: 16000, language: undefined })).resolves.toMatchObject({ status: 'complete' });
  expect(second.loadModel).toHaveBeenCalledWith(expect.objectContaining({ file }));
  expect(speechCppBrowserResources.getLoadedModels?.()).toMatchObject({ loadedModelCount: 1 });
  await expect(speechCppBrowserResources.releaseModel?.({ resourceId: loaded.resourceId })).resolves.toBe('idle');
  expect(second.releaseModel).not.toHaveBeenCalled();
  expect(workers).toHaveLength(2);
});

it('does not stop a Dedicated replacement requested before release of its previous model', async () => {
  const first = remoteFixture();
  const second = remoteFixture();
  const closing = Promise.withResolvers<void>();
  vi.mocked(first.releaseModel).mockReturnValueOnce(closing.promise);
  transport.remotes.push(first, second);
  await using fixture = clientFixture();
  await fixture.client.loadModel({ file: new File(['old'], 'old.gguf') });
  const previous = speechCppBrowserResources.getLoadedModels?.()?.models?.[0];
  if (previous === undefined) {
    throw new Error('The previous Dedicated model was not listed');
  }

  const nextFile = new File(['new'], 'new.gguf');
  const replacing = fixture.client.loadModel({ file: nextFile });
  try {
    await expect(speechCppBrowserResources.releaseModel?.({ resourceId: previous.resourceId })).resolves.toBe('busy');
    expect(first.releaseModel).toHaveBeenCalledOnce();
    expect(second.loadModel).not.toHaveBeenCalled();
  } finally {
    closing.resolve();
    await replacing;
  }
  expect(second.loadModel).toHaveBeenCalledExactlyOnceWith(expect.objectContaining({ file: nextFile }));
  await expect(speechCppBrowserResources.releaseModel?.({ resourceId: previous.resourceId })).resolves.toBe('idle');
  expect(second.releaseModel).not.toHaveBeenCalled();
});

it('replaces a provisional loading row when a new load supersedes a pending Shared connection', async () => {
  vi.stubGlobal('SharedWorker', WorkerDouble);
  setBrowserInferenceWorkerPreferences({ modes: { speechCppBrowser: 'shared' }, modelPlacement: undefined });
  using preference = { [Symbol.dispose]: () => setBrowserInferenceWorkerPreferences({ modes: undefined, modelPlacement: undefined }) };
  const first = Promise.withResolvers<never>();
  const second = Promise.withResolvers<never>();
  attachShared.mockReturnValueOnce(first.promise).mockReturnValueOnce(second.promise);
  await using fixture = clientFixture();
  const openingFirst = fixture.client.loadModel({ file: new File(['first'], 'first.gguf') }).catch(() => undefined);
  let openingSecond: Promise<void> | undefined;
  try {
    await vi.waitFor(() => expect(attachShared).toHaveBeenCalledOnce());
    const oldId = speechCppBrowserResources.getModelActivity?.()?.loadingModels?.[0]?.resourceId;
    expect(oldId).toBeDefined();
    openingSecond = fixture.client.loadModel({ file: new File(['second'], 'second.gguf') }).catch(() => undefined);
    await vi.waitFor(() => expect(attachShared).toHaveBeenCalledTimes(2));
    const pending = speechCppBrowserResources.getModelActivity?.()?.loadingModels;
    expect(pending).toHaveLength(1);
    expect(pending?.[0]?.resourceId).not.toBe(oldId);
  } finally {
    const closed = new SharedWorkerConnectionError({ reason: 'closed' });
    first.reject(closed);
    if (openingSecond !== undefined) {
      second.reject(closed);
    }
    await openingFirst;
    await openingSecond;
  }
  expect(speechCppBrowserResources.getModelActivity?.()?.loadingModels).toEqual([]);
  void preference;
});

it('stops work restarted in another tab using a locally idle SharedWorker connection', async () => {
  vi.stubGlobal('SharedWorker', WorkerDouble);
  setBrowserInferenceWorkerPreferences({ modes: { speechCppBrowser: 'shared' }, modelPlacement: undefined });
  using preference = { [Symbol.dispose]: () => setBrowserInferenceWorkerPreferences({ modes: undefined, modelPlacement: undefined }) };
  const workerInstanceId = '00000000-0000-4000-8000-000000000001';
  let resident = false;
  let stopRemoteRecognition: (() => void) | undefined;
  const workerApi = {
    async loadModel() {
      resident = true;
      return { kind: 'loaded', model: recognitionInfo, modelGeneration: 1 };
    },
    getResourceActivity: async () => ({ workerInstanceId, revision: 0, running: false, loadedModelCount: 0 }),
    releaseResources: vi.fn<SharedRecognitionWorker['releaseResources']>(async () => {
      if (!resident) {
        return 'idle';
      }
      stopRemoteRecognition?.();
      resident = false;
      return 'released';
    }),
  } satisfies Partial<SharedRecognitionWorker>;
  const connection = new AbortController();
  const endpoint = new EventTarget();
  attachShared.mockResolvedValueOnce({
    endpoint,
    signal: connection.signal,
    close: () => connection.abort(),
    call<T>({ operation }: { operation: ({ remote }: { remote: typeof workerApi }) => Promise<T> }) {
      return operation({ remote: workerApi });
    },
  });
  await using fixture = clientFixture();
  await fixture.client.loadModel({ file: new File(['asr'], 'model.gguf') });
  await expect(speechCppBrowserResources.release()).resolves.toBe('released');
  expect(speechCppBrowserResources.getStatus()).toBe('idle');

  resident = true;
  const firstRemoteStop = vi.fn();
  stopRemoteRecognition = firstRemoteStop;
  await expect(speechCppBrowserResources.release()).resolves.toBe('released');
  expect(firstRemoteStop).toHaveBeenCalledOnce();
  expect(workerApi.releaseResources).toHaveBeenCalledTimes(2);

  resident = true;
  const remoteStop = vi.fn(() => {
    endpoint.dispatchEvent(new MessageEvent('message', { data: { type: 'naidan_shared_speech_resource_activity_v1', workerInstanceId, revision: 3, running: false, loadedModelCount: 0 } }));
  });
  stopRemoteRecognition = remoteStop;
  endpoint.dispatchEvent(new MessageEvent('message', { data: { type: 'naidan_shared_speech_resource_activity_v1', workerInstanceId, revision: 1, running: false, loadedModelCount: 1, recognitionModelGeneration: 1 } }));
  expect(speechCppBrowserResources.getStatus()).toBe('resident');
  expect(speechCppBrowserResources.getLoadedModels?.()).toMatchObject({ loadedModelCount: 1, models: [{ role: 'speech_recognition' }] });
  endpoint.dispatchEvent(new MessageEvent('message', { data: { type: 'naidan_shared_speech_resource_activity_v1', workerInstanceId, revision: 2, running: true, loadedModelCount: 1, recognitionModelGeneration: 1 } }));
  expect(speechCppBrowserResources.getStatus()).toBe('busy');
  await expect(speechCppBrowserResources.release()).resolves.toBe('released');
  expect(speechCppBrowserResources.getStatus()).toBe('idle');
  expect(speechCppBrowserResources.getLoadedModels?.()).toEqual({ loadedModelCount: 0, models: [] });
  expect(remoteStop).toHaveBeenCalledOnce();
  expect(workerApi.releaseResources).toHaveBeenCalledTimes(3);
  expect(attachShared).toHaveBeenCalledOnce();
  expect(workers).toHaveLength(1);

  await fixture.client.dispose();
  expect(connection.signal.aborted).toBe(true);
  expect(speechCppBrowserResources.getLoadedModels?.()).toBeUndefined();
  await expect(speechCppBrowserResources.release()).resolves.toBe('idle');
  expect(workerApi.releaseResources).toHaveBeenCalledTimes(3);
  void preference;
});

it('accepts wasm32 without Memory64 while preserving the selected wasm64 and JSPI requirements', async () => {
  const validate = vi.fn(() => false);
  vi.stubGlobal('WebAssembly', { validate, Suspending: class {}, promising() {} });
  await using legacy = clientFixture();
  expect(legacy.client.capability).toEqual({ kind: 'unavailable', reason: 'memory64_unavailable' });
  selectedProfile.value = 'webgpu-wasm32-jspi';
  await using modern = clientFixture();
  expect(modern.client.capability).toEqual({ kind: 'available' });
  expect(validate).toHaveBeenCalledOnce();
  vi.stubGlobal('WebAssembly', { validate });
  await using noJspi = clientFixture();
  expect(noJspi.client.capability).toEqual({ kind: 'unavailable', reason: 'jspi_unavailable' });
});

it('rebinds a loaded model at the next recognition when the preference changes and keeps its fallback binding', async () => {
  vi.stubGlobal('SharedWorker', undefined);
  using preference = { [Symbol.dispose]: () => setBrowserInferenceWorkerPreferences({ modes: undefined, modelPlacement: undefined }) };
  const initial = remoteFixture(), fallback = remoteFixture();
  transport.remotes.push(initial, fallback);
  await using fixture = clientFixture();
  const file = new File([], 'model.gguf');
  await fixture.client.loadModel({ file });

  setBrowserInferenceWorkerPreferences({ modes: { speechCppBrowser: 'shared' }, modelPlacement: undefined });
  await fixture.client.transcribe({ samples: new Float32Array([0]), sampleRate: 16000, language: undefined });
  await fixture.client.transcribe({ samples: new Float32Array([0]), sampleRate: 16000, language: undefined });
  expect(initial.transcribe).not.toHaveBeenCalled();
  expect(fallback.loadModel).toHaveBeenCalledExactlyOnceWith(expect.objectContaining({ file }));
  expect(fallback.transcribe).toHaveBeenCalledTimes(2);
  expect(workers).toHaveLength(2);
  void preference;
});

it('transfers PCM ownership once and physically retires the previous heap before loading another model', async () => {
  const first = remoteFixture(), second = remoteFixture();
  second.loadModel = vi.fn<SpeechRecognitionWorker['loadModel']>(async () => {
    expect(workers[0]!.terminate).toHaveBeenCalledOnce();
    return { kind: 'loaded', model: { ...recognitionInfo, name: 'second.gguf' } };
  });
  transport.remotes.push(first, second);
  await using fixture = clientFixture();
  await fixture.client.loadModel({ file: new File([], 'first.gguf') });
  const samples = new Float32Array([0, 0.25, -0.5]);
  const buffer = samples.buffer;
  const result = await fixture.client.transcribe({ samples, sampleRate: 24000, language: undefined });
  expect(result).toMatchObject({ text: 'こんにちは', status: 'complete' });
  expect(buffer.byteLength).toBe(0);
  expect(transport.transfers).toHaveBeenCalledOnce();
  const received = vi.mocked(first.transcribe).mock.calls[0]![0];
  expect(Array.from(received.samples)).toEqual([0, 0.25, -0.5]);
  expect(received.sampleRate).toBe(24000);
  expect(received.language).toBeUndefined();
  await fixture.client.loadModel({ file: new File([], 'second.gguf') });
  expect(first.releaseModel).toHaveBeenCalledOnce();
  expect(fixture.client.getState().model?.name).toBe('second.gguf');
  await fixture.client.releaseModel();
  expect(workers[1]!.terminate).toHaveBeenCalledOnce();
  expect(fixture.client.getState().model).toBeUndefined();
});

it('keeps native error option/status across the worker response and terminates failed ownership', async () => {
  const remote = remoteFixture();
  remote.transcribe = vi.fn<SpeechRecognitionWorker['transcribe']>(async () => ({ kind: 'failed', failure: { code: 'runtime_failed', message: 'native device error', nativeStatus: -5, nativeInput: 'device' } }));
  transport.remotes.push(remote);
  await using fixture = clientFixture();
  await fixture.client.loadModel({ file: new File([], 'model.gguf') });
  await expect(fixture.client.transcribe({ samples: new Float32Array(4), sampleRate: 16000, language: undefined })).rejects.toMatchObject({ details: { nativeStatus: -5, nativeInput: 'device' } });
  expect(fixture.client.getState()).toMatchObject({ phase: 'failed', model: undefined, failure: { nativeStatus: -5, nativeInput: 'device' } });
  expect(workers[0]!.terminate).toHaveBeenCalledOnce();
});

it('bounds cancellation of a wedged native call and does not reuse its high-water heap', async () => {
  vi.useFakeTimers();
  const remote = remoteFixture();
  remote.transcribe = vi.fn<SpeechRecognitionWorker['transcribe']>(() => new Promise(() => {}));
  transport.remotes.push(remote);
  await using fixture = clientFixture();
  await fixture.client.loadModel({ file: new File([], 'model.gguf') });
  const recognition = fixture.client.transcribe({ samples: new Float32Array(4), sampleRate: 16000, language: undefined });
  const rejected = expect(recognition).rejects.toThrow();
  const cancelled = fixture.client.cancel();
  expect(transport.post).toHaveBeenCalledWith(expect.objectContaining({ value: { type: 'naidan_recognition_cancel_v1' } }));
  await vi.advanceTimersByTimeAsync(3000);
  await cancelled;
  await rejected;
  expect(workers[0]!.terminate).toHaveBeenCalledOnce();
  expect(fixture.client.getState()).toMatchObject({ phase: 'unloaded', model: undefined });
});

it('reports a forced cancellation as cancelled through the real controller/client boundary', async () => {
  vi.useFakeTimers();
  const remote = remoteFixture();
  remote.transcribe = vi.fn<SpeechRecognitionWorker['transcribe']>(() => new Promise(() => {}));
  transport.remotes.push(remote);
  const controller = createSpeechRecognitionController({ createClient: createSpeechRecognitionClient, decodeFile: async () => new Float32Array(160), now: () => performance.now(), onChange() {} });
  await using cleanup = {
    async [Symbol.asyncDispose]() {
      await controller.dispose();
    },
  };
  await controller.load({ file: new File([], 'model.gguf') });
  const running = controller.runFile({ file: new File([], 'input.wav'), language: undefined });
  await vi.advanceTimersByTimeAsync(0);
  expect(remote.transcribe).toHaveBeenCalledOnce();
  const cancelling = controller.cancel();
  await vi.advanceTimersByTimeAsync(3000);
  await cancelling;
  await running;
  expect(controller.getState()).toMatchObject({ runtime: { phase: 'unloaded', failure: undefined }, run: { status: 'cancelled', failure: undefined } });
  expect(workers[0]!.terminate).toHaveBeenCalledOnce();
  void cleanup;
});

it('cancels a pending model load without accepting its late result', async () => {
  const remote = remoteFixture();
  const loaded = Promise.withResolvers<Awaited<ReturnType<SpeechRecognitionWorker['loadModel']>>>();
  remote.loadModel = vi.fn<SpeechRecognitionWorker['loadModel']>(() => loaded.promise);
  transport.remotes.push(remote);
  await using fixture = clientFixture();
  const loading = fixture.client.loadModel({ file: new File([], 'model.gguf') });
  const rejected = expect(loading).rejects.toMatchObject({ name: 'AbortError' });
  await vi.waitFor(() => expect(workers).toHaveLength(1));
  await fixture.client.cancel();
  await rejected;
  loaded.resolve({ kind: 'loaded', model: recognitionInfo });
  await Promise.resolve();
  expect(fixture.client.getState()).toMatchObject({ phase: 'unloaded', model: undefined });
  expect(workers[0]!.terminate).toHaveBeenCalledOnce();
});

it('prevents superseded and disposed loads from creating a late Worker', async () => {
  const remote = remoteFixture();
  transport.remotes.push(remote);
  await using fixture = clientFixture();
  const first = fixture.client.loadModel({ file: new File([], 'first.gguf') });
  const rejected = expect(first).rejects.toThrow();
  await fixture.client.loadModel({ file: new File([], 'second.gguf') });
  await rejected;
  expect(workers).toHaveLength(1);
  expect(remote.loadModel).toHaveBeenCalledWith(expect.objectContaining({ file: expect.objectContaining({ name: 'second.gguf' }) }));
  await fixture.client.dispose();
  await expect(fixture.client.loadModel({ file: new File([], 'late.gguf') })).rejects.toThrow();
  expect(workers).toHaveLength(1);
});
