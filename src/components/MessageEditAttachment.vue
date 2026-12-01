<script setup lang="ts">
import { computed, nextTick, ref, watch } from 'vue';
import { AlertTriangleIcon, EllipsisIcon, FileIcon, Loader2Icon, PencilIcon, ReplaceIcon, XIcon } from 'lucide-vue-next';
import { idToRaw } from '@/01-models/ids';
import { lazyStrings } from '@/strings';
import { useMessageEditBinary } from '@/composables/useMessageEditBinary';
import { defineAsyncComponentAndLoadOnMounted } from '@/utils/vue';
import type { Attachment } from '@/01-models/types';
import MessageEditPartActions from './MessageEditPartActions.vue';
import MessageEditPopover from './MessageEditPopover.vue';
import MessageEditTextField from './MessageEditTextField.vue';

const ImageEditor = defineAsyncComponentAndLoadOnMounted({ loader: () => import('./ImageEditor.vue') });
const attachment = defineModel<Attachment>({ required: true });
const emit = defineEmits<{ remove: [], replace: [file: File], imageEdited: [blob: Blob], duplicate: [], move: [offset: -1 | 1] }>();
defineProps<{ compact: boolean, disabled?: boolean, first: boolean, last: boolean }>();
const binaryId = computed(() => {
  const current = attachment.value;
  switch (current.status) {
  case 'persisted': return current.binaryObjectId;
  case 'memory':
  case 'missing': return undefined;
  default: throw new Error(String(current satisfies never));
  }
});
const { blob, reading } = useMessageEditBinary({ binaryId });
const isImage = computed(() => attachment.value.mimeType.startsWith('image/'));
const attachmentMissing = computed(() => {
  const current = attachment.value;
  switch (current.status) {
  case 'missing': return true;
  case 'persisted': return !reading.value && blob.value === undefined;
  case 'memory': return current.blob === undefined;
  default: throw new Error(String(current satisfies never));
  }
});
const previewUrl = ref<string>();
const replacing = ref<HTMLInputElement>();
const editing = ref(false);
const imageDialog = ref<HTMLDialogElement>();
const imageEditor = ref<InstanceType<typeof ImageEditor>>();
let imageOpener: HTMLElement | undefined;
const previewBlob = computed(() => {
  if (!isImage.value) {
    return undefined;
  }
  const current = attachment.value;
  switch (current.status) {
  case 'memory': return current.blob;
  case 'persisted': return blob.value;
  case 'missing': return undefined;
  default: throw new Error(String(current satisfies never));
  }
});

watch(previewBlob, (image, _old, onCleanup) => {
  if (!image) {
    previewUrl.value = undefined;
    if (editing.value) {
      closeImage();
    }
    return;
  }
  const url = URL.createObjectURL(image);
  previewUrl.value = url;
  onCleanup(() => URL.revokeObjectURL(url));
}, { immediate: true });

watch(imageDialog, dialog => {
  if (dialog) {
    if (typeof dialog.showModal === 'function') {
      dialog.showModal();
    } else {
      dialog.open = true;
      dialog.focus();
    }
  }
}, { flush: 'post' });

function openImage({ opener }: { opener: EventTarget | null }) {
  const target = opener ?? document.activeElement;
  imageOpener = target instanceof HTMLElement ? target : undefined;
  editing.value = true;
}

function closeImage() {
  const opener = imageOpener;
  imageOpener = undefined;
  editing.value = false;
  void nextTick(() => {
    if (!editing.value && opener?.isConnected) {
      opener.focus();
    }
  });
}

function cancelImageDialog() {
  if (imageEditor.value) {
    imageEditor.value.requestClose();
  } else {
    closeImage();
  }
}

function replace({ event }: { event: Event }) {
  const input = event.currentTarget;
  if (input instanceof HTMLInputElement) {
    const file = input.files?.[0];
    input.value = '';
    if (file) {
      emit('replace', file);
    }
  }
}

function saveImage({ blob: edited }: { blob: Blob }) {
  closeImage();
  emit('imageEdited', edited);
}


defineExpose({
  ...((__BUILD_MODE_IS_TEST__ && {
    TEST_ONLY: {
      // Export internal state and logic used only for testing here. Do not reference these in production logic.
      // ESLint-required for defineExpose.
    },
  }) || {}),
});
</script>

