import { audioPcmSchema, audioRateSchema, dialogueOptionsSchema, recognitionMaxSeconds, type AudioInference, type AudioProgressCallback, type DialogueFrame } from '@/01-models/audio-inference';
import { createModelLoadEstimate } from '@/features/live-conversation/logic/model-load-progress';
import { openStoredSpeechModel } from '@/features/speech-cpp-browser/models';
import { openStoredSpeechRecognitionModel } from '@/features/speech-cpp-browser/recognition/models';
import type { SpeechRecognitionClient } from '@/features/speech-cpp-browser/recognition/types';
import { createSpeechRecognitionClient } from '@/features/speech-cpp-browser/recognition/worker/client';
import { speechDialogueLanguages, speechError, SpeechRuntimeError, type SpeechLoadProgress, type SpeechStartOptions } from '@/features/speech-cpp-browser/types';
import { createSpeechClient } from '@/features/speech-cpp-browser/worker/client';
import { exactObject } from '@/utils/exact-object';

function createSpeechOperation({ signal, onProgress }: { signal: AbortSignal, onProgress: AudioProgressCallback }) {
  signal.throwIfAborted();
  const failure = new AbortController();
  const active = AbortSignal.any([signal, failure.signal]);
  const estimate = createModelLoadEstimate();
  // Worker clients isolate observer exceptions. An output sink that fails must
  // also interrupt native work, even while waiting for the next input chunk.
  function observe({ emit }: { emit: () => void }): void {
    if (!active.aborted) {
      try {
        emit();
      } catch (error) {
        failure.abort(error);
      }
    }
  }
  return {
    signal: active,
    observe,
    loading({ progress }: { progress: SpeechLoadProgress | undefined }): void {
      const completed = estimate.update({ progress, ready: false }) ?? 0;
      observe({ emit: () => onProgress({ value: { phase: 'loading', completed, total: 100 } }) });
    },
    async run<T>({ execute, cancel, dispose }: { execute: () => Promise<T>, cancel: () => Promise<void>, dispose: () => Promise<void> }): Promise<T> {
      let stopping: Promise<void> | undefined;
      function stop(): void {
        // Defer cancellation until the client has finished entering its new state.
        stopping = Promise.resolve().then(cancel).catch(() => undefined);
      }
      active.addEventListener('abort', stop, { once: true });
      try {
        active.throwIfAborted();
        const result = await execute();
        active.throwIfAborted();
        return result;
      } catch (error) {
        active.throwIfAborted();
        failure.abort(error);
        throw error;
      } finally {
        active.removeEventListener('abort', stop);
        await stopping;
        await dispose().catch(error => {
          // A transport torn down by cancellation may also reject disposal.
          active.throwIfAborted();
          throw error;
        });
      }
    },
  };
}

