import { associateGpuRequests } from '@/features/llama-cpp-browser/runtime/webgpu-request-diagnostics';
import * as runtimeModule from '@/features/llama-cpp-browser/runtime/load-runtime';
import * as profileModule from '@/features/llama-cpp-browser/runtime/detect-profile';
import { subscribeDiagnostics } from '@/features/llama-cpp-browser/debug-log';
import { subscribeMemoryDiagnostics } from '@/features/llama-cpp-browser/runtime/memory-diagnostics';
import type { MemoryDiagnostic } from '@/features/llama-cpp-browser/memory-diagnostics';
import * as readOnlyModule from '@/features/llama-cpp-browser/runtime/read-only-file';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { Core } from '@/features/llama-cpp-browser/runtime/core';
import type { LlamaContext, LlamaModel, LlamaStateBuffer, MtmdContext } from '@/features/llama-cpp-browser/runtime/native-handles';
import type { ModelDirectory, StoredModelFile } from '@/features/llama-cpp-browser/runtime/model-directory';
import type { loadProjector, loadProjectorForBackend } from './projector';
import { workerGenerateCallSchema, type WorkerGenerateInput } from './types';
import * as modelReadModule from '@/features/llama-cpp-browser/runtime/model-read-cache';
import * as modelFileModule from './model-file-access';
import * as modelFileIdentity from './model-file-identity';
import * as q2PlacementModule from './q2-placement';
import * as loadedModelDescriptorModule from './loaded-model-descriptor';
import type { PromptLookupMode } from '@/features/llama-cpp-browser/prompt-lookup-mode';
import type { ModelFileSource } from '@/features/llama-cpp-browser/runtime/model-file-source';
import { LlamaCppBrowserError, progressSchema, type Progress } from '@/features/llama-cpp-browser/types';
import { configureModelResidency, invalidateStoredModel, prepareSession, prepareGenerationSession, prepareAudioSession, prepareLiveSession, readNativeLoadedModels, readNativeModelMemory, releaseMediaSession, releaseNativeLoadedModel, releaseSession, releaseTemporarySourceScope } from './session';
import { readWorkerModelActivity } from './model-activity';
import { subscribeWorkerLoadedModelsChanged } from './loaded-model-events';

const host = vi.hoisted(() => ({ core: undefined as Core | undefined, directory: undefined as (Omit<ModelDirectory, 'files'> & { files: StoredModelFile[] }) | undefined, load: vi.fn<typeof loadProjector>(), loadAudio: vi.fn<typeof loadProjectorForBackend>() }));
vi.mock('../runtime/load-runtime', () => ({ loadRuntime: async () => host.core }));
vi.mock('../runtime/detect-profile', () => ({ resolveRuntimeProfile: async () => 'cpu-wasm32' }));
vi.mock('../runtime/read-only-file', () => ({ mountReadOnlyFile: () => ({ remove: () => {} }) }));
vi.mock('./projector', () => ({ loadProjector: host.load, loadProjectorForBackend: host.loadAudio }));

function request({ debug }: { debug: 'off' | 'on' }): WorkerGenerateInput {
  return { debug, modelId: 'Model', resolvedModel: { modelId: 'Model', location: { kind: 'opfs-user', rootName: 'Model' }, directory: host.directory! }, messages: [{ role: 'user', content: 'hello' }], temperature: 0, topP: 1, maxTokens: 1, presencePenalty: 0, frequencyPenalty: 0, stop: [], options: { profile: 'cpu-wasm32' }, assetBaseURL: 'https://example.invalid/' };
}

// The fake allocator and native getters share these synthetic addresses.
const firstModel = 10n as LlamaModel;
const secondModel = 12n as LlamaModel;
const thirdModel = 14n as LlamaModel;
const firstContext = 20n as LlamaContext;
const secondContext = 22n as LlamaContext;
const checkpointAddress = 999n as LlamaStateBuffer;
const releases: ReturnType<typeof vi.fn>[] = [];

beforeEach(() => {
  releases.length = 0;
  host.load.mockReset();
  host.loadAudio.mockReset();
  let pointer = 100n;
  host.core = {
    api: {
      llama_model_default_params: vi.fn(async () => {}),
      llama_model_load_from_file: vi.fn(async () => firstModel),
      llama_context_default_params: vi.fn(async () => {}),
      llama_model_n_ctx_train: vi.fn(async () => 64),
      llama_init_from_model: vi.fn(async () => firstContext),
      llama_n_batch: vi.fn(async () => 512),
      llama_n_ctx: vi.fn(async () => 64),
      llama_model_get_vocab: vi.fn(async () => 11n),
      llama_get_memory: vi.fn(async () => 21n),
      llama_memory_clear: vi.fn(async () => {}),
      llama_batch_get_one: vi.fn(async () => {}),
      llama_decode: vi.fn(async () => 0),
      llama_n_rs_seq: vi.fn(async () => 0),
      llama_memory_seq_rm: vi.fn(async () => 1),
      llama_synchronize: vi.fn(async () => {}),
      llama_model_n_swa: vi.fn(async () => 0),
      llama_free: vi.fn(async () => {}),
      llama_model_free: vi.fn(async () => {}),
      llama_backend_free: vi.fn(async () => {}),
    },
    pointerBytes: 4,
    module: { addFunction: vi.fn(() => 1), removeFunction: vi.fn() },
    assertIdle: vi.fn(),
    chat: { releaseModel: vi.fn() },
    alloc: () => ++pointer,
    bytes: () => new Uint8Array(8).fill(1),
    fieldLayout: () => ({ offset: 0n, size: 1, kind: 'boolean' }),
    allocRecord: () => ++pointer,
    utf8: () => ++pointer,
    setField: vi.fn(() => {}),
    free: () => {},
    constant: () => 0,
  } as unknown as Core;
  host.directory = {
    get primaryFile() {
      return this.files[0]!;
    },
    get projectorFile() {
      return this.files.find(entry => entry.relativePath === 'mmproj.gguf');
    },
    files: ['model.gguf', 'mmproj.gguf'].map(path => ({
      relativePath: path,
      storageKind: 'opfs',
      file: new File(['x'], path, { lastModified: 1 }),
      handle: { isSameEntry: async () => true, createSyncAccessHandle: async () => ({ getSize: () => 1, read: () => 0, close: () => {} }) } as unknown as FileSystemFileHandle,
    })),
  };
  host.load.mockImplementation(async ({ debug }) => {
    const release = vi.fn(async () => {});
    releases.push(release);
    return { pointer: BigInt(30 + releases.length) as Awaited<ReturnType<typeof loadProjector>>['pointer'], debug, release, purpose: 'chat', visionStorage: { preference: 'default', selectedMode: 'legacy-expand', capability: 'absent', status: 'initialized', evidence: 'requested-policy-only', reason: 'default-legacy-api-absent' } };
  });
});

beforeEach(() => {
  host.loadAudio.mockImplementation(async args => ({ ...await host.load(args), purpose: 'audio', visionStorage: undefined }));
});

afterEach(async () => {
  await releaseSession({ releaseRuntime: true });
  configureModelResidency({ mode: 'single', fileAccess: 'default' });
});

it.each(['success', 'model-free-failure', 'backend-free-failure'] as const)('retires the GPU device after native cleanup on %s', async scenario => {
  const core = host.core!;
  const destroy = vi.fn();
  core.destroyGpuDevices = destroy;
  await prepareGenerationSession({ request: request({ debug: 'off' }), signal: undefined, onProgress: () => {} });
  const failure = new Error('native cleanup failed');
  switch (scenario) {
  case 'success': break;
  case 'model-free-failure': vi.mocked(core.api.llama_model_free).mockRejectedValueOnce(failure);
    break;
  case 'backend-free-failure': vi.mocked(core.api.llama_backend_free).mockRejectedValueOnce(failure);
    break;
  default: {
    const exhaustive: never = scenario;
    throw new Error(exhaustive);
  }
  }
  const release = releaseSession({ releaseRuntime: scenario !== 'model-free-failure' });
  if (scenario === 'success') {
    await release;
  } else {
    await expect(release).rejects.toBe(failure);
  }
  expect(core.api.llama_model_free).toHaveBeenCalledBefore(destroy);
  if (scenario !== 'model-free-failure') {
    expect(core.api.llama_backend_free).toHaveBeenCalledBefore(destroy);
  }
  await releaseSession({ releaseRuntime: true });
  expect(destroy).toHaveBeenCalledOnce();
});

it('frees published weights when stopping a single model before context creation', async () => {
  const controller = new AbortController();
  await expect(prepareSession({
    request: request({ debug: 'off' }),
    signal: controller.signal,
    onProgress({ progress }) {
      if (progress.phase === 'loading' && progress.completed === progress.total && progress.total > 0) {
        controller.abort();
      }
    },
  })).rejects.toThrow('aborted');
  expect(host.core!.api.llama_model_free).toHaveBeenCalledExactlyOnceWith(firstModel);
  expect(host.core!.api.llama_init_from_model).not.toHaveBeenCalled();
  expect(readNativeLoadedModels({ sourceScopeId: undefined }).loadedModelCount).toBe(0);
});

