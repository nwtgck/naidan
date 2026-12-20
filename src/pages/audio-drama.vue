<script setup lang="ts">
import AudioDrama from '@/features/audio-studio/AudioDrama.vue';

defineExpose({ ...((__BUILD_MODE_IS_TEST__ && { TEST_ONLY: {} }) || {}) });
</script>

<template>
  <AudioDrama />
</template>
