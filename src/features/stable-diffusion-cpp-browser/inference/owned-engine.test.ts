// @vitest-environment node
import { expect, it, vi } from 'vitest';
import { createOwnedImageEngine, ImageEngineBusyError } from './owned-engine';
import type { ImageClient } from '@/features/stable-diffusion-cpp-browser/worker/types';
import type { Request, WorkerResult, PreviewSettings } from '@/features/stable-diffusion-cpp-browser/types';
import { engineSnapshotFixture } from '@/features/stable-diffusion-cpp-browser/test-utils/engine-state.test-support';
import { sharedWorkerStartupTimeoutMs } from '@/utils/shared-worker-connection';

function fixture() {
  const gate = Promise.withResolvers<WorkerResult>();
  const raw: ImageClient = {
    generate: vi.fn(() => gate.promise),
    cancel: vi.fn(),
    updatePreview: vi.fn(),
    release: vi.fn(),
    releaseResources: vi.fn<NonNullable<ImageClient['releaseResources']>>(async () => 'released'),
    dispose: vi.fn(),
    inspectEngine: vi.fn<ImageClient['inspectEngine']>(async () => ({ status: 'unavailable', reason: 'not-loaded' })),
  };
  const factory = vi.fn<Parameters<typeof createOwnedImageEngine>[0]['createClient']>(() => raw);
  const engine = createOwnedImageEngine({ createClient: factory });
  const a = engine.createOwner({ onReleased: undefined }), b = engine.createOwner({ onReleased: undefined });
  const args = { request: {} as Request, signal: new AbortController().signal, onProgress() {} };
  const output: WorkerResult = { cancelled: true, modelResident: true };
  return { engine, gate, raw, factory, a, b, args, output };
}

it('is lazy and prevents concurrent native work before it starts', async () => {
  const { a, b, factory, raw, args, gate, output } = fixture();
  expect(factory).not.toHaveBeenCalled();
  const pending = a.generate(args);
  await expect(b.generate(args)).rejects.toBeInstanceOf(ImageEngineBusyError);
  expect(raw.generate).toHaveBeenCalledTimes(1);
  gate.resolve(output);
  await pending;
  a.dispose();
  b.dispose();
});

it('reports current device and host bytes for the same image model while loading, running and resident', async () => {
  const { a, b, args, engine, raw, gate, output } = fixture();
  const resourceId = '00000000-0000-4000-8000-000000000001';
  const buffers = { gpuBytes: 2 ** 33, cpuBytes: 65536 };
  raw.getNativeModelActivity = () => ({ loadingResourceId: resourceId, buffers });
  const pending = a.generate(args);
  expect(engine.resources.getModelActivity?.()).toEqual({
    loadingModels: [{ resourceId, role: 'image' }],
    buffers: [{ resourceId, ...buffers }],
  });
  raw.getNativeModelActivity = () => ({ resourceId, runningResourceId: resourceId, buffers });
  expect(engine.resources.getModelActivity?.()).toEqual({
    runningResourceIds: [resourceId],
    buffers: [{ resourceId, ...buffers }],
  });
  raw.getNativeModelActivity = () => ({ resourceId, buffers });
  gate.resolve(output);
  await pending;
  expect(engine.resources.getModelActivity?.()).toEqual({ buffers: [{ resourceId, ...buffers }] });
  expect(raw.inspectEngine).not.toHaveBeenCalled();
  a.dispose();
  b.dispose();
});

it('switches a cold benchmark to a Dedicated client without giving up the page reservation', async () => {
  const { engine, a, b, factory, raw, args, gate, output } = fixture();
  const first = a.generate(args);
  gate.resolve(output);
  await first;
  const benchmark = engine.createOwner({ onReleased: undefined, workerMode: 'dedicated' });
  const reservation = benchmark.reserve!({ signal: args.signal });
  await expect(b.generate(args)).rejects.toBeInstanceOf(ImageEngineBusyError);
  await benchmark.generate(args);
  expect(raw.dispose).toHaveBeenCalledOnce();
  expect(factory.mock.calls.map(([input]) => input.workerMode)).toEqual([undefined, 'dedicated']);
  await expect(b.generate(args)).rejects.toBeInstanceOf(ImageEngineBusyError);
  reservation.release();
  await b.generate(args);
  expect(factory.mock.calls.map(([input]) => input.workerMode)).toEqual([undefined, 'dedicated', undefined]);
  benchmark.dispose();
  a.dispose();
  b.dispose();
});

