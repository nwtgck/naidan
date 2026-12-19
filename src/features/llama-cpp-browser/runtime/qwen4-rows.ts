import type { AbiSchema, NativeInvoker } from 'llama-cpp-browser-core/llama-cpp/host/abi';
import type { LowLevelFunctions } from 'llama-cpp-browser-core/llama-cpp/api/functions';
import type { LlamaContext } from './native-handles';

const name = 'llama_bicore_qwen4_prepare_rows_v1';
const statuses = ['FAILED', 'UNAVAILABLE', 'DEFERRED', 'READY', 'CANCELLED', 'BUSY', 'UNSUPPORTED_SAMPLER'] as const;
type Sampler = Parameters<LowLevelFunctions['llama_sampler_sample']>[0];

// A matching field alone cannot establish that a deferred context can ever
// become usable. Require the whole optional ABI before changing any defaults.
export function attachQwen4RowPreparation({ schema, module, invoker }: {
  schema: Pick<AbiSchema, 'functions' | 'exports' | 'records' | 'constantValues' | 'pointerBytes'>,
  module: object,
  invoker: Pick<NativeInvoker, 'number'>,
}) {
  const fn = schema.functions.find(entry => entry.name === name);
  const params = schema.records.find(entry => entry.name === 'llama_context_params');
  const field = params?.fields.at(-1);
  const previous = params?.fields.at(-2);
  const width = schema.pointerBytes;
  if (!fn || fn.bridge || fn.export !== `_${name}` || !schema.exports.includes(fn.export)
    || typeof Reflect.get(module, fn.export) !== 'function'
    || fn.returnKind !== 'signed' || fn.abiType.kind !== 'integer' || fn.abiType.bits !== 32 || !fn.abiType.signed
    || fn.parameters.length !== 2 || fn.parameters[0]?.cType !== 'struct llama_context *'
    || fn.parameters[1]?.cType !== 'const struct llama_sampler *'
    || !fn.parameters.every(parameter => parameter.kind === 'pointer' && parameter.abiType.kind === 'pointer'
      && parameter.abiType.bits === width * 8 && !parameter.abiType.callback)
    || !statuses.every((status, index) => schema.constantValues[`LLAMA_BICORE_QWEN4_ROWS_${status}_V1`] === String(index - 1))
    || !params || params.alignment !== width || previous?.name !== 'ctx_other' || previous.kind !== 'pointer'
    || previous.size !== width || field?.name !== 'bicore_qwen4_defer_rows' || field.cType !== 'bool'
    || field.kind !== 'boolean' || field.size !== 1 || field.abiType.kind !== 'integer' || field.abiType.bits !== 8
    || field.offset !== previous.offset + width || params.size !== field.offset + width) {
    return undefined;
  }
  // Pass zero only for the read-only query. Both calls use the serialized
  // invoker, since an actual preparation can suspend while borrowing sampler.
  return async ({ context, sampler }: { context: LlamaContext, sampler: Sampler }) => {
    const status = await invoker.number({ name, args: [context, sampler] });
    switch (status) {
    case 0: return 'unavailable' as const;
    case 1: if (!sampler) {
      return 'deferred' as const;
    }
      break;
    case 2: return 'ready' as const;
    case 3: if (sampler) {
      return 'cancelled' as const;
    }
      break;
    case 4: if (sampler) {
      return 'busy' as const;
    }
      break;
    case 5: if (sampler) {
      return 'unsupported-sampler' as const;
    }
      break;
    }
    throw new Error(`Qwen4 row preparation failed (${status})`);
  };
}

export const TEST_ONLY = {
};
