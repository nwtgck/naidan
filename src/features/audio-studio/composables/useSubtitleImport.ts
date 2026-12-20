import { computed, onScopeDispose, ref, shallowRef, watch, type Ref } from 'vue';
import { lazyStrings } from '@/strings';
import { readSubtitles, SubtitleSyntaxError, type SubtitleCue, type SubtitleTrack } from '@/features/audio-studio/subtitle-codec';

type ImportedSubtitles = { fileName: string, track: SubtitleTrack };

export function useSubtitleImport({ project, apply }: {
  project: Readonly<Ref<{ captions: readonly SubtitleCue[] }>>,
  apply: ({ fileName, track }: { fileName: string, track: SubtitleTrack }) => void,
}) {
  const input = ref<HTMLInputElement>();
  const pending = shallowRef<ImportedSubtitles>();
  const failure = shallowRef<unknown>();
  const message = computed(() => {
    const error = failure.value;
    if (error instanceof SubtitleSyntaxError) {
      return lazyStrings.SubtitleEditor__invalid_subtitles_at_line({ line: error.line });
    }
    if (error instanceof RangeError) {
      return lazyStrings.SubtitleEditor__subtitle_file_too_large();
    }
    return error ? lazyStrings.SubtitleEditor__could_not_open_subtitles() : undefined;
  });

  // File reads may finish out of order or after switching sidebar sessions.
  let revision = 0;
  function cancel() {
    revision++;
    pending.value = undefined;
    failure.value = undefined;
  }
  watch(project, cancel, { flush: 'sync' });
  onScopeDispose(cancel);

  function replace() {
    if (pending.value) {
      apply(pending.value);
      cancel();
    }
  }

  async function open({ file }: { file: File | undefined }) {
    if (!file) {
      return;
    }
    cancel();
    const request = revision;
    try {
      const track = await readSubtitles({ file });
      if (request === revision) {
        pending.value = { fileName: file.name, track };
        if (!project.value.captions.length) {
          replace();
        }
      }
    } catch (error) {
      if (request === revision) {
        failure.value = error;
      }
    }
  }

  function choose() {
    if (input.value) {
      void open({ file: input.value.files?.[0] });
      input.value.value = '';
    }
  }

  return {
    input,
    pending,
    message,
    open,
    choose,
    replace,
    cancel,
    ...((__BUILD_MODE_IS_TEST__ && { TEST_ONLY: {} }) || {}),
  };
}

export const TEST_ONLY = {
};
