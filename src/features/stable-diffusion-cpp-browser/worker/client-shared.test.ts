import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { getBrowserInferenceWorkerActualMode, getBrowserInferenceWorkerAvailability, setBrowserInferenceWorkerPreferences } from '@/logic/browser-inference-worker-config';
import { SharedWorkerConnectionError, sharedWorkerStartupTimeoutMs } from '@/utils/shared-worker-connection';
import { requestFixture } from '@/features/stable-diffusion-cpp-browser/test-fixtures';
import type { WorkerResult } from '@/features/stable-diffusion-cpp-browser/types';
import { createImageClient } from './client-hosted';
import { sharedImageEngineBusyMessage, type ImageWorkerModelActivity, type SharedImageWorker } from './types';
import { createOwnedImageEngine } from '@/features/stable-diffusion-cpp-browser/inference/owned-engine';

const mocks = vi.hoisted(() => ({
  open: vi.fn(),
  shared: vi.fn(),
  dedicated: vi.fn(),
  dedicatedGenerate: vi.fn(),
  terminate: vi.fn(),
  close: vi.fn(),
  releaseResident: vi.fn(),
  releaseResources: vi.fn(),
  inspectResourceMemory: vi.fn(),
  probe: vi.fn(),
  generate: vi.fn(),
  endpoints: [] as EventTarget[],
}));
vi.mock('@/utils/shared-worker-connection', async importOriginal => ({
  ...await importOriginal<typeof import('@/utils/shared-worker-connection')>(),
  openSharedWorkerConnection: mocks.open,
}));
vi.mock('@/utils/worker-transport', async importOriginal => ({
  ...await importOriginal<typeof import('@/utils/worker-transport')>(),
  wrapWorkerRemote: () => ({ generate: mocks.dedicatedGenerate }),
  releaseWorkerRemote: () => {},
}));

const finished: WorkerResult = { cancelled: true, modelResident: true };
const firstResourceId = '00000000-0000-4000-8000-000000000001';
const secondResourceId = '00000000-0000-4000-8000-000000000002';

beforeEach(() => {
  vi.resetAllMocks();
  mocks.endpoints.length = 0;
  vi.stubGlobal('Worker', class extends EventTarget {
    constructor() {
      super();
      mocks.dedicated();
    }

    terminate() {
      mocks.terminate();
    }
  });
  vi.stubGlobal('SharedWorker', class {
    constructor() {
      mocks.shared();
    }
  });
  setBrowserInferenceWorkerPreferences({ modes: { stableDiffusionCppBrowser: 'shared' }, modelPlacement: undefined });
  mocks.probe.mockResolvedValue(true);
  mocks.generate.mockResolvedValue(finished);
  mocks.dedicatedGenerate.mockResolvedValue(finished);
  mocks.open.mockImplementation(async () => {
    const controller = new AbortController();
    const endpoint = new EventTarget();
    mocks.endpoints.push(endpoint);
    return {
      signal: controller.signal,
      endpoint,
      close() {
        if (controller.signal.aborted) {
          return;
        }
        mocks.close();
        controller.abort(new SharedWorkerConnectionError({ reason: 'closed' }));
      },
      async call<T>({ operation }: { operation: ({ remote }: { remote: Pick<SharedImageWorker, 'probe' | 'generate' | 'releaseResident' | 'releaseResources' | 'inspectResourceMemory'> }) => Promise<T> }) {
        return operation({ remote: { probe: mocks.probe, generate: mocks.generate, releaseResident: mocks.releaseResident, releaseResources: mocks.releaseResources, inspectResourceMemory: mocks.inspectResourceMemory } });
      },
    };
  });
});

afterEach(() => {
  setBrowserInferenceWorkerPreferences({ modes: undefined, modelPlacement: undefined });
  vi.unstubAllGlobals();
});

function updateActivity({ active, ...activity }: ImageWorkerModelActivity & { active: boolean }): void {
  mocks.endpoints[0]!.dispatchEvent(new MessageEvent('message', { data: { type: 'naidan-image-shared-activity-v1', active, ...activity } }));
}

function requestWithJspiProfile(): ReturnType<typeof requestFixture> {
  const request = requestFixture();
  const profile = 'webgpu-wasm32-jspi';
  const previousProfile = request.artifact.profile;
  return {
    ...request,
    artifact: {
      ...request.artifact,
      profile,
      modulePath: request.artifact.modulePath.replace(previousProfile, profile),
      wasmPath: request.artifact.wasmPath.replace(previousProfile, profile),
    },
  };
}

