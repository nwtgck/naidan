import { forceStopInferenceWorkers, inferenceWorkerState } from '@/logic/browser-inference-worker-lifetime';
vi.mock('../model-graph/request-settings', () => ({ readModelGraphRequestSettings: vi.fn(async () => []) }));
import { installHandleCloneProbe } from '@/utils/worker-capability-probe.test-support';
import { TEST_ONLY as capabilityTest, wrapWorkerRemote } from '@/utils/worker-transport';
import { MockFileSystemDirectoryHandle } from '@/features/wesh/mocks/InMemoryFileSystem';
import type { DeletionPlan } from '@/features/llama-cpp-browser/runtime/deletion-plan';
import { resolvedModelFixture } from './test-utils/resolved-model.test-support';
import { Blob as NodeBlob } from 'node:buffer';
import { webcrypto } from 'node:crypto';
import { temporaryModels } from '@/features/llama-cpp-browser/runtime/temporary-model-store';
import { directoryForModelFile } from '@/features/llama-cpp-browser/runtime/model-directory-input';
import { memoryDiagnosticsHistories, TEST_ONLY as memoryHistoryTest } from '@/features/llama-cpp-browser/memory-diagnostics-store';
import { createAudioPreviewRequests } from '@/features/audio-generation/preview-requests';
import type { AudioPreviewEvent } from '@/features/audio-generation/types';
import { audioResult } from '@/features/audio-generation/test-utils/wav.test-support';
import { defaultAudioParameters } from '@/features/audio-generation/types';
import type { Progress } from '@/features/llama-cpp-browser/types';
import { readDiagnostics } from '@/features/llama-cpp-browser/test-utils/diagnostics.test-support';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { LlamaCppBrowserError } from '@/features/llama-cpp-browser/types';
import { llamaCppSharedWorkerPageNamePrefix, type AcceptedGenerateInput, type AcceptedAudioInput, type LlamaCppWorkerApi } from './types';
import { visionAdmission } from '@/features/llama-cpp-browser/performance/vision.test-support';
import { performanceReport } from '@/features/llama-cpp-browser/test-utils/performance.test-support';
import type { Diagnostic } from '@/features/llama-cpp-browser/debug-log';
import { confirmMeasurementWorkerRelease, createLlamaCppWorkerClient, TEST_ONLY } from './client-hosted';
import { createLlamaCppWorkerSessionClient } from './client-session';
const transport = vi.hoisted(() => ({ remote: { configureResidency: vi.fn(async () => {}), release: vi.fn(), releaseLoadedModel: vi.fn(), prepareVision: vi.fn(), prepareModel: vi.fn(), requestAudioPreview: vi.fn(async () => {}), finishAudioGeneration: vi.fn(), generateAudio: vi.fn(), probeProfiles: vi.fn(), listModelEntries: vi.fn(), importModel: vi.fn(), importDirectory: vi.fn(), removeModel: vi.fn(), generate: vi.fn(), cancelGeneration: vi.fn(), interruptLive: vi.fn() }, release: vi.fn() }));
const openSharedConnection = vi.hoisted(() => vi.fn());
vi.mock('@/utils/shared-worker-connection', async importOriginal => ({
  ...await importOriginal<typeof import('@/utils/shared-worker-connection')>(),
  openSharedWorkerConnection: openSharedConnection,
}));
vi.mock('@/utils/worker-transport', async importOriginal => ({
  ...await importOriginal<typeof import('@/utils/worker-transport')>(),
  wrapWorkerRemote: () => transport.remote,
  releaseWorkerRemote: transport.release,
  workerProxy: ({ value }: { value: unknown }) => value,
}));
class TestWorker extends EventTarget {
  postMessage = vi.fn();
  static instances: TestWorker[] = [];
  terminate = vi.fn();

  constructor() {
    super();
    TestWorker.instances.push(this);
  }
}

let capabilityProbe: ReturnType<typeof installHandleCloneProbe>;

beforeEach(() => {
  capabilityProbe = installHandleCloneProbe();
  capabilityTest.resetCapabilitySupport();
  memoryHistoryTest.reset();
  vi.clearAllMocks();
  TestWorker.instances = [];
  vi.stubGlobal('Worker', TestWorker);
  transport.remote.release.mockReset();
  transport.remote.release.mockResolvedValue(undefined);
  transport.remote.listModelEntries.mockResolvedValue([]);
  transport.remote.cancelGeneration.mockResolvedValue(undefined);
  transport.remote.finishAudioGeneration.mockReset();
  transport.remote.finishAudioGeneration.mockResolvedValue(undefined);
  transport.remote.generate.mockReset();
  transport.remote.generateAudio.mockReset();
  transport.remote.generateAudio.mockResolvedValue(audioResult());
  transport.remote.importModel.mockReset();
  transport.remote.importDirectory.mockReset();
  transport.remote.prepareModel.mockReset();
  transport.remote.prepareModel.mockResolvedValue(undefined);
});

afterEach(() => {
  capabilityProbe[Symbol.dispose]();
  vi.unstubAllGlobals();
  vi.useRealTimers();
});

async function waitForCall({ received }: { received: () => boolean }): Promise<void> {
  for (let turns = 0; !received() && turns < 100; turns++) {
    await Promise.resolve();
  }
  expect(received()).toBe(true);
}

function connectedMixedClient({ measurement }: { measurement: true | undefined }) {
  vi.stubGlobal('SharedWorker', class {});
  vi.stubGlobal('crypto', webcrypto);
  const endpoint = new EventTarget();
  const lifetime = new AbortController();
  const result = { content: '', reasoningContent: '', toolCalls: [], finishReason: 'stop' };
  const remote = {
    probeSnapshot: vi.fn(async () => ({
      capabilities: { recommended: 'cpu-wasm32', profiles: [{ profile: 'cpu-wasm32', status: 'available' }] },
      busy: false,
      models: { loadedModelCount: 1, modelIds: ['user/shared-model'] },
      activity: { loadingModelIds: [], runningModelIds: [] },
    })),
    generate: vi.fn(async () => result),
    cancelGeneration: vi.fn(async () => {}),
    stopAndReleaseRuntime: vi.fn(async () => {}),
    live: vi.fn<LlamaCppWorkerApi['live']>(),
    releaseLoadedModel: vi.fn(() => new Promise(() => {})),
  };
  openSharedConnection.mockResolvedValueOnce({
    endpoint,
    remote,
    connectionId: '00000000-0000-4000-8000-000000000001',
    signal: lifetime.signal,
    close: () => lifetime.abort(),
    call: ({ operation }: { operation(input: { remote: typeof remote }): Promise<unknown> }) => operation({ remote }),
  });
  return {
    client: createLlamaCppWorkerClient({
      route: {
        type: 'shared',
        modelId: undefined,
        residency: 'multiple',
        fileAccess: 'snapshot-opfs',
        ...(measurement ? { measurement } : {}),
      },
    }),
    endpoint,
    remote,
    result,
  };
}

it('physically terminates a dedicated worker during generation and discards the disposed client', async () => {
  const engine = 'llamaCppBrowser';
  transport.remote.generate.mockReturnValueOnce(new Promise(() => {}));
  const client = createLlamaCppWorkerClient();
  const run = client.generate({ request: generationInput(), onEvent: () => {}, onProgress: () => {}, signal: undefined });
  const failed = expect(run).rejects.toThrow();
  await waitForCall({ received: () => transport.remote.generate.mock.calls.length > 0 });
  expect(inferenceWorkerState({ engine })).toBe('running');
  await forceStopInferenceWorkers({ engine });
  await failed;
  expect(client.canReuse()).toBe(false);
  expect(TestWorker.instances[0]!.terminate).toHaveBeenCalledOnce();
  expect(TestWorker.instances).toHaveLength(1);
  expect(inferenceWorkerState({ engine })).toBe('stopped');
});