describe('multiple native resident models', () => {
  function inputFor({ modelId }: { modelId: string }): WorkerGenerateInput {
    return { ...request({ debug: 'off' }), modelId, resolvedModel: { modelId, location: { kind: 'opfs-user', rootName: modelId }, directory: host.directory! } };
  }

  function prepare({ modelId, signal, maxResidentModels }: { modelId: string, signal?: AbortSignal, maxResidentModels?: WorkerGenerateInput['maxResidentModels'] }) {
    return prepareGenerationSession({ request: { ...inputFor({ modelId }), maxResidentModels }, signal, onProgress: () => {} });
  }

  beforeEach(() => {
    configureModelResidency({ mode: 'multiple', fileAccess: 'snapshot-opfs' });
    Object.assign(host.core!.module, { FS: { analyzePath: () => ({ exists: false }) } });
    vi.stubGlobal('FileReaderSync', class {});
  });

  afterEach(() => vi.unstubAllGlobals());

  it('processes a queued Stop before committing new weights and leaves the previous model reusable', async () => {
    const core = host.core!;
    const stop = new AbortController();
    vi.mocked(core.api.llama_model_load_from_file).mockResolvedValueOnce(firstModel).mockResolvedValueOnce(secondModel);
    const previous = await prepare({ modelId: 'A' });
    vi.mocked(core.api.llama_init_from_model).mockImplementationOnce(async () => {
      setTimeout(() => stop.abort(), 0);
      return secondContext;
    });
    await expect(prepare({ modelId: 'B', signal: stop.signal })).rejects.toThrow('aborted');
    expect(core.api.llama_free).toHaveBeenCalledExactlyOnceWith(secondContext);
    expect(core.api.llama_model_free).toHaveBeenCalledExactlyOnceWith(secondModel);
    expect(core.api.llama_backend_free).not.toHaveBeenCalled();
    expect(readNativeLoadedModels({ sourceScopeId: undefined }).modelIds).toEqual(['A']);
    expect((await prepare({ modelId: 'A' })).cache).toBe(previous.cache);
    expect(core.api.llama_model_load_from_file).toHaveBeenCalledTimes(2);
  });

  it('unloads an older resident between loading weights and creating the context, then finishes a single progress bar', async () => {
    const core = host.core!;
    vi.mocked(core.api.llama_model_load_from_file).mockResolvedValueOnce(firstModel).mockResolvedValueOnce(secondModel);
    await prepare({ modelId: 'A' });
    const samples: { phase: string, completed: number, total: number }[] = [];
    const onNativeIdle = vi.fn(async () => {
      if (samples.at(-1)?.completed === 90) {
        await releaseNativeLoadedModel({ modelId: 'A', sourceScopeId: undefined });
      }
    });
    await prepareGenerationSession({
      request: { ...inputFor({ modelId: 'B' }), onNativeIdle },
      signal: undefined,
      onProgress: ({ progress }) => samples.push(progress),
    });
    expect(core.api.llama_model_free).toHaveBeenCalledWith(firstModel);
    expect(core.api.llama_model_free).not.toHaveBeenCalledWith(secondModel);
    expect(readNativeLoadedModels({ sourceScopeId: undefined }).modelIds).toEqual(['B']);
    const percentages = samples.map(sample => sample.completed);
    expect(percentages).toEqual(percentages.toSorted((a, b) => a - b));
    expect(samples.every(sample => sample.total === 100)).toBe(true);
    expect(samples.filter(sample => sample.phase === 'loading').at(-1)?.completed).toBe(90);
    expect(samples.at(-1)).toEqual({ phase: 'initializing', completed: 100, total: 100 });
    expect(percentages.filter(percent => percent === 100)).toHaveLength(1);
    const onProgress = vi.fn();
    await prepareGenerationSession({ request: inputFor({ modelId: 'B' }), signal: undefined, onProgress });
    expect(onProgress).not.toHaveBeenCalled();
  });

  it('reports native setup phases and throttled transfer counts only while initializing a chat context', async () => {
    const core = host.core!;
    const samples: Progress[] = [];
    const events: string[] = [];
    core.setContextProgress = vi.fn(async ({ pointer }) => {
      events.push('attach-' + pointer);
    });
    vi.mocked(core.module.addFunction).mockImplementation((_callback, signature) => signature === 'vijj' ? 7 : 1);
    vi.mocked(core.module.removeFunction).mockImplementation(pointer => {
      if (pointer === 7) {
        events.push('remove');
      }
    });
    vi.mocked(core.api.llama_init_from_model).mockImplementationOnce(async () => {
      events.push('initialize');
      using clock = vi.spyOn(performance, 'now').mockReturnValue(performance.now());
      const notify = vi.mocked(core.module.addFunction).mock.calls.find(([, signature]) => signature === 'vijj')![0];
      notify(1, 0n, 0n);
      notify(2, 0n, 0n);
      notify(3, 0n, 0n);
      notify(4, 0n, 8n << 30n);
      notify(4, 1n << 30n, 8n << 30n);
      clock.mockReturnValue(performance.now() + 160);
      notify(4, 4n << 30n, 8n << 30n);
      notify(4, 8n << 30n, 8n << 30n);
      // The backend can retry with a smaller set of weights.
      notify(4, 0n, 4n << 30n);
      notify(23, 0n, 0n);
      return firstContext;
    });
    await prepareGenerationSession({
      request: inputFor({ modelId: 'A' }),
      signal: undefined,
      onProgress: ({ progress }) => samples.push(progress),
    });
    expect(events).toEqual(['attach-7', 'initialize', 'attach-0', 'remove']);
    const details = samples.map(sample => progressSchema.parse(sample).chatPreparation);
    expect(details.flatMap(detail => detail?.nativeStep ? [[detail.nativeStep, detail.fraction]] : [])).toEqual([
      ['output', undefined], ['cache', undefined], ['graph', undefined], ['qwen4', 0], ['qwen4', 0.5], ['qwen4', 1], ['qwen4', 0],
    ]);
    expect(details.find(detail => detail?.checking)).toMatchObject({ stage: 'context', nativeStep: undefined, fraction: undefined });
    expect(details.at(-1)).toBeUndefined();
  });

  it('does not install chat progress for a model-only load', async () => {
    const core = host.core!;
    core.setContextProgress = vi.fn(async () => {});
    const samples: Progress[] = [];
    await prepareSession({ request: inputFor({ modelId: 'A' }), signal: undefined, onProgress: ({ progress }) => samples.push(progress) });
    expect(samples.length).toBeGreaterThan(0);
    expect(samples.every(progress => !progress.chatPreparation)).toBe(true);
    expect(core.setContextProgress).not.toHaveBeenCalled();
    expect(host.load.mock.calls[0]?.[0].onProgress).toBeUndefined();
  });

  it.each([
    { size: 7, remaining: ['B', 'C'] },
    { size: 12, remaining: ['B', 'C'] },
    { size: 12 + 1 / 2 ** 30, remaining: ['C'] },
    { size: 32, remaining: ['C'] },
  ])('applies the two-model limit before accounting for a $size GiB model against 16 GiB', async ({ size, remaining }) => {
    using _profile = vi.spyOn(profileModule, 'resolveRuntimeProfile').mockResolvedValue('webgpu-wasm64-jspi');
    const core = host.core!;
    vi.mocked(core.api.llama_model_load_from_file).mockResolvedValueOnce(firstModel).mockResolvedValueOnce(secondModel).mockResolvedValueOnce(thirdModel);
    core.readWebGpuMemory = ({ model }) => ({
      status: 'measured',
      trackedBytes: String((model === firstModel ? 5 : model === secondModel ? 4 : size) * 2 ** 30),
    });
    for (const modelId of ['A', 'B', 'C']) {
      await prepareGenerationSession({
        request: { ...inputFor({ modelId }), maxResidentModels: 2, memoryLimits: { gpuBytes: 16 * 2 ** 30 } },
        signal: undefined,
        onProgress: () => {},
      });
    }
    expect(readNativeLoadedModels({ sourceScopeId: undefined }).modelIds).toEqual(remaining);
    expect(core.api.llama_model_free).toHaveBeenNthCalledWith(1, firstModel);
    expect(core.api.llama_model_free).not.toHaveBeenCalledWith(thirdModel);
  });

  it('uses measured GPU allocations at load boundaries, keeps an oversized new model and respects unlimited', async () => {
    using _profile = vi.spyOn(profileModule, 'resolveRuntimeProfile').mockResolvedValue('webgpu-wasm64-jspi');
    const core = host.core!;
    vi.mocked(core.api.llama_model_load_from_file).mockResolvedValueOnce(firstModel).mockResolvedValueOnce(secondModel).mockResolvedValueOnce(thirdModel);
    core.readWebGpuMemory = ({ model }) => ({
      status: 'measured',
      trackedBytes: String((model === firstModel ? 5 : model === secondModel ? 4 : 32) * 2 ** 30),
    });
    await prepare({ modelId: 'A' });
    await prepareGenerationSession({ request: { ...inputFor({ modelId: 'B' }), memoryLimits: { gpuBytes: 'unlimited' } }, signal: undefined, onProgress: () => {} });
    expect(core.api.llama_model_free).not.toHaveBeenCalled();
    await prepare({ modelId: 'C', maxResidentModels: 'unlimited' });
    expect(core.api.llama_model_free).toHaveBeenNthCalledWith(1, firstModel);
    expect(core.api.llama_model_free).toHaveBeenNthCalledWith(2, secondModel);
    expect(core.api.llama_model_free).toHaveBeenCalledTimes(2);
  });

  it.each([
    { planned: 11, retry: false },
    { planned: 32, retry: true },
  ])('admits $planned GiB of CPU weights without reentering the loader (retry=$retry)', async ({ planned, retry }) => {
    const core = host.core!;
    const gib = 2 ** 30;
    core.weightPlanSupported = true;
    core.readHostMemory = ({ model }) => (model === firstModel ? 5 : planned) * gib;
    await prepare({ modelId: 'A' });
    let plan: ((...bytes: bigint[]) => number) | undefined;
    vi.mocked(core.module.addFunction).mockImplementation((callback, signature) => {
      if (signature === 'ijj') {
        plan = callback;
        return 9;
      }
      return 1;
    });
    vi.mocked(core.api.llama_model_load_from_file).mockImplementationOnce(async () => {
      expect(plan?.(0n, BigInt(planned * gib))).toBe(retry ? 0 : 1);
      expect(core.api.llama_model_free).not.toHaveBeenCalled();
      return retry ? 0n : secondModel;
    }).mockImplementationOnce(async () => {
      expect(core.module.removeFunction).toHaveBeenCalledWith(9);
      expect(core.setField).toHaveBeenCalledWith(expect.objectContaining({ field: 'bicore_weight_plan_callback', value: 0n }));
      expect(core.api.llama_model_free).toHaveBeenCalledExactlyOnceWith(firstModel);
      return secondModel;
    });
    const sourceScopeId = 'other-tab';
    const onProgress = vi.fn(({ progress }: { progress: Progress }) => {
      if (progress.allocation) {
        expect(readWorkerModelActivity({ sourceScopeId }).modelAllocations).toEqual([{ resourceId: 'B', ...progress.allocation }]);
      }
    });
    const prepared = await prepareGenerationSession({ request: { ...inputFor({ modelId: 'B' }), memoryLimits: { cpuBytes: 16 * gib } }, signal: undefined, onProgress });
    expect(readNativeLoadedModels({ sourceScopeId }).modelAllocations).toContainEqual({ resourceId: 'B', ...prepared.modelAllocation });
    expect(core.api.llama_model_load_from_file).toHaveBeenCalledTimes(retry ? 3 : 2);
    expect(core.api.llama_model_free).toHaveBeenCalledTimes(retry ? 1 : 0);
    expect(core.module.removeFunction).toHaveBeenCalledWith(9);
    expect(readNativeModelMemory().map(entry => entry.cpuBytes)).toEqual(retry ? [planned * gib] : [5 * gib, planned * gib]);
    expect(onProgress).toHaveBeenCalledWith({ progress: expect.objectContaining({ cpuBytes: planned * gib }) });
  });

  it('honors cancellation between the weight plan and eviction', async () => {
    using _profile = vi.spyOn(profileModule, 'resolveRuntimeProfile').mockResolvedValue('webgpu-wasm64-jspi');
    const core = host.core!;
    core.weightPlanSupported = true;
    core.readWebGpuMemory = () => ({ status: 'measured', trackedBytes: String(5 * 2 ** 30) });
    await prepare({ modelId: 'A' });
    const controller = new AbortController();
    vi.mocked(core.api.llama_model_load_from_file).mockImplementationOnce(async () => {
      const plan = vi.mocked(core.module.addFunction).mock.calls.find(([, signature]) => signature === 'ijj')?.[0];
      expect(plan?.(32n << 30n, 0n)).toBe(0);
      controller.abort();
      return 0n;
    });
    await expect(prepare({ modelId: 'B', signal: controller.signal })).rejects.toThrow('aborted');
    expect(core.api.llama_model_load_from_file).toHaveBeenCalledTimes(2);
    expect(core.api.llama_model_free).not.toHaveBeenCalled();
    expect(readNativeLoadedModels({ sourceScopeId: undefined }).modelIds).toEqual(['A']);
  });

  it('reloads only the selected resident when its model memory preference changes', async () => {
    const core = host.core!;
    const requestPolicy = vi.fn<NonNullable<Core['setModelMemoryPolicy']>>();
    core.setModelMemoryPolicy = requestPolicy;
    const first = await prepare({ modelId: 'A' });
    vi.mocked(core.api.llama_model_load_from_file).mockResolvedValueOnce(secondModel);
    const other = await prepare({ modelId: 'B' });
    const input = inputFor({ modelId: 'A' });
    const args = { request: input, signal: undefined, onProgress: () => {} };
    input.options.memoryPolicy = 'balanced';
    expect((await prepareGenerationSession(args)).cache).toBe(first.cache);

    input.options.memoryPolicy = 'speed-priority';
    const reloaded = await prepareGenerationSession(args);
    expect(reloaded.cache).not.toBe(first.cache);
    expect((await prepareGenerationSession(args)).cache).toBe(reloaded.cache);
    expect((await prepare({ modelId: 'B' })).cache).toBe(other.cache);
    expect(core.api.llama_model_free).toHaveBeenCalledExactlyOnceWith(first.model);
    expect(requestPolicy.mock.calls.map(([{ requested }]) => requested)).toEqual(['balanced', 'balanced', 'speed-priority']);
  });

  it.each([
    { maxResidentModels: undefined, limit: 2 },
    { maxResidentModels: 4, limit: 4 },
  ])('evicts the least recently used model at the $limit-model limit with preference $maxResidentModels', async ({ maxResidentModels, limit }) => {
    const otherModels = ['B', 'C', 'D'].slice(0, limit - 1);
    const first = await prepare({ modelId: 'A', maxResidentModels });
    for (const modelId of otherModels) {
      await prepare({ modelId, maxResidentModels });
    }
    expect((await prepare({ modelId: 'A', maxResidentModels: 1 })).cache).toBe(first.cache);
    expect(host.core!.api.llama_model_load_from_file).toHaveBeenCalledTimes(limit);
    expect(host.core!.api.llama_model_free).not.toHaveBeenCalled();
    await prepare({ modelId: 'E', maxResidentModels });
    expect(readNativeLoadedModels({ sourceScopeId: undefined })).toEqual({ loadedModelCount: limit, modelIds: ['A', ...otherModels.slice(1), 'E'] });
    expect(host.core!.api.llama_model_free).toHaveBeenCalledOnce();
    expect((await prepare({ modelId: 'A', maxResidentModels })).cache).toBe(first.cache);
  });

  it('uses an explicit unlimited override and makes only the required room when the limit is lowered', async () => {
    await prepare({ modelId: 'A', maxResidentModels: 1 });
    for (const modelId of ['B', 'C', 'D', 'E']) {
      await prepare({ modelId, maxResidentModels: 'unlimited' });
    }
    expect(readNativeLoadedModels({ sourceScopeId: undefined })).toEqual({ loadedModelCount: 5, modelIds: ['A', 'B', 'C', 'D', 'E'] });
    expect(host.core!.api.llama_model_free).not.toHaveBeenCalled();
    await prepare({ modelId: 'C', maxResidentModels: 2 });
    expect(host.core!.api.llama_model_free).not.toHaveBeenCalled();
    await prepare({ modelId: 'F', maxResidentModels: 2 });
    expect(readNativeLoadedModels({ sourceScopeId: undefined })).toEqual({ loadedModelCount: 2, modelIds: ['C', 'F'] });
    expect(host.core!.api.llama_model_free).toHaveBeenCalledTimes(4);
  });

  it('awaits an eviction and stops the remaining evictions when admission is cancelled', async () => {
    await prepare({ modelId: 'A' });
    await prepare({ modelId: 'B' });
    await prepare({ modelId: 'C', maxResidentModels: 'unlimited' });
    const core = host.core!;
    const controller = new AbortController();
    const destructor = Promise.withResolvers<void>();
    using _cleanup = { [Symbol.dispose]: () => destructor.resolve() };
    vi.mocked(core.api.llama_model_free).mockReturnValueOnce(destructor.promise);
    const pending = prepare({ modelId: 'D', maxResidentModels: 1, signal: controller.signal });
    void pending.catch(() => {});
    await vi.waitFor(() => expect(core.api.llama_model_free).toHaveBeenCalledOnce());
    expect(core.api.llama_model_load_from_file).toHaveBeenCalledTimes(3);
    controller.abort(new Error('cancelled during eviction'));
    destructor.resolve();
    await expect(pending).rejects.toThrow('aborted');
    expect(core.api.llama_model_free).toHaveBeenCalledOnce();
    expect(core.api.llama_backend_free).not.toHaveBeenCalled();
    expect(readNativeLoadedModels({ sourceScopeId: undefined })).toEqual({ loadedModelCount: 2, modelIds: ['B', 'C'] });
  });

  it('keeps existing models when a new request is invalid before loading', async () => {
    await prepare({ modelId: 'A', maxResidentModels: 1 });
    const input = inputFor({ modelId: 'B' });
    const directory = { ...input.resolvedModel.directory, projectorFile: undefined };
    await expect(prepareAudioSession({
      request: { ...input, resolvedModel: { ...input.resolvedModel, directory }, maxResidentModels: 1 },
      contextTokens: 4096,
      audioBackend: 'cpu',
      signal: undefined,
      onProgress() {},
    })).rejects.toThrow('audio-model-unsupported');
    expect(host.core!.api.llama_model_free).not.toHaveBeenCalled();
  });

  it('only reports a resident limit error when every occupied slot is protected', async () => {
    await prepareAudioSession({ request: inputFor({ modelId: 'A' }), contextTokens: 64, audioBackend: 'cpu', onProgress: () => {}, signal: undefined });
    await expect(prepare({ modelId: 'B', maxResidentModels: 1 })).rejects.toThrow('resident-model-limit');
    expect(host.core!.api.llama_model_free).not.toHaveBeenCalled();
    expect(readNativeLoadedModels({ sourceScopeId: undefined })).toEqual({ loadedModelCount: 1, modelIds: ['A'] });
  });

  it('preserves the native failure and retires the runtime if an eviction destructor fails', async () => {
    await prepare({ modelId: 'A', maxResidentModels: 1 });
    const core = host.core!;
    vi.mocked(core.api.llama_model_free).mockRejectedValueOnce(new Error('model destructor failed'));
    await expect(prepare({ modelId: 'B', maxResidentModels: 1 })).rejects.toThrow('model destructor failed');
    expect(core.api.llama_model_load_from_file).toHaveBeenCalledOnce();
    expect(core.api.llama_backend_free).toHaveBeenCalledOnce();
    expect(readNativeLoadedModels({ sourceScopeId: undefined })).toEqual({ loadedModelCount: 0, modelIds: [] });
  });

  it('reuses A after B and keeps identical relative paths in distinct mount directories', async () => {
    const core = host.core!;
    const loads = vi.mocked(core.api.llama_model_load_from_file);
    loads.mockResolvedValueOnce(firstModel).mockResolvedValueOnce(secondModel);
    vi.mocked(core.api.llama_init_from_model).mockResolvedValueOnce(firstContext).mockResolvedValueOnce(secondContext);
    using mounts = vi.spyOn(readOnlyModule, 'mountReadOnlyFile');
    const a = await prepare({ modelId: 'A' });
    a.cache.tokens.push(27);
    const b = await prepare({ modelId: 'B' });
    expect(b.model).toBe(12n);
    expect(b.context).toBe(22n);
    expect(b.cache.tokens).toEqual([]);
    expect(mounts.mock.calls.map(([{ path }]) => path)).toEqual([
      expect.stringMatching(/^\/resident-models\/\d+\/model\.gguf$/),
      expect.stringMatching(/^\/resident-models\/\d+\/model\.gguf$/),
    ]);
    expect(mounts.mock.calls[0]![0].path).not.toBe(mounts.mock.calls[1]![0].path);
    const reused = await prepare({ modelId: 'A' });
    expect(reused.model).toBe(a.model);
    expect(reused.context).toBe(a.context);
    expect(reused.cache).toBe(a.cache);
    expect(reused.cache.tokens).toEqual([27]);
    expect(loads).toHaveBeenCalledTimes(2);
    await invalidateStoredModel({ modelId: 'B' });
    expect(core.api.llama_model_free).toHaveBeenCalledExactlyOnceWith(b.model);
    expect((await prepare({ modelId: 'A' })).cache).toBe(a.cache);
  });

  it('retains temporary selections per source through replacement and disconnect', async () => {
    const core = host.core!;
    const loads = vi.mocked(core.api.llama_model_load_from_file);
    loads.mockResolvedValueOnce(firstModel).mockResolvedValueOnce(secondModel).mockResolvedValueOnce(thirdModel);
    const firstSourceScopeId = '00000000-0000-4000-8000-000000000001';
    const secondSourceScopeId = '00000000-0000-4000-8000-000000000002';
    const observerSourceScopeId = '00000000-0000-4000-8000-000000000003';
    const changes = vi.fn();
    using _models = { [Symbol.dispose]: subscribeWorkerLoadedModelsChanged({ listener: () => changes(readNativeLoadedModels({ sourceScopeId: observerSourceScopeId })) }) };
    const prepareTemporary = ({ sourceScopeId, registrationRevision, content }: { sourceScopeId: string, registrationRevision: number, content: string }) => {
      const modelId = 'temp/Models';
      const entry = {
        relativePath: 'model.gguf',
        file: new File([content], 'model.gguf', { lastModified: 1 }),
        storageKind: 'temp' as const,
        sourceScopeId,
        registrationRevision,
        snapshotId: `${sourceScopeId}:${registrationRevision}`,
      };
      return prepareGenerationSession({
        request: { ...request({ debug: 'off' }), modelId, resolvedModel: { modelId, location: { kind: 'temp', rootPath: modelId }, directory: { files: [entry], primaryFile: entry, projectorFile: undefined } } },
        signal: undefined,
        onProgress: () => {},
      });
    };
    const first = await prepareTemporary({ sourceScopeId: firstSourceScopeId, registrationRevision: 1, content: 'a' });
    const second = await prepareTemporary({ sourceScopeId: secondSourceScopeId, registrationRevision: 1, content: 'b' });
    expect(changes.mock.calls).toEqual([[{ loadedModelCount: 1, modelIds: [] }], [{ loadedModelCount: 2, modelIds: [] }]]);
    expect(readNativeLoadedModels({ sourceScopeId: secondSourceScopeId })).toEqual({
      loadedModelCount: 2,
      modelIds: ['temp/Models'],
      modelAllocations: [{ resourceId: 'temp/Models', ...second.modelAllocation }],
    });
    await expect(releaseNativeLoadedModel({ modelId: 'temp/Models', sourceScopeId: observerSourceScopeId })).resolves.toBe(false);
    expect((await prepareTemporary({ sourceScopeId: firstSourceScopeId, registrationRevision: 1, content: 'a' })).cache).toBe(first.cache);
    expect(core.api.llama_model_free).not.toHaveBeenCalled();
    const replaced = await prepareTemporary({ sourceScopeId: firstSourceScopeId, registrationRevision: 2, content: 'c' });
    expect(replaced.cache).not.toBe(first.cache);
    expect(core.api.llama_model_free).toHaveBeenCalledExactlyOnceWith(first.model);
    expect((await prepareTemporary({ sourceScopeId: secondSourceScopeId, registrationRevision: 1, content: 'b' })).cache).toBe(second.cache);
    expect(loads).toHaveBeenCalledTimes(3);
    await releaseTemporarySourceScope({ sourceScopeId: firstSourceScopeId });
    await releaseTemporarySourceScope({ sourceScopeId: firstSourceScopeId });
    expect(changes).toHaveBeenLastCalledWith({ loadedModelCount: 1, modelIds: [] });
    expect(vi.mocked(core.api.llama_model_free).mock.calls).toEqual([[first.model], [replaced.model]]);
    expect((await prepareTemporary({ sourceScopeId: secondSourceScopeId, registrationRevision: 1, content: 'b' })).cache).toBe(second.cache);
    expect(loads).toHaveBeenCalledTimes(3);
  });

  it('rolls back a storage failure or cancelled request without invalidating another model', async () => {
    const core = host.core!;
    const a = await prepare({ modelId: 'A' });
    using open = vi.spyOn(modelFileModule, 'openModelFileAccess');
    open.mockRejectedValueOnce(new LlamaCppBrowserError({ code: 'storage-error' }));
    await expect(prepare({ modelId: 'B', maxResidentModels: 1 })).rejects.toThrow('storage-error');
    await expect(prepare({ modelId: 'C', signal: AbortSignal.abort(new Error('cancelled')) })).rejects.toThrow('aborted');
    expect(core.api.llama_backend_free).not.toHaveBeenCalled();
    expect(core.api.llama_model_free).not.toHaveBeenCalled();
    expect((await prepare({ modelId: 'A' })).cache).toBe(a.cache);
    expect(core.api.llama_model_load_from_file).toHaveBeenCalledOnce();
  });

  it('keeps each model in the reported residency until its destructor settles', async () => {
    await prepare({ modelId: 'A' });
    await prepare({ modelId: 'B' });
    const first = Promise.withResolvers<void>();
    const second = Promise.withResolvers<void>();
    using _cleanup = {
      [Symbol.dispose]: () => {
        first.resolve();
        second.resolve();
      },
    };
    const releases = vi.mocked(host.core!.api.llama_model_free);
    releases.mockReturnValueOnce(first.promise).mockReturnValueOnce(second.promise);
    const released = releaseSession({ releaseRuntime: false });

    await vi.waitFor(() => expect(releases).toHaveBeenCalledOnce());
    expect(readNativeLoadedModels({ sourceScopeId: undefined })).toEqual({ loadedModelCount: 2, modelIds: ['A', 'B'] });
    first.resolve();
    await vi.waitFor(() => expect(releases).toHaveBeenCalledTimes(2));
    expect(readNativeLoadedModels({ sourceScopeId: undefined })).toEqual({ loadedModelCount: 1, modelIds: ['B'] });
    second.resolve();
    await released;
    expect(readNativeLoadedModels({ sourceScopeId: undefined })).toEqual({ loadedModelCount: 0, modelIds: [] });
  });

  it('releases one named resident without retiring unrelated model or heap state', async () => {
    const core = host.core!;
    vi.mocked(core.api.llama_model_load_from_file).mockResolvedValueOnce(firstModel).mockResolvedValueOnce(secondModel);
    const first = await prepare({ modelId: 'A' });
    const target = await prepare({ modelId: 'B' });
    await expect(releaseNativeLoadedModel({ modelId: 'B', sourceScopeId: undefined })).resolves.toBe(true);
    expect(core.api.llama_model_free).toHaveBeenCalledExactlyOnceWith(target.model);
    expect(core.api.llama_backend_free).not.toHaveBeenCalled();
    expect(readNativeLoadedModels({ sourceScopeId: undefined })).toEqual({ loadedModelCount: 1, modelIds: ['A'] });
    expect((await prepare({ modelId: 'A' })).cache).toBe(first.cache);
    expect(core.api.llama_model_load_from_file).toHaveBeenCalledTimes(2);
  });

  it('reports an in-place saved name even when the multiple-model preparation is cancelled', async () => {
    const file = new File(['x'], 'Model.gguf');
    const entry = { relativePath: 'Model.gguf', file, storageKind: 'temp' as const, registrationRevision: 1 };
    const modelId = '~user/Repo/Model';
    const resolvedModel = {
      modelId,
      location: { kind: 'local-files' as const, rootPath: 'temp/Repo', sourceId: 'first-source', rootName: 'Repo', savedRootName: undefined },
      directory: { files: [entry], primaryFile: entry, projectorFile: undefined },
    };
    const first = { ...request({ debug: 'off' }), modelId, resolvedModel };
    await prepareSession({ request: first, onProgress: () => {}, signal: undefined });
    const savedId = 'user/Repo-2/Model';
    const saved = { ...first, modelId: savedId, resolvedModel: { ...resolvedModel, modelId: savedId, location: { ...resolvedModel.location, savedRootName: 'Repo-2' } } };
    const changes = vi.fn();
    const controller = new AbortController();
    using _models = { [Symbol.dispose]: subscribeWorkerLoadedModelsChanged({ listener: () => changes(readNativeLoadedModels({ sourceScopeId: undefined })) }) };
    using _sameFile = vi.spyOn(modelFileIdentity, 'sameModelFile').mockImplementationOnce(async () => {
      controller.abort();
      return true;
    });
    await expect(prepareSession({ request: saved, onProgress: () => {}, signal: controller.signal })).rejects.toThrow('aborted');
    expect(changes).toHaveBeenCalledExactlyOnceWith({ loadedModelCount: 1, modelIds: [savedId] });
    expect(host.core!.api.llama_model_load_from_file).toHaveBeenCalledOnce();
  });

  it('retires an unhealthy runtime without inferring an OOM from a null model pointer', async () => {
    const core = host.core!;
    const a = await prepare({ modelId: 'A' });
    vi.mocked(core.api.llama_model_load_from_file).mockResolvedValueOnce(0n);
    await expect(prepare({ modelId: 'B' })).rejects.toThrow('runtime-error');
    expect(core.api.llama_model_free).toHaveBeenCalledExactlyOnceWith(a.model);
    expect(core.api.llama_backend_free).toHaveBeenCalledOnce();
    expect(core.api.llama_model_load_from_file).toHaveBeenCalledTimes(2);
  });

  it('retires every resident after an unknown native preparation failure', async () => {
    const core = host.core!;
    await prepare({ modelId: 'A' });
    const loads = vi.mocked(core.api.llama_model_load_from_file);
    loads.mockResolvedValueOnce(secondModel);
    core.setContextProgress = vi.fn(async () => {});
    vi.mocked(core.api.llama_init_from_model).mockRejectedValueOnce(new WebAssembly.RuntimeError('native trap'));
    await expect(prepare({ modelId: 'B' })).rejects.toThrow('native trap');
    expect(core.setContextProgress).toHaveBeenLastCalledWith({ pointer: 0n });
    expect(vi.mocked(core.api.llama_model_free).mock.calls).toEqual([[12n], [10n]]);
    expect(core.api.llama_backend_free).toHaveBeenCalledOnce();
    await prepare({ modelId: 'A' });
    expect(loads).toHaveBeenCalledTimes(3);
  });

  it('retires media resources without discarding another model or its context', async () => {
    const core = host.core!;
    const a = await prepare({ modelId: 'A' });
    vi.mocked(core.api.llama_model_load_from_file).mockResolvedValueOnce(secondModel);
    await prepareAudioSession({ request: inputFor({ modelId: 'B' }), contextTokens: 64, audioBackend: 'cpu', onProgress: () => {}, signal: undefined });
    await releaseMediaSession();
    expect(core.api.llama_model_free).toHaveBeenCalledExactlyOnceWith(12n);
    expect((await prepare({ modelId: 'A' })).cache).toBe(a.cache);
  });
});

describe('Qwen4 model optimization preference', () => {
  it('recreates only the context for every Qwen4 decode comparison arm', async () => {
    using _profile = vi.spyOn(profileModule, 'resolveRuntimeProfile').mockResolvedValue('webgpu-wasm64-jspi-gpu-profile');
    using _descriptor = vi.spyOn(loadedModelDescriptorModule, 'readLoadedModelDescriptor')
      .mockResolvedValue({ source: 'loaded-model-native-api', architecture: 'qwen4exp' });
    const core = host.core!;
    vi.mocked(core.api.llama_init_from_model).mockResolvedValueOnce(firstContext).mockResolvedValueOnce(secondContext);
    const input = { ...request({ debug: 'off' }), options: { profile: 'webgpu-wasm64-jspi-gpu-profile' as const } };
    const run = ({ qwen4DecodeMode }: { qwen4DecodeMode: 'window-and-pair' | 'pair-only' | 't1-only' }) => prepareGenerationSession({
      request: { ...input, measurement: { sequence: 'fresh', gpuProfileProduction: true, qwen4DecodeMode } },
      signal: undefined,
      onProgress: () => {},
    });
    const window = await run({ qwen4DecodeMode: 'window-and-pair' });
    const pair = await run({ qwen4DecodeMode: 'pair-only' });
    const t1 = await run({ qwen4DecodeMode: 't1-only' });
    expect(window.context).toBe(firstContext);
    expect(pair.context).toBe(secondContext);
    expect(t1.modelAllocation).toEqual(window.modelAllocation);
    expect(core.api.llama_free).toHaveBeenNthCalledWith(1, firstContext);
    expect(core.api.llama_free).toHaveBeenNthCalledWith(2, secondContext);
    expect(core.api.llama_init_from_model).toHaveBeenCalledTimes(3);
    expect(core.api.llama_model_load_from_file).toHaveBeenCalledOnce();
    expect(core.api.llama_model_free).not.toHaveBeenCalled();
  });

  it.each(['qwen4exp', 'gemma4'] as const)('applies the next preference only to a resident %s model when eligible', async architecture => {
    using _profile = vi.spyOn(profileModule, 'resolveRuntimeProfile').mockResolvedValue('webgpu-wasm64-jspi');
    using _architecture = vi.spyOn(loadedModelDescriptorModule, 'readLoadedModelArchitecture').mockResolvedValue(architecture);
    const apply = vi.fn();
    const qwen4 = architecture === 'qwen4exp';
    host.core!.qwen4ModelOptimization = { request: apply, read: vi.fn().mockReturnValueOnce(qwen4).mockReturnValue(false) };
    const generation = request({ debug: 'off' });
    const args = { request: generation, signal: undefined, onProgress: () => {} };
    const first = await prepareGenerationSession(args);
    expect(first.qwen4Optimization).toEqual(qwen4 ? { requested: 'enabled', selected: 'enabled' } : undefined);

    generation.options.architectureOptimizations = { qwen4: 'disabled' };
    const next = await prepareGenerationSession(args);
    expect(next.qwen4Optimization).toEqual(qwen4 ? { requested: 'disabled', selected: 'disabled' } : undefined);
    expect(next.cache === first.cache).toBe(!qwen4);
    expect(apply.mock.calls.map(([{ enabled }]) => enabled)).toEqual(qwen4 ? [true, false] : [true]);
    expect(host.core!.api.llama_model_free).toHaveBeenCalledTimes(qwen4 ? 1 : 0);
  });
});

