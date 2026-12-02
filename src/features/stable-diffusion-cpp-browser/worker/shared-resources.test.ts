// @vitest-environment node
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import type { BrowserInferenceResourceControl } from '@/01-models/browser-inference-resources';
import { getBrowserInferenceWorkerActualMode, setBrowserInferenceWorkerActualMode, setBrowserInferenceWorkerPreferences } from '@/logic/browser-inference-worker-config';
import { observeSharedInferenceWorkers } from '@/logic/shared-inference-worker-discovery';
import type { SharedWorkerConnection } from '@/utils/shared-worker-connection';
import type { WorkerRemote } from '@/utils/worker-transport';
import { openSharedImageResourceObserver } from './shared-connection';
import { observeImageSharedResources } from './shared-resources';
import { sharedImageResourceRole, sharedImageWorkerEngine, sharedImageWorkerRole, type ImageWorkerModelActivity, type SharedImageResourceWorker } from './types';

vi.mock('@/logic/shared-inference-worker-discovery', () => ({ observeSharedInferenceWorkers: vi.fn() }));
vi.mock('./shared-connection', () => ({ getSharedImageWorkerName: () => 'image-worker', openSharedImageResourceObserver: vi.fn() }));

function preferences({ mode }: { mode: 'dedicated' | 'shared' }): void {
  setBrowserInferenceWorkerPreferences({ modes: { stableDiffusionCppBrowser: mode }, modelPlacement: undefined });
}

function activity({ active, ...models }: ImageWorkerModelActivity & { active: boolean }) {
  return { type: 'naidan-image-shared-activity-v1' as const, active, ...models };
}

function setup() {
  const discoveryStop = vi.fn();
  const localStop = vi.fn();
  const local = {
    getStatus: vi.fn<BrowserInferenceResourceControl['getStatus']>(() => 'idle'),
    getLoadedModels: vi.fn<NonNullable<BrowserInferenceResourceControl['getLoadedModels']>>(() => ({ loadedModelCount: 0 })),
    subscribe: vi.fn<BrowserInferenceResourceControl['subscribe']>(() => localStop),
    release: vi.fn<BrowserInferenceResourceControl['release']>(async () => 'idle'),
    inspectMemory: vi.fn<NonNullable<BrowserInferenceResourceControl['inspectMemory']>>(),
  };
  const hasSharedWorkerConnection = vi.fn(() => false);
  const endpoint = new EventTarget();
  const lifetime = new AbortController();
  const close = vi.fn(() => lifetime.abort());
  const remote = {
    getResourceActivity: vi.fn<SharedImageResourceWorker['getResourceActivity']>().mockResolvedValue(activity({ active: false })),
    inspectResourceMemory: vi.fn<SharedImageResourceWorker['inspectResourceMemory']>(),
    releaseResources: vi.fn<SharedImageResourceWorker['releaseResources']>().mockResolvedValue('released'),
  };
  const workerRemote = remote as unknown as WorkerRemote<SharedImageResourceWorker>;
  const connection: SharedWorkerConnection<SharedImageResourceWorker> = {
    endpoint: endpoint as MessagePort,
    runtimeId: 'image-runtime',
    connectionId: 'image-observer',
    close,
    signal: lifetime.signal,
    remote: workerRemote,
    async call({ operation }) {
      return operation({ remote: workerRemote });
    },
  };
  vi.mocked(observeSharedInferenceWorkers).mockReturnValue(discoveryStop);
  vi.mocked(openSharedImageResourceObserver).mockResolvedValue(connection);
  const resources = observeImageSharedResources({ local, hasSharedWorkerConnection });
  return { resources, local, localStop, hasSharedWorkerConnection, discoveryStop, close, lifetime, remote, endpoint, connection };
}

function announce({ name = 'image-worker', role = sharedImageResourceRole }: { name?: string, role?: string } = {}): void {
  vi.mocked(observeSharedInferenceWorkers).mock.lastCall?.[0].listener({ name, role });
}

beforeEach(() => {
  vi.resetAllMocks();
  vi.stubGlobal('SharedWorker', vi.fn());
  preferences({ mode: 'shared' });
});

afterEach(() => {
  preferences({ mode: 'dedicated' });
  vi.unstubAllGlobals();
});

