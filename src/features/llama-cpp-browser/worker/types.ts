import { webGpuBufferCapacitySchema } from '@/01-models/browser-inference-resources';
import { modelGraphRequestRegistrationsSchema } from '@/features/llama-cpp-browser/model-graph/request-registry';
import { FILE_SYSTEM_HANDLE_CLONING_REQUIRES_SUCCESSFUL_RUNTIME_FEATURE_DETECTION } from '@/utils/worker-transport-capabilities';
import { promptLookupModes } from '@/features/llama-cpp-browser/prompt-lookup-mode';
import { diagnosticMicrobatchWidthSchema } from '@/features/llama-cpp-browser/performance/prefill-batch-schema';
import { qwen4DecodeModeSchema } from '@/features/llama-cpp-browser/performance/qwen4-decode-mode';
import type { LiveRequest, LiveResult, LiveEvent, LiveEventHandler } from '@/features/llama-cpp-browser/live-types';
import type { VisionAdmission } from '@/features/llama-cpp-browser/performance/vision-admission-schema';
import { workerResolvedModelSchema, type PortableModelRequest } from './model-transport-schema';
import type { ResolvedModel } from '@/features/llama-cpp-browser/runtime/model-directory';
import type { MemoryDiagnostics } from '@/features/llama-cpp-browser/performance/memory-schema';
import type { Qwen4ModelOptimization } from '@/features/llama-cpp-browser/performance/model-execution-schema';
import type { AudioPreviewDelivery } from '@/features/audio-generation/preview-requests';
import { audioGenerationInputSchema, type AudioPreviewEvent, type AudioGenerationInput, type AudioGenerationResult } from '@/features/audio-generation/types';
import type { DeletionPlan, DeletionResult } from '@/features/llama-cpp-browser/runtime/deletion-plan';
import type { Diagnostic } from '@/features/llama-cpp-browser/debug-log';
import { z } from 'zod';
import { profileCapabilitiesSchema, type ProfileCapabilities } from '@/features/llama-cpp-browser/runtime/profile-capabilities';
import { memoryLimitsSchema } from '@/01-models/browser-inference-memory';
import { generateInputSchema, maxResidentModelsSchema, measurementSamplingSeedSchema, profileSchema, runtimeOptionsSchema } from '@/features/llama-cpp-browser/types';
import type { WorkerProxy, WorkerCapability } from '@/utils/worker-transport';
import type { ModelDirectoryInput, GenerateInput, GenerationResult, GenerationCallback, GenerationEvent, LocalModel, Progress, RuntimeOptions } from '@/features/llama-cpp-browser/types';

export const llamaCppSharedWorkerEngine = 'llamaCppBrowser';
export const llamaCppSharedWorkerRole = 'inference';
export const llamaCppSharedMultiResidentRole = 'multiple-models';
export const llamaCppSharedResourcesRole = 'resources';
const llamaCppSharedWorkerNamePrefix = `naidan-llama-cpp-browser:${__PWA_BUILD_ID__}:`;

export function llamaCppRuntimeAssetBaseURL(): string {
  return new URL(`${import.meta.env.BASE_URL}llama-cpp-browser-runtime/profiles/`, document.baseURI).href;
}

export function llamaCppSharedWorkerPageNamePrefix(): string {
  const path = new URL(llamaCppRuntimeAssetBaseURL()).pathname;
  return `${llamaCppSharedWorkerNamePrefix}${encodeURIComponent(path)}:`;
}

export function isDiscoverableLlamaCppSharedWorkerName(name: unknown): name is string {
  return typeof name === 'string' && name.startsWith(llamaCppSharedWorkerNamePrefix)
    && /^[^:]+:[0-9a-f]{64}$/.test(name.slice(llamaCppSharedWorkerNamePrefix.length));
}

