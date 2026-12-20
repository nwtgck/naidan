<script setup lang="ts">
import { computed, ref, shallowRef, watch } from 'vue';
import { CaptionsIcon, DownloadIcon, FileTextIcon, FolderOpenIcon, PlusIcon, Trash2Icon } from 'lucide-vue-next';
import { currentLocale, lazyStrings } from '@/strings';
import type { AudioPcm } from '@/01-models/audio-inference';
import SettingsSelect from '@/components/SettingsSelect.vue';
import StudioModelSelector from './StudioModelSelector.vue';
import { defaultModel } from './models';
import StudioLayout from './StudioLayout.vue';
import MediaSource from './MediaSource.vue';
import StudioPlayer from './StudioPlayer.vue';
import StudioRunButton from './StudioRunButton.vue';
import ExportOptions from './ExportOptions.vue';
import AudioTarget from './AudioTarget.vue';
import { clock, useProjects } from './studio';
import { useMediaProcessing, type MediaModelSelection } from './composables/useMediaProcessing';
import { useSubtitleImport } from './composables/useSubtitleImport';
import { subtitleFormat, type SubtitleTrack, type TimedSubtitleFormat } from './subtitle-codec';
import { decodeAudio } from './audio-io';
import { transcribeCaptions, type Caption } from './media-processing';

type SubtitleProject = MediaModelSelection & {
  source?: File,
  imported?: { fileName: string, format: TimedSubtitleFormat, omittedFormatting: boolean },
  duration: number,
  language: string,
  captions: Caption[],
};
const title = computed(() => lazyStrings.launcher__video_and_subtitle_editing());
const { project } = useProjects<SubtitleProject>({
  path: '/video-subtitle-editing',
  title: title.value,
  blank: () => ({ duration: 0, model: defaultModel({ name: 'Qwen3-ASR 0.6B' }), language: 'auto', captions: [] }),
});
const { target, modelId, needsDownload, loading, progress, failure, run, stop } = useMediaProcessing({ project, task: 'recognition' });
const time = ref(0);
const playing = ref(false);
const exporting = ref(false);
const showText = ref(true);
const selected = ref(0);
const current = computed(() => project.value.captions.find(item => time.value >= item.from && time.value < item.to));
const editing = computed(() => project.value.captions.find(item => selected.value === item.id));
const displayed = computed(() => editing.value && !playing.value && time.value === editing.value.from ? editing.value : current.value);
const media = ref<HTMLMediaElement>();
const audioOnly = computed(() => {
  const file = project.value.source;
  return file?.type.startsWith('audio/') || (!file?.type && /\.(?:wav|mp3|flac|m4a|ogg|opus|aac)$/i.test(file?.name ?? ''));
});
const exportName = computed(() => project.value.imported?.fileName.replace(/\.[^.]+$/, '') || project.value.name);
// Keep every cue editable and exportable even when a shorter preview is attached.
const timeline = computed(() => project.value.captions.filter(cue => cue.from < project.value.duration));
const { input: subtitleInput, pending, message: importError, open, choose, replace, cancel } = useSubtitleImport({ project, apply: applySubtitles });
const preview = ref<string>();
const decoded = shallowRef<AudioPcm>();
const decodeFailed = ref(false);
const mediaFailed = ref(false);
const empty = ref(false);
const model = computed(() => target.recognitionModels.value.find(item => item.modelId === modelId.value));
const languages = computed(() => {
  const remote = model.value;
  const codes = remote ? remote.languageSelection ? remote.languages : [] :
    /parakeet|reazonspeech/i.test(modelId.value) ? [] : ['ja', 'en', 'zh', 'ko', 'de', 'fr', 'es'];
  const names = new Intl.DisplayNames([currentLocale.value], { type: 'language' });
  return [
    { value: 'auto', label: lazyStrings.SubtitleEditor__automatic() },
    ...codes.filter(code => code !== 'auto').map(value => {
      try {
        return { value, label: names.of(value) ?? value };
      } catch {
        return { value, label: value };
      }
    }),
  ];
});
const language = computed({
  get: () => languages.value.some(item => item.value === project.value.language) ? project.value.language : 'auto',
  set(value: string) {
    project.value.language = value;
  },
});
const status = computed(() => loading.value ? lazyStrings.audioStudio__loading_model() : lazyStrings.SubtitleEditor__generating_subtitles());

