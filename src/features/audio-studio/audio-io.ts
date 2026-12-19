import { audioRateSchema, type AudioPcm } from '@/01-models/audio-inference';
import { encodeWavBytes, readMonoPcm16Wav } from '@/utils/audio-wav';

// Bound both the source (which can include video) and the mono PCM sent to
// inference. The platform decoder may allocate its own channels before it
// reports the decoded length, so this is not a bound on browser memory use.
const maxFileBytes = 256 * 1024 * 1024;
const maxSamples = 64 * 1024 * 1024;
const browserSampleRate = 48000;

export async function decodeAudio({ file, signal }: { file: Blob, signal: AbortSignal }): Promise<AudioPcm> {
  signal.throwIfAborted();
  if (file.size <= 0 || file.size > maxFileBytes) {
    throw new RangeError('Invalid media file size');
  }
  const buffer = await file.arrayBuffer();
  signal.throwIfAborted();
  const wav = readMonoPcm16Wav({ buffer, maxSamples });
  if (wav) {
    audioRateSchema.parse(wav.sampleRate);
    return wav;
  }
  const context = new OfflineAudioContext(1, 1, browserSampleRate);
  const decoded = await context.decodeAudioData(buffer);
  signal.throwIfAborted();
  const { length, numberOfChannels, sampleRate } = decoded;
  if (!Number.isSafeInteger(length) || length < 1 || length > maxSamples || sampleRate !== browserSampleRate
    || !Number.isInteger(numberOfChannels) || numberOfChannels < 1 || numberOfChannels > 32) {
    throw new RangeError('Invalid decoded audio dimensions');
  }
  const channels = Array.from({ length: numberOfChannels }, (_, index) => decoded.getChannelData(index));
  const samples = new Float32Array(length);
  for (let index = 0; index < length; index++) {
    let sum = 0;
    for (const channel of channels) {
      sum += channel[index]!;
    }
    if (!Number.isFinite(sum)) {
      throw new RangeError('Invalid audio sample');
    }
    samples[index] = Math.max(-1, Math.min(1, sum / numberOfChannels));
  }
  return { sampleRate, samples };
}

export function encodeWav({ audio }: { audio: AudioPcm }): Blob {
  audioRateSchema.parse(audio.sampleRate);
  if (audio.samples.length > maxSamples) {
    throw new RangeError('Audio sample limit exceeded');
  }
  return new Blob([encodeWavBytes({ audio })], { type: 'audio/wav' });
}

export const TEST_ONLY = {
};