describe('Shared route with a Dedicated fallback', () => {
  it('replaces a stopped fallback on demand when the SharedWorker was unavailable', async () => {
    vi.stubGlobal('crypto', webcrypto);
    vi.stubGlobal('SharedWorker', class {});
    openSharedConnection.mockRejectedValueOnce(new Error('Unavailable'));
    const client = createLlamaCppWorkerClient({
      route: { type: 'shared', modelId: undefined, residency: 'multiple', fileAccess: 'snapshot-opfs' },
    });
    await using _cleanup = {
      async [Symbol.asyncDispose]() {
        await client.dispose();
      },
    };
    const capabilities = { recommended: 'cpu-wasm32', profiles: [{ profile: 'cpu-wasm32', status: 'available' }] };
    transport.remote.probeProfiles.mockResolvedValue(capabilities);
    await expect(client.probeProfiles({ signal: undefined })).resolves.toEqual(capabilities);
    await forceStopInferenceWorkers({ engine: 'llamaCppBrowser' });
    expect(TestWorker.instances[0]?.terminate).toHaveBeenCalledOnce();
    expect(TestWorker.instances).toHaveLength(1);
    await expect(client.probeProfiles({ signal: undefined })).resolves.toEqual(capabilities);
    expect(TestWorker.instances).toHaveLength(2);
  });

  it('stops only the matching Shared live session without invalidating queued Shared inference', async () => {
    const { client, endpoint, remote, result } = connectedMixedClient({ measurement: undefined });
    await using _cleanup = {
      async [Symbol.asyncDispose]() {
        await client.dispose();
      },
    };
    const sessionId = 'current-session';
    const onSharedStop = vi.fn();
    const accepted = client.captureSharedRuntimeStop?.();
    const finish = client.bindInvocationScope?.({ sharedStopSignal: accepted, onSharedStop });
    const { modelId, resolvedModel } = generationInput();
    remote.live.mockResolvedValueOnce({ type: 'opened', sessionId, inputSampleRate: 16000, outputSampleRate: 24000, vision: 'unavailable', contextTokens: 1024 });
    await client.live({
      request: { type: 'open', sessionId, prepare: { modelId, resolvedModel, debug: 'off', options: { profile: 'cpu-wasm32' } }, instructions: '', tools: [] },
      onEvent: async () => {},
      onProgress: () => {},
      signal: undefined,
    });
    endpoint.dispatchEvent(new MessageEvent('message', { data: { kind: 'naidan-llama-cpp-live-stop', sessionId: 'expired-session' } }));
    expect(onSharedStop).not.toHaveBeenCalled();
    endpoint.dispatchEvent(new MessageEvent('message', { data: { kind: 'naidan-llama-cpp-live-stop', sessionId } }));
    expect(onSharedStop).toHaveBeenCalledOnce();
    finish?.();

    const finishQueued = client.bindInvocationScope?.({ sharedStopSignal: accepted, onSharedStop });
    const request = { ...generationInput(), options: { profile: 'cpu-wasm32' as const } };
    await expect(client.generate({ request, onEvent: () => {}, onProgress: () => {}, signal: undefined })).resolves.toEqual(result);
    expect(onSharedStop).toHaveBeenCalledOnce();
    finishQueued?.();
  });

  it('stops only Shared scopes, including queued work that later selects Shared', async () => {
    const { client, endpoint, remote, result } = connectedMixedClient({ measurement: undefined });
    const native = Promise.withResolvers<typeof result>();
    await using _cleanup = {
      async [Symbol.asyncDispose]() {
        native.resolve(result);
        await client.dispose();
      },
    };
    const acceptedBeforeStop = client.captureSharedRuntimeStop?.();
    const onSharedStop = vi.fn();
    const fallback = { ...generationInput(), options: { profile: 'webgpu-wasm64-jspi' as const } };
    const run = ({ request }: { request: AcceptedGenerateInput }) => client.generate({ request, onEvent: () => {}, onProgress: () => {}, signal: undefined });
    const finish = client.bindInvocationScope?.({ sharedStopSignal: acceptedBeforeStop, onSharedStop });
    transport.remote.generate.mockReturnValueOnce(native.promise).mockResolvedValue(result);
    const dedicated = run({ request: fallback });
    await vi.waitFor(() => expect(transport.remote.generate).toHaveBeenCalledOnce());
    endpoint.dispatchEvent(new MessageEvent('message', { data: { kind: 'naidan-llama-cpp-runtime-stop' } }));
    expect(onSharedStop).not.toHaveBeenCalled();
    native.resolve(result);
    await expect(dedicated).resolves.toEqual(result);
    finish?.();

    const finishQueuedFallback = client.bindInvocationScope?.({ sharedStopSignal: acceptedBeforeStop, onSharedStop });
    await expect(run({ request: fallback })).resolves.toEqual(result);
    expect(onSharedStop).not.toHaveBeenCalled();
    finishQueuedFallback?.();

    const sharedRequest = { ...generationInput(), options: { profile: 'cpu-wasm32' as const } };
    const finishQueuedShared = client.bindInvocationScope?.({ sharedStopSignal: acceptedBeforeStop, onSharedStop });
    await expect(run({ request: sharedRequest })).rejects.toThrow('aborted');
    expect(remote.generate).not.toHaveBeenCalled();
    expect(onSharedStop).toHaveBeenCalledOnce();
    finishQueuedShared?.();

    const finishShared = client.bindInvocationScope?.({ sharedStopSignal: client.captureSharedRuntimeStop?.(), onSharedStop });
    await expect(run({ request: sharedRequest })).resolves.toEqual(result);
    endpoint.dispatchEvent(new MessageEvent('message', { data: { kind: 'naidan-llama-cpp-runtime-stop' } }));
    expect(onSharedStop).toHaveBeenCalledTimes(2);
    finishShared?.();
  });

  it('dispatches a dedicated unload without replacing the in-flight loading operation', async () => {
    const { client, result } = connectedMixedClient({ measurement: undefined });
    const native = Promise.withResolvers<typeof result>();
    await using _cleanup = {
      async [Symbol.asyncDispose]() {
        native.resolve(result);
        await client.dispose();
      },
    };
    transport.remote.generate.mockReturnValueOnce(native.promise);
    const generating = client.generate({ request: { ...generationInput(), options: { profile: 'webgpu-wasm64-jspi' } }, onEvent: () => {}, onProgress: () => {}, signal: undefined });
    await vi.waitFor(() => expect(transport.remote.generate).toHaveBeenCalledOnce());
    TestWorker.instances[0]!.dispatchEvent(new MessageEvent('message', {
      data: { kind: 'naidan-llama-cpp-loaded-models', models: { loadedModelCount: 1, modelIds: ['user/other'] } },
    }));
    transport.remote.releaseLoadedModel.mockResolvedValueOnce('released');
    await expect(client.releaseLoadedModel?.({ modelId: 'user/other' })).resolves.toBe('released');
    expect(transport.remote.cancelGeneration).not.toHaveBeenCalled();
    native.resolve(result);
    await expect(generating).resolves.toEqual(result);
  });

  it('releases a Dedicated-only resident without calling its unresponsive Shared peer', async () => {
    const { client, remote, result } = connectedMixedClient({ measurement: undefined });
    await using _cleanup = {
      async [Symbol.asyncDispose]() {
        await client.dispose();
      },
    };
    transport.remote.generate.mockResolvedValueOnce(result);
    await client.generate({ request: { ...generationInput(), options: { profile: 'webgpu-wasm64-jspi' } }, onEvent: () => {}, onProgress: () => {}, signal: undefined });
    TestWorker.instances[0]!.dispatchEvent(new MessageEvent('message', {
      data: { kind: 'naidan-llama-cpp-loaded-models', models: { loadedModelCount: 1, modelIds: ['user/local'] } },
    }));
    transport.remote.releaseLoadedModel.mockResolvedValueOnce('released');
    await expect(client.releaseSharedLoadedModel?.({ modelId: 'user/local' })).resolves.toBe('idle');
    await expect(client.releaseLoadedModel?.({ modelId: 'user/local' })).resolves.toBe('released');
    expect(remote.releaseLoadedModel).not.toHaveBeenCalled();
    expect(transport.remote.releaseLoadedModel).toHaveBeenCalledExactlyOnceWith({ modelId: 'user/local', sourceScopeId: undefined, expiresAt: expect.any(Number) });
  });
});

describe('hosted Worker lifetime', () => {
  it('rejects a pending live interruption when its shared port closes', async () => {
    const worker = new TestWorker() as unknown as Worker;
    const lifetime = new AbortController();
    const reply = Promise.withResolvers<void>();
    transport.remote.interruptLive.mockReturnValueOnce(reply.promise);
    const client = createLlamaCppWorkerSessionClient({
      worker,
      remote: wrapWorkerRemote<LlamaCppWorkerApi>({ endpoint: worker }),
      disposeTransport: () => {},
      getAssetBaseURL: () => undefined,
      transportSignal: lifetime.signal,
    });
    const interrupted = client.interruptLive({ sessionId: 'live-session', turnId: 'turn' });
    const failed = expect(interrupted).rejects.toThrow('llama.cpp browser: worker-failed');
    lifetime.abort();
    await failed;
    expect(transport.remote.interruptLive).toHaveBeenCalledOnce();
  });

  it('passively receives memory checkpoints without calling the worker API', () => {
    const client = createLlamaCppWorkerClient();
    const worker = TestWorker.instances[0]!;
    worker.dispatchEvent(new MessageEvent('message', {
      data: {
        kind: 'naidan-llama-cpp-memory',
        instanceId: 'core-one',
        profile: 'webgpu-wasm64-jspi',
        checkpoint: 'runtime-ready',
        capacityBytes: 2 ** 33,
        timestamp: 1000,
      },
    }));
    expect(memoryDiagnosticsHistories.value[0]?.samples[0]?.capacityBytes).toBe(2 ** 33);
    expect(transport.remote.prepareModel).not.toHaveBeenCalled();
    expect(transport.remote.generate).not.toHaveBeenCalled();
    expect(transport.remote.probeProfiles).not.toHaveBeenCalled();
    client.dispose();
    expect(memoryDiagnosticsHistories.value[0]?.status).toBe('worker-ended');
  });

  it('validates capability reports and notifies session observers once when the Worker dies', async () => {
    const report = { recommended: 'cpu-wasm32', profiles: [{ profile: 'cpu-wasm32', status: 'available' }] };
    transport.remote.probeProfiles.mockResolvedValueOnce(report);
    const client = createLlamaCppWorkerClient();
    const disposed = vi.fn();
    client.subscribeDisposed({ listener: disposed });
    await expect(client.probeProfiles({ signal: undefined })).resolves.toEqual(report);
    transport.remote.probeProfiles.mockResolvedValueOnce({ recommended: 'cpu-wasm32', profiles: [] });
    await expect(client.probeProfiles({ signal: undefined })).rejects.toThrow();
    TestWorker.instances[0]?.dispatchEvent(new ErrorEvent('error', { cancelable: true }));
    expect(disposed).toHaveBeenCalledOnce();
    client.dispose();
    expect(disposed).toHaveBeenCalledOnce();
    const late = vi.fn();
    client.subscribeDisposed({ listener: late });
    expect(late).toHaveBeenCalledOnce();
  });

  it('rejects unresolved automatic selection before a generation RPC', async () => {
    const client = createLlamaCppWorkerClient();
    await expect(client.generate({ request: { ...generationInput(), options: { profile: 'auto' } }, onEvent: () => {}, onProgress: () => {}, signal: undefined })).rejects.toThrow();
    expect(transport.remote.generate).not.toHaveBeenCalled();
    client.dispose();
  });

  it('does not construct a Worker when the platform has no Worker support', async () => {
    vi.stubGlobal('Worker', undefined);
    const client = createLlamaCppWorkerClient();
    await expect(client.listModelEntries({ signal: undefined })).rejects.toThrow('unavailable');
    expect(TestWorker.instances).toHaveLength(0);
    client.dispose();
  });

  it('rejects a pending call immediately when its signal aborts and terminates the Worker once', async () => {
    transport.remote.listModelEntries.mockImplementation(() => new Promise(() => {}));
    const client = createLlamaCppWorkerClient();
    const controller = new AbortController();
    const pending = client.listModelEntries({ signal: controller.signal });
    controller.abort();
    await expect(pending).rejects.toThrow('aborted');
    expect(TestWorker.instances[0]?.terminate).toHaveBeenCalledOnce();
    expect(transport.release).toHaveBeenCalledOnce();
    client.dispose();
    expect(TestWorker.instances[0]?.terminate).toHaveBeenCalledOnce();
    await expect(client.listModelEntries({ signal: undefined })).rejects.toThrow('worker-failed');
  });

  it('rejects pending work on a Worker error with the original native error message', async () => {
    transport.remote.listModelEntries.mockImplementation(() => new Promise(() => {}));
    const client = createLlamaCppWorkerClient();
    const pending = client.listModelEntries({ signal: undefined });
    TestWorker.instances[0]?.dispatchEvent(new ErrorEvent('error', { message: 'private prompt and path', cancelable: true }));
    await expect(pending).rejects.toThrow('llama.cpp browser: worker-failed');
    expect(TestWorker.instances[0]?.terminate).toHaveBeenCalledOnce();
  });

  it('rejects overlapping operations instead of sharing unsafe native state', async () => {
    transport.remote.listModelEntries.mockImplementation(() => new Promise(() => {}));
    const client = createLlamaCppWorkerClient();
    const first = client.listModelEntries({ signal: undefined });
    await expect(client.listModelEntries({ signal: undefined })).rejects.toThrow('busy');
    client.dispose();
    await expect(first).rejects.toThrow('worker-failed');
  });

  it('transmits the confirmed deletion plan and validates the deletion result', async () => {
    const client = createLlamaCppWorkerClient();
    const parent = new MockFileSystemDirectoryHandle({ name: 'owner' });
    const folder = await parent.getDirectoryHandle('repo', { create: true });
    const plan: DeletionPlan = { target: { kind: 'model', modelId: 'hf.co/owner/repo:Q4', location: { kind: 'hugging-face', repository: 'owner/repo' } }, folder, parent, rootName: 'repo', selectedRelativePaths: ['nested/model.gguf'], sharedProjector: undefined, files: [{ relativePath: 'nested/model.gguf', size: 128, lastModified: 1 }] };
    transport.remote.removeModel.mockResolvedValueOnce('changed');
    expect(await client.removeModel({ plan, signal: undefined })).toBe('changed');
    expect(transport.remote.removeModel).toHaveBeenCalledWith({ plan });
    transport.remote.removeModel.mockResolvedValueOnce({ private: 'invalid reply' });
    await expect(client.removeModel({ plan, signal: undefined })).rejects.toThrow();
    client.dispose();
  });

  it('validates model inventory received from the Worker', async () => {
    transport.remote.listModelEntries.mockResolvedValue([{ id: '../invalid', name: 'private.gguf', size: 1, importedAt: 0 }]);
    const client = createLlamaCppWorkerClient();
    await expect(client.listModelEntries({ signal: undefined })).rejects.toThrow();
    client.dispose();
  });
});

