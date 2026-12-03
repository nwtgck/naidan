import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { computed, defineComponent, effectScope, h, ref } from 'vue';
import { mount, type VueWrapper } from '@vue/test-utils';
import type { Endpoint } from '@/01-models/types';
import { toChatId } from '@/01-models/ids';
import { useChatModels, type ChatModelsAdapter } from './useChatModels';
import { provideChatViewScope } from './ui/chat-view-scope';
import { availableModelIds } from './global/chat-core-singletons';
import { localModelInventoryIds } from '@/features/llama-cpp-browser/composables/model-inventory';

vi.mock('@/features/llama-cpp-browser/composables/model-inventory', async () => {
  const { ref } = await import('vue');
  return { localModelInventoryIds: ref<string[]>(), localModelInventoryPhase: ref('ready') };
});
vi.mock('@/composables/useSettings', () => ({ useSettings: () => ({ settings: { value: {} } }) }));

const mocks = vi.hoisted(() => ({ chat: vi.fn(), endpoint: vi.fn(), global: vi.fn() }));
vi.mock('./chat-model-fetch', () => ({ fetchModelIdsForChat: mocks.chat, fetchModelIdsForEndpoint: mocks.endpoint, fetchModelIdsForGlobalEndpoint: mocks.global }));
vi.mock('./global/chat-core-singletons', async () => {
  const { ref } = await import('vue');
  return { availableModelIds: ref(['global-model']), fetchingModelIds: ref(false) };
});
const chatA = toChatId({ raw: 'chat-aa' }), chatB = toChatId({ raw: 'chat-bb' });
const scopes: ReturnType<typeof effectScope>[] = [];
const wrappers: VueWrapper[] = [];

function open({ chatId }: { chatId: typeof chatA }) {
  const scope = effectScope();
  scopes.push(scope);
  const current = ref(chatId);
  const adapter = scope.run(() => useChatModels({ scope: computed(() => current.value) }))!;
  return { current, adapter, scope };
}

beforeEach(() => {
  vi.resetAllMocks();
  availableModelIds.value = ['global-model'];
  (localModelInventoryIds as ReturnType<typeof ref<string[] | undefined>>).value = undefined;
});

afterEach(() => {
  for (const wrapper of wrappers.splice(0)) {
    wrapper.unmount();
  }
  for (const scope of scopes.splice(0)) {
    scope.stop();
  }
});