function reset() {
  playing.value = false;
  time.value = 0;
  selected.value = 0;
  exporting.value = false;
  empty.value = false;
}

watch(project, reset, { flush: 'sync' });
watch(() => project.value.source, async (file, _, onCleanup) => {
  decoded.value = undefined;
  preview.value = undefined;
  mediaFailed.value = false;
  decodeFailed.value = false;
  if (!file) {
    return;
  }
  const url = URL.createObjectURL(file);
  preview.value = url;
  const reader = new AbortController();
  onCleanup(() => {
    reader.abort();
    URL.revokeObjectURL(url);
  });
  // Manual editing and playback remain available even if the browser cannot
  // extract the audio track for speech recognition.
  try {
    const audio = await decodeAudio({ file, signal: reader.signal });
    if (!reader.signal.aborted) {
      decoded.value = audio;
    }
  } catch {
    if (!reader.signal.aborted) {
      decodeFailed.value = true;
    }
  }
}, { immediate: true });

function applySubtitles({ fileName, track }: { fileName: string, track: SubtitleTrack }) {
  stop();
  reset();
  project.value.imported = { fileName, format: track.format, omittedFormatting: track.omittedFormatting };
  project.value.captions = track.captions.map((cue, index) => ({ ...cue, id: index + 1 }));
  select({ caption: project.value.captions[0]! });
}

function pick({ file }: { file: File }) {
  if (subtitleFormat({ file })) {
    void open({ file });
    return;
  }
  stop();
  // A preview can be attached after editing a standalone subtitle track.
  // Keep its selected row and seek the new player to the same cue.
  playing.value = false;
  time.value = editing.value?.from ?? 0;
  empty.value = false;
  if (project.value.source !== file) {
    project.value.duration = 0;
    project.value.source = file;
  }
}

function metadata() {
  const duration = media.value?.duration;
  if (duration !== undefined && Number.isFinite(duration) && duration > 0) {
    project.value.duration = duration;
    mediaFailed.value = false;
  }
}

function select({ caption }: { caption: Caption }) {
  selected.value = caption.id;
  time.value = caption.from;
  playing.value = false;
}

function insert() {
  const { captions, duration } = project.value;
  const from = duration ? Math.max(0, Math.min(duration - .1, time.value)) : captions.reduce((last, cue) => Math.max(last, cue.to), 0);
  const id = captions.reduce((highest, item) => Math.max(highest, item.id), 0) + 1;
  const caption = { id, from, to: duration ? Math.min(duration, from + 3) : from + 3, text: '' };
  captions.push(caption);
  captions.sort((a, b) => a.from - b.from);
  select({ caption });
}

function changeTime({ caption, field, event }: { caption: Caption, field: 'from' | 'to', event: Event }) {
  const input = event.target;
  if (!(input instanceof HTMLInputElement)) {
    return;
  }
  const value = input.valueAsNumber;
  if (Number.isFinite(value)) {
    const bounded = Math.max(+input.min, Math.round(value * 1000) / 1000);
    caption[field] = input.max ? Math.min(+input.max, bounded) : bounded;
    time.value = caption.from;
    project.value.captions.sort((a, b) => a.from - b.from);
  }
  input.value = String(caption[field]);
}

function generate() {
  const destination = project.value;
  const audio = decoded.value;
  if (!audio || !destination.duration) {
    return;
  }
  empty.value = false;
  const chosenLanguage = language.value;
  const capabilities = model.value;
  void run({
    async process({ inference, signal, onProgress, modelId: selectedModel }) {
      const captions = await transcribeCaptions({
        inference,
        signal,
        onProgress,
        audio,
        modelId: selectedModel,
        model: capabilities,
        language: chosenLanguage === 'auto' ? undefined : chosenLanguage,
      });
      signal.throwIfAborted();
      // Preserve manual edits on cancellation, failure, or an empty transcript.
      const visible = captions.filter(item => item.from < destination.duration);
      for (const caption of visible) {
        caption.to = Math.min(caption.to, destination.duration);
      }
      if (!visible[0]) {
        empty.value = true;
        return;
      }
      reset();
      delete destination.imported;
      destination.captions = visible;
      select({ caption: visible[0] });
    },
  });
}

