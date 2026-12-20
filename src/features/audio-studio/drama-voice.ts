import { nanoid } from 'nanoid';
import type { AudioPcm } from '@/01-models/audio-inference';
import type { DramaActor, DramaSession, DramaVoiceReference } from '@/01-models/audio-workspace';
import { spokenText } from './script-cues';
import type { Notation } from './speech-profile';

// A fixed Japanese prompt for Irodori, independent of the UI language.
// Only used to establish a voice when the script has no suitable take.
export const voiceSampleText = '窓を開けると、庭の木々の間から朝の光がやわらかく差し込んできました。';

export function sameVoiceTarget({ recording, project }: {
  recording: Pick<DramaVoiceReference, 'peerId' | 'peerPublicKey'>, project: DramaSession,
}) {
  return recording.peerId === project.peerId && recording.peerPublicKey === project.peerPublicKey;
}

export function characterVoice({ project, actor }: { project: DramaSession, actor: DramaActor }) {
  const recording = actor.voiceReference;
  // Switching processing devices is not permission to forward earlier
  // dialogue to the new peer, even if it advertises the same model ID.
  return recording && sameVoiceTarget({ recording, project }) ? recording : undefined;
}

export function createVoiceReference({ audio, duration, peerId, peerPublicKey }: {
  audio: Blob, duration: number, peerId: string | undefined, peerPublicKey: string | undefined,
}): DramaVoiceReference {
  return { id: nanoid(), audio, duration, peerId, peerPublicKey };
}

// These are selection heuristics for Japanese dialogue, not model limits.
// Never strip cues or alter the text actually sent to the synthesizer.
export function voiceCandidateScore({ text, instructions, notation }: {
  text: string, instructions: string, notation: Notation,
}) {
  if (instructions.trim() || spokenText({ text, notation }) !== text) {
    return undefined;
  }
  const letters = text.match(/[\p{L}\p{N}]/gu)?.length ?? 0;
  return letters >= 12 && letters <= 70 ? Math.abs(letters - 30) : undefined;
}

export function usableVoiceSample({ audio }: { audio: AudioPcm }) {
  const { samples, sampleRate } = audio;
  const seconds = samples.length / sampleRate;
  if (seconds < 2 || seconds > 15) {
    return false;
  }
  // A long pause can make even an interjection look long enough. Require
  // at least one second of audible frames, ignoring the surrounding silence.
  const frame = Math.round(sampleRate * 0.02);
  let audible = 0;
  for (let start = 0; start < samples.length; start += frame) {
    if (samples.subarray(start, start + frame).some(sample => Math.abs(sample) >= 0.01)) {
      audible += frame;
      if (audible >= sampleRate) {
        return true;
      }
    }
  }
  return false;
}

export const TEST_ONLY = {
};
