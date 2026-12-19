<script setup lang="ts">
import RecordingEnhancement from '@/features/audio-studio/RecordingEnhancement.vue';

defineExpose({ ...((__BUILD_MODE_IS_TEST__ && { TEST_ONLY: {} }) || {}) });
</script>

<template>
  <RecordingEnhancement />
</template>