defineExpose({ ...((__BUILD_MODE_IS_TEST__ && { TEST_ONLY: {} }) || {}) });
</script>

<template>
  <StudioLayout v-model:name="project.name" :title="title" :icon="CaptionsIcon">
    <template #actions>
      <button class="ms-button" type="button" data-testid="subtitle-save" :disabled="!project.captions.length" :aria-expanded="exporting" @click="exporting = !exporting"><DownloadIcon :size="15" />{{ lazyStrings.SubtitleEditor__save_subtitles() }}</button>
    </template>
    <div :key="project.id" class="ms-columns video-editor ms-enter">
      <div class="ms-stack">
        <MediaSource allow-video :audio-only="audioOnly" :name="project.source?.name ?? ''" :info="project.duration ? clock({ seconds: project.duration }) : undefined" @pick="pick({ file: $event })" />
        <template v-if="preview">
          <div v-if="audioOnly" class="audio-preview ms-inset">
            <audio :key="preview" ref="media" :src="preview" preload="metadata" @loadedmetadata="metadata" @durationchange="metadata" @error="mediaFailed = true" />
            <span>{{ displayed?.text }}</span>
          </div>
          <div v-else class="monitor">
            <video :key="preview" ref="media" :src="preview" playsinline preload="metadata" @loadedmetadata="metadata" @durationchange="metadata" @error="mediaFailed = true" />
            <span v-if="showText && displayed?.text" class="caption">{{ displayed.text }}</span>
            <button type="button" class="toggle-text" :aria-pressed="showText" :title="lazyStrings.SubtitleEditor__show_subtitles()" :aria-label="lazyStrings.SubtitleEditor__show_subtitles()" @click="showText = !showText"><CaptionsIcon :size="20" /></button>
          </div>
          <small v-if="mediaFailed" role="alert">{{ lazyStrings.SubtitleEditor__could_not_read_media() }}</small>
          <div v-if="project.duration" class="timeline">
            <button v-for="cue in timeline" :key="cue.id" type="button" :aria-label="cue.text || lazyStrings.SubtitleEditor__subtitle_number({ number: cue.id })" :data-active="current === cue" :style="{ left: cue.from/project.duration*100 + '%', width: (Math.min(cue.to, project.duration)-cue.from)/project.duration*100 + '%' }" @click="select({ caption: cue })">{{ cue.text }}</button>
            <span :style="{ left: time / project.duration * 100 + '%' }" />
          </div>
          <StudioPlayer v-model="time" v-model:playing="playing" :media :samples="decoded?.samples" :duration="project.duration" class="media-controls" />
        </template>
        <details class="ms-disclosures" :open="!project.captions.length">
          <summary><CaptionsIcon :size="16" />{{ lazyStrings.SubtitleEditor__automatic_subtitles() }}</summary>
          <div class="ms-stack">
            <AudioTarget :target :busy="!!progress" />
            <div class="ms-fields">
              <StudioModelSelector v-model="modelId" purpose="subtitles" :label="lazyStrings.SubtitleEditor__transcription_model()" :busy="!!progress" :remote-model-ids="target.remoteModelIds.value" />
              <div class="ms-field">
                {{ lazyStrings.SubtitleEditor__spoken_language() }}
                <SettingsSelect v-model="language" :label="lazyStrings.SubtitleEditor__spoken_language()" :options="languages" :disabled="languages.length === 1" size="compact" presentation="toolbar" />
              </div>
            </div>
            <small v-if="!model?.timestamps">{{ lazyStrings.SubtitleEditor__timing_follows_audio_segments() }}</small>
            <small v-if="decodeFailed" role="alert">{{ lazyStrings.audioStudio__could_not_read_audio() }}</small>
            <small v-else-if="preview && !decoded" role="status">{{ lazyStrings.audioStudio__reading_audio() }}</small>
            <StudioRunButton :disabled="!decoded || !project.duration || !target.ready.value || !modelId" :progress :status @start="generate" @cancel="stop">
              <template #icon><CaptionsIcon :size="17" /></template>
              {{ needsDownload ? lazyStrings.SubtitleEditor__download_and_generate_subtitles() : project.captions.length ? lazyStrings.SubtitleEditor__regenerate_subtitles() : lazyStrings.SubtitleEditor__generate_subtitles() }}
            </StudioRunButton>
            <small v-if="failure" role="alert">{{ lazyStrings.SubtitleEditor__could_not_generate_subtitles() }} {{ failure }}</small>
            <small v-if="empty" role="status">{{ lazyStrings.SubtitleEditor__no_speech_recognized() }}</small>
          </div>
        </details>
      </div>
      <section class="ms-panel" data-testid="subtitle-panel" @dragover.stop.prevent @drop.stop.prevent="open({ file: $event.dataTransfer?.files[0] })">
        <div class="ms-between ms-wrap">
          <div class="ms-row"><h2>{{ lazyStrings.SubtitleEditor__subtitles() }}</h2><span class="ms-badge">{{ project.captions.length }}</span></div>
          <div class="ms-row ms-wrap">
            <input ref="subtitleInput" data-testid="subtitle-file" type="file" accept=".srt,.vtt,.webvtt,text/vtt,application/x-subrip" hidden @change="choose" />
            <button type="button" class="ms-button" data-testid="subtitle-open" @click="subtitleInput?.click()"><FolderOpenIcon :size="14" />{{ lazyStrings.SubtitleEditor__open_subtitles() }}</button>
            <button type="button" class="ms-button" data-testid="subtitle-add" :disabled="!!progress" @click="insert"><PlusIcon :size="14" />{{ lazyStrings.SubtitleEditor__add_subtitle() }}</button>
          </div>
        </div>
        <div v-if="pending" class="ms-inset ms-stack" role="alert">
          <p>{{ lazyStrings.SubtitleEditor__replace_subtitles_with_file({ fileName: pending.fileName }) }}</p>
          <div class="ms-row ms-wrap">
            <button type="button" class="ms-button" data-testid="subtitle-cancel" @click="cancel">{{ lazyStrings.SHARED__cancel() }}</button>
            <button type="button" class="ms-button ms-accent" data-testid="subtitle-replace" @click="replace">{{ lazyStrings.SubtitleEditor__replace_subtitles() }}</button>
          </div>
        </div>
        <small v-if="importError" role="alert">{{ importError }}</small>
        <div v-if="project.imported" class="ms-row ms-muted">
          <FileTextIcon :size="14" /><small class="ms-truncate" :title="project.imported.fileName">{{ project.imported.fileName }}</small>
        </div>
        <small v-if="project.imported?.omittedFormatting" role="status">{{ lazyStrings.SubtitleEditor__only_text_and_timing() }}</small>
        <ExportOptions v-if="exporting" subtitles :name="exportName" :initial-format="project.imported?.format" :captions="project.captions" />
        <div class="ms-list captions">
          <article v-for="(cue, i) in project.captions" :key="cue.id" class="ms-option cue" :data-current="playing ? current === cue : selected === cue.id" @click="selected !== cue.id && select({ caption: cue })">
            <div class="ms-between">
              <button type="button" class="ms-row ms-times" @click.stop="select({ caption: cue })"><span class="ms-accent">{{ String(i+1).padStart(2,'0') }}</span>{{ clock({ seconds: cue.from }) }} – {{ clock({ seconds: cue.to }) }}</button>
              <button v-if="selected === cue.id" type="button" class="ms-icon" :disabled="!!progress" :aria-label="lazyStrings.SubtitleEditor__delete_subtitle()" @click.stop="project.captions.splice(i, 1); selected = 0; exporting = false"><Trash2Icon :size="14" /></button>
            </div>
            <template v-if="selected === cue.id">
              <textarea v-model="cue.text" data-testid="subtitle-text" :readonly="!!progress" rows="2" :aria-label="lazyStrings.SubtitleEditor__subtitle_text()" :placeholder="lazyStrings.SubtitleEditor__enter_subtitle()" @focus="select({ caption: cue })" />
              <div class="ms-row">
                <label class="ms-field ms-flex">{{ lazyStrings.SubtitleEditor__start_seconds() }}<input data-testid="subtitle-start" type="number" :readonly="!!progress" min="0" :max="+(cue.to-.001).toFixed(3)" step=".001" :value="+cue.from.toFixed(3)" @change="changeTime({ caption: cue, field: 'from', event: $event })" /></label>
                <label class="ms-field ms-flex">{{ lazyStrings.SubtitleEditor__end_seconds() }}<input data-testid="subtitle-end" type="number" :readonly="!!progress" :min="+(cue.from+.001).toFixed(3)" step=".001" :value="+cue.to.toFixed(3)" @change="changeTime({ caption: cue, field: 'to', event: $event })" /></label>
              </div>
            </template>
            <button v-else type="button" class="cue-text" @click.stop="select({ caption: cue })">{{ cue.text || lazyStrings.SubtitleEditor__enter_subtitle() }}</button>
          </article>
          <div v-if="!project.captions.length" class="ms-stack ms-muted empty"><FileTextIcon :size="26" />{{ lazyStrings.SubtitleEditor__drop_srt_or_webvtt() }}</div>
        </div>
      </section>
    </div>
  </StudioLayout>
