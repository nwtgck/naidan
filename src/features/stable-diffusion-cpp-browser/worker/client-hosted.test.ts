import { forceStopInferenceWorkers, inferenceWorkerState } from '@/logic/browser-inference-worker-lifetime';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { createImageClient } from './client-hosted';
import { requestFixture as request } from '@/features/stable-diffusion-cpp-browser/test-fixtures';
import { engineSnapshotFixture } from '@/features/stable-diffusion-cpp-browser/test-utils/engine-state.test-support';
import type { ImageEngineInspection } from '@/features/stable-diffusion-cpp-browser/engine-state';
const mocks = vi.hoisted(() => ({ inspect: vi.fn(), generate: vi.fn(), release: vi.fn(), terminate: vi.fn(), constructed: vi.fn(), messages: [] as unknown[], workers: [] as EventTarget[] }));
vi.mock('@/utils/worker-transport', async importOriginal => ({ ...await importOriginal<typeof import('@/utils/worker-transport')>(), wrapWorkerRemote: () => ({ generate: mocks.generate, inspectEngine: mocks.inspect }), releaseWorkerRemote: () => mocks.release(), workerProxy: ({ value }: { value: unknown }) => value }));

beforeEach(() => {
  vi.clearAllMocks();
  mocks.workers.length = 0;
  mocks.messages.length = 0;
  vi.stubGlobal('Worker', class extends EventTarget {
    constructor() {
      super();
      mocks.constructed();
      mocks.workers.push(this);
    }

    postMessage(value: unknown) {
      mocks.messages.push(value);
    }

    terminate() {
      mocks.terminate();
    }
  });
});

afterEach(() => vi.unstubAllGlobals());

it('force-stops a suspended image worker and recreates it only on the next generation', async () => {
  const engine = 'stableDiffusionCppBrowser';
  const client = createImageClient();
  using lifetime = { [Symbol.dispose]: client.dispose };
  mocks.generate.mockReturnValueOnce(new Promise(() => {}));
  const run = () => client.generate({ request: request(), signal: new AbortController().signal, onProgress: vi.fn() });
  const stopped = expect(run()).rejects.toMatchObject({ name: 'AbortError' });
  await forceStopInferenceWorkers({ engine });
  await stopped;
  expect(mocks.terminate).toHaveBeenCalledOnce();
  expect(mocks.constructed).toHaveBeenCalledOnce();
  expect(inferenceWorkerState({ engine })).toBe('stopped');
  mocks.generate.mockResolvedValueOnce({ png: new Blob(['fixture'], { type: 'image/png' }), width: 256, height: 256, modelVersion: 'next' });
  await expect(run()).resolves.toMatchObject({ modelVersion: 'next' });
  expect(mocks.constructed).toHaveBeenCalledTimes(2);
  void lifetime;
});

it('does not start a Worker for inspection and rejects observations during an active generation', async () => {
  const client = createImageClient();
  expect(await client.inspectEngine()).toEqual({ status: 'unavailable', reason: 'not-loaded' });
  expect(mocks.constructed).not.toHaveBeenCalled();
  mocks.generate.mockImplementationOnce(() => new Promise(() => undefined));
  const controller = new AbortController(), generation = client.generate({ request: request(), signal: controller.signal, onProgress: vi.fn() });
  const stopped = expect(generation).rejects.toMatchObject({ name: 'AbortError' });
  expect(await client.inspectEngine()).toEqual({ status: 'unavailable', reason: 'busy' });
  expect(mocks.inspect).not.toHaveBeenCalled();
  controller.abort();
  await stopped;
  client.dispose();
});

