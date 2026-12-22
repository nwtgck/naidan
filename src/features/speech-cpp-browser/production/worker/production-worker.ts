import { createWebGpuDeviceLifetime } from '@/utils/webgpu-device-lifetime';
import { createSpeechBuffers } from '@/features/speech-cpp-browser/worker/buffers';
import type { AudioProgressCallback } from '@/01-models/audio-inference';
import { speechError, speechFailure } from '@/features/speech-cpp-browser/types';
import { loadSpeechCore } from '@/features/speech-cpp-browser/worker/core-loader';
import { createSpeechLoadReporter } from '@/features/speech-cpp-browser/worker/load-progress';
import { createSpeechBlobReader } from '@/features/speech-cpp-browser/worker/model-file';
import { workerTransfer, type WorkerServerApi } from '@/utils/worker-transport';
import { runNativeAudio } from './native';
import { productionRequestSchema, type ProductionWorker } from './types';

export function createProductionWorker({ signal, onProgress }: {
  signal: AbortSignal, onProgress: AudioProgressCallback,
}): WorkerServerApi<ProductionWorker> {
  let started = false;
  return {
    async run({ ...request }) {
      const meter = createSpeechBuffers({});
      const devices = createWebGpuDeviceLifetime();
      try {
        if (started) {
          throw speechError({ code: 'invalid_state', message: 'A production Worker handles a single request' });
        }
        started = true;
        const { file, input, artifact, baseUrl } = productionRequestSchema.parse(request);
        signal.throwIfAborted();
        const readBlob = createSpeechBlobReader();
        // Both stages load bytes. Keep a single denominator so the bar does
        // not jump from 100% to zero when the Wasm finishes loading.
        const total = artifact.wasmBytes + file.size;
        const reportLoad = createSpeechLoadReporter({
          now: () => performance.now(),
          onProgress({ progress }) {
            switch (progress.stage) {
            case 'loading_runtime':
              onProgress({ value: { phase: 'loading', completed: progress.decompressedBytes, total } });
              break;
            case 'reading_model':
              onProgress({ value: { phase: 'loading', completed: artifact.wasmBytes + progress.readBytes, total } });
              break;
            case 'preparing_runtime': case 'preparing_model': case 'checking_model': case 'checking_loaded_model': break;
            default: {
              const exhaustive: never = progress;
              throw new Error(String(exhaustive));
            }
            }
          },
        });
        onProgress({ value: { phase: 'loading', completed: 0, total } });
        const { core, helpers } = await loadSpeechCore({ artifact, baseUrl, devices, onProgress: reportLoad });
        meter.attach({ core });
        signal.throwIfAborted();
        const output = await runNativeAudio({
          file,
          input,
          core,
          helpers,
          readBlob,
          signal,
          onProgress({ value }) {
            switch (value.phase) {
            case 'loading':
              reportLoad({ progress: { stage: 'reading_model', readBytes: value.completed, totalBytes: file.size } });
              break;
            case 'waiting': case 'computing': case 'decoding': case 'encoding':
              onProgress({ value });
              break;
            default: {
              const exhaustive: never = value.phase;
              throw new Error(String(exhaustive));
            }
            }
          },
        });
        signal.throwIfAborted();
        return workerTransfer({ value: { kind: 'completed' as const, output }, transferables: [output.samples.buffer] });
      } catch (error) {
        return { kind: 'failed', failure: speechFailure({ error }) };
      } finally {
        meter.stop();
        devices.destroy();
      }
    },
  };
}

export const TEST_ONLY = {
};
