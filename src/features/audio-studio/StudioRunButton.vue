<script setup lang="ts">
import { AudioLinesIcon, SquareIcon } from 'lucide-vue-next';
import { lazyStrings } from '@/strings';

defineProps<{ progress: number, disabled?: boolean, status: string | undefined }>();
defineEmits<{ start: [], cancel: [] }>();

defineExpose({ ...((__BUILD_MODE_IS_TEST__ && { TEST_ONLY: {} }) || {}) });
</script>

<template>
  <button v-if="progress" type="button" class="ms-primary running" :title="lazyStrings.StudioRunButton__stop()" data-testid="studio-cancel" @click="$emit('cancel')">
    <span v-if="progress < 0" aria-hidden="true" class="progress indeterminate" />
    <span v-else aria-hidden="true" class="progress" :style="{ width: progress + '%' }" />
    <SquareIcon aria-hidden="true" :size="13" fill="currentColor" />
    <span class="ms-truncate">{{ status }}</span>
    <span v-if="progress > 0">{{ progress }}%</span>
    <span>{{ lazyStrings.StudioRunButton__stop() }}</span>
  </button>
  <button v-else type="button" class="ms-primary" :disabled="disabled" data-testid="studio-start" @click="$emit('start')">
    <slot name="icon"><AudioLinesIcon aria-hidden="true" :size="18" /></slot><slot />
  </button>
</template>

<style scoped>
.running {
  position: relative;
  overflow: hidden;
  font-variant-numeric: tabular-nums;
}
.progress {
  position: absolute;
  inset: 0 auto 0 0;
  background: #ffffff2b;
}
.indeterminate {
  width: 40%;
  transform: translateX(75%);
}
@keyframes studio-indeterminate {
  from {
    transform: translateX(-100%);
  }
  to {
    transform: translateX(250%);
  }
}
@media (prefers-reduced-motion: no-preference) {
  .indeterminate {
    animation: studio-indeterminate 1.5s ease-in-out infinite;
  }
  .progress {
    transition: width .09s linear;
  }
}
</style>
