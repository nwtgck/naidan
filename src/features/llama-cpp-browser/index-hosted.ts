import { reportModelProgress } from '@/logic/browser-inference-progress';
import { captureInferenceWorkerStop } from '@/logic/browser-inference-worker-lifetime';
import { liveCommandSchema, liveInfoSchema, liveToolsSchema, type LiveResult, type LiveScope } from './live-types';
import { llamaCppBrowserModelFiles } from './model-files';
import { captureProjectorOptions, captureChatOptions, captureChatInputOptions, createOperationOptionsCapture } from './runtime/chat-options';
import { promiseAllKeyed } from '@/utils/promise';
import { resolveModel } from './runtime/model-resolution';
import type { ResolvedModel } from './runtime/model-directory';
import { resolveRuntimeProfile } from './runtime/detect-profile';
import { recordOfflineProfile } from './runtime/offline-profile-preferences';
import { audioGenerationInputSchema } from '@/features/audio-generation/types';
import { profileCapabilitiesSchema, resolveProfilePreference, type ProfileCapabilities, type ProfileState } from './runtime/profile-capabilities';
import { defaultRuntimeOptions, parseRuntimeOptions } from '@/features/llama-cpp-browser/runtime/profile-policy';
import { confirmMeasurementWorkerRelease, createLlamaCppWorkerClient } from '@/features/llama-cpp-browser/worker/client';
import { DEFAULT_LLAMA_CPP_BROWSER_MODEL_PLACEMENT, getBrowserInferenceMemoryLimits, getBrowserInferenceWorkerAvailability, getBrowserInferenceWorkerMode, getLlamaCppBrowserMaxResidentModelsPreference, getLlamaCppBrowserModelPlacementPreference, setBrowserInferenceWorkerActualMode, subscribeBrowserInferenceWorkerState } from '@/logic/browser-inference-worker-config';
import { observeSharedInferenceWorkers } from '@/logic/shared-inference-worker-discovery';
import type { createSharedLlamaResourceClient } from '@/features/llama-cpp-browser/worker/shared-resource-client';
import { combineWorkerLoadedModels, combineWorkerModelActivity, isDiscoverableLlamaCppSharedWorkerName, llamaCppSharedMultiResidentRole, llamaCppSharedWorkerEngine, llamaCppSharedWorkerPageNamePrefix, llamaCppSharedWorkerRole, modelReleaseAdmissionMs, type AcceptedGenerateInput, type LlamaCppWorkerClient, type LlamaCppWorkerRoute, type ReleaseLoadedModelResult, type WorkerPrepareInput } from './worker/types';
import { errorCode, generateInputSchema, LlamaCppBrowserError, RuntimeControlTimeoutError, type EngineState, type Progress, type RuntimeOptions, type GenerateInput, type GenerationResult } from './types';
import { MeasurementWorkerReleaseError, type LlamaCppBrowserService, type LlamaCppPerformanceScope } from './service-contract';
import { logDiagnostic, logFailure } from './debug-log';
import type { BrowserInferenceResourceControl, BrowserInferenceResourceStatus } from '@/01-models/browser-inference-resources';
import type { BrowserInferenceWorkerMode } from '@/01-models/types';
import { combineRuntimeMemory } from './worker/resource-memory';
import { performanceContextUsage, readTrialResidentMemory } from './performance/observations';

/** Capture concrete file resources and the limit before an operation waits for its lane. */
function acceptModelRequest<T extends { modelId: string }>({ request, signal }: {
  request: T, signal: AbortSignal | undefined,
}): Promise<T & { resolvedModel: ResolvedModel } & Pick<WorkerPrepareInput, 'maxResidentModels' | 'memoryLimits'>> {
  const maxResidentModels = getLlamaCppBrowserMaxResidentModelsPreference();
  const limits = getBrowserInferenceMemoryLimits();
  const memoryLimits = limits === undefined ? undefined : { ...limits };
  const pending = resolveModel({ modelId: request.modelId, signal }).then(resolvedModel => ({ ...request, resolvedModel, ...(memoryLimits === undefined ? {} : { memoryLimits }), ...(maxResidentModels === undefined ? {} : { maxResidentModels }) }));
  // A queued operation may not await its accepted resources immediately.
  void pending.catch(() => {});
  return pending;
}

function acceptChatRequest({ request, signal }: { request: GenerateInput, signal: AbortSignal | undefined }): Promise<AcceptedGenerateInput> {
  const pending = promiseAllKeyed({
    request: acceptModelRequest({ request, signal }),
    options: captureChatInputOptions({ options: request.options, messages: request.messages }),
  }).then(({ request, options }) => ({ ...request, options }));
  void pending.catch(() => {});
  return pending;
}

let options: RuntimeOptions = defaultRuntimeOptions();
const optionsListeners = new Set<({ options }: { options: RuntimeOptions }) => void>();
const pendingWorkerRetirements = new Set<Promise<void>>();
const resourceListeners = new Set<() => void>();
let previousResourceStatus: BrowserInferenceResourceStatus | undefined;
let measurementCompletion: Promise<void> | undefined;
let releasingResources = false;
const sharedRuntimeStopped = Symbol('shared-runtime-stopped');
const modelReleaseRequested = Symbol('model-release-requested');

