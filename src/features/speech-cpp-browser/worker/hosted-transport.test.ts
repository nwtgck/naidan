// @vitest-environment node
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { wrapWorkerRemote } from '@/utils/worker-transport';
import { forceStopInferenceWorkers, inferenceWorkerState } from '@/logic/browser-inference-worker-lifetime';
import { getBrowserInferenceWorkerActualMode, setBrowserInferenceWorkerPreferences } from '@/logic/browser-inference-worker-config';
import { createDedicatedSpeechTransport, openSharedSpeechDialogueTransport, openSharedSpeechRecognitionTransport, openSharedSpeechResourceBinding, openSpeechHostedTransport, recordSpeechWorkerTransport } from './hosted-transport';
import type { SharedDialogueWorker } from './shared-protocol';

const attach = vi.hoisted(() => vi.fn());
vi.mock('@/utils/shared-worker-connection', async importOriginal => ({
  ...await importOriginal<typeof import('@/utils/shared-worker-connection')>(),
  openSharedWorkerConnection: attach,
}));

const opened: { name: string | undefined, worker: WorkerDouble }[] = [];
class WorkerDouble extends EventTarget {
  constructor(_url: URL, options: WorkerOptions) {
    super();
    opened.push({ name: options.name, worker: this });
  }
}

beforeEach(() => {
  vi.stubGlobal('SharedWorker', WorkerDouble);
  vi.stubGlobal('document', { baseURI: 'https://example.test/naidan/' });
  opened.length = 0;
  attach.mockReset();
  attach.mockImplementation(() => {
    const channel = new MessageChannel();
    const controller = new AbortController();
    return Promise.resolve({
      endpoint: channel.port1,
      signal: controller.signal,
      close() {
        controller.abort();
        channel.port1.close();
        channel.port2.close();
      },
    });
  });
});

afterEach(() => {
  vi.unstubAllGlobals();
  setBrowserInferenceWorkerPreferences({ modes: undefined, modelPlacement: undefined });
});

it('terminates all dedicated speech transports and interrupts their outstanding calls once', async () => {
  const engine = 'speechCppBrowser';
  const terminate = vi.fn();
  const failed = vi.fn();
  function open() {
    const worker = Object.assign(new EventTarget(), { terminate, postMessage: vi.fn() });
    const transport = createDedicatedSpeechTransport<object>({ worker: worker as unknown as Worker, wrap: () => wrapWorkerRemote<object>({ endpoint: worker }), cancel: vi.fn() });
    transport.subscribeFailure({ listener: failed });
    return transport;
  }
  const first = open(), second = open();
  expect(inferenceWorkerState({ engine })).toBe('running');
  await forceStopInferenceWorkers({ engine });
  expect(terminate).toHaveBeenCalledTimes(2);
  expect(failed).toHaveBeenCalledTimes(2);
  first.close();
  second.close();
  expect(terminate).toHaveBeenCalledTimes(2);
  expect(inferenceWorkerState({ engine })).toBe('stopped');
});

it('uses the same named worker for both normal speech roles and isolated instances for investigations', async () => {
  const dialogue = await openSharedSpeechDialogueTransport({ isolated: false });
  using dialogueConnection = { [Symbol.dispose]: dialogue.close };
  const recognition = await openSharedSpeechRecognitionTransport({ isolated: false });
  using recognitionConnection = { [Symbol.dispose]: recognition.close };
  const investigated = await openSharedSpeechRecognitionTransport({ isolated: true });
  using investigationConnection = { [Symbol.dispose]: investigated.close };
  const normalName = opened[0]?.name, investigationName = opened[2]?.name;
  if (normalName === undefined || investigationName === undefined) {
    throw new Error('Speech workers were not named');
  }
  expect(normalName).toBe(opened[1]?.name);
  expect(investigationName).toContain(':investigation:');
  await expect(openSharedSpeechResourceBinding({ name: investigationName })).resolves.toBeUndefined();
  await expect(openSharedSpeechResourceBinding({ name: 'other-build' })).resolves.toBeUndefined();
  const binding = await openSharedSpeechResourceBinding({ name: normalName });
  using resourceConnection = { [Symbol.dispose]: () => binding?.close() };
  expect(binding?.resourceControl.getModelCount().sharedWorkerName).toBe(normalName);
  expect(opened[3]?.name).toBe(normalName);
  expect(attach.mock.calls.map(([{ role }]) => role)).toEqual(['dialogue', 'recognition', 'recognition', 'resources']);
  expect(investigated.isolated).toBe(true);
  void dialogueConnection;
  void recognitionConnection;
  void investigationConnection;
  void resourceConnection;
});

