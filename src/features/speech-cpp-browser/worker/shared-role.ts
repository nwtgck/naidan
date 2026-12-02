import { speechError } from '@/features/speech-cpp-browser/types';
import type { SharedWorkerServerConnection } from '@/utils/shared-worker-connection';
import { postWorkerNotification } from '@/utils/worker-transport';
import { sharedSpeechInvalidatedSchema, sharedSpeechLoadSchema } from './shared-protocol';
import type { SpeechWorkerLoadRequest } from './protocol';

type Kind = 'activation' | 'inference' | 'unload';

/** A model can be retained across connections, while native operations have one owner. */
export function createSharedSpeechRole({ artifact, baseUrl, isReleasingResources, onActivityChange }: { artifact: SpeechWorkerLoadRequest['artifact'], baseUrl: string, isReleasingResources?: () => boolean, onActivityChange?: () => void }) {
  const runtimeIdentity = JSON.stringify([artifact, baseUrl]);
  type Reservation = { connection: SharedWorkerServerConnection, kind: Kind, cancel: () => void, done: Promise<void>, finish: () => void };
  const bindings = new Map<SharedWorkerServerConnection, number>();
  let active: Reservation | undefined;
  let resident: { modelGeneration: number, sourceKey: string | undefined } | undefined;
  let nativeModelGeneration: number | undefined;
  let loadingModelGeneration: number | undefined;
  let resourceRelease: Promise<'idle' | 'released'> | undefined;
  let nextModelGeneration = 0;

  function invalidate({ replyTo }: { replyTo: SharedWorkerServerConnection | undefined }): void {
    resident = undefined;
    for (const [connection, modelGeneration] of bindings) {
      if (connection !== replyTo && !connection.signal.aborted) {
        postWorkerNotification({ endpoint: connection.endpoint, schema: sharedSpeechInvalidatedSchema, value: { type: 'naidan_shared_speech_invalidated_v1', modelGeneration } });
      }
    }
    bindings.clear();
  }

  function modelReleased(): void {
    if (nativeModelGeneration !== undefined) {
      nativeModelGeneration = undefined;
      onActivityChange?.();
    }
  }

  async function releaseNativeModel({ close }: { close: () => Promise<void> }): Promise<void> {
    try {
      await close();
    } finally {
      modelReleased();
    }
  }

  function reserve({ connection, kind, cancel }: { connection: SharedWorkerServerConnection, kind: Kind, cancel: () => void }): Reservation {
    connection.signal.throwIfAborted();
    if (active || resourceRelease || isReleasingResources?.()) {
      throw speechError({ code: 'invalid_state', message: 'Speech model is busy' });
    }
    const { promise, resolve } = Promise.withResolvers<void>();
    const reservation: Reservation = {
      connection,
      kind,
      cancel,
      done: promise,
      finish() {
        if (active === reservation) {
          active = undefined;
          resolve();
          onActivityChange?.();
        }
      },
    };
    active = reservation;
    onActivityChange?.();
    return reservation;
  }

  function assertBinding({ connection, modelGeneration }: { connection: SharedWorkerServerConnection, modelGeneration: number }): void {
    connection.signal.throwIfAborted();
    if (resident?.modelGeneration !== modelGeneration || bindings.get(connection) !== modelGeneration) {
      throw speechError({ code: 'invalid_state', message: 'Speech model activation has expired' });
    }
  }

  function releaseResources({ close }: { close: () => Promise<void> }): Promise<'idle' | 'released'> {
    resourceRelease ??= Promise.resolve().then(async () => {
      const operation = active;
      if (operation !== undefined && operation.kind !== 'unload') {
        operation.cancel();
      }
      await operation?.done;
      if (nativeModelGeneration === undefined && operation === undefined) {
        return 'idle';
      }
      const releasedBindings = [...bindings];
      resident = undefined;
      bindings.clear();
      try {
        await releaseNativeModel({ close });
      } finally {
        for (const [connection, modelGeneration] of releasedBindings) {
          if (!connection.signal.aborted) {
            postWorkerNotification({ endpoint: connection.endpoint, schema: sharedSpeechInvalidatedSchema, value: { type: 'naidan_shared_speech_invalidated_v1', modelGeneration, reason: 'released' } });
          }
        }
      }
      return 'released';
    }).finally(() => {
      resourceRelease = undefined;
    });
    return resourceRelease;
  }

  return {
    active: () => active,
    getNativeModelGeneration: () => nativeModelGeneration,
    getLoadingModelGeneration: () => loadingModelGeneration,
    getRunningModelGeneration(): number | undefined {
      const kind = active?.kind;
      switch (kind) {
      case 'inference': return nativeModelGeneration;
      case 'activation': case 'unload': case undefined: return undefined;
      default: {
        const exhaustive: never = kind;
        return exhaustive;
      }
      }
    },
    endpoint: () => active?.connection.endpoint,
    disconnect({ connection }: { connection: SharedWorkerServerConnection }) {
      bindings.delete(connection);
      if (active?.connection === connection) {
        active.cancel();
      }
    },
    assertBinding,
    invalidate,
    modelReleased,
    releaseNativeModel,
    reserve,
    async activate<T>({ connection, value, load, reuse, close, cancel }: {
      connection: SharedWorkerServerConnection, value: unknown,
      load: ({ request }: { request: SpeechWorkerLoadRequest }) => Promise<T>, reuse: () => T,
      close: () => Promise<void>, cancel: () => void,
    }): Promise<{ modelGeneration: number, model: T }> {
      const cancellation = new AbortController();
      const signal = AbortSignal.any([connection.signal, cancellation.signal]);
      const reservation = reserve({
        connection,
        kind: 'activation',
        cancel() {
          if (!cancellation.signal.aborted) {
            cancellation.abort(speechError({ code: 'invalid_state', message: 'Speech model load was cancelled' }));
            cancel();
          }
        },
      });
      try {
        const { file, source, artifact, baseUrl, investigation } = sharedSpeechLoadSchema.parse(value);
        if (JSON.stringify([artifact, baseUrl]) !== runtimeIdentity) {
          throw speechError({ code: 'unavailable', message: 'Speech runtime does not match this Shared Worker build' });
        }
        const sourceKey = source === undefined ? undefined : JSON.stringify([source, file.size, file.lastModified]);
        if (resident && sourceKey !== undefined && resident.sourceKey === sourceKey) {
          const model = reuse();
          bindings.set(connection, resident.modelGeneration);
          return { modelGeneration: resident.modelGeneration, model };
        }
        signal.throwIfAborted();
        const modelGeneration = ++nextModelGeneration;
        loadingModelGeneration = modelGeneration;
        onActivityChange?.();
        if (nativeModelGeneration !== undefined) {
          invalidate({ replyTo: undefined });
          await releaseNativeModel({ close });
        }
        // A release can cancel this activation before the native loader exists.
        signal.throwIfAborted();
        let model: T;
        try {
          model = await load({ request: { file, artifact, baseUrl, investigation } });
        } catch (error) {
          if (signal.aborted) {
            await close();
          }
          throw error;
        }
        if (signal.aborted) {
          await close();
          signal.throwIfAborted();
        }
        resident = { modelGeneration, sourceKey };
        nativeModelGeneration = modelGeneration;
        bindings.set(connection, modelGeneration);
        return { modelGeneration, model };
      } finally {
        loadingModelGeneration = undefined;
        reservation.finish();
      }
    },
    async release({ connection, modelGeneration, close }: { connection: SharedWorkerServerConnection, modelGeneration: number, close: () => Promise<void> }) {
      assertBinding({ connection, modelGeneration });
      const operation = active;
      if (operation?.connection === connection) {
        operation.cancel();
        await operation.done;
      }
      if (bindings.get(connection) !== modelGeneration) {
        return;
      }
      bindings.delete(connection);
      if (!active) {
        const reservation = reserve({ connection, kind: 'unload', cancel: () => {} });
        try {
          for (const remaining of bindings.keys()) {
            if (!await remaining.isOwnerAlive()) {
              bindings.delete(remaining);
              remaining.revoke({ reason: 'lease-expired' });
            }
          }
          if (!bindings.size) {
            invalidate({ replyTo: undefined });
            await releaseNativeModel({ close });
          }
        } finally {
          reservation.finish();
        }
      }
    },
    releaseResources,
    async releaseModelResource({ modelGeneration, close }: { modelGeneration: number, close: () => Promise<void> }): Promise<'idle' | 'released' | 'busy'> {
      if (nativeModelGeneration !== modelGeneration) {
        return 'idle';
      }
      if (active !== undefined && active.kind !== 'inference') {
        return 'busy';
      }
      return releaseResources({ close });
    },
  };
}

export const TEST_ONLY = {
};
