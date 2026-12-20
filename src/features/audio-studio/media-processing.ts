import type { AudioInference, AudioPcm, AudioProgressCallback, SpeechRecognitionModel } from '@/01-models/audio-inference';
import type { SubtitleCue } from './subtitle-codec';

export type Caption = SubtitleCue & { id: number };

export async function enhanceRecording({ inference, audio, region, modelId, signal, onProgress }: {
  inference: Pick<AudioInference, 'enhanceAudio'>,
  audio: AudioPcm,
  region: [number, number] | undefined,
  modelId: string,
  signal: AbortSignal,
  onProgress: AudioProgressCallback,
}): Promise<AudioPcm> {
  signal.throwIfAborted();
  const { samples, sampleRate } = audio;
  const start = region ? Math.round(region[0] * sampleRate) : 0;
  const end = region ? Math.round(region[1] * sampleRate) : samples.length;
  if (!(0 <= start && start < end && end <= samples.length)) {
    throw new Error('Invalid recording range');
  }
  // A subarray would still expose the rest of the recording to the inference target.
  const selected = region ? { samples: samples.slice(start, end), sampleRate } : audio;
  const output = await inference.enhanceAudio({
    input: { kind: 'enhancement', modelId, audio: selected, options: { kind: 're-use' } },
    signal,
    onProgress,
  });
  signal.throwIfAborted();
  // RE-USE preserves the input timeline when bandwidth extension is off.
  if (output.reason !== 'complete' || output.sampleRate !== sampleRate || output.samples.length !== end - start) {
    throw new Error('The enhanced recording does not match the original timeline');
  }
  if (!region) {
    return output;
  }
  const restored = samples.slice();
  restored.set(output.samples, start);
  return { samples: restored, sampleRate };
}

// Prefer a quiet 100 ms window near the end of the allowed slice. A continuous
// signal uses the full interval. No overlap or padding is sent to recognition.
function captionBoundary({ audio, start, limit }: { audio: AudioPcm, start: number, limit: number }): number {
  const { samples, sampleRate } = audio;
  if (start + limit >= samples.length) {
    return samples.length;
  }
  const width = Math.round(sampleRate / 10);
  const last = start + limit;
  let boundary = last;
  let minimum = Infinity;
  for (let end = last; end - width >= start + limit * 0.6; end -= width) {
    let energy = 0;
    for (let i = end - width; i < end; i++) {
      energy += samples[i]! ** 2;
    }
    if (energy < minimum) {
      boundary = end === last ? end : end - Math.floor(width / 2);
      minimum = energy;
    }
  }
  return boundary;
}

export async function transcribeCaptions({ inference, modelId, language, model, audio, signal, onProgress }: {
  inference: Pick<AudioInference, 'transcribeSpeech'>,
  modelId: string,
  language: string | undefined,
  model: Pick<SpeechRecognitionModel, 'maxSeconds' | 'timestamps'> | undefined,
  audio: AudioPcm,
  signal: AbortSignal,
  onProgress: AudioProgressCallback,
}): Promise<Caption[]> {
  const { samples, sampleRate } = audio;
  const captions: Caption[] = [];
  // Local ASR provides text without word timing. Give each cue only the time
  // span of the audio actually transcribed. Short windows keep these editable.
  const limit = Math.min(model?.maxSeconds ?? 8, 8) * sampleRate;
  for (let start = 0; start < samples.length;) {
    signal.throwIfAborted();
    const end = captionBoundary({ audio, start, limit });
    const chunk = samples.slice(start, end);
    if (chunk.some(sample => sample !== 0)) {
      let text = '';
      let complete = false;
      const before = captions.length;
      await inference.transcribeSpeech({
        input: { modelId, audio: { samples: chunk, sampleRate }, mode: 'batch', language, timestamps: model?.timestamps ?? false },
        signal,
        onProgress: ({ value }) => {
          switch (value.phase) {
          case 'loading':
            if (start === 0) {
              onProgress({ value });
            }
            break;
          case 'computing': {
            const fraction = value.total > 0 ? Math.min(1, value.completed / value.total) : 0;
            onProgress({ value: { phase: 'computing', completed: start + Math.floor((end - start) * fraction), total: samples.length } });
            break;
          }
          case 'waiting':
          case 'decoding':
          case 'encoding':
            break;
          default: {
            const exhaustive: never = value.phase;
            throw new Error(String(exhaustive));
          }
          }
        },
        onEvent: ({ event }) => {
          switch (event.type) {
          case 'textDelta':
            text += event.text;
            break;
          case 'segment': {
            const from = start / sampleRate + event.startSeconds;
            const to = Math.min(end / sampleRate, start / sampleRate + event.endSeconds);
            if (!(from < to)) {
              throw new Error('Invalid speech segment timing');
            }
            if (event.text.trim()) {
              captions.push({ id: captions.length + 1, from, to, text: event.text.trim() });
            }
            break;
          }
          case 'completed':
            complete = event.reason === 'complete';
            break;
          default: {
            const exhaustive: never = event;
            throw new Error(String(exhaustive));
          }
          }
        },
      });
      signal.throwIfAborted();
      if (!complete) {
        throw new Error('Speech recognition ended before completing a subtitle');
      }
      if (before === captions.length && text.trim()) {
        captions.push({ id: captions.length + 1, from: start / sampleRate, to: end / sampleRate, text: text.trim() });
      }
    }
    onProgress({ value: { phase: 'computing', completed: end, total: samples.length } });
    start = end;
  }
  return captions;
}

export const TEST_ONLY = {
};
