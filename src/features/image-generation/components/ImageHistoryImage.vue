<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref, watch } from 'vue';
import type { BinaryObjectId } from '@/01-models/ids';
import { lazyStrings } from '@/strings';
import { storageService } from '@/storage/service';
const props = defineProps<{ binaryObjectId: BinaryObjectId, width: number, height: number, alt: string, source: 'stored' | 'independent', eager?: boolean, thumbnail?: boolean, viewer?: boolean, getImage: ({ binaryObjectId, readFile }: { binaryObjectId: BinaryObjectId, readFile?: () => Promise<Blob | undefined> }) => Promise<Blob | undefined> }>();
const url = ref<string>(), state = ref<'loading' | 'ready' | 'missing' | 'failed'>('loading');
const element = ref<HTMLElement>(), visible = ref(false);
const storageRevision = ref(0);
let observer: IntersectionObserver | undefined;
onMounted(() => {
  if (props.eager || typeof IntersectionObserver === 'undefined') {
    visible.value = true;
    return;
  }
  observer = new IntersectionObserver(entries => {
    visible.value = entries.some(entry => entry.isIntersecting);
  });
  if (element.value) {
    observer.observe(element.value);
  }
});

function release(): void {
  if (url.value) {
    URL.revokeObjectURL(url.value);
  }
  url.value = undefined;
}

watch([() => props.binaryObjectId, () => props.getImage, () => props.source, visible, storageRevision], async ([binaryObjectId, getImage, source, isVisible], _previous, onCleanup) => {
  release();
  state.value = 'loading';
  if (!isVisible) {
    return;
  }
  let active = true;
  let read: ReturnType<typeof storageService.beginBinaryObjectRead> | undefined;
  onCleanup(() => {
    active = false;
    read?.release();
    release();
  });
  try {
    switch (source) {
    case 'stored':
      read = storageService.beginBinaryObjectRead({
        binaryObjectId,
        onInvalidate({ reason }) {
          active = false;
          release();
          switch (reason) {
          case 'deleted': state.value = 'missing';
            break;
          case 'provider-replaced': storageRevision.value++;
            break;
          default: throw new Error(String(reason satisfies never));
          }
        },
      });
      break;
    case 'independent': break;
    default: throw new Error(String(source satisfies never));
    }
    const blob = await getImage(read === undefined ? { binaryObjectId } : { binaryObjectId, readFile: read.readFile });
    if (!active) {
      return;
    }
    if (blob) {
      url.value = URL.createObjectURL(blob);
      state.value = 'ready';
    } else {
      read?.stopWatchingFile();
      state.value = 'missing';
    }
  } catch {
    if (active) {
      read?.stopWatchingFile();
      state.value = 'failed';
    }
  }
}, { immediate: true });
onBeforeUnmount(() => observer?.disconnect());
defineExpose({ ...((__BUILD_MODE_IS_TEST__ && { TEST_ONLY: {} }) || {}) });
</script>
<template>
  <div ref="element" :tw-class="viewer ? 'w-full h-full min-h-0 flex items-center justify-center' : 'rounded-xl bg-gray-50 dark:bg-gray-800/50 overflow-hidden min-h-20 flex items-center justify-center'" data-testid="image-history-image">
    <template v-if="viewer">
      <img v-if="url" :src="url" :alt="alt" :width="width" :height="height" decoding="async" tw-class="block max-w-full max-h-full object-contain" />
      <p v-else role="status" tw-class="p-4 text-xs text-gray-400">{{ state === 'loading' ? lazyStrings.ImageHistoryImage__loading_image() : state === 'missing' ? lazyStrings.ImageHistoryImage__image_unavailable() : lazyStrings.ImageHistoryImage__could_not_load_image() }}</p>
    </template>
    <!-- Releasing an offscreen URL must not collapse the image area and trigger
         another intersection/read cycle. Dimensions are known before loading. -->
    <div v-else :style="thumbnail ? undefined : { width: `${width}px`, aspectRatio: `${width} / ${height}` }" :tw-class="['relative max-w-full', thumbnail ? 'w-full aspect-square' : 'max-h-[36rem]']" data-testid="image-history-frame">
      <img v-if="url" :src="url" :alt="alt" :width="width" :height="height" :tw-class="['absolute inset-0 w-full h-full', thumbnail ? 'object-cover' : 'object-contain']" />
      <div v-else tw-class="absolute inset-0 flex items-center justify-center">
        <p role="status" tw-class="p-4 text-xs text-gray-500 dark:text-gray-400">{{ state === 'loading' ? lazyStrings.ImageHistoryImage__loading_image() : state === 'missing' ? lazyStrings.ImageHistoryImage__image_unavailable() : lazyStrings.ImageHistoryImage__could_not_load_image() }}</p>
      </div>
    </div>
  </div>
</template>
