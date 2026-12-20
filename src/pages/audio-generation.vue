<script setup lang="ts">
import { computed, defineAsyncComponent } from 'vue';
import { RouterLink, useRoute } from 'vue-router';
import { ArrowLeftIcon } from 'lucide-vue-next';
import { lazyStrings } from '@/strings';
import Narration from '@/features/audio-studio/Narration.vue';

const AudioGenerationView = defineAsyncComponent(() => import('@/features/audio-generation/AudioGenerationView.vue'));
const route = useRoute();
// Retain deep links to the original llama.cpp generation controls.
const useLlamaCpp = computed(() => route.query.engine === 'llama.cpp' || route.hash.startsWith('#audio-generation-'));

defineExpose({ ...((__BUILD_MODE_IS_TEST__ && { TEST_ONLY: {} }) || {}) });
</script>

<template>
  <div v-if="useLlamaCpp" tw-class="absolute inset-0 flex flex-col">
    <RouterLink to="/audio-generation" tw-class="flex items-center gap-2 border-b border-gray-200 px-4 py-2 text-xs text-blue-600 dark:border-gray-800 dark:text-blue-400"><ArrowLeftIcon aria-hidden="true" :size="15" />{{ lazyStrings.audioGeneration__switch_to_speech_cpp() }}</RouterLink>
    <div tw-class="relative min-h-0 flex-1"><AudioGenerationView /></div>
  </div>
  <Narration v-else />
</template>
