import { mapAudioSessions, type AudioWorkspace, type AudioWorkspaceKind } from '@/01-models/audio-workspace';
import {
  ExperimentalDramaWorkspaceDtoSchema, ExperimentalNarrationWorkspaceDtoSchema, type ExperimentalGeneratedAudioDto,
} from './00-dto/experimental-audio-generation.dto';
import { layoutEntry, type LayoutEntry } from './01-layout/layout-entries';

type SavedWorkspace<K extends AudioWorkspaceKind> = AudioWorkspace<K, ExperimentalGeneratedAudioDto>;

function uniqueIds({ items }: { items: readonly { id: number }[] }): Set<number> {
  const ids = new Set<number>();
  for (const { id } of items) {
    if (!Number.isSafeInteger(id) || id <= 0 || ids.has(id)) {
      throw new Error('Invalid or duplicate audio workspace ID.');
    }
    ids.add(id);
  }
  return ids;
}

const parseWorkspace: { [K in AudioWorkspaceKind]: ({ value }: { value: unknown }) => SavedWorkspace<K> } = {
  narration({ value }) {
    const workspace = ExperimentalNarrationWorkspaceDtoSchema.parse(value);
    for (const session of workspace.sessions) {
      const ids = uniqueIds({ items: session.takes });
      if ((session.current !== 0 && !ids.has(session.current)) || (session.favorite !== 0 && !ids.has(session.favorite))) {
        throw new Error('Unknown narration take.');
      }
    }
    return workspace;
  },
  drama({ value }) {
    const workspace = ExperimentalDramaWorkspaceDtoSchema.parse(value);
    for (const session of workspace.sessions) {
      uniqueIds({ items: session.lines });
      if (session.lines.some(line => !Number.isSafeInteger(line.actor) || !session.cast[line.actor])) {
        throw new Error('Unknown audio drama actor.');
      }
    }
    return workspace;
  },
};

function isTakeFile({ name }: { name: string }): boolean {
  return /^take-[A-Za-z0-9_-]{21}\.bin$/.test(name);
}

function parse<K extends AudioWorkspaceKind>({ kind, value }: { kind: K, value: unknown }) {
  const workspace = parseWorkspace[kind]({ value });
  const { revision, selected, sessions } = workspace;
  const ids = uniqueIds({ items: sessions });
  if (!Number.isSafeInteger(revision) || revision <= 0 || (ids.size === 0 ? selected !== 0 : !ids.has(selected))) {
    throw new Error('Invalid audio workspace index.');
  }
  const files = new Map<string, ExperimentalGeneratedAudioDto>();
  mapAudioSessions[kind]<ExperimentalGeneratedAudioDto, ExperimentalGeneratedAudioDto>({
    sessions,
    convert({ audio }) {
      const { fileName, size, type } = audio;
      const previous = files.get(fileName);
      if (!isTakeFile({ name: fileName }) || !Number.isSafeInteger(size) || size <= 0
        || (previous && (previous.size !== size || previous.type !== type))) {
        throw new Error('Invalid audio take reference.');
      }
      files.set(fileName, audio);
      return audio;
    },
  });
  return { workspace, files };
}

// A single index commits the session list, active selection and take references
// together. The immutable audio files do not change when a draft is edited.
export function createAudioGenerationFormat({ directories }: {
  directories: { [K in AudioWorkspaceKind]: LayoutEntry<K> },
}) {
  return {
    workspace<K extends AudioWorkspaceKind>({ kind }: { kind: K }) {
      const { path } = directories[kind];
      return {
        path,
        index: layoutEntry({ parent: path, name: 'workspace.json' }),
        isTakeFile,
        takeName: ({ id }: { id: string }) => 'take-' + id + '.bin',
        prepare({ workspace, identify }: {
          workspace: AudioWorkspace<K>, identify: ({ audio }: { audio: Blob }) => string,
        }) {
          const sessions = mapAudioSessions[kind]<Blob, ExperimentalGeneratedAudioDto>({
            sessions: workspace.sessions,
            convert: ({ audio }) => ({ fileName: identify({ audio }), size: audio.size, type: audio.type }),
          });
          const parsed = parse({ kind, value: { ...workspace, sessions } });
          return { text: JSON.stringify(parsed.workspace), names: new Set(parsed.files.keys()) };
        },
        decode({ text }: { text: string }) {
          const { workspace, files } = parse({ kind, value: JSON.parse(text) });
          return {
            revision: workspace.revision,
            names: new Set(files.keys()),
            async load({ read }: {
              read: ({ name, type, size }: { name: string, type: string, size: number }) => Promise<Blob>,
            }): Promise<AudioWorkspace<K>> {
              const audioByName = new Map<string, Blob>();
              for (const { fileName, type, size } of files.values()) {
                audioByName.set(fileName, await read({ name: fileName, type, size }));
              }
              const sessions = mapAudioSessions[kind]<ExperimentalGeneratedAudioDto, Blob>({
                sessions: workspace.sessions,
                convert: ({ audio }) => audioByName.get(audio.fileName)!,
              });
              return { ...workspace, sessions };
            },
          };
        },
      };
    },
  };
}

export const TEST_ONLY = {
};
