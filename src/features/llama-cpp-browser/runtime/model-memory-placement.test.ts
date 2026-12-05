import { expect, it, vi } from 'vitest';
import type { AbiFunction, AbiRecord } from 'llama-cpp-browser-core/llama-cpp/host/abi';
import { attachModelMemoryPlacementReader } from './model-memory-placement';
import type { LlamaModel } from './native-handles';

const getter = 'llama_model_get_bicore_memory_placement_v1';
const result = 'llama_bicore_memory_placement_v1';
const model = 8n as LlamaModel;

function fixture({ found }: { found: boolean | number }) {
  const fn: AbiFunction = {
    name: getter,
    export: `_${getter}`,
    bridge: false,
    returnKind: 'boolean',
    returnType: 'bool',
    abiType: { kind: 'integer', bits: 8, signed: false },
    parameters: [
      { name: 'model', kind: 'pointer', cType: 'const struct llama_model *', abiType: { kind: 'pointer', bits: 64 } },
      { name: 'result', kind: 'pointer', cType: `struct ${result} *`, abiType: { kind: 'pointer', bits: 64 } },
    ],
  };
  const record: AbiRecord = {
    name: result,
    cType: `struct ${result}`,
    id: 1,
    alignment: 8,
    size: 24,
    fields: [
      { name: 'requested_policy', offset: 0, size: 4 },
      { name: 'ple_placement', offset: 4, size: 4 },
      { name: 'reason', offset: 8, size: 4 },
      { name: 'ple_bytes', offset: 16, size: 8 },
    ].map(({ name, offset, size }, id) => ({
      name,
      offset,
      size,
      id,
      cType: `uint${size * 8}_t`,
      kind: size === 4 ? 'unsigned' : 'u64',
      abiType: { kind: 'integer', bits: size * 8, signed: false },
    })),
  };
  const buffer = new ArrayBuffer(record.size);
  const data = new DataView(buffer);
  data.setUint32(0, 2, true);
  data.setUint32(4, 2, true);
  data.setBigUint64(16, 21760487424n, true);
  return {
    schema: { functions: [fn], records: [record], exports: [fn.export] },
    module: { [fn.export]: vi.fn() },
    call: vi.fn(async () => found),
    tryAlloc: vi.fn(() => 16n),
    bytes: vi.fn(() => new Uint8Array(buffer)),
    free: vi.fn(),
  };
}

it.each([true, 1])('reads the V1 placement using a gated native result of %s', async found => {
  const core = fixture({ found });
  const read = attachModelMemoryPlacementReader(core)!;
  expect(await read({ model })).toEqual({ requestedPolicy: 'speed-priority', plePlacement: 'gpu-resident', reason: 'none', pleBytes: '21760487424' });
  expect(core.call).toHaveBeenCalledExactlyOnceWith({ name: getter, args: [model, 16n] });
  expect(core.free).toHaveBeenCalledExactlyOnceWith({ pointer: 16n });
});

it('discards an unreported placement and releases temporary storage', async () => {
  const core = fixture({ found: false });
  expect(await attachModelMemoryPlacementReader(core)!({ model })).toBeUndefined();
  expect(core.bytes).not.toHaveBeenCalled();
  expect(core.free).toHaveBeenCalledExactlyOnceWith({ pointer: 16n });
});

it('treats the missing or mismatched V1 record as an unavailable capability', () => {
  const core = fixture({ found: true });
  expect(attachModelMemoryPlacementReader({ ...core, schema: { ...core.schema, records: [] } })).toBeUndefined();
  core.schema.records[0]!.fields[1]!.offset = 8;
  expect(attachModelMemoryPlacementReader(core)).toBeUndefined();
  expect(core.tryAlloc).not.toHaveBeenCalled();
});