function createWorkerLane({ route, onIdle }: { route: LlamaCppWorkerRoute | undefined, onIdle: () => void }) {
  const prefersSharedWorker = (() => {
    const type = route?.type;
    switch (type) {
    case 'shared': return true;
    case 'dedicated': case undefined: return false;
    default: {
      const exhaustive: never = type;
      throw new Error(String(exhaustive));
    }
    }
  })();
  let state: EngineState = { status: 'idle' };
  let client: LlamaCppWorkerClient | undefined;
  let sharedWorkerBusy = false;
  type WorkerRetirement = { outcome: Promise<void>, completed: Promise<void> };
  const retiringWorkers = new WeakMap<LlamaCppWorkerClient, WorkerRetirement>();
  const dedicatedInferenceWorkers = new WeakSet<LlamaCppWorkerClient>();

  function reportDedicatedInference({ worker }: { worker: LlamaCppWorkerClient }): void {
    if (!prefersSharedWorker && !dedicatedInferenceWorkers.has(worker)) {
      dedicatedInferenceWorkers.add(worker);
      try {
        setBrowserInferenceWorkerActualMode({ engine: 'llamaCppBrowser', owner: worker, mode: 'dedicated', reason: undefined });
      } catch { /* Settings observers cannot interrupt inference. */ }
    }
  }

  function retireWorker({ worker }: { worker: LlamaCppWorkerClient }): WorkerRetirement {
    const existing = retiringWorkers.get(worker);
    if (existing) {
      return existing;
    }
    const outcome = Promise.withResolvers<void>();
    // Explicit disposal callers receive the original failure. Background cleanup
    // and the shared retirement barrier still settle without poisoning the lane.
    const completed = outcome.promise.catch(error => {
      try {
        logFailure({ stage: 'cleanup', error });
      } catch { /* Diagnostics cannot strand retirement. */ }
    });
    const retirement = { outcome: outcome.promise, completed };
    retiringWorkers.set(worker, retirement);
    pendingWorkerRetirements.add(completed);
    void completed.then(() => {
      pendingWorkerRetirements.delete(completed);
      publishResourceStatus();
      if (pendingWorkerRetirements.size === 0) {
        notifyResourceListeners();
      }
    });
    publishResourceStatus();
    if (dedicatedInferenceWorkers.delete(worker)) {
      try {
        setBrowserInferenceWorkerActualMode({ engine: 'llamaCppBrowser', owner: worker, mode: undefined, reason: undefined });
      } catch { /* Settings observers cannot strand retirement. */ }
    }
    try {
      void Promise.resolve(worker.dispose()).then(outcome.resolve, outcome.reject);
    } catch (error) {
      outcome.reject(error);
    }
    return retirement;
  }

  async function retireMeasuredWorker({ worker }: { worker: LlamaCppWorkerClient }): Promise<void> {
    try {
      if (route?.measurement) {
        // Closing a SharedWorker port only schedules native cleanup. Wait for
        // the owner to acknowledge release before detaching.
        if (!worker.stopAndReleaseSharedRuntime) {
          throw new LlamaCppBrowserError({ code: 'worker-failed' });
        }
        await worker.stopAndReleaseSharedRuntime();
      }
    } catch (cause) {
      throw new MeasurementWorkerReleaseError({ cause });
    } finally {
      if (client === worker) {
        client = undefined;
        invalidateProfiles();
      }
      // Retire the transport while holding the lane, including on failure
      // or Stop. Native release alone can retain mapped pools.
      await retireWorker({ worker }).completed;
    }
  }

  // A native cache belongs to the last model operation, not to the UI that once
  // created the Worker. Probing capabilities does not transfer model ownership.
  type ReadOnlyOwner = { worker: LlamaCppWorkerClient | undefined };
  let cacheOwner: ReadOnlyOwner | undefined;
  let profileState: ProfileState = { status: 'idle' };
  let profileOwner: LlamaCppWorkerClient | undefined;
  let profileProbe: Promise<ProfileCapabilities> | undefined;
  let profileEpoch = 0;
  const profileListeners = new Set<({ state }: { state: ProfileState }) => void>();

  function publishProfiles({ next }: { next: ProfileState }): void {
    profileState = next;
    for (const listener of profileListeners) {
      try {
        listener({ state: next });
      } catch { /* Observers cannot interrupt capability detection. */ }
    }
  }

  function invalidateProfiles(): void {
    cacheOwner = undefined;
    profileEpoch++;
    profileProbe = undefined;
    profileOwner = undefined;
    publishProfiles({ next: { status: 'idle' } });
  }

  async function ensureProfiles({ worker, signal, preferredProfile }: {
    worker: LlamaCppWorkerClient, signal: AbortSignal | undefined, preferredProfile: RuntimeOptions['profile'] | undefined,
  }): Promise<ProfileCapabilities> {
    if (profileOwner === worker && worker.canReuse() && profileState.status === 'ready'
      && (!prefersSharedWorker || preferredProfile === undefined || preferredProfile === 'auto'
        || profileState.capabilities.profiles.some(entry => entry.profile === preferredProfile && entry.status === 'available'))) {
      return profileState.capabilities;
    }
    const previousState = profileState;
    publishProfiles({ next: { status: 'checking' } });
    // Ordinary UI probes omit signal and only detach their waiter. A measured
    // operation owns its fresh Worker and can cancel its startup/probe as well.
    const epoch = profileEpoch;
    let capabilities: ProfileCapabilities;
    try {
      const probe = prefersSharedWorker && preferredProfile !== undefined
        ? worker.probeProfiles({ signal, preferredProfile })
        : worker.probeProfiles({ signal });
      capabilities = profileCapabilitiesSchema.parse(await probe);
    } catch (error) {
      if (prefersSharedWorker && errorCode({ error }) === 'busy' && epoch === profileEpoch && client === worker) {
        publishProfiles({ next: previousState });
      }
      throw error;
    }
    if (epoch !== profileEpoch || client !== worker || !worker.canReuse()) {
      throw new LlamaCppBrowserError({ code: 'worker-failed' });
    }
    profileOwner = worker;
    publishProfiles({ next: { status: 'ready', capabilities } });
    return capabilities;
  }

  async function resolveGenerationOptions({ worker, options, signal }: { worker: LlamaCppWorkerClient, options: RuntimeOptions, signal: AbortSignal | undefined }) {
    const capabilities = await ensureProfiles({ worker, signal, preferredProfile: options.profile });
    const profile = resolveProfilePreference({ preference: options.profile, capabilities });
    if (profile === undefined || !capabilities.profiles.some(entry => entry.profile === profile && entry.status === 'available')) {
      throw new LlamaCppBrowserError({ code: 'unavailable' });
    }
    if (client !== worker || !worker.canReuse()) {
      throw new LlamaCppBrowserError({ code: 'worker-failed' });
    }
    recordOfflineProfile({ profile });
    return { ...options, profile };
  }

  async function waitForResult<T>({ pending, signal }: { pending: Promise<T>, signal: AbortSignal | undefined }): Promise<T> {
    if (!signal) {
      return pending;
    }
    if (signal.aborted) {
      throw new LlamaCppBrowserError({ code: 'aborted' });
    }
    let abort: () => void = () => {};
    try {
      return await Promise.race([pending, new Promise<never>((_resolve, reject) => {
        abort = () => reject(new LlamaCppBrowserError({ code: 'aborted' }));
        signal.addEventListener('abort', abort, { once: true });
      })]);
    } finally {
      signal.removeEventListener('abort', abort);
    }
  }

  let activeController: AbortController | undefined;
  let activeModelId: string | undefined;
  let queue: Promise<void> = Promise.resolve();
  let laneReservations = 0;
  let manualStop = new AbortController();
  let manualRelease: Promise<boolean> | undefined;
  // Scoped read-only callers share the lane, not the local UI's unscoped controls.
  // Reserve before the first await, including while the Worker is being acquired.
  let readOnlyReservations = 0;
  let liveReservations = 0;
  const listeners = new Set<({ state }: { state: EngineState }) => void>();

  function publish({ next }: { next: EngineState }): void {
    state = next;
    for (const listener of listeners) {
      try {
        listener({ state: { ...state } });
      } catch {
        logDiagnostic({ diagnostic: { event: 'failed' } });
      }
    }
  }

  function progress({ progress, audio = false, awaitingSession }: { progress: Progress, audio?: boolean, awaitingSession?: true }): void {
    if (activeModelId !== undefined) {
      const { phase, completed, total, gpuBytes } = progress;
      reportModelProgress({
        progress: {
          engine: 'llamaCppBrowser',
          resourceId: activeModelId,
          phase: (() => {
            switch (phase) {
            case 'prefill': return phase;
            case 'generating': return audio ? 'audio' : phase;
            case 'decoding-audio': return 'audio';
            case 'importing': case 'initializing': case 'loading': return 'loading';
            default: return phase satisfies never;
            }
          })(),
          completed,
          total,
          gpuBytes,
          gpuPartial: progress.gpuPartial,
          cpuBytes: progress.cpuBytes,
          allocation: progress.allocation,
        },
      });
    }
    publish({ next: { status: 'working', progress, ...(awaitingSession && { awaitingSession }) } });
  }

  function stopAcceptedWork(): void {
    const previous = manualStop;
    manualStop = new AbortController();
    previous.abort();
    activeController?.abort();
    invalidateProfiles();
  }

  async function run<T>({ signal, operation, kind, owner, ready, modelId }: {
    owner: ReadOnlyOwner | undefined,
    ready: Promise<unknown> | undefined,
    kind: 'operation' | 'probe' | 'read-only' | 'measurement' | 'live',
    signal: AbortSignal | undefined,
    modelId: string | undefined,
    operation: ({ worker, signal }: { worker: LlamaCppWorkerClient, signal: AbortSignal }) => Promise<T>,
  }): Promise<T> {
    // Cancellation can skip awaiting preflight work, which must still own its rejection.
    void ready?.catch(() => {});
    if (signal?.aborted) {
      throw new LlamaCppBrowserError({ code: 'aborted' });
    }
    if (liveReservations > 0) {
      throw new LlamaCppBrowserError({ code: 'busy' });
    }
    switch (kind) {
    case 'live': liveReservations++;
      break;
    case 'operation': case 'probe': case 'read-only': case 'measurement': break;
    default: {
      const exhaustive: never = kind;
      throw new Error(String(exhaustive));
    }
    }
    const epoch = profileEpoch;
    const workerStop = captureInferenceWorkerStop({ engine: llamaCppSharedWorkerEngine });
    const stopSignal = AbortSignal.any([manualStop.signal, workerStop]);
    const acceptedWorker = client;
    const sharedStopSignal = acceptedWorker?.captureSharedRuntimeStop?.();
    const release = manualRelease?.catch(() => {});
    laneReservations++;
    switch (kind) {
    case 'read-only': readOnlyReservations++;
      break;
    case 'measurement': case 'live': case 'operation': case 'probe': break;
    default: {
      const exhaustive: never = kind;
      throw new Error(String(exhaustive));
    }
    }
    const predecessor = queue;
    const measurement = route === undefined || route.measurement ? undefined : measurementCompletion;
    let releaseLane: () => void = () => {};
    queue = new Promise<void>(resolve => {
      releaseLane = resolve;
    });
    publishResourceStatus();
    try {
      await predecessor;
      if (release) {
        await release;
      }
      if (stopSignal.aborted) {
        throw new LlamaCppBrowserError({ code: 'aborted' });
      }
      if (ready) {
        const preflightSignal = signal ? AbortSignal.any([signal, stopSignal]) : stopSignal;
        await waitForResult({ pending: ready, signal: preflightSignal });
      }
      if (measurement) {
        await measurement;
      }
      if (signal?.aborted || stopSignal.aborted) {
        throw new LlamaCppBrowserError({ code: 'aborted' });
      }
      switch (kind) {
      case 'probe': if (epoch !== profileEpoch) {
        throw new LlamaCppBrowserError({ code: 'aborted' });
      }
        break;
      case 'measurement': case 'live': case 'operation': case 'read-only': break;
      default: {
        const exhaustive: never = kind;
        throw new Error(String(exhaustive));
      }
      }
      const controller = new AbortController();
      activeController = controller;
      activeModelId = modelId;
      let measuredWorker: LlamaCppWorkerClient | undefined;
      let finishWorkerScope: (() => void) | undefined;
      const forwardAbort = (): void => controller.abort();
      signal?.addEventListener('abort', forwardAbort, { once: true });
      try {
        switch (kind) {
        case 'measurement':
          if (client) {
            const retired = client;
            client = undefined;
            invalidateProfiles();
            await retireWorker({ worker: retired }).completed;
          }
          await Promise.all(pendingWorkerRetirements);
          controller.signal.throwIfAborted();
          break;
        case 'live': case 'operation': case 'probe': case 'read-only': break;
        default: {
          const exhaustive: never = kind;
          throw new Error(String(exhaustive));
        }
        }
        if (client && !client.canReuse()) {
          void retireWorker({ worker: client });
          client = undefined;
          invalidateProfiles();
        }
        if (!client) {
          const created = route === undefined ? createLlamaCppWorkerClient() : createLlamaCppWorkerClient({ route });
          client = created;
          sharedWorkerBusy = false;
          created.subscribeModelResources?.({
            listener: () => {
              if (client === created) {
                notifyResourceListeners();
              }
            },
          });
          created.subscribeSharedRuntimeActivity?.({
            listener: ({ busy }) => {
              if (client === created) {
                sharedWorkerBusy = busy;
                publishResourceStatus();
              }
            },
          });
          created.subscribeDisposed({
            listener: () => {
              void retireWorker({ worker: created });
              if (client === created) {
                const checking = profileState.status === 'checking';
                client = undefined;
                invalidateProfiles();
                publishResourceStatus();
                notifyResourceListeners();
                if (checking) {
                  publishProfiles({ next: { status: 'error', code: 'worker-failed' } });
                }
              }
            },
          });
        }
        // A real ownership handoff releases the previous reader's claim. A probe
        // keeps it; failure/cancellation detachment retains its retirement handle.
        if (kind !== 'probe' && cacheOwner && cacheOwner !== owner) {
          cacheOwner.worker = undefined;
        }
        switch (kind) {
        case 'measurement': measuredWorker = client;
          cacheOwner = undefined;
          break;
        case 'live': case 'operation': cacheOwner = undefined;
          break;
        case 'read-only':
          cacheOwner = owner;
          if (owner) {
            owner.worker = client;
          }
          break;
        case 'probe': break;
        default: {
          const exhaustive: never = kind;
          throw new Error(String(exhaustive));
        }
        }
        finishWorkerScope = client.bindInvocationScope?.({
          sharedStopSignal: client === acceptedWorker ? sharedStopSignal : undefined,
          onSharedStop: () => controller.abort(sharedRuntimeStopped),
        });
        const result = await operation({ worker: client, signal: controller.signal });
        if (stopSignal.aborted || controller.signal.reason === sharedRuntimeStopped || controller.signal.reason === modelReleaseRequested) {
          throw new LlamaCppBrowserError({ code: 'aborted' });
        }
        switch (kind) {
        case 'measurement': case 'live': case 'operation': case 'read-only': publish({ next: { status: 'idle' } });
          break;
        case 'probe': break;
        default: {
          const exhaustive: never = kind;
          throw new Error(`Unhandled operation kind: ${exhaustive}`);
        }
        }
        return result;
      } catch (error) {
        const failure = controller.signal.reason === sharedRuntimeStopped || controller.signal.reason === modelReleaseRequested ? 'aborted' : errorCode({ error });
        switch (kind) {
        case 'probe':
          if (epoch === profileEpoch) {
            if (failure !== 'busy' || !prefersSharedWorker || !client?.canReuse()) {
              if (client) {
                void retireWorker({ worker: client });
              }
              client = undefined;
              invalidateProfiles();
            }
            publishProfiles({ next: { status: 'error', code: failure } });
          }
          throw new LlamaCppBrowserError({ code: failure, cause: error });
        case 'measurement': case 'live': case 'operation': case 'read-only': break;
        default: {
          const exhaustive: never = kind;
          throw new Error(`Unhandled operation kind: ${exhaustive}`);
        }
        }
        // A bad source or unsupported request for one model can leave other residents usable.
        const localModelFailure = route?.residency === 'multiple' && (failure === 'missing-model' || failure === 'invalid-gguf'
          || failure === 'storage-error' || failure === 'unsupported-input' || failure === 'audio-model-unsupported' || failure === 'unavailable');
        const reusable = (stopSignal.aborted || localModelFailure || failure === 'aborted' || failure === 'context-full' || failure === 'resident-model-limit' || failure === 'template-unsupported'
          || failure === 'reasoning-unsupported' || (failure === 'busy' && prefersSharedWorker)) && client?.canReuse();
        if (!reusable && !(route?.measurement && measuredWorker !== undefined && client === measuredWorker)) {
          if (client) {
            void retireWorker({ worker: client });
          }
          client = undefined;
          invalidateProfiles();
        }
        const code = controller.signal.aborted || workerStop.aborted ? 'aborted' : errorCode({ error });
        switch (code) {
        case 'aborted':
          publish({ next: { status: 'idle' } });
          logDiagnostic({ diagnostic: { event: 'cancelled' } });
          break;
        case 'unavailable': case 'invalid-gguf': case 'duplicate-model': case 'missing-model':
        case 'storage-error': case 'runtime-error': case 'template-unsupported': case 'reasoning-unsupported': case 'context-full':
        case 'unsupported-input': case 'resident-model-limit': case 'busy': case 'worker-failed':
        case 'audio-model-unsupported': case 'audio-reference-required': case 'audio-reference-invalid': case 'audio-output-empty':
          publish({ next: { status: 'error', code } });
          logFailure({ stage: 'session', error });
          break;
        default: {
          const exhaustive: never = code;
          throw new Error(`Unhandled error code: ${exhaustive}`);
        }
        }
        throw new LlamaCppBrowserError({ code, cause: error });
      } finally {
        finishWorkerScope?.();
        try {
          if (measuredWorker) {
            await retireMeasuredWorker({ worker: measuredWorker });
          }
        } finally {
          signal?.removeEventListener('abort', forwardAbort);
          activeController = undefined;
          if (activeModelId !== undefined) {
            reportModelProgress({ progress: { engine: 'llamaCppBrowser', resourceId: activeModelId, phase: 'done', completed: 0, total: 0 } });
          }
          activeModelId = undefined;
        }
      }
    } finally {
      laneReservations--;
      switch (kind) {
      case 'live': liveReservations--;
        break;
      case 'operation': case 'probe': case 'read-only': case 'measurement': break;
      default: {
        const exhaustive: never = kind;
        void exhaustive;
      }
      }
      switch (kind) {
      case 'read-only': readOnlyReservations--;
        break;
      case 'measurement': case 'live': case 'operation': case 'probe': break;
      default: {
        const exhaustive: never = kind;
        void exhaustive;
      }
      }
      releaseLane();
      if (laneReservations === 0) {
        onIdle();
      }
      publishResourceStatus();
    }
  }

  const service: Omit<LlamaCppBrowserService, 'restartRuntime'> = {
    async runLiveSession({ modelId, instructions, tools, signal, onProgress, operation }) {
      if (laneReservations > 0) {
        throw new LlamaCppBrowserError({ code: 'busy' });
      }
      signal.throwIfAborted();
      const sessionId = crypto.randomUUID();
      const accepted = acceptModelRequest({ request: { modelId: generateInputSchema.shape.modelId.parse(modelId) }, signal });
      const acceptedOptions = captureProjectorOptions({ options: { ...options } });
      const acceptedTools = liveToolsSchema.parse(tools);
      await run({
        ready: promiseAllKeyed({ model: accepted, options: acceptedOptions }),
        kind: 'live',
        modelId,
        owner: undefined,
        signal,
        operation: async ({ worker, signal }) => {
          const stopSignal = manualStop.signal;
          const concrete = await resolveGenerationOptions({ worker, options: await acceptedOptions, signal });
          let open = true;
          let acquired = false;
          let pending: Promise<LiveResult> | undefined;
          const report: typeof progress = ({ progress: value }) => {
            progress({ progress: value });
            onProgress({ progress: value });
          };
          let onAbort = () => {};
          try {
            reportDedicatedInference({ worker });
            const opened = await worker.live({
              request: { type: 'open', sessionId, prepare: { ...await accepted, options: concrete, debug: 'off' }, instructions, tools: acceptedTools },
              onEvent: async () => {},
              onProgress: report,
              signal,
            });
            acquired = true;
            const info = liveInfoSchema.parse(opened);
            const scope: LiveScope = {
              info,
              request({ command, onEvent }) {
                if (!open || signal.aborted) {
                  return Promise.reject(new LlamaCppBrowserError({ code: 'aborted' }));
                }
                if (pending) {
                  return Promise.reject(new LlamaCppBrowserError({ code: 'busy' }));
                }
                const accepted = liveCommandSchema.parse(command);
                switch (accepted.type) {
                case 'close': throw new Error('The live operation owns session close');
                case 'begin': case 'audio': case 'respond': case 'tool-results': case 'transcribe': case 'rollback': case 'reset': break;
                default: {
                  const exhaustive: never = accepted;
                  throw new Error(String(exhaustive));
                }
                }
                pending = worker.live({ request: { type: 'command', sessionId, command: accepted }, onEvent, onProgress: report, signal }).finally(() => {
                  pending = undefined;
                });
                return pending;
              },
              interrupt({ turnId }) {
                if (!open || signal.aborted) {
                  return Promise.reject(new LlamaCppBrowserError({ code: 'aborted' }));
                }
                return worker.interruptLive({ sessionId, turnId });
              },
            };
            const aborted = new Promise<never>((_resolve, reject) => {
              onAbort = () => reject(new LlamaCppBrowserError({ code: 'aborted' }));
              signal.addEventListener('abort', onAbort, { once: true });
              if (signal.aborted) {
                onAbort();
              }
            });
            await Promise.race([operation({ scope }), aborted]);
            if (pending) {
              throw new Error('The live operation ended with a pending command');
            }
          } finally {
            open = false;
            signal.removeEventListener('abort', onAbort);
            await pending?.catch(() => {});
            if (!stopSignal.aborted && signal.reason !== sharedRuntimeStopped && worker.canReuse() && (acquired || !prefersSharedWorker)) {
              const cleanup = new AbortController();
              const timer = setTimeout(() => cleanup.abort(), 10000);
              try {
                await worker.live({ request: { type: 'command', sessionId, command: { type: 'close' } }, onEvent: async () => {}, onProgress: () => {}, signal: cleanup.signal });
              } catch {
                await retireWorker({ worker }).completed;
              } finally {
                clearTimeout(timer);
              }
            }
          }
        },
      });
    },
    async prepareModel({ modelId, signal, onProgress, imageInput }) {
      if (signal?.aborted) {
        throw new LlamaCppBrowserError({ code: 'aborted' });
      }
      const captureOptions = imageInput === undefined ? captureProjectorOptions : captureChatOptions;
      const acceptedOptions = captureOptions({ options: { ...options } });
      // Resolve at acceptance so a shared advisory probe cannot retarget warmup.
      const accepted = acceptModelRequest({ request: { modelId: generateInputSchema.shape.modelId.parse(modelId), ...(imageInput === undefined ? {} : { imageInput }) }, signal });
      // A capability-only probe owns no model. Share it instead of suppressing
      // the Welcome Screen's one-shot warmup when its advisory probes first.
      // Do not reserve a warmup lane while waiting: a foreground send still wins.
      if (laneReservations === 1 && profileProbe !== undefined) {
        const epoch = profileEpoch;
        try {
          await waitForResult({ pending: profileProbe, signal });
        } catch (error) {
          if (prefersSharedWorker && errorCode({ error }) === 'busy') {
            return 'skipped-busy';
          }
          throw error;
        }
        // Releasing the engine while we waited must not revive its Worker.
        if (epoch !== profileEpoch) {
          throw new LlamaCppBrowserError({ code: 'aborted' });
        }
      }
      // Inspect ownership, not progress. Tool callbacks can own the lane while
      // EngineState still says idle. Do not evict or wait behind another chat.
      if (laneReservations > 0) {
        return 'skipped-busy';
      }
      return run({
        ready: promiseAllKeyed({ model: accepted, options: acceptedOptions }),
        kind: 'operation',
        modelId,
        owner: undefined,
        signal,
        operation: async ({ worker, signal }) => {
          let acceptingProgress = true;
          const report: typeof progress = ({ progress: value }) => {
            if (signal.aborted || !acceptingProgress) {
              return;
            }
            progress({ progress: value });
            onProgress?.({ progress: value });
          };
          try {
            report({ progress: { phase: 'initializing', completed: 0, total: 0 } });
            const concreteOptions = await resolveGenerationOptions({ worker, options: await acceptedOptions, signal: undefined });
            if (signal.aborted) {
              throw new LlamaCppBrowserError({ code: 'aborted' });
            }
            reportDedicatedInference({ worker });
            await worker.prepareModel({ request: { ...await accepted, options: concreteOptions, debug: 'off' }, onProgress: report, signal });
            return 'ready' as const;
          } catch (error) {
            if (prefersSharedWorker && errorCode({ error }) === 'busy') {
              return 'skipped-busy' as const;
            }
            throw error;
          } finally {
            acceptingProgress = false;
          }
        },
      });
    },
    getProfileState: () => profileState,
    subscribeProfiles({ listener }) {
      profileListeners.add(listener);
      listener({ state: profileState });
      return () => {
        profileListeners.delete(listener);
      };
    },
    probeProfiles({ signal }) {
      if (signal?.aborted) {
        return Promise.reject(new LlamaCppBrowserError({ code: 'aborted' }));
      }
      if (client?.canReuse() && profileOwner === client && profileState.status === 'ready') {
        return waitForResult({ pending: Promise.resolve(profileState.capabilities), signal });
      }
      if (!profileProbe) {
        const pending = run({ ready: undefined, kind: 'probe', owner: undefined, signal: undefined, modelId: undefined, operation: ({ worker }) => ensureProfiles({ worker, signal: undefined, preferredProfile: undefined }) });
        profileProbe = pending;
        void pending.finally(() => {
          if (profileProbe === pending) {
            profileProbe = undefined;
          }
        }).catch(() => {});
      }
      return waitForResult({ pending: profileProbe, signal });
    },
    getState: () => ({ ...state }),
    getOptions: () => ({ ...options }),
    subscribeOptions({ listener }) {
      // Options are shared by all chats. Each observer receives its own snapshot.
      optionsListeners.add(listener);
      try {
        listener({ options: { ...options } });
      } catch (error) {
        optionsListeners.delete(listener);
        throw error;
      }
      return () => {
        optionsListeners.delete(listener);
      };
    },
    setOptions({ options: next }) {
      options = parseRuntimeOptions({ options: next });
      recordOfflineProfile({ profile: options.profile });
      for (const listener of optionsListeners) {
        try {
          listener({ options: { ...options } });
        } catch {
          // An advisory UI must not interrupt option changes or other observers.
          logDiagnostic({ diagnostic: { event: 'failed' } });
        }
      }
    },
    subscribe({ listener }) {
      listeners.add(listener);
      listener({ state: { ...state } });
      return () => {
        listeners.delete(listener);
      };
    },
    subscribeModelList: llamaCppBrowserModelFiles.subscribeModelList,
    listModelEntries: llamaCppBrowserModelFiles.listModelEntries,
    importModel: llamaCppBrowserModelFiles.importModel,
    importDirectory: llamaCppBrowserModelFiles.importDirectory,
    removeTemporaryModel: llamaCppBrowserModelFiles.removeTemporaryModel,
    removeModel: llamaCppBrowserModelFiles.removeModel,
    generate({ input, onEvent, signal }) {
      // Snapshot accepted inputs before waiting in the queue; Vue proxies never cross RPC.
      const initialRequest = acceptChatRequest({ request: generateInputSchema.parse({ ...input, options: { ...options } }), signal });
      return run({
        ready: initialRequest,
        kind: 'operation',
        modelId: input.modelId,
        owner: undefined,
        signal,
        operation: async ({ worker, signal }) => {
        // Only the Worker knows whether weights/context actually need preparation.
          const request = await initialRequest;
          progress({ progress: { phase: 'prefill', completed: 0, total: 0 }, awaitingSession: true });
          const concreteOptions = await resolveGenerationOptions({ worker, options: request.options, signal: undefined });
          if (signal.aborted) {
            throw new LlamaCppBrowserError({ code: 'aborted' });
          }
          reportDedicatedInference({ worker });
          return worker.generate({ request: { ...request, options: concreteOptions }, onEvent, onProgress: progress, signal });
        },
      });
    },
    generateAudio({ input, cancellationSignal, completionSignal, preview }) {
      const initialRequest = acceptModelRequest({ request: audioGenerationInputSchema.parse({ ...input, options: { ...options } }), signal: cancellationSignal });
      return run({
        ready: initialRequest,
        kind: 'operation',
        modelId: input.modelId,
        owner: undefined,
        signal: cancellationSignal,
        operation: async ({ worker, signal }) => {
          const request = await initialRequest;
          progress({ progress: { phase: 'initializing', completed: 0, total: 0 } });
          const concreteOptions = await resolveGenerationOptions({ worker, options: request.options, signal: undefined });
          if (signal.aborted) {
            throw new LlamaCppBrowserError({ code: 'aborted' });
          }
          reportDedicatedInference({ worker });
          return worker.generateAudio({ request: { ...request, options: concreteOptions }, onProgress: ({ progress: value }) => progress({ progress: value, audio: true }), cancellationSignal: signal, completionSignal, preview });
        },
      });
    },
    async runGenerationOperation({ modelId, signal, operation, onProgress }) {
      const reportOperation = ({ progress: value, awaitingSession }: { progress: Progress, awaitingSession?: true }): void => {
        progress({ progress: value, ...(awaitingSession && { awaitingSession }) });
        try {
          if (onProgress) {
            void Promise.resolve(onProgress({ progress: { ...value } })).catch(() => undefined);
          }
        } catch { /* Display observers cannot invalidate a healthy model. */ }
      };
      const acceptedModel = modelId === undefined
        ? undefined
        : acceptModelRequest({ request: { modelId: generateInputSchema.shape.modelId.parse(modelId) }, signal });
      const optionCapture = createOperationOptionsCapture({ options: { ...options }, kind: 'chat' });
      const capturedOptions = optionCapture.initial;
      let callbackCompleted = false;
      let observedFailure: { error: unknown } | undefined;
      try {
        await run({
          ready: capturedOptions,
          kind: 'operation',
          modelId,
          owner: undefined,
          signal,
          operation: async ({ worker, signal }) => {
            const acceptedOptions = await capturedOptions;
            const controller = new AbortController();
            const abort = () => controller.abort(signal.reason);
            signal.addEventListener('abort', abort, { once: true });
            if (signal.aborted) {
              abort();
            }
            let phase: 'open' | 'closed' = 'open';
            let pending: Promise<GenerationResult> | undefined;
            const generate: LlamaCppBrowserService['generate'] = ({ input, onEvent, signal }) => {
              switch (phase) {
              case 'open': break;
              case 'closed': throw new Error('The generation operation is closed.');
              default: {
                const exhaustive: never = phase;
                throw new Error(`Unknown operation phase: ${exhaustive}`);
              }
              }
              if (pending) {
                throw new LlamaCppBrowserError({ code: 'busy' });
              }
              if (observedFailure) {
                throw observedFailure.error;
              }
              if (controller.signal.aborted) {
                throw new LlamaCppBrowserError({ code: 'aborted' });
              }
              const acceptedInput = generateInputSchema.parse({ ...input, options: acceptedOptions });
              if (modelId !== undefined && acceptedInput.modelId !== modelId) {
                throw new LlamaCppBrowserError({ code: 'unsupported-input' });
              }
              const requestOptions = optionCapture.forMessages({ messages: acceptedInput.messages });
              const acceptedRequest = acceptedModel === undefined
                ? acceptModelRequest({ request: acceptedInput, signal })
                : acceptedModel.then(accepted => ({ ...acceptedInput, ...accepted }));
              void acceptedRequest.catch(() => {});
              const local = new AbortController();
              const sources = [...new Set([signal, controller.signal].filter(value => value !== undefined))];
              const removers = sources.map(source => {
                const forward = () => local.abort(source.reason);
                source.addEventListener('abort', forward, { once: true });
                if (source.aborted) {
                  forward();
                }
                return () => source.removeEventListener('abort', forward);
              });
              activeModelId = acceptedInput.modelId;
              pending = Promise.resolve().then(async () => {
                let acceptingProgress = true;
                const report = ({ progress: value }: { progress: Progress }): void => {
                  if (!acceptingProgress || local.signal.aborted) {
                    return;
                  }
                  reportOperation({ progress: value });
                };
                try {
                  if (local.signal.aborted) {
                    throw new LlamaCppBrowserError({ code: 'aborted' });
                  }
                  const request = await acceptedRequest;
                  local.signal.throwIfAborted();
                  reportOperation({ progress: { phase: 'prefill', completed: 0, total: 0 }, awaitingSession: true });
                  const concreteOptions = await resolveGenerationOptions({ worker, options: await requestOptions, signal: undefined });
                  if (local.signal.aborted) {
                    throw new LlamaCppBrowserError({ code: 'aborted' });
                  }
                  reportDedicatedInference({ worker });
                  return await worker.generate({ request: { ...request, options: concreteOptions }, onEvent, onProgress: report, signal: local.signal });
                } catch (error) {
                // A failed model request is not a user cancellation. Keep its error
                // visible to the consumer instead of aborting the delivery signal.
                  observedFailure = { error };
                  throw error;
                } finally {
                  acceptingProgress = false;
                  for (const remove of removers) {
                    remove();
                  }
                  pending = undefined;
                  activeModelId = modelId;
                }
              });
              // Own rejection even if a buggy operation returns before awaiting the request.
              void pending.catch(() => {});
              return pending;
            };
            let callbackFailure: { error: unknown } | undefined;
            try {
              await operation({ scope: { signal: controller.signal, generate } });
            } catch (error) {
              callbackFailure = { error };
            } finally {
              phase = 'closed';
              const running = pending;
              if (running) {
                controller.abort();
                await running.catch(() => {});
                callbackFailure ??= { error: new Error('The generation operation ended with a pending request.') };
              }
              signal.removeEventListener('abort', abort);
            }
            if (callbackFailure) {
              throw callbackFailure.error;
            }
            callbackCompleted = true;
            // The common consumer may have recorded a model failure as a result.
            // Let run retire the failed runtime, without replacing that recorded result.
            if (observedFailure) {
              throw observedFailure.error;
            }
          },
        });
      } catch (error) {
        if (!callbackCompleted || observedFailure === undefined) {
          throw error;
        }
      }
    },
    async runPerformanceOperation({ options, signal, operation }) {
      const optionCapture = createOperationOptionsCapture({ options, kind: 'measurement' });
      const acceptedOptions = optionCapture.initial;
      // Fail rather than silently warming behind an unrelated operation.
      if (laneReservations > 0) {
        throw new LlamaCppBrowserError({ code: 'busy' });
      }
      await run({
        ready: acceptedOptions,
        owner: undefined,
        kind: 'measurement',
        modelId: undefined,
        signal,
        operation: async ({ worker, signal }) => {
          const concreteOptions = await resolveGenerationOptions({ worker, options: await acceptedOptions, signal });
          reportDedicatedInference({ worker });
          const workerMode = prefersSharedWorker ? 'shared' : 'dedicated';
          const controller = new AbortController();
          const abort = () => controller.abort();
          signal.addEventListener('abort', abort, { once: true });
          if (signal.aborted) {
            abort();
          }
          let open = true;
          let pending: Promise<GenerationResult> | undefined;
          let failure: { error: unknown } | undefined;
          let completed: { output: GenerationResult, modelId: string, allocation: NonNullable<GenerationResult['contextUsage']>['modelAllocation'] } | undefined;
          let readingMemory = false;
          let discardMeasurementWorker = false;
          const generate: LlamaCppPerformanceScope['generate'] = ({ input, sequence, observation, q2Placement, swaCacheMode, promptLookup, samplingSeed, prefillMicrobatchWidth, gpuProfileProduction, qwen4DecodeMode, onVisionAdmission, onEvent, onSummary, onMemoryDiagnostics, onQwen4Optimization, onProgress, signal }) => {
            if (!open) {
              throw new Error('The performance operation is closed.');
            }
            if (pending || readingMemory) {
              throw new LlamaCppBrowserError({ code: 'busy' });
            }
            if (discardMeasurementWorker) {
              throw new LlamaCppBrowserError({ code: 'worker-failed' });
            }
            if (failure) {
              throw failure.error;
            }
            completed = undefined;
            const acceptedInput = generateInputSchema.parse({ ...input, options: concreteOptions });
            const requestOptions = optionCapture.forMessages({ messages: acceptedInput.messages });
            const acceptedRequest = acceptModelRequest({ request: acceptedInput, signal });
            const local = new AbortController();
            const abort = () => local.abort();
            const sources = [...new Set([signal, controller.signal])];
            for (const source of sources) {
              source.addEventListener('abort', abort, { once: true });
              if (source.aborted) {
                abort();
              }
            }
            activeModelId = acceptedInput.modelId;
            pending = Promise.resolve().then(async () => {
              try {
                local.signal.throwIfAborted();
                const request = await acceptedRequest;
                local.signal.throwIfAborted();
                const result = await worker.generate({
                  request: {
                    ...request,
                    options: { ...await requestOptions, profile: concreteOptions.profile },
                    measurement: {
                      sequence,
                      observation,
                      ...(q2Placement === undefined ? {} : { q2Placement }),
                      ...(swaCacheMode === undefined ? {} : { swaCacheMode }),
                      ...(promptLookup === undefined ? {} : { promptLookup }),
                      ...(samplingSeed === undefined ? {} : { samplingSeed }),
                      ...(prefillMicrobatchWidth === undefined ? {} : { prefillMicrobatchWidth }),
                      ...(gpuProfileProduction === undefined ? {} : { gpuProfileProduction }),
                      ...(qwen4DecodeMode === undefined ? {} : { qwen4DecodeMode }),
                    },
                  },
                  onVisionAdmission,
                  onEvent,
                  onSummary,
                  onMemoryDiagnostics,
                  onQwen4Optimization,
                  onProgress: ({ progress: value }) => {
                    progress({ progress: value });
                    onProgress?.({ progress: value });
                  },
                  signal: local.signal,
                });
                const output = { ...result, contextUsage: performanceContextUsage({ contextUsage: result.contextUsage }) };
                if (!local.signal.aborted) {
                  completed = { output, modelId: request.modelId, allocation: result.contextUsage?.modelAllocation };
                }
                return output;
              } catch (error) {
                failure = { error };
                throw error;
              } finally {
                for (const source of sources) {
                  source.removeEventListener('abort', abort);
                }
                pending = undefined;
                activeModelId = undefined;
              }
            });
            void pending.catch(() => {});
            return pending;
          };
          const readCompletedMemory: LlamaCppPerformanceScope['readTrialResidentMemory'] = async ({ output }) => {
            const attempt = completed;
            if (!open || pending || readingMemory || controller.signal.aborted || attempt?.output !== output || !worker.canReuse()) {
              return undefined;
            }
            completed = undefined;
            readingMemory = true;
            const stopped = Promise.withResolvers<undefined>();
            const stop = () => {
              discardMeasurementWorker = true;
              stopped.resolve(undefined);
            };
            controller.signal.addEventListener('abort', stop, { once: true });
            try {
              // Reuse the transport's bounded idle query. The trial clock has
              // already stopped and neither this query nor Stop waits on the GPU.
              const snapshot = await Promise.race([worker.inspectRuntimeMemory?.(), stopped.promise]);
              return open && !controller.signal.aborted && worker.canReuse()
                ? readTrialResidentMemory({ snapshot, modelId: attempt.modelId, allocation: attempt.allocation })
                : undefined;
            } catch (error) {
              if (error instanceof RuntimeControlTimeoutError && !controller.signal.aborted) {
                // The idle RPC may outlive its response deadline. Its Worker
                // cannot safely receive another timed call.
                discardMeasurementWorker = true;
                throw error;
              }
              return undefined;
            } finally {
              controller.signal.removeEventListener('abort', stop);
              readingMemory = false;
            }
          };
          try {
            await operation({ scope: { signal: controller.signal, options: concreteOptions, workerMode, generate, readTrialResidentMemory: readCompletedMemory } });
            if (failure) {
              throw failure.error;
            }
            if (pending) {
              throw new Error('The performance operation ended with a pending request.');
            }
          } finally {
            open = false;
            controller.abort();
            signal.removeEventListener('abort', abort);
            await pending?.catch(() => {});
            // Cleanup is outside trial timing. It is bounded by the client and
            // cannot overlap the next model, even when the user has pressed Stop.
            if (!prefersSharedWorker && !discardMeasurementWorker && worker.canReuse()) {
              await worker.releaseRuntime({ signal: undefined });
            }
          }
        },
      });
    },
    cancel() {
      if (readOnlyReservations > 0 || liveReservations > 0) {
        return;
      }
      activeController?.abort();
    },
    release() {
      if (readOnlyReservations > 0 || liveReservations > 0) {
        return;
      }
      activeController?.abort();
      if (client) {
        void retireWorker({ worker: client });
      }
      client = undefined;
      invalidateProfiles();
      publish({ next: { status: 'idle' } });
    },
  };

  function stopAndReleaseResources(): Promise<boolean> {
    if (manualRelease) {
      return manualRelease;
    }
    const worker = client;
    if (worker === undefined && laneReservations === 0) {
      return Promise.resolve(false);
    }
    const completion = Promise.withResolvers<boolean>();
    manualRelease = completion.promise;
    client = undefined;
    notifyResourceListeners();
    // A Shared release uses the current port while it still exists. Dedicated
    // workers can be retired directly, including during synchronous native work.
    stopAcceptedWork();
    async function finish(): Promise<boolean> {
      try {
        if (worker?.stopAndReleaseSharedRuntime) {
          await worker.stopAndReleaseSharedRuntime();
        }
      } finally {
        if (worker !== undefined) {
          await retireWorker({ worker }).outcome;
        }
        publish({ next: { status: 'idle' } });
      }
      return true;
    }
    void finish().then(completion.resolve, completion.reject).finally(() => {
      manualRelease = undefined;
      if (laneReservations === 0) {
        onIdle();
      }
      publishResourceStatus();
    });
    return completion.promise;
  }

  async function releaseLoadedModel({ modelId, idleOnly }: { modelId: string, idleOnly?: true }): Promise<ReleaseLoadedModelResult> {
    const worker = client;
    if (!worker?.getLoadedModels?.()?.modelIds?.includes(modelId)) {
      return 'idle';
    }
    if (manualRelease) {
      return 'busy';
    }
    if (idleOnly && (activeModelId === modelId || liveReservations > 0)) {
      return 'busy';
    }
    // An exact dedicated per-model route cannot own unrelated work. Retire its
    // transport so even an unresponsive native call stops without a reload.
    if (route?.type === 'dedicated' && route.residency === 'single' && route.modelId === modelId) {
      return await stopAndReleaseResources() ? 'released' : 'idle';
    }
    const matchingWork = activeModelId === modelId ? activeController : undefined;
    if (liveReservations > 0 && matchingWork === undefined) {
      return 'busy';
    }
    if (matchingWork === undefined && (activeModelId !== undefined || sharedWorkerBusy)
      && worker.getSharedWorkerName?.() !== undefined && worker.releaseSharedLoadedModel
      && !worker.getDedicatedLoadedModels?.()?.modelIds?.includes(modelId)) {
      // Admit the shared request now so it can reach a generation boundary.
      // New local work still observes this release in the lane's queue.
      laneReservations++;
      const released = worker.releaseSharedLoadedModel({ modelId, ...(idleOnly && { idleOnly }) }).finally(() => {
        laneReservations--;
        if (laneReservations === 0) {
          onIdle();
        }
        publishResourceStatus();
      });
      queue = queue.then(() => released).then(() => {}, () => {});
      publishResourceStatus();
      return released;
    }
    const activity = worker.getModelActivity?.();
    if (matchingWork === undefined && activeModelId !== undefined && worker.getSharedWorkerName?.() === undefined
      && (activity?.loadingModelIds.length || activity?.runningModelIds.length) && worker.releaseLoadedModel) {
      // The dedicated worker can service this request between weight loading
      // and context creation, before the generation occupying the lane ends.
      return worker.releaseLoadedModel({ modelId });
    }
    // Let unrelated work and scoped cleanup reach a safe model boundary.
    laneReservations++;
    let expired = false;
    const admission = Promise.withResolvers<ReleaseLoadedModelResult>();
    const timer = setTimeout(() => {
      expired = true;
      admission.resolve('busy');
    }, modelReleaseAdmissionMs);
    const released = queue.then(async (): Promise<ReleaseLoadedModelResult> => {
      clearTimeout(timer);
      if (expired) {
        return 'busy';
      }
      if (client !== worker) {
        return 'idle';
      }
      const outcomes = await Promise.allSettled([worker.releaseSharedLoadedModel?.({ modelId, ...(idleOnly && { idleOnly }) }), worker.releaseLoadedModel?.({ modelId })]);
      const results: (ReleaseLoadedModelResult | undefined)[] = [];
      for (const outcome of outcomes) {
        switch (outcome.status) {
        case 'fulfilled':
          results.push(outcome.value);
          break;
        case 'rejected': throw outcome.reason;
        default: {
          const exhaustive: never = outcome;
          throw new Error(String(exhaustive));
        }
        }
      }
      if (results.includes('busy')) {
        return 'busy';
      }
      return results.includes('released') ? 'released' : 'idle';
    }).finally(() => {
      laneReservations--;
      if (laneReservations === 0) {
        onIdle();
      }
      publishResourceStatus();
    });
    queue = released.then(() => {}, () => {});
    matchingWork?.abort(modelReleaseRequested);
    publishResourceStatus();
    return Promise.race([released, admission.promise]);
  }

  async function releaseForRestart({ signal }: { signal: AbortSignal | undefined }): Promise<void> {
    if (signal?.aborted) {
      throw new LlamaCppBrowserError({ code: 'aborted' });
    }
    if (laneReservations > 0 || manualRelease) {
      throw new LlamaCppBrowserError({ code: 'busy' });
    }
    const current = client;
    if (!prefersSharedWorker || current === undefined || !current.canReuse()) {
      service.release();
      return;
    }
    // A port disconnect alone cannot reset another tab's SharedWorker. Reserve
    // this lane while the shared owner decides whether native release is safe.
    laneReservations++;
    publishResourceStatus();
    const restarting = queue.then(async () => {
      await current.releaseRuntime({ signal });
      if (client === current) {
        client = undefined;
        invalidateProfiles();
        await retireWorker({ worker: current }).completed;
        publish({ next: { status: 'idle' } });
      }
    }).finally(() => {
      laneReservations--;
      if (laneReservations === 0) {
        onIdle();
      }
      publishResourceStatus();
    });
    queue = restarting.catch(() => {});
    await restarting;
  }

  /** Uses the existing native lane, but deliberately skips the writable-storage
   * capability probe. Model lookup inside generate is read-only; this entry point
   * never imports/downloads weights, changes settings or writes chat history. */
  async function generateReadOnlyLlamaCpp({ owner, input, onEvent, signal, onProgress }: { owner: ReadOnlyOwner, input: Parameters<LlamaCppBrowserService['generate']>[0]['input'], onEvent: Parameters<LlamaCppBrowserService['generate']>[0]['onEvent'], signal: Parameters<LlamaCppBrowserService['generate']>[0]['signal'], onProgress({ progress }: { progress: Progress }): void }): Promise<GenerationResult> {
    if (laneReservations !== 0) {
      throw new LlamaCppBrowserError({ code: 'busy' });
    }
    const accepted = acceptChatRequest({ request: generateInputSchema.parse({ ...input, debug: 'off', options: { ...options } }), signal });
    return run({
      ready: accepted,
      kind: 'read-only',
      modelId: input.modelId,
      owner,
      signal,
      operation: async ({ worker, signal }) => {
        progress({ progress: { phase: 'initializing', completed: 0, total: 0 } });
        const request = await accepted;
        const profile = await resolveRuntimeProfile({ profile: request.options.profile });
        signal.throwIfAborted();
        recordOfflineProfile({ profile });
        reportDedicatedInference({ worker });
        return worker.generate({
          request: { ...request, options: { ...request.options, profile } },
          onEvent,
          onProgress: ({ progress: value }) => {
            if (signal.aborted) {
              return;
            }
            progress({ progress: value });
            onProgress({ progress: value });
          },
          signal,
        });
      },
    });
  }


  /** Releasing is serialized with model operations but never acquires a Worker.
   * An operation queued before retirement may have taken over its cache by the
   * time we reach the lane; in that case that operation is its new owner. */
  function retireReadOnlyCache({ owner }: { owner: ReadOnlyOwner }): Promise<void> {
    laneReservations++;
    const predecessor = queue;
    const retiring = predecessor.then(() => {
      // Cancellation may already have detached this owner's Worker. Await only
      // its registered retirement; never retire a cache handed to another owner.
      if (cacheOwner !== owner) {
        return owner.worker ? retiringWorkers.get(owner.worker)?.outcome : undefined;
      }
      const retired = client;
      client = undefined;
      invalidateProfiles();
      const retirement = retired ? retireWorker({ worker: retired }).outcome : undefined;
      publish({ next: { status: 'idle' } });
      return retirement;
    }).finally(() => {
      laneReservations--;
      if (laneReservations === 0) {
        onIdle();
      }
      publishResourceStatus();
    });
    // Keep the serialization lane usable even if native disposal fails. The
    // disposal caller still receives the actual failure via `retiring`.
    queue = retiring.catch(() => {});
    publishResourceStatus();
    return retiring;
  }

  /** A local read-only owner, not a new RPC capability. Construction is lazy;
   * disposal aborts only this owner's calls and retires only its native cache. */
  function createReadOnlyClient() {
    const owner: ReadOnlyOwner = { worker: undefined };
    const lifetime = new AbortController();
    let pending = 0;
    let closing: Promise<void> | undefined;
    return {
      async generate({ input, onEvent, signal, onProgress }: { input: Parameters<LlamaCppBrowserService['generate']>[0]['input'], onEvent: Parameters<LlamaCppBrowserService['generate']>[0]['onEvent'], signal: Parameters<LlamaCppBrowserService['generate']>[0]['signal'], onProgress({ progress }: { progress: Progress }): void }): Promise<GenerationResult> {
        if (lifetime.signal.aborted) {
          throw new LlamaCppBrowserError({ code: 'aborted' });
        }
        const combined = signal ? AbortSignal.any([signal, lifetime.signal]) : lifetime.signal;
        pending++;
        try {
          const result = await generateReadOnlyLlamaCpp({ owner, input, onEvent, signal: combined, onProgress });
          combined.throwIfAborted();
          return result;
        } finally {
          pending--;
        }
      },
      dispose(): Promise<void> {
        if (closing) {
          return closing;
        }
        const completed = Promise.withResolvers<void>();
        closing = completed.promise;
        lifetime.abort();
        // No import, probe, Worker creation or wait for unrelated work if this
        // owner never acquired (or already handed over) the native cache.
        const retirement = pending > 0 || cacheOwner === owner
          ? retireReadOnlyCache({ owner })
          : owner.worker ? retiringWorkers.get(owner.worker)?.outcome ?? Promise.resolve() : Promise.resolve();
        void retirement.then(completed.resolve, completed.reject);
        return closing;
      },
    };
  }

  return {
    service,
    createReadOnlyClient,
    releaseForRestart,
    stopAndReleaseResources,
    releaseLoadedModel,
    isIdle: () => laneReservations === 0 && manualRelease === undefined,
    hasClient: () => client !== undefined,
    getSharedWorkerName: () => client?.getSharedWorkerName?.(),
    isSharedRuntimeBusy: () => client !== undefined && sharedWorkerBusy,
    getLoadedModels: () => client?.getLoadedModels?.(),
    getModelActivity: () => client?.getModelActivity?.(),
    async inspectRuntimeMemory() {
      if (laneReservations > 0 || manualRelease || sharedWorkerBusy) {
        return undefined;
      }
      const worker = client;
      const snapshot = await worker?.inspectRuntimeMemory?.();
      return worker === client && laneReservations === 0 && !manualRelease && !sharedWorkerBusy ? snapshot : undefined;
    },
  };
}

