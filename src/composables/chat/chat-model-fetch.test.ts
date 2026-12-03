import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { Chat, Endpoint, Settings } from '@/01-models/types';
import { toChatId } from '@/01-models/ids';
import { TEST_ONLY as endpointModelIdsTest } from '@/features/lm/endpoint-model-ids';

const mocks = vi.hoisted(() => ({
  availableModelIds: { value: [] as string[] },
  currentChatRef: { value: null as Chat | null },
  endpoint: { value: { type: 'openai', url: 'http://old.example/v1' } as Endpoint },
  settings: {
    value: {
      endpoint: { type: 'openai', url: 'http://global.example/v1' } as Endpoint,
      titleGeneration: { endpoint: 'same_scope', model: 'same_scope', lmParameters: { temperature: undefined, topP: undefined, maxCompletionTokens: undefined, presencePenalty: undefined, frequencyPenalty: undefined, stop: undefined, reasoning: { effort: undefined } } },
      storageType: 'memory',
      providerProfiles: [],
      mounts: [],
    } as Settings,
  },
  listModelIds: vi.fn(),
  triggerCurrentChat: vi.fn(),
}));

vi.mock('@/composables/chat/global/chat-core-singletons', () => ({
  availableModelIds: mocks.availableModelIds,
  chatRuntimeStore: {
    startTask: vi.fn(),
    finishTask: vi.fn(),
  },
  currentChatRef: mocks.currentChatRef,
  getLiveChatById: () => mocks.currentChatRef.value,
  rootItems: { value: [] },
  triggerCurrentChat: mocks.triggerCurrentChat,
}));

vi.mock('@/composables/useSettings', () => ({
  useSettings: () => ({
    settings: mocks.settings,
  }),
}));

vi.mock('@/composables/chat/chat-model-helpers', () => ({
  resolveChatEndpointForChat: () => mocks.endpoint.value,
  resolveGlobalEndpoint: ({ settings }: { settings: Settings }) => settings.endpoint,
}));

vi.mock('@/features/lm/providerFactory', () => ({
  loadLmProvider: async () => ({
    listModelIds: mocks.listModelIds,
  }),
}));

vi.mock('@/composables/useGlobalEvents', () => ({
  useGlobalEvents: () => ({ addErrorEvent: vi.fn() }),
}));

import { fetchModelIdsForChat, fetchModelIdsForGlobalEndpoint } from './chat-model-fetch';

describe('chat model fetch endpoint races', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    endpointModelIdsTest.reset();
    mocks.settings.value.experimental = undefined;
    mocks.availableModelIds.value = [];
    mocks.endpoint.value = { type: 'openai', url: 'http://old.example/v1' };
    mocks.settings.value.endpoint = { type: 'openai', url: 'http://global.example/v1' };
    mocks.currentChatRef.value = {
      id: toChatId({ raw: 'chat-1' }),
      title: '',
      modelId: 'old-model',
      root: { items: [] },
      updatedAt: 0,
      createdAt: 0,
      debugEnabled: false,
    };
  });

  it.each([
    { endpoint: { type: 'llama_cpp_browser' }, selected: 'local.gguf', listed: ['local-GGUF'], expected: 'local-GGUF' },
    { endpoint: { type: 'llama_cpp_browser' }, selected: 'local.GGUF', listed: ['local-GGUF'], expected: 'local-GGUF' },
    { endpoint: { type: 'llama_cpp_browser' }, selected: 'local.gguf', listed: ['different-GGUF'], expected: 'local.gguf' },
    { endpoint: { type: 'openai', url: 'https://example.invalid/v1' }, selected: 'local.gguf', listed: ['local-GGUF'], expected: '' },
    { endpoint: { type: 'llama_cpp_browser' }, selected: 'local-GGUF', listed: ['local-GGUF'], expected: 'local-GGUF' },
  ] satisfies { endpoint: Endpoint, selected: string, listed: string[], expected: string }[])('resolves only a listed browser-model directory for $selected on $endpoint.type', async ({ endpoint, selected, listed, expected }) => {
    mocks.endpoint.value = endpoint;
    const chat = mocks.currentChatRef.value!;
    chat.modelId = selected;
    mocks.listModelIds.mockResolvedValue(listed);
    await fetchModelIdsForChat({ chatId: chat.id, errorSource: 'test' });
    expect(chat.modelId).toBe(expected);
    expect(mocks.availableModelIds.value).toEqual(listed);
    if (selected === expected) {
      expect(mocks.triggerCurrentChat).not.toHaveBeenCalled();
    } else {
      expect(mocks.triggerCurrentChat).toHaveBeenCalledWith({ chatId: chat.id });
    }
  });

  it('does not publish a global model list fetched for an endpoint that is no longer active', async () => {
    let resolveModels: ((models: string[]) => void) | undefined;
    mocks.listModelIds.mockReturnValue(new Promise<string[]>((resolve) => {
      resolveModels = resolve;
    }));

    const fetchPromise = fetchModelIdsForGlobalEndpoint({
      errorSource: 'test',
    });

    mocks.settings.value.endpoint = { type: 'browser_provided_lm' };
    resolveModels?.(['old-global-model']);
    await fetchPromise;

    expect(mocks.availableModelIds.value).toEqual([]);
  });

  it('does not apply a model list fetched for an endpoint that is no longer active', async () => {
    let resolveModels: ((models: string[]) => void) | undefined;
    mocks.listModelIds.mockReturnValue(new Promise<string[]>((resolve) => {
      resolveModels = resolve;
    }));

    const fetchPromise = fetchModelIdsForChat({
      chatId: toChatId({ raw: 'chat-1' }),
      errorSource: 'test',
    });

    mocks.endpoint.value = { type: 'browser_provided_lm' };
    if (mocks.currentChatRef.value) {
      mocks.currentChatRef.value.modelId = 'browser-provided-language-model';
    }
    resolveModels?.(['old-model']);
    await fetchPromise;

    expect(mocks.currentChatRef.value?.modelId).toBe('browser-provided-language-model');
    expect(mocks.availableModelIds.value).toEqual([]);
    expect(mocks.triggerCurrentChat).not.toHaveBeenCalled();
  });

  it('does not use the selector cache to decide whether a remote model still exists for generation', async () => {
    const chat = mocks.currentChatRef.value!;
    const request = { chatId: chat.id, errorSource: 'test' };
    mocks.listModelIds.mockResolvedValueOnce(['older']).mockResolvedValueOnce([chat.modelId]);
    await fetchModelIdsForChat({ ...request, mode: 'ensure' });
    expect(chat.modelId).toBe('old-model');
    await expect(fetchModelIdsForChat(request)).resolves.toEqual(['old-model']);
    expect(mocks.listModelIds).toHaveBeenCalledTimes(2);
    expect(chat.modelId).toBe('old-model');
  });

  it('ignores a late response from the previous Fake LM mode', async () => {
    const chat = mocks.currentChatRef.value!;
    const pending = Promise.withResolvers<string[]>();
    mocks.listModelIds.mockReturnValueOnce(pending.promise);
    const request = fetchModelIdsForChat({ chatId: chat.id, errorSource: 'test', mode: 'ensure' });
    await vi.waitFor(() => expect(mocks.listModelIds).toHaveBeenCalledOnce());
    mocks.settings.value.experimental = { fakeLm: 'enabled' };
    pending.resolve(['previous-mode']);

    await expect(request).resolves.toBeUndefined();
    expect(mocks.availableModelIds.value).toEqual([]);
    expect(chat.modelId).toBe('old-model');
  });
});
