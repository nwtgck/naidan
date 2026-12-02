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
    return { api: { loadModel, start, cancel }, getState: () => state, waitForInput: async () => {} };
  });
  stubs.recognition.mockReturnValue({});

  const artifact = { profile: 'webgpu-wasm32-jspi', modulePath: 'core.js', wasmPath: 'core.wasm', helpersPath: 'host.js', schemaSha256: 'a'.repeat(64), wasmSha256: 'b'.repeat(64), wasmBytes: 8 } as const;
  const baseUrl = 'https://example.test/';
  const shared = createSharedSpeechApi({ artifact, baseUrl });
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
  stubs.recognition.mockReturnValue({ api: { loadModel } });
  const artifact = { profile: 'webgpu-wasm32-jspi', modulePath: 'core.js', wasmPath: 'core.wasm', helpersPath: 'host.js', schemaSha256: 'a'.repeat(64), wasmSha256: 'b'.repeat(64), wasmBytes: 8 } as const;
  const baseUrl = 'https://example.test/';
  const shared = createSharedSpeechApi({ artifact, baseUrl });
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
    cancel() {},
  });
  const artifact = { profile: 'webgpu-wasm32-jspi', modulePath: 'core.js', wasmPath: 'core.wasm', helpersPath: 'host.js', schemaSha256: 'a'.repeat(64), wasmSha256: 'b'.repeat(64), wasmBytes: 8 } as const;
  const baseUrl = 'https://example.test/';
  const shared = createSharedSpeechApi({ artifact, baseUrl });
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
  expect(secondNotifications).not.toHaveBeenCalled();

  running.resolve({ kind: 'recognized', result: { text: 'ok', languages: [], status: 'complete' } });
  await expect(pending).resolves.toMatchObject({ kind: 'recognized' });
  await expect(contender.transcribe(call)).resolves.toEqual({ kind: 'failed', failure });
  expect(firstNotifications).toHaveBeenCalledWith({ type: 'naidan_shared_speech_invalidated_v1', modelGeneration: activated.modelGeneration });
  expect(secondNotifications).not.toHaveBeenCalled();
  expect(releaseModel).toHaveBeenCalledOnce();
});