describe('bounded output storage for WebGPU chat', () => {
  function widthFixture({ placement, available }: {
    placement: ReturnType<NonNullable<Core['readModelOutputColumnPlacement']>>,
    available: boolean,
  }) {
    const core = host.core!;
    const models = [firstModel, secondModel, thirdModel];
    const loadWithOutputLimit = vi.fn<NonNullable<NonNullable<Core['expertStorageRecovery']>['loadWithOutputLimit']>>()
      .mockImplementation(async () => models.shift()!);
    let width = 0;
    vi.mocked(core.setField).mockImplementation(({ field, value }) => {
      if (field === 'n_ubatch' && typeof value === 'number') {
        width = value;
      }
    });
    Object.assign(core.api, { llama_n_ubatch: vi.fn(async () => width) });
    core.expertStorageRecovery = {
      loadWithOutputLimit,
      reload: vi.fn(),
      initialize: vi.fn(async () => ({ context: firstContext, retry: false })),
    };
    const read = vi.fn<NonNullable<Core['readModelOutputColumnPlacement']>>().mockReturnValue(placement);
    core.readModelOutputColumnPlacement = available ? read : undefined;
    host.directory!.files.length = 1;
    return {
      prepare({ width }: { width: 128 | 256 }) {
        return prepareGenerationSession({
          request: { ...request({ debug: 'off' }), measurement: { sequence: 'fresh', prefillMicrobatchWidth: width } },
          signal: undefined,
          onProgress: () => {},
        });
      },
      read,
      loadWithOutputLimit,
    };
  }

  it.each([1, 2])('loads %i model shards with the physical microbatch limit and reuses an OOM recovery', async count => {
    using profile = vi.spyOn(profileModule, 'resolveRuntimeProfile').mockResolvedValue('webgpu-wasm64-jspi');
    const core = host.core!;
    const recoveredModel = 30n as LlamaModel;
    const loadWithOutputLimit = vi.fn(async () => firstModel);
    const reload = vi.fn(async () => recoveredModel);
    const initialize = vi.fn<NonNullable<Core['expertStorageRecovery']>['initialize']>().mockResolvedValue({ context: 0n, retry: true });
    core.expertStorageRecovery = { loadWithOutputLimit, reload, initialize };
    const modelFile = host.directory!.files[0]!;
    host.directory!.files = Array.from({ length: count }, (_, index) => ({ ...modelFile, relativePath: `shard-${index}.gguf` }));

    const args = { request: request({ debug: 'off' }), signal: undefined, onProgress: () => {} };
    const first = await prepareGenerationSession(args);
    const second = await prepareGenerationSession(args);
    expect(profile).toHaveBeenCalledOnce();
    expect(first.model).toBe(recoveredModel);
    expect(second.model).toBe(first.model);
    expect(core.api.llama_model_load_from_file).not.toHaveBeenCalled();
    expect(loadWithOutputLimit).toHaveBeenCalledExactlyOnceWith(expect.objectContaining({ count, maximumOutputColumns: 128 }));
    expect(reload).toHaveBeenCalledExactlyOnceWith(expect.objectContaining({ count }));
    expect(core.setField).toHaveBeenCalledWith(expect.objectContaining({ field: 'n_ubatch', value: 128 }));
  });

  it('uses the ordinary single-file loader when the runtime lacks bounded output storage', async () => {
    using profile = vi.spyOn(profileModule, 'resolveRuntimeProfile').mockResolvedValue('webgpu-wasm64-jspi');
    host.directory!.files.length = 1;
    await prepareGenerationSession({ request: request({ debug: 'off' }), signal: undefined, onProgress: () => {} });
    expect(profile).toHaveBeenCalledOnce();
    expect(host.core!.api.llama_model_load_from_file).toHaveBeenCalledOnce();
  });

  it('retains a width-independent native model and reconfigures the context for the requested widths', async () => {
    using _profile = vi.spyOn(profileModule, 'resolveRuntimeProfile').mockResolvedValue('webgpu-wasm64-jspi');
    const { prepare, read, loadWithOutputLimit } = widthFixture({ available: true, placement: { status: 'not-evaluated', effectiveLimit: 0 } });
    const results = [];
    for (const width of [128, 256, 256, 128] as const) {
      const session = await prepare({ width });
      expect(session.prefillMicrobatch).toEqual({ requested: width, effective: width });
      results.push(session);
    }
    expect(results.map(session => session.model)).toEqual([firstModel, firstModel, firstModel, firstModel]);
    expect(loadWithOutputLimit).toHaveBeenCalledExactlyOnceWith(expect.objectContaining({ maximumOutputColumns: 128 }));
    expect(host.core!.api.llama_model_free).not.toHaveBeenCalled();
    expect(host.core!.expertStorageRecovery!.initialize).toHaveBeenCalledTimes(3);
    expect(read).toHaveBeenCalledWith({ model: firstModel });
  });

  it.each([
    { name: 'getter is unavailable', available: false, placement: undefined },
    { name: 'placement is unknown', available: true, placement: undefined },
    { name: 'placement was not requested', available: true, placement: { status: 'not-requested', effectiveLimit: 0 } },
    { name: 'evaluated placement used ordinary storage', available: true, placement: { status: 'evaluated', effectiveLimit: 0 } },
    { name: 'evaluated placement has a limit', available: true, placement: { status: 'evaluated', effectiveLimit: 128 } },
  ] as const)('reloads with the new width when $name', async ({ available, placement }) => {
    using _profile = vi.spyOn(profileModule, 'resolveRuntimeProfile').mockResolvedValue('webgpu-wasm64-jspi');
    const { prepare, loadWithOutputLimit } = widthFixture({ available, placement });
    expect((await prepare({ width: 128 })).model).toBe(firstModel);
    expect((await prepare({ width: 256 })).model).toBe(secondModel);
    expect(loadWithOutputLimit.mock.calls.map(([{ maximumOutputColumns }]) => maximumOutputColumns)).toEqual([128, 256]);
    expect(host.core!.api.llama_model_free).toHaveBeenCalledExactlyOnceWith(firstModel);
  });

  it('does not use width independence to retain a model after its file changes', async () => {
    using _profile = vi.spyOn(profileModule, 'resolveRuntimeProfile').mockResolvedValue('webgpu-wasm64-jspi');
    const { prepare, read, loadWithOutputLimit } = widthFixture({ available: true, placement: { status: 'not-evaluated', effectiveLimit: 0 } });
    expect((await prepare({ width: 128 })).model).toBe(firstModel);
    const file = { ...host.directory!.files[0]!, relativePath: 'different.gguf' };
    host.directory = { ...host.directory!, files: [file], primaryFile: file };
    expect((await prepare({ width: 256 })).model).toBe(secondModel);
    expect(loadWithOutputLimit).toHaveBeenCalledTimes(2);
    expect(read).not.toHaveBeenCalled();
  });
});

describe('single-output context reservation for WebGPU text generation', () => {
  let nativeDefaults: DataView;

  beforeEach(() => {
    vi.spyOn(profileModule, 'resolveRuntimeProfile').mockResolvedValue('webgpu-wasm64-jspi');
    const core = host.core!;
    nativeDefaults = new DataView(new ArrayBuffer(24));
    nativeDefaults.setUint32(12, 1, true);
    let params = 0n;
    vi.mocked(core.api.llama_context_default_params).mockImplementation(async pointer => {
      params = pointer;
    });
    Object.assign(core.api, {
      llama_model_has_decoder: vi.fn(async () => 1),
      llama_model_has_encoder: vi.fn(async () => 0),
      llama_n_seq_max: vi.fn(async () => 1),
    });
    const ordinaryLayout = core.fieldLayout;
    vi.spyOn(core, 'fieldLayout').mockImplementation(args => {
      switch (args.field) {
      case 'n_seq_max': return { offset: 12n, kind: 'unsigned', size: 4 };
      case 'n_rs_seq': return { offset: 16n, kind: 'unsigned', size: 4 };
      case 'n_outputs_max': return { offset: 20n, kind: 'unsigned', size: 4 };
      default: return ordinaryLayout(args);
      }
    });
    const ordinaryBytes = core.bytes;
    vi.spyOn(core, 'bytes').mockImplementation(args => {
      if ((args.pointer === params + 12n || args.pointer === params + 16n || args.pointer === params + 20n) && args.length === 4) {
        return new Uint8Array(nativeDefaults.buffer, Number(args.pointer - params), 4);
      }
      return ordinaryBytes(args);
    });
  });

  afterEach(() => vi.restoreAllMocks());

  function contextParamWrites({ field }: { field: string }) {
    return vi.mocked(host.core!.setField).mock.calls.flatMap(([entry]) =>
      entry.name === 'llama_context_params' && entry.field === field ? [entry.value] : []);
  }

  it.each(['success', 'cancelled', 'retry', 'trapped', 'detach-failed', 'destroy-failed'] as const)('owns the temporary speed-priority initialization callback through %s', async mode => {
    const core = host.core!;
    using _architecture = vi.spyOn(loadedModelDescriptorModule, 'readLoadedModelArchitecture').mockResolvedValue('qwen4exp');
    core.qwen4ModelOptimization = { request: vi.fn(), read: vi.fn(() => true) };
    core.qwen4Pair = { decode: vi.fn(async () => 0), finish: vi.fn(async () => 2) };
    core.setModelMemoryPolicy = vi.fn();
    core.contextInitializationAbortSupported = true;
    core.pointerBytes = 8;
    nativeDefaults.setUint32(20, 1, true);
    const args = { request: request({ debug: 'off' }), signal: undefined, onProgress: () => {} };
    args.request.options.memoryPolicy = 'speed-priority';
    const controller = new AbortController();
    const entered = Promise.withResolvers<void>();
    const resume = Promise.withResolvers<void>();
    let onAbort: (() => number) | undefined;
    const callbackIndex = 17;
    vi.mocked(core.module.addFunction).mockImplementation((callback, signature) => {
      if (signature !== 'ij') {
        return 1;
      }
      onAbort = callback;
      return callbackIndex;
    });
    const clear = vi.fn<typeof core.api.llama_set_abort_callback>();
    core.api.llama_set_abort_callback = clear;
    const failedDetachment = mode === 'detach-failed' || mode === 'destroy-failed';
    if (failedDetachment) {
      clear.mockRejectedValueOnce(new Error('detachment failed'));
      vi.mocked(core.api.llama_free).mockImplementationOnce(async () => {
        expect(core.module.removeFunction).not.toHaveBeenCalledWith(callbackIndex);
        if (mode === 'destroy-failed') {
          throw new Error('destructor failed');
        }
      });
    }
    const exit = vi.mocked(core.api.llama_init_from_model);
    exit.mockImplementationOnce(async () => {
      entered.resolve();
      await resume.promise;
      expect(onAbort?.()).toBe(mode === 'cancelled' ? 1 : 0);
      expect(core.module.removeFunction).not.toHaveBeenCalledWith(callbackIndex);
      if (mode === 'trapped') {
        throw new WebAssembly.RuntimeError('context trap');
      }
      return mode === 'retry' ? 0n : firstContext;
    });
    const operation = prepareGenerationSession({ ...args, signal: controller.signal });
    void operation.catch(() => {});
    await entered.promise;
    expect(contextParamWrites({ field: 'abort_callback' })).toEqual([BigInt(callbackIndex)]);
    expect(contextParamWrites({ field: 'abort_callback_data' })).toEqual([0n]);
    expect(onAbort?.()).toBe(0);
    if (mode === 'cancelled') {
      controller.abort();
    }
    resume.resolve();
    if (mode === 'cancelled' || mode === 'trapped' || failedDetachment) {
      await expect(operation).rejects.toThrow(mode === 'cancelled' ? 'aborted' : mode === 'trapped' ? 'context trap' : 'runtime-error');
    } else {
      expect((await operation).context).toBe(firstContext);
    }
    const remove = vi.mocked(core.module.removeFunction);
    const removed = remove.mock.calls.findIndex(([pointer]) => pointer === callbackIndex);
    expect(removed !== -1).toBe(mode !== 'destroy-failed');
    if (mode !== 'trapped') {
      expect(clear).toHaveBeenCalledExactlyOnceWith(firstContext, 0n, 0n);
      if (mode !== 'destroy-failed') {
        const finalRemoval = remove.mock.calls.findLastIndex(([pointer]) => pointer === callbackIndex);
        expect(clear.mock.invocationCallOrder[0]).toBeLessThan(remove.mock.invocationCallOrder[finalRemoval]!);
      }
    }
    if (mode === 'cancelled') {
      expect(core.api.llama_free).toHaveBeenCalledExactlyOnceWith(firstContext);
      expect(remove.mock.invocationCallOrder[removed]).toBeLessThan(vi.mocked(core.api.llama_free).mock.invocationCallOrder[0]!);
    }
    if (failedDetachment) {
      expect(core.api.llama_free).toHaveBeenCalledExactlyOnceWith(firstContext);
      expect(core.api.llama_backend_free).toHaveBeenCalledOnce();
    }
  });

  it.each(['balanced', 'missing-native-fields', 'unsupported-policy'] as const)('keeps the established initialization when %s', async mode => {
    const core = host.core!;
    using _architecture = vi.spyOn(loadedModelDescriptorModule, 'readLoadedModelArchitecture').mockResolvedValue('qwen4exp');
    core.qwen4ModelOptimization = { request: vi.fn(), read: vi.fn(() => true) };
    core.qwen4Pair = { decode: vi.fn(async () => 0), finish: vi.fn(async () => 2) };
    core.setModelMemoryPolicy = mode === 'unsupported-policy' ? undefined : vi.fn();
    core.contextInitializationAbortSupported = mode !== 'missing-native-fields';
    nativeDefaults.setUint32(20, 1, true);
    const input = request({ debug: 'off' });
    input.options.memoryPolicy = mode === 'balanced' ? 'balanced' : 'speed-priority';
    await prepareGenerationSession({ request: input, signal: new AbortController().signal, onProgress: () => {} });
    expect(contextParamWrites({ field: 'bicore_qwen4_pair' })).toEqual([1]);
    expect(contextParamWrites({ field: 'abort_callback' })).toEqual([]);
    expect(core.module.addFunction).toHaveBeenCalledOnce(); // Model-load progress callback.
  });

  it.each(['speed-priority', 'balanced', 'older-package'] as const)('defers fresh tool contexts only for supported speed priority: %s', async mode => {
    const core = host.core!;
    using _architecture = vi.spyOn(loadedModelDescriptorModule, 'readLoadedModelArchitecture').mockResolvedValue('qwen4exp');
    core.qwen4ModelOptimization = { request: vi.fn(), read: vi.fn(() => true) };
    core.qwen4Pair = { decode: vi.fn(async () => 0), finish: vi.fn(async () => 2) };
    core.setModelMemoryPolicy = mode === 'older-package' ? undefined : vi.fn();
    core.contextInitializationAbortSupported = true;
    core.api.llama_set_abort_callback = vi.fn();
    nativeDefaults.setUint32(20, 1, true);
    let context = 19n;
    vi.mocked(core.api.llama_init_from_model).mockImplementation(async () => ++context as LlamaContext);
    const input = request({ debug: 'off' });
    input.options.memoryPolicy = mode === 'balanced' ? 'balanced' : 'speed-priority';
    const toolRequest: WorkerGenerateInput = {
      ...input,
      tools: [{ type: 'function', function: { name: 'lookup', description: 'Lookup', parameters: {} } }],
    };
    const args = { signal: new AbortController().signal, onProgress: () => {} };
    const first = await prepareGenerationSession({ ...args, request: toolRequest });
    expect(contextParamWrites({ field: 'bicore_qwen4_pair' })).toEqual(mode === 'speed-priority' ? [] : [1]);
    expect(core.module.addFunction).toHaveBeenCalledOnce(); // Model-load progress callback.
    const text = await prepareGenerationSession({ ...args, request: input });
    expect(text.context === first.context).toBe(mode !== 'speed-priority');
    expect(contextParamWrites({ field: 'bicore_qwen4_pair' })).toEqual([1]);
    expect((await prepareGenerationSession({ ...args, request: toolRequest })).cache).toBe(text.cache);
    expect(core.api.llama_model_load_from_file).toHaveBeenCalledOnce();

    if (mode === 'speed-priority') {
      expect(core.api.llama_set_abort_callback).toHaveBeenCalledExactlyOnceWith(text.context, 0n, 0n);
      const resize = { ...toolRequest, options: { ...toolRequest.options, contextTokens: 512 } };
      expect((await prepareGenerationSession({ ...args, request: resize })).context).not.toBe(text.context);
      expect(contextParamWrites({ field: 'bicore_qwen4_pair' })).toEqual([1]);
    }
  });

  it.each(['balanced', 'speed-priority', 'tool-first', 'text-first', 'resize'] as const)('checks automatic single-token placement and deferred rows for %s', async mode => {
    const policy = mode === 'balanced' ? 'balanced' : 'speed-priority';
    const core = host.core!;
    using descriptor = vi.spyOn(loadedModelDescriptorModule, 'readLoadedModelDescriptor').mockResolvedValue({
      source: 'loaded-model-native-api',
      architecture: 'qwen4exp',
      fileType: 15,
      embeddingDimensions: 2048,
      layers: 40,
      attentionHeads: 16,
      keyValueHeads: 2,
      slidingWindowTokens: 0,
      parameterCount: '55518065792',
      tensorBytes: '35996910080',
    });
    const placement = vi.fn<NonNullable<Core['readModelMemoryPlacement']>>()
      .mockResolvedValueOnce(policy === 'speed-priority'
        ? { requestedPolicy: policy, plePlacement: 'gpu-resident', reason: 'none', pleBytes: '14080315392', residentEmbeddingBytes: '286064640' }
        : { requestedPolicy: policy, plePlacement: 'file-backed', reason: 'none', pleBytes: '0', residentEmbeddingBytes: '0' })
      .mockRejectedValueOnce(new Error('No placement available'));
    core.readModelMemoryPlacement = placement;
    core.setModelMemoryPolicy = vi.fn();
    core.qwen4ModelOptimization = { request: vi.fn(), read: vi.fn(() => true) };
    core.qwen4Pair = { decode: vi.fn(), finish: vi.fn() };
    core.qwen4Window = {
      resultSize: 32,
      capacity: vi.fn(),
      decode: vi.fn(),
      ranked: { capacity: vi.fn(), decode: vi.fn(), sample: vi.fn() },
      ticket: vi.fn(),
      finish: vi.fn(),
      read: vi.fn(),
    };
    core.newContextSequenceRemoval = async () => 'full-only';
    core.decodeWithSampler = vi.fn();
    vi.mocked(core.api.llama_n_ctx).mockResolvedValue(32768);
    vi.mocked(core.api.llama_model_n_ctx_train).mockResolvedValue(1048576);
    nativeDefaults.setUint32(20, 1, true);
    associateGpuRequests({
      core,
      snapshot: () => ({
        bufferCount: 0,
        bufferBytes: 0,
        writeCount: 0,
        writeBytes: 0,
        largestWriteBytes: 0,
        writesAtLeast4MiB: 0,
        metadata: {
          fallbackAdapter: false,
          adapterInfo: {
            vendor: 'apple',
            architecture: 'metal-3',
            subgroupMinSize: 32,
            subgroupMaxSize: 32,
          },
        },
      }),
    });
    const input = request({ debug: 'off' });
    if (policy === 'speed-priority') {
      input.options.memoryPolicy = policy;
    }
    const args = { request: input, signal: undefined, onProgress: () => {} };
    if (mode !== 'speed-priority') {
      core.prepareQwen4Rows = vi.fn<NonNullable<Core['prepareQwen4Rows']>>(async () => 'deferred');
    }
    if (mode === 'text-first' || mode === 'tool-first' || mode === 'resize') {
      const tools: WorkerGenerateInput = {
        ...input,
        tools: [{ type: 'function', function: { name: 'lookup', description: 'Lookup', parameters: {} } }],
      };
      const first = await prepareGenerationSession({ ...args, request: mode === 'text-first' ? input : tools });
      expect(first.deferredQwen4Rows).toMatchObject({ prepare: core.prepareQwen4Rows, allowSingleToken: true });
      expect(contextParamWrites({ field: 'bicore_qwen4_pair' })).toEqual([1]);
      expect(contextParamWrites({ field: 'bicore_qwen4_defer_rows' })).toEqual([1]);
      first.cache.validity = 'valid';
      first.cache.tokens = [10, 11];
      if (mode === 'resize') {
        const resized = await prepareGenerationSession({ ...args, request: { ...tools, options: { ...tools.options, contextTokens: 512 } } });
        expect(resized.deferredQwen4Rows).toBeUndefined();
        expect(resized.retireQwen4PairContext).toBeUndefined();
        expect(core.api.llama_init_from_model).toHaveBeenCalledTimes(2);
        expect(core.api.llama_free).toHaveBeenCalledOnce();
      } else {
        const second = await prepareGenerationSession({ ...args, request: mode === 'text-first' ? tools : input });
        expect(second.context).toBe(first.context);
        expect(second.deferredQwen4Rows).toBe(first.deferredQwen4Rows);
        expect(second.cache).toBe(first.cache);
        expect(second.cache.tokens).toEqual([10, 11]);
        expect(core.api.llama_free).not.toHaveBeenCalled();
        expect(core.api.llama_init_from_model).toHaveBeenCalledOnce();
      }
      expect(core.api.llama_model_load_from_file).toHaveBeenCalledOnce();
      expect(placement).not.toHaveBeenCalled();
      expect(descriptor).toHaveBeenCalledOnce();
      expect(core.prepareQwen4Rows).not.toHaveBeenCalled();
      return;
    }
    const first = await prepareGenerationSession(args);
    expect(contextParamWrites({ field: 'bicore_qwen4_defer_rows' })).toEqual([]);
    expect(first.deferredQwen4Rows).toBeUndefined();
    expect(first.preferQwen4SingleToken).toBe(true);
    const reused = await prepareGenerationSession(args);
    expect(reused.preferQwen4SingleToken).toBe(true);
    expect(reused.cache).toBe(first.cache);
    expect(placement).toHaveBeenCalledOnce();
    await first.retireQwen4PairContext!();
    const next = await prepareGenerationSession(args);
    expect(next.retireQwen4PairContext).toBeTypeOf('function');
    expect(next.preferQwen4SingleToken).toBeUndefined();
    expect(placement).toHaveBeenCalledTimes(2);
    expect(descriptor).toHaveBeenCalledOnce();
    expect(core.api.llama_model_load_from_file).toHaveBeenCalledOnce();
  });

  it('reserves a Qwen4 decode pair only for compatible text contexts', async () => {
    const core = host.core!;
    using _architecture = vi.spyOn(loadedModelDescriptorModule, 'readLoadedModelArchitecture').mockResolvedValue('qwen4exp');
    using _descriptor = vi.spyOn(loadedModelDescriptorModule, 'readLoadedModelDescriptor')
      .mockResolvedValue({ source: 'loaded-model-native-api', architecture: 'qwen4exp' });
    core.qwen4ModelOptimization = { request: vi.fn(), read: vi.fn(() => true) };
    core.qwen4Pair = { decode: vi.fn(async () => 0), finish: vi.fn(async () => 2) };
    nativeDefaults.setUint32(20, 1, true);
    const args = { request: request({ debug: 'off' }), signal: undefined, onProgress: () => {} };
    let context = 19n;
    vi.mocked(core.api.llama_init_from_model).mockImplementation(async () => ++context as LlamaContext);
    const text = await prepareGenerationSession(args);
    expect(text.retireQwen4PairContext).toBeTypeOf('function');
    expect((await prepareGenerationSession(args)).context).toBe(text.context);
    expect(contextParamWrites({ field: 'bicore_qwen4_pair' })).toEqual([1]);
    expect(contextParamWrites({ field: 'qsa_compact_pool' })).toEqual([1]);

    const lookup = await prepareGenerationSession({ ...args, request: { ...args.request, measurement: { sequence: 'fresh', promptLookup: 'verify' } } });
    expect(lookup.context).not.toBe(text.context);
    expect(lookup.retireQwen4PairContext).toBeUndefined();
    nativeDefaults.setUint32(16, 1, true);
    const rollback = await prepareGenerationSession(args);
    expect(rollback.context).not.toBe(lookup.context);
    expect(rollback.retireQwen4PairContext).toBeUndefined();
    expect(contextParamWrites({ field: 'bicore_qwen4_pair' })).toEqual([1]);
    expect(vi.mocked(core.api.llama_free).mock.calls).toEqual([[text.context], [lookup.context]]);
    expect(core.api.llama_model_load_from_file).toHaveBeenCalledOnce();
  });

  it('keeps token batching, reuses the text context, and creates a standard context before image generation', async () => {
    const input = { request: request({ debug: 'off' }), signal: undefined, onProgress: () => {} };
    const core = host.core!;
    vi.mocked(core.api.llama_init_from_model).mockResolvedValueOnce(firstContext).mockResolvedValueOnce(secondContext);
    const text = await prepareGenerationSession(input);
    expect(text.context).toBe((await prepareGenerationSession(input)).context);
    expect(host.load).not.toHaveBeenCalled();
    expect(contextParamWrites({ field: 'n_outputs_max' })).toEqual([1]);
    expect(core.api.llama_n_seq_max).toHaveBeenCalledExactlyOnceWith(firstContext);
    expect(contextParamWrites({ field: 'n_ubatch' })).toEqual([128]);

    const image = request({ debug: 'off' });
    image.messages[0]!.content = [{ type: 'image', blob: new Blob(['image']) }];
    const withImage = await prepareGenerationSession({ ...input, request: image });
    expect(withImage.context).toBe(secondContext);
    expect(withImage.preparation.releasedTextContext).toBe(true);
    expect(core.api.llama_free).toHaveBeenCalledExactlyOnceWith(firstContext);
    expect(core.api.llama_model_load_from_file).toHaveBeenCalledOnce();
    expect((await prepareGenerationSession(input)).context).toBe(secondContext);
    expect(contextParamWrites({ field: 'n_outputs_max' })).toEqual([1]);
    expect(contextParamWrites({ field: 'n_batch' })).toEqual([512, 512]);
  });

  it('discards the text context before an unsuccessful first projector load', async () => {
    const input = { request: request({ debug: 'off' }), signal: undefined, onProgress: () => {} };
    const core = host.core!;
    vi.mocked(core.api.llama_init_from_model).mockResolvedValueOnce(firstContext).mockResolvedValueOnce(secondContext);
    await prepareGenerationSession(input);

    const image = request({ debug: 'off' });
    image.messages[0]!.content = [{ type: 'image', blob: new Blob(['image']) }];
    host.load.mockRejectedValueOnce(new Error('projector load failed'));
    await expect(prepareGenerationSession({ ...input, request: image })).rejects.toThrow('projector load failed');
    expect(core.api.llama_free).toHaveBeenCalledExactlyOnceWith(firstContext);
    expect(core.api.llama_init_from_model).toHaveBeenCalledOnce();
    expect((await prepareGenerationSession(input)).context).toBe(secondContext);
    expect(contextParamWrites({ field: 'n_outputs_max' })).toEqual([1, 1]);
  });

  it.each(['null', 'no-memory', 'multiple-sequences'] as const)('retries %s with the original output reservation before reducing the batch', async failure => {
    const core = host.core!;
    nativeDefaults.setUint32(20, 4, true);
    vi.mocked(core.api.llama_init_from_model)
      .mockResolvedValueOnce(failure === 'null' ? 0n : firstContext)
      .mockResolvedValueOnce(secondContext);
    if (failure === 'no-memory') {
      vi.mocked(core.api.llama_get_memory).mockResolvedValueOnce(0n);
    }
    if (failure === 'multiple-sequences') {
      vi.mocked(core.api.llama_n_seq_max).mockResolvedValueOnce(2);
    }
    const result = await prepareGenerationSession({ request: request({ debug: 'off' }), signal: undefined, onProgress: () => {} });
    expect(result.context).toBe(secondContext);
    expect(contextParamWrites({ field: 'n_outputs_max' })).toEqual([1, 4]);
    expect(contextParamWrites({ field: 'n_batch' })).toEqual([512, 512]);
    expect(contextParamWrites({ field: 'n_ctx' })).toEqual([64, 64]);
    expect(core.api.llama_context_default_params).toHaveBeenCalledOnce();
    expect(core.api.llama_decode).toHaveBeenCalledWith(secondContext, expect.any(BigInt));
    if (failure === 'null') {
      expect(core.api.llama_free).not.toHaveBeenCalled();
    } else {
      expect(core.api.llama_free).toHaveBeenCalledExactlyOnceWith(firstContext);
      expect(vi.mocked(core.api.llama_free).mock.invocationCallOrder[0])
        .toBeLessThan(vi.mocked(core.api.llama_init_from_model).mock.invocationCallOrder[1]!);
    }
  });

  it.each(['encoder', 'no-decoder', 'multiple-default-sequences', 'incompatible-field', 'cpu'] as const)('keeps ordinary reservation for %s', async excluded => {
    const core = host.core!;
    switch (excluded) {
    case 'encoder': vi.mocked(core.api.llama_model_has_encoder).mockResolvedValueOnce(1);
      break;
    case 'no-decoder': vi.mocked(core.api.llama_model_has_decoder).mockResolvedValueOnce(0);
      break;
    case 'multiple-default-sequences': nativeDefaults.setUint32(12, 2, true);
      break;
    case 'incompatible-field': {
      const compatibleLayout = vi.mocked(core.fieldLayout).getMockImplementation()!;
      vi.mocked(core.fieldLayout).mockImplementation(args => args.field === 'n_outputs_max'
        ? { offset: 20n, kind: 'unsigned', size: 8 }
        : compatibleLayout(args));
      break;
    }
    case 'cpu': vi.mocked(profileModule.resolveRuntimeProfile).mockResolvedValueOnce('cpu-wasm32');
      break;
    default: {
      const exhaustive: never = excluded;
      throw new Error(exhaustive);
    }
    }
    await prepareGenerationSession({ request: request({ debug: 'off' }), signal: undefined, onProgress: () => {} });
    expect(contextParamWrites({ field: 'n_outputs_max' })).toEqual([]);
    expect(core.api.llama_init_from_model).toHaveBeenCalledOnce();
  });

  it.each(['trap', 'cancel'] as const)('does not turn a %s into an ordinary reservation retry', async failure => {
    const core = host.core!;
    const controller = new AbortController();
    vi.mocked(core.api.llama_init_from_model).mockImplementationOnce(async () => {
      if (failure === 'trap') {
        throw new Error('fixture trap');
      }
      controller.abort();
      return 0n;
    });
    await expect(prepareGenerationSession({ request: request({ debug: 'off' }), signal: controller.signal, onProgress: () => {} }))
      .rejects.toThrow(failure === 'trap' ? 'fixture trap' : 'aborted');
    expect(contextParamWrites({ field: 'n_outputs_max' })).toEqual([1]);
    expect(core.api.llama_init_from_model).toHaveBeenCalledOnce();
    expect(core.api.llama_decode).not.toHaveBeenCalled();
  });

  it('lets explicit expert storage recovery reload the model before another context attempt', async () => {
    const core = host.core!;
    const initialize = vi.fn<NonNullable<Core['expertStorageRecovery']>['initialize']>()
      .mockResolvedValue({ context: 0n, retry: true });
    const reload = vi.fn(async () => secondModel);
    core.expertStorageRecovery = { initialize, reload, loadWithOutputLimit: undefined };

    const stages: string[] = [];
    const result = await prepareGenerationSession({
      request: { ...request({ debug: 'off' }), measurement: { sequence: 'fresh' as const } },
      signal: undefined,
      onProgress: ({ progress }) => {
        if (progress.phase === 'initializing' && progress.stage) {
          stages.push(progress.stage);
        }
      },
    });
    expect(stages).toEqual(['runtime', 'model-files', 'context', 'model-files', 'context-retry', 'context-check']);
    expect(result.model).toBe(secondModel);
    expect(initialize).toHaveBeenCalledOnce();
    expect(reload).toHaveBeenCalledOnce();
    expect(core.api.llama_init_from_model).toHaveBeenCalledExactlyOnceWith(secondModel, expect.any(BigInt));
    expect(contextParamWrites({ field: 'n_outputs_max' })).toEqual([1, 1]);
    expect(contextParamWrites({ field: 'n_batch' })).toEqual([512, 512]);
  });
});