it('connects a fresh viewer to the matching Worker once, including loading, memory and releases', async () => {
  const { resources, close, discoveryStop, remote, endpoint, local } = setup();
  const resourceId = crypto.randomUUID();
  remote.getResourceActivity.mockResolvedValue(activity({ active: true, loadingResourceId: resourceId }));
  const listener = vi.fn();
  using first = { [Symbol.dispose]: resources.subscribe({ listener }) };
  const stop = resources.subscribe({ listener: vi.fn() });
  expect(observeSharedInferenceWorkers).toHaveBeenCalledOnce();
  expect(openSharedImageResourceObserver).not.toHaveBeenCalled();
  announce({ role: sharedImageWorkerRole });
  announce({ name: 'other-image-worker' });
  expect(openSharedImageResourceObserver).not.toHaveBeenCalled();
  announce();
  announce();
  await vi.waitFor(() => expect(resources.getStatus()).toBe('busy'));
  expect(openSharedImageResourceObserver).toHaveBeenCalledExactlyOnceWith({ name: 'image-worker' });
  expect(resources.getModelActivity?.()).toMatchObject({ loadingModels: [{ resourceId, role: 'image' }] });
  expect(resources.getLoadedModels?.()?.loadedModelCount).toBe(0);
  await expect(resources.inspectMemory?.()).resolves.toBeUndefined();
  expect(remote.inspectResourceMemory).not.toHaveBeenCalled();
  await expect(resources.release()).resolves.toBe('released');
  expect(local.release).toHaveBeenCalledOnce();
  expect(remote.releaseResources).toHaveBeenLastCalledWith({ resourceId: undefined, deadlineAt: expect.any(Number) });

  endpoint.dispatchEvent(new MessageEvent('message', { data: activity({ active: false, resourceId }) }));
  expect(resources.getStatus()).toBe('resident');
  expect(resources.getLoadedModels?.()).toEqual({ loadedModelCount: 1, models: [{ resourceId, role: 'image' }] });
  expect(getBrowserInferenceWorkerActualMode({ engine: sharedImageWorkerEngine })?.mode).toBe('shared');
  const snapshot = { wasmCapacityBytes: 1024, runtimeProfiles: ['webgpu-wasm32-asyncify'], loadedModelCount: 1 } as const;
  remote.inspectResourceMemory.mockResolvedValue({ ...snapshot, runtimeProfiles: [...snapshot.runtimeProfiles] });
  await expect(resources.inspectMemory?.()).resolves.toEqual(snapshot);
  expect(remote.inspectResourceMemory).toHaveBeenCalledExactlyOnceWith({ resourceId });
  await expect(resources.releaseModel?.({ resourceId })).resolves.toBe('released');
  expect(remote.releaseResources).toHaveBeenLastCalledWith({ resourceId, deadlineAt: expect.any(Number) });

  stop();
  expect(listener).toHaveBeenCalled();
  expect(discoveryStop).not.toHaveBeenCalled();
  expect(close).not.toHaveBeenCalled();
  void first;
});

it('drops disconnected inventory and suppresses discovery when a local shared connection exists', async () => {
  const { resources, discoveryStop, localStop, close, lifetime, remote, endpoint, hasSharedWorkerConnection, local } = setup();
  const resourceId = crypto.randomUUID();
  remote.getResourceActivity.mockResolvedValue(activity({ active: false, resourceId }));
  const listener = vi.fn();
  const stop = resources.subscribe({ listener });
  using subscription = { [Symbol.dispose]: stop };
  announce();
  await vi.waitFor(() => expect(resources.getStatus()).toBe('resident'));
  lifetime.abort();
  expect(resources.getStatus()).toBe('idle');
  expect(resources.getLoadedModels?.()?.loadedModelCount).toBe(0);
  expect(getBrowserInferenceWorkerActualMode({ engine: sharedImageWorkerEngine })).toBeUndefined();
  expect(close).toHaveBeenCalledOnce();
  listener.mockClear();
  endpoint.dispatchEvent(new MessageEvent('message', { data: activity({ active: true, resourceId }) }));
  expect(listener).not.toHaveBeenCalled();

  hasSharedWorkerConnection.mockReturnValue(true);
  local.subscribe.mock.lastCall?.[0].listener();
  expect(discoveryStop).toHaveBeenCalledOnce();
  announce();
  expect(openSharedImageResourceObserver).toHaveBeenCalledOnce();
  stop();
  expect(localStop).toHaveBeenCalledOnce();
  void subscription;
});

