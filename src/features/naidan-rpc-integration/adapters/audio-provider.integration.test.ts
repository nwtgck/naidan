// @vitest-environment node
import { expect, it, vi } from 'vitest';
import type { AudioInference, TranscriptionEvent } from '@/01-models/audio-inference';
import { contract, expose, methodNames, NaidanRpcPeer } from '@/features/naidan-rpc';
import { transportPair } from '@/features/naidan-rpc/test-transport';
import { unexpectedAudioMethods } from '@/features/naidan-rpc-integration/audio.test-support';
import { audioMethods } from '@/features/naidan-rpc-integration/audio-contract';
import { makeAudioHandlers } from '@/features/naidan-rpc-integration/handlers/inference/audio';
import { createInferenceBudget } from '@/features/naidan-rpc-integration/handlers/inference/budget';
import { createPeerAudioInference } from './audio-provider';

const definition = contract({ name: 'test.audio', methods: audioMethods });
const pcm = { sampleRate: 24000, samples: new Float32Array([0.5, -1, 1]) };
const synthesis = { kind: 'synthesis', modelId: 'reader', text: '[pause]Hello', options: { kind: 'irodori-tts', seed: 12 } } as const;
const dialogueOptions = { kind: 'haru', language: 'ja', maxSeconds: 10 } as const;
const frame = { sampleRate: 24000, samples: new Float32Array(3200).fill(0.5), text: 'start' };

function source<T>({ chunks }: { chunks: T[] }): ReadableStream<T> {
  return new ReadableStream<T>({
    start(controller) {
      for (const chunk of chunks) {
        controller.enqueue(chunk);
      }
      controller.close();
    },
  });
}

function peers({ audio, override }: {
  audio: Partial<AudioInference>, override?: Partial<ReturnType<typeof makeAudioHandlers>>,
}) {
  const lifetime = new AbortController();
  const transport = transportPair({ capacity: 2, fragmentBytes: 1019 });
  const inputBudget = createInferenceBudget({ capacity: 256 * 1024 * 1024 });
  const deliveryBudget = createInferenceBudget({ capacity: 128 * 1024 * 1024 });
  const handlers = makeAudioHandlers({
    inference: { inputBudget, deliveryBudget, resources: { audio: { ...unexpectedAudioMethods, ...audio } } },
  });
  const exposure = expose({
    contract: definition,
    allowedMethods: methodNames({ contract: definition }),
    implementation: { ...handlers, ...override },
  });
  const limits = { maxCalls: 2, maxCallTimeoutMs: undefined };
  const server = new NaidanRpcPeer({ transport: transport.b, exports: [exposure], limits, signal: lifetime.signal });
  const caller = new NaidanRpcPeer({ transport: transport.a, exports: [], limits, signal: lifetime.signal });
  const client = caller.client({ contract: definition });
  return {
    client,
    signal: lifetime.signal,
    remote: createPeerAudioInference({ client }),
    async idle() {
      await Promise.all([inputBudget.whenIdle(), deliveryBudget.whenIdle()]);
      expect(inputBudget.reserved).toBe(0);
      expect(deliveryBudget.reserved).toBe(0);
    },
    [Symbol.dispose]() {
      lifetime.abort();
      caller.dispose();
      server.dispose();
      transport.close();
    },
  };
}

it('keeps the four model inventories independent and preserves advertised capabilities', async () => {
  const audio: AudioInference = {
    ...unexpectedAudioMethods,
    async listSpeechSynthesisModels() {
      return [{
        modelId: 'reader',
        kind: 'irodori-tts',
        voices: [],
        languages: ['ja'],
        notation: 'tags',
        instructions: true,
        voiceCaption: false,
        reference: 'optional',
        voiceFile: false,
        continuation: true,
      }];
    },
    async listSpeechRecognitionModels() {
      return [{ modelId: 'asr', languages: [], timestamps: false, streaming: false, languageSelection: true, maxSeconds: 180 }];
    },
    async listAudioEnhancementModels() {
      return [{ modelId: 'enhance', kind: 're-use' }];
    },
    async listSpeechDialogueModels() {
      return [{ modelId: 'conversation', kind: 'haru', languages: ['ja', 'en'], maxSeconds: 60 }];
    },
  };
  using fixture = peers({ audio });
  const { remote, signal } = fixture;
  await expect(remote.listSpeechSynthesisModels({ signal })).resolves.toEqual(await audio.listSpeechSynthesisModels({ signal }));
  await expect(remote.listSpeechRecognitionModels({ signal })).resolves.toEqual(await audio.listSpeechRecognitionModels({ signal }));
  await expect(remote.listAudioEnhancementModels({ signal })).resolves.toEqual(await audio.listAudioEnhancementModels({ signal }));
  await expect(remote.listSpeechDialogueModels({ signal })).resolves.toEqual(await audio.listSpeechDialogueModels({ signal }));
});