it('shares by default and keeps the live port until generation completes before applying the Dedicated preference', async () => {
  setBrowserInferenceWorkerPreferences({ modes: undefined, modelPlacement: undefined });
  const pending = Promise.withResolvers<WorkerResult>();
  mocks.generate.mockReturnValueOnce(pending.promise);
  const client = createImageClient();
  using state = {
    [Symbol.dispose]() {
      client.dispose();
    },
  };
  void state;
  const request = requestFixture();
  const args = { request, signal: new AbortController().signal, onProgress() {} };
  const running = client.generate(args);
  await vi.waitFor(() => expect(mocks.generate).toHaveBeenCalledOnce());
  expect(mocks.probe).toHaveBeenCalledOnce();
  expect(getBrowserInferenceWorkerActualMode({ engine: 'stableDiffusionCppBrowser' })?.mode).toBe('shared');
  setBrowserInferenceWorkerPreferences({ modes: { stableDiffusionCppBrowser: 'dedicated' }, modelPlacement: undefined });
  expect(mocks.close).not.toHaveBeenCalled();
  expect(mocks.dedicated).not.toHaveBeenCalled();
  expect(getBrowserInferenceWorkerActualMode({ engine: 'stableDiffusionCppBrowser' })?.mode).toBe('shared');

  pending.resolve(finished);
  await running;
  expect(mocks.close).toHaveBeenCalledOnce();
  await client.generate(args);
  expect(mocks.dedicatedGenerate).toHaveBeenCalledOnce();
  expect(getBrowserInferenceWorkerActualMode({ engine: 'stableDiffusionCppBrowser' })?.mode).toBe('dedicated');
});

it('does not clear a replacement connection when a released port finally acknowledges', async () => {
  const releaseAcknowledgement = Promise.withResolvers<void>();
  mocks.releaseResident.mockReturnValueOnce(releaseAcknowledgement.promise);
  const onReleased = vi.fn();
  const client = createImageClient({ onReleased });
  using state = {
    [Symbol.dispose]() {
      client.dispose();
    },
  };
  void state;
  const args = { request: requestFixture(), signal: new AbortController().signal, onProgress() {} };
  await client.generate(args);
  client.release();
  expect(onReleased).toHaveBeenCalledOnce();
  expect(getBrowserInferenceWorkerActualMode({ engine: 'stableDiffusionCppBrowser' })).toBeUndefined();
  await client.generate(args);
  releaseAcknowledgement.resolve();
  await vi.waitFor(() => expect(mocks.close).toHaveBeenCalledOnce());
  expect(onReleased).toHaveBeenCalledOnce();
  expect(getBrowserInferenceWorkerActualMode({ engine: 'stableDiffusionCppBrowser' })?.mode).toBe('shared');
});

it('uses the existing Shared connection for manual resource release and the next generation', async () => {
  const onReleased = vi.fn();
  const client = createImageClient({ onReleased });
  using state = {
    [Symbol.dispose]() {
      client.dispose();
    },
  };
  void state;
  const args = { request: requestFixture(), signal: new AbortController().signal, onProgress() {} };
  await expect(client.releaseResources!()).resolves.toBe('idle');
  expect(mocks.open).not.toHaveBeenCalled();
  await client.generate(args);
  mocks.releaseResources.mockResolvedValueOnce('released');
  await expect(client.releaseResources!()).resolves.toBe('released');
  expect(onReleased).toHaveBeenCalledOnce();
  expect(mocks.close).not.toHaveBeenCalled();
  await client.generate(args);
  expect(mocks.open).toHaveBeenCalledOnce();
  expect(mocks.generate).toHaveBeenCalledTimes(2);
});

it('times out a Shared release without closing the port or clearing a newer run on late acknowledgement', async () => {
  vi.useFakeTimers();
  const acknowledgement = Promise.withResolvers<'released'>();
  mocks.releaseResources.mockReturnValueOnce(acknowledgement.promise);
  const onReleased = vi.fn();
  const client = createImageClient({ onReleased });
  using lifetime = {
    [Symbol.dispose]() {
      client.dispose();
      vi.useRealTimers();
    },
  };
  const args = { request: requestFixture(), signal: new AbortController().signal, onProgress() {} };
  await client.generate(args);
  const deadlineAt = Date.now() + sharedWorkerStartupTimeoutMs;
  const releasing = client.releaseResources!();
  expect(mocks.releaseResources).toHaveBeenCalledExactlyOnceWith({ resourceId: undefined, deadlineAt });
  await vi.advanceTimersByTimeAsync(sharedWorkerStartupTimeoutMs);
  await expect(releasing).resolves.toBe('failed');
  expect(mocks.close).not.toHaveBeenCalled();
  expect(onReleased).not.toHaveBeenCalled();

  await client.generate(args);
  acknowledgement.resolve('released');
  await vi.advanceTimersByTimeAsync(0);
  expect(mocks.open).toHaveBeenCalledOnce();
  expect(onReleased).not.toHaveBeenCalled();
  void lifetime;
});