<template>
  <div data-testid="edit-attachment" tw-class="min-w-0 max-w-full">
    <div v-if="attachmentMissing" :data-testid="isImage ? 'edit-image-missing' : 'edit-file-missing'" tw-class="flex min-h-[4.5rem] flex-col justify-center gap-1 rounded-lg bg-gray-100 px-2 py-1.5 text-xs leading-tight text-gray-600 dark:bg-gray-950/35 dark:text-gray-300">
      <AlertTriangleIcon tw-class="h-4 w-4 shrink-0 text-amber-500" aria-hidden="true" />
      <span v-if="isImage" tw-class="[overflow-wrap:anywhere]">{{ lazyStrings.MessageItem__image_missing({ fileName: attachment.originalName, fileSize: `${attachment.size.toLocaleString()} B` }) }}</span>
      <span v-else>{{ lazyStrings.MessagePartsEditor__file_unavailable() }}</span>
    </div>
    <div v-else tw-class="group/thumbnail relative h-[4.5rem] overflow-hidden rounded-lg bg-gray-100 dark:bg-gray-950/40" :aria-busy="reading ? true : undefined">
      <img v-if="previewUrl" :src="previewUrl" :alt="attachment.originalName" tw-class="h-full w-full object-cover" />
      <div v-else-if="reading" tw-class="grid h-full place-items-center text-gray-400"><Loader2Icon tw-class="h-5 w-5 animate-spin motion-reduce:animate-none" aria-hidden="true" /></div>
      <div v-else tw-class="grid h-full place-items-center text-gray-400 dark:text-gray-500"><FileIcon tw-class="h-6 w-6" aria-hidden="true" /></div>
      <div tw-class="absolute right-1 top-1 flex gap-0.5">
        <button v-if="previewUrl" type="button" :aria-label="lazyStrings.ChatInput__edit_image()" :title="lazyStrings.ChatInput__edit_image()" tw-class="grid h-6 w-6 place-items-center rounded-md bg-gray-950/75 text-gray-100 hover:bg-gray-950 focus-visible:ring-2 focus-visible:ring-blue-400 sm:opacity-0 sm:group-hover/thumbnail:opacity-100 sm:group-focus-within/thumbnail:opacity-100 [@media(hover:none)]:opacity-100" @click="openImage({ opener: $event.currentTarget })">
          <PencilIcon tw-class="h-3.5 w-3.5" aria-hidden="true" />
        </button>
        <button type="button" :aria-label="lazyStrings.MessagePartsEditor__remove_part()" :title="lazyStrings.MessagePartsEditor__remove_part()" :data-testid="compact ? 'remove-history-attachment' : 'remove-edit-attachment'" tw-class="grid h-6 w-6 place-items-center rounded-md bg-gray-950/75 text-gray-100 hover:bg-red-800 focus-visible:ring-2 focus-visible:ring-blue-400" @click="emit('remove')">
          <XIcon tw-class="h-3.5 w-3.5" aria-hidden="true" />
        </button>
      </div>
    </div>
    <div tw-class="flex min-w-0 items-center gap-1 pl-0.5">
      <span v-if="!attachmentMissing || !isImage" tw-class="min-w-0 flex-1 truncate text-xs text-gray-600 dark:text-gray-300" :title="attachment.originalName">{{ attachment.originalName }}</span>
      <button v-if="attachmentMissing" type="button" :data-testid="compact ? 'remove-history-attachment' : 'remove-edit-attachment'" :aria-label="lazyStrings.MessagePartsEditor__remove_part()" :title="lazyStrings.MessagePartsEditor__remove_part()" tw-class="ml-auto grid h-7 w-7 place-items-center rounded-md text-gray-500 hover:bg-red-50 hover:text-red-600 dark:text-gray-400 dark:hover:bg-red-900/25 dark:hover:text-red-400" @click="emit('remove')"><XIcon tw-class="h-3.5 w-3.5" aria-hidden="true" /></button>
      <MessageEditPopover :disabled="disabled" :label="lazyStrings.MessagePartsEditor__part_actions()" kind="icon" align="left" :width-rem="15" data-testid="edit-part-actions">
        <template #trigger><EllipsisIcon tw-class="h-4 w-4" aria-hidden="true" /></template>
        <template #default="{ close }">
          <button v-if="previewUrl" type="button" tw-class="flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-left text-xs font-medium hover:bg-gray-100 dark:hover:bg-gray-700" @click="close({ restoreFocus: true }); openImage({ opener: null })"><PencilIcon tw-class="h-3.5 w-3.5 text-gray-400" aria-hidden="true" />{{ lazyStrings.ChatInput__edit_image() }}</button>
          <button type="button" data-testid="replace-edit-attachment" tw-class="flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-left text-xs font-medium hover:bg-gray-100 dark:hover:bg-gray-700" @click="close({ restoreFocus: true }); replacing?.click()"><ReplaceIcon tw-class="h-3.5 w-3.5 text-gray-400" aria-hidden="true" />{{ lazyStrings.MessagePartsEditor__replace_file() }}</button>
          <MessageEditPartActions :first="first" :last="last" @duplicate="close({ restoreFocus: true }); emit('duplicate')" @move="offset => { close({ restoreFocus: true, afterUpdate: true }); emit('move', offset); }" @remove="close({ restoreFocus: false }); emit('remove')">
            <div tw-class="mx-2 my-1 grid gap-1.5 border-t border-gray-100 pt-2 text-xs text-gray-500 dark:border-gray-700 dark:text-gray-400">
              <MessageEditTextField v-model="attachment.originalName" :label="lazyStrings.MessagePartsEditor__file_name()" format="text" />
              <span>{{ attachment.mimeType }} · {{ attachment.size.toLocaleString() }} B</span>
              <code tw-class="break-all">{{ idToRaw({ id: attachment.binaryObjectId }) }}</code>
            </div>
          </MessageEditPartActions>
        </template>
      </MessageEditPopover>
    </div>
    <input ref="replacing" type="file" tw-class="hidden" data-testid="replace-edit-attachment-input" @change="replace({ event: $event })" />
    <Teleport to="body">
      <dialog v-if="previewUrl && editing" ref="imageDialog" :aria-label="lazyStrings.ImageEditor__image_editor()" tw-class="fixed inset-0 z-[10000] m-0 h-full max-h-none w-full max-w-none bg-transparent p-0" @cancel.prevent="cancelImageDialog">
        <ImageEditor ref="imageEditor" :image-url="previewUrl" :file-name="attachment.originalName" :original-mime-type="attachment.mimeType" initial-output-format="original" @save="saveImage" @cancel="closeImage" />
      </dialog>
    </Teleport>
  </div>
</template>