describe('Q2 placement measurement sessions', () => {
  it('leaves ordinary requests alone, inspects both arms, and reloads on a policy change', async () => {
    const device = { buft: 30n as Awaited<ReturnType<typeof q2PlacementModule.resolveQ2BaselineBuffer>>, maxAllocation: 268435456n, limits: undefined };
    using lookup = vi.spyOn(q2PlacementModule, 'resolveQ2PlacementDevice').mockResolvedValue(device);
    using baseline = vi.spyOn(q2PlacementModule, 'resolveQ2BaselineBuffer').mockResolvedValue(31n as Awaited<ReturnType<typeof q2PlacementModule.resolveQ2BaselineBuffer>>);
    using inspect = vi.spyOn(q2PlacementModule, 'inspectQ2Placement').mockResolvedValue(['blk.1.ffn_down_exps.weight']);
    using overrides = vi.spyOn(q2PlacementModule, 'setQ2PlacementOverrides').mockImplementation(() => {});
    using mount = vi.spyOn(readOnlyModule, 'mountReadOnlyFile').mockImplementation(({ path }) => ({ path, remove: () => {} }));
    const load = async ({ measurement }: { measurement: WorkerGenerateInput['measurement'] }) => prepareGenerationSession({
      request: { ...request({ debug: 'off' }), measurement },
      signal: undefined,
      onProgress: () => {},
    });
    await load({ measurement: undefined });
    expect(lookup).not.toHaveBeenCalled();
    expect(baseline).not.toHaveBeenCalled();
    expect(inspect).not.toHaveBeenCalled();
    expect(overrides).not.toHaveBeenCalled();
    await load({ measurement: { sequence: 'fresh', q2Placement: 'baseline' } });
    await load({ measurement: { sequence: 'fresh', q2Placement: 'baseline' } });
    expect(inspect).toHaveBeenCalledExactlyOnceWith(expect.objectContaining({ device, paths: ['/models/model.gguf'] }));
    expect(overrides).toHaveBeenCalledExactlyOnceWith(expect.objectContaining({ names: ['blk.1.ffn_down_exps.weight'], buft: 31n }));
    await load({ measurement: { sequence: 'fresh', q2Placement: 'gpu' } });
    expect(lookup).toHaveBeenCalledTimes(2);
    expect(inspect).toHaveBeenCalledTimes(2);
    expect(overrides).toHaveBeenCalledTimes(2);
    expect(overrides).toHaveBeenLastCalledWith(expect.objectContaining({ names: ['blk.1.ffn_down_exps.weight'], buft: 30n }));
    await load({ measurement: undefined });
    expect(host.core!.api.llama_model_load_from_file).toHaveBeenCalledTimes(4);
    expect(host.core!.api.llama_model_free).toHaveBeenCalledTimes(3);
    expect(mount).toHaveBeenCalledTimes(4);
    expect(inspect).toHaveBeenCalledTimes(2);
    expect(baseline).toHaveBeenCalledTimes(1);
    expect(overrides).toHaveBeenCalledTimes(2);
  });

  it('preserves the admission failure before opening weights or starting a model load', async () => {
    using load = vi.spyOn(modelFileModule, 'openModelFileAccess');
    await expect(prepareGenerationSession({
      request: { ...request({ debug: 'off' }), measurement: { sequence: 'fresh', q2Placement: 'gpu' } },
      signal: undefined,
      onProgress: () => {},
    })).rejects.toThrow('Q2 placement: requires a WebGPU runtime');
    expect(load).not.toHaveBeenCalled();
    expect(host.core!.api.llama_model_load_from_file).not.toHaveBeenCalled();
  });
});

describe('resident projector debug changes', () => {
  it('forwards a host bulk tail through shard diagnostics and releases it after loading', async () => {
    const size = 100000;
    const primary = host.directory!.files[0]!;
    primary.file = new File([new Uint8Array(size)], 'model.gguf', { lastModified: 1 });
    host.directory!.files = [primary];
    const close = vi.fn();
    const read = vi.fn(() => {
      throw new Error('Tail should satisfy the second read');
    });
    const readWithTail = vi.fn<NonNullable<ModelFileSource['readWithTail']>>(({ destination, tail }) => {
      destination.fill(31);
      tail.fill(47);
      return destination.length + tail.length;
    });
    using _access = vi.spyOn(modelFileModule, 'openModelFileAccess').mockResolvedValue({ getSize: () => size, read, readWithTail, close });
    let source: ModelFileSource | undefined;
    using _mount = vi.spyOn(readOnlyModule, 'mountReadOnlyFile').mockImplementation(args => {
      source = args.source;
      return { path: args.path, remove: () => {} };
    });
    vi.mocked(host.core!.api.llama_model_load_from_file).mockImplementationOnce(async () => {
      expect(close).not.toHaveBeenCalled();
      const body = new Uint8Array(65536), tail = new Uint8Array(1024);
      expect(source!.read({ destination: body, offset: 0 })).toBe(65536);
      expect(source!.read({ destination: tail, offset: 65536 })).toBe(1024);
      expect(body.every(value => value === 31)).toBe(true);
      expect(tail.every(value => value === 47)).toBe(true);
      return firstModel;
    });
    await prepareSession({ request: request({ debug: 'off' }), signal: undefined, onProgress: () => {} });
    expect(readWithTail).toHaveBeenCalledOnce();
    expect(read).not.toHaveBeenCalled();
    expect(close).toHaveBeenCalledOnce();
    expect(() => source!.read({ destination: new Uint8Array(1), offset: 65536 })).toThrow('disposed');
  });

  it('records failed model-load capacity without replacing the native error', async () => {
    const core = host.core;
    if (!core) {
      throw new Error('Expected native fixture');
    }
    core.module.HEAPU8 = new Uint8Array(65536);
    const failure = new Error('native load failure');
    vi.mocked(core.api.llama_model_load_from_file).mockImplementation(async () => {
      core.module.HEAPU8 = new Uint8Array(131072);
      throw failure;
    });
    const samples: MemoryDiagnostic[] = [];
    const stop = subscribeMemoryDiagnostics({ listener: ({ diagnostic }) => samples.push(diagnostic) });
    using _cleanupResource = {
      [Symbol.dispose]() {
        stop();
      },
    };
    await expect(prepareSession({ request: request({ debug: 'off' }), signal: undefined, onProgress: () => {} })).rejects.toBe(failure);
    expect(samples.map(sample => sample.checkpoint)).toEqual(['runtime-ready', 'before-model-load', 'model-load-failed']);
    expect(samples.at(-1)?.capacityBytes).toBe(131072);
  });

  it('records successful preparation and retained capacity when releasing the model', async () => {
    const core = host.core;
    if (!core) {
      throw new Error('Expected native fixture');
    }
    core.module.HEAPU8 = new Uint8Array(65536);
    const samples: MemoryDiagnostic[] = [];
    const stop = subscribeMemoryDiagnostics({ listener: ({ diagnostic }) => samples.push(diagnostic) });
    using _cleanupResource = {
      [Symbol.dispose]() {
        stop();
      },
    };
    await prepareSession({ request: request({ debug: 'off' }), signal: undefined, onProgress: () => {} });
    await releaseSession({ releaseRuntime: false });
    expect(samples.map(sample => sample.checkpoint)).toEqual(['runtime-ready', 'before-model-load', 'model-loaded', 'context-ready', 'model-released']);
    expect(samples.at(-1)?.capacityBytes).toBe(65536);
  });

  it('caches request-invariant native chat metadata and configures a wider logical prefill batch', async () => {
    const core = host.core;
    if (!core) {
      throw new Error('Expected native fixture');
    }
    const first = await prepareSession({ request: request({ debug: 'off' }), signal: undefined, onProgress: () => {} });
    expect(first.vocab).toBe(11n);
    expect(first.contextTokens).toBe(64);
    expect(first.memory).toBe(21n);
    expect(first.nativeRollbackTokens).toBe(0);
    expect(first.prefillBatchTokens).toBe(512);
    const metadataCalls = {
      vocab: vi.mocked(core.api.llama_model_get_vocab).mock.calls.length,
      context: vi.mocked(core.api.llama_n_ctx).mock.calls.length,
      memory: vi.mocked(core.api.llama_get_memory).mock.calls.length,
      rollback: vi.mocked(core.api.llama_n_rs_seq).mock.calls.length,
      batch: vi.mocked(core.api.llama_n_batch).mock.calls.length,
    };
    const next = await prepareSession({ request: request({ debug: 'off' }), signal: undefined, onProgress: () => {} });
    expect(next.vocab).toBe(first.vocab);
    expect(next.contextTokens).toBe(first.contextTokens);
    expect(next.memory).toBe(first.memory);
    expect(next.nativeRollbackTokens).toBe(first.nativeRollbackTokens);
    expect(next.prefillBatchTokens).toBe(first.prefillBatchTokens);
    expect(vi.mocked(core.api.llama_model_get_vocab).mock.calls.length).toBe(metadataCalls.vocab);
    expect(vi.mocked(core.api.llama_n_ctx).mock.calls.length).toBe(metadataCalls.context);
    expect(vi.mocked(core.api.llama_get_memory).mock.calls.length).toBe(metadataCalls.memory);
    expect(vi.mocked(core.api.llama_n_rs_seq).mock.calls.length).toBe(metadataCalls.rollback);
    expect(vi.mocked(core.api.llama_n_batch).mock.calls.length).toBe(metadataCalls.batch);
    expect(core.setField).toHaveBeenCalledWith({ name: 'llama_context_params', pointer: expect.any(BigInt), field: 'n_batch', value: 512 });
    expect(core.setField).toHaveBeenCalledWith({ name: 'llama_context_params', pointer: expect.any(BigInt), field: 'n_ubatch', value: 128 });
  });

  it('falls back to the conservative logical prefill batch before shrinking the context', async () => {
    const core = host.core;
    if (!core) {
      throw new Error('Expected native fixture');
    }
    vi.mocked(core.api.llama_init_from_model).mockResolvedValueOnce(0n).mockResolvedValueOnce(firstContext);
    const session = await prepareSession({ request: request({ debug: 'off' }), signal: undefined, onProgress: () => {} });
    expect(session.contextTokens).toBe(64);
    expect(session.prefillBatchTokens).toBe(128);
    expect(core.api.llama_init_from_model).toHaveBeenCalledTimes(2);
    const nBatchValues = vi.mocked(core.setField).mock.calls
      .filter(([args]) => args.name === 'llama_context_params' && args.field === 'n_batch')
      .map(([args]) => args.value);
    expect(nBatchValues).toEqual([512, 128]);
  });

  it('uses the actual native batch capacity when it is smaller than requested', async () => {
    const core = host.core;
    if (!core) {
      throw new Error('Expected native fixture');
    }
    vi.mocked(core.api.llama_n_batch).mockResolvedValue(64);
    const session = await prepareSession({ request: request({ debug: 'off' }), signal: undefined, onProgress: () => {} });
    expect(session.prefillBatchTokens).toBe(64);
  });

  it.each([0, -1, NaN, Infinity, 1.5])('rejects invalid native batch capacity %s before generation', async capacity => {
    const core = host.core;
    if (!core) {
      throw new Error('Expected native fixture');
    }
    vi.mocked(core.api.llama_n_batch).mockResolvedValue(capacity);
    await expect(prepareSession({ request: request({ debug: 'off' }), signal: undefined, onProgress: () => {} })).rejects.toThrow('runtime-error');
    expect(core.api.llama_free).toHaveBeenCalledExactlyOnceWith(20n);
    expect(core.api.llama_model_free).toHaveBeenCalledExactlyOnceWith(10n);
    expect(core.api.llama_backend_free).toHaveBeenCalledOnce();
  });

  it('preserves the conservative logical batch for audio contexts', async () => {
    const core = host.core;
    if (!core) {
      throw new Error('Expected native fixture');
    }
    await prepareAudioSession({
      request: request({ debug: 'off' }),
      contextTokens: 64,
      audioBackend: 'profile',
      signal: undefined,
      onProgress: () => {},
    });
    expect(vi.mocked(core.setField).mock.calls.filter(([args]) => args.field === 'n_batch').map(([args]) => args.value)).toEqual([128]);
  });

  it('frees model weights even when releasing the cached native template throws', async () => {
    const core = host.core;
    if (!core) {
      throw new Error('Expected native fixture');
    }
    await prepareSession({ request: request({ debug: 'off' }), signal: undefined, onProgress: () => {} });
    vi.mocked(core.chat.releaseModel).mockImplementationOnce(() => {
      throw new Error('template cleanup');
    });
    await expect(releaseSession({ releaseRuntime: false })).rejects.toThrow('template cleanup');
    expect(core.api.llama_free).toHaveBeenCalledExactlyOnceWith(20n);
    expect(core.api.llama_model_free).toHaveBeenCalledExactlyOnceWith(10n);
  });

  it.each([true, false])('uses the effective native sliding window when swa_full is %s', async fullRetention => {
    const core = host.core;
    if (!core) {
      throw new Error('Expected native fixture');
    }
    vi.spyOn(core, 'bytes').mockReturnValue(new Uint8Array(8).fill(fullRetention ? 1 : 0));
    vi.mocked(core.api.llama_model_n_swa).mockResolvedValue(128);
    const session = await prepareSession({ request: request({ debug: 'off' }), signal: undefined, onProgress: () => {} });
    expect(session.slidingWindow).toBe(fullRetention ? 0 : 128);
    if (fullRetention) {
      expect(core.api.llama_model_n_swa).not.toHaveBeenCalled();
    } else {
      expect(core.api.llama_model_n_swa).toHaveBeenCalledExactlyOnceWith(session.model);
    }
  });

  it.each(['release', 'cancel'] as const)('disposes an owned host checkpoint exactly once on %s', async operation => {
    const session = await prepareSession({ request: request({ debug: 'off' }), signal: undefined, onProgress: () => {} });
    session.cache.checkpoint = { pointer: checkpointAddress, bytes: 64, tokens: [1], positionMin: 0, positionMax: 0 };
    const free = vi.spyOn(session.core, 'free');
    if (operation === 'release') {
      await releaseSession({ releaseRuntime: false });
    } else {
      await expect(prepareSession({ request: request({ debug: 'off' }), signal: AbortSignal.abort(), onProgress: () => {} })).rejects.toThrow('aborted');
    }
    expect(session.cache.checkpoint).toBeUndefined();
    expect(free.mock.calls.filter(([args]) => args.pointer === 999n)).toHaveLength(1);
    await releaseSession({ releaseRuntime: true });
    expect(free.mock.calls.filter(([args]) => args.pointer === 999n)).toHaveLength(1);
  });

  it('recreates only the projector and preserves the LM context and text KV state', async () => {
    const first = await prepareSession({ request: request({ debug: 'off' }), signal: undefined, onProgress: () => {} });
    first.cache.tokens.push(1, 2, 3);
    first.cache.validity = 'valid';
    first.cache.initialMemoryState = 'unknown';
    const next = await prepareSession({ request: request({ debug: 'on' }), signal: undefined, onProgress: () => {} });
    expect(next.model).toBe(first.model);
    expect(next.context).toBe(first.context);
    expect(next.cache).toBe(first.cache);
    expect(next.cache).toEqual({ tokens: [1, 2, 3], validity: 'valid', checkpoint: undefined, initialMemoryState: 'unknown' });
    expect(next.projector).not.toBe(first.projector);
    expect(releases[0]).toHaveBeenCalledOnce();
    await prepareSession({ request: request({ debug: 'on' }), signal: undefined, onProgress: () => {} });
    expect(host.load).toHaveBeenCalledTimes(2);
    await prepareSession({ request: request({ debug: 'off' }), signal: undefined, onProgress: () => {} });
    expect(releases[1]).toHaveBeenCalledOnce();
    expect(host.load.mock.calls.map(([args]) => args.debug)).toEqual(['off', 'on', 'off']);
    expect(host.core?.api.llama_model_load_from_file).toHaveBeenCalledOnce();
    expect(host.core?.api.llama_init_from_model).toHaveBeenCalledOnce();
    expect(first.sequenceRemoval).toBe('partial');
    expect(next.sequenceRemoval).toBe('partial');
    expect(host.core?.api.llama_decode).toHaveBeenCalledOnce();
    expect(host.core?.api.llama_free).not.toHaveBeenCalled();
    expect(host.core?.api.llama_model_free).not.toHaveBeenCalled();
  });

  it('can retry a failed projector replacement without discarding the resident LM or KV', async () => {
    const first = await prepareSession({ request: request({ debug: 'off' }), signal: undefined, onProgress: () => {} });
    first.cache.tokens.push(7);
    first.cache.validity = 'valid';
    first.cache.initialMemoryState = 'unknown';
    host.load.mockRejectedValueOnce(new Error('projector initialization failed'));
    await expect(prepareSession({ request: request({ debug: 'on' }), signal: undefined, onProgress: () => {} })).rejects.toThrow();
    expect(releases[0]).toHaveBeenCalledOnce();
    const retry = await prepareSession({ request: request({ debug: 'off' }), signal: undefined, onProgress: () => {} });
    expect(retry.context).toBe(first.context);
    expect(retry.cache).toEqual({ tokens: [7], validity: 'valid', checkpoint: undefined, initialMemoryState: 'unknown' });
    expect(host.core?.api.llama_model_load_from_file).toHaveBeenCalledOnce();
    expect(host.core?.api.llama_init_from_model).toHaveBeenCalledOnce();
  });

  it('does not replace the projector for an already cancelled request', async () => {
    const first = await prepareSession({ request: request({ debug: 'on' }), signal: undefined, onProgress: () => {} });
    await expect(prepareSession({ request: request({ debug: 'off' }), signal: AbortSignal.abort(), onProgress: () => {} })).rejects.toThrow('aborted');
    expect(host.load).toHaveBeenCalledOnce();
    expect(releases[0]).not.toHaveBeenCalled();
    const next = await prepareSession({ request: request({ debug: 'on' }), signal: undefined, onProgress: () => {} });
    expect(next.projector).toBe(first.projector);
  });

  it('keeps a cleaned context available after a declined capability probe', async () => {
    const core = host.core;
    if (!core) {
      throw new Error('Expected native fixture');
    }
    vi.mocked(core.api.llama_decode).mockResolvedValueOnce(2);
    const first = await prepareSession({ request: request({ debug: 'off' }), signal: undefined, onProgress: () => {} });
    const next = await prepareSession({ request: request({ debug: 'off' }), signal: undefined, onProgress: () => {} });
    expect(first.sequenceRemoval).toBe('none');
    expect(next.sequenceRemoval).toBe('none');
    expect(first.context).toBe(next.context);
    expect(first.cache).toEqual({ tokens: [], validity: 'invalid', checkpoint: undefined, initialMemoryState: 'probe-cleared' });
    expect(core.api.llama_decode).toHaveBeenCalledOnce();
    expect(core.api.llama_memory_clear).toHaveBeenCalledTimes(2);
    expect(core.api.llama_synchronize).toHaveBeenCalledOnce();
    expect(core.api.llama_free).not.toHaveBeenCalled();
    expect(core.api.llama_model_free).not.toHaveBeenCalled();
  });

  it('releases a new context whose native capability probe traps and can retry', async () => {
    const core = host.core;
    if (!core) {
      throw new Error('Expected native fixture');
    }
    vi.mocked(core.api.llama_decode).mockRejectedValueOnce(new WebAssembly.RuntimeError('fixture trap'));
    await expect(prepareSession({ request: request({ debug: 'off' }), signal: undefined, onProgress: () => {} })).rejects.toThrow();
    expect(core.api.llama_free).toHaveBeenCalledExactlyOnceWith(20n);
    expect(core.api.llama_model_free).toHaveBeenCalledExactlyOnceWith(10n);
    expect(core.api.llama_backend_free).toHaveBeenCalledOnce();
    expect(releases[0]).toHaveBeenCalledOnce();
    const retried = await prepareSession({ request: request({ debug: 'off' }), signal: undefined, onProgress: () => {} });
    expect(retried.sequenceRemoval).toBe('partial');
    expect(retried.cache).toEqual({ tokens: [], validity: 'invalid', checkpoint: undefined, initialMemoryState: 'probe-cleared' });
    expect(core.api.llama_init_from_model).toHaveBeenCalledTimes(2);
  });
});