it('keeps an attached observer and reports resource busy until the foreign run drains', async () => {
  mocks.probe.mockImplementationOnce(async () => {
    updateActivity({ active: true, resourceId: undefined });
    return true;
  });
  mocks.generate.mockRejectedValueOnce(new Error(sharedImageEngineBusyMessage));
  const engine = createOwnedImageEngine({ createClient: createImageClient });
  const client = engine.createOwner({ onReleased: undefined });
  const listener = vi.fn(() => ({ status: engine.resources.getStatus(), loaded: engine.resources.getLoadedModels?.()?.loadedModelCount }));
  const unsubscribe = engine.resources.subscribe({ listener });
  using lifetime = {
    [Symbol.dispose]() {
      unsubscribe();
      client.dispose();
    },
  };
  const args = { request: requestFixture(), signal: new AbortController().signal, onProgress() {} };
  await expect(client.generate(args)).rejects.toThrow(sharedImageEngineBusyMessage);
  expect(mocks.close).not.toHaveBeenCalled();
  expect(listener).toHaveLastReturnedWith({ status: 'busy', loaded: 0 });
  const beforeLoading = listener.mock.calls.length;
  updateActivity({ active: true, loadingResourceId: firstResourceId });
  expect(listener).toHaveBeenCalledTimes(beforeLoading + 1);
  expect(engine.resources.getModelActivity?.()).toEqual({ loadingModels: [{ resourceId: firstResourceId, role: 'image' }] });
  updateActivity({ active: true, resourceId: firstResourceId, runningResourceId: firstResourceId });
  expect(listener).toHaveLastReturnedWith({ status: 'busy', loaded: 1 });
  expect(engine.resources.getModelActivity?.()).toEqual({ runningResourceIds: [firstResourceId] });
  const beforeReady = listener.mock.calls.length;
  updateActivity({ active: true, resourceId: firstResourceId });
  expect(listener).toHaveBeenCalledTimes(beforeReady + 1);
  expect(engine.resources.getModelActivity?.()).toBeUndefined();
  updateActivity({ active: false, resourceId: firstResourceId });
  expect(listener).toHaveLastReturnedWith({ status: 'resident', loaded: 1 });
  const memory = { wasmCapacityBytes: 1024, loadedModelCount: 1, runtimeProfiles: ['webgpu-wasm32-asyncify'] };
  mocks.inspectResourceMemory.mockResolvedValueOnce(memory);
  await expect(engine.resources.inspectMemory?.()).resolves.toEqual(memory);
  expect(mocks.inspectResourceMemory).toHaveBeenCalledExactlyOnceWith({ resourceId: firstResourceId });
  await expect(client.inspectEngine()).resolves.toEqual({ status: 'unavailable', reason: 'not-loaded' });
  updateActivity({ active: false, resourceId: undefined });
  expect(listener).toHaveLastReturnedWith({ status: 'idle', loaded: 0 });
  expect(mocks.open).toHaveBeenCalledOnce();
  void lifetime;
});

