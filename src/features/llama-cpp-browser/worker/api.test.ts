vi.mock('../model-graph/request-settings', () => ({ readModelGraphRequestSettings: vi.fn(async () => []) }));
import { MockFileSystemDirectoryHandle } from '@/features/wesh/mocks/InMemoryFileSystem';
import type { DeletionPlan } from '@/features/llama-cpp-browser/runtime/deletion-plan';
import { resolvedModelFixture } from './test-utils/resolved-model.test-support';
import { createGpuRequestObserver } from '@/features/llama-cpp-browser/runtime/webgpu-request-diagnostics';
import { audioResult } from '@/features/audio-generation/test-utils/wav.test-support';
import { audioNativeFixture } from '@/features/audio-generation/test-utils/native.test-support';
import { defaultAudioParameters } from '@/features/audio-generation/types';
import type { generateAudio } from './audio-generation';
import type { prepareAudioSession, prepareSession, readNativeModelMemory } from './session';
import { modelReleaseAdmissionMs, runtimeControlNow, type WorkerPrepareCall } from './types';
import type { WorkerAudioCall } from './types';
import type { LlamaContext, LlamaModel, MtmdContext } from '@/features/llama-cpp-browser/runtime/native-handles';
import { readDiagnostics } from '@/features/llama-cpp-browser/test-utils/diagnostics.test-support';
import { performanceEnvironment, performancePlan, performanceReport } from '@/features/llama-cpp-browser/test-utils/performance.test-support';
import { createPerformanceRunner } from '@/features/llama-cpp-browser/performance/runner';
import { createPerformanceArchiveStream, performanceArchive } from '@/features/llama-cpp-browser/performance/archive';
import { captureScopedArchive } from '@/features/llama-cpp-browser/performance/scoped-export';
import { snapshotSchema } from '@/features/llama-cpp-browser/performance/types';
import { exposeWorkerRemote, wrapWorkerRemote } from '@/utils/worker-transport';
import JSZip from 'jszip';
import { Blob as NodeBlob } from 'node:buffer';
import { diagnosticSchema, logDiagnostic, logNativeDiagnostic, logOperation } from '@/features/llama-cpp-browser/debug-log';
import type { importStoredModel } from '@/features/llama-cpp-browser/runtime/model-store';
import { LlamaCppBrowserError } from '@/features/llama-cpp-browser/types';
import type { importModelDirectory } from '@/features/llama-cpp-browser/runtime/model-directory';
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { createWorkerApi } from "./api";
import type { LlamaCppWorkerApi, WorkerGenerateCall } from "./types";
import { createLlamaCppWorkerSessionClient } from './client-session';
import type { generate } from "./generation";
import type { createLiveSessionController } from './live-session';
import type { SharedWorkerServerConnection } from '@/utils/shared-worker-connection';
import { createSharedLlamaOwner } from './shared-owner';
import { createIdleModelRelease } from './idle-model-release';
import { notifyWorkerLoadedModelsChanged } from './loaded-model-events';
import { clearWorkerModelActivity, setWorkerModelActivity } from './model-activity';
import type { WorkerResolvedModel } from './model-transport-schema';

import { importModelGraphRegistrations, setModelGraphUseRule } from '@/features/llama-cpp-browser/model-graph/registry';
import { modelGraphRequestRegistrations } from '@/features/llama-cpp-browser/model-graph/request-registry';
import { llamaGraphFixture } from '@/features/llama-cpp-browser/model-graph/fixtures.test-support';
const graphCalls = vi.hoisted(() => ({ prepare: vi.fn(), generate: vi.fn(), release: vi.fn() }));
const readLoadedModels = vi.hoisted(() => vi.fn<typeof import('./session').readNativeLoadedModels>());
const hasRuntime = vi.hoisted(() => vi.fn(() => true));
const readModelMemory = vi.hoisted(() => vi.fn<typeof readNativeModelMemory>(() => []));
const releaseNativeLoadedModel = vi.hoisted(() => vi.fn<typeof import('./session').releaseNativeLoadedModel>());
vi.mock('../model-graph/worker-router', () => ({ prepare: graphCalls.prepare, generateWithRegisteredGraph: graphCalls.generate, releaseRegisteredGraph: graphCalls.release, readRegisteredGraphModel: () => undefined, readRegisteredGraphMemory: () => undefined }));

const visionCreated = vi.hoisted(() => vi.fn());
vi.mock('./vision-measurement', async importOriginal => {
  const actual = await importOriginal<typeof import('./vision-measurement')>();
  return {
    ...actual,
    createVisionMeasurement: ({ directory, now }: Parameters<typeof actual.createVisionMeasurement>[0]) => {
      visionCreated();
      return actual.createVisionMeasurement({ directory, now });
    },
  };
});

const result = { content: '', reasoningContent: '', toolCalls: [], finishReason: 'stop' } as const;

const completed = () => ({ ...result, toolCalls: [] });

const calls = vi.hoisted(() => ({ prepare: vi.fn<typeof prepareSession>(), prepareAudio: vi.fn<typeof prepareAudioSession>(), audio: vi.fn<typeof generateAudio>(), probe: vi.fn(), generate: vi.fn<typeof generate>(), release: vi.fn(), releaseSession: vi.fn(), remove: vi.fn(), mutation: vi.fn(), list: vi.fn(), import: vi.fn(), importDirectory: vi.fn() }));
const liveCalls = vi.hoisted(() => ({
  execute: vi.fn<ReturnType<typeof createLiveSessionController>['execute']>(),
  ownsSession: vi.fn<ReturnType<typeof createLiveSessionController>['ownsSession']>(() => false),
  interrupt: vi.fn(),
}));
vi.mock('@/features/llama-cpp-browser/runtime/model-mutation-lock', () => ({ withModelMutationLock: calls.mutation }));
vi.mock("@/features/llama-cpp-browser/runtime/detect-profile", () => ({ probeRuntimeProfiles: calls.probe, probeRuntimeProfilesWithStorage: calls.probe }));
vi.mock("../runtime/model-directory", () => ({ importModelDirectory: calls.importDirectory }));
vi.mock("./audio-generation", () => ({ generateAudio: calls.audio }));
vi.mock("./generation", () => ({ generate: calls.generate }));
vi.mock('./live-session', () => ({ createLiveSessionController: () => liveCalls }));
vi.mock("./session", () => ({
  hasRuntime,
  prepareSession: calls.prepare,
  prepareAudioSession: calls.prepareAudio,
  invalidateStoredModel: calls.release,
  readNativeLoadedModels: readLoadedModels,
  readNativeModelMemory: readModelMemory,
  releaseNativeLoadedModel,
  readRuntimeMemory: () => ({ wasmCapacityBytes: 2 ** 30, runtimeProfiles: ['cpu-wasm32'] }),
  releaseSession: calls.releaseSession,
  releaseMediaSession: () => calls.releaseSession({ releaseRuntime: false }),
}));
vi.mock("../runtime/model-store", () => ({
  withModelStoreLock: async ({ operation }: { operation: () => Promise<unknown> }) => operation(),
  importStoredModel: calls.import,
  removeStoredModel: calls.remove,
  listStoredModels: calls.list,
}));

function request({ generationId }: { generationId: number }): WorkerGenerateCall {
  return {
    generationId,
    modelId: "user/local.gguf",
    resolvedModel: resolvedModelFixture({ modelId: "user/local.gguf" }),
    assetBaseURL: "https://example.invalid/profiles/",
    options: { profile: "cpu-wasm32" },
    messages: [{ role: "user", content: "hello" }],
    temperature: 0,
    topP: 1,
    maxTokens: 10,
    presencePenalty: 0,
    frequencyPenalty: 0,
    stop: [],
  };
}

function deferred() {
  let resolve: () => void = () => {};
  const promise = new Promise<void>(done => {
    resolve = done;
  });
  return { promise, resolve };
}

beforeEach(() => {
  vi.clearAllMocks();
  readLoadedModels.mockReset().mockReturnValue({ loadedModelCount: 1, modelIds: ['user/local.gguf'] });
  readModelMemory.mockReset();
  readModelMemory.mockReturnValue([]);
  graphCalls.prepare.mockReset();
  graphCalls.generate.mockReset();
  graphCalls.release.mockReset();
  liveCalls.execute.mockReset();
  liveCalls.ownsSession.mockReset();
  calls.releaseSession.mockReset();
  calls.prepareAudio.mockReset();
  calls.audio.mockReset();
  calls.audio.mockResolvedValue(audioResult());
  calls.list.mockResolvedValue([]);
  calls.remove.mockResolvedValue(undefined);
  calls.release.mockResolvedValue(undefined);
  calls.mutation.mockImplementation(async ({ operation }: { operation: () => Promise<unknown> }) => operation());
});

it('frees the runtime after the final explicit release and keeps admission closed through teardown', async () => {
  const api = createWorkerApi();
  const release = Promise.withResolvers<void>();
  const started = Promise.withResolvers<void>();
  releaseNativeLoadedModel.mockResolvedValueOnce(true);
  readLoadedModels.mockReturnValue({ loadedModelCount: 0, modelIds: [] });
  calls.releaseSession.mockImplementationOnce(() => {
    started.resolve();
    return release.promise;
  });
  const pending = api.releaseLoadedModel({ modelId: 'user/local.gguf', sourceScopeId: 'observer', expiresAt: runtimeControlNow() + modelReleaseAdmissionMs });
  await started.promise;
  expect(releaseNativeLoadedModel).toHaveBeenCalledBefore(calls.releaseSession);
  expect(calls.releaseSession).toHaveBeenCalledExactlyOnceWith({ releaseRuntime: true });
  await expect(api.generate(request({ generationId: 1 }), async () => {}, () => {})).rejects.toThrow('busy');
  release.resolve();
  await expect(pending).resolves.toBe('released');
  calls.generate.mockResolvedValueOnce(completed());
  await expect(api.generate(request({ generationId: 2 }), async () => {}, () => {})).resolves.toEqual(completed());
});

it('keeps the backend when the last model visible to the releasing port has gone but another tab owns weights', async () => {
  const api = createWorkerApi();
  releaseNativeLoadedModel.mockResolvedValueOnce(true);
  readLoadedModels.mockReturnValue({ loadedModelCount: 1, modelIds: [] });
  await expect(api.releaseLoadedModel({ modelId: 'user/local.gguf', sourceScopeId: 'observer', expiresAt: runtimeControlNow() + modelReleaseAdmissionMs })).resolves.toBe('released');
  expect(calls.releaseSession).not.toHaveBeenCalled();
});

it.each(['empty-load', 'another-model', 'generating'] as const)('checks remaining GPU owners after cancellation during %s', async scenario => {
  const api = createWorkerApi();
  const started = Promise.withResolvers<void>();
  const cancelled = async ({ signal }: { signal: AbortSignal | undefined }): Promise<never> => {
    started.resolve();
    await new Promise<void>(resolve => signal!.addEventListener('abort', () => resolve(), { once: true }));
    throw new LlamaCppBrowserError({ code: 'aborted' });
  };
  calls.generate.mockImplementationOnce(cancelled);
  if (scenario !== 'generating') {
    readLoadedModels.mockReturnValue({ loadedModelCount: scenario === 'empty-load' ? 0 : 1, modelIds: [] });
  }
  const pending = api.generate(request({ generationId: 5 }), async () => {}, () => {});
  const rejected = expect(pending).rejects.toThrow('aborted');
  await started.promise;
  await api.cancelGeneration({ generationId: 5 });
  await rejected;
  if (scenario === 'empty-load') {
    expect(calls.releaseSession).toHaveBeenCalledExactlyOnceWith({ releaseRuntime: true });
  } else {
    expect(calls.releaseSession).not.toHaveBeenCalled();
  }
});

it('shares idle memory collection between ports without exposing another port’s temporary allocation', async () => {
  const api = createWorkerApi();
  const publicFile = resolvedModelFixture({ modelId: 'user/local.gguf' }).directory.primaryFile;
  const resource = { runtimeId: 'engine', resourceId: 'user/local.gguf', cpuBytes: 2 ** 33, webGpu: { status: 'measured', trackedBytes: '120795955200' } } as const;
  readModelMemory.mockReturnValue([
    { ...resource, allocationId: 'public', files: [publicFile] },
    { ...resource, allocationId: 'private', files: [{ relativePath: publicFile.relativePath, file: publicFile.file, storageKind: 'temp', registrationRevision: 1, sourceScopeId: 'right-port', snapshotId: 'right-port:1' }] },
  ]);
  const other = await api.inspectRuntimeMemory({ sourceScopeId: 'other-port' });
  const owner = await api.inspectRuntimeMemory({ sourceScopeId: 'right-port' });
  expect(other?.memory?.allocations.map(allocation => allocation.allocationId)).toEqual(['public']);
  expect(other?.memory?.allocations[0]?.cpuBytes).toBe(2 ** 33);
  expect(owner?.memory?.allocations.map(allocation => allocation.allocationId)).toEqual(['public', 'private']);
  expect(owner?.memory?.revision).toBe(other?.memory?.revision);
  expect(readModelMemory).toHaveBeenCalledTimes(1);

  const released = Promise.withResolvers<void>();
  calls.releaseSession.mockReturnValueOnce(released.promise);
  const releasing = api.release();
  await expect(api.inspectRuntimeMemory({ sourceScopeId: 'right-port' })).resolves.toBeUndefined();
  expect(readModelMemory).toHaveBeenCalledTimes(1);
  released.resolve();
  await releasing;
});

