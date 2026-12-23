// @vitest-environment node
import { expect, it, vi } from 'vitest';
import { forceStopInferenceWorkers } from '@/logic/browser-inference-worker-lifetime';
import { trackSharedInferenceWorker } from '@/logic/shared-inference-worker-lifetime';
import { openSharedWorkerConnection } from '@/utils/shared-worker-connection';
import { sharedSpeechResourceRole, sharedSpeechWorkerEngine, type SharedSpeechResourcesWorker } from './shared-protocol';

vi.mock('virtual:speech-cpp-browser/config', () => ({ default: { kind: 'available', artifact: { profile: 'webgpu-wasm32-jspi' } } }));
vi.mock('@/logic/shared-inference-worker-discovery', () => ({ advertiseSharedInferenceWorker: () => () => {} }));
vi.mock('@/features/llama-cpp-browser/runtime/capability-probes', () => ({ checkJspi: async () => {}, supportsMemory64: () => true }));
vi.mock('./model-file', () => ({ createSpeechBlobReader: () => () => Uint8Array.of(7).buffer }));
vi.mock('./dialogue-worker', () => ({ createSpeechDialogueWorker: () => ({ api: { releaseModel: async () => {} } }) }));
vi.mock('@/features/speech-cpp-browser/recognition/worker/recognition-worker', () => ({ createSpeechRecognitionWorker: () => ({ api: { releaseModel: async () => {} } }) }));

function fakeWorker({ scope }: { scope: EventTarget }) {
  const { port1, port2 } = new MessageChannel();
  scope.dispatchEvent(new MessageEvent('connect', { ports: [port2] }));
  return {
    worker: Object.assign(new EventTarget(), { port: port1 }),
    [Symbol.dispose]() {
      port1.close();
      port2.close();
    },
  };
}

it('rejects a stale observation before probing WebGPU and reuses the ordinary startup probe for later observers', async () => {
  const requestAdapter = vi.fn(async () => ({}));
  const scope = Object.assign(new EventTarget(), { close: vi.fn(), location: new URL('https://example.test/assets/speech.js') });
  vi.stubGlobal('self', scope);
  vi.stubGlobal('name', 'naidan-speech-cpp-browser:test:/');
  vi.stubGlobal('navigator', { gpu: { requestAdapter } });
  using globals = { [Symbol.dispose]: () => vi.unstubAllGlobals() };
  await import('./shared-entry');
  const options = { engine: sharedSpeechWorkerEngine, buildId: __PWA_BUILD_ID__, startupTimeoutMs: 1000 } as const;
  using stale = fakeWorker({ scope });
  await expect(openSharedWorkerConnection({ ...options, role: sharedSpeechResourceRole, worker: stale.worker })).rejects.toMatchObject({ reason: 'startup-error' });
  expect(requestAdapter).not.toHaveBeenCalled();

  using owner = fakeWorker({ scope });
  const normal = await openSharedWorkerConnection({ ...options, role: 'recognition', worker: owner.worker });
  using closingOwner = { [Symbol.dispose]: normal.close };
  expect(requestAdapter).toHaveBeenCalledOnce();
  using observer = fakeWorker({ scope });
  const resources = await openSharedWorkerConnection<SharedSpeechResourcesWorker>({ ...options, role: sharedSpeechResourceRole, worker: observer.worker });
  trackSharedInferenceWorker({ engine: sharedSpeechWorkerEngine, connection: resources });
  using closingObservation = { [Symbol.dispose]: resources.close };
  await expect(resources.call({ operation: ({ remote }) => remote.getResourceActivity() })).resolves.toMatchObject({ loadedModelCount: 0 });
  expect(requestAdapter).toHaveBeenCalledOnce();
  await forceStopInferenceWorkers({ engine: sharedSpeechWorkerEngine });
  expect(scope.close).toHaveBeenCalledOnce();
  await vi.waitFor(() => expect(normal.signal.aborted).toBe(true));
  expect(resources.signal.aborted).toBe(true);
  void globals;
  void closingOwner;
  void closingObservation;
});

export const TEST_ONLY = {
};
