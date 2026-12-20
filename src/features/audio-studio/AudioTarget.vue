<script setup lang="ts">
import { computed, useId } from 'vue';
import { useRouter } from 'vue-router';
import { LaptopIcon, NetworkIcon, RefreshCwIcon, SettingsIcon } from 'lucide-vue-next';
import SettingsSelect from '@/components/SettingsSelect.vue';
import { lazyStrings } from '@/strings';
import type { AudioTargetView } from './audio-target';

const props = defineProps<{ target: AudioTargetView, busy: boolean }>();
const router = useRouter();
const id = useId();
const options = computed(() => [
  { value: 'local', label: lazyStrings.AudioTarget__this_device() },
  ...props.target.peers.value.map(({ entry, value, peerPublicKey }) => ({
    value,
    label: 'Naidan RPC / ' + entry.registration.label,
    detail: peerPublicKey.slice(0, 8),
  })),
  ...(props.target.remote.value && !props.target.selected.value
    ? [{ value: props.target.selection.value, label: lazyStrings.AudioTarget__connection_unavailable(), disabled: true }]
    : []),
]);

function manage(): void {
  void router.push({ query: { ...router.currentRoute.value.query, settings: 'naidan-rpc' } });
}

defineExpose({ ...((__BUILD_MODE_IS_TEST__ && { TEST_ONLY: {} }) || {}) });
</script>

<template>
  <div v-if="target.enabled.value || target.remote.value || !target.localAvailable" tw-class="flex min-w-0 flex-col gap-1.5 text-xs">
    <template v-if="target.enabled.value || target.remote.value">
      <label :for="id" tw-class="font-medium">{{ lazyStrings.AudioTarget__compute_with() }}</label>
      <div tw-class="flex min-w-0 items-center gap-1">
        <SettingsSelect :id="id" :model-value="target.selection.value" :options="options"
                        :label="lazyStrings.AudioTarget__compute_with()" :disabled="busy" size="compact" presentation="toolbar"
                        :menu-width-rem="20" @update:model-value="target.choose({ value: $event })">
          <template #leading>
            <NetworkIcon v-if="target.remote.value" aria-hidden="true" :size="15" tw-class="text-blue-600 dark:text-blue-400" />
            <LaptopIcon v-else aria-hidden="true" :size="15" tw-class="text-gray-500 dark:text-gray-400" />
          </template>
        </SettingsSelect>
        <button v-if="target.connected.value" type="button" :disabled="busy || target.loading.value" @click="target.refresh()"
                :title="lazyStrings.AudioTarget__refresh_models()" :aria-label="lazyStrings.AudioTarget__refresh_models()"
                tw-class="shrink-0 rounded-lg p-2 text-gray-500 transition-colors enabled:hover:bg-gray-100 disabled:opacity-50 dark:text-gray-400 dark:enabled:hover:bg-gray-700">
          <RefreshCwIcon aria-hidden="true" :size="15" :tw-class="target.loading.value ? 'motion-safe:animate-spin' : ''" />
        </button>
        <button v-if="target.enabled.value" type="button" @click="manage" :title="lazyStrings.naidanRpc__manage()" :aria-label="lazyStrings.naidanRpc__manage()"
                tw-class="shrink-0 rounded-lg p-2 text-gray-500 transition-colors hover:bg-gray-100 dark:text-gray-400 dark:hover:bg-gray-700">
          <SettingsIcon aria-hidden="true" :size="15" />
        </button>
      </div>
    </template>
    <div v-if="target.remote.value || !target.localAvailable" role="status" tw-class="leading-5 text-gray-500 dark:text-gray-400">
      <template v-if="!target.remote.value">{{ lazyStrings.AudioTarget__local_audio_unavailable_in_portable_html() }}</template>
      <template v-else-if="!target.enabled.value">{{ lazyStrings.naidanRpc__enable_first() }}</template>
      <template v-else-if="!target.connected.value">{{ lazyStrings.AudioTarget__connect_in_rpc_settings() }}</template>
      <template v-else-if="target.failed.value">{{ lazyStrings.AudioTarget__could_not_load_models() }}</template>
      <template v-else-if="target.loading.value">{{ lazyStrings.AudioTarget__loading_models() }}</template>
      <template v-else-if="target.listOnly.value">{{ lazyStrings.AudioTarget__not_allowed_on_selected_device() }}</template>
      <template v-else-if="!target.ready.value">{{ lazyStrings.AudioTarget__no_models_available() }}</template>
      <template v-else>{{ lazyStrings.AudioTarget__input_sent_to_selected_device() }}</template>
    </div>
  </div>
</template>