it('discards an old Worker snapshot after model release and terminates a poisoned observer', async () => {
  mocks.generate.mockResolvedValue({ png: new Blob(['fixture'], { type: 'image/png' }), width: 256, height: 256, modelVersion: 'fixture' });
  const onReleased = vi.fn(), client = createImageClient({ onReleased });
  const generate = () => client.generate({ request: request(), signal: new AbortController().signal, onProgress: vi.fn() });
  await generate();
  const pending = Promise.withResolvers<ImageEngineInspection>();
  mocks.inspect.mockReturnValueOnce(pending.promise);
  const old = client.inspectEngine();
  client.release();
  await generate();
  pending.resolve({ status: 'ready', snapshot: engineSnapshotFixture() });
  expect(await old).toEqual({ status: 'unavailable', reason: 'released' });
  mocks.inspect.mockResolvedValueOnce({ status: 'failed', disposition: 'retire-worker', message: 'Native trap' });
  expect(await client.inspectEngine()).toMatchObject({ status: 'failed', disposition: 'retire-worker' });
  expect(mocks.terminate).toHaveBeenCalledTimes(2);
  expect(onReleased).toHaveBeenCalledTimes(2);
  expect(await client.inspectEngine()).toEqual({ status: 'unavailable', reason: 'not-loaded' });
  client.dispose();
});

it('does not create a worker before explicit generation and ignores pre-aborted requests', async () => {
  const client = createImageClient();
  expect(mocks.constructed).not.toHaveBeenCalled();
  const controller = new AbortController();
  controller.abort();
  await expect(client.generate({ request: request(), signal: controller.signal, onProgress: vi.fn() })).rejects.toMatchObject({ name: 'AbortError' });
  expect(mocks.constructed).not.toHaveBeenCalled();
  client.dispose();
});

it('cancels a permanently suspended native call and terminates its worker', async () => {
  mocks.generate.mockImplementation(() => new Promise(() => undefined));
  const controller = new AbortController();
  const client = createImageClient();
  const task = client.generate({ request: request(), signal: controller.signal, onProgress: vi.fn() });
  const settled = expect(task).rejects.toMatchObject({ name: 'AbortError' });
  controller.abort();
  await settled;
  expect(mocks.terminate).toHaveBeenCalled();
  expect(mocks.release).toHaveBeenCalled();
});

it('manually stops and releases the current Dedicated Worker without creating another', async () => {
  const resourceId = '00000000-0000-4000-8000-000000000001';
  const onResourcesChanged = vi.fn();
  const client = createImageClient({ onResourcesChanged });
  using lifetime = {
    [Symbol.dispose]() {
      client.dispose();
    },
  };
  expect(await client.releaseResources!()).toBe('idle');
  expect(mocks.constructed).not.toHaveBeenCalled();
  mocks.generate.mockImplementationOnce(() => new Promise(() => undefined));
  const pending = client.generate({ request: request(), signal: new AbortController().signal, onProgress: vi.fn() });
  const stopped = expect(pending).rejects.toMatchObject({ name: 'AbortError' });
  expect(client.getLoadedModelResourceId!()).toBeUndefined();
  mocks.workers[0]!.dispatchEvent(new MessageEvent('message', { data: { type: 'naidan-image-model-activity-v1', loadingResourceId: resourceId } }));
  expect(client.getNativeModelActivity!()).toMatchObject({ loadingResourceId: resourceId });
  expect(client.getLoadedModelResourceId!()).toBeUndefined();
  await expect(client.releaseModel!({ resourceId })).resolves.toBe('idle');
  mocks.workers[0]!.dispatchEvent(new MessageEvent('message', { data: { type: 'naidan-image-model-activity-v1', resourceId, runningResourceId: resourceId } }));
  expect(client.getLoadedModelResourceId!()).toBe(resourceId);
  expect(client.getNativeModelActivity!()).toMatchObject({ loadingResourceId: undefined, runningResourceId: resourceId });
  expect(onResourcesChanged).toHaveBeenCalledTimes(2);
  expect(await client.releaseModel!({ resourceId: '00000000-0000-4000-8000-000000000002' })).toBe('idle');
  expect(mocks.terminate).not.toHaveBeenCalled();
  expect(await client.releaseModel!({ resourceId })).toBe('released');
  await stopped;
  expect(client.getLoadedModelResourceId!()).toBeUndefined();
  expect(mocks.constructed).toHaveBeenCalledOnce();
  expect(mocks.terminate).toHaveBeenCalledOnce();
  void lifetime;
});

