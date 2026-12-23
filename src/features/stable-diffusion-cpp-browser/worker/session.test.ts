import { expect, it, vi } from 'vitest';
import installedSchema from 'stable-diffusion-cpp-browser-core/stable-diffusion-cpp/api/schema.mjs';
import { runImageGeneration, createImageGenerationSession, effectiveVaeTile, nativeVaeTile } from './session';
import type { Core, CoreModule, HostHelpers, ImageContext, NativeApi } from './core-types';
import { ggufHeaderFixture, requestFixture as baseRequestFixture } from '@/features/stable-diffusion-cpp-browser/test-fixtures';
import { fixtureReader, ggufFixture, sparseFile, zImageTensors } from '@/features/stable-diffusion-cpp-browser/test-utils/weights.test-support';
import { minimaxH3ImageTensors, minimaxH3PrunedTextTensors } from '@/features/stable-diffusion-cpp-browser/test-utils/minimax-h3-weights.test-support';
import { imageLoraRequests } from '@/features/stable-diffusion-cpp-browser/lora-form';
import type { ImageEngineInspection } from '@/features/stable-diffusion-cpp-browser/engine-state';

type ModelName = Awaited<ReturnType<NativeApi['sd_get_model_version_name']>>;
type GenerationStatus = Awaited<ReturnType<NativeApi['generate_image']>>;
type SampleMethod = Awaited<ReturnType<NativeApi['sd_get_default_sample_method']>>;
type Scheduler = Awaited<ReturnType<NativeApi['sd_get_default_scheduler']>>;
const contextAddress = 200000n as Exclude<ImageContext, 0n>;
const modelNameAddress = 1n as ModelName;

function requestFixture() {
  const request = baseRequestFixture();
  const header = ggufHeaderFixture();
  request.models[0]!.file = sparseFile({ name: 'model.gguf', header, size: header.length }).file;
  return request;
}

/** This is a mocked native boundary, not a model or WebGPU inference test. */
function harness({ pointerBytes, outcome, channels }: {
  pointerBytes: 4 | 8, outcome: 'success' | 'load-failure' | 'generation-failure' | 'trap', channels: 3 | 4,
}) {
  const events: string[] = [];
  const fields = new Map<string, number | bigint>();
  const recordPointers = new Map<string, bigint>();
  const strings = new Map<bigint, string>();
  const callbacks = new Map<number, (...args: (number | bigint)[]) => void>();
  const registrations = { log: 0, progress: 0, preview: 0, generation: 0 };
  const previewWrites: (number | bigint)[][] = [];
  const nativeOptions = { samplingProgress: true };
  let cursor = 64;
  const allocate = ({ bytes }: { bytes: number | bigint }) => {
    const pointer = BigInt(cursor);
    cursor += Math.ceil(Number(bytes) / 16) * 16;
    return pointer;
  };
  const module: CoreModule = {
    _sd_cancel_generation: vi.fn(),
    _sd_set_preview_callback: vi.fn((...args) => {
      previewWrites.push(args);
    }),
    HEAPU8: new Uint8Array(2 * 1024 * 1024),
    FS: { mkdir: vi.fn() },
    _bicore_abi_version: () => 3,
    addFunction: vi.fn((callback, signature) => {
      events.push('callback:' + signature);
      const pointer = callbacks.size + 10;
      callbacks.set(pointer, callback);
      return pointer;
    }),
    removeFunction: vi.fn(pointer => {
      events.push('remove-function');
      callbacks.delete(Number(pointer));
    }),
  };
  const generationProgress = ({ stage, unit, completed, total, samplePass }: {
    stage: string, unit: string, completed: bigint, total: bigint, samplePass: number,
  }): void => {
    const pointer = allocate({ bytes: 1024 });
    for (const [field, value] of Object.entries({ stage, unit, detail: '' })) {
      const text = allocate({ bytes: value.length + 1 });
      strings.set(text, value);
      fields.set(`sd_generation_progress_t:${pointer}:${field}`, text);
    }
    fields.set(`sd_generation_progress_t:${pointer}:completed`, completed);
    fields.set(`sd_generation_progress_t:${pointer}:total`, total);
    fields.set(`sd_generation_progress_t:${pointer}:sample_pass`, samplePass);
    callbacks.get(registrations.generation)?.(pointer, 0n);
  };
  const samplingProgress = ({ step, steps }: { step: number, steps: number }): void => {
    generationProgress({ stage: 'sampling', unit: 'steps', completed: BigInt(step), total: BigInt(steps), samplePass: 1 });
  };
  const api: NativeApi = {
    sd_set_graph_diagnostics: vi.fn(async enabled => {
      events.push('graph-diagnostics:' + enabled);
    }),
    sd_cancel_generation: vi.fn(async () => undefined),
    sd_ctx_params_init: vi.fn(async () => {
      events.push('ctx-defaults');
    }),
    sd_img_gen_params_init: vi.fn(async () => {
      events.push('image-defaults');
    }),
    new_sd_ctx: vi.fn(async () => {
      callbacks.get(registrations.progress)?.(901, 901, 0.125, 0);
      return outcome === 'load-failure' ? 0n : contextAddress;
    }),
    free_sd_ctx: vi.fn(async () => {
      events.push('free-context');
    }),
    sd_ctx_supports_image_generation: vi.fn(async () => 1 as const),
    sd_get_model_version_name: vi.fn(async () => {
      strings.set(1n, 'Z-Image');
      return modelNameAddress;
    }),
    sd_get_default_sample_method: vi.fn(async () => 2 as SampleMethod),
    sd_get_default_scheduler: vi.fn(async () => 3 as Scheduler),
    str_to_sample_method: vi.fn(async () => 4 as SampleMethod),
    str_to_scheduler: vi.fn(async () => 5 as Scheduler),
    sd_set_log_callback: vi.fn(async pointer => {
      registrations.log = Number(pointer);
      if (!pointer) {
        events.push('clear-log');
      }
    }),
    sd_set_progress_callback: vi.fn(async pointer => {
      registrations.progress = Number(pointer);
    }),
    sd_set_generation_progress_callback: vi.fn(async (_context, pointer) => {
      registrations.generation = Number(pointer);
      events.push(pointer ? 'set-generation-progress' : 'clear-generation-progress');
    }),
    sd_set_preview_callback: vi.fn(async (...args) => {
      registrations.preview = Number(args[0]);
      previewWrites.push(args);
    }),
    generate_image: vi.fn(async (_ctx: bigint, params: bigint, resultOut: bigint): Promise<GenerationStatus> => {
      if (outcome === 'trap') {
        throw new Error('mocked Wasm trap');
      }
      // Deliberately replace the heap to verify views are acquired after await.
      const old = module.HEAPU8;
      module.HEAPU8 = new Uint8Array(4 * 1024 * 1024);
      module.HEAPU8.set(old);
      const view = new DataView(module.HEAPU8.buffer);
      if (pointerBytes === 8) {
        view.setBigUint64(Number(resultOut), outcome === 'generation-failure' ? 0n : 290000n, true);
      } else {
        view.setUint32(Number(resultOut), outcome === 'generation-failure' ? 0 : 290000, true);
      }
      fields.set('sd_image_generation_result_t:290000:items', 299000n);
      fields.set('sd_image_generation_result_t:290000:count', 1);
      recordPointers.set('sd_image_result_t:299000:image', 300000n);
      fields.set('sd_image_t:300000:width', 256);
      fields.set('sd_image_t:300000:height', 256);
      fields.set('sd_image_t:300000:channel', channels);
      fields.set('sd_image_t:300000:data', 400000n);
      module.HEAPU8.fill(71, 400000, 400000 + 256 * 256 * channels);
      strings.set(2n, 'native progress diagnostic');
      callbacks.get(registrations.log)?.(1, 2, 0);
      if (nativeOptions.samplingProgress) {
        const sample = recordPointers.get(`sd_img_gen_params_t:${params}:sample_params`)!;
        const steps = Number(fields.get(`sd_sample_params_t:${sample}:sample_steps`));
        samplingProgress({ step: 0, steps });
        samplingProgress({ step: 1, steps });
      }
      return outcome === 'generation-failure' ? 0 : 1;
    }),
    free_sd_image_generation_result: vi.fn(async () => {
      events.push('free-result');
      module.HEAPU8.fill(0, 400000);
    }),
  };
  const core: Core = {
    module,
    api,
    schema: { functions: installedSchema.functions },
    pointerBytes,
    busy: false,
    constant: ((name: Parameters<Core['constant']>[0]) => name === 'SD_TYPE_F32' ? 0 : name === 'SD_TYPE_F16' ? 1 : name === 'SD_TYPE_BF16' ? 30 : name === 'SD_CANCEL_ALL' ? 0 : name === 'SD_CANCEL_RESET' ? 2 : name === 'PREVIEW_PROJ' ? 1 : name === 'PREVIEW_VAE' ? 3 : name === 'PREVIEW_NONE' ? 0 : 100) as Core['constant'],
    alloc: vi.fn(bytes => allocate({ bytes }) as ReturnType<Core['alloc']>),
    free: vi.fn(() => {
      events.push('free-allocation');
    }),
    recordSize: vi.fn(() => 1024),
    allocRecord: vi.fn((name: Parameters<Core['allocRecord']>[0]) => {
      const pointer = allocate({ bytes: 1024 });
      recordPointers.set(name, pointer);
      return pointer as ReturnType<Core['allocRecord']>;
    }) as Core['allocRecord'],
    fieldAddress: vi.fn((name, pointer, field) => {
      const key = name + ':' + pointer + ':' + field;
      const nested = recordPointers.get(key);
      if (nested) {
        return nested;
      }
      const address = allocate({ bytes: 1024 });
      recordPointers.set(key, address);
      return address;
    }),
    getField: vi.fn((name, pointer, field) => fields.get(name + ':' + pointer + ':' + field) ?? 0),
    setField: vi.fn((name, pointer, field, value) => {
      fields.set(name + ':' + pointer + ':' + field, value);
      events.push('field:' + field);
    }),
    bytes: vi.fn((pointer, bytes) => new Uint8Array(module.HEAPU8.buffer, Number(pointer), Number(bytes))),
    utf8: vi.fn(text => {
      const pointer = allocate({ bytes: text.length * 4 + 1 });
      strings.set(pointer, text);
      return pointer as ReturnType<Core['utf8']>;
    }),
    readUtf8: vi.fn(pointer => strings.get(pointer) ?? null),
  };
  const helpers: Pick<HostHelpers, 'mountReadOnlyFile'> = {
    mountReadOnlyFile: vi.fn((_core, path, source, options) => {
      expect(source.size).toBe(24);
      expect(options.maxChunkBytes).toBe(8 * 1024 * 1024);
      events.push('mount:' + path);
      return {
        path,
        remove: vi.fn(() => {
          events.push('unmount');
        }),
      };
    }),
  };
  const reader = {
    readAsArrayBuffer: vi.fn(fixtureReader.readAsArrayBuffer),
  };
  return { core, api, helpers, reader, fields, recordPointers, strings, events, callbacks, registrations, previewWrites, generationProgress, samplingProgress, nativeOptions };
}

function enableSnapshotGetters({ h }: { h: ReturnType<typeof harness> }) {
  h.api.sd_ctx_get_runtime_info = vi.fn(async (_context: bigint, pointer: bigint) => {
    h.fields.set(`sd_runtime_info_t:${pointer}:version`, 1);
    h.fields.set(`sd_runtime_info_t:${pointer}:struct_size`, 1024);
    return 1 as const;
  });
  h.api.sd_ctx_get_memory_info = vi.fn(async (_context: bigint, pointer: bigint) => {
    h.fields.set(`sd_memory_info_t:${pointer}:version`, 1);
    h.fields.set(`sd_memory_info_t:${pointer}:manager_device_buffer_bytes`, 123n);
    h.fields.set(`sd_memory_info_t:${pointer}:manager_host_buffer_bytes`, 45n);
    h.fields.set(`sd_memory_info_t:${pointer}:struct_size`, 1024);
    return 1 as const;
  });
  h.api.sd_ctx_get_params = vi.fn(async () => 1 as const);
}

it('reports buffers once after loading and only inspects an idle session on demand', async () => {
  const h = harness({ pointerBytes: 8, outcome: 'success', channels: 3 });
  enableSnapshotGetters({ h });
  const onProgress = vi.fn();
  const session = createImageGenerationSession(h), callbacks: Promise<ImageEngineInspection>[] = [];
  expect(await session.inspectEngine()).toEqual({ status: 'unavailable', reason: 'not-loaded' });
  await session.generate({
    run: {
      request: requestFixture(),
      onProgress,
      onLog() {
        callbacks.push(session.inspectEngine());
      },
    },
  });
  for (const pending of callbacks) {
    expect(await pending).toEqual({ status: 'unavailable', reason: 'busy' });
  }
  expect(h.api.sd_ctx_get_runtime_info).not.toHaveBeenCalled();
  expect(h.api.sd_ctx_get_memory_info).toHaveBeenCalledOnce();
  expect(onProgress).toHaveBeenCalledWith({ event: { phase: 'model', step: 1, steps: 1, gpuBytes: 123, cpuBytes: 45 } });
  expect(await session.inspectEngine()).toMatchObject({ status: 'ready', snapshot: { modelVersion: 'Z-Image' } });
  await session.close();
  expect(await session.inspectEngine()).toEqual({ status: 'unavailable', reason: 'released' });
  expect(h.api.sd_ctx_get_runtime_info).toHaveBeenCalledOnce();
  expect(h.api.sd_ctx_get_memory_info).toHaveBeenCalledTimes(2);
});

