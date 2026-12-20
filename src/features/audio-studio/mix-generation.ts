import type { AudioOutput, AudioProgressCallback } from '@/01-models/audio-inference';
import type { DramaActor, DramaLine, DramaSession, DramaTake, DramaVoiceReference } from '@/01-models/audio-workspace';
import { ensureStrings } from '@/strings';
import { encodeWav } from './audio-io';
import { dramaText } from './drama-script';
import { characterVoice, createVoiceReference, sameVoiceTarget, usableVoiceSample, voiceCandidateScore, voiceSampleText } from './drama-voice';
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
  if (!sameVoiceTarget({ recording: take, project })) {
    return true;
  }
  if (!line) {
    return project.scriptModel !== take.modelId || dramaText({ lines: project.lines.filter(item => item.text.trim()) }) !== take.text;
  }
  const current = lineSpeech({ project, line, profile });
  const actor = project.cast[line.actor]!;
  const reference = profile.custom && !actor.saved && actor.autoVoice !== false ? characterVoice({ project, actor }) : undefined;
  return take.modelId !== project.lineModel || take.text !== current.text
    || (take.audio !== reference?.audio && (take.voice !== current.voice || take.voiceReferenceId !== reference?.id))
    || (take.instructions ?? '') !== current.instructions;
}

type AutoVoice = {
  actor: DramaActor,
  reference: DramaVoiceReference | undefined,
  candidate?: { line: DramaLine, score: number },
};
type Part = Speech & { line: DramaLine | undefined, reference?: Blob, auto?: AutoVoice };

function planLines({ project, lines, profile, recording }: {
  project: DramaSession, lines: DramaLine[], profile: Profile, recording: ({ name }: { name: string }) => Blob | undefined,
}): Part[] {
  const voices = new Map<DramaActor, AutoVoice>();
  const parts = lines.map((line): Part => {
    const speech = lineSpeech({ project, line, profile });
    if (!profile.custom) {
      return { ...speech, line };
    }
    const actor = project.cast[line.actor]!;
    if (speech.voice || actor.autoVoice === false) {
      const reference = speech.voice ? recording({ name: speech.voice }) : undefined;
      if (!reference && (speech.voice || profile.referenceRequired)) {
        throw new Error('Missing reference audio');
      }
      return { ...speech, line, reference };
    }
    let auto = voices.get(actor);
    if (!auto) {
      auto = { actor, reference: characterVoice({ project, actor }) };
      if (!auto.reference && profile.referenceRequired) {
        throw new Error('Missing reference audio');
      }
      voices.set(actor, auto);
    }
    if (!auto.reference) {
      const score = voiceCandidateScore({ text: speech.text, instructions: speech.instructions, notation: profile.notation });
      if (score !== undefined && (!auto.candidate || score < auto.candidate.score)) {
        auto.candidate = { line, score };
      }
    }
    return { ...speech, line, auto };
  });
  // Only reorder requests. The editor, mix and export all use project.lines.
  const priority = ({ part }: { part: Part }) => part.auto?.candidate?.line === part.line ? 0 : 1;
  return parts.sort((a, b) => priority({ part: a }) - priority({ part: b }));
}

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
  onLine: ({ line, preparingVoice }: { line: DramaLine | undefined, preparingVoice: boolean }) => void,
}) {
  signal.throwIfAborted();
  const { peerId, peerPublicKey, whole } = project;
  const modelId = whole ? project.scriptModel : project.lineModel;
  const lines = (only ? [only] : project.lines).filter(line => line.text.trim());
  if (!lines.length || profile.profile === 'unknown' || whole !== (profile.profile === 'drama3') || (whole && (only || lines.some(line => line.actor < 0 || line.actor > 15)))) {
    throw new Error('Invalid audio drama input');
  }
  const parts: Part[] = whole
    ? [{ line: undefined, text: dramaText({ lines }), voice: '', instructions: '' }]
    : planLines({ project, lines, profile, recording });

  async function render({ index, part, reference, preparingVoice }: {
    index: number, part: Part, reference: Blob | undefined, preparingVoice: boolean,
  }) {
    signal.throwIfAborted();
    onLine({ line: part.line, preparingVoice });
    const output = await synthesize({
      target,
      modelId,
      profile: profile.profile,
      text: preparingVoice ? voiceSampleText : part.text,
      voice: part.voice,
      instructions: preparingVoice ? '' : part.instructions,
      reference,
      language: '',
      voiceCaption: '',
      voiceFile: undefined,
      seed: '',
      signal,
      onProgress({ value }) {
        const fraction = value.total > 0 ? Math.min(1, value.completed / value.total) : 0;
        onProgress({
          value: preparingVoice
            ? { phase: value.phase, completed: 0, total: 0 }
            : { phase: value.phase, completed: index + fraction, total: parts.length },
        });
      },
    });
    signal.throwIfAborted();
    switch (output.reason) {
    case 'complete':
      return output;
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
  }

  for (const [index, part] of parts.entries()) {
    signal.throwIfAborted();
    const { line, voice, text, instructions, auto } = part;
    const removed = () => line && !project.lines.includes(line);
    if (removed()) {
      continue;
    }
    let candidate: AudioOutput | undefined;
    let candidateAudio: Blob | undefined;
    const establishing = auto && !auto.reference;
    if (auto && !auto.reference) {
      if (auto.candidate?.line === line) {
        const first = await render({ index, part, reference: undefined, preparingVoice: false });
        if (removed()) {
          continue;
        }
        if (usableVoiceSample({ audio: first })) {
          candidate = first;
          candidateAudio = encodeWav({ audio: first });
        }
      }
      // A short or heavily directed line should not determine the entire
      // character's voice. The neutral sample never becomes a script take.
      const sample = candidate ?? await render({ index, part, reference: undefined, preparingVoice: true });
      if (removed()) {
        continue;
      }
      if (!candidate && !usableVoiceSample({ audio: sample })) {
        throw new Error(await ensureStrings.generateDrama__could_not_establish_voice());
      }
      auto.reference = createVoiceReference({
        audio: candidateAudio ?? encodeWav({ audio: sample }),
        duration: sample.samples.length / sample.sampleRate,
        peerId,
        peerPublicKey,
      });
    }
    const output = candidate ?? await render({ index, part, reference: auto?.reference?.audio ?? part.reference, preparingVoice: false });
    if (removed()) {
      continue;
    }
    const take: DramaTake = {
      audio: candidateAudio ?? encodeWav({ audio: output }),
      duration: output.samples.length / output.sampleRate,
      modelId,
      voice,
      voiceReferenceId: auto?.reference?.id,
      text,
      instructions,
      seed: output.seed?.toString(),
      peerId,
      peerPublicKey,
    };
    if (line) {
      if (establishing && auto?.reference && project.cast[line.actor] === auto.actor && !auto.actor.saved && auto.actor.autoVoice !== false
        && sameVoiceTarget({ recording: auto.reference, project }) && !characterVoice({ project, actor: auto.actor })) {
        auto.actor.voiceReference = auto.reference;
      }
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