describe('dedicated audio context configuration', () => {
  it('uses embeddings, bounded context and no chat cache-removal probe', async () => {
    const core = host.core!;
    vi.mocked(core.api.llama_model_n_ctx_train).mockResolvedValue(32768);
    const loaded = await prepareAudioSession({ request: request({ debug: 'off' }), contextTokens: 4096, audioBackend: 'cpu', onProgress: () => {}, signal: undefined });
    expect(loaded.projector).not.toBe(0n);
    expect(core.setField).toHaveBeenCalledWith(expect.objectContaining({ name: 'llama_context_params', field: 'n_ctx', value: 4096 }));
    expect(core.setField).toHaveBeenCalledWith(expect.objectContaining({ name: 'llama_context_params', field: 'embeddings', value: 1 }));
    expect(core.setField).toHaveBeenCalledWith(expect.objectContaining({ name: 'llama_context_params', field: 'pooling_type' }));
    expect(host.loadAudio).toHaveBeenCalledWith(expect.objectContaining({ backend: 'cpu' }));
    expect(host.load).toHaveBeenCalledOnce(); // The test's audio loader delegates to the common fixture.
    expect(core.api.llama_decode).not.toHaveBeenCalled();
    expect(core.api.llama_memory_seq_rm).not.toHaveBeenCalled();
  });

  it('releases resident chat state before allocating an audio context and honors the explicit backend', async () => {
    const core = host.core!;
    await prepareSession({ request: request({ debug: 'off' }), onProgress: () => {}, signal: undefined });
    await prepareAudioSession({ request: request({ debug: 'off' }), contextTokens: 2048, audioBackend: 'profile', onProgress: () => {}, signal: undefined });
    expect(core.api.llama_free).toHaveBeenCalledExactlyOnceWith(20n);
    expect(core.api.llama_model_free).toHaveBeenCalledExactlyOnceWith(10n);
    const releaseTemplates = vi.mocked(core.chat.releaseModel);
    expect(releaseTemplates).toHaveBeenCalledExactlyOnceWith({ assertIdle: core.assertIdle, model: 10n });
    expect(releaseTemplates.mock.invocationCallOrder[0]).toBeLessThan(vi.mocked(core.api.llama_model_free).mock.invocationCallOrder[0]!);
    expect(releases[0]).toHaveBeenCalledOnce();
    expect(host.loadAudio).toHaveBeenCalledWith(expect.objectContaining({ backend: 'profile' }));
    expect(core.api.llama_init_from_model).toHaveBeenCalledTimes(2);
  });

  it('rejects missing audio companions before native model allocation', async () => {
    host.directory!.files = host.directory!.files.filter(entry => entry.relativePath !== 'mmproj.gguf');
    await expect(prepareAudioSession({ request: request({ debug: 'off' }), contextTokens: 4096, audioBackend: 'cpu', onProgress: () => {}, signal: undefined })).rejects.toThrow('audio-model-unsupported');
    expect(host.core!.api.llama_model_load_from_file).not.toHaveBeenCalled();
  });
});

describe('preparing a conversation without generating one', () => {
  it('reports only real stages for a cold text model, a hot request and a deferred companion', async () => {
    const events: Progress[] = [];
    const options = { request: { ...request({ debug: 'off' }), measurement: { sequence: 'fresh' as const } }, signal: undefined, onProgress: ({ progress }: { progress: Progress }) => events.push(progress) };
    await prepareGenerationSession(options);
    expect(events).toEqual([
      { phase: 'initializing', stage: 'runtime', completed: 0, total: 0 },
      { phase: 'initializing', stage: 'model-files', completed: 0, total: 0 },
      { phase: 'loading', completed: 0, total: 1 },
      { phase: 'loading', completed: 1, total: 1 },
      { phase: 'initializing', stage: 'context', completed: 0, total: 0 },
      { phase: 'initializing', stage: 'context-check', completed: 0, total: 0 },
    ]);
    events.length = 0;
    await prepareGenerationSession(options);
    expect(events).toEqual([]);
    await prepareSession(options);
    expect(events.map(progress => progress.phase === 'initializing' ? progress.stage : progress.phase)).toEqual(['projector', 'context', 'context-check']);
  });

  it.each(['runtime', 'model-files', 'context-check'])('respects cancellation while reporting %s', async stage => {
    const controller = new AbortController();
    await expect(prepareGenerationSession({
      request: { ...request({ debug: 'off' }), measurement: { sequence: 'fresh' as const } },
      signal: controller.signal,
      onProgress: ({ progress }) => {
        if (progress.phase === 'initializing' && progress.stage === stage) {
          controller.abort();
        }
      },
    })).rejects.toThrow('aborted');
    expect(host.core!.api.llama_decode).not.toHaveBeenCalled();
    if (stage === 'context-check') {
      expect(host.core!.api.llama_free).toHaveBeenCalledExactlyOnceWith(firstContext);
    } else {
      expect(host.core!.api.llama_model_load_from_file).not.toHaveBeenCalled();
    }
  });

  it('loads the real session from a minimal prepare request and reuses it on the first send', async () => {
    const full = request({ debug: 'off' });
    const prepared = await prepareSession({ request: { modelId: full.modelId, resolvedModel: full.resolvedModel, options: full.options, debug: full.debug, assetBaseURL: full.assetBaseURL }, signal: undefined, onProgress: () => {} });
    expect(host.core?.api.llama_model_load_from_file).toHaveBeenCalledOnce();
    const readyForSend = await prepareSession({ request: full, signal: undefined, onProgress: () => {} });
    expect(readyForSend.model).toBe(prepared.model);
    expect(readyForSend.context).toBe(prepared.context);
    expect(host.core?.api.llama_model_load_from_file).toHaveBeenCalledOnce();
  });
});

describe('one-use synchronized initial memory proof', () => {
  it('only queries the allocated context after a capacity retry and never repeats it on reuse', async () => {
    const core = host.core!;
    const query = vi.fn(async () => 'partial' as const);
    core.newContextSequenceRemoval = query;
    vi.mocked(core.api.llama_init_from_model).mockResolvedValueOnce(0n);
    const input = { request: request({ debug: 'off' }), signal: undefined, onProgress: () => {} };
    const first = await prepareSession(input);
    expect(first.prefillBatchTokens).toBe(128);
    expect(first.cache.initialMemoryState).toBe('probe-cleared');
    first.cache.initialMemoryState = 'unknown';
    const next = await prepareSession(input);
    expect(next.cache.initialMemoryState).toBe('unknown');
    expect(next.sequenceRemoval).toBe('partial');
    expect(core.api.llama_init_from_model).toHaveBeenCalledTimes(2);
    expect(query).toHaveBeenCalledExactlyOnceWith({ context: firstContext });
    expect(core.api.llama_memory_clear).toHaveBeenCalledExactlyOnceWith(21n, 0);
    expect(core.api.llama_synchronize).toHaveBeenCalledOnce();
    expect(core.api.llama_decode).not.toHaveBeenCalled();
  });

  it.each(['cancel', 'clear', 'synchronize'] as const)('discards an unverified new context on %s after the native query', async failure => {
    const core = host.core!;
    const controller = new AbortController();
    core.newContextSequenceRemoval = async () => 'full-only';
    const { api } = core;
    switch (failure) {
    case 'cancel': vi.mocked(api.llama_synchronize).mockImplementationOnce(async () => {
      controller.abort();
    });
      break;
    case 'clear': vi.mocked(api.llama_memory_clear).mockRejectedValueOnce(new Error('clear fixture'));
      break;
    case 'synchronize': vi.mocked(api.llama_synchronize).mockRejectedValueOnce(new Error('synchronize fixture'));
      break;
    default: {
      const exhaustive: never = failure;
      throw new Error(exhaustive);
    }
    }
    const input = { request: request({ debug: 'off' }), onProgress: () => {} };
    await expect(prepareSession({ ...input, signal: controller.signal })).rejects.toThrow(failure === 'cancel' ? 'aborted' : `${failure} fixture`);
    expect(api.llama_free).toHaveBeenCalledExactlyOnceWith(firstContext);
    expect(api.llama_init_from_model).toHaveBeenCalledOnce();
    const next = await prepareSession({ ...input, signal: undefined });
    expect(next.cache.initialMemoryState).toBe('probe-cleared');
    expect(next.sequenceRemoval).toBe('full-only');
    expect(api.llama_init_from_model).toHaveBeenCalledTimes(2);
    expect(api.llama_decode).not.toHaveBeenCalled();
  });

  it('publishes after probe cleanup and does not rearm a consumed proof on prepare', async () => {
    const first = await prepareSession({ request: request({ debug: 'off' }), signal: undefined, onProgress: () => {} });
    expect(first.cache.initialMemoryState).toBe('probe-cleared');
    expect(host.core!.api.llama_memory_clear).toHaveBeenCalledTimes(2);
    expect(host.core!.api.llama_synchronize).toHaveBeenCalledOnce();
    first.cache.initialMemoryState = 'unknown';
    const next = await prepareSession({ request: request({ debug: 'off' }), signal: undefined, onProgress: () => {} });
    expect(next.cache).toBe(first.cache);
    expect(next.cache.initialMemoryState).toBe('unknown');
    expect(host.core!.api.llama_memory_clear).toHaveBeenCalledTimes(2);
  });

  it('revokes the proof on cancellation during preparation', async () => {
    const first = await prepareSession({ request: request({ debug: 'off' }), signal: undefined, onProgress: () => {} });
    await expect(prepareSession({ request: request({ debug: 'off' }), signal: AbortSignal.abort(), onProgress: () => {} })).rejects.toThrow('aborted');
    expect(first.cache.initialMemoryState).toBe('unknown');
    const next = await prepareSession({ request: request({ debug: 'off' }), signal: undefined, onProgress: () => {} });
    expect(next.cache.initialMemoryState).toBe('unknown');
  });

  it('revokes released state even if the next model reuses the same numeric pointers', async () => {
    const first = await prepareSession({ request: request({ debug: 'off' }), signal: undefined, onProgress: () => {} });
    await releaseSession({ releaseRuntime: false });
    expect(first.cache.initialMemoryState).toBe('unknown');
    const second = await prepareSession({ request: request({ debug: 'off' }), signal: undefined, onProgress: () => {} });
    expect(first.context).toBe(second.context);
    expect(first.cache).not.toBe(second.cache);
    expect(second.cache.initialMemoryState).toBe('probe-cleared');
  });

  it.each(['clear', 'synchronize', 'metadata'] as const)('does not publish a usable context after %s fails', async failure => {
    const api = host.core!.api;
    switch (failure) {
    case 'clear': vi.mocked(api.llama_memory_clear).mockResolvedValueOnce(undefined).mockRejectedValueOnce(new Error('clear fixture'));
      break;
    case 'synchronize': vi.mocked(api.llama_synchronize).mockRejectedValueOnce(new Error('synchronize fixture'));
      break;
    case 'metadata': vi.mocked(api.llama_model_get_vocab).mockRejectedValueOnce(new Error('metadata fixture'));
      break;
    default: {
      const exhaustive: never = failure;
      throw new Error(exhaustive);
    }
    }
    await expect(prepareSession({ request: request({ debug: 'off' }), signal: undefined, onProgress: () => {} })).rejects.toThrow(`${failure} fixture`);
    expect(api.llama_free).toHaveBeenCalledOnce();
    expect(api.llama_model_free).toHaveBeenCalledOnce();
    const next = await prepareSession({ request: request({ debug: 'off' }), signal: undefined, onProgress: () => {} });
    expect(next.cache.initialMemoryState).toBe('probe-cleared');
    expect(api.llama_init_from_model).toHaveBeenCalledTimes(2);
  });

  it('never claims a clear for absent native memory or an audio context', async () => {
    vi.mocked(host.core!.api.llama_get_memory).mockResolvedValue(0n);
    const chat = await prepareSession({ request: request({ debug: 'off' }), signal: undefined, onProgress: () => {} });
    expect(chat.cache.initialMemoryState).toBe('unknown');
    expect(host.core!.api.llama_memory_clear).not.toHaveBeenCalled();
    const audio = await prepareAudioSession({ request: request({ debug: 'off' }), contextTokens: 64, audioBackend: 'cpu', signal: undefined, onProgress: () => {} });
    expect(audio.cache.initialMemoryState).toBe('unknown');
    expect(host.core!.api.llama_synchronize).not.toHaveBeenCalled();
  });
});