it('snapshots the run callback bindings before awaiting native work', async () => {
  const h = harness({ pointerBytes: 4, outcome: 'success', channels: 3 });
  const session = createImageGenerationSession(h), originalLog = vi.fn(), laterLog = vi.fn();
  const run = { request: requestFixture(), onProgress: vi.fn(), onLog: originalLog };
  const pending = session.generate({ run });
  run.onLog = laterLog;
  await pending;
  expect(originalLog).toHaveBeenCalled();
  expect(laterLog).not.toHaveBeenCalled();
  await session.generate({ run });
  expect(laterLog).toHaveBeenCalled();
  await session.close();
});

it('reserves the next run but waits for an in-flight idle observation before native generation', async () => {
  const h = harness({ pointerBytes: 4, outcome: 'success', channels: 3 });
  enableSnapshotGetters({ h });
  const session = createImageGenerationSession(h), run = { request: requestFixture(), onProgress: vi.fn(), onLog: vi.fn() };
  await session.generate({ run });
  const waiting = Promise.withResolvers<void>();
  const getter = vi.mocked(h.api.sd_ctx_get_runtime_info!), original = getter.getMockImplementation()!;
  getter.mockImplementationOnce(async (...args) => {
    await waiting.promise;
    return original(...args);
  });
  const observation = session.inspectEngine(), generation = session.generate({ run });
  expect(h.api.generate_image).toHaveBeenCalledOnce();
  expect(await session.inspectEngine()).toEqual({ status: 'unavailable', reason: 'busy' });
  waiting.resolve();
  await observation;
  await generation;
  expect(h.api.generate_image).toHaveBeenCalledTimes(2);
  await session.close();
});

it('keeps retryable observation failure separate from generation and forbids native cleanup after an observation trap', async () => {
  const h = harness({ pointerBytes: 8, outcome: 'success', channels: 3 });
  enableSnapshotGetters({ h });
  const session = createImageGenerationSession(h), run = { request: requestFixture(), onProgress: vi.fn(), onLog: vi.fn() };
  await session.generate({ run });
  vi.mocked(h.api.sd_ctx_get_memory_info!).mockRejectedValueOnce(new Error('Observation unavailable'));
  expect(await session.inspectEngine()).toMatchObject({ status: 'failed', disposition: 'retryable' });
  await session.generate({ run });
  expect(h.api.generate_image).toHaveBeenCalledTimes(2);
  vi.mocked(h.api.sd_ctx_get_memory_info!).mockRejectedValueOnce(new WebAssembly.RuntimeError('memory access out of bounds'));
  const freed = vi.mocked(h.core.free).mock.calls.length;
  expect(await session.inspectEngine()).toMatchObject({ status: 'failed', disposition: 'retire-worker' });
  await expect(session.generate({ run })).rejects.toThrow('failed');
  await session.close();
  expect(h.api.generate_image).toHaveBeenCalledTimes(2);
  expect(h.api.free_sd_ctx).not.toHaveBeenCalled();
  expect(h.core.free).toHaveBeenCalledTimes(freed);
});

it.each(['on', 'off', undefined] as const)('sets graph diagnostics from debug=%s before native work and disables them after success', async debug => {
  const h = harness({ pointerBytes: 4, outcome: 'success', channels: 3 });
  const request = requestFixture();
  request.debug = debug;
  const onLog = vi.fn();
  await runImageGeneration({ ...h, request, onProgress: vi.fn(), onLog });
  expect(h.api.sd_set_graph_diagnostics).toHaveBeenNthCalledWith(1, Number(debug === 'on'));
  expect(h.api.sd_set_graph_diagnostics).toHaveBeenNthCalledWith(2, 0);
  expect(h.api.sd_set_graph_diagnostics).toHaveBeenCalledTimes(2);
  expect(h.events.indexOf('graph-diagnostics:' + Number(debug === 'on'))).toBeLessThan(h.events.indexOf('ctx-defaults'));
  expect(h.events.lastIndexOf('graph-diagnostics:0')).toBeLessThan(h.events.indexOf('free-result'));
  expect(onLog).toHaveBeenCalledWith({ message: 'native progress diagnostic', level: 1 });
});

it('opens a new graph diagnostic window per retained request and never toggles it from native callbacks', async () => {
  const h = harness({ pointerBytes: 8, outcome: 'success', channels: 3 });
  const request = requestFixture();
  request.sessionId = 'retained';
  const onModelLoaded = vi.fn();
  const session = createImageGenerationSession({ ...h, onModelLoaded });
  const callsDuringCallbacks: number[][] = [];
  for (const [index, debug] of (['on', 'on', 'off'] as const).entries()) {
    const observed: number[] = [];
    callsDuringCallbacks.push(observed);
    await session.generate({
      run: {
        request: { ...request, runId: index, debug },
        onProgress: vi.fn(),
        onLog() {
          observed.push(vi.mocked(h.api.sd_set_graph_diagnostics).mock.calls.length);
        },
      },
    });
  }
  expect(callsDuringCallbacks.map(calls => [...new Set(calls)])).toEqual([[1], [3], [5]]);
  expect(vi.mocked(h.api.sd_set_graph_diagnostics).mock.calls).toEqual([[1], [0], [1], [0], [0], [0]]);
  expect(h.api.new_sd_ctx).toHaveBeenCalledOnce();
  expect(onModelLoaded).toHaveBeenCalledOnce();
  await session.close();
});

it.each(['load-failure', 'generation-failure'] as const)('disables graph diagnostics after a safely returned %s', async outcome => {
  const h = harness({ pointerBytes: 4, outcome, channels: 3 });
  const request = requestFixture();
  request.debug = 'on';
  await expect(runImageGeneration({ ...h, request, onProgress: vi.fn(), onLog: vi.fn() })).rejects.toThrow();
  expect(vi.mocked(h.api.sd_set_graph_diagnostics).mock.calls).toEqual([[1], [0]]);
});

it('preserves the generation error and stops native cleanup if disabling diagnostics traps', async () => {
  const h = harness({ pointerBytes: 4, outcome: 'generation-failure', channels: 3 });
  const request = requestFixture();
  request.debug = 'on';
  vi.mocked(h.api.sd_set_graph_diagnostics).mockResolvedValueOnce(undefined).mockRejectedValueOnce(new WebAssembly.RuntimeError('cleanup trap'));
  const onDiagnostic = vi.fn();
  await expect(runImageGeneration({ ...h, request, onProgress: vi.fn(), onLog: vi.fn(), onDiagnostic })).rejects.toThrow('Image generation did not return one complete image');
  expect(vi.mocked(h.api.sd_set_graph_diagnostics).mock.calls).toEqual([[1], [0]]);
  expect(h.api.free_sd_image_generation_result).not.toHaveBeenCalled();
  expect(h.api.free_sd_ctx).not.toHaveBeenCalled();
  expect(h.core.free).not.toHaveBeenCalled();
  expect(h.events).not.toContain('unmount');
  expect(onDiagnostic).toHaveBeenCalledWith(expect.objectContaining({ event: 'failed', stage: 'cleanup', message: 'Graph diagnostic cleanup failed; Worker termination required' }));
});

it.each(['f32', 'f16'] as const)('passes the explicit BF16 weight conversion to the native context: %s', async bf16WeightType => {
  const h = harness({ pointerBytes: 4, outcome: 'success', channels: 3 });
  const request = requestFixture();
  request.parameters.bf16WeightType = bf16WeightType;
  await runImageGeneration({ core: h.core, helpers: h.helpers, reader: h.reader, request, onProgress: vi.fn(), onLog: vi.fn() });
  const ctx = h.recordPointers.get('sd_ctx_params_t')!;
  expect(h.fields.get(`sd_ctx_params_t:${ctx}:webgpu_bf16_type`)).toBe(bf16WeightType === 'f32' ? 0 : 1);
});

it('requires both the source-bound BF16 claim and native version before mounting files or creating a context', async () => {
  for (const version of [undefined, 0, NaN]) {
    const h = harness({ pointerBytes: 4, outcome: 'success', channels: 3 }), request = requestFixture();
    request.artifact.bf16WeightRetention = true;
    request.parameters.bf16WeightType = 'bf16';
    h.api.sd_browser_bf16_retention_version = version === undefined ? undefined : vi.fn(async () => version);
    await expect(runImageGeneration({ ...h, request, onProgress: vi.fn(), onLog: vi.fn() })).rejects.toThrow('BF16 weight retention');
    expect(h.helpers.mountReadOnlyFile).not.toHaveBeenCalled();
    expect(h.api.sd_ctx_params_init).not.toHaveBeenCalled();
    expect(h.api.new_sd_ctx).not.toHaveBeenCalled();
    expect(h.api.generate_image).not.toHaveBeenCalled();
    expect(request.parameters.bf16WeightType).toBe('bf16');
  }
  const h = harness({ pointerBytes: 4, outcome: 'success', channels: 3 }), request = requestFixture();
  request.parameters.bf16WeightType = 'bf16';
  h.api.sd_browser_bf16_retention_version = vi.fn(async () => 1);
  await expect(runImageGeneration({ ...h, request, onProgress: vi.fn(), onLog: vi.fn() })).rejects.toThrow('does not support retaining BF16 weights');
  expect(h.helpers.mountReadOnlyFile).not.toHaveBeenCalled();
  expect(h.api.sd_browser_bf16_retention_version).not.toHaveBeenCalled();
  expect(h.api.new_sd_ctx).not.toHaveBeenCalled();
});

it('rejects a false advertised retention contract even when F32 was selected', async () => {
  const h = harness({ pointerBytes: 4, outcome: 'success', channels: 3 }), request = requestFixture();
  request.artifact.bf16WeightRetention = true;
  h.api.sd_browser_bf16_retention_version = vi.fn(async () => 0);
  await expect(runImageGeneration({ ...h, request, onProgress: vi.fn(), onLog: vi.fn() })).rejects.toThrow('advertised BF16 weight retention contract');
  expect(h.api.new_sd_ctx).not.toHaveBeenCalled();
});

it.each([new TypeError('Missing native export'), new WebAssembly.RuntimeError('Native version trap')])('retires an uncertain native version call without native cleanup: %s', async failure => {
  const h = harness({ pointerBytes: 4, outcome: 'success', channels: 3 }), request = requestFixture();
  request.artifact.bf16WeightRetention = true;
  request.parameters.bf16WeightType = 'bf16';
  request.debug = 'on';
  h.api.sd_browser_bf16_retention_version = vi.fn(async () => {
    throw failure;
  });
  const onDiagnostic = vi.fn();
  await expect(runImageGeneration({ ...h, request, onProgress: vi.fn(), onLog: vi.fn(), onDiagnostic })).rejects.toThrow('could not verify its native BF16 weight retention contract');
  expect(h.helpers.mountReadOnlyFile).not.toHaveBeenCalled();
  expect(h.api.sd_ctx_params_init).not.toHaveBeenCalled();
  expect(h.api.new_sd_ctx).not.toHaveBeenCalled();
  expect(h.api.sd_set_graph_diagnostics).toHaveBeenCalledExactlyOnceWith(1);
  expect(h.api.sd_set_preview_callback).not.toHaveBeenCalled();
  expect(h.core.module._sd_set_preview_callback).not.toHaveBeenCalled();
  expect(h.api.free_sd_ctx).not.toHaveBeenCalled();
  expect(h.core.free).not.toHaveBeenCalled();
  expect(h.events).not.toContain('unmount');
  expect(onDiagnostic).toHaveBeenCalledWith(expect.objectContaining({ event: 'failed', fields: expect.objectContaining({ nativeCall: 'sd_browser_bf16_retention_version', workerTerminationRequired: true }) }));
});

it.each(['f32', 'f16', 'bf16'] as const)('preserves the explicit %s type with a verified retention runtime', async bf16WeightType => {
  const h = harness({ pointerBytes: 4, outcome: 'success', channels: 3 }), request = requestFixture();
  request.artifact.bf16WeightRetention = true;
  request.parameters.bf16WeightType = bf16WeightType;
  h.api.sd_browser_bf16_retention_version = vi.fn(async () => 1);
  await runImageGeneration({ ...h, request, onProgress: vi.fn(), onLog: vi.fn() });
  const params = h.recordPointers.get('sd_ctx_params_t')!;
  expect(h.fields.get(`sd_ctx_params_t:${params}:webgpu_bf16_type`)).toBe({ f32: 0, f16: 1, bf16: 30 }[bf16WeightType]);
  expect(h.api.sd_browser_bf16_retention_version).toHaveBeenCalledOnce();
  expect(h.api.new_sd_ctx).toHaveBeenCalledOnce();
});

