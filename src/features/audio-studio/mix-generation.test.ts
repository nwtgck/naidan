// @vitest-environment node
import { describe, expect, it, vi } from 'vitest';
import type { AudioInference, AudioOutput } from '@/01-models/audio-inference';
import type { DramaSession } from '@/01-models/audio-workspace';
import { decodeAudio, encodeWav } from './audio-io';
import { voiceSampleText } from './drama-voice';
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

const irodori = { ...qwen, profile: 'irodori-v5', notation: 'tags', custom: true, builtin: false, caption: true } as const;

function spoken({ value }: { value: number }): AudioOutput {
  return { ...output, samples: new Float32Array(output.sampleRate * 3).fill(value) };
}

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
    const profile = irodori;
    project.cast[0]!.autoVoice = false;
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

  it('establishes distinct voices from later neutral lines without changing the script or chaining retakes', async () => {
    const { project, args, synthesizeSpeech } = fixture();
    const [a, b] = project.lines;
    const first = { ...a!, id: 3, text: 'The garden looks beautiful today.', direction: '' };
    const second = { ...b!, id: 4, text: 'Have you seen these flowers before?' };
    const whisper = { ...first, id: 5, text: '<whisper>There is someone behind us.</whisper>' };
    const directed = { ...first, id: 6, text: 'I am standing in the garden now.', direction: 'shouting' };
    project.lines.push(whisper, directed, first, second);
    const scriptOrder = project.lines.map(line => line.text);
    synthesizeSpeech.mockResolvedValueOnce(spoken({ value: 0.25 })).mockResolvedValueOnce(spoken({ value: -0.5 }));
    await generateDrama({ ...args, profile: irodori });
    expect(project.lines.map(line => line.text)).toEqual(scriptOrder);
    const calls = synthesizeSpeech.mock.calls.map(([{ input }]) => input);
    expect(calls.map(input => input.text)).toEqual([first.text, second.text, a!.text, b!.text, whisper.text, directed.text]);
    expect(calls.map(input => input.reference?.samples[0])).toEqual([undefined, undefined, 0.25, -0.5, 0.25, 0.25]);
    const original = project.cast[0]!.voiceReference!;
    expect(original.audio).toBe(first.output!.audio);
    expect(project.cast[1]!.voiceReference!.audio).toBe(second.output!.audio);
    expect(project.lines.every(line => !takeChanged({ project, line, profile: irodori }))).toBe(true);

    await generateDrama({ ...args, only: first, profile: irodori });
    expect(first.output!.audio).not.toBe(original.audio);
    project.lines.splice(project.lines.indexOf(first), 1);
    await generateDrama({ ...args, only: a, profile: irodori });
    expect(synthesizeSpeech.mock.calls.slice(6).map(([{ input }]) => input.reference?.samples[0])).toEqual([0.25, 0.25]);
    expect(project.cast[0]!.voiceReference).toBe(original);
    project.cast[0]!.voiceReference = undefined;
    expect(takeChanged({ project, line: a, profile: irodori })).toBe(true);
  });

  it('uses a separate sample for a short single-line request without sending any other line', async () => {
    const { project, args, synthesizeSpeech } = fixture();
    const first = project.lines[0]!;
    project.lines[1]!.actor = 0;
    project.lines[1]!.text = 'Private dialogue outside the request.';
    synthesizeSpeech.mockResolvedValueOnce(spoken({ value: 0.25 }));
    await generateDrama({ ...args, only: first, profile: irodori });
    const inputs = synthesizeSpeech.mock.calls.map(([{ input }]) => input);
    expect(inputs.map(input => input.text)).toEqual([voiceSampleText, first.text]);
    expect(inputs[0]!.options).not.toHaveProperty('instructions', 'warmly');
    expect(inputs[1]!.options).toMatchObject({ instructions: 'warmly' });
    expect(inputs[1]!.reference?.samples[0]).toBe(0.25);
    expect(first.output!.audio).not.toBe(project.cast[0]!.voiceReference!.audio);
    expect(first.takes).toBe(1);
    expect(project.lines[1]!.output).toBeUndefined();
    expect(args.onLine.mock.calls.map(([{ preparingVoice }]) => preparingVoice)).toEqual([true, false]);
  });

  it('rejects a near-silent candidate, keeps the replacement sample out of the script and isolates peers', async () => {
    const { project, args, synthesizeSpeech } = fixture();
    const line = project.lines[1]!;
    line.text = 'A perfectly ordinary sentence.';
    const quiet = spoken({ value: 0 });
    quiet.samples.fill(0.5, 0, 800);
    synthesizeSpeech.mockResolvedValueOnce(quiet).mockResolvedValueOnce(spoken({ value: 0.25 }));
    await generateDrama({ ...args, only: line, profile: irodori });
    expect(synthesizeSpeech.mock.calls.map(([{ input }]) => input.text)).toEqual([line.text, voiceSampleText, line.text]);
    expect(synthesizeSpeech.mock.calls[2]![0].input.reference?.samples[0]).toBe(0.25);
    expect(line.takes).toBe(1);
    project.peerPublicKey = 'other-key';
    synthesizeSpeech.mockResolvedValueOnce(spoken({ value: -0.5 }));
    await generateDrama({ ...args, only: line, profile: irodori });
    expect(synthesizeSpeech.mock.calls[3]![0].input.reference).toBeUndefined();
    expect(project.cast[1]!.voiceReference!.peerPublicKey).toBe('other-key');
  });

  it('does not publish a new voice or a take when the requested line is cancelled after the sample', async () => {
    const { project, args, synthesizeSpeech, controller } = fixture();
    synthesizeSpeech.mockResolvedValueOnce(spoken({ value: 0.25 })).mockImplementationOnce(async () => {
      controller.abort();
      return output;
    });
    await expect(generateDrama({ ...args, profile: irodori })).rejects.toMatchObject({ name: 'AbortError' });
    expect(project.cast[0]!.voiceReference).toBeUndefined();
    expect(project.lines[0]!.output).toBeUndefined();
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