function generationInput(): AcceptedGenerateInput {
  return {
    modelId: 'user/local.gguf',
    resolvedModel: resolvedModelFixture({ modelId: 'user/local.gguf' }),
    messages: [{ role: 'user', content: 'private prompt' }],
    temperature: 0,
    topP: 1,
    maxTokens: 5,
    presencePenalty: 0,
    frequencyPenalty: 0,
    stop: [],
    options: { profile: 'cpu-wasm32' },
  };
}

describe('cooperative generation cancellation', () => {
  it('waits for native cleanup, preserves the Worker, and suppresses cancelled or late events', async () => {
    let finish: () => void = () => {};
    transport.remote.generate.mockImplementationOnce(() => new Promise<void>(resolve => {
      finish = resolve;
    }));
    const controller = new AbortController();
    const chunk = vi.fn();
    const progress = vi.fn();
    const client = createLlamaCppWorkerClient();
    const pending = client.generate({ request: generationInput(), onEvent: chunk, onProgress: progress, signal: controller.signal });
    const rejectCheck = expect(pending).rejects.toThrow('aborted');
    await waitForCall({ received: () => transport.remote.generate.mock.calls.length > 0 });
    const call = transport.remote.generate.mock.calls[0]!;
    const onEvent = call[1] as ({ event }: { event: { type: 'text'; text: string } }) => Promise<void>;
    const onProgress = call[2] as ({ phase, completed, total }: { phase: string, completed: number, total: number }) => void;
    controller.abort();
    expect(transport.remote.cancelGeneration).toHaveBeenCalledWith({ generationId: 1 });
    expect(TestWorker.instances[0]?.terminate).not.toHaveBeenCalled();
    await onEvent({ event: { type: 'text', text: 'private trailing content' } });
    onProgress({ phase: 'loading', completed: 1, total: 1 });
    finish();
    await rejectCheck;
    expect(client.canReuse()).toBe(true);
    expect(chunk).toHaveBeenCalledWith({ event: { type: 'text', text: 'private trailing content' } });
    expect(progress).not.toHaveBeenCalled();
    transport.remote.generate.mockResolvedValueOnce({ content: '', reasoningContent: '', toolCalls: [], finishReason: 'stop' });
    await client.generate({ request: generationInput(), onEvent: chunk, onProgress: progress, signal: undefined });
    expect(transport.remote.generate.mock.calls[1]?.[0].generationId).toBe(2);
    onProgress({ phase: 'loading', completed: 1, total: 1 });
    expect(progress).not.toHaveBeenCalled();
    expect(TestWorker.instances).toHaveLength(1);
    client.dispose();
  });

  it('terminates a Worker only when cooperative cancellation does not settle within the grace period', async () => {
    vi.useFakeTimers();
    transport.remote.generate.mockImplementationOnce(() => new Promise<void>(() => {}));
    const controller = new AbortController();
    const client = createLlamaCppWorkerClient();
    const pending = client.generate({ request: generationInput(), onEvent: () => {}, onProgress: () => {}, signal: controller.signal });
    const rejected = expect(pending).rejects.toThrow('aborted');
    await waitForCall({ received: () => transport.remote.generate.mock.calls.length > 0 });
    controller.abort();
    await vi.advanceTimersByTimeAsync(4999);
    expect(TestWorker.instances[0]?.terminate).not.toHaveBeenCalled();
    await vi.advanceTimersByTimeAsync(1);
    await rejected;
    expect(TestWorker.instances[0]?.terminate).toHaveBeenCalledOnce();
    expect(client.canReuse()).toBe(false);
  });

  it('resets a Worker on a cancellation transport failure', async () => {
    transport.remote.generate.mockImplementationOnce(() => new Promise<void>(() => {}));
    transport.remote.cancelGeneration.mockRejectedValueOnce(new Error('private transport detail'));
    const controller = new AbortController();
    const client = createLlamaCppWorkerClient();
    const pending = client.generate({ request: generationInput(), onEvent: () => {}, onProgress: () => {}, signal: controller.signal });
    const rejected = expect(pending).rejects.toThrow('aborted');
    await waitForCall({ received: () => transport.remote.generate.mock.calls.length > 0 });
    controller.abort();
    await rejected;
    expect(client.canReuse()).toBe(false);
  });

  it('preserves the Worker after a cooperatively aborted native request', async () => {
    transport.remote.generate.mockRejectedValueOnce(new LlamaCppBrowserError({ code: 'aborted' }));
    const client = createLlamaCppWorkerClient();
    await expect(client.generate({ request: generationInput(), onEvent: () => {}, onProgress: () => {}, signal: undefined })).rejects.toThrow('aborted');
    expect(client.canReuse()).toBe(true);
    client.dispose();
  });
});

describe('concurrent native failure and cancellation ownership', () => {
  it.each(['generate', 'prepare'] as const)('discards a failed %s worker even though Stop remains the user-facing result', async operation => {
    const gate = Promise.withResolvers<never>();
    const controller = new AbortController();
    const client = createLlamaCppWorkerClient();
    const pending = (() => {
      switch (operation) {
      case 'generate':
        transport.remote.generate.mockReturnValueOnce(gate.promise);
        return client.generate({ request: generationInput(), onEvent: () => {}, onProgress: () => {}, signal: controller.signal });
      case 'prepare':
        transport.remote.prepareModel.mockReturnValueOnce(gate.promise);
        return client.prepareModel({ request: { modelId: 'user/local.gguf', resolvedModel: resolvedModelFixture({ modelId: 'user/local.gguf' }), options: { profile: 'cpu-wasm32' } }, onProgress: () => {}, signal: controller.signal });
      default: {
        const exhaustive: never = operation;
        throw new Error(String(exhaustive));
      }
      }
    })();
    const rejected = expect(pending).rejects.toThrow('aborted');
    await waitForCall({ received: () => operation === 'generate' ? transport.remote.generate.mock.calls.length > 0 : transport.remote.prepareModel.mock.calls.length > 0 });
    controller.abort();
    expect(TestWorker.instances[0]?.terminate).not.toHaveBeenCalled();
    gate.reject(new LlamaCppBrowserError({ code: 'runtime-error' }));
    await rejected;
    expect(client.canReuse()).toBe(false);
    expect(TestWorker.instances[0]?.terminate).toHaveBeenCalledOnce();
    client.dispose();
    expect(TestWorker.instances[0]?.terminate).toHaveBeenCalledOnce();
  });
});

