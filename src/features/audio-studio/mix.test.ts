// @vitest-environment node
import { describe, expect, it } from 'vitest';
import { decodeAudio, encodeWav } from './audio-io';
import { mixDialogue } from './mix';

function wav({ samples, sampleRate }: { samples: number[], sampleRate: number }) {
  return encodeWav({ audio: { samples: new Float32Array(samples), sampleRate } });
}

describe('audio drama mix', () => {
  it('uses the current line order, keeps exact boundaries and omits any pause after the final line', async () => {
    const { signal } = new AbortController();
    const first = wav({ samples: [0.25, -0.5], sampleRate: 24000 });
    const second = wav({ samples: [0.75], sampleRate: 24000 });
    const mix = await mixDialogue({
      clips: [{ id: 5, pause: 0.1, audio: second }, { id: 3, pause: 1.2, audio: first }],
      signal,
    });
    expect(mix.segments).toEqual([
      { id: 5, from: 0, duration: 1 / 24000 },
      { id: 3, from: 2401 / 24000, duration: 2 / 24000 },
    ]);
    expect(mix.duration).toBe(2403 / 24000);
    const result = await decodeAudio({ file: mix.audio, signal });
    expect(result.sampleRate).toBe(24000);
    expect(result.samples.length).toBe(2403);
    expect(result.samples[0]).toBe(0.75);
    expect(result.samples.slice(1, 2401).every(value => value === 0)).toBe(true);
    expect([...result.samples.slice(2401)]).toEqual([0.25, -0.5]);
  });

  it('keeps playback speed when a retake has a different sample rate', async () => {
    const { signal } = new AbortController();
    const mix = await mixDialogue({
      clips: [
        { id: 1, pause: 0, audio: wav({ samples: [0, 0.5, -0.5], sampleRate: 16000 }) },
        { id: 2, pause: 0, audio: wav({ samples: [0.25], sampleRate: 32000 }) },
      ],
      signal,
    });
    const result = await decodeAudio({ file: mix.audio, signal });
    expect(result.sampleRate).toBe(32000);
    expect([...result.samples]).toEqual([0, 0.25, 0.5, 0, -0.5, -0.5, 0.25]);
    expect(mix.segments[1]?.from).toBe(3 / 16000);
  });

  it('reuses one take without encoding another copy', async () => {
    const { signal } = new AbortController();
    const audio = wav({ samples: [0.25], sampleRate: 16000 });
    const mix = await mixDialogue({ clips: [{ id: 1, pause: 0.5, audio }], signal });
    expect(mix.audio).toBe(audio);
    expect(mix.duration).toBe(1 / 16000);
  });

  it('abandons a pending mix on abort and rejects invalid pause durations', async () => {
    const controller = new AbortController();
    const audio = wav({ samples: [0.5], sampleRate: 16000 });
    const pending = mixDialogue({ clips: [{ id: 1, pause: 0, audio }], signal: controller.signal });
    controller.abort();
    await expect(pending).rejects.toMatchObject({ name: 'AbortError' });
    await expect(mixDialogue({
      clips: [{ id: 1, pause: NaN, audio }],
      signal: new AbortController().signal,
    })).rejects.toThrow(RangeError);
  });
});
