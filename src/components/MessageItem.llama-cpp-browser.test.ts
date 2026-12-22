import { beforeEach, describe, expect, it, vi } from 'vitest';
import { shallowMount } from '@vue/test-utils';
import { nextTick, ref } from 'vue';
import type { EngineState } from '@/features/llama-cpp-browser/types';
import { ensureAllStringsForTest } from '@/strings/utils.test-support';
import { toChatId, toMessageId } from '@/01-models/ids';
import type { MessageNode } from '@/01-models/types';
import MessageItem from './MessageItem.vue';
import AssistantWaitingIndicator from './AssistantWaitingIndicator.vue';
import LlamaCppBrowserLoadingIndicator from '@/features/llama-cpp-browser/components/LlamaCppBrowserLoadingIndicator.vue';

const engine = vi.hoisted(() => ({
  getState: vi.fn<() => EngineState>(() => ({ status: 'idle' })),
  subscribe: vi.fn<({ listener }: { listener: ({ state }: { state: EngineState }) => void }) => () => void>(() => () => {}),
}));
vi.mock('@/features/llama-cpp-browser', () => ({ llamaCppBrowserService: engine }));

vi.mock('@/composables/useSettings', () => ({ useSettings: () => ({ settings: ref({}) }) }));
vi.mock('@/storage/service', async () => ({
  storageService: (await import('@/storage/service/binary-object-reads.test-support')).withBinaryObjectReads({
    storage: {
      subscribeLocalModelPromotions: vi.fn(() => () => {}),
      getFile: vi.fn().mockResolvedValue(undefined),
      getBinaryObject: vi.fn().mockResolvedValue(undefined),
      subscribeToChanges: vi.fn().mockReturnValue(() => {}),
    },
  }),
}));

beforeEach(async () => {
  vi.clearAllMocks();
  await ensureAllStringsForTest({ locale: 'en' });
});

