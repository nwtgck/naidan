import { maxAudioOutputSamples, type AudioPcm } from '@/01-models/audio-inference';
import { decodeAudio, encodeWav } from './audio-io';

type Clip = { id: number, pause: number, audio: Blob };
type Segment = { id: number, from: number, duration: number };
export type DramaMix = { audio: Blob, duration: number, segments: Segment[] };

// A retake may come from a different model or device. Keep the higher rate
// and only interpolate the lower-rate takes. Never play a take at a new speed.
function writeClip({ clip, samples, offset, sampleRate, length }: {
  clip: AudioPcm, samples: Float32Array, offset: number, sampleRate: number, length: number,
}) {
  if (clip.sampleRate === sampleRate) {
    samples.set(clip.samples, offset);
    return;
  }
  for (let i = 0; i < length; i++) {
    const position = i * clip.sampleRate / sampleRate;
    const index = Math.floor(position);
    const first = clip.samples[index]!;
    const next = clip.samples[index + 1] ?? first;
    samples[offset + i] = first + (next - first) * (position - index);
  }
}

// Only the individual takes are persisted in line mode. Rebuilding the mix
// from their actual sample counts also keeps seeking and export in sync.
export async function mixDialogue({ clips, signal }: { clips: Clip[], signal: AbortSignal }): Promise<DramaMix> {
  signal.throwIfAborted();
  const decoded: AudioPcm[] = [];
  let sampleRate = 0;
  let sourceSamples = 0;
  for (const { audio, pause } of clips) {
    if (!Number.isFinite(pause) || pause < 0 || pause > 3) {
      throw new RangeError('Invalid pause');
    }
    const clip = await decodeAudio({ file: audio, signal });
    signal.throwIfAborted();
    sampleRate = Math.max(sampleRate, clip.sampleRate);
    sourceSamples += clip.samples.length;
    if (sourceSamples > maxAudioOutputSamples) {
      throw new RangeError('Dialogue exceeds the mix sample limit');
    }
    decoded.push(clip);
  }
  let total = 0;
  const placements = clips.map(({ id, pause }, index) => {
    const clip = decoded[index]!;
    const length = Math.round(clip.samples.length * sampleRate / clip.sampleRate);
    const offset = total;
    total += length;
    if (index < clips.length - 1) {
      total += Math.round(pause * sampleRate);
    }
    return { id, offset, length };
  });
  if (!total || total > maxAudioOutputSamples) {
    throw new RangeError('Invalid mix size');
  }
  const segments = placements.map(({ id, offset, length }) => ({ id, from: offset / sampleRate, duration: length / sampleRate }));
  if (clips.length === 1) {
    return { audio: clips[0]!.audio, duration: total / sampleRate, segments };
  }
  const samples = new Float32Array(total);
  for (const [index, { offset, length }] of placements.entries()) {
    writeClip({ clip: decoded[index]!, samples, offset, sampleRate, length });
  }
  return { audio: encodeWav({ audio: { samples, sampleRate } }), duration: total / sampleRate, segments };
}

export const TEST_ONLY = {
};
