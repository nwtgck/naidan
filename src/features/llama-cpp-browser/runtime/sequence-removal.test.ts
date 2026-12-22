import { describe, expect, it, vi } from 'vitest';
import type { AbiFunction } from 'llama-cpp-browser-core/llama-cpp/host/abi';
import type { LlamaContext } from './native-handles';
import { attachNewContextSequenceRemoval } from './sequence-removal';

function fixture({ pointerBytes }: { pointerBytes: 4 | 8 }) {
  const name = 'bicore_llama_sequence_removal_v1';
  const fn: AbiFunction = {
    name,
    export: `_${name}`,
    bridge: false,
    returnKind: 'signed',
    returnType: 'int32_t',
    abiType: { kind: 'integer', bits: 32, signed: true },
    parameters: [{ name: 'context', kind: 'pointer', cType: 'const struct llama_context *', abiType: { kind: 'pointer', bits: pointerBytes * 8 } }],
  };
  const schema = {
    functions: [fn],
    exports: [fn.export],
    pointerBytes,
    constantValues: { LLAMA_BICORE_REMOVAL_UNKNOWN_V1: '0', LLAMA_BICORE_REMOVAL_PARTIAL_V1: '1', LLAMA_BICORE_REMOVAL_FULL_ONLY_V1: '2' },
  };
  const invoker = { number: vi.fn(async () => 0) };
  const module = { [fn.export]: vi.fn() };
  return { schema, module, invoker, fn };
}

describe('optional sequence removal ABI', () => {
  it.each([4, 8] as const)('accepts recognized results via the native invoker for %i-byte pointers', async pointerBytes => {
    const { schema, module, invoker, fn } = fixture({ pointerBytes });
    const query = attachNewContextSequenceRemoval({ schema, module, invoker });
    const context = (pointerBytes === 8 ? 0x1_0000_0010n : 16n) as LlamaContext;
    for (const [code, result] of [[1, 'partial'], [2, 'full-only'], [0, undefined], [3, undefined], [-1, undefined]] as const) {
      invoker.number.mockResolvedValueOnce(code);
      await expect(query!({ context })).resolves.toBe(result);
      expect(invoker.number).toHaveBeenLastCalledWith({ name: fn.name, args: [context] });
    }
    expect(module[fn.export]).not.toHaveBeenCalled();
  });

  it('declines absent exports and incompatible declarations without calling native code', () => {
    const { schema, module, invoker, fn } = fixture({ pointerBytes: 8 });
    expect(attachNewContextSequenceRemoval({ schema, module: {}, invoker })).toBeUndefined();
    expect(attachNewContextSequenceRemoval({ schema: { ...schema, functions: [] }, module, invoker })).toBeUndefined();
    expect(attachNewContextSequenceRemoval({ schema: { ...schema, exports: [] }, module, invoker })).toBeUndefined();
    expect(attachNewContextSequenceRemoval({ schema: { ...schema, pointerBytes: 4 }, module, invoker })).toBeUndefined();
    expect(attachNewContextSequenceRemoval({ schema: { ...schema, constantValues: {} }, module, invoker })).toBeUndefined();
    for (const replacement of [{ ...fn, bridge: true }, { ...fn, parameters: [] }, { ...fn, abiType: { ...fn.abiType, bits: 64 } }]) {
      expect(attachNewContextSequenceRemoval({ schema: { ...schema, functions: [replacement] }, module, invoker })).toBeUndefined();
    }
    expect(invoker.number).not.toHaveBeenCalled();
  });
});