type WorkerLane = ReturnType<typeof createWorkerLane>;
type ObservedLane = { lane: WorkerLane, state: EngineState };
const observedLanes = new Set<ObservedLane>();
const routedLanes = new Map<string | undefined, ObservedLane>();
const discoveredResourceWorkers = new Map<string, ReturnType<typeof createSharedLlamaResourceClient>>();
let stopSharedResourceDiscovery: (() => void) | undefined;
const stateListeners = new Set<({ state }: { state: EngineState }) => void>();
const profileStateListeners = new Set<({ state }: { state: ProfileState }) => void>();
let state: EngineState = { status: 'idle' };
let visibleProfileState: ProfileState = { status: 'idle' };
let profileRoute: ObservedLane | undefined;

function getResourceWorkers() {
  const local = [...observedLanes].map(({ lane }) => lane);
  const connected = new Set(local.map(lane => lane.getSharedWorkerName()));
  const discovered = [...discoveredResourceWorkers].filter(([name]) => !connected.has(name)).map(([, worker]) => worker);
  return [...local, ...discovered];
}

function getResourceStatus(): BrowserInferenceResourceStatus {
  if (releasingResources || measurementCompletion || pendingWorkerRetirements.size > 0) {
    return 'busy';
  }
  if ([...observedLanes].some(({ lane }) => !lane.isIdle())) {
    return 'busy';
  }
  let hasResources = false;
  for (const worker of getResourceWorkers()) {
    if (worker.isSharedRuntimeBusy()) {
      return 'busy';
    }
    hasResources ||= worker.hasClient();
  }
  if (hasResources) {
    return 'resident';
  }
  return typeof Worker === 'function' ? 'idle' : 'unavailable';
}

