import { mount, flushPromises } from '@vue/test-utils';
import { nextTick } from 'vue';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { ensureAllStringsForTest } from '@/strings/utils.test-support';
import { downloadBlob } from '@/utils/stream-download';
import StudioPlayer from './StudioPlayer.vue';
import ExportOptions from './ExportOptions.vue';

vi.mock('@/utils/stream-download', () => ({ downloadBlob: vi.fn() }));
vi.mock('@/composables/useSettings', () => ({}));
vi.mock('@/storage/service/audio-generation', () => ({}));

beforeEach(async () => {
  await ensureAllStringsForTest({ locale: 'en' });
  vi.spyOn(HTMLMediaElement.prototype, 'pause').mockImplementation(() => undefined);
  vi.spyOn(HTMLMediaElement.prototype, 'load').mockImplementation(() => undefined);
  vi.spyOn(HTMLMediaElement.prototype, 'play').mockResolvedValue(undefined);
});

afterEach(() => {
  vi.clearAllMocks();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

describe('studio playback', () => {
  it('keeps playback and seeking disabled with no media and no synthetic peaks', () => {
    const wrapper = mount(StudioPlayer, { props: { duration: 0 } });
    using _cleanup = {
      [Symbol.dispose]() {
        wrapper.unmount();
      },
    };
    expect(wrapper.get('[data-testid="studio-play"]').attributes('disabled')).toBeDefined();
    expect(wrapper.get('[data-testid="studio-position"]').attributes('disabled')).toBeDefined();
    expect(wrapper.findAll('.ms-wave rect')).toHaveLength(0);
  });

  it('tracks the video timeline, displays actual sample peaks, and seeks and replays the video directly', async () => {
    const media = document.createElement('video');
    const wrapper = mount(StudioPlayer, { props: { duration: 10, media, samples: Float32Array.of(0, -.5, 1) } });
    using _cleanup = {
      [Symbol.dispose]() {
        wrapper.unmount();
      },
    };
    expect(wrapper.findAll('.ms-wave rect').map(bar => bar.attributes('height'))).toEqual(['2', '53', '106']);
    await wrapper.get('[data-testid="studio-play"]').trigger('click');
    expect(media.play).toHaveBeenCalledOnce();
    media.currentTime = 8;
    media.dispatchEvent(new Event('timeupdate'));
    await nextTick();
    expect(wrapper.emitted('update:modelValue')?.at(-1)).toEqual([8]);
    await wrapper.get('[data-testid="studio-forward"]').trigger('click');
    expect(media.currentTime).toBe(10);
    await wrapper.get('[data-testid="studio-back"]').trigger('click');
    expect(media.currentTime).toBe(5);
    await wrapper.get('[data-testid="studio-position"]').setValue('3');
    expect(media.currentTime).toBe(3);
    media.currentTime = 10;
    media.dispatchEvent(new Event('ended'));
    await nextTick();
    expect(wrapper.emitted('update:playing')?.at(-1)).toEqual([false]);
    await wrapper.get('[data-testid="studio-play"]').trigger('click');
    expect(media.currentTime).toBe(0);
  });

  it('releases owned sources on replacement and unmount, ignoring a late play rejection', async () => {
    const revoke = vi.fn();
    const create = vi.fn().mockReturnValueOnce('blob:first').mockReturnValueOnce('blob:second');
    vi.stubGlobal('URL', class extends URL {
      static override createObjectURL = create;
      static override revokeObjectURL = revoke;
    });
    let rejectFirst: ((reason: Error) => void) | undefined;
    vi.mocked(HTMLMediaElement.prototype.play).mockImplementationOnce(() => new Promise<void>((_, reject) => {
      rejectFirst = reject;
    }));
    const audio = new Blob(['first']);
    const wrapper = mount(StudioPlayer, { props: { duration: 1, playing: true, hideWave: true, audio } });
    expect(create).toHaveBeenCalledWith(audio);
    await wrapper.setProps({ audio: new Blob(['second']) });
    expect(revoke).toHaveBeenCalledWith('blob:first');
    rejectFirst?.(new Error('Old audio was replaced'));
    await flushPromises();
    expect(wrapper.find('[role="alert"]').exists()).toBe(false);
    expect(HTMLMediaElement.prototype.play).toHaveBeenCalledTimes(2);
    wrapper.unmount();
    expect(revoke).toHaveBeenCalledWith('blob:second');
    expect(HTMLMediaElement.prototype.load).toHaveBeenCalledTimes(2);
  });

  it('reports playback errors and clears the playing state', async () => {
    const media = document.createElement('video');
    vi.mocked(media.play).mockRejectedValueOnce(new Error('Playback blocked'));
    const wrapper = mount(StudioPlayer, { props: { duration: 10, media } });
    using _cleanup = {
      [Symbol.dispose]() {
        wrapper.unmount();
      },
    };
    await wrapper.get('[data-testid="studio-play"]').trigger('click');
    await flushPromises();
    expect(wrapper.get('[role="alert"]').text()).toBeTruthy();
    expect(wrapper.emitted('update:playing')?.at(-1)).toEqual([false]);
  });
});

describe('studio downloads', () => {
  it('downloads the original WAVE blob with the edited name and no duplicate extension', async () => {
    const wrapper = mount(ExportOptions, { props: { name: 'Draft' } });
    using _cleanup = {
      [Symbol.dispose]() {
        wrapper.unmount();
      },
    };
    expect(wrapper.get('[data-testid="studio-export"]').attributes('disabled')).toBeDefined();
    const audio = new Blob(['take'], { type: 'audio/wav' });
    await wrapper.setProps({ audio });
    await wrapper.get('[data-testid="studio-filename"]').setValue('Take 1.wav');
    await wrapper.get('[data-testid="studio-export"]').trigger('click');
    expect(downloadBlob).toHaveBeenCalledWith({ blob: audio, filename: 'Take 1.wav' });
  });

  it('displays timing errors and allows text export independently', async () => {
    const captions = [{ from: 4, to: 3, text: 'First' }];
    const wrapper = mount(ExportOptions, { props: { name: 'Test', captions, subtitles: true } });
    using _cleanup = {
      [Symbol.dispose]() {
        wrapper.unmount();
      },
    };
    await wrapper.get('[data-testid="studio-export"]').trigger('click');
    expect(wrapper.get('[role="alert"]').text()).toBeTruthy();
    expect(downloadBlob).not.toHaveBeenCalled();
    await wrapper.get('[data-testid="studio-format-txt"]').trigger('click');
    await wrapper.get('[data-testid="studio-export"]').trigger('click');
    expect(downloadBlob).toHaveBeenCalledWith({ filename: 'Test.txt', blob: expect.any(Blob) });
    expect(wrapper.find('[role="alert"]').exists()).toBe(false);
  });
});
