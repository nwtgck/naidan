// @vitest-environment node
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { transcriptionEventSchema, type DialogueInput, type TranscriptionInput } from '@/01-models/audio-inference';
import { openStoredSpeechModel } from '@/features/speech-cpp-browser/models';
import { openStoredSpeechRecognitionModel } from '@/features/speech-cpp-browser/recognition/models';
import { initialSpeechRecognitionState, type SpeechRecognitionClient } from '@/features/speech-cpp-browser/recognition/types';
import { createSpeechRecognitionClient } from '@/features/speech-cpp-browser/recognition/worker/client';
import { speechError, type SpeechState } from '@/features/speech-cpp-browser/types';
import { createSpeechClient, type SpeechClient } from '@/features/speech-cpp-browser/worker/client';
import { runSpeechDialogue, transcribeSpeech, withLocalRecognition } from './local-speech';
import { transcribeCaptions } from './media-processing';

vi.mock('@/features/speech-cpp-browser/models', () => ({ openStoredSpeechModel: vi.fn() }));
vi.mock('@/features/speech-cpp-browser/recognition/models', () => ({ openStoredSpeechRecognitionModel: vi.fn() }));
vi.mock('@/features/speech-cpp-browser/worker/client', () => ({ createSpeechClient: vi.fn() }));
vi.mock('@/features/speech-cpp-browser/recognition/worker/client', () => ({ createSpeechRecognitionClient: vi.fn() }));

const file = new File(['model'], 'speech.gguf');

beforeEach(() => {
  vi.clearAllMocks();
  vi.mocked(openStoredSpeechRecognitionModel).mockResolvedValue(file);
  vi.mocked(openStoredSpeechModel).mockResolvedValue(file);
});

function recognitionFixture() {
  const input: TranscriptionInput = { modelId: 'user/asr', audio: { samples: new Float32Array([0.5]), sampleRate: 16000 }, mode: 'batch', timestamps: false, language: 'ja' };
  const client: SpeechRecognitionClient = {
    capability: { kind: 'available' },
    getState: initialSpeechRecognitionState,
    loadModel: vi.fn(async () => {}),
    transcribe: vi.fn<SpeechRecognitionClient['transcribe']>(async () => ({ text: 'hello', languages: ['ja'], status: 'complete' })),
    cancel: vi.fn(async () => {}),
    releaseModel: vi.fn(async () => {}),
    dispose: vi.fn(async () => {}),
  };
  vi.mocked(createSpeechRecognitionClient).mockReturnValue(client);
  const controller = new AbortController();
  const request = { input, signal: controller.signal, onEvent: vi.fn(), onProgress: vi.fn() };
  return { client, request, controller };
}

