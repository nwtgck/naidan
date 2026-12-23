import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { requestFixture } from '@/features/stable-diffusion-cpp-browser/test-fixtures';
import { engineSnapshotFixture } from '@/features/stable-diffusion-cpp-browser/test-utils/engine-state.test-support';
import type { WorkerResult } from '@/features/stable-diffusion-cpp-browser/types';
import { createSharedImageOwner } from './shared-owner';
import { sharedImageActivitySchema, sharedImageResourcesReleasedSchema, type ImageWorkerModelActivity, type SharedImageWorker } from './types';
import { sharedWorkerStartupTimeoutMs, type SharedWorkerServerConnection } from '@/utils/shared-worker-connection';

type ReportModelActivity = ({ activity }: { activity: ImageWorkerModelActivity }) => void;

const mocks = vi.hoisted(() => ({
  create: vi.fn(),
  cancel: vi.fn(),
  generate: vi.fn(),
  inspect: vi.fn(),
  release: vi.fn(),
  encodeImagePixels: vi.fn(),
  reportModelActivity: undefined as ReportModelActivity | undefined,
}));
vi.mock('./impl', () => ({
  createImageWorker: mocks.create,
}));
vi.mock('./image-output', () => ({ encodeImagePixels: mocks.encodeImagePixels }));
const result: WorkerResult = { cancelled: true, modelResident: true };

beforeEach(() => {
  vi.resetAllMocks();
  mocks.reportModelActivity = undefined;
  mocks.create.mockImplementation(({ reportModelActivity }: { reportModelActivity?: ReportModelActivity }) => {
    mocks.reportModelActivity = reportModelActivity;
    return {
      cancel: mocks.cancel,
      generate: mocks.generate,
      inspectEngine: mocks.inspect,
      releaseIdle: mocks.release,
      isFailed: () => false,
    };
  });
  mocks.generate.mockResolvedValue(result);
  mocks.inspect.mockResolvedValue({ status: 'unavailable', reason: 'released' });
});

afterEach(() => vi.unstubAllGlobals());

function connectionFixture({ connectionId, isOwnerAlive = async () => true }: {
  connectionId: string, isOwnerAlive?: () => Promise<boolean>,
}) {
  const channel = new MessageChannel();
  const controller = new AbortController();
  const connection: SharedWorkerServerConnection = { endpoint: channel.port1, connectionId, signal: controller.signal, isOwnerAlive, revoke: () => controller.abort() };
  return {
    connection,
    notices: channel.port2,
    detach: () => controller.abort(),
    [Symbol.dispose]() {
      controller.abort();
      channel.port1.close();
      channel.port2.close();
    },
  };
}

function attach({ owner, connectionId, isOwnerAlive }: {
  owner: ReturnType<typeof createSharedImageOwner>, connectionId: string, isOwnerAlive?: () => Promise<boolean>,
}) {
  const link = connectionFixture({ connectionId, isOwnerAlive });
  return { ...link, api: owner.createApi({ connection: link.connection }) };
}

function managedRequest({ repository = 'org/first', lastModified = 1 }: { repository?: string, lastModified?: number } = {}): Parameters<SharedImageWorker['generate']>[0] {
  const fixture = requestFixture();
  return {
    request: {
      ...fixture,
      runId: 1,
      sessionId: '1',
      models: fixture.models.map(model => ({ ...model, file: new File([model.file], model.file.name, { lastModified }) })),
    },
    managedSources: {
      models: fixture.models.map(model => ({
        primary: { kind: 'opfs', path: `models/huggingface.co/${repository}/resolve/main/${model.file.name}` },
        companions: [],
      })),
      loras: [],
    },
  };
}

function releaseRequest({ resourceId }: { resourceId: string | undefined }): Parameters<SharedImageWorker['releaseResources']>[0] {
  return { resourceId, deadlineAt: Date.now() + sharedWorkerStartupTimeoutMs };
}

