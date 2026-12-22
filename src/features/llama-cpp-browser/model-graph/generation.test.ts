// @vitest-environment node
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { afterAll, afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { createCore, type Core } from '@/features/llama-cpp-browser/runtime/core';
import type { LlamaModel, LlamaVocabulary } from '@/features/llama-cpp-browser/runtime/native-handles';
import { createPositionSensitiveGguf } from '@/features/llama-cpp-browser/worker/test-utils/synthetic-gguf.test-support';
import { resolvedModelFixture } from '@/features/llama-cpp-browser/worker/test-utils/resolved-model.test-support';
import type { WorkerGenerateInput } from '@/features/llama-cpp-browser/worker/types';
import type { Diagnostic } from '@/features/llama-cpp-browser/debug-log';
import { createModelGraphEngine } from './engine';
import { combineModelGraphGgufs, inspectModelGraphGguf } from './gguf';
import { llamaGraphFixture } from './fixtures.test-support';
import { generateWithRegisteredGraph } from './generation';
import type { RegisteredGraphSession } from './session';
import { bindModelGraphBoundary } from './native-boundary';
import type { ModelGraphNativeExports } from './native-exports';

const calls = vi.hoisted(() => ({ prepare: vi.fn(), release: vi.fn(), releaseWorkspace: vi.fn<ModelGraphNativeExports['_lcb_model_graph_sampler_workspace_free']>() }));
vi.mock('./session', () => ({ prepareRegisteredGraph: calls.prepare, releaseRegisteredGraph: calls.release }));

describe('registered graph generation with real CPU execution and native sampling', () => {
  let core: Core, model: LlamaModel | 0n = 0n, vocab: LlamaVocabulary;
  let current: RegisteredGraphSession | undefined;
  const bytes = createPositionSensitiveGguf({ chatTemplate: 'chatml' });

  beforeAll(async () => {
    const baseURL = pathToFileURL(path.resolve('node_modules/llama-cpp-browser-core/runtimes/llama-cpp-browser-core/profiles') + '/');
    core = await createCore({ profile: 'cpu-wasm32', baseURL, moduleOptions: { wasmBinary: await readFile(new URL('cpu-wasm32/browser/core.wasm', baseURL)), print() {}, printErr() {} } });
    await core.api.llama_backend_init();
    core.module.FS.writeFile('/generation-fixture.gguf', bytes);
    const file = core.utf8({ text: '/generation-fixture.gguf' }), params = core.allocRecord({ name: 'llama_model_params' });
    using _args = {
      [Symbol.dispose]() {
        core.free({ pointer: file });
        core.free({ pointer: params });
      },
    };
    await core.api.llama_model_default_params(params);
    core.setField({ name: 'llama_model_params', pointer: params, field: 'n_gpu_layers', value: 0 });
    const loaded = await core.api.llama_model_load_from_file(file, params);
    if (!loaded) {
      throw new Error('Failed to load the native fixture model');
    }
    model = loaded;
    const borrowedVocabulary = await core.api.llama_model_get_vocab(loaded);
    if (!borrowedVocabulary) {
      throw new Error('The native fixture model has no vocabulary');
    }
    vocab = borrowedVocabulary;
    const releaseWorkspace = core.module._lcb_model_graph_sampler_workspace_free;
    if (!releaseWorkspace) {
      throw new Error('Missing installed model graph workspace release');
    }
    vi.spyOn(core.module, '_lcb_model_graph_sampler_workspace_free').mockImplementation(pointer => {
      calls.releaseWorkspace(pointer);
      return Reflect.apply(releaseWorkspace, core.module, [pointer]);
    });
    vi.spyOn(core.chat, 'prepareFromVocabulary').mockImplementation(({ assertIdle, request }) => core.chat.prepare({ assertIdle, model: loaded, request }));
    calls.prepare.mockImplementation(() => current);
    calls.release.mockImplementation(async () => {
      const previous = current;
      current = undefined;
      await previous?.engine.close();
    });
  });

  afterEach(async () => {
    await calls.release();
    expect(calls.releaseWorkspace).toHaveBeenCalled();
    expect(calls.releaseWorkspace.mock.calls.every(([pointer]) => pointer > 0n)).toBe(true);
    calls.releaseWorkspace.mockClear();
    calls.release.mockClear();
    calls.prepare.mockClear();
  });

  afterAll(async () => {
    if (model) {
      core.chat.releaseModel({ assertIdle: core.assertIdle, model });
      await core.api.llama_model_free(model);
    }
    vi.restoreAllMocks();
  });

  async function prepare(): Promise<WorkerGenerateInput> {
    const source = {
      size: bytes.length,
      read({ offset, destination }: { offset: number, destination: Uint8Array }): number {
        const n = Math.min(destination.length, bytes.length - offset);
        destination.set(bytes.subarray(offset, offset + n));
        return n;
      },
    };
    const { inventory, locations } = combineModelGraphGgufs({ files: [inspectModelGraphGguf({ source, signal: undefined })] });
    const engine = await createModelGraphEngine({ core, definition: llamaGraphFixture(), inventory, locations, contextSize: 256, batchSize: 128, backend: 'cpu', threads: 1, maximumScratchBytes: 64 * 1024 * 1024, signal: undefined, onWeightProgress: undefined });
    current = {
      core,
      engine,
      vocabularySize: 259,
      contextSize: 256,
      modelAllocation: { runtimeId: 'test-runtime', allocationId: 'test-graph' },
      batchSize: 128,
      vocabulary: { owner: model, vocab, close() {} },
      boundary: bindModelGraphBoundary({ core }),
      execution: { kind: 'registeredModelGraph', registrationId: 'test-registration', label: 'Test', architecture: 'llama', format: 'naidan.model-graph/experimental-1', definitionSha256: 'a'.repeat(64), nativeExtensionSha256: 'b'.repeat(64) },
    };
    return { modelId: 'user/model.gguf', resolvedModel: resolvedModelFixture({ modelId: 'user/model.gguf' }), options: { profile: 'cpu-wasm32', contextTokens: 256 }, messages: [{ role: 'user', content: 'AB' }], temperature: 0, topP: 1, maxTokens: 4, presencePenalty: 0, frequencyPenalty: 0, stop: [], debug: 'on' };
  }

  it('streams real tokens, reports the actual execution and reuses the graph after a reset', async () => {
    const request = await prepare();
    const summaries: Diagnostic[] = [], deltas: string[] = [];
    const native = vi.fn(async () => {
      throw new Error('Unexpected native fallback');
    });
    const first = await generateWithRegisteredGraph({
      request,
      signal: undefined,
      onEvent: async ({ event }) => {
        if (event.type === 'text') {
          deltas.push(event.text);
        }
      },
      onProgress() {},
      onSummary: ({ diagnostic }) => summaries.push(diagnostic),
      native,
    });
    expect(first.content.length).toBeGreaterThan(0);
    expect(deltas.join('')).toBe(first.content);
    expect(first.finishReason).toBe('length');
    expect(first.contextUsage).toMatchObject({
      contextCapacityTokens: 256,
      inputTokens: summaries[0]?.performance?.promptTokens,
      inputContextSlots: summaries[0]?.performance?.promptTokens,
      maximumOutputTokens: 4,
      outputTokens: 4,
      reusedInputTokens: 0,
      modelAllocation: { runtimeId: 'test-runtime', allocationId: 'test-graph' },
    });
    expect(summaries[0]?.modelExecution?.kind).toBe('registeredModelGraph');
    expect(summaries[0]?.performance?.registeredGraphTiming?.reuseHits).toBeGreaterThan(0);
    expect(summaries[0]?.performance?.decodedTokens).toBe(3);
    const second = await generateWithRegisteredGraph({ request, signal: undefined, onEvent: async () => {}, onProgress() {}, onSummary: undefined, native });
    expect(second.content).toBe(first.content);
    expect(second.contextUsage).toEqual(first.contextUsage);
    expect(native).not.toHaveBeenCalled();
  }, 30000);

  it('honors stop strings without returning or decoding their suffix', async () => {
    const request = await prepare();
    const result = await generateWithRegisteredGraph({
      request: { ...request, stop: ['A', 'B'] },
      signal: undefined,
      onEvent: async () => {},
      onProgress() {},
      onSummary: undefined,
      native: async () => {
        throw new Error('fallback');
      },
    });
    expect(result.finishReason).toBe('stop_sequence');
    expect(result.content).toBe('');
  });

  it('cancels from a delivery callback and resets the same owner for the next request', async () => {
    const request = await prepare(), controller = new AbortController();
    const owner = current;
    const summaries: Diagnostic[] = [];
    await expect(generateWithRegisteredGraph({
      request,
      signal: controller.signal,
      onEvent: async () => {
        controller.abort();
      },
      onProgress() {},
      onSummary: ({ diagnostic }) => summaries.push(diagnostic),
      native: async () => {
        throw new Error('fallback');
      },
    })).rejects.toThrow();
    expect(calls.release).not.toHaveBeenCalled();
    expect(current).toBe(owner);
    expect(summaries[0]?.performance?.outcome).toBe('aborted');
    const result = await generateWithRegisteredGraph({
      request,
      signal: undefined,
      onEvent: async () => {},
      onProgress() {},
      onSummary: undefined,
      native: async () => {
        throw new Error('Unexpected native fallback');
      },
    });
    expect(result.finishReason).toBe('length');
    expect(current).toBe(owner);
  });

  it('preserves callback errors and does not deliver again during cleanup', async () => {
    const request = await prepare(), onEvent = vi.fn(async () => {
      throw new Error('consumer rejected');
    });
    await expect(generateWithRegisteredGraph({
      request,
      signal: undefined,
      onEvent,
      onProgress() {},
      onSummary: undefined,
      native: async () => {
        throw new Error('fallback');
      },
    })).rejects.toThrow('consumer rejected');
    expect(onEvent).toHaveBeenCalledOnce();
    expect(current).toBeUndefined();
  });

  it('releases the owner when a successful generation summary cannot be delivered', async () => {
    const request = await prepare();
    await expect(generateWithRegisteredGraph({
      request,
      signal: undefined,
      onEvent: async () => {},
      onProgress() {},
      onSummary: () => {
        throw new Error('summary rejected');
      },
      native: async () => {
        throw new Error('fallback');
      },
    })).rejects.toThrow('summary rejected');
    expect(calls.release).toHaveBeenCalledOnce();
    expect(current).toBeUndefined();
  });

  it('preserves the primary delivery error when summary reporting also fails', async () => {
    const request = await prepare();
    await expect(generateWithRegisteredGraph({
      request,
      signal: undefined,
      onEvent: async () => {
        throw new Error('primary delivery failure');
      },
      onProgress() {},
      onSummary: () => {
        throw new Error('secondary summary failure');
      },
      native: async () => {
        throw new Error('fallback');
      },
    })).rejects.toThrow('primary delivery failure');
    expect(calls.release).toHaveBeenCalledOnce();
    expect(current).toBeUndefined();
  });
});