it('disposal rejects a pending request even when the proxy never acknowledges release', async () => {
  mocks.generate.mockImplementation(() => new Promise(() => undefined));
  mocks.release.mockImplementation(() => new Promise(() => undefined));
  const client = createImageClient();
  const task = client.generate({ request: request(), signal: new AbortController().signal, onProgress: vi.fn() });
  const settled = expect(task).rejects.toMatchObject({ name: 'AbortError' });
  client.dispose();
  await settled;
  expect(mocks.terminate).toHaveBeenCalled();
});

it('retains worker after success and retires malformed responses', async () => {
  const client = createImageClient();
  mocks.generate.mockResolvedValue({ png: new Blob(['fixture'], { type: 'image/png' }), width: 256, height: 256, modelVersion: 'mocked result' });
  const result = await client.generate({ request: request(), signal: new AbortController().signal, onProgress: vi.fn() });
  expect('modelVersion' in result && result.modelVersion).toBe('mocked result');
  expect(mocks.terminate).not.toHaveBeenCalled();
  mocks.generate.mockResolvedValue({ png: 'not a Blob' });
  await expect(client.generate({ request: request(), signal: new AbortController().signal, onProgress: vi.fn() })).rejects.toThrow();
  client.dispose();
});

it('reports silence from the window when the Worker/native call cannot send anything', async () => {
  vi.useFakeTimers();
  const onDiagnostic = vi.fn();
  mocks.generate.mockImplementation(() => new Promise(() => undefined));
  const client = createImageClient(), controller = new AbortController();
  using _cleanupResource = {
    [Symbol.dispose]() {
      client.dispose();
      vi.useRealTimers();
    },
  };
  const operation = client.generate({ request: request(), signal: controller.signal, onProgress: vi.fn(), onDiagnostic });
  const stopped = expect(operation).rejects.toMatchObject({ name: 'AbortError' });
  await vi.advanceTimersByTimeAsync(15000);
  expect(onDiagnostic.mock.calls.filter(([{ diagnostic }]) => diagnostic.event === 'waiting')).toHaveLength(3);
  controller.abort();
  await stopped;
  const count = onDiagnostic.mock.calls.length;
  await vi.advanceTimersByTimeAsync(30000);
  expect(onDiagnostic).toHaveBeenCalledTimes(count);
});

it('delivers validated diagnostics before the inference promise settles and retains the last real stage', async () => {
  vi.useFakeTimers();
  mocks.generate.mockImplementation(() => new Promise(() => undefined));
  const consoleLog = vi.spyOn(console, 'log').mockImplementation(() => {});
  const onDiagnostic = vi.fn(), client = createImageClient(), controller = new AbortController();
  using _cleanupResource = {
    [Symbol.dispose]() {
      client.dispose();
      consoleLog.mockRestore();
      vi.useRealTimers();
    },
  };
  const operation = client.generate({ request: { ...request(), debug: 'on' }, signal: controller.signal, onProgress: vi.fn(), onDiagnostic });
  const stopped = expect(operation).rejects.toMatchObject({ name: 'AbortError' });
  const diagnostic = { event: 'start', stage: 'model-load', elapsedMs: 123, fields: { wasmBytes: 65536 } };
  const worker = mocks.workers[0]!;
  worker.dispatchEvent(new MessageEvent('message', { data: { type: 'naidan-image-diagnostic-v1', diagnostic } }));
  expect(onDiagnostic).toHaveBeenLastCalledWith({ diagnostic });
  expect(consoleLog.mock.calls.some(([text]) => String(text).includes('model-load'))).toBe(true);
  const count = onDiagnostic.mock.calls.length;
  worker.dispatchEvent(new MessageEvent('message', { data: { type: 'naidan-image-diagnostic-v1', diagnostic: { prompt: 'injected content' } } }));
  expect(onDiagnostic).toHaveBeenCalledTimes(count);
  await vi.advanceTimersByTimeAsync(5000);
  expect(onDiagnostic).toHaveBeenLastCalledWith({ diagnostic: expect.objectContaining({ event: 'waiting', stage: 'model-load' }) });
  controller.abort();
  await stopped;
  const after = onDiagnostic.mock.calls.length;
  worker.dispatchEvent(new MessageEvent('message', { data: { type: 'naidan-image-diagnostic-v1', diagnostic } }));
  expect(onDiagnostic).toHaveBeenCalledTimes(after);
});