it.each([4, 8] as const)('keeps LoRA sources mounted while changing strengths and clearing adapters with %i-byte pointers', async pointerBytes => {
  const h = harness({ pointerBytes, outcome: 'success', channels: 3 });
  const request = requestFixture();
  request.loras = [
    { file: request.models[0]!.file, relativePath: 'same.gguf', strength: 1 },
    { file: request.models[0]!.file, relativePath: 'same.gguf', strength: -0.5 },
  ];
  const session = createImageGenerationSession({ core: h.core, helpers: h.helpers, reader: h.reader });
  const onDiagnostic = vi.fn();
  const run = () => session.generate({ run: { request, onProgress: vi.fn(), onLog: vi.fn(), onDiagnostic } });
  await run();
  const image = h.recordPointers.get('sd_img_gen_params_t')!;
  const records = BigInt(h.fields.get(`sd_img_gen_params_t:${image}:loras`)!);
  expect(h.fields.get(`sd_img_gen_params_t:${image}:lora_count`)).toBe(2);
  for (const [index, strength] of [1, -0.5].entries()) {
    const pointer = records + BigInt(index * h.core.recordSize('sd_lora_t'));
    expect(h.fields.get(`sd_lora_t:${pointer}:multiplier`)).toBe(strength);
    expect(h.fields.get(`sd_lora_t:${pointer}:is_high_noise`)).toBe(0);
    expect(h.strings.get(BigInt(h.fields.get(`sd_lora_t:${pointer}:path`)!))).toBe(`/models/lora-${index}/same.gguf`);
  }
  request.loras[0]!.strength = 0.25;
  request.loras[1]!.strength = 0;
  await run();
  const next = h.recordPointers.get('sd_img_gen_params_t')!;
  const nextRecords = BigInt(h.fields.get(`sd_img_gen_params_t:${next}:loras`)!);
  expect(h.fields.get(`sd_img_gen_params_t:${next}:lora_count`)).toBe(1);
  expect(h.fields.get(`sd_lora_t:${nextRecords}:multiplier`)).toBe(0.25);
  request.loras[0]!.strength = 0;
  await run();
  const cleared = h.recordPointers.get('sd_img_gen_params_t')!;
  expect(h.fields.get(`sd_img_gen_params_t:${cleared}:loras`)).toBe(0n);
  expect(h.fields.get(`sd_img_gen_params_t:${cleared}:lora_count`)).toBe(0);
  expect(h.api.new_sd_ctx).toHaveBeenCalledOnce();
  expect(h.helpers.mountReadOnlyFile).toHaveBeenCalledTimes(3);
  expect(h.events).not.toContain('unmount');
  expect(onDiagnostic).toHaveBeenCalledWith(expect.objectContaining({ fields: expect.objectContaining({ metric: 'lora-request', strength: 0 }) }));
  await session.close();
  expect(h.events.indexOf('free-context')).toBeLessThan(h.events.indexOf('unmount'));
  expect(h.events.filter(event => event === 'unmount')).toHaveLength(3);
});

it('never inspects or mounts disabled unreadable adapters but still checks an enabled zero-strength adapter', async () => {
  const unavailable = new File([new Uint8Array(24)], 'unavailable.gguf');
  const read = vi.spyOn(unavailable, 'slice').mockImplementation(() => {
    throw new DOMException('Permission was revoked', 'NotReadableError');
  });
  const request = requestFixture();
  const selections = [
    { file: request.models[0]!.file, relativePath: 'first.gguf', strength: 0.5, enabled: true },
    { file: unavailable, strength: -0.75, enabled: false },
    { file: request.models[0]!.file, relativePath: 'last.gguf', strength: 1, enabled: true },
  ];
  const h = harness({ pointerBytes: 8, outcome: 'success', channels: 3 });
  request.loras = imageLoraRequests({ selections });
  await runImageGeneration({ core: h.core, helpers: h.helpers, reader: h.reader, request, onProgress: vi.fn(), onLog: vi.fn() });
  expect(read).not.toHaveBeenCalled();
  expect(h.events.filter(event => event.startsWith('mount:'))).toEqual([
    '/models/model/model.gguf', '/models/lora-0/first.gguf', '/models/lora-1/last.gguf',
  ].map(path => 'mount:' + path));
  selections[1]!.enabled = true;
  selections[1]!.strength = 0;
  request.loras = imageLoraRequests({ selections });
  const retry = harness({ pointerBytes: 8, outcome: 'success', channels: 3 });
  await expect(runImageGeneration({ core: retry.core, helpers: retry.helpers, reader: retry.reader, request, onProgress: vi.fn(), onLog: vi.fn() })).rejects.toThrow('Permission was revoked');
  expect(read).toHaveBeenCalled();
  expect(retry.api.new_sd_ctx).not.toHaveBeenCalled();
});

it('rejects an older artifact before mounting weights rather than ignoring BF16 conversion', async () => {
  const h = harness({ pointerBytes: 4, outcome: 'success', channels: 3 });
  const original = h.core.fieldAddress;
  vi.mocked(h.core.fieldAddress).mockImplementation((name, pointer, field) => {
    if (field === 'webgpu_bf16_type') {
      throw new TypeError('Unknown field');
    }
    return original(name, pointer, field);
  });
  await expect(runImageGeneration({ core: h.core, helpers: h.helpers, reader: h.reader, request: requestFixture(), onProgress: vi.fn(), onLog: vi.fn() })).rejects.toThrow('Update the image runtime');
  expect(h.helpers.mountReadOnlyFile).not.toHaveBeenCalled();
  expect(h.api.new_sd_ctx).not.toHaveBeenCalled();
  expect(h.api.generate_image).not.toHaveBeenCalled();
});

it.each([4, 8] as const)('uses public records and caller policy with %i-byte pointers; releases all native resources before files', async pointerBytes => {
  const h = harness({ pointerBytes, outcome: 'success', channels: 3 });
  const request = requestFixture();
  request.parameters.seed = '9223372036854775807';
  request.parameters.sampler = 'heun';
  request.parameters.scheduler = 'karras';
  request.parameters.vaeTiling = false;
  request.parameters.modelArguments = 'qwen_image_2_1_prefix_cache=false';
  const onProgress = vi.fn(), onLog = vi.fn();
  const output = await runImageGeneration({ ...h, request, onProgress, onLog });
  expect(output.pixels.subarray(0, 4)).toEqual(new Uint8ClampedArray([71, 71, 71, 255]));
  expect(output.width).toBe(256);
  expect(output.modelVersion).toBe('Z-Image');
  const ctx = h.recordPointers.get('sd_ctx_params_t')!, image = h.recordPointers.get('sd_img_gen_params_t')!;
  expect(h.fields.get(`sd_img_gen_params_t:${image}:seed`)).toBe(9223372036854775807n);
  const modelPath = h.fields.get(`sd_ctx_params_t:${ctx}:model_path`);
  expect(h.strings.get(BigInt(modelPath!))).toBe('/models/model/model.gguf');
  expect(h.fields.get(`sd_ctx_params_t:${ctx}:enable_mmap`)).toBe(0);
  expect(h.fields.get(`sd_ctx_params_t:${ctx}:disable_prefetch`)).toBe(0);
  expect(h.strings.get(BigInt(h.fields.get(`sd_ctx_params_t:${ctx}:backend`)!))).toBe('WebGPU');
  expect(h.strings.get(BigInt(h.fields.get(`sd_ctx_params_t:${ctx}:params_backend`)!))).toBe('WebGPU');
  expect(h.fields.get(`sd_ctx_params_t:${ctx}:eager_load`)).toBe(1);
  expect(h.fields.get(`sd_ctx_params_t:${ctx}:auto_fit`)).toBe(0);
  expect(h.fields.get(`sd_ctx_params_t:${ctx}:max_vram`)).toBe(0n);
  expect(h.api.str_to_sample_method).toHaveBeenCalledTimes(1);
  expect(h.api.sd_get_default_sample_method).not.toHaveBeenCalled();
  expect(onProgress).toHaveBeenCalledWith({ event: { phase: 'sampling', step: 1, steps: 20 } });
  expect(h.events.indexOf('free-result')).toBeLessThan(h.events.indexOf('free-context'));
  expect(h.events.indexOf('free-context')).toBeLessThan(h.events.indexOf('unmount'));
  expect(h.events.indexOf('clear-log')).toBeLessThan(h.events.indexOf('remove-function'));
  expect(h.core.module.removeFunction).toHaveBeenCalledTimes(4);
});

it('uses upstream defaults and safely handles notification exceptions', async () => {
  const h = harness({ pointerBytes: 4, outcome: 'success', channels: 4 });
  const result = await runImageGeneration({
    ...h,
    request: requestFixture(),
    onProgress: () => {
      throw new Error('listener');
    },
    onLog: () => {
      throw new Error('listener');
    },
  });
  expect(result.pixels[3]).toBe(71);
  expect(h.api.sd_get_default_sample_method).toHaveBeenCalledOnce();
  expect(h.api.sd_get_default_scheduler).toHaveBeenCalledWith(200000n, 2);
});

it.each(['load-failure', 'generation-failure'] as const)('releases the context and mounts after %s', async outcome => {
  const h = harness({ pointerBytes: 4, outcome, channels: 3 });
  await expect(runImageGeneration({ ...h, request: requestFixture(), onProgress: vi.fn(), onLog: vi.fn() })).rejects.toThrow();
  expect(h.events).toContain('unmount');
  expect(h.events).toContain('clear-log');
  expect(h.api.free_sd_ctx).toHaveBeenCalledTimes(outcome === 'load-failure' ? 0 : 1);
  expect(h.api.free_sd_image_generation_result).not.toHaveBeenCalled();
});

it.each(([4, 8] as const).flatMap(pointerBytes => [0, 2, 65].map(count => ({ pointerBytes, count }))))('frees an owned result after rejecting count=$count with $pointerBytes-byte pointers', async ({ pointerBytes, count }) => {
  const h = harness({ pointerBytes, outcome: 'success', channels: 3 });
  const original = vi.mocked(h.api.generate_image).getMockImplementation()!;
  vi.mocked(h.api.generate_image).mockImplementationOnce(async (...args) => {
    const generated = await original(...args);
    h.fields.set('sd_image_generation_result_t:290000:count', count);
    return generated;
  });
  await expect(runImageGeneration({ ...h, request: requestFixture(), onProgress: vi.fn(), onLog: vi.fn() })).rejects.toThrow('one complete image');
  expect(h.api.free_sd_image_generation_result).toHaveBeenCalledExactlyOnceWith(290000n);
  expect(h.core.free).not.toHaveBeenCalledWith(290000n);
});

it.each(['failed-status', 'missing-items'] as const)('frees an owned result when native generation returns %s', async condition => {
  const h = harness({ pointerBytes: 8, outcome: 'success', channels: 3 });
  const original = vi.mocked(h.api.generate_image).getMockImplementation()!;
  vi.mocked(h.api.generate_image).mockImplementationOnce(async (...args) => {
    const generated = await original(...args);
    if (condition === 'missing-items') {
      h.fields.set('sd_image_generation_result_t:290000:items', 0n);
    }
    return condition === 'failed-status' ? 0 : generated;
  });
  await expect(runImageGeneration({ ...h, request: requestFixture(), onProgress: vi.fn(), onLog: vi.fn() })).rejects.toThrow('one complete image');
  expect(h.api.free_sd_image_generation_result).toHaveBeenCalledExactlyOnceWith(290000n);
  expect(h.core.free).not.toHaveBeenCalledWith(290000n);
});

it.each([4, 8] as const)('frees an owned result when cancellation arrives before its safe return with %i-byte pointers', async pointerBytes => {
  const h = harness({ pointerBytes, outcome: 'success', channels: 3 });
  const request = requestFixture();
  request.runId = 5;
  const session = createImageGenerationSession(h);
  const original = vi.mocked(h.api.generate_image).getMockImplementation()!;
  vi.mocked(h.api.generate_image).mockImplementationOnce(async (...args) => {
    const generated = await original(...args);
    expect(session.cancel({ control: { type: 'naidan-image-cancel-v1', runId: 5 } })).toBe(true);
    return generated;
  });
  await expect(session.generate({ run: { request, onProgress: vi.fn(), onLog: vi.fn() } })).resolves.toEqual({ cancelled: true, modelResident: true });
  expect(h.api.free_sd_image_generation_result).toHaveBeenCalledExactlyOnceWith(290000n);
  expect(h.api.free_sd_ctx).not.toHaveBeenCalled();
  await session.close();
});

it.each([
  { modelVersion: 'Z-Image', requested: 32, policy: 'bounded', pixels: 256 },
  { modelVersion: 'Anima', requested: 32, policy: 'bounded', pixels: 256 },
  { modelVersion: 'Krea2', requested: 32, policy: 'bounded', pixels: 256 },
  { modelVersion: 'SDXL', requested: 32, policy: 'bounded', pixels: 256 },
  { modelVersion: 'Qwen Image 2.1', requested: 32, policy: 'bounded', pixels: 256 },
  { modelVersion: 'Qwen Image 2.1', requested: 64, policy: 'native', pixels: 1024 },
  { modelVersion: 'MiniMax-H3-Image', requested: 16, policy: 'bounded', pixels: 256 },
  { modelVersion: 'Flux.2 klein', requested: 32, policy: 'bounded', pixels: 512 },
  { modelVersion: 'Ernie Image', requested: 32, policy: 'bounded', pixels: 512 },
] as const)('converts the persisted latent tile for $modelVersion into native image pixels', async ({ modelVersion, requested, policy, pixels }) => {
  const h = harness({ pointerBytes: 8, outcome: 'success', channels: 3 });
  h.strings.set(1n, modelVersion);
  vi.mocked(h.api.sd_get_model_version_name).mockResolvedValue(modelNameAddress);
  const request = requestFixture();
  request.parameters.vaeTileSize = requested;
  request.parameters.qwenVaePolicy = policy;
  await runImageGeneration({ ...h, request, onProgress: vi.fn(), onLog: vi.fn() });
  const params = h.recordPointers.get('sd_img_gen_params_t')!;
  const tile = h.core.fieldAddress('sd_img_gen_params_t', params, 'vae_tiling_params');
  expect(h.fields.get(`sd_tiling_params_t:${tile}:tile_size_w`)).toBe(pixels);
  expect(h.fields.get(`sd_tiling_params_t:${tile}:tile_size_h`)).toBe(pixels);
  expect(request.parameters.vaeTileSize).toBe(requested);
  expect(h.fields.has(`sd_tiling_params_t:${tile}:tile_size_x`)).toBe(false);
});

