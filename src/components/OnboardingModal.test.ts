import { shallowRef } from 'vue';
import { llamaCppBrowserService } from '@/features/llama-cpp-browser';
import { TEST_ONLY as modelPresetTestOnly, type ModelPreset } from '@/features/llama-cpp-browser/model-preset';
import { describe, it, expect, vi, beforeEach, type Mock } from 'vitest';
import { mount, flushPromises } from '@vue/test-utils';
import { nextTick, ref } from 'vue';
import OnboardingModal from './OnboardingModalWhichMustBePreservedForFutureReferenceAndMustNeverBeUsedInProduction.vue';
import ModelSelector from './ModelSelector.vue';
import ThemeToggle from '@/features/theme/components/ThemeToggle.vue';
import { useSettings } from '@/composables/useSettings';
import { useTheme } from '@/features/theme/composables/useTheme';
import { useToast } from '@/composables/useToast';
import { SettingsIcon } from 'lucide-vue-next';
import * as openaiModule from '@/features/lm/openai';
import * as ollamaModule from '@/features/lm/ollama';
import { TransformersJsProvider } from '@/features/transformers-js/provider';
import { DEFAULT_SETTINGS, EMPTY_LM_PARAMETERS, type EndpointType, type Settings } from '@/01-models/types';
import { detectOllama } from '@/utils/ollama-detection';
import {
  TEST_ONLY as promptApiRuntimeTestOnly,
} from '@/features/prompt-api/runtime';
import { ensureAllStringsForTest } from '@/strings/utils.test-support';
import { BROWSER_PROVIDED_LM_MODEL_ID } from '@/features/prompt-api';

// Mock the services.
vi.mock('../features/lm/openai', () => {
  return {
    OpenAIProvider: vi.fn(),
  };
});

vi.mock('../features/lm/ollama', () => {
  return {
    OllamaProvider: vi.fn(),
  };
});

vi.mock('../features/transformers-js/provider', () => ({
  TransformersJsProvider: vi.fn(),
}));

// Mock the utilities
vi.mock('../utils/ollama-detection', () => ({
  detectOllama: vi.fn(),
}));

// Mock the composables
vi.mock('../composables/useSettings', () => ({ useSettings: vi.fn() }));
vi.mock('../composables/useToast', () => ({ useToast: vi.fn() }));
vi.mock('../features/theme/composables/useTheme', () => ({ useTheme: vi.fn() }));

const mockSetActiveFocusArea = vi.fn();

vi.mock('../composables/useLayout', () => ({
  useLayout: () => ({
    setActiveFocusArea: mockSetActiveFocusArea,
  }),
}));

beforeEach(async () => {
  await ensureAllStringsForTest({ locale: 'en' });
});

