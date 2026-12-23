import { expect, it, vi } from 'vitest';
import { getBrowserInferenceWorkerActualMode, setBrowserInferenceWorkerActualMode, setBrowserInferenceWorkerPreferences } from '@/logic/browser-inference-worker-config';
import type { observeSharedInferenceWorkers } from '@/logic/shared-inference-worker-discovery';
import { createSpeechResourceOwner, speechCppBrowserResources, trackSpeechProduction, type SharedSpeechModelCount } from './resources';
import type { SharedSpeechModelResource } from './worker/shared-protocol';

const { observeWorkers, openResourceBinding } = vi.hoisted(() => ({ observeWorkers: vi.fn<typeof observeSharedInferenceWorkers>(), openResourceBinding: vi.fn() }));
vi.mock('@/logic/shared-inference-worker-discovery', () => ({ observeSharedInferenceWorkers: observeWorkers }));
vi.mock('./worker/hosted-transport', () => ({ openSharedSpeechResourceBinding: openResourceBinding }));
vi.mock('virtual:speech-cpp-browser/config', () => ({ default: { kind: 'available', artifact: { profile: 'webgpu-wasm32-jspi' } } }));

it('uses the newest snapshot once for each shared Worker and targets the selected role', async () => {
  const workerInstanceId = '00000000-0000-4000-8000-000000000001';
  let connected = true;
  let first: SharedSpeechModelCount = { sharedWorkerName: 'speech', snapshot: undefined };
  let second: SharedSpeechModelCount = { sharedWorkerName: 'speech', snapshot: { workerInstanceId, revision: 1, running: false, loadedModelCount: 1, dialogueModelGeneration: 1 } };
  const releaseRole = vi.fn<({ request }: { request: SharedSpeechModelResource }) => Promise<'released'>>(async () => 'released');
  const releaseShared = vi.fn(async () => 'released' as const);
  const releaseDedicated = vi.fn(async () => 'released' as const);
  const firstOwner = createSpeechResourceOwner({ role: 'dialogue', getStatus: () => 'idle', hasSharedControl: () => connected, getModelState: () => first, getModelActivity: () => ({ loadingModelGeneration: 3 }), stopAndRelease: releaseShared, stopAndReleaseSharedModel: releaseRole });
  const secondOwner = createSpeechResourceOwner({ role: 'recognition', getStatus: () => 'idle', hasSharedControl: () => connected, getModelState: () => second, getModelActivity: () => ({}), stopAndRelease: releaseShared, stopAndReleaseSharedModel: async () => 'idle' });
  const dedicatedOwner = createSpeechResourceOwner({ role: 'recognition', getStatus: () => connected ? 'resident' : 'idle', hasSharedControl: () => false, getModelState: () => 1, getModelActivity: () => ({}), stopAndRelease: releaseDedicated, stopAndReleaseSharedModel: async () => 'idle' });
  const listener = vi.fn();
  using cleanup = {
    unsubscribe: speechCppBrowserResources.subscribe({ listener }),
    [Symbol.dispose]() {
      this.unsubscribe();
      connected = false;
      firstOwner.refresh();
      secondOwner.refresh();
      dedicatedOwner.refresh();
    },
  };

  firstOwner.refresh();
  expect(speechCppBrowserResources.getLoadedModels?.()).toBeUndefined();
  secondOwner.refresh();
  expect(speechCppBrowserResources.getLoadedModels?.()).toMatchObject({ loadedModelCount: 1, models: [{ role: 'speech_dialogue' }] });

  listener.mockClear();
  first = { ...first, snapshot: { workerInstanceId, revision: 2, running: true, loadedModelCount: 2, dialogueModelGeneration: 1, recognitionModelGeneration: 1, dialogueLoadingModelGeneration: 2, recognitionRunningModelGeneration: 1 } };
  firstOwner.refresh();
  expect(listener).toHaveBeenCalledOnce();
  expect(speechCppBrowserResources.getLoadedModels?.()).toMatchObject({ loadedModelCount: 2, models: [{ role: 'speech_dialogue' }, { role: 'speech_recognition' }] });
  const recognition = speechCppBrowserResources.getLoadedModels?.()?.models?.find(model => model.role === 'speech_recognition');
  if (recognition === undefined) {
    throw new Error('The shared recognition model was not listed');
  }
  expect(speechCppBrowserResources.getModelActivity?.()).toEqual({
    loadingModels: [{ resourceId: JSON.stringify([workerInstanceId, 'dialogue', 2]), role: 'speech_dialogue' }],
    runningResourceIds: [recognition.resourceId],
  });
  await expect(speechCppBrowserResources.releaseModel?.({ resourceId: recognition.resourceId })).resolves.toBe('released');
  expect(releaseRole).toHaveBeenCalledExactlyOnceWith({ request: { workerInstanceId, role: 'recognition', modelGeneration: 1 } });
  dedicatedOwner.refresh();
  expect(speechCppBrowserResources.getLoadedModels?.()).toMatchObject({ loadedModelCount: 3 });
  await expect(speechCppBrowserResources.release()).resolves.toBe('released');
  expect(releaseShared).toHaveBeenCalledOnce();
  expect(releaseDedicated).toHaveBeenCalledOnce();

  second = { ...second, snapshot: { workerInstanceId, revision: 3, running: false, loadedModelCount: 0 } };
  secondOwner.refresh();
  expect(speechCppBrowserResources.getLoadedModels?.()).toMatchObject({ loadedModelCount: 1, models: [{ role: 'speech_recognition' }] });
  void cleanup;
});