it.each([true, false])('passes flashAttention=%s as an explicit native mode and preserves disabled direct convolution', async flashAttention => {
  const h = harness({ pointerBytes: 8, outcome: 'success', channels: 3 });
  const request = requestFixture();
  request.parameters.flashAttention = flashAttention;
  await runImageGeneration({ ...h, request, onProgress: vi.fn(), onLog: vi.fn() });
  const context = h.recordPointers.get('sd_ctx_params_t')!;
  expect(h.strings.get(BigInt(h.fields.get(`sd_ctx_params_t:${context}:flash_attn_mode`)!))).toBe(flashAttention ? 'on' : 'off');
  expect(h.strings.get(BigInt(h.fields.get(`sd_ctx_params_t:${context}:conv_direct_mode`)!))).toBe('off');
  expect(h.fields.get(`sd_ctx_params_t:${context}:batched_cfg`)).toBe(0);
});

it('requires an explicit supported VAE tile scale only when tiling is enabled', () => {
  expect(nativeVaeTile({ modelVersion: 'Unknown', requested: 32, policy: 'bounded', enabled: false })).toBe(0);
  expect(() => nativeVaeTile({ modelVersion: 'Unknown', requested: 32, policy: 'bounded', enabled: true })).toThrow('tile scale');
});

it.each(['auto', 'cpu', 'hybrid', 'disk', 'runtime'] as const)('rejects the required H3 BF16/F32 embedding before native context creation with %s weight residency', async weightResidency => {
  const h = harness({ pointerBytes: 4, outcome: 'success', channels: 3 });
  const diffusion = ggufFixture({ name: 'image.gguf', tensors: minimaxH3ImageTensors, metadata: {}, extraBytes: 0 });
  const lm = ggufFixture({ name: 'text.gguf', tensors: minimaxH3PrunedTextTensors, metadata: {}, extraBytes: 0 });
  const request = requestFixture();
  request.models = [{ slot: 'lm', file: lm.file }, { slot: 'diffusion', file: diffusion.file }];
  request.weightResidency = weightResidency;
  const helpers = { mountReadOnlyFile: vi.fn((_core, path) => ({ path, remove: vi.fn() })) } satisfies Pick<HostHelpers, 'mountReadOnlyFile'>;
  await expect(runImageGeneration({ ...h, helpers, reader: fixtureReader, request, onProgress: vi.fn(), onLog: vi.fn() })).rejects.toThrow('require at least 4667473920 bytes together, exceeding the Wasm memory cap of 4294967296 bytes');
  expect(h.api.sd_ctx_params_init).not.toHaveBeenCalled();
  expect(h.api.new_sd_ctx).not.toHaveBeenCalled();
  expect(h.api.generate_image).not.toHaveBeenCalled();
  expect(request.parameters.bf16WeightType).toBe('f32');
  expect(request.artifact.profile).toBe('webgpu-wasm32-asyncify');
  expect(request.weightResidency).toBe(weightResidency);
  expect(diffusion.reads.every(read => read.length <= 16 * 1024 * 1024)).toBe(true);
  expect(lm.reads.every(read => read.length <= 16 * 1024 * 1024)).toBe(true);
});

it.each(['f32', 'f16', 'bf16'] as const)('delegates the actual H3 embedding read path to the versioned %s runtime without a legacy staging false positive', async precision => {
  for (const weightResidency of ['auto', 'cpu', 'hybrid', 'disk', 'runtime'] as const) {
    const h = harness({ pointerBytes: 4, outcome: 'success', channels: 3 }), request = requestFixture();
    request.artifact.bf16WeightRetention = true;
    request.parameters.bf16WeightType = precision;
    request.weightResidency = weightResidency;
    h.api.sd_browser_bf16_retention_version = vi.fn(async () => 1);
    const diffusion = ggufFixture({ name: 'image.gguf', tensors: minimaxH3ImageTensors, metadata: {}, extraBytes: 0 });
    const lm = ggufFixture({ name: 'text.gguf', tensors: minimaxH3PrunedTextTensors, metadata: {}, extraBytes: 0 });
    request.models = [{ slot: 'diffusion', file: diffusion.file }, { slot: 'lm', file: lm.file }];
    const helpers = { mountReadOnlyFile: vi.fn((_core, path) => ({ path, remove: vi.fn() })) } satisfies Pick<HostHelpers, 'mountReadOnlyFile'>;
    await runImageGeneration({ ...h, helpers, reader: fixtureReader, request, onProgress: vi.fn(), onLog: vi.fn() });
    expect(h.api.new_sd_ctx).toHaveBeenCalledOnce();
    const params = h.recordPointers.get('sd_ctx_params_t')!;
    expect(h.fields.get(`sd_ctx_params_t:${params}:webgpu_bf16_type`)).toBe({ f32: 0, f16: 1, bf16: 30 }[precision]);
    expect(request.parameters.bf16WeightType).toBe(precision);
    expect(request.artifact.profile).toBe('webgpu-wasm32-asyncify');
    expect(request.weightResidency).toBe(weightResidency);
  }
});

it.each([
  { profile: 'webgpu-wasm32-asyncify', precision: 'f16', pointerBytes: 4 },
  { profile: 'webgpu-wasm64-jspi', precision: 'f32', pointerBytes: 8 },
] as const)('preserves the explicitly selected H3 $profile / $precision configuration when the per-tensor bound fits', async ({ profile, precision, pointerBytes }) => {
  const h = harness({ pointerBytes, outcome: 'success', channels: 3 });
  const diffusion = ggufFixture({ name: 'image.gguf', tensors: minimaxH3ImageTensors, metadata: {}, extraBytes: 0 });
  const lm = ggufFixture({ name: 'text.gguf', tensors: minimaxH3PrunedTextTensors, metadata: {}, extraBytes: 0 });
  const request = requestFixture();
  request.models = [{ slot: 'diffusion', file: diffusion.file }, { slot: 'lm', file: lm.file }];
  request.artifact.profile = profile;
  request.parameters.bf16WeightType = precision;
  const helpers = { mountReadOnlyFile: vi.fn((_core, path) => ({ path, remove: vi.fn() })) } satisfies Pick<HostHelpers, 'mountReadOnlyFile'>;
  await runImageGeneration({ ...h, helpers, reader: fixtureReader, request, onProgress: vi.fn(), onLog: vi.fn() });
  expect(h.api.new_sd_ctx).toHaveBeenCalledOnce();
  const params = h.recordPointers.get('sd_ctx_params_t')!;
  expect(h.fields.get(`sd_ctx_params_t:${params}:webgpu_bf16_type`)).toBe(precision === 'f32' ? 0 : 1);
  expect(request.parameters.bf16WeightType).toBe(precision);
  expect(request.artifact.profile).toBe(profile);
});

it.each(['other-primary', 'unused-bf16', 'other-slot'] as const)('avoids a BF16 size false positive for %s', async composition => {
  const h = harness({ pointerBytes: 4, outcome: 'success', channels: 3 });
  const diffusion = ggufFixture({ name: 'image.gguf', tensors: composition === 'other-primary' ? zImageTensors : minimaxH3ImageTensors, metadata: {}, extraBytes: 0 });
  const lm = ggufFixture({ name: 'text.gguf', tensors: composition === 'unused-bf16' ? [{ name: 'unused.weight', shape: [2 ** 30], dtype: 'BF16' }] : minimaxH3PrunedTextTensors, metadata: {}, extraBytes: 0 });
  const request = requestFixture();
  request.models = [{ slot: 'diffusion', file: diffusion.file }, { slot: composition === 'other-slot' ? 't5' : 'lm', file: lm.file }];
  const helpers = { mountReadOnlyFile: vi.fn((_core, path) => ({ path, remove: vi.fn() })) } satisfies Pick<HostHelpers, 'mountReadOnlyFile'>;
  await runImageGeneration({ ...h, helpers, reader: fixtureReader, request, onProgress: vi.fn(), onLog: vi.fn() });
  expect(h.api.new_sd_ctx).toHaveBeenCalledOnce();
});

it('rejects excessive H3 references before decoding or allocating per-image native inputs', async () => {
  const h = harness({ pointerBytes: 8, outcome: 'success', channels: 3 });
  h.strings.set(1n, 'MiniMax-H3-Image');
  vi.mocked(h.api.sd_get_model_version_name).mockResolvedValue(modelNameAddress);
  const request = requestFixture();
  request.imageInputs.referenceImages = Array.from({ length: 17 }, () => new File(['pixels'], 'input.png', { type: 'image/png' }));
  await expect(runImageGeneration({ ...h, request, onProgress: vi.fn(), onLog: vi.fn() })).rejects.toThrow('16');
  expect(h.api.sd_img_gen_params_init).not.toHaveBeenCalled();
  expect(h.api.generate_image).not.toHaveBeenCalled();
});

it('validates borrowed structured progress and ignores legacy tile counters or another sampling pass', async () => {
  const h = harness({ pointerBytes: 8, outcome: 'success', channels: 3 });
  h.nativeOptions.samplingProgress = false;
  const request = requestFixture();
  request.parameters.steps = 6;
  const onPerformance = vi.fn();
  const original = vi.mocked(h.api.generate_image).getMockImplementation()!;
  vi.mocked(h.api.generate_image).mockImplementationOnce(async (...args) => {
    const generated = await original(...args);
    for (const event of [
      { stage: 'sampling', unit: 'steps', completed: -1n, total: 6n, samplePass: 1 },
      { stage: 'sampling', unit: 'steps', completed: 0n, total: 1n << 60n, samplePass: 1 },
      { stage: 'sampling', unit: 'steps', completed: 0n, total: 0n, samplePass: 1 },
      { stage: 'sampling', unit: 'steps', completed: 1n, total: 6n, samplePass: 1 },
      { stage: 'sampling', unit: 'tiles', completed: 0n, total: 6n, samplePass: 1 },
      { stage: 'conditioning', unit: 'steps', completed: 0n, total: 6n, samplePass: 1 },
      { stage: 'sampling', unit: 'steps', completed: 0n, total: 6n, samplePass: 0 },
    ]) {
      h.generationProgress(event);
    }
    h.callbacks.get(h.registrations.progress)?.(0, 6, 0.1, 0n);
    h.callbacks.get(h.registrations.progress)?.(1, 6, 0.1, 0n);
    expect(onPerformance.mock.calls.filter(([event]) => event.signal.kind === 'sampling-progress')).toEqual([]);
    h.samplingProgress({ step: 0, steps: 6 });
    h.generationProgress({ stage: 'sampling', unit: 'steps', completed: 1n, total: 5n, samplePass: 1 });
    h.generationProgress({ stage: 'sampling', unit: 'steps', completed: 1n, total: 6n, samplePass: 2 });
    h.samplingProgress({ step: 1, steps: 6 });
    return generated;
  });
  await runImageGeneration({ ...h, request, onProgress: vi.fn(), onLog: vi.fn(), onPerformance });
  expect(onPerformance.mock.calls.filter(([event]) => event.signal.kind === 'sampling-progress').map(([event]) => event.signal)).toEqual([
    { kind: 'sampling-progress', step: 0, steps: 6 }, { kind: 'sampling-progress', step: 1, steps: 6 },
  ]);
  expect(h.api.sd_set_generation_progress_callback).toHaveBeenNthCalledWith(1, 200000n, 13n, 0n);
  expect(h.api.sd_set_generation_progress_callback).toHaveBeenLastCalledWith(200000n, 0n, 0n);
});

it('does not mount or initialize a native model when the selected file header is invalid', async () => {
  const h = harness({ pointerBytes: 4, outcome: 'success', channels: 3 });
  h.reader.readAsArrayBuffer.mockImplementation(blob => new ArrayBuffer(blob.size));
  await expect(runImageGeneration({ ...h, request: requestFixture(), onProgress: vi.fn(), onLog: vi.fn() })).rejects.toThrow('Unrecognized weight format');
  expect(h.helpers.mountReadOnlyFile).not.toHaveBeenCalled();
  expect(h.api.new_sd_ctx).not.toHaveBeenCalled();
});

it('keeps auto residency on WebGPU for a large original file without a model-size threshold', async () => {
  const h = harness({ pointerBytes: 4, outcome: 'success', channels: 3 });
  const request = requestFixture();
  request.models[0]!.file = ggufFixture({ name: 'model.gguf', tensors: [], metadata: {}, extraBytes: 13 * 1024 ** 3 }).file;
  h.reader.readAsArrayBuffer.mockImplementation(fixtureReader.readAsArrayBuffer);
  vi.mocked(h.helpers.mountReadOnlyFile).mockImplementation((_core, path, source) => {
    expect(source.size).toBeGreaterThan(13 * 1024 ** 3);
    return { path, remove: vi.fn() };
  });
  await runImageGeneration({ ...h, request, onProgress: vi.fn(), onLog: vi.fn() });
  const ctx = h.recordPointers.get('sd_ctx_params_t')!;
  expect(h.strings.get(BigInt(h.fields.get(`sd_ctx_params_t:${ctx}:params_backend`)!))).toBe('WebGPU');
  expect(h.fields.get(`sd_ctx_params_t:${ctx}:eager_load`)).toBe(1);
  expect(h.fields.get(`sd_ctx_params_t:${ctx}:max_vram`)).toBe(0n);
});

