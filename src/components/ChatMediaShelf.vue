<script setup lang="ts">
import { ref, computed, onUnmounted, watch, nextTick } from 'vue';
import {
  XIcon, InfoIcon, ExternalLinkIcon, CopyIcon, CheckIcon,
  ImageIcon, HashIcon, ZapIcon, CpuIcon,
  SortAscIcon, SortDescIcon,
} from 'lucide-vue-next';
import type { MessageNode, BinaryObject } from '@/01-models/types';
import { storageService } from '@/storage/service';
import { useBinaryActions } from '@/composables/useBinaryActions';
import { useImagePreview, type BinaryObjectPreviewItem } from '@/composables/useImagePreview';
import { useGlobalEvents } from '@/composables/useGlobalEvents';
import { ensureStrings, lazyStrings } from '@/strings';
import { collectChatMedia, type ChatMediaItem as MediaItem } from '@/logic/chat-media';
import { ImageDownloadHydrator } from './ImageDownloadHydrator';
import ImageDownloadButton from './ImageDownloadButton.vue';
import { idToRaw } from '@/01-models/ids';
import type { ChatId, MessageId } from '@/01-models/ids';

const props = defineProps<{
  chatId: ChatId,
  messages: MessageNode[],
}>();

const emit = defineEmits<{
  (e: 'close'): void,
  (e: 'jump-to-message', messageId: MessageId): void,
}>();

const { downloadBinaryObject } = useBinaryActions();
const { openPreview } = useImagePreview();
const { addErrorEvent } = useGlobalEvents();

type MediaOrder = 'forward' | 'reverse';
const mediaOrder = ref<MediaOrder>('forward');

const mediaGroups = computed(() => collectChatMedia({ messages: props.messages, order: mediaOrder.value }));

const allMediaItems = computed(() => {
  return mediaGroups.value.flatMap(g => g.items);
});

const thumbnails = ref(new Map<string, string>());
const isSupportedMap = ref(new Map<string, boolean>());
const unavailableMedia = ref(new Set<string>());
const mediaById = computed(() => new Map(allMediaItems.value.map(item => [item.id, item])));
const mediaReads = new Map<string, { item: MediaItem, stored?: ReturnType<typeof storageService.beginBinaryObjectRead>, retryable?: true }>();
const thumbnailObserver = ref<IntersectionObserver | null>(null);
let disposed = false;

function clearMediaThumbnail({ id }: { id: string }): void {
  const url = thumbnails.value.get(id);
  if (url !== undefined) {
    URL.revokeObjectURL(url);
    thumbnails.value.delete(id);
    isSupportedMap.value.delete(id);
  }
}

function releaseMedia({ id }: { id: string }): void {
  mediaReads.get(id)?.stored?.release();
  mediaReads.delete(id);
  unavailableMedia.value.delete(id);
  clearMediaThumbnail({ id });
}

const loadMediaDetails = async ({ item }: { item: MediaItem }) => {
  const { id } = item;
  const previous = mediaReads.get(id);
  if (disposed || previous !== undefined && !previous.retryable) {
    return;
  }
  releaseMedia({ id });
  const entry: NonNullable<ReturnType<typeof mediaReads.get>> = { item };
  mediaReads.set(id, entry);
  try {
    if (item.memoryBlob === undefined) {
      entry.stored = storageService.beginBinaryObjectRead({
        binaryObjectId: item.binaryObjectId,
        onInvalidate({ reason }) {
          if (mediaReads.get(id) !== entry) {
            return;
          }
          switch (reason) {
          case 'deleted':
            clearMediaThumbnail({ id });
            unavailableMedia.value.add(id);
            break;
          case 'provider-replaced':
            releaseMedia({ id });
            void nextTick(() => {
              const current = mediaById.value.get(id);
              if (current !== undefined) {
                void loadMediaDetails({ item: current });
              }
            });
            break;
          default: throw new Error(String(reason satisfies never));
          }
        },
      });
    }
    const blob = item.memoryBlob ?? await entry.stored?.readFile();
    if (mediaReads.get(id) !== entry || entry.stored?.isCurrent() === false) {
      return;
    }
    if (!blob) {
      entry.stored?.stopWatchingFile();
      entry.retryable = true;
      unavailableMedia.value.add(id);
      return;
    }
    const support = await ImageDownloadHydrator.detectSupport({ blob });
    if (mediaReads.get(id) !== entry || entry.stored?.isCurrent() === false) {
      return;
    }
    thumbnails.value.set(id, URL.createObjectURL(blob));
    isSupportedMap.value.set(id, support);
  } catch (e) {
    if (mediaReads.get(id) === entry && entry.stored?.isCurrent() !== false) {
      entry.stored?.stopWatchingFile();
      entry.retryable = true;
      unavailableMedia.value.add(id);
      console.error('Failed to load shelf media details:', e);
    }
  }
};

