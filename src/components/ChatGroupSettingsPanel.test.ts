import { installSecretEqualityTester } from '@/utils/secret.test-support';
import { Secret } from '@/utils/secret';
import { endpointTypeDescription } from './endpoint-type-label';
import { isHttpEndpoint } from '@/01-models/endpoint';
import { ensureStrings } from '@/strings';
import SettingsSelect from './SettingsSelect.vue';
import SettingsSourceBadge from './SettingsSourceBadge.vue';
vi.mock('../composables/chat/useChatMounts', () => ({ useChatMounts: vi.fn() }));
import { SettingsSelectStub } from './settings-select.test-support';
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { mount, flushPromises, RouterLinkStub, enableAutoUnmount, DOMWrapper } from '@vue/test-utils';
import ChatGroupSettingsPanel from './ChatGroupSettingsPanel.vue';
import { computed, nextTick, reactive, ref, toRef } from 'vue';
import { EMPTY_LM_PARAMETERS, type ChatGroup, type Endpoint, type Settings } from '@/01-models/types';
import { useChatGroupMounts } from '@/composables/chat/useChatGroupMounts';
import { useChatGroups } from '@/composables/chat/useChatGroups';
import { useChatModels } from '@/composables/chat/useChatModels';
import { useCurrentChatState } from '@/composables/chat/ui/useCurrentChatState';
import { useSettings } from '@/composables/useSettings';
import { useConfirm } from '@/composables/useConfirm';
import { idToRaw, toChatGroupId, toProviderProfileId, toVolumeId, type VolumeId } from '@/01-models/ids';
import type { VolumeAccess } from '@/storage/service/volume-access';
import { applyScopedSettingChangesToChatGroup } from '@/logic/scoped-setting-changes';
import { ensureAllStringsForTest } from '@/strings/utils.test-support';
import { BROWSER_PROVIDED_LM_MODEL_ID } from '@/features/prompt-api';

installSecretEqualityTester();

// Unmount before the next fixture replaces shared refs; settle the owner's
// existing asynchronous unmount save before the next test installs its mocks.
enableAutoUnmount(cleanup => {
  afterEach(async () => {
    cleanup();
    await flushPromises();
  });
});

const mocks = vi.hoisted(() => ({
  addMountToChatGroup: vi.fn().mockResolvedValue(undefined),
  removeMountFromChatGroup: vi.fn().mockResolvedValue(undefined),
  updateChatGroupMount: vi.fn().mockResolvedValue(undefined),
  getVolumeDirectoryHandle: vi.fn(),
  resolveVolumeAccess: vi.fn(),
  updateChatGroup: vi.fn(),
  openFileExplorer: vi.fn(),
  fetchingModelIds: { value: false },
  setActiveFocusArea: vi.fn(),
  openSearch: vi.fn(),
}));

const mockGroup = reactive<ChatGroup>({
  id: toChatGroupId({ raw: 'g1' }),
  name: 'Test Group',
  items: [],
  updatedAt: 0,
  isCollapsed: false,
  endpoint: undefined,
  modelId: undefined,
  systemPrompt: undefined,
  lmParameters: undefined,
});

const mockCurrentGroup = ref<ChatGroup>(mockGroup);
const mockFocusArea = ref<'chat-group-settings' | 'dialog'>('chat-group-settings');

const mockSettings = reactive<Settings>({
  endpoint: { type: 'openai', url: 'http://global-url' },
  defaultModelId: 'global-model',
  titleGeneration: { endpoint: 'same_scope', model: 'same_scope', lmParameters: { temperature: undefined, topP: undefined, maxCompletionTokens: undefined, presencePenalty: undefined, frequencyPenalty: undefined, stop: undefined, reasoning: { effort: undefined } } },
  storageType: 'opfs',
  providerProfiles: [],
  mounts: [],
});

const mockUpdateChatGroupMetadata = vi.fn().mockImplementation(({ id, updates }) => {
  if (mockGroup.id === id) {
    Object.assign(mockGroup, updates);
  }
});
const mockFetchAvailableModels = vi.fn().mockResolvedValue(['model-a', 'model-b']);

function expectLatestGroupUpdate({
  partial,
}: {
  partial: Partial<ChatGroup>,
}) {
  const calls = mockUpdateChatGroupMetadata.mock.calls;
  expect(calls.length).toBeGreaterThan(0);
  const latest = calls.at(-1)?.[0];
  const { id, ...updates } = partial;
  if (latest && typeof latest === 'object' && 'updates' in latest) {
    expect(latest).toEqual(expect.objectContaining({
      ...(id !== undefined && { id }),
      updates: expect.objectContaining(updates),
    }));
    return;
  }

  expect(latest).toEqual(expect.objectContaining(partial));
}

vi.mock('../storage/service', () => ({
  storageService: {
    getVolumeDirectoryHandle: mocks.getVolumeDirectoryHandle,
    resolveVolumeAccess: mocks.resolveVolumeAccess,
    async *listVolumes() {
      for (const mount of mockCurrentGroup.value.mounts ?? []) {
        yield { id: mount.volumeId, name: mount.mountPath.split('/').at(-1), type: 'opfs', createdAt: 0 };
      }
    },
    updateChatGroup: mocks.updateChatGroup,
  },
}));

vi.mock('../composables/chat/useChatModels', () => ({
  useChatModels: vi.fn(),
}));

vi.mock('../composables/chat/useChatGroups', () => ({
  useChatGroups: vi.fn(),
}));

vi.mock('../composables/chat/useChatGroupMounts', () => ({
  useChatGroupMounts: vi.fn(),
}));

vi.mock('../composables/chat/ui/useCurrentChatState', () => ({
  useCurrentChatState: vi.fn(),
}));

vi.mock('../features/file-explorer/composables/useFileExplorerModal', () => ({
  useFileExplorerModal: () => ({
    openFileExplorer: mocks.openFileExplorer,
  }),
}));

vi.mock('../composables/useSettings', () => ({
  useSettings: vi.fn(),
}));

const globalStubs = {
  teleport: true,
  RouterLink: RouterLinkStub,
  VolumeCreator: true,
  SettingsSelect: SettingsSelectStub,
  ScopedMountSettings: true,
  LmToolsSettings: true,
  RpcRegistrationSelect: true,
  'lucide-vue-next': true,
  'LmParametersEditor': {
    name: 'LmParametersEditor',
    template: '<div data-testid="lm-parameters-editor-mock"></div>',
    props: ['modelValue'],
  },
  'TransformersJsUpsell': {
    name: 'TransformersJsUpsell',
    template: '<div data-testid="upsell-stub"></div>',
    props: ['show'],
  },
  'ChatGroupToolsSettings': {
    name: 'ChatGroupToolsSettings',
    template: '<div data-testid="chat-group-tools-settings-mock"></div>',
  },
};

vi.mock('../composables/useLayout', () => ({
  useLayout: () => ({
    activeFocusArea: mockFocusArea,
    setActiveFocusArea: mocks.setActiveFocusArea,
  }),
}));

vi.mock('../features/global-search/composables/useGlobalSearch', () => ({
  useGlobalSearch: () => ({
    openSearch: mocks.openSearch,
  }),
}));