it('releases a newly opened live session when the opening progress acknowledgement fails', async () => {
  const acknowledgement = Promise.withResolvers<void>();
  const openingProgressSent = Promise.withResolvers<void>();
  const api = createWorkerApi();
  const sessionId = 'live-session';
  const { generationId, ...prepare } = preparation({ generationId: 1 });
  liveCalls.execute.mockImplementationOnce(async ({ onProgress }) => {
    onProgress({ progress: { phase: 'initializing', completed: 0, total: 1 } });
    liveCalls.ownsSession.mockReturnValue(true);
    return { type: 'opened', sessionId, inputSampleRate: 16000, outputSampleRate: 24000, vision: 'unavailable', contextTokens: 1024 };
  }).mockImplementationOnce(async () => {
    liveCalls.ownsSession.mockReturnValue(false);
    return { type: 'accepted' };
  });

  const opening = api.live({ generationId, request: { type: 'open', sessionId, prepare, instructions: '', tools: [] } },
    async () => {}, async () => {
      openingProgressSent.resolve();
      await acknowledgement.promise;
    });
  await openingProgressSent.promise;
  const failed = expect(opening).rejects.toThrow('llama.cpp browser: worker-failed');
  acknowledgement.reject(new Error('Port closed'));
  await failed;
  expect(liveCalls.execute).toHaveBeenLastCalledWith(expect.objectContaining({
    request: { type: 'command', sessionId, command: { type: 'close' } },
  }));
  await expect(api.release()).resolves.toBeUndefined();
});

function testConnection({ connectionId, lifetime, isOwnerAlive, postMessage }: {
  connectionId: string, lifetime: AbortController, isOwnerAlive: () => Promise<boolean>, postMessage?: MessagePort['postMessage'],
}): SharedWorkerServerConnection {
  return {
    connectionId,
    endpoint: Object.assign(new EventTarget(), { postMessage }) as MessagePort,
    signal: lifetime.signal,
    isOwnerAlive,
    revoke: () => lifetime.abort(),
  };
}

function temporarySnapshot({ sourceScopeId }: { sourceScopeId: string }): WorkerResolvedModel {
  const entry = {
    storageKind: 'temp' as const,
    file: new File(['model'], 'model.gguf'),
    relativePath: 'model.gguf',
    registrationRevision: 1,
    snapshotId: `${sourceScopeId}:1`,
    sourceScopeId,
  };
  return {
    modelId: 'temp/Model',
    location: { kind: 'temp', rootPath: 'temp/Model' },
    directory: { files: [entry], primaryFile: entry, projectorFile: undefined },
  };
}

it('does not unload a Shared runtime with another live owner and releases when the last owner disconnects', async () => {
  const first = new AbortController();
  const second = new AbortController();
  const released = Promise.withResolvers<void>();
  const release = vi.fn(async () => released.resolve());
  const owner = createSharedLlamaOwner({
    api: { ...createWorkerApi(), generate: async () => completed(), release },
    retire: vi.fn(),
    releaseTemporarySourceScope: async () => {},
  });
  const pageA = owner.forConnection({ connection: testConnection({ connectionId: 'a', lifetime: first, isOwnerAlive: async () => true }) });
  const pageB = owner.forConnection({ connection: testConnection({ connectionId: 'b', lifetime: second, isOwnerAlive: async () => true }) });

  await pageA.generate({ ...request({ generationId: 1 }), assetBaseURL: new URL('/profiles/', location.href).href }, async () => {}, () => {});
  await expect(pageA.release()).rejects.toThrow('llama.cpp browser: busy');
  first.abort();
  expect(release).not.toHaveBeenCalled();
  second.abort();
  await released.promise;
  expect(release).toHaveBeenCalledOnce();
  await expect(pageB.release()).rejects.toMatchObject({ name: 'AbortError' });
});

it('reports an empty runtime to observers after unloading the last model without retiring the port', async () => {
  const lifetime = new AbortController();
  using _cleanup = { [Symbol.dispose]: () => lifetime.abort() };
  const retire = vi.fn();
  const owner = createSharedLlamaOwner({
    api: { ...createWorkerApi(), generate: async () => completed() },
    retire,
    releaseTemporarySourceScope: async () => {},
  });
  const connect = ({ connectionId }: { connectionId: string }) => testConnection({ connectionId, lifetime, isOwnerAlive: async () => true });
  const page = owner.forConnection({ connection: connect({ connectionId: 'loader' }) });
  const observer = owner.forConnection({ connection: connect({ connectionId: 'viewer' }), purpose: 'resources' });
  const generate = () => page.generate({ ...request({ generationId: 1 }), assetBaseURL: new URL('/profiles/', location.href).href }, async () => {}, () => {});
  await generate();
  await expect(observer.readResourceSnapshot()).resolves.toMatchObject({ resident: true });
  releaseNativeLoadedModel.mockImplementationOnce(async () => {
    readLoadedModels.mockReturnValue({ loadedModelCount: 0, modelIds: [] });
    return true;
  });
  hasRuntime.mockReturnValueOnce(false);
  await expect(observer.releaseLoadedModel({ modelId: 'user/local.gguf', sourceScopeId: undefined, expiresAt: runtimeControlNow() + modelReleaseAdmissionMs })).resolves.toBe('released');
  await expect(observer.readResourceSnapshot()).resolves.toMatchObject({ resident: false, busy: false, models: { loadedModelCount: 0 } });
  expect(calls.releaseSession).toHaveBeenCalledOnce();
  await generate();
  await expect(observer.readResourceSnapshot()).resolves.toMatchObject({ resident: true });
  expect(retire).not.toHaveBeenCalled();
});

it('stops a Shared generation with an unacknowledged callback before manual release', async () => {
  const first = new AbortController();
  const second = new AbortController();
  const acknowledgement = deferred();
  const delivered = deferred();
  const nativeExited = vi.fn();
  const cancelGeneration = vi.fn(async () => {});
  const release = vi.fn(async () => {});
  const api = createWorkerApi();
  const generate = vi.fn<typeof api.generate>().mockImplementationOnce(async (_request, _onEvent, onProgress) => {
    try {
      await onProgress({ phase: 'loading', completed: 0, total: 1 });
      return completed();
    } finally {
      nativeExited();
    }
  }).mockResolvedValue(completed());
  const owner = createSharedLlamaOwner({ api: { ...api, generate, cancelGeneration, release }, retire: vi.fn(), releaseTemporarySourceScope: async () => {} });
  const pageA = owner.forConnection({ connection: testConnection({ connectionId: 'a', lifetime: first, isOwnerAlive: async () => true }) });
  const pageB = owner.forConnection({ connection: testConnection({ connectionId: 'b', lifetime: second, isOwnerAlive: async () => true }) });
  const assetBaseURL = new URL('/profiles/', location.href).href;
  const running = pageA.generate({ ...request({ generationId: 1 }), assetBaseURL }, async () => {}, async () => {
    delivered.resolve();
    await acknowledgement.promise;
  });
  const stopped = expect(running).rejects.toThrow('aborted');
  await delivered.promise;
  await expect(pageB.stopAndReleaseRuntime({ expiresAt: runtimeControlNow() + modelReleaseAdmissionMs })).resolves.toBeUndefined();
  await stopped;
  expect(cancelGeneration).toHaveBeenCalledExactlyOnceWith({ generationId: 1 });
  expect(nativeExited.mock.invocationCallOrder[0]).toBeLessThan(release.mock.invocationCallOrder[0]!);
  expect(first.signal.aborted).toBe(false);
  expect(second.signal.aborted).toBe(false);
  acknowledgement.resolve();
  await expect(pageA.generate({ ...request({ generationId: 2 }), assetBaseURL }, async () => {}, () => {})).resolves.toEqual(completed());
  first.abort();
  second.abort();
});

it('closes a connected page’s idle Shared live session before manual release', async () => {
  const first = new AbortController();
  const second = new AbortController();
  const api = createWorkerApi();
  const sessionId = 'live-session';
  const live = vi.fn<typeof api.live>()
    .mockResolvedValueOnce({ type: 'opened', sessionId, inputSampleRate: 16000, outputSampleRate: 24000, vision: 'unavailable', contextTokens: 1024 })
    .mockResolvedValueOnce({ type: 'accepted' });
  const release = vi.fn(async () => {});
  const owner = createSharedLlamaOwner({ api: { ...api, live, release }, retire: vi.fn(), releaseTemporarySourceScope: async () => {} });
  const pageA = owner.forConnection({ connection: testConnection({ connectionId: 'a', lifetime: first, isOwnerAlive: async () => true }) });
  const pageB = owner.forConnection({ connection: testConnection({ connectionId: 'b', lifetime: second, isOwnerAlive: async () => true }) });
  const { generationId, ...prepare } = preparation({ generationId: 1 });
  const assetBaseURL = new URL('/profiles/', location.href).href;

  await pageA.live({ generationId, request: { type: 'open', sessionId, prepare: { ...prepare, assetBaseURL }, instructions: '', tools: [] } }, async () => {}, () => {});
  await expect(pageB.stopAndReleaseRuntime({ expiresAt: runtimeControlNow() + modelReleaseAdmissionMs })).resolves.toBeUndefined();
  expect(live).toHaveBeenLastCalledWith(expect.objectContaining({ request: { type: 'command', sessionId, command: { type: 'close' } } }), expect.any(Function), expect.any(Function));
  expect(live.mock.invocationCallOrder[1]).toBeLessThan(release.mock.invocationCallOrder[0]!);
  expect(first.signal.aborted).toBe(false);
  expect(second.signal.aborted).toBe(false);
  first.abort();
  second.abort();
});

it.each(['same', 'different', 'private'] as const)('scopes a resource observer’s live stop to its visible release target (%s)', async kind => {
  const lifetime = new AbortController();
  const observingLifetime = new AbortController();
  const acknowledgement = deferred();
  const delivered = deferred();
  using _cleanup = {
    [Symbol.dispose]() {
      acknowledgement.resolve();
      lifetime.abort();
      observingLifetime.abort();
    },
  };
  const sourceScopeId = crypto.randomUUID();
  const target = kind === 'private' ? temporarySnapshot({ sourceScopeId }) : resolvedModelFixture({ modelId: 'user/target' });
  const resolvedModel = kind === 'different' ? resolvedModelFixture({ modelId: 'user/other' }) : target;
  const sessionId = 'specific-live-session';
  const api = createWorkerApi();
  const live = vi.fn<typeof api.live>()
    .mockResolvedValueOnce({ type: 'opened', sessionId, inputSampleRate: 16000, outputSampleRate: 24000, vision: 'unavailable', contextTokens: 1024 })
    .mockImplementationOnce(async (_call, _onEvent, onProgress) => {
      await onProgress({ phase: 'generating', completed: 0, total: 1 });
      return { type: 'accepted' };
    }).mockResolvedValue({ type: 'accepted' });
  const cancelGeneration = vi.fn(async () => {});
  const releaseLoadedModel = vi.fn(async () => 'released' as const);
  const owner = createSharedLlamaOwner({
    api: {
      ...api,
      live,
      cancelGeneration,
      releaseLoadedModel,
      async readLoadedModels({ sourceScopeId: source }) {
        return { loadedModelCount: 2, modelIds: kind === 'private' && source !== sourceScopeId ? ['user/other'] : [target.modelId, 'user/other'] };
      },
    },
    retire: vi.fn(),
    releaseTemporarySourceScope: async () => {},
  });
  const postMessage = vi.fn();
  const page = owner.forConnection({ connection: testConnection({ connectionId: sourceScopeId, lifetime, isOwnerAlive: async () => true, postMessage }) });
  const observer = owner.forConnection({ connection: testConnection({ connectionId: 'observer', lifetime: observingLifetime, isOwnerAlive: async () => true }), purpose: 'resources' });
  const { generationId, ...prepare } = preparation({ generationId: 1 });
  const assetBaseURL = new URL('/profiles/', location.href).href;
  await page.live({ generationId, request: { type: 'open', sessionId, prepare: { ...prepare, modelId: resolvedModel.modelId, resolvedModel, assetBaseURL }, instructions: '', tools: [] } }, async () => {}, () => {});
  const responding = page.live({
    generationId: 2,
    request: { type: 'command', sessionId, command: { type: 'respond', turnId: 'turn', output: 'text', maxSteps: 10 } },
  }, async () => {}, async () => {
    delivered.resolve();
    await acknowledgement.promise;
  });
  const response = kind === 'same' ? expect(responding).rejects.toThrow('aborted') : expect(responding).resolves.toEqual({ type: 'accepted' });
  await delivered.promise;
  const expiresAt = runtimeControlNow() + modelReleaseAdmissionMs;
  await expect(observer.releaseLoadedModel({ modelId: target.modelId, sourceScopeId, expiresAt })).resolves.toBe(kind === 'same' ? 'released' : kind === 'private' ? 'idle' : 'busy');
  if (kind === 'same') {
    expect(postMessage).toHaveBeenCalledWith({ kind: 'naidan-llama-cpp-live-stop', sessionId });
    expect(cancelGeneration).toHaveBeenCalledExactlyOnceWith({ generationId: 2 });
    expect(live).toHaveBeenLastCalledWith(expect.objectContaining({ request: { type: 'command', sessionId, command: { type: 'close' } } }), expect.any(Function), expect.any(Function));
    expect(releaseLoadedModel).toHaveBeenCalledExactlyOnceWith({ modelId: target.modelId, sourceScopeId: 'observer', expiresAt });
    expect(live.mock.invocationCallOrder.at(-1)).toBeLessThan(releaseLoadedModel.mock.invocationCallOrder[0]!);
  } else {
    expect(postMessage).not.toHaveBeenCalledWith({ kind: 'naidan-llama-cpp-live-stop', sessionId });
    expect(cancelGeneration).not.toHaveBeenCalled();
    expect(releaseLoadedModel).not.toHaveBeenCalled();
    acknowledgement.resolve();
  }
  await response;
});

