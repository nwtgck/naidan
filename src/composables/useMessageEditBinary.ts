import { ref, shallowRef, watch, type Ref } from 'vue';
import type { BinaryObjectId } from '@/01-models/ids';
import { storageService } from '@/storage/service';

export function useMessageEditBinary({ binaryId }: { binaryId: Readonly<Ref<BinaryObjectId | undefined>> }) {
  const blob = shallowRef<Blob>();
  const reading = ref(false);
  const revision = ref(0);
  watch([binaryId, revision], async ([id], _old, onCleanup) => {
    blob.value = undefined;
    reading.value = id !== undefined;
    if (id === undefined) {
      return;
    }
    let current = true;
    let read: ReturnType<typeof storageService.beginBinaryObjectRead> | undefined;
    onCleanup(() => {
      current = false;
      read?.release();
    });
    try {
      read = storageService.beginBinaryObjectRead({
        binaryObjectId: id,
        onInvalidate({ reason }) {
          blob.value = undefined;
          reading.value = false;
          switch (reason) {
          case 'provider-replaced': revision.value++;
            break;
          case 'deleted': break;
          default: throw new Error(String(reason satisfies never));
          }
        },
      });
      const result = await read.readFile();
      if (current && read.isCurrent()) {
        blob.value = result ?? undefined;
        if (!result) {
          read.stopWatchingFile();
        }
      }
    } catch {
      if (current) {
        read?.stopWatchingFile();
      }
    } finally {
      if (current) {
        reading.value = false;
      }
    }
  }, { immediate: true });
  return {
    blob,
    reading,
    ...((__BUILD_MODE_IS_TEST__ && { TEST_ONLY: {} }) || {}),
  };
}

export const TEST_ONLY = {
};
