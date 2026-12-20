import { imageSelectionHintsSchema } from '@/features/naidan-rpc-integration/contract';
import { temporaryModelFiles } from '@/logic/temporary-model-files';
import type { LocalImageRepository } from '@/features/stable-diffusion-cpp-browser/logic/repository-store';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import type { ModelCandidate } from '@/features/stable-diffusion-cpp-browser/logic/model-candidates';
import type { Request } from '@/features/stable-diffusion-cpp-browser/types';
import type { ImageClient } from '@/features/stable-diffusion-cpp-browser/worker/types';
import { managedImageRequestSources } from '@/features/stable-diffusion-cpp-browser/worker/shared-model-source';
import { createImageSessionKeys } from '@/features/stable-diffusion-cpp-browser/session-key';
import { createReadOnlyResources } from './resources-hosted';
import type { AudioInference } from '@/01-models/audio-inference';
import type { PeerImageInput } from './resources';
const mocks = vi.hoisted(() => {
  const commit = 'a'.repeat(40), profile = 'webgpu-wasm32-asyncify';
  return {
    scan: vi.fn(),
    opfs: vi.fn(async () => []),
    host: vi.fn(async () => []),
    create: vi.fn(),
    generate: vi.fn(),
    dispose: vi.fn(),
    listAudio: vi.fn<AudioInference['listSpeechRecognitionModels']>(),
    synthesize: vi.fn<AudioInference['synthesizeSpeech']>(),
    listChat: vi.fn<() => Promise<{ modelId: string }[]>>(async () => []),
    generateChat: vi.fn(),
    configuration: {
      kind: 'available',
      sourceCommit: commit,
      runtimeFeatures: { ggufOriginalShapes: false, bf16WeightRetention: false },
      artifacts: [{
        bf16WeightRetention: false,
        profile,
        modulePath: `stable-diffusion-cpp-runtime/${commit}/${profile}/core.mjs`,
        wasmPath: `stable-diffusion-cpp-runtime/${commit}/${profile}/core.wasm.gz`,
        helpersPath: `stable-diffusion-cpp-runtime/${commit}/host/index.mjs`,
        schemaSha256: 'a'.repeat(64),
        wasmSha256: 'b'.repeat(64),
        wasmBytes: 100,
      }],
    },
  };
});
vi.mock('@/features/audio-studio/local-inference', () => ({ localAudioInference: { listSpeechRecognitionModels: mocks.listAudio, synthesizeSpeech: mocks.synthesize } }));
vi.mock('virtual:speech-cpp-browser/config', () => ({ default: { kind: 'available', artifact: { profile: 'webgpu-wasm32-jspi' } } }));
vi.mock('@/features/llama-cpp-browser/index-hosted', () => ({ createReadOnlyLlamaCppClient: () => ({ generate: mocks.generateChat, dispose: vi.fn(async () => {}) }), llamaCppBrowserService: { listModelEntries: mocks.listChat } }));
vi.mock('@/features/stable-diffusion-cpp-browser/inference/engine', () => ({ createImageEngineClient: mocks.create }));
vi.mock('@/features/stable-diffusion-cpp-browser/logic/repository-store', () => ({ listImageRepositories: mocks.opfs, listHostImageRepositories: mocks.host }));
vi.mock('@/features/stable-diffusion-cpp-browser/logic/model-candidates', () => ({ scanImageRepositories: mocks.scan }));
vi.mock('@/features/stable-diffusion-cpp-browser/capabilities', () => ({ initialProfile: () => 'webgpu-wasm32-asyncify' }));
vi.mock('virtual:stable-diffusion-cpp-browser/config', () => ({ default: mocks.configuration }));

function candidate({ path, roles }: { path: string, roles: ModelCandidate['roles'] }): ModelCandidate {
  return {
    candidateKey: path,
    repositoryKey: 'user/model',
    primaryRelativePath: path,
    roles,
    classes: [],
    hostSource: undefined,
    format: 'gguf',
    size: 16,
    family: 'sd-checkpoint',
    evidence: [],
    issue: undefined,
    turboHint: false,
    variant: 'unknown',
    files: [{ relativePath: path, file: new File([new Uint8Array(16)], path, { lastModified: 123 }) }],
  };
}

function request(): PeerImageInput {
  return {
    modelSelection: { primary: { slot: 'model', file: { location: { kind: 'opfs', path: 'models/user/model/model.gguf' }, expected: { size: 16, lastModified: 123 } } }, components: [], loras: [] },
    parameters: { prompt: 'test', negativePrompt: '', width: 256, height: 256, stepsPreference: 4, guidancePreference: 7, vaeTileSizePreference: 32, seed: '42', sampler: 'auto', scheduler: 'auto', distilledGuidance: 3.5 },
    preview: { enabled: false, interval: 1, startStep: 1, mode: 'projection', maxEdge: 0 },
    imageInputs: { initial: undefined, references: [], strength: 0.5 },
  };
}

