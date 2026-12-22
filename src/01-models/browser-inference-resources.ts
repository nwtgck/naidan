import { z } from 'zod';

export type BrowserInferenceResourceStatus = 'unavailable' | 'idle' | 'resident' | 'busy';
export type BrowserInferenceResourceReleaseResult = 'released' | 'idle' | 'busy' | 'failed';
export type BrowserInferenceLoadedModel = {
  resourceId: string,
  modelId?: string,
  role?: 'image' | 'speech_dialogue' | 'speech_recognition',
};
export type BrowserInferenceLoadedModels = {
  loadedModelCount: number,
  modelIds?: readonly string[],
  modelAllocations?: readonly (BrowserInferenceAllocationIdentity & { resourceId: string })[],
  models?: readonly BrowserInferenceLoadedModel[],
};
export const browserInferenceBuffersSchema = z.strictObject({
  gpuBytes: z.number().int().nonnegative().safe(),
  cpuBytes: z.number().int().nonnegative().safe(),
});
export type BrowserInferenceBuffers = z.infer<typeof browserInferenceBuffersSchema>;
export type BrowserInferenceModelActivity = {
  modelAllocations?: BrowserInferenceLoadedModels['modelAllocations'],
  buffers?: readonly (BrowserInferenceBuffers & { resourceId: string })[],
  loadingModels?: readonly BrowserInferenceLoadedModel[],
  runningModels?: readonly BrowserInferenceLoadedModel[],
  runningResourceIds?: readonly string[],
};
const uint64Bytes = z.string().refine(value => /^(0|[1-9]\d{0,19})$/.test(value) && BigInt(value) <= 0xffffffffffffffffn, { abort: true });
export const webGpuBufferCapacitySchema = z.union([
  z.strictObject({
    status: z.enum(['measured', 'partial']),
    trackedBytes: uint64Bytes,
    weightsBytes: uint64Bytes.optional(),
    stateBytes: uint64Bytes.optional(),
    kvCacheBytes: uint64Bytes.optional(),
    computeBytes: uint64Bytes.optional(),
    projectorBytes: uint64Bytes.optional(),
  }).refine(value => (value.kvCacheBytes === undefined || (value.stateBytes !== undefined && BigInt(value.kvCacheBytes) <= BigInt(value.stateBytes)))
    && [value.weightsBytes, value.stateBytes, value.computeBytes, value.projectorBytes].reduce<bigint>((sum, bytes) => sum + (bytes === undefined ? 0n : BigInt(bytes)), 0n) <= BigInt(value.trackedBytes)),
  z.strictObject({ status: z.enum(['not_used', 'unsupported', 'unavailable']) }),
]);
export type BrowserInferenceWebGpuBufferCapacity = z.infer<typeof webGpuBufferCapacitySchema>;
export type BrowserInferenceAllocationIdentity = { runtimeId: string, allocationId: string };
export type BrowserInferenceModelMemory = { resourceId: string, webGpu: BrowserInferenceWebGpuBufferCapacity };
export type BrowserInferenceAllocationMemory = BrowserInferenceModelMemory & BrowserInferenceAllocationIdentity & { cpuBytes?: number };
export type BrowserInferenceResourceSnapshot = {
  wasmCapacityBytes?: number,
  runtimeProfiles?: readonly string[],
  trackedDeviceBufferBytes?: string,
  loadedModelCount?: number,
  modelIds?: readonly string[],
  models?: readonly BrowserInferenceModelMemory[],
  allocations?: readonly BrowserInferenceAllocationMemory[],
  webGpu?: BrowserInferenceWebGpuBufferCapacity,
};

export type BrowserInferenceResourceControl = {
  getStatus(): BrowserInferenceResourceStatus,
  getLoadedModels?(): BrowserInferenceLoadedModels | undefined,
  getModelActivity?(): BrowserInferenceModelActivity | undefined,
  subscribe({ listener }: { listener(): void }): () => void,
  release(): Promise<BrowserInferenceResourceReleaseResult>,
  releaseModel?({ resourceId, idleOnly }: { resourceId: string, idleOnly?: true }): Promise<BrowserInferenceResourceReleaseResult>,
  readMemorySnapshot?(): Promise<BrowserInferenceResourceSnapshot | undefined>,
  inspectMemory?(): Promise<BrowserInferenceResourceSnapshot | undefined>,
};

export const TEST_ONLY = {
};
