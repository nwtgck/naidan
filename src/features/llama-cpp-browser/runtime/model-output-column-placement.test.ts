import type { AbiFunction, AbiSchema, NativeCall } from 'llama-cpp-browser-core/llama-cpp/host/abi';
import { expect, it, vi } from 'vitest';
import { attachModelOutputColumnPlacementReader } from './model-output-column-placement';
import type { LlamaModel } from './native-handles';

const name = 'llama_model_get_output_column_placement';
const exportName = `_${name}`;
const model = 8n as LlamaModel;
const pointer = 16n;

function fixture({ pointerBytes, result, limit }: { pointerBytes: 4 | 8, result: number, limit: number | undefined }) {
  const fn: AbiFunction = {
    name,
    export: exportName,
    bridge: false,
    returnType: 'enum llama_model_output_column_placement',
    returnKind: 'signed',
    abiType: { kind: 'integer', bits: 32, signed: false },
    parameters: [
      { name: 'model', cType: 'const struct llama_model *', kind: 'pointer', abiType: { kind: 'pointer', bits: pointerBytes * 8 } },
      { name: 'limit', cType: 'uint32_t *', kind: 'pointer', abiType: { kind: 'pointer', bits: pointerBytes * 8 } },
    ],
  };
  const constantValues = {
    LLAMA_MODEL_OUTPUT_COLUMN_NOT_REQUESTED: '0',
    LLAMA_MODEL_OUTPUT_COLUMN_NOT_EVALUATED: '1',
    LLAMA_MODEL_OUTPUT_COLUMN_EVALUATED: '2',
  };
  const callbackMetadata: AbiSchema['callbackMetadata'] = { version: 2, getters: [{ name, export: exportName }] };
  const schema = { pointerBytes, functions: [fn], exports: [exportName], callbackMetadata, constants: Object.keys(constantValues), constantValues };
  const storage = new Uint8Array(8).subarray(4);
  const view = new DataView(storage.buffer, storage.byteOffset, storage.byteLength);
  return {
    schema,
    module: { [exportName]: vi.fn() },
    callSync: vi.fn(({ args }: NativeCall) => {
      expect(args).toEqual([model, pointer]);
      if (limit !== undefined) {
        view.setUint32(0, limit, true);
      }
      return result;
    }),
    tryAlloc: vi.fn<({ bytes }: { bytes: number }) => bigint | undefined>(() => pointer),
    bytes: vi.fn(() => storage),
    free: vi.fn(),
  };
}

it.each([4, 8] as const)('reads the ordinary output placement of a width-independent model under Wasm%s', pointerBytes => {
  const core = fixture({ pointerBytes, result: 1, limit: 0 });
  expect(attachModelOutputColumnPlacementReader(core)!({ model })).toEqual({ status: 'not-evaluated', effectiveLimit: 0 });
  expect(core.callSync).toHaveBeenCalledExactlyOnceWith({ name, args: [model, pointer] });
  expect(core.free).toHaveBeenCalledExactlyOnceWith({ pointer });
});

it.each([
  { result: 0, limit: 0, status: 'not-requested' },
  { result: 2, limit: 0, status: 'evaluated' },
  { result: 2, limit: 128, status: 'evaluated' },
])('distinguishes native placement $result and limit $limit from width independence', ({ result, limit, status }) => {
  const core = fixture({ pointerBytes: 8, result, limit });
  expect(attachModelOutputColumnPlacementReader(core)!({ model })).toEqual({ status, effectiveLimit: limit });
});

it.each([{ result: 3, limit: 0 }, { result: 1, limit: undefined }, { result: 1, limit: 128 }])('does not accept an unknown status or invalid independent limit $result/$limit', ({ result, limit }) => {
  const core = fixture({ pointerBytes: 8, result, limit });
  expect(attachModelOutputColumnPlacementReader(core)!({ model })).toBeUndefined();
  expect(core.free).toHaveBeenCalledExactlyOnceWith({ pointer });
});

it('leaves the placement unknown if temporary space is unavailable', () => {
  const core = fixture({ pointerBytes: 8, result: 1, limit: 0 });
  core.tryAlloc.mockReturnValue(undefined);
  expect(attachModelOutputColumnPlacementReader(core)!({ model })).toBeUndefined();
  expect(core.callSync).not.toHaveBeenCalled();
  expect(core.free).not.toHaveBeenCalled();
});

it('leaves the adapter unavailable with a missing or non-synchronous ABI declaration', () => {
  const core = fixture({ pointerBytes: 8, result: 1, limit: 0 });
  expect(attachModelOutputColumnPlacementReader({ ...core, module: {} })).toBeUndefined();
  expect(attachModelOutputColumnPlacementReader({ ...core, schema: { ...core.schema, functions: [] } })).toBeUndefined();
  expect(attachModelOutputColumnPlacementReader({ ...core, schema: { ...core.schema, callbackMetadata: { version: 2, getters: [] } } })).toBeUndefined();
  expect(core.tryAlloc).not.toHaveBeenCalled();
});
