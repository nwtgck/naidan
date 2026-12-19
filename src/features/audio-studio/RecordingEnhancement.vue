<script setup lang="ts">
import { computed, onScopeDispose, ref, watch } from 'vue';
import { DownloadIcon, SlidersHorizontalIcon, WandSparklesIcon, Undo2Icon, HeadphonesIcon } from 'lucide-vue-next';
import type { AudioPcm } from '@/01-models/audio-inference';
import { lazyStrings } from '@/strings';
import StudioLayout from './StudioLayout.vue';
import StudioWaveform from './StudioWaveform.vue';
import StudioModelSelector from './StudioModelSelector.vue';
import StudioSlider from './StudioSlider.vue';
import { defaultModel, modelFor } from './models';
import StudioPlayer from './StudioPlayer.vue';
import StudioRunButton from './StudioRunButton.vue';
import MediaSource from './MediaSource.vue';
import ExportOptions from './ExportOptions.vue';
import AudioTarget from './AudioTarget.vue';
import { clock, useProjects } from './studio';
import { useMediaProcessing, type MediaModelSelection } from './composables/useMediaProcessing';
import { decodeAudio, encodeWav } from './audio-io';
import { enhanceRecording } from './media-processing';

type Recording = MediaModelSelection & {
  source?: { fileName: string, audio: AudioPcm, wav: Blob },
  partial: boolean,
  from: number,
  to: number,
  result?: { modelName: string, region: [number, number] | undefined, wav: Blob },
  after: boolean,
};
const title = computed(() => lazyStrings.launcher__recording_enhancement());
const { project } = useProjects<Recording>({
  path: '/recording-enhancement',
  title: title.value,
  blank: () => ({ model: defaultModel({ name: 'RE-USE' }), partial: false, from: 0, to: 0, after: false }),
});
const { target, modelId, needsDownload, progress, loading, failure, run, stop } = useMediaProcessing({ project, task: 'enhancement' });
const time = ref(0);
const playing = ref(false);
const exporting = ref(false);
const decoding = ref(false);
const decodeFailed = ref(false);
let reader: AbortController | undefined;
const duration = computed(() => {
  const audio = project.value.source?.audio;
  return audio ? audio.samples.length / audio.sampleRate : 0;
});
const region = computed<[number, number] | undefined>(() => project.value.partial ? [project.value.from, project.value.to] : undefined);
const methods = computed(() => [
  { name: 'RE-USE', title: lazyStrings.RecordingEnhancement__clearer_speech(), detail: lazyStrings.RecordingEnhancement__reduce_noise_and_echo() },
  { name: 'RE-USE Laughter', title: lazyStrings.RecordingEnhancement__keep_laughter(), detail: lazyStrings.RecordingEnhancement__reduce_noise_and_keep_laughter() },
]);
const status = computed(() => loading.value ? lazyStrings.audioStudio__loading_model() : lazyStrings.RecordingEnhancement__enhancing());
const step = computed(() => Math.min(0.1, duration.value / 2));

function position({ seconds }: { seconds: number }) {
  const tenths = Math.round(seconds * 10);
  return clock({ seconds: tenths / 10 }) + '.' + tenths % 10;
}

function reset() {
  reader?.abort();
  decoding.value = false;
  decodeFailed.value = false;
  playing.value = false;
  time.value = 0;
  exporting.value = false;
}

watch(project, reset, { flush: 'sync' });
onScopeDispose(reset);

async function replaceFile({ file }: { file: File }) {
  stop();
  reset();
  reader = new AbortController();
  const { signal } = reader;
  decoding.value = true;
  try {
    const audio = await decodeAudio({ file, signal });
    signal.throwIfAborted();
    // Compare both tracks on the same decoded mono timeline.
    project.value.source = { fileName: file.name, audio, wav: encodeWav({ audio }) };
    project.value.from = 0;
    project.value.to = audio.samples.length / audio.sampleRate;
    project.value.result = undefined;
    project.value.after = false;
  } catch {
    if (!signal.aborted) {
      decodeFailed.value = true;
    }
  } finally {
    if (!signal.aborted) {
      decoding.value = false;
    }
  }
}