function publishResourceStatus(): void {
  if (resourceListeners.size === 0) {
    return;
  }
  const next = getResourceStatus();
  if (next === previousResourceStatus) {
    return;
  }
  previousResourceStatus = next;
  notifyResourceListeners();
}

function notifyResourceListeners(): void {
  for (const listener of resourceListeners) {
    try {
      listener();
    } catch { /* Resource observers cannot interrupt an operation. */ }
  }
}

function updateSharedResourceDiscovery(): void {
  if (resourceListeners.size === 0 || workerPreferences.mode !== 'shared') {
    stopSharedResourceDiscovery?.();
    stopSharedResourceDiscovery = undefined;
    for (const worker of discoveredResourceWorkers.values()) {
      worker.close();
    }
    return;
  }
  if (stopSharedResourceDiscovery !== undefined) {
    return;
  }
  let stopped = false;
  const opening = new Map<string, { announcedAgain: boolean }>();
  function connect({ name }: { name: string }): void {
    const pending = { announcedAgain: false };
    opening.set(name, pending);
    function handleFailedAttachment(): void {
      if (opening.get(name) === pending) {
        opening.delete(name);
        // A ready Worker can announce again while the previous attempt is
        // timing out. Consume that signal once, without polling the Worker.
        if (!stopped && pending.announcedAgain) {
          connect({ name });
        }
      }
    }
    void import('@/features/llama-cpp-browser/worker/shared-resource-client').then(({ createSharedLlamaResourceClient }) => {
      if (stopped) {
        return;
      }
      const worker = createSharedLlamaResourceClient({
        name,
        onReady: () => opening.delete(name),
        onChange() {
          const mode = worker.hasClient() || worker.isSharedRuntimeBusy() ? 'shared' : undefined;
          setBrowserInferenceWorkerActualMode({ engine: llamaCppSharedWorkerEngine, owner: worker, mode, reason: undefined });
          if (getResourceWorkers().includes(worker)) {
            previousResourceStatus = getResourceStatus();
            notifyResourceListeners();
          }
        },
        onClose() {
          if (discoveredResourceWorkers.get(name) === worker) {
            discoveredResourceWorkers.delete(name);
            setBrowserInferenceWorkerActualMode({ engine: llamaCppSharedWorkerEngine, owner: worker, mode: undefined, reason: undefined });
            previousResourceStatus = getResourceStatus();
            notifyResourceListeners();
          }
          handleFailedAttachment();
        },
      });
      discoveredResourceWorkers.set(name, worker);
    }).catch(handleFailedAttachment);
  }
  const unsubscribe = observeSharedInferenceWorkers({
    engine: llamaCppSharedWorkerEngine,
    listener({ name, role }) {
      if (!isDiscoverableLlamaCppSharedWorkerName(name) || !name.startsWith(llamaCppSharedWorkerPageNamePrefix())
        || (role !== llamaCppSharedWorkerRole && role !== llamaCppSharedMultiResidentRole)) {
        return;
      }
      const pending = opening.get(name);
      if (pending !== undefined) {
        pending.announcedAgain = true;
      } else if (!discoveredResourceWorkers.has(name)) {
        connect({ name });
      }
    },
  });
  stopSharedResourceDiscovery = () => {
    stopped = true;
    opening.clear();
    unsubscribe();
  };
}

