const headerBytes = 44;
const pcm16Bytes = 2;
type MonoPcm = { sampleRate: number, samples: Float32Array };

export function encodeWavBytes({ audio }: { audio: MonoPcm }): Uint8Array<ArrayBuffer> {
  const { samples, sampleRate } = audio;
  const dataBytes = samples.length * pcm16Bytes;
  if (!Number.isInteger(sampleRate) || sampleRate <= 0 || sampleRate * pcm16Bytes > 0xffffffff
    || dataBytes === 0 || dataBytes + headerBytes - 8 > 0xffffffff) {
    throw new RangeError('Invalid mono WAV dimensions');
  }
  const bytes = new Uint8Array(headerBytes + dataBytes);
  const view = new DataView(bytes.buffer);
  const encoder = new TextEncoder();
  bytes.set(encoder.encode('RIFF'), 0);
  view.setUint32(4, bytes.length - 8, true);
  bytes.set(encoder.encode('WAVEfmt '), 8);
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true);
  view.setUint16(22, 1, true);
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, sampleRate * pcm16Bytes, true);
  view.setUint16(32, pcm16Bytes, true);
  view.setUint16(34, 16, true);
  bytes.set(encoder.encode('data'), 36);
  view.setUint32(40, dataBytes, true);
  for (let index = 0; index < samples.length; index++) {
    const sample = samples[index]!;
    if (!Number.isFinite(sample)) {
      throw new RangeError('Invalid PCM sample');
    }
    view.setInt16(headerBytes + index * pcm16Bytes, Math.max(-32768, Math.min(32767, Math.round(sample * 32768))), true);
  }
  return bytes;
}

// Reopen exactly the format above without resampling. Leave other formats and
// extra RIFF chunks to the browser's decoder instead of guessing their layout.
export function readMonoPcm16Wav({ buffer, maxSamples }: { buffer: ArrayBuffer, maxSamples: number }): { sampleRate: number, samples: Float32Array<ArrayBuffer> } | undefined {
  if (buffer.byteLength < headerBytes) {
    return undefined;
  }
  const view = new DataView(buffer);
  const decoder = new TextDecoder('ascii');
  const text = ({ offset, length }: { offset: number, length: number }) => decoder.decode(new Uint8Array(buffer, offset, length));
  if (text({ offset: 0, length: 4 }) !== 'RIFF' || text({ offset: 8, length: 8 }) !== 'WAVEfmt '
    || view.getUint32(16, true) !== 16 || view.getUint16(20, true) !== 1 || view.getUint16(22, true) !== 1
    || view.getUint16(34, true) !== 16 || text({ offset: 36, length: 4 }) !== 'data') {
    return undefined;
  }
  const sampleRate = view.getUint32(24, true);
  const dataBytes = view.getUint32(40, true);
  if (dataBytes + headerBytes < buffer.byteLength) {
    return undefined;
  }
  if (sampleRate === 0 || view.getUint32(28, true) !== sampleRate * pcm16Bytes || view.getUint16(32, true) !== pcm16Bytes
    || view.getUint32(4, true) + 8 !== buffer.byteLength || dataBytes + headerBytes !== buffer.byteLength
    || dataBytes === 0 || dataBytes % pcm16Bytes !== 0) {
    throw new RangeError('Invalid mono WAV header');
  }
  if (dataBytes / pcm16Bytes > maxSamples) {
    throw new RangeError('WAV sample limit exceeded');
  }
  const samples = new Float32Array(dataBytes / pcm16Bytes);
  for (let index = 0; index < samples.length; index++) {
    samples[index] = view.getInt16(headerBytes + index * pcm16Bytes, true) / 32768;
  }
  return { sampleRate, samples };
}

export const TEST_ONLY = {
};
