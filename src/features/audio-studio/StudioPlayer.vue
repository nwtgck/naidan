<script setup lang="ts">
import { computed, ref, shallowRef, watch } from 'vue';
import { PlayIcon, PauseIcon, RotateCcwIcon, RotateCwIcon } from 'lucide-vue-next';
import { lazyStrings } from '@/strings';
import { clock } from './studio';
import StudioWaveform from './StudioWaveform.vue';

const props = defineProps<{
  duration: number,
  audio?: Blob,
  media?: HTMLMediaElement,
  samples?: Float32Array,
  hideWave?: boolean,
}>();
const time = defineModel<number>({ default: 0 });
const playing = defineModel<boolean>('playing', { default: false });
const element = shallowRef<HTMLMediaElement>();
const actualDuration = ref<number>();
const duration = computed(() => actualDuration.value ?? (Number.isFinite(props.duration) ? Math.max(0, props.duration) : 0));
const failed = ref(false);

function failPlayback() {
  playing.value = false;
  failed.value = true;
}

function seek() {
  const target = element.value;
  if (!target || !Number.isFinite(time.value) || !duration.value) {
    return;
  }
  const next = Math.min(duration.value, Math.max(0, time.value));
  if (Math.abs(next - target.currentTime) > 0.001) {
    target.currentTime = next;
  }
}

// Avoid seeking back to a timeupdate timestamp after playback has already
// advanced between the event and the parent's model update.
let reportedTime: number | undefined;
watch(time, value => {
  if (value !== reportedTime) {
    seek();
  }
  reportedTime = undefined;
});
watch([() => props.audio, () => props.media], ([audio, media], _, onCleanup) => {
  failed.value = false;
  reportedTime = undefined;
  actualDuration.value = undefined;
  if (!media && !audio?.size) {
    element.value = undefined;
    playing.value = false;
    return;
  }
  // The subtitle editor already owns the video. Drive the same timeline
  // directly, so it never plays a second audio track in parallel.
  const target = media ?? new Audio();
  const url = audio && !media ? URL.createObjectURL(audio) : undefined;
  element.value = target;
  const updateTime = () => {
    reportedTime = target.currentTime;
    time.value = reportedTime;
  };
  const updateDuration = () => {
    if (Number.isFinite(target.duration) && target.duration > 0) {
      actualDuration.value = target.duration;
    }
  };
  const metadata = () => {
    updateDuration();
    seek();
  };
  const ended = () => {
    updateTime();
    playing.value = false;
  };
  const paused = () => {
    if (target.paused) {
      playing.value = false;
    }
  };
  const controller = new AbortController();
  const { signal } = controller;
  target.addEventListener('timeupdate', updateTime, { signal });
  target.addEventListener('loadedmetadata', metadata, { signal });
  target.addEventListener('durationchange', updateDuration, { signal });
  target.addEventListener('ended', ended, { signal });
  target.addEventListener('pause', paused, { signal });
  target.addEventListener('error', failPlayback, { signal });
  if (url) {
    target.preload = 'metadata';
    target.src = url;
  }
  if (target.readyState >= HTMLMediaElement.HAVE_METADATA) {
    metadata();
  }
  onCleanup(() => {
    controller.abort();
    target.pause();
    if (url) {
      target.removeAttribute('src');
      target.load();
      URL.revokeObjectURL(url);
    }
  });
}, { immediate: true });

watch([element, playing], async ([target, active], _, onCleanup) => {
  if (!target) {
    return;
  }
  if (!active) {
    target.pause();
    return;
  }
  failed.value = false;
  let cancelled = false;
  onCleanup(() => {
    cancelled = true;
  });
  try {
    if (target.ended || (duration.value > 0 && time.value >= duration.value)) {
      time.value = 0;
      target.currentTime = 0;
    } else {
      seek();
    }
    await target.play();
  } catch {
    if (!cancelled) {
      failPlayback();
    }
  }
}, { immediate: true });

defineExpose({ ...((__BUILD_MODE_IS_TEST__ && { TEST_ONLY: {} }) || {}) });
</script>

<template>
  <div class="ms-stack">
    <StudioWaveform v-if="!hideWave" v-model="time" :duration="duration" :audio="audio" :samples="samples" :disabled="!element" />
    <div class="ms-between ms-wrap">
      <div class="ms-row">
        <button type="button" class="ms-play" data-testid="studio-play" :disabled="!element"
                :aria-label="playing ? lazyStrings.StudioPlayer__pause() : lazyStrings.StudioPlayer__play()" @click="playing = !playing">
          <component :is="playing ? PauseIcon : PlayIcon" :size="16" fill="currentColor" />
        </button>
        <button type="button" class="ms-icon" data-testid="studio-back" :disabled="!element || !duration"
                :title="lazyStrings.StudioPlayer__go_back_5_seconds()" :aria-label="lazyStrings.StudioPlayer__go_back_5_seconds()"
                @click="time = Math.max(0, time - 5)"><RotateCcwIcon :size="16" /></button>
        <button type="button" class="ms-icon" data-testid="studio-forward" :disabled="!element || !duration"
                :title="lazyStrings.StudioPlayer__skip_ahead_5_seconds()" :aria-label="lazyStrings.StudioPlayer__skip_ahead_5_seconds()"
                @click="time = Math.min(duration, time + 5)"><RotateCwIcon :size="16" /></button>
        <span class="ms-times">{{ clock({ seconds: time }) }} / {{ clock({ seconds: duration }) }}</span>
      </div>
      <div v-if="$slots.default" class="ms-row"><slot /></div>
    </div>
    <p v-if="failed" role="alert">{{ lazyStrings.StudioPlayer__could_not_play_media() }}</p>
  </div>
</template>

<style scoped>
.ms-play {
  width: 39px;
  height: 39px;
  border-radius: 50%;
  display: grid;
  place-content: center;
  background: var(--blue);
  color: white;
}
.ms-play:hover:not(:disabled) {
  background: #1b54ca;
}
</style>
