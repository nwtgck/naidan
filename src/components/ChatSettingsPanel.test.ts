import { installSecretEqualityTester } from '@/utils/secret.test-support';
import { Secret } from '@/utils/secret';
import { endpointTypeDescription } from './endpoint-type-label';
import { isHttpEndpoint } from '@/01-models/endpoint';
import { ensureStrings } from '@/strings';
import SettingsSelect from './SettingsSelect.vue';
import SettingsSourceBadge from './SettingsSourceBadge.vue';
import { SettingsSelectStub } from './settings-select.test-support';
import { describe, it, expect, vi, beforeEach, afterEach, type Mock } from 'vitest';
import { mount, flushPromises, RouterLinkStub, enableAutoUnmount, DOMWrapper } from '@vue/test-utils';
import { ref, reactive, toRef, nextTick, computed } from 'vue';
import ChatSettingsPanel from './ChatSettingsPanel.vue';
import { useCurrentChatState } from '@/composables/chat/ui/useCurrentChatState';
import { useSettings } from '@/composables/useSettings';
import { useChatModels } from '@/composables/chat/useChatModels';
import { useChatMetadata } from '@/composables/chat/useChatMetadata';
import { applyScopedSettingChangesToChat } from '@/logic/scoped-setting-changes';
import { EMPTY_LM_PARAMETERS, type Chat, type ChatGroup, type Endpoint, type LmParameters, type SettingsTitleGeneration, type Settings } from '@/01-models/types';
import { toChatGroupId } from '@/01-models/ids';
import { BROWSER_PROVIDED_LM_MODEL_ID } from '@/features/prompt-api';
import { ensureAllStringsForTest } from '@/strings/utils.test-support';

installSecretEqualityTester();

// Unmount before the next fixture replaces shared refs; settle the owner's
// existing asynchronous unmount save before the next test installs its mocks.
enableAutoUnmount(cleanup => {
  afterEach(async () => {
    cleanup();
    await flushPromises();
  });
});

// --- Mocks ---
const { mockAvailableModelsRef, mockFetchingModelsRef } = vi.hoisted(() => ({
  mockAvailableModelsRef: { value: [] as string[] },
  mockFetchingModelsRef: { value: false },
}));

vi.mock('../composables/chat/ui/useCurrentChatState', () => ({
  useCurrentChatState: vi.fn(),
}));

vi.mock('../composables/useSettings', () => ({
  useSettings: vi.fn(),
}));

vi.mock('../composables/chat/useChatModels', () => ({
  useChatModels: vi.fn(),
}));

vi.mock('../composables/chat/useChatMetadata', () => ({
  useChatMetadata: vi.fn(),
}));

const mockSetActiveFocusArea = vi.fn();

vi.mock('../composables/useLayout', () => ({
  useLayout: () => ({
    setActiveFocusArea: mockSetActiveFocusArea,
  }),
}));

