import * as dtozod from '@/utils/dtozod';
import type {
  AudioWorkspace, DramaActor, DramaLine, DramaSession, DramaTake, DramaVoiceReference, NarrationSession, NarrationSettings, NarrationTake,
} from '@/01-models/audio-workspace';

// Only generated audio is managed here, including a character's voice.
// A library selection never grants permission to copy a source recording.
const ExperimentalGeneratedAudioDtoSchema = dtozod.object({
  fileName: dtozod.string(),
  size: dtozod.number(),
  type: dtozod.string(),
});
export type ExperimentalGeneratedAudioDto = dtozod.infer<typeof ExperimentalGeneratedAudioDtoSchema>;

// The editor and DTO have the same keys, including optional fields. Check
// those explicitly so adding a setting can't silently drop it on reload.
const ExperimentalNarrationSettingsDtoSchema = dtozod.object({
  peerId: dtozod.string().optional(),
  peerPublicKey: dtozod.string().optional(),
  model: dtozod.string(),
  voice: dtozod.string(),
  language: dtozod.string(),
  manner: dtozod.string(),
  voiceDescription: dtozod.string(),
  reference: dtozod.string(),
  seed: dtozod.string(),
} satisfies Record<keyof NarrationSettings, dtozod.DtoSchema>);

export const ExperimentalNarrationWorkspaceDtoSchema = dtozod.object({
  revision: dtozod.number(),
  selected: dtozod.number(),
  sessions: dtozod.array(dtozod.object({
    id: dtozod.number(),
    name: dtozod.string(),
    text: dtozod.string(),
    settings: ExperimentalNarrationSettingsDtoSchema,
    current: dtozod.number(),
    favorite: dtozod.number(),
    takes: dtozod.array(dtozod.object({
      id: dtozod.number(),
      settings: ExperimentalNarrationSettingsDtoSchema,
      text: dtozod.string(),
      duration: dtozod.number(),
      audio: ExperimentalGeneratedAudioDtoSchema,
      voiceName: dtozod.string().optional(),
    } satisfies Record<keyof NarrationTake, dtozod.DtoSchema>)),
  } satisfies Record<keyof NarrationSession, dtozod.DtoSchema>)),
} satisfies Record<keyof AudioWorkspace<'narration'>, dtozod.DtoSchema>);

const ExperimentalDramaTakeDtoSchema = dtozod.object({
  peerId: dtozod.string().optional(),
  peerPublicKey: dtozod.string().optional(),
  audio: ExperimentalGeneratedAudioDtoSchema,
  duration: dtozod.number(),
  modelId: dtozod.string(),
  text: dtozod.string(),
  voice: dtozod.string(),
  voiceReferenceId: dtozod.string().optional(),
  seed: dtozod.string().optional(),
  instructions: dtozod.string().optional(),
} satisfies Record<keyof DramaTake, dtozod.DtoSchema>);

export const ExperimentalDramaWorkspaceDtoSchema = dtozod.object({
  revision: dtozod.number(),
  selected: dtozod.number(),
  sessions: dtozod.array(dtozod.object({
    peerId: dtozod.string().optional(),
    peerPublicKey: dtozod.string().optional(),
    id: dtozod.number(),
    name: dtozod.string(),
    cast: dtozod.array(dtozod.object({
      name: dtozod.string(),
      voice: dtozod.string(),
      saved: dtozod.string(),
      autoVoice: dtozod.boolean().optional(),
      voiceReference: dtozod.object({
        peerId: dtozod.string().optional(),
        peerPublicKey: dtozod.string().optional(),
        id: dtozod.string(),
        audio: ExperimentalGeneratedAudioDtoSchema,
        duration: dtozod.number(),
      } satisfies Record<keyof DramaVoiceReference, dtozod.DtoSchema>).optional(),
    } satisfies Record<keyof DramaActor, dtozod.DtoSchema>)),
    lines: dtozod.array(dtozod.object({
      id: dtozod.number(),
      actor: dtozod.number(),
      text: dtozod.string(),
      direction: dtozod.string(),
      pause: dtozod.number(),
      takes: dtozod.number(),
      output: ExperimentalDramaTakeDtoSchema.optional(),
    } satisfies Record<keyof DramaLine, dtozod.DtoSchema>)),
    whole: dtozod.boolean(),
    mixes: dtozod.number(),
    scriptModel: dtozod.string(),
    lineModel: dtozod.string(),
    output: ExperimentalDramaTakeDtoSchema.optional(),
  } satisfies Record<keyof DramaSession, dtozod.DtoSchema>)),
} satisfies Record<keyof AudioWorkspace<'drama'>, dtozod.DtoSchema>);

export const TEST_ONLY = {
};