it('keeps a dedicated model alongside the observed worker, then drops the redundant port on local Shared attach', async () => {
  const { resources, local, close, remote, endpoint, hasSharedWorkerConnection } = setup();
  const dedicatedResourceId = crypto.randomUUID(), sharedResourceId = crypto.randomUUID();
  const owner = {};
  setBrowserInferenceWorkerActualMode({ engine: sharedImageWorkerEngine, owner, mode: 'dedicated', reason: undefined });
  using mode = {
    [Symbol.dispose]() {
      setBrowserInferenceWorkerActualMode({ engine: sharedImageWorkerEngine, owner, mode: undefined, reason: undefined });
    },
  };
  local.getStatus.mockReturnValue('resident');
  local.getLoadedModels.mockReturnValue({ loadedModelCount: 1, models: [{ resourceId: dedicatedResourceId, role: 'image' }] });
  const listener = vi.fn();
  using subscription = { [Symbol.dispose]: resources.subscribe({ listener }) };
  announce();
  await vi.waitFor(() => expect(listener).toHaveBeenCalledOnce());
  expect(getBrowserInferenceWorkerActualMode({ engine: sharedImageWorkerEngine })?.mode).toBe('dedicated');
  endpoint.dispatchEvent(new MessageEvent('message', { data: activity({ active: false, resourceId: sharedResourceId }) }));
  expect(getBrowserInferenceWorkerActualMode({ engine: sharedImageWorkerEngine })?.mode).toBe('mixed');
  expect(resources.getLoadedModels?.()?.loadedModelCount).toBe(2);
  expect(resources.getLoadedModels?.()?.models?.map(model => model.resourceId)).toEqual([dedicatedResourceId, sharedResourceId]);
  local.inspectMemory.mockResolvedValue({ wasmCapacityBytes: 4096, loadedModelCount: 1, trackedDeviceBufferBytes: '4294967296' });
  remote.inspectResourceMemory.mockResolvedValue({ wasmCapacityBytes: 2048, loadedModelCount: 1, runtimeProfiles: ['webgpu-wasm32-asyncify'], trackedDeviceBufferBytes: '8589934592' });
  await expect(resources.inspectMemory?.()).resolves.toMatchObject({ wasmCapacityBytes: 6144, loadedModelCount: 2, trackedDeviceBufferBytes: '12884901888' });

  local.getLoadedModels.mockReturnValue({ loadedModelCount: 1, models: [{ resourceId: sharedResourceId, role: 'image' }] });
  hasSharedWorkerConnection.mockReturnValue(true);
  local.subscribe.mock.lastCall?.[0].listener();
  expect(close).toHaveBeenCalledOnce();
  expect(resources.getLoadedModels?.()?.models?.map(model => model.resourceId)).toEqual([sharedResourceId]);
  await resources.release();
  expect(local.release).toHaveBeenCalledOnce();
  expect(remote.releaseResources).not.toHaveBeenCalled();
  void subscription;
  void mode;
});

it('retries a failed observation using an announcement received while waiting for the first snapshot', async () => {
  const { resources, connection, remote } = setup();
  const initialSnapshot = Promise.withResolvers<never>();
  const firstLifetime = new AbortController();
  const closeFirst = vi.fn(() => firstLifetime.abort());
  const firstConnection = { ...connection, signal: firstLifetime.signal, close: closeFirst };
  const resourceId = crypto.randomUUID();
  remote.getResourceActivity.mockReturnValueOnce(initialSnapshot.promise).mockResolvedValueOnce(activity({ active: false, resourceId }));
  vi.mocked(openSharedImageResourceObserver).mockResolvedValueOnce(firstConnection);
  using subscription = { [Symbol.dispose]: resources.subscribe({ listener: vi.fn() }) };
  announce();
  await vi.waitFor(() => expect(remote.getResourceActivity).toHaveBeenCalledOnce());
  announce();
  initialSnapshot.reject(new Error('The first snapshot timed out'));
  await vi.waitFor(() => expect(resources.getLoadedModels?.()?.models).toEqual([{ resourceId, role: 'image' }]));
  expect(openSharedImageResourceObserver).toHaveBeenCalledTimes(2);
  expect(closeFirst).toHaveBeenCalledOnce();
  void subscription;
});

