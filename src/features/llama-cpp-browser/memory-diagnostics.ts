import { z } from 'zod';
import { profileSchema } from './types';

export const memoryCheckpointSchema = z.enum(['runtime-ready', 'before-model-load', 'model-loaded', 'model-load-failed', 'context-ready', 'prefill-start', 'prefill-complete', 'decode', 'generation-complete', 'generation-interrupted', 'generation-cleaned', 'model-released', 'runtime-released', 'measurement-ended']);
export type MemoryCheckpoint = z.infer<typeof memoryCheckpointSchema>;
const gpuCapabilitySnapshotSchema = z.object({
  capture: z.enum(['device-created', 'retained-device']),
  adapterVendor: z.discriminatedUnion('status', [
    z.object({ status: z.literal('available'), value: z.string().max(256), length: z.number().int().nonnegative().max(Number.MAX_SAFE_INTEGER), truncated: z.boolean() }).strict(),
    z.object({ status: z.literal('unavailable'), reason: z.enum(['adapter-unavailable', 'info-unavailable', 'vendor-unavailable', 'invalid-type', 'read-failed']) }).strict(),
  ]),
  wgslLanguageFeatures: z.discriminatedUnion('status', [
    z.object({ status: z.literal('available'), packed_4x8_integer_dot_product: z.boolean() }).strict(),
    z.object({ status: z.literal('unavailable'), reason: z.enum(['gpu-unavailable', 'property-unavailable', 'invalid-value', 'read-failed']) }).strict(),
  ]),
}).strict();
export type GpuCapabilitySnapshot = z.infer<typeof gpuCapabilitySnapshotSchema>;
// Only metadata exposed by the adapter/device actually selected by the runtime.
const gpuMetadataSchema = z.object({
  // Optional for older exports and requests without diagnostic observation.
  capabilitySnapshot: gpuCapabilitySnapshotSchema.optional(),
  adapterInfo: z.object({
    vendor: z.string().min(1).max(256).optional(),
    architecture: z.string().min(1).max(256).optional(),
    device: z.string().min(1).max(256).optional(),
    description: z.string().min(1).max(256).optional(),
    subgroupMinSize: z.number().int().nonnegative().max(Number.MAX_SAFE_INTEGER).optional(),
    subgroupMaxSize: z.number().int().nonnegative().max(Number.MAX_SAFE_INTEGER).optional(),
  }).strict().optional(),
  fallbackAdapter: z.boolean().optional(),
  adapterFeatures: z.array(z.string().max(128)).max(128).optional(),
  deviceFeatures: z.array(z.string().max(128)).max(128).optional(),
  deviceLimits: z.record(z.string().max(64), z.number().finite().nonnegative()).optional(),
}).strict();
export type GpuMetadata = z.infer<typeof gpuMetadataSchema>;
// Wall time until EXISTING completion promises settle, never GPU kernel time.
const gpuQueueSchema = z.object({
  submitCount: z.number().int().nonnegative().max(Number.MAX_SAFE_INTEGER),
  completionWaitCount: z.number().int().nonnegative().max(Number.MAX_SAFE_INTEGER),
  completionWaitResolved: z.number().int().nonnegative().max(Number.MAX_SAFE_INTEGER),
  completionWaitRejected: z.number().int().nonnegative().max(Number.MAX_SAFE_INTEGER),
  completionWaitPending: z.number().int().nonnegative().max(Number.MAX_SAFE_INTEGER),
  completionWaitUnobserved: z.number().int().nonnegative().max(Number.MAX_SAFE_INTEGER),
  completionWaitDurationMs: z.number().finite().nonnegative().optional(),
  longestCompletionWaitDurationMs: z.number().finite().nonnegative().optional(),
}).strict();
export type GpuQueueObservation = z.infer<typeof gpuQueueSchema>;

const allocationCount = z.number().int().nonnegative().max(Number.MAX_SAFE_INTEGER);
const allocationPhaseSchema = z.enum(['runtime-setup', 'model-load', 'context-initialization', 'prefill', 'decode', 'cleanup']);
const allocationFamilySchema = z.enum(['tensor-buffer', 'row-cache', 'resident-rows', 'undo', 'logits', 'window', 'upload-buffer', 'unknown']);
const byFamilySchema = z.partialRecord(allocationFamilySchema, allocationCount);
export type GpuAllocationPhase = z.infer<typeof allocationPhaseSchema>;
export type GpuAllocationFamily = z.infer<typeof allocationFamilySchema>;

const nativeBufferOwnersSchema = z.object({
  bytes: allocationCount,
  buffers: allocationCount,
  handles: allocationCount,
  byFamily: byFamilySchema,
}).strict();
const gpuNativeBufferOwnershipSchema = z.object({
  kind: z.literal('emdawn-native-buffer-handles'),
  owners: nativeBufferOwnersSchema,
  phases: z.array(z.object({
    phase: allocationPhaseSchema,
    startBytes: allocationCount,
    lastObservedBytes: allocationCount,
    peakBytes: allocationCount,
    peakByFamily: byFamilySchema,
  }).strict()).max(6),
  coverage: z.object({
    invalidBuffers: allocationCount,
    untrackedBuffers: allocationCount,
    unmatchedReleases: allocationCount,
    retainedHandles: allocationCount,
    releasedHandles: allocationCount,
    deduplicatedHandles: allocationCount,
  }).strict(),
}).strict();
export type GpuNativeBufferOwnership = z.infer<typeof gpuNativeBufferOwnershipSchema>;