describe('on-demand generation companions', () => {
  it('defers the projector in chat preparation and rejects image history when images are disabled', async () => {
    const core = host.core!;
    const req = request({ debug: 'off' });
    const args = { signal: undefined, onProgress: () => {} };
    const warmup = await prepareSession({ ...args, request: { ...req, imageInput: 'when_available' } });
    expect(warmup.projector).toBe(0n);
    expect(host.load).not.toHaveBeenCalled();
    const image = {
      ...req,
      messages: [
        { role: 'user', content: [{ type: 'image', blob: new Blob(['image']) }] },
        { role: 'assistant', content: 'previous answer' },
        { role: 'user', content: 'follow-up' },
      ],
    } satisfies WorkerGenerateInput;
    await expect(prepareGenerationSession({ ...args, request: { ...image, imageInput: 'disabled' } })).rejects.toThrow('Image input is disabled');
    expect(host.load).not.toHaveBeenCalled();

    vi.mocked(core.api.llama_init_from_model).mockResolvedValueOnce(secondContext).mockResolvedValueOnce(firstContext);
    const vision = await prepareGenerationSession({ ...args, request: image });
    expect(vision.projector).not.toBe(0n);
    expect(host.load).toHaveBeenCalledOnce();
    const text = await prepareGenerationSession({ ...args, request: { ...req, imageInput: 'disabled' } });
    expect(text.projector).toBe(0n);
    expect(releases[0]).toHaveBeenCalledOnce();
    expect(core.api.llama_free).toHaveBeenCalledWith(vision.context);
    expect(core.api.llama_model_load_from_file).toHaveBeenCalledOnce();
    expect(core.api.llama_model_free).not.toHaveBeenCalled();
  });

  it.each(['plain', 'text-parts', 'marker', 'tool-history', 'reasoning'] as const)('defers the companion for %s text input', async kind => {
    const req = request({ debug: 'off' });
    switch (kind) {
    case 'plain': break;
    case 'text-parts': req.messages[0]!.content = [{ type: 'text', text: 'hello' }];
      break;
    case 'marker': req.messages[0]!.content = '<__media__> image.png';
      break;
    case 'tool-history':
      req.messages = [{ role: 'assistant', content: '', tool_calls: [{ id: 'a', type: 'function', function: { name: 'lookup', arguments: '{}' } }] },
        { role: 'tool', content: 'plain result', tool_call_id: 'a' }, { role: 'user', content: 'continue' }];
      break;
    case 'reasoning': req.messages = [{ role: 'assistant', content: 'answer', reasoning_content: 'thought' }, { role: 'user', content: 'continue' }];
      break;
    default: {
      const exhaustive: never = kind;
      throw new Error(String(exhaustive));
    }
    }
    const companion = host.directory!.files[1]!;
    const openCompanion = vi.spyOn(companion.handle as FileSystemFileHandle & { createSyncAccessHandle(): Promise<unknown> }, 'createSyncAccessHandle');
    const first = await prepareGenerationSession({ request: req, signal: undefined, onProgress: () => {} });
    expect(first.preparation).toEqual({ projector: 'deferred', releasedTextContext: false });
    expect(first.projector).toBe(0n);
    expect(first.context).not.toBe(0n);
    expect(first.cache.initialMemoryState).toBe('probe-cleared');
    expect(host.load).not.toHaveBeenCalled();
    expect(host.loadAudio).not.toHaveBeenCalled();
    expect(openCompanion).not.toHaveBeenCalled();
    first.cache.tokens = [1, 2];
    first.cache.validity = 'valid';
    first.cache.initialMemoryState = 'unknown';
    const again = await prepareGenerationSession({ request: req, signal: undefined, onProgress: () => {} });
    expect(again.context).toBe(first.context);
    expect(again.cache).toBe(first.cache);
    expect(again.cache.tokens).toEqual([1, 2]);
    expect(first.core.api.llama_model_load_from_file).toHaveBeenCalledOnce();
    expect(first.core.api.llama_init_from_model).toHaveBeenCalledOnce();
    expect(first.core.api.llama_free).not.toHaveBeenCalled();
  });

  it('reports no companion when the directory has none', async () => {
    host.directory!.files = host.directory!.files.filter(entry => entry.relativePath !== 'mmproj.gguf');
host.directory!.files = host.directory!.files.slice(0, 1);
const session = await prepareGenerationSession({ request: request({ debug: 'off' }), signal: undefined, onProgress: () => {} });
expect(session.preparation).toEqual({ projector: 'absent', releasedTextContext: false });
expect(host.load).not.toHaveBeenCalled();
  });

  it('requests compact QSA during explicit preparation when the model has no companion', async () => {
    host.directory!.files = host.directory!.files.slice(0, 1);
    const input = { request: request({ debug: 'off' }), signal: undefined, onProgress: () => {} };
    const prepared = await prepareSession(input);
    const generated = await prepareGenerationSession(input);
    const { core } = prepared;
    expect(generated.context).toBe(prepared.context);
    expect(core.api.llama_init_from_model).toHaveBeenCalledOnce();
    expect(vi.mocked(core.setField).mock.calls.filter(([args]) => args.field === 'qsa_compact_pool')).toEqual([[{
      name: 'llama_context_params',
      pointer: vi.mocked(core.api.llama_init_from_model).mock.calls[0]![1],
      field: 'qsa_compact_pool',
      value: 1,
    }]]);
  });

  it.each(['latest', 'history'] as const)('loads the companion before context creation for an image in %s', async location => {
    const req = request({ debug: 'off' });
    req.messages[0]!.content = [{ type: 'image', blob: new Blob(['image fixture']) }];
    if (location === 'history') {
      req.messages.push({ role: 'assistant', content: 'prior reply' }, { role: 'user', content: 'tell me more' });
    }
    const session = await prepareGenerationSession({ request: req, signal: undefined, onProgress: () => {} });
    expect(session.projector).not.toBe(0n);
    expect(session.preparation).toEqual({ projector: 'loaded', releasedTextContext: false });
    expect(host.load).toHaveBeenCalledOnce();
    expect(host.load.mock.invocationCallOrder[0]).toBeLessThan(vi.mocked(session.core.api.llama_init_from_model).mock.invocationCallOrder[0]!);
    expect(vi.mocked(session.core.setField).mock.calls.some(([args]) => args.field === 'qsa_compact_pool')).toBe(false);
  });

  it.each(['absent', 'incompatible'] as const)('uses ordinary text context creation when the compact QSA parameter is %s', async abi => {
    const core = host.core!;
    const fieldLayout = core.fieldLayout;
    vi.spyOn(core, 'fieldLayout').mockImplementation(args => {
      if (args.name === 'llama_context_params' && args.field === 'qsa_compact_pool') {
        if (abi === 'absent') {
          throw new Error('Unknown native field');
        }
        return { kind: 'unsigned', size: 4, offset: 0n };
      }
      return fieldLayout(args);
    });
    const first = await prepareGenerationSession({ request: request({ debug: 'off' }), signal: undefined, onProgress: () => {} });
    expect(first.context).toBe(firstContext);
    expect(vi.mocked(core.api.llama_init_from_model)).toHaveBeenCalledOnce();
    expect(vi.mocked(core.setField).mock.calls.some(([args]) => args.field === 'qsa_compact_pool')).toBe(false);
  });

  it.each(['image', 'explicit-prepare'] as const)('releases only the text context before promoting to %s', async operation => {
    const req = request({ debug: 'off' });
    const first = await prepareGenerationSession({ request: req, signal: undefined, onProgress: () => {} });
    first.cache.tokens = [7];
    first.cache.validity = 'valid';
    first.cache.initialMemoryState = 'unknown';
    first.cache.checkpoint = { pointer: checkpointAddress, bytes: 64, tokens: [7], positionMin: 0, positionMax: 0 };
    const free = vi.spyOn(first.core, 'free');
    vi.mocked(first.core.api.llama_init_from_model).mockResolvedValueOnce(secondContext);
    const originalLoad = host.load.getMockImplementation()!;
    host.load.mockImplementationOnce(async args => {
      expect(first.core.api.llama_free).toHaveBeenCalledExactlyOnceWith(first.context);
      expect(first.core.api.llama_model_free).not.toHaveBeenCalled();
      expect(first.core.chat.releaseModel).not.toHaveBeenCalled();
      expect(free).toHaveBeenCalledWith({ pointer: 999n });
      expect(first.cache).toEqual({ tokens: [], validity: 'invalid', checkpoint: undefined, initialMemoryState: 'unknown' });
      return originalLoad(args);
    });
    let next: Awaited<ReturnType<typeof prepareSession>>;
    switch (operation) {
    case 'image':
      req.messages[0]!.content = [{ type: 'image', blob: new Blob(['image']) }];
      next = await prepareGenerationSession({ request: req, signal: undefined, onProgress: () => {} });
      break;
    case 'explicit-prepare': next = await prepareSession({ request: req, signal: undefined, onProgress: () => {} });
      break;
    default: {
      const exhaustive: never = operation;
      throw new Error(String(exhaustive));
    }
    }
    expect(next.preparation).toEqual({ projector: 'loaded', releasedTextContext: true });
    expect(next.context).toBe(22n);
    expect(next.model).toBe(first.model);
    expect(next.core.api.llama_model_load_from_file).toHaveBeenCalledOnce();
    expect(next.core.api.llama_init_from_model).toHaveBeenCalledTimes(2);
    const compactOptions = vi.mocked(next.core.setField).mock.calls.filter(([args]) => args.field === 'qsa_compact_pool');
    expect(compactOptions).toHaveLength(1);
    expect(compactOptions[0]![0]).toEqual({
      name: 'llama_context_params',
      pointer: vi.mocked(next.core.api.llama_init_from_model).mock.calls[0]![1],
      field: 'qsa_compact_pool',
      value: 1,
    });
    expect(next.cache).toEqual({ tokens: [], validity: 'invalid', checkpoint: undefined, initialMemoryState: 'probe-cleared' });
    const again = await prepareSession({ request: req, signal: undefined, onProgress: () => {} });
    expect(again.preparation).toEqual({ projector: 'reused', releasedTextContext: false });
    expect(again.context).toBe(next.context);
    expect(host.load).toHaveBeenCalledOnce();
    await releaseSession({ releaseRuntime: true });
    expect(vi.mocked(next.core.api.llama_free).mock.calls).toEqual([[20n], [22n]]);
    expect(free.mock.calls.filter(([args]) => args.pointer === 999n)).toHaveLength(1);
    expect(releases[0]).toHaveBeenCalledOnce();
  });

  it('retains a loaded companion without reloading its debug trace for text-only requests', async () => {
    const first = await prepareSession({ request: request({ debug: 'off' }), signal: undefined, onProgress: () => {} });
    first.cache.tokens = [3];
    first.cache.validity = 'valid';
    first.cache.initialMemoryState = 'unknown';
    const text = await prepareGenerationSession({ request: request({ debug: 'on' }), signal: undefined, onProgress: () => {} });
    expect(text.projector).toBe(0n);
    expect(text.context).toBe(first.context);
    expect(text.preparation).toEqual({ projector: 'retained', releasedTextContext: false });
    expect(text.cache.tokens).toEqual([3]);
    expect(releases[0]).not.toHaveBeenCalled();
    expect(host.load).toHaveBeenCalledOnce();
    const image = request({ debug: 'on' });
image.messages[0]!.content = [{ type: 'image', blob: new Blob(['image']) }];
const next = await prepareGenerationSession({ request: image, signal: undefined, onProgress: () => {} });
expect(next.preparation).toEqual({ projector: 'loaded', releasedTextContext: false });
expect(next.context).toBe(first.context);
expect(next.cache.tokens).toEqual([3]);
expect(host.load).toHaveBeenCalledTimes(2);
expect(releases[0]).toHaveBeenCalledOnce();
expect(first.core.api.llama_free).not.toHaveBeenCalled();
  });

  it('does not release a populated context until its native destruction has settled', async () => {
    const first = await prepareGenerationSession({ request: request({ debug: 'off' }), signal: undefined, onProgress: () => {} });
    const gate = Promise.withResolvers<void>();
    const entered = Promise.withResolvers<void>();
    vi.mocked(first.core.api.llama_free).mockImplementationOnce(async () => {
      entered.resolve();
      await gate.promise;
    });
    const pending = prepareSession({ request: request({ debug: 'off' }), signal: undefined, onProgress: () => {} });
    await entered.promise;
    expect(host.load).not.toHaveBeenCalled();
    expect(first.core.api.llama_init_from_model).toHaveBeenCalledOnce();
    gate.resolve();
    await pending;
    expect(host.load).toHaveBeenCalledOnce();
    expect(first.core.api.llama_init_from_model).toHaveBeenCalledTimes(2);
  });

  it('honors cancellation after context destruction without beginning the companion load', async () => {
    const first = await prepareGenerationSession({ request: request({ debug: 'off' }), signal: undefined, onProgress: () => {} });
    const controller = new AbortController();
    vi.mocked(first.core.api.llama_free).mockImplementationOnce(async () => {
      controller.abort();
    });
    await expect(prepareSession({ request: request({ debug: 'off' }), signal: controller.signal, onProgress: () => {} })).rejects.toThrow('aborted');
    expect(host.load).not.toHaveBeenCalled();
    expect(first.cache.initialMemoryState).toBe('unknown');
    expect(first.cache.validity).toBe('invalid');
    const retry = await prepareGenerationSession({ request: request({ debug: 'off' }), signal: undefined, onProgress: () => {} });
    expect(retry.preparation.projector).toBe('deferred');
    expect(first.core.api.llama_model_load_from_file).toHaveBeenCalledOnce();
    expect(first.core.api.llama_init_from_model).toHaveBeenCalledTimes(2);
  });

  it('keeps the text context when the initialization progress callback cancels before promotion', async () => {
    const first = await prepareGenerationSession({ request: request({ debug: 'off' }), signal: undefined, onProgress: () => {} });
    const controller = new AbortController();
    await expect(prepareSession({
      request: request({ debug: 'off' }),
      signal: controller.signal,
      onProgress: ({ progress }) => {
        if (progress.phase === 'initializing') {
          controller.abort();
        }
      },
    })).rejects.toThrow('aborted');
    expect(first.core.api.llama_free).not.toHaveBeenCalled();
    expect(host.load).not.toHaveBeenCalled();
  });

  it('retains batch and context fallback after allocating the first deferred projector', async () => {
    const first = await prepareGenerationSession({ request: request({ debug: 'off' }), signal: undefined, onProgress: () => {} });
    vi.mocked(first.core.api.llama_model_n_ctx_train).mockResolvedValue(32768);
    vi.mocked(first.core.api.llama_init_from_model).mockResolvedValueOnce(0n).mockResolvedValueOnce(0n).mockResolvedValueOnce(secondContext);
    const set = vi.mocked(first.core.setField);
    set.mockClear();
    const stages: string[] = [];
    const next = await prepareSession({
      request: request({ debug: 'off' }),
      signal: undefined,
      onProgress: ({ progress }) => {
        if (progress.phase === 'initializing' && progress.stage) {
          stages.push(progress.stage);
        }
      },
    });
    expect(stages).toEqual(['projector', 'context', 'context-retry', 'context-retry', 'context-check']);
    expect(next.context).toBe(22n);
    expect(next.preparation.releasedTextContext).toBe(true);
    expect(set.mock.calls.filter(([args]) => args.field === 'n_batch').map(([args]) => args.value)).toEqual([512, 128, 128]);
    expect(set.mock.calls.filter(([args]) => args.field === 'n_ctx').map(([args]) => args.value)).toEqual([32768, 32768, 16384]);
    expect(first.core.api.llama_model_load_from_file).toHaveBeenCalledOnce();
    expect(host.load).toHaveBeenCalledOnce();
  });

  it('does not continue native allocation after text-context destruction fails', async () => {
    const first = await prepareGenerationSession({ request: request({ debug: 'off' }), signal: undefined, onProgress: () => {} });
    vi.mocked(first.core.api.llama_free).mockRejectedValueOnce(new WebAssembly.RuntimeError('destruction trap'));
    await expect(prepareSession({ request: request({ debug: 'off' }), signal: undefined, onProgress: () => {} })).rejects.toThrow('destruction trap');
    expect(host.load).not.toHaveBeenCalled();
    expect(first.core.api.llama_init_from_model).toHaveBeenCalledOnce();
    expect(first.cache.validity).toBe('invalid');
    expect(first.cache.initialMemoryState).toBe('unknown');
    await releaseSession({ releaseRuntime: true });
    expect(first.core.api.llama_free).toHaveBeenCalledOnce();
    expect(first.core.api.llama_model_free).toHaveBeenCalledOnce();
  });

  it('can prepare text again after a declined first companion load without retrying it implicitly', async () => {
    const first = await prepareGenerationSession({ request: request({ debug: 'off' }), signal: undefined, onProgress: () => {} });
    host.load.mockRejectedValueOnce(new Error('companion declined'));
    await expect(prepareSession({ request: request({ debug: 'off' }), signal: undefined, onProgress: () => {} })).rejects.toThrow('companion declined');
    const retry = await prepareGenerationSession({ request: request({ debug: 'off' }), signal: undefined, onProgress: () => {} });
    expect(retry.projector).toBe(0n);
    expect(host.load).toHaveBeenCalledOnce();
    expect(first.core.api.llama_model_load_from_file).toHaveBeenCalledOnce();
    expect(first.core.api.llama_init_from_model).toHaveBeenCalledTimes(2);
    const image = await prepareSession({ request: request({ debug: 'off' }), signal: undefined, onProgress: () => {} });
    expect(image.projector).not.toBe(0n);
    expect(image.preparation.releasedTextContext).toBe(true);
  });

  it('owns a companion completed during cancellation and releases it exactly once', async () => {
    await prepareGenerationSession({ request: request({ debug: 'off' }), signal: undefined, onProgress: () => {} });
    const controller = new AbortController();
    const original = host.load.getMockImplementation()!;
    host.load.mockImplementationOnce(async args => {
      const result = await original(args);
      controller.abort();
      return result;
    });
    await expect(prepareSession({ request: request({ debug: 'off' }), signal: controller.signal, onProgress: () => {} })).rejects.toThrow('aborted');
    await releaseSession({ releaseRuntime: true });
    expect(releases[0]).toHaveBeenCalledOnce();
  });

  it('does not prepare any model for an already aborted text request', async () => {
    await expect(prepareGenerationSession({ request: request({ debug: 'off' }), signal: AbortSignal.abort(), onProgress: () => {} })).rejects.toThrow('aborted');
    expect(host.load).not.toHaveBeenCalled();
    expect(host.core!.api.llama_model_load_from_file).not.toHaveBeenCalled();
  });

  it('keeps file-identity invalidation for a deferred companion', async () => {
    const first = await prepareGenerationSession({ request: request({ debug: 'off' }), signal: undefined, onProgress: () => {} });
    const companion = host.directory!.files[1]!;
    host.directory!.files = [host.directory!.files[0]!, { ...companion, file: new File(['changed'], companion.relativePath, { lastModified: 2 }) }];
    await prepareGenerationSession({ request: request({ debug: 'off' }), signal: undefined, onProgress: () => {} });
    expect(first.core.api.llama_model_free).toHaveBeenCalledOnce();
    expect(first.core.api.llama_model_load_from_file).toHaveBeenCalledTimes(2);
    expect(host.load).not.toHaveBeenCalled();
  });
});

describe('model read-window ownership', () => {
  afterEach(() => vi.restoreAllMocks());

  it('shares a single cache across split-file mounts rather than allocating one per shard', async () => {
    const core = host.core!;
    const original = modelReadModule.createModelReadCache;
    const caches: ReturnType<typeof original>[] = [];
    vi.spyOn(modelReadModule, 'createModelReadCache').mockImplementation(args => {
      const cache = original(args);
      caches.push(cache);
      vi.spyOn(cache, 'wrap');
      return cache;
    });
    core.api.llama_model_load_from_splits = vi.fn(async () => firstModel);
    core.bytes = ({ length }) => new Uint8Array(Number(length)).fill(1);
    host.directory!.files = Array.from({ length: 4 }, (_, i) => ({ ...host.directory!.files[0]!, relativePath: `model-${i}.gguf` }));
    host.directory!.files = host.directory!.files.filter(entry => entry.relativePath !== 'mmproj.gguf');
    await prepareGenerationSession({ request: request({ debug: 'off' }), signal: undefined, onProgress: () => {} });
    expect(caches).toHaveLength(1);
    expect(caches[0]!.wrap).toHaveBeenCalledTimes(4);
    expect(core.api.llama_model_load_from_splits).toHaveBeenCalledOnce();
    expect(() => caches[0]!.wrap({ source: { size: 0, read: () => 0 } })).toThrow('disposed');
  });

  it('holds the read window until cancelled native loading settles and the reader is closed', async () => {
    const core = host.core!;
    const original = modelReadModule.createModelReadCache;
    const caches: ReturnType<typeof original>[] = [];
    vi.spyOn(modelReadModule, 'createModelReadCache').mockImplementation(args => {
      const cache = original(args);
      caches.push(cache);
      vi.spyOn(cache, 'dispose');
      return cache;
    });
    const close = vi.fn();
    host.directory!.files = host.directory!.files.filter(entry => entry.relativePath !== 'mmproj.gguf');
    host.directory!.files = [{
      ...host.directory!.files[0]!,
      file: new File([new Uint8Array(1024)], 'model.gguf'),
      handle: {
        createSyncAccessHandle: async () => ({ getSize: () => 1024, read: ({ length }: Uint8Array) => length, close }),
      } as unknown as FileSystemFileHandle,
    }];
    let complete: (value: LlamaModel) => void = () => {};
    vi.mocked(core.api.llama_model_load_from_file).mockImplementationOnce(() => new Promise<LlamaModel>(resolve => {
      complete = resolve;
    }));
    const controller = new AbortController();
    const loading = prepareGenerationSession({ request: request({ debug: 'off' }), signal: controller.signal, onProgress: () => {} });
    const rejected = expect(loading).rejects.toThrow('aborted');
    await vi.waitFor(() => expect(core.api.llama_model_load_from_file).toHaveBeenCalledOnce());
    controller.abort();
    expect(close).not.toHaveBeenCalled();
    expect(caches[0]!.dispose).not.toHaveBeenCalled();
    complete(firstModel);
    await rejected;
    expect(core.api.llama_model_free).toHaveBeenCalledWith(10n);
    expect(close).toHaveBeenCalledOnce();
    expect(caches[0]!.dispose).toHaveBeenCalledOnce();
  });
});

