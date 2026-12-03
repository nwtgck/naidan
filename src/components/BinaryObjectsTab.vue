<script setup lang="ts">
import { ref, onMounted, onUnmounted, computed, watch, nextTick } from 'vue';
import { storageService } from '@/storage/service';
import type { BinaryObject } from '@/01-models/types';
import {
  SearchIcon, ArrowUpIcon, ArrowDownIcon, DownloadIcon,
  EyeIcon, HardDriveIcon,
  Trash2Icon, RefreshCwIcon, LayoutGridIcon, ListIcon, FileIcon,
} from 'lucide-vue-next';
import { Semaphore } from '@/utils/concurrency';
import { defineAsyncComponentAndLoadOnMounted } from '@/utils/vue';
// Lazily load the preview modal since it's only shown after user interaction, but prefetch it when idle.
const BinaryObjectPreviewModal = defineAsyncComponentAndLoadOnMounted({ loader: () => import('./BinaryObjectPreviewModal.vue') });
import { useImagePreview } from '@/composables/useImagePreview';
import { useBinaryActions } from '@/composables/useBinaryActions';
import { idToRaw, toBinaryObjectId } from '@/01-models/ids';
import type { BinaryObjectId } from '@/01-models/ids';
import { lazyStrings } from '@/strings';

const objects = ref<BinaryObject[]>([]);
const isLoading = ref(true);
const searchQuery = ref('');
const sortBy = ref<'createdAt' | 'name' | 'size' | 'mimeType'>('createdAt');
const sortOrder = ref<'asc' | 'desc'>('desc');
const viewMode = ref<'table' | 'grid'>('table');

const { state: previewState, openPreview, closePreview } = useImagePreview();
const { deleteBinaryObject, downloadBinaryObject } = useBinaryActions();

// Incremental rendering
const displayLimit = ref(60); // Start with a bit more
const loadMoreSentinel = ref<HTMLElement | null>(null);
const isAddingItems = ref(false);

// Limit concurrent image processing to keep UI responsive
const thumbnailSemaphore = new Semaphore({ maxConcurrency: 2 }); // Reduced slightly for better scroll priority

const fetchObjects = async () => {
  unavailableThumbnails.value.clear();
  isLoading.value = true;
  const newObjects: BinaryObject[] = [];
  try {
    const iterable = storageService.listBinaryObjects();
    for await (const obj of iterable) {
      newObjects.push(obj);
    }
    objects.value = newObjects;
    displayLimit.value = 60;
  } catch (error) {
    console.error('Failed to fetch binary objects:', error);
  } finally {
    isLoading.value = false;
  }
};

const loadMore = () => {
  if (isAddingItems.value) {
    return;
  }
  if (displayLimit.value < filteredObjects.value.length) {
    isAddingItems.value = true;
    displayLimit.value += 60; // Larger increments = fewer layout passes
    setTimeout(() => {
      isAddingItems.value = false;
    }, 200);
  }
};

const filteredObjects = computed(() => {
  let result = [...objects.value];

  if (searchQuery.value) {
    const q = searchQuery.value.toLowerCase();
    result = result.filter((f) => {
      const displayName = f.name || lazyStrings.binaryObjects__unnamed();
      return (
        displayName?.toLowerCase().includes(q) === true ||
        idToRaw({ id: f.id }).toLowerCase().includes(q) ||
        f.mimeType.toLowerCase().includes(q)
      );
    });
  }

  const collator = new Intl.Collator(undefined, { numeric: true, sensitivity: 'base' });

  result.sort((a, b) => {
    let cmp = 0;
    switch (sortBy.value) {
    case 'createdAt':
      cmp = a.createdAt - b.createdAt;
      break;
    case 'size':
      cmp = a.size - b.size;
      break;
    case 'mimeType':
      cmp = collator.compare(a.mimeType, b.mimeType);
      break;
    case 'name':
    default:
      cmp = collator.compare(a.name || '', b.name || '');
      break;
    }
    const cmpResult = (() => {
      switch (sortOrder.value) {
      case 'asc': return cmp;
      case 'desc': return -cmp;
      default: {
        const _ex: never = sortOrder.value;
        console.error('Unhandled sort order:', _ex);
        return cmp;
      }
      }
    })();
    return cmpResult;
  });

  return result;
});