it('terminates a failed Worker once and does not relabel the native failure as cleanup', async () => {
  const native = Promise.withResolvers<never>();
  mocks.generate.mockReturnValueOnce(native.promise);
  const onDiagnostic = vi.fn(), client = createImageClient();
  const operation = client.generate({ request: request(), signal: new AbortController().signal, onProgress: vi.fn(), onDiagnostic });
  const worker = mocks.workers[0]!;
  for (const diagnostic of [
    { event: 'failed', stage: 'generation', elapsedMs: 100, message: 'memory access out of bounds', fields: { nativeCall: 'generate_image' } },
    { event: 'start', stage: 'cleanup', elapsedMs: 101, fields: { nativeCleanup: 'skipped' } },
    { event: 'failed', stage: 'worker', elapsedMs: 102, message: 'memory access out of bounds', fields: { phase: 'sampling' } },
  ]) {
    worker.dispatchEvent(new MessageEvent('message', { data: { type: 'naidan-image-diagnostic-v1', diagnostic } }));
  }
  const original = new Error('Image generation failed');
  const failure = expect(operation).rejects.toBe(original);
  native.reject(original);
  await failure;
  expect(onDiagnostic).toHaveBeenLastCalledWith({ diagnostic: expect.objectContaining({ event: 'failed', stage: 'generation' }) });
  expect(mocks.terminate).toHaveBeenCalledOnce();
  expect(mocks.generate).toHaveBeenCalledOnce();
  const count = onDiagnostic.mock.calls.length;
  worker.dispatchEvent(new MessageEvent('message', { data: { type: 'naidan-image-diagnostic-v1', diagnostic: { event: 'start', stage: 'model-load', elapsedMs: 103, fields: {} } } }));
  expect(onDiagnostic).toHaveBeenCalledTimes(count);
  client.dispose();
});

it('keeps the VAE GPU error when an asynchronous Worker crash bypasses the remote promise', async () => {
  mocks.generate.mockReturnValueOnce(new Promise(() => undefined));
  const client = createImageClient(), onDiagnostic = vi.fn();
  const input = request();
  input.parameters.prompt = 'private prompt';
  const operation = client.generate({ request: input, signal: new AbortController().signal, onProgress: vi.fn(), onDiagnostic });
  const failed = expect(operation).rejects.toThrow(/stage=decoding.*profile=webgpu-wasm32-asyncify/);
  const worker = mocks.workers[0]!;
  for (const diagnostic of [
    { event: 'start', stage: 'decoding', elapsedMs: 100, fields: {} },
    { event: 'gpu', stage: 'decoding', elapsedMs: 101, message: 'uncaptured GPU error: Dispatch workgroup count X (65536) exceeds limit (65535).', fields: { name: 'GPUValidationError' } },
    { event: 'failed', stage: 'decoding', elapsedMs: 102, message: 'Aborted()', fields: { kind: 'native-abort' } },
    { event: 'start', stage: 'cleanup', elapsedMs: 103, fields: {} },
  ]) {
    worker.dispatchEvent(new MessageEvent('message', { data: { type: 'naidan-image-diagnostic-v1', diagnostic } }));
  }
  worker.dispatchEvent(new ErrorEvent('error', { message: 'Aborted private prompt https://secret.invalid/?token=x', filename: 'private/path.ts' }));
  await failed;
  const message = await operation.catch((error: Error) => error.message);
  expect(message).toContain('65536');
  expect(message).toContain('65535');
  expect(message).toContain('source=');
  expect(message).not.toContain('private prompt');
  expect(message).not.toContain('secret.invalid');
  expect(message).not.toContain('private/path');
  expect(onDiagnostic).toHaveBeenLastCalledWith({ diagnostic: expect.objectContaining({ event: 'failed', stage: 'decoding', message: expect.stringContaining('65536') }) });
  expect(mocks.terminate).toHaveBeenCalledOnce();
  expect(mocks.generate).toHaveBeenCalledOnce();
  client.dispose();
});