describe('directory import cancellation', () => {
  it('requests cooperative cancellation so the worker can roll back before responding', async () => {
    let rejectImport: (error: Error) => void = () => {};
    transport.remote.importDirectory.mockImplementation(() => new Promise((_resolve, reject) => {
      rejectImport = reject;
    }));
    const client = createLlamaCppWorkerClient();
    const controller = new AbortController();
    const pending = client.importDirectory({ directory: { rootName: 'Model', files: [{ relativePath: 'model.gguf', file: new File(['data'], 'model.gguf') }] }, signal: controller.signal, onProgress: () => {} });
    controller.abort();
    expect(transport.remote.cancelGeneration).toHaveBeenCalledWith({ generationId: 1 });
    expect(TestWorker.instances[0]?.terminate).not.toHaveBeenCalled();
    rejectImport(new LlamaCppBrowserError({ code: 'aborted' }));
    await expect(pending).rejects.toThrow('aborted');
    expect(client.canReuse()).toBe(true);
    client.dispose();
  });
});

describe('host snapshots of native operations', () => {
  it('keeps the current native tensor checkpoint while the inference worker is stuck', async () => {
    vi.useFakeTimers();
    const debug = vi.spyOn(console, 'log').mockImplementation(() => {});
    transport.remote.generate.mockImplementation((_request, _onChunk, _onProgress, onDiagnostic) => {
      onDiagnostic({ diagnostic: { event: 'operation-start', stage: 'image-evaluate', tokens: 101 } });
      onDiagnostic({ diagnostic: { event: 'native-node-start', stage: 'media-encode', nativeNode: 42, nativeOp: 26, nativeOpName: 'GGML_OP_MUL_MAT', nativeTensorType: 0, nativeTensorShape: [768, 240, 1, 1] } });
      return new Promise(() => {});
    });
    const client = createLlamaCppWorkerClient();
    const pending = client.generate({ request: { ...generationInput(), debug: 'on' }, signal: undefined, onEvent: () => {}, onProgress: () => {} });
    await waitForCall({ received: () => transport.remote.generate.mock.calls.length > 0 });
    await vi.advanceTimersByTimeAsync(15000);
    expect(readDiagnostics({ calls: debug.mock.calls })).toContainEqual(expect.objectContaining({ event: 'operation-waiting', lastStage: 'media-encode', lastEvent: 'native-node-start', nativeNode: 42, nativeOpName: 'GGML_OP_MUL_MAT', nativeTensorShape: [768, 240, 1, 1] }));
    TestWorker.instances[0]?.dispatchEvent(new ErrorEvent('error', { message: 'private failure', cancelable: true }));
    await expect(pending).rejects.toThrow('worker-failed');
    expect(readDiagnostics({ calls: debug.mock.calls }).at(-1)).toEqual(expect.objectContaining({ event: 'failed', nativeNode: 42, nativeTensorShape: [768, 240, 1, 1] }));
    debug.mockRestore();
  });

  it('keeps a failure checkpoint with debug off without emitting periodic wait details', async () => {
    vi.useFakeTimers();
    const debug = vi.spyOn(console, 'log').mockImplementation(() => {});
    transport.remote.generate.mockImplementation((_request, _onChunk, _onProgress, onDiagnostic) => {
      onDiagnostic({ diagnostic: { event: 'operation-start', stage: 'media-decode', batchTokens: 64 } });
      onDiagnostic({ diagnostic: { event: 'native-info', stage: 'media-encode', nativeOperation: 'copy-image', imageWidth: 328, imageHeight: 92 } });
      return new Promise(() => {});
    });
    const client = createLlamaCppWorkerClient();
    const pending = client.generate({ request: { ...generationInput(), debug: 'off' }, signal: undefined, onEvent: () => {}, onProgress: () => {} });
    await waitForCall({ received: () => transport.remote.generate.mock.calls.length > 0 });
    await vi.advanceTimersByTimeAsync(60000);
    expect(debug).not.toHaveBeenCalled();
    TestWorker.instances[0]?.dispatchEvent(new ErrorEvent('error', { message: 'private failure', cancelable: true }));
    await expect(pending).rejects.toThrow('worker-failed');
    expect(readDiagnostics({ calls: debug.mock.calls })).toContainEqual(expect.objectContaining({ event: 'failed', lastStage: 'media-encode', nativeOperation: 'copy-image', imageWidth: 328, imageHeight: 92 }));
    debug.mockRestore();
  });

  it('retains native batch details and monitors the outer helper after an inner operation completes', async () => {
    vi.useFakeTimers();
    const debug = vi.spyOn(console, 'log').mockImplementation(() => {});
    let report: ({ diagnostic }: { diagnostic: Diagnostic }) => void = () => {};
    transport.remote.generate.mockImplementation((_request, _onChunk, _onProgress, onDiagnostic) => {
      report = onDiagnostic;
      report({ diagnostic: { event: 'operation-start', stage: 'image-evaluate', positions: 101 } });
      return new Promise(() => {});
    });
    const client = createLlamaCppWorkerClient();
    const pending = client.generate({ request: { ...generationInput(), debug: 'on' }, signal: undefined, onEvent: () => {}, onProgress: () => {} });
    await waitForCall({ received: () => transport.remote.generate.mock.calls.length > 0 });
    report({ diagnostic: { event: 'operation-start', stage: 'media-encode', mediaType: 'image' } });
    report({ diagnostic: { event: 'operation-complete', stage: 'media-encode', mediaType: 'image', elapsedMs: 20 } });
    report({ diagnostic: { event: 'operation-start', stage: 'media-decode', mediaType: 'image', batchIndex: 1, batchCount: 1, batchTokens: 64 } });
    await vi.advanceTimersByTimeAsync(15000);
    expect(readDiagnostics({ calls: debug.mock.calls }).at(-1)).toEqual(expect.objectContaining({ event: 'operation-waiting', lastStage: 'media-decode', batchIndex: 1, batchCount: 1, batchTokens: 64 }));
    report({ diagnostic: { event: 'operation-complete', stage: 'media-decode', mediaType: 'image', batchIndex: 1, batchCount: 1, elapsedMs: 15000 } });
    await vi.advanceTimersByTimeAsync(15000);
    expect(readDiagnostics({ calls: debug.mock.calls }).at(-1)).toEqual(expect.objectContaining({ event: 'operation-waiting', stage: 'image-evaluate', lastStage: 'media-decode', lastEvent: 'operation-complete', positions: 101, elapsedMs: 30000 }));
    report({ diagnostic: { event: 'operation-complete', stage: 'image-evaluate', nextPosition: 101 } });
    debug.mockClear();
    await vi.advanceTimersByTimeAsync(60000);
    expect(debug).not.toHaveBeenCalled();
    client.dispose();
    await expect(pending).rejects.toThrow('worker-failed');
    debug.mockRestore();
  });

  it('reports the last checkpoint and known GPU reason when the worker crashes', async () => {
    const debug = vi.spyOn(console, 'log').mockImplementation(() => {});
    transport.remote.generate.mockImplementation((_request, _onChunk, _onProgress, onDiagnostic) => {
      onDiagnostic({ diagnostic: { event: 'operation-start', stage: 'image-evaluate', imageCount: 1, tokens: 101, positions: 101 } });
      onDiagnostic({ diagnostic: { event: 'native-error', failureKind: 'webgpu-dispatch-limit' } });
      onDiagnostic({ diagnostic: { event: 'native-error', failureKind: 'webgpu-validation' } });
      return new Promise(() => {});
    });
    const client = createLlamaCppWorkerClient();
    const pending = client.generate({ request: generationInput(), signal: undefined, onEvent: () => {}, onProgress: () => {} });
    await waitForCall({ received: () => transport.remote.generate.mock.calls.length > 0 });
    TestWorker.instances[0]?.dispatchEvent(new ErrorEvent('error', { message: 'private error with path and image content', cancelable: true }));
    await expect(pending).rejects.toThrow('worker-failed');
    expect(readDiagnostics({ calls: debug.mock.calls })).toContainEqual(expect.objectContaining({ event: 'failed', stage: 'worker-error', lastStage: 'image-evaluate', lastEvent: 'operation-start', tokens: 101, failureKind: 'webgpu-dispatch-limit' }));
    expect(debug.mock.calls).toHaveLength(1);
    expect(JSON.stringify(debug.mock.calls)).toContain('private');
    debug.mockRestore();
  });

  it('reports a long native wait without cancelling it and stops reporting after disposal', async () => {
    vi.useFakeTimers();
    const debug = vi.spyOn(console, 'log').mockImplementation(() => {});
    transport.remote.generate.mockImplementation((_request, _onChunk, _onProgress, onDiagnostic) => {
      onDiagnostic({ diagnostic: { event: 'operation-start', stage: 'image-evaluate', tokens: 101 } });
      return new Promise(() => {});
    });
    const client = createLlamaCppWorkerClient();
    const pending = client.generate({ request: { ...generationInput(), debug: 'on' }, signal: undefined, onEvent: () => {}, onProgress: () => {} });
    await waitForCall({ received: () => transport.remote.generate.mock.calls.length > 0 });
    await vi.advanceTimersByTimeAsync(14999);
    expect(debug).not.toHaveBeenCalled();
    await vi.advanceTimersByTimeAsync(1);
    expect(readDiagnostics({ calls: debug.mock.calls })).toContainEqual(expect.objectContaining({ event: 'operation-waiting', lastStage: 'image-evaluate', elapsedMs: 15000, tokens: 101 }));
    expect(TestWorker.instances[0]?.terminate).not.toHaveBeenCalled();
    client.dispose();
    await expect(pending).rejects.toThrow('worker-failed');
    debug.mockClear();
    await vi.advanceTimersByTimeAsync(60000);
    expect(debug).not.toHaveBeenCalled();
    debug.mockRestore();
  });

  it('classifies a known worker error message with its original error text', async () => {
    const debug = vi.spyOn(console, 'log').mockImplementation(() => {});
    transport.remote.listModelEntries.mockImplementation(() => new Promise(() => {}));
    const client = createLlamaCppWorkerClient();
    const pending = client.listModelEntries({ signal: undefined });
    TestWorker.instances[0]?.dispatchEvent(new ErrorEvent('error', { message: 'Dispatch workgroup count X (95760) exceeds max compute workgroups per dimension (65535). private path', cancelable: true }));
    await expect(pending).rejects.toThrow('worker-failed');
    expect(readDiagnostics({ calls: debug.mock.calls })).toContainEqual(expect.objectContaining({ failureKind: 'webgpu-dispatch-limit', dispatchAxis: 'x', dispatchCount: 95760, dispatchLimit: 65535 }));
    expect(JSON.stringify(debug.mock.calls)).toContain('private');
    debug.mockRestore();
  });
});