describe('local batch recognition', () => {
  it('reports loading, recognition and a terminal event while preserving input PCM', async () => {
    const { request, client } = recognitionFixture();
    vi.mocked(client.loadModel).mockImplementation(async () => {
      const { observers } = vi.mocked(createSpeechRecognitionClient).mock.calls[0]![0];
      observers.onState({ state: { ...initialSpeechRecognitionState(), phase: 'loading_model', loadProgress: { stage: 'reading_model', readBytes: 1, totalBytes: 2 } } });
    });
    vi.mocked(client.transcribe).mockImplementation(async ({ samples }) => {
      const { observers } = vi.mocked(createSpeechRecognitionClient).mock.calls[0]![0];
      observers.onState({ state: { ...initialSpeechRecognitionState(), phase: 'recognizing', progress: 0.5 } });
      structuredClone(samples, { transfer: [samples.buffer] });
      return { text: 'こんにちは', languages: ['ja'], status: 'model_limit' };
    });
    await transcribeSpeech(request);
    expect(openStoredSpeechRecognitionModel).toHaveBeenCalledWith({ modelId: 'user/asr', signal: request.signal });
    expect(client.loadModel).toHaveBeenCalledWith({ file });
    expect(request.input.audio.samples[0]).toBe(0.5);
    expect(request.onProgress.mock.calls[1]![0].value.completed).toBeGreaterThan(0);
    expect(request.onProgress).toHaveBeenCalledWith({ value: { phase: 'computing', completed: 0.5, total: 1 } });
    expect(request.onEvent.mock.calls).toEqual([[{ event: { type: 'textDelta', text: 'こんにちは' } }], [{ event: { type: 'completed', languages: ['ja'], reason: 'model_limit' } }]]);
    expect(client.releaseModel).not.toHaveBeenCalled();
    expect(client.dispose).toHaveBeenCalledOnce();
  });

  it('emits no empty delta and avoids a split surrogate at the event size limit', async () => {
    for (const text of ['', 'a'.repeat(65535) + '🎵']) {
      const { request, client } = recognitionFixture();
      vi.mocked(client.transcribe).mockResolvedValue({ text, languages: [], status: 'complete' });
      await transcribeSpeech(request);
      const events = request.onEvent.mock.calls.map(([{ event }]) => transcriptionEventSchema.parse(event));
      expect(events.at(-1)).toEqual({ type: 'completed', languages: [], reason: 'complete' });
      expect(events.flatMap(event => event.type === 'textDelta' ? [event.text] : [])).toEqual(text ? ['a'.repeat(65535), '🎵'] : []);
    }
  });

  it('rejects unsupported capabilities and invalid input before resolving the model', async () => {
    const { request } = recognitionFixture();
    const variants: Partial<TranscriptionInput>[] = [
      { mode: 'stream' }, { timestamps: true },
      { audio: { sampleRate: 8000, samples: new Float32Array(8000 * 180 + 1) } },
      { audio: { sampleRate: 16000, samples: new Float32Array([NaN]) } },
      { audio: { sampleRate: 16000, samples: new Float32Array([1.01]) } },
      { audio: { sampleRate: 7999, samples: new Float32Array([1]) } },
    ];
    for (const variant of variants) {
      await expect(transcribeSpeech({ ...request, input: { ...request.input, ...variant } })).rejects.toThrow();
    }
    expect(openStoredSpeechRecognitionModel).not.toHaveBeenCalled();
    expect(createSpeechRecognitionClient).not.toHaveBeenCalled();
  });

  it('cancels in-flight recognition without forwarding a late result', async () => {
    const { request, client, controller } = recognitionFixture();
    const started = Promise.withResolvers<void>();
    const cancelled = Promise.withResolvers<void>();
    vi.mocked(client.transcribe).mockImplementation(async () => {
      started.resolve();
      await cancelled.promise;
      return { text: 'late', languages: [], status: 'complete' };
    });
    vi.mocked(client.cancel).mockImplementation(async () => cancelled.resolve());
    vi.mocked(client.dispose).mockRejectedValue(new Error('Already closed'));
    const run = transcribeSpeech(request);
    await started.promise;
    controller.abort();
    await expect(run).rejects.toBe(controller.signal.reason);
    expect(request.onEvent).not.toHaveBeenCalled();
    expect(client.dispose).toHaveBeenCalledOnce();
  });
});