it('keeps native ownership until cancellation settles and reuses a markerless OPFS model across ports', async () => {
  const owner = createSharedImageOwner({ shutdown: vi.fn() });
  using first = attach({ owner, connectionId: 'first' });
  using second = attach({ owner, connectionId: 'second' });
  const request = managedRequest();
  const pending = Promise.withResolvers<WorkerResult>();
  mocks.generate.mockReturnValueOnce(pending.promise);
  const running = first.api.generate(request, vi.fn());
  await Promise.resolve();

  const control = { type: 'naidan-image-cancel-v1', runId: 1 } as const;
  second.api.cancel({ control });
  expect(mocks.cancel).not.toHaveBeenCalled();
  first.detach();
  expect(mocks.cancel).toHaveBeenCalledWith({ control });
  await expect(second.api.generate(request, vi.fn())).rejects.toThrow('Image engine is busy');
  pending.resolve(result);
  await expect(running).resolves.toEqual(result);

  await expect(second.api.generate(managedRequest(), vi.fn())).resolves.toEqual(result);
  expect(mocks.create).toHaveBeenCalledOnce();
  expect(mocks.release).not.toHaveBeenCalled();
});

it('starts fresh on another port after the image worker discarded a cancelled load', async () => {
  const owner = createSharedImageOwner({ shutdown: vi.fn() });
  using first = attach({ owner, connectionId: 'first' });
  using second = attach({ owner, connectionId: 'second' });
  mocks.generate.mockResolvedValueOnce({ cancelled: true, modelResident: false });
  await expect(first.api.generate(managedRequest(), vi.fn())).resolves.toEqual({ cancelled: true, modelResident: false });
  await expect(first.api.inspectEngine()).resolves.toEqual({ status: 'unavailable', reason: 'not-loaded' });
  await second.api.generate(managedRequest(), vi.fn());
  expect(mocks.create).toHaveBeenCalledTimes(2);
  expect(mocks.release).not.toHaveBeenCalled();
});

it('reloads identical basenames from distinct repositories and same-path files with changed metadata', async () => {
  const owner = createSharedImageOwner({ shutdown: vi.fn() });
  using first = attach({ owner, connectionId: 'first' });
  using second = attach({ owner, connectionId: 'second' });
  const initial = managedRequest();
  const differentRepository = managedRequest({ repository: 'org/second' });
  const updated = managedRequest({ repository: 'org/second', lastModified: 2 });

  await first.api.generate(initial, vi.fn());
  await second.api.generate(differentRepository, vi.fn());
  await first.api.generate(updated, vi.fn());

  expect(mocks.create).toHaveBeenCalledTimes(3);
  expect(mocks.release).toHaveBeenCalledTimes(2);
  expect(mocks.generate.mock.calls[0]?.[0].models[0].file).toBe(initial.request.models[0]?.file);
  expect(mocks.generate.mock.calls[1]?.[0].models[0].file).toBe(differentRepository.request.models[0]?.file);
  expect(mocks.generate.mock.calls[2]?.[0].models[0].file).toBe(updated.request.models[0]?.file);
});

it('gives unmanaged Files separate resident generations despite matching client identifiers', async () => {
  const owner = createSharedImageOwner({ shutdown: vi.fn() });
  using first = attach({ owner, connectionId: 'first' });
  using second = attach({ owner, connectionId: 'second' });
  const request = { ...requestFixture(), runId: 1, sessionId: '1' };
  await first.api.generate({ request }, vi.fn());
  await second.api.generate({ request }, vi.fn());

  expect(mocks.create).toHaveBeenCalledTimes(2);
  expect(mocks.release).toHaveBeenCalledOnce();
  await expect(first.api.inspectEngine()).resolves.toEqual({ status: 'unavailable', reason: 'not-loaded' });
  expect(mocks.inspect).not.toHaveBeenCalled();
  await first.api.releaseResident();
  expect(mocks.release).toHaveBeenCalledOnce();
  await second.api.inspectEngine();
  expect(mocks.inspect).toHaveBeenCalledOnce();
});

