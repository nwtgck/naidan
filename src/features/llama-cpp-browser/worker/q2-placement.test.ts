import { describe, expect, it, vi } from 'vitest';
import type { LlamaAllocation, LlamaCharBuffer, LlamaConstant, LlamaRecordAllocation } from '@/features/llama-cpp-browser/runtime/native-handles';
import { associateGpuRequests } from '@/features/llama-cpp-browser/runtime/webgpu-request-diagnostics';
import { inspectQ2Placement, resolveQ2BaselineBuffer, resolveQ2PlacementDevice, setQ2PlacementOverrides, TEST_ONLY } from './q2-placement';

const limits = {
  maxBufferSize: 268435456,
  maxStorageBufferBindingSize: 134217728,
  minStorageBufferOffsetAlignment: 256,
  maxStorageBuffersPerShaderStage: 8,
  maxBindingsPerBindGroup: 1000,
  maxUniformBuffersPerShaderStage: 12,
  maxUniformBufferBindingSize: 65536,
  maxComputeWorkgroupStorageSize: 16384,
  maxComputeInvocationsPerWorkgroup: 256,
  maxComputeWorkgroupSizeX: 256,
  maxComputeWorkgroupsPerDimension: 65535,
};

type Tensor = { name: string, kind: number, shape: bigint[], size: bigint };
type Q2Core = Parameters<typeof inspectQ2Placement>[0]['core'];
type NativeResult<Name extends keyof Q2Core['api']> = Awaited<ReturnType<Q2Core['api'][Name]>>;
const deviceBufferType = 72n as Awaited<ReturnType<typeof resolveQ2BaselineBuffer>>;
const shape = [640n, 2560n, 512n, 1n];
const size = 235929600n;
const inklingShape = [1152n, 2304n, 128n, 1n];
const inklingSize = 95551488n;
const flashNextDown = { width: 640n, rows: 2560n, experts: 512n, selected: 10n };
const constants = new Map([
  ['GGML_MAX_NAME', 64],
  ['GGML_TYPE_Q2_0', 34],
  ['GGML_BACKEND_DEVICE_TYPE_CPU', 0],
  ['GGML_BACKEND_DEVICE_TYPE_GPU', 1],
  ['GGML_BACKEND_DEVICE_TYPE_IGPU', 2],
]);

const valid = ({ name }: { name: string }): Tensor => ({ name, kind: 34, shape, size });

