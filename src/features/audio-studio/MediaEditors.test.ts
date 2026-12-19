import { enableAutoUnmount, flushPromises, mount } from '@vue/test-utils';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { ref } from 'vue';
import type { AudioInference } from '@/01-models/audio-inference';
import { ensureAllStringsForTest } from '@/strings/utils.test-support';
import RecordingEnhancement from './RecordingEnhancement.vue';
import SubtitleEditor from './SubtitleEditor.vue';
import ExportOptions from './ExportOptions.vue';
import { mediaNavigation } from './navigation';
import { readSubtitles } from './subtitle-codec';

const fixture = vi.hoisted(() => ({
  enhance: vi.fn<AudioInference['enhanceAudio']>(),
  transcribe: vi.fn<AudioInference['transcribeSpeech']>(),
  install: vi.fn(async () => {}),
  revoke: vi.fn(),
  download: vi.fn<typeof import('@/utils/stream-download').downloadBlob>(),
}));
vi.mock('@/utils/stream-download', () => ({ downloadBlob: fixture.download }));
vi.mock('./local-inference', () => ({ localAudioInference: { enhanceAudio: fixture.enhance } }));
vi.mock('@/features/audio-studio/local-speech', () => ({
  withLocalRecognition: ({ run }: Parameters<typeof import('@/features/audio-studio/local-speech').withLocalRecognition>[0]) => run({ transcribeSpeech: fixture.transcribe }),
}));
vi.mock('@/composables/useSettings', () => ({ useSettings: () => ({ settings: ref({}) }) }));
vi.mock('@/storage/service/audio-generation', () => ({}));
vi.mock('@/features/naidan-rpc-integration/runtime/feature', () => ({}));
vi.mock('./StudioModelSelector.vue', () => ({ default: { render: () => undefined } }));
vi.mock('./models', () => ({
  defaultModel: ({ name }: { name: string }) => name,
  modelFor: ({ modelId }: { modelId: string }) => ({ name: modelId }),
  studioDownloadRequest: () => ({}),
  ensureStudioModel: fixture.install,
}));
vi.mock('./audio-io', () => ({
  decodeAudio: async () => ({ sampleRate: 16000, samples: new Float32Array(4 * 16000).fill(.25) }),
  encodeWav: () => new Blob(['samples'], { type: 'audio/wav' }),
}));

const global = { stubs: { AudioTarget: true, StudioPlayer: { inheritAttrs: false, template: '<div class="playback"><slot /></div>' }, StudioWaveform: true } };
enableAutoUnmount(afterEach);

beforeEach(async () => {
  await ensureAllStringsForTest({ locale: 'en' });
  vi.clearAllMocks();
  vi.stubGlobal('URL', class extends URL {
    static override createObjectURL = vi.fn(() => 'blob:media');
    static override revokeObjectURL = fixture.revoke;
  });
});

afterEach(() => vi.unstubAllGlobals());

it('starts empty and exports a restored track without using the original file as the result', async () => {
  const view = mount(RecordingEnhancement, { global });
  expect(view.find('[data-testid="studio-start"]:disabled').exists()).toBe(true);
  expect(view.find('.playback').exists()).toBe(false);
  await view.get('.source').trigger('drop', { dataTransfer: { files: [new File(['recording'], 'source.wav')] } });
  await flushPromises();
  expect(fixture.install).not.toHaveBeenCalled();
  fixture.enhance.mockImplementationOnce(async ({ input }) => ({ ...input.audio, reason: 'complete' }));
  await view.get('[data-testid="studio-start"]').trigger('click');
  await flushPromises();
  expect(fixture.install).toHaveBeenCalledOnce();
  expect(fixture.enhance).toHaveBeenCalledOnce();
  expect(view.text()).toContain('source.wav');
  expect(view.findAll('studio-waveform-stub')).toHaveLength(2);
  await view.get('.playback .ms-button').trigger('click');
  const result = view.getComponent(ExportOptions).props('audio');
  expect(result).toBeInstanceOf(Blob);
  expect(result?.type).toBe('audio/wav');
});