describe('local subtitle recognition', () => {
  function captionRun({ signal, samples }: { signal: AbortSignal, samples: Float32Array<ArrayBuffer> }) {
    const modelId = 'user/asr';
    const onProgress = vi.fn();
    const done = withLocalRecognition({
      modelId,
      signal,
      scope: 'subtitles',
      async run({ transcribeSpeech }) {
        await transcribeCaptions({
          inference: { transcribeSpeech },
          modelId,
          signal,
          onProgress,
          language: undefined,
          model: undefined,
          audio: { samples, sampleRate: 8000 },
        });
      },
    });
    return { done, onProgress };
  }

  it('loads once for all windows, maps progress per window and releases before the next run', async () => {
    const samples = new Float32Array(17 * 8000).fill(0.5);
    for (const count of [1, 2]) {
      const { client, controller } = recognitionFixture();
      vi.mocked(client.transcribe).mockImplementation(async () => {
        const { observers } = vi.mocked(createSpeechRecognitionClient).mock.calls.at(-1)![0];
        observers.onState({ state: { ...initialSpeechRecognitionState(), phase: 'recognizing', progress: 0.5 } });
        return { text: 'hello', languages: [], status: 'complete' };
      });
      const { done, onProgress } = captionRun({ signal: controller.signal, samples });
      await done;
      expect(openStoredSpeechRecognitionModel).toHaveBeenCalledTimes(count);
      expect(createSpeechRecognitionClient).toHaveBeenCalledTimes(count);
      expect(client.loadModel).toHaveBeenCalledOnce();
      expect(client.transcribe).toHaveBeenCalledTimes(3);
      expect(onProgress).toHaveBeenCalledWith({ value: { phase: 'computing', completed: 12 * 8000, total: samples.length } });
      expect(client.releaseModel).toHaveBeenCalledOnce();
      expect(client.dispose).toHaveBeenCalledOnce();
    }
  });

  it('never opens a worker for an all-silent recording', async () => {
    const { controller } = recognitionFixture();
    await captionRun({ signal: controller.signal, samples: new Float32Array(10 * 8000) }).done;
    expect(openStoredSpeechRecognitionModel).not.toHaveBeenCalled();
    expect(createSpeechRecognitionClient).not.toHaveBeenCalled();
  });

  it('releases after cancellation in a later window, even if unloading fails', async () => {
    const { client, controller } = recognitionFixture();
    const started = Promise.withResolvers<void>();
    const stopped = Promise.withResolvers<void>();
    vi.mocked(client.transcribe)
      .mockResolvedValueOnce({ text: 'first', languages: [], status: 'complete' })
      .mockImplementationOnce(async () => {
        started.resolve();
        await stopped.promise;
        return { text: '', languages: [], status: 'cancelled' };
      });
    vi.mocked(client.cancel).mockImplementation(async () => stopped.resolve());
    vi.mocked(client.releaseModel).mockRejectedValue(new Error('Connection already closed'));
    const { done } = captionRun({ signal: controller.signal, samples: new Float32Array(17 * 8000).fill(0.5) });
    await started.promise;
    controller.abort();
    await expect(done).rejects.toBe(controller.signal.reason);
    expect(client.transcribe).toHaveBeenCalledTimes(2);
    expect(client.releaseModel).toHaveBeenCalledOnce();
    expect(client.dispose).toHaveBeenCalledOnce();
  });

  it('releases the client when an incomplete result fails subtitle generation', async () => {
    const { client, controller } = recognitionFixture();
    vi.mocked(client.transcribe).mockResolvedValueOnce({ text: 'partial', languages: [], status: 'model_limit' });
    const { done } = captionRun({ signal: controller.signal, samples: new Float32Array(17 * 8000).fill(0.5) });
    await expect(done).rejects.toThrow('before completing');
    expect(client.transcribe).toHaveBeenCalledOnce();
    expect(client.releaseModel).toHaveBeenCalledOnce();
    expect(client.dispose).toHaveBeenCalledOnce();
  });
});

function dialogueFixture() {
  let state: SpeechState = { phase: 'unloaded', model: undefined, completion: undefined, queuedSamples: 0, failure: undefined, loadProgress: undefined };
  function observers() {
    return vi.mocked(createSpeechClient).mock.calls[0]![0].observers;
  }
  function change({ next }: { next: Partial<SpeechState> }) {
    state = { ...state, ...next };
    observers().onState({ state });
  }
  const output = { text: 'hello', samples: new Float32Array(3200), sampleRate: 24000 as const };
  const started = Promise.withResolvers<void>();
  const client: SpeechClient = {
    capability: { kind: 'available' },
    getState: () => state,
    loadModel: vi.fn(async () => change({ next: { phase: 'ready' } })),
    start: vi.fn(async () => {
      change({ next: { phase: 'running' } });
      observers().onFrame({ frame: { ...output, sequence: 0 } });
      started.resolve();
    }),
    push: vi.fn<SpeechClient['push']>(() => ({ kind: 'accepted' })),
    stop: vi.fn<SpeechClient['stop']>(async ({ mode }) => change({ next: { phase: 'completed', completion: mode === 'finish' ? 'finished' : 'cancelled' } })),
    releaseModel: vi.fn(async () => {}),
    dispose: vi.fn(async () => {}),
  };
  vi.mocked(createSpeechClient).mockReturnValue(client);
  const controller = new AbortController();
  const cancel = vi.fn();
  let source: ReadableStreamDefaultController<Float32Array<ArrayBuffer>>;
  const samples = new ReadableStream<Float32Array<ArrayBuffer>>({
    start(value) {
      source = value;
    },
    cancel,
  });
  const input: DialogueInput = { modelId: 'user/haru', audio: { sampleRate: 16000, samples }, options: { kind: 'haru', language: 'ja', name: 'Haru', persona: 'friendly', seed: 9, maxSeconds: 30 } };
  const request = { input, signal: controller.signal, onFrame: vi.fn(), onProgress: vi.fn() };
  return { client, request, controller, change, started: started.promise, cancel, source: source!, output };
}

