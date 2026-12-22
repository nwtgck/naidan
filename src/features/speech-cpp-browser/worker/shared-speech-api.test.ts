// @vitest-environment node
import { expect, it, vi } from 'vitest';
import type { SpeechState } from '@/features/speech-cpp-browser/types';
import type { SharedWorkerServerConnection } from '@/utils/shared-worker-connection';
import { createSharedSpeechApi } from './shared-speech-api';
import type { createSpeechDialogueWorker } from './dialogue-worker';
import { recognitionInfo } from '@/features/speech-cpp-browser/recognition/recognition.test-support';
import type { SpeechRecognitionWorker } from '@/features/speech-cpp-browser/recognition/worker/protocol';

const stubs = vi.hoisted(() => ({ dialogue: vi.fn(), recognition: vi.fn() }));
vi.mock('./dialogue-worker', () => ({ createSpeechDialogueWorker: stubs.dialogue }));
vi.mock('@/features/speech-cpp-browser/recognition/worker/recognition-worker', () => ({ createSpeechRecognitionWorker: stubs.recognition }));

function createConnection({ connectionId, isOwnerAlive }: { connectionId: string, isOwnerAlive: () => Promise<boolean> }) {
  const ports = new MessageChannel();
  const controller = new AbortController();
  const connection: SharedWorkerServerConnection = {
    endpoint: ports.port1,
    connectionId,
    signal: controller.signal,
    isOwnerAlive,
    revoke: () => controller.abort(),
  };
  return {
    connection,
    [Symbol.dispose]() {
      controller.abort();
      ports.port1.close();
      ports.port2.close();
    },
  };
}

it.each(['manual', 'disconnect'] as const)('keeps observed speech models until unload or the last tab leaves (%s)', async mode => {
  const releaseModel = vi.fn(async () => {});
  const announce = vi.fn();
  const advertiseResources = vi.fn<({ signal }: { signal: AbortSignal }) => () => void>(() => announce);
  stubs.dialogue.mockReturnValue({ api: { releaseModel: async () => {} } });
  stubs.recognition.mockReturnValue({ api: { loadModel: async () => ({ kind: 'loaded', model: recognitionInfo }), releaseModel }, readBuffers: () => ({ gpuBytes: 98765, cpuBytes: 4000 }), readWasmCapacityBytes: () => 65536 });
  const artifact = { profile: 'webgpu-wasm32-jspi', modulePath: 'core.js', wasmPath: 'core.wasm', helpersPath: 'host.js', schemaSha256: 'a'.repeat(64), wasmSha256: 'b'.repeat(64), wasmBytes: 8 } as const;
  const baseUrl = 'https://example.test/';
  const shared = createSharedSpeechApi({ artifact, baseUrl, advertiseResources, retireRuntime: undefined });
  using observer = createConnection({ connectionId: 'resource-panel', isOwnerAlive: async () => true });
  expect(() => shared.openResources({ connection: observer.connection })).toThrow('No speech inference connection is ready');
  expect(advertiseResources).not.toHaveBeenCalled();

  using dialogue = createConnection({ connectionId: 'dialogue', isOwnerAlive: async () => true });
  using first = createConnection({ connectionId: 'recognition', isOwnerAlive: async () => true });
  shared.openDialogue({ connection: dialogue.connection });
  const owner = shared.openRecognition({ connection: first.connection });
  const advertisement = advertiseResources.mock.calls[0]?.[0];
  expect(advertiseResources).toHaveBeenCalledOnce();
  expect(advertisement?.signal.aborted).toBe(false);
  const file = new File(['asr'], 'model.gguf');
  const result = await owner.loadModel({ request: { file, artifact, baseUrl, source: undefined } });
  if (result.kind !== 'loaded') {
    throw new Error('Recognition model did not load');
  }

  const resources = shared.openResources({ connection: observer.connection });
  const activity = await resources.getResourceActivity();
  expect(activity).toMatchObject({ loadedModelCount: 1, recognitionModelGeneration: result.modelGeneration, recognitionWasmCapacityBytes: 65536, recognitionBuffers: { gpuBytes: 98765, cpuBytes: 4000 } });
  expect(announce).toHaveBeenCalledOnce();
  dialogue.connection.revoke({ reason: 'retired' });
  expect(observer.connection.signal.aborted).toBe(false);
  expect(advertisement?.signal.aborted).toBe(false);
  await expect(resources.getResourceActivity()).resolves.toEqual(activity);
  expect(releaseModel).not.toHaveBeenCalled();
  if (mode === 'disconnect') {
    first.connection.revoke({ reason: 'retired' });
    await expect(resources.getResourceActivity()).resolves.toEqual(activity);
    expect(releaseModel).not.toHaveBeenCalled();
    expect(advertisement?.signal.aborted).toBe(false);
    using reloaded = createConnection({ connectionId: 'reloaded', isOwnerAlive: async () => true });
    const returningPage = shared.openResources({ connection: reloaded.connection });
    observer.connection.revoke({ reason: 'retired' });
    await expect(returningPage.getResourceActivity()).resolves.toEqual(activity);
    reloaded.connection.revoke({ reason: 'retired' });
    await vi.waitFor(() => expect(releaseModel).toHaveBeenCalledOnce());
    expect(advertisement?.signal.aborted).toBe(true);
    return;
  }
  await expect(resources.releaseModelResource({
    deadlineMs: Date.now() + 3000,
    request: { workerInstanceId: activity.workerInstanceId, role: 'recognition', modelGeneration: result.modelGeneration },
  })).resolves.toBe('released');
  expect(releaseModel).toHaveBeenCalledOnce();

  first.connection.revoke({ reason: 'retired' });
  expect(observer.connection.signal.aborted).toBe(true);
  expect(advertisement?.signal.aborted).toBe(true);
});