it('late cancel, preview and dispose cannot control a later owner', async () => {
  const { a, b, raw, args, gate, output } = fixture();
  const first = a.generate(args);
  gate.resolve(output);
  await first;
  const next = Promise.withResolvers<WorkerResult>();
  vi.mocked(raw.generate).mockReturnValue(next.promise);
  const second = b.generate(args);
  a.cancel();
  a.updatePreview({ settings: {} as PreviewSettings });
  a.release();
  a.dispose();
  expect(raw.cancel).not.toHaveBeenCalled();
  expect(raw.updatePreview).not.toHaveBeenCalled();
  expect(raw.release).not.toHaveBeenCalled();
  expect(raw.dispose).not.toHaveBeenCalled();
  next.resolve(output);
  await second;
  b.dispose();
  expect(raw.dispose).toHaveBeenCalledTimes(1);
});

it('retains the reservation while a producer ignores an owner abort', async () => {
  const { a, b, raw, args, gate, output } = fixture();
  const pending = a.generate(args);
  a.dispose();
  expect(vi.mocked(raw.generate).mock.calls[0]![0].signal.aborted).toBe(true);
  await expect(b.generate(args)).rejects.toBeInstanceOf(ImageEngineBusyError);
  gate.resolve(output);
  await pending;
  await expect(b.generate(args)).resolves.toEqual(output);
  b.dispose();
});

it('never exposes an engine inspection to a different owner', async () => {
  const { a, b, raw, args, gate, output } = fixture();
  const pending = a.generate(args);
  await expect(b.inspectEngine()).resolves.toEqual({ status: 'unavailable', reason: 'busy' });
  gate.resolve(output);
  await pending;
  await expect(b.inspectEngine()).resolves.toEqual({ status: 'unavailable', reason: 'not-loaded' });
  expect(raw.inspectEngine).not.toHaveBeenCalled();
  a.dispose();
  b.dispose();
});

it('a disposed owner cannot restart even after the engine becomes idle', async () => {
  const { a, b, args, factory } = fixture();
  a.dispose();
  await expect(a.generate(args)).rejects.toThrow();
  expect(factory).not.toHaveBeenCalled();
  b.dispose();
});

it('an already aborted request never acquires or creates an engine', async () => {
  const { a, b, args, factory } = fixture();
  const stop = new AbortController();
  stop.abort();
  await expect(a.generate({ ...args, signal: stop.signal })).rejects.toThrow();
  expect(factory).not.toHaveBeenCalled();
  a.dispose();
  b.dispose();
});

it('does not return inspection data after the native cache moved to another owner', async () => {
  const { a, b, raw, args, gate, output } = fixture();
  const first = a.generate(args);
  gate.resolve(output);
  await first;
  const inspect = Promise.withResolvers<Awaited<ReturnType<ImageClient['inspectEngine']>>>();
  vi.mocked(raw.inspectEngine).mockReturnValueOnce(inspect.promise);
  const pending = a.inspectEngine();
  await b.generate(args);
  const report = { status: 'unavailable', reason: 'unsupported' } as const;
  inspect.resolve(report);
  await expect(pending).resolves.toEqual({ status: 'unavailable', reason: 'not-loaded' });
  a.dispose();
  b.dispose();
});

it('ignores a released notification from a disposed native client after replacement', async () => {
  const { args, output } = fixture();
  const callbacks: Array<() => void> = [];
  const clients: ImageClient[] = [];
  const engine = createOwnedImageEngine({
    createClient: ({ onReleased }) => {
      callbacks.push(onReleased);
      const client: ImageClient = {
        generate: vi.fn(async () => output),
        cancel: vi.fn(),
        release: vi.fn(),
        dispose: vi.fn(),
        updatePreview: vi.fn(),
        inspectEngine: vi.fn<ImageClient['inspectEngine']>(async () => ({ status: 'unavailable', reason: 'unsupported' })),
      };
      clients.push(client);
      return client;
    },
  });
  const old = engine.createOwner({ onReleased: undefined });
  await old.generate(args);
  old.dispose();
  const notified = vi.fn(), current = engine.createOwner({ onReleased: notified });
  await current.generate(args);
callbacks[0]!();
expect(notified).not.toHaveBeenCalled();
await expect(current.inspectEngine()).resolves.toEqual({ status: 'unavailable', reason: 'unsupported' });
expect(clients[1]!.inspectEngine).toHaveBeenCalledOnce();
current.dispose();
});

