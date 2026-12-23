import { yieldBeforeModelReady } from '@/logic/browser-inference-worker-lifetime';
import { createPreparationProgress } from './preparation-progress';
import { supportsSingleTokenDevice, supportsSingleTokenModel, supportsSingleTokenPlacement } from './qwen4-single-token';
import { readGpuRequests } from '@/features/llama-cpp-browser/runtime/webgpu-request-diagnostics';
import { sameModelFile } from './model-file-identity';
import { fileBackedRowsCapability } from '@/features/llama-cpp-browser/runtime/file-backed-rows';
import { createModelFileDiagnostics } from '@/features/llama-cpp-browser/runtime/model-file-diagnostics';
import { readLoadedModelArchitecture, readLoadedModelDescriptor } from './loaded-model-descriptor';
import type { Qwen4ModelOptimization } from '@/features/llama-cpp-browser/performance/model-execution-schema';
import type { DiagnosticMicrobatchWidth } from '@/features/llama-cpp-browser/performance/prefill-batch-schema';
import { DEFAULT_LLAMA_CPP_BROWSER_ARCHITECTURE_OPTIMIZATIONS } from '@/01-models/types';
import { DEFAULT_LLAMA_CPP_BROWSER_MEMORY_POLICY, type LlamaCppBrowserMemoryPolicy } from '@/01-models/llama-cpp-browser-memory-policy';
import type { LoadedModelDescriptor } from '@/features/llama-cpp-browser/loaded-model-descriptor';
import { beginMemoryDiagnostics, sampleMemoryDiagnostics } from '@/features/llama-cpp-browser/runtime/memory-diagnostics';
import { openModelFileAccess, type ModelFileAccessMode } from './model-file-access';
import { createBackendCensus } from './backend-census';
import type { AudioBackend } from '@/features/audio-generation/types';
import { canReportModelId, type WorkerModelFile as ModelFile } from './model-transport-schema';
import type { Core } from "@/features/llama-cpp-browser/runtime/core";
import type { LlamaContext, LlamaMemory, LlamaModel, LlamaModelPathTable, LlamaRecordAllocation, LlamaVocabulary, MtmdContext } from '@/features/llama-cpp-browser/runtime/native-handles';
import { mountReadOnlyFile } from "@/features/llama-cpp-browser/runtime/read-only-file";
import { createModelReadCache } from "@/features/llama-cpp-browser/runtime/model-read-cache";
import { memoryBudgets, memoryEvictions } from '@/01-models/browser-inference-memory';
import { LlamaCppBrowserError, ResidentModelLimitError, chatContextTokensSchema, defaultChatContextTokens, defaultMaxResidentModels, errorCode, mayUseQwen4Optimization, usesWebGpu, type LlamaCppProfile, type Progress, type RuntimeOptions } from "@/features/llama-cpp-browser/types";
import { loadRuntime } from "@/features/llama-cpp-browser/runtime/load-runtime";
import { resolveRuntimeProfile } from "@/features/llama-cpp-browser/runtime/detect-profile";
import { logDiagnostic, logFailure } from "@/features/llama-cpp-browser/debug-log";
import type { WorkerGenerateInput, WorkerLoadedModels, WorkerRuntimeMemory } from "./types";
import { notifyWorkerLoadedModelsChanged } from './loaded-model-events';
import { setWorkerModelActivity } from './model-activity';
import { loadProjector, loadProjectorForBackend, type ResidentProjector } from "./projector";
import { probeNewContextSequenceRemoval, type SequenceRemoval } from './cache-capabilities';
import { disposePromptCheckpoint, type PromptCheckpoint } from './prompt-checkpoint';
import { prefillBatchTokens, prefillMicroBatchTokens } from './prefill-config';
import { inspectQ2Placement, resolveQ2BaselineBuffer, resolveQ2PlacementDevice, setQ2PlacementOverrides } from './q2-placement';
import { createMemoryAllocationIdentity } from './memory-identity';
import { promptLookupCandidateLimits, type PromptLookupCandidateLimit, type PromptLookupMode } from '@/features/llama-cpp-browser/prompt-lookup-mode';
import type { BrowserInferenceAllocationIdentity, BrowserInferenceWebGpuBufferCapacity } from '@/01-models/browser-inference-resources';
import { ngramTableName } from '@/features/llama-cpp-browser/ngram-table';
import { inspectModelFileDetails } from '@/logic/model-file-inspection/metadata';

export type PromptCache = { tokens: number[], validity: 'valid' | 'invalid', checkpoint: PromptCheckpoint | undefined,
  // A one-use proof, published only after the new-context probe has cleared
  // and synchronized memory. Generation consumes it before doing any work.
  initialMemoryState: 'probe-cleared' | 'unknown',
};

type SwaCacheMode = NonNullable<WorkerGenerateInput['measurement']>['swaCacheMode'];
type ResidentChatMetadata = {
  deferredQwen4Rows?: { prepare: NonNullable<Core['prepareQwen4Rows']>, allowSingleToken: boolean },
  preferQwen4SingleToken?: true, standardSwaCheckpointWindow?: number, requestedContextTokens: number, vocab: LlamaVocabulary, contextTokens: number, memory: LlamaMemory, nativeRollbackTokens: number, prefillBatchTokens: number, prefillMicrobatch?: { requested: DiagnosticMicrobatchWidth, effective: number }, promptLookupCandidates?: PromptLookupCandidateLimit, retireQwen4PairContext?: () => Promise<void> };
type RetainedModelReads = {
  shardOrdinal: number,
  counters: Readonly<ReturnType<typeof createModelReadCache>['counters']>,
};
type ResidentModel = { modelAllocation: BrowserInferenceAllocationIdentity, releaseFiles: (() => void) | undefined, retainedModelReads?: RetainedModelReads, descriptor?: LoadedModelDescriptor, qwen4Optimization?: Qwen4ModelOptimization, memoryPolicy?: LlamaCppBrowserMemoryPolicy, census?: ReturnType<typeof createBackendCensus>, model: LlamaModel, context: LlamaContext | 0n, sequenceRemoval: SequenceRemoval | undefined, slidingWindow: number, cache: PromptCache, modelId: string, sourceId: string | undefined, files: ModelFile[], projector: ResidentProjector | undefined, chatMetadata: ResidentChatMetadata | undefined, contextProjector: 'absent' | 'present' | undefined, contextSwaCacheMode: SwaCacheMode, contextPromptLookup?: PromptLookupMode | undefined, contextQwen4Pair?: boolean, q2Placement: NonNullable<WorkerGenerateInput['measurement']>['q2Placement'], outputColumnLimit: number | undefined };
type ResidentSlot = { resident: ResidentModel | undefined, mountDirectory: string | undefined, sourceScopeId: string | undefined };
type ResidencyMode = 'single' | 'multiple';
let runtime: { core: Core, profile: LlamaCppProfile, requestedProfile: RuntimeOptions['profile'], assetBaseURL: string | undefined, gpuProfileProduction?: true } | undefined;
let residencyMode: ResidencyMode = 'single';
let fileAccessMode: ModelFileAccessMode = 'default';
let nextMountId = 0;
const singleSlot: ResidentSlot = { resident: undefined, mountDirectory: undefined, sourceScopeId: undefined };
const mediaSlot: ResidentSlot = { resident: undefined, mountDirectory: '/resident-models/media', sourceScopeId: undefined };
const modelSlots = new Map<string, ResidentSlot>();
const residentUseOrder = new WeakMap<ResidentSlot, number>();
let nextResidentUse = 0;
const releasingResidents = new Set<ResidentModel>();

export function readNativeLoadedModels({ sourceScopeId }: { sourceScopeId: string | undefined }): WorkerLoadedModels {
  const slots = [singleSlot, mediaSlot, ...modelSlots.values()].flatMap(({ resident }) => resident ? [resident] : []);
  const residents = [...new Set([...slots, ...releasingResidents])];
  const visible = residents.filter(({ files }) => canReportModelId({ files, sourceScopeId }));
  // Shared clients need the same identities even while a busy worker cannot
  // sample native memory. Never report another connection's temporary files.
  return {
    loadedModelCount: residents.length,
    modelIds: [...new Set(visible.map(({ modelId }) => modelId))],
    ...(sourceScopeId !== undefined && visible.length > 0 && {
      modelAllocations: visible.map(({ modelId, modelAllocation }) => ({ resourceId: modelId, ...modelAllocation })),
    }),
  };
}

export function hasRuntime(): boolean {
  return runtime !== undefined;
}

export function readRuntimeMemory(): Pick<WorkerRuntimeMemory, 'wasmCapacityBytes' | 'runtimeProfiles'> {
  return runtime === undefined
    ? { wasmCapacityBytes: 0, runtimeProfiles: [] }
    : { wasmCapacityBytes: runtime.core.module.HEAPU8.buffer.byteLength, runtimeProfiles: [runtime.profile] };
}

export function readNativeModelMemory() {
  const residentRuntime = runtime;
  if (residentRuntime === undefined || releasingResidents.size > 0) {
    return [];
  }
  const { core, profile } = residentRuntime;
  return [singleSlot, mediaSlot, ...modelSlots.values()].flatMap(({ resident }) => {
    if (resident === undefined) {
      return [];
    }
    const { cpu, webGpu } = residentMemory({ core, profile, resident });
    return [{ ...resident.modelAllocation, resourceId: resident.modelId, files: resident.files, webGpu, ...(cpu === undefined ? {} : { cpuBytes: cpu }) }];
  });
}

/** Configure the Worker before it owns native resources. The native gate still
 * owns admission, regardless of how many models this Worker can retain. */
export function configureModelResidency({ mode, fileAccess }: { mode: ResidencyMode, fileAccess: ModelFileAccessMode }): void {
  if (mode === residencyMode && fileAccess === fileAccessMode) {
    return;
  }
  if (runtime) {
    throw new LlamaCppBrowserError({ code: 'busy' });
  }
  residencyMode = mode;
  fileAccessMode = fileAccess;
}

export function getModelFileAccessMode(): ModelFileAccessMode {
  return fileAccessMode;
}

function retainsMultipleModels(): boolean {
  switch (residencyMode) {
  case 'single': return false;
  case 'multiple': return true;
  default: {
    const exhaustive: never = residencyMode;
    throw new Error(String(exhaustive));
  }
  }
}

/** Storage resources are independent. Attempt every release even when an
 * earlier shard fails; consume ownership before each attempt and never retry. */
function releaseModelFiles({ mounts, accesses }: {
  mounts: ReturnType<typeof mountReadOnlyFile>[], accesses: { close(): void }[],
}): void {
  let failure: { error: unknown } | undefined;
  while (mounts.length) {
    const mounted = mounts.pop()!;
    try {
      mounted.remove();
    } catch (error) {
      failure ??= { error };
    }
  }
  while (accesses.length) {
    const access = accesses.pop()!;
    try {
      access.close();
    } catch (error) {
      failure ??= { error };
    }
  }
  if (failure) {
    throw failure.error;
  }
}

function removeMountDirectory({ core, path }: { core: Core, path: string }): void {
  const { FS } = core.module;
  if (!FS.analyzePath(path, false).exists) {
    return;
  }
  const children: string[] = FS.readdir(path);
  for (const child of children) {
    if (child !== '.' && child !== '..') {
      removeMountDirectory({ core, path: `${path}/${child}` });
    }
  }
  FS.rmdir(path);
}

/** The context, companion, and templates are freed before the model. Retained
 * file descriptors remain usable until the native model destructor settles. */