it('uses the video for playback and preserves hand-edited subtitles across cancellation and model failure', async () => {
  const view = mount(SubtitleEditor, { global });
  expect(view.find('video').exists()).toBe(false);
  const file = new File(['movie'], 'source.webm', { type: 'video/webm' });
  const input = view.get<HTMLInputElement>('input[type=file]');
  Object.defineProperty(input.element, 'files', { value: [file] });
  await input.trigger('change');
  await flushPromises();
  const video = view.get<HTMLVideoElement>('video');
  expect(video.element.muted).toBe(false);
  Object.defineProperty(video.element, 'duration', { value: 4 });
  await video.trigger('loadedmetadata');
  const generate = async () => {
    await view.get('[data-testid="studio-start"]').trigger('click');
    await flushPromises();
  };
  fixture.transcribe.mockImplementationOnce(async ({ onEvent }) => {
    onEvent({ event: { type: 'textDelta', text: 'Recognized text' } });
    onEvent({ event: { type: 'completed', reason: 'complete', languages: ['en'] } });
  });
  await generate();
  expect(fixture.transcribe).toHaveBeenCalledOnce();
  const field = view.get<HTMLTextAreaElement>('textarea');
  expect(field.element.value).toBe('Recognized text');
  await field.setValue('Edited text');
  const delayed = Promise.withResolvers<void>();
  fixture.transcribe.mockImplementationOnce(async ({ onEvent }) => {
    await delayed.promise;
    onEvent({ event: { type: 'textDelta', text: 'Cancelled content' } });
    onEvent({ event: { type: 'completed', reason: 'complete', languages: ['en'] } });
  });
  await generate();
  await view.get('[data-testid="studio-cancel"]').trigger('click');
  delayed.resolve();
  await flushPromises();
  expect(field.element.value).toBe('Edited text');
  fixture.transcribe.mockRejectedValueOnce(new Error('Model unavailable'));
  await generate();
  expect(view.get('[role=alert]').text()).toContain('Model unavailable');
  await view.get('.studio-bar .ms-button').trigger('click');
  expect(view.getComponent(ExportOptions).props('captions')).toEqual([{ id: 1, from: 0, to: 4, text: 'Edited text' }]);
  view.unmount();
  expect(fixture.revoke).toHaveBeenCalledWith('blob:media');
});

async function mountSubtitleEditor() {
  const view = mount(SubtitleEditor, { global });
  mediaNavigation.value!.create();
  await flushPromises();
  return view;
}

function existingSubtitles() {
  return new File([`\
WEBVTT

00:01.500 --> 00:02.500
Hello &amp; goodbye`], 'episode.en.vtt');
}

it('edits and reopens a standalone subtitle file with its original name and format without running inference', async () => {
  const view = await mountSubtitleEditor();
  const input = view.get<HTMLInputElement>('[data-testid="subtitle-file"]');
  Object.defineProperty(input.element, 'files', { value: [existingSubtitles()] });
  await input.trigger('change');
  await flushPromises();
  const text = view.get<HTMLTextAreaElement>('[data-testid="subtitle-text"]');
  expect(text.element.value).toBe('Hello & goodbye');
  await text.setValue('編集 & <test>');
  await view.get('[data-testid="subtitle-end"]').setValue('8.556');
  await view.get('[data-testid="subtitle-start"]').setValue('5.123');
  await view.get('[data-testid="subtitle-add"]').trigger('click');
  await view.get('[data-testid="subtitle-text"]').setValue('Second');
  await view.get('[data-testid="subtitle-save"]').trigger('click');
  await view.get('[data-testid="studio-export"]').trigger('click');
  const [{ filename, blob }] = fixture.download.mock.calls[0]!;
  expect(filename).toBe('episode.en.vtt');
  const result = await readSubtitles({ file: new File([blob], filename) });
  expect(result.captions).toEqual([
    { from: 5.123, to: 8.556, text: '編集 & <test>' },
    { from: 8.556, to: 11.556, text: 'Second' },
  ]);
  await view.get('[data-testid="studio-format-srt"]').trigger('click');
  await view.get('[data-testid="studio-export"]').trigger('click');
  const [converted] = fixture.download.mock.calls[1]!;
  expect(converted.filename).toBe('episode.en.srt');
  expect((await readSubtitles({ file: new File([converted.blob], converted.filename) })).captions).toEqual(result.captions);
  expect(fixture.install).not.toHaveBeenCalled();
  expect(fixture.transcribe).not.toHaveBeenCalled();
});

