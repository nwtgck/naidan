import type { z } from 'zod';
import { synthesisSourceError, type AudioInference, type AudioOutput, type SynthesisInput, type TranscriptionEvent } from '@/01-models/audio-inference';
import type { NaidanRpcCall } from '@/features/naidan-rpc';
import { speechFrameSamples, speechSampleRate } from '@/features/speech-cpp-browser/types';
import { promiseAllKeyed } from '@/utils/promise';
import { audioWireLimits, type audioMethods, type peerDialogueEventSchema, type peerSynthesisEventSchema } from '@/features/naidan-rpc-integration/audio-contract';
import type { NaidanPeerClient } from '@/features/naidan-rpc-integration/contract';
import { livePcm, maxAudioModels, microphoneSource, pcmSource, readPcm, recognitionSampleLimit, transcriptionSequence, uploadPcm } from '@/features/naidan-rpc-integration/codecs/audio';
import { bytesSource } from '@/features/naidan-rpc-integration/codecs/transfer';

type AudioClient = Pick<NaidanPeerClient, keyof typeof audioMethods>;

// A closed result stream alone doesn't confirm the peer's final handshake.
// Cancelling the call retires sibling streams and any pending microphone pull.
async function completeCall<T, R>({ call, signal, receive }: {
  call: NaidanRpcCall<T>, signal: AbortSignal, receive({ result, signal }: { result: T, signal: AbortSignal }): Promise<R>,
}): Promise<R> {
  const stop = new AbortController();
  const lifetime = AbortSignal.any([signal, stop.signal]);
  void call.closed.catch(reason => stop.abort(reason));
  try {
    const result = await call.result;
    lifetime.throwIfAborted();
    const value = await receive({ result, signal: lifetime });
    await call.closed;
    signal.throwIfAborted();
    return value;
  } catch (error) {
    stop.abort(error);
    call.cancel({ reason: 'Audio request stopped' });
    throw error;
  }
}

function receiveModels<T>({ call, signal }: { call: NaidanRpcCall<ReadableStream<T>>, signal: AbortSignal }): Promise<T[]> {
  return completeCall({
    call,
    signal,
    async receive({ result, signal }) {
      const models: T[] = [];
      for await (const model of result) {
        signal.throwIfAborted();
        if (models.length >= maxAudioModels) {
          throw new Error('Too many remote audio models');
        }
        models.push(model);
      }
      return models;
    },
  });
}

type Completed = z.infer<typeof peerSynthesisEventSchema>;

async function readCompletion({ events }: { events: ReadableStream<Completed> }): Promise<Completed> {
  let completed: Completed | undefined;
  for await (const event of events) {
    if (completed || event.type !== 'completed') {
      throw new Error('Unexpected audio completion');
    }
    completed = event;
  }
  if (!completed) {
    throw new Error('Missing audio completion');
  }
  return completed;
}

function receiveRecording({ call, signal }: {
  call: NaidanRpcCall<{ sampleRate: number, audio: ReadableStream<Uint8Array>, events: ReadableStream<Completed> }>, signal: AbortSignal,
}): Promise<AudioOutput> {
  return completeCall({
    call,
    signal,
    async receive({ result, signal }) {
      const { audio, events, sampleRate, ...rest } = result;
      rest satisfies Record<PropertyKey, never>;
      const { samples, completion } = await promiseAllKeyed({
        samples: readPcm({ readable: audio, limit: audioWireLimits.sampleCount, expected: undefined, signal }),
        completion: readCompletion({ events }),
      });
      if (samples.length !== completion.sampleCount) {
        throw new Error('Audio completion length mismatch');
      }
      return { sampleRate, samples, reason: completion.reason, seed: completion.seed };
    },
  });
}

function synthesisOptions({ options }: { options: SynthesisInput['options'] }): Parameters<AudioClient['synthesizeSpeech']>[0]['input']['options'] {
  switch (options.kind) {
  case 'qwen3-tts-custom-voice':
    return { ...options, language: options.language, instructions: options.instructions, seed: options.seed };
  case 'irodori-tts':
    return { ...options, instructions: options.instructions, voice_caption: options.voice_caption, seed: options.seed };
  case 'drama3':
    return { ...options, seed: options.seed };
  default: {
    const unexpected: never = options;
    throw new Error(String(unexpected));
  }
  }
}

async function receiveDialogue({ result, signal, onFrame, maxSeconds }: {
  result: { sampleRate: number, audio: ReadableStream<Uint8Array>, events: ReadableStream<z.infer<typeof peerDialogueEventSchema>> },
  signal: AbortSignal, onFrame: Parameters<AudioInference['runSpeechDialogue']>[0]['onFrame'], maxSeconds: number,
}): ReturnType<AudioInference['runSpeechDialogue']> {
  if (result.sampleRate !== speechSampleRate) {
    throw new Error('Unexpected dialogue sample rate');
  }
  const pcm = livePcm({ data: result.audio, frameSamples: speechFrameSamples, signal }).getReader();
  const events = result.events.getReader();
  let sampleCount = 0;
  try {
    for (;;) {
      const { event, samples } = await promiseAllKeyed({ event: events.read(), samples: pcm.read() });
      signal.throwIfAborted();
      if (event.done) {
        throw new Error('Missing dialogue completion');
      }
      const value = event.value;
      switch (value.type) {
      case 'frame':
        if (samples.done || value.startSample !== sampleCount || value.sampleCount !== samples.value.length ||
            sampleCount + samples.value.length > maxSeconds * result.sampleRate) {
          throw new Error('Invalid dialogue frame');
        }
        sampleCount += samples.value.length;
        onFrame({ frame: { samples: samples.value, text: value.text, sampleRate: result.sampleRate } });
        break;
      case 'completed':
        if (!samples.done || value.sampleCount !== sampleCount || !(await events.read()).done) {
          throw new Error('Invalid dialogue completion');
        }
        return value.reason;
      default: {
        const unexpected: never = value;
        throw new Error(String(unexpected));
      }
      }
    }
  } finally {
    events.releaseLock();
    pcm.releaseLock();
  }
}