it.each(['target', 'different', 'private'] as const)('preserves ownership boundaries for a Shared selective release (%s)', async kind => {
  const first = new AbortController();
  const second = new AbortController();
  const firstId = '00000000-0000-4000-8000-000000000001';
  const secondId = '00000000-0000-4000-8000-000000000002';
  const delivered = deferred();
  const acknowledgement = deferred();
  using _cleanup = {
    [Symbol.dispose]: () => {
      acknowledgement.resolve();
      first.abort();
      second.abort();
    },
  };
  const cancelGeneration = vi.fn(async () => {});
  const releaseLoadedModel = vi.fn(async () => 'released' as const);
  const assetBaseURL = new URL('/profiles/', location.href).href;
  const target = kind === 'private' ? 'temp/Model' : 'user/local.gguf';
  const resolvedModel = kind === 'private' ? temporarySnapshot({ sourceScopeId: firstId }) : resolvedModelFixture({ modelId: kind === 'different' ? 'user/other.gguf' : target });
  const api = createWorkerApi();
  const generate = vi.fn<typeof api.generate>().mockImplementation(async (_request, _onEvent, onProgress) => {
    await onProgress({ phase: 'generating', completed: 0, total: 1 });
    return completed();
  });
  const owner = createSharedLlamaOwner({
    api: {
      ...api,
      generate,
      cancelGeneration,
      releaseLoadedModel,
      async readLoadedModels() {
        return { loadedModelCount: 2, modelIds: [target] };
      },
    },
    retire: vi.fn(),
    releaseTemporarySourceScope: async () => {},
  });
  const generatingPage = owner.forConnection({ connection: testConnection({ connectionId: firstId, lifetime: first, isOwnerAlive: async () => true }) });
  const postMessage = vi.fn();
  const releasingPage = owner.forConnection({ connection: testConnection({ connectionId: secondId, lifetime: second, isOwnerAlive: async () => true, postMessage }) });
  const running = generatingPage.generate({ ...request({ generationId: 1 }), modelId: resolvedModel.modelId, resolvedModel, assetBaseURL }, async () => {}, async () => {
    delivered.resolve();
    await acknowledgement.promise;
  });
  const settled = kind === 'target' ? expect(running).rejects.toThrow('aborted') : expect(running).resolves.toEqual(completed());
  await delivered.promise;
  const expired = runtimeControlNow() - 1;
  await expect(releasingPage.releaseLoadedModel({ modelId: target, sourceScopeId: firstId, expiresAt: expired })).resolves.toBe('busy');
  await expect(releasingPage.stopAndReleaseRuntime({ expiresAt: expired })).rejects.toThrow('busy');
  expect(cancelGeneration).not.toHaveBeenCalled();
  expect(releaseLoadedModel).not.toHaveBeenCalled();
  expect(postMessage).not.toHaveBeenCalledWith({ kind: 'naidan-llama-cpp-runtime-stop' });
  const expiresAt = runtimeControlNow() + modelReleaseAdmissionMs;
  if (kind === 'target') {
    await expect(releasingPage.releaseLoadedModel({ modelId: target, sourceScopeId: firstId, expiresAt, idleOnly: true })).resolves.toBe('busy');
    expect(cancelGeneration).not.toHaveBeenCalled();
  }
  const released = releasingPage.releaseLoadedModel({ modelId: target, sourceScopeId: firstId, expiresAt });
  if (kind === 'target') {
    await vi.waitFor(() => expect(cancelGeneration).toHaveBeenCalledExactlyOnceWith({ generationId: 1 }));
  } else {
    await Promise.resolve();
    expect(cancelGeneration).not.toHaveBeenCalled();
    expect(releaseLoadedModel).not.toHaveBeenCalled();
    acknowledgement.resolve();
  }
  await settled;
  await expect(released).resolves.toBe('released');
  expect(releaseLoadedModel).toHaveBeenCalledExactlyOnceWith({ modelId: target, sourceScopeId: secondId, expiresAt });
  if (kind !== 'target') {
    expect(cancelGeneration).not.toHaveBeenCalled();
  }
});

it('releases a visible idle model from another port at a native boundary and resumes the same generation', async () => {
  const active = new AbortController();
  const observer = new AbortController();
  const reachedNative = Promise.withResolvers<void>();
  const allowBoundary = Promise.withResolvers<void>();
  const finishNative = Promise.withResolvers<void>();
  const nativeRelease = Promise.withResolvers<boolean>();
  using _cleanup = {
    [Symbol.dispose]: () => {
      allowBoundary.resolve();
      nativeRelease.resolve(true);
      finishNative.resolve();
      active.abort();
      observer.abort();
    },
  };
  const idleModelRelease = createIdleModelRelease();
  const enqueue = vi.spyOn(idleModelRelease, 'enqueue');
  const api = createWorkerApi({ idleModelRelease });
  const retire = vi.fn();
  const target = 'user/idle.gguf';
  const observerId = '00000000-0000-4000-8000-000000000002';
  const owner = createSharedLlamaOwner({
    api: { ...api, readLoadedModels: async () => ({ loadedModelCount: 1, modelIds: [target] }) },
    retire,
    idleModelRelease,
    releaseTemporarySourceScope: async () => {},
  });
  const page = owner.forConnection({ connection: testConnection({ connectionId: '00000000-0000-4000-8000-000000000001', lifetime: active, isOwnerAlive: async () => true }) });
  const resources = owner.forConnection({ connection: testConnection({ connectionId: observerId, lifetime: observer, isOwnerAlive: async () => true }), purpose: 'resources' });
  const resumed = vi.fn();
  releaseNativeLoadedModel.mockReturnValueOnce(nativeRelease.promise);
  calls.generate.mockImplementationOnce(async ({ onNativeIdle, signal }) => {
    reachedNative.resolve();
    await allowBoundary.promise;
    await onNativeIdle?.({ beforeRelease: undefined });
    expect(signal?.aborted).toBe(false);
    resumed();
    await finishNative.promise;
    return completed();
  });
  const generation = page.generate({ ...request({ generationId: 1 }), assetBaseURL: new URL('/profiles/', location.href).href }, async () => {}, async () => {});
  await reachedNative.promise;
  const release = resources.releaseLoadedModel({ modelId: target, sourceScopeId: undefined, expiresAt: runtimeControlNow() + modelReleaseAdmissionMs });
  await vi.waitFor(() => expect(enqueue).toHaveBeenCalledOnce());
  expect(releaseNativeLoadedModel).not.toHaveBeenCalled();
  allowBoundary.resolve();
  await vi.waitFor(() => expect(releaseNativeLoadedModel).toHaveBeenCalledExactlyOnceWith({ modelId: target, sourceScopeId: observerId, deferFailureCleanup: true }));
  expect(resumed).not.toHaveBeenCalled();
  nativeRelease.resolve(true);
  await expect(release).resolves.toBe('released');
  await vi.waitFor(() => expect(resumed).toHaveBeenCalledOnce());
  finishNative.resolve();
  await expect(generation).resolves.toEqual(completed());
  expect(calls.releaseSession).not.toHaveBeenCalled();
  expect(retire).not.toHaveBeenCalled();
});

it('reports Shared activity to other ports and only reads memory after the native lease drains', async () => {
  const activeLifetime = new AbortController();
  const observingLifetime = new AbortController();
  const joiningLifetime = new AbortController();
  using _activity = { [Symbol.dispose]: () => clearWorkerModelActivity() };
  const native = Promise.withResolvers<ReturnType<typeof completed>>();
  const admitted = deferred();
  const api = createWorkerApi();
  const inspectRuntimeMemory = vi.fn(api.inspectRuntimeMemory);
  const readLoadedModels = vi.fn(api.readLoadedModels);
  const postMessage = vi.fn();
  const joiningPostMessage = vi.fn();
  const owner = createSharedLlamaOwner({
    api: {
      ...api,
      generate: () => {
        admitted.resolve();
        return native.promise;
      },
      inspectRuntimeMemory,
      readLoadedModels,
    },
    retire: vi.fn(),
    releaseTemporarySourceScope: async () => {},
  });
  const pageA = owner.forConnection({ connection: testConnection({ connectionId: 'a', lifetime: activeLifetime, isOwnerAlive: async () => true }) });
  const pageB = owner.forConnection({ connection: testConnection({ connectionId: 'b', lifetime: observingLifetime, isOwnerAlive: async () => true, postMessage }) });
  const assetBaseURL = new URL('/profiles/', location.href).href;
  const running = pageA.generate({ ...request({ generationId: 1 }), assetBaseURL }, async () => {}, () => {});
  await admitted.promise;
  expect(postMessage).toHaveBeenCalledExactlyOnceWith({ kind: 'naidan-llama-cpp-runtime-activity', busy: true });
  await expect(pageB.inspectRuntimeMemory({ sourceScopeId: undefined })).resolves.toBeUndefined();
  expect(inspectRuntimeMemory).not.toHaveBeenCalled();

  const model = resolvedModelFixture({ modelId: 'user/local.gguf' });
  setWorkerModelActivity({ model, phase: 'loading' });
  expect(postMessage).toHaveBeenLastCalledWith({ kind: 'naidan-llama-cpp-model-activity', activity: { loadingModelIds: ['user/local.gguf'], runningModelIds: [] } });

  const capabilities = { recommended: 'cpu-wasm32', profiles: [{ profile: 'cpu-wasm32', status: 'available' }] };
  calls.probe.mockResolvedValueOnce(capabilities);
  const joiningPage = owner.forConnection({ connection: testConnection({ connectionId: 'c', lifetime: joiningLifetime, isOwnerAlive: async () => true, postMessage: joiningPostMessage }) });
  await expect(joiningPage.probeSnapshot({ file: new File([new Uint8Array([71])], 'probe') })).resolves.toEqual({
    capabilities,
    busy: true,
    models: { loadedModelCount: 1, modelIds: ['user/local.gguf'] },
    activity: { loadingModelIds: ['user/local.gguf'], runningModelIds: [] },
  });

  setWorkerModelActivity({ model, phase: 'running' });
  setWorkerModelActivity({ model, phase: 'running' });
  expect(joiningPostMessage).toHaveBeenCalledExactlyOnceWith({ kind: 'naidan-llama-cpp-model-activity', activity: { loadingModelIds: [], runningModelIds: ['user/local.gguf'] } });
  clearWorkerModelActivity();
  native.resolve(completed());
  await running;
  expect(postMessage).toHaveBeenLastCalledWith({ kind: 'naidan-llama-cpp-runtime-activity', busy: false });
  expect(joiningPostMessage).toHaveBeenLastCalledWith({ kind: 'naidan-llama-cpp-runtime-activity', busy: false });
  await expect(pageB.inspectRuntimeMemory({ sourceScopeId: 'a' })).resolves.toMatchObject({ wasmCapacityBytes: 2 ** 30, runtimeProfiles: ['cpu-wasm32'], loadedModelCount: 1, modelIds: ['user/local.gguf'] });
  expect(inspectRuntimeMemory).toHaveBeenCalledExactlyOnceWith({ sourceScopeId: 'b' });
  await expect(pageB.readLoadedModels({ sourceScopeId: 'a' })).resolves.toEqual({ loadedModelCount: 1, modelIds: ['user/local.gguf'] });
  expect(readLoadedModels).toHaveBeenLastCalledWith({ sourceScopeId: 'b' });
  notifyWorkerLoadedModelsChanged();
  await vi.waitFor(() => expect(postMessage).toHaveBeenLastCalledWith({
    kind: 'naidan-llama-cpp-loaded-models',
    models: { loadedModelCount: 1, modelIds: ['user/local.gguf'] },
  }));
  const observerMessages = joiningPostMessage.mock.calls.length;
  setWorkerModelActivity({ model: temporarySnapshot({ sourceScopeId: 'b' }), phase: 'loading' });
  expect(postMessage).toHaveBeenLastCalledWith({ kind: 'naidan-llama-cpp-model-activity', activity: { loadingModelIds: ['temp/Model'], runningModelIds: [] } });
  expect(joiningPostMessage).toHaveBeenCalledTimes(observerMessages);
  clearWorkerModelActivity();
  activeLifetime.abort();
  observingLifetime.abort();
  joiningLifetime.abort();
});