describe('single-file import cancellation', () => {
  it('keeps the worker and import lane alive until slow rollback completes, then accepts a retry', async () => {
    vi.useFakeTimers();
    const rollback = Promise.withResolvers<never>();
    transport.remote.importModel.mockReturnValueOnce(rollback.promise);
    const file = new File(['fixture'], 'same.gguf');
    const client = createLlamaCppWorkerClient();
    const controller = new AbortController();
    const progress = vi.fn();
    const pending = client.importModel({ file, onProgress: progress, signal: controller.signal });
    let settled = false;
    const rejected = expect(pending.finally(() => {
      settled = true;
    })).rejects.toThrow('aborted');
    const call = transport.remote.importModel.mock.calls[0]!;
    const report = call[1] as ({ phase, completed, total }: { phase: 'importing', completed: number, total: number }) => void;
    report({ phase: 'importing', completed: 1, total: 2 });
    expect(progress).toHaveBeenCalledOnce();
    controller.abort();
    expect(transport.remote.cancelGeneration).toHaveBeenCalledWith({ generationId: call[0].generationId });
    report({ phase: 'importing', completed: 2, total: 2 });
    expect(progress).toHaveBeenCalledOnce();
    await vi.advanceTimersByTimeAsync(15000);
    expect(settled).toBe(false);
    expect(TestWorker.instances[0]?.terminate).not.toHaveBeenCalled();
    await expect(client.importModel({ file, onProgress: () => {}, signal: undefined })).rejects.toThrow('busy');
    expect(transport.remote.importModel).toHaveBeenCalledOnce();
    rollback.reject(new LlamaCppBrowserError({ code: 'aborted' }));
    await rejected;
    expect(client.canReuse()).toBe(true);
    expect(transport.release).not.toHaveBeenCalled();
    const model = { modelId: 'user/same-GGUF', size: 7, importedAt: 1 };
    transport.remote.importModel.mockResolvedValueOnce(model);
    await expect(client.importModel({ file, onProgress: () => {}, signal: undefined })).resolves.toEqual(model);
    expect(transport.remote.importModel.mock.calls[1]?.[0].generationId).toBeGreaterThan(call[0].generationId);
    report({ phase: 'importing', completed: 2, total: 2 });
    expect(progress).toHaveBeenCalledOnce();
    expect(TestWorker.instances).toHaveLength(1);
    client.dispose();
  });

  it('does not send a cancelled request or accept progress callbacks after successful completion', async () => {
    const client = createLlamaCppWorkerClient();
    const controller = new AbortController();
    controller.abort();
    const file = new File(['fixture'], 'same.gguf');
    const progress = vi.fn();
    await expect(client.importModel({ file, signal: controller.signal, onProgress: progress })).rejects.toThrow('aborted');
    expect(transport.remote.importModel).not.toHaveBeenCalled();
    transport.remote.importModel.mockResolvedValueOnce({ modelId: 'user/same-GGUF', size: 7, importedAt: 1 });
    await client.importModel({ file, signal: undefined, onProgress: progress });
    transport.remote.importModel.mock.calls[0]?.[1]({ phase: 'importing', completed: 7, total: 7 });
    expect(progress).not.toHaveBeenCalled();
    expect(client.canReuse()).toBe(true);
    client.dispose();
  });

  it('still rejects cancellation if the worker actually crashes during rollback', async () => {
    transport.remote.importModel.mockImplementationOnce(() => new Promise(() => {}));
    const client = createLlamaCppWorkerClient();
    const controller = new AbortController();
    const pending = client.importModel({ file: new File(['fixture'], 'same.gguf'), signal: controller.signal, onProgress: () => {} });
    const rejected = expect(pending).rejects.toThrow('aborted');
    controller.abort();
    TestWorker.instances[0]?.dispatchEvent(new ErrorEvent('error', { message: 'private path', cancelable: true }));
    await rejected;
    expect(TestWorker.instances[0]?.terminate).toHaveBeenCalledOnce();
    expect(client.canReuse()).toBe(false);
  });
});

function audioInput(): AcceptedAudioInput {
  return { ...defaultAudioParameters(), modelId: 'user/voice', resolvedModel: resolvedModelFixture({ modelId: 'user/voice' }), text: 'Hello', options: { profile: 'cpu-wasm32' }, debug: 'off' };
}

describe('hosted audio transport', () => {
  it('validates and returns WAV output through the dedicated method', async () => {
    const client = createLlamaCppWorkerClient();
    expect(await client.generateAudio({ request: audioInput(), onProgress: () => {}, cancellationSignal: undefined })).toEqual(audioResult());
    expect(transport.remote.generate).not.toHaveBeenCalled();
    expect(transport.remote.generateAudio.mock.calls[0]?.[0]).toMatchObject({ generationId: 1, modelId: 'user/voice' });
    client.dispose();
  });

  it('rejects unresolved automatic profiles before the audio RPC', async () => {
    const client = createLlamaCppWorkerClient();
    await expect(client.generateAudio({ request: { ...audioInput(), options: { profile: 'auto' } }, onProgress: () => {}, cancellationSignal: undefined })).rejects.toThrow();
    expect(transport.remote.generateAudio).not.toHaveBeenCalled();
    client.dispose();
  });

  it('rejects malformed results', async () => {
    transport.remote.generateAudio.mockResolvedValueOnce({ ...audioResult(), wav: new Uint8Array(1) });
    const client = createLlamaCppWorkerClient();
    await expect(client.generateAudio({ request: audioInput(), onProgress: () => {}, cancellationSignal: undefined })).rejects.toThrow();
    client.dispose();
  });

  it('waits for cooperative cleanup and suppresses cancelled or stale audio progress', async () => {
    const gate = Promise.withResolvers<ReturnType<typeof audioResult>>();
    transport.remote.generateAudio.mockReturnValueOnce(gate.promise);
    const client = createLlamaCppWorkerClient();
    const controller = new AbortController();
    const progress = vi.fn();
    const pending = client.generateAudio({ request: audioInput(), onProgress: progress, cancellationSignal: controller.signal });
    const rejected = expect(pending).rejects.toThrow('aborted');
    await waitForCall({ received: () => transport.remote.generateAudio.mock.calls.length > 0 });
    const onProgress = transport.remote.generateAudio.mock.calls[0]?.[1] as (progress: Progress) => void;
    controller.abort();
    expect(transport.remote.cancelGeneration).toHaveBeenCalledWith({ generationId: 1 });
    onProgress({ phase: 'generating', completed: 1, total: 2 });
    expect(progress).not.toHaveBeenCalled();
    gate.resolve(audioResult());
    await rejected;
    expect(client.canReuse()).toBe(true);
    await client.generateAudio({ request: audioInput(), onProgress: progress, cancellationSignal: undefined });
    onProgress({ phase: 'generating', completed: 2, total: 2 });
    expect(progress).not.toHaveBeenCalled();
    client.dispose();
  });

  it('terminates hung native audio after the existing cancellation grace period', async () => {
    vi.useFakeTimers();
    transport.remote.generateAudio.mockReturnValueOnce(new Promise(() => {}));
    const client = createLlamaCppWorkerClient();
    const controller = new AbortController();
    const pending = client.generateAudio({ request: audioInput(), onProgress: () => {}, cancellationSignal: controller.signal });
    const rejected = expect(pending).rejects.toThrow('aborted');
    await waitForCall({ received: () => transport.remote.generateAudio.mock.calls.length > 0 });
    controller.abort();
    await vi.advanceTimersByTimeAsync(4999);
    expect(TestWorker.instances[0]?.terminate).not.toHaveBeenCalled();
    await vi.advanceTimersByTimeAsync(1);
    await rejected;
    expect(TestWorker.instances[0]?.terminate).toHaveBeenCalledOnce();
  });
});

