import { preservesUnlistedModel } from '@/logic/unlisted-model-selection';
import { toRaw } from 'vue';
import { ensureStrings } from '@/strings';
import type { ChatGroup, Endpoint } from '@/01-models/types';
import { areEndpointsEqual, isHttpEndpoint, isSupportedEndpoint } from '@/01-models/endpoint';
import { fetchEndpointModelIds, type ModelIdRequestMode } from '@/features/lm/endpoint-model-ids';
import { useGlobalEvents } from '@/composables/useGlobalEvents';
import { useSettings } from '@/composables/useSettings';
import {
  availableModelIds,
  chatRuntimeStore,
  currentChatRef,
  getLiveChatById,
  rootItems,
  triggerCurrentChat,
} from '@/composables/chat/global/chat-core-singletons';
import type { ChatId } from '@/01-models/ids';
import {
  resolveChatEndpointForChat,
  resolveGlobalEndpoint,
} from '@/composables/chat/chat-model-helpers';

export async function fetchModelIdsForChat({
  chatId,
  errorSource,
  mode,
}: {
  chatId: ChatId,
  errorSource: string,
  mode?: ModelIdRequestMode,
}): Promise<string[] | undefined> {
  const { settings } = useSettings();
  const mutableChat = getLiveChatById({ chatId });
  if (mutableChat === null) {
    return [];
  }

  chatRuntimeStore.startTask({ key: { kind: 'fetch', chatId: mutableChat.id } });
  try {
    const endpoint = resolveChatEndpointForChat({
      chat: mutableChat,
      chatGroups: collectChatGroups({ items: rootItems.value }),
      settings: settings.value,
    });
    const previouslySelectedModelId = mutableChat.modelId;
    const fakeLmDebugModeStatus = settings.value.experimental?.fakeLm ?? 'disabled';
    const requestMode = mode ?? (() => {
      switch (endpoint.type) {
      case 'llama_cpp_browser': return 'ensure';
      case 'openai': case 'ollama': case 'transformers_js': case 'browser_provided_lm': case 'naidan_rpc': case 'unsupported_experimental_endpoint': return 'reload';
      default: throw new Error(String(endpoint satisfies never));
      }
    })();
    const modelIds = await fetchModelIdsForEndpoint({
      endpoint,
      errorSource,
      mode: requestMode,
    });
    if (modelIds === undefined || isHttpEndpoint(endpoint) && fakeLmDebugModeStatus !== (settings.value.experimental?.fakeLm ?? 'disabled')) {
      return undefined;
    }
    const currentEndpoint = resolveChatEndpointForChat({
      chat: mutableChat,
      chatGroups: collectChatGroups({ items: rootItems.value }),
      settings: settings.value,
    });
    const endpointIsCurrent = endpoint.type === currentEndpoint.type
      && areEndpointsEqual({ left: endpoint, right: currentEndpoint });

    if (
      endpointIsCurrent
      && currentChatRef.value !== null
      && toRaw(currentChatRef.value).id === mutableChat.id
    ) {
      availableModelIds.value = modelIds;
    }

    if (
      endpointIsCurrent
      && isSupportedEndpoint(endpoint)
      && mutableChat.modelId
      && mutableChat.modelId === previouslySelectedModelId
      && !modelIds.includes(mutableChat.modelId)
      && !preservesUnlistedModel({ endpoint, modelId: mutableChat.modelId })
    ) {
      let replacement = '';
      switch (endpoint.type) {
      case 'llama_cpp_browser': {
        // Existing chats selected a GGUF filename before model directories became
        // the public selection name. Resolve only its exact listed directory.
        if (/^.+\.gguf$/i.test(mutableChat.modelId)) {
          const directory = `${mutableChat.modelId.slice(0, -5)}-GGUF`;
          if (modelIds.includes(directory)) {
            replacement = directory;
          }
        }
        if (replacement === '') {
          return modelIds;
        }
        break;
      }
      case 'openai': case 'ollama':
        switch (mode) {
        case 'ensure': return modelIds;
        case 'reload': case undefined: break;
        default: throw new Error(String(mode satisfies never));
        }
        break;
      case 'naidan_rpc': case 'transformers_js': case 'browser_provided_lm': break;
      default: {
        const exhaustive: never = endpoint;
        throw new Error(`Unhandled endpoint: ${exhaustive}`);
      }
      }
      mutableChat.modelId = replacement;
      mutableChat.updatedAt = Date.now();
      triggerCurrentChat({ chatId: mutableChat.id });
    }

    return modelIds;
  } finally {
    chatRuntimeStore.finishTask({ key: { kind: 'fetch', chatId: mutableChat.id } });
  }
}

export async function fetchModelIdsForGlobalEndpoint({
  errorSource,
}: {
  errorSource: string,
}): Promise<string[] | undefined> {
  const { settings } = useSettings();
  chatRuntimeStore.startTask({ key: { kind: 'fetch', chatId: undefined } });
  try {
    const endpoint = resolveGlobalEndpoint({
      settings: settings.value,
    });
    const fakeLmDebugModeStatus = settings.value.experimental?.fakeLm ?? 'disabled';
    const modelIds = await fetchModelIdsForEndpoint({
      endpoint,
      errorSource,
    });
    if (modelIds === undefined || isHttpEndpoint(endpoint) && fakeLmDebugModeStatus !== (settings.value.experimental?.fakeLm ?? 'disabled')) {
      return undefined;
    }
    const currentEndpoint = resolveGlobalEndpoint({
      settings: settings.value,
    });
    if (endpoint.type === currentEndpoint.type && areEndpointsEqual({ left: endpoint, right: currentEndpoint })) {
      availableModelIds.value = modelIds;
    }
    return modelIds;
  } finally {
    chatRuntimeStore.finishTask({ key: { kind: 'fetch', chatId: undefined } });
  }
}

export async function fetchModelIdsForEndpoint({
  endpoint,
  errorSource,
  mode,
}: {
  endpoint: Endpoint,
  errorSource: string,
  mode?: ModelIdRequestMode,
}): Promise<string[] | undefined> {
  if (!isSupportedEndpoint(endpoint)) {
    return [];
  }
  if (isHttpEndpoint(endpoint) && endpoint.url === '') {
    return [];
  }

  const { addErrorEvent } = useGlobalEvents();

  try {
    const { settings } = useSettings();
    return await fetchEndpointModelIds({
      endpoint,
      fakeLmDebugModeStatus: settings.value.experimental?.fakeLm ?? 'disabled',
      mode: mode ?? 'reload',
      signal: undefined,
    });
  } catch (error) {
    addErrorEvent({
      source: errorSource,
      message: await ensureStrings.chatModelFetch__failed_to_fetch_models_for_resolution(),
      details: error instanceof Error ? error.message : String(error),
    });
    return undefined;
  }
}

function collectChatGroups({
  items,
}: {
  items: typeof rootItems.value,
}): ChatGroup[] {
  return items.flatMap((item) => {
    switch (item.type) {
    case 'chat':
      return [];
    case 'chat_group':
      return [item.chatGroup];
    default: {
      const _ex: never = item;
      throw new Error(`Unhandled sidebar item type: ${_ex}`);
    }
    }
  });
}

// Export internal state and logic used only for testing here. Do not reference these in production logic.
// ESLint-required for TypeScript modules.
export const TEST_ONLY = {
};