const residentUploadEvidenceSchema = z.object({
  attempts: z.array(z.object({
    gpuAllocationRequestedBytes: allocationCount.optional(),
    wasmStagingPeakBytes: allocationCount,
    readBytes: allocationCount,
    writtenBytes: allocationCount,
    checkedAndDrainedBytes: allocationCount,
    uploadedBytes: allocationCount.optional(),
    drainWaits: allocationCount,
    drainWallMs: z.number().finite().nonnegative(),
    uploadCleanupReached: z.boolean(),
    commitAttempted: z.literal(true).optional(),
    committed: z.boolean(),
    failure: z.object({
      stage: z.enum(['allocate', 'allocate-out-of-memory', 'staging-out-of-memory', 'read', 'drain', 'upload', 'upload-out-of-memory', 'cancelled', 'device-limits', 'unsupported', 'commit', 'commit-out-of-memory']),
      bytes: allocationCount.optional(),
      nativeOwners: nativeBufferOwnersSchema.optional(),
    }).strict().optional(),
  }).strict()).max(8),
  omittedAttempts: allocationCount,
  rejectedEvents: allocationCount,
}).strict();
export type GpuResidentUploadEvidence = z.infer<typeof residentUploadEvidenceSchema>;

const gpuAllocationEvidenceSchema = z.object({
  kind: z.literal('gpu-buffer-created-minus-explicitly-destroyed'),
  deviceEnded: z.boolean(),
  cleanupReached: z.boolean(),
  outstandingBytes: allocationCount,
  outstandingByFamily: byFamilySchema,
  nativeOwnership: gpuNativeBufferOwnershipSchema.optional(),
  residentUploadNative: residentUploadEvidenceSchema.optional(),
  residentRowUploads: z.object({
    writeCalls: allocationCount,
    writtenBytes: allocationCount,
    writtenBytesAtResolvedWait: allocationCount,
    waitCalls: allocationCount,
    resolvedWaits: allocationCount,
    rejectedWaits: allocationCount,
    unobservedWaits: allocationCount,
  }).strict().optional(),
  phases: z.array(z.object({
    phase: allocationPhaseSchema,
    startBytes: allocationCount,
    lastObservedBytes: allocationCount,
    peakBytes: allocationCount,
    peakByFamily: byFamilySchema,
    createdBytes: allocationCount,
    explicitlyDestroyedBytes: allocationCount,
    largestReturnedBufferBytes: allocationCount,
  }).strict()).max(6),
  failures: z.array(z.object({
    phase: allocationPhaseSchema,
    kind: z.enum(['out-of-memory', 'validation', 'internal', 'unclassified', 'device-lost', 'create-threw', 'native-buffer-allocation']),
    source: z.enum(['error-scope', 'uncaptured-error', 'device-lost', 'create-buffer', 'native-diagnostic']),
    candidateBuffer: z.object({ bytes: allocationCount, usage: allocationCount, family: allocationFamilySchema }).strict().optional(),
    nativeOwners: nativeBufferOwnersSchema.optional(),
    notExplicitlyDestroyedBytes: allocationCount,
    notExplicitlyDestroyedByFamily: byFamilySchema,
  }).strict()).max(16),
  coverage: z.object({
    returnedBuffers: allocationCount,
    invalidMetadata: allocationCount,
    destroyHooksInstalled: allocationCount,
    destroyHooksUnavailable: allocationCount,
    explicitDestroys: allocationCount,
    droppedErrorScopes: allocationCount,
    droppedFailures: allocationCount,
    observationErrors: allocationCount,
  }).strict(),
}).strict();
export type GpuAllocationEvidence = z.infer<typeof gpuAllocationEvidenceSchema>;

// Requested API traffic, not live allocation or physical GPU memory.
const gpuRequestsSchema = z.object({
  metadata: gpuMetadataSchema.optional(),
  queue: gpuQueueSchema.optional(),
  allocations: gpuAllocationEvidenceSchema.optional(),
  bufferCount: z.number().int().nonnegative().max(Number.MAX_SAFE_INTEGER),
  bufferBytes: z.number().int().nonnegative().max(Number.MAX_SAFE_INTEGER),
  writeCount: z.number().int().nonnegative().max(Number.MAX_SAFE_INTEGER),
  writeBytes: z.number().int().nonnegative().max(Number.MAX_SAFE_INTEGER),
  largestWriteBytes: z.number().int().nonnegative().max(Number.MAX_SAFE_INTEGER),
  writesAtLeast4MiB: z.number().int().nonnegative().max(Number.MAX_SAFE_INTEGER),
}).strict();
export type GpuRequests = z.infer<typeof gpuRequestsSchema>;

export const memoryDiagnosticSchema = z.object({
  kind: z.literal('naidan-llama-cpp-memory'),
  instanceId: z.string().min(1).max(128),
  profile: profileSchema,
  checkpoint: memoryCheckpointSchema,
  gpuRequests: gpuRequestsSchema.optional(),
  capacityBytes: z.number().int().nonnegative().max(Number.MAX_SAFE_INTEGER),
  timestamp: z.number().finite().nonnegative(),
}).strict();
export type MemoryDiagnostic = z.infer<typeof memoryDiagnosticSchema>;

// Export internal state and logic used only for testing here. Do not reference these in production logic.
// ESLint-required for TypeScript modules.
export const TEST_ONLY = {
};