describe('hosted audio finish transport', () => {
  it.each([false, true])('posts a finish request after starting the audio RPC (pre-requested: %s)', async preRequested => {
    const gate = Promise.withResolvers<ReturnType<typeof audioResult>>();
    transport.remote.generateAudio.mockReturnValueOnce(gate.promise);
    const client = createLlamaCppWorkerClient();
    const finish = new AbortController();
    const abort = new AbortController();
    if (preRequested) {
      finish.abort();
    }
    const pending = client.generateAudio({ request: audioInput(), onProgress: () => {}, cancellationSignal: abort.signal, completionSignal: finish.signal });
    await waitForCall({ received: () => transport.remote.generateAudio.mock.calls.length > 0 });
    if (!preRequested) {
      finish.abort();
    }
    expect(transport.remote.finishAudioGeneration).toHaveBeenCalledExactlyOnceWith({ generationId: 1 });
    expect(transport.remote.generateAudio.mock.invocationCallOrder[0]!).toBeLessThan(transport.remote.finishAudioGeneration.mock.invocationCallOrder[0]!);
    expect(transport.remote.cancelGeneration).not.toHaveBeenCalled();
    expect(abort.signal.aborted).toBe(false);
    gate.resolve({ ...audioResult(), finishReason: 'user-stop' });
    expect(await pending).toMatchObject({ finishReason: 'user-stop' });
    expect(client.canReuse()).toBe(true);
    client.dispose();
  });

  it('does not arm the five-second cancellation deadline while waveform conversion is pending', async () => {
    vi.useFakeTimers();
    const gate = Promise.withResolvers<ReturnType<typeof audioResult>>();
    transport.remote.generateAudio.mockReturnValueOnce(gate.promise);
    const client = createLlamaCppWorkerClient();
    const finish = new AbortController();
    const pending = client.generateAudio({ request: audioInput(), onProgress: () => {}, cancellationSignal: undefined, completionSignal: finish.signal });
    await waitForCall({ received: () => transport.remote.generateAudio.mock.calls.length > 0 });
    finish.abort();
    await vi.advanceTimersByTimeAsync(60000);
    expect(TestWorker.instances[0]?.terminate).not.toHaveBeenCalled();
    expect(transport.remote.cancelGeneration).not.toHaveBeenCalled();
    gate.resolve(audioResult());
    await pending;
    client.dispose();
  });

  it('detaches completed request signals and ignores their delayed finish failures', async () => {
    const finishReply = Promise.withResolvers<void>();
    transport.remote.finishAudioGeneration.mockReturnValueOnce(finishReply.promise);
    const gate = Promise.withResolvers<ReturnType<typeof audioResult>>();
    transport.remote.generateAudio.mockReturnValueOnce(gate.promise);
    const client = createLlamaCppWorkerClient();
    const finish = new AbortController();
    const pending = client.generateAudio({ request: audioInput(), onProgress: () => {}, cancellationSignal: undefined, completionSignal: finish.signal });
    await waitForCall({ received: () => transport.remote.generateAudio.mock.calls.length > 0 });
    finish.abort();
    gate.resolve(audioResult());
    await pending;
    const unused = new AbortController();
    await client.generateAudio({ request: audioInput(), onProgress: () => {}, cancellationSignal: undefined, completionSignal: unused.signal });
    unused.abort();
    expect(transport.remote.finishAudioGeneration).toHaveBeenCalledOnce();
    finishReply.reject(new Error('late old RPC failure'));
    await Promise.resolve();
    expect(client.canReuse()).toBe(true);
    expect(TestWorker.instances[0]?.terminate).not.toHaveBeenCalled();
    client.dispose();
  });

  it('can still cancel and discard after asking for a partial result', async () => {
    const gate = Promise.withResolvers<ReturnType<typeof audioResult>>();
    transport.remote.generateAudio.mockReturnValueOnce(gate.promise);
    const client = createLlamaCppWorkerClient();
    const finish = new AbortController();
    const abort = new AbortController();
    const pending = client.generateAudio({ request: audioInput(), onProgress: () => {}, cancellationSignal: abort.signal, completionSignal: finish.signal });
    const rejected = expect(pending).rejects.toThrow('aborted');
    await waitForCall({ received: () => transport.remote.generateAudio.mock.calls.length > 0 });
    finish.abort();
    abort.abort();
    expect(transport.remote.cancelGeneration).toHaveBeenCalledExactlyOnceWith({ generationId: 1 });
    gate.resolve({ ...audioResult(), finishReason: 'user-stop' });
    await rejected;
    client.dispose();
  });
});

describe('generation-scoped preview delivery', () => {
  it('forwards repeated and already-queued requests without ending generation or arming cancellation', async () => {
    const gate = Promise.withResolvers<ReturnType<typeof audioResult>>();
    transport.remote.generateAudio.mockReturnValueOnce(gate.promise);
    const client = createLlamaCppWorkerClient();
    const captures = createAudioPreviewRequests();
    captures.request();
    const onPreview = vi.fn(async () => {});
    const pending = client.generateAudio({ request: audioInput(), onProgress: () => {}, cancellationSignal: undefined, preview: { requests: captures.requests, onPreview } });
    await waitForCall({ received: () => transport.remote.generateAudio.mock.calls.length > 0 });
    await vi.waitFor(() => expect(transport.remote.requestAudioPreview).toHaveBeenCalled());
    expect(transport.remote.requestAudioPreview).toHaveBeenLastCalledWith({ generationId: 1, requestVersion: 1 });
    const deliver = transport.remote.generateAudio.mock.calls.at(-1)![3] as (event: AudioPreviewEvent) => Promise<void>;
    const preview = { ...audioResult(), frames: 72, finishReason: 'preview' as const };
    await deliver({ result: preview, requestVersion: 1 });
    await deliver({ result: preview, requestVersion: 1 });
    expect(onPreview).toHaveBeenCalledExactlyOnceWith({ event: { result: preview, requestVersion: 1 } });
    captures.request();
    expect(transport.remote.requestAudioPreview).toHaveBeenLastCalledWith({ generationId: 1, requestVersion: 2 });
    expect(transport.remote.finishAudioGeneration).not.toHaveBeenCalled();
    expect(transport.remote.cancelGeneration).not.toHaveBeenCalled();
    gate.resolve(audioResult());
    await pending;
    const calls = transport.remote.requestAudioPreview.mock.calls.length;
    captures.request();
    await deliver({ result: preview, requestVersion: 2 });
    expect(onPreview).toHaveBeenCalledOnce();
    expect(transport.remote.requestAudioPreview).toHaveBeenCalledTimes(calls);
    client.dispose();
  });

  it('ignores delayed previews after cancellation and rejects malformed or unrequested outputs', async () => {
    const gate = Promise.withResolvers<ReturnType<typeof audioResult>>();
    transport.remote.generateAudio.mockReturnValueOnce(gate.promise);
    const client = createLlamaCppWorkerClient();
    const captures = createAudioPreviewRequests();
    const abort = new AbortController();
    const onPreview = vi.fn();
    const pending = client.generateAudio({ request: audioInput(), onProgress: () => {}, cancellationSignal: abort.signal, preview: { requests: captures.requests, onPreview } });
    await waitForCall({ received: () => transport.remote.generateAudio.mock.calls.length > 0 });
    captures.request();
    const deliver = transport.remote.generateAudio.mock.calls.at(-1)![3] as (event: unknown) => Promise<void>;
    await expect(deliver({ result: audioResult(), requestVersion: 1 })).rejects.toThrow();
    await expect(deliver({ result: { ...audioResult(), finishReason: 'preview' }, requestVersion: 2 })).rejects.toThrow('worker-failed');
    abort.abort();
    await deliver({ result: { ...audioResult(), finishReason: 'preview' }, requestVersion: 1 });
    expect(onPreview).not.toHaveBeenCalled();
    gate.resolve(audioResult());
    await expect(pending).rejects.toThrow('aborted');
    client.dispose();
  });

  it('does not dispose a subsequent owner when an old preview control fails late', async () => {
    const control = Promise.withResolvers<void>();
    transport.remote.requestAudioPreview.mockReturnValueOnce(control.promise);
    const gate = Promise.withResolvers<ReturnType<typeof audioResult>>();
    transport.remote.generateAudio.mockReturnValueOnce(gate.promise);
    const client = createLlamaCppWorkerClient();
    const captures = createAudioPreviewRequests();
    const onPreview = vi.fn();
    const pending = client.generateAudio({ request: audioInput(), onProgress: () => {}, cancellationSignal: undefined, preview: { requests: captures.requests, onPreview } });
    await waitForCall({ received: () => transport.remote.generateAudio.mock.calls.length > 0 });
    captures.request();
    gate.resolve(audioResult());
    await pending;
    control.reject(new Error('late failure'));
    await Promise.resolve();
    await Promise.resolve();
    expect(client.canReuse()).toBe(true);
    client.dispose();
  });
});

describe('model preparation transport', () => {
  it('forwards a real prepare request without messages and validates progress', async () => {
    transport.remote.prepareModel.mockImplementationOnce(async (_request, progress) => {
      progress({ phase: 'loading', completed: 1, total: 2 });
    });
    const client = createLlamaCppWorkerClient();
    const progress = vi.fn();
    await client.prepareModel({ request: { modelId: 'user/local.gguf', resolvedModel: resolvedModelFixture({ modelId: 'user/local.gguf' }), options: { profile: 'cpu-wasm32' }, debug: 'off' }, onProgress: progress, signal: undefined });
    expect(transport.remote.prepareModel.mock.calls[0]![0]).toMatchObject({ modelId: 'user/local.gguf', generationId: expect.any(Number) });
    expect(transport.remote.prepareModel.mock.calls[0]![0]).not.toHaveProperty('messages');
    expect(progress).toHaveBeenCalledWith({ progress: { phase: 'loading', completed: 1, total: 2 } });
    expect(transport.remote.generate).not.toHaveBeenCalled();
    client.dispose();
  });

  it('requests targeted cancellation and waits for the preparation operation to settle', async () => {
    const gate = Promise.withResolvers<void>();
    transport.remote.prepareModel.mockReturnValueOnce(gate.promise);
    const client = createLlamaCppWorkerClient();
    const controller = new AbortController();
    const pending = client.prepareModel({ request: { modelId: 'user/local.gguf', resolvedModel: resolvedModelFixture({ modelId: 'user/local.gguf' }), options: { profile: 'cpu-wasm32' } }, onProgress: () => {}, signal: controller.signal });
    const rejected = expect(pending).rejects.toThrow('aborted');
    await waitForCall({ received: () => transport.remote.prepareModel.mock.calls.length > 0 });
    controller.abort();
    expect(transport.remote.cancelGeneration).toHaveBeenCalledWith({ generationId: transport.remote.prepareModel.mock.calls[0]![0].generationId });
    gate.resolve();
    await rejected;
    expect(TestWorker.instances[0]?.terminate).not.toHaveBeenCalled();
    client.dispose();
  });
});