export const sharedRuntimeStopSchema = z.strictObject({ kind: z.literal('naidan-llama-cpp-runtime-stop') });
export const sharedLiveStopSchema = z.strictObject({ kind: z.literal('naidan-llama-cpp-live-stop'), sessionId: z.string().min(1).max(128) });
export const sharedRuntimeActivitySchema = z.strictObject({ kind: z.literal('naidan-llama-cpp-runtime-activity'), busy: z.boolean(), resident: z.boolean().optional() });
export const workerRuntimeModelIdsSchema = z.array(z.string().max(4096)).max(512);
const modelAllocationsSchema = z.array(z.strictObject({
  resourceId: z.string().min(1).max(4096),
  runtimeId: z.string().min(1).max(64),
  allocationId: z.string().min(1).max(64),
})).max(512);
export const workerLoadedModelsSchema = z.strictObject({
  loadedModelCount: z.number().int().nonnegative(),
  modelIds: workerRuntimeModelIdsSchema.optional(),
  modelAllocations: modelAllocationsSchema.optional(),
});
export type WorkerLoadedModels = z.infer<typeof workerLoadedModelsSchema>;

export function combineWorkerLoadedModels({ snapshots }: { snapshots: readonly WorkerLoadedModels[] }): WorkerLoadedModels {
  const modelAllocations = snapshots.flatMap(snapshot => snapshot.modelAllocations ?? []);
  return {
    ...(modelAllocations.length && { modelAllocations }),
    loadedModelCount: snapshots.reduce((count, snapshot) => count + snapshot.loadedModelCount, 0),
    modelIds: snapshots.every(snapshot => snapshot.modelIds !== undefined)
      ? [...new Set(snapshots.flatMap(snapshot => snapshot.modelIds ?? []))]
      : undefined,
  };
}

export const workerLoadedModelsNoticeSchema = z.strictObject({ kind: z.literal('naidan-llama-cpp-loaded-models'), models: workerLoadedModelsSchema });
export const workerModelActivitySchema = z.strictObject({
  modelAllocations: modelAllocationsSchema.max(1).optional(),
  loadingModelIds: z.array(z.string().max(4096)).max(1),
  runningModelIds: z.array(z.string().max(4096)).max(1),
});
export type WorkerModelActivity = z.infer<typeof workerModelActivitySchema>;

export function combineWorkerModelActivity({ snapshots }: { snapshots: readonly WorkerModelActivity[] }): WorkerModelActivity {
  const modelAllocations = snapshots.flatMap(snapshot => snapshot.modelAllocations ?? []);
  return {
    ...(modelAllocations.length && { modelAllocations }),
    loadingModelIds: [...new Set(snapshots.flatMap(snapshot => snapshot.loadingModelIds))],
    runningModelIds: [...new Set(snapshots.flatMap(snapshot => snapshot.runningModelIds))],
  };
}

export const workerModelActivityNoticeSchema = z.strictObject({ kind: z.literal('naidan-llama-cpp-model-activity'), activity: workerModelActivitySchema });
export const workerModelResourceNoticeSchema = z.discriminatedUnion('kind', [workerLoadedModelsNoticeSchema, workerModelActivityNoticeSchema]);
export const sharedRuntimeNotificationSchema = z.discriminatedUnion('kind', [sharedRuntimeStopSchema, sharedLiveStopSchema, sharedRuntimeActivitySchema, workerModelResourceNoticeSchema]);
export const sharedResourceSnapshotSchema = z.strictObject({ resident: z.boolean(), busy: z.boolean(), models: workerLoadedModelsSchema, activity: workerModelActivitySchema });
export type SharedResourceSnapshot = z.infer<typeof sharedResourceSnapshotSchema>;
export const sharedProfileSnapshotSchema = sharedResourceSnapshotSchema.omit({ resident: true }).extend({ capabilities: profileCapabilitiesSchema });
export type SharedProfileSnapshot = z.infer<typeof sharedProfileSnapshotSchema>;
const workerMemoryAllocationSchema = z.strictObject({ cpuBytes: z.number().int().nonnegative().safe().optional(), allocationId: z.string().min(1).max(64), resourceId: z.string().min(1).max(4096), webGpu: webGpuBufferCapacitySchema });
export const workerRuntimeMemorySchema = workerLoadedModelsSchema.extend({
  wasmCapacityBytes: z.number().int().nonnegative(),
  runtimeProfiles: z.array(profileSchema).max(1),
  memory: z.strictObject({
    runtimeId: z.string().min(1).max(64),
    revision: z.number().int().positive().max(Number.MAX_SAFE_INTEGER),
    allocations: z.array(workerMemoryAllocationSchema).max(512),
  }).optional(),
});
export type WorkerRuntimeMemory = z.infer<typeof workerRuntimeMemorySchema>;
export type ClientRuntimeMemory = WorkerRuntimeMemory & { runtimes?: readonly WorkerRuntimeMemory[] };
export const releaseLoadedModelRequestSchema = z.strictObject({ modelId: z.string().min(1).max(4096), sourceScopeId: z.string().min(1).max(256).optional(), expiresAt: z.number().positive(), idleOnly: z.literal(true).optional() });
export const releaseLoadedModelResultSchema = z.enum(['released', 'idle', 'busy']);
export type ReleaseLoadedModelResult = z.infer<typeof releaseLoadedModelResultSchema>;
// Keep the safe-boundary wait shorter than the transport acknowledgement timeout.
export const modelReleaseAdmissionMs = 8_000;

