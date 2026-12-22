import { speechError, speechFailure, SpeechRuntimeError } from '@/features/speech-cpp-browser/types';
import { createSpeechRecognitionWorker } from '@/features/speech-cpp-browser/recognition/worker/recognition-worker';
import { postWorkerNotification, subscribeWorkerNotifications, type WorkerServerApi } from '@/utils/worker-transport';
import type { SharedWorkerServerConnection } from '@/utils/shared-worker-connection';
import { createSpeechDialogueWorker } from './dialogue-worker';
import { speechStateEnvelopeSchema, type SpeechWorkerLoadRequest } from './protocol';
import { sharedSpeechCancelSchema, sharedSpeechModelResourceReleaseRequestSchema, sharedSpeechReferenceSchema, sharedSpeechReleaseRequestSchema, sharedSpeechResourceActivityNotificationSchema, type SharedDialogueWorker, type SharedRecognitionWorker, type SharedSpeechModelResource, type SharedSpeechResourceActivity, type SharedSpeechResourcesWorker } from './shared-protocol';
import { createSharedSpeechRole } from './shared-role';

type Role = ReturnType<typeof createSharedSpeechRole>;

function bindConnection({ role, connection }: { role: Role, connection: SharedWorkerServerConnection }): void {
  const unsubscribe = subscribeWorkerNotifications({
    endpoint: connection.endpoint,
    schema: sharedSpeechCancelSchema,
    listener({ value }) {
      role.assertBinding({ connection, modelGeneration: value.modelGeneration });
      const reservation = role.active();
      if (reservation?.connection === connection && reservation.kind === 'inference') {
        reservation.cancel();
      }
    },
  });
  connection.signal.addEventListener('abort', () => {
    unsubscribe();
    role.disconnect({ connection });
  }, { once: true });
}