async function releaseResidentSlot({ slot, core }: { slot: ResidentSlot, core: Core }): Promise<void> {
  const current = slot.resident;
  slot.resident = undefined;
  if (current) {
    releasingResidents.add(current);
    current.cache.initialMemoryState = 'unknown';
  }
  let failure: { error: unknown } | undefined;
  try {
    if (current) {
      try {
        try {
          const checkpoint = current.cache.checkpoint;
          current.cache.checkpoint = undefined;
          disposePromptCheckpoint({ core, checkpoint });
        } finally {
          try {
            if (current.context !== 0n) {
              await core.api.llama_free(current.context);
            }
          } finally {
            current.census?.release();
            current.census = undefined;
          }
        }
      } finally {
        try {
          await current.projector?.release();
        } finally {
          // Chat templates retain native references derived from the model. Drop
          // them before freeing the model so a recycled pointer can never hit a
          // stale cache entry.
          try {
            core.chat.releaseModel({ assertIdle: core.assertIdle, model: current.model });
          } finally {
            try {
              await core.api.llama_model_free(current.model);
            } finally {
              const release = current.releaseFiles;
              current.releaseFiles = undefined;
              release?.();
            }
          }
        }
      }
      sampleMemoryDiagnostics({ core, checkpoint: 'model-released' });
      logDiagnostic({ diagnostic: { event: "released" } });
    }
  } catch (error) {
    failure = { error };
  }
  if (slot.mountDirectory !== undefined) {
    try {
      removeMountDirectory({ core, path: slot.mountDirectory });
    } catch (error) {
      failure ??= { error };
    }
  }
  if (current) {
    releasingResidents.delete(current);
    notifyWorkerLoadedModelsChanged();
  }
  if (failure) {
    throw failure.error;
  }
}

export async function releaseSession({ releaseRuntime }: { releaseRuntime: boolean }): Promise<void> {
  const previous = runtime;
  if (!previous) {
    return;
  }
  const slots = retainsMultipleModels() ? [mediaSlot, ...modelSlots.values()] : [singleSlot];
  for (const { resident } of slots) {
    if (resident) {
      releasingResidents.add(resident);
    }
  }
  modelSlots.clear();
  let failure: { error: unknown } | undefined;
  for (const slot of slots) {
    try {
      await releaseResidentSlot({ slot, core: previous.core });
    } catch (error) {
      failure ??= { error };
    }
  }
  if (!releaseRuntime && !failure) {
    return;
  }
  runtime = undefined;
  try {
    if (failure) {
      throw failure.error;
    }
    await previous.core.api.llama_backend_free();
    sampleMemoryDiagnostics({ core: previous.core, checkpoint: 'runtime-released' });
  } finally {
    previous.core.destroyGpuDevices?.();
  }
}

export function sampleCompletedMemoryMeasurement(): void {
  if (runtime) {
    sampleMemoryDiagnostics({ core: runtime.core, checkpoint: 'measurement-ended' });
  }
}

async function releaseSlot({ slot, deferFailureCleanup }: { slot: ResidentSlot, deferFailureCleanup?: true }): Promise<void> {
  if (slot === singleSlot) {
    await releaseSession({ releaseRuntime: false });
    return;
  }
  if (!runtime) {
    return;
  }
  try {
    await releaseResidentSlot({ slot, core: runtime.core });
  } catch (error) {
    // An incomplete destructor invalidates the whole native runtime.
    if (!deferFailureCleanup) {
      try {
        await releaseSession({ releaseRuntime: true });
      } catch { /* Preserve the original cleanup failure. */ }
    }
    throw error;
  }
}

export async function releaseMediaSession(): Promise<void> {
  await releaseSlot({ slot: retainsMultipleModels() ? mediaSlot : singleSlot });
}

/** The Shared owner calls between native operations after a connection closes. */
export async function releaseTemporarySourceScope({ sourceScopeId }: { sourceScopeId: string }): Promise<void> {
  for (const [key, slot] of modelSlots) {
    if (slot.sourceScopeId === sourceScopeId) {
      modelSlots.delete(key);
      await releaseSlot({ slot });
    }
  }
}

export async function invalidateStoredModel({ modelId }: { modelId: string }): Promise<void> {
  if (singleSlot.resident?.modelId === modelId) {
    await releaseSlot({ slot: singleSlot });
  }
  await invalidateModelSlots({ modelId, sourceScope: undefined });
}

/** Release the resident native instances of a visible model, preserving all
 * other slots and keeping the shared heap available for subsequent inference. */
export async function releaseNativeLoadedModel({ modelId, sourceScopeId, deferFailureCleanup }: { modelId: string, sourceScopeId: string | undefined, deferFailureCleanup?: true }): Promise<boolean> {
  const matches = ({ slot }: { slot: ResidentSlot }): boolean => {
    const owner = slot.resident;
    return owner !== undefined && owner.modelId === modelId && canReportModelId({ files: owner.files, sourceScopeId });
  };
  let released = false;
  for (const slot of [singleSlot, mediaSlot]) {
    if (matches({ slot })) {
      await releaseSlot({ slot, ...(deferFailureCleanup && { deferFailureCleanup }) });
      released = true;
    }
  }
  for (const [key, slot] of modelSlots) {
    if (matches({ slot })) {
      modelSlots.delete(key);
      await releaseSlot({ slot, ...(deferFailureCleanup && { deferFailureCleanup }) });
      released = true;
    }
  }
  return released;
}

async function invalidateModelSlots({ modelId, sourceScope }: { modelId: string, sourceScope: { sourceScopeId: string | undefined } | undefined }): Promise<void> {
  for (const [key, slot] of modelSlots) {
    if (slot.resident?.modelId === modelId && (!sourceScope || slot.sourceScopeId === sourceScope.sourceScopeId)) {
      modelSlots.delete(key);
      await releaseSlot({ slot });
    }
  }
}


function hasResidentForModel({ modelId, sourceScopeId }: { modelId: string, sourceScopeId: string | undefined }): boolean {
  for (const slot of modelSlots.values()) {
    if (slot.sourceScopeId === sourceScopeId && slot.resident?.modelId === modelId) {
      return true;
    }
  }
  return false;
}

type SessionRequest = { onNativeIdle?: import('./idle-model-release').IdleModelReleaseBoundary } & Pick<WorkerGenerateInput, 'modelId' | 'imageInput' | 'options' | 'assetBaseURL' | 'debug' | 'measurement' | 'resolvedModel' | 'maxResidentModels' | 'memoryLimits' | 'tools'>;

function readSourceScopeId({ resolvedModel }: { resolvedModel: SessionRequest['resolvedModel'] }): string | undefined {
  const primaryFile = resolvedModel.directory.primaryFile;
  return 'sourceScopeId' in primaryFile ? primaryFile.sourceScopeId : undefined;
}

function modelSlotKey({ resolvedModel, sourceScopeId }: { resolvedModel: SessionRequest['resolvedModel'], sourceScopeId: string | undefined }): string {
  const { location, directory } = resolvedModel;
  const selection = directory.primaryFile.relativePath;
  switch (location.kind) {
  case 'opfs-user': return JSON.stringify([location.kind, location.rootName, selection]);
  case 'hugging-face': return JSON.stringify([location.kind, location.repository, selection]);
  case 'host': return JSON.stringify([location.kind, location.directoryId, location.repository, selection]);
  case 'local-files': return JSON.stringify([location.kind, location.sourceId, selection, sourceScopeId]);
  case 'temp': return JSON.stringify([location.kind, location.rootPath, selection, sourceScopeId]);
  default: {
    const exhaustive: never = location;
    throw new Error(String(exhaustive));
  }
  }
}

/** The ordinary Worker and the Shared owner serialize admission. Use a logical
 * counter so eviction needs neither timers nor GPU synchronization. */
export async function makeRoomForResidentModel({ request, replaceMatchingNativeModel, signal }: {
  request: SessionRequest, replaceMatchingNativeModel: boolean, signal: AbortSignal | undefined,
}): Promise<void> {
  function checkCancelled(): void {
    if (signal?.aborted) {
      throw new LlamaCppBrowserError({ code: 'aborted', cause: signal.reason });
    }
  }
  checkCancelled();
  if (!retainsMultipleModels()) {
    return;
  }
  const limit = request.maxResidentModels ?? defaultMaxResidentModels;
  if (limit === 'unlimited') {
    return;
  }
  const replacedSlot = replaceMatchingNativeModel ? findNativeModelSlot({ request })?.slot : undefined;
  const loaded = modelSlots.size + Number(mediaSlot.resident !== undefined);
  const needed = loaded + 1 - Number(replacedSlot?.resident !== undefined) - limit;
  if (needed <= 0) {
    return;
  }
  // Media and live sessions have their own lifetime. Only idle chat-cache
  // slots are eviction candidates. Keep inventory iteration order independent.
  const candidates = [...modelSlots].filter(([, slot]) => slot !== replacedSlot && slot.resident !== undefined);
  if (candidates.length < needed) {
    throw new ResidentModelLimitError();
  }
  candidates.sort(([, left], [, right]) => (residentUseOrder.get(left) ?? 0) - (residentUseOrder.get(right) ?? 0));
  for (const [key, slot] of candidates.slice(0, needed)) {
    checkCancelled();
    modelSlots.delete(key);
    await releaseSlot({ slot });
  }
  checkCancelled();
}

function residentMemory({ core, profile, resident }: { core: Core, profile: LlamaCppProfile, resident: ResidentModel }) {
  let webGpu: BrowserInferenceWebGpuBufferCapacity;
  if (!usesWebGpu({ profile })) {
    webGpu = { status: 'not_used' };
  } else if (core.readWebGpuMemory === undefined) {
    webGpu = { status: 'unsupported' };
  } else {
    try {
      webGpu = core.readWebGpuMemory({ model: resident.model, context: resident.context, hasProjector: resident.projector !== undefined });
    } catch {
      webGpu = { status: 'unavailable' };
    }
  }
  let cpu: number | undefined;
  try {
    cpu = core.readHostMemory?.({ model: resident.model, context: resident.context });
  } catch { /* An unavailable counter is not a zero-byte model. */ }
  const bytes = 'trackedBytes' in webGpu ? Number(webGpu.trackedBytes) : undefined;
  const gpu = Number.isSafeInteger(bytes) ? bytes : undefined;
  return { webGpu, gpu, cpu };
}

function residentCandidates({ slot, core, profile }: { slot: ResidentSlot, core: Core, profile: LlamaCppProfile }) {
  if (!retainsMultipleModels()) {
    return [];
  }
  return [...modelSlots].flatMap(([key, candidate]) => {
    if (candidate === slot || !candidate.resident) {
      return [];
    }
    const { gpu, cpu } = residentMemory({ core, profile, resident: candidate.resident });
    return [{ key, candidate, gpu, cpu, lastUsed: residentUseOrder.get(candidate) ?? 0, protected: false }];
  });
}

type Candidate = ReturnType<typeof residentCandidates>[number];

function sessionBudgets({ request }: { request: SessionRequest }) {
  const deviceMemory = typeof navigator === 'undefined' ? undefined : Reflect.get(navigator, 'deviceMemory');
  return memoryBudgets({ limits: request.memoryLimits, deviceMemory });
}

function selectVictims({ budgets, candidates, gpu, cpu }: {
  budgets: ReturnType<typeof memoryBudgets>, candidates: Candidate[], gpu: number | undefined, cpu: number | undefined,
}) {
  return memoryEvictions({
    models: candidates,
    budgets: { gpu: budgets.gpu - (gpu ?? 0), cpu: budgets.cpu - (cpu ?? 0) },
  });
}

