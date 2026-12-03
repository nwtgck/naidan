import type { Endpoint } from '@/01-models/types';
import type { ChatId } from '@/01-models/ids';
import {
  fetchModelIdsForChat,
  fetchModelIdsForEndpoint,
  fetchModelIdsForGlobalEndpoint,
} from '@/composables/chat/chat-model-fetch';
export {
  resolveChatEndpointForChat,
  resolveGlobalEndpoint,
} from '@/composables/chat/chat-model-helpers';

// Compatibility wrapper for legacy chat-scoped flow imports.
// Keep model-fetch behavior in chat-model-fetch.ts.

export async function fetchAvailableModelIdsForChat({
  chatId,
  errorSource,
}: {
  chatId: ChatId,
  errorSource: string,
}): Promise<string[]> {
  return await fetchModelIdsForChat({
    chatId,
    errorSource,
  }) ?? [];
}

export async function fetchAvailableModelIdsForGlobalEndpoint({
  errorSource,
}: {
  errorSource: string,
}): Promise<string[]> {
  return await fetchModelIdsForGlobalEndpoint({
    errorSource,
  }) ?? [];
}

export async function fetchAvailableModelIdsForEndpoint({
  endpoint,
  errorSource,
}: {
  endpoint: Endpoint,
  errorSource: string,
}): Promise<string[]> {
  return await fetchModelIdsForEndpoint({
    endpoint,
    errorSource,
  }) ?? [];
}

// Export internal state and logic used only for testing here. Do not reference these in production logic.
// ESLint-required for TypeScript modules.
export const TEST_ONLY = {
};
