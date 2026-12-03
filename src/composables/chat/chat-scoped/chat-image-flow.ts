import type { Secret } from '@/utils/secret';
import type { Attachment, Chat } from '@/01-models/types';
import type { ChatId, MessageId } from '@/01-models/ids';
import { UNKNOWN_STEPS } from '@/01-models/lm';
import { useImageGeneration } from '@/composables/useImageGeneration';
import { resolveChatSettings } from '@/logic/chat-settings-resolver';
import type { ImageRequestParams } from '@/utils/image-generation';

export async function sendImageRequestForChat({
  chatId,
  prompt,
  width,
  height,
  count,
  steps,
  seed,
  persistAs,
  attachments,
  availableModelIds,
  sendMessage,
}: {
  chatId: ChatId,
  prompt: string,
  width: number,
  height: number,
  count: number,
  steps: number | undefined,
  seed: number | 'browser_random' | undefined,
  persistAs: ImageRequestParams['persistAs'],
  attachments: Attachment[],
  availableModelIds: string[],
  sendMessage: ({
    content,
    parentId,
    attachments,
  }: {
    content: string,
    parentId: MessageId | undefined,
    attachments: Attachment[],
  }) => Promise<boolean>,
}): Promise<boolean> {
  const imageGeneration = useImageGeneration();
  return await imageGeneration.sendImageRequest({
    prompt,
    width,
    height,
    count,
    steps,
    seed,
    persistAs,
    chatId,
    attachments,
    availableModelIds,
    sendMessage,
  });
}

export async function handleImageGenerationForChat({
  chatId,
  assistantId,
  prompt,
  width,
  height,
  count,
  steps,
  seed,
  persistAs,
  images,
  model,
  availableModelIds,
  endpointUrl,
  endpointHttpHeaders,
  storageType,
  signal,
  getLiveChat,
  updateChatContent,
  triggerChatRef,
  incTask,
  decTask,
}: {
  chatId: ChatId,
  assistantId: MessageId,
  prompt: string,
  width: number,
  height: number,
  count: number,
  steps: number | undefined,
  seed: number | 'browser_random' | undefined,
  persistAs: ImageRequestParams['persistAs'] | undefined,
  images: { blob: Blob }[],
  model: string | undefined,
  availableModelIds: string[],
  endpointUrl: string,
  endpointHttpHeaders: [name: string, value: Secret<string>][] | undefined,
  storageType: 'opfs' | 'local' | 'memory',
  signal: AbortSignal | undefined,
  getLiveChat: ({ chat }: { chat: Chat }) => Chat | undefined,
  updateChatContent: ({
    chatId,
    updater,
  }: {
    chatId: ChatId,
    updater: ({ current }: { current: import('@/01-models/types').ChatContent }) => import('@/01-models/types').ChatContent,
  }) => Promise<void>,
  triggerChatRef: ({ chatId }: { chatId: ChatId }) => void,
  incTask: ({ chatId, type }: { chatId: ChatId, type: 'process' }) => void,
  decTask: ({ chatId, type }: { chatId: ChatId, type: 'process' }) => void,
}): Promise<void> {
  const imageGeneration = useImageGeneration();
  await imageGeneration.handleImageGeneration({
    chatId,
    assistantId,
    prompt,
    width,
    height,
    count,
    steps,
    seed,
    persistAs,
    images,
    model,
    availableModelIds,
    endpointUrl,
    endpointHttpHeaders,
    storageType,
    signal,
    getLiveChat,
    updateChatContent,
    triggerChatRef,
    incTask,
    decTask,
  });
}

export async function generateImageForChat({
  prompt,
  model,
  width,
  height,
  steps,
  seed,
  images,
  chat,
  chatGroups,
  settings,
  signal,
}: {
  prompt: string,
  model: string,
  width: number,
  height: number,
  steps: number | undefined,
  seed: number | undefined,
  images: { blob: Blob }[],
  chat: Chat,
  chatGroups: import('@/01-models/types').ChatGroup[],
  settings: import('@/01-models/types').Settings,
  signal: AbortSignal | undefined,
}): Promise<{ image: Blob, totalSteps: number | typeof UNKNOWN_STEPS }> {
  const imageGeneration = useImageGeneration();
  const resolved = resolveChatSettings({
    chat,
    groups: chatGroups,
    globalSettings: settings,
  });
  if (resolved.endpoint.type !== 'ollama' || resolved.endpoint.url === '') {
    throw new Error('Image generation requires an Ollama endpoint URL');
  }

  return await imageGeneration.performBase64Generation({
    prompt,
    model,
    width,
    height,
    steps,
    seed,
    images,
    endpointUrl: resolved.endpoint.url,
    endpointHttpHeaders: resolved.endpoint.httpHeaders
      ? [...resolved.endpoint.httpHeaders]
      : undefined,
    onProgress: ({ currentStep: _currentStep, totalSteps: _totalSteps }) => {},
    signal,
  });
}

// Export internal state and logic used only for testing here. Do not reference these in production logic.
// ESLint-required for TypeScript modules.
export const TEST_ONLY = {
};
