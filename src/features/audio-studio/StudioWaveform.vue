<script setup lang="ts">
import { computed, shallowRef, watch } from 'vue';
import { lazyStrings } from '@/strings';
import { decodeAudio } from './audio-io';
import { clock } from './studio';

const props = defineProps<{
  duration: number,
  audio?: Blob,
  samples?: Float32Array,
  range?: [number, number],
  label?: string,
  disabled?: boolean,
}>();
const time = defineModel<number>({ required: true });
const playable = computed(() => Number.isFinite(props.duration) && props.duration > 0);
const position = computed(() => playable.value ? Math.max(0, Math.min(100, 100 * time.value / props.duration)) : 0);
const bars = shallowRef<number[]>([]);

function peaks({ samples }: { samples: Float32Array }): number[] {
  const count = Math.min(148, samples.length);
  return Array.from({ length: count }, (_, index) => {
    const begin = Math.floor(index * samples.length / count);
    const end = Math.floor((index + 1) * samples.length / count);
    let peak = 0;
    for (let i = begin; i < end; i++) {
      peak = Math.max(peak, Math.abs(samples[i]!));
    }
    return Math.max(2, Math.min(1, peak) * 106);
  });
}

watch([() => props.samples, () => props.audio], async ([samples, audio], _, onCleanup) => {
  bars.value = [];
  if (samples) {
    bars.value = peaks({ samples });
    return;
  }
  if (!audio?.size) {
    return;
  }
  const controller = new AbortController();
  onCleanup(() => controller.abort());
  try {
    const pcm = await decodeAudio({ file: audio, signal: controller.signal });
    if (!controller.signal.aborted) {
      bars.value = peaks({ samples: pcm.samples });
    }
  } catch {
    // Some media can be played by the browser but not decoded for analysis.
    // Keep the seek control available even when the waveform is absent.
  }
}, { immediate: true });

defineExpose({ ...((__BUILD_MODE_IS_TEST__ && { TEST_ONLY: {} }) || {}) });
</script>

<template>
  <div>
    <div class="ms-wave">
      <div v-if="range && playable" class="region" :style="{ left: 100 * range[0] / duration + '%', width: 100 * (range[1]-range[0]) / duration + '%' }" />
      <svg :viewBox="'0 0 ' + Math.max(1, bars.length * 4) + ' 114'" preserveAspectRatio="none" aria-hidden="true">
        <rect v-for="(height, i) in bars" :key="i" :x="4*i" :y="57-height/2" width="2.8" rx="1.4" :height="height"
              :opacity="i * 100 / bars.length <= position ? 1 : .55" fill="currentColor" />
      </svg>
      <span :style="{ left: position + '%' }" />
      <input v-model.number="time" type="range" data-testid="studio-position" min="0" :max="playable ? duration : 0" step="0.01" :disabled="disabled || !playable"
             :aria-label="label ?? lazyStrings.StudioWaveform__playback_position()" :aria-valuetext="clock({ seconds: time })" />
    </div>
    <div class="ms-between ms-times">
      <span>0:00</span><span>{{ clock({ seconds: playable ? duration / 2 : 0 }) }}</span><span>{{ clock({ seconds: playable ? duration : 0 }) }}</span>
    </div>
  </div>
</template>

<style scoped>
.ms-wave {
  position: relative;
  height: var(--wave-height, 90px);
  color: var(--accent);
  border-bottom: 1px solid var(--line);
  margin-bottom: 6px;
}
.ms-wave svg, .ms-wave input {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
}
.ms-wave input {
  opacity: 0;
  cursor: ew-resize;
}
.ms-wave input:disabled {
  cursor: default;
}
.ms-wave:focus-within {
  outline: 2px solid var(--accent);
  outline-offset: 4px;
  border-radius: 4px;
}
.ms-wave span {
  position: absolute;
  top: 5%;
  bottom: 0;
  width: 1.5px;
  background: currentColor;
}
.ms-wave span::after {
  content: '';
  position: absolute;
  left: -3px;
  top: -3px;
  background: currentColor;
  height: 8px;
  width: 8px;
  border-radius: 50%;
}
.region {
  position: absolute;
  inset-block: 0;
  border-inline: 1px solid var(--accent);
  background: color-mix(in srgb, var(--accent) 13%, transparent);
}
</style>
