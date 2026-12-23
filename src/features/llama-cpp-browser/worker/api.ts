import { isLiveCloseCommand, liveControlSchema, liveEventSchema, liveResultSchema } from '@/features/llama-cpp-browser/live-types';
import { liveRequestSchema } from './live-protocol';
import { createLiveSessionController } from './live-session';
import type { VisionDiagnostic } from '@/features/llama-cpp-browser/performance/vision-diagnostic-schema';
import { beginGpuMeasurement, observeGpuAllocationStage } from '@/features/llama-cpp-browser/runtime/webgpu-request-diagnostics';
import { createProgressQueue } from './progress-queue';
import { audioGenerationResultSchema, audioPreviewEventSchema } from '@/features/audio-generation/types';
import { generateAudio } from './audio-generation';
import { postWorkerNotification, workerTransfer } from '@/utils/worker-transport';
import { probeRuntimeProfiles } from '@/features/llama-cpp-browser/runtime/detect-profile';
import { profileCapabilitiesSchema } from '@/features/llama-cpp-browser/runtime/profile-capabilities';
import { verifyStorage } from '@/features/llama-cpp-browser/runtime/shared-storage-probe';
import { deletionPlanSchema } from '@/features/llama-cpp-browser/runtime/deletion-plan';
import { importModelDirectory } from '@/features/llama-cpp-browser/runtime/model-directory';
import { logDiagnostic, logFailure, subscribeDiagnostics, diagnosticSchema, type Diagnostic } from '@/features/llama-cpp-browser/debug-log';
import { captureNativeErrorContext } from '@/features/llama-cpp-browser/error-details';
import { z } from "zod";
import type { WorkerServerApi } from "@/utils/worker-transport";
import { errorCode, gpuProfilingProfile, progressSchema, modelDirectoryInputSchema, generationResultSchema, generationEventSchema, LlamaCppBrowserError, modelSchema, modelsSchema, type LocalModel, type Progress } from "@/features/llama-cpp-browser/types";
import { importStoredModel, listStoredModels, removeStoredModel, withModelReadLocks, withModelStoreLock } from "@/features/llama-cpp-browser/runtime/model-store";
import { withModelMutationLock } from '@/features/llama-cpp-browser/runtime/model-mutation-lock';
import { configureModelResidency, invalidateStoredModel, readNativeLoadedModels, readNativeModelMemory, readRuntimeMemory, releaseNativeLoadedModel, releaseSession, prepareSession, sampleCompletedMemoryMeasurement } from "./session";
import { generate } from "./generation";
import { releaseLoadedModelRequestSchema, runtimeControlNow, workerAudioCallSchema, workerPrepareCallSchema, workerGenerateCallSchema, workerResidencySchema, workerRuntimeModelIdsSchema, type LlamaCppWorkerApi, type WorkerLoadedModels, type WorkerPrepareInput } from "./types";
import { canReportModelId, type WorkerResolvedModel } from './model-transport-schema';
import { clearWorkerModelActivity } from './model-activity';
import { getWorkerLoadedModelsRevision } from './loaded-model-events';
import { getMemoryRuntimeId } from './memory-identity';
import type { IdleModelRelease } from './idle-model-release';

type ModelRead = { model: WorkerResolvedModel, signal: AbortSignal };

async function guarded<T>({ operation, read }: { operation: () => Promise<T>, read?: ModelRead }): Promise<T> {
  try {
    const report = async () => {
      const capture = captureNativeErrorContext();
      try {
        return await operation();
      } catch (error) {
        throw new LlamaCppBrowserError({ code: errorCode({ error }), cause: error, details: capture.describe({ error }) });
      } finally {
        capture.stop();
      }
    };
    return await (read ? withModelReadLocks({ ...read, operation: report }) : withModelStoreLock({ operation: report }));
  } catch (error) {
    logFailure({ stage: 'worker-operation', error });
    throw new LlamaCppBrowserError({ code: errorCode({ error }), cause: error });
  }
}

function eventQueue() {
  const pending = new Set<Promise<void>>();
  let failed: { error: unknown } | undefined;
  return {
    send({ operation }: { operation: () => void | Promise<void> }): void {
      if (failed) {
        return;
      }
      // Invoke the proxy immediately, even inside a synchronous native progress
      // callback. Deferring it through .then() would hide CPU loading progress
      // until the entire Wasm call has returned. Drain acknowledgements at RPC end.
      try {
        const event = Promise.resolve(operation()).then(() => {}, error => {
          logFailure({ stage: 'worker-callback', error });
          failed ??= { error };
        });
        pending.add(event);
        void event.then(() => pending.delete(event));
      } catch (error) {
        logFailure({ stage: 'worker-callback', error });
        failed ??= { error };
      }
    },
    async finish(): Promise<void> {
      await Promise.all(pending);
      if (failed) {
        throw new LlamaCppBrowserError({ code: "worker-failed", cause: failed.error });
      }
    },
  };
}

