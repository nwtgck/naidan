type AudioPeer = { peerId?: string, peerPublicKey?: string };

export type NarrationSettings = AudioPeer & {
  model: string,
  voice: string,
  language: string,
  manner: string,
  voiceDescription: string,
  reference: string,
  seed: string,
};
export type NarrationTake<Audio = Blob> = {
  id: number,
  settings: NarrationSettings,
  text: string,
  duration: number,
  audio: Audio,
  voiceName?: string,
};
export type NarrationSession<Audio = Blob> = {
  id: number,
  name: string,
  text: string,
  settings: NarrationSettings,
  current: number,
  favorite: number,
  takes: NarrationTake<Audio>[],
};

export type DramaTake<Audio = Blob> = AudioPeer & {
  audio: Audio,
  duration: number,
  modelId: string,
  text: string,
  voice: string,
  seed?: string,
  instructions?: string,
};
export type DramaActor = { name: string, voice: string, saved: string };
export type DramaLine<Audio = Blob> = {
  id: number,
  actor: number,
  text: string,
  direction: string,
  pause: number,
  takes: number,
  output?: DramaTake<Audio>,
};
export type DramaSession<Audio = Blob> = AudioPeer & {
  id: number,
  name: string,
  cast: DramaActor[],
  lines: DramaLine<Audio>[],
  whole: boolean,
  mixes: number,
  scriptModel: string,
  lineModel: string,
  output?: DramaTake<Audio>,
};

export type AudioSessions<Audio = Blob> = { narration: NarrationSession<Audio>[], drama: DramaSession<Audio>[] };
export type AudioWorkspaceKind = keyof AudioSessions;
export type AudioWorkspace<K extends AudioWorkspaceKind, Audio = Blob> = {
  revision: number,
  selected: number,
  sessions: AudioSessions<Audio>[K],
};

// Capture an editor snapshot without copying the immutable audio bytes. Keep
// this traversal shared with the conversion to and from saved take references.
export const mapAudioSessions: {
  [K in AudioWorkspaceKind]: <A, B>({ sessions, convert }: {
    sessions: AudioSessions<A>[K], convert: ({ audio }: { audio: A }) => B,
  }) => AudioSessions<B>[K]
} = {
  narration: ({ sessions, convert }) => sessions.map(session => ({
    ...session,
    settings: { ...session.settings },
    takes: session.takes.map(take => ({
      ...take,
      settings: { ...take.settings },
      audio: convert({ audio: take.audio }),
    })),
  })),
  drama: ({ sessions, convert }) => sessions.map(session => ({
    ...session,
    cast: session.cast.map(actor => ({ ...actor })),
    lines: session.lines.map(line => ({
      ...line,
      output: line.output && { ...line.output, audio: convert({ audio: line.output.audio }) },
    })),
    output: session.output && { ...session.output, audio: convert({ audio: session.output.audio }) },
  })),
};

export const TEST_ONLY = {
};