const setupObserver = () => {
  thumbnailObserver.value = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const id = (entry.target as HTMLElement).dataset.mediaId;
        if (id) {
          const item = mediaById.value.get(id);
          if (item) {
            loadMediaDetails({ item });
          }
        }
      }
    });
  }, {
    root: scrollContainer.value,
    rootMargin: '600px 200px',
  });
};

const scrollContainer = ref<HTMLElement | null>(null);

watch([mediaById, () => props.chatId], async ([items, chatId], previous) => {
  for (const [id, { item }] of mediaReads) {
    const replacement = items.get(id);
    if (previous[1] !== chatId || replacement?.binaryObjectId !== item.binaryObjectId || replacement.memoryBlob !== item.memoryBlob) {
      releaseMedia({ id });
      if (replacement !== undefined && previous[1] === chatId) {
        void loadMediaDetails({ item: replacement });
      }
    }
  }
  await nextTick();
  if (disposed) {
    return;
  }
  if (!thumbnailObserver.value) {
    setupObserver();
  }

  const els = scrollContainer.value?.querySelectorAll('.media-item-trigger');
  els?.forEach(el => thumbnailObserver.value?.observe(el));
}, { immediate: true });

onUnmounted(() => {
  disposed = true;
  thumbnailObserver.value?.disconnect();
  for (const id of mediaReads.keys()) {
    releaseMedia({ id });
  }
});

const handlePreview = async ({ item }: { item: MediaItem }): Promise<void> => {
  if (unavailableMedia.value.has(item.id)) {
    return;
  }
  const chatId = props.chatId;
  const items = allMediaItems.value.map(image => ({ ...image }));
  const initialIndex = items.findIndex(image => image.id === item.id);
  const generatedImageName = await ensureStrings.ChatMediaShelf__generated_image();
  const selected = mediaById.value.get(item.id);
  if (disposed || props.chatId !== chatId || selected?.binaryObjectId !== item.binaryObjectId || selected.memoryBlob !== item.memoryBlob || unavailableMedia.value.has(item.id)) {
    return;
  }
  const objects: BinaryObjectPreviewItem[] = items.map(i => ({
    id: i.binaryObjectId,
    mimeType: i.mimeType,
    size: i.size,
    createdAt: 0,
    name: i.name || i.prompt || generatedImageName,
    memoryBlob: i.memoryBlob,
  }));

  openPreview({
    objects,
    initialId: item.binaryObjectId,
    initialIndex,
  });
};

