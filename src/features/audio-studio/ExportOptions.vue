<script setup lang="ts">
import { computed, ref, watch } from 'vue';
import { DownloadIcon } from 'lucide-vue-next';
import { lazyStrings } from '@/strings';
import { downloadBlob } from '@/utils/stream-download';
import { exportSubtitles, type SubtitleCue, type SubtitleFormat, type TimedSubtitleFormat } from './subtitle-codec';

const props = defineProps<{
  name: string,
  audio?: Blob,
  subtitles?: boolean,
  initialFormat?: TimedSubtitleFormat,
  captions?: readonly SubtitleCue[],
}>();
const formats = computed(() => [
  { value: 'srt', label: 'SRT' },
  { value: 'vtt', label: 'WebVTT' },
  { value: 'txt', label: lazyStrings.ExportOptions__plain_text() },
] as const);
const format = ref<SubtitleFormat>(props.initialFormat ?? 'srt');
const fileName = ref(props.name);
const extension = computed(() => props.subtitles ? format.value : 'wav');
const canExport = computed(() => Boolean(fileName.value.trim() && (props.subtitles ? props.captions?.some(cue => cue.text.trim()) : props.audio?.size)));
const failure = ref<'timing' | 'file'>();
watch(() => props.name, name => {
  fileName.value = name;
});
watch([fileName, extension, () => props.audio, () => props.captions], () => {
  failure.value = undefined;
});

function save() {
  if (!canExport.value) {
    return;
  }
  failure.value = undefined;
  const suffix = '.' + extension.value;
  const base = fileName.value.trim();
  const filename = base.toLowerCase().endsWith(suffix) ? base : base + suffix;
  try {
    const blob = props.subtitles ? exportSubtitles({ captions: props.captions ?? [], format: format.value }) : props.audio;
    if (blob) {
      downloadBlob({ blob, filename });
    }
  } catch (reason) {
    failure.value = props.subtitles && reason instanceof RangeError ? 'timing' : 'file';
  }
}

defineExpose({ ...((__BUILD_MODE_IS_TEST__ && { TEST_ONLY: {} }) || {}) });
</script>

<template>
  <div class="ms-stack ms-inset ms-enter">
    <label class="ms-field">{{ lazyStrings.ExportOptions__file_name() }}
      <span class="ms-row"><input v-model="fileName" data-testid="studio-filename" type="text" /><small>.{{ extension }}</small></span>
    </label>
    <div class="ms-between ms-wrap">
      <div v-if="subtitles" class="ms-tabs ms-wrap">
        <button v-for="item in formats" :key="item.value" type="button" :data-testid="'studio-format-' + item.value"
                :aria-pressed="format === item.value" @click="format = item.value">{{ item.label }}</button>
      </div>
      <span v-else class="ms-times">WAV</span>
      <button class="ms-button" data-testid="studio-export" type="button" :disabled="!canExport" @click="save">
        <DownloadIcon :size="15" />{{ lazyStrings.ExportOptions__export() }}
      </button>
    </div>
    <p v-if="failure" role="alert">
      {{ failure === 'timing' ? lazyStrings.ExportOptions__check_subtitle_times() : lazyStrings.ExportOptions__could_not_export_file() }}
    </p>
  </div>
</template>
