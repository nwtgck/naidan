import type { AbiSchema, NativeCall } from 'llama-cpp-browser-core/llama-cpp/host/abi';
import { z } from 'zod';
import type { LlamaCppBrowserMemoryPolicy } from '@/01-models/llama-cpp-browser-memory-policy';
import { memoryPolicySchema } from '@/features/llama-cpp-browser/types';
import type { LlamaModel } from './native-handles';

const fields = [
  { name: 'requested_policy', kind: 'unsigned', offset: 0, size: 4 },
  { name: 'ple_placement', kind: 'unsigned', offset: 4, size: 4 },
  { name: 'reason', kind: 'unsigned', offset: 8, size: 4 },
  { name: 'ple_bytes', kind: 'u64', offset: 16, size: 8 },
] as const;
const embeddingField = { name: 'resident_embedding_bytes', kind: 'u64', offset: 24, size: 8 } as const;
const versions = [
  {
    name: 'llama_model_get_bicore_memory_placement_v2',
    recordName: 'llama_bicore_memory_placement_v2',
    size: 32,
    alignment: 8,
    fields: [...fields, embeddingField],
    reportsEmbedding: true,
  },
  {
    name: 'llama_model_get_bicore_memory_placement_v1',
    recordName: 'llama_bicore_memory_placement_v1',
    size: 24,
    alignment: undefined,
    fields,
    reportsEmbedding: false,
  },
] as const;
// The native IDs are stable even when the UI adds tiers between existing ones.
const policyForNativeId: Partial<Record<number, LlamaCppBrowserMemoryPolicy>> = {
  0: 'balanced',
  1: 'memory-saving',
  2: 'speed-priority',
};

const byteCountSchema = z.string().regex(/^(?:0|[1-9][0-9]{0,19})$/);
export const modelMemoryPlacementSchema = z.object({
  requestedPolicy: memoryPolicySchema,
  plePlacement: z.enum(['unchanged', 'file-backed', 'gpu-resident']),
  reason: z.enum(['none', 'unsupported', 'device-limits', 'allocation-failed']),
  pleBytes: byteCountSchema,
  residentEmbeddingBytes: byteCountSchema.optional(),
}).strict();

export function attachModelMemoryPlacementReader({ schema, module, call, tryAlloc, bytes, free }: {
  schema: Pick<AbiSchema, 'functions' | 'records' | 'exports'>, module: object,
  call: ({ name, args }: { name: string, args: NativeCall['args'] }) => Promise<unknown>,
  tryAlloc: ({ bytes }: { bytes: number }) => bigint | undefined,
  bytes: ({ pointer, length }: { pointer: bigint, length: number }) => Uint8Array,
  free: ({ pointer }: { pointer: bigint }) => void,
}) {
  // Select once so all reported values come from a single native snapshot.
  const abi = versions.find(({ name, recordName, size, alignment, fields: expectedFields }) => {
    const fn = schema.functions.find(candidate => candidate.name === name);
    const record = schema.records.find(candidate => candidate.name === recordName);
    const pointees = ['llama_model*', `${recordName}*`];
    return fn?.export === `_${name}` && schema.exports.includes(fn.export)
      && typeof Reflect.get(module, fn.export) === 'function' && !fn.bridge && fn.returnKind === 'boolean'
      && fn.parameters.length === pointees.length && fn.parameters.every((parameter, index) => parameter.kind === 'pointer'
        && parameter.cType.replace(/\b(?:const|struct)\s+/g, '').replace(/\s+/g, '') === pointees[index])
      && record?.size === size && (alignment === undefined || record.alignment === alignment) && record.fields.length === expectedFields.length
      && expectedFields.every(expected => record.fields.some(field => field.name === expected.name && field.kind === expected.kind
        && field.offset === expected.offset && field.size === expected.size));
  });
  if (!abi) {
    return undefined;
  }
  return async ({ model }: { model: LlamaModel }): Promise<z.infer<typeof modelMemoryPlacementSchema> | undefined> => {
    const pointer = tryAlloc({ bytes: abi.size });
    if (pointer === undefined) {
      return undefined;
    }
    try {
      const found = await call({ name: abi.name, args: [model, pointer] });
      if (found !== true && found !== 1) {
        return undefined;
      }
      const span = bytes({ pointer, length: abi.size });
      const view = new DataView(span.buffer, span.byteOffset, span.byteLength);
      const parsed = modelMemoryPlacementSchema.safeParse({
        requestedPolicy: policyForNativeId[view.getUint32(fields[0].offset, true)],
        plePlacement: modelMemoryPlacementSchema.shape.plePlacement.options[view.getUint32(fields[1].offset, true)],
        reason: modelMemoryPlacementSchema.shape.reason.options[view.getUint32(fields[2].offset, true)],
        pleBytes: view.getBigUint64(fields[3].offset, true).toString(),
        ...(abi.reportsEmbedding ? { residentEmbeddingBytes: view.getBigUint64(embeddingField.offset, true).toString() } : {}),
      });
      return parsed.success ? parsed.data : undefined;
    } finally {
      free({ pointer });
    }
  };
}

// Export internal state and logic used only for testing here. Do not reference these in production logic.
// ESLint-required for TypeScript modules.
export const TEST_ONLY = {
};
