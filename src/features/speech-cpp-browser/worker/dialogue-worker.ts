import { createSpeechBuffers } from '@/features/speech-cpp-browser/worker/buffers';
import { postWorkerNotification, type WorkerServerApi } from '@/utils/worker-transport';
import { createSpeechSession } from '@/features/speech-cpp-browser/runtime/session';
import { speechError, type SpeechState } from '@/features/speech-cpp-browser/types';
import { speechAudioSchema, speechLoadSchema, speechStopSchema, speechStateEnvelopeSchema, speechFrameEnvelopeSchema, decodeSpeechStart, type SpeechWorker } from './protocol';
import { loadSpeechCore, loadSpeechModel } from './core-loader';
import { openNativeSpeechModel } from './native-model';
import type { SpeechArtifact } from '@/features/speech-cpp-browser/artifacts';
import { createSpeechLoadReporter, createSpeechLoadObservation } from './load-progress';
import { createWorkerSpeechInvestigationObserver, speechInvestigationEnvelopeSchema } from './investigation-protocol';
import { speechInvestigationContextSchema } from './investigation-context';

import { createSpeechBlobReader } from './model-file';

export function createSpeechDialogueWorker({ onBuffers, endpoint, onState }: { onBuffers?: () => void, endpoint: () => MessagePort | undefined, onState: (({ state }: { state: SpeechState }) => void) | undefined }) {
  const meter = createSpeechBuffers({ onChange: onBuffers });
  let selected: { artifact: SpeechArtifact, baseUrl: string } | undefined;
  const session = createSpeechSession({
    maxQueuedSeconds: 2,
    openModel: async ({ file, signal, onProgress, investigation }) => {
      if (selected === undefined) {
        throw new Error('Missing speech artifact selection');
      }
      const selectedArtifact = selected;
      const observer = createWorkerSpeechInvestigationObserver({ context: investigation, endpoint: endpoint() });
      const observation = createSpeechLoadObservation({ observer, now: () => performance.now() });
      const report = createSpeechLoadReporter({
        onProgress({ progress }) {
          onProgress({ progress });
          observation?.progress({ progress });
        },
        now: () => performance.now(),
      });
      let completed = false;
      try {
        const model = await loadSpeechModel({
          signal,
          async open({ devices }) {
            const loaded = await loadSpeechCore({ ...selectedArtifact, devices, onProgress: report });
            meter.attach({ core: loaded.core });
            observer?.({ event: { kind: 'stage', stage: 'runtime_integrity_verified', state: 'completed', durationMilliseconds: undefined, heapBytes: undefined, details: { wasmSha256: selectedArtifact.artifact.wasmSha256, schemaSha256: selectedArtifact.artifact.schemaSha256 } } });
            const readBlob = createSpeechBlobReader();
            return openNativeSpeechModel({ ...loaded, file, signal, readBlob, onProgress: report, investigation: observer });
          },
        });
        meter.flush();
        completed = true;
        return model;
      } finally {
        if (!completed) {
          meter.stop();
        }
        observation?.finish({ state: completed ? 'completed' : signal.aborted ? 'cancelled' : 'failed' });
      }
    },
    observers: {
      onInvestigation({ context, event }) {
        postWorkerNotification({ endpoint: endpoint(), schema: speechInvestigationEnvelopeSchema, value: { type: 'naidan_speech_investigation_v1', context, event } });
      },
      onFrame({ frame }) {
        postWorkerNotification({ endpoint: endpoint(), schema: speechFrameEnvelopeSchema, value: { type: 'naidan_speech_frame_v1', frame } });
      },
      onState({ state, wasmCapacityBytes }) {
        postWorkerNotification({ endpoint: endpoint(), schema: speechStateEnvelopeSchema, value: { type: 'naidan_speech_state_v1', state, ...(wasmCapacityBytes === undefined ? {} : { wasmCapacityBytes }) } });
        onState?.({ state });
      },
    },
  });
  const api: WorkerServerApi<SpeechWorker> = {
    async loadModel({ file: inputFile, artifact: inputArtifact, baseUrl: inputBaseUrl, investigation: inputInvestigation }) {
      const { file, artifact, baseUrl, investigation } = speechLoadSchema.parse({ file: inputFile, artifact: inputArtifact, baseUrl: inputBaseUrl, investigation: inputInvestigation });
      const { phase } = session.getState();
      if (phase !== 'unloaded' && phase !== 'failed') {
        throw speechError({ code: 'invalid_state', message: 'Release the current speech model before loading another' });
      }
      selected = { artifact, baseUrl };
      await session.loadModel({ file, investigation });
    },
    async start({ options, investigation }) {
      await session.start({ options: decodeSpeechStart({ value: options }), investigation: investigation === undefined ? undefined : speechInvestigationContextSchema.parse(investigation) });
    },
    async push({ samples, sampleRate }) {
      const result = session.push(speechAudioSchema.parse({ samples, sampleRate }));
      switch (result.kind) {
      case 'accepted':
        // Awaiting the lane bounds main-thread microphone submissions as well as
        // the worker's retained PCM. No next native call enters this model early.
        await session.waitForInput();
        return;
      case 'backpressure': throw speechError({ code: 'queue_full', message: 'Speech input queue is full' });
      case 'not_running': throw speechError({ code: 'invalid_state', message: 'Speech session is not running' });
      default: {
        const exhaustive: never = result;
        throw new Error(String(exhaustive));
      }
      }
    },
    async stop({ mode }) {
      await session.stop(speechStopSchema.parse({ mode }));
    },
    cancel() {
      void session.stop({ mode: 'cancel' }).catch(() => undefined);
    },
    async releaseModel() {
      meter.stop();
      await session.releaseModel();
    },
  };
  return { api, readBuffers: meter.read, getState: session.getState, waitForInput: session.waitForInput, cancelModelLoad: session.cancelModelLoad, readWasmCapacityBytes: session.readWasmCapacityBytes };
}

export const TEST_ONLY = {
};
