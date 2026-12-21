import { watch } from 'vue';
import type { ChatId } from '@/01-models/ids';
import { idToRaw } from '@/01-models/ids';
import { storageService } from '@/storage/service';
import {
  chatRuntimeStore,
  contextCompactRuntime,
  isProcessing,
} from '@/composables/chat/global/chat-core-singletons';
import {
  abortTitleGenerationForChat,
} from '@/composables/chat/chat-scoped/chat-title-flow';

export function abortProcessingForChat({
  chatId,
}: {
  chatId: ChatId,
}): void {
  const activeGeneration = chatRuntimeStore.getActiveGeneration({ chatId });
  if (activeGeneration !== undefined) {
    activeGeneration.controller.abort();
    // The generation owner keeps its slot until accepted content and tool results
    // have drained. Clearing it on the next tick allowed a second run to race it.

  }

  const hasExternalGeneration = chatRuntimeStore.hasExternalGeneration({ chatId });
  if (activeGeneration !== undefined || hasExternalGeneration) {
    storageService.notify({
      event: {
        type: 'chat_content_generation',
        id: idToRaw({ id: chatId }),
        status: 'abort_request',
        timestamp: Date.now(),
      },
    });
  }

  contextCompactRuntime.getActiveContextCompaction({ chatId })?.abort();
  abortTitleGenerationForChat({ chatId });
}

// A task can still be acquiring its controller when an edit is submitted.
// Wait for its owner to persist the last output. A missing cross-tab reply
// must leave the draft editable instead of blocking submission forever.
export async function stopProcessingForMessageEdit({ chatId }: { chatId: ChatId }): Promise<boolean> {
  const completion = Promise.withResolvers<boolean>();
  let requested = false;
  const stop = watch(() => ({
    processing: isProcessing({ chatId }),
    canStop: !!chatRuntimeStore.getActiveGeneration({ chatId }) || chatRuntimeStore.hasExternalGeneration({ chatId })
      || !!contextCompactRuntime.getActiveContextCompaction({ chatId }),
  }), ({ processing, canStop }) => {
    if (!processing) {
      completion.resolve(true);
    } else if (canStop && !requested) {
      requested = true;
      abortProcessingForChat({ chatId });
    }
  }, { immediate: true });
  const timer = setTimeout(() => completion.resolve(false), 30_000);
  try {
    return await completion.promise;
  } finally {
    stop();
    clearTimeout(timer);
  }
}

// Export internal state and logic used only for testing here. Do not reference these in production logic.
// ESLint-required for TypeScript modules.
export const TEST_ONLY = {
};