const renderedObjects = computed(() => {
  return filteredObjects.value.slice(0, displayLimit.value);
});

// Fast O(1) lookup
const objectMap = computed(() => {
  const map = new Map<BinaryObjectId, BinaryObject>();
  for (const obj of objects.value) {
    map.set(obj.id, obj);
  }
  return map;
});

// Reset display limit when filtering or sorting changes
watch([searchQuery, sortBy, sortOrder], () => {
  displayLimit.value = 60;
});

const handleSort = ({ key }: { key: typeof sortBy.value }) => {
  if (sortBy.value === key) {
    sortOrder.value = (() => {
      switch (sortOrder.value) {
      case 'asc': return 'desc';
      case 'desc': return 'asc';
      default: {
        const _ex: never = sortOrder.value;
        return _ex;
      }
      }
    })();
  } else {
    sortBy.value = key;
    sortOrder.value = (() => {
      switch (key) {
      case 'createdAt':
      case 'size':
        return 'desc';
      case 'name':
      case 'mimeType':
        return 'asc';
      default: {
        const _ex: never = key;
        return _ex;
      }
      }
    })();
  }
};

const formatSize = ({ bytes }: { bytes: number }) => {
  if (bytes === 0) {
    return '0 B';
  }
  const k = 1024;
  const sizes = ['B', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
};

const formatDate = ({ timestamp }: { timestamp: number }) => {
  return new Date(timestamp).toLocaleString();
};

const handleDownload = async ({ obj }: { obj: BinaryObject }) => {
  if (!unavailableThumbnails.value.has(obj.id)) {
    await downloadBinaryObject({ obj, memoryBlob: undefined });
  }
};

const handlePreview = ({ obj }: { obj: BinaryObject }) => {
  if (!unavailableThumbnails.value.has(obj.id)) {
    openPreview({ objects: filteredObjects.value.map(object => ({ ...object, memoryBlob: undefined })), initialId: obj.id });
  }
};

const handleDelete = async ({ obj }: { obj: BinaryObject }) => {
  const success = await deleteBinaryObject({ id: obj.id });
  if (success) {
    objects.value = objects.value.filter(o => o.id !== obj.id);
  }
};

// Thumbnail Management
const thumbnails = ref(new Map<BinaryObjectId, string>()); // Values are Object URLs
const thumbnailReads = new Map<BinaryObjectId, ReturnType<typeof storageService.beginBinaryObjectRead>>();
const unavailableThumbnails = ref(new Set<BinaryObjectId>());
const visibleIds = new Set<string>(); // Not reactive for performance
const thumbnailCount = ref(0);
let disposed = false;

function clearThumbnail({ id }: { id: BinaryObjectId }): void {
  const url = thumbnails.value.get(id);
  if (url !== undefined) {
    URL.revokeObjectURL(url);
    thumbnails.value.delete(id);
    thumbnailCount.value--;
  }
}

function releaseThumbnail({ id }: { id: BinaryObjectId }): void {
  thumbnailReads.get(id)?.release();
  thumbnailReads.delete(id);
  unavailableThumbnails.value.delete(id);
  clearThumbnail({ id });
}

const createThumbnail = ({ blob, size = 120 }: { blob: Blob, size?: number }): Promise<Blob> => {
  return new Promise((resolve, reject) => {
    const img = new Image();
    const url = URL.createObjectURL(blob);
    img.onload = () => {
      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        URL.revokeObjectURL(url);
        reject(new Error('Canvas context not available'));
        return;
      }

      let width = img.width;
      let height = img.height;
      if (width > height) {
        if (width > size) {
          height *= size / width;
          width = size;
        }
      } else {
        if (height > size) {
          width *= size / height;
          height = size;
        }
      }

      canvas.width = width;
      canvas.height = height;
      try {
        ctx.drawImage(img, 0, 0, width, height);
        canvas.toBlob((thumbnailBlob) => {
          if (thumbnailBlob) {
            resolve(thumbnailBlob);
          } else {
            reject(new Error('Canvas toBlob failed'));
          }
        }, 'image/jpeg', 0.7);
      } catch (error) {
        reject(error);
      } finally {
        URL.revokeObjectURL(url);
      }
    };
    img.onerror = (e) => {
      URL.revokeObjectURL(url);
      reject(e);
    };
    img.src = url;
  });
};