it('clears local ownership after a foreign run drains empty and preserves a newer local run', async () => {
  const engine = createOwnedImageEngine({ createClient: createImageClient });
  const onReleased = vi.fn();
  const client = engine.createOwner({ onReleased });
  using lifetime = {
    [Symbol.dispose]() {
      client.dispose();
    },
  };
  const args = { request: requestFixture(), signal: new AbortController().signal, onProgress() {} };
  await client.generate(args);
  updateActivity({ active: false, resourceId: firstResourceId });
  updateActivity({ active: true, resourceId: firstResourceId });
  updateActivity({ active: true, resourceId: undefined });
  expect(onReleased).not.toHaveBeenCalled();
  expect(engine.resources.getStatus()).toBe('busy');
  updateActivity({ active: false, resourceId: undefined });
  expect(onReleased).toHaveBeenCalledOnce();
  expect(engine.resources.getStatus()).toBe('idle');
  expect(engine.resources.getLoadedModels?.()).toEqual({ loadedModelCount: 0 });
  expect(mocks.close).not.toHaveBeenCalled();

  await client.generate(args);
  updateActivity({ active: false, resourceId: secondResourceId });
  updateActivity({ active: true, resourceId: secondResourceId });
  const pending = Promise.withResolvers<WorkerResult>();
  mocks.generate.mockReturnValueOnce(pending.promise);
  const newRun = client.generate(args);
  await vi.waitFor(() => expect(mocks.generate).toHaveBeenCalledTimes(3));
  updateActivity({ active: false, resourceId: undefined });
  expect(onReleased).toHaveBeenCalledOnce();
  updateActivity({ active: false, resourceId: secondResourceId });
  pending.resolve(finished);
  await newRun;
  expect(engine.resources.getStatus()).toBe('resident');
  expect(mocks.open).toHaveBeenCalledOnce();
  void lifetime;
});

it('keeps a peer batch reserved for another model when the old Shared model is released', async () => {
  const engine = createOwnedImageEngine({ createClient: createImageClient });
  const client = engine.createOwner({ onReleased: undefined });
  using lifetime = {
    [Symbol.dispose]() {
      client.dispose();
    },
  };
  const args = { request: requestFixture(), signal: new AbortController().signal, onProgress() {} };
  await client.generate(args);
  updateActivity({ active: false, resourceId: firstResourceId });
  expect(engine.resources.getLoadedModels?.()).toEqual({ loadedModelCount: 1, models: [{ resourceId: firstResourceId, role: 'image' }] });
  await expect(engine.resources.releaseModel!({ resourceId: secondResourceId })).resolves.toBe('idle');
  expect(mocks.releaseResources).not.toHaveBeenCalled();
  mocks.releaseResources.mockResolvedValueOnce('idle');
  await expect(engine.resources.releaseModel!({ resourceId: firstResourceId })).resolves.toBe('idle');
  expect(mocks.releaseResources).toHaveBeenCalledExactlyOnceWith({ resourceId: firstResourceId, deadlineAt: expect.any(Number) });

  const batch = client.reserve!({ signal: args.signal });
  function releaseFromPeer({ resourceId }: { resourceId: string }): void {
    updateActivity({ active: false, resourceId: undefined });
    mocks.endpoints[0]!.dispatchEvent(new MessageEvent('message', { data: { type: 'naidan-image-resources-released-v1', resourceId } }));
  }
  releaseFromPeer({ resourceId: firstResourceId });
  updateActivity({ active: false, resourceId: secondResourceId });
  await expect(client.generate({ ...args, request: requestFixture() })).resolves.toEqual(finished);
  releaseFromPeer({ resourceId: secondResourceId });
  await expect(client.generate(args)).rejects.toMatchObject({ name: 'AbortError' });
  batch.release();
  expect(mocks.open).toHaveBeenCalledOnce();
  void lifetime;
});

it.each([
  { resourceId: secondResourceId, status: 'resident' },
  { resourceId: undefined, status: 'idle' },
])('clears the obsolete local owner when foreign replacement drains $status during local admission', async ({ resourceId, status }) => {
  const engine = createOwnedImageEngine({ createClient: createImageClient });
  const onReleased = vi.fn();
  const client = engine.createOwner({ onReleased });
  using lifetime = {
    [Symbol.dispose]() {
      client.dispose();
    },
  };
  const args = { request: requestFixture(), signal: new AbortController().signal, onProgress() {} };
  mocks.generate.mockImplementationOnce(async () => {
    updateActivity({ active: false, resourceId: firstResourceId });
    return finished;
  });
  await client.generate(args);
  expect(engine.resources.getLoadedModels?.()).toMatchObject({ models: [{ resourceId: firstResourceId }] });
  updateActivity({ active: true, resourceId: firstResourceId });
  const pending = Promise.withResolvers<WorkerResult>();
  mocks.generate.mockReturnValueOnce(pending.promise);
  const attempted = client.generate(args);
  await vi.waitFor(() => expect(mocks.generate).toHaveBeenCalledTimes(2));
  updateActivity({ active: true, loadingResourceId: secondResourceId });
  updateActivity({ active: false, resourceId });
  expect(onReleased).not.toHaveBeenCalled();

  const rejected = expect(attempted).rejects.toThrow(sharedImageEngineBusyMessage);
  pending.reject(new Error(sharedImageEngineBusyMessage));
  await rejected;
  expect(onReleased).toHaveBeenCalledOnce();
  await expect(client.inspectEngine()).resolves.toEqual({ status: 'unavailable', reason: 'not-loaded' });
  expect(engine.resources.getStatus()).toBe(status);
  expect(engine.resources.getLoadedModels?.()).toEqual(resourceId === undefined ? { loadedModelCount: 0 }
    : { loadedModelCount: 1, models: [{ resourceId, role: 'image' }] });
  expect(mocks.close).not.toHaveBeenCalled();
  void lifetime;
});