describe('measured session client', () => {
  it('forwards terminal evidence after Stop and ignores it after the request settles', async () => {
    const client = createLlamaCppWorkerClient(), control = new AbortController(), receive = vi.fn();
    let late: ((args: { diagnostic: Diagnostic }) => void) | undefined;
    transport.remote.generate.mockImplementationOnce(async (_request, _event, _progress, _diagnostic, summary) => {
      late = summary;
      control.abort();
      summary({ diagnostic: performanceReport({ outcome: 'aborted' }) });
      throw new LlamaCppBrowserError({ code: 'aborted' });
    });
    await expect(client.generate({ request: { ...generationInput(), measurement: { sequence: 'fresh' } }, onEvent: () => {}, onProgress: () => {}, onSummary: receive, signal: control.signal })).rejects.toThrow('aborted');
    expect(receive).toHaveBeenCalledOnce();
    late!({ diagnostic: performanceReport() });
    expect(receive).toHaveBeenCalledOnce();
    client.dispose();
  });

  it('waits for native release and terminates a release that never returns', async () => {
    vi.useFakeTimers();
    const client = createLlamaCppWorkerClient();
    transport.remote.release.mockReturnValueOnce(new Promise(() => {}));
    const rejected = expect(client.releaseRuntime({ signal: undefined })).rejects.toThrow('aborted');
    await vi.advanceTimersByTimeAsync(10000);
    await rejected;
    expect(client.canReuse()).toBe(false);
    expect(TestWorker.instances[0]?.terminate).toHaveBeenCalledOnce();
  });
});

describe('measured partial memory evidence', () => {
  const sample = { kind: 'naidan-llama-cpp-memory', instanceId: 'core-one', profile: 'cpu-wasm32', checkpoint: 'model-load-failed', capacityBytes: 65536, timestamp: 100 };

  it.each(['failure', 'dispose', 'timeout'] as const)('preserves received memory after %s without a terminal summary', async mode => {
    vi.useFakeTimers();
    const client = createLlamaCppWorkerClient(), control = new AbortController(), receive = vi.fn();
    let late: ((args: { diagnostic: Diagnostic }) => void) | undefined;
    transport.remote.generate.mockImplementationOnce(async (_request, _event, _progress, diagnostic) => {
      late = diagnostic;
      TestWorker.instances[0]!.dispatchEvent(new MessageEvent('message', { data: sample }));
      TestWorker.instances[0]!.dispatchEvent(new MessageEvent('message', { data: { event: 'native-info', nativeMetric: 'model_buffer_mib', nativeBackend: 'WebGPU', nativeValue: 12.25 } }));
      const descriptor: Diagnostic = { event: 'native-info', loadedModelDescriptor: { source: 'loaded-model-native-api', layers: 64 } };
      TestWorker.instances[0]!.dispatchEvent(new MessageEvent('message', { data: descriptor }));
      diagnostic({ diagnostic: descriptor }); // The legacy proxy must not collect it twice.
      if (mode === 'failure') {
        throw new LlamaCppBrowserError({ code: 'missing-model' });
      }
      return new Promise(() => {});
    });
    const pending = client.generate({ request: { ...generationInput(), measurement: { sequence: 'fresh' } }, onEvent: () => {}, onProgress: () => {}, onMemoryDiagnostics: receive, signal: control.signal });
    const rejected = expect(pending).rejects.toThrow();
    await waitForCall({ received: () => transport.remote.generate.mock.calls.length > 0 });
    if (mode === 'dispose') {
      client.dispose();
    }
    if (mode === 'timeout') {
      control.abort();
      await vi.advanceTimersByTimeAsync(5000);
    }
    await rejected;
    expect(receive).toHaveBeenCalledOnce();
    const memory = receive.mock.calls[0]![0].memory;
    expect(memory.samples).toEqual([sample]);
    expect(memory.nativeAllocations).toMatchObject([{ nativeMetric: 'model_buffer_mib', nativeValue: 12.25 }]);
    expect(memory.nativeSettings).toMatchObject([{ loadedModelDescriptor: { source: 'loaded-model-native-api', layers: 64 } }]);
    late!({ diagnostic: { event: 'native-info', nativeMetric: 'kv_buffer_mib', nativeBackend: 'WebGPU', nativeValue: 99 } });
    const delayed: Diagnostic = { event: 'native-info', loadedModelDescriptor: { source: 'loaded-model-native-api', layers: 128 } };
    late!({ diagnostic: delayed });
    TestWorker.instances[0]!.dispatchEvent(new MessageEvent('message', { data: delayed }));
    TestWorker.instances[0]!.dispatchEvent(new MessageEvent('message', { data: sample }));
    expect(memory.samples).toHaveLength(1);
    expect(memory.nativeAllocations).toHaveLength(1);
    expect(memory.nativeSettings).toMatchObject([{ loadedModelDescriptor: { source: 'loaded-model-native-api', layers: 64 } }]);
    client.dispose();
  });

  it('collects notifications once per request and ignores an old proxy during the next request', async () => {
    const client = createLlamaCppWorkerClient(), receive = vi.fn();
    const worker = TestWorker.instances[0]!;
    let oldDiagnostic: ((args: { diagnostic: Diagnostic }) => void) | undefined;
    for (const layers of [64, 32]) {
      transport.remote.generate.mockImplementationOnce(async (_request, _event, _progress, diagnostic) => {
        const descriptor: Diagnostic = { event: 'native-info', loadedModelDescriptor: { source: 'loaded-model-native-api', layers } };
        worker.dispatchEvent(new MessageEvent('message', { data: descriptor }));
        diagnostic({ diagnostic: descriptor });
        oldDiagnostic?.({ diagnostic: { event: 'native-info', loadedModelDescriptor: { source: 'loaded-model-native-api', layers: 128 } } });
        oldDiagnostic ??= diagnostic;
        return { content: '', reasoningContent: '', toolCalls: [], finishReason: 'stop' };
      });
      await client.generate({ request: { ...generationInput(), measurement: { sequence: 'fresh' } }, onEvent: () => {}, onProgress: () => {}, onMemoryDiagnostics: receive, signal: undefined });
    }
    expect(receive.mock.calls.map(([{ memory }]) => memory.nativeSettings.map(({ loadedModelDescriptor }: { loadedModelDescriptor: unknown }) => loadedModelDescriptor))).toEqual([
      [{ source: 'loaded-model-native-api', layers: 64 }],
      [{ source: 'loaded-model-native-api', layers: 32 }],
    ]);
    client.dispose();
  });

  it('does not let an observer failure replace success or the original load failure', async () => {
    const client = createLlamaCppWorkerClient();
    const args = {
      request: { ...generationInput(), measurement: { sequence: 'fresh' as const } },
      onEvent: () => {},
      onProgress: () => {},
      onMemoryDiagnostics: () => {
        throw new Error('observer');
      },
      signal: undefined,
    };
    transport.remote.generate.mockResolvedValueOnce({ content: '', reasoningContent: '', toolCalls: [], finishReason: 'stop' });
    await expect(client.generate(args)).resolves.toMatchObject({ finishReason: 'stop' });
    transport.remote.generate.mockRejectedValueOnce(new LlamaCppBrowserError({ code: 'missing-model' }));
    await expect(client.generate(args)).rejects.toThrow('missing-model');
    client.dispose();
  });
});

describe('temporary files on the existing worker transport', () => {
  it('attaches only the selected model for chat, preparation and audio, including a recreated Worker', async () => {
    const bytes = new Uint8Array(32);
    bytes.set([71, 71, 85, 70, 3, 0, 0, 0]);
    const file = new File([bytes], 'transport-temp.gguf', { lastModified: 123 });
    Object.defineProperty(file, 'slice', { value: (start: number, end: number) => new NodeBlob([bytes.slice(start, end)]) });
    const [model] = await temporaryModels.registerDirectory({ directory: directoryForModelFile({ file }), signal: undefined });
    using _registration = { [Symbol.dispose]: () => temporaryModels.removeModel({ modelId: model!.modelId }) };
    const resolvedModel = (await temporaryModels.resolveModel({ modelId: model!.modelId, signal: undefined }))!;
    const client = createLlamaCppWorkerClient();
    using _first = { [Symbol.dispose]: () => client.dispose() };
    transport.remote.prepareModel.mockResolvedValue(undefined);
    transport.remote.generate.mockResolvedValue({ content: '', reasoningContent: '', toolCalls: [], finishReason: 'stop' });
    await client.prepareModel({ request: { modelId: model!.modelId, resolvedModel, options: { profile: 'cpu-wasm32' } }, onProgress: () => {}, signal: undefined });
    expect(transport.remote.prepareModel.mock.calls.at(-1)?.[0].resolvedModel.directory.files[0].file).toBe(file);
    await client.generate({ request: { ...generationInput(), modelId: model!.modelId, resolvedModel }, onEvent: () => {}, onProgress: () => {}, signal: undefined });
    expect(transport.remote.generate.mock.calls.at(-1)?.[0].resolvedModel.modelId).toBe(model!.modelId);
    await client.generateAudio({ request: { ...audioInput(), modelId: model!.modelId, resolvedModel }, onProgress: () => {}, cancellationSignal: undefined });
    expect(transport.remote.generateAudio.mock.calls.at(-1)?.[0].resolvedModel.directory.files[0].file).toBe(file);
    client.dispose();
    const replacement = createLlamaCppWorkerClient();
    using _second = { [Symbol.dispose]: () => replacement.dispose() };
    await replacement.prepareModel({ request: { modelId: model!.modelId, resolvedModel, options: { profile: 'cpu-wasm32' } }, onProgress: () => {}, signal: undefined });
    expect(transport.remote.prepareModel.mock.calls.at(-1)?.[0].resolvedModel.directory.files[0].file).toBe(file);
    temporaryModels.removeModel({ modelId: model!.modelId });
    const count = transport.remote.prepareModel.mock.calls.length;
    await expect(temporaryModels.resolveModel({ modelId: model!.modelId, signal: undefined })).rejects.toThrow('missing-model');
    // An accepted snapshot remains usable after the registry projection is removed.
    await replacement.prepareModel({ request: { modelId: model!.modelId, resolvedModel, options: { profile: 'cpu-wasm32' } }, onProgress: () => {}, signal: undefined });
    expect(transport.remote.prepareModel.mock.calls).toHaveLength(count + 1);
  });
});