it('discovers both speech roles from the resource panel before the page uses speech', async () => {
  const controller = new AbortController();
  const stopObserving = vi.fn();
  const unsubscribeBinding = vi.fn();
  const release = vi.fn(async () => 'released');
  const releaseModel = vi.fn(async () => 'released');
  const engine = 'speechCppBrowser';
  const name = 'speech-worker';
  const workerInstanceId = '00000000-0000-4000-8000-000000000001';
  const dedicatedOwner = {};
  let refresh: (() => void) | undefined;
  let models: SharedSpeechModelCount = {
    sharedWorkerName: name,
    snapshot: { workerInstanceId, revision: 0, running: false, loadedModelCount: 0 },
  };
  observeWorkers.mockReturnValue(stopObserving);
  openResourceBinding.mockResolvedValue({
    close: () => controller.abort(),
    signal: controller.signal,
    resourceControl: {
      release,
      releaseModel,
      getModelCount: () => models,
      subscribe({ listener }: { listener: () => void }) {
        refresh = listener;
        return unsubscribeBinding;
      },
    },
  });
  vi.stubGlobal('SharedWorker', class extends EventTarget {});
  setBrowserInferenceWorkerPreferences({ modes: { speechCppBrowser: 'dedicated' }, modelPlacement: undefined });
  const listener = vi.fn();
  using cleanup = {
    unsubscribe: speechCppBrowserResources.subscribe({ listener }),
    [Symbol.dispose]() {
      this.unsubscribe();
      setBrowserInferenceWorkerActualMode({ engine, mode: undefined, reason: undefined, owner: dedicatedOwner });
      setBrowserInferenceWorkerPreferences({ modes: undefined, modelPlacement: undefined });
      vi.unstubAllGlobals();
    },
  };

  expect(observeWorkers).not.toHaveBeenCalled();
  setBrowserInferenceWorkerActualMode({ engine, mode: 'dedicated', reason: 'startup-failed', owner: dedicatedOwner });
  setBrowserInferenceWorkerPreferences({ modes: undefined, modelPlacement: undefined });
  expect(observeWorkers).toHaveBeenCalledOnce();
  const observation = observeWorkers.mock.calls[0]?.[0];
  if (observation === undefined) {
    throw new Error('The resource panel did not observe Shared Workers');
  }
  expect(observation.engine).toBe(engine);
  observation.listener({ name, role: 'dialogue' });
  observation.listener({ name, role: 'resources' });
  observation.listener({ name, role: 'resources' });
  await vi.waitFor(() => expect(refresh).toBeDefined());
  expect(getBrowserInferenceWorkerActualMode({ engine })?.mode).toBe('dedicated');
  setBrowserInferenceWorkerActualMode({ engine, mode: undefined, reason: undefined, owner: dedicatedOwner });
  expect(getBrowserInferenceWorkerActualMode({ engine })).toBeUndefined();
  models = { ...models, snapshot: { workerInstanceId, revision: 1, running: true, loadedModelCount: 1, recognitionModelGeneration: 2, recognitionRunningModelGeneration: 2, dialogueLoadingModelGeneration: 1 } };
  refresh?.();
  expect(speechCppBrowserResources.getStatus()).toBe('busy');
  const recognitionId = JSON.stringify([workerInstanceId, 'recognition', 2]);
  const dialogueId = JSON.stringify([workerInstanceId, 'dialogue', 1]);
  expect(openResourceBinding).toHaveBeenCalledExactlyOnceWith({ name });
  expect(getBrowserInferenceWorkerActualMode({ engine })?.mode).toBe('shared');
  expect(speechCppBrowserResources.getLoadedModels?.()).toEqual({ loadedModelCount: 1, models: [{ role: 'speech_recognition', resourceId: recognitionId }] });
  expect(speechCppBrowserResources.getModelActivity?.()).toEqual({ loadingModels: [{ role: 'speech_dialogue', resourceId: dialogueId }], runningResourceIds: [recognitionId] });
  await expect(speechCppBrowserResources.releaseModel?.({ resourceId: recognitionId })).resolves.toBe('released');
  expect(releaseModel).toHaveBeenCalledExactlyOnceWith({ request: { workerInstanceId, role: 'recognition', modelGeneration: 2 } });

  listener.mockClear();
  models = { ...models, snapshot: { workerInstanceId, revision: 2, running: false, loadedModelCount: 1, dialogueModelGeneration: 1 } };
  refresh?.();
  expect(listener).toHaveBeenCalledOnce();
  expect(speechCppBrowserResources.getStatus()).toBe('resident');
  expect(speechCppBrowserResources.getLoadedModels?.()).toEqual({ loadedModelCount: 1, models: [{ role: 'speech_dialogue', resourceId: dialogueId }] });
  await expect(speechCppBrowserResources.release()).resolves.toBe('released');
  expect(release).toHaveBeenCalledOnce();
  models = { ...models, snapshot: { workerInstanceId, revision: 3, running: false, loadedModelCount: 0 } };
  refresh?.();
  expect(getBrowserInferenceWorkerActualMode({ engine })).toBeUndefined();

  setBrowserInferenceWorkerPreferences({ modes: { speechCppBrowser: 'dedicated' }, modelPlacement: undefined });
  expect(stopObserving).toHaveBeenCalledOnce();
  expect(unsubscribeBinding).toHaveBeenCalledOnce();
  expect(controller.signal.aborted).toBe(true);
  expect(getBrowserInferenceWorkerActualMode({ engine })).toBeUndefined();
  expect(speechCppBrowserResources.getLoadedModels?.()).toEqual({ loadedModelCount: 0, models: [] });
  void cleanup;
});

