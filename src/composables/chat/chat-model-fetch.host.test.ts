import { ensureAllStringsForTest } from '@/strings/utils.test-support';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { Chat, Endpoint, Settings } from '@/01-models/types';
import { toChatId } from '@/01-models/ids';

const mocks = vi.hoisted(() => ({
  availableModelIds: { value: [] as string[] },
  currentChatRef: { value: undefined as Chat | undefined },
  endpoint: { value: { type: 'llama_cpp_browser' } as Endpoint },
  settings: {
    value: {
      endpoint: { type: 'llama_cpp_browser' },
      titleGeneration: { endpoint: 'same_scope', model: 'same_scope', lmParameters: { temperature: undefined, topP: undefined, maxCompletionTokens: undefined, presencePenalty: undefined, frequencyPenalty: undefined, stop: undefined, reasoning: { effort: undefined } } },
      storageType: 'memory',
      providerProfiles: [],
      mounts: [],
    } as Settings,
  },
  listModelIds: vi.fn<() => Promise<string[]>>(),
  triggerCurrentChat: vi.fn(),
}));

vi.mock('@/composables/chat/global/chat-core-singletons', () => ({
  availableModelIds: mocks.availableModelIds,
  chatRuntimeStore: { startTask: vi.fn(), finishTask: vi.fn() },
  currentChatRef: mocks.currentChatRef,
  getLiveChatById: () => mocks.currentChatRef.value,
  rootItems: { value: [] },
  triggerCurrentChat: mocks.triggerCurrentChat,
}));
vi.mock('@/composables/useSettings', () => ({ useSettings: () => ({ settings: mocks.settings }) }));
vi.mock('@/composables/chat/chat-model-helpers', () => ({
  resolveChatEndpointForChat: () => mocks.endpoint.value,
  resolveGlobalEndpoint: ({ settings }: { settings: Settings }) => settings.endpoint,
}));
vi.mock('@/features/lm/providerFactory', () => ({ loadLmProvider: async () => ({ listModelIds: mocks.listModelIds }) }));
vi.mock('@/composables/useGlobalEvents', () => ({ useGlobalEvents: () => ({ addErrorEvent: vi.fn() }) }));

import { fetchModelIdsForChat } from './chat-model-fetch';

beforeEach(() => {
  vi.clearAllMocks();
  mocks.availableModelIds.value = [];
  mocks.endpoint.value = { type: 'llama_cpp_browser' };
  mocks.currentChatRef.value = {
    id: toChatId({ raw: 'host-chat' }),
    title: '',
    modelId: undefined,
    root: { items: [] },
    updatedAt: 123,
    createdAt: 0,
    debugEnabled: false,
  };
});

describe('linked host model selection survives temporary unavailability', () => {
  it.each([
    { selected: 'host/root-a/owner/repo:model.gguf', listed: [] },
    { selected: 'host/root-a/owner/repo:nested%2Fmodel.gguf', listed: ['hf.co/owner/repo:nested%2Fmodel.gguf'] },
    { selected: 'host/root-a/owner/repo:model.gguf', listed: ['host/root-b/owner/repo:model.gguf'] },
    { selected: 'host/root%3Aone/owner/repo:weights%3Aoriginal%2Fmodel.gguf', listed: [] },
  ])('preserves exact identity $selected without substituting another source', async ({ selected, listed }) => {
    const chat = mocks.currentChatRef.value;
    if (!chat) {
      throw new Error('Expected chat fixture');
    }
    chat.modelId = selected;
    mocks.listModelIds.mockResolvedValue(listed);

    expect(await fetchModelIdsForChat({ chatId: chat.id, errorSource: 'test' })).toEqual(listed);

    expect(chat.modelId).toBe(selected);
    expect(chat.updatedAt).toBe(123);
    expect(mocks.availableModelIds.value).toEqual(listed);
    expect(mocks.triggerCurrentChat).not.toHaveBeenCalled();
  });

  it('preserves a saved RPC Host file selection after the catalog adopts variant names', async () => {
    const chat = mocks.currentChatRef.value;
    if (!chat) {
      throw new Error('Expected chat fixture');
    }
    const selected = 'host/Models/owner/repo:repo-Q4_K_M.gguf';
    chat.modelId = selected;
    mocks.endpoint.value = { type: 'naidan_rpc', registrationId: undefined };
    mocks.listModelIds.mockResolvedValue(['host/Models/owner/repo:Q4_K_M']);
    await fetchModelIdsForChat({ chatId: chat.id, errorSource: 'test' });
    expect(chat.modelId).toBe(selected);
    expect(chat.updatedAt).toBe(123);
    expect(mocks.triggerCurrentChat).not.toHaveBeenCalled();
  });

  it('still clears unavailable names on other model providers', async () => {
    const chat = mocks.currentChatRef.value;
    if (!chat) {
      throw new Error('Expected chat fixture');
    }
    chat.modelId = 'host/root-a/owner/repo:model.gguf';
    mocks.endpoint.value = { type: 'openai', url: 'https://example.invalid/v1' };
    mocks.listModelIds.mockResolvedValue([]);

    await fetchModelIdsForChat({ chatId: chat.id, errorSource: 'test' });

    expect(chat.modelId).toBe('');
    expect(mocks.triggerCurrentChat).toHaveBeenCalledExactlyOnceWith({ chatId: chat.id });
  });
});

it.each<Endpoint>([{ type: 'llama_cpp_browser' }, { type: 'naidan_rpc', registrationId: undefined }])('does not rewrite a saved temporary reference when the $type inventory is empty', async endpoint => {
  const chat = mocks.currentChatRef.value!;
  chat.modelId = 'temp/Models';
  mocks.endpoint.value = endpoint;
  mocks.listModelIds.mockResolvedValue([]);
  await fetchModelIdsForChat({ chatId: chat.id, errorSource: 'test' });
  expect(chat.modelId).toBe('temp/Models');
  expect(chat.updatedAt).toBe(123);
  expect(mocks.triggerCurrentChat).not.toHaveBeenCalled();
});

it('keeps the selected remote model and its previous list when a request fails', async () => {
  await ensureAllStringsForTest({ locale: 'en' });
  const chat = mocks.currentChatRef.value!;
  chat.modelId = 'chosen';
  mocks.availableModelIds.value = ['chosen'];
  mocks.endpoint.value = { type: 'ollama', url: 'https://offline.invalid' };
  mocks.listModelIds.mockRejectedValueOnce(new Error('offline'));
  await expect(fetchModelIdsForChat({ chatId: chat.id, errorSource: 'test' })).resolves.toBeUndefined();
  expect(chat.modelId).toBe('chosen');
  expect(mocks.availableModelIds.value).toEqual(['chosen']);
  expect(mocks.triggerCurrentChat).not.toHaveBeenCalled();
});
