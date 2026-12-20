import { enableAutoUnmount, flushPromises, mount } from '@vue/test-utils';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import type { AudioInference, AudioOutput } from '@/01-models/audio-inference';
import { ensureAllStringsForTest } from '@/strings/utils.test-support';
import Narration from './Narration.vue';
import StudioPlayer from './StudioPlayer.vue';

const fixture = vi.hoisted(() => ({
  generate: vi.fn<AudioInference['synthesizeSpeech']>(),
  install: vi.fn(async () => {}),
  save: vi.fn(),
}));
vi.mock('@/composables/useSettings', () => ({
  useSettings: () => ({ initialized: { value: true }, settings: { value: { storageType: 'memory' } } }),
}));
vi.mock('@/storage/service/audio-generation', () => ({}));
vi.mock('@/utils/stream-download', () => ({ downloadBlob: fixture.save }));
vi.mock('./audio-target', () => ({
  useAudioTarget: () => ({
    ready: { value: true },
    remote: { value: false },
    remoteModelIds: { value: undefined },
    inference: () => ({ synthesizeSpeech: fixture.generate }),
  }),
}));
vi.mock('./inventory', () => ({ inspectStoredSynthesisModel: vi.fn() }));
vi.mock('./models', () => ({
  localModels: new Map(),
  studioDownloadRequest: () => undefined,
  defaultModel: ({ name }: { name: string }) => name,
  modelFor: ({ modelId }: { modelId: string }) => ({ name: modelId, speech: modelId.includes('Irodori') ? 'irodori-v5-mf' : 'qwen' }),
  ensureStudioModel: fixture.install,
}));
vi.mock('./StudioModelSelector.vue', () => ({ default: { render: () => undefined } }));
vi.mock('./ScriptJson.vue', () => ({ default: { render: () => undefined } }));
vi.mock('./AudioTarget.vue', () => ({ default: { render: () => undefined } }));

const global = { stubs: { RouterLink: true, StudioSelect: true } };
const complete: AudioOutput = { samples: Float32Array.of(.25, 0, -.25), sampleRate: 24000, seed: 27, reason: 'complete' };

enableAutoUnmount(afterEach);

beforeEach(async () => {
  await ensureAllStringsForTest({ locale: 'en' });
  vi.clearAllMocks();
  vi.stubGlobal('URL', class extends URL {
    static override createObjectURL = vi.fn(() => 'blob:take');
    static override revokeObjectURL = vi.fn();
  });
  vi.spyOn(HTMLMediaElement.prototype, 'play').mockResolvedValue(undefined);
  vi.spyOn(HTMLMediaElement.prototype, 'pause').mockImplementation(() => undefined);
  vi.spyOn(HTMLMediaElement.prototype, 'load').mockImplementation(() => undefined);
});

afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

it('snapshots the submitted script, plays and exports the generated take, and restores its text and seed', async () => {
  const view = mount(Narration, { global });
  expect(view.findComponent(StudioPlayer).exists()).toBe(false);
  expect(view.get('[data-testid="studio-start"]').attributes('disabled')).toBeDefined();
  const manuscript = view.get<HTMLTextAreaElement>('[data-testid="speech-source"]');
  await manuscript.setValue('Morning light');
  expect(fixture.install).not.toHaveBeenCalled();
  const pending = Promise.withResolvers<AudioOutput>();
  fixture.generate.mockReturnValueOnce(pending.promise);
  await view.get('[data-testid="studio-start"]').trigger('click');
  await flushPromises();
  expect(fixture.install).toHaveBeenCalledOnce();
  expect(fixture.generate.mock.calls[0]?.[0].input).toMatchObject({
    kind: 'synthesis',
    text: 'Morning light',
    options: { kind: 'qwen3-tts-custom-voice', voice: 'ono_anna', language: 'ja' },
  });
  await manuscript.setValue('Next draft');
  pending.resolve({ ...complete, reason: 'frame_limit' });
  await flushPromises();
  expect(view.find('[data-testid="narration-limited"]').exists()).toBe(true);
  expect(manuscript.element.value).toBe('Next draft');
  const player = view.getComponent(StudioPlayer);
  expect(player.props('duration')).toBe(3 / 24000);
  const audio = player.props('audio');
  expect(audio?.type).toBe('audio/wav');
  expect(audio?.size).toBe(50);
  await player.get('[data-testid="studio-play"]').trigger('click');
  expect(HTMLMediaElement.prototype.play).toHaveBeenCalledOnce();
  await view.get('[data-testid="narration-export"]').trigger('click');
  await view.get('[data-testid="studio-export"]').trigger('click');
  expect(fixture.save.mock.calls[0]?.[0].blob).toBe(audio);
  await view.get('[data-testid="narration-favorite"]').trigger('click');
  expect(view.get('[data-testid="narration-favorite"]').attributes('aria-pressed')).toBe('true');
  await view.get('[data-testid="narration-restore"]').trigger('click');
  expect(manuscript.element.value).toBe('Morning light');
  expect(view.get<HTMLInputElement>('[data-testid="narration-seed"]').element.value).toBe('27');
});

