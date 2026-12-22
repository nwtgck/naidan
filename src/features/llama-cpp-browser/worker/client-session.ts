import { readModelGraphRequestSettings } from '@/features/llama-cpp-browser/model-graph/request-settings';
import { createModelTransport } from './model-transport';
import type { WorkerResolvedModel } from './model-transport-schema';
import { FILE_SYSTEM_HANDLE_CLONING_REQUIRES_SUCCESSFUL_RUNTIME_FEATURE_DETECTION } from '@/utils/worker-transport-capabilities';
import { liveControlSchema, liveEventSchema, liveResultSchema, type LiveRequest, type LiveResult } from '@/features/llama-cpp-browser/live-types';
import { liveRequestSchema } from './live-protocol';
import { observeMeasurementMemory } from './memory-observation';
import { observeWorkerMemory } from '@/features/llama-cpp-browser/memory-diagnostics-store';
import { audioGenerationResultSchema, audioPreviewEventSchema, type AudioPreviewEvent } from '@/features/audio-generation/types';
import { profileCapabilitiesSchema } from '@/features/llama-cpp-browser/runtime/profile-capabilities';
import { deletionPlanSchema, deletionResultSchema } from '@/features/llama-cpp-browser/runtime/deletion-plan';
import { classifyFailure, diagnosticSchema, dispatchLimitDetails, logDiagnostic, logFailure, type Diagnostic } from '@/features/llama-cpp-browser/debug-log';
import { errorDetails } from '@/features/llama-cpp-browser/error-details';
import { prepareWorkerCapability, subscribeWorkerNotifications, workerProxy, type WorkerRemote } from '@/utils/worker-transport';
import { errorCode, generationEventSchema, generationResultSchema, LlamaCppBrowserError, RuntimeControlTimeoutError, modelSchema, modelsSchema, progressSchema, type LocalModel, type Progress } from '@/features/llama-cpp-browser/types';
import { modelReleaseAdmissionMs, releaseLoadedModelResultSchema, runtimeControlNow, workerAudioCallSchema, workerPrepareCallSchema, workerGenerateCallSchema, workerModelResourceNoticeSchema, workerRuntimeMemorySchema, type PortableLiveCall, type LlamaCppWorkerApi, type LlamaCppWorkerClient, type WorkerLoadedModels, type WorkerModelActivity } from './types';

export async function waitForRuntimeControl<T>({ result }: { result: Promise<T> }): Promise<T> {
  const timeout = Promise.withResolvers<never>();
  const timer = setTimeout(() => timeout.reject(new RuntimeControlTimeoutError()), 10000);
  try {
    return await Promise.race([result, timeout.promise]);
  } finally {
    clearTimeout(timer);
  }
}