describe('image diagnostic admission before Blob transport', () => {
  it.each(['missing-projector', 'native-no-vision'] as const)('skips %s without sending the image or calling generate', async decision => {
    transport.remote.prepareVision.mockResolvedValueOnce(visionAdmission({ decision }));
    const admission = vi.fn();
    const client = createLlamaCppWorkerClient();
    using _cleanup = {
      [Symbol.dispose]() {
        client.dispose();
      },
    };
    await expect(client.generate({ request: { ...generationInput(), messages: [{ role: 'user', content: [{ type: 'image', blob: new Blob(['private-image'], { type: 'image/png' }) }] }], measurement: { sequence: 'fresh', observation: 'vision' } }, onEvent: () => {}, onProgress: () => {}, onVisionAdmission: admission, signal: undefined })).rejects.toThrow('unsupported-input');
    expect(admission).toHaveBeenCalledWith({ admission: expect.objectContaining({ status: 'skipped', reason: decision }) });
    expect(transport.remote.prepareVision.mock.calls[0]![0]).not.toHaveProperty('messages');
    expect(transport.remote.generate).not.toHaveBeenCalled();
  });

  it('sends the image only after native admission has resolved, under the same exclusive invoke', async () => {
    const pending = Promise.withResolvers<ReturnType<typeof visionAdmission>>();
    transport.remote.prepareVision.mockReturnValueOnce(pending.promise);
    transport.remote.generate.mockResolvedValueOnce({ content: '', reasoningContent: '', toolCalls: [], finishReason: 'stop' });
    const client = createLlamaCppWorkerClient();
    using _cleanup = {
      [Symbol.dispose]() {
        client.dispose();
      },
    };
    const result = client.generate({ request: { ...generationInput(), measurement: { sequence: 'fresh', observation: 'vision' } }, onEvent: () => {}, onProgress: () => {}, signal: undefined });
    await vi.waitFor(() => expect(transport.remote.prepareVision).toHaveBeenCalledOnce());
    expect(transport.remote.generate).not.toHaveBeenCalled();
    await expect(client.releaseRuntime({ signal: undefined })).rejects.toThrow('busy');
    pending.resolve(visionAdmission({ decision: 'ready' }));
    await result;
    expect(transport.remote.generate).toHaveBeenCalledOnce();
  });

  it('preserves failed load evidence and retires the Worker without a generation retry', async () => {
    transport.remote.prepareVision.mockResolvedValueOnce(visionAdmission({ decision: 'failed' }));
    const admission = vi.fn();
    const client = createLlamaCppWorkerClient();
    await expect(client.generate({ request: { ...generationInput(), measurement: { sequence: 'fresh', observation: 'vision' } }, onEvent: () => {}, onProgress: () => {}, onVisionAdmission: admission, signal: undefined })).rejects.toThrow('runtime-error');
    expect(admission).toHaveBeenCalledWith({ admission: expect.objectContaining({ status: 'failed', error: 'runtime-error' }) });
    expect(transport.remote.generate).not.toHaveBeenCalled();
    expect(TestWorker.instances[0]!.terminate).toHaveBeenCalledOnce();
  });
});

it('keeps diagnostic Shared Workers private and rejects unavailable profiles without a Dedicated fallback', async () => {
  const { getBrowserInferenceWorkerActualMode } = await import('@/logic/browser-inference-worker-config');
  const first = connectedMixedClient({ measurement: true });
  const second = connectedMixedClient({ measurement: true });
  await using _cleanup = {
    async [Symbol.asyncDispose]() {
      await first.client.dispose();
      await second.client.dispose();
    },
  };
  const requested = { signal: undefined, preferredProfile: 'webgpu-wasm64-jspi' as const };
  const profiles = await first.client.probeProfiles(requested);
  expect(profiles.profiles).toEqual([{ profile: 'cpu-wasm32', status: 'available' }]);
  await second.client.probeProfiles(requested);
  expect(first.client.getSharedWorkerName?.()).toContain('local:');
  expect(second.client.getSharedWorkerName?.()).not.toBe(first.client.getSharedWorkerName?.());
  expect(getBrowserInferenceWorkerActualMode({ engine: 'llamaCppBrowser' })?.mode).toBe('shared');
  const generation = { ...generationInput(), options: { profile: requested.preferredProfile } };
  await expect(first.client.generate({ request: generation, onEvent: () => {}, onProgress: () => {}, signal: undefined })).rejects.toThrow('unavailable');
  expect(TestWorker.instances).toHaveLength(0);
  expect(first.remote.generate).not.toHaveBeenCalled();
});

it.each(['generation-abort', 'release-ack'] as const)('recovers an abandoned Shared measurement using its private address after %s timeout', async reason => {
  vi.useFakeTimers();
  const { client, remote, result } = connectedMixedClient({ measurement: true });
  const key = TEST_ONLY.recoveryStorageKey();
  const control = new AbortController();
  const native = Promise.withResolvers<typeof result>();
  const release = Promise.withResolvers<void>();
  const recovered = Promise.withResolvers<void>();
  await using _cleanup = {
    async [Symbol.asyncDispose]() {
      native.resolve(result);
      release.resolve();
      recovered.resolve();
      await client.dispose();
    },
  };
  const request = { ...generationInput(), options: { profile: 'cpu-wasm32' as const }, measurement: { sequence: 'fresh' as const } };
  const args = { request, onEvent: () => {}, onProgress: () => {}, signal: control.signal };
  if (reason === 'generation-abort') {
    remote.generate.mockReturnValueOnce(native.promise);
    const pending = client.generate(args);
    const rejected = expect(pending).rejects.toThrow('aborted');
    await waitForCall({ received: () => remote.generate.mock.calls.length > 0 });
    control.abort();
    await vi.advanceTimersByTimeAsync(5000);
    await rejected;
  } else {
    await client.generate(args);
    remote.stopAndReleaseRuntime.mockReturnValueOnce(release.promise);
    const stopping = client.stopAndReleaseSharedRuntime!();
    const rejected = expect(stopping).rejects.toBeInstanceOf(Error);
    await vi.advanceTimersByTimeAsync(10000);
    await rejected;
  }
  await client.dispose();
  const address = sessionStorage.getItem(key);
  expect(address).toContain('local:');
  const WorkerForRecovery = vi.fn(function () {});
  vi.stubGlobal('SharedWorker', WorkerForRecovery);
  openSharedConnection.mockRejectedValueOnce(new Error('Old Worker has not answered'));
  await expect(confirmMeasurementWorkerRelease({ signal: undefined })).rejects.toThrow('has not answered');
  expect(sessionStorage.getItem(key)).toBe(address);
  const recovery = new AbortController();
  const close = vi.fn(() => recovery.abort());
  const stop = vi.fn(() => recovered.promise);
  openSharedConnection.mockResolvedValueOnce({
    signal: recovery.signal,
    close,
    call: ({ operation }: { operation: ({ remote }: { remote: { stopAndReleaseRuntime: typeof stop } }) => Promise<unknown> }) =>
      operation({ remote: { stopAndReleaseRuntime: stop } }),
  });
  const pendingRecovery = confirmMeasurementWorkerRelease({ signal: undefined });
  await waitForCall({ received: () => stop.mock.calls.length > 0 });
  expect(WorkerForRecovery).toHaveBeenCalledWith(expect.any(URL), { type: 'module', name: address });
  expect(close).not.toHaveBeenCalled();
  expect(sessionStorage.getItem(key)).toBe(address);
  recovered.resolve();
  await pendingRecovery;
  expect(close).toHaveBeenCalledOnce();
  expect(sessionStorage.getItem(key)).toBeNull();
  await confirmMeasurementWorkerRelease({ signal: undefined });
  expect(WorkerForRecovery).toHaveBeenCalledTimes(2);
});

it('recovers a previously abandoned private address loaded from the tab session', async () => {
  const WorkerForRecovery = vi.fn(function () {});
  vi.stubGlobal('SharedWorker', WorkerForRecovery);
  const key = TEST_ONLY.recoveryStorageKey();
  const address = `${llamaCppSharedWorkerPageNamePrefix()}local:00000000-0000-4000-8000-000000000009`;
  sessionStorage.setItem(key, address);
  using _cleanup = {
    [Symbol.dispose]() {
      sessionStorage.removeItem(key);
    },
  };
  const acknowledge = vi.fn(async () => {});
  const recovery = new AbortController();
  const close = vi.fn(() => recovery.abort());
  openSharedConnection.mockResolvedValueOnce({
    signal: recovery.signal,
    call: ({ operation }: { operation: ({ remote }: { remote: { stopAndReleaseRuntime: typeof acknowledge } }) => Promise<unknown> }) =>
      operation({ remote: { stopAndReleaseRuntime: acknowledge } }),
    close,
  });
  await confirmMeasurementWorkerRelease({ signal: undefined });
  expect(WorkerForRecovery).toHaveBeenCalledWith(expect.any(URL), { type: 'module', name: address });
  expect(acknowledge).toHaveBeenCalledOnce();
  expect(close).toHaveBeenCalledOnce();
  expect(sessionStorage.getItem(key)).toBeNull();
});

it('does not create a release fence when a private Shared Worker disconnects before model dispatch', async () => {
  const { client } = connectedMixedClient({ measurement: true });
  await client.probeProfiles({ signal: undefined });
  await client.dispose();
  await client.stopAndReleaseSharedRuntime!();
  await confirmMeasurementWorkerRelease({ signal: undefined });
  expect(openSharedConnection).toHaveBeenCalledOnce();
  expect(sessionStorage.getItem(TEST_ONLY.recoveryStorageKey())).toBeNull();
});
