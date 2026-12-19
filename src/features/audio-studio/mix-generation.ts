import type { AudioProgressCallback } from '@/01-models/audio-inference';
import type { DramaLine, DramaSession, DramaTake } from '@/01-models/audio-workspace';
import { encodeWav } from './audio-io';
import { dramaText } from './drama-script';
import type { useSpeechProfile } from './speech-profile';
import { synthesize } from './synthesis';

type Profile = ReturnType<typeof useSpeechProfile>['value'];
type Speech = { voice: string, instructions: string, text: string };

function lineSpeech({ project, line, profile }: { project: DramaSession, line: DramaLine, profile: Profile }): Speech {
  const actor = project.cast[line.actor];
  if (!actor) {
    throw new Error('Missing character in script');
  }
  return {
    voice: profile.custom ? actor.saved : actor.voice,
    text: line.text,
    instructions: profile.instructions ? line.direction : '',
  };
}

export function takeChanged({ project, line, profile }: { project: DramaSession, line: DramaLine | undefined, profile: Profile }) {
  const take = line ? line.output : project.output;
  if (!take) {
    return false;
  }
  if (take.peerId !== project.peerId || take.peerPublicKey !== project.peerPublicKey) {
    return true;
  }
  if (!line) {
    return project.scriptModel !== take.modelId || dramaText({ lines: project.lines.filter(item => item.text.trim()) }) !== take.text;
  }
  const current = lineSpeech({ project, line, profile });
  return take.modelId !== project.lineModel || take.text !== current.text || take.voice !== current.voice
    || (take.instructions ?? '') !== current.instructions;
}

type Part = Speech & { line: DramaLine | undefined, reference: Blob | undefined };

// Snapshot all prompts and references before the first await. In particular,
// late edits must never be forwarded to the peer during a batch.
export async function generateDrama({ project, profile, only, target, recording, signal, onProgress, onLine }: {
  project: DramaSession,
  profile: Profile,
  only: DramaLine | undefined,
  target: Parameters<typeof synthesize>[0]['target'],
  recording: ({ name }: { name: string }) => Blob | undefined,
  signal: AbortSignal,
  onProgress: AudioProgressCallback,
  onLine: ({ line }: { line: DramaLine | undefined }) => void,
}) {
  signal.throwIfAborted();
  const { peerId, peerPublicKey, whole } = project;
  const modelId = whole ? project.scriptModel : project.lineModel;
  const lines = (only ? [only] : project.lines).filter(line => line.text.trim());
  if (!lines.length || profile.profile === 'unknown' || whole !== (profile.profile === 'drama3') || (whole && (only || lines.some(line => line.actor < 0 || line.actor > 15)))) {
    throw new Error('Invalid audio drama input');
  }
  const parts: Part[] = whole
    ? [{ line: undefined, text: dramaText({ lines }), voice: '', instructions: '', reference: undefined }]
    : lines.map(line => {
      const speech = lineSpeech({ project, line, profile });
      const reference = profile.custom && speech.voice ? recording({ name: speech.voice }) : undefined;
      if (profile.custom && (profile.referenceRequired || speech.voice) && !reference) {
        throw new Error('Missing reference audio');
      }
      return { ...speech, line, reference };
    });
  for (const [index, { line, voice, text, instructions, reference }] of parts.entries()) {
    signal.throwIfAborted();
    if (line && !project.lines.includes(line)) {
      continue;
    }
    onLine({ line });
    const output = await synthesize({
      target,
      modelId,
      profile: profile.profile,
      text,
      voice,
      instructions,
      reference,
      language: '',
      voiceCaption: '',
      voiceFile: undefined,
      seed: '',
      signal,
      onProgress({ value }) {
        const fraction = value.total > 0 ? Math.min(1, value.completed / value.total) : 0;
        onProgress({ value: { phase: value.phase, completed: index + fraction, total: parts.length } });
      },
    });
    signal.throwIfAborted();
    if (line && !project.lines.includes(line)) {
      continue;
    }
    switch (output.reason) {
    case 'complete':
      break;
    case 'frame_limit':
    case 'context_limit':
    case 'model_limit':
    case 'max_seconds':
      throw new Error('Speech generation stopped before completion (' + output.reason + ')');
    default: {
      const exhaustive: never = output.reason;
      throw new Error(String(exhaustive));
    }
    }
    const take: DramaTake = {
      audio: encodeWav({ audio: output }),
      duration: output.samples.length / output.sampleRate,
      modelId,
      voice,
      text,
      instructions,
      seed: output.seed?.toString(),
      peerId,
      peerPublicKey,
    };
    if (line) {
      line.output = take;
      line.takes++;
    } else {
      project.output = take;
    }
  }
  project.mixes++;
}

export const TEST_ONLY = {
};
