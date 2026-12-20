// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { defineComponent, h, nextTick, ref, watch } from 'vue';
import { flushPromises, mount } from '@vue/test-utils';
import type { AudioProgressCallback } from '@/01-models/audio-inference';
import type { AudioWorkspace, NarrationSession } from '@/01-models/audio-workspace';
import type { StorageType } from '@/01-models/types';
import { lazyStrings } from '@/strings';
import { ensureAllStringsForTest } from '@/strings/utils.test-support';
import { AudioWorkspaceConflictError, loadAudioWorkspace, saveAudioWorkspace } from '@/storage/service/audio-generation';
import { mediaNavigation } from './navigation';
import { useAudioProjects, useAudioRun, voiceLibrary, voiceRecording } from './studio';

const settings = ref<{ storageType: StorageType }>({ storageType: 'opfs' });
const initialized = ref(true);
vi.mock('@/composables/useSettings', () => ({ useSettings: () => ({ settings, initialized }) }));
vi.mock('@/storage/service/audio-generation', async importOriginal => ({
  ...await importOriginal<typeof import('@/storage/service/audio-generation')>(),
  loadAudioWorkspace: vi.fn(),
  saveAudioWorkspace: vi.fn(),
}));

const load = vi.mocked(loadAudioWorkspace);
const save = vi.mocked(saveAudioWorkspace);

function blank(): Omit<NarrationSession, 'id' | 'name'> {
  return {
    text: '',
    current: 0,
    favorite: 0,
    takes: [],
    settings: { model: 'voice-model', voice: 'Anna', language: 'ja', manner: '', voiceDescription: '', reference: '', seed: '' },
  };
}

function saved(): AudioWorkspace<'narration'> {
  const audio = new Blob(['speech'], { type: 'audio/wav' });
  return {
    revision: 6,
    selected: 7,
    sessions: [
      { ...blank(), id: 2, name: 'Alternate' },
      {
        ...blank(),
        id: 7,
        name: 'Episode',
        text: 'Original',
        current: 1,
        favorite: 1,
        takes: [{ id: 1, text: 'Original', settings: blank().settings, audio, voiceName: 'Narrator', duration: 1 }],
      },
    ],
  };
}

function host<T>({ use }: { use: () => T }) {
  let state!: T;
  const wrapper = mount(defineComponent({
    setup() {
      state = use();
      return () => h('div');
    },
  }));
  let mounted = true;
  function unmount() {
    if (mounted) {
      mounted = false;
      wrapper.unmount();
    }
  }
  return { state, unmount, [Symbol.dispose]: unmount };
}

function narration() {
  return host({
    use() {
      const editor = useAudioProjects({ kind: 'narration', title: 'Voice', path: '/narration', blank });
      // Audio routing watches identity synchronously. Removing the last session
      // or changing stores must never expose a transient missing project.
      watch(() => editor.project.value.settings.peerId, () => {}, { flush: 'sync' });
      return editor;
    },
  });
}

function drama() {
  return host({
    use: () => useAudioProjects({
      kind: 'drama',
      title: 'Scene',
      path: '/audio-drama',
      blank: () => ({ cast: [], lines: [], whole: false, mixes: 0, scriptModel: 'scene', lineModel: 'voice' }),
    }),
  });
}

beforeEach(async () => {
  await ensureAllStringsForTest({ locale: 'en' });
  vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] });
  vi.stubGlobal('navigator', { locks: { request: vi.fn() } });
  initialized.value = true;
  settings.value.storageType = 'opfs';
  load.mockReset().mockResolvedValue({ revision: 0, selected: 0, sessions: [] });
  save.mockReset().mockImplementation(async ({ expectedRevision }) => expectedRevision + 1);
});