it.each([
  { weightResidency: 'cpu', paramsBackend: 'cpu' },
  { weightResidency: 'hybrid', paramsBackend: 'diffusion=disk,te=cpu,vae=cpu' },
  { weightResidency: 'disk', paramsBackend: 'disk' },
] as const)('preserves explicit $weightResidency placement and an optional managed budget', async ({ weightResidency, paramsBackend }) => {
  const h = harness({ pointerBytes: 8, outcome: 'success', channels: 3 });
  const request = requestFixture();
  request.weightResidency = weightResidency;
  request.gpuBudgetMiB = 3072;
  await runImageGeneration({ ...h, request, onProgress: vi.fn(), onLog: vi.fn() });
  const ctx = h.recordPointers.get('sd_ctx_params_t')!;
  expect(h.strings.get(BigInt(h.fields.get(`sd_ctx_params_t:${ctx}:params_backend`)!))).toBe(paramsBackend);
  expect(h.fields.get(`sd_ctx_params_t:${ctx}:eager_load`)).toBe(0);
  expect(h.strings.get(BigInt(h.fields.get(`sd_ctx_params_t:${ctx}:max_vram`)!))).toBe('3');
});

it.each(['success', 'trap'] as const)('reports final logical and Blob read totals after %s', async outcome => {
  const h = harness({ pointerBytes: 8, outcome, channels: 3 });
  const mount = vi.mocked(h.helpers.mountReadOnlyFile);
  const originalMount = mount.getMockImplementation()!;
  mount.mockImplementation((...args) => {
    const source = args[2];
    for (let offset = 0; offset < 18; offset += 2) {
      source.read(new Uint8Array(2), offset);
    }
    return originalMount(...args);
  });
  const request = requestFixture();
  request.debug = 'on';
  const onDiagnostic = vi.fn();
  const operation = runImageGeneration({ ...h, request, onProgress: vi.fn(), onLog: vi.fn(), onDiagnostic });
  if (outcome === 'trap') {
    await expect(operation).rejects.toThrow('mocked Wasm trap');
  } else {
    await operation;
  }
  expect(onDiagnostic).toHaveBeenCalledWith(expect.objectContaining({
    event: 'file-read',
    fields: expect.objectContaining({
      report: 'final',
      reads: 9,
      bytes: 18,
      blobReads: 1,
      blobBytes: 24,
      cacheHits: 8,
      cacheHitBytes: 16,
      cacheCapacityBytes: 64 * 1024 * 1024,
      cacheRetainedBytes: 24,
    }),
  }));
});

it.each([4, 8] as const)('does not re-enter a trapped native graph with %i-byte pointers', async pointerBytes => {
  const h = harness({ pointerBytes, outcome: 'success', channels: 3 });
  const error = new WebAssembly.RuntimeError('memory access out of bounds');
  error.stack = `\
RuntimeError: memory access out of bounds
    at wasm://wasm/abc:wasm-function[6740]:0xae1009`;
  vi.mocked(h.api.generate_image).mockRejectedValueOnce(error);
  const onDiagnostic = vi.fn(), onProgress = vi.fn();
  await expect(runImageGeneration({ ...h, request: requestFixture(), onProgress, onLog: vi.fn(), onDiagnostic })).rejects.toBe(error);
  expect(onDiagnostic).toHaveBeenCalledWith(expect.objectContaining({
    event: 'failed',
    stage: 'generation',
    fields: expect.objectContaining({
      errorType: 'wasm-trap',
      nativeCall: 'generate_image',
      wasmFrames: 'wasm-function[6740]:0xae1009',
      workerTerminationRequired: true,
    }),
  }));
  const failure = onDiagnostic.mock.calls.findIndex(([entry]) => entry.event === 'failed');
  const cleanup = onDiagnostic.mock.calls.findIndex(([entry]) => entry.stage === 'cleanup');
  expect(failure).toBeLessThan(cleanup);
  expect(onDiagnostic.mock.calls[cleanup]?.[0].fields.nativeCleanup).toBe('skipped');
  expect(h.api.generate_image).toHaveBeenCalledOnce();
  expect(h.api.free_sd_ctx).not.toHaveBeenCalled();
  expect(h.api.free_sd_image_generation_result).not.toHaveBeenCalled();
  expect(h.core.free).not.toHaveBeenCalled();
  expect(h.core.module.removeFunction).not.toHaveBeenCalled();
  expect(h.api.sd_set_log_callback).toHaveBeenCalledTimes(1);
  expect(h.api.sd_set_progress_callback).toHaveBeenCalledTimes(1);
  expect(h.api.sd_set_graph_diagnostics).toHaveBeenCalledExactlyOnceWith(0);
  expect(h.events).not.toContain('unmount');
  expect(onProgress).toHaveBeenCalledWith({ event: { phase: 'model', step: 901, steps: 901 } });
  expect(onProgress).not.toHaveBeenCalledWith({ event: { phase: 'sampling', step: 901, steps: 901 } });
  expect(onProgress).toHaveBeenCalledWith({ event: { phase: 'sampling', step: 0, steps: 20 } });
});

it.each(['load', 'generation'] as const)('treats a rejection from %s as uncertain native state, without guessing a different profile', async stage => {
  const h = harness({ pointerBytes: 8, outcome: 'success', channels: 3 });
  const error = new Error('Rejected suspending native call');
  if (stage === 'load') {
    vi.mocked(h.api.new_sd_ctx).mockRejectedValueOnce(error);
  } else {
    vi.mocked(h.api.generate_image).mockRejectedValueOnce(error);
  }
  const onDiagnostic = vi.fn();
  await expect(runImageGeneration({ ...h, request: requestFixture(), onProgress: vi.fn(), onLog: vi.fn(), onDiagnostic })).rejects.toBe(error);
  expect(h.api.new_sd_ctx).toHaveBeenCalledOnce();
  expect(h.api.generate_image).toHaveBeenCalledTimes(stage === 'load' ? 0 : 1);
  expect(h.api.sd_set_graph_diagnostics).toHaveBeenCalledExactlyOnceWith(0);
  expect(h.api.free_sd_ctx).not.toHaveBeenCalled();
  expect(h.core.free).not.toHaveBeenCalled();
  expect(h.events).not.toContain('unmount');
  expect(onDiagnostic).toHaveBeenCalledWith(expect.objectContaining({
    event: 'failed',
    stage: stage === 'load' ? 'model-load' : 'generation',
    fields: expect.objectContaining({
      errorType: 'error',
      workerTerminationRequired: true,
      nativeCall: stage === 'load' ? 'new_sd_ctx' : 'generate_image',
    }),
  }));
});

it('also skips native cleanup if a short native boundary traps', async () => {
  const h = harness({ pointerBytes: 4, outcome: 'success', channels: 3 });
  const error = new WebAssembly.RuntimeError('unreachable');
  vi.mocked(h.api.sd_img_gen_params_init).mockRejectedValueOnce(error);
  await expect(runImageGeneration({ ...h, request: requestFixture(), onProgress: vi.fn(), onLog: vi.fn() })).rejects.toBe(error);
  expect(h.api.free_sd_ctx).not.toHaveBeenCalled();
  expect(h.core.free).not.toHaveBeenCalled();
  expect(h.api.generate_image).not.toHaveBeenCalled();
});

it('does not replace an ordinary generation failure when normal native teardown also fails', async () => {
  const h = harness({ pointerBytes: 4, outcome: 'generation-failure', channels: 3 });
  let freesAtTrap = 0;
  vi.mocked(h.api.free_sd_ctx).mockImplementationOnce(async () => {
    freesAtTrap = vi.mocked(h.core.free).mock.calls.length;
    throw new WebAssembly.RuntimeError('cleanup trap');
  });
  const onDiagnostic = vi.fn();
  await expect(runImageGeneration({ ...h, request: requestFixture(), onProgress: vi.fn(), onLog: vi.fn(), onDiagnostic })).rejects.toThrow('Image generation did not return one complete image');
  expect(h.api.free_sd_image_generation_result).not.toHaveBeenCalled();
  expect(h.api.free_sd_ctx).toHaveBeenCalledOnce();
  expect(vi.mocked(h.core.free).mock.calls.length).toBe(freesAtTrap);
  expect(h.events).not.toContain('unmount');
  expect(onDiagnostic).toHaveBeenCalledWith(expect.objectContaining({ event: 'failed', stage: 'cleanup', fields: expect.objectContaining({ errorType: 'wasm-trap' }) }));
});

it.each([4, 8] as const)('reports VAE tile progress and failures as decoding with %i-byte pointers', async pointerBytes => {
  const h = harness({ pointerBytes, outcome: 'success', channels: 4 });
  const onProgress = vi.fn(), onDiagnostic = vi.fn();
  vi.mocked(h.api.generate_image).mockImplementationOnce(async () => {
    h.samplingProgress({ step: 0, steps: 8 });
    h.samplingProgress({ step: 8, steps: 8 });
    h.strings.set(2n, 'bpe_tokenizer.cpp:245 - split prompt "image.cpp:547 - decoding 1 latents"');
    h.callbacks.get(h.registrations.log)?.(1, 2, 0);
    expect(onProgress).not.toHaveBeenCalledWith({ event: { phase: 'decoding', step: 0, steps: 0 } });
    h.generationProgress({ stage: 'vae_decode', unit: '', completed: 0n, total: 0n, samplePass: 1 });
    h.callbacks.get(h.registrations.progress)?.(0, 1, 0.1, 0);
    throw new WebAssembly.RuntimeError('VAE failure');
  });
  await expect(runImageGeneration({ ...h, request: requestFixture(), onProgress, onLog: vi.fn(), onDiagnostic })).rejects.toThrow('VAE failure');
  expect(onProgress).toHaveBeenCalledWith({ event: { phase: 'sampling', step: 8, steps: 8 } });
  expect(onProgress).toHaveBeenCalledWith({ event: { phase: 'decoding', step: 0, steps: 1 } });
  expect(onDiagnostic).toHaveBeenCalledWith(expect.objectContaining({ event: 'failed', stage: 'decoding' }));
  expect(h.api.free_sd_ctx).not.toHaveBeenCalled();
  expect(h.core.free).not.toHaveBeenCalled();
});

it.each([4, 8] as const)('retains one context and mounts across different prompts with %i-byte pointers, freeing only per-image buffers', async pointerBytes => {
  const h = harness({ pointerBytes, outcome: 'success', channels: 3 });
  const session = createImageGenerationSession(h), request = requestFixture();
  request.sessionId = 'retained';
  const args = { request, onProgress: vi.fn(), onLog: vi.fn(), onDiagnostic: vi.fn() };
  await session.generate({ run: args });
  const ctxRecord = h.recordPointers.get('sd_ctx_params_t')!;
  expect(h.api.free_sd_ctx).not.toHaveBeenCalled();
  expect(h.events).not.toContain('unmount');
  expect(h.core.free).not.toHaveBeenCalledWith(ctxRecord);
  const firstImage = h.recordPointers.get('sd_img_gen_params_t')!;
  expect(h.core.free).toHaveBeenCalledWith(firstImage);
  request.parameters.prompt = 'another image';
  request.parameters.seed = '123';
  request.runId++;
  await session.generate({ run: args });
  expect(h.api.new_sd_ctx).toHaveBeenCalledTimes(1);
  expect(h.helpers.mountReadOnlyFile).toHaveBeenCalledTimes(1);
  expect(h.api.generate_image).toHaveBeenCalledTimes(2);
  expect(h.api.free_sd_image_generation_result).toHaveBeenCalledTimes(2);
  expect(h.core.module.addFunction).toHaveBeenCalledTimes(4);
  expect(args.onDiagnostic).toHaveBeenCalledWith(expect.objectContaining({ fields: { reused: true } }));
  await session.close();
  await session.close();
  expect(h.api.free_sd_ctx).toHaveBeenCalledTimes(1);
  expect(h.core.free).toHaveBeenCalledWith(ctxRecord);
  expect(h.events.filter(event => event === 'unmount')).toHaveLength(1);
});

it('rejects simultaneous generation/cleanup and cannot reuse a poisoned context', async () => {
  const h = harness({ pointerBytes: 8, outcome: 'success', channels: 3 });
  const pending = Promise.withResolvers<GenerationStatus>(), started = Promise.withResolvers<void>();
  vi.mocked(h.api.generate_image).mockImplementationOnce(() => {
    started.resolve();
    return pending.promise;
  });
  const session = createImageGenerationSession(h), args = { request: requestFixture(), onProgress: vi.fn(), onLog: vi.fn() };
  const first = session.generate({ run: args });
  await started.promise;
  await expect(session.generate({ run: args })).rejects.toThrow('busy');
  await expect(session.close()).rejects.toThrow('cleanup during generation');
  const failed = expect(first).rejects.toThrow('native trap');
  pending.reject(new WebAssembly.RuntimeError('native trap'));
  await failed;
  await expect(session.generate({ run: args })).rejects.toThrow('failed');
  await session.close();
  expect(h.api.free_sd_ctx).not.toHaveBeenCalled();
  expect(h.events).not.toContain('unmount');
});

