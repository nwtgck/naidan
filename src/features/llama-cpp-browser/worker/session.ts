import { sameModelFile } from './model-file-identity';
import { fileBackedRowsCapability } from '@/features/llama-cpp-browser/runtime/file-backed-rows';
import { createModelFileDiagnostics } from '@/features/llama-cpp-browser/runtime/model-file-diagnostics';
import { readLoadedModelDescriptor } from './loaded-model-descriptor';
import type { LoadedModelDescriptor } from '@/features/llama-cpp-browser/loaded-model-descriptor';
import { beginMemoryDiagnostics, sampleMemoryDiagnostics } from '@/features/llama-cpp-browser/runtime/memory-diagnostics';
import { openModelFileAccess } from './model-file-access';
import { createBackendCensus } from './backend-census';
import type { AudioBackend } from '@/features/audio-generation/types';
import type { WorkerModelFile as ModelFile } from './model-transport-schema';
import type { Core } from "@/features/llama-cpp-browser/runtime/core";
import { mountReadOnlyFile } from "@/features/llama-cpp-browser/runtime/read-only-file";
import { createModelReadCache } from "@/features/llama-cpp-browser/runtime/model-read-cache";
import { LlamaCppBrowserError, chatContextTokensSchema, defaultChatContextTokens, usesWebGpu, type LlamaCppProfile, type Progress, type RuntimeOptions } from "@/features/llama-cpp-browser/types";
import { loadRuntime } from "@/features/llama-cpp-browser/runtime/load-runtime";
import { resolveRuntimeProfile } from "@/features/llama-cpp-browser/runtime/detect-profile";
import { logDiagnostic, logFailure } from "@/features/llama-cpp-browser/debug-log";
import type { WorkerGenerateInput } from "./types";
import { loadProjector, loadProjectorForBackend, type ResidentProjector } from "./projector";
import { probeNewContextSequenceRemoval, type SequenceRemoval } from './cache-capabilities';
import { disposePromptCheckpoint, type PromptCheckpoint } from './prompt-checkpoint';
import { prefillBatchTokens, prefillMicroBatchTokens } from './prefill-config';
import { inspectQ2Placement, resolveQ2BaselineBuffer, resolveQ2PlacementDevice, setQ2PlacementOverrides } from './q2-placement';

export type PromptCache = { tokens: number[], validity: 'valid' | 'invalid', checkpoint: PromptCheckpoint | undefined,
  // A one-use proof, published only after the new-context probe has cleared
  // and synchronized memory. Generation consumes it before doing any work.
  initialMemoryState: 'probe-cleared' | 'unknown',
};

type SwaCacheMode = NonNullable<WorkerGenerateInput['measurement']>['swaCacheMode'];
type ResidentChatMetadata = { requestedContextTokens: number, vocab: bigint, contextTokens: number, memory: bigint, nativeRollbackTokens: number, prefillBatchTokens: number };
type ResidentModel = { releaseFiles: (() => void) | undefined, descriptor?: LoadedModelDescriptor, census?: ReturnType<typeof createBackendCensus>, model: bigint, context: bigint, sequenceRemoval: SequenceRemoval | undefined, slidingWindow: number, cache: PromptCache, modelId: string, sourceId: string | undefined, files: ModelFile[], projector: ResidentProjector | undefined, chatMetadata: ResidentChatMetadata | undefined, contextProjector: 'absent' | 'present' | undefined, contextSwaCacheMode: SwaCacheMode, q2Placement: NonNullable<WorkerGenerateInput['measurement']>['q2Placement'] };
let runtime: { core: Core, profile: LlamaCppProfile, requestedProfile: RuntimeOptions['profile'], assetBaseURL: string | undefined } | undefined;
let resident: ResidentModel | undefined;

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

/** Keep one model resident. Eager weights release storage after load; file-backed
 * rows retain only their source shard until native model destruction. The decoded token prefix stays with its context; samplers remain request-local. */