function fixture({ entries, pointerBytes }: { entries: Tensor[][], pointerBytes: 4 | 8 }) {
  let offset = 32;
  const buffer = new ArrayBuffer(65536);
  const view = new DataView(buffer);
  const encoder = new TextEncoder();
  const strings = new Map<bigint, string>();
  const allocations: bigint[] = [];
  function reserve({ bytes }: Parameters<Q2Core['alloc']>[0]): bigint {
    const pointer = BigInt(offset);
    offset += (Number(bytes) + 7) & ~7;
    return pointer;
  }
  function utf8({ text }: { text: string }): LlamaCharBuffer {
    const data = encoder.encode(text);
    const pointer = reserve({ bytes: Math.max(64, data.length + 1) });
    new Uint8Array(buffer, Number(pointer), data.length).set(data);
    strings.set(pointer, text);
    return pointer as LlamaCharBuffer;
  }
  function pointerAt({ offset }: { offset: bigint }): bigint {
    return pointerBytes === 8 ? view.getBigUint64(Number(offset), true) : BigInt(view.getUint32(Number(offset), true));
  }
  function writePointer({ offset, value }: { offset: bigint, value: bigint }): void {
    if (pointerBytes === 8) {
      view.setBigUint64(Number(offset), value, true);
    } else {
      view.setUint32(Number(offset), Number(value), true);
    }
  }
  const readEntry = ({ gguf, index }: { gguf: bigint, index: bigint }) => entries[Number(gguf - 1n)]![Number(index)]!;
  const api = {
    ggml_backend_dev_by_type: vi.fn<Q2Core['api']['ggml_backend_dev_by_type']>().mockResolvedValue(70n as NativeResult<'ggml_backend_dev_by_type'>),
    ggml_backend_dev_backend_reg: vi.fn<Q2Core['api']['ggml_backend_dev_backend_reg']>().mockResolvedValue(71n as NativeResult<'ggml_backend_dev_backend_reg'>),
    ggml_backend_reg_get_proc_address: vi.fn<Q2Core['api']['ggml_backend_reg_get_proc_address']>().mockResolvedValue(81n as NativeResult<'ggml_backend_reg_get_proc_address'>),
    ggml_backend_dev_buffer_type: vi.fn<Q2Core['api']['ggml_backend_dev_buffer_type']>().mockResolvedValue(deviceBufferType),
    ggml_backend_buft_get_device: vi.fn<Q2Core['api']['ggml_backend_buft_get_device']>().mockResolvedValue(70n as NativeResult<'ggml_backend_buft_get_device'>),
    ggml_backend_buft_get_max_size: vi.fn(async () => 268435456n),
    ggml_backend_buft_get_alloc_size: vi.fn(async () => size),
    gguf_init_from_file: vi.fn<Q2Core['api']['gguf_init_from_file']>(async (file, params) => {
      const index = Number(strings.get(file)!.match(/\d+/u)?.[0]);
      expect(view.getUint8(Number(params))).toBe(1);
      writePointer({ offset: pointerAt({ offset: params + BigInt(pointerBytes) }), value: BigInt(index + 100) });
      return BigInt(index + 1) as NativeResult<'gguf_init_from_file'>;
    }),
    gguf_get_n_tensors: vi.fn(async (gguf: bigint) => BigInt(entries[Number(gguf - 1n)]!.length)),
    gguf_get_tensor_name: vi.fn<Q2Core['api']['gguf_get_tensor_name']>(async (gguf, index) => (
      utf8({ text: readEntry({ gguf, index }).name }) as NativeResult<'gguf_get_tensor_name'>
    )),
    gguf_get_tensor_type: vi.fn<Q2Core['api']['gguf_get_tensor_type']>(async (gguf, index) => (
      readEntry({ gguf, index }).kind as NativeResult<'gguf_get_tensor_type'>
    )),
    gguf_get_tensor_size: vi.fn(async (gguf: bigint, index: bigint) => readEntry({ gguf, index }).size),
    gguf_get_tensor_ne: vi.fn<Q2Core['api']['gguf_get_tensor_ne']>(async (gguf, index) => {
      const pointer = reserve({ bytes: 32 });
      for (const [axis, extent] of readEntry({ gguf, index }).shape.entries()) {
        view.setBigInt64(Number(pointer) + axis * 8, extent, true);
      }
      return pointer as NativeResult<'gguf_get_tensor_ne'>;
    }),
    ggml_get_tensor: vi.fn<Q2Core['api']['ggml_get_tensor']>().mockResolvedValue(95n as NativeResult<'ggml_get_tensor'>),
    ggml_free: vi.fn(async () => {}),
    gguf_free: vi.fn(async () => {}),
    llama_max_tensor_buft_overrides: vi.fn(async () => 4096n),
  };
  const setField = vi.fn(({ pointer, field, value }: { pointer: bigint, field: string, value: bigint | number }) => {
    switch (field) {
    case 'no_alloc': view.setUint8(Number(pointer), Number(value));
      break;
    case 'pattern': writePointer({ offset: pointer, value: BigInt(value) });
      break;
    default: writePointer({ offset: pointer + BigInt(pointerBytes), value: BigInt(value) });
      break;
    }
  });
  const free = vi.fn();
  const core = {
    pointerBytes,
    api,
    alloc: ({ bytes }) => reserve({ bytes }) as LlamaAllocation,
    utf8,
    free,
    setField,
    module: { HEAPU8: new Uint8Array(buffer) },
    hasFunction: vi.fn(() => true),
    allocRecord<Name extends string>(_args: { name: Name }): LlamaRecordAllocation<Name> {
      return reserve({ bytes: 2 * pointerBytes }) as LlamaRecordAllocation<Name>;
    },
    recordSize: () => 2 * pointerBytes,
    bytes: ({ pointer, length }) => new Uint8Array(buffer, Number(pointer), Number(length)),
    constant<Name extends string>({ name }: { name: Name }): LlamaConstant<Name> {
      const value = constants.get(name);
      if (value === undefined) {
        throw new Error(`Unexpected Q2 constant: ${name}`);
      }
      return value as LlamaConstant<Name>;
    },
  } satisfies Q2Core;
  associateGpuRequests({
    core,
    snapshot: () => ({
      bufferCount: 0,
      bufferBytes: 0,
      writeCount: 0,
      writeBytes: 0,
      largestWriteBytes: 0,
      writesAtLeast4MiB: 0,
      metadata: { deviceLimits: limits },
    }),
  });
  return { api, core, allocations, strings, pointerAt, setField, free };
}

