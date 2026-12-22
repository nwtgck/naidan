<script setup lang="ts">
import { onUnmounted, useTemplateRef } from 'vue';
import { useFileExplorer } from '@/features/file-explorer/composables/useFileExplorer';
import type { FileExplorerProps } from '@/features/file-explorer/logic/types';
import FileExplorerSession from './FileExplorerSession.vue';

const props = defineProps<FileExplorerProps>();
const view = useTemplateRef<InstanceType<typeof FileExplorerSession>>('view');

function allowClose(): Promise<boolean> {
  return view.value?.allowClose() ?? Promise.resolve(true);
}

defineExpose({
  allowClose,
  ...((__BUILD_MODE_IS_TEST__ && {
    TEST_ONLY: {
      // Export internal state and logic used only for testing here. Do not reference these in production logic.
    },
  }) || {}),
});

// The modal can close while the worker is still starting.
let unmounted = false;
let disposeResources: (() => void) | undefined;
onUnmounted(() => {
  unmounted = true;
  disposeResources?.();
});

const prepared = await useFileExplorer({
  root: props.root,
  remoteMounts: props.remoteMounts,
  initialViewMode: props.initialViewMode,
  initialPreviewVisibility: props.initialPreviewVisibility,
  initialPath: props.initialPath,
  initialLocked: props.initialLocked,
});

disposeResources = () => {
  prepared._preview.dispose();
  prepared.context.directoryDownload.dispose();
  prepared.context.upload.dispose();
  void prepared.client.dispose();
};
if (unmounted) {
  disposeResources();
}
</script>

<template>
  <FileExplorerSession ref="view" v-bind="props" :prepared="prepared" />
</template>