it('reserves a complete batch without allocating native resources and protects gaps between images', async () => {
  const { a, b, args, factory, raw, gate, output } = fixture();
  const lease = a.reserve!({ signal: args.signal });
  expect(factory).not.toHaveBeenCalled();
  await expect(b.generate(args)).rejects.toBeInstanceOf(ImageEngineBusyError);
  const first = a.generate(args);
  gate.resolve(output);
  await first;
  await expect(b.generate(args)).rejects.toBeInstanceOf(ImageEngineBusyError);
  b.release();
  expect(raw.release).not.toHaveBeenCalled();
  await a.generate(args);
  lease.release();
  await expect(b.generate(args)).resolves.toEqual(output);
  // A delayed old lease release cannot unlock the new owner's reservation.
  const current = b.reserve!({ signal: args.signal });
  lease.release();
  await expect(a.generate(args)).rejects.toBeInstanceOf(ImageEngineBusyError);
  current.release();
  a.dispose();
  b.dispose();
});

it('keeps an aborted batch reserved until native retirement, then releases it', async () => {
  const { a, b, args, gate, output } = fixture(), stop = new AbortController();
  a.reserve!({ signal: stop.signal });
  const pending = a.generate({ ...args, signal: stop.signal });
  stop.abort();
  await expect(b.generate(args)).rejects.toBeInstanceOf(ImageEngineBusyError);
  gate.resolve(output);
  await pending;
  await expect(b.generate(args)).resolves.toEqual(output);
  a.dispose();
  b.dispose();
});

it('drops a disposed idle owner reservation without touching another owner', async () => {
  const { a, b, args, gate, output } = fixture();
  a.reserve!({ signal: args.signal });
  a.dispose();
  const next = b.generate(args);
  gate.resolve(output);
  await expect(next).resolves.toEqual(output);
  b.dispose();
});

it('stops a reserved batch from starting another image after manual resource release', async () => {
  const { a, b, args, engine, raw, gate, factory } = fixture();
  expect(engine.resources.getStatus()).toBe('idle');
  await expect(engine.resources.release()).resolves.toBe('idle');
  expect(factory).not.toHaveBeenCalled();
  const lease = a.reserve!({ signal: args.signal });
  const generating = a.generate(args);
  expect(engine.resources.getStatus()).toBe('busy');
  await expect(engine.resources.release()).resolves.toBe('released');
  expect(raw.releaseResources).toHaveBeenCalledOnce();
  gate.resolve({ cancelled: true, modelResident: false });
  await generating;
  await expect(a.generate(args)).rejects.toMatchObject({ name: 'AbortError' });
  expect(raw.generate).toHaveBeenCalledOnce();
  lease.release();
  expect(engine.resources.getStatus()).toBe('idle');
  a.dispose();
  b.dispose();
});

it('waits for a scoped release before admitting an unrelated reserved generation', async () => {
  const { a, b, args, engine, raw, gate, output } = fixture();
  const resourceId = '00000000-0000-4000-8000-000000000001';
  const acknowledgement = Promise.withResolvers<'released'>();
  raw.getLoadedModelResourceId = () => resourceId;
  raw.releaseModel = vi.fn(() => acknowledgement.promise);
  const first = a.generate(args);
  gate.resolve(output);
  await first;

  const reservation = b.reserve!({ signal: args.signal });
  using cleanup = {
    [Symbol.dispose]() {
      acknowledgement.resolve('released');
      reservation.release();
      a.dispose();
      b.dispose();
    },
  };
  const releasing = engine.resources.releaseModel!({ resourceId });
  const next = b.generate(args);
  expect(raw.generate).toHaveBeenCalledOnce();
  acknowledgement.resolve('released');
  await expect(releasing).resolves.toBe('released');
  await expect(next).resolves.toEqual(output);
  expect(raw.generate).toHaveBeenCalledTimes(2);
  void cleanup;
});

it('inspects only the retained idle runtime and omits saturated device buffer counts', async () => {
  const { a, b, args, engine, raw, gate, output } = fixture();
  await expect(engine.resources.inspectMemory!()).resolves.toBeUndefined();
  const generating = a.generate(args);
  await expect(engine.resources.inspectMemory!()).resolves.toBeUndefined();
  expect(raw.inspectEngine).not.toHaveBeenCalled();
  gate.resolve(output);
  await generating;
  const snapshot = engineSnapshotFixture();
  vi.mocked(raw.inspectEngine).mockResolvedValue({ status: 'ready', snapshot });
  await expect(engine.resources.inspectMemory!()).resolves.toEqual({
    wasmCapacityBytes: snapshot.wasmCapacityBytes,
    loadedModelCount: 1,
    runtimeProfiles: [snapshot.profile],
    trackedDeviceBufferBytes: snapshot.memory.managerDeviceBufferBytes,
  });
  vi.mocked(raw.inspectEngine).mockResolvedValue({ status: 'ready', snapshot: { ...snapshot, memory: { ...snapshot.memory, saturated: true } } });
  await expect(engine.resources.inspectMemory!()).resolves.not.toHaveProperty('trackedDeviceBufferBytes');
  a.dispose();
  b.dispose();
});

