import type { ChatContent } from '@/01-models/types';
import { inspectChatContentRoundTrip } from '@/00-format/core-records';

/**
 * Exercises Naidan's production ChatContent persistence serialization contract
 * without reading from or writing to a storage provider.
 */
export function roundTripChatContentPersistenceSerialization({
  content,
}: {
  content: ChatContent,
}): {
  restored: ChatContent,
  serialized: string,
} {
  return inspectChatContentRoundTrip({ content });
}

// Export internal state and logic used only for testing here. Do not reference these in production logic.
// ESLint-required for TypeScript modules.
export const TEST_ONLY = {
};