export function runtimeControlNow(): number {
  return performance.timeOrigin + performance.now();
}

export type LlamaCppWorkerRoute = {
  type: 'dedicated' | 'shared',
  modelId: string | undefined,
  residency: 'single' | 'multiple',
  fileAccess: 'default' | 'snapshot-opfs',
  measurement?: true,
};
export const workerResidencySchema = z.strictObject({
  mode: z.enum(['single', 'multiple']),
  fileAccess: z.enum(['default', 'snapshot-opfs']),
});

const workerMeasurementSchema = z.object({
  sequence: z.enum(['fresh', 'continue']),
  observation: z.enum(['placement', 'vision']).optional(),
  q2Placement: z.enum(['baseline', 'gpu']).optional(),
  swaCacheMode: z.enum(['full', 'compact']).optional(),
  promptLookup: z.enum(promptLookupModes).optional(),
  samplingSeed: measurementSamplingSeedSchema.optional(),
  prefillMicrobatchWidth: diagnosticMicrobatchWidthSchema.optional(),
  gpuProfileProduction: z.literal(true).optional(),
  qwen4DecodeMode: qwen4DecodeModeSchema.optional(),
}).strict().refine(({ swaCacheMode, observation, q2Placement }) =>
  swaCacheMode === undefined || (observation !== 'vision' && q2Placement === undefined), {
  path: ['swaCacheMode'],
  error: 'SWA cache measurements cannot run alongside vision or Q2 placement measurements.',
}).refine(({ promptLookup, observation, q2Placement, swaCacheMode }) =>
  promptLookup === undefined || (observation === undefined && q2Placement === undefined && swaCacheMode === undefined), {
  path: ['promptLookup'],
  error: 'Prompt lookup requires a regular text measurement.',
}).refine(({ prefillMicrobatchWidth, observation, q2Placement, swaCacheMode, promptLookup, sequence }) =>
  prefillMicrobatchWidth === undefined || (observation === undefined && q2Placement === undefined
    && swaCacheMode === undefined && promptLookup === undefined && sequence === 'fresh'), {
  path: ['prefillMicrobatchWidth'],
  error: 'Prefill microbatch comparisons require a fresh text measurement.',
}).refine(({ qwen4DecodeMode, gpuProfileProduction, observation, q2Placement, swaCacheMode, promptLookup, prefillMicrobatchWidth, sequence }) =>
  qwen4DecodeMode === undefined || (gpuProfileProduction === true && observation === undefined && q2Placement === undefined
    && swaCacheMode === undefined && promptLookup === undefined && prefillMicrobatchWidth === undefined && sequence === 'fresh'), {
  path: ['qwen4DecodeMode'],
  error: 'Qwen4 decode comparisons require a fresh production GPU Profile text measurement.',
});