const handleDownload = async ({ item, withMetadata }: { item: MediaItem, withMetadata: boolean }) => {
  if (withMetadata) {
    const metadataErrorMessage = await ensureStrings.ChatMediaShelf__failed_to_embed_metadata_in_image();
    await ImageDownloadHydrator.download({
      id: item.binaryObjectId,
      name: item.name,
      memoryBlob: item.memoryBlob,
      prompt: item.prompt || '',
      steps: item.steps,
      seed: item.seed,
      model: item.model,
      withMetadata: true,
      storageService,
      onError: ({ error }) => addErrorEvent({
        source: 'MediaShelf:Download',
        message: metadataErrorMessage,
        details: error instanceof Error ? error.message : String(error),
      }),
    });
  } else {
    const obj: BinaryObject = {
      id: item.binaryObjectId,
      mimeType: item.mimeType,
      size: item.size,
      createdAt: 0,
      name: item.name || (item.prompt ? item.prompt.slice(0, 30) : 'generated-image'),
    };
    await downloadBinaryObject({ obj, memoryBlob: item.memoryBlob });
  }
};

const copiedPromptId = ref<MessageId | null>(null);

const copyPrompt = async ({ prompt, messageId }: { prompt: string, messageId: MessageId }) => {
  try {
    await navigator.clipboard.writeText(prompt);
    copiedPromptId.value = messageId;
    setTimeout(() => {
      if (copiedPromptId.value === messageId) {
        copiedPromptId.value = null;
      }
    }, 2000);
  } catch (e) {
    console.error('Failed to copy prompt:', e);
  }
};

const showingInfoId = ref<string | null>(null);
const copiedField = ref<string | null>(null);

const copyField = async ({ text, field }: { text: string | number | undefined, field: string }) => {
  if (text === undefined) {
    return;
  }
  try {
    await navigator.clipboard.writeText(String(text));
    copiedField.value = `${showingInfoId.value}-${field}`;
    setTimeout(() => {
      if (copiedField.value === `${showingInfoId.value}-${field}`) {
        copiedField.value = null;
      }
    }, 1500);
  } catch (e) {
    console.error(`Failed to copy ${field}:`, e);
  }
};

defineExpose({
  ...((__BUILD_MODE_IS_TEST__ && {
    TEST_ONLY: {
      // Export internal state and logic used only for testing here. Do not reference these in production logic.
    },
  }) || {}),
});
</script>

