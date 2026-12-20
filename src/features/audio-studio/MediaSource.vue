<script setup lang="ts">
import { ref } from 'vue';
import { lazyStrings } from '@/strings';
import { FileAudioIcon, FileVideoIcon, FolderOpenIcon, UploadIcon } from 'lucide-vue-next';
defineProps<{ allowVideo?: boolean, audioOnly?: boolean, name: string, info?: string }>();
const emit = defineEmits<{ pick: [file: File] }>();
const input = ref<HTMLInputElement>();
const dragging = ref(false);

function choose({ files }: { files?: FileList }) {
  dragging.value = false;
  const file = files?.[0];
  if (file) {
    emit('pick', file);
  }
  if (input.value) {
    input.value.value = '';
  }
}

defineExpose({ ...((__BUILD_MODE_IS_TEST__ && { TEST_ONLY: {} }) || {}) });
</script>

<template>
  <div class="ms-row source" :data-empty="!name" :data-dragging="dragging" @dragover.prevent.stop="dragging = true" @dragleave="dragging = false" @drop.prevent.stop="choose({ files: $event.dataTransfer?.files })">
    <input ref="input" type="file" :accept="allowVideo ? 'video/*,audio/*' : 'audio/*'" hidden @change="choose({ files: input?.files ?? undefined })" />
    <component :is="!name || dragging ? UploadIcon : allowVideo && !audioOnly ? FileVideoIcon : FileAudioIcon" :size="22" class="ms-accent" />
    <div class="ms-flex">
      <h3 class="ms-truncate" :title="name">{{ dragging ? lazyStrings.MediaSource__drop_here() : name || (allowVideo ? lazyStrings.MediaSource__drop_an_audio_or_video_file() : lazyStrings.MediaSource__drop_an_audio_file()) }}</h3>
      <small v-if="info && name">{{ info }}</small>
    </div>
    <button type="button" class="ms-button" @click="input?.click()"><FolderOpenIcon :size="15" />{{ name ? lazyStrings.MediaSource__change() : lazyStrings.MediaSource__choose_file() }}</button>
  </div>
</template>

<style scoped>
.source {
  gap: 12px;
  border: 1px solid var(--line);
  border-radius: 12px;
  padding: 14px;
}
.source[data-empty=true] {
  border-style: dashed;
  flex-direction: column;
  gap: 14px;
  padding-block: 40px;
}
.source[data-dragging=true] {
  background: var(--selected);
  border-color: var(--accent);
}
.source[data-dragging=true] > * {
  pointer-events: none;
}
</style>