it('reads only the matching passive image heap snapshot without inspecting or reserving the engine', async () => {
  const { a, b, args, engine, raw, gate, output, factory } = fixture();
  const resourceId = '00000000-0000-4000-8000-000000000001';
  const replacement = '00000000-0000-4000-8000-000000000002';
  let currentResourceId = resourceId;
  raw.getLoadedModelResourceId = () => currentResourceId;
  raw.getNativeModelActivity = () => ({ resourceId, wasmCapacityBytes: 65536 });
  await expect(engine.resources.readMemorySnapshot?.()).resolves.toBeUndefined();
  expect(factory).not.toHaveBeenCalled();
  const generating = a.generate(args);
  await expect(engine.resources.readMemorySnapshot?.()).resolves.toBeUndefined();
  gate.resolve(output);
  await generating;
  const reading = engine.resources.readMemorySnapshot?.();
  const next = b.generate(args);
  await expect(reading).resolves.toEqual({ wasmCapacityBytes: 65536 });
  await expect(next).resolves.toEqual(output);
  currentResourceId = replacement;
  await expect(engine.resources.readMemorySnapshot?.()).resolves.toBeUndefined();
  expect(raw.inspectEngine).not.toHaveBeenCalled();
  a.dispose();
  b.dispose();
});

it('reuses the previous manual device-buffer sample only for the same image resource', async () => {
  const { a, b, args, engine, raw, gate, output, factory } = fixture();
  let resourceId = '00000000-0000-4000-8000-000000000001';
  const wasmCapacityBytes = 65536;
  raw.getLoadedModelResourceId = () => resourceId;
  raw.getNativeModelActivity = () => ({ resourceId, wasmCapacityBytes });

  const generating = a.generate(args);
  gate.resolve(output);
  await generating;

  const snapshot = engineSnapshotFixture();
  vi.mocked(raw.inspectEngine).mockResolvedValueOnce({ status: 'ready', snapshot });
  await engine.resources.inspectMemory?.();
  await b.generate(args);
  const previous = {
    wasmCapacityBytes,
    runtimeProfiles: [snapshot.profile],
    trackedDeviceBufferBytes: snapshot.memory.managerDeviceBufferBytes,
  };
  await expect(engine.resources.readMemorySnapshot?.()).resolves.toEqual(previous);
  vi.mocked(raw.inspectEngine).mockRejectedValueOnce(new Error('Inspection transport failed'));
  await expect(engine.resources.inspectMemory?.()).rejects.toThrow('Inspection transport failed');
  await expect(engine.resources.readMemorySnapshot?.()).resolves.toEqual(previous);

  vi.mocked(raw.inspectEngine).mockResolvedValueOnce({ status: 'unavailable', reason: 'unsupported' });
  await expect(engine.resources.inspectMemory?.()).resolves.toBeUndefined();
  await expect(engine.resources.readMemorySnapshot?.()).resolves.toEqual({ wasmCapacityBytes });

  vi.mocked(raw.inspectEngine).mockResolvedValueOnce({ status: 'ready', snapshot });
  await engine.resources.inspectMemory?.();
  resourceId = '00000000-0000-4000-8000-000000000002';
  factory.mock.calls[0]![0].onResourcesChanged();
  await expect(engine.resources.readMemorySnapshot?.()).resolves.toEqual({ wasmCapacityBytes });
  a.dispose();
  b.dispose();
});

it('bounds a panel inspection without releasing the native client on timeout', async () => {
  vi.useFakeTimers();
  const { a, b, args, engine, raw, gate, output } = fixture();
  using lifetime = {
    [Symbol.dispose]() {
      a.dispose();
      b.dispose();
      vi.useRealTimers();
    },
  };
  const generating = a.generate(args);
  gate.resolve(output);
  await generating;
  const response = Promise.withResolvers<Awaited<ReturnType<ImageClient['inspectEngine']>>>();
  vi.mocked(raw.inspectEngine).mockReturnValueOnce(response.promise);
  const failed = expect(engine.resources.inspectMemory!()).rejects.toThrow('timed out');
  await vi.advanceTimersByTimeAsync(sharedWorkerStartupTimeoutMs);
  await failed;
  response.resolve({ status: 'ready', snapshot: engineSnapshotFixture() });
  expect(engine.resources.getStatus()).toBe('resident');
  expect(raw.release).not.toHaveBeenCalled();
  expect(raw.dispose).not.toHaveBeenCalled();
  void lifetime;
});
