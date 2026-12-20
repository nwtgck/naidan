import type { z } from 'zod';
import { audioOutputSchema, maxReferenceSeconds, synthesisSourceError, type AudioOutput, type AudioPcm, type TranscriptionEvent } from '@/01-models/audio-inference';
import { NaidanRpcError } from '@/features/naidan-rpc';
import { speechFrameSamples, speechSampleRate } from '@/features/speech-cpp-browser/types';
import type { NaidanPeerImplementation } from '@/features/naidan-rpc-integration/contract';
import type { audioMethods, peerDialogueEventSchema } from '@/features/naidan-rpc-integration/audio-contract';
import { encodePcm, livePcm, maxAudioModels, pcmSource, readPcm, recognitionSampleLimit, transcriptionSequence } from '@/features/naidan-rpc-integration/codecs/audio';
import { collectBytes, computationSource } from '@/features/naidan-rpc-integration/codecs/transfer';
import type { InferenceBudget } from './budget';
import type { InferenceDependencies } from './handlers';
import type { PeerInvocation } from './resources';

type AudioDependencies = Pick<InferenceDependencies, 'inputBudget' | 'deliveryBudget'> & {
  resources: Pick<InferenceDependencies['resources'], 'audio'>,
};

function listModels<T>({ signal, list }: { signal: AbortSignal, list({ signal }: { signal: AbortSignal }): Promise<T[]> }) {
  return computationSource<T>({
    signal,
    async run({ emit, signal }) {
      const models = await list({ signal });
      if (models.length > maxAudioModels) {
        throw new NaidanRpcError({ code: 'RESOURCE_EXHAUSTED' });
      }
      for (const value of models) {
        await emit({ value });
      }
    },
  });
}

async function receiveUpload({ upload, signal }: { upload: PeerInvocation<'enhanceAudio'>['input']['audio'], signal: AbortSignal }): Promise<AudioPcm> {
  const { data, sampleCount, sampleRate, ...rest } = upload;
  rest satisfies Record<PropertyKey, never>;
  return { sampleRate, samples: await readPcm({ readable: data, expected: sampleCount, limit: sampleCount, signal }) };
}

function deliver<T>({ output, completion, budget, signal }: {
  output: AudioOutput, completion: T, budget: InferenceBudget, signal: AbortSignal,
}) {
  signal.throwIfAborted();
  const { sampleRate, samples } = audioOutputSchema.parse(output);
  const lease = budget.reserve({ bytes: samples.buffer.byteLength });
  const release = () => {
    signal.removeEventListener('abort', release);
    lease.release();
  };
  signal.addEventListener('abort', release, { once: true });
  return {
    sampleRate,
    audio: pcmSource({ samples, onEnd: release }),
    events: new ReadableStream<T>({
      start(controller) {
        controller.enqueue(completion);
        controller.close();
      },
    }),
  };
}

async function synthesizeSpeech({ inference, request }: { inference: AudioDependencies, request: PeerInvocation<'synthesizeSpeech'> }) {
  const { input, signal, notify } = request;
  const { modelId, options, text, reference, voiceFile, continuation, ...rest } = input;
  rest satisfies Record<PropertyKey, never>;
  if (synthesisSourceError({ options, reference: !!reference, voiceFile: !!voiceFile, continuation: !!continuation }) ||
      (reference && reference.sampleCount > maxReferenceSeconds * reference.sampleRate)) {
    throw new NaidanRpcError({ code: 'INVALID_ARGUMENT' });
  }
  const bytes = ((reference?.sampleCount ?? 0) + (continuation?.audio.sampleCount ?? 0)) * Float32Array.BYTES_PER_ELEMENT + (voiceFile?.byteLength ?? 0);
  // Reserve for both growing wire buffers and the decoded representation.
  const lease = inference.inputBudget.reserve({ bytes: 2 * bytes });
  try {
    const recording = reference && await receiveUpload({ upload: reference, signal });
    const voice = voiceFile && await collectBytes({ readable: voiceFile.data, limit: voiceFile.byteLength, signal });
    if (voiceFile && voice?.length !== voiceFile.byteLength) {
      throw new NaidanRpcError({ code: 'INVALID_ARGUMENT' });
    }
    const preceding = continuation && { text: continuation.text, audio: await receiveUpload({ upload: continuation.audio, signal }) };
    signal.throwIfAborted();
    const output = await inference.resources.audio.synthesizeSpeech({
      input: { kind: 'synthesis', modelId, text, options, reference: recording, voiceFile: voice, continuation: preceding },
      signal,
      onProgress: notify.progress,
    });
    return deliver({
      signal,
      budget: inference.deliveryBudget,
      output,
      completion: { type: 'completed', sampleCount: output.samples.length, reason: output.reason, seed: output.seed } as const,
    });
  } finally {
    lease.release();
  }
}

