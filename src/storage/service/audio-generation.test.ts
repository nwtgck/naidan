import { afterEach, describe, expect, it, vi } from 'vitest';
import type { DramaSession, NarrationSession } from '@/01-models/audio-workspace';
import { AudioWorkspaceConflictError, loadAudioWorkspace, saveAudioWorkspace } from './audio-generation';
import { createWorkflowTestFileSystem } from './workflow-files.test-support';

const narration = { kind: 'narration', storageType: 'opfs' } as const;
const drama = { kind: 'drama', storageType: 'opfs' } as const;
const narrationPath = 'naidan-storage/experimental/audio-generation/narration/';
const indexPath = narrationPath + 'workspace.json';

function storage() {
  const files = createWorkflowTestFileSystem();
  let tail = Promise.resolve();
  vi.stubGlobal('navigator', {
    storage: { getDirectory: async () => files.root },
    locks: {
      request: vi.fn((_name: string, run: () => Promise<unknown>) => {
        const result = tail.then(run);
        tail = result.then(() => {}, () => {});
        return result;
      }),
    },
  });
  return files;
}

function script(): NarrationSession {
  const settings = {
    model: 'Irodori',
    voice: 'voice-1',
    language: 'ja',
    manner: 'calm',
    voiceDescription: '',
    reference: 'example.wav',
    seed: '33',
  };
  return {
    id: 7,
    name: 'Draft',
    text: 'Edited text',
    settings,
    current: 1,
    favorite: 1,
    takes: [{
      id: 1,
      text: 'Original text',
      duration: 4,
      settings: { ...settings, peerId: 'gpu', peerPublicKey: 'key' },
      audio: new Blob(['generated'], { type: 'audio/wav' }),
      voiceName: 'Narrator',
    }],
  };
}

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('audio workspaces', () => {
  it('opens old stores without creating files or changing unrelated data', async () => {
    using fs = storage();
    fs.setText({ path: 'naidan-storage/settings.json', text: '{}' });
    expect(await loadAudioWorkspace(narration)).toEqual({ revision: 0, selected: 0, sessions: [] });
    expect(await loadAudioWorkspace(drama)).toEqual({ revision: 0, selected: 0, sessions: [] });
    expect([...fs.files.keys()]).toEqual(['naidan-storage/settings.json']);
    await saveAudioWorkspace({ ...narration, expectedRevision: 0, selected: 7, sessions: [script()] });
    expect(fs.text({ path: 'naidan-storage/settings.json' })).toBe('{}');
  });

  it('captures the script and settings synchronously and keeps audio separate from metadata', async () => {
    using fs = storage();
    const session = script();
    const saving = saveAudioWorkspace({ ...narration, expectedRevision: 0, selected: 7, sessions: [session] });
    session.settings.model = 'Later';
    session.takes[0]!.settings.peerId = 'other';
    session.text = 'Later text';
    expect(await saving).toBe(1);
    expect(fs.files.size).toBe(2);
    expect(fs.text({ path: indexPath })).not.toContain('generated');
    const saved = await loadAudioWorkspace(narration);
    expect(saved).toMatchObject({ revision: 1, selected: 7, sessions: [script()] });
    const audio = saved.sessions[0]!.takes[0]!.audio;
    expect(audio.type).toBe('audio/wav');
    expect(await audio.text()).toBe('generated');
    saved.sessions[0]!.text = 'Changed';
    await saveAudioWorkspace({ ...narration, expectedRevision: 1, selected: 7, sessions: saved.sessions });
    expect(fs.calls.filter(call => call.startsWith('write:') && call.endsWith('.bin'))).toHaveLength(1);
    expect(await loadAudioWorkspace(drama)).toEqual({ revision: 0, selected: 0, sessions: [] });
  });

  it('round-trips actors, per-line and whole-scene audio and removes only unreferenced files', async () => {
    using fs = storage();
    const output = {
      audio: new Blob(['line'], { type: 'audio/wav' }),
      modelId: 'voice',
      peerId: 'gpu',
      peerPublicKey: 'key',
      text: 'Hello',
      duration: 2,
      voice: 'A',
      seed: '12',
      instructions: 'calm',
    };
    const session: DramaSession = {
      id: 2,
      name: 'Scene',
      cast: [{ name: 'Speaker', voice: 'A', saved: '' }],
      lines: [{ id: 1, actor: 0, text: 'Hello', direction: 'calm', pause: 0.5, takes: 1, output }],
      whole: true,
      mixes: 1,
      scriptModel: 'scene',
      lineModel: 'voice',
      peerId: 'gpu',
      peerPublicKey: 'key',
      output: { ...output, audio: new Blob(['scene']) },
    };
    await saveAudioWorkspace({ ...drama, expectedRevision: 0, selected: 2, sessions: [session] });
    expect(fs.files.size).toBe(3);
    const loaded = await loadAudioWorkspace(drama);
    expect(loaded.sessions).toEqual([session]);
    expect(await loaded.sessions[0]!.lines[0]!.output!.audio.text()).toBe('line');
    expect(await loaded.sessions[0]!.output!.audio.text()).toBe('scene');
    delete session.output;
    await saveAudioWorkspace({ ...drama, expectedRevision: 1, selected: 2, sessions: [session] });
    expect(fs.files.size).toBe(2);
    await saveAudioWorkspace({ ...drama, expectedRevision: 2, selected: 0, sessions: [] });
    expect(fs.files.size).toBe(1);
    expect(await loadAudioWorkspace(drama)).toEqual({ revision: 3, selected: 0, sessions: [] });
  });

  it('shares the original line with its character and keeps the voice across deletion and reload', async () => {
    using fs = storage();
    const audio = new Blob(['original'], { type: 'audio/wav' });
    const voiceReference = { id: 'voice', audio, duration: 4, peerId: 'gpu', peerPublicKey: 'key' };
    const session: DramaSession = {
      id: 1,
      name: 'Scene',
      whole: false,
      mixes: 1,
      lineModel: 'irodori',
      scriptModel: '',
      cast: [{ name: 'A', voice: 'Aiden', saved: '', autoVoice: true, voiceReference }],
      lines: [{
        id: 1,
        actor: 0,
        text: 'Line',
        direction: '',
        pause: 0,
        takes: 1,
        output: { audio, duration: 4, modelId: 'irodori', text: 'Line', voice: '', voiceReferenceId: 'voice' },
      }],
    };
    await saveAudioWorkspace({ ...drama, expectedRevision: 0, selected: 1, sessions: [session] });
    expect(fs.files.size).toBe(2);
    const { sessions } = await loadAudioWorkspace(drama);
    const loaded = sessions[0]!;
    expect(loaded.cast[0]!.voiceReference!.audio).toBe(loaded.lines[0]!.output!.audio);
    expect(loaded.lines[0]!.output!.voiceReferenceId).toBe('voice');
    loaded.lines = [];
    await saveAudioWorkspace({ ...drama, expectedRevision: 1, selected: 1, sessions });
    const restored = (await loadAudioWorkspace(drama)).sessions[0]!.cast[0]!;
    expect(restored.voiceReference).toMatchObject({ id: 'voice', duration: 4, peerId: 'gpu', peerPublicKey: 'key' });
    expect(await restored.voiceReference!.audio.text()).toBe('original');
    delete loaded.cast[0]!.voiceReference;
    await saveAudioWorkspace({ ...drama, expectedRevision: 2, selected: 1, sessions });
    expect(fs.files.size).toBe(1);
  });

  it('retains a shared take until its last owner is removed and refuses incomplete audio', async () => {
    using fs = storage();
    const original = script();
    const copy = { ...original, id: 8 };
    await saveAudioWorkspace({ ...narration, expectedRevision: 0, selected: 8, sessions: [original, copy] });
    expect(fs.files.size).toBe(2);
    await saveAudioWorkspace({ ...narration, expectedRevision: 1, selected: 8, sessions: [copy] });
    expect((await loadAudioWorkspace(narration)).sessions).toHaveLength(1);
    const path = [...fs.files.keys()].find(name => name.endsWith('.bin'))!;
    fs.files.set(path, new Uint8Array());
    await expect(loadAudioWorkspace(narration)).rejects.toThrow('Incomplete');
  });

  it('serializes competing editors and rejects a stale deletion', async () => {
    using fs = storage();
    const edit = saveAudioWorkspace({ ...narration, expectedRevision: 0, selected: 7, sessions: [script()] });
    const removal = saveAudioWorkspace({ ...narration, expectedRevision: 0, selected: 0, sessions: [] });
    await expect(edit).resolves.toBe(1);
    await expect(removal).rejects.toBeInstanceOf(AudioWorkspaceConflictError);
    expect((await loadAudioWorkspace(narration)).sessions).toHaveLength(1);
    expect(fs.files.size).toBe(2);
  });

  it('rolls back new takes if the index cannot be published', async () => {
    using fs = storage();
    const save = ({ revision }: { revision: number }) => saveAudioWorkspace({
      ...narration,
      expectedRevision: revision,
      selected: 7,
      sessions: [script()],
    });
    const failIndex = () => fs.beforeClose({ hook: async () => fs.failClose({ error: new Error('No space') }) });
    failIndex();
    await expect(save({ revision: 0 })).rejects.toThrow('No space');
    expect(fs.files.size).toBe(0);
    await save({ revision: 0 });
    const previous = new Map(fs.files);
    failIndex();
    await expect(save({ revision: 1 })).rejects.toThrow('No space');
    expect(fs.files).toEqual(previous);
    expect((await loadAudioWorkspace(narration)).revision).toBe(1);
  });

  it('retries cleanup without reverting a committed deletion or touching unknown files', async () => {
    using fs = storage();
    await saveAudioWorkspace({ ...narration, expectedRevision: 0, selected: 7, sessions: [script()] });
    fs.setText({ path: narrationPath + 'unknown.bin', text: 'keep' });
    fs.failRemove({ error: new Error('Locked') });
    await expect(saveAudioWorkspace({ ...narration, expectedRevision: 1, selected: 0, sessions: [] })).resolves.toBe(2);
    expect(fs.files.size).toBe(3);
    await saveAudioWorkspace({ ...narration, expectedRevision: 2, selected: 0, sessions: [] });
    expect([...fs.files.keys()]).toEqual([indexPath, narrationPath + 'unknown.bin']);
  });

  it('rejects invalid session identities and corrupt take references before overwriting anything', async () => {
    using fs = storage();
    await expect(saveAudioWorkspace({ ...narration, expectedRevision: 0, selected: 3, sessions: [script()] })).rejects.toThrow('index');
    await expect(saveAudioWorkspace({ ...narration, expectedRevision: 0, selected: 7, sessions: [script(), script()] })).rejects.toThrow('duplicate');
    expect(fs.files.size).toBe(0);
    await saveAudioWorkspace({ ...narration, expectedRevision: 0, selected: 7, sessions: [script()] });
    const text = fs.text({ path: indexPath }).replace(/take-[\w-]+\.bin/, '../other.bin');
    fs.setText({ path: indexPath, text });
    await expect(loadAudioWorkspace(narration)).rejects.toThrow('reference');
    await expect(saveAudioWorkspace({ ...narration, expectedRevision: 1, selected: 0, sessions: [] })).rejects.toThrow('reference');
    expect(fs.text({ path: indexPath })).toBe(text);
  });

  it.each(['memory', 'local'] as const)('never writes to OPFS for the %s provider', async storageType => {
    using fs = storage();
    await expect(loadAudioWorkspace({ kind: 'narration', storageType })).rejects.toThrow('OPFS');
    await expect(saveAudioWorkspace({ kind: 'drama', storageType, expectedRevision: 0, selected: 0, sessions: [] })).rejects.toThrow('OPFS');
    expect(fs.files.size).toBe(0);
  });
});