it.each([true, false])('retains shared models while a resource observer remains without widening its privacy scope (observer stays %s)', async observerStays => {
  const inferenceLifetime = new AbortController();
  const observerLifetime = new AbortController();
  using _cleanup = {
    [Symbol.dispose]() {
      clearWorkerModelActivity();
      inferenceLifetime.abort();
      observerLifetime.abort();
    },
  };
  const sourceScopeId = crypto.randomUUID();
  const privateModel = temporarySnapshot({ sourceScopeId });
  const assetBaseURL = new URL('/profiles/', location.href).href;
  const api = createWorkerApi();
  const release = vi.fn(async () => {});
  const retire = vi.fn();
  const releaseLoadedModel = vi.fn(api.releaseLoadedModel);
  const owner = createSharedLlamaOwner({
    api: {
      ...api,
      generate: async () => completed(),
      release,
      releaseLoadedModel,
      async readLoadedModels({ sourceScopeId: source }) {
        return { loadedModelCount: 2, modelIds: source === sourceScopeId ? ['user/public', privateModel.modelId] : ['user/public'] };
      },
    },
    retire,
    releaseTemporarySourceScope: async () => {},
  });
  const inference = owner.forConnection({ connection: testConnection({ connectionId: sourceScopeId, lifetime: inferenceLifetime, isOwnerAlive: async () => true }) });
  await inference.generate({ ...request({ generationId: 1 }), assetBaseURL }, async () => {}, () => {});
  setWorkerModelActivity({ model: privateModel, phase: 'loading' });
  const postMessage = vi.fn();
  const observer = owner.forConnection({
    connection: testConnection({ connectionId: 'second-tab', lifetime: observerLifetime, isOwnerAlive: async () => true, postMessage }),
    purpose: 'resources',
  });
  await expect(observer.readResourceSnapshot()).resolves.toEqual({
    resident: true,
    busy: false,
    models: { loadedModelCount: 2, modelIds: ['user/public'] },
    activity: { loadingModelIds: [], runningModelIds: [] },
  });
  await expect(observer.releaseLoadedModel({ modelId: privateModel.modelId, sourceScopeId, expiresAt: runtimeControlNow() + modelReleaseAdmissionMs })).resolves.toBe('idle');
  expect(releaseLoadedModel).not.toHaveBeenCalled();
  await expect(observer.probeProfiles()).rejects.toThrow('unavailable');
  expect(calls.probe).not.toHaveBeenCalled();
  if (!observerStays) {
    observerLifetime.abort();
    expect(retire).not.toHaveBeenCalled();
  }
  inferenceLifetime.abort();
  if (observerStays) {
    await expect(observer.readResourceSnapshot()).resolves.toMatchObject({ resident: true, models: { modelIds: ['user/public'] } });
    expect(release).not.toHaveBeenCalled();
    expect(retire).not.toHaveBeenCalled();
    const reloaded = new AbortController();
    const returningPage = owner.forConnection({
      connection: testConnection({ connectionId: 'reloaded-tab', lifetime: reloaded, isOwnerAlive: async () => true }),
      purpose: 'resources',
    });
    observerLifetime.abort();
    await expect(returningPage.readResourceSnapshot()).resolves.toMatchObject({ resident: true, models: { modelIds: ['user/public'] } });
    expect(release).not.toHaveBeenCalled();
    reloaded.abort();
  }
  await vi.waitFor(() => expect(release).toHaveBeenCalledOnce());
  await vi.waitFor(() => expect(retire).toHaveBeenCalledOnce());
});

it('closes the live session of a detached page before another page restarts the Shared runtime', async () => {
  const first = new AbortController();
  const second = new AbortController();
  let firstOwnerAlive = true;
  const api = createWorkerApi();
  const sessionId = 'live-session';
  const connectionId = crypto.randomUUID();
  const model = temporarySnapshot({ sourceScopeId: connectionId });
  const live = vi.fn<typeof api.live>()
    .mockResolvedValueOnce({ type: 'opened', sessionId, inputSampleRate: 16000, outputSampleRate: 24000, vision: 'unavailable', contextTokens: 1024 })
    .mockResolvedValueOnce({ type: 'accepted' });
  const release = vi.fn(async () => {});
  const releaseTemporarySourceScope = vi.fn(async () => {});
  const owner = createSharedLlamaOwner({ api: { ...api, live, release }, retire: vi.fn(), releaseTemporarySourceScope });
  const pageA = owner.forConnection({ connection: testConnection({ connectionId, lifetime: first, isOwnerAlive: async () => firstOwnerAlive }) });
  const pageB = owner.forConnection({ connection: testConnection({ connectionId: 'b', lifetime: second, isOwnerAlive: async () => true }) });
  const { generationId, ...prepare } = preparation({ generationId: 1 });
  const assetBaseURL = new URL('/profiles/', location.href).href;

  await pageA.live({
    generationId,
    request: { type: 'open', sessionId, prepare: { ...prepare, modelId: model.modelId, resolvedModel: model, assetBaseURL }, instructions: '', tools: [] },
  }, async () => {}, () => {});
  firstOwnerAlive = false;
  await expect(pageB.release()).resolves.toBeUndefined();
  expect(first.signal.aborted).toBe(true);
  expect(live).toHaveBeenLastCalledWith(
    expect.objectContaining({ request: { type: 'command', sessionId, command: { type: 'close' } } }),
    expect.any(Function), expect.any(Function),
  );
  expect(live.mock.invocationCallOrder.at(-1)).toBeLessThan(release.mock.invocationCallOrder[0]!);
  expect(releaseTemporarySourceScope).toHaveBeenCalledExactlyOnceWith({ sourceScopeId: connectionId });
  second.abort();
});

it('reclaims a proven dead page’s temporary residents on an ordinary Shared generation', async () => {
  const first = new AbortController();
  const second = new AbortController();
  let firstOwnerAlive = true;
  const connectionId = crypto.randomUUID();
  const model = temporarySnapshot({ sourceScopeId: connectionId });
  const generate = vi.fn(async () => completed());
  const releaseTemporarySourceScope = vi.fn(async () => {});
  const owner = createSharedLlamaOwner({ api: { ...createWorkerApi(), generate }, retire: vi.fn(), releaseTemporarySourceScope });
  const pageA = owner.forConnection({ connection: testConnection({ connectionId, lifetime: first, isOwnerAlive: async () => firstOwnerAlive }) });
  const pageB = owner.forConnection({ connection: testConnection({ connectionId: 'b', lifetime: second, isOwnerAlive: async () => true }) });
  const assetBaseURL = new URL('/profiles/', location.href).href;

  await pageA.generate({ ...request({ generationId: 1 }), modelId: model.modelId, resolvedModel: model, assetBaseURL }, async () => {}, () => {});
  firstOwnerAlive = false;
  await pageB.generate({ ...request({ generationId: 2 }), assetBaseURL }, async () => {}, () => {});
  expect(first.signal.aborted).toBe(true);
  expect(releaseTemporarySourceScope).toHaveBeenCalledExactlyOnceWith({ sourceScopeId: connectionId });
  expect(releaseTemporarySourceScope.mock.invocationCallOrder[0]).toBeLessThan(generate.mock.invocationCallOrder[1]!);
  second.abort();
});

afterEach(() => vi.unstubAllGlobals());

describe("generation RPC lifecycle", () => {
  it('probes browser capabilities without loading a model or generating', async () => {
    const capabilities = { recommended: 'cpu-wasm32', profiles: [{ profile: 'cpu-wasm32', status: 'available' }] };
    calls.probe.mockResolvedValueOnce(capabilities);
    expect(await createWorkerApi().probeProfiles()).toEqual(capabilities);
    expect(calls.generate).not.toHaveBeenCalled();
    expect(calls.releaseSession).not.toHaveBeenCalled();
  });

  it('releases idle native state and refuses cleanup while generation owns it', async () => {
    const api = createWorkerApi();
    await api.release();
    expect(calls.releaseSession).toHaveBeenCalledWith({ releaseRuntime: true });
    calls.releaseSession.mockClear();
    const blocked = deferred();
    calls.generate.mockImplementationOnce(async () => {
      await blocked.promise;
      return completed();
    });
    const generating = api.generate(request({ generationId: 1 }), async () => {}, () => {});
    await vi.waitFor(() => expect(calls.generate).toHaveBeenCalledOnce());
    await expect(api.release()).rejects.toThrow('busy');
    expect(calls.releaseSession).not.toHaveBeenCalled();
    blocked.resolve();
    await generating;
    await api.release();
    expect(calls.releaseSession).toHaveBeenCalledOnce();
  });

  it("posts native callbacks immediately and drains their acknowledgements before RPC completion", async () => {
    const blocked = deferred();
    const events: string[] = [];
    calls.generate.mockImplementation(async ({ onProgress, onEvent }) => {
      onProgress({ progress: { phase: "loading", completed: 1, total: 1 } });
      onProgress({ progress: { phase: "prefill", completed: 2, total: 2 } });
      await onEvent({ event: { type: "text", text: "first" } });
      await onEvent({ event: { type: "text", text: "second" } });
      return completed();
    });
    const api = createWorkerApi();
    let settled = false;
    const pending = api.generate(request({ generationId: 1 }), async ({ event }) => {
      if (event.type === "text") {
        events.push(event.text);
      }
    },
    async ({ phase }) => {
      events.push(phase);
      if (phase === "loading") {
        await blocked.promise;
      }
    }).then(() => {
      settled = true;
    });
    await vi.waitFor(() => expect(events).toEqual(["loading", "prefill", "first", "second"]));
    expect(settled).toBe(false);
    blocked.resolve();
    await pending;
    expect(events).toEqual(["loading", "prefill", "first", "second"]);
    expect(settled).toBe(true);
  });

  it("targets cancellation by generation id, bypasses the held generation lane, and then accepts new work", async () => {
    const blocked = deferred();
    let signal: AbortSignal | undefined;
    calls.generate.mockImplementation(async args => {
      signal = args.signal;
      await blocked.promise;
      return completed();
    });
    const api = createWorkerApi();
    const pending = api.generate(request({ generationId: 1 }), async () => {}, () => {});
    await vi.waitFor(() => expect(signal).toBeDefined());
    await api.cancelGeneration({ generationId: 2 });
    expect(signal?.aborted).toBe(false);
    await expect(api.generate(request({ generationId: 2 }), async () => {}, () => {})).rejects.toThrow("busy");
    await api.cancelGeneration({ generationId: 1 });
    expect(signal?.aborted).toBe(true);
    blocked.resolve();
    await pending;
    calls.generate.mockImplementation(async args => {
      signal = args.signal;
      return completed();
    });
    await api.generate(request({ generationId: 2 }), async () => {}, () => {});
    await api.cancelGeneration({ generationId: 1 });
    expect(signal?.aborted).toBe(false);
  });

  it("drains already accepted content after cancellation and waits for proxy acknowledgements", async () => {
    const blocked = deferred();
    const first = vi.fn(async () => blocked.promise);
    const chunk = vi.fn();
    calls.generate.mockImplementation(async ({ onProgress, onEvent }) => {
      onProgress({ progress: { phase: "loading", completed: 0, total: 1 } });
      await blocked.promise;
      await onEvent({ event: { type: "text", text: "accepted before cancellation" } });
      return completed();
    });
    const api = createWorkerApi();
    const pending = api.generate(request({ generationId: 1 }), chunk, first);
    await vi.waitFor(() => expect(first).toHaveBeenCalledOnce());
    await api.cancelGeneration({ generationId: 1 });
    blocked.resolve();
    await pending;
    expect(chunk).toHaveBeenCalledWith({ event: { type: "text", text: "accepted before cancellation" } });
  });

  it("preserves proxy failure details and can accept a later generation instead of keeping a stuck active owner", async () => {
    calls.generate.mockImplementation(async ({ onEvent }) => {
      await onEvent({ event: { type: "text", text: "not logged" } });
      return completed();
    });
    const api = createWorkerApi();
    await expect(api.generate(request({ generationId: 1 }), async () => {
      throw new Error("private callback detail");
    }, () => {})).rejects.toThrow(/llama.cpp browser: worker-failed[\s\S]*private callback detail/);
    await expect(api.generate(request({ generationId: 2 }), async () => {}, () => {})).resolves.toEqual(completed());
  });

  it("invalidates resident weights before deleting their stored model", async () => {
    const api = createWorkerApi();
    const order: string[] = [];
    calls.release.mockImplementation(async () => {
      order.push("release");
    });
    calls.remove.mockImplementation(async () => {
      order.push("remove");
    });
    const parent = new MockFileSystemDirectoryHandle({ name: 'user' });
    const folder = await parent.getDirectoryHandle('local-GGUF', { create: true });
    const plan: DeletionPlan = { target: { kind: 'model', modelId: 'user/local-GGUF', location: { kind: 'opfs-user', rootName: 'local-GGUF' } }, folder, parent, rootName: 'local-GGUF', selectedRelativePaths: [], sharedProjector: undefined, files: [] };
    await api.removeModel({ plan });
    expect(order).toEqual(["release", "remove"]);
    expect(calls.mutation).toHaveBeenCalledOnce();
    expect(calls.release).toHaveBeenCalledWith({ modelId: "user/local-GGUF" });
    await expect(api.removeModel({ plan: { ...plan, selectedRelativePaths: ["../unsafe"] } })).rejects.toThrow();
    expect(calls.remove).toHaveBeenCalledOnce();
  });

  it("does not reuse an active id after a generation error", async () => {
    calls.generate.mockRejectedValueOnce(new Error("private native detail"));
    const api = createWorkerApi();
    await expect(api.generate(request({ generationId: 1 }), async () => {}, () => {})).rejects.toThrow("llama.cpp browser: runtime-error");
    calls.generate.mockResolvedValueOnce(completed());
    await expect(api.generate(request({ generationId: 2 }), async () => {}, () => {})).resolves.toEqual(completed());
  });
});

describe('directory import RPC', () => {
  it('routes cancellation to the importer and rejects overlapping work', async () => {
    const blocked = deferred();
    let signal: AbortSignal | undefined;
    calls.importDirectory.mockImplementation(async (args: Parameters<typeof importModelDirectory>[0]) => {
      signal = args.signal;
      await blocked.promise;
      if (signal?.aborted) {
        throw new Error('llama.cpp browser: aborted');
      }
      return { modelId: 'user/Model', size: 1, importedAt: 1 };
    });
    const api = createWorkerApi();
    const pending = api.importDirectory({ directory: { rootName: 'Model', files: [{ relativePath: 'model.gguf', file: new File(['data'], 'model.gguf') }] }, generationId: 4 }, () => {});
    await vi.waitFor(() => expect(signal).toBeDefined());
    await expect(api.generate(request({ generationId: 5 }), async () => {}, () => {})).rejects.toThrow('busy');
    await api.cancelGeneration({ generationId: 3 });
    expect(signal?.aborted).toBe(false);
    await api.cancelGeneration({ generationId: 4 });
    expect(signal?.aborted).toBe(true);
    blocked.resolve();
    await expect(pending).rejects.toThrow('aborted');
  });
});

