import { resolveModel } from './runtime/model-resolution';
import { createResolvedModelForTest } from './test-utils/resolved-model.test-support';
import { Blob as NodeBlob } from 'node:buffer';
import { createPerformanceRunner } from './performance/runner';
import { performancePlan, performanceEnvironment, performanceReport } from './test-utils/performance.test-support';
import { createAudioPreviewRequests } from '@/features/audio-generation/preview-requests';
import { defaultAudioParameters } from '@/features/audio-generation/types';
import { audioResult } from '@/features/audio-generation/test-utils/wav.test-support';
import { listStoredModels, removeStoredModel } from './runtime/model-store';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { llamaCppSharedMultiResidentRole, llamaCppSharedResourcesRole, llamaCppSharedWorkerPageNamePrefix, llamaCppSharedWorkerRole, modelReleaseAdmissionMs, type LlamaCppWorkerClient } from './worker/types';
import type { observeSharedInferenceWorkers } from '@/logic/shared-inference-worker-discovery';
import { LlamaCppBrowserError, type GenerationResult } from './types';
import type { LlamaCppPerformanceScope, LlamaCppBrowserService } from './service-contract';
import { DEFAULT_SETTINGS } from '@/01-models/types';
import type { storageService } from '@/storage/service';
import type { ProfileCapabilities } from './runtime/profile-capabilities';
import type { DeletionPlan } from './runtime/deletion-plan';
const worker = vi.hoisted(() => ({ live: vi.fn<LlamaCppWorkerClient['live']>(), interruptLive: vi.fn<LlamaCppWorkerClient['interruptLive']>(), releaseRuntime: vi.fn<LlamaCppWorkerClient['releaseRuntime']>(), prepareModel: vi.fn<LlamaCppWorkerClient['prepareModel']>(), generateAudio: vi.fn<LlamaCppWorkerClient['generateAudio']>(), subscribeDisposed: vi.fn<LlamaCppWorkerClient['subscribeDisposed']>(), probeProfiles: vi.fn<LlamaCppWorkerClient['probeProfiles']>(), listModelEntries: vi.fn<LlamaCppWorkerClient['listModelEntries']>(), importModel: vi.fn<LlamaCppWorkerClient['importModel']>(), removeModel: vi.fn<LlamaCppWorkerClient['removeModel']>(), generate: vi.fn<LlamaCppWorkerClient['generate']>(), canReuse: vi.fn(() => true), dispose: vi.fn() }));
const resourceWorker = vi.hoisted(() => ({
  subscribeSharedRuntimeActivity: vi.fn<NonNullable<LlamaCppWorkerClient['subscribeSharedRuntimeActivity']>>(),
  inspectRuntimeMemory: vi.fn<NonNullable<LlamaCppWorkerClient['inspectRuntimeMemory']>>(),
  getLoadedModels: vi.fn<NonNullable<LlamaCppWorkerClient['getLoadedModels']>>(),
  getModelActivity: vi.fn<NonNullable<LlamaCppWorkerClient['getModelActivity']>>(),
  getSharedWorkerName: vi.fn<NonNullable<LlamaCppWorkerClient['getSharedWorkerName']>>(),
  getDedicatedLoadedModels: vi.fn<NonNullable<LlamaCppWorkerClient['getDedicatedLoadedModels']>>(),
  releaseLoadedModel: vi.fn<NonNullable<LlamaCppWorkerClient['releaseLoadedModel']>>(),
  releaseSharedLoadedModel: vi.fn<NonNullable<LlamaCppWorkerClient['releaseSharedLoadedModel']>>(),
}));
const confirmRelease = vi.hoisted(() => vi.fn<({ signal }: { signal: AbortSignal | undefined }) => Promise<void>>());
const factory = vi.hoisted(() => vi.fn(() => ({ ...worker, ...resourceWorker })));
const mutationLock = vi.hoisted(() => vi.fn());
const observeWorkers = vi.hoisted(() => vi.fn<typeof observeSharedInferenceWorkers>());
const openSharedConnection = vi.hoisted(() => vi.fn());
vi.mock('@/features/llama-cpp-browser/worker/client', () => ({ confirmMeasurementWorkerRelease: confirmRelease, createLlamaCppWorkerClient: factory }));
vi.mock('@/logic/shared-inference-worker-discovery', () => ({ observeSharedInferenceWorkers: observeWorkers }));
vi.mock('@/utils/shared-worker-connection', async importOriginal => ({
  ...await importOriginal<typeof import('@/utils/shared-worker-connection')>(),
  openSharedWorkerConnection: openSharedConnection,
}));
vi.mock('./runtime/model-store', () => ({ listStoredModels: vi.fn(), removeStoredModel: vi.fn() }));
vi.mock('./runtime/model-mutation-lock', async importOriginal => ({
  ...await importOriginal<typeof import('./runtime/model-mutation-lock')>(),
  withModelMutationLock: mutationLock,
}));
vi.mock('./runtime/model-resolution', () => ({ resolveModel: vi.fn() }));
let service: LlamaCppBrowserService;
let storage: typeof storageService;

beforeEach(async () => {
  vi.resetModules();
  vi.resetAllMocks();
  confirmRelease.mockResolvedValue(undefined);
  vi.stubGlobal('SharedWorker', vi.fn());
  observeWorkers.mockReturnValue(() => {});
  mutationLock.mockImplementation(async ({ operation }: { operation: () => Promise<unknown> }) => operation());
  vi.mocked(resolveModel).mockImplementation(async ({ modelId }) => createResolvedModelForTest({ modelId, relativePath: 'model.gguf' }));
  storage = (await import('@/storage/service')).storageService;
  vi.spyOn(storage, 'loadSettings').mockResolvedValue(null);
  worker.subscribeDisposed.mockReturnValue(() => {});
  worker.probeProfiles.mockResolvedValue({
    recommended: 'cpu-wasm32',
    profiles: [
      { profile: 'cpu-wasm32', status: 'available' }, { profile: 'webgpu-wasm64-jspi', status: 'available' },
    ],
  });
  worker.canReuse.mockReturnValue(true);
  vi.mocked(listStoredModels).mockResolvedValue([]);
  vi.mocked(removeStoredModel).mockResolvedValue('deleted');
  worker.live.mockImplementation(async ({ request }) => {
    switch (request.type) {
    case 'open': return { type: 'opened', sessionId: request.sessionId, inputSampleRate: 16000, outputSampleRate: 24000, vision: 'available', contextTokens: 8192 };
    case 'command': return { type: 'accepted' };
    default: {
      const exhaustive: never = request;
      throw new Error(String(exhaustive));
    }
    }
  });
  worker.interruptLive.mockResolvedValue(undefined);
  worker.releaseRuntime.mockResolvedValue(undefined);
  worker.prepareModel.mockResolvedValue(undefined);
  worker.generateAudio.mockResolvedValue(audioResult());
  worker.listModelEntries.mockResolvedValue([]);
  worker.generate.mockResolvedValue({ content: '', reasoningContent: '', toolCalls: [], finishReason: 'stop' });
  service = (await import('./index-hosted')).llamaCppBrowserService;
  vi.spyOn(console, 'log').mockImplementation(() => {});
});

