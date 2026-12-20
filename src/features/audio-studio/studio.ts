import { computed, onMounted, onScopeDispose, reactive, ref, shallowRef, watch, type Ref } from 'vue';
import type { AudioProgressCallback } from '@/01-models/audio-inference';
import type { AudioSessions, AudioWorkspaceKind, NarrationSession } from '@/01-models/audio-workspace';
import { useSettings } from '@/composables/useSettings';
import { AudioWorkspaceConflictError, loadAudioWorkspace, saveAudioWorkspace } from '@/storage/service/audio-generation';
import { ensureStrings, lazyStrings } from '@/strings';
import { mediaNavigation, type MediaNavigation } from './navigation';

type Project = { id: number, name: string };
type BlankProject<T extends Project> = () => Omit<T, 'id' | 'name'>;

function projectList<T extends Project>({ path, title, blank }: { path: string, title: string | undefined, blank: BlankProject<T> }) {
  const sessions = ref<T[]>([]) as Ref<T[]>;
  const selected = ref(0);
  function addProjects({ drafts, selectFirst }: { drafts: Omit<T, 'id'>[], selectFirst: boolean }) {
    const firstId = sessions.value.reduce((max, item) => Math.max(max, item.id), 0) + 1;
    const created = drafts.map((item, index) => ({ ...item, id: firstId + index }) as T);
    sessions.value.unshift(...created);
    if (selectFirst && created.length) {
      selected.value = firstId;
    }
  }
  function fresh({ id }: { id: number }): T {
    const title = lazyStrings.audioStudio__new_session();
    const draft = reactive({ ...blank(), id, name: title ? title + ' ' + id : String(id) }) as T;
    if (!title) {
      void ensureStrings.audioStudio__new_session().then(label => {
        if (draft.name === String(id)) {
          draft.name = label + ' ' + id;
        }
      });
    }
    return draft;
  }
  function reset() {
    sessions.value = [fresh({ id: 1 })];
    selected.value = 1;
  }
  function create() {
    const id = sessions.value.reduce((max, item) => Math.max(max, item.id), 0) + 1;
    sessions.value.unshift(fresh({ id }));
    selected.value = id;
  }
  const navigation: MediaNavigation = reactive({
    path,
    title: title ?? '',
    sessions,
    selected,
    create,
    open({ id }: { id: number }) {
      if (sessions.value.some(item => item.id === id)) {
        selected.value = id;
      }
    },
    remove({ id }: { id: number }) {
      const remaining = sessions.value.filter(item => item.id !== id);
      sessions.value = remaining.length ? remaining : [fresh({ id: id + 1 })];
      if (selected.value === id) {
        selected.value = sessions.value[0]!.id;
      }
    },
  });
  const project = computed(() => sessions.value.find(item => item.id === selected.value) ?? sessions.value[0]!);
  reset();
  return { navigation, project, addProjects, sessions, selected, reset };
}

function showNavigation({ navigation, ready }: { navigation: MediaNavigation, ready: Readonly<Ref<boolean>> }) {
  onMounted(() => {
    watch(ready, value => {
      if (value) {
        mediaNavigation.value = navigation;
      } else if (mediaNavigation.value === navigation) {
        mediaNavigation.value = undefined;
      }
    }, { immediate: true });
  });
  onScopeDispose(() => {
    if (mediaNavigation.value === navigation) {
      mediaNavigation.value = undefined;
    }
  });
}

// Keep the user's source media in this tab only. Reopening a tool in the
// same tab should not force another file pick or lose hand-edited captions.
const mediaProjects = new Map<string, { navigation: MediaNavigation, project: Readonly<Ref<Project>> }>();

export function useProjects<T extends Project>({ path, title, blank }: { path: string, title: string | undefined, blank: BlankProject<T> }) {
  const state = mediaProjects.get(path) ?? projectList<T>({ path, title, blank });
  mediaProjects.set(path, state);
  showNavigation({ navigation: state.navigation, ready: ref(true) });
  return {
    project: state.project as Readonly<Ref<T>>,
    ...((__BUILD_MODE_IS_TEST__ && {
      TEST_ONLY: {
        // Export internal state and logic used only for testing here. Do not reference these in production logic.
        // ESLint-required for useXxx return objects.
      },
    }) || {}),
  };
}

const recordings = shallowRef(new Map<string, Blob>());
export const voiceLibrary = computed(() => Array.from(recordings.value.keys()));

export function voiceRecording({ name }: { name: string }) {
  return recordings.value.get(name);
}

function collectVoices({ sessions }: { sessions: NarrationSession[] }) {
  const voices = new Map<string, Blob>();
  for (const session of sessions) {
    for (const take of session.takes) {
      if (take.voiceName) {
        voices.set(take.voiceName, take.audio);
      }
    }
  }
  recordings.value = voices;
}

const pending = new Map<AudioWorkspaceKind, Promise<void>>();