it('drains an unowned native model even after its observer left and waits before loading for a new owner', async () => {
  const running = Promise.withResolvers<Awaited<ReturnType<SpeechRecognitionWorker['transcribe']>>>();
  const finishingRelease = Promise.withResolvers<void>();
  const closing = Promise.withResolvers<void>();
  const releaseModel = vi.fn(async () => {});
  releaseModel.mockImplementationOnce(() => {
    closing.resolve();
    return finishingRelease.promise;
  });
  const cancel = vi.fn(() => running.resolve({ kind: 'failed', failure: { code: 'invalid_state', message: 'Cancelled', nativeStatus: undefined, nativeInput: undefined } }));
  const loadModel = vi.fn(async () => ({ kind: 'loaded', model: recognitionInfo }));
  const announce = vi.fn();
  const advertiseResources = vi.fn<({ signal }: { signal: AbortSignal }) => () => void>(() => announce);
  stubs.dialogue.mockReturnValue({ api: { releaseModel: async () => {} } });
  stubs.recognition.mockReturnValue({ api: { loadModel, transcribe: () => running.promise, releaseModel }, readBuffers: () => undefined, readWasmCapacityBytes: () => undefined, cancel });
  const artifact = { profile: 'webgpu-wasm32-jspi', modulePath: 'core.js', wasmPath: 'core.wasm', helpersPath: 'host.js', schemaSha256: 'a'.repeat(64), wasmSha256: 'b'.repeat(64), wasmBytes: 8 } as const;
  const baseUrl = 'https://example.test/';
  const shared = createSharedSpeechApi({ artifact, baseUrl, advertiseResources, retireRuntime: undefined });
  using first = createConnection({ connectionId: 'recognition', isOwnerAlive: async () => true });
  using observer = createConnection({ connectionId: 'old-panel', isOwnerAlive: async () => true });
  using second = createConnection({ connectionId: 'new-recognition', isOwnerAlive: async () => true });
  using late = createConnection({ connectionId: 'new-panel', isOwnerAlive: async () => true });
  const previous = shared.openRecognition({ connection: first.connection });
  const request = { file: new File(['asr'], 'model.gguf'), artifact, baseUrl, source: undefined };
  const initial = await previous.loadModel({ request });
  if (initial.kind !== 'loaded') {
    throw new Error('Recognition model did not load');
  }
  shared.openResources({ connection: observer.connection });
  const transcribing = previous.transcribe({ modelGeneration: initial.modelGeneration, request: { samples: new Float32Array(4), sampleRate: 16000, language: undefined } });
  observer.connection.revoke({ reason: 'retired' });
  expect(cancel).not.toHaveBeenCalled();
  first.connection.revoke({ reason: 'retired' });
  await expect(transcribing).resolves.toMatchObject({ kind: 'failed' });
  await closing.promise;
  expect(cancel).toHaveBeenCalled();
  expect(releaseModel).toHaveBeenCalledOnce();

  const owner = shared.openRecognition({ connection: second.connection });
  const next = owner.loadModel({ request });
  expect(() => shared.openResources({ connection: late.connection })).toThrow('No speech inference connection is ready');
  expect(advertiseResources).toHaveBeenCalledOnce();
  expect(loadModel).toHaveBeenCalledOnce();
  finishingRelease.resolve();
  await expect(next).resolves.toMatchObject({ kind: 'loaded', modelGeneration: initial.modelGeneration + 1 });
  expect(loadModel).toHaveBeenCalledTimes(2);
  expect(advertiseResources).toHaveBeenCalledTimes(2);
  const resources = shared.openResources({ connection: late.connection });
  await expect(resources.getResourceActivity()).resolves.toMatchObject({ loadedModelCount: 1, recognitionModelGeneration: initial.modelGeneration + 1 });
  await resources.releaseResources({ deadlineMs: Date.now() + 3000 });
});