describe('message-local llama.cpp preparation status', () => {
  const message: MessageNode = {
    id: toMessageId({ raw: 'preparing-message' }),
    role: 'assistant',
    parts: [],
    createdAt: 1,
    interruption: undefined,
    modelId: undefined,
    lmParameters: undefined,
    replies: { items: [] },
  };

  it.each(['load', 'reuse'] as const)('keeps the assistant header and controls in place through session preparation (%s)', async path => {
    const modelId = 'host/models/repo/Example-GGUF:Q4';
    const wrapper = shallowMount(MessageItem, {
      props: {
        endpoint: undefined,
        chatId: toChatId({ raw: 'local-chat' }),
        message: { ...message, modelId },
        endpointType: 'llama_cpp_browser',
        mode: 'waiting',
        isFirstInTurn: true,
        isGenerating: true,
        showGeneratingIndicator: true,
      },
      global: { stubs: { LlamaCppBrowserLoadingIndicator: false, ChatPreparationProgress: false, SettingsCollapse: false, AssistantWaitingIndicator: false } },
    });
    using _component = { [Symbol.dispose]: () => wrapper.unmount() };
    function expectAssistantMessage() {
      expect(wrapper.text()).toContain(modelId);
      expect(wrapper.find('[data-testid="message-actions-wrapper"]').exists()).toBe(true);
      expect(wrapper.findAll('[data-testid="message-abort-button"]')).toHaveLength(1);
    }
    expectAssistantMessage();
    await nextTick();
    expectAssistantMessage();
    const { listener } = engine.subscribe.mock.calls.at(-1)![0];
    const prefill = { phase: 'prefill', completed: 0, total: 0 } as const;
    listener({ state: { status: 'working', progress: prefill, awaitingSession: true } });
    await nextTick();
    expectAssistantMessage();
    expect(wrapper.findComponent(AssistantWaitingIndicator).exists()).toBe(false);
    expect(wrapper.find('[data-testid="chat-preparation-overall"]').exists()).toBe(false);
    if (path === 'load') {
      listener({
        state: {
          status: 'working',
          progress: {
            phase: 'initializing',
            completed: 0,
            total: 100,
            chatPreparation: { startedAt: 1, stageStartedAt: 1, stage: 'runtime', finished: [], withProjector: false, checking: false, retrying: false },
          },
        },
      });
      await nextTick();
      expectAssistantMessage();
      expect(wrapper.findComponent(AssistantWaitingIndicator).exists()).toBe(false);
      expect(wrapper.get('[data-testid="chat-preparation-overall"]').text()).toBe('0%');
    }
    listener({ state: { status: 'working', progress: prefill } });
    await nextTick();
    expect(wrapper.find('[data-testid="chat-preparation-overall"]').exists()).toBe(false);
    expect(wrapper.find('[data-chat-preparation]').exists()).toBe(false);
    expect(wrapper.text()).toContain(modelId);
    expect(wrapper.findComponent(AssistantWaitingIndicator).exists()).toBe(true);
    expect(wrapper.find('[data-testid="message-actions-wrapper"]').exists()).toBe(true);
  });

  it('shows a separate progress track under the phase and percentage inside the assistant message', async () => {
    const modelId = 'host/models/repo/Example-GGUF:Q4';
    engine.getState.mockReturnValueOnce({
      status: 'working',
      progress: {
        phase: 'loading',
        completed: 57,
        total: 100,
        chatPreparation: { startedAt: 1, stageStartedAt: 1, stage: 'weights', finished: [], fraction: 0.63, withProjector: false, checking: false, retrying: false },
      },
    });
    const wrapper = shallowMount(MessageItem, {
      props: {
        endpoint: undefined,
        chatId: toChatId({ raw: 'local-chat' }),
        message: { ...message, modelId },
        endpointType: 'llama_cpp_browser',
        mode: 'waiting',
        isFirstInTurn: true,
        isGenerating: true,
        showGeneratingIndicator: true,
      },
      global: { stubs: { LlamaCppBrowserLoadingIndicator: false, ChatPreparationProgress: false, SettingsCollapse: false, AssistantWaitingIndicator: false } },
    });
    using _component = { [Symbol.dispose]: () => wrapper.unmount() };
    await nextTick();
    expect(wrapper.text()).toContain(modelId);
    expect(wrapper.text()).not.toContain('Example-GGUF · Q4');
    expect(wrapper.get('[data-testid="chat-preparation-overall"]').text()).toBe('57%');
    expect(wrapper.find('[data-testid="message-actions-wrapper"]').exists()).toBe(true);
    expect(wrapper.findComponent(AssistantWaitingIndicator).exists()).toBe(false);
    expect(wrapper.findAll('[data-testid="message-abort-button"]')).toHaveLength(1);
    const status = wrapper.get('[data-chat-preparation] [role="status"]');
    const track = status.get('[role="progressbar"]');
    expect(track.text()).toBe('');
    expect(track.attributes('aria-label')).toBe('Loading model');
    expect(track.attributes('aria-valuenow')).toBe('57');
    expect(status.element.firstElementChild?.textContent).toContain('57%');
    expect(status.element.lastElementChild).toBe(track.element);
    const toggle = wrapper.get('[data-testid="chat-preparation-toggle"]');
    expect(toggle.attributes('aria-expanded')).toBe('false');
    await toggle.trigger('click');
    expect(toggle.attributes('aria-expanded')).toBe('true');
    expect(wrapper.get('[data-testid="chat-preparation-weights"]').text()).toContain('63%');
    expect(wrapper.text().split(modelId)).toHaveLength(2);
    expect(toggle.text()).not.toContain('Example-GGUF');
    expect(wrapper.emitted('abort')).toBeUndefined();
    expect(wrapper.findAll('[data-testid="message-abort-button"]')).toHaveLength(1);
    await wrapper.get('[data-testid="message-abort-button"]').trigger('click');
    expect(wrapper.emitted('abort')).toHaveLength(1);
    expect(toggle.attributes('aria-expanded')).toBe('true');
    expect(engine.subscribe).toHaveBeenCalledTimes(1);

    const { listener } = engine.subscribe.mock.calls.at(-1)![0];
    listener({ state: { status: 'working', progress: { phase: 'initializing', completed: 100, total: 100 } } });
    await nextTick();
    expect(wrapper.find('[data-testid="chat-preparation-overall"]').exists()).toBe(false);
    expect(wrapper.find('[data-chat-preparation]').exists()).toBe(false);
    expect(wrapper.text()).toContain(modelId);
    expect(wrapper.find('[data-testid="message-actions-wrapper"]').exists()).toBe(true);
    expect(wrapper.findComponent(AssistantWaitingIndicator).exists()).toBe(true);
    expect(wrapper.findAll('[data-testid="message-abort-button"]')).toHaveLength(1);
  });

  it('mounts preparation UI only inside the generating message and removes it after completion', async () => {
    const wrapper = shallowMount(MessageItem, {
      props: {
        endpoint: undefined,
        chatId: toChatId({ raw: 'local-chat' }),
        message,
        endpointType: 'llama_cpp_browser',
        isGenerating: true,
        showGeneratingIndicator: true,
      },
    });
    expect(wrapper.findComponent(LlamaCppBrowserLoadingIndicator).exists()).toBe(true);
    expect(wrapper.getComponent(LlamaCppBrowserLoadingIndicator).props('scope')).toBe('inference');
    await wrapper.setProps({ isGenerating: false });
    expect(wrapper.findComponent(LlamaCppBrowserLoadingIndicator).exists()).toBe(false);
    wrapper.unmount();
  });

  it('does not mount listeners in historic messages, other providers, or non-tail pieces', async () => {
    const wrapper = shallowMount(MessageItem, {
      props: {
        endpoint: undefined,
        chatId: toChatId({ raw: 'local-chat' }),
        message,
        endpointType: 'llama_cpp_browser',
        isGenerating: false,
        showGeneratingIndicator: true,
      },
    });
    expect(wrapper.findComponent(LlamaCppBrowserLoadingIndicator).exists()).toBe(false);
    await wrapper.setProps({ endpointType: 'transformers_js', isGenerating: true });
    expect(wrapper.findComponent(LlamaCppBrowserLoadingIndicator).exists()).toBe(false);
    await wrapper.setProps({ endpointType: 'llama_cpp_browser', showGeneratingIndicator: false });
    expect(wrapper.findComponent(LlamaCppBrowserLoadingIndicator).exists()).toBe(false);
    wrapper.unmount();
  });

  it('delegates waiting and preparation to one status owner without duplicate waiters', async () => {
    const wrapper = shallowMount(MessageItem, {
      props: {
        endpoint: undefined,
        chatId: toChatId({ raw: 'local-chat' }),
        message,
        endpointType: 'llama_cpp_browser',
        mode: 'waiting',
        isGenerating: true,
        showGeneratingIndicator: true,
      },
    });
    expect(wrapper.getComponent(LlamaCppBrowserLoadingIndicator).props('waiting')).toBe(true);
    expect(wrapper.findComponent(AssistantWaitingIndicator).exists()).toBe(false);
    await wrapper.setProps({ endpointType: 'openai' });
    expect(wrapper.findComponent(LlamaCppBrowserLoadingIndicator).exists()).toBe(false);
    expect(wrapper.findComponent(AssistantWaitingIndicator).exists()).toBe(true);
    wrapper.unmount();
  });
});