async function evict({ victims }: { victims: Candidate[] }) {
  for (const { key, candidate } of victims) {
    if (modelSlots.get(key) === candidate) {
      modelSlots.delete(key);
      await releaseSlot({ slot: candidate });
    }
  }
}

// The callback runs inside the loader. Use only cached facts here. Unwind
// before freeing any native object, then reuse the mounted files and parameters.
async function loadWithWeightPlan({ core, profile, slot, request, params, load, checkCancelled }: {
  core: Core, profile: LlamaCppProfile, slot: ResidentSlot, request: SessionRequest,
  params: LlamaRecordAllocation<'llama_model_params'>, load: () => Promise<LlamaModel | 0n>, checkCancelled: () => void,
}) {
  if (!core.weightPlanSupported || request.measurement || !retainsMultipleModels()) {
    return load();
  }
  const budgets = sessionBudgets({ request });
  if (budgets.gpu === Infinity && budgets.cpu === Infinity) {
    return load();
  }
  const candidates = residentCandidates({ slot, core, profile });
  if (!candidates.some(model => (model.gpu && budgets.gpu !== Infinity) || (model.cpu && budgets.cpu !== Infinity))) {
    return load();
  }
  let victims: Candidate[] = [];
  const callback = core.module.addFunction((webgpu: bigint, host: bigint) => {
    if (!Number.isSafeInteger(Number(webgpu)) || !Number.isSafeInteger(Number(host))) {
      return 1;
    }
    victims = selectVictims({ budgets, candidates, gpu: Number(webgpu), cpu: Number(host) });
    return victims.length ? 0 : 1;
  }, 'ijj');
  const field = 'bicore_weight_plan_callback';
  let result: LlamaModel | 0n;
  try {
    core.setField({ name: 'llama_model_params', pointer: params, field, value: BigInt(callback) });
    result = await load();
  } finally {
    core.module.removeFunction(callback);
  }
  if (result !== 0n || !victims.length) {
    return result;
  }
  checkCancelled();
  core.setField({ name: 'llama_model_params', pointer: params, field, value: 0n });
  await evict({ victims });
  checkCancelled();
  // Exactly one retry, even if the incoming model alone exceeds a target.
  return load();
}

// Actual allocations may differ after placement fallback or context creation.
async function accountLoadedModel({ request, slot, onProgress }: {
  request: SessionRequest, slot: ResidentSlot, onProgress: ({ progress }: { progress: Progress }) => void,
}): Promise<void> {
  const source = runtime;
  const resident = slot.resident;
  if (!source || !resident || request.measurement) {
    return;
  }
  const { core, profile } = source;
  const { gpu, cpu, webGpu } = residentMemory({ core, profile, resident });
  if (gpu === undefined && cpu === undefined) {
    return;
  }
  // The weights already have an identity, but the model does not enter the
  // reusable inventory until context and projector setup have also succeeded.
  setWorkerModelActivity({ model: request.resolvedModel, phase: 'loading', allocation: resident.modelAllocation });
  const candidates = residentCandidates({ slot, core, profile });
  await evict({ victims: selectVictims({ budgets: sessionBudgets({ request }), candidates, gpu, cpu }) });
  onProgress({
    progress: {
      phase: 'loading',
      completed: 1,
      total: 1,
      gpuBytes: gpu,
      cpuBytes: cpu,
      gpuPartial: webGpu.status === 'partial',
      allocation: resident.modelAllocation,
    },
  });
}

function findNativeModelSlot({ request }: { request: SessionRequest }): { key: string, slot: ResidentSlot } | undefined {
  const sourceScopeId = readSourceScopeId({ resolvedModel: request.resolvedModel });
  const key = modelSlotKey({ resolvedModel: request.resolvedModel, sourceScopeId });
  const slot = modelSlots.get(key);
  return slot === undefined ? undefined : { key, slot };
}

/** A registered graph supersedes its matching native model in this runtime. */
export async function releaseModelSession({ request }: { request: SessionRequest }): Promise<void> {
  if (!retainsMultipleModels()) {
    await releaseSlot({ slot: singleSlot });
    return;
  }
  if (request.resolvedModel) {
    const found = findNativeModelSlot({ request });
    if (found !== undefined) {
      const { key, slot } = found;
      modelSlots.delete(key);
      await releaseSlot({ slot });
    }
  }
}

type ProjectorPolicy = 'load-if-present' | 'defer' | 'disabled';
type SessionPurpose = { kind: 'chat', projector: ProjectorPolicy, progress: ReturnType<typeof createPreparationProgress> } | { kind: 'audio', contextTokens: number, audioBackend: AudioBackend } | { kind: 'live', contextTokens: number };
type SessionPreparation = {
  projector: 'absent' | 'deferred' | 'retained' | 'loaded' | 'reused',
  releasedTextContext: boolean,
};

function requireSupportedSwaCacheMeasurement({ measurement, textGeneration }: {
  measurement: WorkerGenerateInput['measurement'], textGeneration: boolean,
}): void {
  if (!textGeneration || measurement?.observation === 'vision' || measurement?.q2Placement !== undefined) {
    throw new LlamaCppBrowserError({ code: 'unsupported-input', details: 'SWA cache measurements require text generation without a vision or Q2 placement measurement.' });
  }
}

/** A chat warmup defers image resources until an image request needs them. */
export async function prepareSession({ request, onProgress, signal }: {
  request: SessionRequest, onProgress: ({ progress }: { progress: Progress }) => void, signal: AbortSignal | undefined,
}) {
  const { imageInput } = request;
  const projector = (() => {
    switch (imageInput) {
    case undefined: return 'load-if-present';
    case 'when_available': return 'defer';
    case 'disabled': return 'disabled';
    default: {
      const exhaustive: never = imageInput;
      throw new Error(String(exhaustive));
    }
    }
  })();
  return prepareChatSession({ request, onProgress, signal, projector });
}

/** A text-only request needs the LM, not the image encoder. Inspect all history
 * parts, not just the latest message; text resembling an image marker is text. */
export async function prepareGenerationSession({ request, onProgress, signal }: {
  request: WorkerGenerateInput & SessionRequest, onProgress: ({ progress }: { progress: Progress }) => void, signal: AbortSignal | undefined,
}) {
  const needsProjector = request.messages.some(message => typeof message.content !== 'string' && message.content.some(part => {
    switch (part.type) {
    case 'image': return true;
    case 'text': return false;
    default: {
      const exhaustive: never = part;
      throw new Error(String(exhaustive));
    }
    }
  }));
  const { imageInput } = request;
  const projector = (() => {
    switch (imageInput) {
    case undefined:
    case 'when_available': return needsProjector ? 'load-if-present' : 'defer';
    case 'disabled':
      if (needsProjector) {
        throw new LlamaCppBrowserError({ code: 'unsupported-input', details: 'Image input is disabled for this chat.' });
      }
      return 'disabled';
    default: {
      const exhaustive: never = imageInput;
      throw new Error(String(exhaustive));
    }
    }
  })();
  return prepareChatSession({ request, onProgress, signal, projector, generation: true });
}

async function prepareChatSession({ request, onProgress, signal, projector, generation }: {
  request: SessionRequest, onProgress: ({ progress }: { progress: Progress }) => void, signal: AbortSignal | undefined,
  projector: ProjectorPolicy, generation?: true,
}) {
  const preparation = createPreparationProgress({
    onProgress,
    ...(generation && !request.measurement && { chat: { withProjector: projector === 'load-if-present' && !!request.resolvedModel?.directory.projectorFile } }),
  });
  const session = await prepareResidentSession({ request, onProgress: preparation.report, signal, purpose: { kind: 'chat', projector, progress: preparation } });
  if (session.sequenceRemoval === undefined || session.chatMetadata === undefined) {
    throw new LlamaCppBrowserError({ code: 'runtime-error' });
  }
  preparation.ready();
  return { ...session, sequenceRemoval: session.sequenceRemoval, ...session.chatMetadata };
}

/** Release prefix/recurrent state and context callbacks while retaining model
 * weights and backing files. Used for allocation preferences, diagnostics and
 * deferred projector loading; no checkpoint may outlive its native context. */
async function releaseResidentContext({ core, current }: { core: Core, current: ResidentModel }): Promise<void> {
  const context = current.context;
  const checkpoint = current.cache.checkpoint;
  current.context = 0n;
  current.chatMetadata = undefined;
  current.contextProjector = undefined;
  current.contextSwaCacheMode = undefined;
  current.contextPromptLookup = undefined;
  delete current.contextQwen4Pair;
  current.sequenceRemoval = undefined;
  current.slidingWindow = 0;
  current.cache.checkpoint = undefined;
  current.cache.tokens = [];
  current.cache.validity = 'invalid';
  current.cache.initialMemoryState = 'unknown';
  try {
    disposePromptCheckpoint({ core, checkpoint });
  } finally {
    try {
      if (context !== 0n) {
        await core.api.llama_free(context);
      }
    } finally {
      current.census?.release();
      current.census = undefined;
    }
  }
}

function optionalContextField({ core, field }: { core: Core, field: 'n_outputs_max' | 'n_seq_max' | 'n_rs_seq' | 'qsa_compact_pool' | 'bicore_qwen4_pair' }): ReturnType<Core['fieldLayout']> | undefined {
  try {
    return core.fieldLayout({ name: 'llama_context_params', field });
  } catch {
    return undefined;
  }
}

function readContextUint32({ core, params, field }: { core: Core, params: LlamaRecordAllocation<'llama_context_params'>, field: 'n_outputs_max' | 'n_seq_max' | 'n_rs_seq' }): number | undefined {
  const layout = optionalContextField({ core, field });
  if (layout?.kind !== 'unsigned' || layout.size !== 4) {
    return undefined;
  }
  const bytes = core.bytes({ pointer: params + layout.offset, length: layout.size });
  return new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength).getUint32(0, true);
}

/** Audio is a fresh, bounded context, never a chat-cache continuation. The caller
 * owns releaseMediaSession, including failures during preparation. */
export async function prepareAudioSession({ request, contextTokens, audioBackend, onProgress, signal }: {
  request: SessionRequest, contextTokens: number, audioBackend: AudioBackend,
  onProgress: ({ progress }: { progress: Progress }) => void, signal: AbortSignal | undefined,
}) {
  if (signal?.aborted) {
    throw new LlamaCppBrowserError({ code: 'aborted' });
  }
  if (request.measurement?.swaCacheMode !== undefined) {
    requireSupportedSwaCacheMeasurement({ measurement: request.measurement, textGeneration: false });
  }
  if (!retainsMultipleModels()) {
    await releaseMediaSession();
  }
  return prepareResidentSession({ request, onProgress, signal, purpose: { kind: 'audio', contextTokens, audioBackend } });
}

/** A live owner keeps this resident until explicit close. Unlike audio synthesis,
 * vision settings still apply to the Omni projector. No chat prefix is reused. */
export async function prepareLiveSession({ request, onProgress, signal }: {
  request: SessionRequest, onProgress: ({ progress }: { progress: Progress }) => void, signal: AbortSignal | undefined,
}) {
  signal?.throwIfAborted();
  if (request.measurement?.swaCacheMode !== undefined) {
    requireSupportedSwaCacheMeasurement({ measurement: request.measurement, textGeneration: false });
  }
  if (!retainsMultipleModels()) {
    await releaseMediaSession();
  }
  // TODO(live-conversation): Only the three WebGPU JSPI artifacts export the
  // required mtmd APIs. CPU and Asyncify profiles are not supported here.
  return prepareResidentSession({ request, onProgress, signal, purpose: { kind: 'live', contextTokens: request.options.contextTokens ?? 8192 } });
}