describe('native diagnostic checkpoints', () => {
  it.each(['success', 'failure', 'cancel'] as const)('scopes detailed output to a request and releases it after %s', async outcome => {
    const debug = vi.spyOn(console, 'log').mockImplementation(() => {});
    // A resident core retains this callback, never a particular request preference.
    const residentPrintErr = () => logNativeDiagnostic({ message: 'encoding image slice...' });
    const blocked = deferred();
    const entered = deferred();
    const api = createWorkerApi();
    const receive = vi.fn();
    calls.generate.mockImplementationOnce(async () => {
      await logOperation({ diagnostic: { event: 'operation-start', stage: 'image-evaluate' } });
      residentPrintErr();
      entered.resolve();
      await blocked.promise;
      switch (outcome) {
      case 'success': case 'cancel': return completed();
      case 'failure': throw new Error('private failure');
      default: {
        const exhaustive: never = outcome;
        throw new Error(String(exhaustive));
      }
      }
    });
    using _cleanupResource = {
      [Symbol.dispose]() {
        debug.mockRestore();
      },
    };
    const pending = api.generate({ ...request({ generationId: 1 }), debug: 'on' }, async () => {}, () => {}, receive);
    const settled = pending.catch(() => undefined);
    await entered.promise;
    expect(readDiagnostics({ calls: debug.mock.calls }).filter(value => value.event === 'operation-start')).toHaveLength(2);
    if (outcome === 'cancel') {
      await api.cancelGeneration({ generationId: 1 });
    }
    blocked.resolve();
    await settled;
    debug.mockClear();
    residentPrintErr();
    expect(debug).not.toHaveBeenCalled();
    calls.generate.mockImplementation(async () => {
      await logOperation({ diagnostic: { event: 'operation-start', stage: 'image-evaluate' } });
      residentPrintErr();
      return completed();
    });
    receive.mockClear();
    await api.generate({ ...request({ generationId: 2 }), debug: 'off' }, async () => {}, () => {}, receive);
    expect(debug).not.toHaveBeenCalled();
    expect(receive).toHaveBeenCalledTimes(2);
    await api.generate({ ...request({ generationId: 3 }), debug: 'on' }, async () => {}, () => {}, receive);
    expect(readDiagnostics({ calls: debug.mock.calls }).filter(value => value.event === 'operation-start')).toHaveLength(2);
  });

  it('waits for the host to record the native stage before the operation runs', async () => {
    const blocked = deferred();
    let nativeEntered = false;
    calls.generate.mockImplementation(async () => {
      await logOperation({ diagnostic: { event: 'operation-start', stage: 'image-evaluate', tokens: 101 } });
      nativeEntered = true;
      return completed();
    });
    const receive = vi.fn(async () => blocked.promise);
    const pending = createWorkerApi().generate(request({ generationId: 1 }), async () => {}, () => {}, receive);
    await vi.waitFor(() => expect(receive).toHaveBeenCalledOnce());
    expect(nativeEntered).toBe(false);
    blocked.resolve();
    await pending;
    expect(nativeEntered).toBe(true);
    await logOperation({ diagnostic: { event: 'operation-complete', stage: 'image-evaluate', statusCode: 0 } });
    expect(receive).toHaveBeenCalledOnce();
  });
});

describe('single-file import RPC cancellation', () => {
  it('routes the request id to the importer and waits for rollback and callback acknowledgements', async () => {
    const rollback = deferred();
    const acknowledged = deferred();
    let input: Parameters<typeof importStoredModel>[0] | undefined;
    const model = { modelId: 'user/same-GGUF', size: 7, importedAt: 1 };
    calls.import.mockImplementationOnce(async (args: Parameters<typeof importStoredModel>[0]) => {
      input = args;
      args.onProgress({ progress: { phase: 'importing', completed: 1, total: 7 } });
      await rollback.promise;
      if (args.signal?.aborted) {
        throw new LlamaCppBrowserError({ code: 'aborted' });
      }
      return model;
    });
    const file = new File(['fixture'], 'same.gguf');
    const api = createWorkerApi();
    const progress = vi.fn(() => acknowledged.promise);
    const pending = api.importModel({ file, generationId: 4 }, progress);
    const rejected = expect(pending).rejects.toThrow('aborted');
    await vi.waitFor(() => expect(input?.signal).toBeDefined());
    expect(input?.file).toBe(file);
    await api.cancelGeneration({ generationId: 3 });
    expect(input?.signal?.aborted).toBe(false);
    await api.cancelGeneration({ generationId: 4 });
    expect(input?.signal?.aborted).toBe(true);
    input?.onProgress({ progress: { phase: 'importing', completed: 7, total: 7 } });
    expect(progress).toHaveBeenCalledOnce();
    await expect(api.importModel({ file, generationId: 5 }, () => {})).rejects.toThrow('busy');
    await expect(api.importDirectory({ directory: { rootName: 'Folder', files: [{ relativePath: file.name, file }] }, generationId: 5 }, () => {})).rejects.toThrow('busy');
    await expect(api.generate(request({ generationId: 5 }), async () => {}, () => {})).rejects.toThrow('busy');
    rollback.resolve();
    await expect(api.release()).rejects.toThrow('busy');
    acknowledged.resolve();
    await rejected;
    calls.import.mockImplementationOnce(async (args: Parameters<typeof importStoredModel>[0]) => {
      input = args;
      return model;
    });
    await expect(api.importModel({ file, generationId: 6 }, () => {})).resolves.toEqual(model);
    await api.cancelGeneration({ generationId: 4 });
    expect(input?.signal?.aborted).toBe(false);
  });

  it.each([0, -1, 1.5, Number.MAX_SAFE_INTEGER + 1])('rejects an invalid single-file cancellation id %s before touching storage', async generationId => {
    await expect(createWorkerApi().importModel({ file: new File(['fixture'], 'same.gguf'), generationId }, () => {})).rejects.toThrow();
    expect(calls.import).not.toHaveBeenCalled();
  });
});

function audioRequest({ generationId }: { generationId: number }): WorkerAudioCall {
  return { ...defaultAudioParameters(), generationId, modelId: 'user/voice', resolvedModel: resolvedModelFixture({ modelId: 'user/voice' }), text: 'Hello', options: { profile: 'cpu-wasm32' }, debug: 'off' };
}

describe('audio RPC ownership', () => {
  it.each([false, true])('reaches native synthesis with an attached graph registry (nonempty: %s)', async nonempty => {
    const native = audioNativeFixture({ pointerBytes: 4 });
    const entries = importModelGraphRegistrations({ input: JSON.stringify(llamaGraphFixture()), existing: [] });
    const registrations = nonempty ? modelGraphRequestRegistrations({ registrations: [setModelGraphUseRule({ registration: entries[0]!, mode: 'replace_native', registrations: entries })] }) : [];
    const actual = await vi.importActual<typeof import('./audio-generation')>('./audio-generation');
    calls.audio.mockImplementationOnce(actual.generateAudio);
    calls.prepareAudio.mockResolvedValueOnce({
      core: native.core,
      census: undefined,
      model: 10n as LlamaModel,
      modelAllocation: { runtimeId: 'audio-runtime', allocationId: 'audio-model' },
      context: 20n as LlamaContext,
      sequenceRemoval: undefined,
      slidingWindow: 0,
      cache: { tokens: [], validity: 'invalid', checkpoint: undefined, initialMemoryState: 'unknown' },
      projector: 30n as MtmdContext,
      projectorStorage: undefined,
      chatMetadata: undefined,
      preparation: { projector: 'reused', releasedTextContext: false },
      retainedModelReads: undefined,
      qwen4Optimization: undefined,
    });
    const input: WorkerAudioCall = { ...audioRequest({ generationId: 11 }), assetBaseURL: 'https://example.invalid/profiles/', modelGraphRegistrations: registrations };
    await expect(createWorkerApi().generateAudio(input, () => {}, () => {})).resolves.toEqual(audioResult());
    expect(calls.prepareAudio).toHaveBeenCalledWith(expect.objectContaining({ request: expect.objectContaining({ modelGraphRegistrations: registrations }) }));
    expect(native.api.mtmd_helper_gen_audio_set_input).toHaveBeenCalledOnce();
    expect(native.api.mtmd_helper_gen_audio_step_gen).toHaveBeenCalled();
    expect(native.api.mtmd_helper_gen_audio_free).toHaveBeenCalledOnce();
    expect(native.api.llama_sampler_free).toHaveBeenCalledExactlyOnceWith(81n);
    expect(native.module.removeFunction).toHaveBeenCalledExactlyOnceWith(9);
    expect(native.owned.size).toBe(0);
    expect(calls.releaseSession).toHaveBeenCalledExactlyOnceWith({ releaseRuntime: false });
    if (nonempty) {
      expect(graphCalls.prepare).toHaveBeenCalledWith(expect.objectContaining({ request: expect.objectContaining({ modelGraphRegistrations: registrations }), purpose: 'audio' }));
    } else {
      expect(graphCalls.prepare).not.toHaveBeenCalled();
    }
  });

  it('validates audio inputs before allocating native state', async () => {
    await expect(createWorkerApi().generateAudio({ ...audioRequest({ generationId: 1 }), text: ' ' }, () => {}, () => {})).rejects.toThrow();
    expect(calls.audio).not.toHaveBeenCalled();
  });

  it('drains progress acknowledgements before permitting another operation', async () => {
    const gate = deferred();
    calls.audio.mockImplementationOnce(async ({ onProgress }) => {
      onProgress({ progress: { phase: 'generating', completed: 1, total: 2 } });
      return audioResult();
    });
    const api = createWorkerApi();
    let settled = false;
    const pending = api.generateAudio(audioRequest({ generationId: 1 }), () => gate.promise, () => {}).then(() => {
      settled = true;
    });
    await vi.waitFor(() => expect(calls.audio).toHaveBeenCalledOnce());
    expect(settled).toBe(false);
    await expect(api.generate(request({ generationId: 2 }), async () => {}, () => {})).rejects.toThrow('busy');
    await expect(api.release()).rejects.toThrow('busy');
    gate.resolve();
    await pending;
    await api.release();
    expect(calls.releaseSession).toHaveBeenCalledWith({ releaseRuntime: true });
  });

  it('targets audio cancellation by its ID and prevents chat/audio overlap', async () => {
    const gate = deferred();
    let signal: AbortSignal | undefined;
    calls.audio.mockImplementationOnce(async args => {
      signal = args.cancellationSignal;
      await gate.promise;
      return audioResult();
    });
    const api = createWorkerApi();
    const pending = api.generateAudio(audioRequest({ generationId: 7 }), () => {}, () => {});
    await vi.waitFor(() => expect(calls.audio).toHaveBeenCalledOnce());
    await expect(api.generateAudio(audioRequest({ generationId: 8 }), () => {}, () => {})).rejects.toThrow('busy');
    await api.cancelGeneration({ generationId: 6 });
    expect(signal?.aborted).toBe(false);
    await api.cancelGeneration({ generationId: 7 });
    expect(signal?.aborted).toBe(true);
    gate.resolve();
    await pending;
    expect(await api.generateAudio(audioRequest({ generationId: 8 }), () => {}, () => {})).toEqual(audioResult());
  });

  it('rejects invalid native results and releases the active operation slot', async () => {
    calls.audio.mockResolvedValueOnce({ ...audioResult(), sampleRate: 0 });
    const api = createWorkerApi();
    await expect(api.generateAudio(audioRequest({ generationId: 1 }), () => {}, () => {})).rejects.toThrow();
    expect(await api.generateAudio(audioRequest({ generationId: 2 }), () => {}, () => {})).toEqual(audioResult());
  });

  it('propagates callback failure after cleanup rather than leaking an occupied slot', async () => {
    calls.audio.mockImplementationOnce(async ({ onProgress }) => {
      onProgress({ progress: { phase: 'generating', completed: 1, total: 2 } });
      return audioResult();
    });
    const api = createWorkerApi();
    await expect(api.generateAudio(audioRequest({ generationId: 1 }), () => Promise.reject(new Error('callback failed')), () => {})).rejects.toThrow('worker-failed');
    await api.release();
  });
});

describe('request-scoped audio finishing', () => {
  it('finishes only the matching audio request without aborting its native operation', async () => {
    const gate = deferred();
    calls.audio.mockImplementationOnce(async () => {
      await gate.promise;
      return { ...audioResult(), finishReason: 'user-stop' };
    });
    const api = createWorkerApi();
    const pending = api.generateAudio(audioRequest({ generationId: 71 }), () => {}, () => {});
    await vi.waitFor(() => expect(calls.audio).toHaveBeenCalledOnce());
    const operation = calls.audio.mock.calls[0]![0];
    expect(operation.shouldComplete?.()).toBe(false);
    await api.finishAudioGeneration({ generationId: 70 });
    expect(operation.shouldComplete?.()).toBe(false);
    await api.finishAudioGeneration({ generationId: 71 });
    expect(operation.shouldComplete?.()).toBe(true);
    expect(operation.cancellationSignal?.aborted).toBe(false);
    gate.resolve();
    expect(await pending).toMatchObject({ finishReason: 'user-stop' });
    await api.finishAudioGeneration({ generationId: 71 });
    await api.generateAudio(audioRequest({ generationId: 72 }), () => {}, () => {});
    expect(calls.audio.mock.calls[1]![0].shouldComplete?.()).toBe(false);
  });

  it('does not finish or cancel a chat operation, including when its ID matches', async () => {
    const gate = deferred();
    calls.generate.mockImplementationOnce(async () => {
      await gate.promise;
      return completed();
    });
    const api = createWorkerApi();
    const pending = api.generate(request({ generationId: 91 }), async () => {}, () => {});
    await vi.waitFor(() => expect(calls.generate).toHaveBeenCalledOnce());
    await api.finishAudioGeneration({ generationId: 91 });
    expect(calls.generate.mock.calls[0]![0].signal?.aborted).toBe(false);
    expect(calls.audio).not.toHaveBeenCalled();
    gate.resolve();
    await pending;
  });

  it.each([0, -1, 1.5, Number.MAX_SAFE_INTEGER + 1])('rejects invalid finish request ID %s', async generationId => {
    await expect(createWorkerApi().finishAudioGeneration({ generationId })).rejects.toThrow();
    expect(calls.audio).not.toHaveBeenCalled();
  });
});

