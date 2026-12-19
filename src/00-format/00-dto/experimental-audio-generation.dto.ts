import * as dtozod from '@/utils/dtozod';
import type {
  AudioWorkspace, DramaActor, DramaLine, DramaSession, DramaTake, NarrationSession, NarrationSettings, NarrationTake,
} from '@/01-models/audio-workspace';

// Only generated takes are managed audio. A voice reference in the editor
// is a label, never permission to copy the user's source recording.
const GeneratedAudioDtoSchema = dtozod.object({
  fileName: dtozod.string(),
  size: dtozod.number(),
  type: dtozod.string(),
});
export type GeneratedAudioDto = dtozod.infer<typeof GeneratedAudioDtoSchema>;

const peer = {
  peerId: dtozod.string().optional(),
  peerPublicKey: dtozod.string().optional(),
};
// The editor and DTO have the same keys, including optional fields. Check
// those explicitly so adding a setting can't silently drop it on reload.
const NarrationSettingsDtoSchema = dtozod.object({
  ...peer,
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
    settings: NarrationSettingsDtoSchema,
    current: dtozod.number(),
    favorite: dtozod.number(),
    takes: dtozod.array(dtozod.object({
      id: dtozod.number(),
      settings: NarrationSettingsDtoSchema,
      text: dtozod.string(),
      duration: dtozod.number(),
      audio: GeneratedAudioDtoSchema,
      voiceName: dtozod.string().optional(),
    } satisfies Record<keyof NarrationTake, dtozod.DtoSchema>)),
  } satisfies Record<keyof NarrationSession, dtozod.DtoSchema>)),
} satisfies Record<keyof AudioWorkspace<'narration'>, dtozod.DtoSchema>);

const DramaTakeDtoSchema = dtozod.object({
  ...peer,
  audio: GeneratedAudioDtoSchema,
  duration: dtozod.number(),
  modelId: dtozod.string(),
  text: dtozod.string(),
  voice: dtozod.string(),
  seed: dtozod.string().optional(),
  instructions: dtozod.string().optional(),
} satisfies Record<keyof DramaTake, dtozod.DtoSchema>);

export const ExperimentalDramaWorkspaceDtoSchema = dtozod.object({
  revision: dtozod.number(),
  selected: dtozod.number(),
  sessions: dtozod.array(dtozod.object({
    ...peer,
    id: dtozod.number(),
    name: dtozod.string(),
    cast: dtozod.array(dtozod.object({
      name: dtozod.string(),
      voice: dtozod.string(),
      saved: dtozod.string(),
    } satisfies Record<keyof DramaActor, dtozod.DtoSchema>)),
    lines: dtozod.array(dtozod.object({
      id: dtozod.number(),
      actor: dtozod.number(),
      text: dtozod.string(),
      direction: dtozod.string(),
      pause: dtozod.number(),
      takes: dtozod.number(),
      output: DramaTakeDtoSchema.optional(),
    } satisfies Record<keyof DramaLine, dtozod.DtoSchema>)),
    whole: dtozod.boolean(),
    mixes: dtozod.number(),
    scriptModel: dtozod.string(),
    lineModel: dtozod.string(),
    output: DramaTakeDtoSchema.optional(),
  } satisfies Record<keyof DramaSession, dtozod.DtoSchema>)),
} satisfies Record<keyof AudioWorkspace<'drama'>, dtozod.DtoSchema>);

export const TEST_ONLY = {
};
