import type { AbiSchema, NativeInvoker } from 'llama-cpp-browser-core/llama-cpp/host/abi';
import type { LlamaContext } from './native-handles';

const name = 'bicore_llama_sequence_removal_v1';

/** Optional in older packages. This predicts a suffix edit after successful
 * decode. Only the owner can establish that the context was just created. */
export function attachNewContextSequenceRemoval({ schema, module, invoker }: {
  schema: Pick<AbiSchema, 'functions' | 'exports' | 'constantValues' | 'pointerBytes'>,
  module: object,
  invoker: Pick<NativeInvoker, 'number'>,
}) {
  const fn = schema.functions.find(entry => entry.name === name);
  const context = fn?.parameters[0];
  if (!fn || fn.bridge || fn.export !== `_${name}` || !schema.exports.includes(fn.export)
    || typeof Reflect.get(module, fn.export) !== 'function'
    || fn.returnKind !== 'signed' || fn.abiType.kind !== 'integer' || fn.abiType.bits !== 32 || !fn.abiType.signed
    || fn.parameters.length !== 1 || context?.kind !== 'pointer' || context.abiType.kind !== 'pointer'
    || context.abiType.bits !== schema.pointerBytes * 8 || context.cType !== 'const struct llama_context *'
    || schema.constantValues.LLAMA_BICORE_REMOVAL_UNKNOWN_V1 !== '0'
    || schema.constantValues.LLAMA_BICORE_REMOVAL_PARTIAL_V1 !== '1'
    || schema.constantValues.LLAMA_BICORE_REMOVAL_FULL_ONLY_V1 !== '2') {
    return undefined;
  }
  return async ({ context }: { context: LlamaContext }): Promise<'partial' | 'full-only' | undefined> => {
    switch (await invoker.number({ name, args: [context] })) {
    case 1: return 'partial';
    case 2: return 'full-only';
    default: return undefined;
    }
  };
}

// Export internal state and logic used only for testing here. Do not reference these in production logic.
// ESLint-required for TypeScript modules.
export const TEST_ONLY = {
};