export async function releaseSession({ releaseRuntime }: { releaseRuntime: boolean }): Promise<void> {
  try {
    const current = resident;
    resident = undefined;
    if (current) {
      current.cache.initialMemoryState = 'unknown';
    }
    if (runtime && current) {
      try {
        try {
          const checkpoint = current.cache.checkpoint;
          current.cache.checkpoint = undefined;
          disposePromptCheckpoint({ core: runtime.core, checkpoint });
        } finally {
          try {
            if (current.context !== 0n) {
              await runtime.core.api.llama_free(current.context);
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
            runtime.core.chat.releaseModel({ assertIdle: runtime.core.assertIdle, model: current.model });
          } finally {
            try {
              await runtime.core.api.llama_model_free(current.model);
            } finally {
              const release = current.releaseFiles;
              current.releaseFiles = undefined;
              release?.();
            }
          }
        }
      }
      sampleMemoryDiagnostics({ core: runtime.core, checkpoint: 'model-released' });
      logDiagnostic({ diagnostic: { event: "released" } });
    }
    if (runtime && releaseRuntime) {
      const previous = runtime;
      runtime = undefined;
      await previous.core.api.llama_backend_free();
      sampleMemoryDiagnostics({ core: previous.core, checkpoint: 'runtime-released' });
    }
  } catch (error) {
    // A trap or incomplete native/storage cleanup makes reuse unsafe. Drop the
    // module reference even when the caller requested only model release. This
    // does not claim that an interrupted native destructor finished its work.
    runtime = undefined;
    throw error;
  }
}

export async function invalidateStoredModel({ modelId }: { modelId: string }): Promise<void> {
  if (resident && resident.modelId === modelId) {
    await releaseSession({ releaseRuntime: false });
  }
}


type SessionRequest = Pick<WorkerGenerateInput, 'modelId' | 'options' | 'assetBaseURL' | 'debug' | 'measurement' | 'resolvedModel'>;
type ProjectorPolicy = 'load-if-present' | 'defer';
type SessionPurpose = { kind: 'chat', projector: ProjectorPolicy } | { kind: 'audio', contextTokens: number, audioBackend: AudioBackend } | { kind: 'live', contextTokens: number };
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

/** Explicit preparation continues to load every available companion. */
export async function prepareSession({ request, onProgress, signal }: {
  request: SessionRequest, onProgress: ({ progress }: { progress: Progress }) => void, signal: AbortSignal | undefined,
}) {
  return prepareChatSession({ request, onProgress, signal, projector: 'load-if-present' });
}

/** A text-only request needs the LM, not the image encoder. Inspect all history
 * parts, not just the latest message; text resembling an image marker is text. */
export async function prepareGenerationSession({ request, onProgress, signal }: {
  request: WorkerGenerateInput, onProgress: ({ progress }: { progress: Progress }) => void, signal: AbortSignal | undefined,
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
  return prepareChatSession({ request, onProgress, signal, projector: needsProjector ? 'load-if-present' : 'defer' });
}

async function prepareChatSession({ request, onProgress, signal, projector }: {
  request: SessionRequest, onProgress: ({ progress }: { progress: Progress }) => void, signal: AbortSignal | undefined,
  projector: ProjectorPolicy,
}) {
  const session = await prepareResidentSession({ request, onProgress, signal, purpose: { kind: 'chat', projector } });
  if (session.sequenceRemoval === undefined || session.chatMetadata === undefined) {
    throw new LlamaCppBrowserError({ code: 'runtime-error' });
  }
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

/** Audio is a fresh, bounded context, never a chat-cache continuation. The caller
 * owns releaseSession in a finally block, including failures during preparation. */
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
  await releaseSession({ releaseRuntime: false });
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
  await releaseSession({ releaseRuntime: false });
  // TODO(live-conversation): Only the three WebGPU JSPI artifacts export the
  // required mtmd APIs. CPU and Asyncify profiles are not supported here.
  return prepareResidentSession({ request, onProgress, signal, purpose: { kind: 'live', contextTokens: request.options.contextTokens ?? 8192 } });
}

/** Runtime ownership stays here for both execution implementations. A capability
 * query must not evict an otherwise reusable native model or its prompt cache. */
export async function prepareRuntime({ request, onProgress, signal }: {
  request: Pick<SessionRequest, 'options' | 'assetBaseURL'>,
  onProgress: ({ progress }: { progress: Progress }) => void, signal: AbortSignal | undefined,
}): Promise<{ core: Core, profile: LlamaCppProfile }> {
  signal?.throwIfAborted();
  const profile = runtime?.requestedProfile === request.options.profile && runtime.assetBaseURL === request.assetBaseURL
    ? runtime.profile : await resolveRuntimeProfile({ profile: request.options.profile });
  signal?.throwIfAborted();
  if (!runtime || runtime.profile !== profile || runtime.assetBaseURL !== request.assetBaseURL) {
    await releaseSession({ releaseRuntime: true });
    onProgress({ progress: { phase: "initializing", completed: 0, total: 0 } });
    runtime = { profile, requestedProfile: request.options.profile, assetBaseURL: request.assetBaseURL, core: await loadRuntime({ profile, assetBaseURL: request.assetBaseURL }) };
    beginMemoryDiagnostics({ core: runtime.core, profile });
  }
  runtime.requestedProfile = request.options.profile;
  return { core: runtime.core, profile };
}

class RetryWithoutOptionalExpertStorage extends Error {}

async function prepareResidentSession({ request, purpose, onProgress, signal }: {
  request: SessionRequest, purpose: SessionPurpose,
  onProgress: ({ progress }: { progress: Progress }) => void, signal: AbortSignal | undefined,
}) {
  try {
    return await prepareResidentSessionAttempt({ request, purpose, onProgress, signal, storage: 'automatic' });
  } catch (error) {
    if (!(error instanceof RetryWithoutOptionalExpertStorage)) {
      throw error;
    }
    return prepareResidentSessionAttempt({ request, purpose, onProgress, signal, storage: 'fallback' });
  }
}

async function prepareResidentSessionAttempt({ request, purpose, onProgress, signal, storage }: {
  request: SessionRequest, purpose: SessionPurpose,
  onProgress: ({ progress }: { progress: Progress }) => void, signal: AbortSignal | undefined,
  storage: 'automatic' | 'fallback',
}) {
  const checkCancelled = (): void => {
    if (signal?.aborted) {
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
  // Validate before acquiring a runtime or any model resources, including
  // direct native callers that did not pass through worker message validation.
  const requestedChatContext = (() => {
    switch (purpose.kind) {
    case 'chat':
      if (swaCacheMode !== undefined) {
        requireSupportedSwaCacheMeasurement({ measurement: request.measurement, textGeneration: purpose.projector === 'defer' });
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
  if (storage === 'fallback' && !expertStorageRecovery) {
    throw new LlamaCppBrowserError({ code: 'runtime-error' });
  }
  const directory = request.resolvedModel.directory;
  const q2Placement = request.measurement?.q2Placement;
  if (purpose.kind !== 'chat' && !directory.projectorFile) {
    throw new LlamaCppBrowserError({ code: 'audio-model-unsupported' });
  }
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
  // A confirmed save changes the public name, while the captured File source
  // and its provenance stay unchanged. Names alone never establish equivalence.
  const sameIdentity = resident !== undefined && (sourceId !== undefined || resident.sourceId !== undefined
    ? sourceId !== undefined && resident.sourceId === sourceId
    : resident.modelId === request.modelId);
  let unchanged = sameIdentity && resident !== undefined && resident.q2Placement === q2Placement && resident.files.length === directory.files.length;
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
  if (resident && !unchanged) {
    await releaseSession({ releaseRuntime: false });
  }
  if (resident && unchanged) {
    resident.modelId = request.modelId;
  }
  checkCancelled();
  if (!resident) {
    sampleMemoryDiagnostics({ core, checkpoint: 'before-model-load' });
    const fileRows = fileBackedRowsCapability({ core });
    const weights = directory.files.filter(entry => entry !== directory.projectorFile);
    const shardReads: ReturnType<typeof createModelFileDiagnostics>['counters'][] = [];
    let retainedReadCache = false;
    let loadFailure: { error: unknown } | undefined;
    let cleanupFailure: { error: unknown } | undefined;
    const mounts: ReturnType<typeof mountReadOnlyFile>[] = [];
    const accesses: { close(): void }[] = [];
    const allocations: bigint[] = [];
    let callback: number | bigint | undefined;
    let model = 0n;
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
      const placementDevice = q2Placement === undefined ? undefined : await resolveQ2PlacementDevice({ core, profile });
      for (const [index, entry] of weights.entries()) {
        checkCancelled();
        const access = await openModelFileAccess({ entry });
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
          path: `/models/${entry.relativePath}`,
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
      const params = core.allocRecord({ name: "llama_model_params" });
      allocations.push(params);
      await api.llama_model_default_params(params);
      for (const [field, value] of Object.entries({
        n_gpu_layers: usesWebGpu({ profile }) ? 999 : 0,
        load_mode: core.constant({ name: "LLAMA_LOAD_MODE_NONE" }),
        lazy_mode: core.constant({ name: fileRows ? 'LLAMA_LAZY_MODE_ON' : 'LLAMA_LAZY_MODE_OFF' }),
        check_tensors: 0,
      })) {
        core.setField({ name: "llama_model_params", pointer: params, field: field, value: value });
      }
      if (q2Placement !== undefined && placementDevice && targetWeights) {
        let buft: bigint;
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
      const path = core.utf8({ text: `/models/${directory.primaryFile.relativePath}` });
      allocations.push(path);
      onProgress({ progress: { phase: "loading", completed: 0, total: 1 } });
      checkCancelled();
      logDiagnostic({ diagnostic: { event: 'operation-start', stage: 'model-load', profile, modelFileCount: weights.length, fileBackedRowsAvailable: Boolean(fileRows) } });
      if (weights.length > 1 || storage === 'fallback') {
        const pointers = core.alloc({ bytes: weights.length * core.pointerBytes });
        allocations.push(pointers);
        const paths = weights.length === 1 ? [path] : weights.map(entry => {
          const value = core.utf8({ text: `/models/${entry.relativePath}` });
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
        // Explicit paths preserve original casing and nested placement for every shard.
        switch (storage) {
        case 'automatic':
          model = await api.llama_model_load_from_splits(pointers, BigInt(weights.length), params);
          break;
        case 'fallback':
          model = await expertStorageRecovery!.reload({ paths: pointers, count: weights.length, params });
          break;
        default: {
          const exhaustive: never = storage;
          throw new Error(`Unexpected expert storage policy: ${exhaustive}`);
        }
        }
      } else {
        model = await api.llama_model_load_from_file(path, params);
      }
      checkCancelled();
      if (model === 0n) {
        logDiagnostic({ diagnostic: { event: 'native-error', stage: 'model-load', profile, failureKind: 'native-model-load-failed' } });
        throw new LlamaCppBrowserError({ code: 'runtime-error' });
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
      resident = { releaseFiles, model, projector: undefined, context: 0n, sequenceRemoval: undefined, slidingWindow: 0, cache: { tokens: [], validity: 'invalid', checkpoint: undefined, initialMemoryState: 'unknown' }, modelId: request.modelId, sourceId, files: directory.files, chatMetadata: undefined, contextProjector: undefined, contextSwaCacheMode: undefined, q2Placement };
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
          await releaseSession({ releaseRuntime: true });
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
  const current = resident;
  if (!current) {
    throw new LlamaCppBrowserError({ code: "runtime-error" });
  }
  checkCancelled();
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
  const wantsCensus = request.measurement?.observation === 'placement';
  const changedContext = purpose.kind === 'chat' && (current.chatMetadata?.requestedContextTokens !== requestedChatContext
    || current.contextSwaCacheMode !== swaCacheMode);
  if (current.context !== 0n && (Boolean(current.census) !== wantsCensus || changedContext)) {
    // A diagnostic callback belongs to a context, not to all future requests.
    // Keep the loaded model when the context size, SWA mode, or callback changes.
    try {
      await releaseResidentContext({ core, current });
    } catch (error) {
      // A failed native context destructor is not a reusable model/runtime.
      try {
        await releaseSession({ releaseRuntime: true });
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
    // Weight loading is complete, but companion/context setup has no measured
    // denominator. Do not keep advertising a completed load percentage here.
    onProgress({ progress: { phase: "initializing", completed: 0, total: 0 } });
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
    switch (purpose.kind) {
    case 'chat': case 'live': current.projector = await loadProjector({ core, model: current.model, file, profile, debug, signal, visionBf16Storage: request.options.visionBf16Storage, observation: request.measurement !== undefined || debug === 'on' ? 'enabled' : 'disabled' });
      break;
    case 'audio': current.projector = await loadProjectorForBackend({ core, model: current.model, file, profile, debug, signal, backend: purpose.audioBackend, purpose: 'audio', visionBf16Storage: undefined, observation: 'disabled' });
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
    onProgress({ progress: { phase: "initializing", completed: 0, total: 0 } });
    checkCancelled();
    switch (storage) {
    case 'automatic':
      logDiagnostic({ diagnostic: { event: "context-start", profile } });
      break;
    case 'fallback':
      logDiagnostic({ diagnostic: { event: 'context-retry', profile, reason: 'optional-expert-storage-allocation' } });
      break;
    default: {
      const exhaustive: never = storage;
      throw new Error(`Unexpected expert storage policy: ${exhaustive}`);
    }
    }
    const cp = core.allocRecord({ name: "llama_context_params" });
    let failure: { releaseRuntime: boolean } | undefined;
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
      for (const [field, value] of Object.entries({ n_ubatch: prefillMicroBatchTokens, n_threads: 1, n_threads_batch: 1 })) {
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
      while (true) {
        core.setField({ name: "llama_context_params", pointer: cp, field: "n_batch", value: configuredPrefillBatchTokens });
        core.setField({ name: "llama_context_params", pointer: cp, field: "n_ctx", value: requested });
        let retry = false;
        if (storage === 'automatic' && expertStorageRecovery) {
          const result = await expertStorageRecovery.initialize({ model: current.model, params: cp });
          current.context = result.context;
          retry = result.retry;
        } else {
          current.context = await api.llama_init_from_model(current.model, cp);
        }
        checkCancelled();
        if (retry) {
          throw new RetryWithoutOptionalExpertStorage();
        }
        if (current.context !== 0n) {
          sampleMemoryDiagnostics({ core, checkpoint: 'context-ready' });
          current.contextProjector = current.projector ? 'present' : 'absent';
          current.contextSwaCacheMode = swaCacheMode;
          break;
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
          throw new LlamaCppBrowserError({ code: "runtime-error" });
        }
        requested = Math.max(floor, Math.floor(requested / 2));
        logDiagnostic({ diagnostic: { event: "context-retry", contextTokens: requested, batchTokens: configuredPrefillBatchTokens, reason: 'context-allocation' } });
      }
      try {
        switch (purpose.kind) {
        case 'chat': current.sequenceRemoval = await probeNewContextSequenceRemoval({ core, context: current.context });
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
        const memory = await api.llama_get_memory(current.context);
        const nativeRollbackTokens = await api.llama_n_rs_seq(current.context);
        const nativeBatchTokens = await api.llama_n_batch(current.context);
        if (!Number.isSafeInteger(nativeBatchTokens) || nativeBatchTokens < 1) {
          throw new LlamaCppBrowserError({ code: 'runtime-error' });
        }
        if (vocab === 0n || !Number.isSafeInteger(nativeRollbackTokens) || nativeRollbackTokens < 0) {
          throw new LlamaCppBrowserError({ code: 'runtime-error' });
        }
        current.chatMetadata = { requestedContextTokens: requestedChatContext!, vocab, contextTokens, memory, nativeRollbackTokens, prefillBatchTokens: Math.min(configuredPrefillBatchTokens, nativeBatchTokens) };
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
      failure = { releaseRuntime: !(error instanceof RetryWithoutOptionalExpertStorage) };
      throw error;
    } finally {
      try {
        core.free({ pointer: cp });
      } finally {
        if (failure) {
          await releaseSession(failure);
        }
      }
    }
  }
  checkCancelled();
  if (swaCacheMode !== undefined) {
    logDiagnostic({ diagnostic: { event: 'native-info', stage: 'session', slidingWindowTokens: current.slidingWindow } });
  }
  current.census?.reset();
  return { core, census: current.census, model: current.model, context: current.context, sequenceRemoval: current.sequenceRemoval, slidingWindow: current.slidingWindow, cache: current.cache, projector: useProjector ? current.projector?.pointer ?? 0n : 0n, projectorStorage: useProjector ? current.projector?.visionStorage : undefined, chatMetadata: current.chatMetadata, preparation };
}

export const TEST_ONLY = {
  residentContext: () => resident?.context,
  residentModel: () => resident?.model,
};