it('releases explicitly once remaining attached ports are proven gone', async () => {
  const isOwnerAlive = vi.fn<() => Promise<boolean>>().mockResolvedValueOnce(true).mockResolvedValueOnce(false);
  const owner = createSharedImageOwner({ shutdown: vi.fn() });
  using first = attach({ owner, connectionId: 'first' });
  using second = attach({ owner, connectionId: 'second', isOwnerAlive });
  await first.api.generate(managedRequest(), vi.fn());
  await second.api.generate(managedRequest(), vi.fn());
  expect(isOwnerAlive).not.toHaveBeenCalled();
  await first.api.releaseResident();
  expect(mocks.release).not.toHaveBeenCalled();

  await first.api.generate(managedRequest(), vi.fn());
  await first.api.releaseResident();
  expect(isOwnerAlive).toHaveBeenCalledTimes(2);
  expect(mocks.release).toHaveBeenCalledOnce();
});

it('stops another port, drains generation and releases the Shared runtime without revoking either connection', async () => {
  const owner = createSharedImageOwner({ shutdown: vi.fn() });
  using first = attach({ owner, connectionId: 'first' });
  using second = attach({ owner, connectionId: 'second' });
  const stopNotice = Promise.withResolvers<unknown>();
  second.notices.addEventListener('message', event => {
    if (sharedImageResourcesReleasedSchema.safeParse(event.data).success) {
      stopNotice.resolve(event.data);
    }
  });
  second.notices.start();
  await first.api.generate(managedRequest(), vi.fn());
  const native = Promise.withResolvers<WorkerResult>();
  const cleanup = Promise.withResolvers<void>();
  mocks.generate.mockReturnValueOnce(native.promise);
  mocks.release.mockReturnValueOnce(cleanup.promise);
  const generation = second.api.generate(managedRequest(), vi.fn());
  await vi.waitFor(() => expect(mocks.generate).toHaveBeenCalledTimes(2));
  const releasing = first.api.releaseResources(releaseRequest({ resourceId: undefined }));
  await vi.waitFor(() => expect(mocks.cancel).toHaveBeenCalledExactlyOnceWith({ control: { type: 'naidan-image-cancel-v1', runId: 1 } }));
  expect(mocks.release).not.toHaveBeenCalled();
  native.resolve(result);
  await expect(generation).resolves.toEqual({ cancelled: true, modelResident: false });
  await vi.waitFor(() => expect(mocks.release).toHaveBeenCalledOnce());
  await expect(first.api.generate(managedRequest(), vi.fn())).rejects.toThrow('busy');
  cleanup.resolve();
  await expect(releasing).resolves.toBe('released');
  await expect(stopNotice.promise).resolves.toEqual({ type: 'naidan-image-resources-released-v1' });
  await expect(second.api.inspectEngine()).resolves.toEqual({ status: 'unavailable', reason: 'not-loaded' });
  await expect(second.api.generate(managedRequest(), vi.fn())).resolves.toEqual(result);
  expect(mocks.create).toHaveBeenCalledTimes(2);
});

