import { createQwen4Rows } from './qwen4-rows';
import { preferSingleToken } from './qwen4-single-token';
import { captureVisionStorageObservation } from '@/features/llama-cpp-browser/runtime/vision-bf16-storage-schema';
import { createGenerationSpeedTracker } from './generation-speed';
import { gpuProfilingProfile } from '@/features/llama-cpp-browser/types';
import type { GpuProfileMeasurement } from '@/features/llama-cpp-browser/runtime/gpu-profiler';
import { createNativeGraphCounters } from './native-graph-counters';
import { beginMemoryDiagnosticCleanup, sampleMemoryDiagnostics } from '@/features/llama-cpp-browser/runtime/memory-diagnostics';
import { setWorkerModelActivity } from './model-activity';
import { createCheckpointPerformance } from './checkpoint-performance';
import { copyNativeUtf8 } from '@/features/llama-cpp-browser/runtime/native-utf8';
import type { LlamaCharBuffer, LlamaTokenBuffer } from '@/features/llama-cpp-browser/runtime/native-handles';
import { createDeliveryDecode } from './delivery-decode';
import { createGenerationYieldPacing } from './generation-yield-pacing';
import { createPrefillOutputs } from './prefill-outputs';
import { createTokenRenderer } from './token-renderer';
import { createOutputPacing } from './output-pacing';
import { createPrefillYieldPacing } from './prefill-yield-pacing';
import { createGenerationPerformance, observeRetainedModelReads } from './generation-performance';
import { encodeChatPrompt, tokenizeChatPrompt, type EncodedPromptPart, type TokenizedPromptPart } from './tokenize-chat-prompt';
import { allocNativeTokenBuffer } from './tokenize-prompt';
import { prepareMultimodal } from './multimodal';
import { errorCode, LlamaCppBrowserError, usesWebGpu, type GenerationResult, type GenerationCallback, type Progress } from '@/features/llama-cpp-browser/types';
import { classifyFailure, logDiagnostic, logFailure, type Diagnostic, type DiagnosticStage } from '@/features/llama-cpp-browser/debug-log';
import type { WorkerGenerateInput } from './types';
import { createChatOutput } from './output-stream';
import { prepareGenerationSession } from './session';
import { prepareChat } from './native-chat';
import { createChatSampler, type LlamaSampler } from './chat-sampler';
import { capturePromptCheckpoint, disposePromptCheckpoint, promptCheckpointBoundary, restorePromptCheckpoint } from './prompt-checkpoint';
import { createPromptLookupVerification } from './prompt-lookup-verification';
import { replayPromptLookup } from './prompt-lookup-replay';
import type { IdleModelReleaseBoundary } from './idle-model-release';
import { createQwen4DecodeWindow } from './qwen4-decode-window';
import { createQwen4WindowRoundObserver } from './qwen4-window-round-observer';
import { maximumEarlyQwen4DecodeCalls, type Qwen4DecodeEntry } from '@/features/llama-cpp-browser/performance/qwen4-decode-mode';

/** Cancellation describes the actual error, not merely a concurrently set
 * signal. This keeps native failures visible to diagnostics and recovery. */
function failureOutcome({ error }: { error: unknown }): 'aborted' | 'failed' {
  const code = errorCode({ error });
  switch (code) {
  case 'aborted': return 'aborted';
  case 'unavailable': case 'invalid-gguf': case 'duplicate-model': case 'missing-model':
  case 'storage-error': case 'runtime-error': case 'template-unsupported': case 'reasoning-unsupported': case 'context-full':
  case 'unsupported-input': case 'resident-model-limit': case 'busy': case 'worker-failed': case 'audio-model-unsupported':
  case 'audio-reference-required': case 'audio-reference-invalid': case 'audio-output-empty': return 'failed';
  default: {
    const exhaustive: never = code;
    throw new Error(String(exhaustive));
  }
  }
}

/** Reuse only a verified decoded prefix; sampling and parsing stay request-local. */
export async function generate({ request, onSummary, signal, onEvent, onProgress, onNativeIdle }: {
  request: WorkerGenerateInput,
  onSummary?: ({ diagnostic }: { diagnostic: Diagnostic }) => void,
  signal: AbortSignal | undefined,
  onEvent: GenerationCallback,
  onProgress: ({ progress }: { progress: Progress }) => void,
  onNativeIdle?: IdleModelReleaseBoundary,
}): Promise<GenerationResult> {
  if (request.options.profile === gpuProfilingProfile && !request.measurement) {
    throw new LlamaCppBrowserError({ code: 'unavailable' });
  }
  const gpuProfile = request.options.profile === gpuProfilingProfile
    ? await import('@/features/llama-cpp-browser/runtime/gpu-profiler').then(({ beginGpuProfileMeasurement, beginGpuProductionProfileMeasurement }) =>
      request.measurement?.gpuProfileProduction ? beginGpuProductionProfileMeasurement() : beginGpuProfileMeasurement()) : undefined;
  try {
    return await generateInternal({ input: { request, onSummary, signal, onEvent, onProgress, ...(onNativeIdle && { onNativeIdle }) }, gpuProfile });
  } finally {
    // Finish is idempotent. Clear request attribution even when preparation or
    // cleanup throws before a diagnostic can be delivered.
    try {
      gpuProfile?.finish();
    } catch { /* Observation must not replace an inference result or failure. */ }
  }
}