describe('preview control isolation', () => {
  it('targets only the owning audio operation, coalesces requests and keeps its lane until final output', async () => {
    const gate = Promise.withResolvers<void>();
    calls.audio.mockImplementationOnce(async () => {
      await gate.promise;
      return audioResult();
    });
    const api = createWorkerApi();
    const onPreview = vi.fn(async () => {});
    const pending = api.generateAudio(audioRequest({ generationId: 101 }), () => {}, () => {}, onPreview);
    await vi.waitFor(() => expect(calls.audio).toHaveBeenCalledOnce());
    const operation = calls.audio.mock.calls[0]![0];
    await api.requestAudioPreview({ generationId: 100, requestVersion: 9 });
    expect(operation.preview?.requestedVersion()).toBe(0);
    await api.requestAudioPreview({ generationId: 101, requestVersion: 2 });
    await api.requestAudioPreview({ generationId: 101, requestVersion: 1 });
    expect(operation.preview?.requestedVersion()).toBe(2);
    await operation.preview!.onPreview({ event: { requestVersion: 2, result: { ...audioResult(), frames: 72, finishReason: 'preview' } } });
    expect(onPreview).toHaveBeenCalledExactlyOnceWith({ requestVersion: 2, result: { ...audioResult(), frames: 72, finishReason: 'preview' } });
    expect(operation.cancellationSignal?.aborted).toBe(false);
    expect(operation.shouldComplete?.()).toBe(false);
    await expect(api.generateAudio(audioRequest({ generationId: 102 }), () => {}, () => {})).rejects.toThrow('busy');
    await api.finishAudioGeneration({ generationId: 101 });
    await api.requestAudioPreview({ generationId: 101, requestVersion: 3 });
    expect(operation.preview?.requestedVersion()).toBe(2);
    gate.resolve();
    await pending;
    await api.requestAudioPreview({ generationId: 101, requestVersion: 4 });
    expect(operation.preview?.requestedVersion()).toBe(2);
  });

  it.each([0, -1, 1.5, Number.NaN])('rejects malformed request version %s before applying intent', async requestVersion => {
    await expect(createWorkerApi().requestAudioPreview({ generationId: 1, requestVersion })).rejects.toThrow();
  });
});

function preparation({ generationId }: { generationId: number }): WorkerPrepareCall {
  return { generationId, modelId: 'user/local.gguf', resolvedModel: resolvedModelFixture({ modelId: 'user/local.gguf' }), options: { profile: 'cpu-wasm32' }, debug: 'off', assetBaseURL: 'https://example.invalid/profiles/' };
}

describe('preparation RPC ownership', () => {
  it.each(['loading', 'generating'] as const)('keeps the original %s callback error in the returned failure', async phase => {
    calls.generate.mockImplementationOnce(async ({ onProgress }) => {
      onProgress({ progress: { phase, completed: 1, total: 2 } });
      return completed();
    });
    const api = createWorkerApi();
    await expect(api.generate(request({ generationId: 801 }), async () => {}, () => {
      throw new DOMException('The callback object can not be cloned.', 'DataCloneError');
    })).rejects.toThrow(/worker-failed[\s\S]*DataCloneError: The callback object can not be cloned\./);
    calls.generate.mockResolvedValueOnce(completed());
    await expect(api.generate(request({ generationId: 802 }), async () => {}, () => {})).resolves.toEqual(completed());
  });

  it('returns native failure text from only the failing preparation request', async () => {
    calls.generate.mockImplementationOnce(async () => {
      logNativeDiagnostic({ message: 'metadata for a successful earlier request' });
      return completed();
    });
    const api = createWorkerApi();
    await api.generate(request({ generationId: 701 }), async () => {}, () => {});
    calls.prepare.mockImplementationOnce(async () => {
      logNativeDiagnostic({ message: 'llama_model_load: error loading model: key not found in model: selected.expert_shared_count' });
      throw new LlamaCppBrowserError({ code: 'runtime-error' });
    });
    const error: unknown = await api.prepareModel(preparation({ generationId: 702 }), () => {}).catch((failure: unknown) => failure);
    expect(error).toBeInstanceOf(Error);
    expect(String(error)).toContain('key not found in model: selected.expert_shared_count');
    expect(String(error)).not.toContain('successful earlier request');
  });

  it('prepares the session with no messages or generation and drains progress before releasing the lane', async () => {
    const gate = deferred();
    calls.prepare.mockImplementationOnce(async ({ onProgress }) => {
      onProgress({ progress: { phase: 'loading', completed: 1, total: 1 } });
      throw new LlamaCppBrowserError({ code: 'invalid-gguf' });
    });
    const api = createWorkerApi();
    const progress = vi.fn(() => gate.promise);
    const pending = api.prepareModel(preparation({ generationId: 401 }), progress);
    const rejected = expect(pending).rejects.toThrow('invalid-gguf');
    await vi.waitFor(() => expect(progress).toHaveBeenCalledOnce());
    expect(calls.prepare.mock.calls.at(-1)?.[0].request).not.toHaveProperty('messages');
    expect(calls.generate).not.toHaveBeenCalled();
    await expect(api.release()).rejects.toThrow('busy');
    await expect(api.prepareModel(preparation({ generationId: 402 }), () => {})).rejects.toThrow('busy');
    gate.resolve();
    await rejected;
    await api.release();
  });

  it('targets cancellation by operation identity while keeping the lane until native cleanup completes', async () => {
    const gate = deferred();
    let signal: AbortSignal | undefined;
    calls.prepare.mockImplementationOnce(async args => {
      signal = args.signal;
      await gate.promise;
      throw new LlamaCppBrowserError({ code: 'aborted' });
    });
    const api = createWorkerApi();
    const pending = api.prepareModel(preparation({ generationId: 501 }), () => {});
    const rejected = expect(pending).rejects.toThrow('aborted');
    await vi.waitFor(() => expect(signal).toBeDefined());
    await api.cancelGeneration({ generationId: 500 });
    expect(signal?.aborted).toBe(false);
    await api.cancelGeneration({ generationId: 501 });
    expect(signal?.aborted).toBe(true);
    await expect(api.generate(request({ generationId: 502 }), async () => {}, () => {})).rejects.toThrow('busy');
    gate.resolve();
    await rejected;
    await api.release();
  });

  it('rejects accidental fake-conversation data before touching the session', async () => {
    await expect(createWorkerApi().prepareModel({ ...preparation({ generationId: 601 }), ...{ messages: [] } }, () => {})).rejects.toThrow();
    expect(calls.prepare).not.toHaveBeenCalled();
  });
});

describe('generation progress mailbox integration', () => {
  it('bounds a blocked progress burst without dropping text and waits for the latest acknowledgement', async () => {
    const first = deferred();
    const latest = deferred();
    const seen: number[] = [];
    const text: string[] = [];
    calls.generate.mockImplementationOnce(async ({ onProgress, onEvent }) => {
      for (let completed = 1; completed <= 10000; completed++) {
        onProgress({ progress: { phase: 'generating', completed, total: 10000 } });
      }
      await onEvent({ event: { type: 'text', text: 'first' } });
      await onEvent({ event: { type: 'text', text: 'last' } });
      return completed();
    });
    const api = createWorkerApi();
    let done = false;
    const pending = api.generate(request({ generationId: 1 }), async ({ event }) => {
      if (event.type === 'text') {
        text.push(event.text);
      }
    }, progress => {
      seen.push(progress.completed);
      return seen.length === 1 ? first.promise : latest.promise;
    }).then(value => {
      done = true;
      return value;
    });
    await vi.waitFor(() => expect(text).toEqual(['first', 'last']));
    expect(seen).toEqual([1]);
    expect(done).toBe(false);
    await expect(api.release()).rejects.toThrow('busy');
    first.resolve();
    await vi.waitFor(() => expect(seen).toEqual([1, 10000]));
    expect(done).toBe(false);
    await expect(api.generate(request({ generationId: 2 }), async () => {}, () => {})).rejects.toThrow('busy');
    latest.resolve();
    await expect(pending).resolves.toEqual(completed());
    calls.generate.mockResolvedValueOnce(completed());
    await expect(api.generate(request({ generationId: 2 }), async () => {}, () => {})).resolves.toEqual(completed());
  });

  it('starts loading and phase changes immediately without flushing stale prefill snapshots later', async () => {
    const loading = deferred();
    const prefill = deferred();
    const generating = deferred();
    const seen: string[] = [];
    calls.generate.mockImplementationOnce(async ({ onProgress }) => {
      onProgress({ progress: { phase: 'loading', completed: 0, total: 1 } });
      onProgress({ progress: { phase: 'loading', completed: 1, total: 1 } });
      onProgress({ progress: { phase: 'initializing', stage: 'context', completed: 0, total: 0 } });
      onProgress({ progress: { phase: 'prefill', completed: 1, total: 2 } });
      onProgress({ progress: { phase: 'prefill', completed: 2, total: 2 } });
      onProgress({ progress: { phase: 'generating', completed: 1, total: 1 } });
      return completed();
    });
    const api = createWorkerApi();
    const pending = api.generate(request({ generationId: 1 }), async () => {}, progress => {
      seen.push(progress.phase === 'initializing' ? `stage:${progress.stage}` : `${progress.phase}:${progress.completed}`);
      if (progress.phase === 'loading') {
        return loading.promise;
      }
      return progress.phase === 'prefill' ? prefill.promise : generating.promise;
    });
    await vi.waitFor(() => expect(seen).toEqual(['loading:0', 'loading:1', 'stage:context', 'prefill:1', 'generating:1']));
    generating.resolve();
    prefill.resolve();
    loading.resolve();
    await pending;
    expect(seen).toEqual(['loading:0', 'loading:1', 'stage:context', 'prefill:1', 'generating:1']);
  });

  it('does not replay a queued prefill snapshot over deferred lookahead while the upload is running', async () => {
    const prefill = deferred();
    const seen: string[] = [];
    calls.generate.mockImplementationOnce(async ({ onProgress }) => {
      onProgress({ progress: { phase: 'prefill', completed: 1, total: 2 } });
      onProgress({ progress: { phase: 'prefill', completed: 2, total: 2 } });
      onProgress({ progress: { phase: 'initializing', stage: 'lookahead', completed: 0, total: 0 } });
      // The first acknowledgement arrives before the upload finishes.
      prefill.resolve();
      await prefill.promise;
      onProgress({ progress: { phase: 'generating', completed: 0, total: 1 } });
      return completed();
    });
    const api = createWorkerApi();
    await api.generate(request({ generationId: 1 }), async () => {}, progress => {
      seen.push(progress.phase === 'initializing' ? `stage:${progress.stage}` : `${progress.phase}:${progress.completed}`);
      return progress.phase === 'prefill' ? prefill.promise : undefined;
    });
    expect(seen).toEqual(['prefill:1', 'stage:lookahead', 'generating:0']);
  });

  it('cancels unsent progress but drains accepted text and already posted callbacks', async () => {
    const gate = deferred();
    const progressGate = deferred();
    const seen: number[] = [];
    const text: string[] = [];
    calls.generate.mockImplementationOnce(async ({ onProgress, onEvent }) => {
      onProgress({ progress: { phase: 'generating', completed: 1, total: 10 } });
      onProgress({ progress: { phase: 'generating', completed: 2, total: 10 } });
      await gate.promise;
      await onEvent({ event: { type: 'text', text: 'accepted' } });
      onProgress({ progress: { phase: 'generating', completed: 3, total: 10 } });
      return completed();
    });
    const api = createWorkerApi();
    let done = false;
    const pending = api.generate(request({ generationId: 1 }), async ({ event }) => {
      if (event.type === 'text') {
        text.push(event.text);
      }
    }, progress => {
      seen.push(progress.completed);
      return progressGate.promise;
    }).then(() => {
      done = true;
    });
    await vi.waitFor(() => expect(seen).toEqual([1]));
    await api.cancelGeneration({ generationId: 1 });
    gate.resolve();
    await vi.waitFor(() => expect(text).toEqual(['accepted']));
    expect(done).toBe(false);
    progressGate.resolve();
    await pending;
    expect(seen).toEqual([1]);
  });

  it.each(['sync', 'async'] as const)('does not leak a %s progress callback failure into the next request', async failure => {
    const log = vi.spyOn(console, 'log').mockImplementation(() => {});
    calls.generate.mockImplementationOnce(async ({ onProgress }) => {
      for (const completed of [1, 2, 3]) {
        onProgress({ progress: { phase: 'generating', completed, total: 3 } });
      }
      return completed();
    });
    const api = createWorkerApi();
    using _cleanupResource = {
      [Symbol.dispose]() {
        log.mockRestore();
      },
    };
    await expect(api.generate(request({ generationId: 1 }), async () => {}, () => {
      const error = new Error('private transport detail');
      switch (failure) {
      case 'sync': throw error;
      case 'async': return Promise.reject(error);
      default: {
        const exhaustive: never = failure;
        throw new Error(exhaustive);
      }
      }
    })).rejects.toThrow('worker-failed');
    calls.generate.mockResolvedValueOnce(completed());
    await expect(api.generate(request({ generationId: 2 }), async () => {}, () => {})).resolves.toEqual(completed());
    expect(JSON.stringify(log.mock.calls)).toContain('private transport detail');
  });

  it('drains numeric callbacks even when the original loading callback queue has failed', async () => {
    const gate = deferred();
    const log = vi.spyOn(console, 'log').mockImplementation(() => {});
    calls.generate.mockImplementationOnce(async ({ onProgress }) => {
      onProgress({ progress: { phase: 'loading', completed: 0, total: 1 } });
      onProgress({ progress: { phase: 'generating', completed: 1, total: 1 } });
      return completed();
    });
    const api = createWorkerApi();
    let done = false;
    const seen: string[] = [];
    const pending = api.generate(request({ generationId: 1 }), async () => {}, progress => {
      seen.push(progress.phase);
      if (progress.phase === 'loading') {
        throw new Error('private loading detail');
      }
      return gate.promise;
    }).catch(error => {
      done = true;
      return error;
    });
    await using _cleanupResource = {
      async [Symbol.asyncDispose]() {
        gate.resolve();
        await pending;
        log.mockRestore();
      },
    };
    await vi.waitFor(() => expect(seen).toEqual(['loading', 'generating']));
    expect(done).toBe(false);
    await expect(api.release()).rejects.toThrow('busy');
    gate.resolve();
    expect(await pending).toMatchObject({
      message: expect.stringContaining(`\
llama.cpp browser: worker-failed
Error: private loading detail`),
      cause: expect.objectContaining({ message: 'private loading detail' }),
    });
  });

  it.each(['on', 'off'] as const)('reports only aggregate delivery counts when debug is %s', async debug => {
    const log = vi.spyOn(console, 'log').mockImplementation(() => {});
    const blocked = deferred();
    const seen: number[] = [];
    calls.generate.mockImplementationOnce(async ({ onProgress }) => {
      for (let completed = 1; completed <= 33; completed++) {
        onProgress({ progress: { phase: 'generating', completed, total: 33 } });
      }
      return completed();
    });
    const api = createWorkerApi();
    using _cleanupResource = {
      [Symbol.dispose]() {
        blocked.resolve();
        log.mockRestore();
      },
    };
    const pending = api.generate({ ...request({ generationId: 1 }), debug }, async () => {}, progress => {
      seen.push(progress.completed);
      return blocked.promise;
    });
    await vi.waitFor(() => expect(seen).toEqual([1]));
    blocked.resolve();
    await pending;
    const reports = readDiagnostics({ calls: log.mock.calls }).filter(item => item.event === 'generation-progress');
    if (debug === 'on') {
      expect(reports).toEqual([{
        event: 'generation-progress',
        progressDelivery: {
          received: 33,
          sent: 2,
          settled: 2,
          coalesced: 31,
          discarded: 0,
          callbackFailures: 0,
          peakInFlight: 1,
          peakPending: 1,
        },
      }]);
    } else {
      expect(reports).toEqual([]);
    }
  });
});

