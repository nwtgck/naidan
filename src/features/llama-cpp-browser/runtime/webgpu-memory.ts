import type { AbiSchema } from 'llama-cpp-browser-core/llama-cpp/host/abi';
import type { BrowserInferenceWebGpuBufferCapacity } from '@/01-models/browser-inference-resources';

const name = 'bicore_llama_get_webgpu_memory_v1';
const recordName = 'llama_webgpu_memory_v1';
const header = ['version', 'struct_size', 'available_bits', 'flags'] as const;
const labels = ['weightsBytes', 'stateBytes', 'computeBytes', 'kvCacheBytes'] as const;
const fields = ['weights_bytes', 'state_bytes', 'compute_bytes', 'kv_cache_bytes'] as const;

export function attachWebGpuMemoryReader({ schema, module, callSync, assertIdle, tryAlloc, bytes, free }: {
  schema: AbiSchema, module: object,
  callSync: ({ name, args }: { name: string, args: (number | bigint)[] }) => unknown,
  assertIdle: () => void,
  tryAlloc: ({ bytes }: { bytes: number }) => bigint | undefined,
  bytes: ({ pointer, length }: { pointer: bigint, length: number }) => Uint8Array,
  free: ({ pointer }: { pointer: bigint }) => void,
}) {
  const fn = schema.functions.find(candidate => candidate.name === name);
  const record = schema.records.find(candidate => candidate.name === recordName);
  const kinds = ['pointer', 'pointer', 'pointer', 'unsigned'];
  if (schema.pointerBytes !== 8 || !fn || fn.export !== `_${name}` || !schema.exports.includes(fn.export)
    || !schema.callbackMetadata.getters.some(entry => entry.name === name && entry.export === fn.export)
    || typeof Reflect.get(module, fn.export) !== 'function' || fn.bridge || fn.returnKind !== 'signed'
    || fn.abiType.kind !== 'integer' || fn.abiType.bits !== 32 || !fn.abiType.signed
    || fn.parameters.length !== kinds.length || fn.parameters.some((parameter, index) => parameter.kind !== kinds[index])
    || !record || record.size !== 48 || record.fields.length !== 8) {
    return undefined;
  }
  const canonical = ({ type }: { type: string }) => type.replace(/\b(?:const|struct)\s+/g, '').replace(/\s+/g, '');
  const types = ['llama_model*', 'llama_context*', `${recordName}*`, 'uint32_t'];
  if (fn.parameters.some((parameter, index) => canonical({ type: parameter.cType }) !== types[index])) {
    return undefined;
  }
  const layouts = [...header, ...fields].map((field, index) => {
    const layout = record.fields.find(candidate => candidate.name === field);
    const size = index < header.length ? 4 : 8;
    const kind = index < header.length ? 'unsigned' : 'u64';
    return layout && layout.size === size && layout.kind === kind && Number.isSafeInteger(layout.offset) && layout.offset >= 0
      && layout.offset % size === 0 && layout.offset + size <= record.size ? layout : undefined;
  });
  if (layouts.some(layout => layout === undefined)
    || layouts.some((layout, index) => layouts.slice(index + 1).some(other => layout!.offset < other!.offset + other!.size && other!.offset < layout!.offset + layout!.size))) {
    return undefined;
  }
  const offsets = layouts.map(layout => layout!.offset);
  return ({ model, context, hasProjector }: { model: bigint, context: bigint, hasProjector: boolean }): BrowserInferenceWebGpuBufferCapacity => {
    // This native call is synchronous and idle-only. Preserve inference
    // throughput by collecting existing metadata without waiting on the GPU.
    assertIdle();
    const pointer = tryAlloc({ bytes: record.size });
    if (pointer === undefined) {
      return { status: 'unavailable' };
    }
    try {
      if (callSync({ name, args: [model, context, pointer, record.size] }) !== 1) {
        return { status: 'unavailable' };
      }
      const span = bytes({ pointer, length: record.size });
      const view = new DataView(span.buffer, span.byteOffset, span.byteLength);
      const [version, size, bits, flags] = offsets.slice(0, header.length).map(offset => view.getUint32(offset, true));
      if (version !== 1 || size !== record.size || bits === undefined || flags === undefined || bits > 15 || (bits & 7) === 0 || flags > 1) {
        return { status: 'unavailable' };
      }
      const [weights, state, compute, kv] = offsets.slice(header.length).map((offset, index) => (bits & (1 << index)) === 0 ? undefined : view.getBigUint64(offset, true));
      if (kv !== undefined && (state === undefined || kv > state)) {
        return { status: 'unavailable' };
      }
      const tracked = (weights ?? 0n) + (state ?? 0n) + (compute ?? 0n);
      if (tracked > 0xffffffffffffffffn) {
        return { status: 'unavailable' };
      }
      const allocations = [weights, state, compute, kv];
      const breakdown = Object.fromEntries(labels.flatMap((field, index) => {
        const value = allocations[index];
        return value === undefined ? [] : [[field, value.toString()]];
      }));
      return { status: flags || hasProjector || (bits & 7) !== 7 ? 'partial' : 'measured', trackedBytes: tracked.toString(), ...breakdown };
    } finally {
      free({ pointer });
    }
  };
}

export const TEST_ONLY = {
};