it('reports loading and running model activity to attached ports and replays current activity on attach', async () => {
  const owner = createSharedImageOwner({ shutdown: vi.fn() });
  using producer = attach({ owner, connectionId: 'producer' });
  const native = Promise.withResolvers<WorkerResult>();
  mocks.generate.mockReturnValueOnce(native.promise);
  const generation = producer.api.generate(managedRequest(), vi.fn());
  await vi.waitFor(() => expect(mocks.generate).toHaveBeenCalledOnce());

  using observer = attach({ owner, connectionId: 'observer' });
  const activity: [boolean, string | undefined, string | undefined, string | undefined, number | undefined][] = [];
  observer.notices.addEventListener('message', event => {
    const update = sharedImageActivitySchema.safeParse(event.data);
    if (update.success) {
      const { active, resourceId, loadingResourceId, runningResourceId, wasmCapacityBytes } = update.data;
      activity.push([active, resourceId, loadingResourceId, runningResourceId, wasmCapacityBytes]);
    }
  });
  observer.notices.start();
  await observer.api.probe({ file: new File([new Uint8Array([42])], 'probe'), profile: 'webgpu-wasm32-asyncify' });
  await vi.waitFor(() => expect(activity).toEqual([[true, undefined, undefined, undefined, undefined]]));
  const resourceId = crypto.randomUUID();
  expect(mocks.reportModelActivity).toBeTypeOf('function');
  mocks.reportModelActivity?.({ activity: { loadingResourceId: resourceId } });
  await vi.waitFor(() => expect(activity.at(-1)).toEqual([true, undefined, resourceId, undefined, undefined]));
  mocks.reportModelActivity?.({ activity: { resourceId, runningResourceId: resourceId } });
  await vi.waitFor(() => expect(activity.at(-1)).toEqual([true, resourceId, undefined, resourceId, undefined]));

  using late = attach({ owner, connectionId: 'late' });
  const current = Promise.withResolvers<unknown>();
  late.notices.addEventListener('message', event => current.resolve(event.data), { once: true });
  late.notices.start();
  await late.api.probe({ file: new File([new Uint8Array([42])], 'probe'), profile: 'webgpu-wasm32-asyncify' });
  await expect(current.promise).resolves.toMatchObject({ active: true, resourceId, runningResourceId: resourceId });
  mocks.reportModelActivity?.({ activity: { resourceId, wasmCapacityBytes: 65536 } });
  native.resolve(result);
  await generation;
  await vi.waitFor(() => expect(activity.at(-1)).toEqual([false, resourceId, undefined, undefined, 65536]));
  await expect(producer.api.releaseResources(releaseRequest({ resourceId }))).resolves.toBe('released');
  await vi.waitFor(() => expect(activity.at(-1)).toEqual([false, undefined, undefined, undefined, undefined]));
});

it('only stops the selected Shared model, including while another model replaces it', async () => {
  const owner = createSharedImageOwner({ shutdown: vi.fn() });
  using first = attach({ owner, connectionId: 'first' });
  using second = attach({ owner, connectionId: 'second' });
  const loaded: string[] = [];
  const activity: (ImageWorkerModelActivity & { active: boolean })[] = [];
  first.notices.addEventListener('message', event => {
    const update = sharedImageActivitySchema.safeParse(event.data);
    const resourceId = update.success ? update.data.resourceId : undefined;
    if (update.success) {
      activity.push(update.data);
    }
    if (resourceId !== undefined && !loaded.includes(resourceId)) {
      loaded.push(resourceId);
    }
  });
  first.notices.start();
  const originalResourceId = crypto.randomUUID();
  mocks.generate.mockImplementationOnce(async () => {
    mocks.reportModelActivity?.({ activity: { resourceId: originalResourceId, runningResourceId: originalResourceId } });
    return result;
  });
  await first.api.generate(managedRequest(), vi.fn());
  await vi.waitFor(() => expect(loaded).toHaveLength(1));
  const firstResourceId = loaded[0]!;

  const cleanup = Promise.withResolvers<void>();
  const native = Promise.withResolvers<WorkerResult>();
  using settle = {
    [Symbol.dispose]() {
      cleanup.resolve();
      native.resolve(result);
    },
  };
  mocks.release.mockReturnValueOnce(cleanup.promise);
  const nextResourceId = crypto.randomUUID();
  mocks.generate.mockImplementationOnce(() => {
    mocks.reportModelActivity?.({ activity: { loadingResourceId: nextResourceId } });
    mocks.reportModelActivity?.({ activity: { resourceId: nextResourceId, runningResourceId: nextResourceId } });
    return native.promise;
  });
  const pending = second.api.generate(managedRequest({ repository: 'org/second' }), vi.fn());
  await vi.waitFor(() => expect(mocks.release).toHaveBeenCalledOnce());
  await vi.waitFor(() => expect(activity.at(-1)).toMatchObject({ active: true, resourceId: firstResourceId }));
  expect(activity.at(-1)?.runningResourceId).toBeUndefined();
  await expect(first.api.releaseResources(releaseRequest({ resourceId: firstResourceId }))).resolves.toBe('busy');
  expect(mocks.cancel).not.toHaveBeenCalled();
  cleanup.resolve();
  await vi.waitFor(() => expect(loaded).toHaveLength(2));
  await expect(first.api.releaseResources(releaseRequest({ resourceId: firstResourceId }))).resolves.toBe('idle');
  expect(mocks.cancel).not.toHaveBeenCalled();

  await expect(first.api.releaseResources({ ...releaseRequest({ resourceId: loaded[1]! }), idleOnly: true })).resolves.toBe('busy');
  expect(mocks.cancel).not.toHaveBeenCalled();
  const releasing = first.api.releaseResources(releaseRequest({ resourceId: loaded[1]! }));
  await vi.waitFor(() => expect(mocks.cancel).toHaveBeenCalledOnce());
  native.resolve(result);
  await expect(pending).resolves.toEqual({ cancelled: true, modelResident: false });
  await expect(releasing).resolves.toBe('released');
  expect(mocks.release).toHaveBeenCalledTimes(2);
  void settle;
});