it('keeps a released shared model selection on its connection without sending another native unload', async () => {
  const channel = new MessageChannel();
  const controller = new AbortController();
  const releaseModel = vi.fn(async () => {});
  const workerApi = { loadModel: async () => ({ kind: 'loaded', modelGeneration: 1 }), releaseModel } satisfies Partial<SharedDialogueWorker>;
  attach.mockResolvedValueOnce({
    endpoint: channel.port1,
    signal: controller.signal,
    close() {
      controller.abort();
      channel.port1.close();
      channel.port2.close();
    },
    call<T>({ operation }: { operation: ({ remote }: { remote: typeof workerApi }) => Promise<T> }) {
      return operation({ remote: workerApi });
    },
  });
  const dialogue = await openSharedSpeechDialogueTransport({ isolated: false });
  using connection = { [Symbol.dispose]: dialogue.close };
  const artifact = { profile: 'webgpu-wasm32-jspi', modulePath: 'core.js', wasmPath: 'core.wasm', helpersPath: 'host.js', schemaSha256: 'a'.repeat(64), wasmSha256: 'b'.repeat(64), wasmBytes: 8 } as const;
  await dialogue.remote.loadModel({ file: new File(['haru'], 'model.gguf'), artifact, baseUrl: 'https://example.test/' });
  expect(dialogue.resourceControl?.needsReload()).toBe(false);
  channel.port2.postMessage({ type: 'naidan_shared_speech_invalidated_v1', modelGeneration: 1, reason: 'released' });
  await vi.waitFor(() => expect(dialogue.resourceControl?.needsReload()).toBe(true));
  expect(controller.signal.aborted).toBe(false);
  await dialogue.remote.releaseModel();
  expect(releaseModel).not.toHaveBeenCalled();
  void connection;
});

it('keeps a newer activity notification when the initial snapshot arrives late', async () => {
  const channel = new MessageChannel();
  const controller = new AbortController();
  const workerInstanceId = '00000000-0000-4000-8000-000000000001';
  const activitySnapshot = Promise.withResolvers<Awaited<ReturnType<SharedDialogueWorker['getResourceActivity']>>>();
  const workerApi = { getResourceActivity: () => activitySnapshot.promise } satisfies Partial<SharedDialogueWorker>;
  attach.mockResolvedValueOnce({
    endpoint: channel.port1,
    signal: controller.signal,
    close() {
      controller.abort();
      channel.port1.close();
      channel.port2.close();
    },
    call<T>({ operation }: { operation: ({ remote }: { remote: typeof workerApi }) => Promise<T> }) {
      return operation({ remote: workerApi });
    },
  });
  const dialogue = await openSharedSpeechDialogueTransport({ isolated: false });
  using connection = { [Symbol.dispose]: dialogue.close };
  const resource = dialogue.resourceControl;
  channel.port2.postMessage({ type: 'naidan_shared_speech_resource_activity_v1', workerInstanceId, revision: 2, running: true, loadedModelCount: 1, recognitionModelGeneration: 1 });
  await vi.waitFor(() => expect(resource?.isRunning()).toBe(true));

  activitySnapshot.resolve({ workerInstanceId, revision: 1, running: false, loadedModelCount: 0 });
  await new Promise(resolve => setImmediate(resolve));
  expect(resource?.isRunning()).toBe(true);
  expect(resource?.getModelCount().snapshot?.loadedModelCount).toBe(1);
  channel.port2.postMessage({ type: 'naidan_shared_speech_resource_activity_v1', workerInstanceId, revision: 3, running: false, loadedModelCount: 0 });
  await vi.waitFor(() => expect(resource?.isRunning()).toBe(false));
  void connection;
});