export function createWorkerApi({ coordinatedReads: useCoordinatedReads, idleModelRelease, postMeasurementDiagnostic }: {
  coordinatedReads?: true,
  idleModelRelease?: IdleModelRelease,
  postMeasurementDiagnostic?: ({ generationId, diagnostic }: { generationId: number, diagnostic: Diagnostic }) => void,
} = {}): WorkerServerApi<LlamaCppWorkerApi> {
  const live = createLiveSessionController();
  let coordinatedReads = useCoordinatedReads === true;
  let liveModel: WorkerResolvedModel | undefined;
  function readModel({ model, signal }: { model: WorkerResolvedModel | undefined, signal: AbortSignal }): ModelRead | undefined {
    return coordinatedReads && model ? { model, signal } : undefined;
  }
  let modelGraphs: typeof import('@/features/llama-cpp-browser/model-graph/worker-router') | undefined;
  let memoryRevision = 0;
  let sampledMemory: { inventoryRevision: number, runtime: ReturnType<typeof readRuntimeMemory>, allocations: ReturnType<typeof readNativeModelMemory> } | undefined;
  function loadedModelsForScope({ sourceScopeId }: { sourceScopeId: string | undefined }): WorkerLoadedModels {
    const scope = z.string().min(1).max(256).optional().parse(sourceScopeId);
    const native = readNativeLoadedModels({ sourceScopeId: scope });
    const graph = modelGraphs?.readRegisteredGraphModel({ sourceScopeId: scope });
    const ids = new Set(native.modelIds);
    if (graph?.modelId !== undefined) {
      ids.add(graph.modelId);
    }
    const modelIds = workerRuntimeModelIdsSchema.safeParse([...ids]);
    const modelAllocations = native.modelAllocations ?? [];
    if (scope !== undefined && graph?.modelId !== undefined && graph.modelAllocation) {
      modelAllocations.push({ resourceId: graph.modelId, ...graph.modelAllocation });
    }
    return {
      loadedModelCount: native.loadedModelCount + (graph === undefined ? 0 : 1),
      modelIds: modelIds.success ? modelIds.data : undefined,
      ...(modelIds.success && modelAllocations.length > 0 && modelAllocations.length <= 512 && { modelAllocations }),
    };
  }
  const graphRouter = async ({ request }: { request: WorkerPrepareInput }) => {
    if (request.modelGraphRegistrations?.length && !modelGraphs) {
      modelGraphs = await import('@/features/llama-cpp-browser/model-graph/worker-router');
    }
    return modelGraphs;
  };
  const idleReleaseHandlers: Pick<Parameters<IdleModelRelease['run']>[0], 'release' | 'recover'> = {
    async release({ target }) {
      if (modelGraphs?.readRegisteredGraphModel({ sourceScopeId: target.sourceScopeId })?.modelId === target.modelId) {
        return 'after-generation';
      }
      sampledMemory = undefined;
      return await releaseNativeLoadedModel({ ...target, deferFailureCleanup: true }) ? 'released' : 'idle';
    },
    recover: () => releaseSession({ releaseRuntime: true }),
  };
  const prepareRoutedSession = async ({ request, signal, onProgress }: { request: Parameters<typeof prepareSession>[0]['request'], signal: Parameters<typeof prepareSession>[0]['signal'], onProgress: Parameters<typeof prepareSession>[0]['onProgress'] }) => {
    const router = await graphRouter({ request });
    if (await router?.prepare({ request, signal, onProgress, purpose: 'text' })) {
      return;
    }
    if (idleModelRelease && request.resolvedModel && !request.measurement) {
      return idleModelRelease.run({
        model: request.resolvedModel,
        signal,
        generate: ({ boundary }) => prepareSession({ request: { ...request, onNativeIdle: boundary }, signal, onProgress }),
        ...idleReleaseHandlers,
      });
    }
    return prepareSession({ request, signal, onProgress });
  };
  const generateRouted = async ({ request, signal, onEvent, onProgress, onSummary }: { request: Parameters<typeof generate>[0]['request'], signal: Parameters<typeof generate>[0]['signal'], onEvent: Parameters<typeof generate>[0]['onEvent'], onProgress: Parameters<typeof generate>[0]['onProgress'], onSummary: Parameters<typeof generate>[0]['onSummary'] }) => {
    const router = await graphRouter({ request });
    const native = () => {
      const input = {
        request,
        signal,
        onEvent,
        onProgress,
        onSummary: ({ diagnostic }: { diagnostic: Diagnostic }) => {
          const modelExecution = diagnostic.performance?.modelExecution ?? diagnostic.modelExecution ?? { kind: 'nativeArchitecture' } as const;
          onSummary?.({ diagnostic: { ...diagnostic, modelExecution, ...(diagnostic.performance ? { performance: { ...diagnostic.performance, modelExecution } } : {}) } });
        },
      };
      if (!idleModelRelease || request.measurement) {
        return generate(input);
      }
      return idleModelRelease.run({
        model: request.resolvedModel,
        signal,
        generate: ({ boundary }) => generate({ ...input, onNativeIdle: boundary }),
        ...idleReleaseHandlers,
      });
    };
    return router ? router.generateWithRegisteredGraph({ request, signal, onEvent, onProgress, onSummary, native }) : native();
  };

  let active: { generationId: number, controller: AbortController, finishAudio?: () => void, previewAudio?: ({ requestVersion }: { requestVersion: number }) => void } | undefined;
  let releasingLoadedModel = false;
  const isBusy = (): boolean => active !== undefined || releasingLoadedModel || live.ownsSession();
  async function releaseEmptyRuntime(): Promise<void> {
    // Count every owner, including private models hidden from this port.
    // Never do this inside a native idle boundary: a new slot can still be
    // under construction and using the same device.
    if (live.ownsSession() || loadedModelsForScope({ sourceScopeId: undefined }).loadedModelCount !== 0) {
      return;
    }
    sampledMemory = undefined;
    await releaseSession({ releaseRuntime: true });
  }

  async function finishInference({ signal }: { signal: AbortSignal }): Promise<void> {
    try {
      if (signal.aborted) {
        // A cancelled load may leave an initialized, empty backend. During
        // generation the prepared model remains resident and reusable.
        await releaseEmptyRuntime();
      }
    } finally {
      active = undefined;
    }
  }

  // Single-file and folder imports must share this lifetime: cancellation is
  // acknowledged only after the importer has closed its streams and rolled back.
  async function importWithCancellation({ generationId, report, operation }: {
    generationId: number,
    report: ({ progress }: { progress: Progress }) => void | Promise<void>,
    operation: ({ signal, onProgress }: { signal: AbortSignal, onProgress: ({ progress }: { progress: Progress }) => void }) => Promise<LocalModel>,
  }): Promise<LocalModel> {
    if (isBusy()) {
      throw new LlamaCppBrowserError({ code: 'busy' });
    }
    const controller = new AbortController();
    sampledMemory = undefined;
    active = { generationId, controller };
    const events = eventQueue();
    try {
      return await guarded({
        operation: async () => modelSchema.parse(await operation({
          signal: controller.signal,
          onProgress: ({ progress }) => {
            events.send({
              operation: () => {
                if (!controller.signal.aborted) {
                  return report({ progress });
                }
              },
            });
          },
        })),
      });
    } finally {
      try {
        await events.finish();
      } finally {
        active = undefined;
      }
    }
  }
  return {
    async configureResidency({ mode, fileAccess }) {
      if (isBusy()) {
        throw new LlamaCppBrowserError({ code: 'busy' });
      }
      configureModelResidency(workerResidencySchema.parse({ mode, fileAccess }));
      coordinatedReads = fileAccess === 'snapshot-opfs';
    },
    // eslint-disable-next-line local-rules-named-args/require-named-args -- Direct Comlink boundary with top-level event proxies.
    async live(call, onEvent, onProgress) {
      const { request, generationId } = z.object({ request: liveRequestSchema, generationId: z.number().int().positive().max(Number.MAX_SAFE_INTEGER) }).strict().parse(call);
      if (active || releasingLoadedModel) {
        throw new LlamaCppBrowserError({ code: 'busy' });
      }
      const controller = new AbortController();
      sampledMemory = undefined;
      active = { generationId, controller };
      const events = eventQueue();
      const model = (() => {
        switch (request.type) {
        case 'open': return request.prepare.resolvedModel;
        case 'command': return liveModel;
        default: {
          const exhaustive: never = request;
          throw new Error(String(exhaustive));
        }
        }
      })();
      let opened = false;
      let responseReady = false;
      try {
        const nativeResult = await guarded({
          read: readModel({ model: request.type === 'command' && isLiveCloseCommand({ command: request.command }) ? undefined : model, signal: controller.signal }),
          operation: async () => {
            switch (request.type) {
            case 'open': {
              const router = await graphRouter({ request: request.prepare });
              await router?.prepare({ request: request.prepare, signal: controller.signal, onProgress: ({ progress }) => events.send({ operation: () => onProgress(progress) }), purpose: 'live' });
              break;
            }
            case 'command': break;
            default: {
              const exhaustive: never = request;
              throw new Error(String(exhaustive));
            }
            }
            return live.execute({
              request,
              signal: controller.signal,
              onProgress: ({ progress }) => events.send({ operation: () => onProgress(progressSchema.parse(progress)) }),
              onEvent: async ({ event }) => {
                const accepted = liveEventSchema.parse(event);
                switch (accepted.type) {
                case 'audio': await onEvent(workerTransfer({ value: accepted, transferables: [accepted.pcm.buffer as ArrayBuffer] }));
                  break;
                case 'text': await onEvent(workerTransfer({ value: accepted, transferables: [] }));
                  break;
                default: {
                  const exhaustive: never = accepted;
                  throw new Error(String(exhaustive));
                }
                }
              },
            });
          },
        });
        opened = request.type === 'open' && nativeResult.type === 'opened';
        const result = liveResultSchema.parse(nativeResult);
        liveModel = live.ownsSession() ? model : undefined;
        responseReady = true;
        return result;
      } finally {
        clearWorkerModelActivity();
        try {
          let acknowledged = false;
          try {
            await events.finish();
            acknowledged = true;
          } finally {
            // No client owns a newly opened session if its open response could
            // not be delivered. Finish closing it before releasing this slot.
            if (opened && (!responseReady || !acknowledged)) {
              await live.execute({
                request: { type: 'command', sessionId: request.sessionId, command: { type: 'close' } },
                signal: undefined,
                onEvent: async () => {},
                onProgress: () => {},
              }).catch(error => {
                throw new LlamaCppBrowserError({ code: 'runtime-error', cause: error });
              });
            }
          }
        } finally {
          if (!live.ownsSession()) {
            liveModel = undefined;
          }
          await finishInference({ signal: controller.signal });
        }
      }
    },
    async interruptLive({ sessionId, turnId }) {
      live.interrupt(liveControlSchema.parse({ sessionId, turnId }));
    },
    // eslint-disable-next-line local-rules-named-args/require-named-args -- Direct Comlink method with a top-level progress proxy.
    async prepareVision(request, onProgress) {
      const { generationId, ...accepted } = workerPrepareCallSchema.parse(request);
      if (isBusy()) {
        throw new LlamaCppBrowserError({ code: 'busy' });
      }
      const controller = new AbortController();
      sampledMemory = undefined;
      active = { generationId, controller };
      const events = eventQueue();
      try {
        return await guarded({
          read: readModel({ model: accepted.resolvedModel, signal: controller.signal }),
          operation: async () => {
            const router = await graphRouter({ request: accepted });
            await router?.prepare({ request: accepted, signal: controller.signal, onProgress: ({ progress }) => events.send({ operation: () => onProgress(progress) }), purpose: 'vision' });
            const { prepareVisionMeasurement } = await import('./vision-admission');
            return prepareVisionMeasurement({
              request: accepted,
              signal: controller.signal,
              now: () => performance.now(),
              onProgress: ({ progress }) => {
                events.send({ operation: () => onProgress(progress) });
              },
            });
          },
        });
      } finally {
        clearWorkerModelActivity();
        try {
          await events.finish();
        } finally {
          await finishInference({ signal: controller.signal });
        }
      }
    },
    // eslint-disable-next-line local-rules-named-args/require-named-args -- Direct Comlink server signature with a top-level callback.
    async prepareModel(request, onProgress) {
      const { generationId, ...accepted } = workerPrepareCallSchema.parse(request);
      if (isBusy()) {
        throw new LlamaCppBrowserError({ code: 'busy' });
      }
      const controller = new AbortController();
      sampledMemory = undefined;
      active = { generationId, controller };
      const events = eventQueue();
      try {
        await guarded({
          read: readModel({ model: accepted.resolvedModel, signal: controller.signal }),
          operation: async () => {
            await prepareRoutedSession({
              request: accepted,
              signal: controller.signal,
              onProgress: ({ progress }) => {
                events.send({
                  operation: () => {
                    if (!controller.signal.aborted) {
                      return onProgress(progress);
                    }
                  },
                });
              },
            });
          },
        });
      } finally {
        clearWorkerModelActivity();
        try {
          await events.finish();
        } finally {
          await finishInference({ signal: controller.signal });
        }
      }
    },
    // eslint-disable-next-line local-rules-named-args/require-named-args -- Direct Comlink server signature with top-level proxy callbacks.
    async generateAudio(request, onProgress, onDiagnostic, onPreview) {
      const { generationId, ...accepted } = workerAudioCallSchema.parse(request);
      if (isBusy()) {
        throw new LlamaCppBrowserError({ code: 'busy' });
      }
      const controller = new AbortController();
      let finishRequested = false;
      let previewVersion = 0;
      sampledMemory = undefined;
      active = {
        generationId,
        controller,
        finishAudio: () => {
          finishRequested = true;
        },
        previewAudio: ({ requestVersion }) => {
          if (onPreview && !finishRequested && !controller.signal.aborted) {
            previewVersion = Math.max(previewVersion, requestVersion);
          }
        },
      };
      const events = eventQueue();
      const unsubscribe = subscribeDiagnostics({
        debug: accepted.debug,
        listener: ({ diagnostic }) => {
          if (!controller.signal.aborted) {
            return Promise.resolve(onDiagnostic({ diagnostic }));
          }
          return undefined;
        },
      });
      try {
        const result = audioGenerationResultSchema.parse(await guarded({
          read: readModel({ model: accepted.resolvedModel, signal: controller.signal }),
          operation: async () => {
            const router = await graphRouter({ request: accepted });
            await router?.prepare({ request: accepted, signal: controller.signal, onProgress: ({ progress }) => events.send({ operation: () => onProgress(progress) }), purpose: 'audio' });
            return generateAudio({
              request: accepted,
              cancellationSignal: controller.signal,
              shouldComplete: () => finishRequested,
              preview: onPreview ? {
                requestedVersion: () => previewVersion,
                onPreview: async ({ event }) => {
                  if (controller.signal.aborted) {
                    return;
                  }
                  const acceptedEvent = audioPreviewEventSchema.parse(event);
                  // Acknowledge each user-requested copy before continuing. Do not
                  // build an unbounded event queue of large audio buffers.
                  await onPreview(workerTransfer({ value: acceptedEvent, transferables: [acceptedEvent.result.wav.buffer as ArrayBuffer] }));
                },
              } : undefined,
              onProgress: ({ progress }) => {
                events.send({
                  operation: () => {
                    if (!controller.signal.aborted) {
                      return onProgress(progress);
                    }
                  },
                });
              },
            });
          },
        }));
        // Native memory was already copied and released. Transfer the owned bytes,
        // rather than cloning a second full waveform across the worker boundary.
        return workerTransfer({ value: result, transferables: [result.wav.buffer as ArrayBuffer] });
      } finally {
        clearWorkerModelActivity();
        unsubscribe();
        try {
          await events.finish();
        } finally {
          await finishInference({ signal: controller.signal });
        }
      }
    },
    verifyStorage,
    async probeProfiles() {
      if (isBusy()) {
        throw new LlamaCppBrowserError({ code: 'busy' });
      }
      return profileCapabilitiesSchema.parse(await probeRuntimeProfiles());
    },
    async readLoadedModels({ sourceScopeId }) {
      return loadedModelsForScope({ sourceScopeId });
    },
    async inspectRuntimeMemory({ sourceScopeId }) {
      if (isBusy()) {
        return undefined;
      }
      const models = loadedModelsForScope({ sourceScopeId });
      const inventoryRevision = getWorkerLoadedModelsRevision();
      // Every connected tab may ask after the same idle transition. Read the
      // native metadata once, then project through each caller's visibility.
      if (sampledMemory === undefined || sampledMemory.inventoryRevision !== inventoryRevision) {
        // Read the Wasm heap before native inspection can allocate scratch space.
        const runtime = readRuntimeMemory();
        const graph = modelGraphs?.readRegisteredGraphMemory();
        const allocations = readNativeModelMemory();
        sampledMemory = { inventoryRevision, runtime, allocations: graph === undefined ? allocations : [...allocations, graph] };
        memoryRevision++;
      }
      const visible = new Set(models.modelIds);
      return {
        ...sampledMemory.runtime,
        ...models,
        memory: {
          runtimeId: getMemoryRuntimeId(),
          revision: memoryRevision,
          allocations: sampledMemory.allocations.filter(({ resourceId, files }) => visible.has(resourceId) && canReportModelId({ files, sourceScopeId }))
            .map(({ allocationId, resourceId, webGpu, cpuBytes }) => ({ allocationId, resourceId, webGpu, ...(cpuBytes === undefined ? {} : { cpuBytes }) })),
        },
      };
    },
    async releaseLoadedModel({ modelId, sourceScopeId, expiresAt }) {
      const target = releaseLoadedModelRequestSchema.parse({ modelId, sourceScopeId, expiresAt });
      if (active && idleModelRelease && !useCoordinatedReads) {
        const result = await idleModelRelease.enqueue({ ...target, sourceScopeId: target.sourceScopeId, signal: active.controller.signal });
        return !result || result === 'after-generation' ? 'busy' : result;
      }
      if (isBusy() || target.expiresAt <= runtimeControlNow()) {
        return 'busy';
      }
      releasingLoadedModel = true;
      sampledMemory = undefined;
      try {
        const graph = modelGraphs?.readRegisteredGraphModel({ sourceScopeId: target.sourceScopeId });
        const releaseGraph = graph?.modelId === target.modelId;
        if (releaseGraph) {
          await modelGraphs?.releaseRegisteredGraph();
        }
        const releasedNative = await releaseNativeLoadedModel({ modelId: target.modelId, sourceScopeId: target.sourceScopeId });
        if (!releaseGraph && !releasedNative) {
          return 'idle';
        }
        await releaseEmptyRuntime();
        return 'released';
      } finally {
        releasingLoadedModel = false;
      }
    },
    async release() {
      if (isBusy()) {
        throw new LlamaCppBrowserError({ code: 'busy' });
      }
      // A failing graph destructor must not keep the shared runtime alive.
      // Preserve the first cleanup error while attempting both owners.
      sampledMemory = undefined;
      releasingLoadedModel = true;
      try {
        let failure: unknown;
        try {
          await modelGraphs?.releaseRegisteredGraph();
        } catch (error) {
          failure = error;
        }
        try {
          await releaseSession({ releaseRuntime: true });
        } catch (error) {
          failure ??= error;
        }
        if (failure !== undefined) {
          throw failure;
        }
      } finally {
        releasingLoadedModel = false;
      }
    },
    listModelEntries: () => guarded({ operation: async () => modelsSchema.parse(await listStoredModels()) }),
    // eslint-disable-next-line local-rules-named-args/require-named-args -- Direct Comlink server signature, callback is a top-level argument.
    importModel: async (request, onProgress) => {
      const { file, generationId } = z.object({ file: z.instanceof(File), generationId: z.number().int().positive().max(Number.MAX_SAFE_INTEGER) }).strict().parse(request);
      return importWithCancellation({ generationId, report: ({ progress }) => onProgress(progress), operation: ({ signal, onProgress }) => importStoredModel({ file, signal, onProgress }) });
    },
    // eslint-disable-next-line local-rules-named-args/require-named-args -- Direct Comlink server signature with a top-level callback.
    importDirectory: async (request, onProgress) => {
      const { directory, generationId } = z.object({ directory: modelDirectoryInputSchema, generationId: z.number().int().positive().max(Number.MAX_SAFE_INTEGER) }).strict().parse(request);
      return importWithCancellation({ generationId, report: ({ progress }) => onProgress(progress), operation: ({ signal, onProgress }) => importModelDirectory({ directory, signal, onProgress }) });
    },
    // eslint-disable-next-line local-rules-named-args/require-named-args -- Direct Comlink server signature, validate the wire object before use.
    removeModel: (request) => guarded({
      operation: () => withModelMutationLock({
        operation: async () => {
          if (isBusy()) {
            throw new LlamaCppBrowserError({ code: 'busy' });
          }
          sampledMemory = undefined;
          releasingLoadedModel = true;
          try {
            await modelGraphs?.releaseRegisteredGraph();
            const { plan } = z.object({ plan: deletionPlanSchema }).strict().parse(request);
            switch (plan.target.kind) {
            case 'model': await invalidateStoredModel({ modelId: plan.target.modelId });
              break;
            case 'repository': await releaseSession({ releaseRuntime: false });
              break;
            default: {
              const exhaustive: never = plan.target;
              throw new Error(String(exhaustive));
            }
            }
            return await removeStoredModel({ plan });
          } finally {
            releasingLoadedModel = false;
          }
        },
      }),
    }),
    // Like cancellation, this control must bypass the lock held by synthesis.
    // Only its owning audio request is affected, never a chat or import.
    async finishAudioGeneration({ generationId }) {
      const id = z.number().int().positive().max(Number.MAX_SAFE_INTEGER).parse(generationId);
      if (active?.generationId === id) {
        active.finishAudio?.();
      }
    },
    // eslint-disable-next-line local-rules-named-args/require-named-args -- Validate the complete untrusted Comlink request, including extra fields.
    async requestAudioPreview(request) {
      const { generationId, requestVersion } = z.object({
        generationId: z.number().int().positive().max(Number.MAX_SAFE_INTEGER),
        requestVersion: z.number().int().positive().max(Number.MAX_SAFE_INTEGER),
      }).strict().parse(request);
      if (active?.generationId === generationId) {
        active.previewAudio?.({ requestVersion });
      }
    },
    // Cancellation intentionally bypasses the store lock held by generation or imports.
    async cancelGeneration({ generationId }) {
      const id = z.number().int().positive().max(Number.MAX_SAFE_INTEGER).parse(generationId);
      if (active?.generationId === id) {
        active.controller.abort();
      }
    },
    // eslint-disable-next-line local-rules-named-args/require-named-args -- Direct Comlink server signature, callbacks are top-level arguments.
    async generate(request, onEvent, onProgress, onDiagnostic, onSummary) {
      const { generationId, ...accepted } = workerGenerateCallSchema.parse(request);
      let summary: Diagnostic | undefined;
      let modelReadAttempts: NonNullable<Diagnostic['fileReads']>[] | undefined;
      const measuredAt = accepted.measurement ? performance.now() : undefined;
      const preparationEvents: NonNullable<NonNullable<Diagnostic['performance']>['preparationEvents']> = [];
      let vision: ReturnType<typeof import('./vision-measurement')['createVisionMeasurement']> | undefined;
      if (isBusy()) {
        throw new LlamaCppBrowserError({ code: "busy" });
      }
      const controller = new AbortController();
      sampledMemory = undefined;
      active = { generationId, controller };
      const events = eventQueue();
      const progressQueue = createProgressQueue({ signal: controller.signal, deliver: ({ progress }) => onProgress(progress) });
      const observeAllocations = accepted.options.profile === gpuProfilingProfile;
      const stopGpuMeasurement = accepted.measurement ? beginGpuMeasurement({ now: () => performance.now(), ...(observeAllocations && { observeAllocations: true as const }) }) : undefined;
      const unsubscribe = subscribeDiagnostics({
        debug: accepted.debug ?? 'off',
        listener: ({ diagnostic }) => {
          if (measuredAt !== undefined) {
            if (observeAllocations) {
              observeGpuAllocationStage({ diagnostic });
            }
            if (diagnostic.event === 'file-read-performance' && diagnostic.fileReads?.target === 'model') {
              (modelReadAttempts ??= []).push(diagnostic.fileReads);
            }
            if (preparationEvents.length < 64) {
              switch (diagnostic.event) {
              case 'runtime-ready': case 'load-start': case 'load-complete': case 'model-reused':
              case 'context-start': case 'context-retry': case 'context-ready':
                preparationEvents.push({
                  event: diagnostic.event,
                  observedMs: Math.max(0, performance.now() - measuredAt),
                  elapsedMs: diagnostic.elapsedMs,
                  contextTokens: diagnostic.contextTokens,
                  batchTokens: diagnostic.batchTokens,
                  reason: diagnostic.reason,
                });
                break;
              default: break;
              }
            }
          }
          // Post measured settings on the RPC's own Worker endpoint. Its ordered
          // delivery preserves observations before success/failure closes the
          // request, without waiting for a separate proxy callback acknowledgement.
          const measuredContext = accepted.measurement !== undefined && (diagnostic.event === 'context-start' || diagnostic.event === 'context-retry' || diagnostic.event === 'context-ready');
          const measuredSetting = accepted.measurement !== undefined && diagnostic.event === 'native-info'
            && (diagnostic.nativeMetric !== undefined || diagnostic.nativeFlashAttention !== undefined || diagnostic.loadedModelDescriptor !== undefined
              || (accepted.measurement.swaCacheMode !== undefined && diagnostic.slidingWindowTokens !== undefined));
          if (measuredContext || measuredSetting || (accepted.measurement !== undefined && diagnostic.modelExecution !== undefined)) {
            if (postMeasurementDiagnostic) {
              postMeasurementDiagnostic({ generationId, diagnostic });
            } else {
              postWorkerNotification({ endpoint: undefined, schema: diagnosticSchema, value: diagnostic });
            }
          }
          // Existing operational diagnostics keep their separate callback contract.
          if (onDiagnostic && (diagnostic.event === 'operation-start' || diagnostic.event === 'operation-complete' || diagnostic.event === 'native-error' || diagnostic.event === 'native-node-start' || diagnostic.event === 'native-node-complete' || (diagnostic.event === 'native-info' && diagnostic.nativeOperation !== undefined) || diagnostic.modelExecution !== undefined)) {
            return Promise.resolve(onDiagnostic({ diagnostic }));
          }
          return undefined;
        },
      });
      try {
        const imageObservation = accepted.measurement?.observation;
        switch (imageObservation) {
        case 'vision': {
          const { createVisionMeasurement } = await import('./vision-measurement');
          controller.signal.throwIfAborted();
          vision = createVisionMeasurement({ directory: accepted.resolvedModel.directory, now: () => performance.now() });
          break;
        }
        case 'placement': case undefined: break;
        default: {
          const exhaustive: never = imageObservation;
          throw new Error(String(exhaustive));
        }
        }
        const result = await guarded({
          read: readModel({ model: accepted.resolvedModel, signal: controller.signal }),
          operation: () => generateRouted({
            request: accepted,
            signal: controller.signal,
            onSummary: ({ diagnostic }) => {
              summary = diagnostic;
            },
            onEvent: async ({ event }) => {
              // Already accepted content is drained on Stop; consumer abandonment rejects the ACK.
              const acceptedEvent = generationEventSchema.parse(event);
              try {
                await onEvent({ event: acceptedEvent });
              } catch (error) {
                throw new LlamaCppBrowserError({ code: 'worker-failed', cause: error });
              }
            },
            onProgress: ({ progress }) => {
              const acceptedProgress = progressSchema.parse(progress);
              switch (acceptedProgress.phase) {
              case 'prefill': case 'generating':
                progressQueue.send({ progress: { ...acceptedProgress, phase: acceptedProgress.phase } });
                break;
              case 'importing': case 'initializing': case 'loading': case 'decoding-audio':
                // A new phase can also arrive outside the numeric queue.
                // A late prefill acknowledgement must not replay stale
                // progress over deferred lookahead preparation.
                progressQueue.discardPending();
                events.send({
                  operation: () => {
                    if (!controller.signal.aborted) {
                      return onProgress(acceptedProgress);
                    }
                  },
                });
                break;
              default: {
                const exhaustive: never = acceptedProgress;
                throw new Error(String(exhaustive));
              }
              }
            },
          }),
        });
        return generationResultSchema.parse(result);
      } finally {
        clearWorkerModelActivity();
        unsubscribe();
        if (stopGpuMeasurement) {
          if (observeAllocations) {
            sampleCompletedMemoryMeasurement();
          }
          stopGpuMeasurement();
        }
        let visionSummary: VisionDiagnostic | undefined;
        if (vision && summary?.performance?.visionStorage) {
          vision.recordStorage({ value: summary.performance.visionStorage });
        }
        try {
          visionSummary = vision?.finish({ outcome: summary?.performance?.outcome ?? (controller.signal.aborted ? 'aborted' : 'failed') });
        } catch {
          // This module is already loaded by the image collector. Keep the native outcome.
          const { unavailableVisionDiagnostic } = await import('@/features/llama-cpp-browser/performance/vision-diagnostic-schema');
          visionSummary = unavailableVisionDiagnostic({ outcome: summary?.performance?.outcome ?? (controller.signal.aborted ? 'aborted' : 'failed') });
        }
        if (summary && onSummary && accepted.measurement) {
          const modelReads = modelReadAttempts?.at(-1);
          const repeatedModelReads = modelReadAttempts && modelReadAttempts.length > 1 ? modelReadAttempts : undefined;
          const value: Diagnostic = {
            ...summary,
            performance: summary.performance ? {
              ...summary.performance,
              preparationEvents,
              modelReads,
              ...(repeatedModelReads ? { modelReadAttempts: repeatedModelReads } : {}),
              ...(visionSummary ? { vision: visionSummary } : {}),
            } : undefined,
          };
          events.send({ operation: () => onSummary({ diagnostic: diagnosticSchema.parse(value) }) });
        }
        // Finish proxy callbacks before resolving RPC; otherwise an old progress
        // callback could overwrite the next request or the service's idle state.
        try {
          await events.finish();
        } finally {
          try {
            await progressQueue.finish();
          } finally {
            await finishInference({ signal: controller.signal });
            switch (accepted.debug) {
            case 'on':
              try {
                logDiagnostic({ diagnostic: { event: 'generation-progress', progressDelivery: { ...progressQueue.counters } } });
              } catch { /* A diagnostic must not replace a result or callback failure. */ }
              break;
            case 'off': case undefined: break;
            default: {
              const exhaustive: never = accepted.debug;
              void exhaustive;
            }
            }
          }
        }
      }
    },
  };
}

export const TEST_ONLY = {
};