export function createSharedSpeechApi({ artifact, baseUrl, advertiseResources, retireRuntime }: { artifact: SpeechWorkerLoadRequest['artifact'], baseUrl: string, advertiseResources: (({ signal }: { signal: AbortSignal }) => () => void) | undefined, retireRuntime: (() => void) | undefined }) {
  let clearing: Promise<'idle' | 'released'> | undefined;
  let clearingUnowned: Promise<void> | undefined;
  let retired = false;
  const workerInstanceId = crypto.randomUUID();
  let activity: SharedSpeechResourceActivity = { workerInstanceId, revision: 0, running: false, loadedModelCount: 0 };
  const connections = new Set<SharedWorkerServerConnection>();
  const resourceObservers = new Set<SharedWorkerServerConnection>();
  let discovery: { lifetime: AbortController, announce: (() => void) | undefined } | undefined;
  const isReleasingResources = () => clearing !== undefined;
  const dialogueRole = createSharedSpeechRole({ artifact, baseUrl, isReleasingResources, onActivityChange: publishResourceActivity });
  const dialogue = createSpeechDialogueWorker({
    onBuffers: publishResourceActivity,
    endpoint: dialogueRole.endpoint,
    onState({ state }) {
      const reservation = dialogueRole.active();
      if (state.failure !== undefined) {
        dialogueRole.invalidate({ replyTo: undefined });
      }
      switch (state.phase) {
      case 'failed': case 'completed': {
        if (state.failure !== undefined) {
          // The dialogue worker reports failure after its model cleanup.
          dialogueRole.modelReleased();
        }
        if (reservation === undefined) {
          break;
        }
        const { kind } = reservation;
        switch (kind) {
        case 'inference':
          void dialogue.waitForInput().then(reservation.finish);
          break;
        case 'activation': case 'unload': break;
        default: {
          const exhaustive: never = kind;
          throw new Error(String(exhaustive));
        }
        }
        break;
      }
      case 'unloaded': case 'loading_model': case 'ready': case 'starting': case 'running': case 'stopping': case 'disposed': break;
      default: {
        const exhaustive: never = state.phase;
        throw new Error(String(exhaustive));
      }
      }
    },
  });
  const recognitionRole = createSharedSpeechRole({ artifact, baseUrl, isReleasingResources, onActivityChange: publishResourceActivity });
  const recognition = createSpeechRecognitionWorker({ onBuffers: publishResourceActivity, endpoint: recognitionRole.endpoint });

  function publishResourceActivity(): void {
    const running = dialogueRole.active()?.kind === 'inference' || recognitionRole.active()?.kind === 'inference';
    const dialogueModelGeneration = dialogueRole.getNativeModelGeneration();
    const recognitionModelGeneration = recognitionRole.getNativeModelGeneration();
    const dialogueLoadingModelGeneration = dialogueRole.getLoadingModelGeneration();
    const recognitionLoadingModelGeneration = recognitionRole.getLoadingModelGeneration();
    const dialogueRunningModelGeneration = dialogueRole.getRunningModelGeneration();
    const recognitionRunningModelGeneration = recognitionRole.getRunningModelGeneration();
    const dialogueBuffers = (dialogueModelGeneration ?? dialogueLoadingModelGeneration) !== undefined ? dialogue.readBuffers() : undefined;
    const recognitionBuffers = (recognitionModelGeneration ?? recognitionLoadingModelGeneration) !== undefined ? recognition.readBuffers() : undefined;
    const dialogueWasmCapacityBytes = dialogueModelGeneration !== undefined && dialogueRole.active() === undefined ? dialogue.readWasmCapacityBytes() : undefined;
    const recognitionWasmCapacityBytes = recognitionModelGeneration !== undefined && recognitionRole.active() === undefined ? recognition.readWasmCapacityBytes() : undefined;
    if (activity.running === running
      && activity.dialogueModelGeneration === dialogueModelGeneration && activity.recognitionModelGeneration === recognitionModelGeneration
      && activity.dialogueLoadingModelGeneration === dialogueLoadingModelGeneration && activity.recognitionLoadingModelGeneration === recognitionLoadingModelGeneration
      && activity.dialogueRunningModelGeneration === dialogueRunningModelGeneration && activity.recognitionRunningModelGeneration === recognitionRunningModelGeneration
      && activity.dialogueBuffers === dialogueBuffers && activity.recognitionBuffers === recognitionBuffers
      && activity.dialogueWasmCapacityBytes === dialogueWasmCapacityBytes && activity.recognitionWasmCapacityBytes === recognitionWasmCapacityBytes) {
      return;
    }
    const wasBusy = activity.running || activity.dialogueLoadingModelGeneration !== undefined || activity.recognitionLoadingModelGeneration !== undefined;
    activity = {
      workerInstanceId,
      revision: activity.revision + 1,
      running,
      loadedModelCount: Number(dialogueModelGeneration !== undefined) + Number(recognitionModelGeneration !== undefined),
      ...(dialogueModelGeneration === undefined ? {} : { dialogueModelGeneration }),
      ...(recognitionModelGeneration === undefined ? {} : { recognitionModelGeneration }),
      ...(dialogueLoadingModelGeneration === undefined ? {} : { dialogueLoadingModelGeneration }),
      ...(recognitionLoadingModelGeneration === undefined ? {} : { recognitionLoadingModelGeneration }),
      ...(dialogueRunningModelGeneration === undefined ? {} : { dialogueRunningModelGeneration }),
      ...(recognitionRunningModelGeneration === undefined ? {} : { recognitionRunningModelGeneration }),
      ...(dialogueBuffers && { dialogueBuffers }),
      ...(recognitionBuffers && { recognitionBuffers }),
      ...(dialogueWasmCapacityBytes === undefined ? {} : { dialogueWasmCapacityBytes }),
      ...(recognitionWasmCapacityBytes === undefined ? {} : { recognitionWasmCapacityBytes }),
    };
    for (const { endpoint } of [...connections, ...resourceObservers]) {
      postWorkerNotification({ endpoint, schema: sharedSpeechResourceActivityNotificationSchema, value: { type: 'naidan_shared_speech_resource_activity_v1', ...activity } });
    }
    if (wasBusy && !running && dialogueLoadingModelGeneration === undefined && recognitionLoadingModelGeneration === undefined) {
      discovery?.announce?.();
    }
  }

  function clearIfUnowned(): void {
    if (retired || connections.size > 0 || (resourceObservers.size > 0 && activity.loadedModelCount > 0)) {
      return;
    }
    discovery?.lifetime.abort();
    discovery = undefined;
    if (advertiseResources !== undefined) {
      clearUnownedResources();
    }
    for (const observer of resourceObservers) {
      observer.revoke({ reason: 'retired' });
    }
  }

  function observeResourceActivity({ connection }: { connection: SharedWorkerServerConnection }): void {
    if (retired) {
      throw new Error('The speech Shared Worker has retired');
    }
    connections.add(connection);
    connection.signal.addEventListener('abort', () => {
      connections.delete(connection);
      clearIfUnowned();
    }, { once: true });
    advertiseResourceActivity();
  }

  function advertiseResourceActivity(): void {
    if (!retired && connections.size > 0 && discovery === undefined && clearingUnowned === undefined) {
      const lifetime = new AbortController();
      discovery = { lifetime, announce: advertiseResources?.({ signal: lifetime.signal }) };
    }
  }

  function clearUnownedResources(): void {
    if (retired || clearingUnowned !== undefined) {
      return;
    }
    const occupied = [dialogueRole, recognitionRole].some(role => role.active() !== undefined || role.getNativeModelGeneration() !== undefined);
    if (!occupied && clearing === undefined) {
      return;
    }
    clearingUnowned = releaseAllResources().then(() => {}, () => {
      // Native teardown failed. The Document may still own the Worker, so
      // close its realm and fail any connection that arrived during the drain.
      retired = true;
      for (const connection of [...connections, ...resourceObservers]) {
        connection.revoke({ reason: 'retired' });
      }
      retireRuntime?.();
    }).finally(() => {
      clearingUnowned = undefined;
      advertiseResourceActivity();
    });
  }

  async function stopAndReleaseModelResource({ connection, request, deadlineMs }: { connection: SharedWorkerServerConnection, request: SharedSpeechModelResource, deadlineMs: number }): Promise<'idle' | 'released' | 'busy'> {
    connection.signal.throwIfAborted();
    const accepted = sharedSpeechModelResourceReleaseRequestSchema.parse({ request, deadlineMs });
    if (Date.now() >= accepted.deadlineMs) {
      return 'busy';
    }
    const { role, modelGeneration, workerInstanceId: requestedWorkerInstanceId, idleOnly } = accepted.request;
    if (requestedWorkerInstanceId !== workerInstanceId) {
      return 'idle';
    }
    if (idleOnly && { dialogue: dialogueRole, recognition: recognitionRole }[role].active()) {
      return 'busy';
    }
    switch (role) {
    case 'dialogue': return dialogueRole.releaseModelResource({ modelGeneration, close: dialogue.api.releaseModel });
    case 'recognition': return recognitionRole.releaseModelResource({ modelGeneration, close: recognition.api.releaseModel });
    default: {
      const exhaustive: never = role;
      throw new Error(String(exhaustive));
    }
    }
  }

  async function stopAndReleaseResources({ connection, deadlineMs }: { connection: SharedWorkerServerConnection, deadlineMs: number }): Promise<'idle' | 'released' | 'busy'> {
    connection.signal.throwIfAborted();
    const accepted = sharedSpeechReleaseRequestSchema.parse({ deadlineMs });
    if (Date.now() >= accepted.deadlineMs) {
      return 'busy';
    }
    return releaseAllResources();
  }

  function releaseAllResources(): Promise<'idle' | 'released'> {
    clearing ??= Promise.resolve().then(async () => {
      // Keep admission closed for both roles until both have drained, including
      // when one native destructor fails.
      const results = await Promise.allSettled([
        dialogueRole.releaseResources({ close: dialogue.api.releaseModel }),
        recognitionRole.releaseResources({ close: recognition.api.releaseModel }),
      ]);
      let released = false;
      for (const result of results) {
        switch (result.status) {
        case 'fulfilled': released ||= result.value === 'released';
          break;
        case 'rejected': throw result.reason;
        default: {
          const exhaustive: never = result;
          throw new Error(String(exhaustive));
        }
        }
      }
      return released ? 'released' : 'idle';
    }).finally(() => {
      clearing = undefined;
    });
    return clearing;
  }

  function dialogueNativeIdle(): boolean {
    const { phase, queuedSamples } = dialogue.getState();
    return phase === 'running' && queuedSamples === 0;
  }

  async function reclaimAbandonedDialogue({ connection }: { connection: SharedWorkerServerConnection }): Promise<void> {
    const reservation = dialogueRole.active();
    if (reservation?.kind !== 'inference' || reservation.connection === connection || !dialogueNativeIdle()
      || await reservation.connection.isOwnerAlive()) {
      return;
    }
    // Native work may have entered the lane while the liveness proof waited.
    if (dialogueRole.active() === reservation && dialogueNativeIdle()) {
      reservation.connection.revoke({ reason: 'lease-expired' });
      await reservation.done;
    }
  }

  function resourceControls({ connection }: { connection: SharedWorkerServerConnection }): WorkerServerApi<SharedSpeechResourcesWorker> {
    return {
      releaseResources: ({ deadlineMs }) => stopAndReleaseResources({ connection, deadlineMs }),
      releaseModelResource: ({ request, deadlineMs }) => stopAndReleaseModelResource({ connection, request, deadlineMs }),
      getResourceActivity: async () => activity,
    };
  }

  return {
    openResources({ connection }: { connection: SharedWorkerServerConnection }): WorkerServerApi<SharedSpeechResourcesWorker> {
      // A returning tab may reconnect through an observer holding a resident model.
      if (retired || (connections.size === 0 && resourceObservers.size === 0) || clearingUnowned !== undefined) {
        throw new Error('No speech inference connection is ready in this Shared Worker');
      }
      resourceObservers.add(connection);
      connection.signal.addEventListener('abort', () => {
        resourceObservers.delete(connection);
        clearIfUnowned();
      }, { once: true });
      return resourceControls({ connection });
    },
    openDialogue({ connection }: { connection: SharedWorkerServerConnection }): WorkerServerApi<SharedDialogueWorker> {
      bindConnection({ role: dialogueRole, connection });
      observeResourceActivity({ connection });
      function assertBinding({ modelGeneration }: { modelGeneration: number }): void {
        dialogueRole.assertBinding({ connection, ...sharedSpeechReferenceSchema.parse({ modelGeneration }) });
      }
      return {
        ...resourceControls({ connection }),
        async loadModel({ request }) {
          try {
            if (clearingUnowned !== undefined) {
              await clearingUnowned;
            }
            await reclaimAbandonedDialogue({ connection });
            const { modelGeneration } = await dialogueRole.activate({
              connection,
              value: request,
              load: ({ request: accepted }) => dialogue.api.loadModel(accepted),
              reuse() {
                const { model } = dialogue.getState();
                postWorkerNotification({
                  endpoint: connection.endpoint,
                  schema: speechStateEnvelopeSchema,
                  value: {
                    type: 'naidan_speech_state_v1',
                    state: { phase: 'ready', model, queuedSamples: 0 },
                  },
                });
              },
              close: dialogue.api.releaseModel,
              cancel: dialogue.cancelModelLoad,
            });
            return { kind: 'loaded', modelGeneration };
          } catch (error) {
            return { kind: 'failed', failure: speechFailure({ error }) };
          }
        },
        async start({ request, modelGeneration }) {
          let reservation: ReturnType<Role['reserve']> | undefined;
          try {
            assertBinding({ modelGeneration });
            await reclaimAbandonedDialogue({ connection });
            assertBinding({ modelGeneration });
            reservation = dialogueRole.reserve({ connection, kind: 'inference', cancel: dialogue.api.cancel });
            await dialogue.api.start(request);
            return { kind: 'started' };
          } catch (error) {
            reservation?.finish();
            return { kind: 'failed', failure: speechFailure({ error }) };
          }
        },
        async push({ request, modelGeneration }) {
          assertBinding({ modelGeneration });
          if (dialogueRole.active()?.connection !== connection) {
            throw speechError({ code: 'invalid_state', message: 'This connection does not own the speech dialogue' });
          }
          await dialogue.api.push(request);
        },
        async stop({ request, modelGeneration }) {
          assertBinding({ modelGeneration });
          const reservation = dialogueRole.active();
          if (reservation?.connection !== connection || reservation.kind !== 'inference') {
            return;
          }
          try {
            await dialogue.api.stop(request);
          } finally {
            reservation.finish();
          }
        },
        releaseModel({ modelGeneration }) {
          return dialogueRole.release({ connection, ...sharedSpeechReferenceSchema.parse({ modelGeneration }), close: dialogue.api.releaseModel });
        },
      };
    },
    openRecognition({ connection }: { connection: SharedWorkerServerConnection }): WorkerServerApi<SharedRecognitionWorker> {
      bindConnection({ role: recognitionRole, connection });
      observeResourceActivity({ connection });
      return {
        ...resourceControls({ connection }),
        async loadModel({ request }) {
          try {
            if (clearingUnowned !== undefined) {
              await clearingUnowned;
            }
            const { modelGeneration, model } = await recognitionRole.activate({
              connection,
              value: request,
              async load({ request: accepted }) {
                const result = await recognition.api.loadModel(accepted);
                switch (result.kind) {
                case 'failed': throw new SpeechRuntimeError({ details: result.failure });
                case 'loaded': return result.model;
                default: {
                  const exhaustive: never = result;
                  throw new Error(String(exhaustive));
                }
                }
              },
              reuse() {
                const info = recognition.getModel();
                if (info === undefined) {
                  throw speechError({ code: 'invalid_state', message: 'Recognition model is not loaded' });
                }
                return info;
              },
              close: recognition.api.releaseModel,
              cancel: recognition.cancel,
            });
            return { kind: 'loaded', modelGeneration, model };
          } catch (error) {
            return { kind: 'failed', failure: speechFailure({ error }) };
          }
        },
        async transcribe({ request, modelGeneration }) {
          let reservation: ReturnType<Role['reserve']> | undefined;
          let cleanupPending = false;
          try {
            recognitionRole.assertBinding({ connection, ...sharedSpeechReferenceSchema.parse({ modelGeneration }) });
            reservation = recognitionRole.reserve({ connection, kind: 'inference', cancel: recognition.cancel });
            const result = await recognition.api.transcribe(request);
            if (result.kind === 'failed' && result.failure.code === 'runtime_failed') {
              recognitionRole.invalidate({ replyTo: connection });
              // Let the caller consume its typed failure while native cleanup
              // still holds the lane. Its client will close the binding.
              cleanupPending = true;
              void recognitionRole.releaseNativeModel({ close: recognition.api.releaseModel }).catch(() => undefined).finally(reservation.finish);
            }
            return result;
          } catch (error) {
            return { kind: 'failed', failure: speechFailure({ error }) };
          } finally {
            if (!cleanupPending) {
              reservation?.finish();
            }
          }
        },
        releaseModel({ modelGeneration }) {
          return recognitionRole.release({ connection, ...sharedSpeechReferenceSchema.parse({ modelGeneration }), close: recognition.api.releaseModel });
        },
      };
    },
  };
}

export const TEST_ONLY = {
};