const loadThumbnail = async ({ obj }: { obj: BinaryObject }) => {
  const { id } = obj;
  if (disposed || thumbnailReads.get(id)?.isCurrent() || unavailableThumbnails.value.has(id)) {
    return;
  }
  if (!obj.mimeType.startsWith('image/')) {
    return;
  }
  releaseThumbnail({ id });

  let read: ReturnType<typeof storageService.beginBinaryObjectRead> | undefined;
  try {
    const currentRead = storageService.beginBinaryObjectRead({
      binaryObjectId: id,
      onInvalidate({ reason }) {
        if (thumbnailReads.get(id) !== currentRead) {
          return;
        }
        switch (reason) {
        case 'deleted':
          clearThumbnail({ id });
          if (visibleIds.has(idToRaw({ id }))) {
            unavailableThumbnails.value.add(id);
          } else {
            releaseThumbnail({ id });
          }
          break;
        case 'provider-replaced':
          releaseThumbnail({ id });
          void nextTick(() => {
            const current = objectMap.value.get(id);
            if (current !== undefined && visibleIds.has(idToRaw({ id }))) {
              void loadThumbnail({ obj: current });
            }
          });
          break;
        default: throw new Error(String(reason satisfies never));
        }
      },
    });
    read = currentRead;
    thumbnailReads.set(id, currentRead);
    await thumbnailSemaphore.run({
      task: async () => {
        const blob = await currentRead.readFile();
        if (!blob || !currentRead.isCurrent()) {
          return;
        }
        const scheduleWork: typeof window.requestIdleCallback = window.requestIdleCallback || ((cb) => setTimeout(cb, 1));
        const thumbnail = await new Promise<Blob | undefined>((resolve, reject) => {
          scheduleWork(() => {
            if (currentRead.isCurrent()) {
              void createThumbnail({ blob }).then(resolve, reject);
            } else {
              resolve(undefined);
            }
          });
        });
        if (thumbnail && currentRead.isCurrent()) {
          thumbnails.value.set(id, URL.createObjectURL(thumbnail));
          thumbnailCount.value++;
        }
      },
    });
  } catch (e) {
    if (read?.isCurrent() ?? true) {
      console.error('Failed to load thumbnail:', e);
    }
  } finally {
    if (read !== undefined && thumbnailReads.get(id) === read && !thumbnails.value.has(id)) {
      read.stopWatchingFile();
      if (!visibleIds.has(idToRaw({ id }))) {
        releaseThumbnail({ id });
      }
    }
  }
};

// Debounced memory cleanup
let cleanupTimeout: number | null = null;

const performThumbnailCleanup = () => {
  if (thumbnailCount.value <= 300) {
    return;
  }

  const idsToDelete: BinaryObjectId[] = [];
  for (const id of thumbnails.value.keys()) {
    if (!visibleIds.has(idToRaw({ id }))) {
      idsToDelete.push(id);
    }
    if (thumbnailCount.value - idsToDelete.length <= 200) {
      break;
    }
  }

  for (const id of idsToDelete) {
    releaseThumbnail({ id });
  }
};

// Intersection Observers
let itemObserver: IntersectionObserver | null = null;
let sentinelObserver: IntersectionObserver | null = null;
const observedElements = new WeakSet<HTMLElement>();