it.each([4, 8] as const)('turns previews ON/OFF during native generation using only the reviewed scalar export (%i-byte pointers)', async pointerBytes => {
  const h = harness({ pointerBytes, outcome: 'success', channels: 3 });
  const request = requestFixture();
  request.runId = 5;
  request.preview.interval = 1;
  const onPreview = vi.fn(), session = createImageGenerationSession(h);
  const original = vi.mocked(h.api.generate_image).getMockImplementation()!;
  vi.mocked(h.api.generate_image).mockImplementationOnce(async (...args) => {
    const result = await original(...args);
    const previewPointer = h.registrations.preview;
    const imagePointer = pointerBytes === 4 ? 0xf0000042n : 0xf000000000000042n;
    const rawImagePointer = pointerBytes === 4 ? Number(BigInt.asIntN(32, imagePointer)) : BigInt.asIntN(64, imagePointer);
    for (const name of ['width', 'height', 'channel', 'data']) {
      h.fields.set(`sd_image_t:${imagePointer}:${name}`, h.fields.get(`sd_image_t:300000:${name}`)!);
    }
    const updates = (revision: number, enabled: boolean) => ({ type: 'naidan-image-preview-control-v1' as const, runId: 5, revision, settings: { ...request.preview, enabled } });
    expect(session.updatePreview({ control: updates(1, true) })).toBe(true);
    h.callbacks.get(previewPointer)?.(1, 1, rawImagePointer, 0, 0n);
    expect(onPreview).toHaveBeenCalledTimes(1);
    expect(session.updatePreview({ control: updates(2, false) })).toBe(true);
    h.callbacks.get(previewPointer)?.(2, 1, 300000n, 0, 0n);
    expect(onPreview).toHaveBeenCalledTimes(1);
    expect(session.updatePreview({ control: updates(3, true) })).toBe(true);
    h.callbacks.get(previewPointer)?.(3, 1, 300000n, 0, 0n);
    h.callbacks.get(previewPointer)?.(-3, 1, 300000n, 0, 0n); // intermediate multistep evaluation is not a new logical step
    expect(onPreview).toHaveBeenCalledTimes(2);
    expect(h.api.sd_set_preview_callback).toHaveBeenCalledTimes(1); // startup only, not generic busy API
    expect(h.core.module._sd_set_preview_callback).toHaveBeenCalledTimes(3);
    return result;
  });
  await session.generate({ run: { request, onProgress: vi.fn(), onLog: vi.fn(), onPreview } });
  expect(onPreview.mock.calls.map(([{ capture }]) => [capture.step, capture.revision])).toEqual([[1, 1], [3, 3]]);
  expect(onPreview.mock.calls[0]![0].capture.image.pixels[0]).toBe(71); // copy survived free_sd_image_generation_result
  await session.close();
});

it('keeps raw preview control disabled after a native trap', async () => {
  const h = harness({ pointerBytes: 8, outcome: 'trap', channels: 3 }), session = createImageGenerationSession(h), request = requestFixture();
  request.runId = 1;
  await expect(session.generate({ run: { request, onProgress: vi.fn(), onLog: vi.fn() } })).rejects.toThrow();
  const writes = h.previewWrites.length;
  expect(session.updatePreview({ control: { type: 'naidan-image-preview-control-v1', runId: 1, revision: 1, settings: { ...request.preview, enabled: true } } })).toBe(false);
  await session.close();
  expect(h.previewWrites).toHaveLength(writes);
});

it.each([
  ['Qwen Image 2.1', 32, 'bounded', true, 16], ['Qwen Image 2.1', 64, 'native', true, 64],
  ['Qwen Image 2.1', 32, 'bounded', false, 32], ['Z-Image', 32, 'bounded', true, 32], ['Unknown', 64, 'bounded', true, 64],
] as const)('bounds VAE working tiles only for the exact native model and explicit policy: %s/%i/%s/%s', (modelVersion, requested, policy, enabled, expected) => {
  expect(effectiveVaeTile({ modelVersion, requested, policy, enabled })).toBe(expected);
});

it('does not automatically rerun intentional white output or change the user prompt, guidance, seed or dimensions', async () => {
  const h = harness({ pointerBytes: 8, outcome: 'success', channels: 4 }), request = requestFixture();
  const original = vi.mocked(h.api.generate_image).getMockImplementation()!;
  vi.mocked(h.api.generate_image).mockImplementationOnce(async (...args) => {
    const result = await original(...args);
    h.core.module.HEAPU8.fill(255, 400000, 400000 + 256 * 256 * 4);
    return result;
  });
  const output = await runImageGeneration({ ...h, request, onProgress: vi.fn(), onLog: vi.fn(), onDiagnostic: vi.fn() });
  expect(output.uniformOutput).toBe(true);
  expect(h.api.generate_image).toHaveBeenCalledTimes(1);
  expect(output.width).toBe(request.parameters.width);
  expect(output.height).toBe(request.parameters.height);
});

it('does not relabel detailed preview VAE tiles as denoising steps', async () => {
  const h = harness({ pointerBytes: 8, outcome: 'success', channels: 3 }), request = requestFixture();
  request.runId = 1;
  request.preview = { ...request.preview, mode: 'vae', enabled: true };
  request.parameters.steps = 8;
  const onProgress = vi.fn(), onPreview = vi.fn();
  const original = vi.mocked(h.api.generate_image).getMockImplementation()!;
  vi.mocked(h.api.generate_image).mockImplementationOnce(async (...args) => {
    const result = await original(...args);
    h.strings.set(2n, 'vae.hpp:347 - VAE decode tile size: 256x256 pixels (16x16 latent)\n');
    h.callbacks.get(h.registrations.log)?.(1, 2, 0);
    h.callbacks.get(h.registrations.progress)?.(0, 9, 0.1, 0);
    h.callbacks.get(h.registrations.progress)?.(9, 9, 0.1, 0);
    h.strings.set(2n, 'vae.hpp:319 - computing vae decode graph completed, taking 1.0s\n');
    h.callbacks.get(h.registrations.log)?.(1, 2, 0);
    h.callbacks.get(h.registrations.preview)?.(1, 1, 300000n, 0, 0n);
    h.samplingProgress({ step: 1, steps: 8 });
    return result;
  });
  await runImageGeneration({ ...h, request, onProgress, onLog: vi.fn(), onPreview });
  expect(onProgress.mock.calls.some(([{ event }]) => event.phase === 'sampling' && event.steps === 9)).toBe(false);
  expect(onProgress).toHaveBeenCalledWith({ event: { phase: 'sampling', step: 1, steps: 8 } });
  expect(onPreview).toHaveBeenCalledTimes(1);
});

it('enables the threshold step before its preview and never copies a pre-threshold frame', async () => {
  const h = harness({ pointerBytes: 8, outcome: 'success', channels: 3 });
  const request = requestFixture();
  request.runId = 1;
  request.parameters.steps = 8;
  request.preview = { ...request.preview, enabled: true, startStep: 4, interval: 2 };
  const onPreview = vi.fn(), onProgress = vi.fn();
  const original = vi.mocked(h.api.generate_image).getMockImplementation()!;
  vi.mocked(h.api.generate_image).mockImplementationOnce(async (...args) => {
    const result = await original(...args);
    const progress = h.callbacks.get(h.registrations.progress)!;
    const preview = h.callbacks.get(h.registrations.preview)!;
    const enabled = () => h.previewWrites.at(-1)?.[3];
    expect(enabled()).toBe(0);
    // Preview occurs before the progress callback for its own denoising step.
    preview(2, 1, 300000n, 0, 0n);
    h.samplingProgress({ step: 2, steps: 8 });
    expect(enabled()).toBe(0);
    // Ignore model/tile progress counters that aren't this sampling schedule.
    progress(900, 901, 0.1, 0n);
    expect(enabled()).toBe(0);
    h.samplingProgress({ step: 3, steps: 8 });
    expect(enabled()).toBe(1);
    preview(4, 1, 300000n, 0, 0n);
    h.samplingProgress({ step: 4, steps: 8 });
    return result;
  });
  await runImageGeneration({ ...h, request, onProgress, onLog: vi.fn(), onPreview });
  expect(onPreview.mock.calls.map(([{ capture }]) => capture.step)).toEqual([4]);
  expect(onPreview.mock.calls[0]![0].capture.image.pixels[0]).toBe(71);
});

it.each([4, 8] as const)('cooperatively cancels native sampling, cleans run memory and reuses weights (%i-byte pointers)', async pointerBytes => {
  const h = harness({ pointerBytes, outcome: 'success', channels: 3 });
  const session = createImageGenerationSession(h), request = requestFixture();
  request.runId = 8;
  request.sessionId = 'one';
  request.debug = 'on';
  const entered = Promise.withResolvers<void>(), native = Promise.withResolvers<GenerationStatus>();
  vi.mocked(h.api.generate_image).mockImplementationOnce(() => {
    entered.resolve();
    return native.promise;
  });
  const task = session.generate({ run: { request, onProgress: vi.fn(), onLog: vi.fn() } });
  await entered.promise;
  expect(session.cancel({ control: { type: 'naidan-image-cancel-v1', runId: 9 } })).toBe(false);
  expect(session.cancel({ control: { type: 'naidan-image-cancel-v1', runId: 8 } })).toBe(true);
  session.cancel({ control: { type: 'naidan-image-cancel-v1', runId: 8 } });
  expect(h.core.module._sd_cancel_generation).toHaveBeenCalledExactlyOnceWith(pointerBytes === 4 ? 200000 : 200000n, 0);
  expect(h.api.free_sd_ctx).not.toHaveBeenCalled();
  expect(h.api.sd_cancel_generation).not.toHaveBeenCalled();
  expect(h.api.sd_set_graph_diagnostics).toHaveBeenCalledExactlyOnceWith(1);
  native.resolve(0);
  expect(await task).toEqual({ cancelled: true, modelResident: true });
  expect(vi.mocked(h.api.sd_set_graph_diagnostics).mock.calls).toEqual([[1], [0]]);
  expect(h.api.sd_cancel_generation).toHaveBeenCalledWith(200000n, 2);
  expect(h.api.free_sd_ctx).not.toHaveBeenCalled();
  const next = await session.generate({ run: { request: { ...request, runId: 9 }, onProgress: vi.fn(), onLog: vi.fn() } });
  expect('pixels' in next).toBe(true);
  expect(h.api.new_sd_ctx).toHaveBeenCalledTimes(1);
  await session.close();
  expect(h.api.free_sd_ctx).toHaveBeenCalledTimes(1);
});

it('handles a queued cancellation before reporting that the context is ready to the worker', async () => {
  const h = harness({ pointerBytes: 8, outcome: 'success', channels: 3 });
  const onModelLoaded = vi.fn();
  const session = createImageGenerationSession({ ...h, onModelLoaded });
  const request = { ...requestFixture(), runId: 1 };
  vi.mocked(h.api.new_sd_ctx).mockImplementationOnce(async () => {
    setTimeout(() => session.cancel({ control: { type: 'naidan-image-cancel-v1', runId: 1 } }), 0);
    return contextAddress;
  });
  await expect(session.generate({ run: { request, onProgress: vi.fn(), onLog: vi.fn() } })).resolves.toMatchObject({ cancelled: true });
  expect(onModelLoaded).not.toHaveBeenCalled();
  expect(h.api.generate_image).not.toHaveBeenCalled();
  await session.close();
  expect(h.api.free_sd_ctx).toHaveBeenCalledOnce();
});

it('waits for initialization to return and leaves context disposition to the owning worker', async () => {
  const h = harness({ pointerBytes: 8, outcome: 'success', channels: 3 });
  const entered = Promise.withResolvers<void>(), load = Promise.withResolvers<ImageContext>();
  vi.mocked(h.api.new_sd_ctx).mockImplementationOnce(() => {
    entered.resolve();
    return load.promise;
  });
  const session = createImageGenerationSession(h), request = requestFixture();
  request.runId = 1;
  request.debug = 'on';
  const task = session.generate({ run: { request, onProgress: vi.fn(), onLog: vi.fn() } });
  await entered.promise;
  session.cancel({ control: { type: 'naidan-image-cancel-v1', runId: 1 } });
  expect(h.core.module._sd_cancel_generation).not.toHaveBeenCalled();
  expect(h.api.sd_set_graph_diagnostics).toHaveBeenCalledExactlyOnceWith(1);
  load.resolve(contextAddress);
  expect(await task).toEqual({ cancelled: true, modelResident: true });
  expect(vi.mocked(h.api.sd_set_graph_diagnostics).mock.calls).toEqual([[1], [0]]);
  expect(h.api.generate_image).not.toHaveBeenCalled();
  await session.generate({ run: { request: { ...request, runId: 2 }, onProgress: vi.fn(), onLog: vi.fn() } });
  expect(h.api.new_sd_ctx).toHaveBeenCalledOnce();
  await session.close();
});