it.each([{ releaseFailed: false }, { releaseFailed: true }])('clears an unowned worker before any resource hello arrives (destructor failed: $releaseFailed)', async ({ releaseFailed }) => {
  const finishingRelease = Promise.withResolvers<void>();
  const closing = Promise.withResolvers<void>();
  const releaseModel = vi.fn(async () => {}).mockImplementationOnce(() => {
    closing.resolve();
    return finishingRelease.promise;
  });
  const loadModel = vi.fn(async () => ({ kind: 'loaded', model: recognitionInfo }));
  const retireRuntime = vi.fn();
  stubs.dialogue.mockReturnValue({ api: { releaseModel: async () => {} } });
  stubs.recognition.mockReturnValue({ api: { loadModel, releaseModel }, readBuffers: () => undefined, readWasmCapacityBytes: () => undefined });
  const artifact = { profile: 'webgpu-wasm32-jspi', modulePath: 'core.js', wasmPath: 'core.wasm', helpersPath: 'host.js', schemaSha256: 'a'.repeat(64), wasmSha256: 'b'.repeat(64), wasmBytes: 8 } as const;
  const baseUrl = 'https://example.test/';
  const shared = createSharedSpeechApi({ artifact, baseUrl, advertiseResources: () => () => {}, retireRuntime });
  using first = createConnection({ connectionId: 'old-recognition', isOwnerAlive: async () => true });
  using late = createConnection({ connectionId: 'late-panel', isOwnerAlive: async () => true });
  using second = createConnection({ connectionId: 'new-recognition', isOwnerAlive: async () => true });
  const owner = shared.openRecognition({ connection: first.connection });
  const request = { file: new File(['asr'], 'model.gguf'), artifact, baseUrl, source: undefined };
  await expect(owner.loadModel({ request })).resolves.toMatchObject({ kind: 'loaded' });
  first.connection.revoke({ reason: 'retired' });
  await closing.promise;
  expect(releaseModel).toHaveBeenCalledOnce();
  expect(() => shared.openResources({ connection: late.connection })).toThrow('No speech inference connection is ready');
  const next = shared.openRecognition({ connection: second.connection });
  const loading = next.loadModel({ request });
  expect(loadModel).toHaveBeenCalledOnce();
  if (releaseFailed) {
    finishingRelease.reject(new Error('Native destructor failed'));
    await expect(loading).resolves.toMatchObject({ kind: 'failed' });
    expect(second.connection.signal.aborted).toBe(true);
    expect(retireRuntime).toHaveBeenCalledOnce();
    expect(loadModel).toHaveBeenCalledOnce();
  } else {
    finishingRelease.resolve();
    await expect(loading).resolves.toMatchObject({ kind: 'loaded', modelGeneration: 2 });
    expect(retireRuntime).not.toHaveBeenCalled();
    expect(loadModel).toHaveBeenCalledTimes(2);
    await next.releaseResources({ deadlineMs: Date.now() + 3000 });
  }
});