/** Runtime ownership stays here for both execution implementations. A capability
 * query must not evict an otherwise reusable native model or its prompt cache. */
export async function prepareRuntime({ request, onProgress, signal }: {
  request: Pick<SessionRequest, 'options' | 'assetBaseURL' | 'measurement'>,
  onProgress: ({ progress }: { progress: Progress }) => void, signal: AbortSignal | undefined,
}): Promise<{ core: Core, profile: LlamaCppProfile }> {
  if (signal?.aborted) {
    throw new LlamaCppBrowserError({ code: 'aborted', cause: signal.reason });
  }
  const profile = runtime?.requestedProfile === request.options.profile && runtime.assetBaseURL === request.assetBaseURL
    ? runtime.profile : await resolveRuntimeProfile({ profile: request.options.profile });
  if (signal?.aborted) {
    throw new LlamaCppBrowserError({ code: 'aborted', cause: signal.reason });
  }
  const gpuProfileProduction = request.measurement?.gpuProfileProduction;
  if (!runtime || runtime.profile !== profile || runtime.assetBaseURL !== request.assetBaseURL || runtime.gpuProfileProduction !== gpuProfileProduction) {
    await releaseSession({ releaseRuntime: true });
    onProgress({ progress: { phase: 'initializing', stage: 'runtime', completed: 0, total: 0 } });
    if (signal?.aborted) {
      throw new LlamaCppBrowserError({ code: 'aborted', cause: signal.reason });
    }
    const schedule = gpuProfileProduction === undefined ? {} : { gpuProfileProduction };
    runtime = { profile, requestedProfile: request.options.profile, assetBaseURL: request.assetBaseURL, ...schedule, core: await loadRuntime({ profile, assetBaseURL: request.assetBaseURL, ...schedule }) };
    beginMemoryDiagnostics({ core: runtime.core, profile });
  }
  runtime.requestedProfile = request.options.profile;
  return { core: runtime.core, profile };
}

class RetryWithoutOptionalExpertStorage extends Error {}

function canKeepOtherResidents({ error }: { error: unknown }): boolean {
  if (error instanceof DOMException && error.name === 'AbortError') {
    return true;
  }
  if (!(error instanceof LlamaCppBrowserError)) {
    return false;
  }
  const code = errorCode({ error });
  switch (code) {
  case 'aborted': case 'storage-error': case 'missing-model': case 'invalid-gguf': case 'unsupported-input': case 'audio-model-unsupported': case 'unavailable': case 'resident-model-limit': return true;
  case 'runtime-error': case 'worker-failed': case 'busy': case 'duplicate-model': case 'template-unsupported': case 'reasoning-unsupported': case 'context-full': case 'audio-reference-required': case 'audio-reference-invalid': case 'audio-output-empty': return false;
  default: {
    const exhaustive: never = code;
    throw new Error(String(exhaustive));
  }
  }
}

async function retireFailedSlot({ slot }: { slot: ResidentSlot }): Promise<void> {
  try {
    await releaseSlot({ slot });
  } finally {
    await releaseSession({ releaseRuntime: true });
  }
}

async function prepareResidentSession({ request, purpose, onProgress, signal }: {
  request: SessionRequest, purpose: SessionPurpose,
  onProgress: ({ progress }: { progress: Progress }) => void, signal: AbortSignal | undefined,
}) {
  if (!retainsMultipleModels()) {
    const initialResident = singleSlot.resident;
    const initialModelId = initialResident?.modelId;
    if (!initialResident && request.resolvedModel) {
      setWorkerModelActivity({ model: request.resolvedModel, phase: 'loading' });
    }
    try {
      return await prepareWithOptionalStorageFallback({ request, purpose, onProgress, signal, slot: singleSlot, beforeLoad: undefined });
    } catch (error) {
      // Weights can already belong to the slot when cancellation arrives
      // between model load and context/projector initialization.
      if (signal?.aborted && singleSlot.resident && singleSlot.resident !== initialResident) {
        await releaseSlot({ slot: singleSlot });
      }
      throw error;
    } finally {
      if (initialResident !== singleSlot.resident || initialModelId !== singleSlot.resident?.modelId) {
        notifyWorkerLoadedModelsChanged();
      }
    }
  }
  if (!request.resolvedModel || request.resolvedModel.modelId !== request.modelId) {
    throw new LlamaCppBrowserError({ code: 'missing-model' });
  }
  if (signal?.aborted) {
    throw new LlamaCppBrowserError({ code: 'aborted', cause: signal.reason });
  }
  const sourceScopeId = readSourceScopeId({ resolvedModel: request.resolvedModel });
  const replacingMedia = mediaSlot.resident !== undefined;
  let key: string | undefined;
  switch (purpose.kind) {
  case 'chat':
    key = modelSlotKey({ resolvedModel: request.resolvedModel, sourceScopeId });
    break;
  case 'audio': case 'live':
    await releaseMediaSession();
    break;
  default: {
    const exhaustive: never = purpose;
    throw new Error(String(exhaustive));
  }
  }
  const slot = key === undefined ? mediaSlot : modelSlots.get(key) ?? { resident: undefined, mountDirectory: `/resident-models/${++nextMountId}`, sourceScopeId };
  const initialResident = slot.resident;
  const initialModelId = initialResident?.modelId;
  const replacing = key === undefined
    ? replacingMedia
    : initialResident !== undefined || hasResidentForModel({ modelId: request.modelId, sourceScopeId });
  const beforeLoad = replacing ? undefined : () => makeRoomForResidentModel({ request, replaceMatchingNativeModel: false, signal });
  try {
    if (!initialResident) {
      setWorkerModelActivity({ model: request.resolvedModel, phase: 'loading' });
    }
    if (key !== undefined && !initialResident) {
      if (signal?.aborted) {
        throw new LlamaCppBrowserError({ code: 'aborted', cause: signal.reason });
      }
      // A local registration can be replaced with another source under the
      // same public name. Clear its old slot within the accepting source scope.
      await invalidateModelSlots({ modelId: request.modelId, sourceScope: { sourceScopeId } });
    }
    const prepared = await prepareWithOptionalStorageFallback({ request, purpose, onProgress, signal, slot, beforeLoad });
    if (key !== undefined) {
      // The owned model, file readers and context are ready together. Never
      // expose an incompletely initialized candidate as a cache hit.
      modelSlots.set(key, slot);
      residentUseOrder.set(slot, ++nextResidentUse);
    }
    return prepared;
  } catch (error) {
    try {
      if (!canKeepOtherResidents({ error })) {
        await retireFailedSlot({ slot });
      } else if (initialResident !== slot.resident || !initialResident) {
        await releaseSlot({ slot });
      }
    } catch { /* Preserve the initially reported error after retiring. */ }
    if (key !== undefined && modelSlots.get(key) === slot && !slot.resident) {
      modelSlots.delete(key);
    }
    throw error;
  } finally {
    const committed = key === undefined ? mediaSlot.resident : modelSlots.get(key)?.resident;
    if (initialResident !== committed || initialModelId !== committed?.modelId) {
      notifyWorkerLoadedModelsChanged();
    }
  }
}

async function prepareWithOptionalStorageFallback({ request, purpose, onProgress, signal, slot, beforeLoad }: {
  request: SessionRequest, purpose: SessionPurpose, onProgress: ({ progress }: { progress: Progress }) => void,
  signal: AbortSignal | undefined, slot: ResidentSlot, beforeLoad: (() => Promise<void>) | undefined,
}) {
  try {
    return await prepareResidentSessionAttempt({ request, purpose, onProgress, signal, storage: 'automatic', slot, beforeLoad });
  } catch (error) {
    if (!(error instanceof RetryWithoutOptionalExpertStorage)) {
      throw error;
    }
    return prepareResidentSessionAttempt({ request, purpose, onProgress, signal, storage: 'fallback', slot, beforeLoad });
  }
}

