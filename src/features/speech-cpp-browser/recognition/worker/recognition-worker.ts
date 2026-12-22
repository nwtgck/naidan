import { createSpeechBuffers } from '@/features/speech-cpp-browser/worker/buffers';
import { postWorkerNotification, type WorkerServerApi } from '@/utils/worker-transport';
import { speechError, speechFailure } from '@/features/speech-cpp-browser/types';
import { loadSpeechCore, loadSpeechModel } from '@/features/speech-cpp-browser/worker/core-loader';
import { createSpeechLoadReporter, createSpeechLoadObservation } from '@/features/speech-cpp-browser/worker/load-progress';
import { recognitionAudioSchema, recognitionLoadProgressSchema, recognitionProgressSchema, speechLoadSchema, type SpeechRecognitionWorker } from './protocol';
import { openNativeSpeechRecognitionModel } from './native-model';
import type { SpeechRecognitionModelPort } from '@/features/speech-cpp-browser/recognition/types';
import { createWorkerSpeechInvestigationObserver } from '@/features/speech-cpp-browser/worker/investigation-protocol';

import { createSpeechBlobReader } from '@/features/speech-cpp-browser/worker/model-file';

export function createSpeechRecognitionWorker({ onBuffers, endpoint }: { onBuffers?: () => void, endpoint: () => MessagePort | undefined }) {
  const meter = createSpeechBuffers({ onChange: onBuffers });
  let model: SpeechRecognitionModelPort | undefined;
  let active: Promise<unknown> | undefined;
  let loadingController: AbortController | undefined;
  function readWasmCapacityBytes(): number | undefined {
    // Idle metadata only. A resource observation never enters the native lane.
    try {
      return active === undefined ? model?.readWasmCapacityBytes?.() : undefined;
    } catch {
      return undefined;
    }
  }
  const api: WorkerServerApi<SpeechRecognitionWorker> = {
    async loadModel({ file: inputFile, artifact: inputArtifact, baseUrl: inputBaseUrl, investigation: inputInvestigation }) {
      if (model !== undefined || active !== undefined) {
        return { kind: 'failed', failure: speechFailure({ error: speechError({ code: 'invalid_state', message: 'Recognition Worker loads one model during its lifetime' }) }) };
      }
      let observation: ReturnType<typeof createSpeechLoadObservation>, completed = false;
      const lifetime = new AbortController();
      loadingController = lifetime;
      try {
        const { file, artifact, baseUrl, investigation } = speechLoadSchema.parse({ file: inputFile, artifact: inputArtifact, baseUrl: inputBaseUrl, investigation: inputInvestigation });
        const observer = createWorkerSpeechInvestigationObserver({ context: investigation, endpoint: endpoint() });
        observation = createSpeechLoadObservation({ observer, now: () => performance.now() });
        const report = createSpeechLoadReporter({
          now: () => performance.now(),
          onProgress({ progress }) {
            observation?.progress({ progress });
            postWorkerNotification({ endpoint: endpoint(), schema: recognitionLoadProgressSchema, value: { type: 'naidan_recognition_load_v1', progress } });
          },
        });
        const loading = loadSpeechModel({
          signal: lifetime.signal,
          async open({ devices }) {
            const loaded = await loadSpeechCore({ artifact, baseUrl, devices, onProgress: report });
            meter.attach({ core: loaded.core });
            observer?.({ event: { kind: 'stage', stage: 'runtime_integrity_verified', state: 'completed', durationMilliseconds: undefined, heapBytes: undefined, details: { wasmSha256: artifact.wasmSha256, schemaSha256: artifact.schemaSha256 } } });
            const readBlob = createSpeechBlobReader();
            return openNativeSpeechRecognitionModel({ ...loaded, file, signal: lifetime.signal, readBlob, onProgress: report, investigation: observer });
          },
        });
        active = loading;
        const loaded = await loading;
        model = loaded;
        meter.flush();
        completed = true;
        active = undefined;
        const wasmCapacityBytes = readWasmCapacityBytes();
        return { kind: 'loaded', model: loaded.info, ...(wasmCapacityBytes === undefined ? {} : { wasmCapacityBytes }) };
      } catch (error) {
        return { kind: 'failed', failure: speechFailure({ error }) };
      } finally {
        if (!completed) {
          meter.stop();
        }
        observation?.finish({ state: completed ? 'completed' : lifetime.signal.aborted ? 'cancelled' : 'failed' });
        loadingController = undefined;
        active = undefined;
      }
    },
    async transcribe({ samples: inputSamples, sampleRate: inputRate, language: inputLanguage, investigation: inputInvestigation }) {
      if (model === undefined || active !== undefined) {
        return { kind: 'failed', failure: speechFailure({ error: speechError({ code: 'invalid_state', message: 'Recognition model is not ready' }) }) };
      }
      try {
        const { samples, sampleRate, language, investigation } = recognitionAudioSchema.parse({ samples: inputSamples, sampleRate: inputRate, language: inputLanguage, investigation: inputInvestigation });
        const recognizing = model.transcribe({
          samples,
          sampleRate,
          language,
          investigation: createWorkerSpeechInvestigationObserver({ context: investigation, endpoint: endpoint() }),
          onProgress({ progress }) {
            postWorkerNotification({ endpoint: endpoint(), schema: recognitionProgressSchema, value: { type: 'naidan_recognition_progress_v1', progress } });
          },
        });
        active = recognizing;
        const result = await recognizing;
        active = undefined;
        const wasmCapacityBytes = readWasmCapacityBytes();
        meter.flush();
        return { kind: 'recognized', result, ...(wasmCapacityBytes === undefined ? {} : { wasmCapacityBytes }) };
      } catch (error) {
        return { kind: 'failed', failure: speechFailure({ error }) };
      } finally {
        active = undefined;
      }
    },
    async releaseModel() {
      cancel();
      await active?.catch(() => undefined);
      const releasing = model;
      model = undefined;
      meter.stop();
      await releasing?.release();
    },
  };
  function cancel(): void {
    loadingController?.abort();
    model?.cancel();
  }
  return { api, readBuffers: meter.read, cancel, getModel: () => model?.info, readWasmCapacityBytes };
}

export const TEST_ONLY = {
};
