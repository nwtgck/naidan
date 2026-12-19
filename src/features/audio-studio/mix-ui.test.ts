import { Blob as NodeBlob } from 'node:buffer';
import { enableAutoUnmount, flushPromises, mount } from '@vue/test-utils';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { ref } from 'vue';
import type { AudioInference } from '@/01-models/audio-inference';
import { ensureAllStringsForTest } from '@/strings/utils.test-support';
import AudioDrama from './AudioDrama.vue';
import ExportOptions from './ExportOptions.vue';
import StudioPlayer from './StudioPlayer.vue';
import { decodeAudio } from './audio-io';

const fixture = vi.hoisted(() => ({
  synthesize: vi.fn<AudioInference['synthesizeSpeech']>(),
  install: vi.fn(async () => {}),
}));
vi.mock('./local-inference', () => ({ localAudioInference: { synthesizeSpeech: fixture.synthesize } }));
vi.mock('@/composables/useSettings', () => ({ useSettings: () => ({ settings: ref({ storageType: 'memory' }), initialized: ref(true) }) }));
vi.mock('@/storage/service/audio-generation', () => ({}));
vi.mock('@/features/naidan-rpc-integration/runtime/feature', () => ({}));
vi.mock('./StudioModelSelector.vue', () => ({ default: { render: () => undefined } }));
vi.mock('./inventory', () => ({}));
vi.mock('./models', () => ({
  defaultModel: ({ name }: { name: string }) => name,
  localModels: new Set(),
  modelFor: ({ modelId }: { modelId: string }) => ({ speech: modelId === 'Drama 3' ? 'drama3' : 'qwen-instruct' }),
  studioDownloadRequest: () => ({}),
  ensureStudioModel: fixture.install,
}));

const global = { stubs: { StudioPlayer: true, AudioTarget: true, DramaScriptDialog: true } };
enableAutoUnmount(afterEach);

beforeEach(async () => {
  await ensureAllStringsForTest({ locale: 'en' });
  vi.clearAllMocks();
  vi.stubGlobal('Blob', NodeBlob);
  fixture.synthesize.mockImplementation(async ({ input }) => ({
    reason: 'complete',
    sampleRate: 8000,
    samples: new Float32Array(8000).fill(input.text === 'First' ? 0.25 : -0.5),
  }));
});

afterEach(() => vi.unstubAllGlobals());

it('exports the actual line mix and updates order and pauses without running synthesis again', async () => {
  const ui = mount(AudioDrama, { global });
  expect(ui.get('[data-testid="drama-export"]').attributes('disabled')).toBeDefined();
  expect(ui.get('[data-testid="studio-start"]').attributes('disabled')).toBeDefined();
  const first = ui.get('[data-testid="drama-line-1"]');
  await first.get('[data-testid="speech-source"]').setValue('First');
  await ui.get('[data-testid="drama-add-line"]').trigger('click');
  const second = ui.get('[data-testid="drama-line-2"]');
  await second.get('[data-testid="speech-source"]').setValue('Second');
  expect(fixture.install).not.toHaveBeenCalled();
  await ui.get('[data-testid="studio-start"]').trigger('click');
  await vi.waitFor(() => expect(ui.getComponent(StudioPlayer).props('duration')).toBe(2.6));
  expect(fixture.synthesize).toHaveBeenCalledTimes(2);
  await second.get('[data-testid="drama-move-up"]').trigger('click');
  await ui.get('[data-testid="drama-pause"]').setValue('1.2');
  await vi.waitFor(() => expect(ui.getComponent(StudioPlayer).props('duration')).toBe(3.2));
  await ui.get('[data-testid="drama-export"]').trigger('click');
  const file = ui.getComponent(ExportOptions).props('audio')!;
  expect(file).toBe(ui.getComponent(StudioPlayer).props('audio'));
  const audio = await decodeAudio({ file, signal: new AbortController().signal });
  expect(audio.samples[0]).toBe(-0.5);
  expect(audio.samples[8000]).toBe(0);
  expect(audio.samples.at(-1)).toBe(0.25);
  expect(fixture.synthesize).toHaveBeenCalledTimes(2);
  await second.get('[data-testid="drama-preview"]').trigger('click');
  expect(ui.findAllComponents(StudioPlayer)).toHaveLength(2);
  await first.get('[data-testid="drama-generate-line"]').trigger('click');
  await vi.waitFor(() => expect(fixture.synthesize).toHaveBeenCalledTimes(3));
  expect(fixture.synthesize.mock.calls[2]![0].input.text).toBe('First');
});

it('switches between a single Drama 3 recording and separate line takes without mixing their timelines', async () => {
  const ui = mount(AudioDrama, { global });
  await ui.get('[data-testid="speech-source"]').setValue('First');
  await ui.get('[data-testid="drama-scene"]').trigger('click');
  expect(ui.find('[data-testid="drama-generate-line"]').exists()).toBe(false);
  await ui.get('[data-testid="studio-start"]').trigger('click');
  await vi.waitFor(() => expect(ui.getComponent(StudioPlayer).props('duration')).toBe(1));
  expect(fixture.synthesize.mock.calls[0]![0].input.text).toBe('<|speaker:0|>First');
  await ui.get('[data-testid="drama-lines"]').trigger('click');
  expect(ui.findComponent(StudioPlayer).exists()).toBe(false);
  await ui.get('[data-testid="drama-scene"]').trigger('click');
  await flushPromises();
  expect(ui.getComponent(StudioPlayer).props('duration')).toBe(1);
  expect(fixture.synthesize).toHaveBeenCalledOnce();
});

it('keeps the current mix during typing and excludes cleared lines when regenerating and exporting', async () => {
  const ui = mount(AudioDrama, { global });
  const first = ui.get('[data-testid="drama-line-1"] [data-testid="speech-source"]');
  await first.setValue('First');
  await ui.get('[data-testid="drama-add-line"]').trigger('click');
  await ui.get('[data-testid="drama-line-2"] [data-testid="speech-source"]').setValue('Second');
  await ui.get('[data-testid="studio-start"]').trigger('click');
  await vi.waitFor(() => expect(ui.getComponent(StudioPlayer).props('duration')).toBe(2.6));
  await ui.get('[data-testid="drama-export"]').trigger('click');
  const initial = ui.getComponent(ExportOptions).props('audio')!;
  await first.setValue('First edited');
  expect(ui.getComponent(ExportOptions).props('audio')).toBe(initial);
  expect(ui.get('[data-testid="drama-export"]').attributes('disabled')).toBeUndefined();

  await first.setValue('   ');
  await ui.get('[data-testid="studio-start"]').trigger('click');
  await vi.waitFor(() => expect(ui.getComponent(StudioPlayer).props('duration')).toBe(1));
  expect(fixture.synthesize.mock.calls.map(([{ input }]) => input.text)).toEqual(['First', 'Second', 'Second']);
  const file = ui.getComponent(ExportOptions).props('audio')!;
  const { samples } = await decodeAudio({ file, signal: new AbortController().signal });
  expect(samples).toHaveLength(8000);
  expect(samples.every(sample => sample === -0.5)).toBe(true);
});