export function createPeerAudioInference({ client }: { client: AudioClient }): AudioInference {
  return {
    listSpeechSynthesisModels({ signal }) {
      const call = client.listSpeechSynthesisModels({ input: {}, on: {}, signal, timeoutMs: undefined });
      return receiveModels({ call, signal });
    },
    listSpeechRecognitionModels({ signal }) {
      const call = client.listSpeechRecognitionModels({ input: {}, on: {}, signal, timeoutMs: undefined });
      return receiveModels({ call, signal });
    },
    listAudioEnhancementModels({ signal }) {
      const call = client.listAudioEnhancementModels({ input: {}, on: {}, signal, timeoutMs: undefined });
      return receiveModels({ call, signal });
    },
    listSpeechDialogueModels({ signal }) {
      const call = client.listSpeechDialogueModels({ input: {}, on: {}, signal, timeoutMs: undefined });
      return receiveModels({ call, signal });
    },
    async synthesizeSpeech({ input, signal, onProgress }) {
      signal.throwIfAborted();
      const { modelId, text, reference, voiceFile, continuation, options, kind: _kind, ...rest } = input;
      rest satisfies Record<PropertyKey, never>;
      const error = synthesisSourceError({ options, reference: !!reference, voiceFile: !!voiceFile, continuation: !!continuation });
      if (error) {
        throw new Error(error);
      }
      const call = client.synthesizeSpeech({
        signal,
        timeoutMs: undefined,
        on: { progress: onProgress },
        input: {
          modelId,
          text,
          options: synthesisOptions({ options }),
          reference: reference && uploadPcm({ audio: reference }),
          voiceFile: voiceFile && { byteLength: voiceFile.length, data: bytesSource({ bytes: voiceFile }) },
          continuation: continuation && { text: continuation.text, audio: uploadPcm({ audio: continuation.audio }) },
        },
      });
      return receiveRecording({ call, signal });
    },
    async enhanceAudio({ input, signal, onProgress }) {
      signal.throwIfAborted();
      const { modelId, audio, options, kind: _kind, ...rest } = input;
      rest satisfies Record<PropertyKey, never>;
      const { chunkSizeInSeconds, hopLengthPortion, bwe } = options;
      const call = client.enhanceAudio({
        signal,
        timeoutMs: undefined,
        on: { progress: onProgress },
        input: { modelId, audio: uploadPcm({ audio }), options: { ...options, chunkSizeInSeconds, hopLengthPortion, bwe } },
      });
      return receiveRecording({ call, signal });
    },
    async transcribeSpeech({ input, signal, onProgress, onEvent }) {
      signal.throwIfAborted();
      const { modelId, audio, language, mode, timestamps, ...rest } = input;
      rest satisfies Record<PropertyKey, never>;
      const { samples, sampleRate } = audio;
      if (!samples.length || samples.length > recognitionSampleLimit({ sampleRate })) {
        throw new Error('Invalid transcription input length');
      }
      const call = client.transcribeSpeech({
        signal,
        timeoutMs: undefined,
        on: { progress: onProgress },
        input: { modelId, language, mode, timestamps, audio: { sampleRate, data: pcmSource({ samples, onEnd: undefined }) } },
      });
      const sequence = transcriptionSequence({ timestamps, seconds: samples.length / sampleRate });
      let completed: TranscriptionEvent | undefined;
      await completeCall({
        call,
        signal,
        async receive({ result, signal }) {
          for await (const event of result) {
            signal.throwIfAborted();
            sequence.accept({ event });
            switch (event.type) {
            case 'completed':
              completed = event;
              break;
            case 'textDelta':
            case 'segment':
              onEvent({ event });
              break;
            default: {
              const unexpected: never = event;
              throw new Error(String(unexpected));
            }
            }
          }
          sequence.finish();
        },
      });
      if (completed) {
        onEvent({ event: completed });
      }
    },
    async runSpeechDialogue({ input, signal, onProgress, onFrame }) {
      signal.throwIfAborted();
      const { modelId, options, audio, ...rest } = input;
      rest satisfies Record<PropertyKey, never>;
      const { seed, name, persona } = options;
      const mic = new AbortController();
      try {
        const call = client.runSpeechDialogue({
          signal,
          timeoutMs: undefined,
          on: { progress: onProgress },
          input: {
            modelId,
            options: { ...options, name, persona, seed },
            audio: { sampleRate: audio.sampleRate, data: microphoneSource({ samples: audio.samples, signal: AbortSignal.any([signal, mic.signal]) }) },
          },
        });
        return await completeCall({
          call,
          signal,
          receive: ({ result, signal }) => receiveDialogue({ result, signal, onFrame, maxSeconds: options.maxSeconds }),
        });
      } finally {
        mic.abort();
      }
    },
  };
}

export const TEST_ONLY = {
};
