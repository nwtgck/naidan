import type { AbiSchema, createAbiCaller } from 'llama-cpp-browser-core/llama-cpp/host/abi';
import type { LlamaModel } from './native-handles';

const name = 'llama_model_get_output_column_placement';
const statuses = [
  { status: 'not-requested', constant: 'LLAMA_MODEL_OUTPUT_COLUMN_NOT_REQUESTED', value: 0 },
  { status: 'not-evaluated', constant: 'LLAMA_MODEL_OUTPUT_COLUMN_NOT_EVALUATED', value: 1 },
  { status: 'evaluated', constant: 'LLAMA_MODEL_OUTPUT_COLUMN_EVALUATED', value: 2 },
] as const;

export function attachModelOutputColumnPlacementReader({ schema, module, callSync, tryAlloc, bytes, free }: {
  schema: Pick<AbiSchema, 'pointerBytes' | 'functions' | 'exports' | 'callbackMetadata' | 'constants' | 'constantValues'>,
  module: object,
  callSync: ReturnType<typeof createAbiCaller>['callSync'],
  tryAlloc: ({ bytes }: { bytes: number }) => bigint | undefined,
  bytes: ({ pointer, length }: { pointer: bigint, length: number }) => Uint8Array,
  free: ({ pointer }: { pointer: bigint }) => void,
}) {
  const fn = schema.functions.find(candidate => candidate.name === name);
  const parameterTypes = ['conststructllama_model*', 'uint32_t*'];
  if (!fn || fn.export !== `_${name}` || !schema.exports.includes(fn.export)
    || !schema.callbackMetadata.getters.some(entry => entry.name === name && entry.export === fn.export)
    || typeof Reflect.get(module, fn.export) !== 'function' || fn.bridge
    || fn.returnType !== 'enum llama_model_output_column_placement' || fn.returnKind !== 'signed'
    || fn.abiType.kind !== 'integer' || fn.abiType.bits !== 32
    || fn.parameters.length !== parameterTypes.length || fn.parameters.some((parameter, i) => parameter.kind !== 'pointer'
      || parameter.abiType.kind !== 'pointer' || parameter.abiType.bits !== schema.pointerBytes * 8
      || parameter.cType.replace(/\s+/g, '') !== parameterTypes[i])
    || statuses.some(entry => !schema.constants.includes(entry.constant) || schema.constantValues[entry.constant] !== String(entry.value))) {
    return undefined;
  }
  return ({ model }: { model: LlamaModel }) => {
    // The core allocator enforces idle access, including for this synchronous getter.
    const pointer = tryAlloc({ bytes: 4 });
    if (pointer === undefined) {
      return undefined;
    }
    try {
      const span = bytes({ pointer, length: 4 });
      const view = new DataView(span.buffer, span.byteOffset, span.byteLength);
      // Stale or unwritten output must not look like an ordinary zero limit.
      view.setUint32(0, 0xffffffff, true);
      const result = callSync({ name, args: [model, pointer] });
      const placement = statuses.find(entry => entry.value === result);
      const effectiveLimit = view.getUint32(0, true);
      if (!placement || (placement.status !== 'evaluated' && effectiveLimit !== 0)) {
        return undefined;
      }
      return { status: placement.status, effectiveLimit };
    } finally {
      free({ pointer });
    }
  };
}

export const TEST_ONLY = {
};