const workerGenerateBaseSchema = generateInputSchema.extend({ options: runtimeOptionsSchema.extend({ profile: profileSchema }), measurement: workerMeasurementSchema.optional(), assetBaseURL: z.url().optional(), resolvedModel: workerResolvedModelSchema, modelGraphRegistrations: modelGraphRequestRegistrationsSchema.optional(), maxResidentModels: maxResidentModelsSchema.optional(), memoryLimits: memoryLimitsSchema.optional() }).strict();
export const workerGenerateInputSchema = workerGenerateBaseSchema.refine(request => request.modelId === request.resolvedModel.modelId, { path: ['resolvedModel', 'modelId'], error: 'Resolved model does not match the requested modelId' })
  .refine(request => !request.measurement?.gpuProfileProduction || request.options.profile === 'webgpu-wasm64-jspi-gpu-profile', {
    path: ['measurement', 'gpuProfileProduction'],
    error: 'Production WebGPU profiling requires the GPU Profile runtime.',
  })
  .refine(({ temperature, measurement }) => measurement?.samplingSeed === undefined || temperature > 0, {
    path: ['measurement', 'samplingSeed'],
    error: 'A fixed seed requires nonzero temperature',
  })
  .refine(({ messages, tools, measurement }) => measurement?.qwen4DecodeMode === undefined
    || (!tools?.length && messages.length === 1 && messages[0]?.role === 'user' && typeof messages[0].content === 'string'), {
    path: ['measurement', 'qwen4DecodeMode'],
    error: 'Qwen4 decode comparisons require one text prompt without tools.',
  });
export type WorkerGenerateInput = z.infer<typeof workerGenerateInputSchema>;

const workerPrepareBaseSchema = workerGenerateBaseSchema.pick({ modelId: true, imageInput: true, options: true, debug: true, assetBaseURL: true, resolvedModel: true, modelGraphRegistrations: true, maxResidentModels: true, memoryLimits: true }).strict();
export const workerPrepareInputSchema = workerPrepareBaseSchema.refine(request => request.modelId === request.resolvedModel.modelId, { path: ['resolvedModel', 'modelId'], error: 'Resolved model does not match the requested modelId' });
export type WorkerPrepareInput = z.infer<typeof workerPrepareInputSchema>;
export const workerPrepareCallSchema = workerPrepareBaseSchema.extend({ generationId: z.number().int().positive().max(Number.MAX_SAFE_INTEGER) }).strict().refine(request => request.modelId === request.resolvedModel.modelId, { path: ['resolvedModel', 'modelId'], error: 'Resolved model does not match the requested modelId' });
export type WorkerPrepareCall = z.infer<typeof workerPrepareCallSchema>;

export const workerGenerateCallSchema = workerGenerateInputSchema.safeExtend({ generationId: z.number().int().positive().max(Number.MAX_SAFE_INTEGER) });
export type WorkerGenerateCall = z.infer<typeof workerGenerateCallSchema>;

const workerAudioBaseSchema = audioGenerationInputSchema.extend({ options: runtimeOptionsSchema.extend({ profile: profileSchema }), assetBaseURL: z.url().optional(), resolvedModel: workerResolvedModelSchema, modelGraphRegistrations: modelGraphRequestRegistrationsSchema.optional(), maxResidentModels: maxResidentModelsSchema.optional(), memoryLimits: memoryLimitsSchema.optional() }).strict();
export const workerAudioInputSchema = workerAudioBaseSchema.refine(request => request.modelId === request.resolvedModel.modelId, { path: ['resolvedModel', 'modelId'], error: 'Resolved model does not match the requested modelId' });
export type WorkerAudioInput = z.infer<typeof workerAudioInputSchema>;
export const workerAudioCallSchema = workerAudioBaseSchema.extend({ generationId: z.number().int().positive().max(Number.MAX_SAFE_INTEGER) }).strict().refine(request => request.modelId === request.resolvedModel.modelId, { path: ['resolvedModel', 'modelId'], error: 'Resolved model does not match the requested modelId' });
export type WorkerAudioCall = z.infer<typeof workerAudioCallSchema>;

export type AcceptedGenerateInput = GenerateInput & { resolvedModel: ResolvedModel } & Pick<WorkerPrepareInput, 'maxResidentModels' | 'memoryLimits'>;
export type AcceptedAudioInput = AudioGenerationInput & { resolvedModel: ResolvedModel } & Pick<WorkerPrepareInput, 'maxResidentModels' | 'memoryLimits'>;

type ModelWorkerCall<T extends object> = WorkerCapability<T, typeof FILE_SYSTEM_HANDLE_CLONING_REQUIRES_SUCCESSFUL_RUNTIME_FEATURE_DETECTION> | PortableModelRequest<T>;
export type PortableLiveCall = {
  generationId: number,
  request: Exclude<LiveRequest, { type: 'open' }> | (Omit<Extract<LiveRequest, { type: 'open' }>, 'prepare'> & { prepare: PortableModelRequest<WorkerPrepareInput> }),
};