it('rejects overlapping global and same-model releases while announcing the accepted scope once', async () => {
  const owner = createSharedImageOwner({ shutdown: vi.fn() });
  using first = attach({ owner, connectionId: 'first' });
  using second = attach({ owner, connectionId: 'second' });
  const resourceId = crypto.randomUUID();
  const notices = vi.fn();
  second.notices.addEventListener('message', event => {
    const update = sharedImageResourcesReleasedSchema.safeParse(event.data);
    if (update.success) {
      notices(update.data);
    }
  });
  second.notices.start();
  mocks.generate.mockImplementationOnce(async () => {
    mocks.reportModelActivity?.({ activity: { resourceId } });
    return result;
  });
  await first.api.generate(managedRequest(), vi.fn());
  await second.api.generate(managedRequest(), vi.fn());
  const cleanup = Promise.withResolvers<void>();
  using settle = {
    [Symbol.dispose]() {
      cleanup.resolve();
    },
  };
  mocks.release.mockReturnValueOnce(cleanup.promise);
  const scoped = first.api.releaseResources(releaseRequest({ resourceId }));
  await vi.waitFor(() => expect(mocks.release).toHaveBeenCalledOnce());
  await expect(second.api.releaseResources(releaseRequest({ resourceId: undefined }))).resolves.toBe('busy');
  await expect(second.api.releaseResources(releaseRequest({ resourceId }))).resolves.toBe('busy');
  expect(notices).not.toHaveBeenCalled();
  cleanup.resolve();
  await expect(scoped).resolves.toBe('released');
  await vi.waitFor(() => expect(notices).toHaveBeenCalledExactlyOnceWith({ type: 'naidan-image-resources-released-v1', resourceId }));
  expect(mocks.release).toHaveBeenCalledOnce();
  void settle;
});