it('does not confuse a trap after a cancel request with successful cancellation', async () => {
  const h = harness({ pointerBytes: 8, outcome: 'success', channels: 3 }), session = createImageGenerationSession(h), request = requestFixture();
  request.runId = 1;
  const entered = Promise.withResolvers<void>(), native = Promise.withResolvers<GenerationStatus>();
  vi.mocked(h.api.generate_image).mockImplementationOnce(() => {
    entered.resolve();
    return native.promise;
  });
  const task = session.generate({ run: { request, onProgress: vi.fn(), onLog: vi.fn() } });
  await entered.promise;
  session.cancel({ control: { type: 'naidan-image-cancel-v1', runId: 1 } });
  native.reject(new WebAssembly.RuntimeError('out of bounds'));
  await expect(task).rejects.toThrow('out of bounds');
  expect(h.api.sd_set_graph_diagnostics).toHaveBeenCalledExactlyOnceWith(0);
  expect(h.api.sd_cancel_generation).not.toHaveBeenCalled();
  expect(h.api.free_sd_image_generation_result).not.toHaveBeenCalled();
  await session.close();
  expect(h.api.free_sd_ctx).not.toHaveBeenCalled();
});

it('emits zero per-run file traffic for a retained generation without re-reading weights for diagnostics', async () => {
  const h = harness({ pointerBytes: 8, outcome: 'success', channels: 3 });
  const session = createImageGenerationSession(h), request = requestFixture();
  request.debug = 'on';
  request.sessionId = 'one';
  vi.mocked(h.api.new_sd_ctx).mockImplementationOnce(async () => {
    const source = vi.mocked(h.helpers.mountReadOnlyFile).mock.calls[0]![2];
    source.read(new Uint8Array(12), 0);
    return contextAddress;
  });
  const onDiagnostic = vi.fn(), options = { request, onDiagnostic, onProgress: vi.fn(), onLog: vi.fn() };
  await session.generate({ run: options });
  const read = onDiagnostic.mock.calls.map(([event]) => event.fields).find(fields => fields.metric === 'file-read-run');
  expect(read).toMatchObject({ reads: 1, bytes: 12, blobReads: 1 });
  onDiagnostic.mockClear();
  await session.generate({ run: { ...options, request: { ...request, runId: request.runId + 1 } } });
  const second = onDiagnostic.mock.calls.map(([event]) => event.fields).find(fields => fields.metric === 'file-read-run');
  expect(second).toMatchObject({ reads: 0, bytes: 0, blobReads: 0, blobBytes: 0, cacheHits: 0, readMs: 0 });
  expect(h.api.new_sd_ctx).toHaveBeenCalledOnce();
  await session.close();
});

it.each([4, 8] as const)('keeps image pixels until native return, updates and clears per-run inputs with %i-byte pointers', async pointerBytes => {
  const h = harness({ pointerBytes, outcome: 'success', channels: 3 });
  const bitmap = { width: 2, height: 1, close: vi.fn() };
  let value = 9;
  vi.stubGlobal('createImageBitmap', vi.fn(async () => bitmap));
  vi.stubGlobal('OffscreenCanvas', class {
    getContext() {
      return {
        fillStyle: '',
        fillRect() {},
        drawImage() {},
        getImageData() {
          return { data: new Uint8ClampedArray([value, 2, 3, 255, 4, 5, 6, 255]) };
        },
      };
    }
  });
  const session = createImageGenerationSession({ core: h.core, helpers: h.helpers, reader: h.reader });
  const request = requestFixture();
  const first = new File(['one'], 'same.png', { type: 'image/png' }), second = new File(['two'], 'same.png', { type: 'image/png' });
  request.imageInputs = { initImage: first, strength: 0.4, referenceImages: [first] };
  const original = h.api.generate_image;
  const observed: number[] = [];
  h.api.generate_image = vi.fn<NativeApi['generate_image']>(async (ctx, params, resultOut) => {
    const records = h.fields.get(`sd_img_gen_params_t:${params}:ref_images`);
    if (records !== undefined) {
      const data = BigInt(h.fields.get(`sd_image_t:${records}:data`)!);
      expect(h.core.free).not.toHaveBeenCalledWith(data);
      observed.push(h.core.bytes(data, 1)[0]!);
    } else {
      observed.push(-1);
    }
    return original(ctx, params, resultOut);
  });
  using _cleanupResource = {
    [Symbol.dispose]() {
      vi.unstubAllGlobals();
    },
  };
  await session.generate({ run: { request, onProgress: vi.fn(), onLog: vi.fn() } });
  value = 8;
  request.imageInputs = { initImage: undefined, strength: 0.4, referenceImages: [second] };
  await session.generate({ run: { request, onProgress: vi.fn(), onLog: vi.fn() } });
  request.imageInputs.referenceImages = [];
  await session.generate({ run: { request, onProgress: vi.fn(), onLog: vi.fn() } });
  expect(observed).toEqual([9, 8, -1]);
  expect(h.api.new_sd_ctx).toHaveBeenCalledOnce();
  expect(bitmap.close).toHaveBeenCalledTimes(3);
  await session.close();
});

it.each(([4, 8] as const).flatMap(pointerBytes => (['decode', 'allocation', 'cancel'] as const).map(outcome => ({ pointerBytes, outcome }))))('releases partially prepared input images after a late $outcome with $pointerBytes-byte pointers', async ({ pointerBytes, outcome }) => {
  const h = harness({ pointerBytes, outcome: 'success', channels: 3 });
  const bitmaps = Array.from({ length: 3 }, () => ({ width: 2, height: 1, close: vi.fn() }));
  const gate = Promise.withResolvers<typeof bitmaps[number]>();
  const entered = Promise.withResolvers<void>();
  const decode = vi.fn().mockResolvedValueOnce(bitmaps[0]).mockResolvedValueOnce(bitmaps[1]).mockImplementationOnce(() => {
    entered.resolve();
    return gate.promise;
  });
  vi.stubGlobal('createImageBitmap', decode);
  const canvases: { width: number, height: number }[] = [];
  vi.stubGlobal('OffscreenCanvas', class {
    width: number;
    height: number;

    constructor(width: number, height: number) {
      this.width = width;
      this.height = height;
      canvases.push(this);
    }

    getContext() {
      return { fillStyle: '', fillRect() {}, drawImage() {}, getImageData: () => ({ data: new Uint8ClampedArray([1, 2, 3, 255, 4, 5, 6, 255]) }) };
    }
  });
  using _globals = {
    [Symbol.dispose]() {
      vi.unstubAllGlobals();
    },
  };
  const allocate = vi.mocked(h.core.alloc).getMockImplementation()!;
  const inputBuffers: bigint[] = [];
  let rgbAllocations = 0;
  using _allocation = vi.spyOn(h.core, 'alloc').mockImplementation(bytes => {
    if (Number(bytes) === 6 && ++rgbAllocations === 3 && outcome === 'allocation') {
      throw new Error('Could not allocate input image pixels');
    }
    const pointer = allocate(bytes);
    if (Number(bytes) === 6 || Number(bytes) === h.core.recordSize('sd_image_t') * 2) {
      inputBuffers.push(pointer);
    }
    return pointer;
  });
  const session = createImageGenerationSession({ core: h.core, helpers: h.helpers, reader: h.reader });
  const request = requestFixture();
  request.runId = 5;
  const file = new File(['synthetic encoded pixels'], 'input.png', { type: 'image/png' });
  request.imageInputs = { initImage: file, strength: 0.5, referenceImages: [file, file] };
  const pending = session.generate({ run: { request, onProgress: vi.fn(), onLog: vi.fn() } });
  const settled = pending.catch(() => undefined);
  await using _session = {
    async [Symbol.asyncDispose]() {
      gate.resolve(bitmaps[2]!);
      await settled;
      await session.close();
    },
  };
  await Promise.race([entered.promise, pending]);
  expect(decode).toHaveBeenCalledTimes(3);
  const params = h.recordPointers.get('sd_img_gen_params_t')!;
  expect(inputBuffers).toHaveLength(3); // init RGB, reference records, first reference RGB.
  for (const pointer of [params, ...inputBuffers]) {
    expect(h.core.free).not.toHaveBeenCalledWith(pointer);
  }
  expect(h.api.generate_image).not.toHaveBeenCalled();
  switch (outcome) {
  case 'decode': {
    const failure = new Error('Second reference decode failed');
    const rejected = expect(pending).rejects.toBe(failure);
    gate.reject(failure);
    await rejected;
    break;
  }
  case 'allocation': {
    const rejected = expect(pending).rejects.toThrow('allocate input image pixels');
    gate.resolve(bitmaps[2]!);
    await rejected;
    break;
  }
  case 'cancel': {
    expect(session.cancel({ control: { type: 'naidan-image-cancel-v1', runId: request.runId } })).toBe(true);
    gate.resolve(bitmaps[2]!);
    await expect(pending).resolves.toEqual({ cancelled: true, modelResident: true });
    break;
  }
  default: {
    const exhaustive: never = outcome;
    throw new Error(`Unknown partial-input outcome: ${exhaustive}`);
  }
  }
  expect(h.api.generate_image).not.toHaveBeenCalled();
  for (const pointer of [params, ...inputBuffers]) {
    expect(vi.mocked(h.core.free).mock.calls.filter(([freed]) => freed === pointer)).toHaveLength(1);
  }
  expect(bitmaps[0]!.close).toHaveBeenCalledOnce();
  expect(bitmaps[1]!.close).toHaveBeenCalledOnce();
  expect(bitmaps[2]!.close).toHaveBeenCalledTimes(outcome === 'decode' ? 0 : 1);
  expect(canvases.every(canvas => canvas.width === 0 && canvas.height === 0)).toBe(true);
  expect(h.api.free_sd_ctx).not.toHaveBeenCalled();
  const next = { ...request, runId: request.runId + 1, imageInputs: { initImage: undefined, strength: 0.5, referenceImages: [] } };
  switch (outcome) {
  case 'cancel': {
    const output = await session.generate({ run: { request: next, onProgress: vi.fn(), onLog: vi.fn() } });
    expect(output).toHaveProperty('pixels');
    expect(h.api.generate_image).toHaveBeenCalledOnce();
    break;
  }
  case 'decode': case 'allocation':
    await expect(session.generate({ run: { request: next, onProgress: vi.fn(), onLog: vi.fn() } })).rejects.toThrow('failed or released');
    expect(h.api.generate_image).not.toHaveBeenCalled();
    break;
  default: {
    const exhaustive: never = outcome;
    throw new Error(`Unknown partial-input outcome: ${exhaustive}`);
  }
  }
  expect(h.api.new_sd_ctx).toHaveBeenCalledOnce();
});

it.each([4, 8] as const)('clears stale image inputs when the allocator recycles the same parameter record with %i-byte pointers', async pointerBytes => {
  const h = harness({ pointerBytes, outcome: 'success', channels: 3 });
  let value = 31;
  const bitmap = { width: 2, height: 1, close: vi.fn() };
  vi.stubGlobal('createImageBitmap', vi.fn(async () => bitmap));
  vi.stubGlobal('OffscreenCanvas', class {
    getContext() {
      return { fillStyle: '', fillRect() {}, drawImage() {}, getImageData: () => ({ data: new Uint8ClampedArray([value, 2, 3, 255, 4, 5, 6, 255]) }) };
    }
  });
  using _globals = {
    [Symbol.dispose]() {
      vi.unstubAllGlobals();
    },
  };
  const allocate = vi.mocked(h.core.allocRecord).getMockImplementation()!;
  let recycled: ReturnType<Core['allocRecord']> | undefined;
  using _records = vi.spyOn(h.core, 'allocRecord').mockImplementation(name => {
    if (name === 'sd_img_gen_params_t' && recycled !== undefined) {
      return recycled;
    }
    const pointer = allocate(name);
    if (name === 'sd_img_gen_params_t') {
      recycled = pointer;
    }
    return pointer;
  });
  using _defaults = vi.spyOn(h.api, 'sd_img_gen_params_init').mockImplementation(async params => {
    // Model the native zero/default initialization on reused storage. The
    // ordinary harness's monotonically increasing pointers hide stale fields.
    const initial = h.core.fieldAddress('sd_img_gen_params_t', params, 'init_image');
    for (const field of ['width', 'height', 'channel', 'data']) {
      h.fields.set(`sd_image_t:${initial}:${field}`, 0);
    }
    h.fields.set(`sd_img_gen_params_t:${params}:ref_images`, 0n);
    h.fields.set(`sd_img_gen_params_t:${params}:ref_images_count`, 0);
  });
  const nativeGenerate = vi.mocked(h.api.generate_image).getMockImplementation()!;
  const observed: { params: bigint, initial: number | undefined, reference: number | undefined, referenceCount: number }[] = [];
  using _generate = vi.spyOn(h.api, 'generate_image').mockImplementation(async (context, params, resultOut) => {
    const initial = h.core.fieldAddress('sd_img_gen_params_t', params, 'init_image');
    const initialData = BigInt(h.core.getField('sd_image_t', initial, 'data'));
    const references = BigInt(h.core.getField('sd_img_gen_params_t', params, 'ref_images'));
    const referenceCount = Number(h.core.getField('sd_img_gen_params_t', params, 'ref_images_count'));
    const referenceData = references ? BigInt(h.core.getField('sd_image_t', references, 'data')) : 0n;
    observed.push({
      params,
      initial: initialData ? h.core.bytes(initialData, 1)[0] : undefined,
      reference: referenceData ? h.core.bytes(referenceData, 1)[0] : undefined,
      referenceCount,
    });
    return nativeGenerate(context, params, resultOut);
  });
  const session = createImageGenerationSession({ core: h.core, helpers: h.helpers, reader: h.reader });
  await using _session = {
    async [Symbol.asyncDispose]() {
      await session.close();
    },
  };
  const request = requestFixture();
  const first = new File(['first encoded image'], 'image.png', { type: 'image/png' });
  const second = new File(['second encoded image'], 'image.png', { type: 'image/png' });
  request.imageInputs = { initImage: first, strength: 0.4, referenceImages: [first] };
  await session.generate({ run: { request, onProgress: vi.fn(), onLog: vi.fn() } });
  request.imageInputs = { initImage: undefined, strength: 0.4, referenceImages: [] };
  await session.generate({ run: { request, onProgress: vi.fn(), onLog: vi.fn() } });
  value = 47;
  request.imageInputs = { initImage: second, strength: 0.4, referenceImages: [second] };
  await session.generate({ run: { request, onProgress: vi.fn(), onLog: vi.fn() } });
  expect(observed).toEqual([
    { params: recycled, initial: 31, reference: 31, referenceCount: 1 },
    { params: recycled, initial: undefined, reference: undefined, referenceCount: 0 },
    { params: recycled, initial: 47, reference: 47, referenceCount: 1 },
  ]);
  expect(h.api.sd_img_gen_params_init).toHaveBeenCalledTimes(3);
  expect(h.api.new_sd_ctx).toHaveBeenCalledOnce();
  expect(bitmap.close).toHaveBeenCalledTimes(4);
  expect(vi.mocked(h.core.free).mock.calls.filter(([pointer]) => pointer === recycled)).toHaveLength(3);
});