describe('cancelled model acquisition and complete shard cleanup', () => {
  afterEach(() => vi.restoreAllMocks());

  function shards() {
    const core = host.core!;
    core.bytes = ({ length }) => new Uint8Array(Number(length)).fill(1);
    core.api.llama_model_load_from_splits = vi.fn(async () => firstModel);
    const events: string[] = [];
    const resources = Array.from({ length: 3 }, (_, index) => {
      const close = vi.fn(() => {
        events.push(`close-${index}`);
      });
      const remove = vi.fn(() => {
        events.push(`remove-${index}`);
      });
      const access = { getSize: () => 1, read: () => 0, close };
      const open = vi.fn(async () => access);
      const path = `part-${index}.gguf`;
      return { access, close, remove, open, path };
    });
    host.directory!.files = host.directory!.files.filter(entry => entry.relativePath !== 'mmproj.gguf');
    host.directory!.files = resources.map(item => ({
      relativePath: item.path,
      storageKind: 'opfs',
      file: new File(['x'], item.path),
      handle: { isSameEntry: async () => true, createSyncAccessHandle: item.open } as unknown as FileSystemFileHandle,
    }));
    const mount = vi.spyOn(readOnlyModule, 'mountReadOnlyFile').mockImplementation(({ path }) => {
      const item = resources.find(item => path === `/models/${item.path}`)!;
      return { path, remove: item.remove };
    });
    return { core, resources, events, mount };
  }

  function enableFileRows({ index }: { index: number }) {
    const { core, resources, events, mount } = shards();
    Object.assign(core, { pointerBytes: 8 });
    Object.assign(core.module, { _bicore_file_backed_rows_version: () => 1, _bicore_model_file_backed_shard: () => index });
    vi.mocked(core.api.llama_model_free).mockImplementation(async () => {
      events.push('native-free');
    });
    return { core, resources, events, mount };
  }

  it('retains only the native-selected shard and frees native descriptors before its storage', async () => {
    const { core, resources, events } = enableFileRows({ index: 1 });
    await prepareGenerationSession({ request: request({ debug: 'off' }), signal: undefined, onProgress: () => {} });
    expect(resources[0]!.close).toHaveBeenCalledOnce();
    expect(resources[2]!.close).toHaveBeenCalledOnce();
    expect(resources[1]!.close).not.toHaveBeenCalled();
    expect(resources[1]!.remove).not.toHaveBeenCalled();
    events.length = 0;
    await releaseSession({ releaseRuntime: false });
    expect(events).toEqual(['native-free', 'remove-1', 'close-1']);
    await releaseSession({ releaseRuntime: false });
    expect(core.api.llama_model_free).toHaveBeenCalledOnce();
    for (const resource of resources) {
      expect(resource.close).toHaveBeenCalledOnce();
    }
  });

  it('keeps the retained reader alive across requests and an old request cancellation', async () => {
    const { core, resources, mount } = enableFileRows({ index: 1 });
    const controller = new AbortController();
    const first = await prepareGenerationSession({ request: request({ debug: 'off' }), signal: controller.signal, onProgress: () => {} });
    const source = mount.mock.calls[1]![0].source;
    expect(first.retainedModelReads?.shardOrdinal).toBe(2);
    const previousRequests = first.retainedModelReads?.counters.requests;
    controller.abort();
    expect(source.read({ destination: new Uint8Array(1), offset: 0 })).toBe(0);
    const second = await prepareGenerationSession({ request: request({ debug: 'off' }), signal: undefined, onProgress: () => {} });
    expect(second.model).toBe(first.model);
    expect(second.retainedModelReads).toBe(first.retainedModelReads);
    expect(second.retainedModelReads?.counters.requests).toBe(previousRequests! + 1);
    expect(core.api.llama_model_load_from_splits).toHaveBeenCalledOnce();
    expect(resources[1]!.close).not.toHaveBeenCalled();
    await releaseSession({ releaseRuntime: false });
    expect(() => source.read({ destination: new Uint8Array(1), offset: 0 })).toThrow('disposed');
  });

  it('keeps storage alive until asynchronous model destruction settles', async () => {
    const { core, resources } = enableFileRows({ index: 1 });
    await prepareGenerationSession({ request: request({ debug: 'off' }), signal: undefined, onProgress: () => {} });
    const gate = Promise.withResolvers<void>();
    vi.mocked(core.api.llama_model_free).mockImplementationOnce(() => gate.promise);
    const released = releaseSession({ releaseRuntime: false });
    await vi.waitFor(() => expect(core.api.llama_model_free).toHaveBeenCalledOnce());
    expect(resources[1]!.close).not.toHaveBeenCalled();
    gate.resolve();
    await released;
    expect(resources[1]!.close).toHaveBeenCalledOnce();
  });

  it('releases all shards for a runtime with streaming support but an ordinary model', async () => {
    const { resources } = enableFileRows({ index: -1 });
    await prepareGenerationSession({ request: request({ debug: 'off' }), signal: undefined, onProgress: () => {} });
    for (const resource of resources) {
      expect(resource.close).toHaveBeenCalledOnce();
    }
  });

  it('fails closed on an invalid native shard result and frees the unpublished model', async () => {
    const { core, resources, events } = enableFileRows({ index: 3 });
    await expect(prepareGenerationSession({ request: request({ debug: 'off' }), signal: undefined, onProgress: () => {} })).rejects.toThrow('runtime-error');
    expect(core.api.llama_model_free).toHaveBeenCalledExactlyOnceWith(10n);
    expect(events[0]).toBe('native-free');
    for (const resource of resources) {
      expect(resource.close).toHaveBeenCalledOnce();
    }
  });

  it('frees all shards after a cancelled streaming model load before ownership publication', async () => {
    const { core, resources } = enableFileRows({ index: 1 });
    const controller = new AbortController();
    vi.mocked(core.api.llama_model_load_from_splits).mockImplementationOnce(async () => {
      controller.abort();
      return firstModel;
    });
    await expect(prepareGenerationSession({ request: request({ debug: 'off' }), signal: controller.signal, onProgress: () => {} })).rejects.toThrow('aborted');
    expect(core.api.llama_model_free).toHaveBeenCalledExactlyOnceWith(10n);
    for (const resource of resources) {
      expect(resource.close).toHaveBeenCalledOnce();
    }
  });

  it('still closes retained storage if model destruction throws', async () => {
    const { core, resources } = enableFileRows({ index: 1 });
    await prepareGenerationSession({ request: request({ debug: 'off' }), signal: undefined, onProgress: () => {} });
    vi.mocked(core.api.llama_model_free).mockRejectedValueOnce(new Error('native destruction'));
    await expect(releaseSession({ releaseRuntime: false })).rejects.toThrow('native destruction');
    expect(resources[1]!.close).toHaveBeenCalledOnce();
    await releaseSession({ releaseRuntime: false });
    expect(resources[1]!.close).toHaveBeenCalledOnce();
  });

  it('drains all load-owned callbacks and pointers even when unpublished model destruction fails', async () => {
    const { core, resources } = enableFileRows({ index: 3 });
    using free = vi.spyOn(core, 'free');
    using allocated = vi.spyOn(core, 'alloc');
    using records = vi.spyOn(core, 'allocRecord');
    using strings = vi.spyOn(core, 'utf8');
    vi.mocked(core.api.llama_model_free).mockRejectedValueOnce(new Error('destructor failed'));
    // Invalid native shard is the primary failure; cleanup must not hide it.
    await expect(prepareGenerationSession({ request: request({ debug: 'off' }), signal: undefined, onProgress: () => {} })).rejects.toThrow('runtime-error');
    expect(core.module.removeFunction).toHaveBeenCalledExactlyOnceWith(1);
    const pointers = [...allocated.mock.results, ...records.mock.results, ...strings.mock.results].map(result => result.value);
    expect(pointers).toHaveLength(6);
    for (const pointer of pointers) {
      expect(free.mock.calls.filter(([args]) => args.pointer === pointer)).toHaveLength(1);
    }
    for (const resource of resources) {
      expect(resource.close).toHaveBeenCalledOnce();
    }
    expect(core.api.llama_init_from_model).not.toHaveBeenCalled();
  });

  it('preserves a native load failure while draining multiple independent cleanup failures', async () => {
    const { core, resources } = shards();
    const primary = new Error('native load failure');
    vi.mocked(core.api.llama_model_load_from_splits).mockRejectedValueOnce(primary);
    vi.mocked(core.module.removeFunction).mockImplementationOnce(() => {
      throw new Error('callback removal failed');
    });
    using free = vi.spyOn(core, 'free').mockImplementationOnce(() => {
      throw new Error('allocation release failed');
    });
    resources[1]!.close.mockImplementationOnce(() => {
      throw new Error('storage close failed');
    });
    await expect(prepareGenerationSession({ request: request({ debug: 'off' }), signal: undefined, onProgress: () => {} })).rejects.toBe(primary);
    expect(free).toHaveBeenCalledTimes(6);
    for (const resource of resources) {
      expect(resource.close).toHaveBeenCalledOnce();
      expect(resource.remove).toHaveBeenCalledOnce();
    }
    expect(core.api.llama_init_from_model).not.toHaveBeenCalled();
  });

  it('reclaims an already published retained shard when unused shard cleanup fails', async () => {
    const { core, resources, events } = enableFileRows({ index: 1 });
    const failure = new Error('unused shard close failed');
    resources[2]!.close.mockImplementationOnce(() => {
      throw failure;
    });
    using load = vi.spyOn(runtimeModule, 'loadRuntime');
    await expect(prepareGenerationSession({ request: request({ debug: 'off' }), signal: undefined, onProgress: () => {} })).rejects.toBe(failure);
    expect(core.api.llama_model_free).toHaveBeenCalledExactlyOnceWith(10n);
    expect(core.api.llama_init_from_model).not.toHaveBeenCalled();
    expect(core.api.llama_backend_free).toHaveBeenCalledOnce();
    expect(events.indexOf('native-free')).toBeLessThan(events.indexOf('close-1'));
    for (const resource of resources) {
      expect(resource.remove).toHaveBeenCalledOnce();
      expect(resource.close).toHaveBeenCalledOnce();
    }
    await prepareGenerationSession({ request: request({ debug: 'off' }), signal: undefined, onProgress: () => {} });
    expect(load).toHaveBeenCalledTimes(2);
  });

  it('preserves an undefined primary rejection instead of a later cleanup error', async () => {
    const { core, resources } = shards();
    vi.mocked(core.api.llama_model_load_from_splits).mockRejectedValueOnce(undefined);
    vi.mocked(core.module.removeFunction).mockImplementationOnce(() => {
      throw new Error('callback cleanup failed');
    });
    await expect(prepareGenerationSession({ request: request({ debug: 'off' }), signal: undefined, onProgress: () => {} })).rejects.toBeUndefined();
    for (const resource of resources) {
      expect(resource.close).toHaveBeenCalledOnce();
    }
    expect(core.api.llama_init_from_model).not.toHaveBeenCalled();
  });

  it('does not reuse a runtime after a retained model destructor fails', async () => {
    const { core, resources } = enableFileRows({ index: 1 });
    using load = vi.spyOn(runtimeModule, 'loadRuntime');
    await prepareGenerationSession({ request: request({ debug: 'off' }), signal: undefined, onProgress: () => {} });
    vi.mocked(core.api.llama_model_free).mockRejectedValueOnce(new Error('native destruction'));
    await expect(releaseSession({ releaseRuntime: false })).rejects.toThrow('native destruction');
    expect(resources[1]!.close).toHaveBeenCalledOnce();
    await prepareGenerationSession({ request: request({ debug: 'off' }), signal: undefined, onProgress: () => {} });
    expect(load).toHaveBeenCalledTimes(2);
  });

  it('does not open another shard or enter native loading after a pending acquisition is cancelled', async () => {
    const { core, resources, mount } = shards();
    const first = resources[0]!;
    const pending = Promise.withResolvers<typeof first.access>();
    first.open.mockReturnValueOnce(pending.promise);
    const controller = new AbortController();
    const result = prepareGenerationSession({ request: request({ debug: 'off' }), signal: controller.signal, onProgress: () => {} });
    const rejection = expect(result).rejects.toThrow('aborted');
    await vi.waitFor(() => expect(first.open).toHaveBeenCalledOnce());
    controller.abort();
    expect(first.close).not.toHaveBeenCalled();
    pending.resolve(first.access);
    await rejection;
    expect(first.close).toHaveBeenCalledOnce();
    expect(mount).not.toHaveBeenCalled();
    expect(resources[1]!.open).not.toHaveBeenCalled();
    expect(resources[2]!.open).not.toHaveBeenCalled();
    expect(core.api.llama_model_default_params).not.toHaveBeenCalled();
    expect(core.api.llama_model_load_from_splits).not.toHaveBeenCalled();
  });

  it('preserves acquisition rejection and does not close a handle that was never acquired', async () => {
    const { core, resources } = shards();
    const error = new DOMException('fixture storage failure', 'NotAllowedError');
    resources[1]!.open.mockRejectedValueOnce(error);
    await expect(prepareGenerationSession({ request: request({ debug: 'off' }), signal: undefined, onProgress: () => {} })).rejects.toBe(error);
    expect(resources[0]!.close).toHaveBeenCalledOnce();
    expect(resources[1]!.close).not.toHaveBeenCalled();
    expect(resources[2]!.open).not.toHaveBeenCalled();
    expect(core.api.llama_model_load_from_splits).not.toHaveBeenCalled();
  });

  it('does not start model loading when the initial loading progress callback cancels', async () => {
    const { core, resources } = shards();
    const controller = new AbortController();
    await expect(prepareGenerationSession({
      request: request({ debug: 'off' }),
      signal: controller.signal,
      onProgress: ({ progress }) => {
        if (progress.phase === 'loading' && progress.completed === 0) {
          controller.abort();
        }
      },
    })).rejects.toThrow('aborted');
    expect(core.api.llama_model_load_from_splits).not.toHaveBeenCalled();
    for (const item of resources) {
      expect(item.close).toHaveBeenCalledOnce();
      expect(item.remove).toHaveBeenCalledOnce();
    }
  });

  it.each(['cancel', 'throw'] as const)('does not allocate context parameters after progress %s', async failure => {
    const { core } = shards();
    const allocRecord = vi.spyOn(core, 'allocRecord');
    const controller = new AbortController();
    await expect(prepareGenerationSession({
      request: request({ debug: 'off' }),
      signal: controller.signal,
      onProgress: ({ progress }) => {
        if (progress.phase !== 'initializing' || !vi.mocked(core.api.llama_model_load_from_splits).mock.calls.length) {
          return;
        }
        if (failure === 'throw') {
          throw new Error('progress failure');
        }
        controller.abort();
      },
    })).rejects.toThrow(failure === 'throw' ? 'progress failure' : 'aborted');
    expect(allocRecord.mock.calls.some(([{ name }]) => name === 'llama_context_params')).toBe(false);
    expect(core.api.llama_init_from_model).not.toHaveBeenCalled();
  });

  it.each([0, 1, 2])('attempts every independent close when shard %i fails', async failedIndex => {
    const { resources, events } = shards();
    const failure = new Error('fixture close failure');
    resources[failedIndex]!.close.mockImplementationOnce(() => {
      events.push(`close-${failedIndex}`);
      throw failure;
    });
    await expect(prepareGenerationSession({ request: request({ debug: 'off' }), signal: undefined, onProgress: () => {} })).rejects.toBe(failure);
    expect(events).toEqual(['remove-2', 'remove-1', 'remove-0', 'close-2', 'close-1', 'close-0']);
    for (const item of resources) {
      expect(item.close).toHaveBeenCalledOnce();
    }
    await releaseSession({ releaseRuntime: false });
    for (const item of resources) {
      expect(item.close).toHaveBeenCalledOnce();
    }
  });

  it.each([0, 1, 2])('attempts every unmount and close when unmount %i fails', async failedIndex => {
    const { resources, events } = shards();
    const failure = new Error('fixture unmount failure');
    resources[failedIndex]!.remove.mockImplementationOnce(() => {
      events.push(`remove-${failedIndex}`);
      throw failure;
    });
    await expect(prepareGenerationSession({ request: request({ debug: 'off' }), signal: undefined, onProgress: () => {} })).rejects.toBe(failure);
    expect(events).toEqual(['remove-2', 'remove-1', 'remove-0', 'close-2', 'close-1', 'close-0']);
    for (const item of resources) {
      expect(item.remove).toHaveBeenCalledOnce();
      expect(item.close).toHaveBeenCalledOnce();
    }
  });

  it('keeps the first cleanup failure, including undefined, while draining all resources', async () => {
    const { resources } = shards();
    resources[2]!.remove.mockImplementationOnce(() => {
      throw undefined;
    });
    resources[1]!.close.mockImplementationOnce(() => {
      throw new Error('later close failure');
    });
    await expect(prepareGenerationSession({ request: request({ debug: 'off' }), signal: undefined, onProgress: () => {} })).rejects.toBeUndefined();
    for (const item of resources) {
      expect(item.remove).toHaveBeenCalledOnce();
      expect(item.close).toHaveBeenCalledOnce();
    }
  });
});

describe('measurement-only loaded descriptor ownership', () => {
  it('reads only on first measurement, re-emits cached data, and drops it on model release', async () => {
    const core = host.core!;
    core.api.llama_model_n_layer = vi.fn(async () => 64);
    const measured = { ...request({ debug: 'off' }), measurement: { sequence: 'fresh' as const } };
    const receive = vi.fn();
    const stop = subscribeDiagnostics({ debug: 'off', listener: receive });
    using _cleanupResource = {
      [Symbol.dispose]() {
        stop();
      },
    };
    await prepareSession({ request: request({ debug: 'off' }), onProgress: () => {}, signal: undefined });
    expect(core.api.llama_model_n_layer).not.toHaveBeenCalled();
    await prepareSession({ request: measured, onProgress: () => {}, signal: undefined });
    await prepareSession({ request: measured, onProgress: () => {}, signal: undefined });
    expect(core.api.llama_model_n_layer).toHaveBeenCalledTimes(1);
    const descriptors = () => receive.mock.calls.flatMap(([{ diagnostic }]) => diagnostic.loadedModelDescriptor ? [diagnostic.loadedModelDescriptor] : []);
    expect(descriptors().map(value => value.layers)).toEqual([64, 64]);
    await releaseSession({ releaseRuntime: false });
    vi.mocked(core.api.llama_model_n_layer).mockResolvedValue(32);
    await prepareSession({ request: measured, onProgress: () => {}, signal: undefined });
    expect(core.api.llama_model_n_layer).toHaveBeenCalledTimes(2);
    expect(descriptors().map(value => value.layers)).toEqual([64, 64, 32]);
  });
});

describe('prompt lookup measurements', () => {
  it('requires a plain text measurement for each verification width', () => {
    const measurement = workerGenerateCallSchema.shape.measurement;
    for (const promptLookup of ['verify', 'verify-wide'] as const) {
      expect(measurement.safeParse({ sequence: 'fresh', promptLookup }).success).toBe(true);
      expect(measurement.safeParse({ sequence: 'fresh', promptLookup, observation: 'placement' }).success).toBe(false);
    }
  });

  it('changes only the context when the width changes and checks the native rollback bound', async () => {
    const core = host.core!;
    using _describe = vi.spyOn(loadedModelDescriptorModule, 'readLoadedModelDescriptor')
      .mockResolvedValue({ source: 'loaded-model-native-api', architecture: 'qwen4exp' });
    const fieldLayout = core.fieldLayout;
    const bytes = core.bytes;
    using _fields = vi.spyOn(core, 'fieldLayout').mockImplementation(args =>
      args.name === 'llama_context_params' && ['n_seq_max', 'n_rs_seq', 'n_outputs_max'].includes(args.field)
        ? { offset: 0n, size: 4, kind: 'unsigned' }
        : fieldLayout(args));
    using _bytes = vi.spyOn(core, 'bytes').mockImplementation(args =>
      args.length === 4 ? Uint8Array.of(1, 0, 0, 0) : bytes(args));
    let context = 19n;
    vi.mocked(core.api.llama_init_from_model).mockImplementation(async () => ++context as LlamaContext);
    const prepare = ({ promptLookup }: { promptLookup: PromptLookupMode | undefined }) => prepareGenerationSession({
      request: { ...request({ debug: 'off' }), measurement: { sequence: 'fresh', ...(promptLookup === undefined ? {} : { promptLookup }) } },
      signal: undefined,
      onProgress: () => {},
    });
    vi.mocked(core.api.llama_n_rs_seq).mockResolvedValue(3);
    const narrow = await prepare({ promptLookup: 'verify' });
    expect(narrow.promptLookupCandidates).toBe(3);
    vi.mocked(core.api.llama_n_rs_seq).mockResolvedValue(7);
    const wide = await prepare({ promptLookup: 'verify-wide' });
    expect(wide.promptLookupCandidates).toBe(7);
    expect(wide.context).not.toBe(narrow.context);
    expect((await prepare({ promptLookup: 'verify-wide' })).context).toBe(wide.context);
    const ordinary = await prepare({ promptLookup: undefined });
    expect(ordinary.context).not.toBe(wide.context);
    expect(ordinary.promptLookupCandidates).toBeUndefined();
    vi.mocked(core.api.llama_n_rs_seq).mockResolvedValue(3);
    const limited = await prepare({ promptLookup: 'verify-wide' });
    expect(limited.promptLookupCandidates).toBeUndefined();
    const values = ({ field }: { field: string }) =>
      vi.mocked(core.setField).mock.calls.filter(([call]) => call.field === field).map(([call]) => call.value);
    expect(values({ field: 'n_rs_seq' })).toEqual([3, 7, 7]);
    expect(values({ field: 'n_outputs_max' })).toEqual([4, 8, 8]);
    expect(vi.mocked(core.api.llama_free).mock.calls).toEqual([[narrow.context], [wide.context], [ordinary.context]]);
    expect(core.api.llama_model_load_from_file).toHaveBeenCalledOnce();
    expect(core.api.llama_model_free).not.toHaveBeenCalled();
  });
});

function swaMeasurementFixture({ defaultFull, slidingWindowTokens }: { defaultFull: boolean, slidingWindowTokens: number | undefined }) {
  const core = host.core!;
  const fields = new Map<bigint, Uint8Array>();
  const seen: number[] = [];
  const bytes = core.bytes;
  vi.spyOn(core, 'bytes').mockImplementation(args => fields.get(args.pointer) ?? bytes(args));
  vi.mocked(core.api.llama_context_default_params).mockImplementation(async pointer => {
    fields.set(pointer, Uint8Array.of(Number(defaultFull)));
  });
  vi.mocked(core.api.llama_init_from_model).mockImplementation(async (_model, pointer) => {
    seen.push(fields.get(pointer)![0]!);
    return BigInt(19 + seen.length) as LlamaContext;
  });
  vi.mocked(core.setField).mockImplementation(({ name, pointer, field, value }) => {
    if (name === 'llama_context_params' && field === 'swa_full') {
      fields.get(pointer)![0] = Number(value);
    }
  });
  const nativeWindow = vi.mocked(core.api.llama_model_n_swa);
  if (slidingWindowTokens === undefined) {
    nativeWindow.mockRejectedValue(new Error('native window unavailable'));
  } else {
    nativeWindow.mockResolvedValue(slidingWindowTokens);
  }
  const prepare = ({ measurement }: { measurement: WorkerGenerateInput['measurement'] }) => prepareGenerationSession({
    request: { ...request({ debug: 'off' }), measurement },
    signal: undefined,
    onProgress: () => {},
  });
  return { core, seen, prepare };
}

