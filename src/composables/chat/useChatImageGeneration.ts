import { computed, type ComputedRef, type Ref } from 'vue';
import type { Attachment, LmParameters } from '@/01-models/types';
import type { ChatId } from '@/01-models/ids';
import { availableModelIds } from '@/composables/chat/global/chat-core-singletons';
import { useImageGeneration } from '@/composables/useImageGeneration';
import type { ImageRequestParams } from '@/utils/image-generation';
import { sendImageRequestForChat } from '@/composables/chat/chat-scoped/chat-image-flow';
import { sendMessageForChat } from '@/composables/chat/chat-scoped/chat-generation-flow';

export type ChatImageGenerationAdapter = {
  availableModelIds: Ref<string[]>,
  isImageMode: ComputedRef<boolean>,
  resolution: ComputedRef<{ width: number, height: number }>,
  count: ComputedRef<number>,
  persistAs: ComputedRef<ImageRequestParams['persistAs']>,
  steps: ComputedRef<number | undefined>,
  seed: ComputedRef<number | 'browser_random' | undefined>,
  selectedImageModelId: ComputedRef<string | undefined>,

  toggleImageMode(): void,

  updateResolution({
    width,
    height,
  }: {
    width: number,
    height: number,
  }): void,

  updateCount({
    count,
  }: {
    count: number,
  }): void,

  updatePersistAs({
    format,
  }: {
    format: 'original' | 'webp' | 'jpeg' | 'png',
  }): void,

  updateSteps({
    steps,
  }: {
    steps: number | undefined,
  }): void,

  updateSeed({
    seed,
  }: {
    seed: number | 'browser_random' | undefined,
  }): void,

  setImageModel({
    modelId,
  }: {
    modelId: string,
  }): void,

  sendImageRequest({
    prompt,
    width,
    height,
    count,
    steps,
    seed,
    persistAs,
    attachments,
  }: {
    prompt: string,
    width: number,
    height: number,
    count: number,
    steps: number | undefined,
    seed: number | 'browser_random' | undefined,
    persistAs: ImageRequestParams['persistAs'],
    attachments: Attachment[],
  }): Promise<boolean>,

  TEST_ONLY: Record<never, never>,
};

export function useChatImageGeneration({
  chatId,
}: {
  chatId: Readonly<Ref<ChatId>>,
}): ChatImageGenerationAdapter {
  const imageGeneration = useImageGeneration();

  const isImageMode = computed(() => imageGeneration.isImageMode({ chatId: chatId.value }));
  const resolution = computed(() => imageGeneration.getResolution({ chatId: chatId.value }));
  const count = computed(() => imageGeneration.getCount({ chatId: chatId.value }));
  const persistAs = computed(() => imageGeneration.getPersistAs({ chatId: chatId.value }));
  const steps = computed(() => imageGeneration.getSteps({ chatId: chatId.value }));
  const seed = computed(() => imageGeneration.getSeed({ chatId: chatId.value }));
  const selectedImageModelId = computed(() => {
    return imageGeneration.getSelectedImageModelId({
      chatId: chatId.value,
      availableModelIds: availableModelIds.value,
    });
  });

  function toggleImageMode() {
    imageGeneration.toggleImageMode({ chatId: chatId.value });
  }

  function updateResolution({
    width,
    height,
  }: {
    width: number,
    height: number,
  }) {
    imageGeneration.updateResolution({ chatId: chatId.value, width, height });
  }

  function updateCount({
    count,
  }: {
    count: number,
  }) {
    imageGeneration.updateCount({ chatId: chatId.value, count });
  }

  function updatePersistAs({
    format,
  }: {
    format: 'original' | 'webp' | 'jpeg' | 'png',
  }) {
    imageGeneration.updatePersistAs({ chatId: chatId.value, format });
  }

  function updateSteps({
    steps,
  }: {
    steps: number | undefined,
  }) {
    imageGeneration.updateSteps({ chatId: chatId.value, steps });
  }

  function updateSeed({
    seed,
  }: {
    seed: number | 'browser_random' | undefined,
  }) {
    imageGeneration.updateSeed({ chatId: chatId.value, seed });
  }

  function setImageModel({
    modelId,
  }: {
    modelId: string,
  }) {
    imageGeneration.setImageModel({ chatId: chatId.value, modelId });
  }

  async function sendImageRequest({
    prompt,
    width,
    height,
    count,
    steps,
    seed,
    persistAs,
    attachments,
  }: {
    prompt: string,
    width: number,
    height: number,
    count: number,
    steps: number | undefined,
    seed: number | 'browser_random' | undefined,
    persistAs: ImageRequestParams['persistAs'],
    attachments: Attachment[],
  }): Promise<boolean> {
    const id = chatId.value;

    return await sendImageRequestForChat({
      chatId: id,
      prompt,
      width,
      height,
      count,
      steps,
      seed,
      persistAs,
      attachments,
      availableModelIds: availableModelIds.value,
      sendMessage: ({ content, parentId, attachments }) => sendMessageForChat({
        chatId: id,
        content,
        parentId,
        attachments,
        lmParameters: undefined as LmParameters | undefined,
      }),
    });
  }

  return {
    availableModelIds,
    isImageMode,
    resolution,
    count,
    persistAs,
    steps,
    seed,
    selectedImageModelId,
    toggleImageMode,
    updateResolution,
    updateCount,
    updatePersistAs,
    updateSteps,
    updateSeed,
    setImageModel,
    sendImageRequest,
    ...((__BUILD_MODE_IS_TEST__ && {
      TEST_ONLY: {},
    }) || {}),
  };
}

// Export internal state and logic used only for testing here. Do not reference these in production logic.
// ESLint-required for TypeScript modules.
export const TEST_ONLY = {
};