it('rejects a release first received after its deadline before stopping or unloading the model', async () => {
  const owner = createSharedImageOwner({ shutdown: vi.fn() });
  using producer = attach({ owner, connectionId: 'producer' });
  using controller = attach({ owner, connectionId: 'controller' });
  const native = Promise.withResolvers<WorkerResult>();
  using settle = {
    [Symbol.dispose]() {
      native.resolve(result);
    },
  };
  mocks.generate.mockReturnValueOnce(native.promise);
  const generation = producer.api.generate(managedRequest(), vi.fn());
  await vi.waitFor(() => expect(mocks.generate).toHaveBeenCalledOnce());
  const expired = { resourceId: undefined, deadlineAt: Date.now() - 1 };
  await expect(controller.api.releaseResources(expired)).rejects.toThrow('expired');
  expect(mocks.cancel).not.toHaveBeenCalled();
  native.resolve(result);
  await expect(generation).resolves.toEqual(result);
  await expect(controller.api.releaseResources(expired)).rejects.toThrow('expired');
  expect(mocks.release).not.toHaveBeenCalled();
  void settle;
});

it('allows a late observer to measure the exact idle Shared resource without binding it as an owner', async () => {
  const owner = createSharedImageOwner({ shutdown: vi.fn() });
  using producer = attach({ owner, connectionId: 'producer' });
  const resourceId = crypto.randomUUID();
  const finished = Promise.withResolvers<WorkerResult>();
  using settle = {
    [Symbol.dispose]() {
      finished.resolve(result);
    },
  };
  mocks.generate.mockImplementationOnce(() => {
    mocks.reportModelActivity?.({ activity: { resourceId, runningResourceId: resourceId } });
    return finished.promise;
  });
  const generation = producer.api.generate(managedRequest(), vi.fn());
  await vi.waitFor(() => expect(mocks.generate).toHaveBeenCalledOnce());
  using observer = attach({ owner, connectionId: 'observer' });
  await expect(observer.api.inspectResourceMemory({ resourceId })).resolves.toBeUndefined();
  finished.resolve(result);
  await generation;
  await expect(observer.api.inspectEngine()).resolves.toEqual({ status: 'unavailable', reason: 'not-loaded' });
  await expect(observer.api.inspectResourceMemory({ resourceId: crypto.randomUUID() })).resolves.toBeUndefined();
  expect(mocks.inspect).not.toHaveBeenCalled();

  mocks.inspect.mockRejectedValueOnce(new Error('Measurement failed'));
  await expect(observer.api.inspectResourceMemory({ resourceId })).rejects.toThrow('Measurement failed');
  const snapshot = engineSnapshotFixture();
  mocks.inspect.mockResolvedValueOnce({ status: 'ready', snapshot });
  await expect(observer.api.inspectResourceMemory({ resourceId })).resolves.toEqual({
    wasmCapacityBytes: snapshot.wasmCapacityBytes,
    loadedModelCount: 1,
    runtimeProfiles: [snapshot.profile],
    trackedDeviceBufferBytes: snapshot.memory.managerDeviceBufferBytes,
  });
  expect(mocks.create).toHaveBeenCalledOnce();
  void settle;
});

it('retains a resident image through a producer reload until the last observing tab leaves', async () => {
  const shutdown = vi.fn();
  const owner = createSharedImageOwner({ shutdown });
  using producer = attach({ owner, connectionId: 'producer' });
  const resourceId = crypto.randomUUID();
  await producer.api.generate(managedRequest(), vi.fn());
  mocks.reportModelActivity?.({ activity: { resourceId } });
  using observer = connectionFixture({ connectionId: 'observer' });
  const resources = owner.createObserverApi({ connection: observer.connection });
  producer.detach();
  await expect(resources.getResourceActivity()).resolves.toMatchObject({ active: false, resourceId });
  expect(mocks.release).not.toHaveBeenCalled();
  using reloaded = connectionFixture({ connectionId: 'reloaded' });
  const returningPage = owner.createObserverApi({ connection: reloaded.connection });
  observer.detach();
  await expect(returningPage.getResourceActivity()).resolves.toMatchObject({ resourceId });
  expect(shutdown).not.toHaveBeenCalled();
  reloaded.detach();
  await vi.waitFor(() => expect(shutdown).toHaveBeenCalledOnce());
  expect(mocks.release).toHaveBeenCalledOnce();
});