function canReadResourceMemory(): boolean {
  const status = getResourceStatus();
  switch (status) {
  case 'resident': return true;
  case 'unavailable': case 'idle': case 'busy': return false;
  default: {
    const exhaustive: never = status;
    throw new Error(String(exhaustive));
  }
  }
}

async function readResourceMemory() {
  if (!canReadResourceMemory()) {
    return undefined;
  }
  const workers = getResourceWorkers().filter(worker => worker.hasClient());
  const snapshots = await Promise.all(workers.map(worker => worker.inspectRuntimeMemory()));
  const measured = snapshots.filter(snapshot => snapshot !== undefined);
  if (measured.length !== snapshots.length || !canReadResourceMemory()) {
    return undefined;
  }
  return combineRuntimeMemory({ snapshots: measured });
}

export const llamaCppBrowserResources = {
  getStatus: getResourceStatus,
  getLoadedModels() {
    if (releasingResources || pendingWorkerRetirements.size > 0) {
      // A detached lane can still own native allocations until teardown settles.
      return undefined;
    }
    const workers = getResourceWorkers().filter(worker => worker.hasClient());
    const snapshots = workers.map(worker => worker.getLoadedModels()).filter(snapshot => snapshot !== undefined);
    return snapshots.length === workers.length ? combineWorkerLoadedModels({ snapshots }) : undefined;
  },
  getModelActivity() {
    const snapshots = getResourceWorkers().map(worker => worker.getModelActivity()).filter(snapshot => snapshot !== undefined);
    const { loadingModelIds, runningModelIds, modelAllocations } = combineWorkerModelActivity({ snapshots });
    return {
      loadingModels: loadingModelIds.map(modelId => ({ resourceId: modelId, modelId })),
      runningResourceIds: runningModelIds,
      ...(modelAllocations && { modelAllocations }),
    };
  },
  subscribe({ listener }) {
    if (resourceListeners.size === 0) {
      previousResourceStatus = getResourceStatus();
    }
    resourceListeners.add(listener);
    updateSharedResourceDiscovery();
    return () => {
      resourceListeners.delete(listener);
      updateSharedResourceDiscovery();
    };
  },
  async release() {
    if (releasingResources) {
      return 'busy';
    }
    releasingResources = true;
    publishResourceStatus();
    try {
      const releases = await Promise.allSettled(getResourceWorkers().map(worker => worker.stopAndReleaseResources()));
      if (releases.some(result => result.status === 'rejected')) {
        return 'failed';
      }
      return releases.some(result => result.status === 'fulfilled' && result.value) ? 'released' : 'idle';
    } finally {
      releasingResources = false;
      publishResourceStatus();
      notifyResourceListeners();
    }
  },
  async releaseModel({ resourceId, idleOnly }) {
    if (releasingResources) {
      return 'busy';
    }
    const releases = await Promise.allSettled(getResourceWorkers().map(worker => worker.releaseLoadedModel({ modelId: resourceId, ...(idleOnly && { idleOnly }) })));
    if (releases.some(result => result.status === 'rejected')) {
      if (idleOnly && releases.every(result => result.status === 'fulfilled' || result.reason instanceof RuntimeControlTimeoutError)) {
        return 'busy';
      }
      return 'failed';
    }
    if (releases.some(result => result.status === 'fulfilled' && result.value === 'busy')) {
      return 'busy';
    }
    return releases.some(result => result.status === 'fulfilled' && result.value === 'released') ? 'released' : 'idle';
  },
  inspectMemory: readResourceMemory,
  readMemorySnapshot: readResourceMemory,
} satisfies BrowserInferenceResourceControl;