it('removes short-lived speech buffers without adding an unloadable resident', () => {
  const meter = trackSpeechProduction();
  using cleanup = { [Symbol.dispose]: meter.close };
  const buffers = { gpuBytes: 24000, cpuBytes: 1024 };
  meter.update({ buffers });
  const activity = speechCppBrowserResources.getModelActivity?.();
  const resourceId = activity?.runningModels?.[0]?.resourceId;
  expect(resourceId).toBeDefined();
  expect(activity?.buffers).toContainEqual({ resourceId, ...buffers });
  expect(speechCppBrowserResources.getLoadedModels?.()?.models).not.toContainEqual({ resourceId });
  meter.close();
  expect(speechCppBrowserResources.getModelActivity?.()?.buffers).toBeUndefined();
  void cleanup;
});

it('aggregates idle Wasm capacity across unique shared roles and dedicated runtimes', async () => {
  const workerInstanceId = '00000000-0000-4000-8000-000000000001';
  let connected = true;
  const initial = { workerInstanceId, revision: 1, running: false, loadedModelCount: 2, dialogueModelGeneration: 1, recognitionModelGeneration: 2, dialogueWasmCapacityBytes: 65536, recognitionWasmCapacityBytes: 131072 };
  const first = { sharedWorkerName: 'speech', snapshot: initial };
  let second: SharedSpeechModelCount = { sharedWorkerName: 'speech', snapshot: { ...initial, revision: 2, recognitionWasmCapacityBytes: 196608, recognitionBuffers: { gpuBytes: 123, cpuBytes: 456 } } };
  const firstOwner = createSpeechResourceOwner({ role: 'dialogue', getStatus: () => 'idle', hasSharedControl: () => connected, getModelState: () => first, getModelActivity: () => ({}), stopAndRelease: async () => 'idle', stopAndReleaseSharedModel: async () => 'idle' });
  const secondOwner = createSpeechResourceOwner({ role: 'recognition', getStatus: () => 'idle', hasSharedControl: () => connected, getModelState: () => second, getModelActivity: () => ({}), stopAndRelease: async () => 'idle', stopAndReleaseSharedModel: async () => 'idle' });
  const dedicatedOwner = createSpeechResourceOwner({ role: 'recognition', getStatus: () => connected ? 'resident' : 'idle', hasSharedControl: () => false, getModelState: () => 1, getModelActivity: () => ({}), getBuffers: () => ({ gpuBytes: 70, cpuBytes: 90 }), getWasmCapacityBytes: () => 262144, stopAndRelease: async () => 'idle', stopAndReleaseSharedModel: async () => 'idle' });
  using cleanup = {
    [Symbol.dispose]() {
      connected = false;
      firstOwner.refresh();
      secondOwner.refresh();
      dedicatedOwner.refresh();
    },
  };
  firstOwner.refresh();
  secondOwner.refresh();
  dedicatedOwner.refresh();
  const usage = speechCppBrowserResources.getModelActivity?.()?.buffers;
  expect(usage).toHaveLength(2);
  expect(usage).toEqual(expect.arrayContaining([expect.objectContaining({ gpuBytes: 123, cpuBytes: 456 }), expect.objectContaining({ gpuBytes: 70, cpuBytes: 90 })]));
  await expect(speechCppBrowserResources.readMemorySnapshot?.()).resolves.toEqual({ wasmCapacityBytes: 524288 });
  second = { ...second, snapshot: { ...initial, revision: 3, running: true, recognitionRunningModelGeneration: 2, recognitionWasmCapacityBytes: undefined } };
  secondOwner.refresh();
  await expect(speechCppBrowserResources.readMemorySnapshot?.()).resolves.toBeUndefined();
  second = { ...second, snapshot: { ...initial, revision: 4, loadedModelCount: 1, recognitionModelGeneration: undefined, recognitionWasmCapacityBytes: undefined } };
  secondOwner.refresh();
  await expect(speechCppBrowserResources.readMemorySnapshot?.()).resolves.toEqual({ wasmCapacityBytes: 327680 });
  void cleanup;
});