it('reports message deserialization failure distinctly and still releases a permanently waiting runtime', async () => {
  mocks.generate.mockReturnValueOnce(new Promise(() => undefined));
  const client = createImageClient();
  const operation = client.generate({ request: request(), signal: new AbortController().signal, onProgress: vi.fn() });
  const failed = expect(operation).rejects.toThrow('Worker message could not be decoded');
  mocks.workers[0]!.dispatchEvent(new MessageEvent('messageerror'));
  await failed;
  expect(mocks.terminate).toHaveBeenCalledOnce();
  client.dispose();
});

it('bounds native error context even after repeated GPU errors', async () => {
  mocks.generate.mockReturnValueOnce(new Promise(() => undefined));
  const client = createImageClient();
  const operation = client.generate({ request: request(), signal: new AbortController().signal, onProgress: vi.fn() });
  const failed = expect(operation).rejects.toThrow('Its runtime has been released');
  const worker = mocks.workers[0]!;
  for (let i = 0; i < 100; i++) {
    worker.dispatchEvent(new MessageEvent('message', {
      data: {
        type: 'naidan-image-diagnostic-v1',
        diagnostic: {
          event: 'gpu',
          stage: 'decoding',
          elapsedMs: i,
          message: 'uncaptured GPU error: ' + i + ' ' + 'X'.repeat(1900),
          fields: {},
        },
      },
    }));
  }
  worker.dispatchEvent(new ErrorEvent('error'));
  await failed;
  const message = await operation.catch((error: Error) => error.message);
  expect(String(message).length).toBeLessThan(18000);
  expect(message).toContain('uncaptured GPU error: 99');
  expect(message).not.toContain('uncaptured GPU error: 0 ');
  client.dispose();
});

it.each(['flash-attention', 'bf16-conversion'] as const)('reuses one Worker and retires it only when generating with changed %s settings', async setting => {
  const client = createImageClient(), input = request();
  mocks.generate.mockResolvedValue({ png: new Blob(['x'], { type: 'image/png' }), width: 256, height: 256, modelVersion: 'mock' });
  await client.generate({ request: input, signal: new AbortController().signal, onProgress: vi.fn() });
  input.parameters.prompt = 'new prompt';
  input.parameters.seed = '999';
  input.parameters.steps = 8;
  await client.generate({ request: input, signal: new AbortController().signal, onProgress: vi.fn() });
  expect(mocks.constructed).toHaveBeenCalledTimes(1);
  expect(mocks.terminate).not.toHaveBeenCalled();
  expect(mocks.generate.mock.calls.map(([r]) => r.runId)).toEqual([1, 2]);
  switch (setting) {
  case 'flash-attention': input.parameters.flashAttention = true;
    break;
  case 'bf16-conversion': input.parameters.bf16WeightType = 'f16';
    break;
  default: {
    const exhaustive: never = setting;
    throw new Error(String(exhaustive));
  }
  }
  expect(mocks.constructed).toHaveBeenCalledTimes(1);
  expect(mocks.terminate).not.toHaveBeenCalled();
  await client.generate({ request: input, signal: new AbortController().signal, onProgress: vi.fn() });
  expect(mocks.constructed).toHaveBeenCalledTimes(2);
  expect(mocks.terminate).toHaveBeenCalledTimes(1);
  expect(mocks.terminate.mock.invocationCallOrder[0]).toBeLessThan(mocks.constructed.mock.invocationCallOrder[1]!);
  client.release();
  client.release();
  client.dispose();
  expect(mocks.terminate).toHaveBeenCalledTimes(2);
});