it('pairs subtitles with audio in either order without trimming text or timing to a shorter preview', async () => {
  const view = await mountSubtitleEditor();
  const drop = async ({ file }: { file: File }) => {
    await view.get('.source').trigger('drop', { dataTransfer: { files: [file] } });
    await flushPromises();
  };
  expect(view.get('.source input').attributes('accept')).toContain('audio/*');
  await drop({ file: existingSubtitles() });
  await view.get('[data-testid="subtitle-text"]').setValue('edited');
  await drop({ file: new File(['audio'], 'podcast.wav', { type: 'audio/wav' }) });
  const audio = view.get<HTMLAudioElement>('audio');
  Object.defineProperty(audio.element, 'duration', { value: 2 });
  await audio.trigger('loadedmetadata');
  expect(view.find('video').exists()).toBe(false);
  expect(view.get<HTMLTextAreaElement>('[data-testid="subtitle-text"]').element.value).toBe('edited');
  await view.get('.timeline button').trigger('click');
  expect(view.get('.audio-preview').text()).toBe('edited');
  expect(view.get<HTMLInputElement>('[data-testid="subtitle-end"]').element.value).toBe('2.5');
  const replacement = new File([`\
1
00:00:00,500 --> 00:00:01,501
Updated`], 'edited.srt');
  const panel = view.get('[data-testid="subtitle-panel"]');
  await panel.trigger('drop', { dataTransfer: { files: [replacement] } });
  await flushPromises();
  await view.get('[data-testid="subtitle-cancel"]').trigger('click');
  expect(view.get<HTMLTextAreaElement>('textarea').element.value).toBe('edited');
  await panel.trigger('drop', { dataTransfer: { files: [replacement] } });
  await flushPromises();
  await view.get('[data-testid="subtitle-replace"]').trigger('click');
  expect(view.get<HTMLTextAreaElement>('textarea').element.value).toBe('Updated');
  expect(view.get('audio').element).toBe(audio.element);
  expect(fixture.transcribe).not.toHaveBeenCalled();
});

it('generates from an audio file and keeps the result after an invalid import', async () => {
  const view = await mountSubtitleEditor();
  await view.get('.source').trigger('drop', { dataTransfer: { files: [new File(['audio'], 'speech.wav')] } });
  await flushPromises();
  const audio = view.get<HTMLAudioElement>('audio');
  Object.defineProperty(audio.element, 'duration', { value: 4 });
  await audio.trigger('loadedmetadata');
  fixture.transcribe.mockImplementationOnce(async ({ onEvent }) => {
    onEvent({ event: { type: 'textDelta', text: 'Recognized' } });
    onEvent({ event: { type: 'completed', reason: 'complete', languages: ['en'] } });
  });
  await view.get('[data-testid="studio-start"]').trigger('click');
  await flushPromises();
  expect(fixture.transcribe).toHaveBeenCalledOnce();
  const broken = new File([['1', '00:00:00,000 --> 00:00:01,000', 'Before', '', '2', 'broken', 'After'].join('\n')], 'bad.srt');
  await view.get('[data-testid="subtitle-panel"]').trigger('drop', { dataTransfer: { files: [broken] } });
  await flushPromises();
  expect(view.get('[role=alert]').text()).toContain('line 6');
  expect(view.get<HTMLTextAreaElement>('textarea').element.value).toBe('Recognized');
  expect(view.find('[data-testid="subtitle-replace"]').exists()).toBe(false);
});

it('ignores late subtitle reads after switching sessions', async () => {
  const view = await mountSubtitleEditor();
  const pending = Promise.withResolvers<ArrayBuffer>();
  const file = existingSubtitles();
  vi.spyOn(file, 'arrayBuffer').mockReturnValueOnce(pending.promise);
  await view.get('[data-testid="subtitle-panel"]').trigger('drop', { dataTransfer: { files: [file] } });
  mediaNavigation.value!.create();
  pending.resolve(await existingSubtitles().arrayBuffer());
  await flushPromises();
  expect(view.find('textarea').exists()).toBe(false);
});