describe('ChatSettingsPanel.vue', () => {
  it('inherits image and MTP preferences independently and saves chat overrides', async () => {
    mockCurrentChat.value.endpoint = { type: 'llama_cpp_browser' };
    mockCurrentGroup.value = {
      id: toChatGroupId({ raw: 'group' }),
      name: 'Group',
      items: [],
      updatedAt: 0,
      isCollapsed: false,
      llamaCppBrowser: { multimodalInput: { image: 'disabled' }, mtp: undefined },
    };
    mockSettings.value.experimental = { llamaCppBrowser: { mtp: { mode: 'disabled' } } };
    const wrapper = mount(ChatSettingsPanel, { props: { show: true }, global: { stubs: globalStubs } });
    await flushPromises();
    const image = wrapper.get<HTMLSelectElement>('[data-testid="llama-cpp-browser-image-input"]');
    const mtp = wrapper.get<HTMLSelectElement>('[data-testid="llama-cpp-browser-mtp"]');
    expect(image.element.value).toBe('inherit');
    expect(image.get('option[value="inherit"]').text()).toBe('Chat group: Inherit: Disabled');
    expect(mtp.get('option[value="inherit"]').text()).toBe('Global: Inherit: Disabled');
    expect(wrapper.get(`label[for="${image.element.id}"]`).element.parentElement?.textContent).toContain('Chat group');
    expect(wrapper.get(`label[for="${mtp.element.id}"]`).element.parentElement?.textContent).toContain('Global');
    expect(wrapper.get(`[id="${mtp.attributes('aria-describedby')}"]`).text()).toContain('Support for MTP in chat is pending.');
    expect(image.attributes('aria-describedby')).toBeUndefined();

    await image.setValue('when_available');
    await mtp.setValue('disabled');
    await flushPromises();
    expect(mockCurrentChat.value.llamaCppBrowser).toEqual({
      multimodalInput: { image: 'when_available' },
      mtp: { mode: 'disabled' },
    });

    await image.setValue('inherit');
    await flushPromises();
    expect(mockCurrentChat.value.llamaCppBrowser?.multimodalInput).toBeUndefined();
    expect(mockCurrentChat.value.llamaCppBrowser?.mtp?.mode).toBe('disabled');
    expect(mockCurrentGroup.value.llamaCppBrowser?.multimodalInput?.image).toBe('disabled');
  });

  it.each(['override', 'append'] as const)('restores the saved %s prompt when reopening settings', async behavior => {
    mockCurrentChat.value.systemPrompt = { behavior, content: 'Saved prompt' };
    const wrapper = mount(ChatSettingsPanel, { props: { show: true }, global: { stubs: globalStubs } });
    await flushPromises();
    const editor = wrapper.get<HTMLTextAreaElement>('[data-testid="chat-setting-system-prompt-textarea"]');
    expect(editor.element.value).toBe('Saved prompt');
    await editor.setValue('Updated prompt');
    await editor.trigger('blur');
    await flushPromises();
    wrapper.unmount();
    expect(mockCurrentChat.value.systemPrompt).toEqual({ behavior, content: 'Updated prompt' });
    const reopened = mount(ChatSettingsPanel, { props: { show: true }, global: { stubs: globalStubs } });
    await flushPromises();
    expect(reopened.get<HTMLTextAreaElement>('[data-testid="chat-setting-system-prompt-textarea"]').element.value).toBe('Updated prompt');
    reopened.unmount();
  });

  it('synchronizes credential-only external changes without discarding an unsaved prompt', async () => {
    mockCurrentChat.value.endpoint = { type: 'openai', url: 'https://example.invalid/v1', httpHeaders: [['X-Custom', Secret.from({ value: 'before' })]] };
    mockCurrentChat.value.systemPrompt = { behavior: 'override', content: 'original prompt' };
    const wrapper = mount(ChatSettingsPanel, { props: { show: true }, global: { stubs: globalStubs } });
    await flushPromises();
    const prompt = wrapper.get<HTMLTextAreaElement>('[data-testid="chat-setting-system-prompt-textarea"]');
    await prompt.setValue('unsaved prompt');
    mockCurrentChat.value.endpoint = { type: 'openai', url: 'https://example.invalid/v1', httpHeaders: [['X-Custom', Secret.from({ value: 'after' })]] };
    await nextTick();
    expect(wrapper.get<HTMLInputElement>('[data-testid="chat-setting-http-header-value-input"]').element.value).toBe('after');
    expect(prompt.element.value).toBe('unsaved prompt');
  });

  it('moves the warning between the collapsed endpoint summary and the URL without recreating the input', async () => {
    const wrapper = mount(ChatSettingsPanel, {
      props: { show: true },
      global: { stubs: { ...globalStubs, CspLmEndpointHint: { props: ['endpoint', 'operation', 'presentation', 'activityForDisplayOnly'], template: '<button type="button" data-testid="url-warning-probe" :data-presentation="presentation" :data-activity="activityForDisplayOnly">Connection warning</button>' } } },
    });
    await flushPromises();
    const trigger = wrapper.get('[data-testid="chat-setting-connection-trigger"]');
    const input = wrapper.get<HTMLInputElement>('[data-testid="chat-setting-url-input"]');
    const original = input.element;
    const disclosure = original.closest('.settings-collapse');
    const fetchCount = mockFetchAvailableModels.mock.calls.length;
    const mainWarnings = () => wrapper.findAll('[data-testid="url-warning-probe"]').filter(warning => trigger.element.parentElement?.contains(warning.element) || disclosure?.contains(warning.element));
    expect(mainWarnings()).toHaveLength(1);
    const summaryWarning = mainWarnings()[0]!;
    expect(trigger.element.nextElementSibling).toBe(summaryWarning.element);
    expect(summaryWarning.element.closest('[aria-hidden="true"]')).toBeNull();
    expect(summaryWarning.attributes('data-presentation')).toBe('compact');
    expect(summaryWarning.attributes('data-activity')).toBe('connection');
    expect(original.parentElement?.querySelector('[data-testid="url-warning-probe"]')).toBeNull();
    expect(disclosure?.getAttribute('aria-hidden')).toBe('true');
    await trigger.trigger('click');
    expect(disclosure?.getAttribute('aria-hidden')).toBe('false');
    expect(mainWarnings()).toHaveLength(1);
    const warning = mainWarnings()[0]!;
    expect(trigger.element.parentElement?.querySelector('[data-testid="url-warning-probe"]')).toBeNull();
    const label = wrapper.get(`label[for="${original.id}"]`);
    expect(label.element.parentElement?.querySelector('[data-testid="url-warning-probe"]')).toBe(warning.element);
    expect(warning.element.closest('label')).toBeNull();
    expect(original.nextElementSibling).toBe(warning.element);
    expect(warning.attributes('data-presentation')).toBe('compact');
    expect(warning.attributes('data-activity')).toBe('connection');
    expect(wrapper.get('[data-testid="chat-setting-url-input"]').element).toBe(original);
    await trigger.trigger('click');
    expect(disclosure?.getAttribute('aria-hidden')).toBe('true');
    expect(mainWarnings()).toHaveLength(1);
    expect(trigger.element.nextElementSibling).toBe(mainWarnings()[0]!.element);
    expect(original.parentElement?.querySelector('[data-testid="url-warning-probe"]')).toBeNull();
    expect(wrapper.get('[data-testid="chat-setting-url-input"]').element).toBe(original);
    expect(mockFetchAvailableModels).toHaveBeenCalledTimes(fetchCount);
  });

  it('hides disabled RPC choices while preserving existing chat and title references', async () => {
    mockCurrentChat.value.endpoint = { type: 'naidan_rpc', registrationId: undefined };
    mockCurrentChat.value.titleGeneration = { endpoint: { type: 'naidan_rpc', registrationId: undefined }, model: 'same_scope', lmParameters: { ...EMPTY_LM_PARAMETERS } };
    const wrapper = mount(ChatSettingsPanel, { props: { show: true }, global: { stubs: globalStubs } });
    using _cleanupResource = {
      [Symbol.dispose]() {
        wrapper.unmount();
      },
    };
    await flushPromises();
    for (const name of ['chat-setting-endpoint-type-select', 'chat-setting-title-endpoint-type-select']) {
      const select = wrapper.get(`[data-testid="${name}"]`);
      expect(select.element).toHaveProperty('value', 'naidan_rpc');
      expect(select.get('option[value="naidan_rpc"]').element).toHaveProperty('disabled', true);
    }
    mockSettings.value.experimental = { naidanRpc: 'enabled' };
    await nextTick();
    for (const name of ['chat-setting-endpoint-type-select', 'chat-setting-title-endpoint-type-select']) {
      expect(wrapper.get(`[data-testid="${name}"]`).get('option[value="naidan_rpc"]').element).toHaveProperty('disabled', false);
    }
    mockSettings.value.experimental = undefined;
    mockCurrentChat.value.endpoint = undefined;
    mockCurrentChat.value.titleGeneration = 'inherit';
    await nextTick();
    for (const name of ['chat-setting-endpoint-type-select', 'chat-setting-title-endpoint-type-select']) {
      expect(wrapper.get(`[data-testid="${name}"]`).find('option[value="naidan_rpc"]').exists()).toBe(false);
    }
  });

  const mockFetchAvailableModels = vi.fn().mockResolvedValue(['model-1', 'model-2']);
  const mockUpdateChatSettings = vi.fn().mockImplementation(({ id, updates }) => {
    if (mockCurrentChat.value?.id === id) {
      Object.assign(mockCurrentChat.value, updates);
    }
  });
  const mockCurrentChat = ref<any>(null);
  const mockCurrentGroup = ref<ChatGroup | null>(null);

  const mockSettings = reactive<{
    value: {
      endpoint: Endpoint,
      experimental?: Settings['experimental'],
      defaultModelId: string,
      titleGeneration: SettingsTitleGeneration,
      lmParameters?: LmParameters,
      systemPrompt?: string,
      providerProfiles: {
        id: string,
        name: string,
        endpoint: Endpoint,
        defaultModelId?: string,
        titleModelId?: string,
      }[],
    },
  }>({
    value: {
      endpoint: { type: 'openai', url: 'http://global:1234' },
      defaultModelId: 'global-model',
      titleGeneration: { endpoint: 'same_scope', model: 'same_scope', lmParameters: { temperature: undefined, topP: undefined, maxCompletionTokens: undefined, presencePenalty: undefined, frequencyPenalty: undefined, stop: undefined, reasoning: { effort: undefined } } },
      systemPrompt: undefined,
      providerProfiles: [
        {
          id: 'profile-1',
          name: 'My Ollama',
          endpoint: { type: 'ollama', url: 'http://ollama:11434' },
          defaultModelId: 'llama3',
          titleModelId: 'llama3-title',
        },
      ],
    },
  });

  const modelSelectorStub = {
    template: '<div><span v-if="loading" class="loading-mock">Loading</span></div>',
    props: ['modelValue', 'loading', 'placeholder', 'models', 'allowClear', 'clearLabel', 'disabled', 'inheritedModel'],
  };
  const globalStubs = {
    RouterLink: RouterLinkStub,
    SettingsSelect: SettingsSelectStub,
    ScopedMountSettings: true,
    LmToolsSettings: true,
    RpcRegistrationSelect: true,
    XIcon: true,
    RefreshCwIcon: true,
    GlobeIcon: true,
    Loader2Icon: true,
    Settings2Icon: true,
    AlertCircleIcon: true,
    TransformersJsUpsell: {
      name: 'TransformersJsUpsell',
      template: '<div data-testid="upsell-stub"></div>',
      props: ['show'],
    },
    CheckIcon: { name: 'Check', template: '<span class="check-stub" />' },
    ModelSelector: { name: 'ModelSelector', ...modelSelectorStub },
    LmParametersEditor: {
      name: 'LmParametersEditor',
      template: '<div data-testid="lm-parameters-editor-mock"></div>',
      props: ['modelValue'],
    },
  };

  beforeEach(async () => {
    await ensureAllStringsForTest({ locale: 'en' });
    vi.clearAllMocks();

    // Reset global settings to a predictable state
    mockSettings.value = {
      endpoint: { type: 'openai', url: 'http://global:1234' },
      defaultModelId: 'global-model',
      titleGeneration: { endpoint: 'same_scope', model: 'same_scope', lmParameters: { temperature: undefined, topP: undefined, maxCompletionTokens: undefined, presencePenalty: undefined, frequencyPenalty: undefined, stop: undefined, reasoning: { effort: undefined } } },
      systemPrompt: undefined,
      lmParameters: undefined,
      providerProfiles: [
        {
          id: 'profile-1',
          name: 'My Ollama',
          endpoint: { type: 'ollama', url: 'http://ollama:11434' },
          defaultModelId: 'llama3',
          titleModelId: 'llama3-title',
        },
      ],
    };

    mockCurrentGroup.value = null;
    // Create a NEW reactive object for each test to avoid cross-test pollution
    mockCurrentChat.value = reactive({
      id: 'chat-1',
      endpoint: undefined,
      modelId: undefined,
      systemPrompt: undefined,
      lmParameters: undefined,
    });

    const resolveMockTitleGeneration = ({
      titleGeneration,
      sameScopeEndpoint,
      sameScopeModelId,
      sameScopeLmParameters,
    }: {
      titleGeneration: SettingsTitleGeneration | undefined,
      sameScopeEndpoint: Endpoint,
      sameScopeModelId: string | undefined,
      sameScopeLmParameters: LmParameters | undefined,
    }) => {
      const value = titleGeneration ?? { endpoint: 'same_scope' as const, model: 'same_scope' as const, lmParameters: { temperature: undefined, topP: undefined, maxCompletionTokens: undefined, presencePenalty: undefined, frequencyPenalty: undefined, stop: undefined, reasoning: { effort: undefined } } };
      if (value === 'disabled') {
        return 'disabled';
      }
      return {
        endpoint: value.endpoint === 'same_scope' ? sameScopeEndpoint : value.endpoint,
        modelId: value.model === 'same_scope' ? sameScopeModelId : value.model.id,
        lmParameters: value.lmParameters === 'same_scope' ? sameScopeLmParameters : value.lmParameters,
      };
    };

    const mockResolvedSettings = computed(() => {
      const chat = mockCurrentChat.value as any;
      const s = mockSettings.value;
      const endpoint = chat?.endpoint ?? s.endpoint;
      const modelId = chat?.modelId || s.defaultModelId;
      return {
        endpoint,
        modelId,
        titleGeneration: resolveMockTitleGeneration({
          titleGeneration: chat?.titleGeneration === undefined || chat?.titleGeneration === 'inherit'
            ? s.titleGeneration
            : chat.titleGeneration,
          sameScopeEndpoint: endpoint,
          sameScopeModelId: modelId,
          sameScopeLmParameters: chat?.lmParameters ?? s.lmParameters,
        }),
        systemPromptMessages: s.systemPrompt ? [s.systemPrompt] : [],
        lmParameters: chat?.lmParameters ?? s.lmParameters,
        sources: {
          endpoint: chat?.endpoint ? 'chat' : 'global',
          modelId: chat?.modelId ? 'chat' : 'global',
          autoTitleEnabled: 'global',
          titleModelId: 'global',
          titleGeneration: chat?.titleGeneration === undefined || chat?.titleGeneration === 'inherit' ? 'global' : 'chat',
          systemPrompt: 'global',
          lmParameters: { temperature: undefined, topP: undefined, maxCompletionTokens: undefined, presencePenalty: undefined, frequencyPenalty: undefined, stop: undefined, reasoning: { effort: undefined } },
        },
      };
    });
    const mockInheritedSettings = computed(() => {
      const s = mockSettings.value;
      return {
        endpoint: s.endpoint,
        modelId: s.defaultModelId,
        titleGeneration: resolveMockTitleGeneration({
          titleGeneration: s.titleGeneration,
          sameScopeEndpoint: s.endpoint,
          sameScopeModelId: s.defaultModelId,
          sameScopeLmParameters: s.lmParameters,
        }),
        systemPromptMessages: s.systemPrompt ? [s.systemPrompt] : [],
        lmParameters: s.lmParameters,
        sources: {
          endpoint: 'global' as const,
          modelId: 'global' as const,
          autoTitleEnabled: 'global' as const,
          titleModelId: 'global' as const,
          titleGeneration: 'global' as const,
          systemPrompt: 'global' as const,
          lmParameters: { temperature: undefined, topP: undefined, maxCompletionTokens: undefined, presencePenalty: undefined, frequencyPenalty: undefined, stop: undefined, reasoning: { effort: undefined } },
        },
      };
    });

    (useCurrentChatState as unknown as Mock).mockReturnValue({
      currentChatId: computed(() => mockCurrentChat.value?.id),
      currentChat: computed(() => mockCurrentChat.value),
      currentChatGroup: computed(() => mockCurrentGroup.value),
      activeMessages: computed(() => []),
      allMessages: computed(() => []),
      resolvedSettings: mockResolvedSettings,
      inheritedSettings: mockInheritedSettings,
      chatGroups: computed(() => []),
      sidebarItems: computed(() => []),
      TEST_ONLY: {},
    });

    mockAvailableModelsRef.value = ['model-1', 'model-2'];
    mockFetchingModelsRef.value = false;
    vi.mocked(useChatMetadata).mockReturnValue({
      rename: vi.fn(),
      toggleDebug: vi.fn(),
      updateModel: vi.fn(),
      updateGroupOverride: vi.fn(),
      updateScopedSettings: async ({ chatId, changes }) => {
        const current = mockCurrentChat.value?.id === chatId
          ? mockCurrentChat.value
          : {
            ...mockCurrentChat.value,
            id: chatId,
            root: { items: [] },
          } as Chat;
        const updated = applyScopedSettingChangesToChat({
          current,
          changes,
          updatedAt: Date.now(),
        });
        const updates: Record<string, unknown> = {};
        for (const change of changes) {
          switch (change.field) {
          case 'endpoint':
            updates.endpoint = updated.endpoint;
            break;
          case 'model_id':
            updates.modelId = updated.modelId;
            break;
          case 'title_generation':
            updates.titleGeneration = updated.titleGeneration;
            break;
          case 'system_prompt':
            updates.systemPrompt = updated.systemPrompt;
            break;
          case 'llama_cpp_browser_image':
          case 'llama_cpp_browser_mtp':
            updates.llamaCppBrowser = updated.llamaCppBrowser;
            break;
          case 'lm_param_temperature':
          case 'lm_param_top_p':
          case 'lm_param_max_completion_tokens':
          case 'lm_param_presence_penalty':
          case 'lm_param_frequency_penalty':
          case 'lm_param_stop':
          case 'lm_param_reasoning_effort':
            updates.lmParameters = updated.lmParameters;
            break;
          default: {
            const _ex: never = change;
            throw new Error(`Unhandled test change: ${String(_ex)}`);
          }
          }
        }
        await mockUpdateChatSettings({ id: chatId, updates });
      },
      updateSettings: async ({ chatId, updates }) => {
        await mockUpdateChatSettings({ id: chatId, updates });
      },
      reasoningEffort: vi.fn(),
      updateReasoningEffort: vi.fn(),
      TEST_ONLY: {},
    });
    vi.mocked(useChatModels).mockReturnValue({
      availableModelIds: computed(() => mockAvailableModelsRef.value) as unknown as ReturnType<typeof useChatModels>['availableModelIds'],
      fetchingModelIds: computed(() => mockFetchingModelsRef.value),
      fetchModelIdsForChat: async ({ chatId }) => {
        return await mockFetchAvailableModels({ chatId });
      },
      fetchModelIdsForGlobalEndpoint: vi.fn(),
      fetchModelIdsForEndpoint: async ({ endpoint }) => {
        return await mockFetchAvailableModels({ endpoint });
      },
      TEST_ONLY: {},
    });

    (useSettings as unknown as Mock).mockReturnValue({
      settings: toRef(mockSettings, 'value'),
    });
  });

  it('removes_HTTP_fields_when_switching_to_transformers_js', async () => {
    Object.assign(mockCurrentChat.value, {
      endpoint: {
        type: 'openai',
        url: 'http://example.test/v1',
        httpHeaders: [['Authorization', Secret.from({ value: 'Bearer token' })]],
      },
    });

    const wrapper = mount(ChatSettingsPanel, {
      props: { show: true },
      global: { stubs: globalStubs },
    });
    await nextTick();

    await wrapper.get('[data-testid="chat-setting-endpoint-type-select"]').setValue('transformers_js');
    await flushPromises();

    expect(mockUpdateChatSettings).toHaveBeenLastCalledWith({
      id: 'chat-1',
      updates: expect.objectContaining({
        endpoint: { type: 'transformers_js' },
      }),
    });
  });

  it('keeps the browser-provided endpoint option enabled when the API is unavailable', () => {
    vi.stubGlobal('LanguageModel', undefined);
    const wrapper = mount(ChatSettingsPanel, {
      props: { show: true },
      global: { stubs: globalStubs },
    });

    const option = wrapper.get('option[value="browser_provided_lm"]');
    expect((option.element as HTMLOptionElement).disabled).toBe(false);

    wrapper.unmount();
    vi.unstubAllGlobals();
  });

  it('persists browser-provided chat model and same-scope title setting with a chat endpoint override', async () => {
    vi.stubGlobal('LanguageModel', Object.assign(function LanguageModel() {}, {
      availability: vi.fn().mockResolvedValue('available'),
      create: vi.fn(),
    }));
    mockFetchAvailableModels.mockResolvedValue([BROWSER_PROVIDED_LM_MODEL_ID]);
    mockAvailableModelsRef.value = [BROWSER_PROVIDED_LM_MODEL_ID];

    const wrapper = mount(ChatSettingsPanel, {
      props: { show: true },
      global: { stubs: globalStubs },
    });
    await nextTick();

    await wrapper.get('[data-testid="chat-setting-endpoint-type-select"]').setValue('browser_provided_lm');
    await flushPromises();

    expect(mockCurrentChat.value).toMatchObject({
      endpoint: { type: 'browser_provided_lm' },
      modelId: BROWSER_PROVIDED_LM_MODEL_ID,
      titleGeneration: { endpoint: 'same_scope', model: 'same_scope', lmParameters: { temperature: undefined, topP: undefined, maxCompletionTokens: undefined, presencePenalty: undefined, frequencyPenalty: undefined, stop: undefined, reasoning: { effort: undefined } } },
    });
    wrapper.unmount();
    vi.unstubAllGlobals();
  });

  it.each([undefined, 'none', 'low', 'medium', 'high'] as const)('preserves title reasoning %s when a changed endpoint invalidates its model', async effort => {
    mockCurrentChat.value.titleGeneration = { endpoint: 'same_scope', model: { id: 'old-title-model' }, lmParameters: { ...EMPTY_LM_PARAMETERS, temperature: 0.4, reasoning: { effort } } };
    const wrapper = mount(ChatSettingsPanel, { props: { show: true }, global: { stubs: globalStubs } });
    await flushPromises();
    await wrapper.get('[data-testid="chat-setting-endpoint-type-select"]').setValue('ollama');
    await flushPromises();
    expect(mockCurrentChat.value.titleGeneration).toMatchObject({
      endpoint: 'same_scope',
      model: 'same_scope',
      lmParameters: { temperature: 0.4, reasoning: { effort } },
    });
    wrapper.unmount();
  });

  it('uses the inherited HTTP endpoint when switching from transformers_js to HTTP', async () => {
    mockSettings.value.endpoint = {
      type: 'openai',
      url: 'http://global:1234/v1',
      httpHeaders: [['X-Global', Secret.from({ value: 'value' })]],
    };
    mockCurrentChat.value.endpoint = { type: 'transformers_js' };

    const wrapper = mount(ChatSettingsPanel, {
      props: { show: true },
      global: { stubs: globalStubs },
    });
    await nextTick();

    await wrapper.get('[data-testid="chat-setting-endpoint-type-select"]').setValue('ollama');
    await flushPromises();

    expect(mockUpdateChatSettings).toHaveBeenLastCalledWith({
      id: 'chat-1',
      updates: expect.objectContaining({
        endpoint: {
          type: 'ollama',
          url: 'http://global:1234/v1',
          httpHeaders: [['X-Global', Secret.from({ value: 'value' })]],
        },
      }),
    });
  });

  it('hides endpoint URL when effective type is transformers_js', async () => {
    // 1. Local override is transformers_js
    mockCurrentChat.value.endpoint = { type: 'transformers_js' };
    const wrapper = mount(ChatSettingsPanel, {
      props: { show: true },
      global: { stubs: globalStubs },
    });
    await nextTick();
    expect(wrapper.find('[data-testid="chat-setting-url-input"]').exists()).toBe(false);

    // 2. Local is undefined (inherit), and global is transformers_js
    mockCurrentChat.value = reactive({ id: 'chat-2', endpoint: undefined });
    mockSettings.value.endpoint = { type: 'transformers_js' };
    const wrapper2 = mount(ChatSettingsPanel, {
      props: { show: true },
      global: { stubs: globalStubs },
    });
    await nextTick();
    expect(wrapper2.find('[data-testid="chat-setting-url-input"]').exists()).toBe(false);
  });

  it('shows upsell component when effective type is transformers_js', async () => {
    mockSettings.value.endpoint = { type: 'openai', url: 'http://global:1234' };
    const wrapper = mount(ChatSettingsPanel, {
      props: { show: true },
      global: { stubs: globalStubs },
    });
    await flushPromises();
    await vi.dynamicImportSettled();

    mockSettings.value.endpoint = { type: 'transformers_js' };
    await nextTick();
    await flushPromises();
    await vi.dynamicImportSettled();

    const management = wrapper.findComponent(RouterLinkStub);
    expect(management.props('to')).toMatchObject({ query: { settings: 'transformers-js' } });
  });

  it('renders correctly when a chat is active', async () => {
    const wrapper = mount(ChatSettingsPanel, {
      props: { show: true },
      global: { stubs: globalStubs },
    });
    await nextTick();
    expect(wrapper.exists()).toBe(true);
    expect(wrapper.text()).toContain('Chat Specific Overrides');
    expect(wrapper.find('[data-testid="chat-endpoint-preset-ollama--local-"]').exists()).toBe(true);
    expect(wrapper.find('[role="group"][aria-label="Connection presets"] button').exists()).toBe(true);
    expect(wrapper.text()).toContain('Endpoint Type');
  });

  it('shows title-generation inheritance as using the chat group setting', async () => {
    const wrapper = mount(ChatSettingsPanel, {
      props: { show: true },
      global: { stubs: globalStubs },
    });
    await nextTick();
    expect(wrapper.get('[data-testid="chat-setting-title-endpoint-type-select"]').element).toHaveProperty('value', 'inherit');
  });

  it('keeps the inherited title model selector editable and materializes a chat override on change', async () => {
    mockCurrentChat.value.titleGeneration = undefined;
    mockSettings.value.endpoint = { type: 'ollama', url: 'http://global-ollama' };
    mockSettings.value.defaultModelId = 'global-model';

    const wrapper = mount(ChatSettingsPanel, {
      attachTo: document.body,
      props: { show: true },
      global: { stubs: { ...globalStubs, ModelSelector: false } },
    });
    await wrapper.get('[data-testid="chat-setting-title-disclosure"]').trigger('click');

    const trigger = wrapper.get<HTMLButtonElement>('[data-testid="chat-setting-title-model-select"] [data-testid="model-selector-trigger"]');
    expect(trigger.text()).toContain('global-model');
    expect(trigger.text()).toContain('Global');
    expect(trigger.element.disabled).toBe(false);

    const popup = new DOMWrapper(document.body);
    await trigger.trigger('click');
    expect(popup.get('[data-testid="model-selector-clear"]').text()).toContain('global-model');
    mockFetchAvailableModels.mockResolvedValueOnce(['chat-title-model']);
    await popup.get('[data-testid="model-selector-refresh"]').trigger('click');
    await flushPromises();
    await popup.get('[data-testid="model-selector-option"][title="chat-title-model"]').trigger('click');
    await flushPromises();

    expect(mockCurrentChat.value.titleGeneration).toMatchObject({
      endpoint: 'same_scope',
      model: { id: 'chat-title-model' },
    });
  });

  it('preserves inherited title settings when switching the chat to override if same scope would differ', async () => {
    mockCurrentChat.value.titleGeneration = undefined;
    mockCurrentChat.value.endpoint = { type: 'openai', url: 'http://chat-openai' };
    mockCurrentChat.value.modelId = 'chat-model';
    mockSettings.value.titleGeneration = {
      endpoint: { type: 'ollama', url: 'http://group-title-ollama' },
      model: { id: 'group-title-model' },
      lmParameters: { ...EMPTY_LM_PARAMETERS, temperature: 0.3, reasoning: { effort: 'high' } },
    };

    const wrapper = mount(ChatSettingsPanel, {
      props: { show: true },
      global: { stubs: globalStubs },
    });
    await nextTick();

    const titleOverrideButton = wrapper.findAll('button').filter(button => button.text() === 'Override').at(0);
    expect(titleOverrideButton).toBeDefined();
    await titleOverrideButton!.trigger('click');
    await flushPromises();

    expect(mockCurrentChat.value.titleGeneration).toEqual({
      endpoint: { type: 'ollama', url: 'http://group-title-ollama' },
      model: { id: 'group-title-model' },
      lmParameters: { ...EMPTY_LM_PARAMETERS, temperature: 0.3, reasoning: { effort: 'high' } },
    });
  });

  it('uses same scope when switching the chat to override keeps the same resolved title settings', async () => {
    mockCurrentChat.value.titleGeneration = undefined;
    mockCurrentChat.value.lmParameters = undefined;
    mockSettings.value.lmParameters = { ...EMPTY_LM_PARAMETERS, reasoning: { effort: 'high' } };
    mockSettings.value.titleGeneration = {
      endpoint: 'same_scope',
      model: 'same_scope',
      lmParameters: 'same_scope',
    };

    const wrapper = mount(ChatSettingsPanel, {
      props: { show: true },
      global: { stubs: globalStubs },
    });
    await nextTick();

    const titleOverrideButton = wrapper.findAll('button').filter(button => button.text() === 'Override').at(0);
    expect(titleOverrideButton).toBeDefined();
    await titleOverrideButton!.trigger('click');
    await flushPromises();

    expect(mockCurrentChat.value.titleGeneration).toEqual({
      endpoint: 'same_scope',
      model: 'same_scope',
      lmParameters: 'same_scope',
    });

    const sameScope = wrapper.get('[data-testid="chat-setting-title-reasoning-select"]').get('[data-testid="reasoning-effort-same-scope"]');
    expect(sameScope.getComponent(SettingsSourceBadge).props('source')).toMatchObject({ label: 'Same chat' });
    expect(sameScope.text()).toContain('High');
    expect(sameScope.attributes('aria-pressed')).toBe('true');

    mockSettings.value.lmParameters = { ...EMPTY_LM_PARAMETERS, reasoning: { effort: 'low' } };
    await nextTick();

    expect(sameScope.text()).toContain('Low');
    expect(sameScope.getComponent(SettingsSourceBadge).props('source')).toMatchObject({ label: 'Same chat' });
    expect(mockCurrentChat.value.titleGeneration.lmParameters).toBe('same_scope');
  });

  it('materializes inherited title endpoint and model when changing title reasoning', async () => {
    mockCurrentChat.value.endpoint = { type: 'openai', url: 'http://chat-openai' };
    mockCurrentChat.value.modelId = 'chat-model';
    mockSettings.value.titleGeneration = {
      endpoint: { type: 'ollama', url: 'http://group-title-ollama' },
      model: { id: 'group-title-model' },
      lmParameters: {
        temperature: 0.3,
        topP: undefined,
        maxCompletionTokens: undefined,
        presencePenalty: undefined,
        frequencyPenalty: undefined,
        stop: undefined,
        reasoning: { effort: 'high' },
      },
    };

    const wrapper = mount(ChatSettingsPanel, {
      props: { show: true },
      global: { stubs: globalStubs },
    });
    await nextTick();

    const inheritedReasoning = wrapper.get('[data-testid="chat-setting-title-reasoning-select"]').get('[data-testid="reasoning-effort-inherit"]');
    expect(inheritedReasoning.getComponent(SettingsSourceBadge).props('source')).toMatchObject({ label: 'Global' });
    expect(inheritedReasoning.text()).toContain('High');
    expect(inheritedReasoning.attributes('aria-pressed')).toBe('true');

    const titleMediumButton = wrapper.findAll('[data-testid="reasoning-effort-medium"]').at(-1);
    expect(titleMediumButton).toBeDefined();
    await titleMediumButton!.trigger('click');
    await flushPromises();

    expect(mockCurrentChat.value.titleGeneration).toEqual({
      endpoint: { type: 'ollama', url: 'http://group-title-ollama' },
      model: { id: 'group-title-model' },
      lmParameters: {
        temperature: 0.3,
        topP: undefined,
        maxCompletionTokens: undefined,
        presencePenalty: undefined,
        frequencyPenalty: undefined,
        stop: undefined,
        reasoning: { effort: 'medium' },
      },
    });
  });

  it('loads and sorts models from the inherited title endpoint without a manual refresh', async () => {
    mockCurrentChat.value.titleGeneration = undefined;
    const titleEndpoint = { type: 'ollama', url: 'http://localhost:11434' } as const;
    mockSettings.value.titleGeneration = {
      endpoint: titleEndpoint,
      model: { id: 'title-model-2' },
      lmParameters: EMPTY_LM_PARAMETERS,
    };
    mockFetchAvailableModels.mockResolvedValueOnce(['title-model-10', 'title-model-2', 'title-model-1']);

    const wrapper = mount(ChatSettingsPanel, {
      attachTo: document.body,
      props: { show: true },
      global: { stubs: { ...globalStubs, ModelSelector: false } },
    });
    await flushPromises();
    expect(mockFetchAvailableModels).toHaveBeenCalledExactlyOnceWith({ endpoint: titleEndpoint });

    await wrapper.get('[data-testid="chat-setting-title-disclosure"]').trigger('click');
    const trigger = wrapper.get('[data-testid="chat-setting-title-model-select"] [data-testid="model-selector-trigger"]');
    expect(trigger.text()).toContain('title-model-2');
    expect(trigger.text()).toContain('Global');
    await trigger.trigger('click');
    const popup = new DOMWrapper(document.body);
    expect(popup.findAll('[data-testid="model-selector-option"]').map(option => option.attributes('title'))).toEqual(['title-model-1', 'title-model-2', 'title-model-10']);
  });

  it('applies animation classes for entrance effects', () => {
    const wrapper = mount(ChatSettingsPanel, {
      props: { show: true },
      global: { stubs: globalStubs },
    });

    const modalContent = wrapper.find('.modal-content-zoom');
    expect(modalContent.exists()).toBe(true);
  });

  it('does not render when show prop is false', () => {
    const wrapper = mount(ChatSettingsPanel, {
      props: { show: false },
      global: { stubs: globalStubs },
    });
    // Look for the overlay which should be missing
    expect(wrapper.find('.fixed.inset-0').exists()).toBe(false);
  });

  it('triggers model fetch on mount if URL is localhost', async () => {
    mockCurrentChat.value.endpoint = { type: 'openai', url: 'http://localhost:11434' };
    mount(ChatSettingsPanel, {
      props: { show: true },
      global: { stubs: globalStubs },
    });
    await nextTick();
    expect(mockFetchAvailableModels).toHaveBeenCalled();
  });

  it('does not trigger model fetch on mount if URL is not localhost', async () => {
    mockCurrentChat.value.endpoint = { type: 'openai', url: 'http://remote-api.com' };
    mount(ChatSettingsPanel, {
      props: { show: true },
      global: { stubs: globalStubs },
    });
    await nextTick();
    expect(mockFetchAvailableModels).not.toHaveBeenCalled();
  });

  describe('Auto-fetch logic', () => {
    it('triggers fetch when switching to a localhost preset', async () => {
      const wrapper = mount(ChatSettingsPanel, {
        props: { show: true },
        global: { stubs: globalStubs },
      });
      await nextTick();
      mockFetchAvailableModels.mockClear();

      const ollamaBtn = wrapper.findAll('button').find(b => b.text() === 'Ollama (local)');
      await ollamaBtn?.trigger('click');

      expect(mockFetchAvailableModels).toHaveBeenCalled();
    });

    it('triggers fetch when manually entering a localhost URL', async () => {
      const wrapper = mount(ChatSettingsPanel, {
        props: { show: true },
        global: { stubs: globalStubs },
      });
      await nextTick();
      const urlInput = wrapper.find('input[data-testid="chat-setting-url-input"]');

      await urlInput.setValue('http://127.0.0.1:1234');
      // Triggers via watcher on localSettings in implementation
      expect(mockFetchAvailableModels).toHaveBeenCalled();
    });
  });

  describe('Persistence', () => {
    it('triggers updateChatSettings when endpoint settings change', async () => {
      const wrapper = mount(ChatSettingsPanel, {
        props: { show: true },
        global: { stubs: globalStubs },
      });
      await nextTick();
      const urlInput = wrapper.find('input[data-testid="chat-setting-url-input"]');

      await urlInput.setValue('http://persisted-url:1234');
      await urlInput.trigger('blur');

      expect(mockUpdateChatSettings).toHaveBeenCalledWith({
        id: 'chat-1',
        updates: expect.objectContaining({
          endpoint: expect.objectContaining({ url: 'http://persisted-url:1234' }),
        }),
      });
    });

    it('saves a model override and restores the inherited model when cleared', async () => {
      const wrapper = mount(ChatSettingsPanel, {
        attachTo: document.body,
        props: { show: true },
        global: { stubs: { ...globalStubs, ModelSelector: false } },
      });
      await nextTick();
      const trigger = wrapper.get('[data-testid="chat-setting-model-select"] [data-testid="model-selector-trigger"]');
      expect(trigger.text()).toContain('global-model');
      expect(trigger.text()).toContain('Global');
      const popup = new DOMWrapper(document.body);
      await trigger.trigger('click');
      mockFetchAvailableModels.mockResolvedValueOnce(['model-1']);
      await popup.get('[data-testid="model-selector-refresh"]').trigger('click');
      await flushPromises();
      await popup.get('[data-testid="model-selector-option"][title="model-1"]').trigger('click');
      await flushPromises();

      expect(mockUpdateChatSettings).toHaveBeenCalledWith({
        id: 'chat-1',
        updates: expect.objectContaining({
          modelId: 'model-1',
        }),
      });
      expect(trigger.text()).toBe('model-1');

      await trigger.trigger('click');
      await popup.get('[data-testid="model-selector-clear"]').trigger('click');
      await flushPromises();
      expect(mockUpdateChatSettings).toHaveBeenLastCalledWith({ id: 'chat-1', updates: { modelId: undefined } });
      expect(trigger.text()).toContain('global-model');
      expect(trigger.text()).toContain('Global');

      await trigger.trigger('click');
      expect(popup.find('[data-testid="model-selector-dropdown"]').exists()).toBe(true);
      mockCurrentChat.value = { ...mockCurrentChat.value, id: 'chat-2' };
      await flushPromises();
      expect(popup.find('[data-testid="model-selector-dropdown"]').exists()).toBe(false);
    });

    it('triggers updateChatSettings and clears browser-provided model IDs when a preset is applied', async () => {
      Object.assign(mockCurrentChat.value, {
        endpoint: { type: 'browser_provided_lm' },
        modelId: BROWSER_PROVIDED_LM_MODEL_ID,
        titleModelId: BROWSER_PROVIDED_LM_MODEL_ID,
      });
      const wrapper = mount(ChatSettingsPanel, {
        props: { show: true },
        global: { stubs: globalStubs },
      });
      await nextTick();
      const ollamaBtn = wrapper.findAll('button').find(b => b.text() === 'Ollama (local)');

      await ollamaBtn?.trigger('click');

      expect(mockUpdateChatSettings).toHaveBeenCalledWith({
        id: 'chat-1',
        updates: expect.objectContaining({
          endpoint: { type: 'ollama', url: 'http://localhost:11434' },
          modelId: undefined,
        }),
      });
    });

    it('triggers updateChatSettings when a provider profile is applied', async () => {
      const wrapper = mount(ChatSettingsPanel, {
        props: { show: true },
        global: { stubs: globalStubs },
      });
      await nextTick();
      const select = wrapper.get('[data-testid="chat-setting-profile-select"]'); // First select is Profile Switcher

      await select.setValue('profile-1');
      await select.trigger('change');

      expect(mockUpdateChatSettings).toHaveBeenCalledWith({
        id: 'chat-1',
        updates: expect.objectContaining({
          endpoint: { type: 'ollama', url: 'http://ollama:11434' },
        }),
      });
    });
  });

  describe('Quick Profile Switcher', () => {
    it('applies a selected profile to the current chat', async () => {
      const wrapper = mount(ChatSettingsPanel, {
        props: { show: true },
        global: { stubs: globalStubs },
      });
      await nextTick();
      const select = wrapper.get('[data-testid="chat-setting-profile-select"]'); // First select is the profile switcher

      await select.setValue('profile-1');
      await select.trigger('change');
      await nextTick();

      expect(mockCurrentChat.value).toMatchObject({
        endpoint: {
          type: 'ollama',
          url: 'http://ollama:11434',
        },
        modelId: 'llama3',
        titleGeneration: { endpoint: 'same_scope', model: { id: 'llama3-title' }, lmParameters: { temperature: undefined, topP: undefined, maxCompletionTokens: undefined, presencePenalty: undefined, frequencyPenalty: undefined, stop: undefined, reasoning: { effort: undefined } } },
      });

      // Should reset selection after apply
      const vm = wrapper.vm as any;
      expect(vm.selectedProviderProfileId).toBe('');
    });

    it('removes_HTTP_fields_when_applying_a_transformers_js_profile', async () => {
      mockSettings.value.providerProfiles.push({
        id: 'p-transformers',
        name: 'Transformers.js Profile',
        endpoint: { type: 'transformers_js' },
        defaultModelId: 'transformers-model',
      });
      Object.assign(mockCurrentChat.value, {
        endpoint: {
          type: 'openai',
          url: 'http://old.test/v1',
          httpHeaders: [['X-Old', Secret.from({ value: 'value' })]],
        },
      });

      const wrapper = mount(ChatSettingsPanel, {
        props: { show: true },
        global: { stubs: globalStubs },
      });
      await nextTick();

      const select = wrapper.get('[data-testid="chat-setting-profile-select"]');
      await select.setValue('p-transformers');
      await select.trigger('change');
      await flushPromises();

      expect(mockUpdateChatSettings).toHaveBeenCalledWith({
        id: 'chat-1',
        updates: expect.objectContaining({
          endpoint: { type: 'transformers_js' },
        }),
      });
    });

    it('applies headers from a selected profile', async () => {
      const mockProfileWithHeaders = {
        id: 'p-h',
        name: 'Header Profile',
        endpoint: {
          type: 'openai' as const,
          url: 'http://h:1234',
          httpHeaders: [['X-Header', Secret.from({ value: 'Value' })]] as [name: string, value: Secret<string>][],
        },
        defaultModelId: 'm1',
      };
      mockSettings.value.providerProfiles.push(mockProfileWithHeaders);

      const wrapper = mount(ChatSettingsPanel, {
        props: { show: true },
        global: { stubs: globalStubs },
      });
      await nextTick();
      const select = wrapper.get('[data-testid="chat-setting-profile-select"]');

      await select.setValue('p-h');
      await select.trigger('change');

      expect(mockUpdateChatSettings).toHaveBeenCalledWith({
        id: 'chat-1',
        updates: expect.objectContaining({
          endpoint: expect.objectContaining({ httpHeaders: [['X-Header', Secret.from({ value: 'Value' })]] }),
        }),
      });
    });
  });

  describe('Custom HTTP Headers', () => {
    it('supports adding and removing headers directly', async () => {
      const wrapper = mount(ChatSettingsPanel, {
        props: { show: true },
        global: { stubs: globalStubs },
      });
      await nextTick();

      const addBtn = wrapper.get('[data-testid="chat-setting-http-header-add-button"]');
      await addBtn?.trigger('click');
      await nextTick();

      await wrapper.get('[data-testid="chat-setting-http-header-name-input"]').setValue('X-Manual');
      await wrapper.get('[data-testid="chat-setting-http-header-name-input"]').trigger('blur');
      await wrapper.get('[data-testid="chat-setting-http-header-value-input"]').setValue('Val-Manual');
      await wrapper.get('[data-testid="chat-setting-http-header-value-input"]').trigger('blur');

      expect(mockUpdateChatSettings).toHaveBeenCalledWith({
        id: 'chat-1',
        updates: expect.objectContaining({
          endpoint: expect.objectContaining({ httpHeaders: expect.arrayContaining([['X-Manual', Secret.from({ value: 'Val-Manual' })]]) }),
        }),
      });

      // Remove
      const removeBtn = wrapper.get('[data-testid="chat-setting-http-header-remove-button"]');
      await removeBtn?.trigger('click');
      await flushPromises();

      expect(mockUpdateChatSettings).toHaveBeenCalledWith({
        id: 'chat-1',
        updates: expect.objectContaining({
          endpoint: expect.objectContaining({ httpHeaders: [] }),
        }),
      });
    });
  });

  describe('Endpoint Presets', () => {
    it('applies Ollama preset when clicked', async () => {
      const wrapper = mount(ChatSettingsPanel, {
        props: { show: true },
        global: { stubs: globalStubs },
      });
      await nextTick();
      const ollamaBtn = wrapper.findAll('button').find(b => b.text() === 'Ollama (local)');

      await ollamaBtn?.trigger('click');

      expect(mockUpdateChatSettings).toHaveBeenCalledWith({
        id: 'chat-1',
        updates: expect.objectContaining({
          endpoint: { type: 'ollama', url: 'http://localhost:11434' },
        }),
      });
    });

    it('applies LM Studio preset when clicked', async () => {
      const wrapper = mount(ChatSettingsPanel, {
        props: { show: true },
        global: { stubs: globalStubs },
      });
      await nextTick();
      const lmStudioBtn = wrapper.findAll('button').find(b => b.text() === 'LM Studio (local)');

      await lmStudioBtn?.trigger('click');

      expect(mockUpdateChatSettings).toHaveBeenCalledWith({
        id: 'chat-1',
        updates: expect.objectContaining({
          endpoint: { type: 'openai', url: 'http://localhost:1234/v1' },
        }),
      });
    });
  });

  describe('Manual Overrides', () => {
    it('updates currentChat endpointType through direct selection', async () => {
      const wrapper = mount(ChatSettingsPanel, {
        props: { show: true },
        global: { stubs: globalStubs },
      });
      await nextTick();
      const typeSelect = wrapper.get('[data-testid="chat-setting-endpoint-type-select"]'); // Second select is Type

      await typeSelect!.setValue('ollama');
      await typeSelect!.trigger('change');
      expect(mockUpdateChatSettings).toHaveBeenCalledWith({
        id: 'chat-1',
        updates: expect.objectContaining({
          endpoint: expect.objectContaining({ type: 'ollama' }),
        }),
      });
    });

    it('updates currentChat endpointUrl through text input', async () => {
      const wrapper = mount(ChatSettingsPanel, {
        props: { show: true },
        global: { stubs: globalStubs },
      });
      await nextTick();
      const urlInput = wrapper.find('input[data-testid="chat-setting-url-input"]');

      await urlInput.setValue('http://custom-api:8000');
      await urlInput.trigger('blur');
      expect(mockUpdateChatSettings).toHaveBeenCalledWith({
        id: 'chat-1',
        updates: expect.objectContaining({
          endpoint: expect.objectContaining({ url: 'http://custom-api:8000' }),
        }),
      });
    });

    it('does not affect other chats when overriding settings', async () => {
      const wrapper = mount(ChatSettingsPanel, {
        props: { show: true },
        global: { stubs: globalStubs },
      });
      await nextTick();
      const urlInput = wrapper.find('input[data-testid="chat-setting-url-input"]');

      // Act: change current chat URL
      await urlInput.setValue('http://changed:8888');
      await urlInput.trigger('blur');

      expect(mockUpdateChatSettings).toHaveBeenCalledWith({
        id: 'chat-1',
        updates: expect.objectContaining({
          endpoint: expect.objectContaining({ url: 'http://changed:8888' }),
        }),
      });
    });

    it('does not affect global settings when overriding chat settings', async () => {
      mockSettings.value.endpoint = { type: 'openai', url: 'http://global:1234' };
      mockCurrentChat.value.titleGeneration = { endpoint: 'same_scope', model: 'same_scope', lmParameters: { temperature: undefined, topP: undefined, maxCompletionTokens: undefined, presencePenalty: undefined, frequencyPenalty: undefined, stop: undefined, reasoning: { effort: undefined } } };
      const wrapper = mount(ChatSettingsPanel, {
        props: { show: true },
        global: { stubs: globalStubs },
      });
      await nextTick();
      const urlInput = wrapper.find('input[data-testid="chat-setting-url-input"]');

      // Act: change current chat URL
      await urlInput.setValue('http://overridden-url:9999');
      await urlInput.trigger('blur');

      // Assert: global settings remain original
      expect(mockSettings.value.endpoint).toEqual({ type: 'openai', url: 'http://global:1234' });
    });
  });

  describe('Persistence & Timing', () => {
    it('saves settings to the previous chat when chat is switched while panel is open', async () => {
      const wrapper = mount(ChatSettingsPanel, {
        props: { show: true },
        global: { stubs: globalStubs },
      });
      await nextTick();

      const urlInput = wrapper.find('input[data-testid="chat-setting-url-input"]');
      await urlInput.setValue('http://new-url-for-A');

      // Switch chat
      mockCurrentChat.value = {
        id: 'chat-B',
        endpoint: { type: 'openai', url: 'http://B' },
      };
      await nextTick();
      await flushPromises();

      expect(mockUpdateChatSettings).toHaveBeenCalledWith({
        id: 'chat-1',
        updates: expect.objectContaining({
          endpoint: expect.objectContaining({ url: 'http://new-url-for-A' }),
        }),
      });
    });

    it('uses the previous chat inherited endpoint type when saving during a chat switch', async () => {
      mockSettings.value.endpoint = { type: 'ollama', url: 'http://global:1234' };
      const wrapper = mount(ChatSettingsPanel, {
        props: { show: true },
        global: { stubs: globalStubs },
      });
      await nextTick();
      mockUpdateChatSettings.mockClear();

      const urlInput = wrapper.get('input[data-testid="chat-setting-url-input"]');
      await urlInput.setValue('http://ollama-for-A');

      mockCurrentChat.value = reactive({
        id: 'chat-B',
        endpoint: { type: 'openai', url: 'http://openai-for-B' },
        modelId: undefined,
        titleGeneration: 'inherit',
        systemPrompt: undefined,
        lmParameters: undefined,
      });
      await nextTick();
      await flushPromises();

      expect(mockUpdateChatSettings).toHaveBeenCalledWith({
        id: 'chat-1',
        updates: expect.objectContaining({
          endpoint: expect.objectContaining({
            type: 'ollama',
            url: 'http://ollama-for-A',
          }),
        }),
      });
    });

    it('does not write a stale model override when the hidden panel observes an external model change', async () => {
      mount(ChatSettingsPanel, {
        props: { show: false },
        global: { stubs: globalStubs },
      });
      await nextTick();
      mockUpdateChatSettings.mockClear();

      mockCurrentChat.value.modelId = 'model-2';
      await nextTick();

      mockCurrentChat.value = reactive({
        id: 'chat-B',
        endpoint: undefined,
        modelId: undefined,
        titleGeneration: 'inherit',
        systemPrompt: undefined,
        lmParameters: undefined,
      });
      await nextTick();
      await flushPromises();

      expect(mockUpdateChatSettings).not.toHaveBeenCalled();
    });

    it('saves settings when the modal is closed via props even if blur hasn\'t fired yet', async () => {
      const wrapper = mount(ChatSettingsPanel, {
        props: { show: true },
        global: { stubs: globalStubs },
      });
      await nextTick();

      const urlInput = wrapper.find('input[data-testid="chat-setting-url-input"]');
      await urlInput.setValue('http://closing-save');

      // Simulate closing the modal via the prop
      await wrapper.setProps({ show: false });
      await nextTick();

      expect(mockUpdateChatSettings).toHaveBeenCalledWith({
        id: 'chat-1',
        updates: expect.objectContaining({
          endpoint: expect.objectContaining({ url: 'http://closing-save' }),
        }),
      });
    });

    it('preserves a dirty LM parameter while synchronizing another parameter externally', async () => {
      let resolveSave: (() => void) | undefined;
      mockUpdateChatSettings.mockImplementationOnce(() => new Promise<void>((resolve) => {
        resolveSave = resolve;
      }));

      const wrapper = mount(ChatSettingsPanel, {
        props: { show: true },
        global: { stubs: globalStubs },
      });
      await nextTick();

      const editor = wrapper.getComponent({ name: 'LmParametersEditor' });
      editor.vm.$emit('update:modelValue', {
        temperature: 0.8,
        reasoning: { effort: undefined },
      });
      await nextTick();

      mockCurrentChat.value.lmParameters = {
        reasoning: { effort: 'high' },
      };
      await nextTick();

      expect(editor.props('modelValue')).toEqual(expect.objectContaining({
        temperature: 0.8,
        reasoning: { effort: 'high' },
      }));

      resolveSave?.();
      await flushPromises();
    });

    it('synchronizes settings from the current chat when the modal is reopened', async () => {
      mockCurrentChat.value = {
        id: 'chat-1',
        endpoint: { type: 'openai', url: 'http://original' },
      };

      const wrapper = mount(ChatSettingsPanel, {
        props: { show: true },
        global: { stubs: globalStubs },
      });
      await nextTick();

      // Close modal
      await wrapper.setProps({ show: false });
      await nextTick();

      // Update chat settings "in the background" (e.g. from storage sync)
      mockCurrentChat.value.endpoint = { type: 'openai', url: 'http://updated-externally' };

      // Reopen modal
      await wrapper.setProps({ show: true });
      await nextTick();

      const urlInput = wrapper.find('input[data-testid="chat-setting-url-input"]');
      expect((urlInput.element as HTMLInputElement).value).toBe('http://updated-externally');
    });
  });

  describe('Restore to Global', () => {
    it('clears all overrides when "Restore defaults" is clicked', async () => {
      Object.assign(mockCurrentChat.value, {
        endpoint: { type: 'ollama', url: 'http://overridden:11434' },
        modelId: 'overridden-model',
        systemPrompt: { content: 'test', behavior: 'override' },
        lmParameters: { temperature: 0.5 },
      });

      const wrapper = mount(ChatSettingsPanel, {
        props: { show: true },
        global: { stubs: globalStubs },
      });
      await nextTick();
      const restoreBtn = wrapper.find('[data-testid="chat-setting-restore-defaults"]');

      await restoreBtn.trigger('click');

      expect(mockUpdateChatSettings).toHaveBeenCalledWith({
        id: 'chat-1',
        updates: expect.objectContaining({
          endpoint: undefined,
        }),
      });
    });

    it('triggers updateChatSettings when restoring to global settings', async () => {
      mockCurrentChat.value!.endpoint = { type: 'ollama', url: 'http://global:1234' };
      const wrapper = mount(ChatSettingsPanel, {
        props: { show: true },
        global: { stubs: globalStubs },
      });
      await nextTick();
      const restoreBtn = wrapper.find('[data-testid="chat-setting-restore-defaults"]');

      await restoreBtn.trigger('click');

      expect(mockUpdateChatSettings).toHaveBeenCalledWith({
        id: 'chat-1',
        updates: expect.objectContaining({
          endpoint: undefined,
        }),
      });
    });
  });

  describe('Settings Resolution Indicators', () => {
    it('shows parent source status for system prompt when not overridden', async () => {
      const wrapper = mount(ChatSettingsPanel, {
        props: { show: true },
        global: { stubs: globalStubs },
      });
      await nextTick();
      const status = wrapper.find('[data-testid="chat-setting-system-prompt-caption"]');
      expect(status.text()).toBe('Chat Group: Not set');
    });

    it('shows system prompt modes and keeps the editor mounted', async () => {
      const wrapper = mount(ChatSettingsPanel, {
        props: { show: true },
        global: { stubs: globalStubs },
      });
      await nextTick();

      expect(wrapper.text()).toContain('Chat Group');
      expect(wrapper.text()).toContain('No Prompt');
      expect(wrapper.text()).toContain('Replace');
      expect(wrapper.text()).toContain('Append');
      expect(wrapper.find('[data-testid="chat-setting-system-prompt-textarea"]').exists()).toBe(true);

      await wrapper.get('[data-testid="chat-setting-system-prompt-no-prompt-button"]').trigger('click');
      await nextTick();
      expect(wrapper.find('[data-testid="chat-setting-system-prompt-textarea"]').exists()).toBe(true);

      await wrapper.get('[data-testid="chat-setting-system-prompt-replace-button"]').trigger('click');
      await nextTick();
      expect(wrapper.find('[data-testid="chat-setting-system-prompt-textarea"]').exists()).toBe(true);

      await wrapper.get('[data-testid="chat-setting-system-prompt-append-button"]').trigger('click');
      await nextTick();
      expect(wrapper.find('[data-testid="chat-setting-system-prompt-textarea"]').exists()).toBe(true);

      await wrapper.get('[data-testid="chat-setting-system-prompt-parent-button"]').trigger('click');
      await nextTick();
      expect(wrapper.find('[data-testid="chat-setting-system-prompt-textarea"]').exists()).toBe(true);
    });

    it('shows the chat group prompt in parent mode and materializes an override when edited', async () => {
      mockSettings.value.systemPrompt = 'Inherited prompt';
      const wrapper = mount(ChatSettingsPanel, {
        props: { show: true },
        global: { stubs: globalStubs },
      });
      await nextTick();

      const textarea = wrapper.get('[data-testid="chat-setting-system-prompt-textarea"]');
      expect((textarea.element as HTMLTextAreaElement).value).toBe('Inherited prompt');

      await textarea.setValue('Edited chat prompt');
      await textarea.trigger('blur');

      expect(mockUpdateChatSettings).toHaveBeenCalledWith({
        id: 'chat-1',
        updates: expect.objectContaining({
          systemPrompt: { behavior: 'override', content: 'Edited chat prompt' },
        }),
      });
    });

    it('keeps No Prompt editable and switches to override when typing', async () => {
      const wrapper = mount(ChatSettingsPanel, {
        props: { show: true },
        global: { stubs: globalStubs },
      });
      await nextTick();

      await wrapper.get('[data-testid="chat-setting-system-prompt-no-prompt-button"]').trigger('click');
      await flushPromises();

      expect(mockUpdateChatSettings).toHaveBeenCalledWith({
        id: 'chat-1',
        updates: expect.objectContaining({
          systemPrompt: { behavior: 'override', content: null },
        }),
      });

      const textarea = wrapper.get('[data-testid="chat-setting-system-prompt-textarea"]');
      await textarea.setValue('Prompt after none');
      await textarea.trigger('blur');

      expect(mockUpdateChatSettings).toHaveBeenCalledWith({
        id: 'chat-1',
        updates: expect.objectContaining({
          systemPrompt: { behavior: 'override', content: 'Prompt after none' },
        }),
      });
    });

    it('does not copy the chat group prompt into append mode', async () => {
      mockSettings.value.systemPrompt = 'Inherited prompt';
      const wrapper = mount(ChatSettingsPanel, {
        props: { show: true },
        global: { stubs: globalStubs },
      });
      await nextTick();

      await wrapper.get('[data-testid="chat-setting-system-prompt-append-button"]').trigger('click');
      await nextTick();

      const textarea = wrapper.get('[data-testid="chat-setting-system-prompt-textarea"]');
      expect((textarea.element as HTMLTextAreaElement).value).toBe('');
    });

    it('keeps parent-materialized text when changing from Replace to Append', async () => {
      mockSettings.value.systemPrompt = 'Inherited prompt';
      const wrapper = mount(ChatSettingsPanel, {
        props: { show: true },
        global: { stubs: globalStubs },
      });
      await nextTick();

      await wrapper.get('[data-testid="chat-setting-system-prompt-replace-button"]').trigger('click');
      await flushPromises();
      expect((wrapper.get('[data-testid="chat-setting-system-prompt-textarea"]').element as HTMLTextAreaElement).value).toBe('Inherited prompt');

      await wrapper.get('[data-testid="chat-setting-system-prompt-append-button"]').trigger('click');
      await flushPromises();
      expect((wrapper.get('[data-testid="chat-setting-system-prompt-textarea"]').element as HTMLTextAreaElement).value).toBe('Inherited prompt');
      expect(mockUpdateChatSettings).toHaveBeenCalledWith({
        id: 'chat-1',
        updates: expect.objectContaining({
          systemPrompt: { behavior: 'append', content: 'Inherited prompt' },
        }),
      });
    });

    it('materializes the chat group prompt when Replace is clicked from parent mode', async () => {
      mockSettings.value.systemPrompt = 'Inherited prompt';
      const wrapper = mount(ChatSettingsPanel, {
        props: { show: true },
        global: { stubs: globalStubs },
      });
      await nextTick();

      await wrapper.get('[data-testid="chat-setting-system-prompt-replace-button"]').trigger('click');
      await flushPromises();

      const textarea = wrapper.get('[data-testid="chat-setting-system-prompt-textarea"]');
      expect((textarea.element as HTMLTextAreaElement).value).toBe('Inherited prompt');
      expect(textarea.attributes('placeholder')).toBe('Enter instructions for this chat...');
      expect(mockUpdateChatSettings).toHaveBeenCalledWith({
        id: 'chat-1',
        updates: expect.objectContaining({
          systemPrompt: { behavior: 'override', content: 'Inherited prompt' },
        }),
      });
    });

    it('saves append editor content as append-only chat prompt content', async () => {
      mockSettings.value.systemPrompt = 'Inherited prompt';
      const wrapper = mount(ChatSettingsPanel, {
        props: { show: true },
        global: { stubs: globalStubs },
      });
      await nextTick();

      await wrapper.get('[data-testid="chat-setting-system-prompt-append-button"]').trigger('click');
      await flushPromises();

      const textarea = wrapper.get('[data-testid="chat-setting-system-prompt-textarea"]');
      await textarea.setValue('Append only prompt');
      await textarea.trigger('blur');

      expect(mockUpdateChatSettings).toHaveBeenCalledWith({
        id: 'chat-1',
        updates: expect.objectContaining({
          systemPrompt: { behavior: 'append', content: 'Append only prompt' },
        }),
      });
    });

    it('keeps editor text when switching through No Prompt while the panel is open', async () => {
      const wrapper = mount(ChatSettingsPanel, {
        props: { show: true },
        global: { stubs: globalStubs },
      });
      await nextTick();

      await wrapper.get('[data-testid="chat-setting-system-prompt-replace-button"]').trigger('click');
      await nextTick();
      await wrapper.get('[data-testid="chat-setting-system-prompt-textarea"]').setValue('Draft replace prompt');

      await wrapper.get('[data-testid="chat-setting-system-prompt-no-prompt-button"]').trigger('click');
      await flushPromises();
      expect((wrapper.get('[data-testid="chat-setting-system-prompt-textarea"]').element as HTMLTextAreaElement).value).toBe('');

      await wrapper.get('[data-testid="chat-setting-system-prompt-replace-button"]').trigger('click');
      await flushPromises();
      expect((wrapper.get('[data-testid="chat-setting-system-prompt-textarea"]').element as HTMLTextAreaElement).value).toBe('Draft replace prompt');
    });

    it('keeps editor text when switching through Chat Group while the panel is open', async () => {
      mockSettings.value.systemPrompt = 'Inherited prompt';
      const wrapper = mount(ChatSettingsPanel, {
        props: { show: true },
        global: { stubs: globalStubs },
      });
      await nextTick();

      await wrapper.get('[data-testid="chat-setting-system-prompt-append-button"]').trigger('click');
      await nextTick();
      await wrapper.get('[data-testid="chat-setting-system-prompt-textarea"]').setValue('Draft append prompt');

      await wrapper.get('[data-testid="chat-setting-system-prompt-parent-button"]').trigger('click');
      await flushPromises();
      expect((wrapper.get('[data-testid="chat-setting-system-prompt-textarea"]').element as HTMLTextAreaElement).value).toBe('Inherited prompt');

      await wrapper.get('[data-testid="chat-setting-system-prompt-append-button"]').trigger('click');
      await flushPromises();
      expect((wrapper.get('[data-testid="chat-setting-system-prompt-textarea"]').element as HTMLTextAreaElement).value).toBe('Draft append prompt');
    });

    it('keeps typed text when changing from Replace to Append', async () => {
      const wrapper = mount(ChatSettingsPanel, {
        props: { show: true },
        global: { stubs: globalStubs },
      });
      await nextTick();

      await wrapper.get('[data-testid="chat-setting-system-prompt-replace-button"]').trigger('click');
      await nextTick();
      await wrapper.get('[data-testid="chat-setting-system-prompt-textarea"]').setValue('Draft to try as append');

      await wrapper.get('[data-testid="chat-setting-system-prompt-append-button"]').trigger('click');
      await flushPromises();

      expect((wrapper.get('[data-testid="chat-setting-system-prompt-textarea"]').element as HTMLTextAreaElement).value).toBe('Draft to try as append');
      expect(mockUpdateChatSettings).toHaveBeenCalledWith({
        id: 'chat-1',
        updates: expect.objectContaining({
          systemPrompt: { behavior: 'append', content: 'Draft to try as append' },
        }),
      });
    });

    it('keeps later Replace edits when changing back to Append', async () => {
      const wrapper = mount(ChatSettingsPanel, { props: { show: true }, global: { stubs: globalStubs } });
      await nextTick();

      await wrapper.get('[data-testid="chat-setting-system-prompt-append-button"]').trigger('click');
      await flushPromises();
      expect((wrapper.get('[data-testid="chat-setting-system-prompt-textarea"]').element as HTMLTextAreaElement).value).toBe('');

      await wrapper.get('[data-testid="chat-setting-system-prompt-replace-button"]').trigger('click');
      await nextTick();
      await wrapper.get('[data-testid="chat-setting-system-prompt-textarea"]').setValue('Replace text after visiting append');

      await wrapper.get('[data-testid="chat-setting-system-prompt-append-button"]').trigger('click');
      await flushPromises();

      expect((wrapper.get('[data-testid="chat-setting-system-prompt-textarea"]').element as HTMLTextAreaElement).value).toBe('Replace text after visiting append');
      expect(mockUpdateChatSettings).toHaveBeenCalledWith({
        id: 'chat-1',
        updates: expect.objectContaining({
          systemPrompt: { behavior: 'append', content: 'Replace text after visiting append' },
        }),
      });
    });

    it('keeps typed text when changing from Append to Replace', async () => {
      mockSettings.value.systemPrompt = 'Inherited prompt';
      const wrapper = mount(ChatSettingsPanel, {
        props: { show: true },
        global: { stubs: globalStubs },
      });
      await nextTick();

      await wrapper.get('[data-testid="chat-setting-system-prompt-replace-button"]').trigger('click');
      await nextTick();
      await wrapper.get('[data-testid="chat-setting-system-prompt-append-button"]').trigger('click');
      await nextTick();
      await wrapper.get('[data-testid="chat-setting-system-prompt-textarea"]').setValue('Draft to try as replace');

      await wrapper.get('[data-testid="chat-setting-system-prompt-replace-button"]').trigger('click');
      await flushPromises();

      expect((wrapper.get('[data-testid="chat-setting-system-prompt-textarea"]').element as HTMLTextAreaElement).value).toBe('Draft to try as replace');
      expect(mockUpdateChatSettings).toHaveBeenCalledWith({
        id: 'chat-1',
        updates: expect.objectContaining({
          systemPrompt: { behavior: 'override', content: 'Draft to try as replace' },
        }),
      });
    });

    it('uses one prompt buffer across repeated Replace and Append changes', async () => {
      const wrapper = mount(ChatSettingsPanel, {
        props: { show: true },
        global: { stubs: globalStubs },
      });
      await nextTick();

      await wrapper.get('[data-testid="chat-setting-system-prompt-replace-button"]').trigger('click');
      await nextTick();
      await wrapper.get('[data-testid="chat-setting-system-prompt-textarea"]').setValue('Shared prompt draft');

      for (let index = 0; index < 4; index += 1) {
        await wrapper.get('[data-testid="chat-setting-system-prompt-append-button"]').trigger('click');
        await flushPromises();
        expect((wrapper.get('[data-testid="chat-setting-system-prompt-textarea"]').element as HTMLTextAreaElement).value).toBe('Shared prompt draft');
        expect(mockUpdateChatSettings).toHaveBeenCalledWith({
          id: 'chat-1',
          updates: expect.objectContaining({
            systemPrompt: { behavior: 'append', content: 'Shared prompt draft' },
          }),
        });

        await wrapper.get('[data-testid="chat-setting-system-prompt-replace-button"]').trigger('click');
        await flushPromises();
        expect((wrapper.get('[data-testid="chat-setting-system-prompt-textarea"]').element as HTMLTextAreaElement).value).toBe('Shared prompt draft');
        expect(mockUpdateChatSettings).toHaveBeenCalledWith({
          id: 'chat-1',
          updates: expect.objectContaining({
            systemPrompt: { behavior: 'override', content: 'Shared prompt draft' },
          }),
        });
      }
    });

    it('shows "Replace" for system prompt when overridden with override behavior', async () => {
      const wrapper = mount(ChatSettingsPanel, {
        props: { show: true },
        global: { stubs: globalStubs },
      });
      await nextTick();

      const replaceBtn = wrapper.get('[data-testid="chat-setting-system-prompt-replace-button"]');
      await replaceBtn.trigger('click');
      await nextTick();

      const textarea = wrapper.find('[data-testid="chat-setting-system-prompt-textarea"]');

      await textarea.setValue('Custom prompt');
      await textarea.trigger('blur');

      expect(wrapper.get('[data-testid="chat-setting-system-prompt-replace-button"]').attributes('aria-pressed')).toBe('true');
    });

    it('shows "Append" for system prompt when overridden with append behavior', async () => {
      const wrapper = mount(ChatSettingsPanel, {
        props: { show: true },
        global: { stubs: globalStubs },
      });
      await nextTick();
      await wrapper.get('[data-testid="chat-setting-system-prompt-append-button"]').trigger('click');

      expect(wrapper.get('[data-testid="chat-setting-system-prompt-append-button"]').attributes('aria-pressed')).toBe('true');
    });

    it('uses the chat group mode and clears override when clicking Chat Group button', async () => {
      mockCurrentChat.value.systemPrompt = { content: 'Old prompt', behavior: 'override' };
      const wrapper = mount(ChatSettingsPanel, {
        props: { show: true },
        global: { stubs: globalStubs },
      });
      await nextTick();

      expect(wrapper.find('[data-testid="chat-setting-system-prompt-textarea"]').exists()).toBe(true);

      await wrapper.get('[data-testid="chat-setting-system-prompt-parent-button"]').trigger('click');
      await flushPromises();

      expect(mockUpdateChatSettings).toHaveBeenCalledWith({
        id: 'chat-1',
        updates: expect.objectContaining({
          systemPrompt: undefined,
        }),
      });
      expect(wrapper.find('[data-testid="chat-setting-system-prompt-textarea"]').exists()).toBe(true);
      expect(wrapper.get('[data-testid="chat-setting-system-prompt-caption"]').text()).toBe('Chat Group: Not set');
    });

    it('shows "Inherited" for parameters when not overridden', async () => {
      const wrapper = mount(ChatSettingsPanel, {
        props: { show: true },
        global: { stubs: globalStubs },
      });
      await nextTick();
      const status = wrapper.find('[data-testid="resolution-status-lm-parameters"]');
      expect(status.text()).toBe('Inherited');
    });

    it('shows "Chat Overrides" for parameters when overridden', async () => {
      mockCurrentChat.value!.lmParameters = { temperature: 0.8 };
      const wrapper = mount(ChatSettingsPanel, {
        props: { show: true },
        global: { stubs: globalStubs },
      });
      await nextTick();

      const status = wrapper.find('[data-testid="resolution-status-lm-parameters"]');
      expect(status.text()).toBe('Override');
    });
  });

  describe('UI & Reactivity Edge Cases', () => {
    it('clears error message when URL is modified after a failed connection', async () => {
      mockFetchAvailableModels.mockRejectedValueOnce(new Error('Fail'));
      const wrapper = mount(ChatSettingsPanel, {
        props: { show: true },
        global: { stubs: globalStubs },
      });
      await nextTick();
      const selector = wrapper.getComponent({ name: 'ModelSelector' });

      // Force an error via the chat model picker refresh.
      await selector.vm.$emit('refresh');
      await flushPromises();
      expect(wrapper.text()).toContain('Fail');

      // Act: Change URL
      const urlInput = wrapper.find('input[data-testid="chat-setting-url-input"]');
      await urlInput.setValue('http://localhost:9999');

      // Assert: Error should be cleared by the input watcher/handler
      expect(wrapper.text()).not.toContain('Fail');
    });

    it('updates "Global" option labels when global settings change', async () => {
      mockSettings.value.endpoint = { type: 'openai', url: 'http://global:1234' };
      mockCurrentChat.value.titleGeneration = { endpoint: 'same_scope', model: 'same_scope', lmParameters: { temperature: undefined, topP: undefined, maxCompletionTokens: undefined, presencePenalty: undefined, frequencyPenalty: undefined, stop: undefined, reasoning: { effort: undefined } } };
      const wrapper = mount(ChatSettingsPanel, {
        props: { show: true },
        global: { stubs: globalStubs },
      });
      await nextTick();

      const typeSelect = wrapper.get('[data-testid="chat-setting-title-endpoint-type-select"]');
      const inheritedOption = () => typeSelect.find('option[value="inherit"]');
      expect(inheritedOption().text()).toContain('Global: OpenAI Compatible');

      // Update global setting
      mockSettings.value.endpoint = { type: 'ollama', url: 'http://global:1234' };
      await nextTick();

      expect(inheritedOption().text()).toContain('Global: Ollama');
    });
  });

  describe('UI State & Actions', () => {
    it('emits close event when close button is clicked', async () => {
      const wrapper = mount(ChatSettingsPanel, {
        props: { show: true },
        global: { stubs: globalStubs },
      });
      await nextTick();
      const closeBtn = wrapper.find('[data-testid="close-button"]');

      await closeBtn.trigger('click');
      await flushPromises();
      expect(wrapper.emitted()).toHaveProperty('close');
    });

    it('shows loading state during model fetch', async () => {
      let resolveModels!: (models: string[]) => void;
      mockFetchAvailableModels.mockImplementationOnce(() => new Promise<string[]>(resolve => {
        resolveModels = resolve;
      }));
      const wrapper = mount(ChatSettingsPanel, { props: { show: true }, global: { stubs: globalStubs } });
      await nextTick();
      const selector = wrapper.getComponent({ name: 'ModelSelector' });
      selector.vm.$emit('refresh');
      await nextTick();
      expect(selector.props('loading')).toBe(true);
      expect(wrapper.find('.loading-mock').exists()).toBe(true);
      resolveModels(['model-1']);
      await flushPromises();
      expect(selector.props('loading')).toBe(false);
    });

    it('triggers manual refresh when the chat model picker emits refresh', async () => {
      mockCurrentChat.value.endpoint = { type: 'openai', url: 'http://localhost:11434' };
      const wrapper = mount(ChatSettingsPanel, {
        props: { show: true },
        global: { stubs: globalStubs },
      });
      await nextTick();
      mockFetchAvailableModels.mockClear();

      const selector = wrapper.getComponent({ name: 'ModelSelector' });

      await selector.vm.$emit('refresh');
      expect(mockFetchAvailableModels).toHaveBeenCalledTimes(1);
    });

    it('shows error message when refresh fails', async () => {
      const errorMessage = 'OLLAMA_ORIGINS="*" ollama serve';
      mockFetchAvailableModels.mockRejectedValueOnce(new Error(errorMessage));
      const wrapper = mount(ChatSettingsPanel, {
        props: { show: true },
        global: { stubs: globalStubs },
      });
      await nextTick();
      const selector = wrapper.getComponent({ name: 'ModelSelector' });

      await selector.vm.$emit('refresh');
      await flushPromises();

      expect(wrapper.text()).toContain(errorMessage);
    });

    it('passes a naturally sorted list of models to the chat model picker', async () => {
      mockFetchingModelsRef.value = false;
      mockFetchAvailableModels.mockResolvedValueOnce(['model-10', 'model-2', 'model-1']);

      const wrapper = mount(ChatSettingsPanel, {
        props: { show: true },
        global: { stubs: globalStubs },
      });
      await nextTick();
      const selector = wrapper.getComponent({ name: 'ModelSelector' });
      selector.vm.$emit('refresh');
      await flushPromises();
      expect(selector.props('models')).toEqual(['model-1', 'model-2', 'model-10'].map(id => expect.objectContaining({ id })));
    });

    it('clears modelId override if it is not available in newly fetched models', async () => {
      mockCurrentChat.value.modelId = 'old-model';
      const wrapper = mount(ChatSettingsPanel, {
        props: { show: true },
        global: { stubs: globalStubs },
      });
      await nextTick();
      await flushPromises();

      mockFetchAvailableModels.mockResolvedValueOnce(['new-model-1', 'new-model-2']);

      const urlInput = wrapper.find('input[data-testid="chat-setting-url-input"]');
      await urlInput.setValue('http://localhost:11434');
      await urlInput.trigger('blur');
      await flushPromises();

      expect(mockUpdateChatSettings).toHaveBeenCalledWith({
        id: 'chat-1',
        updates: expect.objectContaining({
          modelId: undefined,
        }),
      });
    });
  });

  describe('Focus Management', () => {
    it('sets focus area to chat-settings when show is true, and restores to chat when false', async () => {
      const wrapper = mount(ChatSettingsPanel, {
        props: { show: false },
        global: { stubs: globalStubs },
      });
      await nextTick();

      await wrapper.setProps({ show: true });
      expect(mockSetActiveFocusArea).toHaveBeenCalledWith({ area: 'chat-settings' });

      await wrapper.setProps({ show: false });
      expect(mockSetActiveFocusArea).toHaveBeenCalledWith({ area: 'chat' });
    });
  });

  it('materializes inherited title endpoint headers when editing title headers', async () => {
    mockSettings.value.titleGeneration = {
      endpoint: {
        type: 'openai',
        url: 'https://group-title.example/v1',
        httpHeaders: [['X-Group-Title', Secret.from({ value: 'old' })]],
      },
      model: { id: 'group-title-model' },
      lmParameters: { ...EMPTY_LM_PARAMETERS, reasoning: { ...EMPTY_LM_PARAMETERS.reasoning } },
    };

    const wrapper = mount(ChatSettingsPanel, {
      props: { show: true },
      global: { stubs: globalStubs },
    });
    await nextTick();

    await wrapper.get('[data-testid="chat-setting-title-http-header-name-input"]').setValue('X-Chat-Title');
    await wrapper.get('[data-testid="chat-setting-title-http-header-name-input"]').trigger('blur');
    await wrapper.get('[data-testid="chat-setting-title-http-header-value-input"]').setValue('next');
    await wrapper.get('[data-testid="chat-setting-title-http-header-value-input"]').trigger('blur');
    await flushPromises();

    expect(mockCurrentChat.value.titleGeneration).toMatchObject({
      endpoint: {
        type: 'openai',
        url: 'https://group-title.example/v1',
        httpHeaders: [['X-Chat-Title', Secret.from({ value: 'next' })]],
      },
      model: { id: 'group-title-model' },
    });
    expect(mockSettings.value.titleGeneration).toMatchObject({
      endpoint: {
        httpHeaders: [['X-Group-Title', Secret.from({ value: 'old' })]],
      },
    });
  });

  it.each([false, true])('propagates standalone=%s to both chat and title endpoint choices without hiding features', async standalone => {
    vi.stubGlobal('__BUILD_MODE_IS_STANDALONE__', standalone);
    const wrapper = mount(ChatSettingsPanel, { props: { show: true }, global: { stubs: globalStubs } });
    using _cleanupResource = {
      [Symbol.dispose]() {
        wrapper.unmount();
        vi.unstubAllGlobals();
      },
    };
    await flushPromises();
    const transformers = wrapper.findAll('select option[value="transformers_js"]');
    const llama = wrapper.findAll('select option[value="llama_cpp_browser"]');
    expect(transformers).toHaveLength(2);
    expect(llama).toHaveLength(2);
    for (const option of transformers) {
      expect(option.element).toBeInstanceOf(HTMLOptionElement);
      expect(option.attributes('disabled') !== undefined).toBe(standalone);
      expect(option.text()).toContain('Transformers.js');
    }
    for (const option of llama) {
      expect(option.attributes('disabled')).toBeUndefined();
      expect(option.text()).toContain('llama.cpp');
    }
  });

  it('waits for auxiliary work on close, shows its failure, then accepts an explicit retry to close', async () => {
    const wrapper = mount(ChatSettingsPanel, { props: { show: true }, global: { stubs: globalStubs } });
    await flushPromises();
    const tools = wrapper.getComponent({ name: 'LmToolsSettings' });
    tools.vm.$emit('status', { pending: true, error: undefined, enabledCount: 1 });
    await nextTick();
    await wrapper.get('[data-testid="close-button"]').trigger('click');
    expect(wrapper.emitted('close')).toBeUndefined();
    tools.vm.$emit('status', { pending: false, error: 'Tool save failed', enabledCount: 1 });
    await flushPromises();
    expect(wrapper.emitted('close')).toBeUndefined();
    expect(wrapper.get('[data-testid="chat-settings-save-error"]').text()).toContain('Tool save failed');
    await wrapper.get('[data-testid="close-button"]').trigger('click');
    await flushPromises();
    expect(wrapper.emitted('close')).toHaveLength(1);
  });

  it('does not let an old close dismiss a reopened chat while its save completes', async () => {
    let completeSave: (() => void) | undefined;
    mockUpdateChatSettings.mockImplementationOnce(() => new Promise<void>(resolve => {
      completeSave = resolve;
    }));
    const wrapper = mount(ChatSettingsPanel, { props: { show: true }, global: { stubs: globalStubs } });
    await nextTick();
    await wrapper.get('[data-testid="chat-setting-url-input"]').setValue('https://changed.example/v1');
    await wrapper.get('[data-testid="close-button"]').trigger('click');
    await nextTick();
    await wrapper.setProps({ show: false });
    await wrapper.setProps({ show: true });
    completeSave?.();
    await flushPromises();
    expect(wrapper.emitted('close')).toBeUndefined();
  });

  it('ends loading for a superseded local request without contacting the new remote endpoint', async () => {
    let completeModels: ((models: string[]) => void) | undefined;
    const wrapper = mount(ChatSettingsPanel, { props: { show: true }, global: { stubs: globalStubs } });
    await flushPromises();
    mockFetchAvailableModels.mockImplementationOnce(() => new Promise<string[]>(resolve => {
      completeModels = resolve;
    }));
    const model = wrapper.getComponent({ name: 'ModelSelector' });
    model.vm.$emit('refresh');
    await nextTick();
    expect(model.props('loading')).toBe(true);
    const callCount = mockFetchAvailableModels.mock.calls.length;
    await wrapper.get('[data-testid="chat-setting-url-input"]').setValue('https://remote.example/v1');
    await nextTick();
    expect(model.props('loading')).toBe(false);
    expect(mockFetchAvailableModels).toHaveBeenCalledTimes(callCount);
    completeModels?.(['stale-model']);
    await flushPromises();
    expect(model.props('models')).toEqual([]);
  });

  it('keeps candidates when another owner uses the same endpoint and preserves unlisted host references', async () => {
    mockSettings.value.endpoint = { type: 'llama_cpp_browser' };
    mockCurrentChat.value.modelId = 'hf.co/owner/repo/model-Q4';
    const wrapper = mount(ChatSettingsPanel, { props: { show: true }, global: { stubs: globalStubs } });
    await flushPromises();
    const selector = wrapper.getComponent({ name: 'ModelSelector' });
    const candidates = selector.props('models');
    expect(mockCurrentChat.value.modelId).toBe('hf.co/owner/repo/model-Q4');
    mockCurrentChat.value = { ...mockCurrentChat.value, id: 'chat-2', modelId: undefined };
    await flushPromises();
    expect(wrapper.getComponent({ name: 'ModelSelector' }).props('models')).toEqual(candidates);
  });

  it('keeps a model refresh alive when saving another field echoes an equivalent endpoint clone', async () => {
    const wrapper = mount(ChatSettingsPanel, { props: { show: true }, global: { stubs: globalStubs } });
    await flushPromises();
    let completeModels: ((models: string[]) => void) | undefined;
    mockFetchAvailableModels.mockImplementationOnce(() => new Promise<string[]>(resolve => {
      completeModels = resolve;
    }));
    const selector = wrapper.getComponent({ name: 'ModelSelector' });
    selector.vm.$emit('refresh');
    await nextTick();
    const editor = wrapper.getComponent({ name: 'LmParametersEditor' });
    editor.vm.$emit('update:modelValue', { ...EMPTY_LM_PARAMETERS, temperature: 0.4 });
    await flushPromises();
    expect(selector.props('loading')).toBe(true);
    completeModels?.(['newly-fetched-model']);
    await flushPromises();
    expect(selector.props('models')).toEqual([expect.objectContaining({ id: 'newly-fetched-model' })]);
    expect(selector.props('loading')).toBe(false);
  });

  it.each(['inherit', 'same_scope'] as const)('materializes only this chat title connection when editing an effective %s URL', async mode => {
    const params = { ...EMPTY_LM_PARAMETERS, temperature: 0.6, reasoning: { effort: 'high' as const } };
    mockSettings.value.titleGeneration = { endpoint: { type: 'openai', url: 'https://parent-title.example/v1' }, model: { id: 'parent-title' }, lmParameters: params };
    mockCurrentChat.value.endpoint = { type: 'openai', url: 'https://main.example/v1' };
    mockCurrentChat.value.modelId = 'main-model';
    mockCurrentChat.value.titleGeneration = mode === 'inherit' ? undefined : { endpoint: 'same_scope', model: { id: 'local-title' }, lmParameters: params };
    const wrapper = mount(ChatSettingsPanel, { props: { show: true }, global: { stubs: globalStubs } });
    await flushPromises();
    const previous = mockCurrentChat.value.titleGeneration;
    const input = wrapper.get('[data-testid="chat-setting-title-endpoint-url-input"]');
    await input.trigger('focus');
    expect(mockCurrentChat.value.titleGeneration).toEqual(previous);
    await input.setValue('https://changed-title.example/v1');
    await input.trigger('blur');
    await flushPromises();
    expect(mockCurrentChat.value.titleGeneration).toMatchObject({ endpoint: { type: 'openai', url: 'https://changed-title.example/v1' }, model: { id: mode === 'inherit' ? 'parent-title' : 'local-title' }, lmParameters: { temperature: 0.6, reasoning: { effort: 'high' } } });
    expect(mockCurrentChat.value.endpoint.url).toBe('https://main.example/v1');
    expect(mockSettings.value.titleGeneration).toMatchObject({ endpoint: { url: 'https://parent-title.example/v1' } });
  });

  it('does not use an unowned shared catalog or fetch a remote endpoint when opening', async () => {
    mockAvailableModelsRef.value = ['unrelated/model'];
    const wrapper = mount(ChatSettingsPanel, { props: { show: true }, global: { stubs: globalStubs } });
    await flushPromises();
    const selector = wrapper.getComponent({ name: 'ModelSelector' });
    expect(selector.props('models')).toEqual([]);
    expect(mockFetchAvailableModels).not.toHaveBeenCalled();
    await wrapper.get('[data-testid="chat-setting-url-input"]').setValue('https://another-provider.example/v1');
    await nextTick();
    expect(selector.props('models')).toEqual([]);
    expect(mockFetchAvailableModels).not.toHaveBeenCalled();
  });

  it('keeps accessible relationships distinct when two settings panels share an app', async () => {
    const wrapper = mount({ components: { ChatSettingsPanel }, template: '<div><ChatSettingsPanel :show="true" /><ChatSettingsPanel :show="true" /></div>' }, { global: { stubs: globalStubs } });
    await flushPromises();
    const controls = wrapper.findAll('[data-testid="chat-setting-connection-trigger"]');
    const detailsIds = controls.map(control => control.attributes('aria-controls'));
    expect(new Set(detailsIds).size).toBe(2);
    for (const detailsId of detailsIds) {
      expect(wrapper.find(`[id="${detailsId}"]`).exists()).toBe(true);
    }

    const dialogs = wrapper.findAll('[role="dialog"]');
    const headingIds = dialogs.map(dialog => dialog.attributes('aria-labelledby'));
    expect(new Set(headingIds).size).toBe(2);
    for (const headingId of headingIds) {
      expect(wrapper.find(`[id="${headingId}"]`).exists()).toBe(true);
    }
    wrapper.unmount();
  });

  it('opens endpoint choices with the details and closes only the choices after selection', async () => {
    const wrapper = mount(ChatSettingsPanel, { attachTo: document.body, props: { show: true }, global: { stubs: { ...globalStubs, SettingsSelect: false, teleport: false } } });
    await flushPromises();
    const summary = wrapper.get<HTMLButtonElement>('[data-testid="chat-setting-connection-trigger"]');
    const select = wrapper.get<HTMLButtonElement>('[data-testid="chat-setting-endpoint-type-select"]');
    const details = wrapper.get(`[id="${summary.attributes('aria-controls')}"]`);
    const writesBeforeOpening = mockUpdateChatSettings.mock.calls.length;
    expect(summary.attributes('aria-expanded')).toBe('false');
    expect(select.attributes('aria-expanded')).toBe('false');

    await summary.trigger('pointerdown');
    await summary.trigger('click');
    await flushPromises();
    const menu = new DOMWrapper(document.getElementById(select.attributes('aria-controls')!)!);
    expect(summary.attributes('aria-expanded')).toBe('true');
    expect(details.attributes('aria-hidden')).toBe('false');
    expect(select.attributes('aria-expanded')).toBe('true');
    expect(document.activeElement).toBe(menu.get('[data-testid="settings-select-option-global"]').element);
    expect(wrapper.get('[data-testid="chat-setting-title-endpoint-type-select"]').attributes('aria-expanded')).toBe('false');
    expect(mockUpdateChatSettings.mock.calls).toHaveLength(writesBeforeOpening);

    // Reselecting inheritance is presentation-only, not a materialized override.
    await menu.get('[data-testid="settings-select-option-global"]').trigger('click');
    await flushPromises();
    expect(select.attributes('aria-expanded')).toBe('false');
    expect(summary.attributes('aria-expanded')).toBe('true');
    expect(document.activeElement).toBe(select.element);
    expect(mockCurrentChat.value.endpoint).toBeUndefined();
    expect(mockUpdateChatSettings.mock.calls).toHaveLength(writesBeforeOpening);

    await select.trigger('click');
    await menu.get('[data-testid="settings-select-option-llama_cpp_browser"]').trigger('click');
    await flushPromises();
    expect(mockCurrentChat.value.endpoint).toEqual({ type: 'llama_cpp_browser' });
    expect(select.attributes('aria-expanded')).toBe('false');
    expect(summary.attributes('aria-expanded')).toBe('true');
    expect(details.attributes('aria-hidden')).toBe('false');
    expect(document.activeElement).toBe(select.element);

    await summary.trigger('click');
    expect(summary.attributes('aria-expanded')).toBe('false');
    expect(details.attributes('aria-hidden')).toBe('true');
    await summary.trigger('click');
    await flushPromises();
    expect(document.activeElement).toBe(menu.get('[data-testid="settings-select-option-llama_cpp_browser"]').element);
    // Closing while focus is in the teleported menu returns it to the summary.
    await summary.trigger('click');
    await flushPromises();
    expect(select.attributes('aria-expanded')).toBe('false');
    expect(summary.attributes('aria-expanded')).toBe('false');
    expect(document.activeElement).toBe(summary.element);
  });

  it.each(['Escape', 'Tab', 'outside'] as const)('dismisses automatically opened choices with %s without collapsing details or saving', async dismissal => {
    const wrapper = mount(ChatSettingsPanel, { attachTo: document.body, props: { show: true }, global: { stubs: { ...globalStubs, SettingsSelect: false, teleport: false } } });
    await flushPromises();
    const summary = wrapper.get<HTMLButtonElement>('[data-testid="chat-setting-connection-trigger"]');
    const select = wrapper.get<HTMLButtonElement>('[data-testid="chat-setting-endpoint-type-select"]');
    const writesBeforeOpening = mockUpdateChatSettings.mock.calls.length;
    await summary.trigger('click');
    await flushPromises();
    const menu = new DOMWrapper(document.getElementById(select.attributes('aria-controls')!)!);
    if (dismissal === 'outside') {
      document.body.dispatchEvent(new Event('pointerdown', { bubbles: true }));
      document.body.dispatchEvent(new MouseEvent('click', { bubbles: true }));
    } else {
      await menu.get('[aria-selected="true"]').trigger('keydown', { key: dismissal });
    }
    await flushPromises();
    expect(select.attributes('aria-expanded')).toBe('false');
    expect(summary.attributes('aria-expanded')).toBe('true');
    expect(mockUpdateChatSettings.mock.calls).toHaveLength(writesBeforeOpening);
    expect(mockCurrentChat.value.endpoint).toBeUndefined();
    if (dismissal !== 'outside') {
      expect(document.activeElement).toBe(select.element);
    }
    expect(wrapper.emitted('close')).toBeUndefined();
  });

  it('does not open a stale menu after rapid toggles or unmounting', async () => {
    const wrapper = mount(ChatSettingsPanel, { attachTo: document.body, props: { show: true }, global: { stubs: { ...globalStubs, SettingsSelect: false, teleport: false } } });
    await flushPromises();
    const summary = wrapper.get<HTMLButtonElement>('[data-testid="chat-setting-connection-trigger"]');
    const select = wrapper.get<HTMLButtonElement>('[data-testid="chat-setting-endpoint-type-select"]');
    summary.element.click();
    summary.element.click();
    await flushPromises();
    expect(summary.attributes('aria-expanded')).toBe('false');
    expect(select.attributes('aria-expanded')).toBe('false');
    summary.element.click();
    summary.element.click();
    summary.element.click();
    await flushPromises();
    expect(summary.attributes('aria-expanded')).toBe('true');
    expect(select.attributes('aria-expanded')).toBe('true');
    await summary.trigger('click');
    summary.element.click();
    wrapper.unmount();
    await flushPromises();
    expect(document.querySelector('[role="listbox"][data-open="true"]')).toBeNull();
  });

  it('keeps compatibility, experimental and disabled meanings in candidates, closed controls and summary', async () => {
    const cases: { endpoint: Endpoint, expected: string }[] = [
      { endpoint: { type: 'openai', url: 'https://main.example/v1' }, expected: await ensureStrings.ChatSettingsPanel__openai_compatible() },
      { endpoint: { type: 'llama_cpp_browser' }, expected: await ensureStrings.llamaCppBrowser__endpoint_label() },
      { endpoint: { type: 'transformers_js' }, expected: await ensureStrings.ChatSettingsPanel__transformers_js_experimental() },
      { endpoint: { type: 'naidan_rpc', registrationId: undefined }, expected: await ensureStrings.naidanRpc__disabled() },
    ];
    const wrapper = mount(ChatSettingsPanel, { props: { show: true }, global: { stubs: { ...globalStubs, SettingsSelect: false } } });
    for (const entry of cases) {
      mockCurrentChat.value.endpoint = entry.endpoint;
      mockCurrentChat.value.titleGeneration = { endpoint: entry.endpoint, model: { id: 'title-model' }, lmParameters: { ...EMPTY_LM_PARAMETERS, reasoning: { effort: undefined } } };
      await flushPromises();
      expect(wrapper.get('[data-testid="chat-setting-connection-trigger"]').text()).toContain(entry.expected);
      const description = endpointTypeDescription({ endpointType: entry.endpoint.type });
      expect(wrapper.get('[data-testid="chat-setting-connection-trigger"]').text()).toContain(isHttpEndpoint(entry.endpoint) ? entry.endpoint.url : description);
      if (isHttpEndpoint(entry.endpoint)) {
        for (const testId of ['chat-setting-url-input', 'chat-setting-title-endpoint-url-input']) {
          const input = wrapper.get(`[data-testid="${testId}"]`);
          expect(input.attributes('placeholder')).toBe('http://localhost:1234/v1');
          expect(input.element).toHaveProperty('value', entry.endpoint.url);
        }
      }
      for (const testId of ['chat-setting-endpoint-type-select', 'chat-setting-title-endpoint-type-select']) {
        const control = wrapper.findAllComponents(SettingsSelect).find(select => select.find(`[data-testid="${testId}"]`).exists());
        expect(control).toBeDefined();
        expect(control!.get('button').text()).toContain(entry.expected);
        expect(control!.props('options').find(option => option.value === entry.endpoint.type)?.label).toBe(entry.expected);
        expect(control!.props('options').find(option => option.value === entry.endpoint.type)?.detail).toBe(description);
        expect(control!.get('button').text()).toContain(description);
        expect(control!.props('options').filter(option => !['global', 'inherit', 'same_scope'].includes(option.value)).map(option => option.value)).toEqual(entry.endpoint.type === 'naidan_rpc' ? ['llama_cpp_browser', 'openai', 'ollama', 'naidan_rpc', 'transformers_js', 'browser_provided_lm'] : ['llama_cpp_browser', 'openai', 'ollama', 'transformers_js', 'browser_provided_lm']);
      }
    }
  });
});