describe('model choices for an embedded ChatPane', () => {
  it('keeps independent lists and loading states for two displayed chats', async () => {
    const a = open({ chatId: chatA }), b = open({ chatId: chatB });
    const pendingA = Promise.withResolvers<string[]>(), pendingB = Promise.withResolvers<string[]>();
    mocks.chat.mockReturnValueOnce(pendingA.promise).mockReturnValueOnce(pendingB.promise);
    const first = a.adapter.fetchModelIdsForChat({ chatId: chatA });
    const second = b.adapter.fetchModelIdsForChat({ chatId: chatB });
    expect(a.adapter.fetchingModelIds.value).toBe(true);
    expect(b.adapter.fetchingModelIds.value).toBe(true);
    pendingB.resolve(['b-model']);
    await second;
    expect(a.adapter.availableModelIds.value).toEqual([]);
    expect(b.adapter.availableModelIds.value).toEqual(['b-model']);
    expect(b.adapter.fetchingModelIds.value).toBe(false);
    expect(a.adapter.fetchingModelIds.value).toBe(true);
    pendingA.resolve(['a-model']);
    await first;
    expect(a.adapter.availableModelIds.value).toEqual(['a-model']);
    expect(availableModelIds.value).toEqual(['global-model']);
  });

  it('rejects late responses after changing the displayed chat or starting a newer request', async () => {
    const view = open({ chatId: chatA });
    const pending = Promise.withResolvers<string[]>();
    mocks.chat.mockReturnValueOnce(pending.promise).mockResolvedValueOnce(['current']);
    const old = view.adapter.fetchModelIdsForChat({ chatId: chatA });
    view.current.value = chatB;
    await view.adapter.fetchModelIdsForChat({ chatId: chatB });
    pending.resolve(['old']);
    await old;
    expect(view.adapter.availableModelIds.value).toEqual(['current']);
    const slow = Promise.withResolvers<string[]>();
    mocks.chat.mockReturnValueOnce(slow.promise).mockResolvedValueOnce(['newer']);
    const older = view.adapter.fetchModelIdsForChat({ chatId: chatB });
    await view.adapter.fetchModelIdsForChat({ chatId: chatB });
    slow.resolve(['stale same chat']);
    await older;
    expect(view.adapter.availableModelIds.value).toEqual(['newer']);
  });

  it('invalidates an inherited endpoint before a stale request can replace the local list', async () => {
    const endpoint = ref<Endpoint>({ type: 'openai', url: 'http://localhost:8888' });
    const scope = effectScope();
    using cleanup = { [Symbol.dispose]: () => scope.stop() };
    void cleanup;
    const adapter = scope.run(() => useChatModels({ scope: ref(chatA), endpoint }))!;
    mocks.chat.mockResolvedValueOnce(['old']);
    await adapter.fetchModelIdsForChat({ chatId: chatA });
    expect(adapter.availableModelIds.value).toEqual(['old']);
    const slow = Promise.withResolvers<string[]>();
    mocks.chat.mockReturnValueOnce(slow.promise).mockResolvedValueOnce(['user/new']);
    const stale = adapter.fetchModelIdsForChat({ chatId: chatA });
    endpoint.value = { type: 'llama_cpp_browser' };
    expect(adapter.availableModelIds.value).toEqual([]);
    await adapter.fetchModelIdsForChat({ chatId: chatA });
    (localModelInventoryIds as ReturnType<typeof ref<string[] | undefined>>).value = ['user/new'];
    slow.resolve(['late']);
    await stale;
    expect(adapter.availableModelIds.value).toEqual(['user/new']);
  });

  it('projects changes from the shared local inventory into both views and drops them when leaving the local endpoint', () => {
    const scope = effectScope();
    using cleanup = { [Symbol.dispose]: () => scope.stop() };
    void cleanup;
    const endpoint = ref<Endpoint>({ type: 'llama_cpp_browser' });
    const a = scope.run(() => useChatModels({ scope: ref(chatA), endpoint }))!;
    const b = scope.run(() => useChatModels({ scope: ref(chatB), endpoint }))!;
    const ids = localModelInventoryIds as ReturnType<typeof ref<string[] | undefined>>;
    ids.value = ['user/installed'];
    expect(a.availableModelIds.value).toEqual(['user/installed']);
    expect(b.availableModelIds.value).toEqual(['user/installed']);
    endpoint.value = { type: 'browser_provided_lm' };
    expect(a.availableModelIds.value).toEqual([]);
    expect(b.availableModelIds.value).toEqual([]);
    expect(mocks.chat).not.toHaveBeenCalled();
  });

  it('does not publish to another chat or a disposed view and clears loading after errors', async () => {
    const view = open({ chatId: chatA });
    mocks.chat.mockResolvedValueOnce(['other']);
    await view.adapter.fetchModelIdsForChat({ chatId: chatB });
    expect(view.adapter.availableModelIds.value).toEqual([]);
    mocks.chat.mockRejectedValueOnce(new Error('offline'));
    await expect(view.adapter.fetchModelIdsForChat({ chatId: chatA })).rejects.toThrow('offline');
    expect(view.adapter.fetchingModelIds.value).toBe(false);
    const pending = Promise.withResolvers<string[]>();
    mocks.chat.mockReturnValueOnce(pending.promise);
    const task = view.adapter.fetchModelIdsForChat({ chatId: chatA });
    view.scope.stop();
    pending.resolve(['disposed']);
    await task;
    expect(view.adapter.availableModelIds.value).toEqual([]);
  });

  it('lets existing descendants use the provided identity without new component props', async () => {
    let adapter: ChatModelsAdapter | undefined;
    const child = defineComponent({
      setup() {
        adapter = useChatModels();
        return () => h('div');
      },
    });
    const parent = defineComponent({
      setup() {
        provideChatViewScope({ chatId: ref(chatB) });
        return () => h(child);
      },
    });
    wrappers.push(mount(parent));
    mocks.chat.mockResolvedValueOnce(['embedded']);
    await adapter!.fetchModelIdsForChat({ chatId: chatB });
    expect(adapter!.availableModelIds.value).toEqual(['embedded']);
    expect(availableModelIds.value).toEqual(['global-model']);
  });

  it('preserves the global facade for callers without a ChatPane scope', () => {
    const adapter = useChatModels();
    expect(adapter.availableModelIds).toBe(availableModelIds);
  });
});