async function prepareResidentSessionAttempt({ request, purpose, onProgress, signal, storage, slot, beforeLoad }: {
  request: SessionRequest, purpose: SessionPurpose,
  onProgress: ({ progress }: { progress: Progress }) => void, signal: AbortSignal | undefined,
  storage: 'automatic' | 'fallback',
  slot: ResidentSlot,
  beforeLoad: (() => Promise<void>) | undefined,
}) {
  const chatProgress = (() => {
    switch (purpose.kind) {
    case 'chat': return purpose.progress;
    case 'audio': case 'live': return undefined;
    default: return purpose satisfies never;
    }
  })();
  const checkCancelled = (): void => {
    if (signal?.aborted) {
      const { resident } = slot;
      if (resident) {
        resident.cache.validity = 'invalid';
        resident.cache.initialMemoryState = 'unknown';
        const checkpoint = resident.cache.checkpoint;
        resident.cache.checkpoint = undefined;
        if (runtime) {
          disposePromptCheckpoint({ core: runtime.core, checkpoint });
        }
      }
      throw new LlamaCppBrowserError({ code: "aborted" });
    }
  };
  checkCancelled();
  if (!request.resolvedModel || request.resolvedModel.modelId !== request.modelId) {
    throw new LlamaCppBrowserError({ code: 'missing-model' });
  }
  const swaCacheMode = request.measurement?.swaCacheMode;
  const requestedMicrobatch = request.measurement?.prefillMicrobatchWidth;
  // Validate before acquiring a runtime or any model resources, including
  // direct native callers that did not pass through worker message validation.
  const requestedChatContext = (() => {
    switch (purpose.kind) {
    case 'chat':
      if (swaCacheMode !== undefined) {
        requireSupportedSwaCacheMeasurement({ measurement: request.measurement, textGeneration: purpose.projector !== 'load-if-present' });
      }
      if (requestedMicrobatch !== undefined && purpose.projector === 'load-if-present') {
        throw new LlamaCppBrowserError({ code: 'unsupported-input', details: 'Prefill microbatch comparisons require text input.' });
      }
      return chatContextTokensSchema.parse(request.options.contextTokens ?? defaultChatContextTokens);
    case 'audio': case 'live': return undefined;
    default: {
      const exhaustive: never = purpose;
      throw new Error(String(exhaustive));
    }
    }
  })();
  const { core, profile } = await prepareRuntime({ request, onProgress, signal });
  checkCancelled();
  const api = core.api;
  const expertStorageRecovery = core.expertStorageRecovery;
  const qwen4Optimizer = purpose.kind === 'chat' && mayUseQwen4Optimization({ profile }) ? core.qwen4ModelOptimization : undefined;
  const requestedQwen4 = request.options.architectureOptimizations?.qwen4 ?? DEFAULT_LLAMA_CPP_BROWSER_ARCHITECTURE_OPTIMIZATIONS.qwen4;
  // BiCore resolves this intent against the actual model and device. Use the
  // request in this slot's reuse check even when the resulting placement falls back.
  const memoryPolicy = core.setModelMemoryPolicy === undefined ? undefined
    : request.options.memoryPolicy ?? DEFAULT_LLAMA_CPP_BROWSER_MEMORY_POLICY;
  if (storage === 'fallback' && !expertStorageRecovery) {
    throw new LlamaCppBrowserError({ code: 'runtime-error' });
  }
  const directory = request.resolvedModel.directory;
  const q2Placement = request.measurement?.q2Placement;
  if (purpose.kind !== 'chat' && !directory.projectorFile) {
    throw new LlamaCppBrowserError({ code: 'audio-model-unsupported' });
  }
  const boundedOutputLoader = purpose.kind === 'chat' && directory.projectorFile === undefined &&
    q2Placement === undefined && usesWebGpu({ profile }) ? expertStorageRecovery?.loadWithOutputLimit : undefined;
  // Preserve the same bounded model storage while comparing smaller widths.
  // Larger widths need matching output storage for every requested column.
  const nativeMicrobatch = requestedMicrobatch ?? prefillMicroBatchTokens;
  const outputColumnLimit = boundedOutputLoader === undefined ? undefined : Math.max(prefillMicroBatchTokens, nativeMicrobatch);
  const sourceId = (() => {
    const location = request.resolvedModel.location;
    switch (location.kind) {
    case 'local-files': return location.sourceId;
    case 'opfs-user': case 'hugging-face': case 'host': case 'temp': return undefined;
    default: {
      const exhaustive: never = location;
      throw new Error(String(exhaustive));
    }
    }
  })();
  const mountDirectory = slot.mountDirectory ?? '/models';
  const { resident } = slot;
  // A confirmed save changes the public name, while the captured File source
  // and its provenance stay unchanged. Names alone never establish equivalence.
  const sameIdentity = resident !== undefined && (retainsMultipleModels() || (sourceId !== undefined || resident.sourceId !== undefined
    ? sourceId !== undefined && resident.sourceId === sourceId
    : resident.modelId === request.modelId));
  const sameOutputColumns = resident?.outputColumnLimit === outputColumnLimit;
  const readOutputPlacement = resident?.outputColumnLimit !== undefined && outputColumnLimit !== undefined
    ? core.readModelOutputColumnPlacement : undefined;
  let unchanged = sameIdentity && resident !== undefined && resident.q2Placement === q2Placement &&
    (resident.qwen4Optimization === undefined || resident.qwen4Optimization.requested === requestedQwen4) &&
    (resident.memoryPolicy ?? DEFAULT_LLAMA_CPP_BROWSER_MEMORY_POLICY) === (memoryPolicy ?? DEFAULT_LLAMA_CPP_BROWSER_MEMORY_POLICY) &&
    (sameOutputColumns || readOutputPlacement !== undefined) && resident.files.length === directory.files.length;
  if (unchanged && resident) {
    for (let index = 0; index < directory.files.length; index++) {
      const next = directory.files[index]!;
      const previous = resident.files[index]!;
      if (previous.relativePath !== next.relativePath || previous.file.size !== next.file.size || previous.file.lastModified !== next.file.lastModified || !await sameModelFile({ previous, next })) {
        unchanged = false;
        break;
      }
    }
  }
  if (unchanged && resident && !sameOutputColumns) {
    checkCancelled();
    // A previous allocation fallback can have no active limit even though the
    // width was considered. In that case a different width can change placement.
    const placement = readOutputPlacement?.({ model: resident.model });
    unchanged = placement?.status === 'not-evaluated' && placement.effectiveLimit === 0;
  }
  if (resident && !unchanged) {
    await releaseSlot({ slot });
  }
  if (resident && unchanged) {
    resident.modelId = request.modelId;
  }
  checkCancelled();
  if (!slot.resident) {
    onProgress({ progress: { phase: 'initializing', stage: 'model-files', completed: 0, total: 0 } });
    checkCancelled();
    setWorkerModelActivity({ model: request.resolvedModel, phase: 'loading' });
    sampleMemoryDiagnostics({ core, checkpoint: 'before-model-load' });
    const fileRows = fileBackedRowsCapability({ core });
    const weights = [directory.primaryFile, ...directory.files.filter(entry => entry.relativePath !== directory.primaryFile.relativePath && entry.relativePath !== directory.projectorFile?.relativePath)];
    const shardReads: ReturnType<typeof createModelFileDiagnostics>['counters'][] = [];
    let retainedReadCache = false;
    let loadFailure: { error: unknown } | undefined;
    let cleanupFailure: { error: unknown } | undefined;
    const mounts: ReturnType<typeof mountReadOnlyFile>[] = [];
    const accesses: { close(): void }[] = [];
    const allocations: bigint[] = [];
    let callback: number | bigint | undefined;
    let model: LlamaModel | 0n = 0n;
    let readingMetadata = q2Placement !== undefined;
    const reportFileReads = (() => {
      const debug = request.debug ?? 'off';
      switch (debug) {
      case 'on': return true;
      case 'off': return false;
      default: {
        const exhaustive: never = debug;
        throw new Error(String(exhaustive));
      }
      }
    })();
    const readCache = createModelReadCache({ mode: 'read-ahead', now: reportFileReads ? () => performance.now() : undefined });
    const started = performance.now();
    logDiagnostic({ diagnostic: { event: "load-start", profile } });
    try {
      const table = weights.find(entry => ngramTableName({ path: entry.relativePath }) !== undefined);
      if (table !== undefined) {
        const header = await inspectModelFileDetails({ file: table.file, signal });
        const tensor = header.status === 'weights' && header.value.format === 'gguf' && header.value.tensors.length === 1 ? header.value.tensors[0] : undefined;
        // Names discover candidates. Only a real PLE-only GGUF may stand in
        // for the omitted numbered shard. The native loader checks its shape.
        if (tensor?.name !== 'per_layer_token_embd.weight' || tensor.dtype !== ngramTableName({ path: table.relativePath })?.precision) {
          throw new LlamaCppBrowserError({ code: 'invalid-gguf' });
        }
      }
      const placementDevice = q2Placement === undefined ? undefined : await resolveQ2PlacementDevice({ core, profile });
      for (const [index, entry] of weights.entries()) {
        checkCancelled();
        const access = await openModelFileAccess({ entry, mode: fileAccessMode });
        accesses.push(access);
        // Retain ownership before cancellation can throw. Do not open the next
        // shard or start native loading after a cancelled storage acquisition.
        checkCancelled();
        if (access.getSize() !== entry.file.size) {
          throw new LlamaCppBrowserError({ code: 'storage-error' });
        }
        const readWithTail = access.readWithTail?.bind(access);
        const traced = createModelFileDiagnostics({
          ordinal: index + 1,
          source: {
            size: access.getSize(),
            ...(readWithTail ? { readWithTail } : {}),
            read({ destination, offset }) {
              // This source outlives the loading request when PLE is file-backed.
              // Do not capture its AbortSignal as the lifetime cancellation token.
              return access.read(destination, { at: offset });
            },
          },
        });
        shardReads.push(traced.counters);
        const cached = readCache.wrap({ source: traced.source });
        mounts.push(mountReadOnlyFile({
          core,
          path: `${mountDirectory}/${entry.relativePath}`,
          // Keep the model cache cold until both arms have read the GGUF metadata.
          source: placementDevice ? { size: cached.size, read: ({ destination, offset }) => readingMetadata ? traced.source.read({ destination, offset }) : cached.read({ destination, offset }) } : cached,
          maxChunkBytes: 8 * 1024 * 1024,
        }));
      }
      checkCancelled();
      const targetWeights = placementDevice ? await inspectQ2Placement({
        core,
        device: placementDevice,
        paths: mounts.map(mount => mount.path),
        allocations,
        signal,
      }) : undefined;
      readingMetadata = false;
      checkCancelled();
      if (beforeLoad !== undefined) {
        await beforeLoad();
        checkCancelled();
      }
      const params = core.allocRecord({ name: "llama_model_params" });
      allocations.push(params);
      await api.llama_model_default_params(params);
      qwen4Optimizer?.request({ params, enabled: requestedQwen4 === 'enabled' });
      if (memoryPolicy !== undefined) {
        core.setModelMemoryPolicy?.({ params, requested: memoryPolicy });
      }
      for (const [field, value] of Object.entries({
        n_gpu_layers: usesWebGpu({ profile }) ? 999 : 0,
        load_mode: core.constant({ name: "LLAMA_LOAD_MODE_NONE" }),
        lazy_mode: core.constant({ name: fileRows ? 'LLAMA_LAZY_MODE_ON' : 'LLAMA_LAZY_MODE_OFF' }),
        check_tensors: 0,
      })) {
        core.setField({ name: "llama_model_params", pointer: params, field: field, value: value });
      }
      if (q2Placement !== undefined && placementDevice && targetWeights) {
        let buft: Awaited<ReturnType<typeof resolveQ2BaselineBuffer>>;
        switch (q2Placement) {
        case 'baseline': buft = await resolveQ2BaselineBuffer({ core });
          break;
        case 'gpu': buft = placementDevice.buft;
          break;
        default: {
          const exhaustive: never = q2Placement;
          throw new Error(`Unexpected Q2 placement policy: ${exhaustive}`);
        }
        }
        checkCancelled();
        setQ2PlacementOverrides({ core, params, names: targetWeights, buft, allocations });
      }
      let lastProgress = 0;
      callback = core.module.addFunction((amount: number) => {
        if (performance.now() - lastProgress > 150) {
          onProgress({ progress: { phase: "loading", completed: Math.max(0, Math.min(1, amount)), total: 1 } });
          lastProgress = performance.now();
        }
        return signal?.aborted ? 0 : 1;
      }, core.pointerBytes === 8 ? "ifj" : "ifi");
      core.setField({ name: "llama_model_params", pointer: params, field: "progress_callback", value: BigInt(callback) });
      const path = core.utf8({ text: `${mountDirectory}/${directory.primaryFile.relativePath}` });
      allocations.push(path);
      onProgress({ progress: { phase: "loading", completed: 0, total: 1 } });
      checkCancelled();
      logDiagnostic({ diagnostic: { event: 'operation-start', stage: 'model-load', profile, modelFileCount: weights.length, fileBackedRowsAvailable: Boolean(fileRows) } });
      let load: () => Promise<LlamaModel | 0n>;
      if (weights.length > 1 || storage === 'fallback' || outputColumnLimit !== undefined) {
        const pointers = core.alloc({ bytes: weights.length * core.pointerBytes });
        allocations.push(pointers);
        const paths = weights.length === 1 ? [path] : weights.map(entry => {
          const value = core.utf8({ text: `${mountDirectory}/${entry.relativePath}` });
          allocations.push(value);
          return value;
        });
        const bytes = core.bytes({ pointer: pointers, length: paths.length * core.pointerBytes });
        const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
        paths.forEach((value, index) => {
          if (core.pointerBytes === 8) {
            view.setBigUint64(index * 8, value, true);
          } else {
            view.setUint32(index * 4, Number(value), true);
          }
        });
        // Each pointer-width entry holds a NUL-terminated path with its original casing.
        const address: bigint = pointers;
        const pathTable = address as LlamaModelPathTable;
        switch (storage) {
        case 'automatic':
          load = () => boundedOutputLoader && outputColumnLimit !== undefined
            ? boundedOutputLoader({ paths: pathTable, count: weights.length, params, maximumOutputColumns: outputColumnLimit })
            : api.llama_model_load_from_splits(pathTable, BigInt(weights.length), params);
          break;
        case 'fallback':
          load = () => expertStorageRecovery!.reload({ paths: pathTable, count: weights.length, params });
          break;
        default: {
          const exhaustive: never = storage;
          throw new Error(`Unexpected expert storage policy: ${exhaustive}`);
        }
        }
      } else {
        load = () => api.llama_model_load_from_file(path, params);
      }
      // Never enter a second native call from a weight/progress callback.
      // Drain manual unloads only between completed Wasm operations.
      await request.onNativeIdle?.({ beforeRelease: undefined });
      checkCancelled();
      model = await loadWithWeightPlan({ core, profile, slot, request, params, load, checkCancelled });
      checkCancelled();
      if (model === 0n) {
        logDiagnostic({ diagnostic: { event: 'native-error', stage: 'model-load', profile, failureKind: 'native-model-load-failed' } });
        throw new LlamaCppBrowserError({ code: 'runtime-error' });
      }
      let qwen4Optimization: Qwen4ModelOptimization | undefined;
      if (qwen4Optimizer) {
        const selected = qwen4Optimizer.read({ model });
        if (selected || await readLoadedModelArchitecture({ core, model }) === 'qwen4exp') {
          qwen4Optimization = { requested: requestedQwen4, selected: selected ? 'enabled' : 'disabled' };
        }
        checkCancelled();
      }
      const retainedShard = fileRows?.retainedShard({ model, count: weights.length });
      let releaseFiles: (() => void) | undefined;
      if (retainedShard !== undefined) {
        // Success-only ownership transfer. Unused shards still drain in finally.
        const keptMounts = mounts.splice(retainedShard, 1);
        const keptAccesses = accesses.splice(retainedShard, 1);
        retainedReadCache = true;
        releaseFiles = () => {
          try {
            releaseModelFiles({ mounts: keptMounts, accesses: keptAccesses });
          } finally {
            readCache.dispose();
          }
        };
      }
      // Remember the requested policy even when allocation required an ordinary
      // reload. Reusing that recovered model must not trigger another promotion.
      slot.resident = { modelAllocation: createMemoryAllocationIdentity(), releaseFiles, model, projector: undefined, context: 0n, sequenceRemoval: undefined, slidingWindow: 0, cache: { tokens: [], validity: 'invalid', checkpoint: undefined, initialMemoryState: 'unknown' }, modelId: request.modelId, sourceId, files: directory.files, chatMetadata: undefined, contextProjector: undefined, contextSwaCacheMode: undefined, q2Placement, outputColumnLimit };
      if (memoryPolicy !== undefined) {
        slot.resident.memoryPolicy = memoryPolicy;
      }
      if (qwen4Optimization !== undefined) {
        slot.resident.qwen4Optimization = qwen4Optimization;
      }
      if (retainedShard !== undefined) {
        slot.resident.retainedModelReads = { shardOrdinal: retainedShard + 1, counters: readCache.counters };
      }
      model = 0n;
      sampleMemoryDiagnostics({ core, checkpoint: 'model-loaded' });
      onProgress({ progress: { phase: "loading", completed: 1, total: 1 } });
      logDiagnostic({ diagnostic: { event: "load-complete", elapsedMs: performance.now() - started, profile, ...(retainedShard === undefined ? {} : { retainedShardOrdinal: retainedShard + 1 }) } });
    } catch (error) {
      loadFailure = { error };
      sampleMemoryDiagnostics({ core, checkpoint: 'model-load-failed' });
    } finally {
      const attempt = ({ operation }: { operation: () => void }): void => {
        try {
          operation();
        } catch (error) {
          cleanupFailure ??= { error };
        }
      };
      // Each resource has independent ownership. A failed destructor or callback
      // removal must not skip the remaining native allocations and file handles.
      if (model !== 0n) {
        const pendingModel = model;
        model = 0n;
        try {
          await api.llama_model_free(pendingModel);
        } catch (error) {
          cleanupFailure ??= { error };
        }
      }
      if (callback !== undefined) {
        const pendingCallback = callback;
        callback = undefined;
        attempt({ operation: () => core.module.removeFunction(pendingCallback) });
      }
      while (allocations.length) {
        const pointer = allocations.pop()!;
        attempt({ operation: () => core.free({ pointer }) });
      }
      attempt({ operation: () => releaseModelFiles({ mounts, accesses }) });
      if (!retainedReadCache) {
        attempt({ operation: () => readCache.dispose() });
      }
      try {
        if (reportFileReads || request.measurement) {
          logDiagnostic({
            diagnostic: {
              event: 'file-read-performance',
              profile,
              fileReads: { target: 'model', ...readCache.counters },
              modelShardReads: shardReads,
            },
          });
        }
      } catch { /* Read diagnostics must not replace the load/cleanup result. */ }
      if (cleanupFailure) {
        // Also reclaim a published model's retained shard if cleanup of another
        // shard failed. Never reuse a module with incomplete resource cleanup.
        try {
          await retireFailedSlot({ slot });
        } catch { /* Keep the first failure; releaseSession retires the module. */ }
      }
    }
    // Keep the original failure, including `throw undefined`, after every
    // independent cleanup has been attempted. Never override it in finally.
    if (loadFailure) {
      throw loadFailure.error;
    }
    if (cleanupFailure) {
      throw cleanupFailure.error;
    }
  } else {
    logDiagnostic({ diagnostic: { event: "model-reused", profile } });
  }
  const current = slot.resident;
  if (!current) {
    throw new LlamaCppBrowserError({ code: "runtime-error" });
  }
  checkCancelled();
  if (current !== resident) {
    await request.onNativeIdle?.({ beforeRelease: undefined });
    checkCancelled();
    await accountLoadedModel({ request, slot, onProgress });
    checkCancelled();
  }
  if (request.measurement) {
    current.descriptor ??= await readLoadedModelDescriptor({ core, model: current.model });
    logDiagnostic({ diagnostic: { event: 'native-info', loadedModelDescriptor: current.descriptor } });
    checkCancelled();
  }
  let measuredSwa: { full: boolean, slidingWindowTokens: number, field: ReturnType<Core['fieldLayout']> } | undefined;
  if (swaCacheMode !== undefined) {
    const slidingWindowTokens = current.descriptor?.slidingWindowTokens;
    if (slidingWindowTokens === undefined || slidingWindowTokens <= 0) {
      throw new LlamaCppBrowserError({ code: 'unsupported-input', details: 'SWA cache measurements require a native sliding window.' });
    }
    let field: ReturnType<Core['fieldLayout']>;
    try {
      field = core.fieldLayout({ name: 'llama_context_params', field: 'swa_full' });
    } catch {
      throw new LlamaCppBrowserError({ code: 'unsupported-input', details: 'The runtime has no SWA cache mode parameter.' });
    }
    if (field.kind !== 'boolean' || field.size !== 1) {
      throw new LlamaCppBrowserError({ code: 'unsupported-input', details: 'The runtime has an incompatible SWA cache mode parameter.' });
    }
    switch (swaCacheMode) {
    case 'full': measuredSwa = { full: true, slidingWindowTokens, field };
      break;
    case 'compact': measuredSwa = { full: false, slidingWindowTokens, field };
      break;
    default: {
      const exhaustive: never = swaCacheMode;
      throw new Error(String(exhaustive));
    }
    }
  }
  // Keep the LM allocation when a text request opts out of image input. A
  // context built with the projector cannot carry its KV into the text path.
  if (purpose.kind === 'chat' && purpose.projector === 'disabled' && current.projector) {
    try {
      const { contextProjector } = current;
      switch (contextProjector) {
      case 'present':
        await releaseResidentContext({ core, current });
        break;
      case 'absent':
      case undefined: break;
      default: {
        const exhaustive: never = contextProjector;
        throw new Error(String(exhaustive));
      }
      }
      await current.projector.release();
      current.projector = undefined;
    } catch (error) {
      try {
        await retireFailedSlot({ slot });
      } catch { /* Preserve the original failure. */ }
      throw error;
    }
    checkCancelled();
  }
  const wantsCensus = request.measurement?.observation === 'placement';
  const requestedPromptLookup = request.measurement?.promptLookup;
  const promptLookupMode = requestedPromptLookup !== undefined && purpose.kind === 'chat'
    && purpose.projector !== 'load-if-present' && current.descriptor?.architecture === 'qwen4exp'
    && request.measurement?.observation === undefined && q2Placement === undefined && swaCacheMode === undefined
    ? requestedPromptLookup : undefined;
  const textContext = purpose.kind === 'chat' && (purpose.projector !== 'load-if-present' || !directory.projectorFile) && !current.projector;
  const pairField = textContext && (profile === 'webgpu-wasm64-jspi' || request.measurement?.gpuProfileProduction) && core.qwen4Pair !== undefined
    && current.qwen4Optimization?.requested === 'enabled' && current.qwen4Optimization.selected === 'enabled'
    && requestedPromptLookup === undefined && request.measurement?.observation === undefined
    && q2Placement === undefined && swaCacheMode === undefined ? optionalContextField({ core, field: 'bicore_qwen4_pair' }) : undefined;
  const wantsQwen4Pair = pairField?.kind === 'boolean' && pairField.size === 1;
  // Reserve the recurrent slot from the first turn, including tool turns,
  // only when the runtime can postpone the separate multi-GB row upload.
  // Leave explicit probes and all other layouts on their existing path.
  let deferRows: Core['prepareQwen4Rows'];
  if (wantsQwen4Pair && core.prepareQwen4Rows && profile === 'webgpu-wasm64-jspi'
    && memoryPolicy === 'speed-priority' && requestedChatContext === 32768 && requestedMicrobatch === undefined
    && request.measurement?.qwen4DecodeMode === undefined && !request.measurement?.gpuProfileProduction
    && core.readModelMemoryPlacement && core.decodeWithSampler && core.qwen4Window?.ranked) {
    try {
      if (supportsSingleTokenDevice({ metadata: readGpuRequests({ core })?.metadata })) {
        current.descriptor ??= await readLoadedModelDescriptor({ core, model: current.model });
        if (supportsSingleTokenModel({ descriptor: current.descriptor })) {
          deferRows = core.prepareQwen4Rows;
        }
      }
    } catch { /* Missing evidence keeps the existing tool-context policy. */ }
    checkCancelled();
  }
  const deferPairForTools = !deferRows && memoryPolicy === 'speed-priority' && Boolean(request.tools?.length);
  const initializeQwen4Pair = wantsQwen4Pair && !deferPairForTools;
  const reuseQwen4Pair = wantsQwen4Pair && (!deferPairForTools || current.contextQwen4Pair === true);
  const changedContext = purpose.kind === 'chat' && (current.chatMetadata?.requestedContextTokens !== requestedChatContext
    || current.chatMetadata?.prefillMicrobatch?.requested !== requestedMicrobatch
    || current.contextSwaCacheMode !== swaCacheMode || current.contextPromptLookup !== promptLookupMode
    || (textContext && Boolean(current.contextQwen4Pair) !== reuseQwen4Pair));
  const freshDecodeProbeContext = request.measurement?.qwen4DecodeMode !== undefined;
  if (current.context !== 0n && (Boolean(current.census) !== wantsCensus || changedContext || freshDecodeProbeContext)) {
    // A diagnostic callback belongs to a context, not to all future requests.
    // Keep the loaded model when the context size, SWA mode, or callback changes.
    // Decode-mode comparisons also start without earlier candidates or graph state.
    try {
      await releaseResidentContext({ core, current });
    } catch (error) {
      // A failed native context destructor is not a reusable model/runtime.
      try {
        await retireFailedSlot({ slot });
      } catch { /* Preserve the original failure. */ }
      throw error;
    }
    checkCancelled();
  }
  const debug = request.debug ?? 'off';
  const useProjector = purpose.kind !== 'chat' || purpose.projector === 'load-if-present';
  const preparation: SessionPreparation = {
    projector: directory.projectorFile ? (useProjector ? 'reused' : current.projector ? 'retained' : 'deferred') : 'absent',
    releasedTextContext: false,
  };
  const storageChanged = (() => {
    if (!useProjector || !current.projector) {
      return false;
    }
    switch (purpose.kind) {
    case 'audio': return current.projector.purpose !== 'audio';
    case 'chat': case 'live': {
      if (current.projector.purpose !== 'chat' || !current.projector.visionStorage) {
        return true;
      }
      const preference = request.options.visionBf16Storage;
      const storage = current.projector.visionStorage;
      // Auto owns its resident decision, including an early retry to legacy.
      // A projector loaded for an explicit preference has no auto decision.
      return preference === undefined ? storage.preference !== 'default' : storage.selectedMode !== preference;
    }
    default: {
      const exhaustive: never = purpose;
      throw new Error(String(exhaustive));
    }
    }
  })();
  if (useProjector && directory.projectorFile && (!current.projector || current.projector.debug !== debug || storageChanged)) {
    onProgress({ progress: { phase: 'initializing', stage: 'projector', completed: 0, total: 0 } });
    checkCancelled();
    if (!current.projector && current.context !== 0n && current.contextProjector === 'absent') {
      await releaseResidentContext({ core, current });
      preparation.releasedTextContext = true;
      checkCancelled();
    }
    // For an already loaded companion, debug replacement preserves LM/KV.
    // Text-only requests do not reload a companion just to change its trace.
    await current.projector?.release();
    current.projector = undefined;
    checkCancelled();
    const file = directory.projectorFile;
    const projectorSource = { ...(slot.mountDirectory === undefined ? {} : { mountDirectory: slot.mountDirectory }), fileAccess: fileAccessMode };
    switch (purpose.kind) {
    case 'chat': case 'live': current.projector = await loadProjector({ ...(chatProgress?.projectorProgress && { onProgress: chatProgress.projectorProgress }), core, model: current.model, file, profile, debug, signal, visionBf16Storage: request.options.visionBf16Storage, observation: request.measurement !== undefined || debug === 'on' ? 'enabled' : 'disabled', ...projectorSource });
      break;
    case 'audio': current.projector = await loadProjectorForBackend({ core, model: current.model, file, profile, debug, signal, backend: purpose.audioBackend, purpose: 'audio', visionBf16Storage: undefined, observation: 'disabled', ...projectorSource });
      break;
    default: {
      const exhaustive: never = purpose;
      throw new Error(String(exhaustive));
    }
    }
    preparation.projector = 'loaded';
  }
  checkCancelled();
  if (current.context === 0n) {
    const started = performance.now();
    switch (storage) {
    case 'automatic':
      onProgress({ progress: { phase: 'initializing', stage: 'context', completed: 0, total: 0 } });
      checkCancelled();
      logDiagnostic({ diagnostic: { event: "context-start", profile } });
      break;
    case 'fallback':
      onProgress({ progress: { phase: 'initializing', stage: 'context-retry', completed: 0, total: 0 } });
      checkCancelled();
      logDiagnostic({ diagnostic: { event: 'context-retry', profile, reason: 'optional-expert-storage-allocation' } });
      break;
    default: {
      const exhaustive: never = storage;
      throw new Error(`Unexpected expert storage policy: ${exhaustive}`);
    }
    }
    const cp = core.allocRecord({ name: "llama_context_params" });
    let failure: { error: unknown } | undefined;
    try {
      await api.llama_context_default_params(cp);
      if (wantsCensus) {
        current.census = createBackendCensus({ core, timeDecode: true });
        core.setField({ name: 'llama_context_params', pointer: cp, field: 'cb_eval', value: BigInt(current.census.pointer) });
        core.setField({ name: 'llama_context_params', pointer: cp, field: 'cb_eval_user_data', value: 0n });
      }
      const swaField = measuredSwa?.field ?? core.fieldLayout({ name: 'llama_context_params', field: 'swa_full' });
      if (swaField.kind !== 'boolean' || swaField.size !== 1) {
        throw new LlamaCppBrowserError({ code: 'runtime-error' });
      }
      if (measuredSwa) {
        core.setField({ name: 'llama_context_params', pointer: cp, field: 'swa_full', value: Number(measuredSwa.full) });
      }
      // Read back the native parameter so the checkpoint policy follows what
      // the context receives in both ordinary and measured generation.
      const swaFull = core.bytes({ pointer: cp + swaField.offset, length: 1 })[0] !== 0;
      if (measuredSwa && swaFull !== measuredSwa.full) {
        throw new LlamaCppBrowserError({ code: 'runtime-error', details: 'The requested SWA cache mode did not reach the native context parameters.' });
      }
      current.slidingWindow = swaFull ? 0 : (measuredSwa?.slidingWindowTokens ?? await api.llama_model_n_swa(current.model));
      for (const [field, value] of Object.entries({ n_ubatch: nativeMicrobatch, n_threads: 1, n_threads_batch: 1 })) {
        core.setField({ name: "llama_context_params", pointer: cp, field: field, value: value });
      }
      const trainingSize = await api.llama_model_n_ctx_train(current.model);
      // This is an application allocation target, not an estimate of free device memory.
      // Reject unknown metadata; n_ctx=0 delegates to the model training capacity.
      if (!Number.isSafeInteger(trainingSize) || trainingSize < 1) {
        throw new LlamaCppBrowserError({ code: "runtime-error" });
      }
      let contextTarget: number;
      switch (purpose.kind) {
      case 'chat': contextTarget = requestedChatContext!;
        break;
      case 'audio': case 'live':
        contextTarget = purpose.contextTokens;
        core.setField({ name: 'llama_context_params', pointer: cp, field: 'embeddings', value: 1 });
        core.setField({ name: 'llama_context_params', pointer: cp, field: 'pooling_type', value: core.constant({ name: 'LLAMA_POOLING_TYPE_NONE' }) });
        break;
      default: {
        const exhaustive: never = purpose;
        throw new Error(String(exhaustive));
      }
      }
      const target = Math.min(contextTarget, trainingSize);
      const floor = Math.min(4096, target);
      let requested = target;
      // Wider logical batches are a chat optimization. Audio contexts keep
      // the established batch size and allocation/fallback behavior.
      let configuredPrefillBatchTokens: number;
      switch (purpose.kind) {
      case 'chat': configuredPrefillBatchTokens = prefillBatchTokens;
        break;
      case 'audio': case 'live': configuredPrefillBatchTokens = prefillMicroBatchTokens;
        break;
      default: {
        const exhaustive: never = purpose;
        throw new Error(String(exhaustive));
      }
      }
      // Text prefill, generation, and the cache probe request at most one
      // logits row per decode. Keep the full token microbatch for prefill.
      let defaultOutputs: number | undefined;
      let verifiedMemory: LlamaMemory | undefined;
      const promptLookupCandidates = promptLookupMode !== undefined && readContextUint32({ core, params: cp, field: 'n_seq_max' }) === 1
        && readContextUint32({ core, params: cp, field: 'n_outputs_max' }) !== undefined
        && readContextUint32({ core, params: cp, field: 'n_rs_seq' }) !== undefined
        ? promptLookupCandidateLimits[promptLookupMode] : undefined;
      if (promptLookupCandidates !== undefined) {
        core.setField({ name: 'llama_context_params', pointer: cp, field: 'n_rs_seq', value: promptLookupCandidates });
        core.setField({ name: 'llama_context_params', pointer: cp, field: 'n_outputs_max', value: promptLookupCandidates + 1 });
      }
      const textOnlyContext = purpose.kind === 'chat' && !current.projector
        && request.measurement?.observation !== 'vision';
      let compactPoolEnabled = false;
      if (textOnlyContext && (purpose.projector !== 'load-if-present' || !directory.projectorFile)) {
        const compactPool = optionalContextField({ core, field: 'qsa_compact_pool' });
        // The engine checks the actual architecture and cache layout. A later
        // projector load already releases this context before image input.
        if (compactPool?.kind === 'boolean' && compactPool.size === 1) {
          core.setField({ name: 'llama_context_params', pointer: cp, field: 'qsa_compact_pool', value: 1 });
          compactPoolEnabled = true;
        }
      }
      if (promptLookupCandidates === undefined && textOnlyContext && (purpose.projector !== 'load-if-present' || initializeQwen4Pair) && usesWebGpu({ profile })
        && readContextUint32({ core, params: cp, field: 'n_seq_max' }) === 1) {
        const outputs = readContextUint32({ core, params: cp, field: 'n_outputs_max' });
        if (outputs !== undefined && outputs !== 1) {
          const hasDecoder = await api.llama_model_has_decoder(current.model);
          checkCancelled();
          if (hasDecoder) {
            const hasEncoder = await api.llama_model_has_encoder(current.model);
            checkCancelled();
            if (!hasEncoder) {
              defaultOutputs = outputs;
              core.setField({ name: 'llama_context_params', pointer: cp, field: 'n_outputs_max', value: 1 });
            }
          }
        }
      }
      let qwen4PairEnabled = initializeQwen4Pair && compactPoolEnabled
        && readContextUint32({ core, params: cp, field: 'n_outputs_max' }) === 1
        && readContextUint32({ core, params: cp, field: 'n_seq_max' }) === 1
        && readContextUint32({ core, params: cp, field: 'n_rs_seq' }) === 0;
      if (qwen4PairEnabled) {
        core.setField({ name: 'llama_context_params', pointer: cp, field: 'bicore_qwen4_pair', value: 1 });
        if (deferRows) {
          core.setField({ name: 'llama_context_params', pointer: cp, field: 'bicore_qwen4_defer_rows', value: 1 });
        }
      }
      const wantsInitializationAbort = memoryPolicy === 'speed-priority' && signal !== undefined;
      if (qwen4PairEnabled && wantsInitializationAbort && !core.contextInitializationAbortSupported) {
        logDiagnostic({ diagnostic: { event: 'native-info', stage: 'session', details: 'The runtime does not expose a compatible context initialization abort callback.' } });
      }
      const contextProgress = chatProgress?.contextProgress;
      const setProgress = core.setContextProgress;
      let firstAttempt = true;
      while (true) {
        if (!firstAttempt) {
          onProgress({ progress: { phase: 'initializing', stage: 'context-retry', completed: 0, total: 0 } });
          checkCancelled();
        }
        firstAttempt = false;
        core.setField({ name: "llama_context_params", pointer: cp, field: "n_batch", value: configuredPrefillBatchTokens });
        core.setField({ name: "llama_context_params", pointer: cp, field: "n_ctx", value: requested });
        let retry = false;
        let initializationAbort: number | bigint | undefined;
        let canRemoveCallback = true;
        try {
          if (qwen4PairEnabled && wantsInitializationAbort && core.contextInitializationAbortSupported) {
            checkCancelled();
            initializationAbort = core.module.addFunction(() => signal.aborted ? 1 : 0, core.pointerBytes === 8 ? 'ij' : 'ii');
            core.setField({ name: 'llama_context_params', pointer: cp, field: 'abort_callback', value: BigInt(initializationAbort) });
            core.setField({ name: 'llama_context_params', pointer: cp, field: 'abort_callback_data', value: 0n });
          }
          let progressPointer: number | bigint | undefined;
          if (setProgress && contextProgress) {
            progressPointer = core.module.addFunction((code: number, done: bigint, total: bigint) => {
              contextProgress({ code, done, total });
              return 0;
            }, 'vijj');
          }
          try {
            if (setProgress && progressPointer !== undefined) {
              await setProgress({ pointer: BigInt(progressPointer) });
              checkCancelled();
            }
            if (storage === 'automatic' && expertStorageRecovery) {
              const result = await expertStorageRecovery.initialize({ model: current.model, params: cp });
              current.context = result.context;
              retry = result.retry;
            } else {
              current.context = await api.llama_init_from_model(current.model, cp);
            }
          } finally {
            // This callback belongs to the serialized native call, not the
            // returned context. Detach it before recycling the table entry.
            if (setProgress && progressPointer !== undefined) {
              await setProgress({ pointer: 0n });
              core.module.removeFunction(progressPointer);
            }
          }
          if (initializationAbort !== undefined && current.context !== 0n) {
            const context = current.context;
            try {
              await api.llama_set_abort_callback(context, 0n, 0n);
            } catch (cause) {
              // A returned context still owns the table entry until we detach
              // the callback or destroy the context, even if the turn aborted.
              current.context = 0n;
              canRemoveCallback = false;
              try {
                await api.llama_free(context);
                canRemoveCallback = true;
              } catch { /* Retain the callback until this failed runtime is discarded. */ }
              throw new LlamaCppBrowserError({ code: 'runtime-error', cause });
            }
          }
        } finally {
          if (initializationAbort !== undefined && canRemoveCallback) {
            // A capacity retry can turn the optimized context off.
            try {
              core.setField({ name: 'llama_context_params', pointer: cp, field: 'abort_callback', value: 0n });
            } finally {
              core.module.removeFunction(initializationAbort);
            }
          }
        }
        checkCancelled();
        if (retry) {
          throw new RetryWithoutOptionalExpertStorage();
        }
        if (defaultOutputs !== undefined) {
          const candidate = current.context;
          // A model with no context memory runs encode instead of the
          // memory-backed decode path, even if it reports a decoder.
          const memory = candidate === 0n ? 0n : await api.llama_get_memory(candidate);
          checkCancelled();
          const sequences = memory === 0n || candidate === 0n ? 0 : await api.llama_n_seq_max(candidate);
          checkCancelled();
          if (sequences !== 1) {
            if (candidate !== 0n) {
              current.context = 0n;
              try {
                await api.llama_free(candidate);
              } catch (error) {
                try {
                  await retireFailedSlot({ slot });
                } catch { /* Preserve the context destructor failure. */ }
                throw error;
              }
              checkCancelled();
            }
            core.setField({ name: 'llama_context_params', pointer: cp, field: 'n_outputs_max', value: defaultOutputs });
            if (qwen4PairEnabled) {
              core.setField({ name: 'llama_context_params', pointer: cp, field: 'bicore_qwen4_pair', value: 0 });
              if (deferRows) {
                core.setField({ name: 'llama_context_params', pointer: cp, field: 'bicore_qwen4_defer_rows', value: 0 });
              }
              qwen4PairEnabled = false;
            }
            defaultOutputs = undefined;
            continue;
          }
          verifiedMemory = memory;
        }
        if (current.context !== 0n) {
          sampleMemoryDiagnostics({ core, checkpoint: 'context-ready' });
          current.contextProjector = current.projector ? 'present' : 'absent';
          current.contextSwaCacheMode = swaCacheMode;
          current.contextPromptLookup = promptLookupMode;
          current.contextQwen4Pair = initializeQwen4Pair;
          break;
        }
        if (requestedMicrobatch !== undefined) {
          throw new LlamaCppBrowserError({ code: 'runtime-error', details: 'Unable to allocate the requested prefill microbatch context.' });
        }
        // Preserve context capacity before sacrificing it for a performance-only
        // logical batch increase. The microbatch remains conservative in both cases.
        if (configuredPrefillBatchTokens > prefillMicroBatchTokens) {
          configuredPrefillBatchTokens = prefillMicroBatchTokens;
          logDiagnostic({ diagnostic: { event: "context-retry", contextTokens: requested, batchTokens: configuredPrefillBatchTokens, reason: 'context-allocation' } });
          continue;
        }
        // A normal null return is recoverable; exceptions/traps must never enter this loop.
        if (requested === floor) {
          throw new LlamaCppBrowserError({ code: 'runtime-error' });
        }
        requested = Math.max(floor, Math.floor(requested / 2));
        logDiagnostic({ diagnostic: { event: "context-retry", contextTokens: requested, batchTokens: configuredPrefillBatchTokens, reason: 'context-allocation' } });
      }
      try {
        switch (purpose.kind) {
        // Keep this inside new-context creation, before any warmup, state
        // restore or decode. Only initialization, callbacks and reads precede it.
        case 'chat':
          onProgress({ progress: { phase: 'initializing', stage: 'context-check', completed: 0, total: 0 } });
          checkCancelled();
          current.sequenceRemoval = await probeNewContextSequenceRemoval({ core, context: current.context });
          break;
        case 'audio': case 'live': break;
        default: {
          const exhaustive: never = purpose;
          throw new Error(String(exhaustive));
        }
        }
      } catch (error) {
        logFailure({ stage: 'cache-probe', error });
        throw error;
      }
      checkCancelled();
      const contextTokens = await api.llama_n_ctx(current.context);
      if (!Number.isSafeInteger(contextTokens) || contextTokens < 1) {
        throw new LlamaCppBrowserError({ code: 'runtime-error' });
      }
      switch (purpose.kind) {
      case 'chat': {
        const vocab = await api.llama_model_get_vocab(current.model);
        const memory = verifiedMemory ?? await api.llama_get_memory(current.context);
        const nativeRollbackTokens = await api.llama_n_rs_seq(current.context);
        const nativeBatchTokens = await api.llama_n_batch(current.context);
        const effectiveMicrobatch = requestedMicrobatch === undefined ? undefined : await api.llama_n_ubatch(current.context);
        if (effectiveMicrobatch !== undefined && (!Number.isSafeInteger(effectiveMicrobatch) || effectiveMicrobatch < 1)) {
          throw new LlamaCppBrowserError({ code: 'runtime-error', details: 'The native context returned an invalid prefill microbatch size.' });
        }
        if (!Number.isSafeInteger(nativeBatchTokens) || nativeBatchTokens < 1) {
          throw new LlamaCppBrowserError({ code: 'runtime-error' });
        }
        if (vocab === 0n || !Number.isSafeInteger(nativeRollbackTokens) || nativeRollbackTokens < 0) {
          throw new LlamaCppBrowserError({ code: 'runtime-error' });
        }
        const canVerify = promptLookupCandidates !== undefined && memory !== 0n && current.sequenceRemoval === 'bounded' && current.slidingWindow === 0
          && nativeRollbackTokens >= promptLookupCandidates && nativeBatchTokens > promptLookupCandidates;
        const pairContext = current.context;
        const retireQwen4PairContext = qwen4PairEnabled && memory !== 0n && nativeRollbackTokens === 0 ? async () => {
          if (current.context === pairContext) {
            try {
              await releaseResidentContext({ core, current });
            } catch (error) {
              try {
                await retireFailedSlot({ slot });
              } catch { /* Preserve the context destructor failure. */ }
              throw error;
            }
          }
        } : undefined;
        current.chatMetadata = { requestedContextTokens: requestedChatContext!, vocab, contextTokens, memory, nativeRollbackTokens, prefillBatchTokens: Math.min(configuredPrefillBatchTokens, nativeBatchTokens), ...(canVerify && { promptLookupCandidates }), ...(retireQwen4PairContext && { retireQwen4PairContext }) };
        const allowSingleToken = current.sequenceRemoval === 'full-only' && contextTokens === 32768 && current.chatMetadata.prefillBatchTokens === 512;
        if (retireQwen4PairContext && deferRows) {
          // Placement can change during a later request on this same context.
          current.chatMetadata.deferredQwen4Rows = { prepare: deferRows, allowSingleToken };
        } else if (retireQwen4PairContext && allowSingleToken && profile === 'webgpu-wasm64-jspi' && (memoryPolicy === 'speed-priority' || memoryPolicy === 'balanced')
          && core.readModelMemoryPlacement && core.decodeWithSampler && core.qwen4Window?.ranked) {
          try {
            if (supportsSingleTokenDevice({ metadata: readGpuRequests({ core })?.metadata })) {
              current.descriptor ??= await readLoadedModelDescriptor({ core, model: current.model });
              if (supportsSingleTokenModel({ descriptor: current.descriptor })) {
                const placement = await core.readModelMemoryPlacement({ model: current.model });
                if (placement?.requestedPolicy === memoryPolicy && supportsSingleTokenPlacement({ placement })) {
                  current.chatMetadata.preferQwen4SingleToken = true;
                }
              }
            }
          } catch { /* Missing placement evidence keeps the standard decode path. */ }
          checkCancelled();
        }
        // The native window length alone does not distinguish standard SWA
        // from chunked or symmetric attention. Muse Glimmer declares the
        // standard mask. Use the loaded architecture, never the filename.
        if (swaCacheMode === 'compact' && current.descriptor?.architecture === 'muse-glimmer'
          && current.sequenceRemoval === 'partial' && nativeRollbackTokens === 0
          && current.slidingWindow > 0 && await api.llama_n_seq_max(current.context) === 1) {
          current.chatMetadata.standardSwaCheckpointWindow = current.slidingWindow;
        }
        if (requestedMicrobatch !== undefined && effectiveMicrobatch !== undefined) {
          current.chatMetadata.prefillMicrobatch = { requested: requestedMicrobatch, effective: effectiveMicrobatch };
        }
        // The probe's finally block completed both clear and synchronize. Do
        // not infer this from sequence-removal support or an empty token list.
        current.cache.initialMemoryState = memory === 0n ? 'unknown' : 'probe-cleared';
        break;
      }
      case 'audio': case 'live': current.chatMetadata = undefined;
        break;
      default: {
        const exhaustive: never = purpose;
        throw new Error(String(exhaustive));
      }
      }
      logDiagnostic({ diagnostic: { event: "context-ready", requestedContextTokens: requestedChatContext, cacheRemoval: current.sequenceRemoval, slidingWindowTokens: current.slidingWindow, contextTokens, batchTokens: current.chatMetadata?.prefillBatchTokens, elapsedMs: performance.now() - started, profile } });
    } catch (error) {
      failure = { error };
      throw error;
    } finally {
      try {
        core.free({ pointer: cp });
      } finally {
        if (failure) {
          if (failure.error instanceof RetryWithoutOptionalExpertStorage) {
            await releaseSlot({ slot });
          } else if (!retainsMultipleModels()) {
            await releaseSession({ releaseRuntime: true });
          } else if (canKeepOtherResidents({ error: failure.error })) {
            await releaseSlot({ slot });
          }
        }
      }
    }
  }
  checkCancelled();
  if (swaCacheMode !== undefined) {
    logDiagnostic({ diagnostic: { event: 'native-info', stage: 'session', slidingWindowTokens: current.slidingWindow } });
  }
  if (current !== resident && current.context !== 0n) {
    if (signal && !request.measurement) {
      await yieldBeforeModelReady();
      checkCancelled();
    }
    await request.onNativeIdle?.({ beforeRelease: undefined });
    checkCancelled();
    await accountLoadedModel({ request, slot, onProgress });
    checkCancelled();
  }
  current.census?.reset();
  const projector: MtmdContext | 0n = useProjector ? current.projector?.pointer ?? 0n : 0n;
  return { core, census: current.census, model: current.model, modelAllocation: current.modelAllocation, context: current.context, sequenceRemoval: current.sequenceRemoval, slidingWindow: current.slidingWindow, cache: current.cache, projector, projectorStorage: useProjector ? current.projector?.visionStorage : undefined, chatMetadata: current.chatMetadata, preparation, retainedModelReads: current.retainedModelReads, qwen4Optimization: current.qwen4Optimization };
}

export const TEST_ONLY = {
  residentContext: () => singleSlot.resident?.context,
  residentModel: () => singleSlot.resident?.model,
};