it('rejects an observer before inference starts and retires the empty worker on disconnect', async () => {
  const shutdown = vi.fn(), onInferenceSettled = vi.fn();
  const owner = createSharedImageOwner({ shutdown, onInferenceSettled });
  using observer = connectionFixture({ connectionId: 'observer' });
  expect(() => owner.createObserverApi({ connection: observer.connection })).toThrow('No running image worker to observe');
  expect(mocks.create).not.toHaveBeenCalled();
  using producer = attach({ owner, connectionId: 'producer' });
  const resourceId = crypto.randomUUID();
  await producer.api.generate(managedRequest(), vi.fn());
  mocks.reportModelActivity?.({ activity: { resourceId } });
  expect(onInferenceSettled).toHaveBeenCalledOnce();

  const resources = owner.createObserverApi({ connection: observer.connection });
  expect(Object.keys(resources).sort()).toEqual(['getResourceActivity', 'inspectResourceMemory', 'releaseResources']);
  await expect(resources.getResourceActivity()).resolves.toMatchObject({ active: false, resourceId });
  const snapshot = engineSnapshotFixture();
  mocks.inspect.mockResolvedValueOnce({ status: 'ready', snapshot });
  await expect(resources.inspectResourceMemory({ resourceId })).resolves.toMatchObject({ wasmCapacityBytes: snapshot.wasmCapacityBytes });
  await expect(resources.releaseResources(releaseRequest({ resourceId }))).resolves.toBe('released');
  await expect(resources.getResourceActivity()).resolves.toMatchObject({ active: false, resourceId: undefined });
  expect(mocks.release).toHaveBeenCalledOnce();

  producer.detach();
  expect(observer.connection.signal.aborted).toBe(true);
  await vi.waitFor(() => expect(shutdown).toHaveBeenCalledOnce());
});

it('lets a resource-only late observer see a model loading in an existing inference', async () => {
  const owner = createSharedImageOwner({ shutdown: vi.fn() });
  using producer = attach({ owner, connectionId: 'producer' });
  const pending = Promise.withResolvers<WorkerResult>();
  mocks.generate.mockReturnValueOnce(pending.promise);
  const running = producer.api.generate(managedRequest(), vi.fn());
  await vi.waitFor(() => expect(mocks.generate).toHaveBeenCalledOnce());
  const loadingResourceId = crypto.randomUUID();
  mocks.reportModelActivity?.({ activity: { loadingResourceId } });
  using observer = connectionFixture({ connectionId: 'observer' });
  const resources = owner.createObserverApi({ connection: observer.connection });
  await expect(resources.getResourceActivity()).resolves.toMatchObject({ active: true, loadingResourceId, resourceId: undefined });
  observer.detach();
  expect(producer.connection.signal.aborted).toBe(false);
  expect(mocks.cancel).not.toHaveBeenCalled();
  pending.resolve(result);
  await running;
});

it('retires a previously observed worker when its final inference port leaves after the observer', async () => {
  const shutdown = vi.fn();
  const owner = createSharedImageOwner({ shutdown });
  using producer = attach({ owner, connectionId: 'producer' });
  await producer.api.generate(managedRequest(), vi.fn());
  using observer = connectionFixture({ connectionId: 'observer' });
  owner.createObserverApi({ connection: observer.connection });
  observer.detach();
  expect(shutdown).not.toHaveBeenCalled();
  producer.detach();
  await vi.waitFor(() => expect(shutdown).toHaveBeenCalledOnce());
});

it('retires an unowned resident worker when an observer hello arrives after the final inference port left', async () => {
  const shutdown = vi.fn();
  const owner = createSharedImageOwner({ shutdown });
  using producer = attach({ owner, connectionId: 'producer' });
  await producer.api.generate(managedRequest(), vi.fn());
  producer.detach();
  using observer = connectionFixture({ connectionId: 'observer' });
  expect(() => owner.createObserverApi({ connection: observer.connection })).toThrow('No running image worker to observe');
  await vi.waitFor(() => expect(shutdown).toHaveBeenCalledOnce());
});