export interface LlamaCppWorkerApi {
  configureResidency({ mode, fileAccess }: { mode: LlamaCppWorkerRoute['residency'], fileAccess: LlamaCppWorkerRoute['fileAccess'] }): Promise<void>;
  // eslint-disable-next-line local-rules-named-args/require-named-args -- Direct Comlink boundary with top-level event proxies.
  live(call: WorkerCapability<{ request: LiveRequest, generationId: number }, typeof FILE_SYSTEM_HANDLE_CLONING_REQUIRES_SUCCESSFUL_RUNTIME_FEATURE_DETECTION> | PortableLiveCall, onEvent: WorkerProxy<(event: LiveEvent) => Promise<void>>, onProgress: WorkerProxy<(progress: Progress) => void>): Promise<LiveResult>;
  interruptLive({ sessionId, turnId }: { sessionId: string, turnId: string }): Promise<void>;
  // eslint-disable-next-line local-rules-named-args/require-named-args -- Direct Comlink method with a top-level progress proxy.
  prepareVision(request: ModelWorkerCall<WorkerPrepareCall>, onProgress: WorkerProxy<(progress: Progress) => void>): Promise<VisionAdmission>;
  // eslint-disable-next-line local-rules-named-args/require-named-args -- Direct Comlink method with a top-level progress proxy.
  prepareModel(request: ModelWorkerCall<WorkerPrepareCall>, onProgress: WorkerProxy<(progress: Progress) => void>): Promise<void>;
  // eslint-disable-next-line local-rules-named-args/require-named-args -- Direct Comlink method; proxied callbacks must be top-level arguments.
  generateAudio(request: ModelWorkerCall<WorkerAudioCall>, onProgress: WorkerProxy<(progress: Progress) => void>, onDiagnostic: WorkerProxy<({ diagnostic }: { diagnostic: Diagnostic }) => void>, onPreview?: WorkerProxy<(event: AudioPreviewEvent) => Promise<void>>): Promise<AudioGenerationResult>;
  probeProfiles(): Promise<ProfileCapabilities>;
  readLoadedModels({ sourceScopeId }: { sourceScopeId: string | undefined }): Promise<WorkerLoadedModels>;
  inspectRuntimeMemory({ sourceScopeId }: { sourceScopeId: string | undefined }): Promise<WorkerRuntimeMemory | undefined>;
  releaseLoadedModel({ modelId, sourceScopeId, expiresAt, idleOnly }: { modelId: string, sourceScopeId: string | undefined, expiresAt: number, idleOnly?: true }): Promise<ReleaseLoadedModelResult>;
  verifyStorage({ probeId }: { probeId: string }): Promise<boolean>;
  release(): Promise<void>;
  cancelGeneration({ generationId }: { generationId: number }): Promise<void>;
  finishAudioGeneration({ generationId }: { generationId: number }): Promise<void>;
  requestAudioPreview({ generationId, requestVersion }: { generationId: number, requestVersion: number }): Promise<void>;
  listModelEntries(): Promise<LocalModel[]>;
  // eslint-disable-next-line local-rules-named-args/require-named-args -- Direct Comlink method; proxied callbacks must be top-level arguments.
  importModel(request: { file: File, generationId: number }, onProgress: WorkerProxy<(progress: Progress) => void>): Promise<LocalModel>;
  // eslint-disable-next-line local-rules-named-args/require-named-args -- Direct Comlink method with a top-level callback.
  importDirectory(request: { directory: ModelDirectoryInput, generationId: number }, onProgress: WorkerProxy<(progress: Progress) => void>): Promise<LocalModel>;
  // eslint-disable-next-line local-rules-named-args/require-named-args -- The Worker RPC capability marker wraps the complete wire request.
  removeModel(request: WorkerCapability<{ plan: DeletionPlan }, typeof FILE_SYSTEM_HANDLE_CLONING_REQUIRES_SUCCESSFUL_RUNTIME_FEATURE_DETECTION>): Promise<DeletionResult>;
  // eslint-disable-next-line local-rules-named-args/require-named-args -- Direct Comlink method; proxied callbacks must be top-level arguments.
  generate(request: ModelWorkerCall<WorkerGenerateCall>, onEvent: WorkerProxy<({ event }: { event: GenerationEvent }) => Promise<void>>, onProgress: WorkerProxy<(progress: Progress) => void>, onDiagnostic?: WorkerProxy<({ diagnostic }: { diagnostic: Diagnostic }) => void>, onSummary?: WorkerProxy<({ diagnostic }: { diagnostic: Diagnostic }) => void>): Promise<GenerationResult>;
}
export interface LlamaCppWorkerClient {
  live({ request, onEvent, onProgress, signal }: { request: LiveRequest, onEvent: LiveEventHandler, onProgress: ({ progress }: { progress: Progress }) => void, signal: AbortSignal | undefined }): Promise<LiveResult>;
  interruptLive({ sessionId, turnId }: { sessionId: string, turnId: string }): Promise<void>;
  prepareModel({ request, onProgress, signal }: { request: WorkerPrepareInput, onProgress: ({ progress }: { progress: Progress }) => void, signal: AbortSignal | undefined }): Promise<void>;
  generateAudio({ request, onProgress, cancellationSignal, completionSignal, preview }: { request: AcceptedAudioInput, onProgress: ({ progress }: { progress: Progress }) => void, cancellationSignal: AbortSignal | undefined, completionSignal?: AbortSignal, preview?: AudioPreviewDelivery }): Promise<AudioGenerationResult>;
  subscribeDisposed({ listener }: { listener: () => void }): () => void;
  probeProfiles({ signal, preferredProfile }: { signal: AbortSignal | undefined, preferredProfile?: RuntimeOptions['profile'] }): Promise<ProfileCapabilities>;
  canReuse(): boolean;
  releaseRuntime({ signal }: { signal: AbortSignal | undefined }): Promise<void>;
  stopAndReleaseSharedRuntime?(): Promise<void>;
  captureSharedRuntimeStop?(): AbortSignal;
  bindInvocationScope?({ sharedStopSignal, onSharedStop }: { sharedStopSignal: AbortSignal | undefined, onSharedStop(): void }): () => void;
  subscribeSharedRuntimeActivity?({ listener }: { listener({ busy }: { busy: boolean }): void }): void;
  getSharedWorkerName?(): string | undefined;
  getLoadedModels?(): WorkerLoadedModels | undefined;
  getModelActivity?(): WorkerModelActivity | undefined;
  subscribeModelResources?({ listener }: { listener(): void }): void;
  inspectRuntimeMemory?(): Promise<ClientRuntimeMemory | undefined>;
  releaseLoadedModel?({ modelId }: { modelId: string }): Promise<ReleaseLoadedModelResult>;
  releaseSharedLoadedModel?({ modelId, idleOnly }: { modelId: string, idleOnly?: true }): Promise<ReleaseLoadedModelResult>;
  getDedicatedLoadedModels?(): WorkerLoadedModels | undefined;
  listModelEntries({ signal }: { signal: AbortSignal | undefined }): Promise<LocalModel[]>;
  importModel({ file, onProgress, signal }: { file: File, onProgress: ({ progress }: { progress: Progress }) => void, signal: AbortSignal | undefined }): Promise<LocalModel>;
  importDirectory({ directory, onProgress, signal }: { directory: ModelDirectoryInput, onProgress: ({ progress }: { progress: Progress }) => void, signal: AbortSignal | undefined }): Promise<LocalModel>;
  removeModel({ plan, signal }: { plan: DeletionPlan, signal: AbortSignal | undefined }): Promise<DeletionResult>;
  generate({ request, onEvent, onProgress, signal, onSummary, onMemoryDiagnostics, onQwen4Optimization, onVisionAdmission }: { request: AcceptedGenerateInput & Pick<WorkerGenerateInput, 'measurement'>, onEvent: GenerationCallback, onProgress: ({ progress }: { progress: Progress }) => void, signal: AbortSignal | undefined, onSummary?: ({ diagnostic }: { diagnostic: Diagnostic }) => void, onMemoryDiagnostics?: ({ memory }: { memory: MemoryDiagnostics }) => void, onQwen4Optimization?: ({ optimization }: { optimization: Qwen4ModelOptimization }) => void, onVisionAdmission?: ({ admission }: { admission: VisionAdmission }) => void }): Promise<GenerationResult>;
  dispose(): void | Promise<void>;
}
export const TEST_ONLY = {
};
