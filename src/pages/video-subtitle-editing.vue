<script setup lang="ts">
import SubtitleEditor from '@/features/audio-studio/SubtitleEditor.vue';

defineExpose({ ...((__BUILD_MODE_IS_TEST__ && { TEST_ONLY: {} }) || {}) });
</script>

<template>
  <SubtitleEditor />
</template>