afterEach(async () => {
  await flushPromises();
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

describe('audio projects', () => {
  it('waits for storage and restores the selected session and voices before publishing navigation', async () => {
    initialized.value = false;
    const reading = Promise.withResolvers<AudioWorkspace<'narration'>>();
    load.mockReturnValueOnce(reading.promise);
    using page = narration();
    const { ready, project } = page.state;
    await flushPromises();
    expect(load).not.toHaveBeenCalled();
    initialized.value = true;
    await flushPromises();
    expect(load).toHaveBeenCalledWith({ kind: 'narration', storageType: 'opfs' });
    expect(mediaNavigation.value).toBeUndefined();
    expect(ready.value).toBe(false);
    const restored = saved();
    reading.resolve(restored);
    await flushPromises();
    expect(ready.value).toBe(true);
    expect(mediaNavigation.value?.selected).toBe(7);
    expect(project.value.text).toBe('Original');
    expect(voiceLibrary.value).toEqual(['Narrator']);
    expect(voiceRecording({ name: 'Narrator' })).toBe(restored.sessions[1]!.takes[0]!.audio);
    await vi.advanceTimersByTimeAsync(1000);
    expect(save).not.toHaveBeenCalled();
    mediaNavigation.value!.open({ id: 2 });
    expect(project.value.name).toBe('Alternate');
    mediaNavigation.value!.remove!({ id: 7 });
    expect(voiceLibrary.value).toEqual([]);
    mediaNavigation.value!.remove!({ id: 2 });
    expect(project.value.text).toBe('');
    expect(mediaNavigation.value!.sessions).toHaveLength(1);
    await vi.advanceTimersByTimeAsync(1000);
    expect(save).toHaveBeenCalledOnce();
    expect(save).toHaveBeenCalledWith({ kind: 'narration', storageType: 'opfs', expectedRevision: 6, selected: project.value.id, sessions: [project.value] });
  });

  it('batches edits and serializes subsequent revisions made while saving', async () => {
    const writing = Promise.withResolvers<number>();
    save.mockReturnValueOnce(writing.promise);
    using page = narration();
    await flushPromises();
    const { project, addProjects } = page.state;
    project.value.text = 'First';
    project.value.settings.seed = '7';
    await vi.advanceTimersByTimeAsync(100);
    expect(save).not.toHaveBeenCalled();
    await vi.advanceTimersByTimeAsync(500);
    expect(save).toHaveBeenCalledOnce();
    expect(save.mock.calls[0]![0]).toMatchObject({ expectedRevision: 0, sessions: [{ text: 'First', settings: { seed: '7' } }] });
    addProjects({ drafts: [{ ...blank(), name: 'Imported', text: 'Second' }], selectFirst: true });
    await vi.advanceTimersByTimeAsync(500);
    expect(save).toHaveBeenCalledOnce();
    writing.resolve(1);
    await flushPromises();
    expect(save).toHaveBeenCalledTimes(2);
    expect(save.mock.calls[1]![0]).toMatchObject({ expectedRevision: 1, selected: 2, sessions: [{ text: 'Second' }, { text: 'First' }] });
  });

  it('keeps the last edit bound to its old store when storage changes mid-save', async () => {
    const writing = Promise.withResolvers<number>();
    load.mockResolvedValueOnce(saved());
    save.mockReturnValueOnce(writing.promise);
    using page = narration();
    await flushPromises();
    page.state.project.value.text = 'Saving';
    await vi.advanceTimersByTimeAsync(500);
    page.state.project.value.text = 'Final OPFS edit';
    settings.value.storageType = 'memory';
    await nextTick();
    expect(page.state.saveError.value).toBe(lazyStrings.audioStudio__memory_only());
    page.state.project.value.text = 'Memory only';
    writing.resolve(7);
    await flushPromises();
    expect(save).toHaveBeenCalledTimes(2);
    expect(save.mock.calls[1]![0]).toMatchObject({
      expectedRevision: 7,
      selected: 7,
      storageType: 'opfs',
      sessions: [{ id: 2 }, { id: 7, text: 'Final OPFS edit' }],
    });
  });

  it('flushes on leaving, waits for the write on reopening and ignores a late load after navigation', async () => {
    const writing = Promise.withResolvers<number>();
    save.mockReturnValueOnce(writing.promise);
    using first = narration();
    await flushPromises();
    first.state.project.value.text = 'Pending';
    first.unmount();
    expect(mediaNavigation.value).toBeUndefined();
    expect(save.mock.calls[0]![0].sessions).toMatchObject([{ text: 'Pending' }]);
    const reading = Promise.withResolvers<AudioWorkspace<'narration'>>();
    load.mockReturnValueOnce(reading.promise);
    using second = narration();
    await flushPromises();
    expect(load).toHaveBeenCalledOnce();
    expect(second.state.ready.value).toBe(false);
    writing.resolve(1);
    await flushPromises();
    expect(load).toHaveBeenCalledTimes(2);
    second.unmount();
    using scene = drama();
    await flushPromises();
    expect(scene.state.ready.value).toBe(true);
    reading.resolve(saved());
    await flushPromises();
    expect(mediaNavigation.value?.path).toBe('/audio-drama');
    expect(voiceLibrary.value).toEqual([]);
  });

  it('reads the voice library only after the last narration save when switching to drama', async () => {
    const writing = Promise.withResolvers<number>();
    save.mockReturnValueOnce(writing.promise);
    using page = narration();
    await flushPromises();
    page.state.project.value.text = 'Edited';
    page.unmount();
    using scene = drama();
    await flushPromises();
    expect(load.mock.calls.map(([request]) => request.kind)).toEqual(['narration', 'drama']);
    expect(scene.state.ready.value).toBe(false);
    load.mockResolvedValueOnce(saved());
    writing.resolve(1);
    await flushPromises();
    expect(voiceLibrary.value).toEqual(['Narrator']);
    expect(scene.state.ready.value).toBe(true);
    expect(mediaNavigation.value?.path).toBe('/audio-drama');
  });

  it('does not expose voices from another store when opening a new drama editor', async () => {
    load.mockResolvedValueOnce(saved());
    using page = narration();
    await flushPromises();
    expect(voiceLibrary.value).toEqual(['Narrator']);
    page.unmount();
    settings.value.storageType = 'memory';
    using scene = drama();
    await flushPromises();
    expect(scene.state.ready.value).toBe(true);
    expect(voiceLibrary.value).toEqual([]);
    expect(voiceRecording({ name: 'Narrator' })).toBeUndefined();
  });

  it('reports a conflicting edit and never overwrites it on the next change or unmount', async () => {
    save.mockRejectedValueOnce(new AudioWorkspaceConflictError());
    using page = narration();
    await flushPromises();
    page.state.project.value.text = 'My changes';
    await vi.advanceTimersByTimeAsync(500);
    expect(page.state.saveError.value).toBe(lazyStrings.audioStudio__another_editor());
    page.state.project.value.text = 'More changes';
    await vi.advanceTimersByTimeAsync(500);
    page.unmount();
    expect(save).toHaveBeenCalledOnce();
  });

  it('preserves an unreadable workspace by disabling saves while keeping the editor usable', async () => {
    load.mockRejectedValueOnce(new Error('Unreadable'));
    using page = narration();
    await flushPromises();
    expect(page.state.ready.value).toBe(true);
    expect(page.state.saveError.value).toBe(lazyStrings.audioStudio__cannot_read());
    page.state.project.value.text = 'Do not overwrite the original';
    await vi.advanceTimersByTimeAsync(500);
    page.unmount();
    expect(save).not.toHaveBeenCalled();
  });

  it('retries a failed save with the same revision only after a new edit', async () => {
    save.mockRejectedValueOnce(new Error('Disk full'));
    using page = narration();
    await flushPromises();
    page.state.project.value.text = 'First';
    await vi.advanceTimersByTimeAsync(1000);
    expect(page.state.saveError.value).toBe(lazyStrings.audioStudio__cannot_save());
    expect(save).toHaveBeenCalledOnce();
    page.state.project.value.text = 'Second';
    await vi.advanceTimersByTimeAsync(1000);
    expect(save.mock.calls.map(([request]) => request.expectedRevision)).toEqual([0, 0]);
    expect(page.state.saveError.value).toBe('');
  });

  it('never reads or writes OPFS when Web Locks are unavailable', async () => {
    vi.stubGlobal('navigator', {});
    using page = narration();
    expect(page.state.ready.value).toBe(true);
    expect(page.state.saveError.value).toBe(lazyStrings.audioStudio__memory_only());
    page.state.project.value.text = 'Unsaved';
    page.unmount();
    expect(load).not.toHaveBeenCalled();
    expect(save).not.toHaveBeenCalled();
  });
});

describe('audio run lifetime', () => {
  it('ignores progress, failures and completion from a stopped run after a new run starts', async () => {
    const project = ref({ id: 1, name: 'Session' });
    using page = host({ use: () => useAudioRun({ project }) });
    const first = Promise.withResolvers<void>();
    const second = Promise.withResolvers<void>();
    let old!: { signal: AbortSignal, onProgress: AudioProgressCallback };
    const running = page.state.start({
      async run({ signal, onProgress }) {
        old = { signal, onProgress };
        await first.promise;
      },
    });
    page.state.stop();
    expect(old.signal.aborted).toBe(true);
    const replacement = page.state.start({
      async run({ onProgress }) {
        onProgress({ value: { phase: 'computing', completed: 1, total: 4 } });
        await second.promise;
      },
    });
    old.onProgress({ value: { phase: 'computing', completed: 3, total: 4 } });
    first.reject(new Error('Late failure'));
    await running;
    expect(page.state.progress.value).toBe(25);
    expect(page.state.error.value).toBe('');
    second.resolve();
    await replacement;
    expect(page.state.progress.value).toBe(0);
  });

  it('aborts when the project changes or the page is unmounted and ignores later notifications', async () => {
    const project = ref({ id: 1, name: 'First' });
    using page = host({ use: () => useAudioRun({ project }) });
    for (const leave of [() => {
      project.value = { id: 2, name: 'Second' };
    }, page.unmount]) {
      const work = Promise.withResolvers<void>();
      let task!: { signal: AbortSignal, onProgress: AudioProgressCallback };
      const running = page.state.start({
        async run({ signal, onProgress }) {
          task = { signal, onProgress };
          await work.promise;
        },
      });
      leave();
      expect(task.signal.aborted).toBe(true);
      task.onProgress({ value: { phase: 'decoding', completed: 1, total: 1 } });
      expect(page.state.progress.value).toBe(0);
      work.resolve();
      await running;
    }
  });
});
