// @vitest-environment node
import { describe, expect, it, vi } from 'vitest';
import type { AudioInference, AudioOutput } from '@/01-models/audio-inference';
import type { DramaSession } from '@/01-models/audio-workspace';
import { decodeAudio, encodeWav } from './audio-io';
import { generateDrama, takeChanged } from './mix-generation';
import { ensureStudioModel } from './models';

vi.mock('./models', () => ({ ensureStudioModel: vi.fn() }));
vi.mock('./studio', () => ({ speakers: ['Ono Anna', 'Aiden'] }));

function script(): DramaSession {
  return {
    id: 12,
    name: 'Scene',
    cast: [{ name: 'A', voice: 'Ono Anna', saved: '' }, { name: 'B', voice: 'Aiden', saved: '' }],
    lines: [
      { id: 1, actor: 0, text: 'Hello', direction: 'warmly', pause: 0.3, takes: 0 },
      { id: 2, actor: 1, text: 'Goodbye', direction: '', pause: 0, takes: 0 },
    ],
    peerId: 'peer',
    peerPublicKey: 'key',
    whole: false,
    mixes: 0,
    lineModel: 'qwen',
    scriptModel: 'scene',
  };
}

const output: AudioOutput = { samples: new Float32Array([0.5, -0.25]), sampleRate: 16000, seed: 7, reason: 'complete' };
const qwen = {
  profile: 'qwen-instruct',
  notation: 'plain',
  referenceRequired: false,
  custom: false,
  caption: false,
  instructions: true,
  builtin: true,
} as const;
const drama = {
  profile: 'drama3',
  notation: 'cues',
  referenceRequired: false,
  custom: false,
  caption: false,
  instructions: false,
  builtin: false,
} as const;

function fixture() {
  const synthesizeSpeech = vi.fn<AudioInference['synthesizeSpeech']>().mockResolvedValue(output);
  const controller = new AbortController();
  const project = script();
  const args = {
    project,
    profile: qwen,
    signal: controller.signal,
    target: { inference: { synthesizeSpeech }, remote: true },
    only: undefined,
    onLine: vi.fn(),
    onProgress: vi.fn(),
    recording: vi.fn(),
  };
  return { synthesizeSpeech, controller, project, args };
}