describe('measured generation terminal reports', () => {
  it('collects bounded loading evidence with debug off and waits for summary delivery', async () => {
    const api = createWorkerApi();
    const summary = vi.fn();
    const gate = deferred();
    summary.mockImplementation(async () => {
      await gate.promise;
    });
    const modelReads = { target: 'model' as const, mode: 'read-ahead' as const, requests: 100, sourceCalls: 10, sourceBytes: 2000, deliveredBytes: 1500, directReads: 9, fills: 1, hits: 90, hitBytes: 900, peakBufferBytes: 65536, allocationFallbacks: 0 };
    calls.generate.mockImplementationOnce(async ({ request, onSummary }) => {
      expect(request.debug).toBe('off');
      logDiagnostic({ diagnostic: { event: 'load-complete', elapsedMs: 45, profile: 'cpu-wasm32' } });
      logDiagnostic({ diagnostic: { event: 'context-retry', contextTokens: 4096, batchTokens: 128, reason: 'context-allocation' } });
      logDiagnostic({ diagnostic: { event: 'file-read-performance', fileReads: modelReads } });
      onSummary?.({ diagnostic: performanceReport() });
      return completed();
    });
    let settled = false;
    const pending = api.generate({ ...request({ generationId: 1 }), debug: 'off', measurement: { sequence: 'fresh' } }, async () => {}, () => {}, undefined, summary).then(() => {
      settled = true;
    });
    await vi.waitFor(() => expect(summary).toHaveBeenCalledOnce());
    expect(settled).toBe(false);
    expect(summary.mock.calls[0]?.[0].diagnostic.performance.preparationEvents).toMatchObject([{ event: 'load-complete', elapsedMs: 45 }, { event: 'context-retry', contextTokens: 4096, batchTokens: 128 }]);
    expect(summary.mock.calls[0]?.[0].diagnostic.performance.modelReads).toEqual(modelReads);
    expect(summary.mock.calls[0]?.[0].diagnostic.performance.modelReadAttempts).toBeUndefined();
    gate.resolve();
    await pending;
    await api.release();
  });

  it('keeps read counters for both attempts on an expert placement reload', async () => {
    const api = createWorkerApi();
    const summary = vi.fn();
    const first = { target: 'model' as const, mode: 'direct' as const, requests: 4, sourceCalls: 4, sourceBytes: 800, deliveredBytes: 800, directReads: 4, fills: 0, hits: 0, hitBytes: 0, peakBufferBytes: 0, allocationFallbacks: 1 };
    const second = { ...first, requests: 8, sourceCalls: 8, sourceBytes: 1600, deliveredBytes: 1600, directReads: 8 };
    calls.generate.mockImplementationOnce(async ({ onSummary }) => {
      logDiagnostic({ diagnostic: { event: 'file-read-performance', fileReads: first } });
      logDiagnostic({ diagnostic: { event: 'file-read-performance', fileReads: { ...first, target: 'projector' } } });
      logDiagnostic({ diagnostic: { event: 'file-read-performance', fileReads: second } });
      onSummary?.({ diagnostic: performanceReport() });
      return completed();
    });
    await api.generate({ ...request({ generationId: 1 }), debug: 'off', measurement: { sequence: 'fresh' } }, async () => {}, () => {}, undefined, summary);
    expect(summary.mock.calls[0]?.[0].diagnostic.performance).toMatchObject({
      modelReads: second,
      modelReadAttempts: [first, second],
    });
    await api.release();
  });

  it('returns cooperative stop evidence even while generation rejects, then releases ownership', async () => {
    const api = createWorkerApi();
    const summary = vi.fn();
    const gate = deferred();
    calls.generate.mockImplementationOnce(async ({ signal, onSummary }) => {
      await gate.promise;
      expect(signal?.aborted).toBe(true);
      onSummary?.({ diagnostic: performanceReport({ outcome: 'aborted' }) });
      throw new LlamaCppBrowserError({ code: 'aborted' });
    });
    const pending = api.generate({ ...request({ generationId: 2 }), measurement: { sequence: 'fresh' } }, async () => {}, () => {}, undefined, summary);
    const rejected = expect(pending).rejects.toThrow('aborted');
    await api.cancelGeneration({ generationId: 2 });
    gate.resolve();
    await rejected;
    expect(summary.mock.calls[0]?.[0].diagnostic.performance.outcome).toBe('aborted');
    await api.release();
  });

  it('does not export measurement reports for an ordinary generation', async () => {
    calls.generate.mockImplementationOnce(async ({ onSummary }) => {
      onSummary?.({ diagnostic: performanceReport() });
      return completed();
    });
    const summary = vi.fn();
    await createWorkerApi().generate(request({ generationId: 3 }), async () => {}, () => {}, undefined, summary);
    expect(summary).not.toHaveBeenCalled();
  });

  it('clears active ownership even if a malformed measurement report fails serialization', async () => {
    calls.generate.mockImplementationOnce(async ({ onSummary }) => {
      const diagnostic = performanceReport();
      diagnostic.elapsedMs = -1;
      onSummary?.({ diagnostic });
      return completed();
    });
    const api = createWorkerApi();
    await expect(api.generate({ ...request({ generationId: 4 }), measurement: { sequence: 'fresh' } }, async () => {}, () => {}, undefined, () => {})).rejects.toThrow();
    await expect(api.release()).resolves.toBeUndefined();
  });
});

it.each([undefined, { sequence: 'fresh' as const }])('forwards safe native allocation metrics only for measurement %j', async measurement => {
  const receive = vi.fn();
  const post = vi.fn();
  vi.stubGlobal('postMessage', post);
  calls.generate.mockImplementationOnce(async () => {
    for (const message of [
      'load_tensors: WebGPU model buffer size = 128.00 MiB',
      'llama_kv_cache: WebGPU KV buffer size = 64.00 MiB',
      'llama_memory_recurrent: CPU RS buffer size = 8.00 MiB',
      'sched_reserve: WebGPU compute buffer size = 16.00 MiB',
      'llama_kv_cache: private-device KV buffer size = 64.00 MiB',
    ]) {
      logNativeDiagnostic({ message });
    }
    return completed();
  });
  await createWorkerApi().generate({ ...request({ generationId: 100 }), debug: 'off', measurement }, async () => {}, () => {}, receive);
  expect(receive).not.toHaveBeenCalled();
  expect(post.mock.calls.map(([diagnostic]) => diagnostic.nativeMetric)).toEqual(measurement ? ['model_buffer_mib', 'kv_buffer_mib', 'recurrent_buffer_mib', 'compute_buffer_mib'] : []);
});

it.each([undefined, { sequence: 'fresh' as const }])('gates existing queue observations to measurement %j and closes them at RPC completion', async measurement => {
  const observer = createGpuRequestObserver();
  const device = observer.wrapDevice({ device: { queue: { submit() {} } } as unknown as GPUDevice, adapter: undefined });
  let submitCount: number | undefined;
  calls.generate.mockImplementationOnce(async () => {
    device.queue.submit([]);
    submitCount = observer.snapshot()?.queue?.submitCount;
    return completed();
  });
  await createWorkerApi().generate({ ...request({ generationId: 101 }), debug: 'off', measurement }, async () => {}, () => {});
  expect(submitCount).toBe(measurement ? 1 : undefined);
  expect(observer.snapshot()?.queue).toBeUndefined();
});

it.each([undefined, { sequence: 'fresh' as const }])('forwards only bounded flash/context observations for measurement %j', async measurement => {
  const receive = vi.fn();
  const post = vi.fn();
  vi.stubGlobal('postMessage', post);
  calls.generate.mockImplementationOnce(async () => {
    logDiagnostic({ diagnostic: { event: 'context-start' } });
    logNativeDiagnostic({ message: 'llama_context: flash_attn            = auto' });
    logNativeDiagnostic({ message: 'resolve_fused_ops: Flash Attention enabled' });
    logDiagnostic({ diagnostic: { event: 'context-retry', contextTokens: 4096, batchTokens: 128 } });
    logNativeDiagnostic({ message: 'llama_context: flash_attn            = auto' });
    logNativeDiagnostic({ message: 'resolve_fused_ops: Flash Attention not supported, set to disabled' });
    logDiagnostic({ diagnostic: { event: 'context-ready', contextTokens: 4096 } });
    logNativeDiagnostic({ message: 'resolve_fused_ops: Flash Attention enabled private' });
    logDiagnostic({ diagnostic: { event: 'load-start' } });
    return completed();
  });
  await createWorkerApi().generate({ ...request({ generationId: 105 }), debug: 'off', measurement }, async () => {}, () => {}, receive);
  expect(receive).not.toHaveBeenCalled();
  expect(post.mock.calls.map(([diagnostic]) => diagnostic.event)).toEqual(measurement ? ['context-start', 'native-info', 'native-info', 'context-retry', 'native-info', 'native-info', 'context-ready'] : []);
  expect(post.mock.calls.map(([diagnostic]) => diagnostic.nativeFlashAttention).filter(Boolean)).toEqual(measurement ? [
    { kind: 'requested', mode: 'auto' }, { kind: 'resolved', mode: 'enabled' },
    { kind: 'requested', mode: 'auto' }, { kind: 'resolved', mode: 'disabled' },
  ] : []);
});