it('only revokes a departed dialogue owner after its queued PCM has settled', async () => {
  const file = new File(['haru'], 'model.gguf');
  const initial: SpeechState = { phase: 'ready', model: undefined, queuedSamples: 0, completion: undefined, failure: undefined, loadProgress: undefined };
  let state = initial;
  const start = vi.fn(async () => {
    state = { ...state, phase: 'running' };
  });
  const cancel = vi.fn();
  const loadModel = vi.fn(async () => {});
  stubs.dialogue.mockImplementation(({ onState }: Parameters<typeof createSpeechDialogueWorker>[0]) => {
    cancel.mockImplementation(() => {
      state = { ...state, phase: 'completed' };
      onState?.({ state });
    });
    return { api: { loadModel, start, cancel }, getState: () => state, waitForInput: async () => {}, readBuffers: () => undefined, readWasmCapacityBytes: () => undefined };
  });
  stubs.recognition.mockReturnValue({});

  const artifact = { profile: 'webgpu-wasm32-jspi', modulePath: 'core.js', wasmPath: 'core.wasm', helpersPath: 'host.js', schemaSha256: 'a'.repeat(64), wasmSha256: 'b'.repeat(64), wasmBytes: 8 } as const;
  const baseUrl = 'https://example.test/';
  const shared = createSharedSpeechApi({ artifact, baseUrl, advertiseResources: undefined, retireRuntime: undefined });
  const ownerAlive = vi.fn(async () => false);
  using first = createConnection({ connectionId: 'first', isOwnerAlive: ownerAlive });
  using second = createConnection({ connectionId: 'second', isOwnerAlive: async () => true });
  const dialogue = shared.openDialogue({ connection: first.connection });
  const contender = shared.openDialogue({ connection: second.connection });
  const request = { file, artifact, baseUrl, source: { location: { kind: 'opfs-user' as const, rootName: 'voice-models' }, relativePath: file.name } };
  const a = await dialogue.loadModel({ request });
  const b = await contender.loadModel({ request });
  if (a.kind !== 'loaded' || b.kind !== 'loaded') {
    throw new Error('Dialogue models were not activated');
  }
  const startRequest = { options: { inputSampleRate: 24000, maxSeconds: 5, language: 'en', persona: undefined, name: undefined, seed: undefined } };
  await dialogue.start({ request: startRequest, modelGeneration: a.modelGeneration });

  state = { ...state, queuedSamples: 3200 };
  await expect(contender.start({ request: startRequest, modelGeneration: b.modelGeneration })).resolves.toMatchObject({ kind: 'failed', failure: { code: 'invalid_state', message: 'Speech model is busy' } });
  expect(ownerAlive).not.toHaveBeenCalled();
  expect(cancel).not.toHaveBeenCalled();

  state = { ...state, queuedSamples: 0 };
  await expect(contender.start({ request: startRequest, modelGeneration: b.modelGeneration })).resolves.toEqual({ kind: 'started' });
  expect(ownerAlive).toHaveBeenCalledOnce();
  expect(first.connection.signal.aborted).toBe(true);
  expect(cancel).toHaveBeenCalledOnce();
  expect(start).toHaveBeenCalledTimes(2);
  expect(loadModel).toHaveBeenCalledOnce();
});