it('keeps an ambiguous Shared startup timeout from launching a duplicate Dedicated inference', async () => {
  mocks.open.mockRejectedValueOnce(new SharedWorkerConnectionError({ reason: 'startup-timeout' }));
  const client = createImageClient();
  using state = {
    [Symbol.dispose]() {
      client.dispose();
    },
  };
  void state;
  await expect(client.generate({ request: requestFixture(), signal: new AbortController().signal, onProgress() {} })).rejects.toMatchObject({ reason: 'startup-timeout' });
  expect(mocks.dedicated).not.toHaveBeenCalled();
  expect(mocks.generate).not.toHaveBeenCalled();
});

it('attaches and probes a new Shared profile before releasing the former normal port', async () => {
  const client = createImageClient();
  using lifetime = { [Symbol.dispose]: client.dispose };
  const args = { request: requestFixture(), signal: new AbortController().signal, onProgress() {} };
  await client.generate(args);
  updateActivity({ active: false, resourceId: firstResourceId });
  const probe = Promise.withResolvers<boolean>();
  using settle = {
    [Symbol.dispose]() {
      probe.resolve(true);
    },
  };
  mocks.probe.mockReturnValueOnce(probe.promise);
  const generation = client.generate({ ...args, request: requestWithJspiProfile() });
  await vi.waitFor(() => expect(mocks.probe).toHaveBeenCalledTimes(2));
  expect(mocks.close).not.toHaveBeenCalled();
  expect(client.getLoadedModelResourceId?.()).toBe(firstResourceId);
  expect(mocks.generate).toHaveBeenCalledOnce();
  probe.resolve(true);
  await expect(generation).resolves.toEqual(finished);
  expect(mocks.close).toHaveBeenCalledOnce();
  expect(mocks.generate).toHaveBeenLastCalledWith(expect.objectContaining({ request: expect.objectContaining({ artifact: expect.objectContaining({ profile: 'webgpu-wasm32-jspi' }) }) }), expect.any(Function));
  expect(mocks.dedicated).not.toHaveBeenCalled();
  void settle;
  void lifetime;
});

it('keeps the previous Shared profile usable when its replacement is cancelled during the probe', async () => {
  const onReleased = vi.fn();
  const client = createImageClient({ onReleased });
  using lifetime = { [Symbol.dispose]: client.dispose };
  const args = { request: requestFixture(), signal: new AbortController().signal, onProgress() {} };
  await client.generate(args);
  updateActivity({ active: false, resourceId: firstResourceId });
  const probe = Promise.withResolvers<boolean>(), controller = new AbortController();
  using settle = {
    [Symbol.dispose]() {
      probe.resolve(true);
    },
  };
  mocks.probe.mockReturnValueOnce(probe.promise);
  const generation = client.generate({ ...args, request: requestWithJspiProfile(), signal: controller.signal });
  await vi.waitFor(() => expect(mocks.probe).toHaveBeenCalledTimes(2));
  const cancelled = expect(generation).rejects.toMatchObject({ name: 'AbortError' });
  controller.abort();
  probe.resolve(true);
  await cancelled;
  expect(mocks.close).toHaveBeenCalledOnce();
  expect(onReleased).not.toHaveBeenCalled();
  expect(client.getLoadedModelResourceId?.()).toBe(firstResourceId);
  await expect(client.generate(args)).resolves.toEqual(finished);
  expect(mocks.open).toHaveBeenCalledTimes(2);
  expect(mocks.generate).toHaveBeenCalledTimes(2);
  expect(mocks.dedicated).not.toHaveBeenCalled();
  void settle;
  void lifetime;
});

