import { registerInferenceWorker } from '@/logic/browser-inference-worker-lifetime';
import { imageDiagnosticEnvelopeSchema, sanitizeImageLog, imageErrorContext, type ImageDiagnostic } from '@/features/stable-diffusion-cpp-browser/diagnostics';
import { releaseWorkerRemote, workerProxy, wrapWorkerRemote, subscribeWorkerNotifications, postWorkerNotification, type WorkerRemote } from '@/utils/worker-transport';
import { progressSchema, requestSchema, workerResultSchema, cancelControlSchema, previewSettingsSchema, previewControlSchema, previewFrameSchema, type PreviewSettings, type WorkerResult } from '@/features/stable-diffusion-cpp-browser/types';
import { createImageSessionKeys } from '@/features/stable-diffusion-cpp-browser/session-key';
import { imageResourceReleaseSchema, imageWorkerActivitySchema, sharedImageActivitySchema, sharedImageEngineBusyMessage, sharedImageResourcesReleasedSchema, sharedImageWorkerEngine, type ImageClient, type ImageReleaseReason, type ImageWorker, type ImageWorkerModelActivity, type Report, type SharedImageWorker } from './types';
import { getImageResourceMemory, imageEngineInspectionSchema, imageResourceMemorySchema, type ImageEngineInspection, type ImageResourceMemory } from '@/features/stable-diffusion-cpp-browser/engine-state';
import { SharedWorkerConnectionError, sharedWorkerStartupTimeoutMs, type SharedWorkerConnection } from '@/utils/shared-worker-connection';
import { getBrowserInferenceWorkerAvailability, getBrowserInferenceWorkerMode, setBrowserInferenceWorkerActualMode, setBrowserInferenceWorkerAvailability, subscribeBrowserInferenceWorkerState, type BrowserInferenceWorkerUnavailableReason } from '@/logic/browser-inference-worker-config';
import { z } from 'zod';
import { managedImageRequestSources, type ManagedImageSources } from './shared-model-source';
import type { BrowserInferenceWorkerMode } from '@/01-models/types';
import { openSharedImageWorker } from './shared-connection';

type Profile = Parameters<SharedImageWorker['probe']>[0]['profile'];
type WorkerResources = ImageWorkerModelActivity & { foreignInferenceActive: boolean };
type WorkerState = { modelKey: string, clientSessionId: string, profile: Profile, requestedWorkerMode: BrowserInferenceWorkerMode, closed: boolean, unsubscribe: (() => void)[], resources: WorkerResources } & (
  { mode: 'dedicated', endpoint: Worker, remote: WorkerRemote<ImageWorker> } |
  { mode: 'shared', endpoint: MessagePort, connection: SharedWorkerConnection<SharedImageWorker> }
);
type Active = { state: WorkerState, runId: number, revision: number, mode: PreviewSettings['mode'], enabled: boolean, cancelRequested: boolean,
  reject({ error }: { error: unknown }): void, diagnostic({ diagnostic }: { diagnostic: ImageDiagnostic }): void,
  preview: NonNullable<Parameters<ImageClient['generate']>[0]['onPreview']>, crash: EventListener };

/** Page-owned, lazy client. Success and safe cooperative cancellation retain a
 * compatible worker. Failure or forced abort retires it. No profiles are retried. */