it('returns the native recognition failure over the wire without publishing a model activation', async () => {
  stubs.dialogue.mockReturnValue({});
  const failure = { code: 'invalid_model', message: 'Unsupported tensor layout', nativeStatus: 17, nativeInput: 'model' } as const;
  const loadModel = vi.fn(async () => ({ kind: 'failed', failure }));
  stubs.recognition.mockReturnValue({ api: { loadModel }, readBuffers: () => undefined });
  const artifact = { profile: 'webgpu-wasm32-jspi', modulePath: 'core.js', wasmPath: 'core.wasm', helpersPath: 'host.js', schemaSha256: 'a'.repeat(64), wasmSha256: 'b'.repeat(64), wasmBytes: 8 } as const;
  const baseUrl = 'https://example.test/';
  const shared = createSharedSpeechApi({ artifact, baseUrl, advertiseResources: undefined, retireRuntime: undefined });
  using fixture = createConnection({ connectionId: 'recognition', isOwnerAlive: async () => true });
  const recognition = shared.openRecognition({ connection: fixture.connection });
  const file = new File(['asr'], 'model.gguf');
  await expect(recognition.loadModel({ request: { file, artifact, baseUrl, source: undefined } })).resolves.toEqual({ kind: 'failed', failure });
  await expect(recognition.releaseModel({ modelGeneration: 1 })).rejects.toThrow('activation has expired');
});

it('preserves a contending recognition binding and delivers native failure before its port can close', async () => {
  const file = new File(['asr'], 'model.gguf');
  const running = Promise.withResolvers<Awaited<ReturnType<SpeechRecognitionWorker['transcribe']>>>();
  const failure = { code: 'runtime_failed', message: 'Native recognition fault', nativeStatus: 99, nativeInput: 'audio' } as const;
  const transcribe = vi.fn<SpeechRecognitionWorker['transcribe']>()
    .mockReturnValueOnce(running.promise)
    .mockResolvedValueOnce({ kind: 'failed', failure });
  const releaseModel = vi.fn(async () => {});
  stubs.dialogue.mockReturnValue({});
  stubs.recognition.mockReturnValue({
    api: { loadModel: async () => ({ kind: 'loaded', model: recognitionInfo }), transcribe, releaseModel },
    getModel: () => recognitionInfo,
    readBuffers: () => undefined,
    readWasmCapacityBytes: () => undefined,
    cancel() {},
  });
  const artifact = { profile: 'webgpu-wasm32-jspi', modulePath: 'core.js', wasmPath: 'core.wasm', helpersPath: 'host.js', schemaSha256: 'a'.repeat(64), wasmSha256: 'b'.repeat(64), wasmBytes: 8 } as const;
  const baseUrl = 'https://example.test/';
  const shared = createSharedSpeechApi({ artifact, baseUrl, advertiseResources: undefined, retireRuntime: undefined });
  using first = createConnection({ connectionId: 'first', isOwnerAlive: async () => true });
  using second = createConnection({ connectionId: 'second', isOwnerAlive: async () => true });
  const firstNotifications = vi.spyOn(first.connection.endpoint, 'postMessage');
  const secondNotifications = vi.spyOn(second.connection.endpoint, 'postMessage');
  const initial = shared.openRecognition({ connection: first.connection });
  const contender = shared.openRecognition({ connection: second.connection });
  const request = { file, artifact, baseUrl, source: { location: { kind: 'opfs-user' as const, rootName: 'voice-models' }, relativePath: file.name } };
  const activated = await initial.loadModel({ request });
  expect(activated.kind).toBe('loaded');
  if (activated.kind !== 'loaded') {
    throw new Error('Recognition model was not activated');
  }
  expect(await contender.loadModel({ request })).toMatchObject({ kind: 'loaded', modelGeneration: activated.modelGeneration });
  const call = { request: { samples: new Float32Array([0]), sampleRate: 16000, language: undefined }, modelGeneration: activated.modelGeneration };
  const pending = initial.transcribe(call);
  await expect(contender.transcribe(call)).resolves.toMatchObject({ kind: 'failed', failure: { code: 'invalid_state', message: 'Speech model is busy' } });
  expect(secondNotifications).not.toHaveBeenCalledWith(expect.objectContaining({ type: 'naidan_shared_speech_invalidated_v1' }));

  running.resolve({ kind: 'recognized', result: { text: 'ok', languages: [], status: 'complete' } });
  await expect(pending).resolves.toMatchObject({ kind: 'recognized' });
  await expect(contender.transcribe(call)).resolves.toEqual({ kind: 'failed', failure });
  expect(firstNotifications).toHaveBeenCalledWith({ type: 'naidan_shared_speech_invalidated_v1', modelGeneration: activated.modelGeneration });
  expect(secondNotifications).not.toHaveBeenCalledWith(expect.objectContaining({ type: 'naidan_shared_speech_invalidated_v1' }));
  expect(releaseModel).toHaveBeenCalledOnce();
});