it('settles cancellation during input decode without entering native generation or leaking the bitmap', async () => {
  const h = harness({ pointerBytes: 8, outcome: 'success', channels: 3 });
  const bitmap = { width: 2, height: 1, close: vi.fn() };
  const decode = Promise.withResolvers<typeof bitmap>();
  vi.stubGlobal('createImageBitmap', vi.fn(() => decode.promise));
  const session = createImageGenerationSession({ core: h.core, helpers: h.helpers, reader: h.reader });
  const request = requestFixture();
  request.runId = 1;
  request.imageInputs.initImage = new File(['one'], 'image.png', { type: 'image/png' });
  using _cleanupResource = {
    [Symbol.dispose]() {
      vi.unstubAllGlobals();
    },
  };
  const run = session.generate({ run: { request, onProgress: vi.fn(), onLog: vi.fn() } });
  await vi.waitFor(() => expect(createImageBitmap).toHaveBeenCalledOnce());
  expect(session.cancel({ control: { type: 'naidan-image-cancel-v1', runId: 1 } })).toBe(true);
  decode.resolve(bitmap);
  await expect(run).resolves.toEqual({ cancelled: true, modelResident: true });
  expect(h.api.generate_image).not.toHaveBeenCalled();
  expect(bitmap.close).toHaveBeenCalledOnce();
  expect(h.core.free).toHaveBeenCalledWith(h.recordPointers.get('sd_img_gen_params_t'));
  await session.close();
});

it.each(['projection', 'vae'] as const)('excludes input VAE tile progress and fixes the total before the first %s preview', async mode => {
  const h = harness({ pointerBytes: 8, outcome: 'success', channels: 3 });
  h.nativeOptions.samplingProgress = false;
  const request = requestFixture();
  request.parameters.steps = 30;
  request.preview = { ...request.preview, mode, enabled: true, startStep: 1 };
  request.imageInputs = { initImage: new File(['image'], 'source.png', { type: 'image/png' }), strength: 0.4, referenceImages: [] };
  vi.stubGlobal('createImageBitmap', vi.fn(async () => ({ width: 2, height: 1, close() {} })));
  vi.stubGlobal('OffscreenCanvas', class {
    getContext() {
      return {
        fillStyle: '',
        fillRect() {},
        drawImage() {},
        getImageData() {
          return { data: new Uint8ClampedArray(8) };
        },
      };
    }
  });
  const onProgress = vi.fn(), onPreview = vi.fn(), onPerformance = vi.fn();
  const original = vi.mocked(h.api.generate_image).getMockImplementation()!;
  vi.mocked(h.api.generate_image).mockImplementationOnce(async (...args) => {
    const result = await original(...args);
    const progress = h.callbacks.get(h.registrations.progress)!;
    const preview = h.callbacks.get(h.registrations.preview)!;
    h.strings.set(69n, 'vae.hpp:279  - VAE encode tile size: 256x256 pixels (32x32 latent)');
    h.callbacks.get(h.registrations.log)!(1, 69n, 0n);
    progress(0, 4, 0, 0n);
    progress(1, 4, 0.1, 0n);
    progress(4, 4, 0.1, 0n);
    // A tile count can also equal the requested denoising total.
    progress(0, 30, 0, 0n);
    progress(1, 30, 0.1, 0n);
    expect(onPerformance.mock.calls.filter(([event]) => event.signal.kind === 'sampling-progress')).toEqual([]);
    h.strings.set(70n, 'image.cpp:859  - generating image: 1/1 - seed 42');
    h.callbacks.get(h.registrations.log)!(1, 70n, 0n);
    h.samplingProgress({ step: 0, steps: 13 });
    preview(1, 1, 300000n, 0, 0n);
    h.samplingProgress({ step: 1, steps: 13 });
    progress(2, 4, 0.1, 0n);
    return result;
  });
  using _cleanupResource = {
    [Symbol.dispose]() {
      vi.unstubAllGlobals();
    },
  };
  await runImageGeneration({ ...h, request, onProgress, onLog: vi.fn(), onPerformance, onPreview });
  expect(onPerformance.mock.calls.filter(([event]) => event.signal.kind === 'sampling-progress').map(([event]) => event.signal)).toEqual([
    { kind: 'sampling-progress', step: 0, steps: 13 }, { kind: 'sampling-progress', step: 1, steps: 13 },
  ]);
  expect(onProgress.mock.calls.some(([{ event }]) => event.phase === 'sampling' && event.steps === 4)).toBe(false);
  expect(onPreview.mock.calls.map(([{ capture }]) => ({ step: capture.step, steps: capture.steps }))).toEqual([{ step: 1, steps: 13 }]);
});

it.each([4, 8] as const)('copies native sampling names and ids at pointer width %s without changing requested auto', async pointerBytes => {
  const h = harness({ pointerBytes, outcome: 'success', channels: 3 }), request = requestFixture();
  const samplerName = 700000n as ModelName, schedulerName = 700100n as ModelName;
  h.strings.set(samplerName, 'native-sampler-outside-editor');
  h.strings.set(schedulerName, 'flux');
  h.api.sd_sample_method_name = vi.fn(async () => samplerName);
  h.api.sd_scheduler_name = vi.fn(async () => schedulerName);
  const result = await runImageGeneration({ ...h, request, onProgress: vi.fn(), onLog: vi.fn() });
  expect(h.api.sd_sample_method_name).toHaveBeenCalledExactlyOnceWith(2);
  expect(h.api.sd_get_default_scheduler).toHaveBeenCalledExactlyOnceWith(200000n, 2);
  expect(h.api.sd_scheduler_name).toHaveBeenCalledExactlyOnceWith(3);
  expect(result.sampling).toEqual({ sampler: { id: 2, name: 'native-sampler-outside-editor' }, scheduler: { id: 3, name: 'flux' } });
  expect(request.parameters).toMatchObject({ sampler: 'auto', scheduler: 'auto' });
  expect(h.core.readUtf8).toHaveBeenCalledWith(samplerName, 129);
  expect(h.core.readUtf8).toHaveBeenCalledWith(schedulerName, 129);
  expect(h.core.free).not.toHaveBeenCalledWith(samplerName);
  expect(h.core.free).not.toHaveBeenCalledWith(schedulerName);
});

it('records native sampling ids when generated naming wrappers lack native exports', async () => {
  const h = harness({ pointerBytes: 4, outcome: 'success', channels: 3 });
  h.core.schema = { functions: h.core.schema.functions.filter(({ name }) => name !== 'sd_sample_method_name' && name !== 'sd_scheduler_name') };
  h.api.sd_sample_method_name = vi.fn(async () => {
    throw new Error('Unknown native function: sd_sample_method_name');
  });
  h.api.sd_scheduler_name = vi.fn(async () => {
    throw new Error('Unknown native function: sd_scheduler_name');
  });
  const result = await runImageGeneration({ ...h, request: requestFixture(), onProgress: vi.fn(), onLog: vi.fn() });
  expect(result.sampling).toEqual({ sampler: { id: 2 }, scheduler: { id: 3 } });
  expect(h.api.sd_sample_method_name).not.toHaveBeenCalled();
  expect(h.api.sd_scheduler_name).not.toHaveBeenCalled();
});

it('observes fresh native sampling values on every retained-context run', async () => {
  const h = harness({ pointerBytes: 4, outcome: 'success', channels: 3 });
  const session = createImageGenerationSession(h), request = requestFixture();
  h.api.sd_sample_method_name = vi.fn(async id => {
    const address: bigint = h.core.utf8('native-' + id);
    return address as ModelName;
  });
  h.api.sd_scheduler_name = vi.fn(async id => {
    const address: bigint = h.core.utf8('schedule-' + id);
    return address as ModelName;
  });
  const first = await session.generate({ run: { request, onProgress: vi.fn(), onLog: vi.fn() } });
  vi.mocked(h.api.sd_get_default_sample_method).mockResolvedValueOnce(6 as SampleMethod);
  vi.mocked(h.api.sd_get_default_scheduler).mockResolvedValueOnce(7 as Scheduler);
  const second = await session.generate({ run: { request, onProgress: vi.fn(), onLog: vi.fn() } });
  expect(first).toHaveProperty('sampling.sampler.name', 'native-2');
  expect(second).toHaveProperty('sampling.sampler.name', 'native-6');
  expect(second).toHaveProperty('sampling.scheduler.name', 'schedule-7');
  expect(h.api.new_sd_ctx).toHaveBeenCalledOnce();
  expect(h.api.sd_get_default_scheduler).toHaveBeenLastCalledWith(200000n, 6);
  await session.close();
});

it.each(['', 'x'.repeat(129)])('omits an invalid native sampling name without inventing a UI enum', async name => {
  const h = harness({ pointerBytes: 4, outcome: 'success', channels: 3 });
  h.strings.set(700000n, name);
  h.api.sd_sample_method_name = vi.fn(async () => 700000n as ModelName);
  const result = await runImageGeneration({ ...h, request: requestFixture(), onProgress: vi.fn(), onLog: vi.fn() });
  expect(result.sampling?.sampler).toEqual({ id: 2 });
});

it('omits an unreadable borrowed name without losing the resident context', async () => {
  const h = harness({ pointerBytes: 4, outcome: 'success', channels: 3 });
  const session = createImageGenerationSession(h), request = requestFixture();
  const nameAddress = 700000n as ModelName;
  h.api.sd_sample_method_name = vi.fn(async () => nameAddress);
  const readUtf8 = vi.mocked(h.core.readUtf8).getMockImplementation()!;
  vi.mocked(h.core.readUtf8).mockImplementation((pointer, maximum) => {
    if (pointer === nameAddress) {
      throw new RangeError('Unterminated native naming string');
    }
    return readUtf8(pointer, maximum);
  });
  const first = await session.generate({ run: { request, onProgress: vi.fn(), onLog: vi.fn() } });
  const second = await session.generate({ run: { request: { ...request, runId: request.runId + 1 }, onProgress: vi.fn(), onLog: vi.fn() } });
  expect(first).toHaveProperty('sampling.sampler', { id: 2 });
  expect(second).toHaveProperty('sampling.sampler', { id: 2 });
  expect(h.api.new_sd_ctx).toHaveBeenCalledOnce();
  expect(h.core.free).not.toHaveBeenCalledWith(nameAddress);
  await session.close();
});

it.each([
  ['sd_sample_method_name', new TypeError('Missing sampler name export')],
  ['sd_sample_method_name', new WebAssembly.RuntimeError('Sampler name trap')],
  ['sd_scheduler_name', new TypeError('Missing scheduler name export')],
  ['sd_scheduler_name', new WebAssembly.RuntimeError('Scheduler name trap')],
] as const)('retires a failed optional native naming boundary without cleanup: %s', async (functionName, failure) => {
  const h = harness({ pointerBytes: 4, outcome: 'success', channels: 3 }), request = requestFixture();
  request.debug = 'on';
  h.api[functionName] = vi.fn(async () => {
    throw failure;
  });
  const onDiagnostic = vi.fn();
  await expect(runImageGeneration({ ...h, request, onProgress: vi.fn(), onLog: vi.fn(), onDiagnostic })).rejects.toThrow(failure.message);
  expect(h.api.generate_image).not.toHaveBeenCalled();
  expect(h.api.sd_set_graph_diagnostics).toHaveBeenCalledExactlyOnceWith(1);
  expect(h.api.sd_set_preview_callback).not.toHaveBeenCalled();
  expect(h.core.module._sd_set_preview_callback).not.toHaveBeenCalled();
  expect(h.api.free_sd_ctx).not.toHaveBeenCalled();
  expect(h.core.free).not.toHaveBeenCalled();
  expect(h.events).not.toContain('unmount');
  expect(onDiagnostic).toHaveBeenCalledWith(expect.objectContaining({ event: 'failed', fields: expect.objectContaining({ nativeCall: functionName, workerTerminationRequired: true }) }));
});
