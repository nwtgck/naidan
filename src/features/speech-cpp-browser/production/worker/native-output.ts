import type { Core } from 'speech-cpp-browser-core/speech-cpp/host';
import { maxAudioOutputSamples, type AudioOutput, type AudioProgressCallback, type ProductionInput } from '@/01-models/audio-inference';
import { speechError } from '@/features/speech-cpp-browser/types';
import { registerSpeechCallback } from '@/features/speech-cpp-browser/worker/native-callback';
import { borrowSpeechBytes, speechCallbackPointer, type SpeechRequestHandle } from '@/features/speech-cpp-browser/worker/native-memory';
import { exactObject } from '@/utils/exact-object';

function joinSamples({ chunks, length }: { chunks: Float32Array<ArrayBuffer>[], length: number }): Float32Array<ArrayBuffer> {
  if (chunks.length === 1) {
    return chunks[0]!;
  }
  const samples = new Float32Array(length);
  let offset = 0;
  for (const chunk of chunks) {
    samples.set(chunk, offset);
    offset += chunk.length;
  }
  return samples;
}

export async function renderProductionAudio({ core, request, task, sampleRate, check, onProgress, signal }: {
  core: Core, request: SpeechRequestHandle, task: ProductionInput['kind'], sampleRate: number,
  check: ({ status }: { status: number }) => void, onProgress: AudioProgressCallback, signal: AbortSignal,
}): Promise<AudioOutput> {
  const chunks: Float32Array<ArrayBuffer>[] = [];
  let length = 0, previous = 0;
  // Neither callback may unwind through Wasm. Ask speech.cpp to stop, then
  // surface the original error rather than treating it as user cancellation.
  let failure: { error: unknown } | undefined;
  const progress = registerSpeechCallback({
    core,
    kind: 'progress',
    // eslint-disable-next-line local-rules-named-args/require-named-args -- The native speech_progress_callback uses positional Wasm arguments.
    callback: done => {
      if (signal.aborted || failure !== undefined) {
        return 1;
      }
      try {
        if (Number.isFinite(done) && done <= 1 && (done - previous >= 0.01 || done === 1)) {
          previous = done;
          onProgress({ value: { phase: 'computing', completed: done, total: 1 } });
        }
        return signal.aborted ? 1 : 0;
      } catch (error) {
        failure = { error };
        return 1;
      }
    },
  });
  let audio: ReturnType<typeof registerSpeechCallback<'audio'>> | undefined;
  try {
    check({ status: await core.api.speech_request_set_progress(request, progress.pointer, 0n) });
    audio = registerSpeechCallback({
      core,
      kind: 'audio',
      // eslint-disable-next-line local-rules-named-args/require-named-args -- The native speech_audio_callback uses positional Wasm arguments.
      callback: (samples, count) => {
        if (signal.aborted || failure !== undefined) {
          return 1;
        }
        try {
          const address = speechCallbackPointer({ core, value: samples });
          const size = speechCallbackPointer({ core, value: count });
          if (address === 0n || size === 0n || size > BigInt(maxAudioOutputSamples - length)) {
            throw speechError({ code: 'runtime_failed', message: 'Missing audio or native output sample limit exceeded' });
          }
          const bytes = borrowSpeechBytes({ core, address, length: size * 4n });
          const view = new Float32Array(bytes.buffer, bytes.byteOffset, Number(size));
          // Each callback owns this region only until it returns. The API
          // allows finite peaks outside the normalized PCM range.
          const chunk = new Float32Array(view.length);
          for (let index = 0; index < view.length; index++) {
            const sample = view[index]!;
            if (!Number.isFinite(sample)) {
              throw speechError({ code: 'runtime_failed', message: 'Native audio contains a non-finite sample' });
            }
            chunk[index] = Math.max(-1, Math.min(1, sample));
          }
          length += chunk.length;
          chunks.push(chunk);
          return 0;
        } catch (error) {
          failure = { error };
          return 1;
        }
      },
    });
    signal.throwIfAborted();
    let status: number;
    switch (task) {
    case 'synthesis': status = await core.api.speech_synthesize(request, audio.pointer, 0n);
      break;
    case 'enhancement': status = await core.api.speech_enhance(request, audio.pointer, 0n);
      break;
    default: {
      const exhaustive: never = task;
      throw new Error(String(exhaustive));
    }
    }
    if (failure !== undefined) {
      throw failure.error;
    }
    signal.throwIfAborted();
    check({ status });
    const result = await core.api.speech_request_result(request);
    if (result === 0n || length === 0 || await core.api.speech_result_samples(result) !== BigInt(length)) {
      throw speechError({ code: 'runtime_failed', message: 'Missing or incomplete native audio output' });
    }
    const stop = await core.api.speech_result_stop(result);
    let reason: AudioOutput['reason'];
    if (stop === core.constant('SPEECH_STOP_COMPLETE')) {
      reason = 'complete';
    } else if (stop === core.constant('SPEECH_STOP_MODEL_LIMIT')) {
      reason = 'model_limit';
    } else if (stop === core.constant('SPEECH_STOP_MAX_SECONDS')) {
      reason = 'max_seconds';
    } else {
      throw speechError({ code: 'runtime_failed', message: `Unexpected audio stop reason ${stop}` });
    }
    let seed: number | undefined;
    switch (task) {
    case 'synthesis': seed = Number(await core.api.speech_result_seed(result));
      break;
    case 'enhancement': break;
    default: {
      const exhaustive: never = task;
      throw new Error(String(exhaustive));
    }
    }
    if (seed !== undefined && (!Number.isSafeInteger(seed) || seed < 0)) {
      throw speechError({ code: 'runtime_failed', message: 'Invalid synthesis seed' });
    }
    signal.throwIfAborted();
    if (previous < 1) {
      onProgress({ value: { phase: 'computing', completed: 1, total: 1 } });
    }
    return exactObject<AudioOutput>()({ samples: joinSamples({ chunks, length }), sampleRate, seed, reason });
  } finally {
    audio?.remove();
    progress.remove();
  }
}

export const TEST_ONLY = {
};