describe('Q2 placement device admission', () => {
  it('requires an explicit CPU buffer for the baseline', async () => {
    const { core, api } = fixture({ entries: [], pointerBytes: 8 });
    await expect(resolveQ2BaselineBuffer({ core })).resolves.toBe(72n);
    expect(api.ggml_backend_dev_by_type).toHaveBeenCalledExactlyOnceWith(0);
    expect(api.ggml_backend_dev_buffer_type).toHaveBeenCalledExactlyOnceWith(70n);
    api.ggml_backend_dev_by_type.mockResolvedValueOnce(0n);
    await expect(resolveQ2BaselineBuffer({ core })).rejects.toThrow('no CPU buffer type for the baseline');
    expect(api.ggml_backend_dev_buffer_type).toHaveBeenCalledTimes(1);
    api.ggml_backend_dev_buffer_type.mockResolvedValueOnce(0n);
    await expect(resolveQ2BaselineBuffer({ core })).rejects.toThrow('no CPU buffer type for the baseline');
    api.ggml_backend_buft_get_device.mockResolvedValueOnce(73n as NativeResult<'ggml_backend_buft_get_device'>);
    await expect(resolveQ2BaselineBuffer({ core })).rejects.toThrow('no CPU buffer type for the baseline');
  });

  it('looks up the existing device registry and fails before lookup for a CPU or missing ABI', async () => {
    const { core, api, strings, free } = fixture({ entries: [], pointerBytes: 8 });
    await expect(resolveQ2PlacementDevice({ core, profile: 'cpu-wasm32' })).rejects.toThrow('requires a WebGPU runtime');
    vi.mocked(core.hasFunction).mockReturnValueOnce(false);
    await expect(resolveQ2PlacementDevice({ core, profile: 'webgpu-wasm64-jspi' })).rejects.toThrow('lacks the required');
    expect(api.ggml_backend_dev_by_type).not.toHaveBeenCalled();
    await expect(resolveQ2PlacementDevice({ core, profile: 'webgpu-wasm64-jspi' })).resolves.toEqual({ buft: 72n, maxAllocation: 268435456n, limits });
    expect(api.ggml_backend_dev_by_type).toHaveBeenCalledExactlyOnceWith(1);
    const marker = api.ggml_backend_reg_get_proc_address.mock.calls[0]?.[1];
    expect(marker).toBeDefined();
    if (marker !== undefined) {
      expect(strings.get(marker)).toBe('ggml_backend_webgpu_indexed_q2_placement_v1');
      expect(free).toHaveBeenCalledWith({ pointer: marker });
    }
    api.ggml_backend_reg_get_proc_address.mockResolvedValueOnce(0n);
    await expect(resolveQ2PlacementDevice({ core, profile: 'webgpu-wasm64-jspi' })).rejects.toThrow('does not advertise');
  });

  it('checks the integrated GPU registry and buffer when no other GPU is registered', async () => {
    const { core, api } = fixture({ entries: [], pointerBytes: 8 });
    api.ggml_backend_dev_by_type.mockResolvedValueOnce(0n);
    await expect(resolveQ2PlacementDevice({ core, profile: 'webgpu-wasm64-jspi' })).resolves.toEqual({ buft: 72n, maxAllocation: 268435456n, limits });
    expect(api.ggml_backend_dev_by_type.mock.calls).toEqual([[1], [2]]);
    expect(api.ggml_backend_dev_backend_reg).toHaveBeenCalledExactlyOnceWith(70n);
    expect(api.ggml_backend_dev_buffer_type).toHaveBeenCalledExactlyOnceWith(70n);
  });

  it('rejects GPU placement without querying the CPU as a fallback', async () => {
    const { core, api } = fixture({ entries: [], pointerBytes: 8 });
    api.ggml_backend_dev_by_type.mockResolvedValue(0n);
    await expect(resolveQ2PlacementDevice({ core, profile: 'webgpu-wasm64-jspi' })).rejects.toThrow('no selected WebGPU device');
    expect(api.ggml_backend_dev_by_type.mock.calls).toEqual([[1], [2]]);
    expect(api.ggml_backend_dev_backend_reg).not.toHaveBeenCalled();
  });

  it('checks actual allocation, two-binding and alignment boundaries', () => {
    const selected = { ...limits, maxBufferSize: Number(size), maxStorageBufferBindingSize: Number(size / 2n) };
    const check = ({ limits }: { limits: typeof selected | undefined }) => TEST_ONLY.checkDeviceLimits({ limits, shape: flashNextDown });
    expect(check({ limits: selected })).toBe(size);
    expect(() => check({ limits: { ...selected, maxBufferSize: Number(size) - 1 } })).toThrow('maxBufferSize');
    expect(() => check({ limits: { ...selected, maxStorageBufferBindingSize: Number(size / 2n) - 4 } })).toThrow('two aligned');
    expect(() => check({ limits: { ...selected, maxBufferSize: limits.maxBufferSize, minStorageBufferOffsetAlignment: 16777216 } })).toThrow('two aligned');
    expect(() => check({ limits: { ...selected, maxStorageBuffersPerShaderStage: 5 } })).toThrow('maxStorageBuffersPerShaderStage');
    expect(check({ limits: { ...selected, maxStorageBufferBindingSize: Number(size), maxStorageBuffersPerShaderStage: 5 } })).toBe(size);
    expect(() => check({ limits: undefined })).toThrow('selected WebGPU device limit unavailable');
  });
});