it('retains the same Worker across companion reorderings but replaces changed companion identities', async () => {
  mocks.generate.mockResolvedValue({ png: new Blob(['fixture'], { type: 'image/png' }), width: 256, height: 256, modelVersion: 'mocked result' });
  const client = createImageClient();
  using _cleanup = {
    [Symbol.dispose]() {
      client.dispose();
    },
  };
  const input = request();
  const first = { relativePath: 'a.safetensors', file: new File([new Uint8Array(8)], 'same.safetensors', { lastModified: 1 }) };
  const second = { relativePath: 'b.safetensors', file: new File([new Uint8Array(8)], 'same.safetensors', { lastModified: 1 }) };
  input.models[0]!.companions = [first, second];
  const generate = () => client.generate({ request: input, signal: new AbortController().signal, onProgress: vi.fn() });
  await generate();
  input.models[0]!.companions = [second, first];
  await generate();
  expect(mocks.constructed).toHaveBeenCalledOnce();
  expect(mocks.terminate).not.toHaveBeenCalled();
  expect(mocks.generate.mock.calls[1]![0].sessionId).toBe(mocks.generate.mock.calls[0]![0].sessionId);
  input.models[0]!.companions = [second, { ...first, file: new File([first.file], first.file.name, { lastModified: first.file.lastModified }) }];
  await generate();
  expect(mocks.constructed).toHaveBeenCalledTimes(2);
  expect(mocks.terminate).toHaveBeenCalledOnce();
  expect(mocks.generate.mock.calls[2]![0].sessionId).not.toBe(mocks.generate.mock.calls[0]![0].sessionId);
});

it('invalidates identical-looking manual files and recovers from cancellation in a fresh physical Worker', async () => {
  const client = createImageClient(), input = request(), cancelled = new AbortController();
  mocks.generate.mockReturnValueOnce(new Promise(() => undefined));
  const task = client.generate({ request: input, signal: cancelled.signal, onProgress: vi.fn() });
  const stopped = expect(task).rejects.toMatchObject({ name: 'AbortError' });
  cancelled.abort();
  await stopped;
  mocks.generate.mockResolvedValue({ png: new Blob(['x'], { type: 'image/png' }), width: 256, height: 256, modelVersion: 'mock' });
  await client.generate({ request: input, signal: new AbortController().signal, onProgress: vi.fn() });
  const file = input.models[0]!.file;
input.models[0]!.file = new File([file], file.name, { lastModified: file.lastModified });
await client.generate({ request: input, signal: new AbortController().signal, onProgress: vi.fn() });
expect(mocks.constructed).toHaveBeenCalledTimes(3);
expect(mocks.terminate).toHaveBeenCalledTimes(2);
client.dispose();
});

