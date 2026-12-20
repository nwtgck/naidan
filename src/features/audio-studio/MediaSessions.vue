<script setup lang="ts">
import { onScopeDispose, ref } from 'vue';
import { AudioLinesIcon, Trash2Icon } from 'lucide-vue-next';
import { useConfirm } from '@/composables/useConfirm';
import { ensureStrings, lazyStrings } from '@/strings';
import type { MediaNavigation } from './navigation';

const props = defineProps<{ navigation: MediaNavigation, expanded: boolean }>();
const { showConfirm } = useConfirm();
const confirming = ref(false);
let disposed = false;
onScopeDispose(() => {
  disposed = true;
});

async function confirmRemoval({ item }: { item: MediaNavigation['sessions'][number] }): Promise<void> {
  const navigation = props.navigation;
  if (confirming.value || !navigation.remove) {
    return;
  }
  confirming.value = true;
  try {
    const title = await ensureStrings.MediaSessions__delete_session();
    const message = await ensureStrings.MediaSessions__delete_session_and_its_contents({ name: item.name });
    if (disposed || navigation !== props.navigation) {
      return;
    }
    const confirmed = await showConfirm({ title, message, confirmButtonText: title, confirmButtonVariant: 'danger' });
    // IDs are local to a workspace. A route change can replace the session
    // list while the confirmation dialog is open.
    if (confirmed && !disposed && navigation === props.navigation && navigation.sessions.includes(item)) {
      navigation.remove({ id: item.id });
    }
  } finally {
    confirming.value = false;
  }
}

defineExpose({ ...((__BUILD_MODE_IS_TEST__ && { TEST_ONLY: {} }) || {}) });
</script>

<template>
  <nav :aria-label="lazyStrings.MediaSessions__sessions()" data-testid="studio-sessions" :tw-class="['min-h-0 flex-1 space-y-1 overflow-y-auto overscroll-y-contain py-3', expanded ? 'px-3' : 'px-1']">
    <h2 v-if="expanded" tw-class="mb-2 px-2 text-[11px] font-medium text-gray-500 dark:text-gray-400">{{ lazyStrings.MediaSessions__sessions() }}</h2>
    <div v-for="item in navigation.sessions" :key="item.id" :tw-class="['flex items-center rounded-xl transition-colors motion-reduce:transition-none', item.id === navigation.selected ? 'bg-blue-50 text-blue-700 dark:bg-blue-500/10 dark:text-blue-300' : 'text-gray-600 hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-gray-800']">
      <button type="button" :aria-current="item.id === navigation.selected ? 'page' : undefined" :title="item.name" :aria-label="item.name" :data-testid="'studio-session-' + item.id"
              :tw-class="['flex min-h-9 min-w-0 flex-1 items-center gap-2.5 rounded-xl p-2 text-xs font-medium focus-visible:outline-2 focus-visible:outline-blue-500', { 'justify-center': !expanded }]"
              @click="navigation.open({ id: item.id })">
        <AudioLinesIcon aria-hidden="true" tw-class="h-4 w-4 shrink-0" /><span v-if="expanded" tw-class="truncate">{{ item.name }}</span>
      </button>
      <button v-if="expanded && navigation.remove" type="button" :disabled="confirming" :title="lazyStrings.MediaSessions__delete_session()" :aria-label="lazyStrings.MediaSessions__delete_session()" :aria-description="item.name" :data-testid="'studio-delete-session-' + item.id"
              tw-class="mr-1 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-gray-400 transition-colors hover:bg-red-50 hover:text-red-500 focus-visible:outline-2 focus-visible:outline-red-500 motion-reduce:transition-none dark:hover:bg-red-500/10"
              @click="confirmRemoval({ item })">
        <Trash2Icon aria-hidden="true" tw-class="h-3.5 w-3.5" />
      </button>
    </div>
  </nav>
</template>