it('delivers measured native evidence on the owned Shared port through the trial and both ZIP formats', async () => {
  const channel = new MessageChannel(), lifetime = new AbortController(), other = new AbortController();
  const otherPost = vi.fn();
  const owner: ReturnType<typeof createSharedLlamaOwner> = createSharedLlamaOwner({
    api: createWorkerApi({
      postMeasurementDiagnostic: ({ generationId, diagnostic }) => owner.postMeasurementDiagnostic({ generationId, diagnostic }),
    }),
    retire: vi.fn(),
    releaseTemporarySourceScope: async () => {},
  });
  const connection = { ...testConnection({ connectionId: 'measurement', lifetime, isOwnerAlive: async () => true }), endpoint: channel.port2 };
  owner.forConnection({ connection: testConnection({ connectionId: 'other', lifetime: other, isOwnerAlive: async () => true, postMessage: otherPost }) });
  const server = owner.forConnection({ connection });
  const generate: typeof server.generate = (request, ...callbacks) => {
    // Node's MessagePort can carry the diagnostics and RPC frames but does
    // not preserve the jsdom File. Restore the sole test model on receipt.
    const { directory } = request.resolvedModel;
    const primaryFile = { ...directory.primaryFile, file: new File(['fixture'], 'model.gguf') };
    return server.generate({
      ...request,
      resolvedModel: { ...request.resolvedModel, directory: { ...directory, primaryFile, files: [primaryFile] } },
    }, ...callbacks);
  };
  exposeWorkerRemote({ endpoint: channel.port2, api: { ...server, generate } });
  const client = createLlamaCppWorkerSessionClient({
    worker: channel.port1,
    remote: wrapWorkerRemote<LlamaCppWorkerApi>({ endpoint: channel.port1 }),
    transportSignal: lifetime.signal,
    connectionId: connection.connectionId,
    getAssetBaseURL: () => new URL('/profiles/', location.href).href,
    disposeTransport() {
      channel.port1.close();
      channel.port2.close();
    },
  });
  await using _cleanup = {
    async [Symbol.asyncDispose]() {
      lifetime.abort();
      other.abort();
      await client.dispose();
    },
  };
  const execution = { kind: 'nativeArchitecture', qwen4Optimization: { requested: 'enabled', selected: 'enabled' } } as const;
  calls.generate.mockImplementation(async ({ onSummary }) => {
    logDiagnostic({ diagnostic: { event: 'context-start', contextTokens: 4096 } });
    logDiagnostic({ diagnostic: { event: 'native-info', nativeMetric: 'n_ctx', nativeValue: 4096 } });
    logDiagnostic({ diagnostic: { event: 'native-info', nativeMetric: 'model_buffer_mib', nativeBackend: 'CPU', nativeValue: 77 } });
    logDiagnostic({ diagnostic: { event: 'runtime-ready', modelExecution: execution } });
    const summary = performanceReport();
    onSummary?.({ diagnostic: { ...summary, modelExecution: execution } });
    return completed();
  });
  const plan = performancePlan();
  const runner = createPerformanceRunner({
    service: {
      listModelEntries: async () => plan.models,
      runPerformanceOperation: async ({ options, signal, operation }) => operation({
        scope: {
          options,
          workerMode: 'shared',
          signal: signal ?? lifetime.signal,
          generate: ({ input, sequence, signal, onSummary, onEvent, onProgress, onQwen4Optimization, onMemoryDiagnostics }) =>
            client.generate({
              request: { ...input, resolvedModel: resolvedModelFixture({ modelId: input.modelId }), options, measurement: { sequence } },
              signal,
              onSummary,
              onEvent,
              onProgress: onProgress ?? (() => {}),
              onQwen4Optimization,
              onMemoryDiagnostics,
            }),
        },
      }),
    },
    runKernelDiagnostic: undefined,
    now: () => 0,
    date: () => plan.createdAt,
    hidden: () => false,
    publish: () => {},
    waitUntilVisible: async () => {},
  });
  await runner.start({ plan, environment: performanceEnvironment() });
  const snapshot = snapshotSchema.parse(runner.snapshot());
  const trial = snapshot.trials[0]!;
  expect(snapshot.modelErrors).toEqual([]);
  expect(trial).toMatchObject({
    status: 'succeeded',
    workerMode: 'shared',
    qwen4Optimization: execution.qwen4Optimization,
    summary: { modelExecution: execution },
    memoryDiagnostics: {
      nativeSettings: [{ contextEvent: 'context-start' }, { nativeMetric: 'n_ctx', nativeValue: 4096 }],
      nativeAllocations: [{ nativeMetric: 'model_buffer_mib', nativeBackend: 'CPU', nativeValue: 77 }],
    },
  });
  expect(otherPost.mock.calls.some(([value]) => diagnosticSchema.safeParse(value).success)).toBe(false);
  const scoped = captureScopedArchive({ snapshot, selection: { kind: 'standard', modelIndex: 0, modelId: plan.models[0]!.modelId, status: 'complete' } });
  vi.stubGlobal('Blob', NodeBlob);
  const archivedMemory = JSON.parse(JSON.stringify(trial.memoryDiagnostics));
  const fullBytes = await (await performanceArchive({ snapshot })).arrayBuffer();
  const scopedStream = createPerformanceArchiveStream({ ...scoped, capturedAt: undefined, signal: lifetime.signal });
  for (const bytes of [fullBytes, await new Response(scopedStream).arrayBuffer()]) {
    const zip = await JSZip.loadAsync(bytes);
    const firstLine = (await zip.file('trials.jsonl')!.async('string')).trim().split('\n')[0]!;
    const record = JSON.parse(firstLine);
    expect(record).toMatchObject({ workerMode: 'shared', qwen4Optimization: execution.qwen4Optimization, summary: { modelExecution: execution } });
    expect(JSON.parse(await zip.file(record.memoryDiagnosticsFile)!.async('string'))).toMatchObject(archivedMemory);
  }
});

it('forwards partial flash evidence before initialization failure without a terminal performance report', async () => {
  const receive = vi.fn();
  const post = vi.fn();
  vi.stubGlobal('postMessage', post);
  const summary = vi.fn();
  calls.generate.mockImplementationOnce(async () => {
    logDiagnostic({ diagnostic: { event: 'context-start' } });
    logNativeDiagnostic({ message: 'llama_context: flash_attn = auto' });
    logNativeDiagnostic({ message: 'resolve_fused_ops: Flash Attention enabled' });
    throw new Error('initialization failed');
  });
  await expect(createWorkerApi().generate({ ...request({ generationId: 106 }), debug: 'off', measurement: { sequence: 'fresh' } }, async () => {}, () => {}, receive, summary)).rejects.toThrow();
  expect(receive).not.toHaveBeenCalled();
  expect(post.mock.calls.map(([diagnostic]) => diagnostic.event)).toEqual(['context-start', 'native-info', 'native-info']);
  expect(summary).not.toHaveBeenCalled();
});

it.each([undefined, { sequence: 'fresh' as const }])('forwards loaded descriptors only for measurement %j', async measurement => {
  const receive = vi.fn();
  const post = vi.fn();
  vi.stubGlobal('postMessage', post);
  calls.generate.mockImplementationOnce(async () => {
    logDiagnostic({ diagnostic: { event: 'native-info', loadedModelDescriptor: { source: 'loaded-model-native-api', parameterCount: '9007199254740993' } } });
    return completed();
  });
  await createWorkerApi().generate({ ...request({ generationId: 107 }), debug: 'off', measurement }, async () => {}, () => {}, receive);
  expect(receive).not.toHaveBeenCalled();
  expect(post.mock.calls.map(([diagnostic]) => diagnostic.loadedModelDescriptor)).toEqual(measurement ? [{ source: 'loaded-model-native-api', parameterCount: '9007199254740993' }] : []);
});

it.each(['missing', 'throwing'] as const)('keeps generation and cleanup usable when the notification endpoint is %s', async endpoint => {
  vi.stubGlobal('postMessage', endpoint === 'missing' ? undefined : () => {
    throw new Error('closed endpoint');
  });
  const receive = vi.fn(() => new Promise<void>(() => {}));
  calls.generate.mockImplementationOnce(async () => {
    logDiagnostic({ diagnostic: { event: 'context-start' } });
    logDiagnostic({ diagnostic: { event: 'native-info', nativeMetric: 'n_ctx', nativeValue: 512 } });
    logDiagnostic({ diagnostic: { event: 'native-info', loadedModelDescriptor: { source: 'loaded-model-native-api', layers: 64 } } });
    logNativeDiagnostic({ message: 'resolve_fused_ops: Flash Attention enabled' });
    return completed();
  });
  const api = createWorkerApi();
  await expect(api.generate({ ...request({ generationId: 108 }), measurement: { sequence: 'fresh' } }, async () => {}, () => {}, receive)).resolves.toEqual(completed());
  expect(receive).not.toHaveBeenCalled();
  await expect(api.release()).resolves.toBeUndefined();
});

it('posts cooperative Stop observations before rejection without waiting for diagnostic callbacks', async () => {
  const post = vi.fn();
  vi.stubGlobal('postMessage', post);
  const receive = vi.fn(() => new Promise<void>(() => {}));
  const gate = deferred();
  calls.generate.mockImplementationOnce(async ({ signal }) => {
    logDiagnostic({ diagnostic: { event: 'context-start' } });
    await gate.promise;
    expect(signal?.aborted).toBe(true);
    logNativeDiagnostic({ message: 'resolve_fused_ops: Flash Attention enabled' });
    throw new LlamaCppBrowserError({ code: 'aborted' });
  });
  const api = createWorkerApi();
  const pending = api.generate({ ...request({ generationId: 109 }), measurement: { sequence: 'fresh' } }, async () => {}, () => {}, receive);
  const rejected = expect(pending).rejects.toThrow('aborted');
  await api.cancelGeneration({ generationId: 109 });
  gate.resolve();
  await rejected;
  expect(post.mock.calls.map(([diagnostic]) => diagnostic.event)).toEqual(['context-start', 'native-info']);
  expect(receive).not.toHaveBeenCalled();
  await expect(api.release()).resolves.toBeUndefined();
});

describe('explicit image workload observation', () => {
  it('does not create an image collector for ordinary chat or a text measurement', async () => {
    calls.generate.mockImplementation(async ({ onSummary }) => {
      onSummary?.({ diagnostic: performanceReport() });
      return completed();
    });
    const api = createWorkerApi();
    await api.generate(request({ generationId: 5001 }), async () => {}, () => {});
    await api.generate({ ...request({ generationId: 5002 }), measurement: { sequence: 'fresh' } }, async () => {}, () => {}, undefined, () => {});
    expect(visionCreated).not.toHaveBeenCalled();
  });

  it('retains actual native media observations with the terminal summary, including failures', async () => {
    calls.generate.mockImplementationOnce(async ({ onSummary }) => {
      await logOperation({ diagnostic: { event: 'operation-start', stage: 'image-evaluate' } });
      logNativeDiagnostic({ message: 'encoding image slice...' });
      logNativeDiagnostic({ message: 'image slice encoded in 17 ms' });
      logNativeDiagnostic({ message: 'ggml_backend_cpu_buffer_type_alloc_buffer: failed to allocate 4096 bytes' });
      onSummary?.({ diagnostic: performanceReport({ outcome: 'failed' }) });
      throw new LlamaCppBrowserError({ code: 'unsupported-input' });
    });
    const summaries: Parameters<NonNullable<Parameters<ReturnType<typeof createWorkerApi>['generate']>[4]>>[0][] = [];
    const api = createWorkerApi();
    await expect(api.generate({ ...request({ generationId: 5003 }), measurement: { sequence: 'fresh', observation: 'vision' } }, async () => {}, () => {}, undefined, value => {
      summaries.push(value);
    })).rejects.toThrow('unsupported-input');
    expect(visionCreated).toHaveBeenCalledOnce();
    expect(summaries[0]?.diagnostic.performance?.vision).toMatchObject({ outcome: 'failed', pendingOperations: 1, storagePolicy: 'runtime-default', pureLmPrefill: 'unavailable', physicalMemoryPeak: 'unavailable' });
    expect(summaries[0]?.diagnostic.performance?.vision?.rows[2]).toMatchObject({ nativeElapsedMs: 17, stage: 'media-encode', event: 'operation-complete' });
    // The subscription ends with this owner; later unrelated native events cannot mutate it.
    const count = summaries[0]!.diagnostic.performance!.vision!.rows.length;
    logNativeDiagnostic({ message: 'encoding image slice...' });
    expect(summaries[0]!.diagnostic.performance!.vision!.rows).toHaveLength(count);
  });
});

describe('registered graph worker routing isolation', () => {
  function graphRequest(): WorkerGenerateCall {
    const entries = importModelGraphRegistrations({ input: JSON.stringify(llamaGraphFixture()), existing: [] });
    return { ...request({ generationId: 8001 }), modelGraphRegistrations: modelGraphRequestRegistrations({ registrations: [setModelGraphUseRule({ registration: entries[0]!, mode: 'replace_native', registrations: entries })] }) };
  }

  it('does not invoke the graph route for an ordinary native request', async () => {
    calls.generate.mockResolvedValueOnce(completed());
    await createWorkerApi().generate(request({ generationId: 8002 }), async () => {}, () => {});
    expect(graphCalls.generate).not.toHaveBeenCalled();
    expect(graphCalls.prepare).not.toHaveBeenCalled();
    expect(calls.generate).toHaveBeenCalledOnce();
  });

  it('does not silently use the native implementation after a selected graph fails', async () => {
    graphCalls.generate.mockRejectedValueOnce(new Error('invalid graph'));
    const api = createWorkerApi();
    await expect(api.generate(graphRequest(), async () => {}, () => {})).rejects.toThrow();
    expect(calls.generate).not.toHaveBeenCalled();
    await api.release();
    expect(graphCalls.release).toHaveBeenCalledOnce();
    expect(calls.releaseSession).toHaveBeenCalledWith({ releaseRuntime: true });
  });

  it('still releases the shared runtime if a graph destructor rejects', async () => {
    graphCalls.generate.mockResolvedValueOnce(completed());
    const api = createWorkerApi();
    await api.generate(graphRequest(), async () => {}, () => {});
    graphCalls.release.mockRejectedValueOnce(new Error('graph cleanup failed'));
    calls.releaseSession.mockRejectedValueOnce(new Error('runtime cleanup failed'));
    await expect(api.release()).rejects.toThrow('graph cleanup failed');
    expect(calls.releaseSession).toHaveBeenCalledWith({ releaseRuntime: true });
  });
});
