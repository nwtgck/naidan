import { z } from 'zod';

// Ephemeral Worker messages, never persisted. Keep native uint64 values exact
// across the transport and UI; these categories must not be added into VRAM.
const uint64Schema = z.string().refine(value => /^(0|[1-9]\d{0,19})$/.test(value) && BigInt(value) <= 18446744073709551615n);
const capacitySchema = z.number().int().nonnegative().max(Number.MAX_SAFE_INTEGER);
const imageRuntimeProfileSchema = z.string().min(1).max(80);
export const imageEngineSnapshotSchema = z.object({
  type: z.literal('naidan-image-engine-snapshot-v1'),
  collectedAt: capacitySchema,
  profile: imageRuntimeProfileSchema,
  source: z.string().regex(/^[a-f0-9]{40}$/),
  modelVersion: z.string().max(256),
  wasmCapacityBytes: capacitySchema,
  fileReadCacheBytes: capacitySchema,
  runtime: z.object({
    nThreads: z.number().int(),
    runnersReady: z.boolean(),
    eagerLoad: z.boolean(),
    mmap: z.boolean(),
    prefetch: z.boolean(),
    segmentedCompute: z.boolean(),
    autoFit: z.boolean(),
  }).strict(),
  memory: z.object({
    registeredTensorCount: uint64Schema,
    registeredTensorBytes: uint64Schema,
    managerHostBufferCount: uint64Schema,
    managerHostBufferBytes: uint64Schema,
    managerDeviceBufferCount: uint64Schema,
    managerDeviceBufferBytes: uint64Schema,
    trackedRuntimeCpuBytes: uint64Schema,
    trackedRuntimeNonCpuBytes: uint64Schema,
    trackedRuntimeUnknownBytes: uint64Schema,
    saturated: z.boolean(),
  }).strict(),
  // Requested context configuration, not proof of node/device placement.
  requested: z.object({
    nThreads: z.number().int(),
    computeBackend: z.string().max(512),
    paramsBackend: z.string().max(512),
    maxVram: z.string().max(512),
    flashAttention: z.boolean(),
    diffusionFlashAttention: z.boolean(),
    bf16WeightType: z.enum(['f16', 'f32', 'bf16', 'other']),
    conditioningCacheSize: z.number().int(),
  }).strict(),
}).strict();
export type ImageEngineSnapshot = z.infer<typeof imageEngineSnapshotSchema>;
export const imageEngineInspectionSchema = z.discriminatedUnion('status', [
  z.object({ status: z.literal('ready'), snapshot: imageEngineSnapshotSchema }).strict(),
  z.object({ status: z.literal('unavailable'), reason: z.enum(['not-loaded', 'busy', 'unsupported', 'released']) }).strict(),
  z.object({ status: z.literal('failed'), message: z.string().max(1024), disposition: z.enum(['retryable', 'retire-worker']) }).strict(),
]);
export type ImageEngineInspection = z.infer<typeof imageEngineInspectionSchema>;

export const imageResourceMemorySchema = z.object({
  wasmCapacityBytes: capacitySchema,
  loadedModelCount: z.literal(1),
  runtimeProfiles: z.tuple([imageRuntimeProfileSchema]),
  trackedDeviceBufferBytes: uint64Schema.optional(),
}).strict();
export type ImageResourceMemory = z.infer<typeof imageResourceMemorySchema>;

export function getImageResourceMemory({ inspection }: { inspection: ImageEngineInspection }): ImageResourceMemory | undefined {
  switch (inspection.status) {
  case 'ready': break;
  case 'unavailable': case 'failed': return undefined;
  default: {
    const exhaustive: never = inspection;
    return exhaustive;
  }
  }
  const { profile, wasmCapacityBytes, memory } = inspection.snapshot;
  return {
    wasmCapacityBytes,
    // A ready native image context contains one primary model and its component weights.
    loadedModelCount: 1,
    runtimeProfiles: [profile],
    ...(memory.saturated ? {} : { trackedDeviceBufferBytes: memory.managerDeviceBufferBytes }),
  };
}

export const TEST_ONLY = {
};