afterEach(() => {
  service.release();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

function input(): Parameters<LlamaCppBrowserService['generate']>[0]['input'] {
  return {
    modelId: 'user/local',
    messages: [{ role: 'user', content: 'original' }],
    temperature: 0,
    topP: 1,
    maxTokens: 5,
    presencePenalty: 0,
    frequencyPenalty: 0,
    stop: [],
  };
}

function deletionPlan(): DeletionPlan {
  const folder = {
    kind: 'directory',
    name: 'local',
    getDirectoryHandle: vi.fn(),
    getFileHandle: vi.fn(),
    removeEntry: vi.fn(),
    async *entries() {},
  } as unknown as FileSystemDirectoryHandle;
  return {
    target: { kind: 'model', modelId: 'user/local', location: { kind: 'opfs-user', rootName: 'local' } },
    folder,
    parent: folder,
    rootName: 'local',
    selectedRelativePaths: [],
    sharedProjector: undefined,
    files: [],
  };
}

describe('serialized hosted model service', () => {
  it('defaults to browser feature detection without an explicitly chosen profile', () => {
    expect(service.getOptions()).toEqual({ profile: 'auto' });
  });

  it('publishes validated option snapshots immediately and on changes until unsubscribed', () => {
    const listener = vi.fn<Parameters<LlamaCppBrowserService['subscribeOptions']>[0]['listener']>();
    const unsubscribe = service.subscribeOptions({ listener });
    expect(listener).toHaveBeenLastCalledWith({ options: { profile: 'auto' } });
    service.setOptions({ options: { profile: 'cpu-wasm32' } });
    expect(listener).toHaveBeenLastCalledWith({ options: { profile: 'cpu-wasm32' } });
    expect(listener.mock.calls[0]?.[0].options).toEqual({ profile: 'auto' });
    unsubscribe();
    unsubscribe();
    service.setOptions({ options: { profile: 'webgpu-wasm32-asyncify' } });
    expect(listener).toHaveBeenCalledTimes(2);
    expect(factory).not.toHaveBeenCalled();
  });

  it('isolates option snapshots from observers and callers', () => {
    const mutate = service.subscribeOptions({
      listener: ({ options }) => {
        options.profile = 'webgpu-wasm64-jspi';
      },
    });
    const listener = vi.fn<Parameters<LlamaCppBrowserService['subscribeOptions']>[0]['listener']>();
    const unsubscribe = service.subscribeOptions({ listener });
    const options = { profile: 'webgpu-wasm32-asyncify' as const };
    service.setOptions({ options });
    expect(service.getOptions()).toEqual(options);
    expect(listener).toHaveBeenLastCalledWith({ options });
    service.getOptions().profile = 'cpu-wasm32';
    expect(service.getOptions()).toEqual(options);
    mutate();
    unsubscribe();
  });

  it('does not publish or change options when validation rejects an update', () => {
    const listener = vi.fn<Parameters<LlamaCppBrowserService['subscribeOptions']>[0]['listener']>();
    const unsubscribe = service.subscribeOptions({ listener });
    const invalid = { profile: 'auto' as const, unknownOption: true };
    expect(() => service.setOptions({ options: invalid })).toThrow();
    expect(service.getOptions()).toEqual({ profile: 'auto' });
    expect(listener).toHaveBeenCalledOnce();
    unsubscribe();
  });

  it('does not let a failed option observer interrupt another observer or the update', () => {
    const failing = vi.fn<Parameters<LlamaCppBrowserService['subscribeOptions']>[0]['listener']>();
    const stopFailing = service.subscribeOptions({ listener: failing });
    const listener = vi.fn<Parameters<LlamaCppBrowserService['subscribeOptions']>[0]['listener']>();
    const unsubscribe = service.subscribeOptions({ listener });
    failing.mockImplementation(() => {
      throw new Error('Observer failed');
    });
    expect(() => service.setOptions({ options: { profile: 'cpu-wasm32' } })).not.toThrow();
    expect(listener).toHaveBeenLastCalledWith({ options: { profile: 'cpu-wasm32' } });
    expect(service.getOptions()).toEqual({ profile: 'cpu-wasm32' });
    stopFailing();
    unsubscribe();
  });

  it('does not retain an observer that throws while subscribing', () => {
    const failing = vi.fn(() => {
      throw new Error('Cannot subscribe');
    });
    expect(() => service.subscribeOptions({ listener: failing })).toThrow('Cannot subscribe');
    service.setOptions({ options: { profile: 'cpu-wasm32' } });
    expect(failing).toHaveBeenCalledOnce();
  });

  it('resolves auto on the same Worker before passing a concrete generation profile', async () => {
    await service.probeProfiles({ signal: undefined });
    await service.generate({ input: input(), onEvent: () => {}, signal: undefined });
    expect(worker.probeProfiles).toHaveBeenCalledOnce();
    expect(worker.generate.mock.calls[0]?.[0].request.options.profile).toBe('cpu-wasm32');
    expect(factory).toHaveBeenCalledOnce();
  });

  it('cancels only a UI observer and preserves the shared Worker and probe result', async () => {
    const gate = Promise.withResolvers<Awaited<ReturnType<LlamaCppWorkerClient['probeProfiles']>>>();
    worker.probeProfiles.mockReturnValueOnce(gate.promise);
    const controller = new AbortController();
    const observer = service.probeProfiles({ signal: controller.signal });
    await vi.waitFor(() => expect(worker.probeProfiles).toHaveBeenCalledOnce());
    controller.abort();
    await expect(observer).rejects.toThrow('aborted');
    expect(worker.dispose).not.toHaveBeenCalled();
    expect(worker.probeProfiles).toHaveBeenCalledWith({ signal: undefined });
    gate.resolve({ recommended: 'cpu-wasm32', profiles: [{ profile: 'cpu-wasm32', status: 'available' }] });
    await vi.waitFor(() => expect(service.getProfileState().status).toBe('ready'));
    await service.generate({ input: input(), onEvent: () => {}, signal: undefined });
    expect(worker.probeProfiles).toHaveBeenCalledOnce();
  });

  it('invalidates reported capabilities when the Worker is disposed and probes its replacement', async () => {
    await service.probeProfiles({ signal: undefined });
    expect(service.getProfileState().status).toBe('ready');
    worker.subscribeDisposed.mock.calls[0]?.[0].listener();
    expect(service.getProfileState()).toEqual({ status: 'idle' });
    await service.generate({ input: input(), onEvent: () => {}, signal: undefined });
    expect(factory).toHaveBeenCalledTimes(2);
    expect(worker.probeProfiles).toHaveBeenCalledTimes(2);
  });

  it('does not start inference or silently substitute an unavailable explicit profile', async () => {
    service.setOptions({ options: { profile: 'webgpu-wasm32-jspi' } });
    await expect(service.generate({ input: input(), onEvent: () => {}, signal: undefined })).rejects.toThrow('unavailable');
    expect(worker.generate).not.toHaveBeenCalled();
  });

  it('keeps a terminal probe failure visible and retries only when explicitly requested', async () => {
    worker.probeProfiles.mockRejectedValueOnce(new LlamaCppBrowserError({ code: 'worker-failed' }));
    await expect(service.probeProfiles({ signal: undefined })).rejects.toThrow('worker-failed');
    expect(service.getProfileState()).toEqual({ status: 'error', code: 'worker-failed' });
    expect(service.getState()).toEqual({ status: 'idle' });
    expect(worker.probeProfiles).toHaveBeenCalledOnce();
    await service.probeProfiles({ signal: undefined });
    expect(service.getProfileState().status).toBe('ready');
    expect(factory).toHaveBeenCalledTimes(2);
  });

  it('does not clear an unrelated model-operation error when inspecting capabilities', async () => {
    worker.generate.mockRejectedValueOnce(new LlamaCppBrowserError({ code: 'invalid-gguf' }));
    await expect(service.generate({ input: input(), onEvent: () => {}, signal: undefined })).rejects.toThrow('invalid-gguf');
    await service.probeProfiles({ signal: undefined });
    expect(service.getState()).toEqual({ status: 'error', code: 'invalid-gguf' });
  });

  it('does not reuse or publish a released probe and retains the newer pending probe', async () => {
    const old = Promise.withResolvers<Awaited<ReturnType<LlamaCppWorkerClient['probeProfiles']>>>();
    const fresh = Promise.withResolvers<Awaited<ReturnType<LlamaCppWorkerClient['probeProfiles']>>>();
    worker.probeProfiles.mockReturnValueOnce(old.promise).mockReturnValueOnce(fresh.promise);
    const first = service.probeProfiles({ signal: undefined });
    const failed = expect(first).rejects.toThrow('worker-failed');
    await vi.waitFor(() => expect(worker.probeProfiles).toHaveBeenCalledOnce());
    service.release();
    const second = service.probeProfiles({ signal: undefined });
    old.resolve({ recommended: 'webgpu-wasm64-jspi', profiles: [{ profile: 'webgpu-wasm64-jspi', status: 'available' }] });
    await failed;
    await vi.waitFor(() => expect(worker.probeProfiles).toHaveBeenCalledTimes(2));
    const third = service.probeProfiles({ signal: undefined });
    fresh.resolve({ recommended: 'cpu-wasm32', profiles: [{ profile: 'cpu-wasm32', status: 'available' }] });
    await second;
    await third;
    expect(worker.probeProfiles).toHaveBeenCalledTimes(2);
    expect(service.getProfileState()).toMatchObject({ status: 'ready', capabilities: { recommended: 'cpu-wasm32' } });
  });

  it('returns a cached report while generation owns the Worker lane', async () => {
    const gate = Promise.withResolvers<GenerationResult>();
    worker.generate.mockReturnValueOnce(gate.promise);
    const generating = service.generate({ input: input(), onEvent: () => {}, signal: undefined });
    await vi.waitFor(() => expect(worker.generate).toHaveBeenCalledOnce());
    await expect(service.probeProfiles({ signal: undefined })).resolves.toMatchObject({ recommended: 'cpu-wasm32' });
    expect(worker.probeProfiles).toHaveBeenCalledOnce();
    expect(service.getState().status).toBe('working');
    gate.resolve({ content: '', reasoningContent: '', toolCalls: [], finishReason: 'stop' });
    await generating;
  });

  it('snapshots inputs and options before entering the single Worker lane', async () => {
    let finish: () => void = () => {};
    worker.generate.mockImplementationOnce(() => new Promise<GenerationResult>(resolve => {
      finish = () => resolve({ content: '', reasoningContent: '', toolCalls: [], finishReason: 'stop' });
    }));
    const first = service.generate({ input: input(), onEvent: () => {}, signal: undefined });
    await vi.waitFor(() => expect(worker.generate).toHaveBeenCalledOnce());
    service.setOptions({ options: { profile: 'cpu-wasm32' } });
    const pendingInput = input();
    const second = service.generate({ input: pendingInput, onEvent: () => {}, signal: undefined });
    pendingInput.messages[0]!.content = 'mutated';
    service.setOptions({ options: { profile: 'webgpu-wasm64-jspi' } });
    expect(worker.generate).toHaveBeenCalledOnce();
    finish();
    await first;
    await second;
    expect(worker.generate).toHaveBeenCalledTimes(2);
    expect(worker.generate.mock.calls[1]?.[0].request.messages).toEqual([{ role: 'user', content: 'original' }]);
    expect(worker.generate.mock.calls[1]?.[0].request.options).toEqual({ profile: 'cpu-wasm32' });
    expect(factory).toHaveBeenCalledOnce();
  });

  it('does not run a cancelled queued request and continues the lane afterward', async () => {
    let finish: () => void = () => {};
    worker.generate.mockImplementationOnce(() => new Promise<GenerationResult>(resolve => {
      finish = () => resolve({ content: '', reasoningContent: '', toolCalls: [], finishReason: 'stop' });
    }));
    const first = service.generate({ input: input(), onEvent: () => {}, signal: undefined });
    await vi.waitFor(() => expect(worker.generate).toHaveBeenCalledOnce());
    const controller = new AbortController();
    const second = service.generate({ input: input(), onEvent: () => {}, signal: controller.signal });
    controller.abort();
    finish();
    await first;
    await expect(second).rejects.toThrow('aborted');
    expect(worker.generate).toHaveBeenCalledOnce();
    expect(await service.listModelEntries({ signal: undefined })).toEqual([]);
  });

  it('terminates failed runtime ownership and preserves the error details alongside its code', async () => {
    worker.generate.mockRejectedValueOnce(new Error('private prompt, private file and native details'));
    await expect(service.generate({ input: input(), onEvent: () => {}, signal: undefined })).rejects.toMatchObject({
      message: expect.stringContaining(`\
llama.cpp browser: runtime-error
Error: private prompt, private file and native details`),
    });
    expect(service.getState()).toEqual({ status: 'error', code: 'runtime-error' });
    expect(worker.dispose).toHaveBeenCalledOnce();
    expect(JSON.stringify(vi.mocked(console.log).mock.calls)).toContain('private prompt, private file and native details');
    await service.listModelEntries({ signal: undefined });
    expect(factory).toHaveBeenCalledOnce();
    expect(service.getState()).toEqual({ status: 'error', code: 'runtime-error' });
  });

  it('lists and deletes storage without waiting for an active inference request', async () => {
    const gate = Promise.withResolvers<GenerationResult>();
    worker.generate.mockImplementationOnce(() => gate.promise);
    const generating = service.generate({ input: input(), onEvent: () => {}, signal: undefined });
    await vi.waitFor(() => expect(worker.generate).toHaveBeenCalledOnce());
    expect(await service.listModelEntries({ signal: undefined })).toEqual([]);
    const plan = deletionPlan();
    expect(await service.removeModel({ plan, signal: undefined })).toBe('deleted');
    expect(mutationLock).toHaveBeenCalledOnce();
    expect(removeStoredModel).toHaveBeenCalledWith({ plan });
    expect(worker.removeModel).not.toHaveBeenCalled();
    expect(worker.dispose).not.toHaveBeenCalled();
    gate.resolve({ content: '', reasoningContent: '', toolCalls: [], finishReason: 'stop' });
    await generating;
  });

  it('does not let a model-list observer turn a completed deletion into a storage failure', async () => {
    worker.removeModel.mockResolvedValue('deleted');
    const unsubscribe = service.subscribeModelList({
      listener: () => {
        throw new Error('private observer details');
      },
    });
    await expect(service.removeModel({ plan: deletionPlan(), signal: undefined })).resolves.toBe('deleted');
    expect(worker.dispose).not.toHaveBeenCalled();
    expect(service.getState()).toEqual({ status: 'idle' });
    expect(JSON.stringify(vi.mocked(console.log).mock.calls)).not.toContain('private observer');
    unsubscribe();
  });
});

describe('resident Worker reuse at the service boundary', () => {
  it.each(['direct', 'scoped'] as const)('distinguishes %s host setup from the first Worker prefill even with identical counters', async kind => {
    const request = { input: input(), onEvent: () => {}, signal: undefined };
    worker.generate.mockImplementationOnce(async ({ onProgress }) => {
      const progress = { phase: 'prefill', completed: 0, total: 0 } as const;
      expect(service.getState()).toMatchObject({ status: 'working', progress, awaitingSession: true });
      onProgress({ progress });
      expect(service.getState()).toEqual({ status: 'working', progress });
      return { content: '', reasoningContent: '', toolCalls: [], finishReason: 'stop' };
    });
    if (kind === 'direct') {
      await service.generate(request);
    } else {
      await service.runGenerationOperation({
        modelId: request.input.modelId,
        signal: undefined,
        operation: async ({ scope }) => {
          await scope.generate(request);
        },
      });
    }
    expect(worker.generate).toHaveBeenCalledOnce();
  });

  it('keeps a cleanly cancelled Worker and does not claim to reload on every request', async () => {
    worker.generate.mockRejectedValueOnce(new LlamaCppBrowserError({ code: 'aborted' }));
    const states: string[] = [];
    const stop = service.subscribe({
      listener: ({ state }) => {
        if (state.status === 'working') {
          states.push(state.progress.phase);
        }
      },
    });
    await expect(service.generate({ input: input(), onEvent: () => {}, signal: undefined })).rejects.toThrow('aborted');
    expect(worker.dispose).not.toHaveBeenCalled();
    expect(service.getState()).toEqual({ status: 'idle' });
    await service.generate({ input: input(), onEvent: () => {}, signal: undefined });
    expect(factory).toHaveBeenCalledOnce();
    expect(states).toEqual(['prefill', 'prefill']);
    stop();
  });

  it('recreates a physically terminated Worker after cancellation timeout', async () => {
    worker.generate.mockImplementationOnce(async () => {
      worker.canReuse.mockReturnValue(false);
      throw new LlamaCppBrowserError({ code: 'aborted' });
    });
    await expect(service.generate({ input: input(), onEvent: () => {}, signal: undefined })).rejects.toThrow('aborted');
    expect(worker.dispose).toHaveBeenCalledOnce();
    worker.canReuse.mockReturnValue(true);
    await service.generate({ input: input(), onEvent: () => {}, signal: undefined });
    expect(factory).toHaveBeenCalledTimes(2);
  });

  it('keeps weights after a prompt exceeds the allocated context', async () => {
    worker.generate.mockRejectedValueOnce(new LlamaCppBrowserError({ code: 'context-full' }));
    await expect(service.generate({ input: input(), onEvent: () => {}, signal: undefined })).rejects.toThrow('context-full');
    await service.generate({ input: input(), onEvent: () => {}, signal: undefined });
    expect(worker.dispose).not.toHaveBeenCalled();
    expect(factory).toHaveBeenCalledOnce();
  });
});

describe('failed preparation runtime is not reused by generation', () => {
  it('disposes after a native preparation trap and reacquires a worker for the next public send', async () => {
    worker.prepareModel.mockRejectedValueOnce(new WebAssembly.RuntimeError('context destruction trap'));
    await expect(service.prepareModel({ modelId: 'user/local', signal: undefined })).rejects.toThrow('runtime-error');
    expect(worker.dispose).toHaveBeenCalledOnce();
    expect(factory).toHaveBeenCalledOnce();
    await expect(service.generate({ input: input(), onEvent: () => {}, signal: undefined })).resolves.toHaveProperty('finishReason', 'stop');
    expect(factory).toHaveBeenCalledTimes(2);
    expect(worker.probeProfiles).toHaveBeenCalledTimes(2);
  });
});

describe('tool work holds the generation lane', () => {
  it('keeps queued requests behind tool completion and the following model turn', async () => {
    let finish: () => void = () => {};
    const blocked = new Promise<void>(resolve => {
      finish = resolve;
    });
    let turns = 0;
    const first = service.runGenerationOperation({
      signal: undefined,
      operation: async ({ scope }) => {
        await scope.generate({ input: input(), onEvent: () => {}, signal: undefined });
        turns++;
        await blocked;
        await scope.generate({ input: input(), onEvent: () => {}, signal: undefined });
      },
    });
    await vi.waitFor(() => expect(turns).toBe(1));
    expect(await service.prepareModel({ modelId: 'user/other', signal: undefined })).toBe('skipped-busy');
    expect(worker.prepareModel).not.toHaveBeenCalled();
    const second = service.generate({ input: input(), onEvent: () => {}, signal: undefined });
    expect(worker.generate).toHaveBeenCalledOnce();
    finish();
    await first;
    await second;
    expect(worker.generate).toHaveBeenCalledTimes(3);
  });

  it('service cancellation reaches tool work and waits for it to settle before accepting the next request', async () => {
    let releaseTool: () => void = () => {};
    const blocked = new Promise<void>(resolve => {
      releaseTool = resolve;
    });
    let toolSignal: AbortSignal | undefined;
    const first = service.runGenerationOperation({
      signal: undefined,
      operation: async ({ scope }) => {
        await scope.generate({ input: input(), onEvent: () => {}, signal: undefined });
        toolSignal = scope.signal;
        await blocked;
        await scope.generate({ input: input(), onEvent: () => {}, signal: undefined });
      },
    });
    const rejected = expect(first).rejects.toThrow('aborted');
    await vi.waitFor(() => expect(toolSignal).toBeDefined());
    service.cancel();
    expect(toolSignal?.aborted).toBe(true);
    const second = service.generate({ input: input(), onEvent: () => {}, signal: undefined });
    expect(worker.generate).toHaveBeenCalledOnce();
    releaseTool();
    await rejected;
    await second;
    expect(worker.generate).toHaveBeenCalledTimes(2);
  });
});

describe('model-scoped worker routing', () => {
  it('observes existing Shared routes without local inference and releases them through their own connections', async () => {
    const { llamaCppBrowserResources: resources } = await import('./index-hosted');
    const { setBrowserInferenceWorkerPreferences } = await import('@/logic/browser-inference-worker-config');
    const change = vi.fn();
    const stop = vi.fn();
    observeWorkers.mockReturnValue(stop);
    setBrowserInferenceWorkerPreferences({ modes: { llamaCppBrowser: 'dedicated' }, modelPlacement: undefined });
    using _subscription = { [Symbol.dispose]: resources.subscribe({ listener: change }) };
    expect(observeWorkers).not.toHaveBeenCalled();
    setBrowserInferenceWorkerPreferences({ modes: undefined, modelPlacement: undefined });
    const announce = observeWorkers.mock.lastCall![0].listener;
    const namePrefix = llamaCppSharedWorkerPageNamePrefix();
    const mixedName = `${namePrefix}${'a'.repeat(64)}`;
    const singleName = `${namePrefix}${'b'.repeat(64)}`;

    function attach({ busy, loadedModelIds, loadingModelIds }: { busy: boolean, loadedModelIds: string[], loadingModelIds: string[] }) {
      const endpoint = new EventTarget();
      const lifetime = new AbortController();
      const remote = {
        readResourceSnapshot: vi.fn(async () => ({ resident: true, busy, models: { loadedModelCount: loadedModelIds.length, modelIds: loadedModelIds }, activity: { loadingModelIds, runningModelIds: [] } })),
        releaseLoadedModel: vi.fn(async () => 'released'),
        stopAndReleaseRuntime: vi.fn(async () => {}),
        inspectRuntimeMemory: vi.fn(async () => ({ wasmCapacityBytes: 2 ** 30, runtimeProfiles: ['cpu-wasm32'], loadedModelCount: loadedModelIds.length, modelIds: loadedModelIds })),
      };
      const connection = {
        endpoint,
        signal: lifetime.signal,
        close: vi.fn(() => lifetime.abort()),
        call: ({ operation }: { operation(input: { remote: typeof remote }): Promise<unknown> }) => operation({ remote }),
      };
      openSharedConnection.mockResolvedValueOnce(connection);
      return { endpoint, remote, connection };
    }
    const mixed = attach({ busy: true, loadedModelIds: ['user/mixed'], loadingModelIds: ['user/loading'] });
    const single = attach({ busy: false, loadedModelIds: ['user/single'], loadingModelIds: [] });
    announce({ name: `${namePrefix}local:${'c'.repeat(64)}`, role: llamaCppSharedWorkerRole });
    const anotherDeployment = mixedName.replace(/:[^:]+:([0-9a-f]{64})$/, ':other-installation:$1');
    announce({ name: anotherDeployment, role: llamaCppSharedMultiResidentRole });
    announce({ name: mixedName, role: llamaCppSharedMultiResidentRole });
    announce({ name: mixedName, role: llamaCppSharedMultiResidentRole });
    announce({ name: singleName, role: llamaCppSharedWorkerRole });

    await vi.waitFor(() => expect(resources.getLoadedModels()).toEqual({ loadedModelCount: 2, modelIds: ['user/mixed', 'user/single'] }));
    expect(resources.getModelActivity()).toEqual({ loadingModels: [{ resourceId: 'user/loading', modelId: 'user/loading' }], runningResourceIds: [] });
    expect(resources.getStatus()).toBe('busy');
    expect(openSharedConnection).toHaveBeenCalledTimes(2);
    expect(openSharedConnection).toHaveBeenNthCalledWith(1, expect.objectContaining({ role: llamaCppSharedResourcesRole }));
    expect(openSharedConnection).toHaveBeenNthCalledWith(2, expect.objectContaining({ role: llamaCppSharedResourcesRole }));
    expect(factory).not.toHaveBeenCalled();
    expect(worker.probeProfiles).not.toHaveBeenCalled();
    await expect(resources.inspectMemory()).resolves.toBeUndefined();
    expect(mixed.remote.inspectRuntimeMemory).not.toHaveBeenCalled();
    expect(single.remote.inspectRuntimeMemory).not.toHaveBeenCalled();

    mixed.endpoint.dispatchEvent(new MessageEvent('message', {
      data: {
        kind: 'naidan-llama-cpp-model-activity',
        activity: { loadingModelIds: [], runningModelIds: ['user/loading'] },
      },
    }));
    expect(change).toHaveBeenCalled();
    expect(resources.getModelActivity()).toEqual({ loadingModels: [], runningResourceIds: ['user/loading'] });
    await expect(resources.releaseModel({ resourceId: 'user/mixed' })).resolves.toBe('released');
    expect(mixed.remote.releaseLoadedModel).toHaveBeenCalledExactlyOnceWith(expect.objectContaining({ modelId: 'user/mixed', sourceScopeId: undefined }));
    expect(single.remote.releaseLoadedModel).not.toHaveBeenCalled();
    await expect(resources.release()).resolves.toBe('released');
    expect(mixed.remote.stopAndReleaseRuntime).toHaveBeenCalledOnce();
    expect(single.remote.stopAndReleaseRuntime).toHaveBeenCalledOnce();

    // An ordinary local inference port can join the same physical Worker later.
    resourceWorker.getSharedWorkerName.mockReturnValue(mixedName);
    resourceWorker.getLoadedModels.mockReturnValue({ loadedModelCount: 1, modelIds: ['user/mixed'] });
    resourceWorker.releaseLoadedModel.mockResolvedValueOnce('released');
    await service.generate({ input: { ...input(), modelId: 'user/mixed' }, onEvent: () => {}, signal: undefined });
    expect(resources.getLoadedModels()).toEqual({ loadedModelCount: 2, modelIds: ['user/mixed', 'user/single'] });
    await expect(resources.releaseModel({ resourceId: 'user/mixed' })).resolves.toBe('released');
    expect(resourceWorker.releaseLoadedModel).toHaveBeenCalledExactlyOnceWith({ modelId: 'user/mixed' });
    expect(mixed.remote.releaseLoadedModel).toHaveBeenCalledOnce();

    setBrowserInferenceWorkerPreferences({ modes: { llamaCppBrowser: 'dedicated' }, modelPlacement: undefined });
    expect(stop).toHaveBeenCalledOnce();
    expect(mixed.connection.close).toHaveBeenCalledOnce();
    expect(single.connection.close).toHaveBeenCalledOnce();
    await vi.waitFor(() => expect(resources.getLoadedModels()).toEqual({ loadedModelCount: 0, modelIds: [] }));
  });

  it('retries a failed observation using an announcement received during attachment', async () => {
    const { llamaCppBrowserResources: resources } = await import('./index-hosted');
    const { setBrowserInferenceWorkerPreferences } = await import('@/logic/browser-inference-worker-config');
    setBrowserInferenceWorkerPreferences({ modes: { llamaCppBrowser: 'shared' }, modelPlacement: undefined });
    using _subscription = { [Symbol.dispose]: resources.subscribe({ listener: vi.fn() }) };
    const { listener } = observeWorkers.mock.lastCall![0];
    const notice = { name: `${llamaCppSharedWorkerPageNamePrefix()}${'a'.repeat(64)}`, role: llamaCppSharedMultiResidentRole };
    const first = Promise.withResolvers<never>();
    const snapshot = { resident: true, busy: false, models: { loadedModelCount: 1, modelIds: ['user/already-loaded'] }, activity: { loadingModelIds: [], runningModelIds: [] } };
    const remote = {
      readResourceSnapshot: vi.fn(async () => snapshot),
      inspectRuntimeMemory: vi.fn(async () => ({
        ...snapshot.models,
        wasmCapacityBytes: 4096,
        runtimeProfiles: ['webgpu-wasm64-jspi'],
        memory: {
          runtimeId: 'shared-runtime',
          revision: 1,
          allocations: [{ resourceId: 'user/already-loaded', allocationId: 'shared-allocation', webGpu: { status: 'measured', trackedBytes: '1234' } }],
        },
      })),
    };
    openSharedConnection.mockReturnValueOnce(first.promise).mockResolvedValueOnce({
      endpoint: new EventTarget(),
      signal: new AbortController().signal,
      close: vi.fn(),
      call: ({ operation }: { operation(input: { remote: typeof remote }): Promise<unknown> }) => operation({ remote }),
    });
    listener(notice);
    await vi.waitFor(() => expect(openSharedConnection).toHaveBeenCalledOnce());
    listener(notice);
    first.reject(new Error('The first port timed out'));
    await vi.waitFor(() => expect(resources.getLoadedModels()).toEqual(snapshot.models));
    expect(openSharedConnection).toHaveBeenCalledTimes(2);
    await expect(resources.readMemorySnapshot()).resolves.toMatchObject({
      wasmCapacityBytes: 4096,
      models: [{ resourceId: 'user/already-loaded', webGpu: { status: 'measured', trackedBytes: '1234' } }],
    });
  });

  it('stops active and queued inference on manual release without opening a worker', async () => {
    const { llamaCppBrowserResources: resources } = await import('./index-hosted');
    vi.stubGlobal('Worker', class {});
    const native = Promise.withResolvers<GenerationResult>();
    worker.generate.mockImplementationOnce(({ signal }) => {
      signal?.addEventListener('abort', () => native.reject(new LlamaCppBrowserError({ code: 'aborted' })), { once: true });
      return native.promise;
    });
    expect(resources.getStatus()).toBe('idle');
    await expect(resources.release()).resolves.toBe('idle');
    expect(factory).not.toHaveBeenCalled();

    const active = service.generate({ input: input(), onEvent: () => {}, signal: undefined });
    await vi.waitFor(() => expect(worker.generate).toHaveBeenCalledOnce());
    expect(resources.getStatus()).toBe('busy');
    const queued = service.generate({ input: { ...input(), modelId: 'user/other' }, onEvent: () => {}, signal: undefined });
    const stopped = Promise.all([
      expect(active).rejects.toThrow('aborted'),
      expect(queued).rejects.toThrow('aborted'),
    ]);
    await expect(resources.release()).resolves.toBe('released');
    await stopped;
    expect(resources.getStatus()).toBe('idle');
    expect(factory).toHaveBeenCalledOnce();
    expect(worker.dispose).toHaveBeenCalledOnce();
    expect(worker.generate).toHaveBeenCalledOnce();

    await expect(service.generate({ input: input(), onEvent: () => {}, signal: undefined })).resolves.toHaveProperty('finishReason', 'stop');
    expect(factory).toHaveBeenCalledTimes(2);
  });

  it('retires every existing model-scoped worker without probing a replacement', async () => {
    const { llamaCppBrowserResources: resources } = await import('./index-hosted');
    const { setBrowserInferenceWorkerPreferences } = await import('@/logic/browser-inference-worker-config');
    setBrowserInferenceWorkerPreferences({ modes: undefined, modelPlacement: 'per_model' });
    await service.generate({ input: input(), onEvent: () => {}, signal: undefined });
    await service.generate({ input: { ...input(), modelId: 'user/other' }, onEvent: () => {}, signal: undefined });
    expect(resources.getStatus()).toBe('resident');
    await expect(resources.release()).resolves.toBe('released');
    expect(factory).toHaveBeenCalledTimes(2);
    expect(worker.dispose).toHaveBeenCalledTimes(2);
  });

  it('forwards a manual unload to a dedicated worker before another model finishes loading', async () => {
    const { llamaCppBrowserResources: resources } = await import('./index-hosted');
    const { setBrowserInferenceWorkerPreferences } = await import('@/logic/browser-inference-worker-config');
    setBrowserInferenceWorkerPreferences({ modes: { llamaCppBrowser: 'dedicated' }, modelPlacement: undefined });
    const native = Promise.withResolvers<GenerationResult>();
    worker.generate.mockReturnValueOnce(native.promise);
    resourceWorker.getLoadedModels.mockReturnValue({ loadedModelCount: 1, modelIds: ['user/target'] });
    resourceWorker.getModelActivity.mockReturnValue({ loadingModelIds: [input().modelId], runningModelIds: [] });
    resourceWorker.releaseLoadedModel.mockResolvedValueOnce('released');
    const generating = service.generate({ input: input(), onEvent: () => {}, signal: undefined });
    await vi.waitFor(() => expect(worker.generate).toHaveBeenCalledOnce());
    await expect(resources.releaseModel({ resourceId: 'user/target', idleOnly: true })).resolves.toBe('released');
    expect(resourceWorker.releaseLoadedModel).toHaveBeenCalledExactlyOnceWith({ modelId: 'user/target' });
    expect(worker.generate.mock.calls[0]?.[0].signal?.aborted).toBe(false);
    native.resolve({ content: '', reasoningContent: '', toolCalls: [], finishReason: 'stop' });
    await generating;
  });

  it('waits behind unrelated local inference before releasing only the requested model', async () => {
    const { llamaCppBrowserResources: resources } = await import('./index-hosted');
    const native = Promise.withResolvers<GenerationResult>();
    worker.generate.mockReturnValueOnce(native.promise);
    resourceWorker.getLoadedModels.mockReturnValue({ loadedModelCount: 1, modelIds: ['user/target'] });
    resourceWorker.releaseLoadedModel.mockResolvedValueOnce('released');
    const generating = service.generate({ input: input(), onEvent: () => {}, signal: undefined });
    await vi.waitFor(() => expect(worker.generate).toHaveBeenCalledOnce());
    const release = resources.releaseModel({ resourceId: 'user/target' });
    await Promise.resolve();
    expect(resourceWorker.releaseLoadedModel).not.toHaveBeenCalled();
    expect(worker.generate.mock.calls[0]?.[0].signal?.aborted).toBe(false);
    native.resolve({ content: '', reasoningContent: '', toolCalls: [], finishReason: 'stop' });
    await generating;
    await expect(release).resolves.toBe('released');
    expect(resourceWorker.releaseLoadedModel).toHaveBeenCalledExactlyOnceWith({ modelId: 'user/target' });
    expect(worker.dispose).not.toHaveBeenCalled();
    expect(factory).toHaveBeenCalledOnce();
  });

  it.each(['shared-only', 'mixed'] as const)('forwards an idle model release safely during local inference (%s)', async placement => {
    const { llamaCppBrowserResources: resources } = await import('./index-hosted');
    const native = Promise.withResolvers<GenerationResult>();
    const result: GenerationResult = { content: '', reasoningContent: '', toolCalls: [], finishReason: 'stop' };
    using _cleanup = { [Symbol.dispose]: () => native.resolve(result) };
    worker.generate.mockReturnValueOnce(native.promise);
    resourceWorker.getSharedWorkerName.mockReturnValue('shared-engine');
    resourceWorker.getLoadedModels.mockReturnValue({ loadedModelCount: 2, modelIds: [input().modelId, 'user/target'] });
    if (placement === 'mixed') {
      resourceWorker.getDedicatedLoadedModels.mockReturnValueOnce({ loadedModelCount: 1, modelIds: ['user/target'] });
      resourceWorker.releaseLoadedModel.mockResolvedValueOnce('released');
    }
    resourceWorker.releaseSharedLoadedModel.mockResolvedValueOnce('released');
    const generating = service.generate({ input: input(), onEvent: () => {}, signal: undefined });
    await vi.waitFor(() => expect(worker.generate).toHaveBeenCalledOnce());
    const release = resources.releaseModel({ resourceId: 'user/target' });
    if (placement === 'shared-only') {
      await expect(release).resolves.toBe('released');
    } else {
      await Promise.resolve();
      expect(resourceWorker.releaseSharedLoadedModel).not.toHaveBeenCalled();
      expect(resourceWorker.releaseLoadedModel).not.toHaveBeenCalled();
    }
    expect(worker.generate.mock.calls[0]?.[0].signal?.aborted).toBe(false);
    native.resolve(result);
    await generating;
    await expect(release).resolves.toBe('released');
    expect(resourceWorker.releaseSharedLoadedModel).toHaveBeenCalledExactlyOnceWith({ modelId: 'user/target' });
    expect(resourceWorker.releaseLoadedModel).toHaveBeenCalledTimes(placement === 'mixed' ? 1 : 0);
  });

  it('stops only the matching local inference before releasing its model from the shared lane', async () => {
    const { llamaCppBrowserResources: resources } = await import('./index-hosted');
    const native = Promise.withResolvers<GenerationResult>();
    worker.generate.mockImplementationOnce(({ signal }) => {
      signal?.addEventListener('abort', () => native.reject(new LlamaCppBrowserError({ code: 'aborted' })), { once: true });
      return native.promise;
    });
    const modelId = input().modelId;
    resourceWorker.getLoadedModels.mockReturnValue({ loadedModelCount: 2, modelIds: [modelId, 'user/other'] });
    resourceWorker.releaseLoadedModel.mockResolvedValueOnce('released');
    const active = service.generate({ input: input(), onEvent: () => {}, signal: undefined });
    const stopped = expect(active).rejects.toThrow('aborted');
    await vi.waitFor(() => expect(worker.generate).toHaveBeenCalledOnce());
    const release = resources.releaseModel({ resourceId: modelId });
    const next = service.generate({ input: { ...input(), modelId: 'user/other' }, onEvent: () => {}, signal: undefined });
    await stopped;
    await expect(release).resolves.toBe('released');
    await expect(next).resolves.toHaveProperty('finishReason', 'stop');
    expect(resourceWorker.releaseLoadedModel).toHaveBeenCalledExactlyOnceWith({ modelId });
    expect(resourceWorker.releaseLoadedModel.mock.invocationCallOrder[0]).toBeLessThan(worker.generate.mock.invocationCallOrder[1]!);
    expect(worker.dispose).not.toHaveBeenCalled();
  });

  it('does not release later or let a successor overtake after a selective admission expires', async () => {
    const { llamaCppBrowserResources: resources } = await import('./index-hosted');
    const native = Promise.withResolvers<GenerationResult>();
    const result: GenerationResult = { content: '', reasoningContent: '', toolCalls: [], finishReason: 'stop' };
    using _cleanup = {
      [Symbol.dispose]: () => {
        native.resolve(result);
        vi.useRealTimers();
      },
    };
    worker.generate.mockReturnValueOnce(native.promise);
    resourceWorker.getLoadedModels.mockReturnValue({ loadedModelCount: 1, modelIds: ['user/target'] });
    const first = service.generate({ input: input(), onEvent: () => {}, signal: undefined });
    await vi.waitFor(() => expect(worker.generate).toHaveBeenCalledOnce());
    vi.useFakeTimers();
    const release = resources.releaseModel({ resourceId: 'user/target' });
    await vi.advanceTimersByTimeAsync(modelReleaseAdmissionMs);
    await expect(release).resolves.toBe('busy');

    const next = service.generate({ input: input(), onEvent: () => {}, signal: undefined });
    await Promise.resolve();
    expect(worker.generate).toHaveBeenCalledOnce();
    native.resolve(result);
    await first;
    await next;
    expect(worker.generate).toHaveBeenCalledTimes(2);
    expect(resourceWorker.releaseLoadedModel).not.toHaveBeenCalled();
  });

  it('stops and retires an exact Dedicated per-model lane without creating a replacement', async () => {
    const { llamaCppBrowserResources: resources } = await import('./index-hosted');
    const { setBrowserInferenceWorkerPreferences } = await import('@/logic/browser-inference-worker-config');
    setBrowserInferenceWorkerPreferences({ modes: { llamaCppBrowser: 'dedicated' }, modelPlacement: 'per_model' });
    const native = Promise.withResolvers<GenerationResult>();
    worker.generate.mockImplementationOnce(({ signal }) => {
      signal?.addEventListener('abort', () => native.reject(new LlamaCppBrowserError({ code: 'aborted' })), { once: true });
      return native.promise;
    });
    resourceWorker.getLoadedModels.mockReturnValue({ loadedModelCount: 1, modelIds: [input().modelId] });
    const generating = service.generate({ input: input(), onEvent: () => {}, signal: undefined });
    const stopped = expect(generating).rejects.toThrow('aborted');
    await vi.waitFor(() => expect(worker.generate).toHaveBeenCalledOnce());
    await expect(resources.releaseModel({ resourceId: input().modelId })).resolves.toBe('released');
    await stopped;
    expect(factory).toHaveBeenCalledOnce();
    expect(worker.dispose).toHaveBeenCalledOnce();
    expect(resourceWorker.releaseLoadedModel).not.toHaveBeenCalled();
  });

  it('does not report zero residents when a detached Worker still has pending teardown', async () => {
    const { llamaCppBrowserResources: resources } = await import('./index-hosted');
    const teardown = Promise.withResolvers<void>();
    using _cleanup = { [Symbol.dispose]: () => teardown.resolve() };
    await service.generate({ input: input(), onEvent: () => {}, signal: undefined });
    resourceWorker.getLoadedModels.mockReturnValue({ loadedModelCount: 1, modelIds: [input().modelId] });
    worker.dispose.mockReturnValueOnce(teardown.promise);
    expect(resources.getLoadedModels()).toEqual({ loadedModelCount: 1, modelIds: [input().modelId] });

    const release = resources.release();
    await vi.waitFor(() => expect(worker.dispose).toHaveBeenCalledOnce());
    expect(resources.getLoadedModels()).toBeUndefined();
    teardown.resolve();
    await expect(release).resolves.toBe('released');
    expect(resources.getLoadedModels()).toEqual({ loadedModelCount: 0, modelIds: [] });
  });

  it('unblocks the lane on manual release while an accepted model lookup is still pending', async () => {
    const { llamaCppBrowserResources: resources } = await import('./index-hosted');
    const lookup = Promise.withResolvers<Awaited<ReturnType<typeof resolveModel>>>();
    vi.mocked(resolveModel).mockReturnValueOnce(lookup.promise);
    const pending = service.generate({ input: input(), onEvent: () => {}, signal: undefined });
    const stopped = expect(pending).rejects.toThrow('aborted');
    expect(resources.getStatus()).toBe('busy');
    // Let the admitted operation reach the pending readiness promise.
    await Promise.resolve();
    await expect(resources.release()).resolves.toBe('released');
    await stopped;
    expect(factory).not.toHaveBeenCalled();

    const fresh = { ...input(), modelId: 'user/other' };
    await expect(service.generate({ input: fresh, onEvent: () => {}, signal: undefined })).resolves.toHaveProperty('finishReason', 'stop');
    expect(worker.generate.mock.calls.map(([call]) => call.request.modelId)).toEqual([fresh.modelId]);
    lookup.reject(new LlamaCppBrowserError({ code: 'storage-error' }));
  });

  it('reflects a connected SharedWorker’s activity even when this page owns no inference', async () => {
    const { llamaCppBrowserResources: resources } = await import('./index-hosted');
    const { setBrowserInferenceWorkerPreferences } = await import('@/logic/browser-inference-worker-config');
    setBrowserInferenceWorkerPreferences({ modes: { llamaCppBrowser: 'shared' }, modelPlacement: undefined });
    await service.probeProfiles({ signal: undefined });
    const change = vi.fn(() => resources.getStatus());
    using _subscription = { [Symbol.dispose]: resources.subscribe({ listener: change }) };
    const notify = resourceWorker.subscribeSharedRuntimeActivity.mock.lastCall![0].listener;

    notify({ busy: true });
    expect(resources.getStatus()).toBe('busy');
    expect(change).toHaveBeenCalledOnce();
    await expect(resources.inspectMemory()).resolves.toBeUndefined();
    expect(resourceWorker.inspectRuntimeMemory).not.toHaveBeenCalled();
    notify({ busy: false });
    expect(resources.getStatus()).toBe('resident');
    expect(change).toHaveBeenCalledTimes(2);
    expect(worker.generate).not.toHaveBeenCalled();
  });

  it('includes a probe-only Worker as zero when summing explicit capacity snapshots', async () => {
    const { llamaCppBrowserResources: resources } = await import('./index-hosted');
    const { setBrowserInferenceWorkerPreferences } = await import('@/logic/browser-inference-worker-config');
    setBrowserInferenceWorkerPreferences({ modes: undefined, modelPlacement: 'per_model' });
    await service.probeProfiles({ signal: undefined });
    await service.generate({ input: input(), onEvent: () => {}, signal: undefined });
    resourceWorker.inspectRuntimeMemory.mockResolvedValueOnce({ wasmCapacityBytes: 0, runtimeProfiles: [], loadedModelCount: 0, modelIds: [] })
      .mockResolvedValueOnce({ wasmCapacityBytes: 2 ** 30, runtimeProfiles: ['cpu-wasm32'], loadedModelCount: 2, modelIds: ['user/local', 'user/local'] });
    await expect(resources.inspectMemory()).resolves.toEqual({ wasmCapacityBytes: 2 ** 30, runtimeProfiles: ['cpu-wasm32'], loadedModelCount: 2, modelIds: ['user/local'] });
    expect(resourceWorker.inspectRuntimeMemory).toHaveBeenCalledTimes(2);
    expect(factory).toHaveBeenCalledTimes(2);
  });

  it('queues requests for different models on the same multiple-model SharedWorker by default', async () => {
    const native = Promise.withResolvers<GenerationResult>();
    worker.generate.mockReturnValueOnce(native.promise);
    const first = service.generate({ input: input(), onEvent: () => {}, signal: undefined });
    let second: Promise<GenerationResult> | undefined;
    try {
      await vi.waitFor(() => expect(worker.generate).toHaveBeenCalledOnce());
      second = service.generate({ input: { ...input(), modelId: 'user/other' }, onEvent: () => {}, signal: undefined });
      await vi.waitFor(() => expect(resolveModel).toHaveBeenCalledTimes(2));
      expect(worker.generate).toHaveBeenCalledOnce();
      expect(factory).toHaveBeenCalledExactlyOnceWith({ route: { type: 'shared', modelId: undefined, residency: 'multiple', fileAccess: 'snapshot-opfs' } });
    } finally {
      native.resolve({ content: '', reasoningContent: '', toolCalls: [], finishReason: 'stop' });
      await first;
      await second;
    }
    expect(worker.generate.mock.calls.map(([call]) => call.request.modelId)).toEqual(['user/local', 'user/other']);
    expect(factory).toHaveBeenCalledOnce();
    expect(worker.dispose).not.toHaveBeenCalled();
  });

  it('keeps the default placement on a DedicatedWorker when SharedWorker is structurally unavailable', async () => {
    const { getBrowserInferenceWorkerMode, setBrowserInferenceWorkerPreferences } = await import('@/logic/browser-inference-worker-config');
    vi.stubGlobal('SharedWorker', undefined);
    setBrowserInferenceWorkerPreferences({ modes: { llamaCppBrowser: 'shared' }, modelPlacement: undefined });

    await service.generate({ input: input(), onEvent: () => {}, signal: undefined });
    expect(factory).toHaveBeenCalledExactlyOnceWith({ route: { type: 'dedicated', modelId: undefined, residency: 'multiple', fileAccess: 'snapshot-opfs' } });
    expect(worker.probeProfiles).toHaveBeenCalledExactlyOnceWith({ signal: undefined });
    expect(getBrowserInferenceWorkerMode({ engine: 'llamaCppBrowser' })).toBe('shared');
  });

  it('keeps the existing residents when a scoped request cannot resolve a different model', async () => {
    const original = input();
    const other = { ...original, modelId: 'user/other' };
    await service.generate({ input: original, onEvent: () => {}, signal: undefined });
    vi.mocked(resolveModel).mockRejectedValueOnce(new LlamaCppBrowserError({ code: 'missing-model' }));
    await expect(service.runGenerationOperation({
      modelId: other.modelId,
      signal: undefined,
      operation: async ({ scope }) => {
        await scope.generate({ input: other, onEvent: () => {}, signal: undefined });
      },
    })).rejects.toThrow('missing-model');

    await service.generate({ input: original, onEvent: () => {}, signal: undefined });
    expect(worker.generate.mock.calls.map(([call]) => call.request.modelId)).toEqual([original.modelId, original.modelId]);
    expect(factory).toHaveBeenCalledOnce();
    expect(worker.dispose).not.toHaveBeenCalled();
  });

  it('keeps the requested Shared route when startup can be retried', async () => {
    const { setBrowserInferenceWorkerAvailability, setBrowserInferenceWorkerPreferences } = await import('@/logic/browser-inference-worker-config');
    setBrowserInferenceWorkerAvailability({ engine: 'llamaCppBrowser', availability: { status: 'unavailable', reason: 'startup-failed' } });
    setBrowserInferenceWorkerPreferences({ modes: { llamaCppBrowser: 'shared' }, modelPlacement: undefined });

    await service.generate({ input: input(), onEvent: () => {}, signal: undefined });
    expect(factory).toHaveBeenCalledExactlyOnceWith({ route: { type: 'shared', modelId: undefined, residency: 'multiple', fileAccess: 'snapshot-opfs' } });
  });

  it('does not wait for a different model or report it idle while it is generating', async () => {
    const { setBrowserInferenceWorkerPreferences } = await import('@/logic/browser-inference-worker-config');
    setBrowserInferenceWorkerPreferences({ modes: undefined, modelPlacement: 'per_model' });
    const native = Promise.withResolvers<GenerationResult>();
    worker.generate.mockReturnValueOnce(native.promise);
    const first = service.generate({ input: input(), onEvent: () => {}, signal: undefined });
    try {
      await vi.waitFor(() => expect(worker.generate).toHaveBeenCalledOnce());
      await expect(service.generate({ input: { ...input(), modelId: 'user/other' }, onEvent: () => {}, signal: undefined })).resolves.toHaveProperty('finishReason', 'stop');
      expect(factory).toHaveBeenCalledTimes(2);
      expect(service.getState()).toMatchObject({ status: 'working', progress: { phase: 'prefill' } });
    } finally {
      native.resolve({ content: '', reasoningContent: '', toolCalls: [], finishReason: 'stop' });
      await first;
    }
    expect(service.getState()).toEqual({ status: 'idle' });
  });

  it('runs another model during a tool wait and keeps the first model and its capture pinned', async () => {
    const { setBrowserInferenceWorkerPreferences } = await import('@/logic/browser-inference-worker-config');
    setBrowserInferenceWorkerPreferences({ modes: { llamaCppBrowser: 'dedicated' }, modelPlacement: 'per_model' });
    const tool = Promise.withResolvers<void>();
    const toolStarted = Promise.withResolvers<void>();
    const request = input();
    const first = service.runGenerationOperation({
      modelId: request.modelId,
      signal: undefined,
      operation: async ({ scope }) => {
        await scope.generate({ input: request, onEvent: () => {}, signal: undefined });
        toolStarted.resolve();
        await tool.promise;
        await scope.generate({ input: request, onEvent: () => {}, signal: undefined });
      },
    });
    try {
      await Promise.race([toolStarted.promise, first]);
      const second = service.generate({ input: { ...request, modelId: 'user/other' }, onEvent: () => {}, signal: undefined });
      await expect(second).resolves.toHaveProperty('finishReason', 'stop');
      expect(factory).toHaveBeenNthCalledWith(1, { route: { type: 'dedicated', modelId: 'user/local', residency: 'single', fileAccess: 'snapshot-opfs' } });
      expect(factory).toHaveBeenNthCalledWith(2, { route: { type: 'dedicated', modelId: 'user/other', residency: 'single', fileAccess: 'snapshot-opfs' } });
      expect(worker.generate.mock.calls.map(([call]) => call.request.modelId)).toEqual(['user/local', 'user/other']);
    } finally {
      tool.resolve();
      await first;
    }
    expect(worker.generate.mock.calls.map(([call]) => call.request.modelId)).toEqual(['user/local', 'user/other', 'user/local']);
    expect(worker.generate.mock.calls[2]?.[0].request.resolvedModel).toBe(worker.generate.mock.calls[0]?.[0].request.resolvedModel);
    expect(resolveModel).toHaveBeenCalledTimes(2);
  });

  it('waits for an accepted operation before switching Worker modes', async () => {
    const { getBrowserInferenceWorkerActualMode, setBrowserInferenceWorkerPreferences } = await import('@/logic/browser-inference-worker-config');
    setBrowserInferenceWorkerPreferences({ modes: { llamaCppBrowser: 'dedicated' }, modelPlacement: undefined });
    const operation = Promise.withResolvers<GenerationResult>();
    worker.generate.mockReturnValueOnce(operation.promise);
    const sending = service.generate({ input: input(), onEvent: () => {}, signal: undefined });
    try {
      await vi.waitFor(() => expect(worker.generate).toHaveBeenCalledOnce());
      expect(getBrowserInferenceWorkerActualMode({ engine: 'llamaCppBrowser' })?.mode).toBe('dedicated');
      setBrowserInferenceWorkerPreferences({ modes: { llamaCppBrowser: 'shared' }, modelPlacement: 'per_engine' });
      expect(worker.dispose).not.toHaveBeenCalled();
      expect(getBrowserInferenceWorkerActualMode({ engine: 'llamaCppBrowser' })?.mode).toBe('dedicated');
    } finally {
      operation.resolve({ content: '', reasoningContent: '', toolCalls: [], finishReason: 'stop' });
      await sending;
    }
    expect(worker.dispose).toHaveBeenCalledOnce();
    expect(getBrowserInferenceWorkerActualMode({ engine: 'llamaCppBrowser' })).toBeUndefined();
    await service.generate({ input: input(), onEvent: () => {}, signal: undefined });
    expect(factory).toHaveBeenNthCalledWith(2, { route: { type: 'shared', modelId: undefined, residency: 'multiple', fileAccess: 'snapshot-opfs' } });
  });

  it('preserves the SharedWorker connection when another tab owns the worker', async () => {
    const { setBrowserInferenceWorkerPreferences } = await import('@/logic/browser-inference-worker-config');
    setBrowserInferenceWorkerPreferences({ modes: { llamaCppBrowser: 'shared' }, modelPlacement: undefined });
    worker.generate.mockRejectedValueOnce(new LlamaCppBrowserError({ code: 'busy' }));
    worker.prepareModel.mockRejectedValueOnce(new LlamaCppBrowserError({ code: 'busy' }));

    await expect(service.generate({ input: input(), onEvent: () => {}, signal: undefined })).rejects.toThrow('busy');
    await expect(service.prepareModel({ modelId: 'user/local', signal: undefined })).resolves.toBe('skipped-busy');
    await expect(service.generate({ input: input(), onEvent: () => {}, signal: undefined })).resolves.toHaveProperty('finishReason', 'stop');
    expect(factory).toHaveBeenCalledOnce();
    expect(worker.dispose).not.toHaveBeenCalled();
  });

  it('warms the model route and reacquires only a disconnected route', async () => {
    const { setBrowserInferenceWorkerPreferences } = await import('@/logic/browser-inference-worker-config');
    setBrowserInferenceWorkerPreferences({ modes: { llamaCppBrowser: 'shared' }, modelPlacement: 'per_model' });
    const selected = input();
    const other = { ...selected, modelId: 'user/other' };

    await expect(service.prepareModel({ modelId: selected.modelId, signal: undefined })).resolves.toBe('ready');
    await service.generate({ input: selected, onEvent: () => {}, signal: undefined });
    expect(factory).toHaveBeenCalledOnce();
    await service.generate({ input: other, onEvent: () => {}, signal: undefined });
    expect(factory).toHaveBeenCalledTimes(2);

    const ownerDisconnected = worker.subscribeDisposed.mock.calls[0]?.[0].listener;
    expect(ownerDisconnected).toBeDefined();
    ownerDisconnected?.();
    await service.generate({ input: other, onEvent: () => {}, signal: undefined });
    expect(factory).toHaveBeenCalledTimes(2);
    await service.generate({ input: selected, onEvent: () => {}, signal: undefined });
    expect(factory).toHaveBeenNthCalledWith(3, { route: { type: 'shared', modelId: selected.modelId, residency: 'single', fileAccess: 'snapshot-opfs' } });
  });

  it('reuses known SharedWorker profiles and probes again for an unavailable explicit selection', async () => {
    const { setBrowserInferenceWorkerPreferences } = await import('@/logic/browser-inference-worker-config');
    setBrowserInferenceWorkerPreferences({ modes: { llamaCppBrowser: 'shared' }, modelPlacement: undefined });

    await service.generate({ input: input(), onEvent: () => {}, signal: undefined });
    expect(worker.probeProfiles).toHaveBeenCalledWith({ signal: undefined, preferredProfile: 'auto' });

    service.setOptions({ options: { profile: 'cpu-wasm32' } });
    await service.generate({ input: input(), onEvent: () => {}, signal: undefined });
    expect(worker.probeProfiles).toHaveBeenCalledTimes(1);

    service.setOptions({ options: { profile: 'webgpu-wasm32-jspi' } });
    worker.probeProfiles.mockRejectedValueOnce(new LlamaCppBrowserError({ code: 'busy' }));
    await expect(service.generate({ input: input(), onEvent: () => {}, signal: undefined })).rejects.toThrow('busy');
    expect(service.getProfileState()).toMatchObject({ status: 'ready' });

    worker.probeProfiles.mockResolvedValueOnce({
      recommended: 'webgpu-wasm32-jspi',
      profiles: [{ profile: 'webgpu-wasm32-jspi', status: 'available' }],
    });
    await service.generate({ input: input(), onEvent: () => {}, signal: undefined });
    expect(worker.probeProfiles).toHaveBeenNthCalledWith(2, { signal: undefined, preferredProfile: 'webgpu-wasm32-jspi' });
    expect(worker.probeProfiles).toHaveBeenNthCalledWith(3, { signal: undefined, preferredProfile: 'webgpu-wasm32-jspi' });
    expect(worker.generate.mock.calls[2]?.[0].request.options.profile).toBe('webgpu-wasm32-jspi');
  });

  it('uses a fresh DedicatedWorker for a diagnostic when normal inference is shared', async () => {
    const { getBrowserInferenceWorkerActualMode, setBrowserInferenceWorkerPreferences } = await import('@/logic/browser-inference-worker-config');
    setBrowserInferenceWorkerPreferences({ modes: { llamaCppBrowser: 'shared' }, modelPlacement: 'per_engine' });
    await service.generate({ input: input(), onEvent: () => {}, signal: undefined });

    await service.runPerformanceOperation({
      options: { profile: 'cpu-wasm32' },
      signal: undefined,
      operation: async ({ scope }) => {
        expect(scope.workerMode).toBe('dedicated');
        expect(getBrowserInferenceWorkerActualMode({ engine: 'llamaCppBrowser' })?.mode).toBe('dedicated');
        await expect(service.restartRuntime({ modelId: input().modelId, signal: undefined })).rejects.toThrow('busy');
        expect(worker.dispose).not.toHaveBeenCalled();
      },
    });
    expect(factory).toHaveBeenNthCalledWith(1, { route: { type: 'shared', modelId: undefined, residency: 'multiple', fileAccess: 'snapshot-opfs' } });
    expect(factory).toHaveBeenNthCalledWith(2);
    expect(worker.releaseRuntime).toHaveBeenCalledOnce();
  });
});

function audioInput(): Parameters<LlamaCppBrowserService['generateAudio']>[0]['input'] {
  return { ...defaultAudioParameters(), modelId: 'user/voice', text: 'Original audio text', debug: 'off' };
}

describe('audio sharing the serialized inference lane', () => {
  it('resolves runtime on the same Worker and uses the audio API, not chat generation', async () => {
    expect(await service.generateAudio({ input: audioInput(), cancellationSignal: undefined })).toEqual(audioResult());
    expect(worker.generate).not.toHaveBeenCalled();
    expect(worker.generateAudio).toHaveBeenCalledOnce();
    expect(worker.generateAudio.mock.calls[0]?.[0].request.options).toEqual({ profile: 'cpu-wasm32' });
  });

  it('snapshots audio settings before queueing behind a chat and never overlaps their model lifetimes', async () => {
    const gate = Promise.withResolvers<GenerationResult>();
    worker.generate.mockReturnValueOnce(gate.promise);
    const chat = service.generate({ input: input(), onEvent: () => {}, signal: undefined });
    await vi.waitFor(() => expect(worker.generate).toHaveBeenCalledOnce());
    service.setOptions({ options: { profile: 'cpu-wasm32' } });
    const pendingInput = audioInput();
    const audio = service.generateAudio({ input: pendingInput, cancellationSignal: undefined });
    pendingInput.text = 'mutated';
    pendingInput.contextTokens = 8192;
    service.setOptions({ options: { profile: 'webgpu-wasm64-jspi' } });
    expect(worker.generateAudio).not.toHaveBeenCalled();
    gate.resolve({ content: 'chat', reasoningContent: '', toolCalls: [], finishReason: 'stop' });
    await chat;
    await audio;
    expect(worker.generateAudio.mock.calls[0]?.[0].request).toMatchObject({ text: 'Original audio text', contextTokens: 4096, options: { profile: 'cpu-wasm32' } });
  });

  it('cancels queued audio without cancelling the active chat', async () => {
    const gate = Promise.withResolvers<GenerationResult>();
    worker.generate.mockReturnValueOnce(gate.promise);
    const chat = service.generate({ input: input(), onEvent: () => {}, signal: undefined });
    await vi.waitFor(() => expect(worker.generate).toHaveBeenCalledOnce());
    const controller = new AbortController();
    const audio = service.generateAudio({ input: audioInput(), cancellationSignal: controller.signal });
    const rejected = expect(audio).rejects.toThrow('aborted');
    controller.abort();
    expect(worker.generate.mock.calls[0]?.[0].signal?.aborted).not.toBe(true);
    expect(worker.dispose).not.toHaveBeenCalled();
    gate.resolve({ content: '', reasoningContent: '', toolCalls: [], finishReason: 'stop' });
    await chat;
    await rejected;
    expect(worker.generateAudio).not.toHaveBeenCalled();
  });

  it('fails invalid input before entering the Worker lane', async () => {
    expect(() => service.generateAudio({ input: { ...audioInput(), text: ' ' }, cancellationSignal: undefined })).toThrow();
    expect(factory).not.toHaveBeenCalled();
  });
});

describe('explicit runtime recovery', () => {
  it('retires an idle worker, reprobes and keeps saved models and options unchanged', async () => {
    service.setOptions({ options: { profile: 'cpu-wasm32' } });
    await service.probeProfiles({ signal: undefined });
    await service.restartRuntime({ signal: undefined });
    expect(worker.dispose).toHaveBeenCalledOnce();
    expect(factory).toHaveBeenCalledTimes(2);
    expect(worker.probeProfiles).toHaveBeenCalledTimes(2);
    expect(service.getOptions()).toEqual({ profile: 'cpu-wasm32' });
    expect(worker.removeModel).not.toHaveBeenCalled();
    expect(removeStoredModel).not.toHaveBeenCalled();
    expect(worker.generate).not.toHaveBeenCalled();
    expect(worker.generateAudio).not.toHaveBeenCalled();
    expect(service.getProfileState().status).toBe('ready');
  });

  it('recovers after an audio worker failure without another page load', async () => {
    worker.generateAudio.mockRejectedValueOnce(new LlamaCppBrowserError({ code: 'worker-failed' }));
    const audioInput = { ...defaultAudioParameters(), modelId: 'user/voice', text: 'Hello', debug: 'off' as const };
    await expect(service.generateAudio({ input: audioInput, cancellationSignal: undefined })).rejects.toThrow('worker-failed');
    expect(service.getProfileState().status).toBe('idle');
    await service.restartRuntime({ signal: undefined });
    await expect(service.generateAudio({ input: audioInput, cancellationSignal: undefined })).resolves.toMatchObject({ frames: audioResult().frames });
    expect(worker.generateAudio).toHaveBeenCalledTimes(2);
    expect(factory).toHaveBeenCalledTimes(2);
  });

  it('refuses to restart an owned lane even before it publishes working progress', async () => {
    const gate = Promise.withResolvers<void>();
    const entered = Promise.withResolvers<void>();
    let ownerSignal: AbortSignal | undefined;
    const running = service.runGenerationOperation({
      signal: new AbortController().signal,
      operation: async ({ scope }) => {
        ownerSignal = scope.signal;
        entered.resolve();
        await gate.promise;
      },
    });
    await entered.promise;
    expect(service.getState().status).toBe('idle');
    await expect(service.restartRuntime({ signal: undefined })).rejects.toThrow('busy');
    expect(ownerSignal?.aborted).toBe(false);
    expect(worker.dispose).not.toHaveBeenCalled();
    gate.resolve();
    await running;
  });

  it('does not discard a healthy worker for a pre-cancelled recovery', async () => {
    await service.probeProfiles({ signal: undefined });
    const controller = new AbortController();
    controller.abort();
    await expect(service.restartRuntime({ signal: controller.signal })).rejects.toThrow('aborted');
    expect(worker.dispose).not.toHaveBeenCalled();
    expect(service.getProfileState().status).toBe('ready');
  });

  it('releases the selected SharedWorker runtime before reconnecting and leaves other model routes alone', async () => {
    const { setBrowserInferenceWorkerPreferences } = await import('@/logic/browser-inference-worker-config');
    setBrowserInferenceWorkerPreferences({ modes: { llamaCppBrowser: 'shared' }, modelPlacement: 'per_model' });
    const selected = input();
    const other = { ...selected, modelId: 'user/other' };
    await service.generate({ input: selected, onEvent: () => {}, signal: undefined });
    await service.generate({ input: other, onEvent: () => {}, signal: undefined });
    worker.releaseRuntime.mockRejectedValueOnce(new LlamaCppBrowserError({ code: 'busy' }));
    await expect(service.restartRuntime({ modelId: selected.modelId, signal: undefined })).rejects.toThrow('busy');
    expect(worker.dispose).not.toHaveBeenCalled();

    const nativeRelease = Promise.withResolvers<void>();
    worker.releaseRuntime.mockReturnValueOnce(nativeRelease.promise);
    const reset = service.restartRuntime({ modelId: selected.modelId, signal: undefined });
    try {
      await vi.waitFor(() => expect(worker.releaseRuntime).toHaveBeenCalledTimes(2));
      expect(worker.dispose).not.toHaveBeenCalled();
    } finally {
      nativeRelease.resolve();
      await reset;
    }
    expect(worker.dispose).toHaveBeenCalledOnce();
    expect(factory).toHaveBeenNthCalledWith(3, { route: { type: 'shared', modelId: selected.modelId, residency: 'single', fileAccess: 'snapshot-opfs' } });
    await service.generate({ input: other, onEvent: () => {}, signal: undefined });
    expect(factory).toHaveBeenCalledTimes(3);
  });
});

it('retains a queued audio finish request without cancelling the active chat', async () => {
  const gate = Promise.withResolvers<GenerationResult>();
  worker.generate.mockReturnValueOnce(gate.promise);
  const chat = service.generate({ input: input(), onEvent: () => {}, signal: undefined });
  await vi.waitFor(() => expect(worker.generate).toHaveBeenCalledOnce());
  const finish = new AbortController();
  const audio = service.generateAudio({ input: audioInput(), cancellationSignal: undefined, completionSignal: finish.signal });
  finish.abort();
  expect(worker.generate.mock.calls[0]?.[0].signal?.aborted).toBe(false);
  expect(worker.generateAudio).not.toHaveBeenCalled();
  gate.resolve({ content: '', reasoningContent: '', toolCalls: [], finishReason: 'stop' });
  await chat;
  await audio;
  expect(worker.generateAudio.mock.calls[0]?.[0].completionSignal).toBe(finish.signal);
  expect(worker.generateAudio.mock.calls[0]?.[0].cancellationSignal?.aborted).toBe(false);
  expect(worker.dispose).not.toHaveBeenCalled();
});

it('keeps repeated preview intents queued behind a chat without aborting or completing either owner', async () => {
  const gate = Promise.withResolvers<GenerationResult>();
  worker.generate.mockReturnValueOnce(gate.promise);
  const chat = service.generate({ input: input(), onEvent: () => {}, signal: undefined });
  await vi.waitFor(() => expect(worker.generate).toHaveBeenCalledOnce());
  const captures = createAudioPreviewRequests();
  const completion = new AbortController();
  const cancellation = new AbortController();
  const onPreview = vi.fn();
  const audio = service.generateAudio({ input: audioInput(), cancellationSignal: cancellation.signal, completionSignal: completion.signal, preview: { requests: captures.requests, onPreview } });
  captures.request();
  captures.request();
  expect(worker.generateAudio).not.toHaveBeenCalled();
  expect(worker.generate.mock.calls[0]?.[0].signal?.aborted).toBe(false);
  gate.resolve({ content: '', reasoningContent: '', toolCalls: [], finishReason: 'stop' });
  await chat;
  await audio;
  const request = worker.generateAudio.mock.calls[0]![0];
  expect(request.preview?.requests.version).toBe(2);
  expect(request.preview?.onPreview).toBe(onPreview);
  expect(request.cancellationSignal?.aborted).toBe(false);
  expect(request.completionSignal?.aborted).toBe(false);
  expect(worker.dispose).not.toHaveBeenCalled();
});

describe('idle model preparation', () => {
  it('shares an advisory capability probe without suppressing one-shot model preparation', async () => {
    const report: ProfileCapabilities = { recommended: 'cpu-wasm32', profiles: [{ profile: 'cpu-wasm32', status: 'available' }] };
    const gate = Promise.withResolvers<ProfileCapabilities>();
    worker.probeProfiles.mockReturnValueOnce(gate.promise);
    const probe = service.probeProfiles({ signal: undefined });
    await vi.waitFor(() => expect(worker.probeProfiles).toHaveBeenCalledOnce());
    const preparation = service.prepareModel({ modelId: 'user/local', signal: undefined });
    expect(worker.prepareModel).not.toHaveBeenCalled();
    gate.resolve(report);
    await probe;
    await expect(preparation).resolves.toBe('ready');
    expect(worker.prepareModel).toHaveBeenCalledOnce();
    expect(worker.probeProfiles).toHaveBeenCalledOnce();
    expect(factory).toHaveBeenCalledOnce();
  });

  it('does not wait for a probe queued with a foreground generation', async () => {
    const gate = Promise.withResolvers<ProfileCapabilities>();
    worker.probeProfiles.mockReturnValueOnce(gate.promise);
    const probe = service.probeProfiles({ signal: undefined });
    const sending = service.generate({ input: input(), onEvent: () => {}, signal: undefined });
    await expect(service.prepareModel({ modelId: 'user/other', signal: undefined })).resolves.toBe('skipped-busy');
    expect(worker.prepareModel).not.toHaveBeenCalled();
    gate.resolve({ recommended: 'cpu-wasm32', profiles: [{ profile: 'cpu-wasm32', status: 'available' }] });
    await probe;
    await sending;
  });

  it('lets a foreground send win while preparation is observing a capability probe', async () => {
    const gate = Promise.withResolvers<ProfileCapabilities>();
    worker.probeProfiles.mockReturnValueOnce(gate.promise);
    const generationGate = Promise.withResolvers<GenerationResult>();
    worker.generate.mockReturnValueOnce(generationGate.promise);
    const probe = service.probeProfiles({ signal: undefined });
    const preparation = service.prepareModel({ modelId: 'user/other', signal: undefined });
    const sending = service.generate({ input: input(), onEvent: () => {}, signal: undefined });
    gate.resolve({ recommended: 'cpu-wasm32', profiles: [{ profile: 'cpu-wasm32', status: 'available' }] });
    await probe;
    await expect(preparation).resolves.toBe('skipped-busy');
    expect(worker.prepareModel).not.toHaveBeenCalled();
    generationGate.resolve({ content: '', reasoningContent: '', toolCalls: [], finishReason: 'stop' });
    await sending;
  });

  it('detaches cancelled preparation without cancelling the shared capability probe', async () => {
    const gate = Promise.withResolvers<ProfileCapabilities>();
    worker.probeProfiles.mockReturnValueOnce(gate.promise);
    const probe = service.probeProfiles({ signal: undefined });
    await vi.waitFor(() => expect(worker.probeProfiles).toHaveBeenCalledOnce());
    const controller = new AbortController();
    const preparation = service.prepareModel({ modelId: 'user/local', signal: controller.signal });
    const rejected = expect(preparation).rejects.toThrow('aborted');
    controller.abort();
    await rejected;
    expect(worker.dispose).not.toHaveBeenCalled();
    expect(worker.prepareModel).not.toHaveBeenCalled();
    gate.resolve({ recommended: 'cpu-wasm32', profiles: [{ profile: 'cpu-wasm32', status: 'available' }] });
    await probe;
    expect(service.getProfileState().status).toBe('ready');
  });

  it('owns a settings rejection when preparation is cancelled just after a shared probe settles', async () => {
    service.setOptions({ options: { profile: 'auto', contextTokens: 4096 } });
    const gate = Promise.withResolvers<ProfileCapabilities>();
    worker.probeProfiles.mockReturnValueOnce(gate.promise);
    const probe = service.probeProfiles({ signal: undefined });
    await vi.waitFor(() => expect(worker.probeProfiles).toHaveBeenCalledOnce());
    const controller = new AbortController();
    vi.mocked(storage.loadSettings).mockRejectedValueOnce(new Error('settings unavailable'));
    const preparation = service.prepareModel({ modelId: 'user/local', signal: controller.signal });
    const rejected = expect(preparation).rejects.toThrow('aborted');
    const cancelled = probe.then(() => controller.abort());
    gate.resolve({ recommended: 'cpu-wasm32', profiles: [{ profile: 'cpu-wasm32', status: 'available' }] });
    await cancelled;
    await rejected;
    // Let Node report any unowned derived rejection to Vitest.
    await new Promise(resolve => setTimeout(resolve, 0));
    expect(worker.prepareModel).not.toHaveBeenCalled();
    expect(worker.dispose).not.toHaveBeenCalled();
  });

  it('does not revive a released engine after the advisory probe fails', async () => {
    const gate = Promise.withResolvers<ProfileCapabilities>();
    worker.probeProfiles.mockReturnValueOnce(gate.promise);
    const probe = service.probeProfiles({ signal: undefined });
    const probeRejected = expect(probe).rejects.toThrow('worker-failed');
    await vi.waitFor(() => expect(worker.probeProfiles).toHaveBeenCalledOnce());
    const preparation = service.prepareModel({ modelId: 'user/local', signal: undefined });
    const preparationRejected = expect(preparation).rejects.toThrow('worker-failed');
    service.release();
    gate.resolve({ recommended: 'cpu-wasm32', profiles: [{ profile: 'cpu-wasm32', status: 'available' }] });
    await probeRejected;
    await preparationRejected;
    expect(worker.prepareModel).not.toHaveBeenCalled();
    expect(factory).toHaveBeenCalledOnce();
    expect(service.getProfileState().status).toBe('idle');
  });

  it('does not revive an engine released by a ready-profile observer before the waiter resumes', async () => {
    const gate = Promise.withResolvers<ProfileCapabilities>();
    worker.probeProfiles.mockReturnValueOnce(gate.promise);
    const stop = service.subscribeProfiles({
      listener: ({ state }) => {
        if (state.status === 'ready') {
          service.release();
        }
      },
    });
    const probe = service.probeProfiles({ signal: undefined });
    const preparation = service.prepareModel({ modelId: 'user/local', signal: undefined });
    const rejected = expect(preparation).rejects.toThrow('aborted');
    gate.resolve({ recommended: 'cpu-wasm32', profiles: [{ profile: 'cpu-wasm32', status: 'available' }] });
    await probe;
    await rejected;
    stop();
    expect(worker.prepareModel).not.toHaveBeenCalled();
    expect(factory).toHaveBeenCalledOnce();
  });

  it('keeps the accepted profile snapshot while sharing a pending probe', async () => {
    const gate = Promise.withResolvers<ProfileCapabilities>();
    worker.probeProfiles.mockReturnValueOnce(gate.promise);
    service.setOptions({ options: { profile: 'cpu-wasm32' } });
    const probe = service.probeProfiles({ signal: undefined });
    const preparation = service.prepareModel({ modelId: 'user/local', signal: undefined });
    service.setOptions({ options: { profile: 'webgpu-wasm64-jspi' } });
    gate.resolve({
      recommended: 'webgpu-wasm64-jspi',
      profiles: [
        { profile: 'cpu-wasm32', status: 'available' }, { profile: 'webgpu-wasm64-jspi', status: 'available' },
      ],
    });
    await probe;
    await expect(preparation).resolves.toBe('ready');
    expect(worker.prepareModel.mock.calls[0]?.[0].request.options.profile).toBe('cpu-wasm32');
  });

  it('lets only one competing preparation acquire the lane after a shared probe', async () => {
    const gate = Promise.withResolvers<ProfileCapabilities>();
    worker.probeProfiles.mockReturnValueOnce(gate.promise);
    const loading = Promise.withResolvers<void>();
    worker.prepareModel.mockReturnValueOnce(loading.promise);
    const probe = service.probeProfiles({ signal: undefined });
    const first = service.prepareModel({ modelId: 'user/first', signal: undefined });
    const second = service.prepareModel({ modelId: 'user/second', signal: undefined });
    gate.resolve({ recommended: 'cpu-wasm32', profiles: [{ profile: 'cpu-wasm32', status: 'available' }] });
    await probe;
    await expect(second).resolves.toBe('skipped-busy');
    await vi.waitFor(() => expect(worker.prepareModel).toHaveBeenCalledOnce());
    expect(worker.prepareModel.mock.calls[0]?.[0].request.modelId).toBe('user/first');
    loading.resolve();
    await expect(first).resolves.toBe('ready');
  });

  it('uses real preparation on the same worker without submitting messages or generating', async () => {
    expect(await service.prepareModel({ modelId: 'user/local', signal: undefined })).toBe('ready');
    expect(worker.prepareModel).toHaveBeenCalledOnce();
    const call = worker.prepareModel.mock.calls[0]![0];
    expect(call.request).toMatchObject({ modelId: 'user/local', options: { profile: 'cpu-wasm32' } });
    expect(call.request).not.toHaveProperty('messages');
    expect(worker.generate).not.toHaveBeenCalled();
    await service.generate({ input: input(), onEvent: () => {}, signal: undefined });
    expect(factory).toHaveBeenCalledOnce();
  });

  it('skips rather than queues when a foreground generation already reserved the lane', async () => {
    const pending = service.generate({ input: input(), onEvent: () => {}, signal: undefined });
    expect(await service.prepareModel({ modelId: 'user/other', signal: undefined })).toBe('skipped-busy');
    expect(worker.prepareModel).not.toHaveBeenCalled();
    await pending;
  });

  it('keeps foreground sends serialized behind preparation which already started', async () => {
    const gate = Promise.withResolvers<void>();
    worker.prepareModel.mockReturnValueOnce(gate.promise);
    const loading = service.prepareModel({ modelId: 'user/local', signal: undefined });
    await vi.waitFor(() => expect(worker.prepareModel).toHaveBeenCalledOnce());
    const sending = service.generate({ input: input(), onEvent: () => {}, signal: undefined });
    expect(worker.generate).not.toHaveBeenCalled();
    expect(await service.prepareModel({ modelId: 'user/other', signal: undefined })).toBe('skipped-busy');
    gate.resolve();
    await loading;
    await sending;
    expect(worker.generate).toHaveBeenCalledOnce();
  });

  it('leaves normal generation usable after preparation fails', async () => {
    worker.prepareModel.mockRejectedValueOnce(new LlamaCppBrowserError({ code: 'invalid-gguf' }));
    await expect(service.prepareModel({ modelId: 'user/local', signal: undefined })).rejects.toThrow('invalid-gguf');
    await expect(service.generate({ input: input(), onEvent: () => {}, signal: undefined })).resolves.toHaveProperty('finishReason', 'stop');
  });

  it('does not allocate a worker for an already aborted preparation', async () => {
    const controller = new AbortController();
    controller.abort();
    await expect(service.prepareModel({ modelId: 'user/local', signal: controller.signal })).rejects.toThrow('aborted');
    expect(worker.prepareModel).not.toHaveBeenCalled();
    expect(factory).not.toHaveBeenCalled();
  });
});

describe('preparation progress ownership', () => {
  it('reports native load progress only to this preparation and stops after it finishes', async () => {
    const onProgress = vi.fn();
    worker.prepareModel.mockImplementationOnce(async ({ onProgress }) => {
      onProgress({ progress: { phase: 'loading', completed: 0.42, total: 1 } });
      onProgress({ progress: { phase: 'initializing', completed: 0, total: 0 } });
    });
    await service.prepareModel({ modelId: 'user/local', signal: undefined, onProgress });
    expect(onProgress).toHaveBeenCalledWith({ progress: { phase: 'loading', completed: 0.42, total: 1 } });
    expect(onProgress).toHaveBeenLastCalledWith({ progress: { phase: 'initializing', completed: 0, total: 0 } });
    const previousCount = onProgress.mock.calls.length;
    worker.prepareModel.mock.calls[0]![0].onProgress({ progress: { phase: 'loading', completed: 1, total: 1 } });
    worker.generate.mockImplementationOnce(async ({ onProgress }) => {
      onProgress({ progress: { phase: 'generating', completed: 1, total: 5 } });
      return { content: '', reasoningContent: '', toolCalls: [], finishReason: 'stop' };
    });
    await service.generate({ input: input(), onEvent: () => {}, signal: undefined });
    expect(onProgress).toHaveBeenCalledTimes(previousCount);
  });

  it('does not report another operation as a deferred preparation', async () => {
    const gate = Promise.withResolvers<GenerationResult>();
    worker.generate.mockReturnValueOnce(gate.promise);
    const sending = service.generate({ input: input(), onEvent: () => {}, signal: undefined });
    const onProgress = vi.fn();
    expect(await service.prepareModel({ modelId: 'user/other', signal: undefined, onProgress })).toBe('skipped-busy');
    expect(onProgress).not.toHaveBeenCalled();
    gate.resolve({ content: '', reasoningContent: '', toolCalls: [], finishReason: 'stop' });
    await sending;
  });

  it('ignores native progress after the preparation was cancelled', async () => {
    const gate = Promise.withResolvers<void>();
    worker.prepareModel.mockReturnValueOnce(gate.promise);
    const controller = new AbortController();
    const onProgress = vi.fn();
    const task = service.prepareModel({ modelId: 'user/local', signal: controller.signal, onProgress });
    const rejection = expect(task).rejects.toThrow('aborted');
    await vi.waitFor(() => expect(worker.prepareModel).toHaveBeenCalledOnce());
    controller.abort();
    onProgress.mockClear();
    worker.prepareModel.mock.calls[0]![0].onProgress({ progress: { phase: 'loading', completed: 0.8, total: 1 } });
    expect(onProgress).not.toHaveBeenCalled();
    gate.reject(new LlamaCppBrowserError({ code: 'aborted' }));
    await rejection;
  });
});

describe('measured generation operation ownership', () => {
  it('reads the dedicated Worker only for the matching successful measured output', async () => {
    const allocation = { runtimeId: 'runtime', allocationId: 'current' };
    const webGpu = { status: 'measured', trackedBytes: '2147483648', weightsBytes: '2147483648' } as const;
    const request = input();
    worker.generate.mockResolvedValue({
      content: 'output',
      reasoningContent: '',
      toolCalls: [],
      finishReason: 'stop',
      contextUsage: {
        contextCapacityTokens: 256,
        inputTokens: 64,
        inputContextSlots: 64,
        maximumOutputTokens: 32,
        reusedInputTokens: 0,
        modelAllocation: allocation,
      },
    });
    const snapshot = {
      wasmCapacityBytes: 65_536,
      runtimeProfiles: ['webgpu-wasm64-jspi'] as const,
      loadedModelCount: 1,
      modelIds: [request.modelId],
      memory: {
        runtimeId: allocation.runtimeId,
        revision: 1,
        allocations: [{ allocationId: allocation.allocationId, resourceId: request.modelId, webGpu }],
      },
    };
    resourceWorker.inspectRuntimeMemory.mockResolvedValueOnce({ ...snapshot, runtimeProfiles: [...snapshot.runtimeProfiles] });
    resourceWorker.inspectRuntimeMemory.mockResolvedValueOnce({ ...snapshot, runtimeProfiles: [...snapshot.runtimeProfiles], memory: { ...snapshot.memory, runtimeId: 'another-worker' } });
    await service.runPerformanceOperation({
      options: { profile: 'webgpu-wasm64-jspi' },
      signal: undefined,
      operation: async ({ scope }) => {
        const args = { input: request, sequence: 'fresh' as const, onEvent: () => {}, onSummary: () => {}, signal: scope.signal };
        const first = await scope.generate(args);
        const second = await scope.generate(args);
        expect(second.contextUsage?.modelAllocation).toBeUndefined();
        expect(resourceWorker.inspectRuntimeMemory).not.toHaveBeenCalled();
        await expect(scope.readTrialResidentMemory?.({ output: first })).resolves.toBeUndefined();
        await expect(scope.readTrialResidentMemory?.({ output: second })).resolves.toEqual({ wasmCapacityBytes: 65_536, webGpu });
        await expect(scope.readTrialResidentMemory?.({ output: second })).resolves.toBeUndefined();
        const third = await scope.generate(args);
        await expect(scope.readTrialResidentMemory?.({ output: third })).resolves.toBeUndefined();
        expect(resourceWorker.inspectRuntimeMemory).toHaveBeenCalledTimes(2);
        expect(worker.releaseRuntime).not.toHaveBeenCalled();
      },
    });
    expect(worker.releaseRuntime).toHaveBeenCalledOnce();
  });

  it('discards a late capacity read when Stop cancels the measurement lane', async () => {
    const entered = Promise.withResolvers<void>();
    const reply = Promise.withResolvers<Awaited<ReturnType<NonNullable<LlamaCppWorkerClient['inspectRuntimeMemory']>>>>();
    const controller = new AbortController();
    resourceWorker.inspectRuntimeMemory.mockImplementationOnce(() => {
      entered.resolve();
      return reply.promise;
    });
    const measured = service.runPerformanceOperation({
      options: { profile: 'cpu-wasm32' },
      signal: controller.signal,
      operation: async ({ scope }) => {
        const output = await scope.generate({ input: input(), sequence: 'fresh', onEvent: () => {}, onSummary: () => {}, signal: scope.signal });
        await expect(scope.readTrialResidentMemory?.({ output })).resolves.toBeUndefined();
      },
    });
    await entered.promise;
    controller.abort();
    await measured.catch(error => expect(error).toMatchObject({ code: 'aborted' }));
    expect(worker.releaseRuntime).not.toHaveBeenCalled();
    expect(worker.dispose).toHaveBeenCalledOnce();
    reply.resolve(undefined);
  });

  it('retires an unresponsive measurement Worker without queuing more native work', async () => {
    const { RuntimeControlTimeoutError } = await import('./types');
    resourceWorker.inspectRuntimeMemory.mockRejectedValueOnce(new RuntimeControlTimeoutError());
    await service.runPerformanceOperation({
      options: { profile: 'cpu-wasm32' },
      signal: undefined,
      operation: async ({ scope }) => {
        const args = { input: input(), sequence: 'fresh' as const, onEvent: () => {}, onSummary: () => {}, signal: scope.signal };
        const output = await scope.generate(args);
        await expect(scope.readTrialResidentMemory?.({ output })).rejects.toThrow('worker-failed');
        expect(() => scope.generate(args)).toThrow('worker-failed');
      },
    });
    expect(worker.generate).toHaveBeenCalledOnce();
    expect(worker.releaseRuntime).not.toHaveBeenCalled();
    expect(worker.dispose).toHaveBeenCalledOnce();
  });

  it('uses one fresh Worker per measured model, preserves within-model continuation, and leaves ordinary options unchanged', async () => {
    const order: string[] = [];
    worker.releaseRuntime.mockImplementation(async () => {
      order.push('release');
    });
    worker.generate.mockImplementation(async ({ request, onSummary }) => {
      order.push(request.measurement?.sequence ?? 'ordinary');
      expect(onSummary).toBeTypeOf('function');
      return { content: 'output', reasoningContent: '', toolCalls: [], finishReason: 'stop' };
    });
    await service.runPerformanceOperation({
      options: { profile: 'cpu-wasm32' },
      signal: undefined,
      operation: async ({ scope }) => {
        for (const sequence of ['fresh', 'continue'] as const) {
          await scope.generate({ input: input(), sequence, onEvent: () => {}, onSummary: () => {}, signal: scope.signal });
        }
      },
    });
    expect(order).toEqual(['fresh', 'continue', 'release']);
    expect(worker.dispose).toHaveBeenCalledOnce();
    expect(service.getOptions()).toEqual({ profile: 'auto' });
  });

  it('forwards Q2 placement only within each comparison scope', async () => {
    for (const q2Placement of ['baseline', 'gpu'] as const) {
      await service.runPerformanceOperation({
        options: { profile: 'webgpu-wasm64-jspi' },
        signal: undefined,
        operation: async ({ scope }) => {
          await scope.generate({ input: input(), sequence: 'fresh', q2Placement, onEvent: () => {}, onSummary: () => {}, signal: scope.signal });
        },
      });
    }
    await service.generate({ input: input(), onEvent: () => {}, signal: undefined });
    expect(worker.generate.mock.calls.map(([call]) => call.request.measurement)).toEqual([
      { sequence: 'fresh', observation: undefined, q2Placement: 'baseline' },
      { sequence: 'fresh', observation: undefined, q2Placement: 'gpu' },
      undefined,
    ]);
    expect(worker.releaseRuntime).toHaveBeenCalledTimes(2);
  });

  it('forwards a fixed sampling seed only within the diagnostic scope', async () => {
    const request = { ...input(), temperature: 0.7, topP: 0.95 };
    await service.runPerformanceOperation({
      options: { profile: 'cpu-wasm32' },
      signal: undefined,
      operation: async ({ scope }) => {
        await scope.generate({
          input: request,
          sequence: 'fresh',
          samplingSeed: 0,
          onEvent: () => {},
          onSummary: () => {},
          signal: scope.signal,
        });
      },
    });
    expect(worker.generate.mock.calls[0]?.[0].request).toMatchObject({
      temperature: 0.7,
      topP: 0.95,
      measurement: { sequence: 'fresh', samplingSeed: 0 },
    });
    await service.generate({ input: request, onEvent: () => {}, signal: undefined });
    expect(worker.generate.mock.calls[1]?.[0].request.measurement).toBeUndefined();
  });

  it('forwards SWA cache mode only within the two isolated measurement scopes', async () => {
    for (const swaCacheMode of ['full', 'compact'] as const) {
      await service.runPerformanceOperation({
        options: { profile: 'webgpu-wasm64-jspi' },
        signal: undefined,
        operation: async ({ scope }) => {
          await scope.generate({ input: input(), sequence: 'fresh', swaCacheMode, onEvent: () => {}, onSummary: () => {}, signal: scope.signal });
        },
      });
    }
    await service.generate({ input: input(), onEvent: () => {}, signal: undefined });
    expect(worker.generate.mock.calls.map(([call]) => call.request.measurement)).toEqual([
      { sequence: 'fresh', observation: undefined, swaCacheMode: 'full' },
      { sequence: 'fresh', observation: undefined, swaCacheMode: 'compact' },
      undefined,
    ]);
    expect(worker.dispose).toHaveBeenCalledTimes(2);
  });

  it('keeps unrelated requests outside the measured interval and rejects an escaped scope', async () => {
    let escaped: LlamaCppPerformanceScope | undefined;
    const gate = Promise.withResolvers<void>(), entered = Promise.withResolvers<void>();
    const measured = service.runPerformanceOperation({
      options: { profile: 'cpu-wasm32' },
      signal: undefined,
      operation: async ({ scope }) => {
        escaped = scope;
        entered.resolve();
        await gate.promise;
        await scope.generate({ input: input(), sequence: 'fresh', onEvent: () => {}, onSummary: () => {}, signal: scope.signal });
      },
    });
    await entered.promise;
    const ordinary = service.generate({ input: input(), onEvent: () => {}, signal: undefined });
    try {
      await new Promise(resolve => setTimeout(resolve, 0));
      expect(factory).toHaveBeenCalledOnce();
      expect(worker.generate).not.toHaveBeenCalled();
    } finally {
      gate.resolve();
      await measured;
      await ordinary;
    }
    expect(worker.generate.mock.calls.map(([call]) => call.request.measurement?.sequence)).toEqual(['fresh', undefined]);
    expect(() => escaped!.generate({ input: input(), sequence: 'fresh', onEvent: () => {}, onSummary: () => {}, signal: escaped!.signal })).toThrow('closed');
  });

  it('does not start a measurement behind already reserved work', async () => {
    const gate = Promise.withResolvers<GenerationResult>();
    worker.generate.mockReturnValueOnce(gate.promise);
    const ordinary = service.generate({ input: input(), onEvent: () => {}, signal: undefined });
    await expect(service.runPerformanceOperation({ options: { profile: 'cpu-wasm32' }, signal: undefined, operation: async () => {} })).rejects.toThrow('busy');
    expect(worker.releaseRuntime).not.toHaveBeenCalled();
    gate.resolve({ content: '', reasoningContent: '', toolCalls: [], finishReason: 'stop' });
    await ordinary;
  });

  it('rejects overlapping scoped native calls', async () => {
    const gate = Promise.withResolvers<GenerationResult>();
    worker.generate.mockReturnValueOnce(gate.promise);
    await service.runPerformanceOperation({
      options: { profile: 'cpu-wasm32' },
      signal: undefined,
      operation: async ({ scope }) => {
        const args = { input: input(), sequence: 'fresh' as const, onEvent: () => {}, onSummary: () => {}, signal: scope.signal };
        const first = scope.generate(args);
        expect(() => scope.generate(args)).toThrow('busy');
        gate.resolve({ content: '', reasoningContent: '', toolCalls: [], finishReason: 'stop' });
        await first;
      },
    });
  });
});

describe('investigation and read-only cache ownership', () => {
  it('holds the measurement lane for a callback that generates no model tokens', async () => {
    const entered = Promise.withResolvers<void>(), finish = Promise.withResolvers<void>();
    await using _cleanup = {
      async [Symbol.asyncDispose]() {
        finish.resolve();
      },
    };
    const pending = service.runPerformanceOperation({
      options: { profile: 'cpu-wasm32' },
      signal: undefined,
      operation: async () => {
        entered.resolve();
        await finish.promise;
      },
    });
    await entered.promise;
    expect(worker.generate).not.toHaveBeenCalled();
    await expect(service.runPerformanceOperation({ options: { profile: 'cpu-wasm32' }, signal: undefined, operation: async () => {} })).rejects.toThrow('busy');
    finish.resolve();
    await pending;
    expect(worker.releaseRuntime).toHaveBeenCalledOnce();
    expect(worker.generate).not.toHaveBeenCalled();
    await expect(service.runPerformanceOperation({ options: { profile: 'cpu-wasm32' }, signal: undefined, operation: async () => {} })).resolves.toBeUndefined();
  });

  it('cancels a model-free callback but keeps its lane until Worker retirement settles', async () => {
    const entered = Promise.withResolvers<void>(), retirement = Promise.withResolvers<void>();
    using _cleanup = {
      [Symbol.dispose]() {
        retirement.resolve();
        service.cancel();
      },
    };
    worker.dispose.mockReturnValueOnce(retirement.promise);
    const pending = service.runPerformanceOperation({
      options: { profile: 'cpu-wasm32' },
      signal: undefined,
      operation: async ({ scope }) => {
        entered.resolve();
        await new Promise<void>((_resolve, reject) => {
          scope.signal.addEventListener('abort', () => reject(new LlamaCppBrowserError({ code: 'aborted' })), { once: true });
        });
      },
    });
    const cancelled = expect(pending).rejects.toThrow('aborted');
    await entered.promise;
    service.cancel();
    await vi.waitFor(() => expect(worker.dispose).toHaveBeenCalledOnce());
    await expect(service.runPerformanceOperation({ options: { profile: 'cpu-wasm32' }, signal: undefined, operation: async () => {} })).rejects.toThrow('busy');
    expect(worker.generate).not.toHaveBeenCalled();
    retirement.resolve();
    await cancelled;
    await expect(service.runPerformanceOperation({ options: { profile: 'cpu-wasm32' }, signal: undefined, operation: async () => {} })).resolves.toBeUndefined();
  });

  it('does not queue investigation behind a reserved read-only invocation or evict its cache', async () => {
    const reader = (await import('./index-hosted')).createReadOnlyLlamaCppClient();
    const operation = vi.fn(async () => {});
    await using _cleanupResource = {
      async [Symbol.asyncDispose]() {
        await reader.dispose();
      },
    };
    const sending = reader.generate({ input: input(), signal: undefined, onEvent: () => {}, onProgress: () => {} });
    await expect(service.runPerformanceOperation({ options: { profile: 'cpu-wasm32' }, signal: undefined, operation })).rejects.toThrow('busy');
    await sending;
    expect(operation).not.toHaveBeenCalled();
    expect(worker.releaseRuntime).not.toHaveBeenCalled();
    expect(worker.dispose).not.toHaveBeenCalled();
  });

  it('retiring a former read-only cache owner cannot dispose a newer measured operation', async () => {
    const reader = (await import('./index-hosted')).createReadOnlyLlamaCppClient();
    await reader.generate({ input: input(), signal: undefined, onEvent: () => {}, onProgress: () => {} });
    const entered = Promise.withResolvers<void>(), finish = Promise.withResolvers<void>();
    const measured = service.runPerformanceOperation({
      options: { profile: 'cpu-wasm32' },
      signal: undefined,
      operation: async ({ scope }) => {
        entered.resolve();
        await finish.promise;
        await scope.generate({ input: input(), sequence: 'fresh', onEvent: () => {}, onSummary: () => {}, signal: scope.signal });
      },
    });
    await entered.promise;
    const retired = reader.dispose();
    try {
      await Promise.resolve();
      expect(worker.dispose).toHaveBeenCalledOnce();
    } finally {
      finish.resolve();
      await measured;
      await retired;
    }
    expect(worker.dispose).toHaveBeenCalledTimes(2);
    expect(worker.releaseRuntime).toHaveBeenCalledOnce();
    await service.generate({ input: input(), onEvent: () => {}, signal: undefined });
    expect(worker.generate.mock.calls.map(([call]) => call.request.measurement?.sequence)).toEqual([undefined, 'fresh', undefined]);
  });
});

describe('stored chat allocation targets', () => {
  it.each([undefined, 'legacy-expand'] as const)('captures the same projector mode for explicit-context warmup and an image send: %s', async visionBf16Storage => {
    service.setOptions({ options: { profile: 'cpu-wasm32', contextTokens: 4096 } });
    vi.mocked(storage.loadSettings).mockResolvedValue({ ...DEFAULT_SETTINGS, endpoint: { type: 'llama_cpp_browser' }, storageType: 'local', experimental: { llamaCppBrowser: { visionBf16Storage } } });
    await service.prepareModel({ modelId: 'user/local', signal: undefined });
    const image = input();
    image.messages = [{ role: 'user', content: [{ type: 'image', blob: new Blob(['fixture'], { type: 'image/png' }) }] }];
    await service.generate({ input: image, onEvent: () => {}, signal: undefined });
    expect(worker.prepareModel.mock.calls[0]?.[0].request.options.visionBf16Storage).toBe(visionBf16Storage);
    expect(worker.generate.mock.calls[0]?.[0].request.options.visionBf16Storage).toBe(visionBf16Storage);
    expect(storage.loadSettings).toHaveBeenCalledTimes(2);
  });

  it('owns a late projector-settings rejection when explicit-context preparation is skipped by a busy lane', async () => {
    service.setOptions({ options: { profile: 'cpu-wasm32', contextTokens: 4096 } });
    const blocked = Promise.withResolvers<GenerationResult>();
    worker.generate.mockReturnValueOnce(blocked.promise);
    const sending = service.generate({ input: input(), onEvent: () => {}, signal: undefined });
    await vi.waitFor(() => expect(worker.generate).toHaveBeenCalledOnce());
    const settings = Promise.withResolvers<Awaited<ReturnType<typeof storage.loadSettings>>>();
    vi.mocked(storage.loadSettings).mockReturnValueOnce(settings.promise);
    await expect(service.prepareModel({ modelId: 'user/local', signal: undefined })).resolves.toBe('skipped-busy');
    settings.reject(new Error('late settings error'));
    await new Promise(resolve => setTimeout(resolve, 0));
    expect(worker.prepareModel).not.toHaveBeenCalled();
    blocked.resolve({ content: '', reasoningContent: '', toolCalls: [], finishReason: 'stop' });
    await sending;
  });

  it('uses the saved target for warmup and the next generation', async () => {
    vi.mocked(storage.loadSettings).mockResolvedValue({ ...DEFAULT_SETTINGS, endpoint: { type: 'llama_cpp_browser' }, storageType: 'local', experimental: { llamaCppBrowser: { contextTokens: 65536 } } });
    await service.prepareModel({ modelId: 'user/local', signal: undefined });
    await service.generate({ input: input(), onEvent: () => {}, signal: undefined });
    expect(worker.prepareModel.mock.calls[0]?.[0].request.options.contextTokens).toBe(65536);
    expect(worker.generate.mock.calls[0]?.[0].request.options.contextTokens).toBe(65536);
    expect(service.getOptions()).toEqual({ profile: 'auto' });
  });

  it('keeps one accepted target across tool continuations while applying later settings to later operations', async () => {
    vi.mocked(storage.loadSettings).mockResolvedValue({ ...DEFAULT_SETTINGS, endpoint: { type: 'llama_cpp_browser' }, storageType: 'local', experimental: { llamaCppBrowser: { contextTokens: 65536 } } });
    await service.runGenerationOperation({
      signal: new AbortController().signal,
      operation: async ({ scope }) => {
        await scope.generate({ input: input(), onEvent: () => {}, signal: undefined });
        vi.mocked(storage.loadSettings).mockResolvedValue({ ...DEFAULT_SETTINGS, endpoint: { type: 'llama_cpp_browser' }, storageType: 'local', experimental: { llamaCppBrowser: { contextTokens: 131072 } } });
        await scope.generate({ input: input(), onEvent: () => {}, signal: undefined });
      },
    });
    expect(storage.loadSettings).toHaveBeenCalledOnce();
    await service.generate({ input: input(), onEvent: () => {}, signal: undefined });
    expect(worker.generate.mock.calls.map(([call]) => call.request.options.contextTokens)).toEqual([65536, 65536, 131072]);
  });

  it('passes explicit model preferences through the worker boundary without loading settings', async () => {
    service.setOptions({ options: { profile: 'auto', contextTokens: 131072, architectureOptimizations: { qwen4: 'disabled' }, memoryPolicy: 'speed-priority' } });
    await service.generate({ input: input(), onEvent: () => {}, signal: undefined });
    expect(worker.generate.mock.calls[0]?.[0].request.options).toMatchObject({
      contextTokens: 131072,
      architectureOptimizations: { qwen4: 'disabled' },
      memoryPolicy: 'speed-priority',
    });
    expect(storage.loadSettings).not.toHaveBeenCalled();
  });

  it('keeps audio context allocation independent of the saved chat capacity', async () => {
    vi.mocked(storage.loadSettings).mockRejectedValue(new Error('audio must not read chat preferences'));
    await service.generateAudio({ input: audioInput(), cancellationSignal: undefined });
    expect(storage.loadSettings).not.toHaveBeenCalled();
    expect(worker.generateAudio.mock.calls[0]?.[0].request.contextTokens).toBe(audioInput().contextTokens);
    expect(worker.generateAudio.mock.calls[0]?.[0].request.options.contextTokens).toBeUndefined();
  });

  it('rejects invalid saved targets before acquiring a worker and permits a corrected request', async () => {
    vi.mocked(storage.loadSettings).mockResolvedValue({ ...DEFAULT_SETTINGS, endpoint: { type: 'llama_cpp_browser' }, storageType: 'local', experimental: { llamaCppBrowser: { contextTokens: -1 } } });
    await expect(service.generate({ input: input(), onEvent: () => {}, signal: undefined })).rejects.toThrow();
    expect(factory).not.toHaveBeenCalled();
    vi.mocked(storage.loadSettings).mockResolvedValue(null);
    await service.generate({ input: input(), onEvent: () => {}, signal: undefined });
    expect(worker.generate).toHaveBeenCalledOnce();
  });
});

describe('trial interruption through the unchanged real performance service', () => {
  it.each([true, false])('retires the interrupted owner and reacquires without reusing a poisoned scope (canReuse=%s)', async canReuse => {
    const plan = performancePlan({ models: 2 });
    factory.mockImplementation(() => {
      worker.canReuse.mockReturnValue(true);
      return { ...worker, ...resourceWorker };
    });
    vi.mocked(listStoredModels).mockResolvedValue(plan.models);
    const runner = createPerformanceRunner({ service, runKernelDiagnostic: undefined, now: () => 100, date: () => plan.createdAt, hidden: () => false, waitUntilVisible: async ({ signal }) => signal.throwIfAborted(), publish: () => {} });
    using _stop = {
      [Symbol.dispose]() {
        runner.stop();
      },
    };
    worker.generate.mockImplementationOnce(async ({ signal, onEvent, onSummary }) => {
      await onEvent({ event: { type: 'text', text: 'partial' } });
      expect(runner.interruptCurrent({ trialId: runner.snapshot()!.trials[0]!.id })).toBe(true);
      expect(signal?.aborted).toBe(true);
      worker.canReuse.mockReturnValue(canReuse);
      onSummary?.({ diagnostic: performanceReport({ outcome: 'aborted' }) });
      throw new LlamaCppBrowserError({ code: 'aborted' });
    }).mockImplementation(async ({ onEvent, onSummary }) => {
      worker.canReuse.mockReturnValue(true);
      await onEvent({ event: { type: 'text', text: 'answer' } });
      onSummary?.({ diagnostic: performanceReport() });
      return { content: 'answer', reasoningContent: '', toolCalls: [], finishReason: 'stop' };
    });
    await runner.start({ plan, environment: performanceEnvironment() });
    const result = runner.snapshot()!;
    expect(result.modelErrors).toEqual([]);
    expect(result.trials).toHaveLength(10);
    expect(result.trials[0]).toMatchObject({ status: 'interrupted', partialText: 'partial', interruption: { recovery: 'new-scope' } });
    expect(result.trials.slice(1).every(trial => trial.status === 'succeeded')).toBe(true);
    expect(factory).toHaveBeenCalledTimes(3);
    expect(worker.dispose).toHaveBeenCalledTimes(3);
    expect(worker.generate).toHaveBeenCalledTimes(10);
    expect(service.getOptions()).toEqual({ profile: 'auto' });
  });

  it('does not start the next request before the real service finishes asynchronous retirement', async () => {
    const plan = performancePlan();
    vi.mocked(listStoredModels).mockResolvedValue(plan.models);
    const retirement = Promise.withResolvers<void>();
    const runner = createPerformanceRunner({ service, runKernelDiagnostic: undefined, now: () => 100, date: () => plan.createdAt, hidden: () => false, waitUntilVisible: async ({ signal }) => signal.throwIfAborted(), publish: () => {} });
    using _cleanup = {
      [Symbol.dispose]() {
        retirement.resolve();
        runner.stop();
      },
    };
    // Worker retirement is not just releaseRuntime; its transport handle must settle.
    worker.dispose.mockReturnValueOnce(retirement.promise);
    worker.generate.mockImplementationOnce(async () => {
      runner.interruptCurrent({ trialId: runner.snapshot()!.trials[0]!.id });
      throw new LlamaCppBrowserError({ code: 'aborted' });
    });
    const pending = runner.start({ plan, environment: performanceEnvironment() });
    await vi.waitFor(() => expect(worker.dispose).toHaveBeenCalledOnce());
    expect(worker.generate).toHaveBeenCalledOnce();
    expect(factory).toHaveBeenCalledOnce();
    retirement.resolve();
    await pending;
    expect(factory).toHaveBeenCalledTimes(2);
    expect(runner.snapshot()!.trials[0]?.interruption?.recovery).toBe('new-scope');
  });
});

it('registers and removes temporary files without acquiring a Worker or copying to persistent storage', async () => {
  const bytes = new Uint8Array(32);
  bytes.set([71, 71, 85, 70, 3, 0, 0, 0]);
  const file = new File([bytes], 'direct.gguf');
  Object.defineProperty(file, 'slice', { value: (start: number, end: number) => new NodeBlob([bytes.slice(start, end)]) });
  const stream = vi.fn(() => {
    throw new Error('No copying');
  });
  Object.defineProperty(file, 'stream', { value: stream });
  const changed = vi.fn();
  using _subscription = { [Symbol.dispose]: service.subscribeModelList({ listener: changed }) };
  await service.importModel({ file, storage: 'temp', signal: undefined });
  expect(factory).not.toHaveBeenCalled();
  expect(worker.importModel).not.toHaveBeenCalled();
  expect(stream).not.toHaveBeenCalled();
  // Registration and confirmed publication may notify independently.
  expect(changed).toHaveBeenCalled();
  vi.mocked(listStoredModels).mockRejectedValue(new Error('Browser storage unavailable'));
  const models = await service.listModelEntries({ signal: undefined });
  expect(models.map(model => model.modelId)).toEqual(['temp/direct-GGUF']);
  changed.mockClear();
  await service.removeTemporaryModel({ modelId: models[0]!.modelId, signal: undefined });
  expect(changed).toHaveBeenCalledOnce();
  vi.mocked(listStoredModels).mockResolvedValue([]);
  expect(await service.listModelEntries({ signal: undefined })).toEqual([]);
  expect(removeStoredModel).not.toHaveBeenCalled();
  expect(factory).not.toHaveBeenCalled();
});

function liveLeaseFixture() {
  const release = Promise.withResolvers<void>();
  const ready = Promise.withResolvers<import('./live-types').LiveScope>();
  const controller = new AbortController();
  const pending = service.runLiveSession({
    modelId: 'user/local',
    instructions: '',
    tools: [],
    signal: controller.signal,
    onProgress: () => {},
    operation: async ({ scope }) => {
      ready.resolve(scope);
      await release.promise;
    },
  });
  void pending.catch(ready.reject);
  return {
    ready: ready.promise,
    pending,
    release,
    controller,
    async [Symbol.asyncDispose]() {
      release.resolve();
      controller.abort();
      await pending.catch(() => {});
    },
  };
}

describe('live conversation shared lane ownership', () => {
  it('reserves the lane immediately and rejects competing chats and sessions', async () => {
    await using lease = liveLeaseFixture();
    await expect(service.generate({ input: input(), onEvent: async () => {}, signal: undefined })).rejects.toThrow('busy');
    await expect(service.runLiveSession({ modelId: 'user/local', instructions: '', tools: [], signal: new AbortController().signal, onProgress: () => {}, operation: async () => {} })).rejects.toThrow('busy');
    await lease.ready;
    expect(worker.generate).not.toHaveBeenCalled();
    lease.release.resolve();
    await lease.pending;
    await service.generate({ input: input(), onEvent: async () => {}, signal: undefined });
    expect(worker.generate).toHaveBeenCalledOnce();
  });

  it('ignores unrelated cancel/release while a live session owns the worker', async () => {
    await using lease = liveLeaseFixture();
    const scope = await lease.ready;
    service.cancel();
    service.release();
    await scope.request({ command: { type: 'reset' }, onEvent: async () => {} });
    expect(worker.dispose).not.toHaveBeenCalled();
    lease.release.resolve();
    await lease.pending;
    expect(worker.live.mock.calls.at(-1)?.[0].request).toMatchObject({ type: 'command', command: { type: 'close' } });
    await expect(scope.request({ command: { type: 'reset' }, onEvent: async () => {} })).rejects.toThrow('aborted');
  });

  it('accepts interruption out of band while a native command is pending', async () => {
    await using lease = liveLeaseFixture();
    const scope = await lease.ready;
    const gate = Promise.withResolvers<import('./live-types').LiveResult>();
    using unblock = {
      [Symbol.dispose]() {
        gate.resolve({ type: 'answer', turnId: 'turn', text: '', toolCalls: [], finishReason: 'interrupted' });
      },
    };
    void unblock;
    worker.live.mockReturnValueOnce(gate.promise);
    const command = scope.request({ command: { type: 'respond', turnId: 'turn', output: 'mixed', maxSteps: 20 }, onEvent: async () => {} });
    await expect(scope.request({ command: { type: 'reset' }, onEvent: async () => {} })).rejects.toThrow('busy');
    await scope.interrupt({ turnId: 'turn' });
    expect(worker.interruptLive).toHaveBeenCalledWith({ sessionId: scope.info.sessionId, turnId: 'turn' });
    expect(worker.dispose).not.toHaveBeenCalled();
    gate.resolve({ type: 'answer', turnId: 'turn', text: '', toolCalls: [], finishReason: 'interrupted' });
    await command;
  });

  it('closes an idle native session when its owner aborts', async () => {
    await using lease = liveLeaseFixture();
    await lease.ready;
    lease.controller.abort();
    await expect(lease.pending).rejects.toThrow('aborted');
    expect(worker.live.mock.calls.at(-1)?.[0].request).toMatchObject({ command: { type: 'close' } });
    await service.generate({ input: input(), onEvent: async () => {}, signal: undefined });
    expect(worker.generate).toHaveBeenCalledOnce();
  });

  it('closes after operation failure without leaking the lease', async () => {
    await expect(service.runLiveSession({
      modelId: 'user/local',
      instructions: '',
      tools: [],
      signal: new AbortController().signal,
      onProgress: () => {},
      operation: async () => {
        throw new Error('operation failed');
      },
    })).rejects.toThrow();
    expect(worker.live.mock.calls.at(-1)?.[0].request).toMatchObject({ command: { type: 'close' } });
    await service.generate({ input: input(), onEvent: async () => {}, signal: undefined });
    expect(worker.generate).toHaveBeenCalledOnce();
  });

  it('keeps close owned by the service instead of accepting a client command', async () => {
    await using lease = liveLeaseFixture();
    const scope = await lease.ready;
    expect(() => scope.request({ command: { type: 'close' }, onEvent: async () => {} })).toThrow('owns session close');
  });
});

it('keeps structured template arguments through the scoped generation service and worker request', async () => {
  const chatTemplateKwargs = { target_lang: 'en', glossary: [{ source: 'a', target: 'b' }] };
  await service.runGenerationOperation({
    signal: undefined,
    operation: async ({ scope }) => {
      await scope.generate({ input: { ...input(), chatTemplateKwargs }, onEvent: () => {}, signal: scope.signal });
    },
  });
  expect(worker.generate.mock.calls[0]?.[0].request.chatTemplateKwargs).toEqual(chatTemplateKwargs);
  expect(worker.generate.mock.calls[0]?.[0].request.messages).toEqual(input().messages);
});

it('uses the diagnostics worker selection independently of the global chat worker', async () => {
  const { getBrowserInferenceWorkerActualMode, setBrowserInferenceWorkerPreferences } = await import('@/logic/browser-inference-worker-config');
  setBrowserInferenceWorkerPreferences({ modes: { llamaCppBrowser: 'shared' }, modelPlacement: 'per_engine' });
  await service.runPerformanceOperation({
    options: { profile: 'cpu-wasm32' },
    signal: undefined,
    operation: async ({ scope }) => {
      expect(scope.workerMode).toBe('dedicated');
      expect(getBrowserInferenceWorkerActualMode({ engine: 'llamaCppBrowser' })?.mode).toBe('dedicated');
    },
  });
  expect(factory).toHaveBeenNthCalledWith(1);
  expect(worker.dispose).toHaveBeenCalledOnce();
  expect(getBrowserInferenceWorkerActualMode({ engine: 'llamaCppBrowser' })).toBeUndefined();

  setBrowserInferenceWorkerPreferences({ modes: { llamaCppBrowser: 'dedicated' }, modelPlacement: 'per_engine' });
  const stopAndReleaseSharedRuntime = vi.fn(async () => {});
  factory.mockImplementationOnce(() => ({ ...worker, ...resourceWorker, stopAndReleaseSharedRuntime }));
  await service.runPerformanceOperation({
    options: { profile: 'cpu-wasm32' },
    signal: undefined,
    workerMode: 'shared',
    operation: async ({ scope }) => {
      expect(scope.workerMode).toBe('shared');
    },
  });
  expect(factory).toHaveBeenNthCalledWith(2, {
    route: { type: 'shared', modelId: undefined, residency: 'single', fileAccess: 'snapshot-opfs', measurement: true },
  });
  expect(worker.dispose).toHaveBeenCalledTimes(2);
  expect(stopAndReleaseSharedRuntime).toHaveBeenCalledOnce();
  await service.generate({ input: input(), onEvent: () => {}, signal: undefined });
  expect(factory).toHaveBeenNthCalledWith(3, {
    route: { type: 'dedicated', modelId: undefined, residency: 'multiple', fileAccess: 'snapshot-opfs' },
  });
});

it.each([false, true])('holds the measurement lane until a private Shared runtime acknowledges release (operation failed: %s)', async fail => {
  const resources = (await import('./index-hosted')).llamaCppBrowserResources;
  const acknowledgement = Promise.withResolvers<void>();
  const release = vi.fn(() => acknowledgement.promise);
  factory.mockImplementationOnce(() => ({ ...worker, ...resourceWorker, stopAndReleaseSharedRuntime: release }));
  const operation = vi.fn(async () => {
    if (fail) {
      throw new Error('Model operation failed');
    }
  });
  const pending = service.runPerformanceOperation({
    options: { profile: 'cpu-wasm32' },
    signal: undefined,
    workerMode: 'shared',
    operation,
  });
  void pending.catch(() => {});
  try {
    await vi.waitFor(() => expect(release).toHaveBeenCalledOnce());
    expect(resources.getStatus()).toBe('busy');
    expect(worker.dispose).not.toHaveBeenCalled();
    expect(worker.releaseRuntime).not.toHaveBeenCalled();
    await expect(service.runPerformanceOperation({ options: { profile: 'cpu-wasm32' }, signal: undefined, operation }))
      .rejects.toThrow('busy');
    expect(factory).toHaveBeenCalledOnce();
  } finally {
    acknowledgement.resolve();
  }
  if (fail) {
    await expect(pending).rejects.toThrow('runtime-error');
  } else {
    await pending;
  }
  expect(worker.dispose).toHaveBeenCalledOnce();
  expect(resources.getStatus()).not.toBe('busy');
});

it('retires the measured Shared connection if the runtime cannot acknowledge release', async () => {
  const stopAndReleaseSharedRuntime = vi.fn().mockRejectedValue(new Error('Owner disconnected'));
  factory.mockImplementationOnce(() => ({ ...worker, ...resourceWorker, stopAndReleaseSharedRuntime }));
  await expect(service.runPerformanceOperation({
    options: { profile: 'cpu-wasm32' },
    signal: undefined,
    workerMode: 'shared',
    operation: async () => {},
  })).rejects.toMatchObject({ name: 'MeasurementWorkerReleaseError' });
  expect(worker.dispose).toHaveBeenCalledOnce();
});

it.each(['dedicated', 'shared'] as const)('blocks a new %s measurement until the abandoned Shared worker acknowledges release', async workerMode => {
  const resources = (await import('./index-hosted')).llamaCppBrowserResources;
  const recovered = Promise.withResolvers<void>();
  confirmRelease.mockReturnValueOnce(recovered.promise);
  const operation = vi.fn(async () => {});
  const stopAndReleaseSharedRuntime = vi.fn(async () => {});
  factory.mockImplementationOnce(() => ({ ...worker, ...resourceWorker, stopAndReleaseSharedRuntime }));
  const args = { options: { profile: 'cpu-wasm32' as const }, signal: undefined, workerMode, operation };
  const pending = service.runPerformanceOperation(args);
  try {
    await vi.waitFor(() => expect(confirmRelease).toHaveBeenCalledOnce());
    expect(resources.getStatus()).toBe('busy');
    expect(factory).not.toHaveBeenCalled();
    expect(operation).not.toHaveBeenCalled();
  } finally {
    recovered.resolve();
  }
  await pending;
  expect(operation).toHaveBeenCalledOnce();

  confirmRelease.mockRejectedValueOnce(new Error('Old runtime stopped responding'));
  await expect(service.runPerformanceOperation(args)).rejects.toMatchObject({
    name: 'MeasurementWorkerReleaseError',
    message: 'A previous diagnostics SharedWorker has not confirmed release',
  });
  expect(factory).toHaveBeenCalledOnce();
  expect(operation).toHaveBeenCalledOnce();
});