it('sends live control messages with monotonically scoped revisions and rejects old/foreign preview frames', async () => {
  const client = createImageClient(), input = request(), controller = new AbortController(), onPreview = vi.fn();
  mocks.generate.mockReturnValueOnce(new Promise(() => undefined));
  const task = client.generate({ request: input, signal: controller.signal, onProgress: vi.fn(), onPreview });
  const stopped = expect(task).rejects.toMatchObject({ name: 'AbortError' });
  client.updatePreview({ settings: { ...input.preview, enabled: true, interval: 1, maxEdge: 128 } });
  client.updatePreview({ settings: { ...input.preview, enabled: false } });
  client.updatePreview({ settings: { ...input.preview, enabled: true, mode: 'projection' } }); // mode is startup-only
  expect(mocks.messages).toHaveLength(2);
  expect(mocks.messages).toMatchObject([{ runId: 1, revision: 1, settings: { enabled: true, interval: 1 } }, { runId: 1, revision: 2, settings: { enabled: false } }]);
  const frame = { type: 'naidan-image-preview-v1', runId: 1, revision: 2, step: 2, steps: 20, mode: 'vae', width: 32, height: 32, png: new Blob(['png'], { type: 'image/png' }) };
  for (const data of [{ ...frame, revision: 1 }, { ...frame, runId: 999 }, { ...frame, png: 'bad' }]) {
mocks.workers[0]!.dispatchEvent(new MessageEvent('message', { data }));
  }
  expect(onPreview).not.toHaveBeenCalled();
  mocks.workers[0]!.dispatchEvent(new MessageEvent('message', { data: frame }));
  expect(onPreview).not.toHaveBeenCalled();
  client.updatePreview({ settings: { ...input.preview, enabled: true } });
  frame.revision = 3;
  mocks.workers[0]!.dispatchEvent(new MessageEvent('message', { data: frame }));
  expect(onPreview).toHaveBeenCalledTimes(1);
  controller.abort();
  await stopped;
  mocks.workers[0]!.dispatchEvent(new MessageEvent('message', { data: frame }));
  expect(onPreview).toHaveBeenCalledTimes(1);
  client.dispose();
});

it('retires an idle crashed worker and notifies the resident-state owner without stale subscriptions', async () => {
  const onReleased = vi.fn(), client = createImageClient({ onReleased }), input = request();
  mocks.generate.mockResolvedValue({ png: new Blob(['x'], { type: 'image/png' }), width: 256, height: 256, modelVersion: 'mock' });
  await client.generate({ request: input, signal: new AbortController().signal, onProgress: vi.fn() });
  mocks.workers[0]!.dispatchEvent(new ErrorEvent('error'));
  expect(onReleased).toHaveBeenCalledTimes(1);
  expect(mocks.terminate).toHaveBeenCalledTimes(1);
  await client.generate({ request: input, signal: new AbortController().signal, onProgress: vi.fn() });
  mocks.workers[0]!.dispatchEvent(new ErrorEvent('error'));
  expect(onReleased).toHaveBeenCalledTimes(1);
  expect(mocks.constructed).toHaveBeenCalledTimes(2);
  client.dispose();
});

it('terminates a permanently pending native operation if the live scalar control setter fails', async () => {
  const client = createImageClient();
  mocks.generate.mockReturnValueOnce(new Promise(() => undefined));
  const task = client.generate({ request: request(), signal: new AbortController().signal, onProgress: vi.fn() });
  const failed = expect(task).rejects.toThrow('Live preview control failed');
  mocks.workers[0]!.dispatchEvent(new MessageEvent('message', { data: { type: 'naidan-image-diagnostic-v1', diagnostic: { event: 'failed', stage: 'worker', elapsedMs: 1, message: 'Live preview control failed', fields: { kind: 'preview-control', runId: 1 } } } }));
  await failed;
  expect(mocks.terminate).toHaveBeenCalledTimes(1);
  client.dispose();
});

it('queues generation before a start listener can send live preview control', async () => {
  const client = createImageClient(), input = request(), stop = new AbortController();
  mocks.generate.mockReturnValueOnce(new Promise(() => undefined));
  const task = client.generate({
    request: input,
    signal: stop.signal,
    onProgress: vi.fn(),
    onDiagnostic({ diagnostic }) {
      if (diagnostic.event === 'start' && diagnostic.stage === 'worker') {
        expect(mocks.generate).toHaveBeenCalledTimes(1);
        client.updatePreview({ settings: { ...input.preview, enabled: true } });
      }
    },
  });
  expect(mocks.messages).toHaveLength(1);
  const cancelled = expect(task).rejects.toMatchObject({ name: 'AbortError' });
  stop.abort();
  await cancelled;
  client.dispose();
});