function publishState({ next }: { next: EngineState }): void {
  switch (next.status) {
  case 'working':
    state = next;
    break;
  case 'idle': case 'error': case 'unavailable':
    state = [...observedLanes].find(({ state }) => state.status === 'working')?.state ?? next;
    break;
  default: {
    const exhaustive: never = next;
    throw new Error(String(exhaustive));
  }
  }
  for (const listener of stateListeners) {
    try {
      listener({ state: { ...state } });
    } catch { /* Observers cannot interrupt operations on another lane. */ }
  }
}

function publishProfileState({ next }: { next: ProfileState }): void {
  if (next === visibleProfileState || (next.status === 'idle' && visibleProfileState.status === 'idle')) {
    return;
  }
  visibleProfileState = next;
  for (const listener of profileStateListeners) {
    try {
      listener({ state: next });
    } catch { /* Observers cannot interrupt capability detection. */ }
  }
}

function observeLane({ route }: { route: LlamaCppWorkerRoute | undefined }): ObservedLane {
  const lane = createWorkerLane({ route, onIdle: applyWorkerPreferences });
  const observed: ObservedLane = { lane, state: lane.service.getState() };
  lane.service.subscribe({
    listener: ({ state }) => {
      observed.state = state;
      if (observedLanes.has(observed)) {
        publishState({ next: state });
      }
    },
  });
  lane.service.subscribeProfiles({
    listener: ({ state }) => {
      if (profileRoute === observed) {
        publishProfileState({ next: state });
      }
    },
  });
  observedLanes.add(observed);
  return observed;
}

