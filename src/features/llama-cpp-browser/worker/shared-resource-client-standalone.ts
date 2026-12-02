import { LlamaCppBrowserError } from '@/features/llama-cpp-browser/types';
import type { createSharedLlamaResourceClient as createHostedSharedLlamaResourceClient } from './shared-resource-client';

export const createSharedLlamaResourceClient: typeof createHostedSharedLlamaResourceClient = () => {
  throw new LlamaCppBrowserError({ code: 'unavailable' });
};

export const TEST_ONLY = {
};