it('drains recognition owned by another tab before releasing resources and keeps the ports reusable', async () => {
  const running = Promise.withResolvers<Awaited<ReturnType<SpeechRecognitionWorker['transcribe']>>>();
  const nativeClose = Promise.withResolvers<void>();
  const transcribe = vi.fn<SpeechRecognitionWorker['transcribe']>(() => running.promise);
  const releaseModel = vi.fn(() => nativeClose.promise);
  const cancel = vi.fn();
  const readWasmCapacityBytes = vi.fn(() => 65536);
  stubs.dialogue.mockReturnValue({ api: { releaseModel: async () => {} } });
  stubs.recognition.mockReturnValue({
    api: { loadModel: async () => ({ kind: 'loaded', model: recognitionInfo }), transcribe, releaseModel },
    getModel: () => recognitionInfo,
    readBuffers: () => undefined,
    readWasmCapacityBytes,
    cancel,
  });
  const artifact = { profile: 'webgpu-wasm32-jspi', modulePath: 'core.js', wasmPath: 'core.wasm', helpersPath: 'host.js', schemaSha256: 'a'.repeat(64), wasmSha256: 'b'.repeat(64), wasmBytes: 8 } as const;
  const baseUrl = 'https://example.test/';
  const shared = createSharedSpeechApi({ artifact, baseUrl, advertiseResources: undefined, retireRuntime: undefined });
  using first = createConnection({ connectionId: 'first', isOwnerAlive: async () => true });
  using second = createConnection({ connectionId: 'second', isOwnerAlive: async () => true });
  const notifications = vi.spyOn(first.connection.endpoint, 'postMessage');
  const requesterNotifications = vi.spyOn(second.connection.endpoint, 'postMessage');
  const recognition = shared.openRecognition({ connection: first.connection });
  const requester = shared.openDialogue({ connection: second.connection });
  const { workerInstanceId } = await requester.getResourceActivity();
  const request = { file: new File(['asr'], 'model.gguf'), artifact, baseUrl };
  const activated = await recognition.loadModel({ request });
  if (activated.kind !== 'loaded') {
    throw new Error('Recognition model was not activated');
  }
  expect(readWasmCapacityBytes).toHaveBeenCalledOnce();
  const pending = recognition.transcribe({ request: { samples: new Float32Array([0]), sampleRate: 16000, language: undefined }, modelGeneration: activated.modelGeneration });
  using late = createConnection({ connectionId: 'late', isOwnerAlive: async () => true });
  const lateObserver = shared.openDialogue({ connection: late.connection });
  const releasing = requester.releaseResources({ deadlineMs: Date.now() + 3000 });
  try {
    const resident = { workerInstanceId, loadedModelCount: 1, recognitionModelGeneration: activated.modelGeneration };
    const active = { ...resident, revision: 3, running: true, recognitionRunningModelGeneration: activated.modelGeneration };
    await expect(requester.getResourceActivity()).resolves.toEqual(active);
    await expect(lateObserver.getResourceActivity()).resolves.toEqual(active);
    expect(requesterNotifications).toHaveBeenCalledWith({ workerInstanceId, type: 'naidan_shared_speech_resource_activity_v1', revision: 1, running: false, loadedModelCount: 0, recognitionLoadingModelGeneration: activated.modelGeneration });
    expect(requesterNotifications).toHaveBeenCalledWith({ ...resident, type: 'naidan_shared_speech_resource_activity_v1', revision: 2, running: false, recognitionWasmCapacityBytes: 65536 });
    expect(requesterNotifications).toHaveBeenCalledWith({ ...active, type: 'naidan_shared_speech_resource_activity_v1' });
    expect(readWasmCapacityBytes).toHaveBeenCalledOnce();
    await expect(recognition.loadModel({ request })).resolves.toMatchObject({ kind: 'failed', failure: { code: 'invalid_state', message: 'Speech model is busy' } });
    expect(cancel).toHaveBeenCalledOnce();
    expect(releaseModel).not.toHaveBeenCalled();
    running.resolve({ kind: 'recognized', result: { text: '', languages: [], status: 'cancelled' } });
    await pending;
    await vi.waitFor(() => expect(releaseModel).toHaveBeenCalledOnce());
    await expect(requester.getResourceActivity()).resolves.toEqual({ ...resident, revision: 4, running: false, recognitionWasmCapacityBytes: 65536 });
    expect(requesterNotifications).not.toHaveBeenCalledWith(expect.objectContaining({ type: 'naidan_shared_speech_resource_activity_v1', revision: 5, loadedModelCount: 0 }));
  } finally {
    running.resolve({ kind: 'recognized', result: { text: '', languages: [], status: 'cancelled' } });
    nativeClose.resolve();
    await pending;
    await releasing;
  }
  await expect(releasing).resolves.toBe('released');
  expect(releaseModel).toHaveBeenCalledOnce();
  await expect(requester.getResourceActivity()).resolves.toEqual({ workerInstanceId, revision: 5, running: false, loadedModelCount: 0 });
  expect(requesterNotifications).toHaveBeenCalledWith({ type: 'naidan_shared_speech_resource_activity_v1', workerInstanceId, revision: 5, running: false, loadedModelCount: 0 });
  expect(notifications).toHaveBeenCalledWith({ type: 'naidan_shared_speech_invalidated_v1', modelGeneration: activated.modelGeneration, reason: 'released' });
  expect(first.connection.signal.aborted).toBe(false);
  await expect(recognition.loadModel({ request })).resolves.toMatchObject({ kind: 'loaded', modelGeneration: activated.modelGeneration + 1 });
});