describe('Q2 placement metadata and overrides', () => {
  it('reads a terminated name within the actual heap tail', async () => {
    const target = valid({ name: 'blk.1.ffn_down_exps.weight' });
    const { api, core, allocations } = fixture({ entries: [[target]], pointerBytes: 8 });
    const name = new TextEncoder().encode(target.name);
    const pointer = BigInt(core.module.HEAPU8.byteLength - name.length - 1);
    core.bytes({ pointer, length: name.length }).set(name);
    api.gguf_get_tensor_name.mockResolvedValueOnce(pointer as NativeResult<'gguf_get_tensor_name'>);
    await expect(inspectQ2Placement({ core, paths: ['/models/shard0.gguf'], device: { buft: deviceBufferType, maxAllocation: size, limits }, allocations, signal: undefined })).resolves.toEqual([target.name]);
  });

  it('admits the Inkling expert-down shape with a single 128 MiB binding and five storage buffers', async () => {
    const target = { ...valid({ name: 'blk.1.ffn_down_exps.weight' }), shape: inklingShape, size: inklingSize };
    const { api, core, allocations } = fixture({ entries: [[target]], pointerBytes: 8 });
    api.ggml_backend_buft_get_alloc_size.mockResolvedValue(inklingSize);
    const device = {
      buft: deviceBufferType,
      maxAllocation: 134217728n,
      limits: { ...limits, maxBufferSize: 134217728, maxStorageBuffersPerShaderStage: 5, maxBindingsPerBindGroup: 6 },
    };
    await expect(inspectQ2Placement({ core, paths: ['/models/shard0.gguf'], device, allocations, signal: undefined })).resolves.toEqual([target.name]);
  });

  it('applies the packed-byte ceiling across eligible shapes', async () => {
    const entries = Array.from({ length: 10 }, (_, index) => valid({ name: `blk.${index}.ffn_down_exps.weight` }));
    entries[9] = { ...valid({ name: 'blk.9.ffn_down_exps.weight' }), shape: inklingShape, size: inklingSize };
    const { api, core, allocations } = fixture({ entries: [entries], pointerBytes: 8 });
    await expect(inspectQ2Placement({ core, paths: ['/models/shard0.gguf'], device: { buft: deviceBufferType, maxAllocation: size, limits }, allocations, signal: undefined })).rejects.toThrow('exceed 2123366400 bytes');
    expect(api.ggml_backend_buft_get_alloc_size).toHaveBeenCalledTimes(9);
    expect(api.ggml_free).toHaveBeenCalledExactlyOnceWith(100n);
    expect(api.gguf_free).toHaveBeenCalledExactlyOnceWith(1n);
  });

  it.each([4, 8] as const)('scans all shards without payload and writes zero-terminated exact overrides with %i-byte pointers', async pointerBytes => {
    const paths = ['/models/shard0.gguf', '/models/shard1.gguf'];
    const first = valid({ name: 'blk.1.ffn_down_exps.weight' });
    const second = valid({ name: 'blk.21.ffn_down_exps.weight' });
    const { api, core, allocations, pointerAt, strings } = fixture({
      pointerBytes,
      entries: [
        [first, { ...first, name: 'blk.2.ffn_down_exps.weight', shape: [640n, 2560n, 127n, 1n] }],
        [{ ...second, name: 'blk.3.ffn_down_exps.weight', kind: 2 }, { ...second, name: 'blk.4.ffn_up_exps.weight' }, second],
      ],
    });
    const names = await inspectQ2Placement({ core, paths, device: { buft: deviceBufferType, maxAllocation: size, limits }, allocations, signal: undefined });
    expect(names).toEqual([first.name, second.name]);
    expect(api.gguf_init_from_file.mock.calls.map(([pointer]) => strings.get(pointer))).toEqual(paths);
    expect(api.ggml_free.mock.calls).toEqual([[100n], [101n]]);
    expect(api.gguf_free.mock.calls).toEqual([[1n], [2n]]);
    expect(api.ggml_backend_buft_get_alloc_size).toHaveBeenCalledTimes(2);

    const params = core.allocRecord({ name: 'llama_model_params' });
    setQ2PlacementOverrides({ core, params, names, buft: deviceBufferType, allocations });
    const width = BigInt(pointerBytes);
    const table = pointerAt({ offset: params + width });
    expect(allocations).toContain(table);
    expect(strings.get(pointerAt({ offset: table }))).toBe('^blk\\.1\\.ffn_down_exps\\.weight$');
    expect(strings.get(pointerAt({ offset: table + 2n * width }))).toBe('^blk\\.21\\.ffn_down_exps\\.weight$');
    expect(pointerAt({ offset: table + width })).toBe(72n);
    expect(pointerAt({ offset: table + 3n * width })).toBe(72n);
    expect(pointerAt({ offset: table + 4n * width })).toBe(0n);
    expect(pointerAt({ offset: table + 5n * width })).toBe(0n);
  });

  it('releases metadata on duplicate names, zero matching weights and insufficient backend capacity', async () => {
    const tensor = valid({ name: 'blk.1.ffn_down_exps.weight' });
    for (const { entries, capacity, message } of [
      { entries: [[tensor], [tensor]], capacity: size, message: 'invalid GGUF tensor metadata' },
      { entries: [[{ ...tensor, kind: 1 }]], capacity: size, message: 'no eligible Q2_0' },
      { entries: [[tensor]], capacity: size - 1n, message: 'cannot allocate' },
    ]) {
      const { api, core, allocations } = fixture({ entries, pointerBytes: 8 });
      const paths = entries.map((_, index) => `/models/shard${index}.gguf`);
      await expect(inspectQ2Placement({ core, paths, device: { buft: deviceBufferType, maxAllocation: capacity, limits }, allocations, signal: undefined })).rejects.toThrow(message);
      expect(api.ggml_free).toHaveBeenCalledTimes(entries.length);
      expect(api.gguf_free).toHaveBeenCalledTimes(entries.length);
    }
  });
});