describe('ChatGroupSettingsPanel.vue', () => {
  it('overrides the global image preference without clearing the group MTP preference', async () => {
    mockSettings.endpoint = { type: 'llama_cpp_browser' };
    mockSettings.experimental = { llamaCppBrowser: { multimodalInput: { image: 'disabled' } } };
    mockGroup.llamaCppBrowser = { multimodalInput: undefined, mtp: { mode: 'disabled' } };
    const wrapper = mount(ChatGroupSettingsPanel, { global: { stubs: globalStubs } });
    await flushPromises();
    const image = wrapper.get<HTMLSelectElement>('[data-testid="llama-cpp-browser-image-input"]');
    const mtp = wrapper.get<HTMLSelectElement>('[data-testid="llama-cpp-browser-mtp"]');
    expect(image.get('option[value="inherit"]').text()).toBe('Global: Inherit: Disabled');
    expect(mtp.element.value).toBe('disabled');

    await image.setValue('when_available');
    await flushPromises();
    expect(mockGroup.llamaCppBrowser).toEqual({
      multimodalInput: { image: 'when_available' },
      mtp: { mode: 'disabled' },
    });

    await image.setValue('inherit');
    await flushPromises();
    expect(mockGroup.llamaCppBrowser?.multimodalInput).toBeUndefined();
    expect(mockGroup.llamaCppBrowser?.mtp?.mode).toBe('disabled');
  });

  it.each(['override', 'append'] as const)('restores the saved %s prompt when reopening settings', async behavior => {
    mockCurrentGroup.value.systemPrompt = { behavior, content: 'Saved prompt' };
    const wrapper = mount(ChatGroupSettingsPanel, { props: { fromChat: true }, global: { stubs: globalStubs } });
    await flushPromises();
    const editor = wrapper.get<HTMLTextAreaElement>('[data-testid="group-setting-system-prompt-textarea"]');
    expect(editor.element.value).toBe('Saved prompt');
    await editor.setValue('Updated prompt');
    await editor.trigger('blur');
    await flushPromises();
    await wrapper.get('[data-testid="close-group-settings"]').trigger('click');
    await flushPromises();
    expect(wrapper.emitted('close')).toHaveLength(1);
    wrapper.unmount();
    expect(mockCurrentGroup.value.systemPrompt).toEqual({ behavior, content: 'Updated prompt' });
    const reopened = mount(ChatGroupSettingsPanel, { global: { stubs: globalStubs } });
    await flushPromises();
    expect(reopened.get<HTMLTextAreaElement>('[data-testid="group-setting-system-prompt-textarea"]').element.value).toBe('Updated prompt');
    reopened.unmount();
  });

  it('synchronizes credential-only external changes without discarding an unsaved prompt', async () => {
    mockGroup.endpoint = { type: 'openai', url: 'https://example.invalid/v1', httpHeaders: [['X-Custom', Secret.from({ value: 'before' })]] };
    mockGroup.systemPrompt = { behavior: 'override', content: 'original prompt' };
    const wrapper = mount(ChatGroupSettingsPanel, { global: { stubs: globalStubs } });
    await flushPromises();
    const prompt = wrapper.get<HTMLTextAreaElement>('[data-testid="group-setting-system-prompt-textarea"]');
    await prompt.setValue('unsaved prompt');
    mockGroup.endpoint = { type: 'openai', url: 'https://example.invalid/v1', httpHeaders: [['X-Custom', Secret.from({ value: 'after' })]] };
    await nextTick();
    expect(wrapper.get<HTMLInputElement>('[data-testid="group-setting-http-header-value-input"]').element.value).toBe('after');
    expect(prompt.element.value).toBe('unsaved prompt');
  });

  it('moves the warning between the collapsed endpoint summary and the URL without recreating the input', async () => {
    const wrapper = mount(ChatGroupSettingsPanel, {
      global: { stubs: { ...globalStubs, CspLmEndpointHint: { props: ['endpoint', 'operation', 'presentation', 'activityForDisplayOnly'], template: '<button type="button" data-testid="url-warning-probe" :data-presentation="presentation" :data-activity="activityForDisplayOnly">Connection warning</button>' } } },
    });
    await flushPromises();
    const trigger = wrapper.get('[data-testid="group-setting-connection-trigger"]');
    const input = wrapper.get<HTMLInputElement>('[data-testid="group-setting-url-input"]');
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
    expect(wrapper.get('[data-testid="group-setting-url-input"]').element).toBe(original);
    await trigger.trigger('click');
    expect(disclosure?.getAttribute('aria-hidden')).toBe('true');
    expect(mainWarnings()).toHaveLength(1);
    expect(trigger.element.nextElementSibling).toBe(mainWarnings()[0]!.element);
    expect(original.parentElement?.querySelector('[data-testid="url-warning-probe"]')).toBeNull();
    expect(wrapper.get('[data-testid="group-setting-url-input"]').element).toBe(original);
    expect(mockFetchAvailableModels).toHaveBeenCalledTimes(fetchCount);
  });

  it('hides disabled RPC choices while preserving existing chat and title references', async () => {
    mockGroup.endpoint = { type: 'naidan_rpc', registrationId: undefined };
    mockGroup.titleGeneration = { endpoint: { type: 'naidan_rpc', registrationId: undefined }, model: { id: 'title-model' }, lmParameters: { ...EMPTY_LM_PARAMETERS } };
    const wrapper = mount(ChatGroupSettingsPanel, { global: { stubs: globalStubs } });
    using _cleanupResource = {
      [Symbol.dispose]() {
        wrapper.unmount();
      },
    };
    await flushPromises();
    for (const name of ['group-setting-endpoint-type-select', 'group-setting-title-endpoint-type-select']) {
      const select = wrapper.get(`[data-testid="${name}"]`);
      expect(select.element).toHaveProperty('value', 'naidan_rpc');
      expect(select.get('option[value="naidan_rpc"]').element).toHaveProperty('disabled', true);
    }
    mockSettings.experimental = { naidanRpc: 'enabled' };
    await nextTick();
    for (const name of ['group-setting-endpoint-type-select', 'group-setting-title-endpoint-type-select']) {
      expect(wrapper.get(`[data-testid="${name}"]`).get('option[value="naidan_rpc"]').element).toHaveProperty('disabled', false);
    }
    mockSettings.experimental = undefined;
    mockGroup.endpoint = undefined;
    mockGroup.titleGeneration = 'inherit';
    await nextTick();
    for (const name of ['group-setting-endpoint-type-select', 'group-setting-title-endpoint-type-select']) {
      expect(wrapper.get(`[data-testid="${name}"]`).find('option[value="naidan_rpc"]').exists()).toBe(false);
    }
  });

  beforeEach(async () => {
    await ensureAllStringsForTest({ locale: 'en' });
    vi.clearAllMocks();
    mockFocusArea.value = 'chat-group-settings';
    mocks.setActiveFocusArea.mockImplementation(({ area }: { area: 'chat-group-settings' | 'dialog' }) => {
      mockFocusArea.value = area;
    });
    mocks.updateChatGroup.mockImplementation(async ({ id, updater }: { id: string, updater: ({ current }: { current: ChatGroup | null }) => ChatGroup }) => {
      if (idToRaw({ id: mockGroup.id }) === id) {
        const next = updater({ current: mockGroup });
        mockUpdateChatGroupMetadata({ id, updates: next });
        Object.assign(mockGroup, next);
      }
    });
    vi.mocked(useCurrentChatState).mockReturnValue({
      currentChatId: computed(() => undefined),
      currentChat: computed(() => null),
      currentChatGroup: computed(() => mockCurrentGroup.value),
      activeMessages: computed(() => []),
      resolvedSettings: computed(() => null),
      inheritedSettings: computed(() => null),
      chatGroups: computed(() => [mockCurrentGroup.value]),
      sidebarItems: computed(() => []),
      TEST_ONLY: {
        allMessages: computed(() => []),
      },
    } as ReturnType<typeof useCurrentChatState>);
    vi.mocked(useSettings).mockReturnValue({
      settings: toRef(mockSettings),
    } as unknown as ReturnType<typeof useSettings>);
    vi.mocked(useChatGroupMounts).mockReturnValue({
      addMount: vi.fn().mockImplementation(async ({ chatGroupId, mount }) => {
        await mocks.addMountToChatGroup({ groupId: chatGroupId, mount });
      }),
      removeMount: vi.fn().mockImplementation(async ({ chatGroupId, volumeId }) => {
        await mocks.removeMountFromChatGroup({ groupId: chatGroupId, volumeId });
      }),
      setMountReadOnly: vi.fn().mockImplementation(async ({ chatGroupId, volumeId, readOnly }) => {
        await mocks.updateChatGroupMount({ groupId: chatGroupId, volumeId, readOnly });
      }),
      updateMount: vi.fn().mockImplementation(async ({ chatGroupId, volumeId, mountPath, readOnly }) => {
        await mocks.updateChatGroupMount({ groupId: chatGroupId, volumeId, mountPath, readOnly });
      }),
      TEST_ONLY: {},
    } as unknown as ReturnType<typeof useChatGroupMounts>);
    vi.mocked(useChatModels).mockReturnValue({
      availableModelIds: ref([]),
      fetchingModelIds: computed(() => mocks.fetchingModelIds.value),
      fetchModelIdsForChat: vi.fn(),
      fetchModelIdsForGlobalEndpoint: vi.fn(),
      fetchModelIdsForEndpoint: async ({ endpoint }) => {
        return await mockFetchAvailableModels({ endpoint });
      },
      TEST_ONLY: {},
    });
    vi.mocked(useChatGroups).mockReturnValue({
      updateChatGroupMetadata: async ({ chatGroupId, updates }) => {
        await mockUpdateChatGroupMetadata({ id: chatGroupId, updates });
      },
      updateScopedSettings: async ({ chatGroupId, changes }) => {
        const current = mockCurrentGroup.value.id === chatGroupId
          ? mockCurrentGroup.value
          : { id: chatGroupId } as ChatGroup;
        const updated = applyScopedSettingChangesToChatGroup({
          current,
          changes,
          updatedAt: Date.now(),
        });
        const updates: Partial<ChatGroup> = {};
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
        mockUpdateChatGroupMetadata({ id: chatGroupId, updates });
      },
      updateToolConfigs: async ({ chatGroupId, updater }) => {
        const toolConfigs = updater({ toolConfigs: mockCurrentGroup.value.toolConfigs });
        mockUpdateChatGroupMetadata({
          id: chatGroupId,
          updates: { toolConfigs },
        });
      },
      updateScopedSettingsAndToolConfigs: async ({ chatGroupId, changes, updater }) => {
        const current = mockCurrentGroup.value.id === chatGroupId
          ? mockCurrentGroup.value
          : { id: chatGroupId } as ChatGroup;
        const updated = applyScopedSettingChangesToChatGroup({
          current,
          changes,
          updatedAt: Date.now(),
        });
        mockUpdateChatGroupMetadata({
          id: chatGroupId,
          updates: {
            ...updated,
            toolConfigs: updater({ toolConfigs: current.toolConfigs }),
          },
        });
      },
      moveChatToGroup: vi.fn(),
      TEST_ONLY: {},
    });
    Object.assign(mockGroup, {
      id: 'g1',
      name: 'Test Group',
      endpoint: undefined,
      modelId: undefined,
      titleGeneration: 'inherit',
      systemPrompt: undefined,
      lmParameters: { reasoning: { effort: undefined } },
      llamaCppBrowser: undefined,
      mounts: undefined,
    });
    mockCurrentGroup.value = mockGroup;
    // Default global settings
    mockSettings.endpoint = { type: 'openai', url: 'http://global-url' };
    mockSettings.defaultModelId = 'global-model';
    mockSettings.titleGeneration = { endpoint: 'same_scope', model: 'same_scope', lmParameters: EMPTY_LM_PARAMETERS };
    mockSettings.experimental = undefined;
    mockSettings.providerProfiles = [];
    mockSettings.systemPrompt = undefined;
    mockSettings.experimental = { toolConfigPersistence: 'enabled' };
  });

  it.each([undefined, 'none', 'low', 'medium', 'high'] as const)('preserves title reasoning %s when a changed endpoint invalidates its model', async effort => {
    mockGroup.titleGeneration = { endpoint: 'same_scope', model: { id: 'old-title-model' }, lmParameters: { ...EMPTY_LM_PARAMETERS, temperature: 0.4, reasoning: { effort } } };
    const wrapper = mount(ChatGroupSettingsPanel, { global: { stubs: globalStubs } });
    await flushPromises();
    await wrapper.get('[data-testid="group-setting-endpoint-type-select"]').setValue('ollama');
    await flushPromises();
    expect(mockGroup.titleGeneration).toMatchObject({
      endpoint: 'same_scope',
      model: 'same_scope',
      lmParameters: { temperature: 0.4, reasoning: { effort } },
    });
    wrapper.unmount();
  });

  it('shows detailed error message when refresh fails', async () => {
    const errorMessage = 'CORS error: OLLAMA_ORIGINS="*"';
    // Customize group to have an endpoint so URL input/error exists
    mockGroup.endpoint = { type: 'ollama', url: 'http://localhost:11434' };

    const wrapper = mount(ChatGroupSettingsPanel, {
      attachTo: document.body,
      global: { stubs: { ...globalStubs, teleport: false } },
    });

    await flushPromises();
    mockFetchAvailableModels.mockRejectedValueOnce(new Error(errorMessage));
    await wrapper.get('[data-testid="group-setting-model-select"] [data-testid="model-selector-trigger"]').trigger('click');
    const popup = new DOMWrapper(document.body);
    await popup.get('[data-testid="model-selector-refresh"]').trigger('click');
    await flushPromises();

    expect(wrapper.text()).toContain(errorMessage);
  });

  it('renders the group name in the header', () => {
    const wrapper = mount(ChatGroupSettingsPanel, { global: { stubs: globalStubs } });
    expect(wrapper.find('h2').text()).toBe('Test Group');
    expect(wrapper.find('h2').attributes('title')).toBe('Test Group');
  });

  it('shows title-generation inheritance as using the global setting', () => {
    const wrapper = mount(ChatGroupSettingsPanel, { global: { stubs: globalStubs } });
    expect(wrapper.get('[data-testid="group-setting-title-endpoint-type-select"]').element).toHaveProperty('value', 'inherit');
  });

  it('keeps the inherited title model selector editable and materializes a group override on change', async () => {
    mockGroup.titleGeneration = undefined;
    mockSettings.endpoint = { type: 'ollama', url: 'http://global-ollama' };
    mockSettings.defaultModelId = 'global-model';

    const wrapper = mount(ChatGroupSettingsPanel, {
      attachTo: document.body,
      global: { stubs: { ...globalStubs, teleport: false } },
    });
    await wrapper.get('[data-testid="group-setting-title-disclosure"]').trigger('click');

    const trigger = wrapper.get<HTMLButtonElement>('[data-testid="group-setting-title-model-select"] [data-testid="model-selector-trigger"]');
    expect(trigger.text()).toContain('global-model');
    expect(trigger.text()).toContain('Global');
    expect(trigger.element.disabled).toBe(false);

    const popup = new DOMWrapper(document.body);
    await trigger.trigger('click');
    expect(popup.get('[data-testid="model-selector-clear"]').text()).toContain('global-model');
    mockFetchAvailableModels.mockResolvedValueOnce(['group-title-model']);
    await popup.get('[data-testid="model-selector-refresh"]').trigger('click');
    await flushPromises();
    await popup.get('[data-testid="model-selector-option"][title="group-title-model"]').trigger('click');
    await flushPromises();

    expect(mockGroup.titleGeneration).toMatchObject({
      endpoint: 'same_scope',
      model: { id: 'group-title-model' },
    });

    await trigger.trigger('click');
    await popup.get('[data-testid="model-selector-clear"]').trigger('click');
    await flushPromises();
    expect(mockGroup.titleGeneration).toMatchObject({ endpoint: 'same_scope', model: 'same_scope' });
    expect(trigger.text()).toContain('global-model');
  });

  it('preserves inherited title settings when switching the group to override if same scope would differ', async () => {
    mockGroup.titleGeneration = undefined;
    mockGroup.endpoint = { type: 'openai', url: 'http://group-openai' };
    mockGroup.modelId = 'group-model';
    mockSettings.titleGeneration = {
      endpoint: { type: 'ollama', url: 'http://global-title-ollama' },
      model: { id: 'global-title-model' },
      lmParameters: { ...EMPTY_LM_PARAMETERS, temperature: 0.3, reasoning: { effort: 'high' } },
    };

    const wrapper = mount(ChatGroupSettingsPanel, { global: { stubs: globalStubs } });
    await nextTick();

    const titleOverrideButton = wrapper.findAll('button').filter(button => button.text() === 'Override').at(0);
    expect(titleOverrideButton).toBeDefined();
    await titleOverrideButton!.trigger('click');
    await flushPromises();

    expect(mockGroup.titleGeneration).toEqual({
      endpoint: { type: 'ollama', url: 'http://global-title-ollama' },
      model: { id: 'global-title-model' },
      lmParameters: { ...EMPTY_LM_PARAMETERS, temperature: 0.3, reasoning: { effort: 'high' } },
    });
  });

  it('uses same scope when switching the group to override keeps the same resolved title settings', async () => {
    mockGroup.titleGeneration = undefined;
    mockGroup.endpoint = { type: 'openai', url: 'http://global-url' };
    mockGroup.modelId = 'global-model';
    mockGroup.lmParameters = undefined;
    mockSettings.titleGeneration = {
      endpoint: 'same_scope',
      model: 'same_scope',
      lmParameters: { ...EMPTY_LM_PARAMETERS, reasoning: { ...EMPTY_LM_PARAMETERS.reasoning } },
    };

    const wrapper = mount(ChatGroupSettingsPanel, { global: { stubs: globalStubs } });
    await nextTick();

    const titleOverrideButton = wrapper.findAll('button').filter(button => button.text() === 'Override').at(0);
    expect(titleOverrideButton).toBeDefined();
    await titleOverrideButton!.trigger('click');
    await flushPromises();

    expect(mockGroup.titleGeneration).toEqual({
      endpoint: 'same_scope',
      model: 'same_scope',
      lmParameters: 'same_scope',
    });
  });

  it('materializes global title endpoint and model when changing title reasoning', async () => {
    mockGroup.endpoint = { type: 'openai', url: 'http://group-openai' };
    mockGroup.modelId = 'group-model';
    mockGroup.titleGeneration = undefined;
    mockSettings.titleGeneration = {
      endpoint: { type: 'ollama', url: 'http://global-title-ollama' },
      model: { id: 'global-title-model' },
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

    const wrapper = mount(ChatGroupSettingsPanel, { global: { stubs: globalStubs } });
    await nextTick();

    const titleMediumButton = wrapper.findAll('[data-testid="reasoning-effort-medium"]').at(-1);
    expect(titleMediumButton).toBeDefined();
    await titleMediumButton!.trigger('click');
    await flushPromises();

    expect(mockGroup.titleGeneration).toEqual({
      endpoint: { type: 'ollama', url: 'http://global-title-ollama' },
      model: { id: 'global-title-model' },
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
    mockGroup.titleGeneration = undefined;
    const endpoint = { type: 'ollama', url: 'http://localhost:11434' } as const;
    const lmParameters = { ...EMPTY_LM_PARAMETERS, temperature: 0.3 };
    const modelIds = ['title-model-10', 'title-model-2', 'title-model-1'];
    mockSettings.titleGeneration = {
      endpoint,
      model: { id: 'title-model-2' },
      lmParameters,
    };
    mockFetchAvailableModels.mockResolvedValueOnce(modelIds);

    const wrapper = mount(ChatGroupSettingsPanel, {
      attachTo: document.body,
      global: { stubs: { ...globalStubs, teleport: false } },
    });
    await flushPromises();
    expect(mockFetchAvailableModels).toHaveBeenCalledExactlyOnceWith({ endpoint });

    await wrapper.get('[data-testid="group-setting-title-disclosure"]').trigger('click');
    const trigger = wrapper.get('[data-testid="group-setting-title-model-select"] [data-testid="model-selector-trigger"]');
    expect(trigger.text()).toContain('title-model-2');
    expect(trigger.text()).toContain('Global');
    await trigger.trigger('click');
    const popup = new DOMWrapper(document.body);
    expect(popup.findAll('[data-testid="model-selector-option"]').map(option => option.attributes('title'))).toEqual(['title-model-1', 'title-model-2', 'title-model-10']);

    mockFetchAvailableModels.mockResolvedValueOnce(modelIds);
    await popup.get('[data-testid="model-selector-option"][title="title-model-10"]').trigger('click');
    await flushPromises();
    expect(mockGroup.titleGeneration).toEqual({ endpoint, model: { id: 'title-model-10' }, lmParameters });
  });

  it('shows the selected model without adding a separate override header', async () => {
    const wrapper = mount(ChatGroupSettingsPanel, { global: { stubs: globalStubs } });
    await nextTick();
    expect(wrapper.text()).not.toContain('Active Overrides');

    mockGroup.modelId = 'some-model';
    await nextTick();
    expect(wrapper.get('[data-testid="group-setting-model-select"] [data-testid="model-selector-trigger"]').text()).toBe('some-model');
  });

  it('returns the connection summary to inheritance when its override is cleared', async () => {
    // Explicitly set title overrides to undefined
    mockGroup.titleGeneration = undefined;

    const wrapper = mount(ChatGroupSettingsPanel, { global: { stubs: globalStubs } });
    await flushPromises();

    // Set an endpoint with URL
    mockGroup.endpoint = { type: 'openai', url: 'http://example.com' };
    await flushPromises();
    expect(wrapper.get('[data-testid="group-setting-url-input"]').element).toHaveProperty('value', 'http://example.com');

    // Clear the endpoint entirely to ensure no overrides
    mockGroup.endpoint = undefined;
    await flushPromises();

    expect(wrapper.get('[data-testid="group-setting-endpoint-type-select"]').element).toHaveProperty('value', 'global');
  });

  it('uses localized display names in the inherited endpoint option', async () => {
    await ensureAllStringsForTest({ locale: 'en' });
    mockGroup.endpoint = undefined;
    const wrapper = mount(ChatGroupSettingsPanel, { global: { stubs: globalStubs } });
    const select = wrapper.get('[data-testid="group-setting-endpoint-type-select"]');
    const inheritedOption = () => select.find('option[value="global"]');

    mockSettings.endpoint = { type: 'openai', url: 'http://global-url' };
    await nextTick();
    expect(inheritedOption().text()).toBe('Global: OpenAI Compatible');

    mockSettings.endpoint = { type: 'ollama', url: 'http://global-url' };
    await nextTick();
    expect(inheritedOption().text()).toBe('Global: Ollama');

    mockSettings.endpoint = { type: 'transformers_js' };
    await nextTick();
    expect(inheritedOption().text()).toBe(`Global: ${await ensureStrings.ChatGroupSettingsPanel__transformers_js_experimental()}`);
  });

  it('toggles endpoint customization via select', async () => {
    const wrapper = mount(ChatGroupSettingsPanel, { global: { stubs: globalStubs } });

    // Initially showing global default (Inherit)
    // URL input should NOT exist because local endpoint is undefined and global is openai (but local still undefined)
    expect(wrapper.get('[data-testid="group-setting-url-input"]').element).toHaveProperty('value', 'http://global-url');

    // Change select to 'ollama'
    const select = wrapper.find('select');
    await select.setValue('ollama');
    await select.trigger('change');

    expectLatestGroupUpdate({
      partial: {
        id: toChatGroupId({ raw: 'g1' }),
        endpoint: expect.objectContaining({ type: 'ollama' }) as ChatGroup['endpoint'],
      },
    });

    await nextTick();
    // Now local endpoint is set, so URL input should exist
    expect(wrapper.find('[data-testid="group-setting-url-input"]').exists()).toBe(true);
  });

  it('keeps the browser-provided endpoint option enabled when the API is unavailable', () => {
    vi.stubGlobal('LanguageModel', undefined);
    const wrapper = mount(ChatGroupSettingsPanel, { global: { stubs: globalStubs } });

    const option = wrapper.get('option[value="browser_provided_lm"]');
    expect((option.element as HTMLOptionElement).disabled).toBe(false);

    wrapper.unmount();
    vi.unstubAllGlobals();
  });

  it('persists browser-provided chat model and same-scope title setting with a group endpoint override', async () => {
    vi.stubGlobal('LanguageModel', Object.assign(function LanguageModel() {}, {
      availability: vi.fn().mockResolvedValue('available'),
      create: vi.fn(),
    }));
    mockFetchAvailableModels.mockResolvedValue([BROWSER_PROVIDED_LM_MODEL_ID]);

    const wrapper = mount(ChatGroupSettingsPanel, { global: { stubs: globalStubs } });
    await nextTick();

    await wrapper.get('[data-testid="group-setting-endpoint-type-select"]').setValue('browser_provided_lm');
    await flushPromises();

    expect(mockGroup).toMatchObject({
      endpoint: { type: 'browser_provided_lm' },
      modelId: BROWSER_PROVIDED_LM_MODEL_ID,
      titleGeneration: { endpoint: 'same_scope', model: 'same_scope', lmParameters: { temperature: undefined, topP: undefined, maxCompletionTokens: undefined, presencePenalty: undefined, frequencyPenalty: undefined, stop: undefined, reasoning: { effort: undefined } } },
    });
    wrapper.unmount();
    vi.unstubAllGlobals();
  });

  it('uses the global HTTP endpoint when switching from transformers_js to HTTP', async () => {
    mockSettings.endpoint = {
      type: 'openai',
      url: 'http://global-url/v1',
      httpHeaders: [['X-Global', Secret.from({ value: 'value' })]],
    };
    mockGroup.endpoint = { type: 'transformers_js' };

    const wrapper = mount(ChatGroupSettingsPanel, { global: { stubs: globalStubs } });
    await nextTick();

    await wrapper.get('[data-testid="group-setting-endpoint-type-select"]').setValue('ollama');
    await flushPromises();

    expectLatestGroupUpdate({
      partial: {
        id: toChatGroupId({ raw: 'g1' }),
        endpoint: {
          type: 'ollama',
          url: 'http://global-url/v1',
          httpHeaders: [['X-Global', Secret.from({ value: 'value' })]],
        },
      },
    });
  });

  it('clears browser-provided model IDs when applying an HTTP preset', async () => {
    Object.assign(mockGroup, {
      endpoint: { type: 'browser_provided_lm' },
      modelId: BROWSER_PROVIDED_LM_MODEL_ID,
      titleModelId: BROWSER_PROVIDED_LM_MODEL_ID,
    });

    const wrapper = mount(ChatGroupSettingsPanel, { global: { stubs: globalStubs } });
    await nextTick();

    const ollamaButton = wrapper.findAll('button').find(button => button.text() === 'Ollama (local)');
    await ollamaButton?.trigger('click');
    await flushPromises();

    expect(mockGroup).toMatchObject({
      endpoint: { type: 'ollama', url: 'http://localhost:11434' },
      modelId: undefined,
    });
  });

  it('applies both model IDs from a browser-provided provider profile', async () => {
    mockSettings.providerProfiles = [{
      id: toProviderProfileId({ raw: 'p-browser' }),
      name: 'Browser-provided Profile',
      endpoint: { type: 'browser_provided_lm' },
      defaultModelId: BROWSER_PROVIDED_LM_MODEL_ID,
      titleModelId: BROWSER_PROVIDED_LM_MODEL_ID,
    }];

    const wrapper = mount(ChatGroupSettingsPanel, { global: { stubs: globalStubs } });
    await nextTick();

    const profileSelect = wrapper.get('[data-testid="group-setting-profile-select"]');
    await profileSelect.setValue('p-browser');
    await profileSelect.trigger('change');
    await flushPromises();

    expect(mockGroup).toMatchObject({
      endpoint: { type: 'browser_provided_lm' },
      modelId: BROWSER_PROVIDED_LM_MODEL_ID,
      titleModelId: BROWSER_PROVIDED_LM_MODEL_ID,
    });
  });

  it('removes_HTTP_fields_when_applying_a_transformers_js_profile', async () => {
    mockSettings.providerProfiles = [{
      id: toProviderProfileId({ raw: 'p-transformers' }),
      name: 'Transformers.js Profile',
      endpoint: { type: 'transformers_js' },
    }];
    mockGroup.endpoint = {
      type: 'openai',
      url: 'http://old.test/v1',
      httpHeaders: [['X-Old', Secret.from({ value: 'value' })]],
    };

    const wrapper = mount(ChatGroupSettingsPanel, { global: { stubs: globalStubs } });
    await nextTick();

    const profileSelect = wrapper.get('[data-testid="group-setting-profile-select"]');
    await profileSelect.setValue('p-transformers');
    await profileSelect.trigger('change');
    await flushPromises();

    expectLatestGroupUpdate({
      partial: {
        id: toChatGroupId({ raw: 'g1' }),
        endpoint: { type: 'transformers_js' },
      },
    });
  });

  it('removes_the_atomic_endpoint_override_when_switching_to_global', async () => {
    mockGroup.endpoint = {
      type: 'openai',
      url: 'http://example.test/v1',
      httpHeaders: [['Authorization', Secret.from({ value: 'Bearer token' })]],
    };
    const wrapper = mount(ChatGroupSettingsPanel, { global: { stubs: globalStubs } });

    await wrapper.get('[data-testid="group-setting-endpoint-type-select"]').setValue('global');
    await flushPromises();

    expectLatestGroupUpdate({
      partial: {
        id: toChatGroupId({ raw: 'g1' }),
        endpoint: undefined,
      },
    });
  });

  it('hides endpoint URL when effective type is transformers_js', async () => {
    // 1. Local override is transformers_js
    mockGroup.endpoint = { type: 'transformers_js' };
    const wrapper = mount(ChatGroupSettingsPanel, { global: { stubs: globalStubs } });
    await nextTick();
    expect(wrapper.find('[data-testid="group-setting-url-input"]').exists()).toBe(false);

    // 2. Local is undefined (global inherit), and global is transformers_js
    mockGroup.endpoint = undefined;
    mockSettings.endpoint = { type: 'transformers_js' };
    const wrapper2 = mount(ChatGroupSettingsPanel, { global: { stubs: globalStubs } });
    await nextTick();
    expect(wrapper2.find('[data-testid="group-setting-url-input"]').exists()).toBe(false);
  });

  it('shows upsell component when effective type is transformers_js', async () => {
    mockSettings.endpoint = { type: 'openai', url: 'http://global-url' }; // Start with openai
    const wrapper = mount(ChatGroupSettingsPanel, { global: { stubs: globalStubs } });
    await flushPromises();
    await vi.dynamicImportSettled();

    // Switch to transformers_js
    mockSettings.endpoint = { type: 'transformers_js' };
    await nextTick();
    await flushPromises();
    await vi.dynamicImportSettled();

    expect(wrapper.findComponent(RouterLinkStub).props('to')).toMatchObject({ query: { settings: 'transformers-js' } });
  });

  it('shows system prompt modes and keeps the editor mounted', async () => {
    const wrapper = mount(ChatGroupSettingsPanel, { global: { stubs: globalStubs } });
    await nextTick();

    expect(wrapper.text()).toContain('Global');
    expect(wrapper.text()).toContain('No Prompt');
    expect(wrapper.text()).toContain('Replace');
    expect(wrapper.text()).toContain('Append');
    expect(wrapper.find('[data-testid="group-setting-system-prompt-textarea"]').exists()).toBe(true);

    await wrapper.get('[data-testid="group-setting-system-prompt-no-prompt-button"]').trigger('click');
    await nextTick();
    expect(wrapper.find('[data-testid="group-setting-system-prompt-textarea"]').exists()).toBe(true);

    await wrapper.get('[data-testid="group-setting-system-prompt-replace-button"]').trigger('click');
    await nextTick();
    expect(wrapper.find('[data-testid="group-setting-system-prompt-textarea"]').exists()).toBe(true);

    await wrapper.get('[data-testid="group-setting-system-prompt-append-button"]').trigger('click');
    await nextTick();
    expect(wrapper.find('[data-testid="group-setting-system-prompt-textarea"]').exists()).toBe(true);

    await wrapper.get('[data-testid="group-setting-system-prompt-parent-button"]').trigger('click');
    await nextTick();
    expect(wrapper.find('[data-testid="group-setting-system-prompt-textarea"]').exists()).toBe(true);
  });

  it('updates system prompt behavior correctly', async () => {
    const wrapper = mount(ChatGroupSettingsPanel, { global: { stubs: globalStubs } });

    await wrapper.get('[data-testid="group-setting-system-prompt-append-button"]').trigger('click');

    expectLatestGroupUpdate({
      partial: {
        id: toChatGroupId({ raw: 'g1' }),
        systemPrompt: expect.objectContaining({ behavior: 'append' }) as ChatGroup['systemPrompt'],
      },
    });

    await wrapper.get('[data-testid="group-setting-system-prompt-replace-button"]').trigger('click');

    expectLatestGroupUpdate({
      partial: {
        id: toChatGroupId({ raw: 'g1' }),
        systemPrompt: expect.objectContaining({ behavior: 'override' }) as ChatGroup['systemPrompt'],
      },
    });
  });

  it('shows the global prompt in parent mode and materializes an override when edited', async () => {
    mockSettings.systemPrompt = 'Global prompt';
    const wrapper = mount(ChatGroupSettingsPanel, { global: { stubs: globalStubs } });
    await nextTick();

    const textarea = wrapper.get('[data-testid="group-setting-system-prompt-textarea"]');
    expect((textarea.element as HTMLTextAreaElement).value).toBe('Global prompt');

    await textarea.setValue('Edited group prompt');
    await textarea.trigger('blur');

    expectLatestGroupUpdate({
      partial: {
        id: toChatGroupId({ raw: 'g1' }),
        systemPrompt: { behavior: 'override', content: 'Edited group prompt' },
      },
    });
  });

  it('keeps No Prompt editable and switches to override when typing', async () => {
    const wrapper = mount(ChatGroupSettingsPanel, { global: { stubs: globalStubs } });
    await nextTick();

    await wrapper.get('[data-testid="group-setting-system-prompt-no-prompt-button"]').trigger('click');
    await flushPromises();

    expectLatestGroupUpdate({
      partial: {
        id: toChatGroupId({ raw: 'g1' }),
        systemPrompt: { behavior: 'override', content: null },
      },
    });

    const textarea = wrapper.get('[data-testid="group-setting-system-prompt-textarea"]');
    await textarea.setValue('Prompt after none');
    await textarea.trigger('blur');

    expectLatestGroupUpdate({
      partial: {
        id: toChatGroupId({ raw: 'g1' }),
        systemPrompt: { behavior: 'override', content: 'Prompt after none' },
      },
    });
  });

  it('does not copy the global prompt into append mode', async () => {
    mockSettings.systemPrompt = 'Global prompt';
    const wrapper = mount(ChatGroupSettingsPanel, { global: { stubs: globalStubs } });
    await nextTick();

    await wrapper.get('[data-testid="group-setting-system-prompt-append-button"]').trigger('click');
    await nextTick();

    const textarea = wrapper.get('[data-testid="group-setting-system-prompt-textarea"]');
    expect((textarea.element as HTMLTextAreaElement).value).toBe('');
  });

  it('keeps parent-materialized text when changing from Replace to Append', async () => {
    mockSettings.systemPrompt = 'Global prompt';
    const wrapper = mount(ChatGroupSettingsPanel, { global: { stubs: globalStubs } });
    await nextTick();

    await wrapper.get('[data-testid="group-setting-system-prompt-replace-button"]').trigger('click');
    await flushPromises();
    expect((wrapper.get('[data-testid="group-setting-system-prompt-textarea"]').element as HTMLTextAreaElement).value).toBe('Global prompt');

    await wrapper.get('[data-testid="group-setting-system-prompt-append-button"]').trigger('click');
    await flushPromises();
    expect((wrapper.get('[data-testid="group-setting-system-prompt-textarea"]').element as HTMLTextAreaElement).value).toBe('Global prompt');
    expectLatestGroupUpdate({
      partial: {
        id: toChatGroupId({ raw: 'g1' }),
        systemPrompt: { behavior: 'append', content: 'Global prompt' },
      },
    });
  });

  it('materializes the global prompt when Replace is clicked from parent mode', async () => {
    mockSettings.systemPrompt = 'Global prompt';
    const wrapper = mount(ChatGroupSettingsPanel, { global: { stubs: globalStubs } });
    await nextTick();

    await wrapper.get('[data-testid="group-setting-system-prompt-replace-button"]').trigger('click');
    await flushPromises();

    const textarea = wrapper.get('[data-testid="group-setting-system-prompt-textarea"]');
    expect((textarea.element as HTMLTextAreaElement).value).toBe('Global prompt');
    expect(textarea.attributes('placeholder')).toBe('Enter instructions for this chat group...');
    expectLatestGroupUpdate({
      partial: {
        id: toChatGroupId({ raw: 'g1' }),
        systemPrompt: { behavior: 'override', content: 'Global prompt' },
      },
    });
  });

  it('saves append editor content as append-only group prompt content', async () => {
    mockSettings.systemPrompt = 'Global prompt';
    const wrapper = mount(ChatGroupSettingsPanel, { global: { stubs: globalStubs } });
    await nextTick();

    await wrapper.get('[data-testid="group-setting-system-prompt-append-button"]').trigger('click');
    await flushPromises();

    const textarea = wrapper.get('[data-testid="group-setting-system-prompt-textarea"]');
    await textarea.setValue('Append only prompt');
    await textarea.trigger('blur');

    expectLatestGroupUpdate({
      partial: {
        id: toChatGroupId({ raw: 'g1' }),
        systemPrompt: { behavior: 'append', content: 'Append only prompt' },
      },
    });
  });

  it('keeps editor text when switching through No Prompt while the panel is open', async () => {
    const wrapper = mount(ChatGroupSettingsPanel, { global: { stubs: globalStubs } });
    await nextTick();

    await wrapper.get('[data-testid="group-setting-system-prompt-replace-button"]').trigger('click');
    await nextTick();
    await wrapper.get('[data-testid="group-setting-system-prompt-textarea"]').setValue('Draft replace prompt');

    await wrapper.get('[data-testid="group-setting-system-prompt-no-prompt-button"]').trigger('click');
    await flushPromises();
    expect((wrapper.get('[data-testid="group-setting-system-prompt-textarea"]').element as HTMLTextAreaElement).value).toBe('');

    await wrapper.get('[data-testid="group-setting-system-prompt-replace-button"]').trigger('click');
    await flushPromises();
    expect((wrapper.get('[data-testid="group-setting-system-prompt-textarea"]').element as HTMLTextAreaElement).value).toBe('Draft replace prompt');
  });

  it('keeps editor text when switching through Global while the panel is open', async () => {
    mockSettings.systemPrompt = 'Global prompt';
    const wrapper = mount(ChatGroupSettingsPanel, { global: { stubs: globalStubs } });
    await nextTick();

    await wrapper.get('[data-testid="group-setting-system-prompt-append-button"]').trigger('click');
    await nextTick();
    await wrapper.get('[data-testid="group-setting-system-prompt-textarea"]').setValue('Draft append prompt');

    await wrapper.get('[data-testid="group-setting-system-prompt-parent-button"]').trigger('click');
    await flushPromises();
    expect((wrapper.get('[data-testid="group-setting-system-prompt-textarea"]').element as HTMLTextAreaElement).value).toBe('Global prompt');

    await wrapper.get('[data-testid="group-setting-system-prompt-append-button"]').trigger('click');
    await flushPromises();
    expect((wrapper.get('[data-testid="group-setting-system-prompt-textarea"]').element as HTMLTextAreaElement).value).toBe('Draft append prompt');
  });

  it('keeps typed text when changing from Replace to Append', async () => {
    const wrapper = mount(ChatGroupSettingsPanel, { global: { stubs: globalStubs } });
    await nextTick();

    await wrapper.get('[data-testid="group-setting-system-prompt-replace-button"]').trigger('click');
    await nextTick();
    await wrapper.get('[data-testid="group-setting-system-prompt-textarea"]').setValue('Draft to try as append');

    await wrapper.get('[data-testid="group-setting-system-prompt-append-button"]').trigger('click');
    await flushPromises();

    expect((wrapper.get('[data-testid="group-setting-system-prompt-textarea"]').element as HTMLTextAreaElement).value).toBe('Draft to try as append');
    expectLatestGroupUpdate({
      partial: {
        id: toChatGroupId({ raw: 'g1' }),
        systemPrompt: { behavior: 'append', content: 'Draft to try as append' },
      },
    });
  });

  it('keeps later Replace edits when changing back to Append', async () => {
    const wrapper = mount(ChatGroupSettingsPanel, { global: { stubs: globalStubs } });
    await nextTick();

    await wrapper.get('[data-testid="group-setting-system-prompt-append-button"]').trigger('click');
    await flushPromises();
    expect((wrapper.get('[data-testid="group-setting-system-prompt-textarea"]').element as HTMLTextAreaElement).value).toBe('');

    await wrapper.get('[data-testid="group-setting-system-prompt-replace-button"]').trigger('click');
    await nextTick();
    await wrapper.get('[data-testid="group-setting-system-prompt-textarea"]').setValue('Replace text after visiting append');

    await wrapper.get('[data-testid="group-setting-system-prompt-append-button"]').trigger('click');
    await flushPromises();

    expect((wrapper.get('[data-testid="group-setting-system-prompt-textarea"]').element as HTMLTextAreaElement).value).toBe('Replace text after visiting append');
    expectLatestGroupUpdate({
      partial: {
        id: toChatGroupId({ raw: 'g1' }),
        systemPrompt: { behavior: 'append', content: 'Replace text after visiting append' },
      },
    });
  });

  it('keeps typed text when changing from Append to Replace', async () => {
    mockSettings.systemPrompt = 'Global prompt';
    const wrapper = mount(ChatGroupSettingsPanel, { global: { stubs: globalStubs } });
    await nextTick();

    await wrapper.get('[data-testid="group-setting-system-prompt-replace-button"]').trigger('click');
    await nextTick();
    await wrapper.get('[data-testid="group-setting-system-prompt-append-button"]').trigger('click');
    await nextTick();
    await wrapper.get('[data-testid="group-setting-system-prompt-textarea"]').setValue('Draft to try as replace');

    await wrapper.get('[data-testid="group-setting-system-prompt-replace-button"]').trigger('click');
    await flushPromises();

    expect((wrapper.get('[data-testid="group-setting-system-prompt-textarea"]').element as HTMLTextAreaElement).value).toBe('Draft to try as replace');
    expectLatestGroupUpdate({
      partial: {
        id: toChatGroupId({ raw: 'g1' }),
        systemPrompt: { behavior: 'override', content: 'Draft to try as replace' },
      },
    });
  });

  it('uses one prompt buffer across repeated Replace and Append changes', async () => {
    const wrapper = mount(ChatGroupSettingsPanel, { global: { stubs: globalStubs } });
    await nextTick();

    await wrapper.get('[data-testid="group-setting-system-prompt-replace-button"]').trigger('click');
    await nextTick();
    await wrapper.get('[data-testid="group-setting-system-prompt-textarea"]').setValue('Shared prompt draft');

    for (let index = 0; index < 4; index += 1) {
      await wrapper.get('[data-testid="group-setting-system-prompt-append-button"]').trigger('click');
      await flushPromises();
      expect((wrapper.get('[data-testid="group-setting-system-prompt-textarea"]').element as HTMLTextAreaElement).value).toBe('Shared prompt draft');
      expectLatestGroupUpdate({
        partial: {
          id: toChatGroupId({ raw: 'g1' }),
          systemPrompt: { behavior: 'append', content: 'Shared prompt draft' },
        },
      });

      await wrapper.get('[data-testid="group-setting-system-prompt-replace-button"]').trigger('click');
      await flushPromises();
      expect((wrapper.get('[data-testid="group-setting-system-prompt-textarea"]').element as HTMLTextAreaElement).value).toBe('Shared prompt draft');
      expectLatestGroupUpdate({
        partial: {
          id: toChatGroupId({ raw: 'g1' }),
          systemPrompt: { behavior: 'override', content: 'Shared prompt draft' },
        },
      });
    }
  });

  it('saves pending settings to the previous group when the current group changes', async () => {
    mockGroup.endpoint = {
      type: 'openai',
      url: 'http://group-a',
    };
    const wrapper = mount(ChatGroupSettingsPanel, { global: { stubs: globalStubs } });
    await nextTick();
    mockUpdateChatGroupMetadata.mockClear();

    const urlInput = wrapper.get('[data-testid="group-setting-url-input"]');
    await urlInput.setValue('http://group-a-edited');

    mockCurrentGroup.value = reactive<ChatGroup>({
      id: toChatGroupId({ raw: 'g2' }),
      name: 'Second Group',
      items: [],
      updatedAt: 0,
      isCollapsed: false,
      endpoint: {
        type: 'openai',
        url: 'http://group-b',
      },
      modelId: undefined,
      titleGeneration: 'inherit',
      systemPrompt: undefined,
      lmParameters: undefined,
    });
    await nextTick();
    await flushPromises();

    expectLatestGroupUpdate({
      partial: {
        id: toChatGroupId({ raw: 'g1' }),
        endpoint: expect.objectContaining({
          url: 'http://group-a-edited',
        }) as ChatGroup['endpoint'],
      },
    });
  });

  it('preserves a dirty LM parameter while synchronizing another parameter externally', async () => {
    let resolveSave: (() => void) | undefined;
    const pendingSave = new Promise<void>((resolve) => {
      resolveSave = resolve;
    });
    vi.mocked(useChatGroups).mockReturnValue({
      updateChatGroupMetadata: vi.fn(),
      updateScopedSettings: vi.fn(async () => await pendingSave),
      updateToolConfigs: vi.fn(),
      updateScopedSettingsAndToolConfigs: vi.fn(async () => await pendingSave),
      moveChatToGroup: vi.fn(),
      TEST_ONLY: {},
    });

    const wrapper = mount(ChatGroupSettingsPanel, { global: { stubs: globalStubs } });
    await nextTick();

    const editor = wrapper.getComponent({ name: 'LmParametersEditor' });
    editor.vm.$emit('update:modelValue', {
      temperature: 0.8,
      reasoning: { effort: undefined },
    });
    await nextTick();
    expect(editor.props('modelValue')).toEqual(expect.objectContaining({
      temperature: 0.8,
    }));

    mockGroup.lmParameters = {
      temperature: undefined,
      topP: undefined,
      maxCompletionTokens: undefined,
      presencePenalty: undefined,
      frequencyPenalty: undefined,
      stop: undefined,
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

  it('clears system prompt override when clicking Global button', async () => {
    mockGroup.systemPrompt = { content: 'group prompt', behavior: 'override' };
    const wrapper = mount(ChatGroupSettingsPanel, { global: { stubs: globalStubs } });
    await nextTick();

    expect(wrapper.find('[data-testid="group-setting-system-prompt-textarea"]').exists()).toBe(true);

    await wrapper.get('[data-testid="group-setting-system-prompt-parent-button"]').trigger('click');
    await nextTick();

    expectLatestGroupUpdate({
      partial: {
        id: toChatGroupId({ raw: 'g1' }),
        systemPrompt: undefined,
      },
    });
    expect(wrapper.find('[data-testid="group-setting-system-prompt-textarea"]').exists()).toBe(true);
    expect(wrapper.get('[data-testid="group-setting-system-prompt-caption"]').text()).toBe('Global: Not set');
  });

  it('displays correct resolution status for system prompt', async () => {
    const wrapper = mount(ChatGroupSettingsPanel, { global: { stubs: globalStubs } });
    await nextTick();
    const status = wrapper.find('[data-testid="group-setting-system-prompt-caption"]');

    expect(status.text()).toBe('Global: Not set');

    mockGroup.systemPrompt = { content: 'test', behavior: 'append' };
    await nextTick();
    expect(wrapper.get('[data-testid="group-setting-system-prompt-append-button"]').attributes('aria-pressed')).toBe('true');

    mockGroup.systemPrompt = { content: 'test', behavior: 'override' };
    await nextTick();
    expect(wrapper.get('[data-testid="group-setting-system-prompt-replace-button"]').attributes('aria-pressed')).toBe('true');
  });

  it('calls updateChatGroupMetadata when settings change', async () => {
    const wrapper = mount(ChatGroupSettingsPanel, { global: { stubs: globalStubs } });
    await nextTick();

    // First click Replace to show the textarea
    await wrapper.get('[data-testid="group-setting-system-prompt-replace-button"]').trigger('click');
    await nextTick();

    // Set system prompt via textarea
    const textarea = wrapper.find('[data-testid="group-setting-system-prompt-textarea"]');
    await textarea.setValue('Custom prompt');
    await textarea.trigger('blur');

    expectLatestGroupUpdate({
      partial: {
        id: toChatGroupId({ raw: 'g1' }),
        systemPrompt: expect.objectContaining({ content: 'Custom prompt' }) as ChatGroup['systemPrompt'],
      },
    });
  });

  it('restores defaults when the button is clicked', async () => {
    mockGroup.modelId = 'overridden';
    mockGroup.systemPrompt = { content: 'prompt', behavior: 'override' };
    mockGroup.toolConfigs = [{ key: 'builtin.calculator', status: 'enabled' }];

    const wrapper = mount(ChatGroupSettingsPanel, { global: { stubs: globalStubs } });
    await wrapper.find('[data-testid="group-setting-restore-defaults"]').trigger('click');

    await flushPromises();
    expect(mockGroup.modelId).toBeUndefined();
    expect(mockGroup.systemPrompt).toBeUndefined();
    expect(mockGroup.toolConfigs).toBeUndefined();
  });

  it('preserves saved tool configs when persistence is disabled during Restore defaults', async () => {
    mockSettings.experimental = { toolConfigPersistence: 'disabled' };
    mockGroup.modelId = 'overridden';
    mockGroup.toolConfigs = [{ key: 'builtin.calculator', status: 'enabled' }];

    const wrapper = mount(ChatGroupSettingsPanel, { global: { stubs: globalStubs } });
    await wrapper.find('[data-testid="group-setting-restore-defaults"]').trigger('click');

    await flushPromises();
    expect(mockGroup.modelId).toBeUndefined();
    expect(mockGroup.toolConfigs).toEqual([{
      key: 'builtin.calculator',
      status: 'enabled',
    }]);
  });

  it('sorts models from the chat group endpoint, saves the selection, and restores the inherited model when cleared', async () => {
    const endpoint = { type: 'ollama', url: 'http://ollama:11434' } as const;
    mockGroup.endpoint = endpoint;
    const wrapper = mount(ChatGroupSettingsPanel, {
      attachTo: document.body,
      global: { stubs: { ...globalStubs, teleport: false } },
    });
    await flushPromises();

    const trigger = wrapper.get('[data-testid="group-setting-model-select"] [data-testid="model-selector-trigger"]');
    expect(trigger.text()).toContain('global-model');
    expect(trigger.text()).toContain('Global');

    const popup = new DOMWrapper(document.body);
    await trigger.trigger('click');
    mockFetchAvailableModels.mockResolvedValueOnce(['model-10', 'model-2', 'model-1']);
    await popup.get('[data-testid="model-selector-refresh"]').trigger('click');
    await flushPromises();
    expect(mockFetchAvailableModels).toHaveBeenLastCalledWith({ endpoint });
    expect(popup.findAll('[data-testid="model-selector-option"]').map(option => option.attributes('title'))).toEqual(['model-1', 'model-2', 'model-10']);

    await popup.get('[data-testid="model-selector-option"][title="model-2"]').trigger('click');
    await flushPromises();
    expectLatestGroupUpdate({ partial: { id: mockGroup.id, modelId: 'model-2' } });
    expect(trigger.text()).toBe('model-2');

    await trigger.trigger('click');
    await popup.get('[data-testid="model-selector-clear"]').trigger('click');
    await flushPromises();
    expectLatestGroupUpdate({ partial: { id: mockGroup.id, modelId: undefined } });
    expect(trigger.text()).toContain('global-model');
    expect(trigger.text()).toContain('Global');

    await trigger.trigger('click');
    expect(popup.find('[data-testid="model-selector-dropdown"]').exists()).toBe(true);
    mockCurrentGroup.value = { ...mockGroup, id: toChatGroupId({ raw: 'g2' }) };
    await flushPromises();
    expect(popup.find('[data-testid="model-selector-dropdown"]').exists()).toBe(false);
  });

  it('clears modelId override if it is not available in newly fetched models', async () => {
    mockGroup.modelId = 'old-model';
    mockGroup.endpoint = { type: 'openai', url: 'http://localhost:1234' };

    const wrapper = mount(ChatGroupSettingsPanel, { global: { stubs: globalStubs } });
    await flushPromises();

    // Mock fetchAvailableModels to return models NOT including 'old-model'
    mockFetchAvailableModels.mockResolvedValueOnce(['new-model-1', 'new-model-2']);

    const urlInput = wrapper.find('input[data-testid="group-setting-url-input"]');
    // Change URL slightly to trigger auto-fetch (if localhost)
    await urlInput.setValue('http://localhost:11434');
    await flushPromises();

    expectLatestGroupUpdate({
      partial: {
        id: toChatGroupId({ raw: 'g1' }),
        modelId: undefined,
      },
    });
  });

  it('sets active focus area to chat-group-settings on click or focus', async () => {
    const wrapper = mount(ChatGroupSettingsPanel, { global: { stubs: globalStubs } });

    await wrapper.trigger('click');
    expect(mocks.setActiveFocusArea).toHaveBeenCalledWith({ area: 'chat-group-settings' });

    mocks.setActiveFocusArea.mockClear();
    await wrapper.trigger('focusin');
    expect(mocks.setActiveFocusArea).toHaveBeenCalledWith({ area: 'chat-group-settings' });
  });

  it('triggers global search when clicking search button', async () => {
    const wrapper = mount(ChatGroupSettingsPanel, { global: { stubs: globalStubs } });
    await nextTick();

    const searchBtn = wrapper.get('[data-testid="group-setting-search-button"]');
    expect(searchBtn.element.closest('details')).toBeNull();
    await searchBtn.trigger('click');

    expect(mocks.openSearch).toHaveBeenCalledWith({ groupIds: [mockGroup.id] });
  });

  it('updates group name from model ID when the button is clicked', async () => {
    mockGroup.modelId = 'provider/my-model:latest';
    const wrapper = mount(ChatGroupSettingsPanel, { global: { stubs: globalStubs } });
    await flushPromises();

    const setNameBtn = wrapper.find('[data-testid="group-setting-set-name-from-model"]');
    expect(setNameBtn.exists()).toBe(true);

    await setNameBtn.trigger('click');
    await flushPromises();

    expectLatestGroupUpdate({
      partial: {
        id: toChatGroupId({ raw: 'g1' }),
        name: 'my-model:latest',
      },
    });
  });

  it.each(['group-setting-rename-button', 'group-setting-rename-menu-button'])('renames only the name through the shared dialog from %s', async testId => {
    const wrapper = mount(ChatGroupSettingsPanel, { global: { stubs: globalStubs } });
    await flushPromises();
    await wrapper.get(`[data-testid="${testId}"]`).trigger('click');
    await wrapper.get('[data-testid="chat-group-name-input"]').setValue('  Renamed group  ');
    await wrapper.get('[data-testid="chat-group-name-save"]').trigger('click');
    await flushPromises();
    expect(mockUpdateChatGroupMetadata).toHaveBeenLastCalledWith({ id: mockGroup.id, updates: { name: 'Renamed group' } });
    expect(wrapper.find('h2').text()).toBe('Renamed group');
    expect(wrapper.find('[data-testid="chat-group-name-dialog"]').exists()).toBe(false);
  });

  it('uses an inherited model name and keeps undo beside the name after remounting', async () => {
    mockSettings.defaultModelId = 'provider/inherited-model';
    const first = mount(ChatGroupSettingsPanel, { global: { stubs: globalStubs } });
    await flushPromises();
    expect(first.find('[data-testid="group-setting-undo-model-name"]').exists()).toBe(false);
    const setName = first.get('[data-testid="group-setting-set-name-from-model"]');
    expect(setName.attributes('disabled')).toBeUndefined();
    await setName.trigger('click');
    await flushPromises();
    expect(mockGroup.name).toBe('inherited-model');
    expect(first.get('[data-testid="group-setting-undo-model-name"]').element.closest('details')).toBeNull();
    first.unmount();

    const second = mount(ChatGroupSettingsPanel, { global: { stubs: globalStubs } });
    await flushPromises();
    await second.get('[data-testid="group-setting-undo-model-name"]').trigger('click');
    await flushPromises();
    expect(mockGroup.name).toBe('Test Group');
    expect(second.find('[data-testid="group-setting-undo-model-name"]').exists()).toBe(false);
  });

  describe('Folders (chat group mounts)', () => {
    beforeEach(() => {
      globalStubs.ScopedMountSettings = false;
    });

    afterEach(() => {
      globalStubs.ScopedMountSettings = true;
    });

    it('shows no mount badges when group has no mounts', () => {
      mockGroup.mounts = [];
      const wrapper = mount(ChatGroupSettingsPanel, { global: { stubs: globalStubs } });
      expect(wrapper.findAll('[data-testid="own-mount-row"]')).toHaveLength(0);
    });

    it('renders mount badges for each active mount', async () => {
      mockGroup.mounts = [
        { type: 'volume', volumeId: toVolumeId({ raw: 'vol-1' }), mountPath: '/home/user/work', readOnly: false },
        { type: 'volume', volumeId: toVolumeId({ raw: 'vol-2' }), mountPath: '/home/user/docs', readOnly: true },
      ];
      const wrapper = mount(ChatGroupSettingsPanel, { global: { stubs: globalStubs } });
      await nextTick();

      const badgeContainer = wrapper.find('[data-testid="chat-group-mounts"]');
      expect(badgeContainer.exists()).toBe(true);
      expect(badgeContainer.findAll('[data-testid="own-mount-row"]')).toHaveLength(2);
    });

    it('shows the folder name alongside its full mount path', async () => {
      mockGroup.mounts = [
        { type: 'volume', volumeId: toVolumeId({ raw: 'vol-1' }), mountPath: '/home/user/my-project', readOnly: false },
      ];
      const wrapper = mount(ChatGroupSettingsPanel, { global: { stubs: globalStubs } });
      await nextTick();

      expect(wrapper.find('[data-testid="chat-group-mounts"]').text()).toContain('my-project');
      expect(wrapper.find('[data-testid="chat-group-mounts"]').text()).toContain('/home/user/my-project');
    });

    it('calls removeMountFromChatGroup after confirming removal', async () => {
      using fixture = {
        confirmation: useConfirm(),
        [Symbol.dispose]() {
          this.confirmation.handleCancel();
        },
      };
      mockGroup.mounts = [
        { type: 'volume', volumeId: toVolumeId({ raw: 'vol-1' }), mountPath: '/home/user/work', readOnly: false },
      ];
      const wrapper = mount(ChatGroupSettingsPanel, { global: { stubs: globalStubs } });
      await nextTick();

      await wrapper.find('[data-testid="mount-remove"]').trigger('click');
      await flushPromises();

      expect(fixture.confirmation.isConfirmOpen.value).toBe(true);
      expect(mocks.removeMountFromChatGroup).not.toHaveBeenCalled();
      fixture.confirmation.handleConfirm();
      await flushPromises();

      expect(mocks.removeMountFromChatGroup).toHaveBeenCalledWith({ groupId: 'g1', volumeId: 'vol-1' });
    });

    it('calls updateChatGroupMount toggling readOnly when lock button is clicked', async () => {
      mockGroup.mounts = [
        { type: 'volume', volumeId: toVolumeId({ raw: 'vol-1' }), mountPath: '/home/user/work', readOnly: false },
      ];
      const wrapper = mount(ChatGroupSettingsPanel, { global: { stubs: globalStubs } });
      await nextTick();

      await wrapper.find('[data-testid="mount-read-only"]').trigger('click');
      await flushPromises();

      expect(mocks.updateChatGroupMount).toHaveBeenCalledWith({
        groupId: 'g1',
        volumeId: 'vol-1',
        readOnly: true,
      });
    });

    it('calls addMountToChatGroup when VolumeCreator emits created', async () => {
      mockGroup.mounts = [];
      const wrapper = mount(ChatGroupSettingsPanel, { global: { stubs: globalStubs } });
      await nextTick();

      const volumeCreator = wrapper.findComponent({ name: 'VolumeCreator' });
      await volumeCreator.props('completeCreation')({
        operationContext: volumeCreator.props('operationContext'),
        volumeId: 'new-vol',
        mountPath: '/home/user/new',
        readOnly: false,
      });
      await flushPromises();

      expect(mocks.addMountToChatGroup).toHaveBeenCalledWith({
        groupId: 'g1',
        mount: { type: 'volume', volumeId: 'new-vol', mountPath: '/home/user/new', readOnly: false },
      });
    });

    it('opens file explorer with group mounts when mount path is clicked', async () => {
      const handle = { kind: 'directory', name: 'work' } as unknown as FileSystemDirectoryHandle;
      const volumeId = toVolumeId({ raw: 'vol-1' });
      mocks.resolveVolumeAccess.mockResolvedValue({
        kind: 'native',
        volume: { id: volumeId, name: 'work', type: 'opfs', createdAt: 0 },
        handle,
      } satisfies VolumeAccess);
      mockGroup.mounts = [
        { type: 'volume', volumeId, mountPath: '/home/user/work', readOnly: false },
      ];
      const wrapper = mount(ChatGroupSettingsPanel, { global: { stubs: globalStubs } });
      await nextTick();

      await wrapper.find('[data-testid="mount-open"]').trigger('click');
      await flushPromises();

      expect(mocks.resolveVolumeAccess).toHaveBeenCalledWith({ volumeId });
      expect(mocks.getVolumeDirectoryHandle).not.toHaveBeenCalled();
      expect(mocks.openFileExplorer).toHaveBeenCalledWith({
        options: expect.objectContaining({
          kind: 'wesh-mounts',
          rootName: 'Files',
          title: 'Folders',
          initialPath: ['home', 'user', 'work'],
          mounts: [{ type: 'directory', path: '/home/user/work', handle, readOnly: false }],
        }),
      });
    });

    it('opens explorer with correct initialPath derived from clicked mount', async () => {
      const alphaId = toVolumeId({ raw: 'vol-A' });
      const betaId = toVolumeId({ raw: 'vol-B' });
      const alphaHandle = { kind: 'directory', name: 'alpha' } as FileSystemDirectoryHandle;
      const betaHandle = { kind: 'directory', name: 'beta' } as FileSystemDirectoryHandle;
      const handles = new Map<VolumeId, FileSystemDirectoryHandle>([[alphaId, alphaHandle], [betaId, betaHandle]]);
      mocks.resolveVolumeAccess.mockImplementation(async ({ volumeId }: { volumeId: VolumeId }): Promise<VolumeAccess> => {
        const handle = handles.get(volumeId);
        return handle === undefined
          ? { kind: 'missing', volumeId }
          : { kind: 'native', volume: { id: volumeId, name: handle.name, type: 'opfs', createdAt: 0 }, handle };
      });
      mockGroup.mounts = [
        { type: 'volume', volumeId: alphaId, mountPath: '/home/user/alpha', readOnly: true },
        { type: 'volume', volumeId: betaId, mountPath: '/home/user/beta', readOnly: false },
      ];
      const wrapper = mount(ChatGroupSettingsPanel, { global: { stubs: globalStubs } });
      await nextTick();

      // Click the second badge's explorer button
      const explorerBtns = wrapper.findAll('[data-testid="mount-open"]');
      await explorerBtns[1]!.trigger('click');
      await flushPromises();

      expect(mocks.openFileExplorer).toHaveBeenCalledWith({
        options: expect.objectContaining({
          initialPath: ['home', 'user', 'beta'],
          mounts: [
            { type: 'directory', path: '/home/user/alpha', handle: alphaHandle, readOnly: true },
            { type: 'directory', path: '/home/user/beta', handle: betaHandle, readOnly: false },
          ],
        }),
      });
    });
  });

  it('materializes global title endpoint headers when editing title headers', async () => {
    mockSettings.titleGeneration = {
      endpoint: {
        type: 'openai',
        url: 'https://global-title.example/v1',
        httpHeaders: [['X-Global-Title', Secret.from({ value: 'old' })]],
      },
      model: { id: 'global-title-model' },
      lmParameters: { ...EMPTY_LM_PARAMETERS, reasoning: { ...EMPTY_LM_PARAMETERS.reasoning } },
    };

    const wrapper = mount(ChatGroupSettingsPanel, { global: { stubs: globalStubs } });
    await nextTick();

    await wrapper.get('[data-testid="group-setting-title-http-header-name-input"]').setValue('X-Group-Title');
    await wrapper.get('[data-testid="group-setting-title-http-header-name-input"]').trigger('blur');
    await wrapper.get('[data-testid="group-setting-title-http-header-value-input"]').setValue('next');
    await wrapper.get('[data-testid="group-setting-title-http-header-value-input"]').trigger('blur');
    await flushPromises();

    expect(mockGroup.titleGeneration).toMatchObject({
      endpoint: {
        type: 'openai',
        url: 'https://global-title.example/v1',
        httpHeaders: [['X-Group-Title', Secret.from({ value: 'next' })]],
      },
      model: { id: 'global-title-model' },
    });
    expect(mockSettings.titleGeneration).toMatchObject({
      endpoint: {
        httpHeaders: [['X-Global-Title', Secret.from({ value: 'old' })]],
      },
    });
  });

  it.each([false, true])('propagates standalone=%s to both chat and title endpoint choices without hiding features', async standalone => {
    vi.stubGlobal('__BUILD_MODE_IS_STANDALONE__', standalone);
    const wrapper = mount(ChatGroupSettingsPanel, { global: { stubs: globalStubs } });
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

  it.each(['inherit', 'same_scope'] as const)('materializes only this chat group title connection when editing an effective %s URL', async mode => {
    const params = { ...EMPTY_LM_PARAMETERS, temperature: 0.6, reasoning: { effort: 'high' as const } };
    mockSettings.titleGeneration = { endpoint: { type: 'openai', url: 'https://parent-title.example/v1' }, model: { id: 'parent-title' }, lmParameters: params };
    mockGroup.endpoint = { type: 'openai', url: 'https://main.example/v1' };
    mockGroup.modelId = 'main-model';
    mockGroup.titleGeneration = mode === 'inherit' ? undefined : { endpoint: 'same_scope', model: { id: 'local-title' }, lmParameters: params };
    const wrapper = mount(ChatGroupSettingsPanel, { global: { stubs: globalStubs } });
    await flushPromises();
    const previous = mockGroup.titleGeneration;
    const input = wrapper.get('[data-testid="group-setting-title-endpoint-url-input"]');
    await input.trigger('focus');
    expect(mockGroup.titleGeneration).toEqual(previous);
    await input.setValue('https://changed-title.example/v1');
    await input.trigger('blur');
    await flushPromises();
    expect(mockGroup.titleGeneration).toMatchObject({ endpoint: { type: 'openai', url: 'https://changed-title.example/v1' }, model: { id: mode === 'inherit' ? 'parent-title' : 'local-title' }, lmParameters: { temperature: 0.6, reasoning: { effort: 'high' } } });
    expect(mockGroup.endpoint?.type).toBe('openai');
    expect(mockSettings.titleGeneration).toMatchObject({ endpoint: { url: 'https://parent-title.example/v1' } });
  });

  it('keeps accessible relationships distinct when two settings panels share an app', async () => {
    const wrapper = mount({ components: { ChatGroupSettingsPanel }, template: '<div><ChatGroupSettingsPanel /><ChatGroupSettingsPanel /></div>' }, { global: { stubs: globalStubs } });
    await flushPromises();
    const controls = wrapper.findAll('[data-testid="group-setting-connection-trigger"]');
    const detailsIds = controls.map(control => control.attributes('aria-controls'));
    expect(new Set(detailsIds).size).toBe(2);
    for (const detailsId of detailsIds) {
      expect(wrapper.find(`[id="${detailsId}"]`).exists()).toBe(true);
    }
    wrapper.unmount();
  });

  it('opens endpoint choices with the details and closes only the choices after selection', async () => {
    const wrapper = mount(ChatGroupSettingsPanel, { attachTo: document.body, global: { stubs: { ...globalStubs, SettingsSelect: false, teleport: false } } });
    await flushPromises();
    const summary = wrapper.get<HTMLButtonElement>('[data-testid="group-setting-connection-trigger"]');
    const select = wrapper.get<HTMLButtonElement>('[data-testid="group-setting-endpoint-type-select"]');
    const details = wrapper.get(`[id="${summary.attributes('aria-controls')}"]`);
    const writesBeforeOpening = mockUpdateChatGroupMetadata.mock.calls.length;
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
    expect(wrapper.get('[data-testid="group-setting-title-endpoint-type-select"]').attributes('aria-expanded')).toBe('false');
    expect(mockUpdateChatGroupMetadata.mock.calls).toHaveLength(writesBeforeOpening);

    // Reselecting inheritance is presentation-only, not a materialized override.
    await menu.get('[data-testid="settings-select-option-global"]').trigger('click');
    await flushPromises();
    expect(select.attributes('aria-expanded')).toBe('false');
    expect(summary.attributes('aria-expanded')).toBe('true');
    expect(document.activeElement).toBe(select.element);
    expect(mockGroup.endpoint).toBeUndefined();
    expect(mockUpdateChatGroupMetadata.mock.calls).toHaveLength(writesBeforeOpening);

    await select.trigger('click');
    await menu.get('[data-testid="settings-select-option-llama_cpp_browser"]').trigger('click');
    await flushPromises();
    expect(mockGroup.endpoint).toEqual({ type: 'llama_cpp_browser' });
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
    const wrapper = mount(ChatGroupSettingsPanel, { attachTo: document.body, global: { stubs: { ...globalStubs, SettingsSelect: false, teleport: false } } });
    await flushPromises();
    const summary = wrapper.get<HTMLButtonElement>('[data-testid="group-setting-connection-trigger"]');
    const select = wrapper.get<HTMLButtonElement>('[data-testid="group-setting-endpoint-type-select"]');
    const writesBeforeOpening = mockUpdateChatGroupMetadata.mock.calls.length;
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
    expect(mockUpdateChatGroupMetadata.mock.calls).toHaveLength(writesBeforeOpening);
    expect(mockGroup.endpoint).toBeUndefined();
    if (dismissal !== 'outside') {
      expect(document.activeElement).toBe(select.element);
    }
    expect(wrapper.emitted('close')).toBeUndefined();
  });

  it('does not open a stale menu after rapid toggles or unmounting', async () => {
    const wrapper = mount(ChatGroupSettingsPanel, { attachTo: document.body, global: { stubs: { ...globalStubs, SettingsSelect: false, teleport: false } } });
    await flushPromises();
    const summary = wrapper.get<HTMLButtonElement>('[data-testid="group-setting-connection-trigger"]');
    const select = wrapper.get<HTMLButtonElement>('[data-testid="group-setting-endpoint-type-select"]');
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
      { endpoint: { type: 'openai', url: 'https://main.example/v1' }, expected: await ensureStrings.ChatGroupSettingsPanel__openai_compatible() },
      { endpoint: { type: 'llama_cpp_browser' }, expected: await ensureStrings.llamaCppBrowser__endpoint_label() },
      { endpoint: { type: 'transformers_js' }, expected: await ensureStrings.ChatGroupSettingsPanel__transformers_js_experimental() },
      { endpoint: { type: 'naidan_rpc', registrationId: undefined }, expected: await ensureStrings.naidanRpc__disabled() },
    ];
    const wrapper = mount(ChatGroupSettingsPanel, { global: { stubs: { ...globalStubs, SettingsSelect: false } } });
    for (const entry of cases) {
      mockGroup.endpoint = entry.endpoint;
      mockGroup.titleGeneration = { endpoint: entry.endpoint, model: { id: 'title-model' }, lmParameters: { ...EMPTY_LM_PARAMETERS, reasoning: { effort: undefined } } };
      await flushPromises();
      expect(wrapper.get('[data-testid="group-setting-connection-trigger"]').text()).toContain(entry.expected);
      const description = endpointTypeDescription({ endpointType: entry.endpoint.type });
      expect(wrapper.get('[data-testid="group-setting-connection-trigger"]').text()).toContain(isHttpEndpoint(entry.endpoint) ? entry.endpoint.url : description);
      if (isHttpEndpoint(entry.endpoint)) {
        for (const testId of ['group-setting-url-input', 'group-setting-title-endpoint-url-input']) {
          const input = wrapper.get(`[data-testid="${testId}"]`);
          expect(input.attributes('placeholder')).toBe('http://localhost:1234/v1');
          expect(input.element).toHaveProperty('value', entry.endpoint.url);
        }
      }
      for (const testId of ['group-setting-endpoint-type-select', 'group-setting-title-endpoint-type-select']) {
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

  it('distinguishes inherited and same-scope title reasoning when their effective efforts are equal', async () => {
    mockSettings.lmParameters = undefined;
    mockGroup.lmParameters = undefined;
    mockGroup.titleGeneration = { endpoint: 'same_scope', model: 'same_scope', lmParameters: 'same_scope' };
    const wrapper = mount(ChatGroupSettingsPanel, { global: { stubs: globalStubs } });
    await flushPromises();
    const titleReasoning = wrapper.get('[data-testid="group-setting-title-reasoning-select"]');
    const inherited = titleReasoning.get('[data-testid="reasoning-effort-inherit"]');
    const sameScope = titleReasoning.get('[data-testid="reasoning-effort-same-scope"]');
    expect(inherited.text()).not.toBe(sameScope.text());
    expect(inherited.getComponent(SettingsSourceBadge).props('source')).toMatchObject({ label: 'Global' });
    expect(sameScope.getComponent(SettingsSourceBadge).props('source')).toMatchObject({ label: 'Chat group' });
    expect(sameScope.attributes('aria-pressed')).toBe('true');

    mockSettings.lmParameters = { ...EMPTY_LM_PARAMETERS, reasoning: { effort: 'high' } };
    await nextTick();

    expect(sameScope.text()).toContain('High');
    expect(sameScope.getComponent(SettingsSourceBadge).props('source')).toMatchObject({ label: 'Chat group' });
    expect(mockGroup.titleGeneration).toMatchObject({ lmParameters: 'same_scope' });

    await inherited.trigger('click');
    await flushPromises();
    expect(mockGroup.titleGeneration).toBe('inherit');
  });
});