// One subtitle run owns one worker connection. Silent windows never call
// transcribeSpeech, so defer opening the model until the first real request.
export async function withLocalRecognition({ modelId, signal, scope, run }: {
  modelId: string, signal: AbortSignal, scope: 'request' | 'subtitles',
  run: ({ transcribeSpeech }: { transcribeSpeech: AudioInference['transcribeSpeech'] }) => Promise<void>,
}): Promise<void> {
  let client: SpeechRecognitionClient | undefined;
  let report: AudioProgressCallback | undefined;
  const operation = createSpeechOperation({ signal, onProgress: ({ value }) => report?.({ value }) });
  const transcribeSpeech: AudioInference['transcribeSpeech'] = async ({ input, signal: current, onProgress, onEvent }) => {
    operation.signal.throwIfAborted();
    if (modelId !== input.modelId || signal !== current) {
      throw speechError({ code: 'invalid_state', message: 'Recognition must use the selected model and operation signal' });
    }
    if (input.mode !== 'batch' || input.timestamps) {
      throw speechError({ code: 'unavailable', message: 'Local recognition supports batch transcription without timestamps' });
    }
    const { samples, sampleRate } = audioPcmSchema.parse(input.audio);
    if (samples.length > sampleRate * recognitionMaxSeconds || samples.some(sample => !Number.isFinite(sample) || Math.abs(sample) > 1)) {
      throw speechError({ code: 'invalid_audio', message: 'Recognition requires bounded, finite mono PCM' });
    }
    // Each window maps native progress onto its own interval in the recording.
    report = onProgress;
    if (!client) {
      onProgress({ value: { phase: 'loading', completed: 0, total: 100 } });
      const file = await openStoredSpeechRecognitionModel({ modelId, signal });
      operation.signal.throwIfAborted();
      client = createSpeechRecognitionClient({
        observers: {
          onState({ state }) {
            switch (state.phase) {
            case 'loading_model':
              operation.loading({ progress: state.loadProgress });
              break;
            case 'recognizing':
              if (state.progress !== undefined) {
                const completed = state.progress;
                operation.observe({ emit: () => report?.({ value: { phase: 'computing', completed, total: 1 } }) });
              }
              break;
            case 'unloaded': case 'ready': case 'cancelling': case 'failed': case 'disposed': break;
            default: {
              const exhaustive: never = state.phase;
              throw new Error(String(exhaustive));
            }
            }
          },
        },
      });
      await client.loadModel({ file });
    }
    operation.signal.throwIfAborted();
    onProgress({ value: { phase: 'computing', completed: 0, total: 1 } });
    operation.signal.throwIfAborted();
    // The dedicated recognition worker takes ownership of its input buffer.
    const { text, languages, status, ...unhandled } = await client.transcribe({ samples: samples.slice(), sampleRate, language: input.language });
    unhandled satisfies Record<PropertyKey, never>;
    operation.signal.throwIfAborted();
    switch (status) {
    case 'cancelled': throw new DOMException('Recognition cancelled', 'AbortError');
    case 'complete': case 'max_seconds': case 'model_limit': break;
    default: {
      const exhaustive: never = status;
      throw new Error(String(exhaustive));
    }
    }
    onProgress({ value: { phase: 'computing', completed: 1, total: 1 } });
    // The worker result may be larger than a single transcription event.
    for (let offset = 0; offset < text.length;) {
      let end = Math.min(offset + 65536, text.length);
      if (end < text.length && text.charCodeAt(end - 1) >= 0xd800 && text.charCodeAt(end - 1) <= 0xdbff) {
        end--;
      }
      operation.signal.throwIfAborted();
      onEvent({ event: { type: 'textDelta', text: text.slice(offset, end) } });
      offset = end;
    }
    operation.signal.throwIfAborted();
    onEvent({ event: { type: 'completed', languages, reason: status } });
  };
  await operation.run({
    execute: () => run({ transcribeSpeech }),
    cancel: async () => client?.cancel(),
    async dispose() {
      if (!client) {
        return;
      }
      try {
        switch (scope) {
        case 'request': break;
        case 'subtitles':
          await client.releaseModel();
          break;
        default: {
          const exhaustive: never = scope;
          throw new Error(String(exhaustive));
        }
        }
      } finally {
        await client.dispose();
      }
    },
  });
}

export const transcribeSpeech: AudioInference['transcribeSpeech'] = ({ ...request }) => withLocalRecognition({
  modelId: request.input.modelId,
  signal: request.signal,
  scope: 'request',
  run: ({ transcribeSpeech }) => transcribeSpeech(request),
});