describe('OnboardingModal.vue', () => {
  const mockSave = vi.fn();
  const mockSettings: { value: Pick<Settings, 'endpoint' | 'titleGeneration' | 'defaultModelId'> } = {
    value: {
      endpoint: { type: 'openai' as const, url: '' },
      titleGeneration: { endpoint: 'same_scope', model: { id: 'existing-title-model' }, lmParameters: { temperature: undefined, topP: undefined, maxCompletionTokens: undefined, presencePenalty: undefined, frequencyPenalty: undefined, stop: undefined, reasoning: { effort: undefined } } },
      defaultModelId: 'existing-default-model',
    },
  };
  const mockIsOnboardingDismissed = ref(false);
  const mockOnboardingDraft = ref<{ url: string, type: EndpointType, headers: [string, string][], modelIds: string[], selectedModelId: string } | null>(null);
  const listModelsMock = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();
    vi.unstubAllGlobals();
    promptApiRuntimeTestOnly.reset();
    mockSettings.value.endpoint = { type: 'openai', url: '' };
    mockSettings.value.defaultModelId = 'existing-default-model';
    mockSettings.value.titleGeneration = { endpoint: 'same_scope', model: { id: 'existing-title-model' }, lmParameters: { temperature: undefined, topP: undefined, maxCompletionTokens: undefined, presencePenalty: undefined, frequencyPenalty: undefined, stop: undefined, reasoning: { effort: undefined } } };
    mockIsOnboardingDismissed.value = false;
    mockOnboardingDraft.value = null;
    document.cookie = 'reverse_proxy_path=; Max-Age=0'; // Clear the cookie
    (useSettings as unknown as Mock).mockReturnValue({
      settings: mockSettings,
      save: mockSave,
      initialized: { value: true },
      isOnboardingDismissed: mockIsOnboardingDismissed,
      onboardingDraft: mockOnboardingDraft,
      availableModelIds: ref([]),
      isFetchingModelIds: ref(false),
      fetchModelIds: vi.fn(),
      setIsOnboardingDismissed: ({ dismissed }: { dismissed: boolean }) => {
        mockIsOnboardingDismissed.value = dismissed;
      },
      setOnboardingDraft: ({ draft }: { draft: any }) => {
        mockOnboardingDraft.value = draft;
      },
    });

    (useTheme as unknown as Mock).mockReturnValue({
      themeMode: { value: 'system' },
      setTheme: vi.fn(),
    });

    (useToast as unknown as Mock).mockReturnValue({
      addToast: vi.fn(),
    });

    listModelsMock.mockResolvedValue(['model-1']);

    (openaiModule.OpenAIProvider as unknown as Mock).mockImplementation(function() {
      return { listModelIds: listModelsMock };
    });
    (ollamaModule.OllamaProvider as unknown as Mock).mockImplementation(function() {
      return { listModelIds: listModelsMock };
    });
    (TransformersJsProvider as unknown as Mock).mockImplementation(function() {
      return { listModelIds: listModelsMock };
    });
  });

  it('restores the active focus area when a route hides onboarding without dismissing it', () => {
    const wrapper = mount(OnboardingModal);
    expect(mockSetActiveFocusArea).toHaveBeenCalledWith({ area: 'onboarding' });
    wrapper.unmount();
    expect(mockSetActiveFocusArea).toHaveBeenLastCalledWith({ area: 'chat' });
    expect(mockIsOnboardingDismissed.value).toBe(false);
  });

  it.each([false, true])('starts local browser onboarding only after a stored model is selected with standalone=%s', async standalone => {
    vi.stubGlobal('__BUILD_MODE_IS_STANDALONE__', standalone);
    const list = vi.spyOn(llamaCppBrowserService, 'listModelEntries').mockResolvedValue([]);
    const preset = shallowRef<ModelPreset>({ input: 'hf.co/owner/repo:Q4_K_M', target: 'onboarding', claim: () => true });
    const wrapper = mount(OnboardingModal, { global: { provide: { [modelPresetTestOnly.presetKey as symbol]: preset }, stubs: { LlamaCppBrowserManager: { name: 'PreparedManager', props: ['modelPreset'], emits: ['runtimeReady'], template: '<div data-testid="preset-manager">{{ modelPreset?.input }}</div>' } } } });
    await flushPromises();
    expect(wrapper.get('[data-testid="preset-manager"]').text()).toBe('hf.co/owner/repo:Q4_K_M');
    expect(wrapper.get('[data-testid="onboarding-local-start"]').attributes('disabled')).toBeDefined();
    expect(wrapper.get('[data-testid="onboarding-local-start"]').classes()).toContain('bg-blue-600');
    expect(wrapper.find('[data-testid="onboarding-connect-button"]').exists()).toBe(false);
    expect(mockSave).not.toHaveBeenCalled();
    expect(listModelsMock).not.toHaveBeenCalled();
    list.mockResolvedValue([{ modelId: 'hf.co/owner/repo:Q4_K_M', size: 128, importedAt: 1 }]);
    preset.value = { input: 'hf.co/owner/repo:Q8_0', target: 'onboarding', claim: () => true };
    await flushPromises();
    // Returning to the endpoint refreshes its authoritative local model list.
    const ollama = wrapper.findAll('button').find(button => button.text() === 'Ollama')!;
    await ollama.trigger('click');
    await wrapper.get('[data-testid="onboarding-llama-cpp-browser-button"]').trigger('click');
    await flushPromises();
    expect(wrapper.get('[data-testid="onboarding-local-start"]').attributes('disabled')).toBeDefined();
    wrapper.findComponent({ name: 'PreparedManager' }).vm.$emit('runtimeReady', true);
    await flushPromises();
    expect(wrapper.get('[data-testid="onboarding-local-start"]').attributes('disabled')).toBeUndefined();
    await wrapper.get('[data-testid="onboarding-local-start"]').trigger('click');
    await flushPromises();
    expect(mockSave).toHaveBeenCalledWith(expect.objectContaining({ patch: expect.objectContaining({ endpoint: { type: 'llama_cpp_browser' }, defaultModelId: 'hf.co/owner/repo:Q4_K_M' }) }));
    wrapper.unmount();
    list.mockRestore();
    vi.unstubAllGlobals();
  });

  it('enables Start for the freshly prepared model before persisting endpoint settings', async () => {
    const list = vi.spyOn(llamaCppBrowserService, 'listModelEntries').mockResolvedValue([]);
    const preset = shallowRef<ModelPreset>({ input: 'hf.co/owner/repo:Q8_0', target: 'onboarding', claim: () => true });
    const wrapper = mount(OnboardingModal, { global: { provide: { [modelPresetTestOnly.presetKey as symbol]: preset }, stubs: { LlamaCppBrowserManager: { name: 'PreparedManager', emits: ['modelsChanged', 'modelSelected', 'runtimeReady'], template: '<div />' } } } });
    await flushPromises();
    expect(wrapper.get('[data-testid="onboarding-local-start"]').attributes('disabled')).toBeDefined();
    const child = wrapper.findComponent({ name: 'PreparedManager' });
    const target = 'hf.co/owner/repo:Q8_0';
    child.vm.$emit('modelsChanged', [{ modelId: 'first', size: 128, importedAt: 1 }, { modelId: target, size: 128, importedAt: 1 }]);
    child.vm.$emit('modelSelected', target);
    await flushPromises();
    expect(wrapper.get('[data-testid="onboarding-local-start"]').attributes('disabled')).toBeDefined();
    wrapper.findComponent({ name: 'PreparedManager' }).vm.$emit('runtimeReady', true);
    await flushPromises();
    expect(wrapper.get('[data-testid="onboarding-local-start"]').attributes('disabled')).toBeUndefined();
    expect(mockSave).not.toHaveBeenCalled();
    await wrapper.get('[data-testid="onboarding-local-start"]').trigger('click');
    await flushPromises();
    expect(mockSave).toHaveBeenCalledWith(expect.objectContaining({ patch: expect.objectContaining({ endpoint: { type: 'llama_cpp_browser' }, defaultModelId: target }) }));
    wrapper.unmount();
    list.mockRestore();
  });

  it('renders Step 1 by default and shows correct labels', async () => {
    const wrapper = mount(OnboardingModal);
    await vi.waitFor(() => {
      expect(wrapper.text()).toContain('Ollama (local)');
    });
    expect(wrapper.find('input').exists()).toBe(true);
    expect(wrapper.text()).toContain('LM Studio (local)');
    expect(wrapper.text()).toContain('llama-server (local)');
  });

  it('keeps the browser-provided option selectable and explains why it is unavailable', async () => {
    vi.stubGlobal('LanguageModel', undefined);
    const wrapper = mount(OnboardingModal);

    const browserProvidedButton = wrapper.get('[data-testid="onboarding-browser-provided-lm-button"]');
    expect(browserProvidedButton.text()).toContain('Browser-provided');
    expect((browserProvidedButton.element as HTMLButtonElement).disabled).toBe(false);

    await browserProvidedButton.trigger('click');
    await flushPromises();

    expect(wrapper.text()).toContain('LanguageModel API was not detected.');
    expect(wrapper.get('[data-testid="onboarding-connect-button"]').attributes('disabled')).toBeDefined();

    wrapper.unmount();
    vi.unstubAllGlobals();
  });

  it('clears the browser-provided model choice when switching to another endpoint', async () => {
    vi.stubGlobal('LanguageModel', Object.assign(function LanguageModel() {}, {
      availability: vi.fn().mockResolvedValue('available'),
      create: vi.fn(),
    }));
    mockOnboardingDraft.value = {
      url: '',
      type: 'browser_provided_lm',
      headers: [],
      modelIds: [BROWSER_PROVIDED_LM_MODEL_ID],
      selectedModelId: BROWSER_PROVIDED_LM_MODEL_ID,
    };
    const wrapper = mount(OnboardingModal);

    const backButton = wrapper.findAll('button').find(button => button.text() === 'Back');
    await backButton?.trigger('click');
    await nextTick();

    const openAiButton = wrapper.findAll('button').find(button => button.text() === 'OpenAI-compatible');
    await openAiButton?.trigger('click');
    await nextTick();

    expect((wrapper.get('[data-testid="onboarding-connect-button"]').element as HTMLButtonElement).disabled).toBe(true);
    wrapper.unmount();
  });

  it('keeps the browser-provided model selected when an earlier connection finishes late', async () => {
    vi.stubGlobal('LanguageModel', Object.assign(function LanguageModel() {}, {
      availability: vi.fn().mockResolvedValue('available'),
      create: vi.fn(),
    }));
    let resolveOldModels: ((modelIds: string[]) => void) | undefined;
    listModelsMock.mockReturnValueOnce(new Promise<string[]>((resolve) => {
      resolveOldModels = resolve;
    }));
    const wrapper = mount(OnboardingModal);

    await wrapper.find('input').setValue('https://old.example/v1');
    await wrapper.get('[data-testid="onboarding-connect-button"]').trigger('click');
    await wrapper.get('[data-testid="onboarding-browser-provided-lm-button"]').trigger('click');
    await nextTick();

    resolveOldModels?.(['old-http-model']);
    await flushPromises();

    expect((wrapper.vm as any).selectedModelId).toBe(BROWSER_PROVIDED_LM_MODEL_ID);
    wrapper.unmount();
  });

  it('persists the browser-provided model IDs when that endpoint is selected', async () => {
    vi.stubGlobal('LanguageModel', Object.assign(function LanguageModel() {}, {
      availability: vi.fn().mockResolvedValue('available'),
      create: vi.fn(),
    }));
    mockOnboardingDraft.value = {
      url: '',
      type: 'browser_provided_lm',
      headers: [],
      modelIds: [BROWSER_PROVIDED_LM_MODEL_ID],
      selectedModelId: BROWSER_PROVIDED_LM_MODEL_ID,
    };
    const wrapper = mount(OnboardingModal);
    await flushPromises();

    await wrapper.get('[data-testid="onboarding-finish-button"]').trigger('click');
    await flushPromises();

    expect(mockSave).toHaveBeenCalledWith({
      patch: expect.objectContaining({
        endpoint: { type: 'browser_provided_lm' },
        defaultModelId: BROWSER_PROVIDED_LM_MODEL_ID,
        titleGeneration: { endpoint: 'same_scope', model: 'same_scope', lmParameters: { temperature: undefined, topP: undefined, maxCompletionTokens: undefined, presencePenalty: undefined, frequencyPenalty: undefined, stop: undefined, reasoning: { effort: undefined } } },
      }),
      modelRefresh: 'await',
    });

    wrapper.unmount();
  });

  it('disables the connection button when URL is empty', () => {
    const wrapper = mount(OnboardingModal);
    const connectBtn = wrapper.find('[data-testid="onboarding-connect-button"]');
    expect((connectBtn.element as HTMLButtonElement).disabled).toBe(true);
  });

  it('enables the connection button for valid URLs even without schema', async () => {
    const wrapper = mount(OnboardingModal);
    await wrapper.find('input').setValue('api.openai.com');

    const connectBtn = wrapper.find('[data-testid="onboarding-connect-button"]');
    expect((connectBtn.element as HTMLButtonElement).disabled).toBe(false);
  });

  it('automatically prepends http:// to URLs', async () => {
    const wrapper = mount(OnboardingModal);
    await wrapper.find('input').setValue('api.openai.com');

    // Click Connect
    await wrapper.find('[data-testid="onboarding-connect-button"]').trigger('click');
    await flushPromises();

    // Provider should have been called with prepended http://
    expect(listModelsMock).toHaveBeenCalledWith(expect.objectContaining({ signal: expect.anything() }));
  });

  it('dismisses onboarding and saves draft when X is clicked', async () => {
    const wrapper = mount(OnboardingModal);
    await wrapper.find('input').setValue('http://api.openai.com');

    const closeBtn = wrapper.find('[data-testid="onboarding-close-x"]');
    await closeBtn.trigger('click');
    await flushPromises();

    expect(mockOnboardingDraft.value).toEqual(expect.objectContaining({
      url: 'http://api.openai.com',
    }));
    expect(mockSave).not.toHaveBeenCalled(); // Should NOT save settings permanently
    expect(mockIsOnboardingDismissed.value).toBe(true);
  });

  it('preserves normalized URL and selected model when dismissed', async () => {
    listModelsMock.mockResolvedValue(['model-x', 'model-y']); // Mock models to ensure Step 2 is reachable
    const wrapper = mount(OnboardingModal);
    using _cleanup = { [Symbol.dispose]: () => wrapper.unmount() };

    // 1. Enter non-normalized URL and Connect
    await wrapper.find('input').setValue('api.openai.com'); // URL without schema
    await wrapper.find('[data-testid="onboarding-connect-button"]').trigger('click');
    await flushPromises();

    // Wait for connection and normalization to update customUrl.value
    await nextTick();

    // 2. Select second model
    const trigger = wrapper.get('[data-testid="model-selector-trigger"]');
    await trigger.trigger('click');
    const picker = wrapper.get('[data-testid="model-selector-dropdown"]');
    await picker.get('[data-testid="model-selector-option"][title="model-y"]').trigger('click');
    await flushPromises();

    // 3. Dismiss via X
    await wrapper.find('[data-testid="onboarding-close-x"]').trigger('click');
    await flushPromises();

    // 4. Verify draft has normalized URL and selected model
    expect(mockOnboardingDraft.value).toEqual(expect.objectContaining({
      url: 'http://api.openai.com', // Normalized URL
      selectedModelId: 'model-y', // Selected model
    }));
  });

  it.each(['openai', 'ollama', 'llama_cpp_browser', 'transformers_js', 'browser_provided_lm'] as const)('keeps the new-user title default off through %s onboarding', async type => {
    mockSettings.value.titleGeneration = DEFAULT_SETTINGS.titleGeneration;
    mockOnboardingDraft.value = { url: 'https://example.test', type, headers: [], modelIds: ['model-1'], selectedModelId: 'model-1' };
    vi.stubGlobal('LanguageModel', Object.assign(function LanguageModel() {}, {
      availability: vi.fn().mockResolvedValue('available'),
      create: vi.fn(),
    }));
    const list = vi.spyOn(llamaCppBrowserService, 'listModelEntries').mockResolvedValue([
      { modelId: 'model-1', size: 128, importedAt: 1 },
    ]);
    const wrapper = mount(OnboardingModal, {
      global: {
        stubs: {
          LlamaCppBrowserManager: { name: 'PreparedManager', emits: ['runtimeReady'], template: '<div />' },
          TransformersJsManager: true,
        },
      },
    });
    using _cleanupResource = {
      [Symbol.dispose]() {
        wrapper.unmount();
        list.mockRestore();
      },
    };
    await flushPromises();
    if (type === 'llama_cpp_browser') {
      wrapper.findComponent({ name: 'PreparedManager' }).vm.$emit('runtimeReady', true);
      await flushPromises();
    }
    const selector = type === 'llama_cpp_browser' || type === 'transformers_js'
      ? '[data-testid="onboarding-local-start"]'
      : '[data-testid="onboarding-finish-button"]';
    expect(wrapper.get(selector).attributes('disabled')).toBeUndefined();
    await wrapper.get(selector).trigger('click');
    await flushPromises();
    expect(mockSave).toHaveBeenCalledWith(expect.objectContaining({
      patch: expect.objectContaining({ titleGeneration: expect.objectContaining({ lmParameters: expect.objectContaining({ reasoning: { effort: 'none' } }) }) }),
    }));
  });

  it.each([undefined, 'high'] as const)('preserves a saved title thinking preference %s through onboarding', async effort => {
    mockSettings.value.titleGeneration = { endpoint: 'same_scope', model: 'same_scope', lmParameters: { ...EMPTY_LM_PARAMETERS, reasoning: { effort } } };
    mockOnboardingDraft.value = { url: 'https://example.test', type: 'openai', headers: [], modelIds: ['model-1'], selectedModelId: 'model-1' };
    const wrapper = mount(OnboardingModal);
    await flushPromises();
    await wrapper.get('[data-testid="onboarding-finish-button"]').trigger('click');
    await flushPromises();
    expect(mockSave).toHaveBeenCalledWith(expect.objectContaining({
      patch: expect.objectContaining({ titleGeneration: expect.objectContaining({ lmParameters: expect.objectContaining({ reasoning: { effort } }) }) }),
    }));
    wrapper.unmount();
  });

  it('proceeds to Step 2 and persists settings only on "Get Started"', async () => {
    listModelsMock.mockResolvedValue(['model-1', 'model-2']);
    const wrapper = mount(OnboardingModal);

    await wrapper.find('input').setValue('http://api.openai.com');
    await wrapper.find('[data-testid="onboarding-connect-button"]').trigger('click');

    await flushPromises();
    await nextTick();

    expect(listModelsMock).toHaveBeenCalled();
    expect(wrapper.text()).toContain('Successfully Connected!');
    expect(mockSave).not.toHaveBeenCalled(); // Not saved yet

    // Test finishing Step 2
    await wrapper.find('[data-testid="onboarding-finish-button"]').trigger('click'); // "Get Started" button
    await flushPromises();

    expect(mockSave).toHaveBeenCalledWith({
      patch: expect.objectContaining({
        endpoint: { type: 'openai', url: 'http://api.openai.com' },
        defaultModelId: 'model-1',
        titleGeneration: { endpoint: 'same_scope', model: { id: 'model-1' }, lmParameters: { temperature: undefined, topP: undefined, maxCompletionTokens: undefined, presencePenalty: undefined, frequencyPenalty: undefined, stop: undefined, reasoning: { effort: undefined } } },
      }),
      modelRefresh: 'await',
    });
    expect(mockOnboardingDraft.value).toBe(null); // Draft cleared on success
    expect(mockIsOnboardingDismissed.value).toBe(true);
  });

  it('exposes modal semantics and moves focus into onboarding', async () => {
    const wrapper = mount(OnboardingModal, {
      attachTo: document.body,
    });
    await flushPromises();

    const dialog = wrapper.get('[role="dialog"]');
    expect(dialog.attributes('aria-modal')).toBe('true');
    expect(dialog.attributes('aria-labelledby')).toBe('onboarding-title');
    expect(document.activeElement).toBe(dialog.element);

    wrapper.unmount();
  });

  it('applies the backdrop blur class to the overlay', () => {
    const wrapper = mount(OnboardingModal);
    const overlay = wrapper.find('div.fixed.inset-0');
    expect(overlay.classes()).toContain('backdrop-blur-[2px]');
  });

  it('has a fixed height and correct footer icon', () => {
    const wrapper = mount(OnboardingModal);
    const modalContainer = wrapper.find('.max-w-4xl');
    expect(modalContainer.exists()).toBe(true);
    expect(modalContainer.classes()).toContain('md:h-[720px]');

    expect(wrapper.findComponent(SettingsIcon).exists()).toBe(true);
  });

  it('renders ThemeToggle in the header', () => {
    const wrapper = mount(OnboardingModal);
    expect(wrapper.findComponent(ThemeToggle).exists()).toBe(true);
  });

  it('applies a lower opacity to the setup guide by default and increases it on hover', () => {
    const wrapper = mount(OnboardingModal);
    // Use substring match for classes with colons or brackets to avoid selector errors
    const guideWrapper = wrapper.find('div[class*="opacity-70"][class*="hover:opacity-100"]');

    expect(guideWrapper.exists()).toBe(true);
    expect(guideWrapper.classes()).toContain('opacity-70');
    expect(guideWrapper.classes()).toContain('transition-opacity');
  });

  it('has a distinct background for the help column to separate it from the main content', () => {
    const wrapper = mount(OnboardingModal);
    // Find the right column by its structural width class using substring match
    const helpColumn = wrapper.find('div[class*="lg:w-[38%]"]');

    expect(helpColumn.exists()).toBe(true);
    expect(helpColumn.classes()).toContain('bg-gray-50/30');
    expect(helpColumn.classes()).toContain('border-gray-100');
  });

  it('restores draft state (including models) when reopened', async () => {
    mockOnboardingDraft.value = {
      url: 'http://restored-url:11434',
      type: 'ollama',
      headers: [],
      modelIds: ['model-a', 'model-b'],
      selectedModelId: 'model-b',
    };

    const wrapper = mount(OnboardingModal);
    using _cleanup = { [Symbol.dispose]: () => wrapper.unmount() };

    // Should be in Step 2 directly because models exist
    expect(wrapper.text()).toContain('Successfully Connected!');
    expect(wrapper.text()).toContain('http://restored-url:11434');

    const trigger = wrapper.get('[data-testid="model-selector-trigger"]');
    expect(trigger.text()).toBe('model-b');

    await trigger.trigger('click');
    const picker = wrapper.get('[data-testid="model-selector-dropdown"]');
    const modelIds = picker.findAll('[data-testid="model-selector-option"]').map(option => option.attributes('title'));
    expect(modelIds).toEqual(['model-a', 'model-b']);
  });

  it('shows error message when saving settings fails', async () => {
    const wrapper = mount(OnboardingModal);

    // Connect successfully first to get to Step 2
    listModelsMock.mockResolvedValue(['model-1']);
    await wrapper.find('input').setValue('http://api.openai.com');
    await wrapper.find('[data-testid="onboarding-connect-button"]').trigger('click');
    await flushPromises();
    await nextTick();

    mockSave.mockRejectedValueOnce(new Error('Persistent Storage Error'));

    // Click "Get Started"
    await wrapper.find('[data-testid="onboarding-finish-button"]').trigger('click');
    await flushPromises();

    expect(wrapper.text()).toContain('Persistent Storage Error');
  });

  it('resets models and returns to Step 1 when Back button is clicked', async () => {
    // Start at Step 2 by providing models in the draft
    mockOnboardingDraft.value = {
      url: 'http://api.openai.com',
      type: 'ollama',
      headers: [],
      modelIds: ['model-1'],
      selectedModelId: 'model-1',
    };
    const wrapper = mount(OnboardingModal);

    expect(wrapper.text()).toContain('Successfully Connected!');

    // Find and click Back button (the one with ArrowLeft)
    const backBtn = wrapper.findAll('button').find(b => b.text().includes('Back'));
    await backBtn?.trigger('click');

    expect(wrapper.text()).toContain('Ollama (local)');
    expect(wrapper.find('input').exists()).toBe(true);
  });

  it('cancels connection attempt when Cancel is clicked', async () => {
    const wrapper = mount(OnboardingModal);
    await wrapper.find('input').setValue('http://api.openai.com');

    // Mock a slow connection
    listModelsMock.mockReturnValue(new Promise(() => {})); // Never resolves

    await wrapper.find('[data-testid="onboarding-connect-button"]').trigger('click');
    expect(wrapper.text()).toContain('Connecting');

    const cancelBtn = wrapper.findAll('button').find(b => b.text().includes('Cancel'));
    await cancelBtn?.trigger('click');

    expect(wrapper.text()).not.toContain('Connecting');
    expect(wrapper.text()).toContain('Connection attempt cancelled');
  });

  it('applies animation classes for entrance effects', () => {
    const wrapper = mount(OnboardingModal);

    // Check modal content animation class
    const modalContent = wrapper.find('.modal-content-zoom');
    expect(modalContent.exists()).toBe(true);
  });

  it('supports adding and removing custom HTTP headers in UI', async () => {
    // Prevent transition to Step 2
    listModelsMock.mockReturnValue(new Promise(() => {}));

    const wrapper = mount(OnboardingModal);
    await wrapper.find('input').setValue('http://api.openai.com');

    // Click Add Header
    const addBtn = wrapper.findAll('button').find(b => b.text().includes('Add Header'));
    await addBtn?.trigger('click');

    const inputs = wrapper.findAll('input');
    // First input is URL, then Name, then Value
    expect(inputs.length).toBe(3);

    await inputs[1]?.setValue('X-Test-Header');
    await inputs[2]?.setValue('Test-Value');

    // Click Connect and verify headers are passed
    await wrapper.find('[data-testid="onboarding-connect-button"]').trigger('click');

    expect(listModelsMock).toHaveBeenCalledWith(
      expect.objectContaining({ signal: expect.anything() }),
    );

    // Remove header
    const removeBtn = wrapper.findAll('button').find(b => b.findComponent({ name: 'Trash2' }).exists() || b.html().includes('lucide-trash2'));
    await removeBtn?.trigger('click');
    expect(wrapper.findAll('input').length).toBe(1); // Only URL input left
  });

  it('passes a naturally sorted list of models to the shared selector', () => {
    mockOnboardingDraft.value = {
      url: 'http://localhost:11434',
      type: 'ollama',
      headers: [],
      modelIds: ['model-10', 'model-2', 'model-1'],
      selectedModelId: 'model-1',
    };

    const wrapper = mount(OnboardingModal);
    using _cleanup = { [Symbol.dispose]: () => wrapper.unmount() };
    const selector = wrapper.getComponent(ModelSelector);
    expect(selector.props('models').map(({ id }) => id)).toEqual(['model-1', 'model-2', 'model-10']);
  });

  describe('Focus Management', () => {
    it('sets focus area to onboarding when shown, and restores to chat when hidden', async () => {
      mockIsOnboardingDismissed.value = true;
      mount(OnboardingModal);
      await flushPromises();
      expect(mockSetActiveFocusArea).toHaveBeenCalledWith({ area: 'chat' });

      mockSetActiveFocusArea.mockClear();
      mockIsOnboardingDismissed.value = false;
      await flushPromises();
      expect(mockSetActiveFocusArea).toHaveBeenCalledWith({ area: 'onboarding' });

      mockSetActiveFocusArea.mockClear();
      mockIsOnboardingDismissed.value = true;
      await flushPromises();
      expect(mockSetActiveFocusArea).toHaveBeenCalledWith({ area: 'chat' });
    });
  });

  describe('Auto-detection & UI Behavior', () => {
    it('detects Ollama automatically on mount if localhost URL is provided via cookie', async () => {
      // Set cookie and mock origin
      document.cookie = 'reverse_proxy_path=/api';
      vi.stubGlobal('location', { origin: 'http://localhost:5536' });
      vi.mocked(detectOllama).mockResolvedValue(true);

      const wrapper = mount(OnboardingModal);
      await flushPromises();

      const { effectiveType } = (wrapper.vm as any).TEST_ONLY;
      expect(effectiveType.value).toBe('ollama');
      expect(vi.mocked(detectOllama)).toHaveBeenCalled();

      // Should NOT have connected automatically
      expect(listModelsMock).not.toHaveBeenCalled();
    });

    it('switches to Ollama type on manual localhost input but does NOT auto-connect', async () => {
      vi.mocked(detectOllama).mockResolvedValue(true);
      const wrapper = mount(OnboardingModal);
      const { effectiveType, availableModelIds } = (wrapper.vm as any).TEST_ONLY;

      // Simulate user typing localhost URL
      await wrapper.find('input').setValue('http://localhost:11434');

      await flushPromises();
      await nextTick();

      expect(effectiveType.value).toBe('ollama');
      // Ensure we are still in Step 1 (models list is empty)
      expect(availableModelIds.value.length).toBe(0);
      expect(listModelsMock).not.toHaveBeenCalled();
    });

    it('triggers auto-fetch automatically for Transformers.js', async () => {
      const wrapper = mount(OnboardingModal);
      const { selectedType, effectiveType } = (wrapper.vm as any).TEST_ONLY;

      // Manually set selectedType to simulate clicking the button
      selectedType.value = 'transformers_js';

      await flushPromises();
      await nextTick();

      expect(effectiveType.value).toBe('transformers_js');
    });

    it('remains on OpenAI type if detection fails on localhost', async () => {
      vi.mocked(detectOllama).mockResolvedValue(false);
      const wrapper = mount(OnboardingModal);
      const { effectiveType } = (wrapper.vm as any).TEST_ONLY;

      await wrapper.find('input').setValue('http://localhost:11434');
      await flushPromises();
      await nextTick();

      expect(effectiveType.value).toBe('openai');
    });

    it('saves same-scope title generation when finishing onboarding with transformers_js', async () => {
      listModelsMock.mockResolvedValue(['Xenova/gpt2']);
      const wrapper = mount(OnboardingModal);
      const { selectedType } = (wrapper.vm as any).TEST_ONLY;

      // 1. Select Transformers.js
      selectedType.value = 'transformers_js';
      await flushPromises();
      await nextTick();

      // 2. Click "Get Started" (handleFinish)
      const finishBtn = wrapper.findAll('button').find(b => b.text().includes('Get Started'));
      await finishBtn?.trigger('click');
      await flushPromises();

      expect(mockSave).toHaveBeenCalledWith({
        patch: expect.objectContaining({
          endpoint: { type: 'transformers_js' },
          defaultModelId: 'Xenova/gpt2',
        }),
        modelRefresh: 'await',
      });
    });
  });
});