it('stops and releases only the requested shared model from a connection using the other role', async () => {
  const running = Promise.withResolvers<Awaited<ReturnType<SpeechRecognitionWorker['transcribe']>>>();
  const closeGate = Promise.withResolvers<void>();
  const dialogueCancel = vi.fn(), recognitionCancel = vi.fn();
  const dialogueRelease = vi.fn(async () => {}), recognitionRelease = vi.fn(() => closeGate.promise);
  stubs.dialogue.mockReturnValue({ api: { loadModel: async () => {}, start: async () => {}, stop: async () => {}, cancel: dialogueCancel, releaseModel: dialogueRelease }, readBuffers: () => undefined, readWasmCapacityBytes: () => undefined });
  stubs.recognition.mockReturnValue({ api: { loadModel: async () => ({ kind: 'loaded', model: recognitionInfo }), transcribe: () => running.promise, releaseModel: recognitionRelease }, readBuffers: () => undefined, readWasmCapacityBytes: () => undefined, cancel: recognitionCancel });
  const artifact = { profile: 'webgpu-wasm32-jspi', modulePath: 'core.js', wasmPath: 'core.wasm', helpersPath: 'host.js', schemaSha256: 'a'.repeat(64), wasmSha256: 'b'.repeat(64), wasmBytes: 8 } as const;
  const baseUrl = 'https://example.test/';
  const shared = createSharedSpeechApi({ artifact, baseUrl, advertiseResources: undefined, retireRuntime: undefined });
  using first = createConnection({ connectionId: 'dialogue', isOwnerAlive: async () => true });
  using second = createConnection({ connectionId: 'recognition', isOwnerAlive: async () => true });
  const dialogue = shared.openDialogue({ connection: first.connection });
  const recognition = shared.openRecognition({ connection: second.connection });
  const request = { file: new File(['speech'], 'model.gguf'), artifact, baseUrl };
  const d = await dialogue.loadModel({ request }), r = await recognition.loadModel({ request });
  if (d.kind !== 'loaded' || r.kind !== 'loaded') {
    throw new Error('The two speech models were not activated');
  }
  const { workerInstanceId } = await dialogue.getResourceActivity();
  const resource = { workerInstanceId, role: 'recognition' as const, modelGeneration: r.modelGeneration };
  await expect(dialogue.releaseModelResource({ request: { ...resource, workerInstanceId: crypto.randomUUID() }, deadlineMs: Date.now() + 3000 })).resolves.toBe('idle');
  await expect(dialogue.releaseModelResource({ request: { ...resource, modelGeneration: r.modelGeneration + 1 }, deadlineMs: Date.now() + 3000 })).resolves.toBe('idle');
  expect(recognitionRelease).not.toHaveBeenCalled();
  await expect(dialogue.start({ request: { options: { inputSampleRate: 24000, maxSeconds: 5, language: 'en', persona: undefined, name: undefined, seed: undefined } }, modelGeneration: d.modelGeneration })).resolves.toEqual({ kind: 'started' });
  const inference = recognition.transcribe({ request: { samples: new Float32Array([0]), sampleRate: 16000, language: undefined }, modelGeneration: r.modelGeneration });
  let releasing: ReturnType<typeof dialogue.releaseModelResource> | undefined;
  try {
    const deadlineMs = Date.now() + 3000;
    const clock = vi.spyOn(Date, 'now').mockReturnValue(deadlineMs + 1);
    try {
      await expect(dialogue.releaseModelResource({ request: resource, deadlineMs })).resolves.toBe('busy');
      await expect(dialogue.releaseResources({ deadlineMs })).resolves.toBe('busy');
    } finally {
      clock.mockRestore();
    }
    expect(recognitionCancel).not.toHaveBeenCalled();
    expect(recognitionRelease).not.toHaveBeenCalled();
    expect(dialogueCancel).not.toHaveBeenCalled();
    await expect(dialogue.getResourceActivity()).resolves.toMatchObject({ recognitionRunningModelGeneration: r.modelGeneration });

    await expect(dialogue.releaseModelResource({ request: { ...resource, idleOnly: true }, deadlineMs: Date.now() + 3000 })).resolves.toBe('busy');
    expect(recognitionCancel).not.toHaveBeenCalled();
    releasing = dialogue.releaseModelResource({ request: resource, deadlineMs: Date.now() + 3000 });
    await vi.waitFor(() => expect(recognitionCancel).toHaveBeenCalledOnce());
    expect(dialogueCancel).not.toHaveBeenCalled();
    expect(recognitionRelease).not.toHaveBeenCalled();
    running.resolve({ kind: 'recognized', result: { text: '', languages: [], status: 'cancelled' } });
    await inference;
    await vi.waitFor(() => expect(recognitionRelease).toHaveBeenCalledOnce());
    await expect(dialogue.getResourceActivity()).resolves.toMatchObject({ loadedModelCount: 2, running: true });
  } finally {
    running.resolve({ kind: 'recognized', result: { text: '', languages: [], status: 'cancelled' } });
    closeGate.resolve();
    await inference;
    await releasing;
  }
  await expect(releasing).resolves.toBe('released');
  await expect(dialogue.getResourceActivity()).resolves.toMatchObject({ loadedModelCount: 1, running: true, dialogueModelGeneration: d.modelGeneration });
  await expect(dialogue.releaseModelResource({ request: resource, deadlineMs: Date.now() + 3000 })).resolves.toBe('idle');
  expect(dialogueRelease).not.toHaveBeenCalled();
  await dialogue.stop({ request: { mode: 'finish' }, modelGeneration: d.modelGeneration });
});