function enhance() {
  const current = project.value;
  const audio = current.source?.audio;
  if (!audio || decoding.value) {
    return;
  }
  const range = region.value;
  void run({
    async process({ inference, signal, modelId: selected, onProgress }) {
      const output = await enhanceRecording({ inference, signal, modelId: selected, onProgress, audio, region: range });
      signal.throwIfAborted();
      current.result = { modelName: modelFor({ modelId: selected })?.name ?? selected, region: range, wav: encodeWav({ audio: output }) };
      current.after = true;
      exporting.value = false;
    },
  });
}

defineExpose({ ...((__BUILD_MODE_IS_TEST__ && { TEST_ONLY: {} }) || {}) });
</script>

<template>
  <StudioLayout v-model:name="project.name" :title="title" :icon="SlidersHorizontalIcon">
    <div :key="project.id" class="ms-columns repair ms-enter">
      <div class="ms-stack">
        <h2>{{ lazyStrings.RecordingEnhancement__original_recording() }}</h2>
        <MediaSource :name="project.source?.fileName ?? ''" :info="project.source && position({ seconds: duration }) + ' / ' + project.source.audio.sampleRate / 1000 + ' kHz'" @pick="replaceFile({ file: $event })" />
        <small v-if="decoding" role="status">{{ lazyStrings.audioStudio__reading_audio() }}</small>
        <small v-if="decodeFailed" role="alert">{{ lazyStrings.audioStudio__could_not_read_audio() }}</small>
        <section class="ms-stack">
          <h2>{{ lazyStrings.RecordingEnhancement__enhancement_method() }}</h2>
          <AudioTarget :target :busy="!!progress" />
          <div v-if="!target.remote.value" class="ms-list">
            <button v-for="method in methods" :key="method.name" type="button" class="ms-row ms-option method" :aria-pressed="modelFor({ modelId })?.name === method.name" :data-current="modelFor({ modelId })?.name === method.name" @click="modelId = defaultModel({ name: method.name })">
              <span class="radio" />
              <span class="ms-flex"><strong>{{ method.title }}</strong><small>{{ method.detail }}</small></span>
            </button>
          </div>
          <StudioModelSelector v-model="modelId" purpose="enhancement" :label="lazyStrings.RecordingEnhancement__model_file()" :busy="!!progress" :remote-model-ids="target.remoteModelIds.value" />
        </section>
        <div class="ms-between ms-wrap">
          <h3>{{ lazyStrings.RecordingEnhancement__apply_to() }}</h3>
          <div class="ms-tabs">
            <button type="button" :aria-pressed="!project.partial" @click="project.partial = false">{{ lazyStrings.RecordingEnhancement__whole_recording() }}</button>
            <button type="button" :aria-pressed="project.partial" @click="project.partial = true">{{ lazyStrings.RecordingEnhancement__choose_range() }}</button>
          </div>
        </div>
        <div v-if="project.partial && project.source" class="ms-stack ms-inset ms-enter">
          <label class="ms-field"><span class="ms-between">{{ lazyStrings.RecordingEnhancement__start() }} <span class="ms-times">{{ position({ seconds: project.from }) }}</span></span>
            <StudioSlider v-model="project.from" :min="0" :max="project.to - step" :step @update:model-value="time = $event" />
          </label>
          <label class="ms-field"><span class="ms-between">{{ lazyStrings.RecordingEnhancement__end() }} <span class="ms-times">{{ position({ seconds: project.to }) }}</span></span>
            <StudioSlider v-model="project.to" :min="project.from + step" :max="duration" :step @update:model-value="time = $event" />
          </label>
        </div>
        <StudioRunButton :disabled="!project.source || decoding || !target.ready.value || !modelId" :progress :status @start="enhance" @cancel="stop">
          <template #icon><WandSparklesIcon :size="16" /></template>
          {{ needsDownload ? lazyStrings.RecordingEnhancement__download_and_enhance() : lazyStrings.RecordingEnhancement__enhance_recording() }}
        </StudioRunButton>
        <small v-if="failure" role="alert">{{ lazyStrings.RecordingEnhancement__could_not_enhance() }} {{ failure }}</small>
      </div>
      <section class="ms-panel">
        <div class="ms-between ms-wrap">
          <h2 class="ms-row"><HeadphonesIcon :size="17" class="ms-accent" />{{ lazyStrings.RecordingEnhancement__compare() }}</h2>
          <div v-if="project.source" class="ms-tabs">
            <button type="button" :aria-pressed="!project.after" @click="project.after = false">{{ lazyStrings.RecordingEnhancement__before() }}</button>
            <button type="button" :disabled="!project.result" :aria-pressed="project.after" @click="project.after = true">{{ lazyStrings.RecordingEnhancement__after() }}</button>
          </div>
        </div>
        <template v-if="project.source">
          <div class="ms-inset ms-stack track" :data-active="!project.after">
            <div class="ms-between"><h3>{{ lazyStrings.RecordingEnhancement__before() }}</h3><small class="ms-truncate">{{ project.source.fileName }}</small></div>
            <StudioWaveform v-model="time" :duration :range="region" :samples="project.source.audio.samples" :label="lazyStrings.RecordingEnhancement__original_playback_position()" />
          </div>
          <div v-if="project.result" class="ms-inset ms-stack track" :data-active="project.after">
            <div class="ms-between">
              <h3>{{ lazyStrings.RecordingEnhancement__after() }}</h3>
              <small class="ms-truncate">{{ project.result.modelName }}</small>
              <small>{{ project.result.region ? position({ seconds: project.result.region[0] }) + ' – ' + position({ seconds: project.result.region[1] }) : lazyStrings.RecordingEnhancement__whole_recording() }}</small>
            </div>
            <StudioWaveform v-model="time" :duration :audio="project.result.wav" :range="project.result.region" :label="lazyStrings.RecordingEnhancement__enhanced_playback_position()" />
          </div>
          <StudioPlayer v-model="time" v-model:playing="playing" hide-wave :duration :audio="project.after ? project.result?.wav : project.source.wav">
            <button v-if="project.result" type="button" class="ms-icon" :title="lazyStrings.RecordingEnhancement__undo_enhancement()" :aria-label="lazyStrings.RecordingEnhancement__undo_enhancement()" @click="project.result = undefined; project.after = false; exporting = false"><Undo2Icon :size="16" /></button>
            <button v-if="project.result" type="button" class="ms-button" :aria-expanded="exporting" @click="exporting = !exporting"><DownloadIcon :size="15" />{{ lazyStrings.RecordingEnhancement__save_enhanced_recording() }}</button>
          </StudioPlayer>
          <ExportOptions v-if="exporting && project.result" :audio="project.result.wav" :name="project.name + '-enhanced'" />
        </template>
        <div v-else class="ms-muted empty">{{ lazyStrings.RecordingEnhancement__choose_a_recording_to_show_waveform() }}</div>
      </section>
    </div>
  </StudioLayout>
</template>

<style scoped>
@container studio (min-width: 776px) {
  .repair {
    grid-template-columns: minmax(300px, .8fr) minmax(0, 1.2fr);
  }
}
.repair section.ms-stack {
  margin-top: 10px;
  gap: 10px;
}
.method {
  gap: 13px;
  padding: 15px;
}
.method:not([data-current=true]) {
  border-color: var(--line);
}
.method small {
  display: block;
  margin-top: 4px;
}
.radio {
  width: 16px;
  height: 16px;
  border: 1px solid var(--muted);
  border-radius: 50%;
}
[data-current=true] .radio {
  border: 5px solid var(--blue);
}
.track {
  transition: background .18s, border-color .18s;
  gap: 7px;
}
.track[data-active=true] {
  background: var(--selected);
  border-color: var(--edge);
}
.track[data-active=true] h3 {
  color: var(--accent);
}
.track[data-active=false] {
  --accent: var(--muted);
}
.empty {
  text-align: center;
  padding: 60px 0;
}
</style>
