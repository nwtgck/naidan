import { expect, it, vi } from 'vitest';
import installedSchema from 'stable-diffusion-cpp-browser-core/stable-diffusion-cpp/api/schema.mjs';
import { inspectImageEngine } from './engine-state';
import { imageEngineInspectionSchema, imageEngineSnapshotSchema } from '@/features/stable-diffusion-cpp-browser/engine-state';
import { engineSnapshotFixture } from '@/features/stable-diffusion-cpp-browser/test-utils/engine-state.test-support';

type InspectCore = Parameters<typeof inspectImageEngine>[0]['core'];

function harness() {
  let next = 100n;
  const fields = new Map<string, number | bigint>([
    ['sd_runtime_info_t:struct_size', 128], ['sd_runtime_info_t:version', 1], ['sd_runtime_info_t:n_threads', 1],
    ['sd_runtime_info_t:runners_ready', 1], ['sd_runtime_info_t:eager_load', 1],
    ['sd_memory_info_t:struct_size', 128], ['sd_memory_info_t:version', 1], ['sd_memory_info_t:registered_tensor_bytes', 9007199254740993n],
    ['sd_ctx_params_t:n_threads', -1], ['sd_ctx_params_t:backend', 999n], ['sd_ctx_params_t:webgpu_bf16_type', 0],
  ]);
  const core: InspectCore = {
    busy: false,
    module: { HEAPU8: new Uint8Array(65536) },
    schema: { functions: installedSchema.functions },
    api: { sd_ctx_get_runtime_info: vi.fn(async () => 1 as const), sd_ctx_get_memory_info: vi.fn(async () => 1 as const), sd_ctx_get_params: vi.fn(async () => 1 as const) },
    allocRecord: vi.fn(() => ++next as ReturnType<InspectCore['allocRecord']>) as InspectCore['allocRecord'],
    recordSize: vi.fn(() => 128),
    free: vi.fn(),
    getField: vi.fn((record, _pointer, field) => fields.get(record + ':' + field) ?? 0),
    constant: vi.fn(name => {
      switch (name) {
      case 'SD_TYPE_F32': return 0;
      case 'SD_TYPE_F16': return 1;
      case 'SD_TYPE_BF16': return 30;
      default: return -1;
      }
    }),
    readUtf8: vi.fn(() => 'WebGPU'),
  };
  const context = 1n as Parameters<typeof inspectImageEngine>[0]['context'];
  const inspect = () => inspectImageEngine({ core, context, profile: 'webgpu-wasm64-jspi', source: 'a'.repeat(40), modelVersion: 'Loaded model', fileReadCacheBytes: 32 });
  return { core, fields, inspect };
}

it('reads idle ABI records, preserves uint64 precision and copies borrowed strings before freeing only owned records', async () => {
  const h = harness();
  const result = await h.inspect();
  expect(result.status).toBe('ready');
  if (result.status !== 'ready') {
    throw new Error('Expected snapshot');
  }
  expect(result.snapshot.memory.registeredTensorBytes).toBe('9007199254740993');
  expect(result.snapshot.runtime.nThreads).toBe(1);
  expect(result.snapshot.requested.nThreads).toBe(-1);
  expect(result.snapshot.wasmCapacityBytes).toBe(65536);
  expect(result.snapshot.fileReadCacheBytes).toBe(32);
  expect(result.snapshot.requested.computeBackend).toBe('WebGPU');
  expect(h.core.readUtf8).toHaveBeenCalledWith(999n, 513);
  expect(vi.mocked(h.core.free).mock.calls).toEqual([[103n], [102n], [101n]]);
  expect(h.core.api.sd_ctx_get_memory_info).toHaveBeenCalledWith(1n, 102n, 128n);
  expect(imageEngineInspectionSchema.safeParse(result).success).toBe(true);
});

it('does no allocation or native call while busy or without the optional getters', async () => {
  const h = harness();
  Object.defineProperty(h.core, 'busy', { value: true, configurable: true });
  expect(await h.inspect()).toEqual({ status: 'unavailable', reason: 'busy' });
  Object.defineProperty(h.core, 'busy', { value: false });
  h.core.api.sd_ctx_get_memory_info = undefined;
  expect(await h.inspect()).toEqual({ status: 'unavailable', reason: 'unsupported' });
  expect(h.core.allocRecord).not.toHaveBeenCalled();
  expect(h.core.api.sd_ctx_get_runtime_info).not.toHaveBeenCalled();
});

it('does not invoke observation wrappers absent from the selected Wasm schema', async () => {
  const h = harness();
  h.core.schema = { functions: h.core.schema.functions.filter(({ name }) => name !== 'sd_ctx_get_memory_info') };
  expect(await h.inspect()).toEqual({ status: 'unavailable', reason: 'unsupported' });
  expect(h.core.allocRecord).not.toHaveBeenCalled();
  expect(h.core.api.sd_ctx_get_memory_info).not.toHaveBeenCalled();
});

it('reports explicit native BF16 retention separately from F32, F16, and unknown enum values', async () => {
  const h = harness();
  for (const [type, expected] of [[0, 'f32'], [1, 'f16'], [30, 'bf16'], [999, 'other']] as const) {
    h.fields.set('sd_ctx_params_t:webgpu_bf16_type', type);
    expect(await h.inspect()).toMatchObject({ status: 'ready', snapshot: { requested: { bf16WeightType: expected } } });
  }
});

it('does not publish uninitialized/refused records and allows a subsequent successful observation', async () => {
  const h = harness();
  vi.mocked(h.core.api.sd_ctx_get_runtime_info!).mockResolvedValueOnce(0);
  expect(await h.inspect()).toMatchObject({ status: 'failed', disposition: 'retryable' });
  expect(h.core.getField).not.toHaveBeenCalled();
  expect(h.core.api.sd_ctx_get_memory_info).not.toHaveBeenCalled();
  expect(await h.inspect()).toMatchObject({ status: 'ready' });
});

it('rejects unexpected layouts and inexact numbers without invalidating the native context', async () => {
  const h = harness();
  h.fields.set('sd_memory_info_t:version', 2);
  expect(await h.inspect()).toMatchObject({ status: 'failed', disposition: 'retryable' });
  h.fields.set('sd_memory_info_t:version', 1);
  h.fields.set('sd_memory_info_t:registered_tensor_bytes', Number.MAX_SAFE_INTEGER + 1);
  expect(await h.inspect()).toMatchObject({ status: 'failed', disposition: 'retryable', message: 'Inexact image engine memory value' });
});

it('does not reenter native free or remaining getters after a trap', async () => {
  const h = harness();
  vi.mocked(h.core.api.sd_ctx_get_memory_info!).mockRejectedValue(new WebAssembly.RuntimeError('memory access out of bounds'));
  expect(await h.inspect()).toMatchObject({ status: 'failed', disposition: 'retire-worker' });
  expect(h.core.api.sd_ctx_get_params).not.toHaveBeenCalled();
  expect(h.core.free).not.toHaveBeenCalled();
});

it.each(['bad', '-1', '18446744073709551616', '1'.repeat(500)])('rejects malformed uint64 wire values without throwing from safeParse: %s', value => {
  const snapshot = engineSnapshotFixture();
  snapshot.memory.registeredTensorBytes = value;
  expect(imageEngineSnapshotSchema.safeParse(snapshot).success).toBe(false);
});