// Both transports share cancellation, validation and callback lifetime rules.
export function createLlamaCppWorkerSessionClient({ worker, remote, disposeTransport, getAssetBaseURL, transportSignal, connectionId, ready, residency, onMeasuredModelDispatch }: {
  worker: Worker | MessagePort,
  remote: WorkerRemote<LlamaCppWorkerApi>,
  disposeTransport: ({ active }: { active: boolean }) => void | Promise<void>,
  getAssetBaseURL: () => string | undefined,
  transportSignal?: AbortSignal,
  connectionId?: string,
  ready?: Promise<void>,
  residency?: 'single' | 'multiple',
  onMeasuredModelDispatch?: () => void,
}): LlamaCppWorkerClient {
  const stopObservingMemory = observeWorkerMemory({ worker });
  let loadedModels: WorkerLoadedModels = { loadedModelCount: 0, modelIds: [] };
  let modelActivity: WorkerModelActivity = { loadingModelIds: [], runningModelIds: [] };
  const modelResourceListeners = new Set<() => void>();
  const stopObservingModels = transportSignal === undefined ? subscribeWorkerNotifications({
    endpoint: worker,
    schema: workerModelResourceNoticeSchema,
    listener: ({ value }) => {
      switch (value.kind) {
      case 'naidan-llama-cpp-loaded-models': loadedModels = value.models;
        break;
      case 'naidan-llama-cpp-model-activity': modelActivity = value.activity;
        break;
      default: {
        const exhaustive: never = value;
        throw new Error(String(exhaustive));
      }
      }
      for (const listener of modelResourceListeners) {
        listener();
      }
    },
  }) : undefined;
  const modelTransport = createModelTransport({ multiple: residency === 'multiple', shareAcrossTabs: transportSignal !== undefined, sourceScopeId: connectionId });
  let disposed = false;
  const disposeListeners = new Set<() => void>();
  let lastOperation: Diagnostic | undefined;
  let lastNativeFailure: Diagnostic | undefined;
  const pendingOperations = new Map<Diagnostic['stage'], { diagnostic: Diagnostic, started: number }>();
  let debugEnabled = false;
  let waitingTimer: ReturnType<typeof setTimeout> | undefined;
  const stopWaiting = (): void => {
    if (waitingTimer !== undefined) {
      clearTimeout(waitingTimer);
    }
    waitingTimer = undefined;
  };
  const waitForOperation = ({ diagnostic, started }: { diagnostic: Diagnostic, started: number }): void => {
    if (!debugEnabled) {
      return;
    }
    const report = (): void => {
      if (disposed) {
        return;
      }
      logDiagnostic({ diagnostic: { ...diagnostic, ...lastOperation, stage: diagnostic.stage, event: 'operation-waiting', lastStage: lastOperation?.stage, lastEvent: lastOperation?.event, elapsedMs: performance.now() - started } });
      waitingTimer = setTimeout(report, 30000);
    };
    waitingTimer = setTimeout(report, 15000);
  };
  const recordOperation = ({ diagnostic }: { diagnostic: Diagnostic & { event: 'operation-start' | 'operation-complete' } }): void => {
    stopWaiting();
    lastOperation = diagnostic;
    switch (diagnostic.event) {
    case 'operation-complete': {
      pendingOperations.delete(diagnostic.stage);
      // A native completion can leave its enclosing helper still running.
      const pending = Array.from(pendingOperations.values()).at(-1);
      if (pending) {
        waitForOperation(pending);
      }
      return;
    }
    case 'operation-start': {
      const operation = { diagnostic, started: performance.now() };
      pendingOperations.set(diagnostic.stage, operation);
      waitForOperation(operation);
      return;
    }
    default: {
      const exhaustive: never = diagnostic.event;
      throw new Error(`Unknown operation event: ${exhaustive}`);
    }
    }
  };
  let nextGenerationId = 0;
  let rejectActive: (() => void) | undefined;
  let workerFailure: unknown;
  let pendingMemoryReads = 0;
  let disposal: Promise<void> | undefined;
  const dispose = (): Promise<void> => {
    if (disposal) {
      return disposal;
    }
    const completion = Promise.withResolvers<void>();
    disposal = completion.promise;
    stopObservingMemory();
    stopObservingModels?.();
    modelResourceListeners.clear();
    disposed = true;
    modelTransport.clear();
    debugEnabled = false;
    stopWaiting();
    pendingOperations.clear();
    const active = rejectActive !== undefined || pendingMemoryReads > 0;
    rejectActive?.();
    worker.removeEventListener('error', onError);
    worker.removeEventListener('messageerror', onMessageError);
    transportSignal?.removeEventListener('abort', onTransportClosed);
    // Preserve synchronous hosted termination; expose completion of bounded
    // standalone teardown so a measured model cannot overlap the next Worker.
    try {
      void Promise.resolve(disposeTransport({ active })).catch(error => {
        logFailure({ stage: 'cleanup', error });
      }).finally(completion.resolve);
    } catch (error) {
      logFailure({ stage: 'cleanup', error });
      completion.resolve();
    }
    for (const listener of disposeListeners) {
      try {
        listener();
      } catch { /* Disposal observers cannot interrupt cleanup. */ }
    }
    disposeListeners.clear();
    return disposal;
  };
  const onError: EventListener = event => {
    if (!(event instanceof ErrorEvent)) {
      void dispose();
      return;
    }
    workerFailure = event.error ?? new Error(event.message);
    const failureKind = lastNativeFailure?.failureKind ?? classifyFailure({ error: event.error instanceof Error ? event.error : event.message });
    logDiagnostic({
      diagnostic: {
        ...lastOperation,
        ...dispatchLimitDetails({ message: event.message }),
        ...lastNativeFailure,
        event: 'failed',
        stage: 'worker-error',
        failureKind,
        details: errorDetails({ error: workerFailure }) ?? lastNativeFailure?.details,
        lastStage: lastOperation?.stage,
        lastEvent: lastOperation?.event,
      },
    });
    event.preventDefault();
    dispose();
  };
  const onMessageError = (): void => {
    logDiagnostic({ diagnostic: { ...lastOperation, event: 'failed', stage: 'worker-messageerror', lastStage: lastOperation?.stage, lastEvent: lastOperation?.event } });
    dispose();
  };
  const onTransportClosed = (): void => {
    workerFailure = transportSignal?.reason;
    void dispose();
  };
  worker.addEventListener('error', onError);
  worker.addEventListener('messageerror', onMessageError);
  transportSignal?.addEventListener('abort', onTransportClosed, { once: true });
  async function invoke<T>({ call, signal, onAbort, abortTimeoutMs }: { call: () => Promise<T>, signal: AbortSignal | undefined, onAbort: (() => void) | undefined, abortTimeoutMs: number | undefined }): Promise<T> {
    if (signal?.aborted) {
      throw new LlamaCppBrowserError({ code: 'aborted' });
    }
    if (disposed) {
      throw new LlamaCppBrowserError({ code: 'worker-failed' });
    }
    if (rejectActive) {
      throw new LlamaCppBrowserError({ code: 'busy' });
    }
    stopWaiting();
    pendingOperations.clear();
    lastOperation = undefined;
    lastNativeFailure = undefined;
    workerFailure = undefined;
    let abortTimer: ReturnType<typeof setTimeout> | undefined;
    const abort = (): void => {
      if (!onAbort) {
        dispose();
        return;
      }
      // Native generation needs a bounded escape hatch. Local imports use async
      // streams and must be allowed to finish rollback, even on slow storage:
      // terminating them here leaves hidden partial directories that block retry.
      if (abortTimeoutMs !== undefined) {
        abortTimer = setTimeout(dispose, abortTimeoutMs);
      }
      onAbort();
    };
    signal?.addEventListener('abort', abort, { once: true });
    try {
      const result = await new Promise<T>((resolve, reject) => {
        rejectActive = () => reject(new LlamaCppBrowserError({ code: signal?.aborted ? 'aborted' : 'worker-failed', cause: workerFailure }));
        if (ready) {
          void ready.then(() => {
            assertTransportCurrent({ signal });
            return call();
          }).then(resolve, reject);
        } else {
          void call().then(resolve, reject);
        }
      });
      if (signal?.aborted) {
        throw new LlamaCppBrowserError({ code: 'aborted' });
      }
      return result;
    } catch (error) {
      if (!disposed) {
        logFailure({ stage: 'worker-rpc', error });
      }
      const code = errorCode({ error });
      if (signal?.aborted && (code === 'runtime-error' || code === 'worker-failed')) {
        dispose();
      }
      throw new LlamaCppBrowserError({ code: signal?.aborted ? 'aborted' : errorCode({ error }), cause: error });
    } finally {
      stopWaiting();
      debugEnabled = false;
      pendingOperations.clear();
      if (abortTimer !== undefined) {
        clearTimeout(abortTimer);
      }
      signal?.removeEventListener('abort', abort);
      rejectActive = undefined;
    }
  }
  function assertTransportCurrent({ signal }: { signal: AbortSignal | undefined }): void {
    signal?.throwIfAborted();
    if (disposed) {
      throw new LlamaCppBrowserError({ code: 'worker-failed' });
    }
  }
  async function prepareModelCall<T extends { resolvedModel: WorkerResolvedModel }>({ request, signal }: { request: T, signal: AbortSignal | undefined }) {
    const prepared = await modelTransport.prepare({ request, signal });
    // Cancellation/retirement can happen while feature detection is pending.
    // Never dispatch an operation after its cancel message or Worker disposal.
    assertTransportCurrent({ signal });
    return prepared;
  }
  async function prepareLiveCall({ request, generationId, signal }: { request: LiveRequest, generationId: number, signal: AbortSignal | undefined }) {
    const makePortable = async (): Promise<PortableLiveCall> => {
      switch (request.type) {
      case 'command': return { request, generationId };
      case 'open': return {
        request: { ...request, prepare: { ...request.prepare, resolvedModel: await modelTransport.portable({ model: request.prepare.resolvedModel, signal }) } },
        generationId,
      };
      default: {
        const exhaustive: never = request;
        throw new Error(String(exhaustive));
      }
      }
    };
    const prepared = transportSignal ? await makePortable() : await prepareWorkerCapability({
      value: { request, generationId },
      capability: FILE_SYSTEM_HANDLE_CLONING_REQUIRES_SUCCESSFUL_RUNTIME_FEATURE_DETECTION,
      fallback: makePortable,
    });
    assertTransportCurrent({ signal });
    return prepared;
  }
  async function importWithCancellation({ call, onProgress, signal }: {
    call: ({ generationId, report }: { generationId: number, report: Parameters<LlamaCppWorkerApi['importModel']>[1] }) => Promise<LocalModel>,
    onProgress: ({ progress }: { progress: Progress }) => void,
    signal: AbortSignal | undefined,
  }): Promise<LocalModel> {
    const generationId = ++nextGenerationId;
    let acceptingProgress = true;
    try {
      return modelSchema.parse(await invoke({
        call: () => call({
          generationId,
          report: workerProxy({
            // eslint-disable-next-line local-rules-named-args/require-named-args -- This proxy receives a Progress value as a top-level Comlink argument.
            value: (progress: Progress) => {
              if (acceptingProgress && !disposed && !signal?.aborted) {
                onProgress({ progress: progressSchema.parse(progress) });
              }
            },
          }),
        }),
        signal,
        onAbort: () => {
          void remote.cancelGeneration({ generationId }).catch(dispose);
        },
        abortTimeoutMs: undefined,
      }));
    } finally {
      acceptingProgress = false;
    }
  }
  return {
    async live({ request, onEvent, onProgress, signal }) {
      let accepted: LiveRequest;
      switch (request.type) {
      case 'open': accepted = liveRequestSchema.parse({ ...request, prepare: { ...request.prepare, modelGraphRegistrations: await readModelGraphRequestSettings(), assetBaseURL: getAssetBaseURL() } });
        break;
      case 'command': accepted = liveRequestSchema.parse(request);
        break;
      default: {
        const exhaustive: never = request;
        throw new Error(String(exhaustive));
      }
      }
      const generationId = ++nextGenerationId;
      let accepting = true;
      try {
        return liveResultSchema.parse(await invoke<LiveResult>({
          call: async () => remote.live(await prepareLiveCall({ request: accepted, generationId, signal }), workerProxy({
            // eslint-disable-next-line local-rules-named-args/require-named-args -- Direct Comlink event proxy.
            value: async (event: unknown) => {
              if (accepting && !disposed && !signal?.aborted) {
                await onEvent({ event: liveEventSchema.parse(event) });
              }
            },
          }), workerProxy({
            // eslint-disable-next-line local-rules-named-args/require-named-args -- Direct Comlink progress proxy.
            value: (progress: unknown) => {
              if (accepting && !disposed && !signal?.aborted) {
                onProgress({ progress: progressSchema.parse(progress) });
              }
            },
          })),
          signal,
          onAbort: () => {
            void remote.cancelGeneration({ generationId }).catch(dispose);
          },
          abortTimeoutMs: 5000,
        }));
      } finally {
        accepting = false;
      }
    },
    async interruptLive({ sessionId, turnId }) {
      if (disposed) {
        throw new LlamaCppBrowserError({ code: 'worker-failed' });
      }
      // Bypass invoke: the response owns its admission gate until it stops.
      const request = liveControlSchema.parse({ sessionId, turnId });
      if (!transportSignal) {
        await remote.interruptLive(request);
        return;
      }
      const closed = Promise.withResolvers<never>();
      const rejectClosed = () => closed.reject(new LlamaCppBrowserError({ code: 'worker-failed', cause: transportSignal.reason }));
      transportSignal.addEventListener('abort', rejectClosed, { once: true });
      try {
        await Promise.race([remote.interruptLive(request), closed.promise]);
      } finally {
        transportSignal.removeEventListener('abort', rejectClosed);
      }
    },
    subscribeDisposed({ listener }) {
      if (disposed) {
        listener();
        return () => {};
      }
      disposeListeners.add(listener);
      return () => {
        disposeListeners.delete(listener);
      };
    },
    async releaseRuntime({ signal }) {
      const controller = new AbortController();
      const abort = () => controller.abort();
      signal?.addEventListener('abort', abort, { once: true });
      if (signal?.aborted) {
        abort();
      }
      // Release is serialized with inference. A wedged cleanup retires the
      // transport instead of handing a still-active runtime to another model.
      const timer = setTimeout(abort, 10000);
      try {
        await invoke({ call: () => remote.release(), signal: controller.signal, onAbort: undefined, abortTimeoutMs: undefined });
        modelTransport.clear();
      } finally {
        clearTimeout(timer);
        signal?.removeEventListener('abort', abort);
      }
    },
    probeProfiles: async ({ signal }) => profileCapabilitiesSchema.parse(await invoke({ call: () => remote.probeProfiles(), signal, onAbort: undefined, abortTimeoutMs: undefined })),
    getLoadedModels: () => !disposed && transportSignal === undefined ? loadedModels : undefined,
    getModelActivity: () => !disposed && transportSignal === undefined ? modelActivity : undefined,
    subscribeModelResources({ listener }) {
      modelResourceListeners.add(listener);
    },
    async inspectRuntimeMemory() {
      if (disposed || rejectActive) {
        return undefined;
      }
      const reading = remote.inspectRuntimeMemory({ sourceScopeId: undefined });
      pendingMemoryReads++;
      // A response timeout leaves the RPC outstanding. In that case disposal
      // must terminate the dedicated runtime without waiting for a release RPC.
      const tracked = reading.finally(() => {
        pendingMemoryReads--;
      });
      const snapshot = await waitForRuntimeControl({ result: tracked });
      return disposed ? undefined : workerRuntimeMemorySchema.optional().parse(snapshot);
    },
    async releaseLoadedModel({ modelId }) {
      const expiresAt = runtimeControlNow() + modelReleaseAdmissionMs;
      const call = () => remote.releaseLoadedModel({ modelId, sourceScopeId: undefined, expiresAt });
      // Side-band control must not replace the in-flight request's error,
      // diagnostics or cancellation handler. The worker admits only idle slots.
      const result = rejectActive && !disposed && transportSignal === undefined
        ? call()
        : invoke({ call, signal: undefined, onAbort: undefined, abortTimeoutMs: undefined });
      return releaseLoadedModelResultSchema.parse(await waitForRuntimeControl({ result }));
    },
    listModelEntries: async ({ signal }) => modelsSchema.parse(await invoke({ call: () => remote.listModelEntries(), signal, onAbort: undefined, abortTimeoutMs: undefined })),
    importModel: ({ file, onProgress, signal }) => importWithCancellation({
      signal,
      onProgress,
      call: ({ generationId, report }) => remote.importModel({ file, generationId }, report),
    }),
    importDirectory: ({ directory, onProgress, signal }) => importWithCancellation({
      signal,
      onProgress,
      call: ({ generationId, report }) => remote.importDirectory({ directory, generationId }, report),
    }),
    removeModel: async ({ plan, signal }) => {
      const accepted = deletionPlanSchema.parse(plan);
      return deletionResultSchema.parse(await invoke({
        call: async () => {
          const prepared = await prepareWorkerCapability({
            value: { plan: accepted },
            capability: FILE_SYSTEM_HANDLE_CLONING_REQUIRES_SUCCESSFUL_RUNTIME_FEATURE_DETECTION,
            fallback: async () => undefined,
          });
          assertTransportCurrent({ signal });
          if (prepared !== undefined) {
            return remote.removeModel(prepared);
          }
          // Delete using the original handles, not path-reconstructed ones.
          // Retire resident readers before mutating files on the main thread.
          await remote.release();
          modelTransport.clear();
          assertTransportCurrent({ signal });
          const { removeStoredModel, withModelMutationLock } = await import('@/features/llama-cpp-browser/runtime/model-store');
          assertTransportCurrent({ signal });
          return withModelMutationLock({
            signal,
            operation: () => {
              assertTransportCurrent({ signal });
              return removeStoredModel({ plan: accepted });
            },
          });
        },
        signal,
        onAbort: undefined,
        abortTimeoutMs: undefined,
      }));
    },
    prepareModel: async ({ request, onProgress, signal }) => {
      const accepted = workerPrepareCallSchema.parse({ ...request, modelGraphRegistrations: await readModelGraphRequestSettings(), generationId: ++nextGenerationId, assetBaseURL: getAssetBaseURL() });
      let acceptingEvents = true;
      try {
        await invoke({
          call: async () => remote.prepareModel(await prepareModelCall({ request: accepted, signal }), workerProxy({
            value: ({ ...event }) => {
              if (acceptingEvents && !disposed && !signal?.aborted) {
                onProgress({ progress: progressSchema.parse(event) });
              }
            },
          })),
          signal,
          onAbort: () => {
            void remote.cancelGeneration({ generationId: accepted.generationId }).catch(dispose);
          },
          abortTimeoutMs: 5000,
        });
      } finally {
        acceptingEvents = false;
      }
    },
    generate: async ({ request, onEvent, onProgress, signal, onSummary, onMemoryDiagnostics, onQwen4Optimization, onVisionAdmission }) => {
      const accepted = workerGenerateCallSchema.parse({
        ...request,
        modelGraphRegistrations: await readModelGraphRequestSettings(),
        generationId: ++nextGenerationId,
        assetBaseURL: getAssetBaseURL(),
      });
      let acceptingEvents = true;
      const started = accepted.measurement ? performance.now() : undefined;
      const memory = started === undefined ? undefined : observeMeasurementMemory({
        worker,
        now: () => performance.now() - started,
        onQwen4Optimization: onQwen4Optimization && (({ optimization }) => {
          if (acceptingEvents && !disposed && !signal?.aborted) {
            onQwen4Optimization({ optimization });
          }
        }),
      });
      let admissionFailure: ReturnType<typeof errorCode> | undefined;
      try {
        const result = await invoke({
          call: async () => {
            const imageObservation = accepted.measurement?.observation;
            switch (imageObservation) {
            case 'vision': {
              const { visionAdmissionSchema } = await import('@/features/llama-cpp-browser/performance/vision-admission-schema');
              signal?.throwIfAborted();
              const prepared = await prepareModelCall({
                request: {
                  modelId: accepted.modelId,
                  resolvedModel: accepted.resolvedModel,
                  modelGraphRegistrations: accepted.modelGraphRegistrations,
                  options: accepted.options,
                  debug: accepted.debug,
                  assetBaseURL: accepted.assetBaseURL,
                  generationId: accepted.generationId,
                },
                signal,
              });
              onMeasuredModelDispatch?.();
              const admission = visionAdmissionSchema.parse(await remote.prepareVision(prepared, workerProxy({
                // eslint-disable-next-line local-rules-named-args/require-named-args -- Direct Comlink progress proxy.
                value: (progress: Progress) => {
                  if (acceptingEvents && !disposed && !signal?.aborted) {
                    onProgress({ progress: progressSchema.parse(progress) });
                  }
                },
              })));
              onVisionAdmission?.({ admission });
              signal?.throwIfAborted();
              switch (admission.status) {
              case 'ready': break;
              case 'skipped': throw new LlamaCppBrowserError({ code: 'unsupported-input' });
              case 'failed':
                admissionFailure = admission.error;
                // Even a native trap must retire the Worker before the next model.
                void dispose();
                throw new LlamaCppBrowserError({ code: admission.error });
              default: {
                const exhaustive: never = admission;
                throw new Error(String(exhaustive));
              }
              }
              break;
            }
            case 'placement': case undefined: break;
            default: {
              const exhaustive: never = imageObservation;
              throw new Error(String(exhaustive));
            }
            }
            const prepared = await prepareModelCall({ request: accepted, signal });
            if (accepted.measurement) {
              onMeasuredModelDispatch?.();
            }
            return remote.generate(prepared,
              workerProxy({
                value: async ({ event }) => {
                  if (acceptingEvents && !disposed) {
                    await onEvent({ event: generationEventSchema.parse(event) });
                  }
                },
              }),
              workerProxy({
                value: ({ ...event }) => {
                  if (acceptingEvents && !disposed && !signal?.aborted) {
                    onProgress({ progress: progressSchema.parse(event) });
                  }
                },
              }),
              workerProxy({
                value: ({ diagnostic }: { diagnostic: unknown }) => {
                  if (!acceptingEvents || disposed) {
                    return;
                  }
                  // Measurement history is collected only from the ordered Worker
                  // notification endpoint, never twice through this proxy callback.
                  if (signal?.aborted) {
                    return;
                  }
                  debugEnabled = accepted.debug === 'on';
                  const checkpoint = diagnosticSchema.parse(diagnostic);
                  if (checkpoint.event === 'operation-start' || checkpoint.event === 'operation-complete') {
                    recordOperation({ diagnostic: { ...checkpoint, event: checkpoint.event } });
                  }
                  if (checkpoint.event === 'native-info' && checkpoint.nativeOperation !== undefined) {
                    lastOperation = { ...lastOperation, ...checkpoint };
                  }
                  if (checkpoint.event === 'native-node-start' || checkpoint.event === 'native-node-complete') {
                    lastOperation = checkpoint;
                  }
                  if (checkpoint.event === 'native-error' && (!lastNativeFailure || checkpoint.failureKind === 'webgpu-dispatch-limit')) {
                    lastNativeFailure = checkpoint;
                  }
                },
              }),
              workerProxy({
                value: ({ diagnostic }: { diagnostic: unknown }) => {
                // A cooperative Stop still owns its terminal summary. Late callbacks
                // after this call has settled must never reach the next trial.
                  if (!acceptingEvents || disposed || !accepted.measurement) {
                    return;
                  }
                  const summary = diagnosticSchema.parse(diagnostic);
                  if (summary.event !== 'generation-performance' || !summary.performance) {
                    throw new Error('Invalid generation summary');
                  }
                  onSummary?.({ diagnostic: summary });
                },
              }));
          },
          signal,
          onAbort: () => {
            void remote.cancelGeneration({ generationId: accepted.generationId }).catch(dispose);
          },
          abortTimeoutMs: 5000,
        });
        return generationResultSchema.parse(result);
      } catch (error) {
        // dispose rejects the active transport with worker-failed; retain this owner's native cause.
        if (admissionFailure !== undefined && !signal?.aborted) {
          throw new LlamaCppBrowserError({ code: admissionFailure });
        }
        throw error;
      } finally {
        acceptingEvents = false;
        const observed = memory?.finish();
        try {
          if (observed) {
            onMemoryDiagnostics?.({ memory: observed });
          }
        } catch { /* Observation must not replace inference success or failure. */ }
      }
    },
    generateAudio: async ({ request, onProgress, cancellationSignal, completionSignal, preview }) => {
      const accepted = workerAudioCallSchema.parse({ ...request, modelGraphRegistrations: await readModelGraphRequestSettings(), generationId: ++nextGenerationId, assetBaseURL: getAssetBaseURL() });
      let acceptingEvents = true;
      let started = false;
      const finish = (): void => {
        if (started && acceptingEvents && !disposed && !cancellationSignal?.aborted) {
          void remote.finishAudioGeneration({ generationId: accepted.generationId }).catch(() => {
            if (acceptingEvents && !disposed) {
              dispose();
            }
          });
        }
      };
      // The completion signal requests a normal partial result. It never arms the abort
      // timeout, terminates the Worker, or reaches the native abort callback.
      completionSignal?.addEventListener('abort', finish, { once: true });
      let sentVersion = 0;
      let deliveredVersion = 0;
      const requestPreview = (): void => {
        if (!started || !acceptingEvents || disposed || cancellationSignal?.aborted || completionSignal?.aborted || !preview) {
          return;
        }
        const requestVersion = preview.requests.version;
        if (requestVersion <= sentVersion) {
          return;
        }
        sentVersion = requestVersion;
        void remote.requestAudioPreview({ generationId: accepted.generationId, requestVersion }).catch(() => {
          // A late failure for a completed request must not dispose a new owner.
          if (acceptingEvents && !disposed) {
            dispose();
          }
        });
      };
      const unsubscribePreview = preview?.requests.subscribe({ listener: requestPreview });
      try {
        const result = await invoke({
          call: async () => {
            const pending = remote.generateAudio(await prepareModelCall({ request: accepted, signal: cancellationSignal }),
              workerProxy({
                value: ({ ...event }) => {
                  if (acceptingEvents && !disposed && !cancellationSignal?.aborted) {
                    onProgress({ progress: progressSchema.parse(event) });
                  }
                },
              }),
              workerProxy({
                value: ({ diagnostic }: { diagnostic: unknown }) => {
                  if (!acceptingEvents || disposed || cancellationSignal?.aborted) {
                    return;
                  }
                  debugEnabled = accepted.debug === 'on';
                  const checkpoint = diagnosticSchema.parse(diagnostic);
                  if (checkpoint.event === 'operation-start' || checkpoint.event === 'operation-complete') {
                    recordOperation({ diagnostic: { ...checkpoint, event: checkpoint.event } });
                  }
                  if (checkpoint.event === 'native-info' && checkpoint.nativeOperation !== undefined) {
                    lastOperation = { ...lastOperation, ...checkpoint };
                  }
                  if (checkpoint.event === 'native-node-start' || checkpoint.event === 'native-node-complete') {
                    lastOperation = checkpoint;
                  }
                  if (checkpoint.event === 'native-error' && (!lastNativeFailure || checkpoint.failureKind === 'webgpu-dispatch-limit')) {
                    lastNativeFailure = checkpoint;
                  }
                },
              }), preview ? workerProxy({
                // eslint-disable-next-line local-rules-named-args/require-named-args -- This proxy receives an AudioPreviewEvent as a top-level Comlink argument.
                value: async (event: AudioPreviewEvent) => {
                  if (!acceptingEvents || disposed || cancellationSignal?.aborted) {
                    return;
                  }
                  const acceptedEvent = audioPreviewEventSchema.parse(event);
                  if (acceptedEvent.requestVersion <= deliveredVersion) {
                    return;
                  }
                  if (acceptedEvent.requestVersion > sentVersion) {
                    throw new LlamaCppBrowserError({ code: 'worker-failed' });
                  }
                  deliveredVersion = acceptedEvent.requestVersion;
                  await preview.onPreview({ event: acceptedEvent });
                },
              }) : undefined);
            started = true;
            if (completionSignal?.aborted) {
              finish();
            }
            requestPreview();
            return pending;
          },
          signal: cancellationSignal,
          onAbort: () => {
            void remote.cancelGeneration({ generationId: accepted.generationId }).catch(dispose);
          },
          abortTimeoutMs: 5000,
        });
        return audioGenerationResultSchema.parse(result);
      } finally {
        acceptingEvents = false;
        completionSignal?.removeEventListener('abort', finish);
        unsubscribePreview?.();
      }
    },
    canReuse: () => !disposed,
    dispose,
  };
}

export const TEST_ONLY = {
};
