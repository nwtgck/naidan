import { recognitionMaxSeconds, type AudioPcm, type TranscriptionEvent } from '@/01-models/audio-inference';
import { audioWireLimits } from '@/features/naidan-rpc-integration/audio-contract';
import { collectBytes } from './transfer';

const sampleBytes = Float32Array.BYTES_PER_ELEMENT;
const chunkSamples = 64 * 1024;
export const maxAudioModels = 256;

export function recognitionSampleLimit({ sampleRate }: { sampleRate: number }): number {
  return Math.min(recognitionMaxSeconds * sampleRate, audioWireLimits.sampleCount);
}

function checkSample({ value }: { value: number }): number {
  if (!Number.isFinite(value) || Math.abs(value) > 1) {
    throw new Error('Invalid audio sample');
  }
  return value;
}

// Wire byte order is independent of the host's typed-array representation.
export function encodePcm({ samples }: { samples: Float32Array }): Uint8Array<ArrayBuffer> {
  const bytes = new Uint8Array(samples.byteLength);
  const view = new DataView(bytes.buffer);
  for (let i = 0; i < samples.length; i++) {
    view.setFloat32(i * sampleBytes, checkSample({ value: samples[i]! }), true);
  }
  return bytes;
}

function decodePcm({ bytes }: { bytes: Uint8Array }): Float32Array<ArrayBuffer> {
  if (!bytes.length || bytes.length % sampleBytes) {
    throw new Error('Expected complete PCM samples');
  }
  const samples = new Float32Array(bytes.length / sampleBytes);
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.length);
  for (let i = 0; i < samples.length; i++) {
    samples[i] = checkSample({ value: view.getFloat32(i * sampleBytes, true) });
  }
  return samples;
}

export function pcmSource({ samples, onEnd }: { samples: Float32Array, onEnd: (() => void) | undefined }): ReadableStream<Uint8Array> {
  let offset = 0;
  return new ReadableStream<Uint8Array>({
    pull(controller) {
      if (offset >= samples.length) {
        controller.close();
        onEnd?.();
        return;
      }
      try {
        controller.enqueue(encodePcm({ samples: samples.subarray(offset, offset + chunkSamples) }));
        offset += chunkSamples;
      } catch (error) {
        onEnd?.();
        throw error;
      }
    },
    cancel: onEnd,
  }, { highWaterMark: 0 });
}

export function uploadPcm({ audio }: { audio: AudioPcm }) {
  return {
    sampleRate: audio.sampleRate,
    sampleCount: audio.samples.length,
    data: pcmSource({ samples: audio.samples, onEnd: undefined }),
  };
}

export async function readPcm({ readable, limit, expected, signal }: {
  readable: ReadableStream<Uint8Array>, limit: number, expected: number | undefined, signal: AbortSignal,
}): Promise<Float32Array<ArrayBuffer>> {
  const bytes = await collectBytes({ readable, limit: limit * sampleBytes, signal });
  if (expected !== undefined && bytes.length !== expected * sampleBytes) {
    throw new Error('Audio length mismatch');
  }
  return decodePcm({ bytes });
}

// A byte pull can split even one float. Deliver complete samples promptly for
// microphone input, or whole Haru frames for pairing with output text.
export function livePcm({ data, frameSamples, signal }: {
  data: ReadableStream<Uint8Array>, frameSamples: number | undefined, signal: AbortSignal,
}): ReadableStream<Float32Array<ArrayBuffer>> {
  const unit = (frameSamples ?? 1) * sampleBytes;
  const tail = new Uint8Array(unit);
  let used = 0;
  return data.pipeThrough(new TransformStream<Uint8Array, Float32Array<ArrayBuffer>>({
    transform(chunk, controller) {
      let at = 0;
      if (used) {
        at = Math.min(chunk.length, unit - used);
        tail.set(chunk.subarray(0, at), used);
        used += at;
        if (used !== unit) {
          return;
        }
        controller.enqueue(decodePcm({ bytes: tail }));
      }
      const end = chunk.length - (chunk.length - at) % unit;
      const step = frameSamples === undefined ? chunkSamples * sampleBytes : unit;
      for (; at < end; at += step) {
        controller.enqueue(decodePcm({ bytes: chunk.subarray(at, Math.min(end, at + step)) }));
      }
      used = chunk.length - end;
      tail.set(chunk.subarray(end));
    },
    flush() {
      if (used) {
        throw new Error('Incomplete audio frame');
      }
    },
  }), { signal });
}

export function microphoneSource({ samples, signal }: {
  samples: ReadableStream<Float32Array<ArrayBuffer>>, signal: AbortSignal,
}): ReadableStream<Uint8Array> {
  return samples.pipeThrough(new TransformStream<Float32Array<ArrayBuffer>, Uint8Array>({
    transform(chunk, controller) {
      if (!chunk.length || chunk.length > audioWireLimits.sampleCount) {
        throw new Error('Invalid microphone chunk length');
      }
      for (let at = 0; at < chunk.length; at += chunkSamples) {
        controller.enqueue(encodePcm({ samples: chunk.subarray(at, at + chunkSamples) }));
      }
    },
  }), { signal });
}

export function transcriptionSequence({ timestamps, seconds }: { timestamps: boolean, seconds: number }) {
  let completed = false;
  let characters = 0;
  let count = 0;
  return {
    accept({ event }: { event: TranscriptionEvent }) {
      if (completed || ++count > 65536) {
        throw new Error('Unexpected transcription event');
      }
      switch (event.type) {
      case 'completed':
        completed = true;
        return;
      case 'textDelta':
        break;
      case 'segment':
        if (!timestamps || event.endSeconds < event.startSeconds || event.endSeconds > seconds) {
          throw new Error('Invalid transcription segment');
        }
        break;
      default: {
        const unexpected: never = event;
        throw new Error(String(unexpected));
      }
      }
      if ((characters += event.text.length) > 1024 * 1024) {
        throw new Error('Transcription exceeds its limit');
      }
    },
    finish() {
      if (!completed) {
        throw new Error('Missing transcription completion');
      }
    },
  };
}

export const TEST_ONLY = {
};
