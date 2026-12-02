import { speechError, speechFailure, SpeechRuntimeError } from '@/features/speech-cpp-browser/types';
import { createSpeechRecognitionWorker } from '@/features/speech-cpp-browser/recognition/worker/recognition-worker';
import { postWorkerNotification, subscribeWorkerNotifications, type WorkerServerApi } from '@/utils/worker-transport';
import type { SharedWorkerServerConnection } from '@/utils/shared-worker-connection';
import { createSpeechDialogueWorker } from './dialogue-worker';
import { speechStateEnvelopeSchema, type SpeechWorkerLoadRequest } from './protocol';
import { sharedSpeechCancelSchema, sharedSpeechReferenceSchema, type SharedDialogueWorker, type SharedRecognitionWorker } from './shared-protocol';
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

export function createSharedSpeechApi({ artifact, baseUrl }: { artifact: SpeechWorkerLoadRequest['artifact'], baseUrl: string }) {
  const dialogueRole = createSharedSpeechRole({ artifact, baseUrl });
  const dialogue = createSpeechDialogueWorker({
    endpoint: dialogueRole.endpoint,
    onState({ state }) {
      const reservation = dialogueRole.active();
      if (state.failure !== undefined) {
        dialogueRole.invalidate({ replyTo: undefined });
      }
      switch (state.phase) {
      case 'failed': case 'completed': {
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
  const recognitionRole = createSharedSpeechRole({ artifact, baseUrl });
  const recognition = createSpeechRecognitionWorker({ endpoint: recognitionRole.endpoint });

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

  return {
    openDialogue({ connection }: { connection: SharedWorkerServerConnection }): WorkerServerApi<SharedDialogueWorker> {
      bindConnection({ role: dialogueRole, connection });
      function assertBinding({ modelGeneration }: { modelGeneration: number }): void {
        dialogueRole.assertBinding({ connection, ...sharedSpeechReferenceSchema.parse({ modelGeneration }) });
      }
      return {
        async loadModel({ request }) {
          try {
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
      return {
        async loadModel({ request }) {
          try {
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
              void recognition.api.releaseModel().catch(() => undefined).finally(reservation.finish);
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