it('uses only Dedicated state when an established Shared worker cannot support the replacement profile', async () => {
  const onReleased = vi.fn();
  const client = createImageClient({ onReleased });
  using lifetime = { [Symbol.dispose]: client.dispose };
  const args = { request: requestFixture(), signal: new AbortController().signal, onProgress() {} };
  await client.generate(args);
  updateActivity({ active: false, resourceId: firstResourceId });
  mocks.probe.mockResolvedValueOnce(false);

  await expect(client.generate({ ...args, request: requestWithJspiProfile() })).resolves.toEqual(finished);
  expect(mocks.close).toHaveBeenCalledTimes(2);
  expect(onReleased).toHaveBeenCalledOnce();
  expect(mocks.generate).toHaveBeenCalledOnce();
  expect(mocks.dedicatedGenerate).toHaveBeenCalledWith(expect.objectContaining({ artifact: expect.objectContaining({ profile: 'webgpu-wasm32-jspi' }) }), expect.any(Function));
  expect(getBrowserInferenceWorkerActualMode({ engine: 'stableDiffusionCppBrowser' })).toEqual({ mode: 'dedicated', reason: 'startup-failed' });
  expect(client.getLoadedModelResourceId?.()).toBeUndefined();
  void lifetime;
});

it('records Dedicated and its fallback reason when Shared cannot run the requested profile', async () => {
  mocks.probe.mockResolvedValueOnce(false);
  const client = createImageClient();
  using state = {
    [Symbol.dispose]() {
      client.dispose();
    },
  };
  void state;
  const onDiagnostic = vi.fn();
  await client.generate({ request: { ...requestFixture(), debug: 'on' }, signal: new AbortController().signal, onProgress() {}, onDiagnostic });
  expect(mocks.generate).not.toHaveBeenCalled();
  expect(mocks.dedicatedGenerate).toHaveBeenCalledOnce();
  expect(onDiagnostic).toHaveBeenCalledWith(expect.objectContaining({
    diagnostic: expect.objectContaining({ fields: expect.objectContaining({ metric: 'worker-selection', workerType: 'dedicated', fallbackReason: 'startup-failed' }) }),
  }));
});

it('returns to Shared after a transient startup failure and keeps a warm Dedicated fallback during retries', async () => {
  mocks.open.mockRejectedValueOnce(new SharedWorkerConnectionError({ reason: 'startup-error' }));
  mocks.probe.mockResolvedValueOnce(false);
  const client = createImageClient();
  using state = {
    [Symbol.dispose]() {
      client.dispose();
    },
  };
  void state;
  const engine = 'stableDiffusionCppBrowser';
  const args = { request: requestFixture(), signal: new AbortController().signal, onProgress() {} };
  await client.generate(args);
  expect(getBrowserInferenceWorkerAvailability({ engine })).toEqual({ status: 'unavailable', reason: 'startup-failed' });
  expect(getBrowserInferenceWorkerActualMode({ engine })).toEqual({ mode: 'dedicated', reason: 'startup-failed' });

  await client.generate(args);
  expect(mocks.dedicatedGenerate).toHaveBeenCalledTimes(2);
  expect(mocks.dedicated).toHaveBeenCalledOnce();
  expect(mocks.terminate).not.toHaveBeenCalled();

  await client.generate(args);
  expect(mocks.open).toHaveBeenCalledTimes(3);
  expect(mocks.terminate).toHaveBeenCalledOnce();
  expect(mocks.generate).toHaveBeenCalledOnce();
  expect(getBrowserInferenceWorkerAvailability({ engine })).toEqual({ status: 'available' });
  expect(getBrowserInferenceWorkerActualMode({ engine })?.mode).toBe('shared');
});

it('gives a different captured File its own session despite the same library metadata key', async () => {
  const client = createImageClient();
  using state = {
    [Symbol.dispose]() {
      client.dispose();
    },
  };
  void state;
  const request = requestFixture(), signal = new AbortController().signal;
  const initial = request.models[0]!;
  const originalFile = new File(['first model'], 'saved.gguf', { lastModified: 42 });
  const changedFile = new File(['other model'], 'saved.gguf', { lastModified: 42 });
  const modelFilesReuseKey = 'unchanged library hint';
  await client.generate({ request: { ...request, models: [{ ...initial, modelFilesReuseKey, file: originalFile }] }, signal, onProgress() {} });
  await client.generate({ request: { ...request, models: [{ ...initial, modelFilesReuseKey, file: changedFile }] }, signal, onProgress() {} });
  expect(mocks.generate.mock.calls.map(([sent]) => sent.request.sessionId)).toEqual(['1', '2']);
});