it('round trips raw synthesis inputs and completes even when the audio needs several pulls', async () => {
  const input = { ...synthesis, reference: pcm, continuation: { text: 'lead', audio: pcm } };
  const output = { sampleRate: 48000, samples: new Float32Array(70000).fill(-0.125), seed: 24, reason: 'frame_limit' } as const;
  const progress = { phase: 'computing', completed: 1, total: 10 } as const;
  const onProgress = vi.fn();
  using fixture = peers({
    audio: {
      async synthesizeSpeech({ input: received, onProgress }) {
        expect(received).toEqual(input);
        onProgress({ value: progress });
        return output;
      },
    },
  });
  const actual = await fixture.remote.synthesizeSpeech({ input, signal: fixture.signal, onProgress });
  expect(actual.samples.length).toBe(70000);
  expect(actual.samples.every(sample => sample === -0.125)).toBe(true);
  expect(actual).toMatchObject({ sampleRate: 48000, reason: 'frame_limit', seed: 24 });
  expect(onProgress).toHaveBeenCalledWith({ value: progress });
  await fixture.idle();
});

it('preserves enhancement settings and its output sample rate', async () => {
  const input = { kind: 'enhancement', audio: pcm, options: { kind: 're-use', bwe: 48000 }, modelId: 'repair' } as const;
  using fixture = peers({
    audio: {
      async enhanceAudio({ input: received }) {
        expect(received).toEqual(input);
        return { ...pcm, sampleRate: 48000, reason: 'complete' };
      },
    },
  });
  await expect(fixture.remote.enhanceAudio({ input, signal: fixture.signal, onProgress() {} })).resolves.toEqual({ ...pcm, sampleRate: 48000, reason: 'complete' });
  await fixture.idle();
});

it('transmits transcription text and language completion in order', async () => {
  const input = { modelId: 'asr', language: undefined, mode: 'batch', timestamps: false, audio: pcm } as const;
  const events: TranscriptionEvent[] = [{ type: 'textDelta', text: 'Hello' }, { type: 'completed', languages: ['en'], reason: 'complete' }];
  const received: TranscriptionEvent[] = [];
  using fixture = peers({
    audio: {
      async transcribeSpeech({ input: request, onEvent }) {
        expect(request).toEqual(input);
        for (const event of events) {
          onEvent({ event });
        }
      },
    },
  });
  await fixture.remote.transcribeSpeech({ signal: fixture.signal, input, onProgress() {}, onEvent: ({ event }) => received.push(event) });
  expect(received).toEqual(events);
  await fixture.idle();
});

it('receives dialogue before the microphone starts, responds before EOF and drains the tail', async () => {
  const mic = new TransformStream<Float32Array<ArrayBuffer>, Float32Array<ArrayBuffer>>();
  const writer = mic.writable.getWriter();
  const started = Promise.withResolvers<void>();
  const responded = Promise.withResolvers<void>();
  const received: string[] = [];
  using fixture = peers({
    audio: {
      async runSpeechDialogue({ input, onFrame }) {
        onFrame({ frame });
        for await (const samples of input.audio.samples) {
          expect(samples).toEqual(pcm.samples);
          onFrame({ frame: { ...frame, text: 'reply' } });
        }
        onFrame({ frame: { ...frame, text: 'tail' } });
        return 'finished';
      },
    },
  });
  const result = fixture.remote.runSpeechDialogue({
    signal: fixture.signal,
    onProgress() {},
    input: { modelId: 'conversation', audio: { sampleRate: 24000, samples: mic.readable }, options: dialogueOptions },
    onFrame({ frame: next }) {
      expect(next.samples.length).toBe(3200);
      expect(next.samples[3199]).toBe(0.5);
      received.push(next.text);
      if (next.text === 'start') {
        started.resolve();
      } else if (next.text === 'reply') {
        responded.resolve();
      }
    },
  });
  await started.promise;
  await writer.write(pcm.samples);
  await responded.promise;
  await writer.close();
  await expect(result).resolves.toBe('finished');
  expect(received).toEqual(['start', 'reply', 'tail']);
  await fixture.idle();
});

