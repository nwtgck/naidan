import { expect, it, vi } from 'vitest';
import { createSpeechResourceOwner, speechCppBrowserResources, type SharedSpeechModelCount } from './resources';
import type { SharedSpeechModelResource } from './worker/shared-protocol';

it('uses the newest snapshot once for each shared Worker and targets the selected role', async () => {
  const workerInstanceId = '00000000-0000-4000-8000-000000000001';
  let connected = true;
  let first: SharedSpeechModelCount = { sharedWorkerName: 'speech', snapshot: undefined };
  let second: SharedSpeechModelCount = { sharedWorkerName: 'speech', snapshot: { workerInstanceId, revision: 1, running: false, loadedModelCount: 1, dialogueModelGeneration: 1 } };
  const releaseRole = vi.fn<({ request }: { request: SharedSpeechModelResource }) => Promise<'released'>>(async () => 'released');
  const firstOwner = createSpeechResourceOwner({ role: 'dialogue', getStatus: () => 'idle', hasSharedControl: () => connected, getModelState: () => first, getModelActivity: () => ({ loadingModelGeneration: 3 }), stopAndRelease: async () => 'idle', stopAndReleaseSharedModel: releaseRole });
  const secondOwner = createSpeechResourceOwner({ role: 'recognition', getStatus: () => 'idle', hasSharedControl: () => connected, getModelState: () => second, getModelActivity: () => ({}), stopAndRelease: async () => 'idle', stopAndReleaseSharedModel: async () => 'idle' });
  const dedicatedOwner = createSpeechResourceOwner({ role: 'recognition', getStatus: () => connected ? 'resident' : 'idle', hasSharedControl: () => false, getModelState: () => 1, getModelActivity: () => ({}), stopAndRelease: async () => 'idle', stopAndReleaseSharedModel: async () => 'idle' });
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

  second = { ...second, snapshot: { workerInstanceId, revision: 3, running: false, loadedModelCount: 0 } };
  secondOwner.refresh();
  expect(speechCppBrowserResources.getLoadedModels?.()).toMatchObject({ loadedModelCount: 1, models: [{ role: 'speech_recognition' }] });
  void cleanup;
});