describe('local Haru dialogue', () => {
  it('rejects unsupported options before opening the model or locking the stream', async () => {
    const { request } = dialogueFixture();
    for (const variant of [{ language: 'unknown' }, { name: 'invalid\0suffix' }, { maxSeconds: 3601 }]) {
      await expect(runSpeechDialogue({ ...request, input: { ...request.input, options: { ...request.input.options, ...variant } } })).rejects.toThrow();
    }
    expect(openStoredSpeechModel).not.toHaveBeenCalled();
    expect(request.input.audio.samples.locked).toBe(false);
  });

  it('relays initial output and drains a large chunk in order across backpressure', async () => {
    const { request, source, client, output, change } = dialogueFixture();
    const chunk = new Float32Array(34001);
    chunk[0] = 0.25;
    chunk[34000] = -0.5;
    source.enqueue(chunk);
    source.close();
    vi.mocked(client.push).mockImplementationOnce(() => {
      queueMicrotask(() => change({ next: { queuedSamples: 0 } }));
      return { kind: 'backpressure' };
    });
    await expect(runSpeechDialogue(request)).resolves.toBe('finished');
    expect(openStoredSpeechModel).toHaveBeenCalledWith({ modelId: 'user/haru', signal: request.signal });
    expect(client.loadModel).toHaveBeenCalledWith({ file });
    expect(client.start).toHaveBeenCalledWith({ options: { inputSampleRate: 16000, language: 'ja', maxSeconds: 30, seed: 9, name: 'Haru', persona: 'friendly' } });
    expect(request.onFrame).toHaveBeenCalledWith({ frame: output });
    const submitted = vi.mocked(client.push).mock.calls.slice(1).flatMap(([{ samples }]) => [...samples]);
    expect(new Float32Array(submitted)).toEqual(chunk);
    expect(client.stop).toHaveBeenCalledExactlyOnceWith({ mode: 'finish' });
    expect(client.dispose).toHaveBeenCalledOnce();
    expect(request.input.audio.samples.locked).toBe(false);
  });

  it('honors native max_seconds even while no input arrives', async () => {
    const { request, started, client, change, cancel } = dialogueFixture();
    const running = runSpeechDialogue(request);
    await started;
    change({ next: { phase: 'completed', completion: 'max_seconds' } });
    await expect(running).resolves.toBe('max_seconds');
    expect(client.stop).not.toHaveBeenCalled();
    expect(cancel).toHaveBeenCalledOnce();
    expect(client.dispose).toHaveBeenCalledOnce();
  });

  it('propagates failures while waiting for input and releases the reader', async () => {
    const { request, started, client, change, cancel } = dialogueFixture();
    const running = runSpeechDialogue(request);
    await started;
    const failure = speechError({ code: 'runtime_failed', message: 'Native error' }).details;
    change({ next: { phase: 'failed', failure } });
    await expect(running).rejects.toMatchObject({ details: failure });
    expect(cancel).toHaveBeenCalledOnce();
    expect(client.dispose).toHaveBeenCalledOnce();
    expect(request.input.audio.samples.locked).toBe(false);
  });

  it('interrupts a blocked read and cancels the worker on abort', async () => {
    const { request, started, controller, client, cancel } = dialogueFixture();
    const running = runSpeechDialogue(request);
    await started;
    await Promise.resolve();
    controller.abort();
    await expect(running).rejects.toBe(controller.signal.reason);
    expect(cancel).toHaveBeenCalledOnce();
    expect(client.stop).toHaveBeenCalledExactlyOnceWith({ mode: 'cancel' });
    expect(client.dispose).toHaveBeenCalledOnce();
  });

  it('interrupts a wait for queue capacity without requiring another native event', async () => {
    const { request, client, controller, source } = dialogueFixture();
    const blocked = Promise.withResolvers<void>();
    vi.mocked(client.push).mockImplementation(() => {
      blocked.resolve();
      return { kind: 'backpressure' };
    });
    source.enqueue(new Float32Array(3200));
    const running = runSpeechDialogue(request);
    await blocked.promise;
    controller.abort();
    await expect(running).rejects.toBe(controller.signal.reason);
    expect(client.push).toHaveBeenCalledOnce();
    expect(client.stop).toHaveBeenCalledExactlyOnceWith({ mode: 'cancel' });
    expect(client.dispose).toHaveBeenCalledOnce();
  });

  it('cancels if the output sink throws from a worker observer', async () => {
    const { request, client, cancel } = dialogueFixture();
    const error = new Error('Output closed');
    request.onFrame.mockImplementation(() => {
      throw error;
    });
    await expect(runSpeechDialogue(request)).rejects.toBe(error);
    expect(cancel).toHaveBeenCalledOnce();
    expect(client.stop).toHaveBeenCalledExactlyOnceWith({ mode: 'cancel' });
    expect(client.dispose).toHaveBeenCalledOnce();
  });
});