it('requires a fresh reference selection when restoring a take made with a voice GGUF', async () => {
  const view = mount(Narration, { global });
  await view.get('[data-testid="speech-source"]').setValue('With a reference');
  const file = new File(['GGUF'], 'voice.gguf');
  Object.defineProperty(file, 'arrayBuffer', { value: async () => new Uint8Array([71, 71, 85, 70]).buffer });
  const input = view.get<HTMLInputElement>('[data-testid="narration-reference"]');
  Object.defineProperty(input.element, 'files', { value: [file] });
  await input.trigger('change');
  fixture.generate.mockResolvedValueOnce(complete);
  await view.get('[data-testid="studio-start"]').trigger('click');
  await flushPromises();
  expect(fixture.generate.mock.calls[0]?.[0].input).toMatchObject({
    options: { kind: 'irodori-tts' },
    voiceFile: new Uint8Array([71, 71, 85, 70]),
  });
  await view.get('[data-testid="narration-restore"]').trigger('click');
  expect(view.find('[data-testid="narration-reference-needed"]').exists()).toBe(true);
  expect(view.get('[data-testid="studio-start"]').attributes('disabled')).toBeDefined();
  await input.trigger('change');
  expect(view.get('[data-testid="studio-start"]').attributes('disabled')).toBeUndefined();
});

it('keeps failures, retry and stop together while the generation settings are open', async () => {
  const view = mount(Narration, { global });
  await view.get('[data-testid="speech-source"]').setValue('Try again');
  const settings = view.get('[data-testid="narration-seed"]').element.closest('details')!;
  settings.open = true;
  const controls = view.get('[data-testid="narration-generation-controls"]');
  fixture.generate.mockRejectedValueOnce(new Error('Model unavailable'));
  await controls.get('[data-testid="studio-start"]').trigger('click');
  await flushPromises();
  expect(controls.get('[role="alert"]').text()).toContain('Model unavailable');

  const pending = Promise.withResolvers<AudioOutput>();
  fixture.generate.mockReturnValueOnce(pending.promise);
  await controls.get('[data-testid="studio-start"]').trigger('click');
  await flushPromises();
  expect(controls.find('[role="alert"]').exists()).toBe(false);
  expect(settings.open).toBe(true);
  await controls.get('[data-testid="studio-cancel"]').trigger('click');
  pending.resolve(complete);
  await flushPromises();
  expect(controls.find('[data-testid="studio-start"]').exists()).toBe(true);
});

it('discards a cancelled result even when the inference target resolves later', async () => {
  const view = mount(Narration, { global });
  await view.get('[data-testid="speech-source"]').setValue('Cancel this take');
  const pending = Promise.withResolvers<AudioOutput>();
  fixture.generate.mockReturnValueOnce(pending.promise);
  await view.get('[data-testid="studio-start"]').trigger('click');
  await flushPromises();
  await view.get('[data-testid="studio-cancel"]').trigger('click');
  expect(fixture.generate.mock.calls[0]?.[0].signal.aborted).toBe(true);
  pending.resolve(complete);
  await flushPromises();
  expect(view.findComponent(StudioPlayer).exists()).toBe(false);
  expect(view.find('[data-testid="narration-take"]').exists()).toBe(false);
});