async function enhanceAudio({ inference, request }: { inference: AudioDependencies, request: PeerInvocation<'enhanceAudio'> }) {
  const { input, signal, notify } = request;
  const { modelId, options, audio, ...rest } = input;
  rest satisfies Record<PropertyKey, never>;
  const lease = inference.inputBudget.reserve({ bytes: 2 * audio.sampleCount * Float32Array.BYTES_PER_ELEMENT });
  try {
    const recording = await receiveUpload({ upload: audio, signal });
    signal.throwIfAborted();
    const output = await inference.resources.audio.enhanceAudio({
      input: { kind: 'enhancement', modelId, options, audio: recording },
      signal,
      onProgress: notify.progress,
    });
    switch (output.reason) {
    case 'complete':
      break;
    case 'frame_limit':
    case 'context_limit':
    case 'model_limit':
    case 'max_seconds':
      throw new Error('Incomplete audio enhancement');
    default: {
      const unexpected: never = output.reason;
      throw new Error(String(unexpected));
    }
    }
    return deliver({
      signal,
      budget: inference.deliveryBudget,
      output,
      completion: { type: 'completed', sampleCount: output.samples.length, reason: 'complete' } as const,
    });
  } finally {
    lease.release();
  }
}

function transcribeSpeech({ inference, request }: { inference: AudioDependencies, request: PeerInvocation<'transcribeSpeech'> }) {
  const { input, signal, notify } = request;
  const { modelId, language, mode, timestamps, audio, ...rest } = input;
  rest satisfies Record<PropertyKey, never>;
  return computationSource<TranscriptionEvent>({
    signal,
    async run({ signal, emit }) {
      // The local recognizer accepts one bounded recording per call.
      const limit = recognitionSampleLimit({ sampleRate: audio.sampleRate });
      const lease = inference.inputBudget.reserve({ bytes: 2 * limit * Float32Array.BYTES_PER_ELEMENT });
      const events: TranscriptionEvent[] = [];
      try {
        const samples = await readPcm({ readable: audio.data, limit, expected: undefined, signal });
        const sequence = transcriptionSequence({ timestamps, seconds: samples.length / audio.sampleRate });
        signal.throwIfAborted();
        await inference.resources.audio.transcribeSpeech({
          input: { modelId, language, mode, timestamps, audio: { sampleRate: audio.sampleRate, samples } },
          signal,
          onProgress: notify.progress,
          onEvent({ event }) {
            sequence.accept({ event });
            events.push(event);
          },
        });
        sequence.finish();
      } finally {
        lease.release();
      }
      for (const value of events) {
        await emit({ value });
      }
    },
  });
}

// Haru pushes frames synchronously. Never drop either half of a frame or let
// a stalled reader retain unlimited speech. Keep the lease until both queues
// have drained and the local microphone session has actually returned.
const maxQueuedFrames = 16;

function dialogueChannel<T>({ signal, cancel }: { signal: AbortSignal, cancel(): Promise<void> }) {
  const drained = Promise.withResolvers<void>();
  let sink: ReadableStreamDefaultController<T>;
  let finished = false;
  const closeIfDrained = () => {
    if (finished && sink.desiredSize === 1) {
      sink.close();
      drained.resolve();
    }
  };
  const readable = new ReadableStream<T>({
    start(controller) {
      sink = controller;
      signal.addEventListener('abort', () => {
        sink.error(signal.reason);
        drained.resolve();
      }, { once: true });
    },
    pull: closeIfDrained,
    cancel,
  }, { highWaterMark: 1 });
  return {
    readable,
    drained: drained.promise,
    send({ value }: { value: T }) {
      signal.throwIfAborted();
      if (sink.desiredSize === null || sink.desiredSize <= -maxQueuedFrames) {
        throw new NaidanRpcError({ code: 'RESOURCE_EXHAUSTED' });
      }
      sink.enqueue(value);
    },
    finish() {
      finished = true;
      closeIfDrained();
    },
  };
}