<template>
  <div class="animate-in slide-in-from-bottom-full" tw-class="bg-white/95 dark:bg-gray-900/95 backdrop-blur-md border-t border-gray-100 dark:border-gray-800 shadow-2xl z-40 flex flex-col h-[70vh] min-h-[400px] overflow-visible duration-300">
    <!-- Header -->
    <div tw-class="px-4 py-2 border-b border-gray-100 dark:border-gray-800 flex items-center justify-between shrink-0">
      <div tw-class="flex items-center gap-2">
        <div tw-class="p-1 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
          <ImageIcon tw-class="w-4 h-4 text-blue-500" />
        </div>
        <span tw-class="text-xs font-bold text-gray-700 dark:text-gray-200 uppercase tracking-widest">{{ lazyStrings.ChatMediaShelf__media_shelf() }}</span>
        <span tw-class="text-[10px] font-bold px-1.5 py-0.5 bg-gray-100 dark:bg-gray-800 text-gray-500 rounded-full">
          {{ allMediaItems.length }}
        </span>
        <div tw-class="w-px h-3 bg-gray-200 dark:bg-gray-700 mx-1"></div>
        <button
          @click="mediaOrder = mediaOrder === 'forward' ? 'reverse' : 'forward'"
          :tw-class="['flex items-center gap-1.5 px-2 py-0.5 rounded-lg text-[10px] font-bold transition-all', mediaOrder === 'reverse'
            ? 'bg-blue-50 dark:bg-blue-900/30 text-blue-600'
            : 'text-gray-400 hover:text-gray-600 dark:hover:text-gray-200']"
          :title="mediaOrder === 'forward' ? lazyStrings.ChatMediaShelf__currently_forward_1_n_first() : lazyStrings.ChatMediaShelf__currently_reverse_n_n_first()"
        >
          <SortDescIcon v-if="mediaOrder === 'forward'" tw-class="w-3 h-3" />
          <SortAscIcon v-else tw-class="w-3 h-3" />
          <span tw-class="uppercase tracking-wider">{{ mediaOrder === 'forward' ? lazyStrings.ChatMediaShelf__forward() : lazyStrings.ChatMediaShelf__reverse() }}</span>
        </button>
      </div>
      <button
        @click="emit('close')"
        tw-class="p-1 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-800 text-gray-400 hover:text-red-500 transition-colors"
        :title="lazyStrings.ChatMediaShelf__close_shelf()"
      >
        <XIcon tw-class="w-4 h-4" />
      </button>
    </div>

    <!-- Media List (Vertical Scroll) -->
    <!-- Reduced space-y from 8 to 4 to tighten row spacing -->
    <div
      ref="scrollContainer"
      tw-class="flex-1 overflow-y-auto px-4 py-2 space-y-4"
    >
      <div v-if="mediaGroups.length === 0" tw-class="h-full flex flex-col items-center justify-center text-gray-400 dark:text-gray-500 gap-2">
        <ImageIcon tw-class="w-12 h-12 opacity-10" />
        <span tw-class="text-sm italic">{{ lazyStrings.ChatMediaShelf__no_images_in_this_chat_yet() }}</span>
      </div>
      <template v-else>
        <div
          v-for="group in mediaGroups"
          :key="idToRaw({ id: group.messageId })"
          tw-class="flex flex-col gap-3 group/group relative hover:z-30"
        >
          <!-- Message Header: Jump Button & Shared Prompt -->
          <div tw-class="flex items-start justify-between gap-4">
            <div tw-class="flex-1 min-w-0">
              <div tw-class="flex items-center gap-2 mb-1">
                <button
                  @click="emit('jump-to-message', group.messageId)"
                  tw-class="flex items-center gap-1 px-1.5 py-0.5 rounded bg-gray-100 dark:bg-gray-800 text-[9px] font-bold text-gray-500 hover:text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-900/30 transition-all uppercase tracking-widest shrink-0"
                  :title="lazyStrings.ChatMediaShelf__jump_to_this_message_in_chat()"
                >
                  <ExternalLinkIcon tw-class="w-2.5 h-2.5" />
                  <span>{{ lazyStrings.ChatMediaShelf__jump() }}</span>
                </button>

                <div
                  v-if="group.prompt"
                  tw-class="group/prompt relative flex-1 min-w-0 cursor-pointer"
                  @click="copyPrompt({ prompt: group.prompt, messageId: group.messageId })"
                  :title="lazyStrings.ChatMediaShelf__click_to_copy_prompt()"
                >
                  <div tw-class="text-[10px] font-bold text-gray-400 dark:text-gray-500 truncate italic hover:text-blue-500 transition-colors pr-8">
                    {{ group.prompt }}
                  </div>
                  <div tw-class="absolute right-0 top-1/2 -translate-y-1/2 opacity-0 group-hover/prompt:opacity-100 transition-opacity flex items-center gap-1 bg-white/80 dark:bg-gray-900/80 px-1 rounded shadow-sm">
                    <template v-if="copiedPromptId === group.messageId">
                      <CheckIcon tw-class="w-2.5 h-2.5 text-green-500" />
                      <span tw-class="text-[8px] font-bold text-green-500 uppercase">{{ lazyStrings.ChatMediaShelf__copied() }}</span>
                    </template>
                    <template v-else>
                      <CopyIcon tw-class="w-2.5 h-2.5 text-blue-500" />
                    </template>
                  </div>
                </div>
                <div v-else tw-class="text-[10px] font-bold text-gray-300 dark:text-gray-700 uppercase tracking-widest italic">
                  {{ lazyStrings.ChatMediaShelf__manual_attachment() }}
                </div>
              </div>
            </div>
          </div>

          <!-- Grouped Images (Horizontal Scroll) -->
          <!-- Use pb-32 to provide internal space for dropdowns, but -mb-28 to pull the next group up visually -->
          <div class="no-scrollbar" tw-class="flex items-center gap-4 overflow-x-auto pb-32 -mb-28 -mx-1 px-1">
            <div
              v-for="item in group.items"
              :key="item.id"
              :data-id="idToRaw({ id: item.binaryObjectId })"
              :data-media-id="item.id"
              data-testid="media-preview-trigger" class="media-item-trigger" tw-class="relative w-36 h-36 shrink-0 group/item hover:z-40"
              @click="handlePreview({ item })"
            >
              <div tw-class="absolute inset-0 rounded-2xl border border-gray-100 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 shadow-sm hover:shadow-md hover:border-blue-500/50 transition-all overflow-hidden">
                <img
                  v-if="thumbnails.get(item.id)"
                  :src="thumbnails.get(item.id)"
                  tw-class="w-full h-full object-cover transition-transform group-hover/item:scale-110"
                />
                <div v-else tw-class="w-full h-full flex items-center justify-center">
                  <ImageIcon :aria-label="unavailableMedia.has(item.id) ? lazyStrings.ChatMediaShelf__not_available() : undefined" :tw-class="['w-8 h-8 text-gray-300', { 'animate-pulse': !unavailableMedia.has(item.id) }]" />
                </div>

                <!-- Hover Gradient -->
                <div tw-class="absolute inset-0 bg-gradient-to-t from-black/20 via-transparent to-transparent opacity-0 group-hover/item:opacity-100 transition-opacity pointer-events-none"></div>
              </div>

              <!-- Item Overlay - Top Buttons -->
              <div tw-class="absolute top-2 right-2 z-50 flex flex-col gap-1.5 opacity-0 group-hover/item:opacity-100 transition-all origin-top-right overflow-visible">
                <div v-if="!unavailableMedia.has(item.id)" @click.stop>
                  <ImageDownloadButton
                    :is-supported="isSupportedMap.get(item.id)"
                    :on-download="({ withMetadata }: { withMetadata: boolean }) => handleDownload({ item, withMetadata })"
                    :align="item.index === 1 ? 'left' : 'right'"
                  />
                </div>
                <button
                  v-if="item.prompt || item.seed || item.steps"
                  tw-class="p-2 bg-white/90 dark:bg-gray-800/90 backdrop-blur-sm border border-gray-100 dark:border-gray-700 rounded-lg text-gray-500 hover:text-blue-600 shadow-sm transition-colors flex items-center justify-center"
                  :title="lazyStrings.ChatMediaShelf__view_details_and_copy_parameters()"
                  @click.stop="showingInfoId = item.id"
                >
                  <InfoIcon tw-class="w-4 h-4" />
                </button>
              </div>

              <!-- Info Details Overlay (Copyable) -->
              <div
                v-if="showingInfoId === item.id"
                class="animate-in fade-in zoom-in" tw-class="absolute inset-0 z-50 bg-white/95 dark:bg-gray-900/95 p-3 rounded-2xl border border-blue-200 dark:border-blue-800 flex flex-col gap-2 duration-200 shadow-xl"
                @click.stop
              >
                <div tw-class="flex items-center justify-between border-b dark:border-gray-800 pb-1.5 mb-1">
                  <span tw-class="text-[10px] font-bold text-gray-400 uppercase tracking-widest">{{ lazyStrings.ChatMediaShelf__parameters() }}</span>
                  <button @click="showingInfoId = null" tw-class="p-1 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg text-gray-400 hover:text-red-500 transition-colors">
                    <XIcon tw-class="w-3.5 h-3.5" />
                  </button>
                </div>

                <div class="no-scrollbar" tw-class="space-y-1.5 flex-1 overflow-y-auto pr-1">
                  <!-- Steps -->
                  <div tw-class="flex items-center justify-between group/field">
                    <div tw-class="flex items-center gap-1.5 text-[9px] font-bold text-gray-500">
                      <ZapIcon tw-class="w-2.5 h-2.5" />
                      <span>{{ lazyStrings.ChatMediaShelf__steps() }}</span>
                    </div>
                    <button
                      @click="copyField({ text: item.steps, field: 'steps' })"
                      tw-class="flex items-center gap-1.5 px-1.5 py-0.5 rounded hover:bg-blue-50 dark:hover:bg-blue-900/30 text-[10px] font-mono text-gray-700 dark:text-gray-300 transition-all"
                    >
                      <span>{{ item.steps ?? lazyStrings.ChatMediaShelf__not_available() }}</span>
                      <template v-if="copiedField === `${item.id}-steps`">
                        <CheckIcon tw-class="w-2.5 h-2.5 text-green-500" />
                      </template>
                      <CopyIcon v-else tw-class="w-2.5 h-2.5 opacity-0 group-hover/field:opacity-100 text-blue-500" />
                    </button>
                  </div>

                  <!-- Seed -->
                  <div tw-class="flex items-center justify-between group/field">
                    <div tw-class="flex items-center gap-1.5 text-[9px] font-bold text-gray-500">
                      <HashIcon tw-class="w-2.5 h-2.5" />
                      <span>{{ lazyStrings.ChatMediaShelf__seed() }}</span>
                    </div>
                    <button
                      @click="copyField({ text: item.seed, field: 'seed' })"
                      tw-class="flex items-center gap-1.5 px-1.5 py-0.5 rounded hover:bg-blue-50 dark:hover:bg-blue-900/30 text-[10px] font-mono text-gray-700 dark:text-gray-300 transition-all"
                    >
                      <span tw-class="truncate max-w-[60px]">{{ item.seed ?? lazyStrings.ChatMediaShelf__not_available() }}</span>
                      <template v-if="copiedField === `${item.id}-seed`">
                        <CheckIcon tw-class="w-2.5 h-2.5 text-green-500" />
                      </template>
                      <CopyIcon v-else tw-class="w-2.5 h-2.5 opacity-0 group-hover/field:opacity-100 text-blue-500" />
                    </button>
                  </div>

                  <!-- Model -->
                  <div tw-class="flex flex-col gap-1 group/field">
                    <div tw-class="flex items-center gap-1.5 text-[9px] font-bold text-gray-500">
                      <CpuIcon tw-class="w-2.5 h-2.5" />
                      <span>{{ lazyStrings.ChatMediaShelf__model() }}</span>
                    </div>
                    <button
                      @click="copyField({ text: item.model, field: 'model' })"
                      tw-class="flex items-center justify-between w-full px-1.5 py-0.5 rounded hover:bg-blue-50 dark:hover:bg-blue-900/30 text-[9px] font-mono text-gray-700 dark:text-gray-300 transition-all text-left"
                    >
                      <span tw-class="truncate">{{ item.model ?? lazyStrings.ChatMediaShelf__not_available() }}</span>
                      <template v-if="copiedField === `${item.id}-model`">
                        <CheckIcon tw-class="w-2.5 h-2.5 text-green-500 shrink-0" />
                      </template>
                      <CopyIcon v-else tw-class="w-2.5 h-2.5 opacity-0 group-hover/field:opacity-100 text-blue-500 shrink-0" />
                    </button>
                  </div>
                </div>
              </div>

              <!-- Bottom Overlay: Index Badge -->
              <div tw-class="absolute bottom-2 left-2 z-20">
                <div tw-class="px-1.5 py-0.5 bg-black/50 backdrop-blur-md rounded text-[9px] font-bold text-white shadow-sm border border-white/10">
                  {{ item.index }} / {{ item.total }}
                </div>
              </div>
            </div>
          </div>
        </div>
      </template>
    </div>
  </div>
</template>

<style scoped>
.no-scrollbar::-webkit-scrollbar {
  display: none;
}
.no-scrollbar {
  -ms-overflow-style: none;
  scrollbar-width: none;
}
</style>