export function useAudioProjects<K extends AudioWorkspaceKind>({ kind, ...options }: {
  kind: K, path: string, title: string | undefined, blank: BlankProject<AudioSessions[K][number]>,
}) {
  const { settings, initialized } = useSettings();
  const { navigation, project, addProjects, sessions, selected, reset } = projectList<AudioSessions[K][number]>(options);
  const ready = ref(false);
  const failure = ref<'memory' | 'read' | 'write' | 'conflict'>();
  const saveError = computed(() => {
    switch (failure.value) {
    case 'memory': return lazyStrings.audioStudio__memory_only();
    case 'read': return lazyStrings.audioStudio__cannot_read();
    case 'write': return lazyStrings.audioStudio__cannot_save();
    case 'conflict': return lazyStrings.audioStudio__another_editor();
    case undefined: return '';
    default: {
      const exhaustive: never = failure.value;
      throw new Error(String(exhaustive));
    }
    }
  });
  showNavigation({ navigation, ready });
  watch(() => initialized.value && settings.value.storageType, async (storageType, oldStorageType, onCleanup) => {
    if (!storageType) {
      return;
    }
    let active = true;
    ready.value = false;
    failure.value = undefined;
    let revision = 0;
    let queued: { selected: number, sessions: AudioSessions[K] } | undefined;
    let writing = false;
    let timer: ReturnType<typeof setTimeout> | undefined;

    onCleanup(() => {
      clearTimeout(timer);
      flush();
      active = false;
    });
    function refreshVoices() {
      if (kind === 'narration') {
        collectVoices({ sessions: sessions.value as NarrationSession[] });
      }
    }
    // Save the latest snapshot after a burst of edits. Only one revision can
    // be in flight, including when navigating away and back to the same tool.
    function flush() {
      if (writing || !queued || failure.value === 'conflict') {
        return;
      }
      writing = true;
      const write = async () => {
        while (queued) {
          const snapshot = queued;
          queued = undefined;
          try {
            revision = await saveAudioWorkspace({
              kind,
              storageType: 'opfs',
              expectedRevision: revision,
              ...snapshot,
            });
            if (active) {
              failure.value = undefined;
            }
          } catch (error) {
            if (active) {
              failure.value = error instanceof AudioWorkspaceConflictError ? 'conflict' : 'write';
            }
            break;
          }
        }
      };
      const promise = write().finally(() => {
        writing = false;
        if (pending.get(kind) === promise) {
          pending.delete(kind);
        }
      });
      pending.set(kind, promise);
    }
    if (oldStorageType) {
      reset();
    }
    recordings.value = new Map();
    if (storageType !== 'opfs' || !navigator.locks?.request) {
      failure.value = 'memory';
    } else {
      try {
        await pending.get(kind);
        if (!active) {
          return;
        }
        const saved = await loadAudioWorkspace({ kind, storageType });
        if (!active) {
          return;
        }
        revision = saved.revision;
        if (saved.sessions.length) {
          sessions.value = saved.sessions;
          selected.value = saved.selected;
        }
        if (kind === 'drama') {
          await pending.get('narration');
          if (!active) {
            return;
          }
          const narration = await loadAudioWorkspace({ kind: 'narration', storageType }).catch(() => undefined);
          if (!active) {
            return;
          }
          collectVoices({ sessions: narration?.sessions ?? [] });
        }
      } catch {
        if (!active) {
          return;
        }
        failure.value = 'read';
      }
    }
    refreshVoices();
    const writable = !failure.value;
    const unwatch = watch([sessions, selected], () => {
      refreshVoices();
      if (!writable || failure.value === 'conflict') {
        return;
      }
      // The user may switch storage while a save is in flight. Never read
      // another store's live refs when the queued revision is finally written.
      queued = { selected: selected.value, sessions: sessions.value as AudioSessions[K] };
      if (timer === undefined) {
        timer = setTimeout(() => {
          timer = undefined;
          flush();
        }, 200);
      }
    }, { deep: true, flush: 'sync' });
    onCleanup(unwatch);
    ready.value = true;
  }, { immediate: true });
  return {
    project,
    addProjects,
    ready,
    saveError,
    ...((__BUILD_MODE_IS_TEST__ && {
      TEST_ONLY: {
        // Export internal state and logic used only for testing here. Do not reference these in production logic.
        // ESLint-required for useXxx return objects.
      },
    }) || {}),
  };
}

export function useAudioRun({ project }: { project: Readonly<Ref<Project>> }) {
  const progress = ref(0);
  const error = ref('');
  let current: AbortController | undefined;
  function stop() {
    current?.abort();
    current = undefined;
    progress.value = 0;
    error.value = '';
  }
  async function start({ run }: { run: ({ signal, onProgress }: { signal: AbortSignal, onProgress: AudioProgressCallback }) => Promise<void> }) {
    if (current) {
      return;
    }
    const controller = new AbortController();
    current = controller;
    error.value = '';
    progress.value = -1;
    try {
      await run({
        signal: controller.signal,
        onProgress({ value: { completed, total } }) {
          if (current !== controller) {
            return;
          }
          progress.value = total > 0 && completed > 0 ? Math.min(100, Math.max(1, Math.round(completed * 100 / total))) : -1;
        },
      });
    } catch (cause) {
      if (!controller.signal.aborted) {
        error.value = cause instanceof Error ? cause.message : String(cause);
      }
    } finally {
      if (current === controller) {
        current = undefined;
        progress.value = 0;
      }
    }
  }
  watch(project, stop, { flush: 'sync' });
  onScopeDispose(stop);
  return {
    progress,
    start,
    stop,
    error,
    ...((__BUILD_MODE_IS_TEST__ && {
      TEST_ONLY: {
        // Export internal state and logic used only for testing here. Do not reference these in production logic.
        // ESLint-required for useXxx return objects.
      },
    }) || {}),
  };
}

export function clock({ seconds }: { seconds: number }) {
  const total = Math.floor(seconds);
  return Math.floor(total / 60) + ':' + String(total % 60).padStart(2, '0');
}

export const speakers = ['Ono Anna', 'Aiden', 'Dylan', 'Eric', 'Ryan', 'Serena', 'Sohee', 'Uncle Fu', 'Vivian'];

export const TEST_ONLY = {
};
