import { computed, ref, watch, getCurrentScope, onScopeDispose, type ComputedRef, type Ref } from 'vue';
import { useChatViewScope } from './ui/chat-view-scope';
import { areEndpointsEqual, isHttpEndpoint } from '@/01-models/endpoint';
import type { Endpoint } from '@/01-models/types';
import type { ChatId } from '@/01-models/ids';
import {
  availableModelIds,
  fetchingModelIds,
} from '@/composables/chat/global/chat-core-singletons';
import { localModelInventoryIds, localModelInventoryPhase } from '@/features/llama-cpp-browser/composables/model-inventory';
import { readCachedEndpointModelIds, type ModelIdRequestMode } from '@/features/lm/endpoint-model-ids';
import { useSettings } from '@/composables/useSettings';
import * as chatModelFetch from '@/composables/chat/chat-model-fetch';

export type ChatModelsAdapter = {
  availableModelIds: Readonly<Ref<string[]>>,
  fetchingModelIds: ComputedRef<boolean>,

  fetchModelIdsForChat({
    chatId,
    mode,
  }: {
    chatId: ChatId,
    mode?: ModelIdRequestMode,
  }): Promise<string[] | undefined>,

  fetchModelIdsForGlobalEndpoint(): Promise<string[] | undefined>,

  fetchModelIdsForEndpoint({
    endpoint,
  }: {
    endpoint: Endpoint,
  }): Promise<string[] | undefined>,

  TEST_ONLY: Record<never, never>,
};

export function useChatModels({ scope: providedScope, endpoint }: {
  scope?: Readonly<Ref<ChatId>>,
  endpoint?: Readonly<Ref<Endpoint | undefined>>,
} = {}): ChatModelsAdapter {
  const scope = providedScope ?? useChatViewScope();
  const modelIdsForView = scope ? ref<string[]>([]) : availableModelIds;
  const requests = ref(0);
  const settings = endpoint === undefined ? undefined : useSettings().settings;
  const fakeLmDebugModeStatus = () => settings?.value?.experimental?.fakeLm ?? 'disabled';
  const usesLocalInventory = computed(() => endpoint?.value?.type === 'llama_cpp_browser');
  const displayedModelIds = endpoint === undefined ? modelIdsForView : computed(() =>
    usesLocalInventory.value ? localModelInventoryIds.value ?? [] : modelIdsForView.value);
  const fetchingModelIdsState = computed(() => (scope ? requests.value > 0 : fetchingModelIds.value)
    || usesLocalInventory.value && localModelInventoryPhase.value === 'refreshing');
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
        if (current !== previous && (current === undefined || previous === undefined || current.type !== previous.type || !areEndpointsEqual({ left: current, right: previous }))) {
          invalidate();
        }
      }, { flush: 'sync' });
      watch(fakeLmDebugModeStatus, () => {
        if (endpoint.value && isHttpEndpoint(endpoint.value)) {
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
    mode,
  }: {
    chatId: ChatId,
    mode?: ModelIdRequestMode,
  }): Promise<string[] | undefined> {
    const token = ++sequence;
    const connection = endpoint?.value;
    if (scope?.value === chatId && connection !== undefined) {
      const known = readCachedEndpointModelIds({ endpoint: connection, fakeLmDebugModeStatus: fakeLmDebugModeStatus() });
      if (known !== undefined) {
        modelIdsForView.value = known;
      }
    }
    requests.value++;
    try {
      const modelIds = await chatModelFetch.fetchModelIdsForChat({ chatId, errorSource: 'useChatModels:fetchForChat', mode: mode ?? 'ensure' });
      if (modelIds !== undefined && scope && scope.value === chatId && token === sequence && !disposed) {
        modelIdsForView.value = modelIds;
      }
      return modelIds;
    } finally {
      requests.value--;
    }
  }

  async function fetchModelIdsForGlobalEndpoint(): Promise<string[] | undefined> {
    return await chatModelFetch.fetchModelIdsForGlobalEndpoint({
      errorSource: 'useChatModels:fetchForGlobalEndpoint',
    });
  }

  async function fetchModelIdsForEndpoint({
    endpoint,
  }: {
    endpoint: Endpoint,
  }): Promise<string[] | undefined> {
    requests.value++;
    try {
      return await chatModelFetch.fetchModelIdsForEndpoint({ endpoint, errorSource: 'useChatModels:fetchForEndpoint' });
    } finally {
      requests.value--;
    }
  }

  return {
    availableModelIds: displayedModelIds,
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