async function generateInternal({ input: { request, onEvent, onProgress, signal, onSummary, onNativeIdle }, gpuProfile }: {
  input: Parameters<typeof generate>[0],
  gpuProfile: GpuProfileMeasurement | undefined,
}): Promise<GenerationResult> {
  const started = performance.now();
  let stage: DiagnosticStage = 'session';
  let session: Awaited<ReturnType<typeof prepareGenerationSession>> | undefined;
  let graphCounters: ReturnType<typeof createNativeGraphCounters> | undefined;
  let retainedReads: ReturnType<typeof observeRetainedModelReads> | undefined;
  const measurementsEnabled = request.debug === 'on' || request.measurement !== undefined;
  const measurements = createGenerationPerformance({ enabled: measurementsEnabled, now: () => performance.now() });
  const checkpointObservation = measurementsEnabled ? createCheckpointPerformance({ now: () => performance.now() }) : undefined;
  measurements.counters.runtimeAssetBaseURL = request.assetBaseURL;
  measurements.counters.sampling = {
    temperature: request.temperature,
    topP: request.topP,
    presencePenalty: request.presencePenalty,
    frequencyPenalty: request.frequencyPenalty,
  };
  const setStage = ({ value }: { value: DiagnosticStage }): void => {
    stage = value;
    measurements.enter({ next: value });
    if (gpuProfile) {
      switch (value) {
      case 'prefill-decode': gpuProfile?.enter({ phase: 'prefill' });
        break;
      case 'generation-decode': case 'generation-overlap': gpuProfile?.enter({ phase: 'decode' });
        break;
      case 'cache-checkpoint': gpuProfile?.enter({ phase: 'checkpoint' });
        break;
      case 'cleanup':
        gpuProfile.enter({ phase: 'other' });
        beginMemoryDiagnosticCleanup();
        break;
      case 'audio-info': case 'audio-reference': case 'audio-input': case 'audio-prompt': case 'audio-frame': case 'audio-output':
      case 'media-encode': case 'media-decode': case 'model-resolve': case 'model-load': case 'projector-trace': case 'projector-load':
      case 'image-decode': case 'image-tokenize': case 'image-evaluate': case 'session': case 'cache-prepare': case 'cache-probe':
      case 'prefill': case 'template': case 'tokenize': case 'sampler-create': case 'qwen4-rows': case 'reasoning-state':
      case 'grammar-switch': case 'native-sample': case 'reasoning-accept': case 'reasoning-replay': case 'token-render':
      case 'partial-parse': case 'stream-emit': case 'final-parse': case 'event-loop-yield':
      case 'worker-operation': case 'worker-callback': case 'worker-rpc': case 'worker-error': case 'worker-messageerror':
        gpuProfile?.enter({ phase: 'other' });
        break;
      default: {
        const exhaustive: never = value;
        throw new Error(String(exhaustive));
      }
      }
    }
    if (session?.census) {
      switch (value) {
      case 'prefill-decode': session.census.setPhase({ value: 'prefill' });
        break;
      case 'generation-decode': case 'generation-overlap': session.census.setPhase({ value: 'decode' });
        break;
      case 'audio-info': case 'audio-reference': case 'audio-input': case 'audio-prompt': case 'audio-frame': case 'audio-output':
      case 'media-encode': case 'media-decode': case 'model-resolve': case 'model-load': case 'projector-trace': case 'projector-load':
      case 'image-decode': case 'image-tokenize': case 'image-evaluate': case 'session': case 'cache-prepare': case 'cache-probe':
      case 'cache-checkpoint': case 'prefill': case 'template': case 'tokenize': case 'sampler-create': case 'qwen4-rows': case 'reasoning-state':
      case 'grammar-switch': case 'native-sample': case 'reasoning-accept': case 'reasoning-replay': case 'token-render':
      case 'partial-parse': case 'stream-emit': case 'final-parse': case 'cleanup': case 'event-loop-yield':
      case 'worker-operation': case 'worker-callback': case 'worker-rpc': case 'worker-error': case 'worker-messageerror':
        session.census.setPhase({ value: 'other' });
        break;
      default: {
        const exhaustive: never = value;
        throw new Error(String(exhaustive));
      }
      }
    }
  };
  let outcome: 'completed' | 'aborted' | 'failed' = 'failed';
  let failure: Pick<Diagnostic, 'stage' | 'failureKind'> | undefined;
  let firstLogits: NonNullable<Diagnostic['performance']>['firstLogits'];
  let productionWindowAdmission: NonNullable<Diagnostic['performance']>['qwen4ProductionWindowAdmission'];
  let decodeProbe: NonNullable<Diagnostic['performance']>['qwen4DecodeProbe'];
  const recordFailure = ({ error, stage }: { error: unknown, stage: DiagnosticStage }) => {
    if (request.measurement && !failure) {
      failure = { stage, failureKind: classifyFailure({ error }) };
    }
  };
  const productionProfiling = request.measurement?.gpuProfileProduction === true;
  const qwen4DecodeMode = productionProfiling ? request.measurement?.qwen4DecodeMode : undefined;
  const reportPerformance = (): void | Promise<void> => {
    try {
      const drain = gpuProfile?.drain;
      measurements.counters.gpuProfile = drain ? undefined : gpuProfile?.finish();
      if (session && request.measurement) {
        measurements.counters.backendCensus = session.census?.snapshot();
        measurements.counters.nativeGraphCounters = graphCounters?.snapshot();
        const memory = measurements.counters.memoryObservation;
        if (memory) {
          memory.wasmHeapAfterBytes = session.core.module.HEAPU8.byteLength;
          memory.checkpointRetainedBytes = session.cache.checkpoint?.bytes ?? 0;
        }
      }
      measurements.counters.checkpoint = checkpointObservation?.snapshot();
      measurements.counters.retainedModelReads = retainedReads?.snapshot();
      const diagnostic = measurements.finish({ outcome, profile: request.options.profile });
      if (diagnostic) {
        if (request.measurement) {
          let performance = diagnostic.performance;
          const requested = request.measurement.prefillMicrobatchWidth;
          if (performance && requested !== undefined) {
            performance = { ...performance, prefillMicrobatch: session?.prefillMicrobatch ?? { requested } };
          }
          if (performance && firstLogits) {
            performance = { ...performance, firstLogits };
          }
          if (gpuProfile && !productionProfiling && session && performance?.outcome === 'completed' && performance.input === 'text'
            && performance.promptTokens !== undefined && performance.maximumTokens !== undefined) {
            const promptLookupReplay = replayPromptLookup({
              tokens: session.cache.tokens,
              promptTokens: performance.promptTokens,
              decodedTokens: performance.decodedTokens,
              maximumTokens: performance.maximumTokens,
            });
            if (promptLookupReplay) {
              performance = { ...performance, promptLookupReplay };
            }
          }
          if (gpuProfile && drain && session && performance) {
            const result = performance;
            // Freeze wall times before waiting for the profiler's own readback.
            return drain({ signal }).catch(() => { /* Missing readback is preserved in the coverage. */ }).then(() => {
              onSummary?.({
                diagnostic: {
                  ...diagnostic,
                  ...failure,
                  performance: {
                    ...result,
                    gpuProfile: gpuProfile.finish(),
                    qwen4ProductionWindowAdmission: productionWindowAdmission,
                    ...(decodeProbe === undefined ? {} : { qwen4DecodeProbe: decodeProbe }),
                  },
                },
              });
            }).catch(() => { /* Profiling cannot replace the inference result. */ });
          }
          onSummary?.({ diagnostic: { ...diagnostic, ...failure, performance } });
        }
        switch (request.debug) {
        case 'on': logDiagnostic({ diagnostic });
          break;
        case 'off': case undefined: break;
        default: {
          const exhaustive: never = request.debug;
          void exhaustive;
        }
        }
      }
    } catch { /* A performance report must not replace an inference result/error. */ }
  };
  let generated = 0;
  let flushPartial: (() => Promise<void>) | undefined;
  const progress = ({ phase, completed, total }: { phase: Progress['phase'], completed: Progress['completed'], total: Progress['total'] }): void => onProgress({ progress: { phase, completed, total } });
  const checkCancelled = (): void => {
    if (signal?.aborted) {
      throw new LlamaCppBrowserError({ code: 'aborted' });
    }
  };
  try {
    session = await prepareGenerationSession({ request: onNativeIdle ? { ...request, onNativeIdle } : request, onProgress, signal });
    if (measurementsEnabled) {
      measurements.counters.modelExecution = {
        kind: 'nativeArchitecture',
        qwen4Optimization: session.qwen4Optimization,
      };
    }
    if (measurementsEnabled || session.deferredQwen4Rows?.allowSingleToken) {
      // A runtime may choose placement while initializing the context.
      try {
        measurements.counters.modelMemoryPlacement = await session.core.readModelMemoryPlacement?.({ model: session.model });
      } catch { /* An unavailable placement snapshot should not interrupt generation. */ }
    }
    graphCounters = request.measurement ? createNativeGraphCounters({ core: session.core, context: session.context }) : undefined;
    if (measurementsEnabled && session.retainedModelReads) {
      retainedReads = observeRetainedModelReads(session.retainedModelReads);
    }
  } catch (error) {
    outcome = failureOutcome({ error });
    recordFailure({ error, stage });
    const report = reportPerformance();
    if (report) {
      await report;
    }
    throw error;
  }
  const { core, model, context, sequenceRemoval, slidingWindow, cache, projector, vocab, contextTokens: capacity, memory, nativeRollbackTokens, prefillBatchTokens } = session;
  const measuredMemory = request.measurement ? { wasmHeapBeforeBytes: core.module.HEAPU8.byteLength } : undefined;
  measurements.counters.memoryObservation = measuredMemory;
  measurements.counters.sessionPreparation = session.preparation;
  if (measurementsEnabled && session.projectorStorage) {
    measurements.counters.visionStorage = captureVisionStorageObservation({ value: session.projectorStorage, preference: request.options.visionBf16Storage });
  }
  measurements.counters.prefillBatchTokens = session.prefillBatchTokens;
  const api = core.api;
  // Consume before template/media preparation, cancellation or any native
  // mutation. A failed request must never lend this proof to its successor.
  const initialMemoryState = cache.initialMemoryState;
  cache.initialMemoryState = 'unknown';
  const memoryReset = measurements.counters.memoryReset = { requestedClears: 0, skippedInitialClears: 0 };
  const discardCheckpoint = (): void => {
    const checkpoint = cache.checkpoint;
    cache.checkpoint = undefined;
    disposePromptCheckpoint({ core, checkpoint });
  };
  let chat: ReturnType<typeof prepareChat> | undefined;
  let multimodal: Awaited<ReturnType<typeof prepareMultimodal>> | undefined;
  let chatSampler: Awaited<ReturnType<typeof createChatSampler>> | undefined;
  let tokenRenderer: ReturnType<typeof createTokenRenderer> | undefined;
  let prefillOutputs: ReturnType<typeof createPrefillOutputs> | undefined;
  let verification: ReturnType<typeof createPromptLookupVerification> | undefined;
  let discardDecodePair: (({ sampled }: { sampled: number }) => Promise<void>) | undefined;
  const rows = session.deferredQwen4Rows && createQwen4Rows({
    core,
    context,
    model,
    ...session.deferredQwen4Rows,
    counters: measurements.counters,
  });
  let pairContextFailed = false;
  let qwen4Window: ReturnType<typeof createQwen4DecodeWindow> | undefined;
  const allocations: bigint[] = [];
  let sampler: LlamaSampler | 0n = 0n;
  let abortCallback: number | bigint | undefined;
  const alloc = ({ bytes }: { bytes: number | bigint }): bigint => {
    const p = core.alloc({ bytes: bytes });
    allocations.push(p);
    return p;
  };
  const record = <Name extends string>({ name }: { name: Name }) => {
    const p = core.allocRecord({ name: name });
    allocations.push(p);
    return p;
  };
  const cleanup = async (): Promise<void> => {
    try {
      try {
        try {
          try {
            if (discardDecodePair && !pairContextFailed) {
              await discardDecodePair({ sampled: 0 });
            }
            if (qwen4Window) {
              await qwen4Window.settle({ commit: false });
            }
          } catch (error) {
            // Retire the context below, retaining the original turn failure.
            logFailure({ stage: 'cleanup', error });
          } finally {
            await api.llama_set_abort_callback(context, 0n, 0n);
          }
        } finally {
          if (chatSampler) {
            await chatSampler.dispose();
          }
          if (sampler !== 0n) {
            await api.llama_sampler_free(sampler);
          }
        }
      } finally {
        try {
          try {
            try {
              if (verification) {
                await verification.dispose();
              }
            } finally {
              if (multimodal) {
                await multimodal.dispose();
              }
            }
          } finally {
            try {
              chat?.dispose();
            } finally {
              try {
                tokenRenderer?.dispose();
              } finally {
                prefillOutputs?.dispose();
              }
            }
          }
        } finally {
          if (abortCallback !== undefined) {
            core.module.removeFunction(abortCallback);
          }
          for (const pointer of allocations.reverse()) {
            core.free({ pointer });
          }
        }
      }
    } catch (error) {
      outcome = 'failed';
      recordFailure({ error, stage: 'cleanup' });
      cache.validity = 'invalid';
      discardCheckpoint();
      logFailure({ stage: 'cleanup', error });
      throw error;
    }
  };
  try {
    checkCancelled();
    if (rows) {
      await rows.inspect();
      checkCancelled();
    }
    if (graphCounters) {
      await graphCounters.capture({ point: 'before' });
    }
    const measurementSequence = request.measurement?.sequence;
    switch (measurementSequence) {
    case 'fresh':
      cache.validity = 'invalid';
      cache.tokens = [];
      discardCheckpoint();
      break;
    case 'continue': case undefined: break;
    default: {
      const exhaustive: never = measurementSequence;
      throw new Error(String(exhaustive));
    }
    }
    // Prompt preparation is an ordinary response wait, not another model load.
    sampleMemoryDiagnostics({ core, checkpoint: 'prefill-start' });
    setStage({ value: 'prefill' });
    progress({ phase: 'prefill', completed: 0, total: 0 });
    // Move the existing execution notification before prefill in measured
    // Qwen4 requests, where the selection is already available.
    const prefillExecution = request.measurement !== undefined && session.qwen4Optimization !== undefined
      ? measurements.counters.modelExecution : undefined;
    logDiagnostic({ diagnostic: { event: 'prefill-start', ...(prefillExecution && { modelExecution: prefillExecution }) } });
    abortCallback = core.module.addFunction(() => signal?.aborted ? 1 : 0, core.pointerBytes === 8 ? 'ij' : 'ii');
    const abortCallbackPointer = BigInt(abortCallback) as Parameters<typeof api.llama_set_abort_callback>[1];
    await api.llama_set_abort_callback(context, abortCallbackPointer, 0n);
    setStage({ value: 'template' });
    chat = prepareChat({ core, model, request });
    measurements.counters.input = chat.images.length ? 'multimodal' : 'text';
    setStage({ value: 'tokenize' });
    const promptText = chat.prompt;
    let promptParts: EncodedPromptPart[];
    let tokenizedParts: TokenizedPromptPart[] = [];
    let promptPointer: LlamaCharBuffer | undefined;
    {
      // Use the same bytes for the limit, tokenizer length, and native string.
      // Keep the host buffer out of the asynchronous generation lifetime.
      const encoded = encodeChatPrompt({ parts: chat.promptParts });
      const data = encoded.data;
      promptParts = encoded.parts;
      if (!chat.images.length) {
        promptPointer = copyNativeUtf8({ core, data });
        allocations.push(promptPointer);
      }
    }
    measurements.counters.contextTokens = capacity;
    let promptTokens: number[];
    let tokens: LlamaTokenBuffer;
    if (promptPointer === undefined) {
      // Image identity and native positions are not represented by a token prefix.
      cache.validity = 'invalid';
      cache.tokens = [];
      discardCheckpoint();
      multimodal = await prepareMultimodal({ core, projector, prompt: chat.promptParts, images: chat.images });
      promptTokens = multimodal.textTokens;
      tokens = allocNativeTokenBuffer({ core, capacity: Math.max(1, promptTokens.length) });
      allocations.push(tokens);
      const bytes = core.bytes({ pointer: tokens, length: promptTokens.length * 4 });
      const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
      promptTokens.forEach((token, index) => view.setInt32(index * 4, token, true));
    } else {
      const tokenized = await tokenizeChatPrompt({
        core,
        vocab,
        prompt: promptPointer,
        parts: promptParts,
        contextTokens: capacity,
        onTokenize: () => {
          measurements.counters.tokenizeCalls++;
        },
      });
      tokens = tokenized.pointer;
      // The helper transfers ownership only after native tokenization has settled.
      allocations.push(tokens);
      promptTokens = tokenized.tokens;
      tokenizedParts = tokenized.parts;
      checkCancelled();
    }
    const tokenCount = multimodal?.tokenCount ?? promptTokens.length;
    measurements.counters.promptTokens = tokenCount;
    let nextPosition = multimodal?.positions ?? tokenCount;
    if (tokenCount >= capacity || nextPosition >= capacity) {
      throw new LlamaCppBrowserError({ code: 'context-full' });
    }
    setStage({ value: 'cache-prepare' });
    const cacheValid = (() => {
      switch (cache.validity) {
      case 'valid': return true;
      case 'invalid': return false;
      default: {
        const exhaustive: never = cache.validity;
        throw new Error(`Unknown cache validity: ${exhaustive}`);
      }
      }
    })();
    const cachedTokens = cache.tokens.length;
    let commonPrefixTokens = 0;
    while (commonPrefixTokens < Math.min(cachedTokens, promptTokens.length)
      && cache.tokens[commonPrefixTokens] === promptTokens[commonPrefixTokens]) {
      commonPrefixTokens++;
    }
    // Report only lengths and positions, never token IDs or prompt text. A
    // shorter prompt and a differing token require different investigations.
    const cacheComparison = cachedTokens === 0 ? 'empty-cache'
      : commonPrefixTokens < Math.min(cachedTokens, promptTokens.length) ? 'token-mismatch'
        : cachedTokens > promptTokens.length ? 'prompt-shorter'
          : cachedTokens === promptTokens.length ? 'identical' : 'prompt-extension';
    const nativePositionMin = memory === 0n ? undefined : await api.llama_memory_seq_pos_min(memory, 0);
    const nativePositionMax = memory === 0n ? undefined : await api.llama_memory_seq_pos_max(memory, 0);
    const nativeMemoryKind = memory === 0n ? 'none'
      : await api.llama_model_is_hybrid(model) ? 'hybrid'
        : await api.llama_model_is_recurrent(model) ? 'recurrent' : 'attention';
    const prefixMatches = cacheValid && cachedTokens > 0 && commonPrefixTokens === cachedTokens;
    // The last successful decode owns the context logits. Native CPU sampling
    // copies them into candidates; no evaluation runs between resident requests.
    const cachePositionMatches = nativePositionMax === cachedTokens - 1;
    const reuse = !multimodal && memory !== 0n && prefixMatches && cachePositionMatches;
    const canRemoveSuffix = (() => {
      switch (sequenceRemoval) {
      case 'partial': case 'bounded': return true;
      case 'none': case 'full-only': return false;
      default: {
        const exhaustive: never = sequenceRemoval;
        throw new Error(`Unknown sequence removal capability: ${exhaustive}`);
      }
      }
    })();
    const checkpointEnabled = !multimodal && memory !== 0n && (() => {
      switch (sequenceRemoval) {
      case 'none': return false;
      case 'full-only': case 'bounded': return true;
      case 'partial': return slidingWindow > 0;
      default: {
        const exhaustive: never = sequenceRemoval;
        throw new Error(`Unknown sequence removal capability: ${exhaustive}`);
      }
      }
    })();
    if (!cacheValid) {
      discardCheckpoint();
    }
    let reusedTokens = reuse ? cachedTokens : 0;
    let reason: Diagnostic['reason'] = reuse ? 'prefix-match' : !cacheValid ? 'cache-invalid'
      : !cachePositionMatches ? 'cache-position' : 'prefix-mismatch';
    cache.validity = 'invalid';
    let attemptedRemoval = false;
    if (!reuse && canRemoveSuffix && !multimodal && memory !== 0n && cacheValid && cachePositionMatches && commonPrefixTokens > 0) {
      // Require the entire original prefix to remain resident. llama.cpp's
      // attention cache keeps every position between min/max; composite memory
      // reports its narrowest retained range. Let native seq_rm decide whether
      // that memory can actually rewind, without model-specific dispatch.
      if (nativePositionMin === 0) {
        // Removing a suffix does not refresh logits. Even a shortened prompt
        // must decode at least its final token before sampling again.
        const retained = Math.min(commonPrefixTokens, tokenCount - 1);
        // Avoid a knowingly unsupported mutation: a checkpoint may still
        // restore an older boundary beyond the native recurrent rollback bound.
        if (retained > 0 && (sequenceRemoval !== 'bounded' || cachedTokens - retained <= nativeRollbackTokens)) {
          attemptedRemoval = true;
          const removed = await api.llama_memory_seq_rm(memory, 0, retained, -1);
          if (removed && await api.llama_memory_seq_pos_min(memory, 0) === 0
            && await api.llama_memory_seq_pos_max(memory, 0) === retained - 1) {
            reusedTokens = retained;
            cache.tokens.length = retained;
            reason = 'prefix-partial-match';
          } else {
            reason = 'cache-rollback-failed';
          }
        }
      } else {
        reason = 'cache-window';
      }
    }
    const checkpoint = cache.checkpoint;
    let restoredCheckpoint = false;
    // A failed direct mutation may have damaged ordinary attention, which a
    // partial snapshot cannot replace. Only restore an untouched native prefix.
    if (!reuse && reusedTokens === 0 && !attemptedRemoval && checkpointEnabled && cacheValid && cachePositionMatches
      && checkpoint && checkpoint.tokens.length <= commonPrefixTokens && checkpoint.tokens.length < tokenCount
      && checkpoint.tokens.every((token, index) => token === promptTokens[index])) {
      setStage({ value: 'cache-checkpoint' });
      if (await restorePromptCheckpoint({ core, context, checkpoint, observer: checkpointObservation })) {
        reusedTokens = checkpoint.tokens.length;
        cache.tokens = checkpoint.tokens.slice();
        reason = 'checkpoint-match';
        restoredCheckpoint = true;
      } else {
        reason = 'checkpoint-invalid';
      }
    }
    // Full-prefix appends need no restoration. Keeping their earlier checkpoint
    // avoids repeated copies and preserves a boundary before generated thinking.
    if (!reuse && !restoredCheckpoint) {
      discardCheckpoint();
    }
    measurements.counters.reusedTokens = reusedTokens;
    if (measurementsEnabled) {
      measurements.counters.cacheReuse = {
        reusedTokens,
        evaluatedTokens: tokenCount - reusedTokens,
        tokens: tokenCount,
        cachedTokens,
        commonPrefixTokens,
        cacheComparison,
        nativeMemoryKind,
        nativePositionMin,
        nativePositionMax,
        nativeRollbackTokens,
        reason,
        cacheRemoval: sequenceRemoval,
        checkpointTokens: cache.checkpoint?.tokens.length ?? 0,
        checkpointBytes: cache.checkpoint?.bytes ?? 0,
      };
    }
    logDiagnostic({
      diagnostic: {
        event: 'cache-reuse',
        reusedTokens,
        evaluatedTokens: tokenCount - reusedTokens,
        tokens: tokenCount,
        cachedTokens,
        commonPrefixTokens,
        cacheComparison,
        nativeMemoryKind,
        nativePositionMin,
        nativePositionMax,
        nativeRollbackTokens,
        reason,
      },
    });
    if (reusedTokens === 0) {
      cache.tokens = [];
      if (memory !== 0n) {
        // Empty positions alone do not prove that recurrent tensors are zero.
        // Require the one-use synchronized probe proof and untouched metadata.
        if (initialMemoryState === 'probe-cleared' && !multimodal && !cacheValid
          && cachedTokens === 0 && nativePositionMin === -1 && nativePositionMax === -1) {
          memoryReset.skippedInitialClears++;
        } else {
          memoryReset.requestedClears++;
          await api.llama_memory_clear(memory, 1);
        }
      }
    }
    let checkpointBoundary: number | undefined;
    if (promptPointer !== undefined && checkpointEnabled && (!cache.checkpoint || restoredCheckpoint)) {
      setStage({ value: 'cache-checkpoint' });
      checkpointObservation?.enter({ phase: 'boundary-tokenize' });
      let boundary: number;
      try {
        boundary = await promptCheckpointBoundary({
          core,
          vocab,
          prompt: promptText,
          promptPointer,
          generationPrompt: chat.params.generation_prompt,
          tokens: promptTokens,
          parts: tokenizedParts,
          onTokenize: () => {
            measurements.counters.checkpointTokenizeCalls++;
          },
        });
      } finally {
        checkpointObservation?.end();
      }
      // The successfully restored host snapshot is still the exact checkpoint
      // when the new generation boundary is unchanged. Do not serialize the
      // very same native state back to the host before decoding any new token.
      // A moved boundary still gets a new checkpoint, preserving retry behavior.
      if (restoredCheckpoint) {
        if (cache.checkpoint?.tokens.length !== boundary) {
          discardCheckpoint();
        } else {
          checkpointObservation?.retained();
        }
      }
      if (!cache.checkpoint && boundary > 0 && boundary < tokenCount && boundary >= reusedTokens) {
        checkpointBoundary = boundary;
      }
    }
    const captureAtBoundary = async ({ offset }: { offset: number }): Promise<void> => {
      if (offset !== checkpointBoundary) {
        return;
      }
      setStage({ value: 'cache-checkpoint' });
      const standardSwaWindow = (() => {
        switch (nativeMemoryKind) {
        case 'attention': return session.standardSwaCheckpointWindow;
        case 'none': case 'hybrid': case 'recurrent': return undefined;
        default: {
          const exhaustive: never = nativeMemoryKind;
          throw new Error(String(exhaustive));
        }
        }
      })();
      // The pointer is published only after the native writer has finished.
      // Cancellation cannot free a buffer while that writer still owns it.
      cache.checkpoint = await capturePromptCheckpoint({
        core,
        context,
        tokens: cache.tokens,
        observer: checkpointObservation,
        standardSwaWindow,
      });
      checkCancelled();
    };
    await captureAtBoundary({ offset: reusedTokens });
    const batch = record({ name: 'llama_batch' });
    if (!multimodal) {
      prefillOutputs = createPrefillOutputs({ core, mode: memory === 0n ? 'per-batch' : 'final-only' });
      measurements.counters.prefillOutputs = prefillOutputs.counters;
      measurements.prefillBatches?.observe();
    }
    const prefillYield = createPrefillYieldPacing({ now: () => performance.now() });
    retainedReads?.beginPrefill();
    setStage({ value: 'prefill-decode' });
    if (multimodal || reusedTokens < tokenCount) {
      setWorkerModelActivity({ model: request.resolvedModel, phase: 'running' });
    }
    if (multimodal) {
      checkCancelled();
      nextPosition = await multimodal.evaluate({ context, capacity });
      measurements.counters.prefillDecodedTokens += tokenCount;
      checkCancelled();
    } else {
      for (let offset = reusedTokens; offset < tokenCount;) {
        checkCancelled();
        setStage({ value: 'prefill-decode' });
        const boundaryLimit = checkpointBoundary !== undefined && offset < checkpointBoundary ? checkpointBoundary - offset : tokenCount - offset;
        const count = Math.min(prefillBatchTokens, tokenCount - offset, boundaryLimit);
        const first = (tokens + BigInt(offset * 4)) as LlamaTokenBuffer;
        await api.llama_batch_get_one(batch, first, count);
        const final = offset + count === tokenCount;
        const logits = prefillOutputs!.configure({ batch, count, final });
        const startAt = measurements.prefillBatches?.startBatch() ?? 0;
        const status = await api.llama_decode(context, batch);
        measurements.prefillBatches?.completeBatch({
          startAt,
          tokenOffset: offset,
          tokenCount: count,
          checkpointSplit: count < Math.min(prefillBatchTokens, tokenCount - offset),
          final,
          logits,
          status,
        });
        sampleMemoryDiagnostics({ core, checkpoint: 'decode' });
        measurements.counters.prefillDecodeCalls++;
        measurements.counters.maximumPrefillBatchTokens = Math.max(measurements.counters.maximumPrefillBatchTokens, count);
        if (status === 0) {
          measurements.counters.prefillDecodedTokens += count;
        }
        if (status === 2) {
          checkCancelled();
        }
        if (status !== 0) {
          logDiagnostic({ diagnostic: { event: 'failed', stage, reason: 'decode-status' } });
          throw new LlamaCppBrowserError({ code: 'runtime-error' });
        }
        checkCancelled();
        cache.tokens.push(...promptTokens.slice(offset, offset + count));
        offset += count;
        await captureAtBoundary({ offset });
        progress({ phase: 'prefill', completed: offset, total: tokenCount });
        if (prefillYield.shouldYield({ decodedTokens: count })) {
          setStage({ value: 'event-loop-yield' });
          await new Promise<void>(resolve => setTimeout(resolve, 0));
          prefillYield.yielded();
          if (onNativeIdle) {
            checkCancelled();
            const release = onNativeIdle({ beforeRelease: undefined });
            if (release) {
              await release;
            }
          }
        }
      }
    }
    retainedReads?.finishPrefill();
    checkCancelled();
    progress({ phase: 'prefill', completed: tokenCount, total: tokenCount });
    checkCancelled();
    sampleMemoryDiagnostics({ core, checkpoint: 'prefill-complete' });
    logDiagnostic({ diagnostic: { event: 'prefill-complete', tokens: tokenCount, reusedTokens, evaluatedTokens: tokenCount - reusedTokens } });
    setStage({ value: 'sampler-create' });
    const sp = record({ name: 'llama_sampler_chain_params' });
    await api.llama_sampler_chain_default_params(sp);
    sampler = await api.llama_sampler_chain_init(sp);
    if (sampler === 0n) {
      throw new LlamaCppBrowserError({ code: 'runtime-error' });
    }
    const addSampler = async ({ child }: { child: LlamaSampler | 0n }): Promise<void> => {
      if (child === 0n) {
        throw new LlamaCppBrowserError({ code: 'runtime-error' });
      }
      try {
        await api.llama_sampler_chain_add(sampler, child);
      } catch (error) {
        await api.llama_sampler_free(child);
        throw error;
      }
    };
    if (request.presencePenalty !== 0 || request.frequencyPenalty !== 0) {
      await addSampler({ child: await api.llama_sampler_init_penalties(await api.llama_vocab_n_tokens(vocab), capacity, 1, request.frequencyPenalty, request.presencePenalty) });
    }
    if (request.presencePenalty !== 0 || request.frequencyPenalty !== 0) {
      for (const token of promptTokens) {
        await api.llama_sampler_accept(sampler, token);
      }
    }
    if (request.temperature === 0) {
      await addSampler({ child: await api.llama_sampler_init_greedy() });
    } else {
      await addSampler({ child: await api.llama_sampler_init_top_k(40) });
      await addSampler({ child: await api.llama_sampler_init_top_p(request.topP, 1n) });
      await addSampler({ child: await api.llama_sampler_init_temp(request.temperature) });
      const seed = request.measurement?.samplingSeed ?? crypto.getRandomValues(new Uint32Array(1))[0];
      if (seed === undefined) {
        throw new LlamaCppBrowserError({ code: 'runtime-error' });
      }
      measurements.counters.sampling.seed = seed;
      await addSampler({ child: await api.llama_sampler_init_dist(seed) });
    }
    const samplingChain = sampler;
    sampler = 0n;
    const activeChatSampler = await createChatSampler({ core, vocab, chain: samplingChain, params: chat.params });
    chatSampler = activeChatSampler;
    const decodeWithSampler = !multimodal && session.qwen4Optimization?.requested === 'enabled' && session.qwen4Optimization.selected === 'enabled'
      && request.measurement?.promptLookup === undefined ? core.decodeWithSampler : undefined;
    const optimizedDecode = decodeWithSampler ? () => {
      const decodeSampler = activeChatSampler.decodeSampler();
      return decodeSampler === undefined ? api.llama_decode(context, batch) : decodeWithSampler({ context, batch, sampler: decodeSampler });
    } : undefined;
    const output = createChatOutput({ stops: [...request.stop, ...chat.additionalStops] });
    let content = '';
    let reasoning = '';
    let pendingCalls = 0;
    const callDrafts: { name: string, arguments: string }[] = [];
    // Keep tool previews and multimodal behavior per-token for now. Ordinary
    // text/reasoning can avoid reparsing a growing prefix for every token.
    const outputPacing = createOutputPacing({
      mode: chat.images.length || request.tools?.length ? 'per-token' : 'coalesced',
      now: () => performance.now(),
    });
    const streaming = measurements.counters.streaming = {
      mode: outputPacing.mode,
      partialParseCalls: 0,
      finalParseCalls: 0,
      parsedCodeUnits: 0,
      skippedPartialParses: 0,
      deliveredEvents: 0,
    };
    const parseOutput = ({ partial }: { partial: boolean }): Omit<GenerationResult, 'finishReason'> => {
      outputPacing.parsed({ outputLength: output.length });
      streaming.parsedCodeUnits += output.length;
      if (partial) {
        streaming.partialParseCalls++;
      } else {
        streaming.finalParseCalls++;
      }
      return chat!.parse({ pieces: output.pieces, partial, vocab });
    };
    let deliveryFailed = false;
    let deliveryDecodeActive = false;
    let deliveredToken = false;
    const deliveryDecode = createDeliveryDecode({
      mode: usesWebGpu({ profile: request.options.profile }) && !multimodal && !request.tools?.length ? 'overlap' : 'serial',
      signal,
      now: (() => {
        switch (request.debug) {
        case 'on': return () => performance.now();
        case 'off': case undefined: return request.measurement ? () => performance.now() : undefined;
        default: {
          const exhaustive: never = request.debug;
          throw new Error(String(exhaustive));
        }
        }
      })(),
    });
    measurements.counters.deliveryDecode = deliveryDecode.counters;
    const send: GenerationCallback = async ({ event }) => {
      if (!deliveryDecodeActive) {
        setStage({ value: 'stream-emit' });
      }
      try {
        await onEvent({ event });
        streaming.deliveredEvents++;
        outputPacing.delivered();
        if (event.type === 'text' || event.type === 'reasoning') {
          deliveredToken = true;
          measurements.delivered();
        }
      } catch (error) {
        deliveryFailed = true;
        throw error;
      }
    };
    const validateParsed = ({ parsed }: { parsed: Omit<GenerationResult, 'finishReason'> }): void => {
      if (!parsed.content.startsWith(content) || !parsed.reasoningContent.startsWith(reasoning) || parsed.toolCalls.length < pendingCalls) {
        logDiagnostic({
          diagnostic: {
            event: 'failed',
            stage,
            tokens: generated,
            reason: !parsed.content.startsWith(content) ? 'non-monotonic-content' : 'non-monotonic-reasoning',
          },
        });
        throw new LlamaCppBrowserError({ code: 'runtime-error' });
      }
    };
    const deliverParsed = async ({ parsed }: { parsed: Omit<GenerationResult, 'finishReason'> }): Promise<void> => {
      if (!deliveryDecodeActive) {
        setStage({ value: 'stream-emit' });
      }
      const thought = parsed.reasoningContent.slice(reasoning.length);
      const text = parsed.content.slice(content.length);
      // Commit the accepted parser snapshot before awaiting delivery; never resend a delta.
      content = parsed.content;
      reasoning = parsed.reasoningContent;
      if (thought) {
        await send({ event: { type: 'reasoning', text: thought } });
      }
      if (text) {
        await send({ event: { type: 'text', text } });
      }
      while (pendingCalls < parsed.toolCalls.length) {
        const index = pendingCalls++;
        callDrafts.push({ name: '', arguments: '' });
        await send({ event: { type: 'tool_call_start', index } });
      }
      for (const [index, call] of parsed.toolCalls.entries()) {
        const previous = callDrafts[index]!;
        const name = previous.name === call.function.name ? undefined : call.function.name;
        let offset = 0;
        while (offset < previous.arguments.length && offset < call.function.arguments.length && previous.arguments[offset] === call.function.arguments[offset]) {
          offset++;
        }
        const changedArguments = offset !== previous.arguments.length || offset !== call.function.arguments.length;
        callDrafts[index] = { name: call.function.name, arguments: call.function.arguments };
        if (!changedArguments) {
          if (name !== undefined) {
            await send({ event: { type: 'tool_call_draft', index, name, arguments: undefined } });
          }
          continue;
        }
        // Native partial parsing can revise an earlier suffix. Do not append a
        // normalized snapshot to the preview or retransmit its growing prefix.
        const suffix = call.function.arguments.slice(offset);
        for (let start = 0; start < suffix.length || start === 0; start += 8192) {
          const text = suffix.slice(start, start + 8192);
          await send({ event: { type: 'tool_call_draft', index, name: start === 0 ? name : undefined, arguments: { offset: offset + start, text } } });
        }
      }
    };
    const emitParsed = ({ parsed }: { parsed: Omit<GenerationResult, 'finishReason'> }): Promise<void> => {
      // Validate synchronously, before the pair helper can start native work.
      // Do this once per snapshot, not again for every delivered delta.
      validateParsed({ parsed });
      return deliverParsed({ parsed });
    };
    let finishReason: GenerationResult['finishReason'] = 'length';
    const renderer = tokenRenderer = createTokenRenderer({ core, vocab, cacheMode: 'bounded' });
    measurements.counters.tokenRendering = renderer.counters;
    const nextToken = allocNativeTokenBuffer({ core, capacity: 1 });
    allocations.push(nextToken);
    flushPartial = async () => {
      if (deliveryFailed) {
        return;
      }
      output.finish({ text: renderer.finish() });
      setStage({ value: 'partial-parse' });
      await emitParsed({ parsed: parseOutput({ partial: true }) });
    };
    const position = multimodal ? alloc({ bytes: 4 }) : undefined;
    const inputContextSlots = Math.max(tokenCount, nextPosition);
    const remaining = capacity - inputContextSlots;
    const maximum = request.maxTokens === undefined ? remaining : Math.min(request.maxTokens, remaining);
    measurements.counters.maximumTokens = maximum;
    const promptLookupCandidates = session.promptLookupCandidates;
    if (request.measurement?.promptLookup !== undefined) {
      if (promptLookupCandidates !== undefined && !multimodal && request.temperature === 0) {
        verification = createPromptLookupVerification({ core, context, memory, checkCancelled });
      }
      measurements.counters.promptLookup = verification?.counters ?? { enabled: false, batches: 0, proposed: 0, accepted: 0, discarded: 0 };
    }
    const pairSampler = activeChatSampler.pairSampler;
    const eligiblePair = qwen4DecodeMode !== 't1-only' && session.retireQwen4PairContext && !multimodal && !request.tools?.length
      && !verification && pairSampler !== undefined && (!rows || rows.available) ? core.qwen4Pair : undefined;
    // With no new prefill, the previous sample can still own lazy device
    // logits. Preserve that result until a normal decode supersedes it.
    const preserveCachedLogits = rows?.needsPreparation && reusedTokens === tokenCount;
    const singleToken = eligiblePair && maximum >= 3 && (preserveCachedLogits || (optimizedDecode
      && (rows?.preferSingleToken ?? session.preferQwen4SingleToken)
      && preferSingleToken({ request, promptTokens: tokenCount, reusedTokens })));
    let nativePair = singleToken ? undefined : eligiblePair;
    if (nativePair && pairSampler !== undefined && rows?.needsPreparation && maximum >= 3) {
      // Capacity reads remain cheap. The first sample must never be followed
      // by a long pause for a GPU upload that we could have made beforehand.
      checkCancelled();
      onProgress({ progress: { phase: 'initializing', stage: 'lookahead', completed: 0, total: 0 } });
      checkCancelled();
      setStage({ value: 'qwen4-rows' });
      if (!await rows.activate({ sampler: pairSampler })) {
        nativePair = undefined;
      }
      checkCancelled();
      setStage({ value: 'sampler-create' });
      progress({ phase: 'generating', completed: 0, total: maximum });
      checkCancelled();
    }
    if (singleToken && measurementsEnabled) {
      measurements.counters.qwen4DecodePolicy = 'single-token';
    }
    const nativeWindow = qwen4DecodeMode !== 'pair-only' && nativePair && request.presencePenalty === 0
      && request.frequencyPenalty === 0 && request.measurement?.promptLookup === undefined ? core.qwen4Window : undefined;
    const rankedWindow = request.temperature === 0 ? undefined : nativeWindow?.ranked;
    const windowDecoder = request.temperature === 0 ? nativeWindow : rankedWindow;
    if (productionProfiling) {
      if (qwen4DecodeMode !== undefined) {
        decodeProbe = { pairContext: session.retireQwen4PairContext !== undefined, firstDecodeCalls: [] };
      }
      productionWindowAdmission = qwen4DecodeMode === 'pair-only' || qwen4DecodeMode === 't1-only' ? 'disabled-by-probe'
        : multimodal ? 'vision' : request.tools?.length ? 'tools'
          : !session.retireQwen4PairContext ? 'context' : pairSampler === undefined ? 'sampler' : !windowDecoder ? 'unavailable'
            : maximum < 3 ? 'output-limit' : 'capacity';
    }
    if (nativeWindow && windowDecoder && pairSampler !== undefined && maximum >= 3) {
      const reportedCapacity = await windowDecoder.capacity({ context, sampler: pairSampler });
      checkCancelled();
      const capacity = Number.isInteger(reportedCapacity) && reportedCapacity > 0 && reportedCapacity <= 3 ? reportedCapacity : 0;
      const observation: NonNullable<Diagnostic['performance']>['qwen4DecodeWindow'] = measurementsEnabled
        ? measurements.counters.qwen4DecodeWindow = {
          capacity,
          attempts: 0,
          tickets: 0,
          evaluated: 0,
          accepted: 0,
          maximumAccepted: 0,
          discarded: 0,
          ...(rankedWindow && { ranked: { mismatches: 0 } }),
        }
        : undefined;
      const windowOut = capacity > 0 ? core.tryAlloc({ bytes: nativeWindow.resultSize }) : undefined;
      if (productionProfiling && capacity > 0) {
        productionWindowAdmission = windowOut === undefined ? 'allocation' : 'admitted';
      }
      if (windowOut !== undefined) {
        const readScheduleWork = gpuProfile?.readScheduleWork;
        const rounds = readScheduleWork && observation ? createQwen4WindowRoundObserver({ core, now: () => performance.now(), readScheduleWork }) : undefined;
        if (rounds && observation) {
          observation.rounds = rounds.trace;
        }
        allocations.push(windowOut);
        qwen4Window = createQwen4DecodeWindow({
          core,
          native: nativeWindow,
          ranked: rankedWindow,
          context,
          batch,
          sampler: pairSampler,
          output: windowOut,
          capacity,
          checkCancelled,
          observation,
          readSampleOrdinal: observation ? () => measurements.counters.sampledTokens : undefined,
          ...(rounds && { rounds }),
          publish({ tokens }) {
            cache.tokens.push(...tokens);
            nextPosition += tokens.length;
            measurements.counters.decodedTokens += tokens.length;
          },
        });
      }
    }
    const earlyDecodeCalls = decodeProbe?.firstDecodeCalls;
    const observeDecode = gpuProfile && (async <Status extends number>({ entry, decode, successStatus }: {
      entry: Qwen4DecodeEntry, decode: () => Promise<Status>, successStatus: Status,
    }): Promise<Status> => {
      gpuProfile.beginDecodeStep();
      const sampleOrdinal = measurements.counters.sampledTokens;
      const started = earlyDecodeCalls && earlyDecodeCalls.length < maximumEarlyQwen4DecodeCalls ? performance.now() : undefined;
      let status: Status | undefined;
      try {
        status = await decode();
        return status;
      } finally {
        if (earlyDecodeCalls && started !== undefined) {
          earlyDecodeCalls.push({
            entry,
            sampleOrdinal,
            elapsedMs: Math.max(0, performance.now() - started),
            nativeStatus: Number.isSafeInteger(status) ? status : undefined,
          });
        }
        gpuProfile.endDecodeStep({ succeeded: status === successStatus });
      }
    });
    const ticketOut = nativePair && maximum >= 3 ? core.tryAlloc({ bytes: 8 }) : undefined;
    let pendingTicket = 0n;
    const nativeContinuePair = request.presencePenalty === 0 && request.frequencyPenalty === 0 ? nativePair?.finishAndContinue : undefined;
    let continueDecodePair = nativeContinuePair && ticketOut !== undefined && pairSampler !== undefined ? async ({ sampled }: { sampled: number }) => {
      try {
        const ticket = pendingTicket;
        core.bytes({ pointer: ticketOut, length: 8 }).fill(0);
        const status = await nativeContinuePair({ context, ticket, sampled, sampler: pairSampler, nextTicket: ticketOut });
        // Native may grow memory. Claim its successor before checking abort or
        // delivery, so cleanup resolves the new ticket rather than the old one.
        const bytes = core.bytes({ pointer: ticketOut, length: 8 });
        pendingTicket = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength).getBigUint64(0, true);
        if ((status === 1 && pendingTicket !== ticket) || ((status === 0 || status === 2) && pendingTicket === 0n)) {
          return status;
        }
        throw new LlamaCppBrowserError({ code: 'runtime-error', details: 'Invalid speculative decode continuation.' });
      } catch (error) {
        // An ambiguous completion cannot safely resolve either native ticket.
        pairContextFailed = true;
        throw error;
      }
    } : undefined;
    let finishDecodePair = nativePair && ticketOut !== undefined ? async ({ sampled, continuing }: { sampled: number, continuing: boolean }) => {
      try {
        const status = await nativePair.finish({ context, ticket: pendingTicket, sampled, continuing });
        if (status === 2 || (continuing && (status === 0 || status === 1))) {
          pendingTicket = 0n;
          return status;
        }
        throw new LlamaCppBrowserError({ code: 'runtime-error', details: 'Invalid speculative decode completion.' });
      } catch (error) {
        // The native sequence may still have a held token. Retire the context
        // after removing the callback and freeing request-owned resources.
        pairContextFailed = true;
        throw error;
      }
    } : undefined;
    let decodePair = nativePair && pairSampler !== undefined && ticketOut !== undefined ? async () => {
      try {
        core.bytes({ pointer: ticketOut, length: 8 }).fill(0);
        let status: number;
        try {
          status = await nativePair.decode({ context, batch, sampler: pairSampler, ticket: ticketOut });
        } finally {
          // The call can grow Wasm memory or fail after writing a ticket.
          const bytes = core.bytes({ pointer: ticketOut, length: 8 });
          pendingTicket = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength).getBigUint64(0, true);
        }
        // llama_decode defines statuses below -1 as fatal. A blocked device
        // can return one without a ticket and leave this context unusable.
        pairContextFailed = status < -1 && pendingTicket === 0n;
        return status;
      } catch (error) {
        // Without a ticket, a trap leaves no way to resolve an unknown suffix.
        pairContextFailed = pendingTicket === 0n;
        throw error;
      }
    } : undefined;
    if (request.measurement && decodePair && finishDecodePair) {
      const counts = measurements.counters.qwen4DecodePair = { attempts: 0, tickets: 0, accepted: 0, rejected: 0, discarded: 0 };
      const decode = decodePair;
      const finish = finishDecodePair;
      const recordFinish = ({ status }: { status: 0 | 1 | 2 }) => {
        switch (status) {
        case 1: counts.accepted++;
          break;
        case 0: counts.rejected++;
          break;
        case 2: counts.discarded++;
          break;
        default: {
          const exhaustive: never = status;
          throw new Error(`Unexpected Qwen4 decode pair status: ${exhaustive}`);
        }
        }
        return status;
      };
      decodePair = async () => {
        counts.attempts++;
        try {
          return await decode();
        } finally {
          counts.tickets += Number(pendingTicket !== 0n);
        }
      };
      finishDecodePair = async ({ sampled, continuing }) => recordFinish({ status: await finish({ sampled, continuing }) });
      const continuePair = continueDecodePair;
      if (continuePair) {
        continueDecodePair = async ({ sampled }) => {
          const status = await continuePair({ sampled });
          if (status === 1) {
            counts.attempts++;
            counts.tickets += Number(pendingTicket !== 0n);
          }
          return recordFinish({ status });
        };
      }
    }
    if (ticketOut !== undefined && finishDecodePair) {
      allocations.push(ticketOut);
      const finish = finishDecodePair;
      discardDecodePair = async ({ sampled }) => {
        if (pendingTicket !== 0n) {
          await finish({ sampled, continuing: false });
        }
      };
    }
    logDiagnostic({ diagnostic: { event: 'generation-start', ...(prefillExecution === undefined && { modelExecution: measurements.counters.modelExecution ?? { kind: 'nativeArchitecture' } as const }), imageCount: chat.images.length, tokens: tokenCount, pointerBytes: core.pointerBytes, toolCount: request.tools?.length ?? 0 } });
    // Cooperation is independent of parse pacing: enabling tool-preview
    // coalescing later must not also relax the task-yield policy implicitly.
    const generationYield = createGenerationYieldPacing({
      mode: chat.images.length || request.tools?.length ? 'per-token' : 'coalesced',
      now: () => performance.now(),
    });
    measurements.counters.generationYield = generationYield.counters;
    if (observeDecode && continueDecodePair) {
      const continuePair = continueDecodePair;
      // Status 1 commits the held token even if no successor ticket is issued.
      // A rejection can fall through to another decode of the same sampled token.
      continueDecodePair = ({ sampled }) => observeDecode({ entry: 'pair-continue', decode: () => continuePair({ sampled }), successStatus: 1 });
    }
    let generationBatchReady = false;
    const decodeToken = async ({ token }: { token: number }): Promise<void> => {
      // A synchronous delivery failure/cancellation can be known before the
      // pair helper observes its nested promise. Do not start work then.
      checkCancelled();
      if (deliveryFailed) {
        return;
      }
      if (!deliveryDecodeActive) {
        setStage({ value: 'generation-decode' });
      }
      const window = qwen4Window;
      const readyWindow = window?.shouldStart() ? window : undefined;
      if (finishDecodePair && pendingTicket !== 0n) {
        if (deliveryDecodeActive) {
          // Keep the same delivery rejection boundary as the reused batch below.
          await Promise.resolve();
          await Promise.resolve();
          checkCancelled();
          if (deliveryFailed) {
            return;
          }
        }
        // Let an active pair finish but stop rearming it when the window's
        // cooldown has elapsed, so the next token can try the wider route.
        const status = continueDecodePair && !readyWindow && deliveredToken && generated + 2 < maximum
          ? await continueDecodePair({ sampled: token }) : await finishDecodePair({ sampled: token, continuing: true });
        if (status === 2) {
          throw new LlamaCppBrowserError({ code: 'aborted' });
        }
        checkCancelled();
        if (status === 1) {
          sampleMemoryDiagnostics({ core, checkpoint: 'decode' });
          measurements.counters.decodedTokens++;
          return;
        }
        if (deliveryFailed) {
          return;
        }
      }
      if (verification && promptLookupCandidates !== undefined) {
        const evaluated = await verification.decode({
          tokens: cache.tokens,
          token,
          nextPosition,
          limit: Math.min(promptLookupCandidates, maximum - generated - 2),
        });
        checkCancelled();
        if (evaluated) {
          measurements.counters.decodedTokens++;
          return;
        }
      }
      const tokenBytes = core.bytes({ pointer: nextToken, length: 4 });
      new DataView(tokenBytes.buffer, tokenBytes.byteOffset, 4).setInt32(0, token, true);
      // The bridge passes the header by value. After prefill, the pointers and
      // count stay fixed. Initialize only when there is a token to decode.
      if (!generationBatchReady) {
        await api.llama_batch_get_one(batch, nextToken, 1);
      } else if (deliveryDecodeActive) {
        // Preserve the ABI invoker's await and the caller's await so a delivery
        // failure already queued during the pair is seen before native decode.
        await Promise.resolve();
        await Promise.resolve();
      }
      checkCancelled();
      if (deliveryFailed) {
        return;
      }
      if (position !== undefined) {
        const bytes = core.bytes({ pointer: position, length: 4 });
        new DataView(bytes.buffer, bytes.byteOffset, 4).setInt32(0, nextPosition, true);
        if (!generationBatchReady) {
          core.setField({ name: 'llama_batch', pointer: batch, field: 'pos', value: position });
        }
      }
      generationBatchReady = true;
      let status: number | undefined;
      if (observeDecode) {
        const canSpeculate = productionProfiling && deliveredToken && generated + 2 < maximum;
        const window = canSpeculate ? readyWindow : undefined;
        const pair = canSpeculate ? decodePair : undefined;
        const decode = window ? () => window.decode({ maximumEvaluated: maximum - generated - 2 })
          : pair ?? optimizedDecode ?? (() => api.llama_decode(context, batch));
        status = await observeDecode({ entry: window ? 'window' : pair ? 'pair' : 't1', decode, successStatus: 0 });
      } else {
        const canSpeculate = deliveredToken && generated + 2 < maximum;
        status = await (canSpeculate && readyWindow
          ? readyWindow.decode({ maximumEvaluated: maximum - generated - 2 })
          : canSpeculate && decodePair ? decodePair()
            : optimizedDecode ? optimizedDecode() : api.llama_decode(context, batch));
      }
      sampleMemoryDiagnostics({ core, checkpoint: 'decode' });
      if (status === 0) {
        measurements.counters.decodedTokens++;
      }
      if (status === 2) {
        checkCancelled();
      }
      if (status !== 0) {
        logDiagnostic({ diagnostic: { event: 'failed', stage: 'generation-decode', reason: 'decode-status' } });
        throw new LlamaCppBrowserError({ code: 'runtime-error' });
      }
      checkCancelled();
    };
    if (maximum > 0 && (gpuProfile && !productionProfiling || request.measurement?.observation === 'placement')) {
      checkCancelled();
      const count = await api.llama_vocab_n_tokens(vocab);
      checkCancelled();
      const pointer = await api.llama_get_logits_ith(context, -1);
      if (pointer !== 0n && count > 0) {
        const bytes = core.bytes({ pointer, length: count * Float32Array.BYTES_PER_ELEMENT });
        const scores = new Float32Array(bytes.buffer, bytes.byteOffset, count);
        firstLogits = { finite: 0, nan: 0, positiveInfinity: 0, negativeInfinity: 0 };
        let minimum = Infinity;
        let highest = -Infinity;
        let secondHighest = -Infinity;
        for (const score of scores) {
          if (Number.isFinite(score)) {
            firstLogits.finite++;
            minimum = Math.min(minimum, score);
            if (score > highest) {
              secondHighest = highest;
              highest = score;
            } else {
              secondHighest = Math.max(secondHighest, score);
            }
          } else if (score === Infinity) {
            firstLogits.positiveInfinity++;
          } else if (score === -Infinity) {
            firstLogits.negativeInfinity++;
          } else {
            firstLogits.nan++;
          }
        }
        if (firstLogits.finite > 0) {
          firstLogits.finiteRange = { minimum, maximum: highest, secondHighest: firstLogits.finite > 1 ? secondHighest : undefined };
        }
      }
    }
    const speedTracker = createGenerationSpeedTracker({ onEvent });
    if (generated < maximum) {
      setWorkerModelActivity({ model: request.resolvedModel, phase: 'running' });
    }
    for (; generated < maximum; generated++) {
      checkCancelled();
      setStage({ value: 'native-sample' });
      const offered = qwen4Window?.sample();
      const token = typeof offered === 'number' ? offered : await (offered ?? chatSampler.sample({ context, index: verification?.sampleIndex() }));
      if (offered !== undefined && (!Number.isSafeInteger(token) || token < 0)) {
        checkCancelled();
        throw new LlamaCppBrowserError({ code: 'runtime-error', details: 'Invalid Qwen4 window sample.' });
      }
      const sampledAt = performance.now();
      const throughput = measurements.sampled();
      if (throughput) {
        try {
          logDiagnostic({ diagnostic: { ...throughput, profile: request.options.profile } });
        } catch { /* Progress telemetry must not interrupt inference. */ }
      }
      if (generated === 0) {
        logDiagnostic({ diagnostic: { event: 'first-token-sampled' } });
      }
      setStage({ value: 'token-render' });
      checkCancelled();
      const { text: tokenText, endOfGeneration } = await renderer.render({ token, special: chatSampler.preservedTokens.has(token) });
      measurements.rendered({ endOfGeneration: Boolean(endOfGeneration) });
      speedTracker.sample({ sampledAt, endOfGeneration: Boolean(endOfGeneration) });
      checkCancelled();
      const matchedStop = output.push({ text: tokenText, token });
      let partial: Omit<GenerationResult, 'finishReason'> | undefined;
      if (outputPacing.shouldParse({
        outputLength: output.length,
        force: matchedStop || Boolean(endOfGeneration) || generated + 1 === maximum,
      })) {
        setStage({ value: 'partial-parse' });
        partial = parseOutput({ partial: true });
        // Finish every native read before pairing. emitParsed validates the
        // snapshot synchronously; only owned JS strings cross the interval.
      } else {
        streaming.skippedPartialParses++;
      }
      const terminal = matchedStop || endOfGeneration || (!multimodal && generated + 1 === maximum);
      const pair = offered === undefined && partial !== undefined && !terminal && !multimodal && !verification && !request.tools?.length
        && partial.toolCalls.length === 0 && pendingCalls === 0
        && (partial.content.length > content.length || partial.reasoningContent.length > reasoning.length);
      if (partial && !pair) {
        await emitParsed({ parsed: partial });
        checkCancelled();
      }
      let staged = false;
      if (offered !== undefined && qwen4Window) {
        staged = qwen4Window.consume({ token, continuing: !terminal });
        if (!staged) {
          await qwen4Window.settle({ commit: true });
        }
      }
      if (terminal && discardDecodePair && pendingTicket !== 0n) {
        await discardDecodePair({ sampled: token });
        checkCancelled();
      }
      if (matchedStop || endOfGeneration) {
        const stop = output.getMatchedStop();
        finishReason = stop !== undefined && request.stop.includes(stop) ? 'stop_sequence' : 'stop';
        break;
      }
      if (!multimodal && generated + 1 === maximum) {
        // This answer needs no further logits. Leave its last sampled token
        // outside the decoded cache; a later prompt will evaluate it normally.
        // Do not advance nextPosition or publish an unevaluated cache prefix.
        measurements.counters.terminalDecodeDeferred = true;
        generated++;
        progress({ phase: 'generating', completed: generated, total: maximum });
        break;
      }
      if (pair && partial) {
        const parsed = partial;
        deliveryDecodeActive = deliveryDecode.mode === 'overlap';
        if (deliveryDecodeActive) {
          setStage({ value: 'generation-overlap' });
        }
        try {
          await deliveryDecode.run({ deliver: () => emitParsed({ parsed }), decode: () => decodeToken({ token }) });
        } finally {
          deliveryDecodeActive = false;
        }
      } else if (!staged) {
        await decodeToken({ token });
      }
      checkCancelled();
      // Sampled stop/EOG tokens are deliberately excluded until actually decoded.
      if (!staged) {
        if (!multimodal) {
          cache.tokens.push(token);
        }
        nextPosition++;
      }
      progress({ phase: 'generating', completed: generated + 1, total: maximum });
      checkCancelled();
      if (generationYield.shouldYield()) {
        setStage({ value: 'event-loop-yield' });
        // Keep a real task boundary so queued worker cancellation can run.
        // Native calls remain serialized, including during failed delivery.
        await new Promise<void>(resolve => setTimeout(resolve, 0));
        generationYield.yielded();
        checkCancelled();
        const window = qwen4Window;
        const release = onNativeIdle?.({
          beforeRelease: window?.pending ? () => window.settle({ commit: true }) : undefined,
        });
        if (release) {
          await release;
          checkCancelled();
        }
      }
    }
    checkCancelled();
    if (discardDecodePair && pendingTicket !== 0n) {
      await discardDecodePair({ sampled: 0 });
      checkCancelled();
    }
    let discardedPendingSuffix = false;
    if (verification) {
      // A sampled stop token can end the turn before the staged suffix is used.
      // Removing it leaves the previous logits rows stale. An identical
      // future prompt must evaluate before sampling again.
      discardedPendingSuffix = await verification.discard();
      checkCancelled();
    }
    output.finish({ text: renderer.finish() });
    setStage({ value: 'final-parse' });
    const parsed = parseOutput({ partial: finishReason !== 'stop' });
    await emitParsed({ parsed });
    checkCancelled();
    // Only a completed native turn confirms calls. JSON validity alone does not.
    switch (finishReason) {
    case 'stop':
      for (const [index, toolCall] of parsed.toolCalls.entries()) {
        await send({ event: { type: 'tool_call', index, toolCall } });
        checkCancelled();
      }
      break;
    case 'length': case 'stop_sequence': break;
    default: {
      const exhaustive: never = finishReason;
      throw new Error(`Unknown completion: ${exhaustive}`);
    }
    }
    flushPartial = undefined;
    sampleMemoryDiagnostics({ core, checkpoint: 'generation-complete' });
    logDiagnostic({ diagnostic: { event: 'generation-complete', tokens: generated, elapsedMs: performance.now() - started } });
    cache.validity = !multimodal && memory !== 0n && !discardedPendingSuffix ? 'valid' : 'invalid';
    outcome = 'completed';
    const generationMetrics = speedTracker.finish();
    // Report the existing inference counts once at completion. The display
    // never retokenizes input or requests work from the GPU.
    const contextUsage = {
      contextCapacityTokens: capacity,
      inputTokens: tokenCount,
      inputContextSlots,
      maximumOutputTokens: maximum,
      reusedInputTokens: reusedTokens,
      outputTokens: speedTracker.outputTokens,
      ...(multimodal === undefined ? {} : { mediaInputTokens: tokenCount - multimodal.textTokens.length }),
      ...(session.modelAllocation === undefined ? {} : { modelAllocation: session.modelAllocation }),
    };
    return { ...parsed, finishReason, contextUsage, ...(generationMetrics === undefined ? {} : { generationMetrics }) };
  } catch (error) {
    sampleMemoryDiagnostics({ core, checkpoint: 'generation-interrupted' });
    outcome = failureOutcome({ error });
    const failedStage = stage;
    recordFailure({ error, stage: failedStage });
    // Drain already accepted bytes before reporting a cooperative cancellation or failure.
    // Do not retry delivery after a consumer failure or replace the original error.
    try {
      await flushPartial?.();
    } catch (drainError) {
      logFailure({ stage: 'stream-emit', error: drainError });
    }
    cache.validity = 'invalid';
    discardCheckpoint();
    logFailure({ stage: failedStage, error });
    logDiagnostic({ diagnostic: { event: 'failed', stage: failedStage, tokens: generated } });
    throw error;
  } finally {
    setStage({ value: 'cleanup' });
    try {
      await cleanup();
    } finally {
      try {
        if ((pairContextFailed || rows?.contextFailed || qwen4Window?.contextFailed) && session.retireQwen4PairContext) {
          graphCounters = undefined;
          try {
            await session.retireQwen4PairContext();
          } catch (error) {
            logFailure({ stage: 'cleanup', error });
          }
        }
        if (graphCounters) {
          await graphCounters.capture({ point: 'after' });
        }
        sampleMemoryDiagnostics({ core, checkpoint: 'generation-cleaned' });
      } finally {
        const report = reportPerformance();
        if (report) {
          await report;
        }
      }
    }
    // The owning worker or a model/profile/file change releases the resident cache.
  }
}

export const TEST_ONLY = {
};