describe('SWA cache measurements', () => {
  it('rejects incompatible arms in the wire schema before vision admission can run', () => {
    const measurement = workerGenerateCallSchema.shape.measurement;
    expect(measurement.safeParse({ sequence: 'fresh', swaCacheMode: 'full' }).success).toBe(true);
    expect(measurement.safeParse({ sequence: 'continue', swaCacheMode: 'compact', observation: 'placement' }).success).toBe(true);
    expect(measurement.safeParse({ sequence: 'fresh', swaCacheMode: 'compact', observation: 'vision' }).success).toBe(false);
    expect(measurement.safeParse({ sequence: 'fresh', swaCacheMode: 'full', q2Placement: 'baseline' }).success).toBe(false);
  });

  it('sets both arms through native params and changes only the context when the mode changes', async () => {
    const { core, seen, prepare } = swaMeasurementFixture({ defaultFull: true, slidingWindowTokens: 128 });
    const first = await prepare({ measurement: undefined });
    expect(first.slidingWindow).toBe(0);
    expect(core.api.llama_model_n_swa).not.toHaveBeenCalled();
    const receive = vi.fn();
    const stop = subscribeDiagnostics({ debug: 'off', listener: receive });
    using _cleanup = {
      [Symbol.dispose]() {
        stop();
      },
    };

    const full = await prepare({ measurement: { sequence: 'fresh', swaCacheMode: 'full' } });
    expect(full.context).not.toBe(first.context);
    expect(full.slidingWindow).toBe(0);
    full.cache.tokens = [1];
    full.cache.validity = 'valid';
    full.cache.checkpoint = { pointer: checkpointAddress, bytes: 64, tokens: [1], positionMin: 0, positionMax: 0 };
    using free = vi.spyOn(core, 'free');

    const compact = await prepare({ measurement: { sequence: 'fresh', swaCacheMode: 'compact' } });
    expect(compact.context).not.toBe(full.context);
    expect(compact.slidingWindow).toBe(128);
    expect(compact.cache).toEqual({ tokens: [], validity: 'invalid', checkpoint: undefined, initialMemoryState: 'probe-cleared' });
    expect(core.api.llama_free).toHaveBeenNthCalledWith(1, first.context);
    expect(core.api.llama_free).toHaveBeenNthCalledWith(2, full.context);
    const checkpointFree = free.mock.calls.findIndex(([call]) => call.pointer === 999n);
    expect(checkpointFree).toBeGreaterThanOrEqual(0);
    expect(free.mock.invocationCallOrder[checkpointFree]).toBeLessThan(vi.mocked(core.api.llama_free).mock.invocationCallOrder[1]!);

    compact.cache.tokens = [2];
    compact.cache.validity = 'valid';
    const reused = await prepare({ measurement: { sequence: 'continue', swaCacheMode: 'compact' } });
    expect(reused.context).toBe(compact.context);
    expect(reused.cache.tokens).toEqual([2]);
    expect((await prepare({ measurement: undefined })).slidingWindow).toBe(0);
    expect(seen).toEqual([1, 1, 0, 1]);
    expect(vi.mocked(core.setField).mock.calls.filter(([call]) => call.field === 'swa_full').map(([call]) => call.value)).toEqual([1, 0]);
    expect(core.api.llama_model_n_swa).toHaveBeenCalledOnce();
    expect(core.api.llama_model_load_from_file).toHaveBeenCalledOnce();
    expect(core.api.llama_model_free).not.toHaveBeenCalled();
    expect(core.api.llama_backend_free).not.toHaveBeenCalled();
    expect(free.mock.calls.filter(([call]) => call.pointer === 999n)).toHaveLength(1);
    expect(receive.mock.calls.flatMap(([{ diagnostic }]) => diagnostic.event === 'native-info' && diagnostic.stage === 'session' ? [diagnostic.slidingWindowTokens] : [])).toEqual([0, 128, 128]);
  });

  it('keeps an ordinary compact native default and explicitly overrides it for the full arm', async () => {
    const { core, seen, prepare } = swaMeasurementFixture({ defaultFull: false, slidingWindowTokens: 128 });
    expect((await prepare({ measurement: undefined })).slidingWindow).toBe(128);
    expect((await prepare({ measurement: { sequence: 'fresh', swaCacheMode: 'full' } })).slidingWindow).toBe(0);
    expect((await prepare({ measurement: undefined })).slidingWindow).toBe(128);
    expect(seen).toEqual([0, 1, 0]);
    expect(vi.mocked(core.setField).mock.calls.filter(([call]) => call.field === 'swa_full').map(([call]) => call.value)).toEqual([1]);
  });

  it.each([0, undefined])('rejects both arms for a native sliding window of %s before releasing the current context', async slidingWindowTokens => {
    const { core, prepare } = swaMeasurementFixture({ defaultFull: true, slidingWindowTokens });
    const first = await prepare({ measurement: undefined });
    first.cache.validity = 'valid';
    first.cache.checkpoint = { pointer: checkpointAddress, bytes: 64, tokens: [1], positionMin: 0, positionMax: 0 };
    using free = vi.spyOn(core, 'free');
    for (const swaCacheMode of ['full', 'compact'] as const) {
      await expect(prepare({ measurement: { sequence: 'fresh', swaCacheMode } })).rejects.toThrow('unsupported-input');
    }
    expect(first.cache.validity).toBe('valid');
    expect(first.cache.checkpoint?.pointer).toBe(999n);
    expect(free).not.toHaveBeenCalledWith({ pointer: 999n });
    expect(core.api.llama_init_from_model).toHaveBeenCalledOnce();
    expect(core.api.llama_free).not.toHaveBeenCalled();
    expect(core.api.llama_model_load_from_file).toHaveBeenCalledOnce();
  });

  it('rejects incompatible measurements before replacing the context or loading a projector', async () => {
    const { core, prepare } = swaMeasurementFixture({ defaultFull: true, slidingWindowTokens: 128 });
    const first = await prepare({ measurement: undefined });
    first.cache.validity = 'valid';
    const input = request({ debug: 'off' });
    input.measurement = { sequence: 'fresh', swaCacheMode: 'compact' };
    const named = { request: input, signal: undefined, onProgress: () => {} };
    await expect(prepareLiveSession(named)).rejects.toThrow('unsupported-input');
    await expect(prepareAudioSession({ ...named, contextTokens: 4096, audioBackend: 'profile' })).rejects.toThrow('unsupported-input');
    await expect(prepareSession(named)).rejects.toThrow('unsupported-input');
    await expect(prepareGenerationSession({ ...named, request: { ...input, messages: [{ role: 'user', content: [{ type: 'image', blob: new Blob(['image']) }] }] } })).rejects.toThrow('unsupported-input');
    await expect(prepare({ measurement: { ...input.measurement, observation: 'vision' } })).rejects.toThrow('unsupported-input');
    await expect(prepare({ measurement: { ...input.measurement, q2Placement: 'gpu' } })).rejects.toThrow('unsupported-input');
    expect(first.cache.validity).toBe('valid');
    expect(core.api.llama_model_n_swa).not.toHaveBeenCalled();
    expect(core.api.llama_model_load_from_file).toHaveBeenCalledOnce();
    expect(core.api.llama_free).not.toHaveBeenCalled();
    expect(host.load).not.toHaveBeenCalled();
    expect(host.loadAudio).not.toHaveBeenCalled();
  });

  it('rejects an incompatible native field before discarding the current context', async () => {
    const { core, prepare } = swaMeasurementFixture({ defaultFull: true, slidingWindowTokens: 128 });
    const first = await prepare({ measurement: undefined });
    using field = vi.spyOn(core, 'fieldLayout').mockReturnValue({ kind: 'boolean', size: 4, offset: 0n });
    await expect(prepare({ measurement: { sequence: 'fresh', swaCacheMode: 'full' } })).rejects.toThrow('unsupported-input');
    expect(field).toHaveBeenCalledOnce();
    expect(core.api.llama_free).not.toHaveBeenCalled();
    expect((await prepare({ measurement: undefined })).context).toBe(first.context);
  });

  it('stops before context creation when the native parameter does not reflect the arm', async () => {
    const { core, prepare, seen } = swaMeasurementFixture({ defaultFull: true, slidingWindowTokens: 128 });
    vi.mocked(core.setField).mockImplementation(() => {});
    await expect(prepare({ measurement: { sequence: 'fresh', swaCacheMode: 'compact' } })).rejects.toThrow('did not reach the native context parameters');
    expect(seen).toEqual([]);
  });
});

function configurableContextFixture() {
  const core = host.core;
  if (!core) {
    throw new Error('Expected native fixture');
  }
  let allocatedTarget = 0;
  vi.mocked(core.api.llama_model_n_ctx_train).mockResolvedValue(131072);
  vi.mocked(core.setField).mockImplementation(({ name, field, value }) => {
    if (name === 'llama_context_params' && field === 'n_ctx') {
      allocatedTarget = Number(value);
    }
  });
  vi.mocked(core.api.llama_n_ctx).mockImplementation(async () => allocatedTarget);
  const prepare = ({ contextTokens }: { contextTokens: number | undefined }) => prepareGenerationSession({
    request: { ...request({ debug: 'off' }), options: { profile: 'cpu-wasm32', contextTokens } },
    signal: undefined,
    onProgress: () => {},
  });
  const targets = () => vi.mocked(core.setField).mock.calls.filter(([call]) => call.field === 'n_ctx').map(([call]) => call.value);
  return { core, prepare, targets };
}

describe('chat context target changes without weight reload', () => {
  it('retains the legacy target when no preference is set and reuses an explicit equivalent', async () => {
    const { core, prepare, targets } = configurableContextFixture();
    expect((await prepare({ contextTokens: undefined })).contextTokens).toBe(32768);
    expect((await prepare({ contextTokens: 32768 })).contextTokens).toBe(32768);
    expect(targets()).toEqual([32768]);
    expect(core.api.llama_init_from_model).toHaveBeenCalledOnce();
    expect(core.api.llama_free).not.toHaveBeenCalled();
  });

  it('changes only the context and releases stale prefix checkpoints exactly once', async () => {
    const { core, prepare, targets } = configurableContextFixture();
    const first = await prepare({ contextTokens: 65536 });
    first.cache.tokens = [1, 2, 3];
    first.cache.validity = 'valid';
    first.cache.checkpoint = { pointer: checkpointAddress, bytes: 64, tokens: [1], positionMin: 0, positionMax: 0 };
    const free = vi.spyOn(core, 'free');
    const second = await prepare({ contextTokens: 131072 });
    expect(second.contextTokens).toBe(131072);
    expect(second.cache.tokens).toEqual([]);
    expect(second.cache.checkpoint).toBeUndefined();
    expect(free.mock.calls.filter(([call]) => call.pointer === 999n)).toHaveLength(1);
    expect(core.api.llama_free).toHaveBeenCalledExactlyOnceWith(first.context);
    expect(core.api.llama_model_load_from_file).toHaveBeenCalledOnce();
    expect(core.api.llama_model_free).not.toHaveBeenCalled();
    expect(core.api.llama_backend_free).not.toHaveBeenCalled();
    expect(targets()).toEqual([65536, 131072]);
    await prepare({ contextTokens: undefined });
    expect(targets()).toEqual([65536, 131072, 32768]);
    expect(core.api.llama_model_load_from_file).toHaveBeenCalledOnce();
  });

  it('clamps to training capacity without repeatedly rebuilding the same smaller context', async () => {
    const { core, prepare, targets } = configurableContextFixture();
    vi.mocked(core.api.llama_model_n_ctx_train).mockResolvedValue(32768);
    expect((await prepare({ contextTokens: 131072 })).contextTokens).toBe(32768);
    await prepare({ contextTokens: 131072 });
    expect(targets()).toEqual([32768]);
    expect(core.api.llama_init_from_model).toHaveBeenCalledOnce();
  });

  it('remembers the request after native allocation fallback instead of retrying on every generation', async () => {
    const { core, prepare, targets } = configurableContextFixture();
    vi.mocked(core.api.llama_init_from_model).mockResolvedValueOnce(0n).mockResolvedValueOnce(0n).mockResolvedValueOnce(firstContext);
    expect((await prepare({ contextTokens: 65536 })).contextTokens).toBe(32768);
    await prepare({ contextTokens: 65536 });
    expect(targets()).toEqual([65536, 65536, 32768]);
    expect(core.api.llama_init_from_model).toHaveBeenCalledTimes(3);
    expect(core.api.llama_model_load_from_file).toHaveBeenCalledOnce();
  });

  it('reports actual native capacity rather than the requested size', async () => {
    const { core, prepare } = configurableContextFixture();
    vi.mocked(core.api.llama_n_ctx).mockResolvedValue(32768);
    expect((await prepare({ contextTokens: 65536 })).contextTokens).toBe(32768);
  });

  it('retires a model/runtime whose context destructor throws during a resize', async () => {
    const { core, prepare } = configurableContextFixture();
    await prepare({ contextTokens: 65536 });
    const failure = new Error('context destruction failed');
    vi.mocked(core.api.llama_free).mockRejectedValueOnce(failure);
    await expect(prepare({ contextTokens: 131072 })).rejects.toBe(failure);
    expect(core.api.llama_free).toHaveBeenCalledOnce();
    expect(core.api.llama_model_free).toHaveBeenCalledOnce();
    expect(core.api.llama_backend_free).toHaveBeenCalledOnce();
    await prepare({ contextTokens: 131072 });
    expect(core.api.llama_model_load_from_file).toHaveBeenCalledTimes(2);
  });

  it.each([0, -1, 511, 512.5, Infinity, NaN, 1048577])('rejects invalid direct worker target %s before loading weights', async contextTokens => {
    const { core, prepare } = configurableContextFixture();
    await expect(prepare({ contextTokens })).rejects.toThrow();
    expect(core.api.llama_model_load_from_file).not.toHaveBeenCalled();
    expect(core.api.llama_init_from_model).not.toHaveBeenCalled();
  });

  it('preserves the independently bounded audio context even with a larger chat option', async () => {
    const { core, targets } = configurableContextFixture();
    await prepareAudioSession({ request: { ...request({ debug: 'off' }), options: { profile: 'cpu-wasm32', contextTokens: 131072 } }, contextTokens: 4096, audioBackend: 'profile', signal: undefined, onProgress: () => {} });
    expect(targets()).toEqual([4096]);
    expect(core.api.llama_model_load_from_file).toHaveBeenCalledOnce();
  });
});

describe('temporary resident model cache', () => {
  it.each(['opfs', 'host'] as const)('reuses a captured %s snapshot but reloads an equal-metadata replacement', async storageKind => {
    vi.stubGlobal('FileReaderSync', class {
      readAsArrayBuffer(): ArrayBuffer {
        return new ArrayBuffer(1);
      }
    });
    const file = new File(['x'], 'model.gguf', { lastModified: 123 });
    const entry = { relativePath: 'model.gguf', file, storageKind, snapshotId: 'accepted-source' };
    const modelId = storageKind === 'opfs' ? 'user/Model' : 'host/Models/owner/Model:Q4';
    const location = storageKind === 'opfs' ? { kind: 'opfs-user' as const, rootName: 'Model' } : { kind: 'host' as const, directoryId: 'root', repository: 'owner/Model' };
    const resolvedModel = { modelId, location, directory: { files: [entry], primaryFile: entry, projectorFile: undefined } };
    const first = { ...request({ debug: 'off' }), modelId, resolvedModel };
    await prepareSession({ request: first, onProgress: () => {}, signal: undefined });
    await prepareSession({ request: first, onProgress: () => {}, signal: undefined });
    expect(host.core!.api.llama_model_load_from_file).toHaveBeenCalledTimes(1);
    const replaced = { ...entry, snapshotId: 'replacement-source', file: new File(['y'], 'model.gguf', { lastModified: 123 }) };
    await prepareSession({ request: { ...first, resolvedModel: { ...resolvedModel, directory: { files: [replaced], primaryFile: replaced, projectorFile: undefined } } }, onProgress: () => {}, signal: undefined });
    expect(host.core!.api.llama_model_load_from_file).toHaveBeenCalledTimes(2);
    expect(host.core!.api.llama_model_free).toHaveBeenCalledOnce();
  });

  afterEach(() => vi.unstubAllGlobals());

  it('reuses the same registration but reloads replacement files with identical public ID, size and mtime', async () => {
    vi.stubGlobal('FileReaderSync', class {
      readAsArrayBuffer(): ArrayBuffer {
        return new ArrayBuffer(1);
      }
    });
    const model = 'temp/Models';
    const file = new File(['x'], 'model.gguf', { lastModified: 123 });
    const entry = { relativePath: 'model.gguf', file, storageKind: 'temp' as const, registrationRevision: 1 };
    const resolvedModel = { modelId: model, location: { kind: 'temp' as const, rootPath: 'temp/Models' }, directory: { files: [entry], primaryFile: entry, projectorFile: undefined } };
    const first = { ...request({ debug: 'off' }), modelId: model, resolvedModel };
    await prepareSession({ request: first, onProgress: () => {}, signal: undefined });
    expect(host.core!.api.llama_model_load_from_file).toHaveBeenCalledTimes(1);
    await prepareSession({ request: first, onProgress: () => {}, signal: undefined });
    expect(host.core!.api.llama_model_load_from_file).toHaveBeenCalledTimes(1);
    const replacementEntry = { ...entry, registrationRevision: 2, file: new File(['y'], 'model.gguf', { lastModified: 123 }) };
    const replacement = { ...first, resolvedModel: { ...resolvedModel, directory: { files: [replacementEntry], primaryFile: replacementEntry, projectorFile: undefined } } };
    await prepareSession({ request: replacement, onProgress: () => {}, signal: undefined });
    expect(host.core!.api.llama_model_load_from_file).toHaveBeenCalledTimes(2);
    expect(host.core!.api.llama_model_free).toHaveBeenCalledTimes(1);
    // Releasing the runtime does not require an independent worker-side registry.
    await releaseSession({ releaseRuntime: true });
    await prepareSession({ request: replacement, onProgress: () => {}, signal: undefined });
    expect(host.core!.api.llama_model_load_from_file).toHaveBeenCalledTimes(3);
  });

  it('keeps resident File identity across a confirmed saved name and reloads a distinct source with equal file metadata', async () => {
    vi.stubGlobal('FileReaderSync', class {
      readAsArrayBuffer(): ArrayBuffer {
        return new ArrayBuffer(1);
      }
    });
    const file = new File(['x'], 'Model.gguf', { lastModified: 123 });
    const entry = { relativePath: 'Model.gguf', file, storageKind: 'temp' as const, registrationRevision: 1 };
    const modelId = '~user/Repo/Model';
    const resolvedModel = { modelId, location: { kind: 'local-files' as const, rootPath: 'temp/Repo', sourceId: 'first-source', rootName: 'Repo', savedRootName: undefined }, directory: { files: [entry], primaryFile: entry, projectorFile: undefined } };
    const first = { ...request({ debug: 'off' }), modelId, resolvedModel };
    const changes = vi.fn();
    using _models = { [Symbol.dispose]: subscribeWorkerLoadedModelsChanged({ listener: () => changes(readNativeLoadedModels({ sourceScopeId: undefined })) }) };
    await prepareSession({ request: first, onProgress: () => {}, signal: undefined });
    const saved = { ...first, modelId: 'user/Repo-2/Model', resolvedModel: { ...resolvedModel, modelId: 'user/Repo-2/Model', location: { ...resolvedModel.location, savedRootName: 'Repo-2' } } };
    await prepareSession({ request: saved, onProgress: () => {}, signal: undefined });
    expect(changes.mock.calls).toEqual([[{ loadedModelCount: 1, modelIds: [modelId] }], [{ loadedModelCount: 1, modelIds: [saved.modelId] }]]);
    expect(host.core!.api.llama_model_load_from_file).toHaveBeenCalledTimes(1);
    expect(host.core!.api.llama_model_free).not.toHaveBeenCalled();
    const replacement = { ...saved, resolvedModel: { ...saved.resolvedModel, location: { ...saved.resolvedModel.location, sourceId: 'different-source' } } };
    await prepareSession({ request: replacement, onProgress: () => {}, signal: undefined });
    expect(host.core!.api.llama_model_load_from_file).toHaveBeenCalledTimes(2);
    expect(host.core!.api.llama_model_free).toHaveBeenCalledTimes(1);
  });

  it('does not substitute the resident model when a temporary source is absent', async () => {
    await expect(prepareSession({ request: { ...request({ debug: 'off' }), modelId: 'temp/missing' }, onProgress: () => {}, signal: undefined })).rejects.toThrow('missing-model');
    expect(host.core!.api.llama_model_load_from_file).not.toHaveBeenCalled();
  });
});

describe('immutable vision storage identity', () => {
  function modernProjectors({ autoMode }: { autoMode: 'retain-checked' | 'legacy-expand' }): void {
    host.load.mockImplementation(async ({ debug, visionBf16Storage }) => {
      const release = vi.fn(async () => {});
      releases.push(release);
      const selectedMode = visionBf16Storage ?? autoMode;
      return { pointer: BigInt(100 + releases.length) as MtmdContext, debug, release, purpose: 'chat', visionStorage: { preference: visionBf16Storage ?? 'default', selectedMode, contextRequestedMode: selectedMode, capability: 'available', status: 'initialized', apiVersion: 1, evidence: 'requested-policy-only', reason: visionBf16Storage === undefined ? autoMode === 'legacy-expand' ? 'auto-retention-refused' : 'auto-review' : 'explicit' } };
    });
  }

  it('reuses equal effective modes and replaces only the projector on both storage transitions', async () => {
    modernProjectors({ autoMode: 'retain-checked' });
    const first = request({ debug: 'off' });
    const a = await prepareSession({ request: first, signal: undefined, onProgress: () => {} });
    const same = request({ debug: 'off' });
    same.options.visionBf16Storage = 'retain-checked';
    const b = await prepareSession({ request: same, signal: undefined, onProgress: () => {} });
    expect(b.projector).toBe(a.projector);
    expect(host.load).toHaveBeenCalledOnce();
    const legacy = request({ debug: 'off' });
    legacy.options.visionBf16Storage = 'legacy-expand';
    const c = await prepareSession({ request: legacy, signal: undefined, onProgress: () => {} });
    const d = await prepareSession({ request: first, signal: undefined, onProgress: () => {} });
    expect(c.projector).not.toBe(a.projector);
    expect(d.projector).not.toBe(c.projector);
    expect(host.load).toHaveBeenCalledTimes(3);
    expect(releases[0]).toHaveBeenCalledOnce();
    expect(releases[1]).toHaveBeenCalledOnce();
    expect(a.core.api.llama_model_load_from_file).toHaveBeenCalledOnce();
    expect(a.core.api.llama_init_from_model).toHaveBeenCalledOnce();
    expect(a.core.api.llama_free).not.toHaveBeenCalled();
  });

  it('reuses an automatically expanded projector across automatic loads and preserves the LM on explicit retain', async () => {
    modernProjectors({ autoMode: 'legacy-expand' });
    const auto = request({ debug: 'off' });
    const a = await prepareSession({ request: auto, signal: undefined, onProgress: () => {} });
    const b = await prepareSession({ request: auto, signal: undefined, onProgress: () => {} });
    expect(b.projector).toBe(a.projector);
    expect(b.projectorStorage).toMatchObject({ preference: 'default', selectedMode: 'legacy-expand', reason: 'auto-retention-refused' });
    expect(host.load).toHaveBeenCalledOnce();
    const retain = request({ debug: 'off' });
    retain.options.visionBf16Storage = 'retain-checked';
    const c = await prepareSession({ request: retain, signal: undefined, onProgress: () => {} });
    expect(c.projector).not.toBe(a.projector);
    expect(a.core.api.llama_model_load_from_file).toHaveBeenCalledOnce();
    expect(c.context).toBe(a.context);
  });

  it('does not reload or probe the retained projector when only text is requested after a mode change', async () => {
    modernProjectors({ autoMode: 'retain-checked' });
    const image = request({ debug: 'off' });
    image.messages[0]!.content = [{ type: 'image', blob: new Blob(['fixture']) }];
    const a = await prepareGenerationSession({ request: image, signal: undefined, onProgress: () => {} });
    const text = request({ debug: 'off' });
    text.options.visionBf16Storage = 'legacy-expand';
    const b = await prepareGenerationSession({ request: text, signal: undefined, onProgress: () => {} });
    expect(b.projector).toBe(0n);
    expect(b.projectorStorage).toBeUndefined();
    expect(b.context).toBe(a.context);
    expect(host.load).toHaveBeenCalledOnce();
    expect(releases[0]).not.toHaveBeenCalled();
    expect(a.core.api.llama_model_load_from_file).toHaveBeenCalledOnce();
    expect(a.core.api.llama_init_from_model).toHaveBeenCalledOnce();
  });
});