onMounted(() => {
  fetchObjects();

  // 1. Sentinel
  sentinelObserver = new IntersectionObserver((entries) => {
    const entry = entries[0];
    if (entry?.isIntersecting && !isLoading.value) {
      loadMore();
    }
  }, { threshold: 0, rootMargin: '800px' });

  watch(loadMoreSentinel, (el) => {
    if (el) {
      sentinelObserver?.observe(el);
    }
  }, { immediate: true });

  // 2. Individual items
  itemObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      const target = entry.target as HTMLElement;
      const id = target.dataset.id;
      if (!id) {
        return;
      }

      if (entry.isIntersecting) {
        visibleIds.add(id);
        const obj = objectMap.value.get(toBinaryObjectId({ raw: id }));
        if (obj) {
          loadThumbnail({ obj });
        }
      } else {
        visibleIds.delete(id);
        const binaryObjectId = toBinaryObjectId({ raw: id });
        if (thumbnailReads.get(binaryObjectId)?.isCurrent() === false) {
          releaseThumbnail({ id: binaryObjectId });
        }
        if (thumbnailCount.value > 300) {
          if (cleanupTimeout) {
            clearTimeout(cleanupTimeout);
          }
          cleanupTimeout = window.setTimeout(performThumbnailCleanup, 3000);
        }
      }
    });
  }, { threshold: 0, rootMargin: '1000px 0px' }); // Generous margin for items
});

onUnmounted(() => {
  disposed = true;
  itemObserver?.disconnect();
  sentinelObserver?.disconnect();
  if (cleanupTimeout !== null) {
    clearTimeout(cleanupTimeout);
  }
  for (const id of thumbnailReads.keys()) {
    releaseThumbnail({ id });
  }
  for (const id of thumbnails.value.keys()) {
    releaseThumbnail({ id });
  }
});

const registerObserver = ({ el, id }: { el: HTMLElement | null, id: string }) => {
  if (el && itemObserver && !observedElements.has(el)) {
    el.dataset.id = id;
    itemObserver.observe(el);
    observedElements.add(el);
  }
};

// Cleanup on data removal
watch(objects, (newObjs, oldObjs) => {
  const newIds = new Set<BinaryObjectId>(newObjs.map(object => object.id));
  if (oldObjs) {
    for (const oldObj of oldObjs) {
      if (!newIds.has(oldObj.id)) {
        releaseThumbnail({ id: oldObj.id });
      }
    }
  }
});

defineExpose({
  ...((__BUILD_MODE_IS_TEST__ && {
    TEST_ONLY: {
      // Export internal state and logic used only for testing here. Do not reference these in production logic.
      thumbnailCount,
      displayLimit,
      thumbnails,
    },
  }) || {}),
});
</script>