it('keeps a physical Worker after cooperative cancellation but rejects late frames', async () => {
  const client = createImageClient(), gate = Promise.withResolvers<unknown>(), onPreview = vi.fn(), input = request();
  mocks.generate.mockReturnValueOnce(gate.promise);
  const task = client.generate({ request: input, signal: new AbortController().signal, onProgress: vi.fn(), onPreview });
  client.cancel();
  client.cancel();
  expect(mocks.messages).toEqual([{ type: 'naidan-image-cancel-v1', runId: 1 }]);
  expect(mocks.terminate).not.toHaveBeenCalled();
  gate.resolve({ cancelled: true, modelResident: true });
  expect(await task).toEqual({ cancelled: true, modelResident: true });
  mocks.generate.mockResolvedValue({ png: new Blob(['png'], { type: 'image/png' }), width: 256, height: 256, modelVersion: 'same' });
  await client.generate({ request: input, signal: new AbortController().signal, onProgress: vi.fn() });
  expect(mocks.constructed).toHaveBeenCalledTimes(1);
  client.dispose();
});

it('still allows immediate forced abort while waiting for cooperative cancellation', async () => {
  const client = createImageClient(), stop = new AbortController();
  mocks.generate.mockReturnValueOnce(new Promise(() => undefined));
  const task = client.generate({ request: request(), signal: stop.signal, onProgress: vi.fn() });
  client.cancel();
  stop.abort();
  await expect(task).rejects.toMatchObject({ name: 'AbortError' });
  expect(mocks.terminate).toHaveBeenCalledTimes(1);
  client.dispose();
});

it('retires a GPU-failed context even when cancellation was requested first', async () => {
  const client = createImageClient(), gate = Promise.withResolvers<{ cancelled: true, modelResident: boolean }>();
  mocks.generate.mockReturnValueOnce(gate.promise);
  const task = client.generate({ request: request(), signal: new AbortController().signal, onProgress: vi.fn() });
  client.cancel();
  const failed = expect(task).rejects.toThrow('uncaptured GPU error');
  mocks.workers[0]!.dispatchEvent(new MessageEvent('message', {
    data: {
      type: 'naidan-image-diagnostic-v1',
      diagnostic: {
        event: 'gpu',
        stage: 'decoding',
        elapsedMs: 1,
        message: 'uncaptured GPU error: validation',
        fields: { runId: 1 },
      },
    },
  }));
  gate.resolve({ cancelled: true, modelResident: true });
  await failed;
  expect(mocks.terminate).toHaveBeenCalledOnce();
  client.dispose();
});

it('explains a fresh, retained and explicitly released runtime without disclosing its key', async () => {
  using _logger = vi.spyOn(console, 'log').mockImplementation(() => {});
  const client = createImageClient(), input = request();
  input.debug = 'on';
  input.parameters.prompt = 'private prompt';
  mocks.generate.mockResolvedValue({ png: new Blob(['png'], { type: 'image/png' }), width: 256, height: 256, modelVersion: 'fixture' });
  const onDiagnostic = vi.fn();
  const run = () => client.generate({ request: input, signal: new AbortController().signal, onProgress: vi.fn(), onDiagnostic });
  await run();
  await run();
  client.release();
  await run();
  input.parameters.flashAttention = !input.parameters.flashAttention;
  await run();
  const selections = onDiagnostic.mock.calls.map(([{ diagnostic }]) => diagnostic.fields).filter(f => f.metric === 'worker-selection');
  expect(selections.map(f => f.reason)).toEqual(['first-use', 'same-session-key', 'explicit-release', 'context-key-changed']);
  expect(selections.map(f => f.reusedWorker)).toEqual([false, true, false, false]);
  expect(JSON.stringify(selections)).not.toContain('private prompt');
  client.dispose();
});