describe('audio drama generation', () => {
  it('sends a snapshot to one peer, reports per-line progress and keeps edits separate from the last take', async () => {
    const { project, synthesizeSpeech, args } = fixture();
    const last = project.lines[1]!;
    synthesizeSpeech.mockImplementation(async ({ onProgress }) => {
      onProgress({ value: { phase: 'computing', completed: 1, total: 2 } });
      last.text = 'Not part of this request';
      project.cast[1]!.voice = 'Ryan';
      return output;
    });
    await generateDrama(args);
    expect(synthesizeSpeech).toHaveBeenCalledTimes(2);
    expect(synthesizeSpeech.mock.calls.map(([{ input }]) => input)).toMatchObject([
      { modelId: 'qwen', text: 'Hello', options: { kind: 'qwen3-tts-custom-voice', voice: 'ono_anna', instructions: 'warmly' } },
      { modelId: 'qwen', text: 'Goodbye', options: { kind: 'qwen3-tts-custom-voice', voice: 'aiden' } },
    ]);
    expect(ensureStudioModel).not.toHaveBeenCalled();
    expect(args.recording).not.toHaveBeenCalled();
    expect(args.onProgress).toHaveBeenLastCalledWith({ value: { phase: 'computing', completed: 1.5, total: 2 } });
    expect(last.output).toMatchObject({
      modelId: 'qwen',
      text: 'Goodbye',
      voice: 'Aiden',
      seed: '7',
      duration: 2 / 16000,
      peerId: 'peer',
      peerPublicKey: 'key',
    });
    expect(takeChanged({ project, line: last, profile: qwen })).toBe(true);
    const first = project.lines[0]!;
    expect(takeChanged({ project, line: first, profile: qwen })).toBe(false);
    first.direction = 'quietly';
    expect(takeChanged({ project, line: first, profile: qwen })).toBe(true);
    const audio = await decodeAudio({ file: last.output!.audio, signal: args.signal });
    expect(audio.samples).toEqual(output.samples);
  });

  it('replaces only the requested take and never overwrites a previous take with partial audio', async () => {
    const { project, synthesizeSpeech, args } = fixture();
    await generateDrama(args);
    const first = project.lines[0]!;
    const last = project.lines[1]!;
    const unchanged = first.output;
    await generateDrama({ ...args, only: last });
    expect(synthesizeSpeech).toHaveBeenCalledTimes(3);
    expect(first.output).toBe(unchanged);
    expect(last.takes).toBe(2);
    const previous = last.output;
    synthesizeSpeech.mockResolvedValueOnce({ ...output, reason: 'context_limit' });
    await expect(generateDrama({ ...args, only: last })).rejects.toThrow('context_limit');
    expect(last.output).toBe(previous);
    expect(last.takes).toBe(2);
  });

  it('passes the raw numbered script and native cues in a single Drama 3 request', async () => {
    const { project, synthesizeSpeech, args } = fixture();
    project.whole = true;
    project.lines[1]!.text = '[laughs]Bye';
    await generateDrama({ ...args, profile: drama });
    expect(synthesizeSpeech).toHaveBeenCalledTimes(1);
    expect(synthesizeSpeech.mock.calls[0]![0].input).toMatchObject({
      text: '<|speaker:0|>[warmly]Hello<|speaker:1|>[laughs]Bye',
      modelId: 'scene',
      options: { kind: 'drama3' },
    });
    expect(project.output?.audio.type).toBe('audio/wav');
    expect(project.lines[0]!.output).toBeUndefined();
    expect(takeChanged({ project, line: undefined, profile: drama })).toBe(false);
    project.lines.reverse();
    expect(takeChanged({ project, line: undefined, profile: drama })).toBe(true);
    project.lines[0]!.actor = 16;
    await expect(generateDrama({ ...args, profile: drama })).rejects.toThrow();
    expect(synthesizeSpeech).toHaveBeenCalledTimes(1);
  });

  it('attaches only the chosen character reference and preserves inline Irodori markup', async () => {
    const { project, args, synthesizeSpeech } = fixture();
    const profile = { ...qwen, profile: 'irodori-v5', notation: 'tags', custom: true, builtin: false, caption: true } as const;
    project.cast[1]!.saved = 'Friend';
    project.lines[1]!.text = '<whisper>Bye</whisper>';
    await expect(generateDrama({ ...args, profile })).rejects.toThrow('Missing reference audio');
    expect(synthesizeSpeech).not.toHaveBeenCalled();
    args.recording.mockReturnValue(encodeWav({ audio: output }));
    await generateDrama({ ...args, profile });
    expect(synthesizeSpeech.mock.calls[0]![0].input.reference).toBeUndefined();
    expect(synthesizeSpeech.mock.calls[1]![0].input).toMatchObject({
      reference: { samples: output.samples, sampleRate: 16000 },
      text: '<whisper>Bye</whisper>',
    });
  });

  it('preflights required voices for the requested lines without blocking a ready character', async () => {
    const { project, args, synthesizeSpeech } = fixture();
    const profile = {
      ...qwen,
      profile: 'irodori-v4',
      notation: 'emoji',
      custom: true,
      referenceRequired: true,
      builtin: false,
    } as const;
    project.cast[0]!.saved = 'Friend';
    args.recording.mockReturnValue(encodeWav({ audio: output }));
    await expect(generateDrama({ ...args, profile })).rejects.toThrow('Missing reference audio');
    expect(synthesizeSpeech).not.toHaveBeenCalled();
    await generateDrama({ ...args, profile, only: project.lines[0] });
    expect(synthesizeSpeech).toHaveBeenCalledOnce();
    expect(project.lines[0]?.output?.voice).toBe('Friend');
  });

  it('discards a late result on cancellation and stops before sending any further lines', async () => {
    const { project, args, synthesizeSpeech, controller } = fixture();
    synthesizeSpeech.mockImplementationOnce(async () => {
      controller.abort();
      return output;
    });
    await expect(generateDrama(args)).rejects.toMatchObject({ name: 'AbortError' });
    expect(project.lines[0]?.output).toBeUndefined();
    expect(project.mixes).toBe(0);
    expect(synthesizeSpeech).toHaveBeenCalledTimes(1);
  });
});
