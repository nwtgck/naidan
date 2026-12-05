import { expect, it, vi } from 'vitest';
import type { AbiFunction, AbiRecord } from 'llama-cpp-browser-core/llama-cpp/host/abi';
import { attachModelMemoryPlacementReader } from './model-memory-placement';
import type { LlamaModel } from './native-handles';

const getter = 'llama_model_get_bicore_memory_placement_v1';
const getterV2 = 'llama_model_get_bicore_memory_placement_v2';
const model = 8n as LlamaModel;

function declaration({ version }: { version: 1 | 2 }) {
  const name = version === 1 ? getter : getterV2;
  const result = `llama_bicore_memory_placement_v${version}`;
  const fn: AbiFunction = {
    name,
    export: `_${name}`,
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
    id: version,
    alignment: 8,
    size: version === 1 ? 24 : 32,
    fields: [
      { name: 'requested_policy', offset: 0, size: 4 },
      { name: 'ple_placement', offset: 4, size: 4 },
      { name: 'reason', offset: 8, size: 4 },
      { name: 'ple_bytes', offset: 16, size: 8 },
      ...(version === 2 ? [{ name: 'resident_embedding_bytes', offset: 24, size: 8 }] : []),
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
  return { fn, record };
}

function fixture({ found, residentEmbeddingBytes }: { found: boolean | number, residentEmbeddingBytes?: bigint }) {
  const declarations = [declaration({ version: 1 })];
  const buffer = new ArrayBuffer(residentEmbeddingBytes === undefined ? 24 : 32);
  const data = new DataView(buffer);
  data.setUint32(0, 2, true);
  data.setUint32(4, 2, true);
  data.setBigUint64(16, 21760487424n, true);
  if (residentEmbeddingBytes !== undefined) {
    declarations.push(declaration({ version: 2 }));
    data.setBigUint64(24, residentEmbeddingBytes, true);
  }
  const exports = declarations.map(({ fn }) => fn.export);
  return {
    schema: { functions: declarations.map(declaration => declaration.fn), records: declarations.map(declaration => declaration.record), exports },
    module: Object.fromEntries(exports.map(name => [name, vi.fn()])),
    call: vi.fn(async () => found),
    tryAlloc: vi.fn(() => 16n),
    bytes: vi.fn(({ length }: { length: number }) => new Uint8Array(buffer, 0, length)),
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

it.each([0n, 18446744073709551615n])('prefers one V2 snapshot and preserves the exact embedding byte count %s', async residentEmbeddingBytes => {
  const core = fixture({ found: true, residentEmbeddingBytes });
  const read = attachModelMemoryPlacementReader(core)!;
  expect(await read({ model })).toEqual({
    requestedPolicy: 'speed-priority',
    plePlacement: 'gpu-resident',
    reason: 'none',
    pleBytes: '21760487424',
    residentEmbeddingBytes: residentEmbeddingBytes.toString(),
  });
  expect(core.tryAlloc).toHaveBeenCalledExactlyOnceWith({ bytes: 32 });
  expect(core.call).toHaveBeenCalledExactlyOnceWith({ name: getterV2, args: [model, 16n] });
  expect(core.free).toHaveBeenCalledExactlyOnceWith({ pointer: 16n });
});

it.each(['alignment', 'field'] as const)('falls back to V1 when the V2 declaration has incorrect %s', async invalid => {
  const core = fixture({ found: true, residentEmbeddingBytes: 4096n });
  const record = core.schema.records[1]!;
  if (invalid === 'alignment') {
    record.alignment = 4;
  } else {
    record.fields[4]!.offset = 16;
  }
  const placement = await attachModelMemoryPlacementReader(core)!({ model });
  expect(placement?.pleBytes).toBe('21760487424');
  expect(placement).not.toHaveProperty('residentEmbeddingBytes');
  expect(core.tryAlloc).toHaveBeenCalledExactlyOnceWith({ bytes: 24 });
  expect(core.call).toHaveBeenCalledExactlyOnceWith({ name: getter, args: [model, 16n] });
});

it('does not request a second snapshot if the selected V2 getter has no placement to report', async () => {
  const core = fixture({ found: false, residentEmbeddingBytes: 4096n });
  expect(await attachModelMemoryPlacementReader(core)!({ model })).toBeUndefined();
  expect(core.call).toHaveBeenCalledExactlyOnceWith({ name: getterV2, args: [model, 16n] });
  expect(core.free).toHaveBeenCalledExactlyOnceWith({ pointer: 16n });
});
