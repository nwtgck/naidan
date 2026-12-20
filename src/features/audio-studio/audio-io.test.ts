// @vitest-environment node
import { afterEach, describe, expect, it, vi } from 'vitest';
import { validateAudioWav } from '@/features/audio-generation/wav';
import { readMonoPcm16Wav } from '@/utils/audio-wav';
import { decodeAudio, encodeWav } from './audio-io';

const signal = new AbortController().signal;

afterEach(() => vi.unstubAllGlobals());

describe('studio audio import and export', () => {
  it('round trips a real mono WAVE file at its original rate, clamping PCM peaks without wrapping', async () => {
    const audio = { sampleRate: 24000, samples: Float32Array.of(-2, -1, -.25, 0, .5, 1, 2) };
    const file = encodeWav({ audio });
    expect(file.type).toBe('audio/wav');
    const wav = new Uint8Array(await file.arrayBuffer());
    validateAudioWav({ wav, sampleRate: 24000, samples: 7 });
    const decoded = await decodeAudio({ file, signal });
    expect(decoded.sampleRate).toBe(24000);
    expect([...decoded.samples]).toEqual([-1, -1, -.25, 0, .5, 32767 / 32768, 32767 / 32768]);
    expect(encodeWav({ audio: decoded }).size).toBe(file.size);
    expect(() => readMonoPcm16Wav({ buffer: wav.buffer, maxSamples: 6 })).toThrow(RangeError);
  });

  it('rejects invalid PCM and an incomplete WAV before falling back to the browser decoder', async () => {
    const audio = { sampleRate: 48000, samples: Float32Array.of(1, 0, -1) };
    expect(() => encodeWav({ audio: { ...audio, sampleRate: 0 } })).toThrow();
    expect(() => encodeWav({ audio: { ...audio, samples: new Float32Array() } })).toThrow();
    expect(() => encodeWav({ audio: { ...audio, samples: Float32Array.of(NaN) } })).toThrow();
    await expect(decodeAudio({ file: encodeWav({ audio }).slice(0, -1), signal })).rejects.toThrow(RangeError);
  });

  it('rejects oversized or cancelled input without materializing its bytes', async () => {
    const file = new Blob(['audio']);
    using read = vi.spyOn(file, 'arrayBuffer');
    await expect(decodeAudio({ file, signal: AbortSignal.abort() })).rejects.toMatchObject({ name: 'AbortError' });
    Object.defineProperty(file, 'size', { value: 256 * 1024 * 1024 + 1 });
    await expect(decodeAudio({ file, signal })).rejects.toThrow(RangeError);
    expect(read).not.toHaveBeenCalled();
  });

  it('averages browser-decoded channels and rejects invalid samples and output dimensions', async () => {
    const file = new Blob(['compressed']);
    const channels = [Float32Array.of(1, -.5), Float32Array.of(-1, 1)];
    const decoded = {
      numberOfChannels: 2,
      length: 2,
      sampleRate: 48000,
      getChannelData: vi.fn((index: number) => channels[index]),
    };
    vi.stubGlobal('OfflineAudioContext', class {
      async decodeAudioData() {
        return decoded;
      }
    });
    const audio = await decodeAudio({ file, signal });
    expect(audio).toEqual({ samples: Float32Array.of(0, .25), sampleRate: 48000 });
    channels[0]![0] = Infinity;
    await expect(decodeAudio({ file, signal })).rejects.toThrow(RangeError);
    decoded.getChannelData.mockClear();
    decoded.length = 64 * 1024 * 1024 + 1;
    await expect(decodeAudio({ file, signal })).rejects.toThrow(RangeError);
    expect(decoded.getChannelData).not.toHaveBeenCalled();
  });

  it('discards data when cancelled during browser decoding', async () => {
    const controller = new AbortController();
    vi.stubGlobal('OfflineAudioContext', class {
      async decodeAudioData() {
        controller.abort();
      }
    });
    await expect(decodeAudio({ file: new Blob(['audio']), signal: controller.signal })).rejects.toMatchObject({ name: 'AbortError' });
  });
});