it('drains and releases in-flight inference after the final inference port leaves without an observer hello', async () => {
  const shutdown = vi.fn(), onInferenceSettled = vi.fn();
  const owner = createSharedImageOwner({ shutdown, onInferenceSettled });
  using producer = attach({ owner, connectionId: 'producer' });
  const native = Promise.withResolvers<WorkerResult>(), cleanup = Promise.withResolvers<void>();
  using settle = {
    [Symbol.dispose]() {
      native.resolve(result);
      cleanup.resolve();
    },
  };
  mocks.generate.mockReturnValueOnce(native.promise);
  mocks.release.mockReturnValueOnce(cleanup.promise);
  const generation = producer.api.generate(managedRequest(), vi.fn());
  await vi.waitFor(() => expect(mocks.generate).toHaveBeenCalledOnce());

  // The observer document can keep the Worker alive while its handshake never arrives.
  producer.detach();
  expect(mocks.cancel).toHaveBeenCalledOnce();
  expect(mocks.release).not.toHaveBeenCalled();
  expect(shutdown).not.toHaveBeenCalled();
  native.resolve(result);
  await generation;
  expect(mocks.release).toHaveBeenCalledOnce();
  expect(shutdown).not.toHaveBeenCalled();
  expect(onInferenceSettled).not.toHaveBeenCalled();
  cleanup.resolve();
  await vi.waitFor(() => expect(shutdown).toHaveBeenCalledOnce());
  void settle;
});

it('allows an attached replacement inference port to wait for the old native context without retiring the worker', async () => {
  const shutdown = vi.fn();
  const owner = createSharedImageOwner({ shutdown });
  using first = attach({ owner, connectionId: 'first' });
  await first.api.generate(managedRequest(), vi.fn());
  using replacement = attach({ owner, connectionId: 'replacement' });
  first.detach();
  const cleanup = Promise.withResolvers<void>();
  using settle = {
    [Symbol.dispose]() {
      cleanup.resolve();
    },
  };
  mocks.release.mockReturnValueOnce(cleanup.promise);
  const next = replacement.api.generate(managedRequest({ repository: 'org/replacement' }), vi.fn());
  await vi.waitFor(() => expect(mocks.release).toHaveBeenCalledOnce());
  expect(mocks.generate).toHaveBeenCalledOnce();
  expect(shutdown).not.toHaveBeenCalled();
  cleanup.resolve();
  await expect(next).resolves.toEqual(result);
  expect(mocks.generate).toHaveBeenCalledTimes(2);
  expect(shutdown).not.toHaveBeenCalled();
  void settle;
});

it('rejects a Shared realm whose canvas cannot encode the generated PNG', async () => {
  const requestAdapter = vi.fn();
  vi.stubGlobal('navigator', { gpu: { requestAdapter } });
  vi.stubGlobal('FileReaderSync', class {
    readAsArrayBuffer() {
      return new Uint8Array([42]).buffer;
    }
  });
  vi.stubGlobal('DecompressionStream', vi.fn());
  vi.stubGlobal('createImageBitmap', vi.fn());
  mocks.encodeImagePixels.mockRejectedValue(new Error('Missing 2D rendering'));
  const owner = createSharedImageOwner({ shutdown: vi.fn() });
  using client = attach({ owner, connectionId: 'first' });
  const profile = 'webgpu-wasm32-asyncify';

  await expect(client.api.probe({ file: new File([new Uint8Array([42])], 'probe'), profile })).resolves.toBe(false);
  expect(mocks.encodeImagePixels).toHaveBeenCalledOnce();
  expect(requestAdapter).not.toHaveBeenCalled();
  expect(mocks.generate).not.toHaveBeenCalled();
});
