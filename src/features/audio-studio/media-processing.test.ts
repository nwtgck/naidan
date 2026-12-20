// @vitest-environment node
import { describe, expect, it, vi } from 'vitest';
import type { AudioInference, AudioProgressCallback } from '@/01-models/audio-inference';
import { enhanceRecording, transcribeCaptions } from './media-processing';

describe('recording enhancement', () => {
  const source = Float32Array.of(0, .25, .5, .75, 1);
  const settings = { audio: { sampleRate: 8000, samples: source }, modelId: 'enhancer', signal: new AbortController().signal, onProgress: vi.fn<AudioProgressCallback>() };

  it('sends only the selected frames, including the backing buffer, and preserves the rest of the timeline', async () => {
    const enhanceAudio = vi.fn<AudioInference['enhanceAudio']>(async ({ input }) => {
      expect(input.audio.samples).toEqual(Float32Array.of(.25, .5, .75));
      expect(input.audio.samples.buffer.byteLength).toBe(3 * Float32Array.BYTES_PER_ELEMENT);
      return { ...input.audio, samples: input.audio.samples.fill(-.5), reason: 'complete' };
    });
    const result = await enhanceRecording({ ...settings, inference: { enhanceAudio }, region: [1 / 8000, 4 / 8000] });
    expect(enhanceAudio).toHaveBeenCalledOnce();
    expect(result).toEqual({ sampleRate: 8000, samples: Float32Array.of(0, -.5, -.5, -.5, 1) });
    expect(source).toEqual(Float32Array.of(0, .25, .5, .75, 1));
  });

  it('does not apply a truncated, shifted or cancelled response', async () => {
    const request = { ...settings, region: undefined };
    const output = { ...settings.audio, reason: 'complete' as const };
    for (const invalid of [
      { ...output, samples: source.slice(1) }, { ...output, sampleRate: 16000 }, { ...output, reason: 'frame_limit' as const },
    ]) {
      await expect(enhanceRecording({ ...request, inference: { enhanceAudio: async () => invalid } })).rejects.toThrow('timeline');
    }
    const controller = new AbortController();
    await expect(enhanceRecording({
      ...request,
      signal: controller.signal,
      inference: {
        enhanceAudio: async () => {
          controller.abort();
          return output;
        },
      },
    })).rejects.toMatchObject({ name: 'AbortError' });
  });
});

describe('subtitle recognition', () => {
  const sampleRate = 16000;
  const settings = { modelId: 'recognizer', language: 'en', model: undefined, signal: new AbortController().signal, onProgress: vi.fn<AudioProgressCallback>() };

  it('uses bounded real input intervals for text-only models, including the final partial interval', async () => {
    const samples = new Float32Array(sampleRate * 17.5).fill(.25);
    const transcribeSpeech = vi.fn<AudioInference['transcribeSpeech']>(async ({ input, onEvent }) => {
      expect(input).toMatchObject({ mode: 'batch', timestamps: false, modelId: 'recognizer', language: 'en' });
      expect(input.audio.samples.length).toBeLessThanOrEqual(8 * sampleRate);
      onEvent({ event: { type: 'textDelta', text: 'first ' } });
      onEvent({ event: { type: 'textDelta', text: 'second' } });
      onEvent({ event: { type: 'completed', languages: ['en'], reason: 'complete' } });
    });
    const result = await transcribeCaptions({ ...settings, audio: { sampleRate, samples }, inference: { transcribeSpeech } });
    expect(result).toEqual([
      { id: 1, from: 0, to: 8, text: 'first second' },
      { id: 2, from: 8, to: 16, text: 'first second' },
      { id: 3, from: 16, to: 17.5, text: 'first second' },
    ]);
    expect(transcribeSpeech).toHaveBeenCalledTimes(3);
    expect(settings.onProgress).toHaveBeenLastCalledWith({ value: { phase: 'computing', completed: samples.length, total: samples.length } });
  });

  it('cuts at quiet windows, keeping every sample once without overlap', async () => {
    const samples = new Float32Array(11 * sampleRate).fill(.75);
    samples.fill(0, 6 * sampleRate, 6.1 * sampleRate);
    const lengths: number[] = [];
    const result = await transcribeCaptions({
      ...settings,
      audio: { sampleRate, samples },
      inference: {
        async transcribeSpeech({ input, onEvent }) {
          lengths.push(input.audio.samples.length);
          onEvent({ event: { type: 'textDelta', text: 'content' } });
          onEvent({ event: { type: 'completed', languages: [], reason: 'complete' } });
        },
      },
    });
    expect(result[0]?.to).toBe(6.05);
    expect(result[1]?.from).toBe(6.05);
    expect(lengths).toEqual([96800, 79200]);
  });

  it('respects per-model caps and offsets native segment timestamps once, without duplicating text deltas or transcribing silence', async () => {
    const samples = new Float32Array(sampleRate * 6).fill(.5, sampleRate * 2);
    const transcribeSpeech = vi.fn<AudioInference['transcribeSpeech']>(async ({ input, onEvent }) => {
      expect(input.timestamps).toBe(true);
      expect(input.audio.samples.length).toBe(sampleRate * 2);
      onEvent({ event: { type: 'textDelta', text: 'duplicate' } });
      onEvent({ event: { type: 'segment', startSeconds: .2, endSeconds: 1.5, text: 'hello' } });
      onEvent({ event: { type: 'completed', languages: ['en'], reason: 'complete' } });
    });
    const result = await transcribeCaptions({
      ...settings,
      audio: { sampleRate, samples },
      inference: { transcribeSpeech },
      model: { timestamps: true, maxSeconds: 2 },
    });
    expect(result).toEqual([{ id: 1, from: 2.2, to: 3.5, text: 'hello' }, { id: 2, from: 4.2, to: 5.5, text: 'hello' }]);
    expect(transcribeSpeech).toHaveBeenCalledTimes(2);
  });

  it('rejects a partial recognition and stops before requesting the next chunk', async () => {
    const samples = new Float32Array(sampleRate * 20).fill(.25);
    const transcribeSpeech = vi.fn<AudioInference['transcribeSpeech']>(async ({ onEvent }) => {
      onEvent({ event: { type: 'textDelta', text: 'partial' } });
      onEvent({ event: { type: 'completed', languages: [], reason: 'model_limit' } });
    });
    await expect(transcribeCaptions({ ...settings, audio: { sampleRate, samples }, inference: { transcribeSpeech } })).rejects.toThrow('before completing');
    expect(transcribeSpeech).toHaveBeenCalledOnce();
  });
});