it('aborts the pending microphone and native session when the receiver cancels during playback', async () => {
  const stop = new AbortController();
  const micCancelled = vi.fn();
  const nativeStopped = Promise.withResolvers<void>();
  using fixture = peers({
    audio: {
      async runSpeechDialogue({ signal, onFrame }) {
        onFrame({ frame });
        signal.addEventListener('abort', () => nativeStopped.resolve(), { once: true });
        await nativeStopped.promise;
        signal.throwIfAborted();
        return 'finished';
      },
    },
  });
  const samples = new ReadableStream<Float32Array<ArrayBuffer>>({ cancel: micCancelled });
  await expect(fixture.remote.runSpeechDialogue({
    signal: stop.signal,
    onProgress() {},
    onFrame: () => stop.abort(),
    input: { modelId: 'conversation', audio: { sampleRate: 24000, samples }, options: dialogueOptions },
  })).rejects.toThrow();
  await nativeStopped.promise;
  await fixture.idle();
  expect(micCancelled).toHaveBeenCalledOnce();
});

it.each([
  Uint8Array.of(0, 0, 0),
  Uint8Array.of(0, 0, 0, 0, 1),
  Uint8Array.of(0, 0, 192, 127),
  Uint8Array.of(0, 0, 0, 64),
])('rejects malformed PCM before inference (%j)', async data => {
  const enhanceAudio = vi.fn(unexpectedAudioMethods.enhanceAudio);
  using fixture = peers({ audio: { enhanceAudio } });
  const call = fixture.client.enhanceAudio({
    input: {
      modelId: 'repair',
      audio: { sampleRate: 24000, sampleCount: 1, data: source({ chunks: [data] }) },
      options: { kind: 're-use', bwe: undefined, chunkSizeInSeconds: undefined, hopLengthPortion: undefined },
    },
    signal: fixture.signal,
    timeoutMs: undefined,
    on: { progress: undefined },
  });
  await expect(call.result).rejects.toThrow();
  await expect(call.closed).rejects.toThrow();
  expect(enhanceAudio).not.toHaveBeenCalled();
  await fixture.idle();
});

it('rejects a peer completion that disagrees with the delivered PCM length', async () => {
  using fixture = peers({
    audio: {},
    override: {
      synthesizeSpeech: () => ({
        sampleRate: 24000,
        audio: source({ chunks: [Uint8Array.of(0), Uint8Array.of(0, 0, 63)] }),
        events: source({ chunks: [{ type: 'completed', sampleCount: 2, reason: 'complete' } as const] }),
      }),
    },
  });
  await expect(fixture.remote.synthesizeSpeech({ input: synthesis, signal: fixture.signal, onProgress() {} })).rejects.toThrow('length mismatch');
});

it('uses the entire prepared voice file for Drama 3', async () => {
  const voiceFile = Uint8Array.of(0, 255, 78, 45);
  using fixture = peers({
    audio: {
      async synthesizeSpeech({ input }) {
        expect(input.voiceFile).toEqual(voiceFile);
        return { ...pcm, reason: 'complete' };
      },
    },
  });
  const input = { ...synthesis, voiceFile, options: { kind: 'drama3' } } as const;
  await expect(fixture.remote.synthesizeSpeech({ input, signal: fixture.signal, onProgress() {} })).resolves.toMatchObject({ samples: pcm.samples });
});

it('rejects incompatible synthesis inputs at the server before asking for private bytes', async () => {
  const pull = vi.fn(() => {
    throw new Error('Unexpected upload');
  });
  const synthesizeSpeech = vi.fn(unexpectedAudioMethods.synthesizeSpeech);
  using fixture = peers({ audio: { synthesizeSpeech } });
  const call = fixture.client.synthesizeSpeech({
    input: {
      modelId: 'reader',
      text: 'Hello',
      options: { kind: 'drama3', seed: undefined },
      reference: { sampleCount: 1, sampleRate: 24000, data: new ReadableStream<Uint8Array>({ pull }, { highWaterMark: 0 }) },
      voiceFile: undefined,
      continuation: undefined,
    },
    signal: fixture.signal,
    timeoutMs: undefined,
    on: { progress: undefined },
  });
  await expect(call.result).rejects.toMatchObject({ code: 'INVALID_ARGUMENT' });
  await expect(call.closed).rejects.toThrow();
  expect(pull).not.toHaveBeenCalled();
  expect(synthesizeSpeech).not.toHaveBeenCalled();
  await fixture.idle();
});

