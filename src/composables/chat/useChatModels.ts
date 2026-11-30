import { computed, ref, watch, getCurrentScope, onScopeDispose, type ComputedRef, type Ref } from 'vue';
import { useChatViewScope } from './ui/chat-view-scope';
import { areEndpointsEqual } from '@/01-models/endpoint';
import type { Endpoint } from '@/01-models/types';
import type { ChatId } from '@/01-models/ids';
import {
  availableModelIds,
  fetchingModelIds,
} from '@/composables/chat/global/chat-core-singletons';
import * as chatModelFetch from '@/composables/chat/chat-model-fetch';

export type ChatModelsAdapter = {
  availableModelIds: Ref<string[]>,
  fetchingModelIds: ComputedRef<boolean>,

  fetchModelIdsForChat({
    chatId,
  }: {
    chatId: ChatId,
  }): Promise<string[]>,

  fetchModelIdsForGlobalEndpoint(): Promise<string[]>,

  fetchModelIdsForEndpoint({
    endpoint,
  }: {
    endpoint: Endpoint,
  }): Promise<string[]>,

  TEST_ONLY: Record<never, never>,
};

export function useChatModels({ scope: providedScope, endpoint }: {
  scope?: Readonly<Ref<ChatId>>,
  endpoint?: Readonly<Ref<Endpoint | undefined>>,
} = {}): ChatModelsAdapter {
  const scope = providedScope ?? useChatViewScope();
  const modelIdsForView = scope ? ref<string[]>([]) : availableModelIds;
  const requests = ref(0);
  const fetchingModelIdsState = computed(() => scope ? requests.value > 0 : fetchingModelIds.value);
  let sequence = 0, disposed = false;
  // An embedded ChatPane must not borrow the globally selected chat's model
  // list. Each view also rejects late responses after switching its identity.
  function invalidate(): void {
    sequence++;
    modelIdsForView.value = [];
  }
  if (scope) {
    watch(scope, invalidate, { flush: 'sync' });
    if (endpoint) {
      watch(endpoint, (current, previous) => {
        if (current !== previous && (current === undefined || previous === undefined || !areEndpointsEqual({ left: current, right: previous }))) {
          invalidate();
        }
      }, { flush: 'sync' });
    }
  }
  if (getCurrentScope()) {
    onScopeDispose(() => {
      disposed = true;
      sequence++;
    });
  }

  async function fetchModelIdsForChat({
    chatId,
  }: {
    chatId: ChatId,
  }): Promise<string[]> {
    const token = ++sequence;
    requests.value++;
    try {
      const modelIds = await chatModelFetch.fetchModelIdsForChat({ chatId, errorSource: 'useChatModels:fetchForChat' });
      if (scope && scope.value === chatId && token === sequence && !disposed) {
        modelIdsForView.value = modelIds;
      }
      return modelIds;
    } finally {
      requests.value--;
    }
  }

  async function fetchModelIdsForGlobalEndpoint(): Promise<string[]> {
    return await chatModelFetch.fetchModelIdsForGlobalEndpoint({
      errorSource: 'useChatModels:fetchForGlobalEndpoint',
    });
  }

  async function fetchModelIdsForEndpoint({
    endpoint,
  }: {
    endpoint: Endpoint,
  }): Promise<string[]> {
    requests.value++;
    try {
      return await chatModelFetch.fetchModelIdsForEndpoint({ endpoint, errorSource: 'useChatModels:fetchForEndpoint' });
    } finally {
      requests.value--;
    }
  }

  return {
    availableModelIds: modelIdsForView,
    fetchingModelIds: fetchingModelIdsState,
    fetchModelIdsForChat,
    fetchModelIdsForGlobalEndpoint,
    fetchModelIdsForEndpoint,
    ...((__BUILD_MODE_IS_TEST__ && {
      TEST_ONLY: {
        // Export internal state and logic used only for testing here. Do not reference these in production logic.
      },
    }) || {}),
  };
}

// Export internal state and logic used only for testing here. Do not reference these in production logic.
// ESLint-required for TypeScript modules.
export const TEST_ONLY = {
};
