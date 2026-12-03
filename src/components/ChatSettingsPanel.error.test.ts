import { SettingsSelectStub } from './settings-select.test-support';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { ensureAllStringsForTest } from '@/strings/utils.test-support';
import { flushPromises, mount } from '@vue/test-utils';
import { computed, ref, nextTick } from 'vue';
import ChatSettingsPanel from './ChatSettingsPanel.vue';
import { useCurrentChatState } from '@/composables/chat/ui/useCurrentChatState';
import { useChatModels } from '@/composables/chat/useChatModels';

beforeEach(async () => {
  await ensureAllStringsForTest({ locale: 'en' });
});

// --- Mocks ---
const {
  mockAvailableModelsRef,
  mockFetchingModelsRef,
  mockUpdateScopedSettings,
} = vi.hoisted(() => ({
  mockAvailableModelsRef: { value: [] as string[] },
  mockFetchingModelsRef: { value: false },
  mockUpdateScopedSettings: vi.fn(),
}));

const mockCurrentChat = ref<any>(null);
const mockFetchAvailableModels = vi.fn();

vi.mock('../composables/chat/ui/useCurrentChatState', () => ({
  useCurrentChatState: vi.fn(),
}));

vi.mock('../composables/chat/useChatModels', () => ({
  useChatModels: vi.fn(),
}));

vi.mock('../composables/chat/useChatMetadata', () => ({
  useChatMetadata: () => ({
    rename: vi.fn(),
    toggleDebug: vi.fn(),
    updateModel: vi.fn(),
    updateScopedSettings: mockUpdateScopedSettings,
    updateSettings: vi.fn(),
    reasoningEffort: vi.fn(),
    updateReasoningEffort: vi.fn(),
    TEST_ONLY: {},
  }),
}));

vi.mock('../composables/useSettings', () => ({
  useSettings: () => ({
    settings: ref({ endpoint: { type: 'openai', url: 'http://localhost' } }),
  }),
}));

describe('ChatSettingsPanel Error Handling', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockCurrentChat.value = {
      id: '1',
      title: 'Test Chat',
      endpoint: {
        type: 'openai',
        url: 'http://old-url',
      },
      systemPrompt: undefined,
      lmParameters: { temperature: undefined, topP: undefined, maxCompletionTokens: undefined, presencePenalty: undefined, frequencyPenalty: undefined, stop: undefined, reasoning: { effort: undefined } },
    };

    vi.mocked(useCurrentChatState).mockReturnValue({
      currentChatId: computed(() => mockCurrentChat.value?.id),
      currentChat: computed(() => mockCurrentChat.value),
      currentChatGroup: computed(() => null),
      activeMessages: computed(() => []),
      resolvedSettings: computed(() => null),
      inheritedSettings: computed(() => null),
      chatGroups: computed(() => []),
      sidebarItems: computed(() => []),
      TEST_ONLY: {
        allMessages: computed(() => []),
      },
    } as ReturnType<typeof useCurrentChatState>);
    mockAvailableModelsRef.value = [];
    mockFetchingModelsRef.value = false;
    vi.mocked(useChatModels).mockReturnValue({
      availableModelIds: computed(() => mockAvailableModelsRef.value) as unknown as ReturnType<typeof useChatModels>['availableModelIds'],
      fetchingModelIds: computed(() => mockFetchingModelsRef.value),
      fetchModelIdsForChat: async ({ chatId }) => {
        return await mockFetchAvailableModels({ chatId });
      },
      fetchModelIdsForGlobalEndpoint: vi.fn(),
      fetchModelIdsForEndpoint: vi.fn(),
      TEST_ONLY: {},
    });
  });

  it('keeps the panel open and preserves a visible error when saving fails', async () => {
    mockUpdateScopedSettings.mockRejectedValue(new Error('storage failed'));

    const wrapper = mount(ChatSettingsPanel, {
      props: { show: true },
      global: {
        stubs: {
          SettingsSelect: SettingsSelectStub,
          ScopedMountSettings: true,
          LmToolsSettings: true,
          ModelSelector: true,
          LmParametersEditor: true,
          'router-link': true,
        },
      },
    });

    const input = wrapper.get('input[data-testid="chat-setting-url-input"]');
    await input.setValue('http://failed-save.example');
    await input.trigger('blur');
    await wrapper.get('[data-testid="close-button"]').trigger('click');
    await flushPromises();

    expect(wrapper.emitted('close')).toBeUndefined();
    expect(wrapper.get('[data-testid="chat-settings-save-error"]').text()).toContain('storage failed');
  });

  it('should reset error state when endpoint URL changes', async () => {
    // Mock a failed fetch to set an error
    mockFetchAvailableModels.mockResolvedValue([]); // No models found triggers error in component logic

    const wrapper = mount(ChatSettingsPanel, {
      props: { show: true },
      global: {
        stubs: {
          SettingsSelect: SettingsSelectStub,
          ScopedMountSettings: true,
          LmToolsSettings: true,
          ModelSelector: true,
          LmParametersEditor: true,
          'router-link': true,
        },
      },
    });

    // Act: Set URL to localhost via input to trigger auto-fetch
    const input = wrapper.find('input[data-testid="chat-setting-url-input"]');
    await input.setValue('http://localhost:11434');

    // Wait for debounce/watch/fetchModelIds
    await nextTick();
    await new Promise(resolve => setTimeout(resolve, 0));

    // Verify error is shown
    expect(wrapper.text()).toContain('No models found');

    // Now change URL again
    await input.setValue('http://new-url');

    // Error should be cleared immediately on @input or via watch
    expect(wrapper.text()).not.toContain('No models found');
  });

  it('preserves_the_draft_when_a_prop_driven_close_save_fails_and_the_panel_reopens', async () => {
    mockUpdateScopedSettings.mockRejectedValue(new Error('storage failed'));

    const wrapper = mount(ChatSettingsPanel, {
      props: { show: true },
      global: {
        stubs: {
          SettingsSelect: SettingsSelectStub,
          ScopedMountSettings: true,
          LmToolsSettings: true,
          ModelSelector: true,
          LmParametersEditor: true,
          'router-link': true,
        },
      },
    });

    const input = wrapper.get('input[data-testid="chat-setting-url-input"]');
    await input.setValue('http://failed-background-save.example');
    await wrapper.setProps({ show: false });
    await flushPromises();
    await wrapper.setProps({ show: true });
    await nextTick();

    expect((wrapper.get('input[data-testid="chat-setting-url-input"]').element as HTMLInputElement).value)
      .toBe('http://failed-background-save.example');
    expect(wrapper.get('[data-testid="chat-settings-save-error"]').text()).toContain('storage failed');
  });
});
