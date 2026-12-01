<script setup lang="ts">
defineProps<{ label: string | undefined, format: 'text' | 'code', rows?: number }>();
const value = defineModel<string>({ required: true });
defineExpose({ ...((__BUILD_MODE_IS_TEST__ && { TEST_ONLY: {} }) || {}) });
</script>

<template>
  <label tw-class="grid min-w-0 gap-1 text-xs font-medium text-gray-600 dark:text-gray-400">
    <span>{{ label }}</span>
    <textarea
      v-if="rows !== undefined"
      v-model="value"
      :rows="rows"
      spellcheck="false"
      :tw-class="['min-h-16 w-full resize-y rounded-lg border border-gray-200/80 bg-gray-50/80 px-2.5 py-2 text-sm font-normal leading-relaxed text-gray-800 outline-none transition-colors hover:border-gray-300 focus:border-blue-400 focus:bg-white focus:ring-2 focus:ring-blue-500/15 dark:border-gray-700/80 dark:bg-gray-950/35 dark:text-gray-200 dark:hover:border-gray-600 dark:focus:border-blue-500/60 dark:focus:bg-gray-950/60', format === 'code' && 'font-mono']"
    />
    <input
      v-else
      v-model="value"
      type="text"
      :spellcheck="format === 'text'"
      :tw-class="['min-h-8 w-full min-w-0 appearance-none rounded-lg border border-gray-200/80 bg-gray-50/80 px-2.5 py-1.5 text-sm font-normal text-gray-800 outline-none transition-colors hover:border-gray-300 focus:border-blue-400 focus:bg-white focus:ring-2 focus:ring-blue-500/15 dark:border-gray-700/80 dark:bg-gray-950/35 dark:text-gray-200 dark:hover:border-gray-600 dark:focus:border-blue-500/60 dark:focus:bg-gray-950/60', format === 'code' && 'font-mono']"
    />
    <slot />
  </label>
</template>