export const runSpeechDialogue: AudioInference['runSpeechDialogue'] = async ({ input, signal, onProgress, onFrame }) => {
  signal.throwIfAborted();
  const sampleRate = audioRateSchema.parse(input.audio.sampleRate);
  const { kind: _kind, language, name, persona, maxSeconds, seed, ...unhandled } = dialogueOptionsSchema.parse(input.options);
  unhandled satisfies Record<PropertyKey, never>;
  if (!speechDialogueLanguages.some(value => value === language) || name?.includes('\0') || persona?.includes('\0')) {
    throw speechError({ code: 'invalid_state', message: 'Invalid Haru dialogue language, name or persona' });
  }
  onProgress({ value: { phase: 'loading', completed: 0, total: 100 } });
  const file = await openStoredSpeechModel({ modelId: input.modelId, signal });
  const operation = createSpeechOperation({ signal, onProgress });
  let resume: (() => void) | undefined;
  let outputSamples = 0;
  let reader: ReadableStreamDefaultReader<Float32Array<ArrayBuffer>> | undefined;
  function closeInput(): void {
    resume?.();
    // Cancelling releases a pending read immediately. A remote stream source
    // can take longer to acknowledge cancellation than the worker needs to exit.
    void reader?.cancel().catch(() => undefined);
  }
  const client = createSpeechClient({
    observers: {
      onState({ state }) {
        switch (state.phase) {
        case 'loading_model':
          operation.loading({ progress: state.loadProgress });
          break;
        case 'unloaded': case 'ready': case 'starting': case 'running': case 'stopping':
        case 'completed': case 'failed': case 'disposed': break;
        default: {
          const exhaustive: never = state.phase;
          throw new Error(String(exhaustive));
        }
        }
        if (state.completion !== undefined || state.failure !== undefined) {
          closeInput();
        } else {
          resume?.();
        }
      },
      onFrame({ frame }) {
        const { samples, sampleRate, text, sequence: _sequence, ...unhandled } = frame;
        unhandled satisfies Record<PropertyKey, never>;
        operation.observe({
          emit() {
            outputSamples += samples.length;
            onFrame({ frame: exactObject<DialogueFrame>()({ samples, sampleRate, text }) });
            if (!operation.signal.aborted) {
              onProgress({ value: { phase: 'computing', completed: Math.min(maxSeconds, outputSamples / sampleRate), total: maxSeconds } });
            }
          },
        });
      },
    },
  });
  function completion() {
    operation.signal.throwIfAborted();
    const state = client.getState();
    if (state.failure !== undefined) {
      throw new SpeechRuntimeError({ details: state.failure });
    }
    switch (state.completion) {
    case 'cancelled': throw new DOMException('Dialogue cancelled', 'AbortError');
    case 'finished': case 'max_seconds': case undefined: return state.completion;
    default: {
      const exhaustive: never = state.completion;
      throw new Error(String(exhaustive));
    }
    }
  }
  function waitForChange(): Promise<void> {
    return new Promise<void>(resolve => {
      resume = resolve;
    });
  }
  return operation.run({
    cancel() {
      closeInput();
      return client.stop({ mode: 'cancel' });
    },
    async dispose() {
      reader?.releaseLock();
      await client.dispose();
    },
    async execute() {
      reader = input.audio.samples.getReader();
      await client.loadModel({ file });
      operation.signal.throwIfAborted();
      onProgress({ value: { phase: 'computing', completed: 0, total: maxSeconds } });
      operation.signal.throwIfAborted();
      await client.start({ options: exactObject<SpeechStartOptions>()({ inputSampleRate: sampleRate, language, name, persona, maxSeconds, seed }) });
      // The client queues at most two seconds. A stream chunk can be much
      // larger, so retry bounded slices only when the worker signals capacity.
      const sliceSamples = Math.floor(sampleRate / 4);
      while (completion() === undefined) {
        const { done, value } = await reader.read();
        if (done) {
          break;
        }
        const { samples } = audioPcmSchema.parse({ samples: value, sampleRate });
        for (let offset = 0; offset < samples.length && completion() === undefined;) {
          const part = samples.subarray(offset, offset + sliceSamples);
          const result = client.push({ samples: part, sampleRate });
          switch (result.kind) {
          case 'accepted':
            offset += part.length;
            break;
          case 'backpressure':
            await waitForChange();
            break;
          case 'not_running':
            throw speechError({ code: 'invalid_state', message: 'The dialogue stopped accepting input' });
          default: {
            const exhaustive: never = result;
            throw new Error(String(exhaustive));
          }
          }
        }
      }
      // Drain the backlog before the time-limited finish handshake. Waiting
      // for zero would deadlock on a partial frame until finish is called.
      while (completion() === undefined && client.getState().queuedSamples > sliceSamples) {
        await waitForChange();
      }
      if (completion() === undefined) {
        await client.stop({ mode: 'finish' });
      }
      const reason = completion();
      if (reason === undefined) {
        throw speechError({ code: 'runtime_failed', message: 'The dialogue ended without a completion status' });
      }
      return reason;
    },
  });
};

export const TEST_ONLY = {
};