it.each(['model', 'engine'] as const)('bounds %s release without closing the speech port', async scope => {
  vi.useFakeTimers();
  using timers = { [Symbol.dispose]: () => vi.useRealTimers() };
  const channel = new MessageChannel();
  const controller = new AbortController();
  const workerInstanceId = '00000000-0000-4000-8000-000000000001';
  const pending = Promise.withResolvers<'released' | 'busy'>();
  const workerApi = {
    getResourceActivity: async () => ({ workerInstanceId, revision: 2, running: true, loadedModelCount: 2, dialogueModelGeneration: 1, recognitionModelGeneration: 1 }),
    loadModel: async () => ({ kind: 'loaded', modelGeneration: 1 }),
    releaseResources: vi.fn(() => pending.promise),
    releaseModelResource: vi.fn(() => pending.promise),
  } satisfies Partial<SharedDialogueWorker>;
  attach.mockResolvedValueOnce({
    endpoint: channel.port1,
    signal: controller.signal,
    close() {
      controller.abort();
      channel.port1.close();
      channel.port2.close();
    },
    call<T>({ operation }: { operation: ({ remote }: { remote: typeof workerApi }) => Promise<T> }) {
      return operation({ remote: workerApi });
    },
  });
  const dialogue = await openSharedSpeechDialogueTransport({ isolated: false });
  using connection = { [Symbol.dispose]: dialogue.close };
  const artifact = { profile: 'webgpu-wasm32-jspi', modulePath: 'core.js', wasmPath: 'core.wasm', helpersPath: 'host.js', schemaSha256: 'a'.repeat(64), wasmSha256: 'b'.repeat(64), wasmBytes: 8 } as const;
  await dialogue.remote.loadModel({ file: new File(['haru'], 'model.gguf'), artifact, baseUrl: 'https://example.test/' });
  await vi.advanceTimersByTimeAsync(0);

  const request = { workerInstanceId, role: 'recognition' as const, modelGeneration: 1 };
  const deadlineMs = Date.now() + 3000;
  const release = scope === 'model' ? dialogue.resourceControl?.releaseModel({ request }) : dialogue.resourceControl?.release();
  await vi.advanceTimersByTimeAsync(3000);
  await expect(release).resolves.toBe('failed');
  switch (scope) {
  case 'model': expect(workerApi.releaseModelResource).toHaveBeenCalledExactlyOnceWith({ request, deadlineMs });
    break;
  case 'engine': expect(workerApi.releaseResources).toHaveBeenCalledExactlyOnceWith({ deadlineMs });
    break;
  default: {
    const exhaustive: never = scope;
    throw new Error(String(exhaustive));
  }
  }
  expect(controller.signal.aborted).toBe(false);

  pending.resolve(scope === 'model' ? 'released' : 'busy');
  await vi.advanceTimersByTimeAsync(0);
  expect(dialogue.resourceControl?.needsReload()).toBe(false);
  expect(controller.signal.aborted).toBe(false);
  void connection;
  void timers;
});

it('records the actual Dedicated worker and Shared startup failure in an investigation', async () => {
  setBrowserInferenceWorkerPreferences({ modes: { speechCppBrowser: 'shared' }, modelPlacement: undefined });
  attach.mockRejectedValue(new Error('Blocked by the hosting policy'));
  const ports = new MessageChannel();
  const transport = await openSpeechHostedTransport({
    dedicated: () => ({
      endpoint: ports.port1,
      remote: {},
      shared: false,
      isolated: true,
      fallbackReason: undefined,
      cancel() {},
      subscribeFailure: () => () => {},
      close() {
        ports.port1.close();
        ports.port2.close();
      },
    }),
    shared: () => openSharedSpeechDialogueTransport({ isolated: true }),
  });
  using connection = { [Symbol.dispose]: transport.close };
  const observer = vi.fn();
  recordSpeechWorkerTransport({ investigation: { source: 'investigation', operationId: 'speech-fallback' }, observer, transport });
  expect(observer).toHaveBeenCalledWith(expect.objectContaining({
    event: expect.objectContaining({ stage: 'worker_transport', details: { workerKind: 'dedicated', isolated: true, fallbackReason: 'startup-failed' } }),
  }));
  void connection;
});

it('keeps a Dedicated fallback visible while another speech role opens and closes a Shared connection', async () => {
  const engine = 'speechCppBrowser';
  setBrowserInferenceWorkerPreferences({ modes: { speechCppBrowser: 'shared' }, modelPlacement: undefined });
  attach.mockRejectedValueOnce(new Error('Blocked by the hosting policy'));
  const ports = new MessageChannel();
  const dialogue = await openSpeechHostedTransport({
    dedicated: () => ({
      endpoint: ports.port1,
      remote: {},
      shared: false,
      isolated: true,
      fallbackReason: undefined,
      cancel() {},
      subscribeFailure: () => () => {},
      close() {
        ports.port1.close();
        ports.port2.close();
      },
    }),
    shared: () => openSharedSpeechDialogueTransport({ isolated: false }),
  });
  using dialogueConnection = { [Symbol.dispose]: dialogue.close };
  const recognition = await openSpeechHostedTransport({
    dedicated() {
      throw new Error('Dedicated recognition was not expected');
    },
    shared: () => openSharedSpeechRecognitionTransport({ isolated: false }),
  });
  using recognitionConnection = { [Symbol.dispose]: recognition.close };
  expect(getBrowserInferenceWorkerActualMode({ engine })).toEqual({ mode: 'mixed', reason: 'startup-failed' });
  recognition.close();
  expect(getBrowserInferenceWorkerActualMode({ engine })).toEqual({ mode: 'dedicated', reason: 'startup-failed' });
  dialogue.close();
  expect(getBrowserInferenceWorkerActualMode({ engine })).toBeUndefined();
  void recognitionConnection;
  void dialogueConnection;
});