it('keeps a valid activity notification when the initial snapshot fails', async () => {
  const { resources, close, remote, endpoint } = setup();
  const initialSnapshot = Promise.withResolvers<never>();
  const resourceId = crypto.randomUUID();
  const listener = vi.fn();
  remote.getResourceActivity.mockReturnValueOnce(initialSnapshot.promise);
  using subscription = { [Symbol.dispose]: resources.subscribe({ listener }) };
  announce();
  await vi.waitFor(() => expect(remote.getResourceActivity).toHaveBeenCalledOnce());
  endpoint.dispatchEvent(new MessageEvent('message', { data: activity({ active: false, resourceId }) }));
  announce();
  initialSnapshot.reject(new Error('The first snapshot timed out'));
  await expect(initialSnapshot.promise).rejects.toThrow('timed out');
  await Promise.resolve();
  expect(resources.getLoadedModels?.()?.models).toEqual([{ resourceId, role: 'image' }]);
  expect(openSharedImageResourceObserver).toHaveBeenCalledOnce();
  expect(close).not.toHaveBeenCalled();
  void subscription;
});

it('uses the shared idle Wasm snapshot without requesting a manual inspection', async () => {
  const { resources, remote, endpoint } = setup();
  const resourceId = crypto.randomUUID();
  remote.getResourceActivity.mockResolvedValueOnce(activity({ active: false, resourceId, wasmCapacityBytes: 4096 }));
  using subscription = { [Symbol.dispose]: resources.subscribe({ listener: vi.fn() }) };
  announce();
  await vi.waitFor(() => expect(resources.getStatus()).toBe('resident'));
  await expect(resources.readMemorySnapshot?.()).resolves.toEqual({ loadedModelCount: 1, wasmCapacityBytes: 4096 });
  expect(remote.inspectResourceMemory).not.toHaveBeenCalled();

  remote.inspectResourceMemory.mockResolvedValueOnce({ loadedModelCount: 1, wasmCapacityBytes: 4096, runtimeProfiles: ['webgpu-wasm32-asyncify'], trackedDeviceBufferBytes: '1234' });
  await expect(resources.inspectMemory?.()).resolves.toMatchObject({ trackedDeviceBufferBytes: '1234' });
  remote.inspectResourceMemory.mockRejectedValueOnce(new Error('Temporary transport failure'));
  await expect(resources.inspectMemory?.()).rejects.toThrow('Temporary transport failure');
  endpoint.dispatchEvent(new MessageEvent('message', { data: activity({ active: false, resourceId, wasmCapacityBytes: 8192 }) }));
  await expect(resources.readMemorySnapshot?.()).resolves.toMatchObject({ wasmCapacityBytes: 8192, trackedDeviceBufferBytes: '1234' });
  endpoint.dispatchEvent(new MessageEvent('message', { data: activity({ active: false, resourceId: crypto.randomUUID(), wasmCapacityBytes: 2048 }) }));
  await expect(resources.readMemorySnapshot?.()).resolves.toEqual({ loadedModelCount: 1, wasmCapacityBytes: 2048 });
  expect(remote.inspectResourceMemory).toHaveBeenCalledTimes(2);
  void subscription;
});

it('starts discovery only while subscribed with Shared configured and abandons a pending connection', async () => {
  const { resources, close, discoveryStop, connection } = setup();
  const pending = Promise.withResolvers<Awaited<ReturnType<typeof openSharedImageResourceObserver>>>();
  vi.mocked(openSharedImageResourceObserver).mockReturnValueOnce(pending.promise);
  preferences({ mode: 'dedicated' });
  const stop = resources.subscribe({ listener: vi.fn() });
  using subscription = { [Symbol.dispose]: stop };
  expect(observeSharedInferenceWorkers).not.toHaveBeenCalled();
  preferences({ mode: 'shared' });
  announce();
  expect(openSharedImageResourceObserver).toHaveBeenCalledOnce();
  preferences({ mode: 'dedicated' });
  expect(discoveryStop).toHaveBeenCalledOnce();
  pending.resolve(connection);
  await vi.waitFor(() => expect(close).toHaveBeenCalledOnce());
  expect(resources.getStatus()).toBe('idle');
  void subscription;
});
