import { describe, expect, it, vi } from 'vitest';
import type { AbiFunction, AbiRecord } from 'llama-cpp-browser-core/llama-cpp/host/abi';
import { attachQwen4RowPreparation } from './qwen4-rows';
import type { LlamaContext } from './native-handles';
import type { Core } from './core';

function fixture({ width }: { width: 4 | 8 }) {
  const name = 'llama_bicore_qwen4_prepare_rows_v1';
  const fn: AbiFunction = {
    name,
    export: `_${name}`,
    bridge: false,
    returnKind: 'signed',
    returnType: 'int32_t',
    abiType: { kind: 'integer', bits: 32, signed: true },
    parameters: [
      { name: 'ctx', cType: 'struct llama_context *', kind: 'pointer', abiType: { kind: 'pointer', bits: width * 8 } },
      { name: 'sampler', cType: 'const struct llama_sampler *', kind: 'pointer', abiType: { kind: 'pointer', bits: width * 8 } },
    ],
  };
  const offset = width === 4 ? 136 : 176;
  const params: AbiRecord = {
    name: 'llama_context_params',
    cType: 'struct llama_context_params',
    id: 0,
    alignment: width,
    size: offset + width,
    fields: [
      { name: 'ctx_other', kind: 'pointer', cType: 'struct llama_context *', id: 39, offset: offset - width, size: width, abiType: { kind: 'pointer', bits: width * 8 } },
      { name: 'bicore_qwen4_defer_rows', kind: 'boolean', cType: 'bool', id: 40, offset, size: 1, abiType: { kind: 'integer', bits: 8, signed: false } },
    ],
  };
  const schema = {
    functions: [fn],
    records: [params],
    pointerBytes: width,
    exports: [fn.export],
    constantValues: {
      LLAMA_BICORE_QWEN4_ROWS_FAILED_V1: '-1',
      LLAMA_BICORE_QWEN4_ROWS_UNAVAILABLE_V1: '0',
      LLAMA_BICORE_QWEN4_ROWS_DEFERRED_V1: '1',
      LLAMA_BICORE_QWEN4_ROWS_READY_V1: '2',
      LLAMA_BICORE_QWEN4_ROWS_CANCELLED_V1: '3',
      LLAMA_BICORE_QWEN4_ROWS_BUSY_V1: '4',
      LLAMA_BICORE_QWEN4_ROWS_UNSUPPORTED_SAMPLER_V1: '5',
    },
  };
  const module = { [fn.export]: vi.fn() };
  const invoker = { number: vi.fn(async () => 0) };
  return { schema, module, invoker, fn, params };
}

describe('optional row preparation ABI', () => {
  it.each([4, 8] as const)('separates queries and activations with %i-byte handles', async width => {
    const input = fixture({ width });
    const prepare = attachQwen4RowPreparation(input)!;
    const address = width === 8 ? 0x1_0000_0200n : 512n;
    const context = address as LlamaContext;
    const sampler = (address + 16n) as Parameters<NonNullable<Core['prepareQwen4Rows']>>[0]['sampler'];
    for (const [code, result] of [[0, 'unavailable'], [1, 'deferred'], [2, 'ready'], [3, 'cancelled'], [4, 'busy'], [5, 'unsupported-sampler']] as const) {
      input.invoker.number.mockResolvedValue(code);
      const query = prepare({ context, sampler: 0n });
      expect(input.invoker.number).toHaveBeenLastCalledWith({ name: input.fn.name, args: [context, 0n] });
      if (code > 2) {
        await expect(query).rejects.toThrow();
      } else {
        await expect(query).resolves.toBe(result);
      }
      const attempt = prepare({ context, sampler });
      expect(input.invoker.number).toHaveBeenLastCalledWith({ name: input.fn.name, args: [context, sampler] });
      if (code === 1) {
        await expect(attempt).rejects.toThrow();
      } else {
        await expect(attempt).resolves.toBe(result);
      }
    }
    for (const code of [-1, 6, NaN]) {
      input.invoker.number.mockResolvedValue(code);
      await expect(prepare({ context, sampler })).rejects.toThrow();
    }
    expect(input.module[input.fn.export]).not.toHaveBeenCalled();
  });

  it('ignores incomplete runtimes and inconsistent record tails', () => {
    const input = fixture({ width: 8 });
    const { fn, params, schema } = input;
    expect(attachQwen4RowPreparation({ ...input, module: {} })).toBeUndefined();
    for (const replacement of [
      { exports: [] }, { functions: [] }, { records: [] }, { constantValues: {} },
      { functions: [{ ...fn, bridge: true }] }, { functions: [{ ...fn, parameters: fn.parameters.slice(1) }] },
      { functions: [{ ...fn, parameters: [...fn.parameters].reverse() }] },
      { records: [{ ...params, fields: params.fields.slice(0, 1) }] },
      { records: [{ ...params, size: 176 }] },
      { records: [{ ...params, fields: [params.fields[0]!, { ...params.fields[1]!, offset: 177 }] }] },
    ]) {
      expect(attachQwen4RowPreparation({ ...input, schema: { ...schema, ...replacement } })).toBeUndefined();
    }
    expect(input.invoker.number).not.toHaveBeenCalled();
  });
});