function discardRoute({ modelId, observed }: { modelId: string | undefined, observed: ObservedLane }): void {
  routedLanes.delete(modelId);
  observedLanes.delete(observed);
  if (profileRoute === observed) {
    profileRoute = undefined;
    publishProfileState({ next: { status: 'idle' } });
  }
  observed.lane.service.release();
}

const baseline = observeLane({ route: undefined });
profileRoute = baseline;

function readWorkerPreferences() {
  const engine = 'llamaCppBrowser';
  const preferredMode = getBrowserInferenceWorkerMode({ engine });
  const placement = getLlamaCppBrowserModelPlacementPreference() ?? DEFAULT_LLAMA_CPP_BROWSER_MODEL_PLACEMENT;
  const mode = (() => {
    switch (preferredMode) {
    case 'dedicated': return preferredMode;
    case 'shared': {
      const availability = getBrowserInferenceWorkerAvailability({ engine });
      switch (availability.status) {
      case 'available': return preferredMode;
      case 'unavailable':
        switch (availability.reason) {
        case 'startup-failed': return preferredMode;
        case 'standalone': case 'missing-api': case 'not-implemented': return 'dedicated' as const;
        default: {
          const exhaustive: never = availability.reason;
          throw new Error(String(exhaustive));
        }
        }
      default: {
        const exhaustive: never = availability;
        throw new Error(String(exhaustive));
      }
      }
    }
    default: {
      const exhaustive: never = preferredMode;
      throw new Error(String(exhaustive));
    }
    }
  })();
  return {
    mode,
    placement,
  };
}