export function createImageClient({ onReleased, onSharedResourcesReleased, onResourcesChanged, workerMode }: { onReleased?: () => void, onSharedResourcesReleased?: ({ resourceId }: { resourceId: string | undefined }) => void, onResourcesChanged?: () => void, workerMode?: 'dedicated' } = {}): ImageClient {
  const keys = createImageSessionKeys();
  const modeOwner = {};
  let disposed = false, state: WorkerState | undefined, active: Active | undefined, nextRun = 0, nextClientSession = 0;
  let opening: AbortController | undefined;
  let releasingResources = false;
  let lastRetired: ImageReleaseReason | undefined;
  function reportMode({ mode, reason }: { mode: WorkerState['mode'] | undefined, reason: BrowserInferenceWorkerUnavailableReason | undefined }): void {
    if (workerMode === undefined) {
      setBrowserInferenceWorkerActualMode({ engine: sharedImageWorkerEngine, mode, reason, owner: modeOwner });
    }
  }
  function readPreferredMode(): BrowserInferenceWorkerMode {
    return workerMode ?? getBrowserInferenceWorkerMode({ engine: sharedImageWorkerEngine });
  }
  function selectMode({ requestedWorkerMode }: { requestedWorkerMode: BrowserInferenceWorkerMode }) {
    switch (requestedWorkerMode) {
    case 'dedicated': return { mode: requestedWorkerMode, reason: undefined } as const;
    case 'shared': break;
    default: {
      const exhaustive: never = requestedWorkerMode;
      throw new Error(String(exhaustive));
    }
    }
    const availability = getBrowserInferenceWorkerAvailability({ engine: sharedImageWorkerEngine });
    switch (availability.status) {
    case 'unavailable': {
      switch (availability.reason) {
      case 'startup-failed': return { mode: requestedWorkerMode, reason: undefined } as const;
      case 'standalone': case 'missing-api': case 'not-implemented': return { mode: 'dedicated', reason: availability.reason } as const;
      default: {
        const exhaustive: never = availability.reason;
        throw new Error(String(exhaustive));
      }
      }
    }
    case 'available': return { mode: requestedWorkerMode, reason: undefined } as const;
    default: {
      const exhaustive: never = availability;
      throw new Error(String(exhaustive));
    }
    }
  }

  function modeChanged(): void {
    const preferredMode = readPreferredMode();
    if (state && !active && !opening && !releasingResources && state.requestedWorkerMode !== preferredMode) {
      if (state.mode === preferredMode) {
        state.requestedWorkerMode = preferredMode;
        reportMode({ mode: state.mode, reason: undefined });
      } else {
        retire({ target: state, reason: 'view-settings-changed' });
      }
    }
  }
  const unsubscribeMode = workerMode === undefined ? subscribeBrowserInferenceWorkerState({ listener: modeChanged }) : undefined;

  function notifyReleased(): void {
    try {
      onReleased?.();
    } catch { /* UI is observational */ }
  }

  function notifyResourcesChanged(): void {
    try {
      onResourcesChanged?.();
    } catch { /* UI is observational */ }
  }

  function forgetCurrent({ target, reason }: { target: WorkerState, reason: ImageReleaseReason }): void {
    if (state !== target) {
      return;
    }
    state = undefined;
    lastRetired = reason;
    reportMode({ mode: undefined, reason: undefined });
    notifyReleased();
  }

  function retire({ target, reason = 'failed' }: { target: WorkerState | undefined, reason?: ImageReleaseReason }): void {
    if (!target || target.closed) {
      return;
    }
    target.closed = true;
    for (const unsubscribe of target.unsubscribe) {
      unsubscribe();
    }
    switch (target.mode) {
    case 'dedicated':
      // Never wait for a response from a suspended native call.
      try {
        Promise.resolve(releaseWorkerRemote({ remote: target.remote })).catch(() => undefined);
      } catch { /* already gone */ }
      target.endpoint.terminate();
      break;
    case 'shared':
      target.connection.close();
      break;
    default: {
      const exhaustive: never = target;
      throw new Error(String(exhaustive));
    }
    }
    forgetCurrent({ target, reason });
  }
  function createDedicated({ modelKey, profile, requestedWorkerMode }: { modelKey: string, profile: Profile, requestedWorkerMode: BrowserInferenceWorkerMode }): WorkerState {
    const worker = new Worker(new URL('./entry.ts', import.meta.url), { type: 'module', name: 'stable-diffusion-cpp-browser' });
    let remote: WorkerRemote<ImageWorker>;
    try {
      remote = wrapWorkerRemote<ImageWorker>({ endpoint: worker });
    } catch (error) {
      worker.terminate();
      throw error;
    }
    const resources: WorkerResources = { foreignInferenceActive: false };
    const target: WorkerState = { mode: 'dedicated', endpoint: worker, remote, resources, modelKey, profile, requestedWorkerMode, clientSessionId: String(++nextClientSession), closed: false, unsubscribe: [] };
    subscribe({ target, errorTarget: worker });
    target.unsubscribe.push(registerInferenceWorker({
      engine: sharedImageWorkerEngine,
      stop() {
        if (active?.state === target) {
          active.reject({ error: new DOMException('Image Worker stopped', 'AbortError') });
        }
        retire({ target, reason: 'forced-abort' });
      },
    }));
    target.unsubscribe.push(subscribeWorkerNotifications({
      endpoint: target.endpoint,
      schema: imageWorkerActivitySchema,
      listener({ value }) {
        updateResources({ target: resources, foreignInferenceActive: false, activity: value });
      },
    }));
    return target;
  }

  function updateResources({ target, foreignInferenceActive, activity: { resourceId, loadingResourceId, runningResourceId, wasmCapacityBytes, buffers } }: { target: WorkerResources, foreignInferenceActive: boolean, activity: ImageWorkerModelActivity }): void {
    if (target.foreignInferenceActive === foreignInferenceActive && target.resourceId === resourceId && target.loadingResourceId === loadingResourceId && target.runningResourceId === runningResourceId && target.wasmCapacityBytes === wasmCapacityBytes && target.buffers?.gpuBytes === buffers?.gpuBytes && target.buffers?.cpuBytes === buffers?.cpuBytes) {
      return;
    }
    const foreignInferenceDrained = target.foreignInferenceActive && !foreignInferenceActive;
    target.foreignInferenceActive = foreignInferenceActive;
    target.resourceId = resourceId;
    target.loadingResourceId = loadingResourceId;
    target.runningResourceId = runningResourceId;
    target.wasmCapacityBytes = wasmCapacityBytes;
    target.buffers = buffers;
    if (state?.resources === target) {
      // The foreign run can replace the old context and then stop before loading its own.
      if (foreignInferenceDrained && resourceId === undefined && active === undefined) {
        notifyReleased();
      }
      notifyResourcesChanged();
    }
  }

  async function createShared({ modelKey, profile, signal }: { modelKey: string, profile: Profile, signal: AbortSignal }): Promise<WorkerState | undefined> {
    let connection: SharedWorkerConnection<SharedImageWorker>;
    try {
      connection = await openSharedImageWorker();
    } catch (error) {
      signal.throwIfAborted();
      if (error instanceof SharedWorkerConnectionError && (error.reason === 'closed' || error.reason === 'retired' || error.reason === 'startup-timeout')) {
        throw error;
      }
      setBrowserInferenceWorkerAvailability({ engine: sharedImageWorkerEngine, availability: { status: 'unavailable', reason: 'startup-failed' } });
      return undefined;
    }
    const resources: WorkerResources = { foreignInferenceActive: false };
    const stopActivity = subscribeWorkerNotifications({
      endpoint: connection.endpoint,
      schema: sharedImageActivitySchema,
      listener({ value }) {
        updateResources({ target: resources, foreignInferenceActive: value.active, activity: value });
      },
    });
    connection.signal.addEventListener('abort', stopActivity, { once: true });
    const stopProbe = () => connection.close();
    let probeTimedOut = false;
    const timeout = setTimeout(() => {
      probeTimedOut = true;
      stopProbe();
    }, sharedWorkerStartupTimeoutMs);
    signal.addEventListener('abort', stopProbe, { once: true });
    try {
      signal.throwIfAborted();
      const supported = z.boolean().parse(await connection.call({
        operation: ({ remote }) => remote.probe({ file: new File([new Uint8Array([42])], 'probe'), profile }),
      }));
      signal.throwIfAborted();
      connection.signal.throwIfAborted();
      if (!supported) {
        connection.close();
        return undefined;
      }
      setBrowserInferenceWorkerAvailability({ engine: sharedImageWorkerEngine, availability: { status: 'available' } });
    } catch (error) {
      connection.close();
      signal.throwIfAborted();
      if (probeTimedOut) {
        throw new SharedWorkerConnectionError({ reason: 'startup-timeout', cause: error });
      }
      if (error instanceof SharedWorkerConnectionError && (error.reason === 'closed' || error.reason === 'retired')) {
        throw error;
      }
      setBrowserInferenceWorkerAvailability({ engine: sharedImageWorkerEngine, availability: { status: 'unavailable', reason: 'startup-failed' } });
      return undefined;
    } finally {
      clearTimeout(timeout);
      signal.removeEventListener('abort', stopProbe);
    }
    const target: WorkerState = { mode: 'shared', endpoint: connection.endpoint, connection, resources, modelKey, profile, requestedWorkerMode: 'shared', clientSessionId: String(++nextClientSession), closed: false, unsubscribe: [] };
    target.unsubscribe.push(() => connection.signal.removeEventListener('abort', stopActivity), stopActivity);
    subscribe({ target, errorTarget: undefined });
    target.unsubscribe.push(subscribeWorkerNotifications({
      endpoint: connection.endpoint,
      schema: sharedImageResourcesReleasedSchema,
      listener({ value: { resourceId } }) {
        const currentResourceId = target.resources.resourceId;
        if (state === target && !target.closed && (resourceId === undefined || currentResourceId === undefined || currentResourceId === resourceId)) {
          try {
            onSharedResourcesReleased?.({ resourceId });
          } finally {
            notifyReleased();
          }
        }
      },
    }));
    function closed(): void {
      if (active?.state === target) {
        active.reject({ error: connection.signal.reason });
      }
      retire({ target });
    }
    connection.signal.addEventListener('abort', closed, { once: true });
    target.unsubscribe.push(() => connection.signal.removeEventListener('abort', closed));
    return target;
  }

  function subscribe({ target, errorTarget }: { target: WorkerState, errorTarget: Worker | undefined }): void {
    target.unsubscribe.push(subscribeWorkerNotifications({
      endpoint: target.endpoint,
      schema: imageDiagnosticEnvelopeSchema,
      listener({ value }) {
        if (target.closed) {
          return;
        }
        if (active?.state === target) {
          const runId = value.diagnostic.fields.runId;
          if (runId === undefined || runId === active.runId) {
            active.diagnostic({ diagnostic: value.diagnostic });
          }
        } else if (value.diagnostic.event === 'failed' || (value.diagnostic.event === 'gpu' && /^(?:uncaptured GPU error:|device lost:|GPU error scope:)/.test(value.diagnostic.message ?? ''))) {
          retire({ target });
        }
      },
    }));
    target.unsubscribe.push(subscribeWorkerNotifications({
      endpoint: target.endpoint,
      schema: previewFrameSchema,
      listener({ value }) {
        if (target.closed || active?.state !== target || value.runId !== active.runId || value.revision !== active.revision || active.cancelRequested || !active.enabled || value.mode !== active.mode) {
          return;
        }
        try {
          active.preview({ frame: value });
        } catch { /* UI is observational */ }
      },
    }));
    const crash: EventListener = event => {
      if (active?.state === target) {
        active.crash(event);
      } else {
        retire({ target });
      }
    };
    if (errorTarget) {
      errorTarget.addEventListener('error', crash);
      errorTarget.addEventListener('messageerror', crash);
      target.unsubscribe.push(() => {
        errorTarget.removeEventListener('error', crash);
        errorTarget.removeEventListener('messageerror', crash);
      });
    }
  }
  function release({ reason = 'explicit-release' }: { reason?: ImageReleaseReason } = {}): void {
    opening?.abort();
    const target = state;
    if (active && active.state === target) {
      active.reject({ error: new DOMException('Image runtime released', 'AbortError') });
    }
    if (target?.mode === 'shared' && !active && (reason === 'explicit-release' || reason === 'retention-disabled')) {
      // Release only residence attached to this port, which the shared
      // owner may retain if another attached port still uses it.
      forgetCurrent({ target, reason });
      const timeout = setTimeout(() => retire({ target, reason }), sharedWorkerStartupTimeoutMs);
      void target.connection.call({ operation: ({ remote }) => remote.releaseResident() }).catch(() => undefined).finally(() => {
        clearTimeout(timeout);
        retire({ target, reason });
      });
      return;
    }
    retire({ target, reason });
  }
  async function releaseResources({ resourceId, idleOnly }: { resourceId: string | undefined, idleOnly?: true }): ReturnType<NonNullable<ImageClient['releaseResources']>> {
    const target = state;
    if (resourceId !== undefined && target?.resources.resourceId !== resourceId) {
      return 'idle';
    }
    if (releasingResources || (idleOnly && active) || (opening && resourceId !== undefined)) {
      return 'busy';
    }
    if (opening) {
      release({ reason: 'explicit-release' });
      return 'released';
    }
    if (disposed || !target || target.closed) {
      return 'idle';
    }
    switch (target.mode) {
    case 'dedicated':
      release({ reason: 'explicit-release' });
      return 'released';
    case 'shared': {
      releasingResources = true;
      const runId = nextRun;
      const timeout = Promise.withResolvers<'failed'>();
      const deadlineAt = Date.now() + sharedWorkerStartupTimeoutMs;
      const timer = setTimeout(() => timeout.resolve('failed'), sharedWorkerStartupTimeoutMs);
      try {
        const acknowledgement = target.connection.call({ operation: ({ remote }) => remote.releaseResources({ resourceId, deadlineAt, ...(idleOnly && { idleOnly }) }) }).then(response => {
          const result = imageResourceReleaseSchema.parse(response);
          const currentResourceId = target.resources.resourceId;
          // A late acknowledgement belongs to the resource and run that requested it.
          const matchingRelease = resourceId === undefined ? result !== 'busy'
            : result === 'released' && (currentResourceId === undefined || currentResourceId === resourceId);
          if (state === target && nextRun === runId && matchingRelease) {
            notifyReleased();
          }
          return result;
        });
        return await Promise.race([acknowledgement, timeout.promise]);
      } catch {
        return 'failed';
      } finally {
        clearTimeout(timer);
        releasingResources = false;
        modeChanged();
      }
    }
    default: {
      const exhaustive: never = target;
      throw new Error(String(exhaustive));
    }
    }
  }

  const client: ImageClient = {
    getSharedInferenceActive: () => state?.resources.foreignInferenceActive ?? false,
    hasSharedWorkerConnection: () => state?.mode === 'shared',
    getLoadedModelResourceId: () => state?.resources.resourceId,
    getNativeModelActivity: () => state?.resources,
    releaseResources: () => releaseResources({ resourceId: undefined }),
    releaseModel: ({ resourceId, idleOnly }) => releaseResources({ resourceId, idleOnly }),
    async inspectResourceMemory({ resourceId }) {
      const target = state;
      if (disposed || active || opening || releasingResources || !target || target.closed || target.resources.resourceId !== resourceId || target.resources.foreignInferenceActive) {
        return undefined;
      }
      let memory: ImageResourceMemory | undefined;
      switch (target.mode) {
      case 'dedicated':
        memory = getImageResourceMemory({ inspection: await client.inspectEngine() });
        break;
      case 'shared': {
        const result = await target.connection.call({ operation: ({ remote }) => remote.inspectResourceMemory({ resourceId }) });
        memory = imageResourceMemorySchema.optional().parse(result);
        break;
      }
      default: {
        const exhaustive: never = target;
        throw new Error(String(exhaustive));
      }
      }
      return state === target && !active && !releasingResources && target.resources.resourceId === resourceId && !target.resources.foreignInferenceActive ? memory : undefined;
    },
    async inspectEngine() {
      if (disposed) {
        return { status: 'unavailable', reason: 'released' };
      }
      if (active || opening || releasingResources) {
        return { status: 'unavailable', reason: 'busy' };
      }
      const target = state;
      if (!target || target.closed) {
        return { status: 'unavailable', reason: 'not-loaded' };
      }
      try {
        let inspection: Promise<ImageEngineInspection>;
        switch (target.mode) {
        case 'dedicated': inspection = target.remote.inspectEngine();
          break;
        case 'shared': inspection = target.connection.call<ImageEngineInspection>({ operation: ({ remote }) => remote.inspectEngine() });
          break;
        default: {
          const exhaustive: never = target;
          throw new Error(String(exhaustive));
        }
        }
        const result = imageEngineInspectionSchema.parse(await inspection);
        if (disposed || target.closed || state !== target) {
          return { status: 'unavailable', reason: 'released' };
        }
        if (active) {
          return { status: 'unavailable', reason: 'busy' };
        }
        if (result.status === 'failed' && result.disposition === 'retire-worker') {
          retire({ target });
        }
        return result;
      } catch (error) {
        if (disposed || target.closed || state !== target) {
          return { status: 'unavailable', reason: 'released' };
        }
        return { status: 'failed', disposition: 'retryable', message: (error instanceof Error ? error.message : String(error)).slice(0, 1024) };
      }
    },
    async generate({ request: rawRequest, signal, onProgress, onPreview, onDiagnostic }) {
      if (disposed || active || opening || releasingResources) {
        throw new Error('Image client is disposed or busy');
      }
      signal.throwIfAborted();
      const parsedRequest = requestSchema.parse(rawRequest), profile = parsedRequest.artifact.profile;
      const requestedWorkerMode = readPreferredMode();
      // Managed sources identify the context across ports. Other captured
      // Files use a connection-local session ID tied to their object identity.
      let managedSources: ManagedImageSources | undefined;
      switch (requestedWorkerMode) {
      case 'dedicated': break;
      case 'shared': managedSources = managedImageRequestSources({ request: parsedRequest });
        break;
      default: {
        const exhaustive: never = requestedWorkerMode;
        throw new Error(String(exhaustive));
      }
      }
      const modelKey = keys.key({ request: parsedRequest, allowLibrarySourceReuse: requestedWorkerMode === 'dedicated', managedSources });
      const selected = selectMode({ requestedWorkerMode });
      let fallbackReason: BrowserInferenceWorkerUnavailableReason | undefined = selected.reason;
      const previousState = state;
      if (state && (state.mode === 'shared' && selected.mode === 'dedicated' || state.mode === 'dedicated' && (state.profile !== profile || state.modelKey !== modelKey))) {
        retire({ target: state, reason: 'context-key-changed' });
      }
      const changedSharedProfile = state?.mode === 'shared' && state.profile !== profile;
      const changedSharedModel = state?.mode === 'shared' && !changedSharedProfile && state.modelKey !== modelKey;
      if (state && changedSharedModel) {
        state.modelKey = modelKey;
        state.clientSessionId = String(++nextClientSession);
      }
      // Keep a normal owner until its replacement has attached to the same Shared Worker.
      if (selected.mode === 'shared' && (state?.mode !== 'shared' || changedSharedProfile)) {
        const preparation = new AbortController();
        opening = preparation;
        try {
          const openingSignal = AbortSignal.any([signal, preparation.signal]);
          const target = await createShared({ modelKey, profile, signal: openingSignal });
          if (openingSignal.aborted) {
            retire({ target, reason: 'forced-abort' });
            openingSignal.throwIfAborted();
          }
          if (target === undefined) {
            if (changedSharedProfile) {
              retire({ target: state, reason: 'context-key-changed' });
            }
            // A retry may fail for this realm again. Keep the compatible
            // Dedicated model for subsequent requests using the fallback.
            fallbackReason = 'startup-failed';
          } else {
            retire({ target: state, reason: 'context-key-changed' });
            state = target;
            notifyResourcesChanged();
          }
        } finally {
          opening = undefined;
        }
      }
      const reused = state !== undefined && state === previousState && !changedSharedModel;
      const workerReason = reused ? 'same-session-key' : changedSharedModel ? 'context-key-changed' : lastRetired ?? 'first-use';
      state ??= createDedicated({ modelKey, profile, requestedWorkerMode });
      state.requestedWorkerMode = requestedWorkerMode;
      const target = state, request = { ...parsedRequest, runId: ++nextRun, sessionId: target.clientSessionId };
      const began = performance.now();
      let lastMessage = began, lastStage: ImageDiagnostic['stage'] = 'worker', firstFailureStage: ImageDiagnostic['stage'] | undefined;
      let closed = false;
      const secrets = [request.parameters.prompt, request.parameters.negativePrompt, request.parameters.modelArguments], failureContext: string[] = [];
      function publish({ diagnostic }: { diagnostic: ImageDiagnostic }): void {
        if (closed || disposed || signal.aborted) {
          return;
        }
        try {
          onDiagnostic?.({ diagnostic });
        } catch { /* observational */ }
        switch (request.debug) {
        case 'on': try {
          console.log('[stable-diffusion-cpp-browser] ' + JSON.stringify(diagnostic));
        } catch { /* observational */ }
          break;
        case 'off': case undefined: break;
        default: {
          const exhaustive: never = request.debug;
          throw new Error(String(exhaustive));
        }
        }
      }
      function remember({ message }: { message: string }): void {
        const safe = sanitizeImageLog({ message, secrets });
        if (safe && failureContext.at(-1) !== safe) {
          failureContext.push(safe);
        }
        if (failureContext.length > 8) {
          failureContext.shift();
        }
      }
      const stopped = Promise.withResolvers<never>();
      const gpuFailure = Symbol('image GPU failure');
      const operation: Active = {
        state: target,
        runId: request.runId,
        revision: 0,
        cancelRequested: false,
        mode: request.preview.mode,
        enabled: request.preview.enabled,
        reject: ({ error }) => stopped.reject(error),
        diagnostic({ diagnostic }) {
          if (closed) {
            return;
          }
          lastMessage = performance.now();
          switch (diagnostic.event) {
          case 'start': case 'complete': case 'progress': lastStage = diagnostic.stage;
            break;
          case 'failed':
            if (diagnostic.message) {
              remember({ message: diagnostic.message });
            }
            firstFailureStage ??= (() => {
              switch (diagnostic.stage) {
              case 'worker': return lastStage;
              case 'runtime-fetch': case 'runtime-init': case 'model-header': case 'model-load': case 'generation':
              case 'sampling': case 'decoding': case 'encoding': case 'cleanup': return diagnostic.stage;
              default: {
                const exhaustive: never = diagnostic.stage;
                throw new Error(String(exhaustive));
              }
              }
            })();
            if (diagnostic.fields.kind === 'preview-control' || diagnostic.fields.kind === 'cancel-control') {
              stopped.reject(new Error(diagnostic.message ?? 'Preview control failed'));
            }
            break;
          case 'gpu':
            if (diagnostic.message && /^(?:uncaptured GPU error:|device lost:|GPU error scope:)/.test(diagnostic.message)) {
              firstFailureStage ??= diagnostic.stage;
              remember({ message: diagnostic.message });
              // A GPU failure must never be converted to a successful retained
              // cancellation, even if the native operation subsequently returns.
              stopped.reject(gpuFailure);
            }
            break;
          case 'request': case 'native': case 'file-summary': case 'file-read': case 'waiting': case 'cancelled': case 'dropped': break;
          default: {
            const exhaustive: never = diagnostic.event;
            throw new Error(String(exhaustive));
          }
          }
          publish({ diagnostic });
        },
        preview({ frame }) {
          if (!closed && !operation.cancelRequested && !disposed && !signal.aborted) {
            onPreview?.({ frame });
          }
        },

        crash(event) {
          const frames = event instanceof ErrorEvent ? imageErrorContext({ error: event.error }).wasmFrames : '';
          const message = event instanceof ErrorEvent ? event.message : '';
          stopped.reject(new Error([`Image Worker failed: stage=${firstFailureStage ?? lastStage}, profile=${request.artifact.profile}, source=${request.artifact.modulePath.split('/')[1]}`,
            ...failureContext, ...(message ? [sanitizeImageLog({ message, secrets })] : []), ...(frames ? [`Wasm frames: ${frames}`] : []),
            event.type === 'messageerror' ? 'Worker message could not be decoded. Its runtime has been released.' : 'Its runtime has been released.'].join('\n')));
        },
      };
      active = operation;
      reportMode({ mode: target.mode, reason: fallbackReason });
      const abort = () => {
        stopped.reject(new DOMException('Image generation cancelled', 'AbortError'));
        retire({ target, reason: 'forced-abort' });
      };
      signal.addEventListener('abort', abort, { once: true });
      const heartbeat = setInterval(() => publish({ diagnostic: { event: 'waiting', stage: lastStage, elapsedMs: performance.now() - began, fields: { workerSilentMs: performance.now() - lastMessage } } }), 5000);
      try {
        if (signal.aborted) {
          abort();
        }
        const report = workerProxy<Report>({
          value: ({ event }) => {
            const parsed = progressSchema.safeParse(event);
            if (parsed.success && !closed && active === operation && !signal.aborted && !disposed) {
              try {
                onProgress({ event: parsed.data });
              } catch { /* observational */ }
            }
          },
        });
        let generated: Promise<WorkerResult>;
        switch (target.mode) {
        case 'dedicated': generated = target.remote.generate(request, report);
          break;
        case 'shared': generated = target.connection.call<WorkerResult>({ operation: ({ remote }) => remote.generate({ request, managedSources }, report) });
          break;
        default: {
          const exhaustive: never = target;
          throw new Error(String(exhaustive));
        }
        }
        // Queue the generate command before callbacks may request a live update.
        // Worker endpoint ordering then preserves even an immediate ON/OFF.
        publish({ diagnostic: { event: 'start', stage: 'worker', elapsedMs: 0, fields: { profile: request.artifact.profile } } });
        switch (request.debug) {
        case 'on': publish({
          diagnostic: {
            event: 'native',
            stage: 'worker',
            elapsedMs: Math.max(0, performance.now() - began),
            fields: {
              metric: 'worker-selection',
              perfVersion: 1,
              runId: request.runId,
              reusedWorker: reused,
              reason: workerReason,
              workerType: target.mode,
              ...(fallbackReason === undefined ? {} : { fallbackReason }),
            },
          },
        });
          break;
        case 'off': case undefined: break;
        default: {
          const exhaustive: never = request.debug;
          throw new Error(String(exhaustive));
        }
        }
        const result = await Promise.race([generated, stopped.promise]);
        const response = workerResultSchema.parse(result);
        if ('cancelled' in response) {
          return response;
        }
        if (operation.cancelRequested) {
          return { cancelled: true, modelResident: true };
        }
        if (response.width !== request.parameters.width || response.height !== request.parameters.height) {
          throw new Error('Image response dimensions differ from request');
        }
        return response;
      } catch (caught) {
        const error = caught === gpuFailure ? new Error([
          `Image Worker failed: stage=${firstFailureStage ?? lastStage}, profile=${request.artifact.profile}, source=${request.artifact.modulePath.split('/')[1]}`,
          ...failureContext, 'Its runtime has been released.',
        ].join('\n')) : caught;
        if (target.mode !== 'shared' || !(error instanceof Error) || error.message !== sharedImageEngineBusyMessage) {
          retire({ target });
        }
        const cancelled = signal.aborted || disposed || error instanceof DOMException && error.name === 'AbortError';
        try {
          onDiagnostic?.({
            diagnostic: {
              event: cancelled ? 'cancelled' : 'failed',
              stage: firstFailureStage ?? lastStage,
              elapsedMs: performance.now() - began,
              message: cancelled ? undefined : sanitizeImageLog({ message: error instanceof Error ? error.message : String(error), secrets }),
              fields: {},
            },
          });
        } catch { /* observational */ }
        throw error;
      } finally {
        closed = true;
        clearInterval(heartbeat);
        signal.removeEventListener('abort', abort);
        if (active === operation) {
          active = undefined;
        }
        modeChanged();
      }
    },
    cancel() {
      if (!active || disposed || active.state.closed || active.cancelRequested) {
        return;
      }
      active.cancelRequested = true;
      try {
        postWorkerNotification({
          endpoint: active.state.endpoint,
          schema: cancelControlSchema,
          value: { type: 'naidan-image-cancel-v1', runId: active.runId },
        });
      } catch (error) {
        active.reject({ error });
        retire({ target: active.state });
      }
    },
    updatePreview({ settings }) {
      const parsed = previewSettingsSchema.safeParse(settings);
      if (!parsed.success || !active || active.cancelRequested || disposed || active.state.closed || parsed.data.mode !== active.mode) {
        return;
      }
      const control = { type: 'naidan-image-preview-control-v1' as const, runId: active.runId, revision: ++active.revision, settings: parsed.data };
      active.enabled = parsed.data.enabled;
      postWorkerNotification({ endpoint: active.state.endpoint, schema: previewControlSchema, value: control });
    },
    release,
    dispose() {
      if (disposed) {
        return;
      }
      disposed = true;
      unsubscribeMode?.();
      release({ reason: 'page-exit' });
    },
  };
  return client;
}

export const TEST_ONLY = {
};
