<script setup lang="ts">
import { useLlamaCppBrowserSettingsTypography } from '@/features/llama-cpp-browser/composables/useLlamaCppBrowserSettingsTypography';
defineProps<{ disabled: boolean, size?: 'compact' | 'regular' | 'large', appearance?: 'secondary' | 'primary' | 'outline', tone?: 'amber', type?: 'button' | 'submit' }>();
defineSlots<{ default(): unknown }>();
const isSettingsTypography = useLlamaCppBrowserSettingsTypography();

defineExpose({ ...((__BUILD_MODE_IS_TEST__ && { TEST_ONLY: {} }) || {}) });
</script>
<template>
  <button :type="type ?? 'button'" :disabled="disabled" :tw-class="[
    'group inline-flex min-w-0 max-w-full items-center justify-center border transition-[background-color,border-color,color] duration-200 focus-visible:outline-none focus-visible:ring-2 disabled:cursor-not-allowed disabled:opacity-40 disabled:aria-pressed:opacity-100 disabled:aria-busy:cursor-progress disabled:aria-busy:opacity-100 motion-reduce:transition-none',
    tone === 'amber' ? 'focus-visible:ring-amber-500/40' : 'focus-visible:ring-blue-500/40',
    appearance === 'primary'
      ? ['rounded-xl border-gray-200/90 bg-white text-gray-800 shadow-sm shadow-gray-950/5 enabled:hover:border-blue-300/70 enabled:hover:bg-blue-50/40 enabled:active:bg-blue-50/70 dark:border-gray-700/80 dark:bg-gray-800/70 dark:shadow-black/10 dark:enabled:hover:border-blue-400/40 dark:enabled:hover:bg-gray-800 dark:enabled:active:bg-gray-700/70', isSettingsTypography ? 'dark:text-gray-300' : 'dark:text-gray-100']
      : [
        'rounded-lg border-gray-200/80 text-gray-600 hover:text-gray-900 dark:border-gray-700/70 dark:text-gray-300 dark:hover:text-gray-100',
        appearance === 'outline'
          ? 'bg-transparent hover:border-gray-300 hover:bg-gray-100 dark:hover:border-gray-600 dark:hover:bg-gray-700/50'
          : tone === 'amber'
            ? 'bg-white/70 enabled:hover:border-amber-200/80 enabled:hover:bg-amber-50/60 aria-pressed:border-amber-200/80 aria-pressed:bg-amber-50/70 aria-pressed:text-amber-700 dark:bg-gray-800/50 dark:enabled:hover:border-amber-500/30 dark:enabled:hover:bg-amber-500/10 dark:aria-pressed:border-amber-500/30 dark:aria-pressed:bg-amber-500/10 dark:aria-pressed:text-amber-300'
            : 'bg-white/70 hover:border-blue-200/80 hover:bg-blue-50/60 aria-pressed:border-blue-200/80 aria-pressed:bg-blue-50/70 aria-pressed:text-blue-600 dark:bg-gray-800/50 dark:hover:border-blue-500/30 dark:hover:bg-blue-500/10 dark:aria-pressed:border-blue-500/30 dark:aria-pressed:bg-blue-500/10 dark:aria-pressed:text-blue-400',
      ],
    size === 'large' ? 'min-h-12 gap-3 px-4 py-2.5 text-sm font-semibold' : size === 'regular' ? ['min-h-10 gap-2 px-4 py-2 font-medium', isSettingsTypography ? 'text-sm' : 'text-[13px]'] : ['min-h-8 gap-1.5 px-2.5 py-1.5 font-medium', isSettingsTypography ? 'text-sm' : 'text-xs'],
  ]"><slot /></button>
</template>