let workerPreferences = readWorkerPreferences();

/** A preference change cannot detach a Worker while an accepted generation or
 * live conversation owns its old route, including time spent waiting on tools. */
function applyWorkerPreferences(): void {
  const next = readWorkerPreferences();
  if (next.mode === workerPreferences.mode && next.placement === workerPreferences.placement) {
    return;
  }
  if ([...observedLanes].some(({ lane }) => !lane.isIdle())) {
    return;
  }
  workerPreferences = next;
  updateSharedResourceDiscovery();
  profileRoute = undefined;
  for (const [modelId, observed] of routedLanes) {
    discardRoute({ modelId, observed });
  }
  baseline.lane.service.release();
  publishProfileState({ next: { status: 'idle' } });
}

subscribeBrowserInferenceWorkerState({ listener: applyWorkerPreferences });

function selectLane({ modelId }: { modelId: string | undefined }): ObservedLane {
  applyWorkerPreferences();
  const { mode, placement } = workerPreferences;
  const { routeModelId, residency } = (() => {
    switch (placement) {
    case 'per_model': return { routeModelId: modelId, residency: 'single' as const };
    case 'per_engine': return { routeModelId: undefined, residency: 'multiple' as const };
    default: {
      const exhaustive: never = placement;
      throw new Error(String(exhaustive));
    }
    }
  })();
  let observed = routedLanes.get(routeModelId);
  if (observed === undefined) {
    observed = observeLane({
      route: {
        type: mode,
        modelId: routeModelId,
        residency,
        fileAccess: 'snapshot-opfs',
      },
    });
    routedLanes.set(routeModelId, observed);
  }
  return observed;
}

function selectService({ modelId }: { modelId: string | undefined }): WorkerLane['service'] {
  const observed = selectLane({ modelId });
  if (observed !== profileRoute) {
    profileRoute = observed;
    publishProfileState({ next: observed.lane.service.getProfileState() });
  }
  return observed.lane.service;
}

async function withMeasurementLane<T>({ workerMode, operation }: {
  workerMode: BrowserInferenceWorkerMode | undefined,
  operation: ({ lane }: { lane: WorkerLane }) => Promise<T>,
}): Promise<T> {
  switch (workerMode) {
  case 'dedicated': case undefined: return operation({ lane: baseline.lane });
  case 'shared': break;
  default: {
    const exhaustive: never = workerMode;
    throw new Error(String(exhaustive));
  }
  }
  if (__BUILD_MODE_IS_STANDALONE__ || typeof SharedWorker !== 'function') {
    throw new LlamaCppBrowserError({ code: 'unavailable' });
  }
  const observed = observeLane({
    route: { type: 'shared', modelId: undefined, residency: 'single', fileAccess: 'snapshot-opfs', measurement: true },
  });
  const { lane } = observed;
  try {
    return await operation({ lane });
  } finally {
    try {
      if (lane.hasClient()) {
        await lane.stopAndReleaseResources();
      }
    } finally {
      observedLanes.delete(observed);
      publishResourceStatus();
    }
  }
}

export const llamaCppBrowserService: LlamaCppBrowserService = {
  ...baseline.lane.service,
  runLiveSession: ({ modelId, instructions, tools, signal, onProgress, operation }) =>
    selectService({ modelId }).runLiveSession({ modelId, instructions, tools, signal, onProgress, operation }),
  prepareModel: ({ modelId, signal, onProgress, imageInput }) => selectService({ modelId }).prepareModel({ modelId, signal, onProgress, imageInput }),
  generate: ({ input, onEvent, signal }) => selectService({ modelId: input.modelId }).generate({ input, onEvent, signal }),
  generateAudio: ({ input, cancellationSignal, completionSignal, preview }) =>
    selectService({ modelId: input.modelId }).generateAudio({ input, cancellationSignal, completionSignal, preview }),
  runGenerationOperation: ({ modelId, signal, operation, onProgress }) =>
    selectService({ modelId }).runGenerationOperation({ modelId, signal, operation, onProgress }),
  runPerformanceOperation({ options, signal, operation, workerMode }) {
    if (measurementCompletion || [...observedLanes].some(({ lane }) => !lane.isIdle())) {
      return Promise.reject(new LlamaCppBrowserError({ code: 'busy' }));
    }
    const measurement = (async () => {
      try {
        await confirmMeasurementWorkerRelease({ signal });
      } catch (cause) {
        if (signal?.aborted) {
          throw new LlamaCppBrowserError({ code: 'aborted', cause });
        }
        throw new MeasurementWorkerReleaseError({ cause, previous: true });
      }
      return withMeasurementLane({
        workerMode,
        operation: ({ lane }) => lane.service.runPerformanceOperation({ options, signal, operation }),
      });
    })().finally(() => {
      measurementCompletion = undefined;
      publishResourceStatus();
    });
    // Ordinary requests use a different Worker, but still wait for the measured interval.
    measurementCompletion = measurement.then(() => {}, () => {});
    return measurement;
  },
  getState: () => ({ ...state }),
  subscribe({ listener }) {
    stateListeners.add(listener);
    listener({ state: { ...state } });
    return () => {
      stateListeners.delete(listener);
    };
  },
  getProfileState: () => visibleProfileState,
  subscribeProfiles({ listener }) {
    profileStateListeners.add(listener);
    listener({ state: llamaCppBrowserService.getProfileState() });
    return () => {
      profileStateListeners.delete(listener);
    };
  },
  probeProfiles({ signal, purpose, workerMode }) {
    switch (purpose) {
    case 'measurement': return withMeasurementLane({
      workerMode,
      operation: ({ lane }) => lane.service.probeProfiles({ signal }),
    });
    case undefined: return selectService({ modelId: undefined }).probeProfiles({ signal });
    default: {
      const exhaustive: never = purpose;
      throw new Error(String(exhaustive));
    }
    }
  },
  async restartRuntime({ modelId, signal }) {
    if (measurementCompletion) {
      throw new LlamaCppBrowserError({ code: 'busy' });
    }
    const { lane } = selectLane({ modelId });
    await lane.releaseForRestart({ signal });
    return selectService({ modelId }).probeProfiles({ signal });
  },
  cancel() {
    for (const { lane } of observedLanes) {
      lane.service.cancel();
    }
  },
  release() {
    baseline.lane.service.release();
    for (const [modelId, observed] of routedLanes) {
      if (observed.lane.isIdle()) {
        discardRoute({ modelId, observed });
      } else {
        observed.lane.service.release();
      }
    }
  },
};

export function createReadOnlyLlamaCppClient(): ReturnType<WorkerLane['createReadOnlyClient']> {
  const owners = new Map<WorkerLane, ReturnType<WorkerLane['createReadOnlyClient']>>();
  let closing: Promise<void> | undefined;
  return {
    async generate({ input, onEvent, onProgress, signal }) {
      if (closing) {
        throw new LlamaCppBrowserError({ code: 'aborted' });
      }
      const { lane } = selectLane({ modelId: input.modelId });
      let owner = owners.get(lane);
      if (owner === undefined) {
        owner = lane.createReadOnlyClient();
        owners.set(lane, owner);
      }
      return owner.generate({ input, onEvent, onProgress, signal });
    },
    dispose() {
      if (!closing) {
        closing = Promise.all([...owners.values()].map(owner => owner.dispose())).then(() => {});
        owners.clear();
      }
      return closing;
    },
  };
}

export const TEST_ONLY = {
};