</template>

<style scoped>
@container studio (min-width: 776px) {
  .video-editor {
    grid-template-columns: minmax(0, 1.55fr) minmax(310px, 1fr);
  }
}
.audio-preview {
  display: grid;
  place-items: center;
  min-height: 6em;
  white-space: pre-line;
  overflow-wrap: anywhere;
  text-align: center;
  font-size: 17px;
  font-weight: 500;
  background: var(--subtle);
}
.ms-panel {
  overflow-wrap: anywhere;
}
.monitor {
  position: relative;
  overflow: hidden;
  aspect-ratio: 16/9;
  background: #101820;
  border-radius: 13px;
  container-type: inline-size;
}
.monitor > video {
  width: 100%;
  height: 100%;
  object-fit: contain;
}
.caption {
  position: absolute;
  bottom: 9%;
  left: 50%;
  transform: translateX(-50%);
  width: max-content;
  max-width: 89%;
  background: #101828be;
  padding: .25em .65em;
  font-weight: 500;
  font-size: clamp(12px, 3.4cqw, 23px);
  color: white;
  border-radius: 5px;
  text-align: center;
  white-space: pre-line;
  overflow-wrap: anywhere;
}
.toggle-text {
  position: absolute;
  top: 12px;
  right: 12px;
  background: #10182899;
  padding: 6px;
  border-radius: 8px;
  color: white;
}
.toggle-text[aria-pressed=false] {
  opacity: .6;
}
.timeline {
  position: relative;
  height: 28px;
  overflow: hidden;
  margin-top: 3px;
}
.timeline button {
  position: absolute;
  top: 0;
  padding: 5px;
  background: var(--subtle);
  border-radius: 5px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  text-align: left;
  font-size: 11px;
  color: var(--muted);
}
.timeline button[data-active=true], .timeline button:hover {
  background: var(--selected);
  box-shadow: inset 0 0 0 1px var(--edge);
  color: var(--accent);
}
.timeline span {
  position: absolute;
  height: 38px;
  pointer-events: none;
  width: 1.5px;
  background: var(--accent);
}
.media-controls {
  --wave-height: 51px;
  margin-top: -8px;
}
.captions {
  overflow-y: auto;
  max-height: max(490px, 100dvh - 240px);
}
.cue {
  cursor: pointer;
}
.cue .ms-between {
  min-height: 28px;
}
.cue textarea {
  margin: 6px auto;
  line-height: 1.6;
}
.cue-text {
  text-align: left;
  width: 100%;
  overflow-wrap: anywhere;
  font-weight: 400;
}
.cue input {
  padding-block: 6px;
  appearance: textfield;
  font-variant-numeric: tabular-nums;
}
.cue input::-webkit-inner-spin-button {
  appearance: none;
}
@container studio (min-width: 460px) {
  .video-editor .ms-fields {
    grid-template-columns: minmax(0, 1.7fr) minmax(110px, 1fr);
  }
}
.empty {
  align-items: center;
  font-size: 13px;
  padding-block: 60px;
}
</style>