function resource() {
  return createReadOnlyResources({ directories: () => [] });
}

function generate({ input }: { input: PeerImageInput }) {
  return resource().generateImage({ input, signal: new AbortController().signal, onPreview: () => {}, onProgress: () => {} });
}

beforeEach(() => {
  vi.spyOn(console, 'error').mockImplementation(() => {});
  vi.stubGlobal('window', { location: { href: 'https://local.example/' } });
  vi.clearAllMocks();
  mocks.configuration.runtimeFeatures.bf16WeightRetention = false;
  mocks.configuration.artifacts[0]!.bf16WeightRetention = false;
  mocks.scan.mockResolvedValue({ candidates: [candidate({ path: 'model.gguf', roles: ['model'] })] });
  mocks.create.mockReturnValue({ generate: mocks.generate, dispose: mocks.dispose });
  mocks.generate.mockResolvedValue({ png: new Blob([new Uint8Array(33)], { type: 'image/png' }), width: 256, height: 256, modelVersion: 'test' });
});

afterEach(() => {
  for (const root of temporaryModelFiles.list()) {
    temporaryModelFiles.remove({ rootPath: root.rootPath });
  }
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

function enableSpeechRuntime() {
  vi.stubGlobal('Worker', class {});
  vi.stubGlobal('navigator', { gpu: {} });
  vi.stubGlobal('WebAssembly', { Suspending: class {}, promising() {} });
}

it.each([
  ['webgpu_unavailable', 'navigator'],
  ['jspi_unavailable', 'WebAssembly'],
] as const)('rejects audio discovery and execution when the host reports %s', async (reason, missingApi) => {
  enableSpeechRuntime();
  vi.stubGlobal(missingApi, {});
  const resources = resource();
  const signal = new AbortController().signal;
  await expect(resources.audio.listSpeechRecognitionModels({ signal })).rejects.toThrow(reason);
  await expect(resources.audio.synthesizeSpeech({
    input: { kind: 'synthesis', modelId: 'user/drama', text: 'Hello', options: { kind: 'drama3' } },
    signal,
    onProgress() {},
  })).rejects.toThrow(reason);
  expect(mocks.listAudio).not.toHaveBeenCalled();
  expect(mocks.synthesize).not.toHaveBeenCalled();
  await expect(resources.listChatModels({ signal })).resolves.toEqual([]);
  await resources.dispose();
});

it('aborts pending audio calls on shutdown and joins cleanup before disposal resolves', async () => {
  enableSpeechRuntime();
  const resources = resource();
  const started = Promise.withResolvers<AbortSignal>();
  const cleanup = Promise.withResolvers<void>();
  mocks.listAudio.mockImplementationOnce(async ({ signal }) => {
    started.resolve(signal);
    await cleanup.promise;
    return [];
  });
  const caller = new AbortController();
  const pending = resources.audio.listSpeechRecognitionModels({ signal: caller.signal });
  const rejected = expect(pending).rejects.toMatchObject({ name: 'AbortError' });
  const active = await started.promise;
  let settled = false;
  const closing = Promise.resolve(resources.dispose()).then(() => {
    settled = true;
  });
  expect(active.aborted).toBe(true);
  expect(caller.signal.aborted).toBe(false);
  await expect(resources.audio.listSpeechRecognitionModels({ signal: caller.signal })).rejects.toMatchObject({ name: 'AbortError' });
  expect(mocks.listAudio).toHaveBeenCalledOnce();
  expect(settled).toBe(false);
  cleanup.resolve();
  await rejected;
  await closing;
  expect(settled).toBe(true);
});

it('reads catalogs without creating an engine or downloading anything', async () => {
  const catalog = await resource().listImageModels({ signal: new AbortController().signal });
  expect(catalog[0]?.selection?.primary.file.expected).toEqual({ size: 16, lastModified: 123 });
  expect(mocks.create).not.toHaveBeenCalled();
});

it.each([false, true])('resolves peer execution precision from the receiving artifact instead of the caller: %s', async bf16WeightRetention => {
  mocks.configuration.runtimeFeatures.bf16WeightRetention = bf16WeightRetention;
  mocks.configuration.artifacts[0]!.bf16WeightRetention = bf16WeightRetention;
  await generate({ input: request() });
  const actual: Request = mocks.generate.mock.calls[0]![0].request;
  expect(actual.parameters.bf16WeightType).toBe(bf16WeightRetention ? 'bf16' : 'f32');
  expect(actual.artifact.bf16WeightRetention).toBe(bf16WeightRetention);
});

it.each([0, 0.5, -0.25])('keeps the legacy RPC precision only for active LoRAs without retrying or changing strength: %s', async strength => {
  mocks.configuration.runtimeFeatures.bf16WeightRetention = true;
  mocks.configuration.artifacts[0]!.bf16WeightRetention = true;
  const model = candidate({ path: 'model.gguf', roles: ['model'] }), lora = candidate({ path: 'lora.gguf', roles: [] });
  lora.classes = ['lora'];
  mocks.scan.mockResolvedValue({ candidates: [model, lora] });
  const input = request();
  input.modelSelection.loras.push({ file: { location: { kind: 'opfs', path: 'models/user/model/lora.gguf' } }, strength });
  await generate({ input });
  expect(mocks.generate).toHaveBeenCalledOnce();
  const actual: Request = mocks.generate.mock.calls[0]![0].request;
  expect(actual.parameters.bf16WeightType).toBe(strength === 0 ? 'bf16' : 'f32');
  expect(actual.loras[0]?.strength).toBe(strength);
  expect(actual.artifact.bf16WeightRetention).toBe(true);
});

it('preserves readable model references at the peer boundary', async () => {
  const modelId = 'host/MyModels1/alice/Chat-GGUF:Q4';
  mocks.listChat.mockResolvedValueOnce([{ modelId }]);
  const resources = resource();
  expect(await resources.listChatModels({ signal: new AbortController().signal })).toEqual([{ modelId }]);
  await resources.generateChat({
    input: { modelId, messages: [{ role: 'user', content: 'hello' }], temperature: 0, topP: 1, presencePenalty: 0, frequencyPenalty: 0, stop: [] },
    signal: new AbortController().signal,
    onEvent: () => {},
    onProgress: () => {},
  });
  expect(mocks.generateChat).toHaveBeenCalledWith(expect.objectContaining({ input: expect.objectContaining({ modelId }) }));
  expect(mocks.generateChat.mock.calls[0]![0].input).not.toHaveProperty('model');
});

it('does not advertise a diffusion file as a complete implicit model configuration', async () => {
  mocks.scan.mockResolvedValue({ candidates: [candidate({ path: 'diffusion.gguf', roles: ['diffusion'] })] });
  expect((await resource().listImageModels({ signal: new AbortController().signal }))[0]?.selection).toBeUndefined();
});

it('honors explicit read-only model selection and bounds native-only policies', async () => {
  await generate({ input: request() });
  const actual: Request = mocks.generate.mock.calls[0]![0].request;
  expect(actual.debug).toBe('off');
  expect(actual.parameters.conditioningCacheSize).toBe(0);
  expect(actual.parameters.modelArguments).toBe('');
  expect(actual.models[0]?.file.size).toBe(16);
  expect(actual.parameters.seed).toBe('42');
  expect(mocks.host).toHaveBeenCalledWith({ directories: [], signal: expect.any(AbortSignal) });
});

it('rejects a changed model before starting an engine', async () => {
  const input = request();
input.modelSelection.primary.file.expected!.size = 19;
await expect(generate({ input })).rejects.toMatchObject({ code: 'HANDLER_FAILED', details: { stage: 'model-selection', reason: 'model-selection-failed' } });
expect(console.error).toHaveBeenCalledWith('[naidan-peer-rpc:image]', expect.objectContaining({ message: expect.stringContaining('changed') }));
expect(mocks.create).not.toHaveBeenCalled();
});

it('cannot read an ungranted host directory or silently choose the owner preset', async () => {
  const input = request();
  input.modelSelection.primary.file = { location: { kind: 'host', directoryId: 'not-granted', path: 'model.gguf' } };
  await expect(generate({ input })).rejects.toMatchObject({ details: { stage: 'model-selection' } });
  expect(console.error).toHaveBeenCalledWith('[naidan-peer-rpc:image]', expect.objectContaining({ message: expect.stringContaining('permitted roots') }));
  expect(mocks.create).not.toHaveBeenCalled();
});

it('rejects unsupported sampler values rather than dropping a caller setting', async () => {
  const input = request();
  input.parameters.sampler = 'unknown-sampler';
  await expect(generate({ input })).rejects.toThrow();
  expect(mocks.create).not.toHaveBeenCalled();
});

it('reuses model, component, shard and LoRA snapshots across fresh inventories and per-run parameter changes', async () => {
  const resources = resource(), signal = new AbortController().signal;
  mocks.scan.mockImplementation(async () => {
    const model = candidate({ path: 'model.gguf', roles: ['model'] });
    model.files.push({ relativePath: 'shard.gguf', file: new File(['model shard'], 'shard.gguf', { lastModified: 123 }) });
    const vae = candidate({ path: 'vae.gguf', roles: ['vae'] }), lora = candidate({ path: 'lora.gguf', roles: [] });
    lora.classes = ['lora'];
    return { candidates: [model, vae, lora] };
  });
  const input = request();
  input.modelSelection.components.push({ slot: 'vae', file: { location: { kind: 'opfs', path: 'models/user/model/vae.gguf' } } });
  input.modelSelection.loras.push({ file: { location: { kind: 'opfs', path: 'models/user/model/lora.gguf' } }, strength: 0.5 });
  await resources.generateImage({ input, signal, onPreview: () => {}, onProgress: () => {} });
  input.parameters.seed = '43';
  input.parameters.prompt = 'second image';
  input.modelSelection.loras[0]!.strength = 0.75;
  await resources.generateImage({ input, signal, onPreview: () => {}, onProgress: () => {} });
  const first: Request = mocks.generate.mock.calls[0]![0].request, second: Request = mocks.generate.mock.calls[1]![0].request;
  expect(second.models[0]?.file).toBe(first.models[0]?.file);
  expect(second.models[1]?.file).toBe(first.models[1]?.file);
  expect(second.models[0]?.companions?.[0]?.file).toBe(first.models[0]?.companions?.[0]?.file);
  expect(second.loras[0]?.file).toBe(first.loras[0]?.file);
  expect(second.loras[0]?.strength).toBe(0.75);
  expect(managedImageRequestSources({ request: second })).toEqual({
    models: [
      { primary: { kind: 'opfs', path: 'models/user/model/model.gguf', verifiedSha256: expect.stringMatching(/^[0-9a-f]{64}$/) }, companions: [{ kind: 'opfs', path: 'models/user/model/shard.gguf', verifiedSha256: expect.stringMatching(/^[0-9a-f]{64}$/) }] },
      { primary: { kind: 'opfs', path: 'models/user/model/vae.gguf', verifiedSha256: expect.stringMatching(/^[0-9a-f]{64}$/) }, companions: [] },
    ],
    loras: [{ kind: 'opfs', path: 'models/user/model/lora.gguf', verifiedSha256: expect.stringMatching(/^[0-9a-f]{64}$/) }],
  });
  const sessions = createImageSessionKeys();
  expect(sessions.key({ request: second })).toBe(sessions.key({ request: first }));
  await resources.dispose();
});

it('a same-size same-time change in a non-primary shard invalidates the native session key', async () => {
  const resources = resource(), signal = new AbortController().signal;
  let body = 'old shard';
  mocks.scan.mockImplementation(async () => {
    const model = candidate({ path: 'model.gguf', roles: ['model'] });
    model.files.push({ relativePath: 'shard.gguf', file: new File([body], 'shard.gguf', { lastModified: 123 }) });
    return { candidates: [model] };
  });
  await resources.generateImage({ input: request(), signal, onPreview: () => {}, onProgress: () => {} });
  body = 'new shard';
  await resources.generateImage({ input: request(), signal, onPreview: () => {}, onProgress: () => {} });
  const first: Request = mocks.generate.mock.calls[0]![0].request, second: Request = mocks.generate.mock.calls[1]![0].request;
  expect(second.models[0]?.file).toBe(first.models[0]?.file);
  expect(second.models[0]?.companions?.[0]?.file).not.toBe(first.models[0]?.companions?.[0]?.file);
  const sessions = createImageSessionKeys();
  expect(sessions.key({ request: second })).not.toBe(sessions.key({ request: first }));
  expect(sessions.key({ request: second, managedSources: managedImageRequestSources({ request: second }) }))
    .not.toBe(sessions.key({ request: first, managedSources: managedImageRequestSources({ request: first }) }));
  await resources.dispose();
});

it('native release clears retained references and a release during regeneration cannot erase its successful configuration', async () => {
  const resources = resource(), signal = new AbortController().signal;
  mocks.scan.mockImplementation(async () => ({ candidates: [candidate({ path: 'model.gguf', roles: ['model'] })] }));
  await resources.generateImage({ input: request(), signal, onPreview: () => {}, onProgress: () => {} });
  const released: () => void = mocks.create.mock.calls[0]![0].onReleased;
  released();
  mocks.generate.mockImplementationOnce(async () => {
    released();
    return { png: new Blob([new Uint8Array(33)], { type: 'image/png' }), width: 256, height: 256, modelVersion: 'test' };
  });
  await resources.generateImage({ input: request(), signal, onPreview: () => {}, onProgress: () => {} });
  await resources.generateImage({ input: request(), signal, onPreview: () => {}, onProgress: () => {} });
  const first: Request = mocks.generate.mock.calls[0]![0].request, second: Request = mocks.generate.mock.calls[1]![0].request,
    third: Request = mocks.generate.mock.calls[2]![0].request;
  expect(second.models[0]?.file).not.toBe(first.models[0]?.file);
  expect(third.models[0]?.file).toBe(second.models[0]?.file);
  await resources.dispose();
});

it('reports the failing native stage and Wasm locations without exporting native text', async () => {
  const native = new WebAssembly.RuntimeError('private-model-path');
  native.stack = `\
RuntimeError: private-model-path
wasm-function[42]:0xab`;
  mocks.generate.mockImplementationOnce(async ({ onDiagnostic }: Parameters<ImageClient['generate']>[0]) => {
    onDiagnostic?.({ diagnostic: { event: 'progress', stage: 'sampling', elapsedMs: 1, fields: {} } });
    onDiagnostic?.({
      diagnostic: {
        event: 'failed',
        stage: 'worker',
        elapsedMs: 2,
        fields: { errorType: 'wasm-trap', wasmFrames: 'wasm-function[42]:0xab', nativeCall: 'generate_image' },
        message: native.message,
      },
    });
    // The Worker boundary can wrap a RuntimeError in an ordinary Error.
    throw new Error(native.message);
  });
  await expect(generate({ input: request() })).rejects.toMatchObject({
    code: 'HANDLER_FAILED',
    message: 'HANDLER_FAILED',
    details: {
      kind: 'image-generation',
      stage: 'sampling',
      reason: 'engine-failed',
      errorType: 'wasm-trap',
      profile: 'webgpu-wasm32-asyncify',
      wasmFrames: 'wasm-function[42]:0xab',
      nativeCall: 'generate_image',
    },
  });
  expect(console.error).toHaveBeenCalledWith('[naidan-peer-rpc:image]', expect.objectContaining({ stage: 'sampling', message: native.message }));
});

it('distinguishes GPU failures from other native errors', async () => {
  mocks.generate.mockImplementationOnce(async ({ onDiagnostic }: Parameters<ImageClient['generate']>[0]) => {
    onDiagnostic?.({ diagnostic: { event: 'gpu', stage: 'model-load', elapsedMs: 2, fields: {}, message: 'device lost: private-driver-message' } });
    throw new Error('Image Worker failed');
  });
  await expect(generate({ input: request() })).rejects.toMatchObject({ details: { stage: 'model-load', reason: 'engine-failed', errorType: 'gpu' } });
});

it('disposes the cached image owner exactly once and rejects later calls', async () => {
  const resources = resource(), signal = new AbortController().signal;
  await resources.generateImage({ input: request(), signal, onProgress: () => {}, onPreview: () => {} });
  resources.dispose();
  resources.dispose();
  expect(mocks.dispose).toHaveBeenCalledOnce();
  await expect(resources.listChatModels({ signal })).rejects.toMatchObject({ name: 'AbortError' });
  await expect(resources.listImageModels({ signal })).rejects.toMatchObject({ name: 'AbortError' });
  await expect(resources.generateImage({ input: request(), signal, onProgress: () => {}, onPreview: () => {} })).rejects.toMatchObject({ name: 'AbortError' });
  expect(mocks.create).toHaveBeenCalledOnce();
});

it('does not create a native image owner when disposed during inventory loading', async () => {
  const resources = resource(), gate = Promise.withResolvers<{ candidates: ModelCandidate[] }>();
  mocks.scan.mockReturnValueOnce(gate.promise);
  const call = resources.generateImage({ input: request(), signal: new AbortController().signal, onProgress: () => {}, onPreview: () => {} });
  const rejected = expect(call).rejects.toMatchObject({ name: 'AbortError' });
  await vi.waitFor(() => expect(mocks.scan).toHaveBeenCalledOnce());
  resources.dispose();
  gate.resolve({ candidates: [candidate({ path: 'model.gguf', roles: ['model'] })] });
  await rejected;
  expect(mocks.create).not.toHaveBeenCalled();
  expect(mocks.generate).not.toHaveBeenCalled();
});

it('disposal cancels an in-flight native owner without pretending its result settled', async () => {
  const resources = resource(), gate = Promise.withResolvers<unknown>();
  mocks.generate.mockReturnValueOnce(gate.promise);
  const call = resources.generateImage({ input: request(), signal: new AbortController().signal, onProgress: () => {}, onPreview: () => {} });
  const rejected = expect(call).rejects.toMatchObject({ name: 'AbortError' });
  await vi.waitFor(() => expect(mocks.generate).toHaveBeenCalledOnce());
  const nativeSignal: AbortSignal = mocks.generate.mock.calls[0]![0].signal;
  let settled = false;
  void call.catch(() => {
    settled = true;
  });
  let retired = false;
  const closing = Promise.resolve(resources.dispose()).then(() => {
    retired = true;
  });
  expect(nativeSignal.aborted).toBe(true);
  await Promise.resolve();
  expect(settled).toBe(false);
  expect(retired).toBe(false);
  gate.resolve({ png: new Blob([], { type: 'image/png' }), width: 256, height: 256, modelVersion: 'test' });
  await rejected;
  await closing;
  expect(retired).toBe(true);
  expect(mocks.dispose).toHaveBeenCalledOnce();
});

it('preserves a native disposal error rather than acknowledging a successful second disposal', async () => {
  const resources = resource();
  await resources.generateImage({ input: request(), signal: new AbortController().signal, onProgress: () => {}, onPreview: () => {} });
  mocks.dispose.mockImplementationOnce(() => {
    throw new Error('image disposal failed');
  });
  const closing = resources.dispose();
  await expect(closing).rejects.toThrow('image disposal failed');
  expect(resources.dispose()).toBe(closing);
  expect(mocks.dispose).toHaveBeenCalledOnce();
});

it('waits for an in-flight result even when disposing its image worker throws', async () => {
  const resources = resource(), gate = Promise.withResolvers<unknown>();
  mocks.generate.mockReturnValueOnce(gate.promise);
  const call = resources.generateImage({ input: request(), signal: new AbortController().signal, onProgress: () => {}, onPreview: () => {} });
  const rejected = expect(call).rejects.toMatchObject({ name: 'AbortError' });
  await vi.waitFor(() => expect(mocks.generate).toHaveBeenCalledOnce());
  mocks.dispose.mockImplementationOnce(() => {
    throw new Error('dispose failed');
  });
  const closing = resources.dispose();
  let settled = false;
  void Promise.resolve(closing).then(() => {
    settled = true;
  }, () => {
    settled = true;
  });
  for (let at = 0; at < 12; at++) {
    await Promise.resolve();
  }
  expect(settled).toBe(false);
  const closingFailure = expect(closing).rejects.toThrow('dispose failed');
  gate.resolve({ png: new Blob([], { type: 'image/png' }), width: 256, height: 256, modelVersion: 'test' });
  await rejected;
  await closingFailure;
  expect(resources.dispose()).toBe(closing);
});

function temporaryCandidate({ repository }: { repository: LocalImageRepository }): ModelCandidate {
  const entry = repository.files[0]!;
  return { ...candidate({ path: entry.relativePath, roles: ['model'] }), candidateKey: JSON.stringify([repository.repositoryKey, entry.relativePath]), repositoryKey: repository.repositoryKey, files: repository.files };
}

it('adds shared temporary folders to the read-only RPC catalog without hiding saved or linked models', async () => {
  const file = new File(['model bytes'], 'model.gguf', { lastModified: 789 });
  const root = temporaryModelFiles.register({ directory: { rootName: 'shared', files: [{ relativePath: 'owner/repo/model.gguf', file }] }, signal: undefined });
  mocks.scan.mockImplementation(async ({ repositories }: { repositories: LocalImageRepository[] }) => ({ candidates: [candidate({ path: 'saved.gguf', roles: ['model'] }), ...repositories.filter(repository => repository.repositoryKey.startsWith('temp/')).map(repository => temporaryCandidate({ repository }))] }));
  await using resources = {
    value: resource(),
    async [Symbol.asyncDispose]() {
      await this.value.dispose();
    },
  };
  const catalog = await resources.value.listImageModels({ signal: new AbortController().signal });
  expect(catalog.map(item => item.file.location)).toEqual([{ kind: 'opfs', path: 'models/user/model/saved.gguf' }, { kind: 'temp', path: `${root.rootPath}/owner/repo/model.gguf` }]);
  expect(mocks.scan.mock.calls[0]![0].repositories.at(-1).files[0].file).toBe(file);
  expect(mocks.create).not.toHaveBeenCalled();
});

it('uses the provider page files and accepts persisted metadata for a same-name temporary replacement', async () => {
  const makeRoot = ({ file }: { file: File }) => temporaryModelFiles.register({ directory: { rootName: 'shared', files: [{ relativePath: 'model.gguf', file }] }, signal: undefined });
  const first = new File(['first model bytes'], 'model.gguf', { lastModified: 1 });
  const root = makeRoot({ file: first });
  mocks.scan.mockImplementation(async ({ repositories }: { repositories: LocalImageRepository[] }) => ({ candidates: repositories.filter(repository => repository.repositoryKey.startsWith('temp/')).map(repository => temporaryCandidate({ repository })) }));
  await using resources = {
    value: resource(),
    async [Symbol.asyncDispose]() {
      await this.value.dispose();
    },
  };
  const input = request();
  input.modelSelection.primary.file = { location: { kind: 'temp', path: `${root.rootPath}/model.gguf` }, expected: { size: 999, lastModified: 999 } };
  const execute = () => resources.value.generateImage({ input, signal: new AbortController().signal, onPreview: () => {}, onProgress: () => {} });
  await execute();
  expect(mocks.generate.mock.calls[0]![0].request.models[0].file).toBe(first);
  temporaryModelFiles.remove({ rootPath: root.rootPath });
  await expect(execute()).rejects.toMatchObject({ details: { stage: 'model-selection' } });
  const second = new File(['second different bytes'], 'model.gguf', { lastModified: 2 });
  expect(makeRoot({ file: second }).rootPath).toBe(root.rootPath);
  await execute();
  expect(mocks.generate.mock.calls[1]![0].request.models[0].file).toBe(second);
});

it('does not publish or generate from a temporary root removed during an RPC scan', async () => {
  const root = temporaryModelFiles.register({ directory: { rootName: 'shared', files: [{ relativePath: 'model.gguf', file: new File(['old'], 'model.gguf') }] }, signal: undefined });
  const gate = Promise.withResolvers<{ candidates: ModelCandidate[] }>();
  mocks.scan.mockReturnValueOnce(gate.promise);
  await using resources = {
    value: resource(),
    async [Symbol.asyncDispose]() {
      await this.value.dispose();
    },
  };
  const pending = resources.value.listImageModels({ signal: new AbortController().signal });
  await vi.waitFor(() => expect(mocks.scan).toHaveBeenCalledOnce());
  const repository: LocalImageRepository = mocks.scan.mock.calls[0]![0].repositories[0];
  temporaryModelFiles.remove({ rootPath: root.rootPath });
  temporaryModelFiles.register({ directory: { rootName: 'shared', files: [{ relativePath: 'model.gguf', file: new File(['replacement'], 'model.gguf') }] }, signal: undefined });
  gate.resolve({ candidates: [temporaryCandidate({ repository }), candidate({ path: 'saved.gguf', roles: ['model'] })] });
  expect((await pending).map(item => item.file.location.kind)).toEqual(['opfs']);
  expect(mocks.create).not.toHaveBeenCalled();
});

it('can list temporary image models when OPFS is unavailable', async () => {
  vi.stubGlobal('navigator', {});
  temporaryModelFiles.register({ directory: { rootName: 'shared', files: [{ relativePath: 'model.gguf', file: new File(['model'], 'model.gguf') }] }, signal: undefined });
  mocks.opfs.mockRejectedValueOnce(new Error('OPFS unavailable'));
  mocks.scan.mockImplementation(async ({ repositories }: { repositories: LocalImageRepository[] }) => ({ candidates: repositories.map(repository => temporaryCandidate({ repository })) }));
  await using resources = {
    value: resource(),
    async [Symbol.asyncDispose]() {
      await this.value.dispose();
    },
  };
  expect((await resources.value.listImageModels({ signal: new AbortController().signal }))[0]?.file.location).toEqual({ kind: 'temp', path: 'temp/shared/model.gguf' });
});

it('publishes whole-model sizes, opaque repository affinity and source tie ranks without loading models', async () => {
  const z = { ...candidate({ path: 'z.gguf', roles: ['diffusion'] }), repositoryKey: 'repository-one', family: 'z-image' as const, variant: 'turbo' as const, size: 160, evidence: ['header evidence'] };
  const a = { ...candidate({ path: 'a.gguf', roles: ['vae'] }), repositoryKey: 'repository-one', family: 'unknown' as const, classes: ['vae-flux16' as const] };
  const m = { ...candidate({ path: 'm.gguf', roles: ['lm'] }), repositoryKey: 'repository-two', family: 'unknown' as const, classes: ['lm-qwen3-4b' as const] };
  mocks.scan.mockResolvedValue({ candidates: [z, m, a] });
  const catalog = await resource().listImageModels({ signal: new AbortController().signal });
  expect(catalog.map(item => item.selectionHints)).toEqual([
    { version: 1, totalBytes: 160, repositoryGroup: 0, tieBreakRank: 2 },
    { version: 1, totalBytes: 16, repositoryGroup: 1, tieBreakRank: 1 },
    { version: 1, totalBytes: 16, repositoryGroup: 0, tieBreakRank: 0 },
  ]);
  expect(catalog[0]?.file.expected?.size).toBe(16);
  expect(catalog[0]?.facts).toMatchObject({ family: 'z-image', variant: 'turbo', evidence: ['header evidence'] });
  expect(catalog[0]?.selection).toBeUndefined();
  expect(mocks.create).not.toHaveBeenCalled();
  expect(mocks.scan).toHaveBeenCalledOnce();
});

it('assigns dense ranks after filtering broken or non-model entries and bounds diagnostic evidence', async () => {
  const broken = { ...candidate({ path: 'a.gguf', roles: ['model'] }), issue: 'Missing shard' };
  const hidden = candidate({ path: 'b.gguf', roles: [] });
  const valid = { ...candidate({ path: 'c.gguf', roles: ['model'] }), evidence: Array.from({ length: 10 }, () => 'x'.repeat(300)) };
  mocks.scan.mockResolvedValue({ candidates: [broken, hidden, valid] });
  const catalog = await resource().listImageModels({ signal: new AbortController().signal });
  expect(catalog).toHaveLength(1);
  expect(imageSelectionHintsSchema.parse(catalog[0]?.selectionHints).tieBreakRank).toBe(0);
  expect(catalog[0]?.facts?.evidence).toHaveLength(8);
  expect(catalog[0]?.facts?.evidence?.[0]).toHaveLength(256);
});

it('rejects an oversized image inventory rather than providing a misleading truncated default', async () => {
  mocks.scan.mockResolvedValue({ candidates: Array.from({ length: 257 }, (_, index) => candidate({ path: `${index}.gguf`, roles: ['model'] })) });
  await expect(resource().listImageModels({ signal: new AbortController().signal })).rejects.toThrow();
  expect(mocks.create).not.toHaveBeenCalled();
});

it('uses the receiving model family to select explicit automatic H3 tile 16', async () => {
  const model = candidate({ path: 'model.gguf', roles: ['model'] });
  model.family = 'minimax-h3-image';
  mocks.scan.mockResolvedValue({ candidates: [model] });
  const input = request();
  input.parameters.vaeTileSizePreference = 'auto';
  await generate({ input });
  const actual: Request = mocks.generate.mock.calls[0]![0].request;
  expect(actual.parameters.vaeTileSize).toBe(16);
});

it('resolves automatic sampling from the verified primary and returns the resolved request', async () => {
  const model = { ...candidate({ path: 'model.gguf', roles: ['model'] }), family: 'minimax-h3-image' as const };
  const vae = { ...candidate({ path: 'vae.gguf', roles: ['vae'] }), family: 'qwen-image-2.1' as const, variant: 'base' as const };
  mocks.scan.mockResolvedValue({ candidates: [vae, model] });
  const input = request();
  input.parameters.stepsPreference = 'auto';
  input.parameters.guidancePreference = 'auto';
  input.parameters.vaeTileSizePreference = 'auto';
  input.modelSelection.components = [{ slot: 'vae', file: { location: { kind: 'opfs', path: 'models/user/model/vae.gguf' }, expected: { size: 16, lastModified: 123 } } }];
  const sampling = { sampler: { id: 0 }, scheduler: { id: 11, name: 'flux' } };
  mocks.generate.mockResolvedValueOnce({ png: new Blob([new Uint8Array(33)], { type: 'image/png' }), width: 256, height: 256, modelVersion: 'test', sampling });
  const result = await generate({ input });
  expect(result).toMatchObject({ resolvedParameters: { steps: 6, guidance: 1, vaeTileSize: 16 }, sampling });
  const actual: Request = mocks.generate.mock.calls[0]![0].request;
  expect(actual.parameters).toMatchObject({ steps: 6, guidance: 1, vaeTileSize: 16 });
  expect(actual.parameters).not.toHaveProperty('stepsPreference');
});

it('preserves fixed request values independently of model recommendations', async () => {
  const model = { ...candidate({ path: 'model.gguf', roles: ['model'] }), family: 'minimax-h3-image' as const };
  mocks.scan.mockResolvedValue({ candidates: [model] });
  const input = request();
  input.parameters.stepsPreference = 37;
  input.parameters.guidancePreference = 2.5;
  input.parameters.vaeTileSizePreference = 64;
  expect(await generate({ input })).toMatchObject({ resolvedParameters: { steps: 37, guidance: 2.5, vaeTileSize: 64 } });
});