function runSpeechDialogue({ inference, request }: { inference: AudioDependencies, request: PeerInvocation<'runSpeechDialogue'> }) {
  const { input, signal, notify } = request;
  const { modelId, options, audio, ...rest } = input;
  rest satisfies Record<PropertyKey, never>;
  signal.throwIfAborted();
  const stop = new AbortController();
  const aborted = () => stop.abort(signal.reason);
  const cancel = async () => {
    stop.abort();
    await task;
  };
  const pcm = dialogueChannel<Uint8Array>({ signal: stop.signal, cancel });
  const events = dialogueChannel<z.infer<typeof peerDialogueEventSchema>>({ signal: stop.signal, cancel });
  signal.addEventListener('abort', aborted, { once: true });
  const task = (async () => {
    const leases: ReturnType<InferenceBudget['reserve']>[] = [];
    try {
      leases.push(inference.inputBudget.reserve({ bytes: 4 * 1024 * 1024 }));
      leases.push(inference.deliveryBudget.reserve({ bytes: (maxQueuedFrames + 1) * (speechFrameSamples * Float32Array.BYTES_PER_ELEMENT + 2 * 65536) }));
      const samples = livePcm({ data: audio.data, frameSamples: undefined, signal: stop.signal });
      let sampleCount = 0;
      const reason = await inference.resources.audio.runSpeechDialogue({
        input: { modelId, options, audio: { sampleRate: audio.sampleRate, samples } },
        signal: stop.signal,
        onProgress: notify.progress,
        onFrame({ frame }) {
          try {
            if (frame.sampleRate !== speechSampleRate || frame.samples.length !== speechFrameSamples || frame.text.length > 65536 ||
                sampleCount + frame.samples.length > options.maxSeconds * speechSampleRate) {
              throw new Error('Unexpected dialogue frame');
            }
            pcm.send({ value: encodePcm({ samples: frame.samples }) });
            events.send({ value: { type: 'frame', text: frame.text, startSample: sampleCount, sampleCount: frame.samples.length } });
            sampleCount += frame.samples.length;
          } catch (error) {
            stop.abort(error);
          }
        },
      });
      events.send({ value: { type: 'completed', sampleCount, reason } });
      events.finish();
      pcm.finish();
      await Promise.all([pcm.drained, events.drained]);
    } catch (error) {
      stop.abort(error);
    } finally {
      signal.removeEventListener('abort', aborted);
      for (const lease of leases) {
        lease.release();
      }
    }
  })();
  return { sampleRate: speechSampleRate, audio: pcm.readable, events: events.readable };
}

export function makeAudioHandlers({ inference }: { inference: AudioDependencies }): Pick<NaidanPeerImplementation, keyof typeof audioMethods> {
  const audio = inference.resources.audio;
  return {
    listSpeechSynthesisModels: ({ signal }) => listModels({ signal, list: ({ signal }) => audio.listSpeechSynthesisModels({ signal }) }),
    listSpeechRecognitionModels: ({ signal }) => listModels({ signal, list: ({ signal }) => audio.listSpeechRecognitionModels({ signal }) }),
    listAudioEnhancementModels: ({ signal }) => listModels({ signal, list: ({ signal }) => audio.listAudioEnhancementModels({ signal }) }),
    listSpeechDialogueModels: ({ signal }) => listModels({ signal, list: ({ signal }) => audio.listSpeechDialogueModels({ signal }) }),
    synthesizeSpeech: ({ ...request }) => synthesizeSpeech({ inference, request }),
    enhanceAudio: ({ ...request }) => enhanceAudio({ inference, request }),
    transcribeSpeech: ({ ...request }) => transcribeSpeech({ inference, request }),
    runSpeechDialogue: ({ ...request }) => runSpeechDialogue({ inference, request }),
  };
}

export const TEST_ONLY = {
};
