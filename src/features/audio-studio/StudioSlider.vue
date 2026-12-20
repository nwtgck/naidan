<script setup lang="ts">
import { computed } from 'vue';

const props = defineProps<{ min: number, max: number, step?: number }>();
const value = defineModel<number>({ required: true });
const fill = computed(() => {
  const range = props.max - props.min;
  const ratio = range > 0 ? (value.value - props.min) / range : 0;
  return Math.min(1, Math.max(0, ratio)) * 100 + '%';
});

defineExpose({ ...((__BUILD_MODE_IS_TEST__ && { TEST_ONLY: {} }) || {}) });
</script>

<template>
  <input v-model.number="value" type="range" class="studio-slider" :min="min" :max="max" :step="step ?? 1" :style="{ '--fill': fill }" />
</template>

<style scoped>
.studio-slider {
  appearance: none;
  height: 24px;
  width: 100%;
  border-radius: 8px;
  background: linear-gradient(to right, var(--blue) var(--fill), var(--line) var(--fill)) center / 100% 4px no-repeat;
}
.studio-slider::-webkit-slider-thumb {
  appearance: none;
  background: white;
  border: 2px solid var(--blue);
  border-radius: 50%;
  width: 15px;
  height: 15px;
  box-shadow: 0 1px 3px #0002;
  transition: box-shadow .16s;
}
.studio-slider::-moz-range-thumb {
  background: white;
  border: 2px solid var(--blue);
  border-radius: 50%;
  width: 11px;
  height: 11px;
}
.studio-slider:hover::-webkit-slider-thumb {
  box-shadow: 0 0 0 4px color-mix(in srgb, var(--blue) 15%, transparent);
}
</style>
