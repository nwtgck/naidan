<script setup lang="ts">
import { ArrowDownIcon, ArrowUpIcon, CopyIcon, Trash2Icon } from 'lucide-vue-next';
import { lazyStrings } from '@/strings';

defineProps<{ first: boolean, last: boolean }>();
const emit = defineEmits<{ duplicate: [], move: [offset: -1 | 1], remove: [] }>();
defineExpose({ ...((__BUILD_MODE_IS_TEST__ && { TEST_ONLY: {} }) || {}) });
</script>

<template>
  <div tw-class="grid gap-0.5 text-xs font-medium">
    <button type="button" data-testid="duplicate-edit-part" tw-class="flex items-center gap-2 rounded-md px-2 py-1.5 text-left hover:bg-gray-100 dark:hover:bg-gray-700" @click="emit('duplicate')"><CopyIcon tw-class="h-3.5 w-3.5 text-gray-400" aria-hidden="true" />{{ lazyStrings.MessagePartsEditor__duplicate_part() }}</button>
    <button type="button" :disabled="first" data-testid="move-edit-part-up" tw-class="flex items-center gap-2 rounded-md px-2 py-1.5 text-left hover:bg-gray-100 disabled:opacity-40 dark:hover:bg-gray-700" @click="emit('move', -1)"><ArrowUpIcon tw-class="h-3.5 w-3.5 text-gray-400" aria-hidden="true" />{{ lazyStrings.MessagePartsEditor__move_part_up() }}</button>
    <button type="button" :disabled="last" data-testid="move-edit-part-down" tw-class="flex items-center gap-2 rounded-md px-2 py-1.5 text-left hover:bg-gray-100 disabled:opacity-40 dark:hover:bg-gray-700" @click="emit('move', 1)"><ArrowDownIcon tw-class="h-3.5 w-3.5 text-gray-400" aria-hidden="true" />{{ lazyStrings.MessagePartsEditor__move_part_down() }}</button>
    <slot />
    <div tw-class="my-0.5 border-t border-gray-100 dark:border-gray-700" />
    <button type="button" data-testid="remove-edit-part" tw-class="flex items-center gap-2 rounded-md px-2 py-1.5 text-left text-red-600 hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-900/25" @click="emit('remove')"><Trash2Icon tw-class="h-3.5 w-3.5" aria-hidden="true" />{{ lazyStrings.MessagePartsEditor__remove_part() }}</button>
  </div>
</template>