<template>
  <div class="animate-in fade-in slide-in-from-bottom-2" tw-class="space-y-6 duration-400">
    <!-- Header Section -->
    <div tw-class="flex flex-col gap-6">
      <div tw-class="flex items-center justify-between border-b border-gray-100 dark:border-gray-800 pb-4">
        <div tw-class="flex items-center gap-3">
          <div tw-class="p-2 bg-blue-50 dark:bg-blue-900/20 rounded-xl">
            <HardDriveIcon tw-class="w-5 h-5 text-blue-500" />
          </div>
          <div>
            <div tw-class="flex items-center gap-2">
              <h2 tw-class="text-lg font-bold text-gray-800 dark:text-white tracking-tight">{{ lazyStrings.binaryObjects__binary_objects() }}</h2>
              <span
                data-testid="binary-objects-count"
                tw-class="px-2 py-0.5 text-[10px] font-bold bg-gray-100 dark:bg-gray-800 text-gray-500 dark:text-gray-400 rounded-full"
              >
                {{ filteredObjects.length }} / {{ objects.length }}
              </span>
            </div>
            <p tw-class="text-xs font-medium text-gray-500 dark:text-gray-400">{{ lazyStrings.binaryObjects__manage_persisted_files() }}</p>
          </div>
        </div>

        <div tw-class="flex items-center gap-2">
          <div tw-class="bg-gray-100 dark:bg-gray-800 rounded-xl p-1 flex">
            <button
              @click="viewMode = 'grid'"
              :tw-class="['p-1.5 rounded-lg transition-all', viewMode === 'grid' ? 'bg-white dark:bg-gray-700 shadow-sm text-blue-500' : 'text-gray-400 hover:text-gray-600']"
              data-testid="view-mode-grid"
            >
              <LayoutGridIcon tw-class="w-4 h-4" />
            </button>
            <button
              @click="viewMode = 'table'"
              :tw-class="['p-1.5 rounded-lg transition-all', viewMode === 'table' ? 'bg-white dark:bg-gray-700 shadow-sm text-blue-500' : 'text-gray-400 hover:text-gray-600']"
              data-testid="view-mode-table"
            >
              <ListIcon tw-class="w-4 h-4" />
            </button>
          </div>
          <button
            @click="fetchObjects"
            :tw-class="['p-2 text-gray-400 hover:text-blue-500 transition-colors', { 'animate-spin': isLoading }]"
            data-testid="refresh-objects"
          >
            <RefreshCwIcon tw-class="w-4 h-4" />
          </button>
        </div>
      </div>

      <!-- Controls -->
      <div tw-class="flex gap-4">
        <div tw-class="relative flex-1 group">
          <SearchIcon tw-class="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 group-focus-within:text-blue-500 transition-colors" />
          <input
            v-model="searchQuery"
            type="text"
            :placeholder="lazyStrings.binaryObjects__search_by_name_id_or_type()"
            tw-class="w-full pl-10 pr-4 py-2.5 bg-gray-50/50 dark:bg-gray-800/30 border border-gray-100 dark:border-gray-700 rounded-2xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all dark:text-gray-200"
            data-testid="binary-search-input"
          >
        </div>
      </div>
    </div>

    <!-- Main Content -->
    <div tw-class="bg-white dark:bg-gray-900 border border-gray-100 dark:border-gray-800 rounded-3xl overflow-hidden shadow-sm transition-all duration-300">
      <!-- Table View -->
      <div v-if="viewMode === 'table'" tw-class="overflow-x-auto">
        <table tw-class="w-full text-left border-collapse min-w-[700px]">
          <thead>
            <tr tw-class="bg-gray-50/50 dark:bg-black/20 border-b border-gray-100 dark:border-gray-800 sticky top-0 z-10">
              <th data-testid="binary-sort-name" @click="handleSort({ key: 'name' })" tw-class="px-6 py-3 cursor-pointer hover:bg-gray-100/50 dark:hover:bg-white/5 transition-colors group">
                <div tw-class="flex items-center gap-2 text-[10px] font-bold text-gray-400 tracking-widest">
                  {{ lazyStrings.binaryObjects__name() }}
                  <span :tw-class="['transition-opacity', sortBy === 'name' ? 'opacity-100' : 'opacity-0 group-hover:opacity-50']">
                    <ArrowUpIcon v-if="sortBy === 'name' && sortOrder === 'asc'" tw-class="w-3 h-3 text-blue-500" />
                    <ArrowDownIcon v-else tw-class="w-3 h-3 text-blue-500" />
                  </span>
                </div>
              </th>
              <th @click="handleSort({ key: 'size' })" tw-class="px-6 py-3 cursor-pointer hover:bg-gray-100/50 dark:hover:bg-white/5 transition-colors group">
                <div tw-class="flex items-center gap-2 text-[10px] font-bold text-gray-400 tracking-widest">
                  {{ lazyStrings.binaryObjects__size() }}
                  <span :tw-class="['transition-opacity', sortBy === 'size' ? 'opacity-100' : 'opacity-0 group-hover:opacity-50']">
                    <ArrowUpIcon v-if="sortBy === 'size' && sortOrder === 'asc'" tw-class="w-3 h-3 text-blue-500" />
                    <ArrowDownIcon v-else tw-class="w-3 h-3 text-blue-500" />
                  </span>
                </div>
              </th>
              <th @click="handleSort({ key: 'createdAt' })" tw-class="px-6 py-3 cursor-pointer hover:bg-gray-100/50 dark:hover:bg-white/5 transition-colors group">
                <div tw-class="flex items-center gap-2 text-[10px] font-bold text-gray-400 tracking-widest">
                  {{ lazyStrings.binaryObjects__date() }}
                  <span :tw-class="['transition-opacity', sortBy === 'createdAt' ? 'opacity-100' : 'opacity-0 group-hover:opacity-50']">
                    <ArrowUpIcon v-if="sortBy === 'createdAt' && sortOrder === 'asc'" tw-class="w-3 h-3 text-blue-500" />
                    <ArrowDownIcon v-else tw-class="w-3 h-3 text-blue-500" />
                  </span>
                </div>
              </th>
              <th tw-class="px-6 py-3 text-right"></th>
            </tr>
          </thead>
          <tbody tw-class="divide-y divide-gray-50 dark:divide-gray-800">
            <tr v-if="isLoading && objects.length === 0">
              <td colspan="4" tw-class="px-6 py-12 text-center opacity-40 italic text-sm">{{ lazyStrings.binaryObjects__loading_objects() }}</td>
            </tr>
            <tr v-else-if="filteredObjects.length === 0">
              <td colspan="4" tw-class="px-6 py-12 text-center opacity-40 italic text-sm">{{ lazyStrings.binaryObjects__no_objects_found() }}</td>
            </tr>
            <tr
              v-for="obj in renderedObjects"
              :key="idToRaw({ id: obj.id })"
              :ref="el => registerObserver({ el: el as HTMLElement, id: idToRaw({ id: obj.id }) })"
              @click="handlePreview({ obj })"
              tw-class="group cursor-pointer hover:bg-blue-50/30 dark:hover:bg-blue-900/5 transition-colors"
              :data-testid="`binary-object-row-${idToRaw({ id: obj.id })}`"
            >
              <td tw-class="px-6 py-3">
                <div tw-class="flex items-center gap-3 min-w-0">
                  <div tw-class="w-10 h-10 flex items-center justify-center bg-gray-50 dark:bg-gray-800 rounded-lg shrink-0 overflow-hidden border border-gray-100 dark:border-gray-700">
                    <img
                      v-if="thumbnails.get(obj.id)"
                      :src="thumbnails.get(obj.id)"
                      tw-class="w-full h-full object-cover"
                      :data-testid="`binary-thumbnail-${idToRaw({ id: obj.id })}`"
                    />
                    <div v-else tw-class="flex items-center justify-center w-full h-full">
                      <EyeIcon v-if="obj.mimeType.startsWith('image/')" tw-class="w-4 h-4 text-blue-500 opacity-50" />
                      <FileIcon v-else tw-class="w-4 h-4 text-gray-400" />
                    </div>
                  </div>
                  <div tw-class="flex flex-col min-w-0">
                    <span tw-class="text-sm font-bold text-gray-700 dark:text-gray-200 truncate">{{ obj.name || lazyStrings.binaryObjects__unnamed() }}</span>
                    <span tw-class="text-[9px] font-medium text-gray-400 truncate lowercase">{{ obj.mimeType }}</span>
                  </div>
                </div>
              </td>
              <td tw-class="px-6 py-3">
                <span tw-class="text-[11px] font-bold text-gray-500">{{ formatSize({ bytes: obj.size }) }}</span>
              </td>
              <td tw-class="px-6 py-3">
                <span tw-class="text-[11px] font-medium text-gray-400 whitespace-nowrap">{{ formatDate({ timestamp: obj.createdAt }) }}</span>
              </td>
              <td tw-class="px-6 py-3 text-right">
                <div tw-class="flex items-center justify-end gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                  <button
                    @click.stop="handleDownload({ obj })"
                    :disabled="unavailableThumbnails.has(obj.id)"
                    tw-class="p-2 text-gray-400 hover:text-green-500 hover:bg-green-50 dark:hover:bg-green-900/30 rounded-lg transition-colors"
                    :title="lazyStrings.binaryObjects__download()"
                    :data-testid="`download-button-${idToRaw({ id: obj.id })}`"
                  >
                    <DownloadIcon tw-class="w-4 h-4" />
                  </button>
                  <button
                    @click.stop="handleDelete({ obj })"
                    tw-class="p-2 text-gray-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-900/10 rounded-lg transition-colors"
                    :title="lazyStrings.binaryObjects__delete()"
                    :data-testid="`delete-button-${idToRaw({ id: obj.id })}`"
                  >
                    <Trash2Icon tw-class="w-4 h-4" />
                  </button>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <!-- Grid/Thumbnail View -->
      <div v-else tw-class="p-6 grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
        <div v-if="isLoading && objects.length === 0" tw-class="col-span-full py-20 text-center opacity-40 italic text-sm">{{ lazyStrings.binaryObjects__loading_objects() }}</div>
        <div v-else-if="filteredObjects.length === 0" tw-class="col-span-full py-20 text-center opacity-40 italic text-sm">{{ lazyStrings.binaryObjects__no_objects_found() }}</div>

        <div
          v-for="obj in renderedObjects"
          :key="idToRaw({ id: obj.id })"
          :ref="el => registerObserver({ el: el as HTMLElement, id: idToRaw({ id: obj.id }) })"
          @click="handlePreview({ obj })"
          tw-class="group relative aspect-square bg-gray-50 dark:bg-gray-800 rounded-2xl overflow-hidden cursor-pointer border-2 border-transparent hover:border-blue-500 hover:shadow-lg transition-all"
          :data-testid="`binary-object-grid-${idToRaw({ id: obj.id })}`"
        >
          <!-- Thumbnail -->
          <div tw-class="absolute inset-0 flex items-center justify-center p-4">
            <img
              v-if="thumbnails.get(obj.id)"
              :src="thumbnails.get(obj.id)"
              tw-class="w-full h-full object-contain transition-transform group-hover:scale-110"
              :data-testid="`binary-thumbnail-${idToRaw({ id: obj.id })}`"
            />
            <div v-else tw-class="flex flex-col items-center gap-2 opacity-40">
              <EyeIcon v-if="obj.mimeType.startsWith('image/')" tw-class="w-8 h-8 text-blue-500" />
              <FileIcon v-else tw-class="w-8 h-8 text-gray-400" />
              <span tw-class="text-[10px] font-bold truncate max-w-[80px] lowercase">{{ obj.mimeType.split('/')[1] }}</span>
            </div>
          </div>

          <!-- Overlay Info -->
          <div tw-class="absolute inset-x-0 bottom-0 p-2 bg-gradient-to-t from-black/60 to-transparent opacity-0 group-hover:opacity-100 transition-opacity">
            <p tw-class="text-[10px] font-bold text-white truncate">{{ obj.name || lazyStrings.binaryObjects__unnamed() }}</p>
            <p tw-class="text-[9px] text-white/70">{{ formatSize({ bytes: obj.size }) }}</p>
          </div>
        </div>
      </div>

      <!-- Infinite scroll sentinel -->
      <div
        ref="loadMoreSentinel"
        tw-class="h-12 w-full flex items-center justify-center border-t border-gray-50 dark:border-gray-800"
      >
        <button
          v-if="displayLimit < filteredObjects.length"
          @click="loadMore"
          tw-class="text-[10px] font-bold text-gray-400 hover:text-blue-500 transition-colors py-2 px-4 rounded-full hover:bg-gray-50 dark:hover:bg-white/5"
          data-testid="load-more-button"
        >
          {{ lazyStrings.binaryObjects__loading_more() }}
        </button>
      </div>
    </div>
    <!-- Preview Modal -->
    <BinaryObjectPreviewModal
      v-if="previewState"
      :objects="previewState.objects"
      :initial-id="previewState.initialId"
      :initial-index="previewState.initialIndex"
      @close="closePreview"
      @delete="(obj: BinaryObject) => handleDelete({ obj })"
      @download="(obj: BinaryObject) => handleDownload({ obj })"
    />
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
/* Ensure table layout is stable */
table {
  table-layout: fixed;
}
</style>