it('does not publish transcription completion if there is a trailing event', async () => {
  const onEvent = vi.fn();
  using fixture = peers({
    audio: {},
    override: {
      transcribeSpeech: () => source<TranscriptionEvent>({
        chunks: [{ type: 'completed', languages: [], reason: 'complete' }, { type: 'textDelta', text: 'extra' }],
      }),
    },
  });
  const input = { modelId: 'asr', audio: pcm, mode: 'batch', timestamps: false, language: undefined } as const;
  await expect(fixture.remote.transcribeSpeech({ input, signal: fixture.signal, onProgress() {}, onEvent })).rejects.toThrow('Unexpected transcription event');
  expect(onEvent).not.toHaveBeenCalled();
});

it('reassembles unaligned dialogue samples and multiple frames per byte chunk', async () => {
  const bytes = new Uint8Array(3200 * 4 * 2);
  const data = new DataView(bytes.buffer);
  data.setFloat32(0, 0.25, true);
  data.setFloat32(3200 * 4, -0.5, true);
  using fixture = peers({
    audio: {},
    override: {
      runSpeechDialogue: () => ({
        sampleRate: 24000,
        audio: source({ chunks: [bytes.slice(0, 1), bytes.slice(1, 3), bytes.slice(3)] }),
        events: source({
          chunks: [
            { type: 'frame', sampleCount: 3200, startSample: 0, text: '' } as const,
            { type: 'frame', sampleCount: 3200, startSample: 3200, text: 'Hi' } as const,
            { type: 'completed', sampleCount: 6400, reason: 'max_seconds' } as const,
          ],
        }),
      }),
    },
  });
  const first: number[] = [];
  const reason = await fixture.remote.runSpeechDialogue({
    signal: fixture.signal,
    onProgress() {},
    input: { modelId: 'conversation', audio: { sampleRate: 24000, samples: source({ chunks: [] }) }, options: dialogueOptions },
    onFrame({ frame }) {
      first.push(frame.samples[0]!);
    },
  });
  expect(reason).toBe('max_seconds');
  expect(first).toEqual([0.25, -0.5]);
});

it('fails both dialogue streams on a synchronous burst beyond the bounded queue', async () => {
  using fixture = peers({
    audio: {
      async runSpeechDialogue({ onFrame, signal }) {
        for (let i = 0; i < 32; i++) {
          onFrame({ frame });
          signal.throwIfAborted();
        }
        return 'finished';
      },
    },
  });
  await expect(fixture.remote.runSpeechDialogue({
    signal: fixture.signal,
    onProgress() {},
    onFrame() {},
    input: { modelId: 'conversation', audio: { sampleRate: 24000, samples: source({ chunks: [] }) }, options: dialogueOptions },
  })).rejects.toThrow();
  await fixture.idle();
});

it('stops a still-open microphone when Haru reaches its native time limit first', async () => {
  const cancelled = vi.fn();
  using fixture = peers({
    audio: {
      async runSpeechDialogue({ input, onFrame }) {
        const reader = input.audio.samples.getReader();
        await reader.read();
        onFrame({ frame });
        await reader.cancel();
        reader.releaseLock();
        return 'max_seconds';
      },
    },
  });
  const samples = new ReadableStream<Float32Array<ArrayBuffer>>({
    start(controller) {
      controller.enqueue(pcm.samples);
    },
    cancel: cancelled,
  });
  await expect(fixture.remote.runSpeechDialogue({
    signal: fixture.signal,
    onProgress() {},
    onFrame() {},
    input: { modelId: 'conversation', audio: { sampleRate: 24000, samples }, options: dialogueOptions },
  })).resolves.toBe('max_seconds');
  await fixture.idle();
  expect(cancelled).toHaveBeenCalledOnce();
});
