import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { DOMWrapper, mount, flushPromises, VueWrapper } from '@vue/test-utils';
import ChatToolsMenu from './ChatToolsMenu.vue';
import { ref, nextTick } from 'vue';
import { ensureAllStringsForTest } from '@/strings/utils.test-support';

const mockWindowSize = {
  width: ref(1024),
  height: ref(768),
};

vi.mock('@vueuse/core', async (importOriginal) => {
  const actual = await importOriginal<typeof import('@vueuse/core')>();
  return {
    ...actual,
    useWindowSize: vi.fn(() => mockWindowSize),
  };
});

beforeEach(async () => {
  await ensureAllStringsForTest({ locale: 'en' });
});

describe('ChatToolsMenu', () => {
  const defaultProps = {
    canGenerateImage: true,
    isProcessing: false,
    isImageMode: false,
    selectedWidth: 512,
    selectedHeight: 512,
    selectedCount: 1,
    selectedSteps: undefined,
    selectedSeed: undefined,
    selectedPersistAs: 'original' as const,
    availableImageModelIds: ['model-1', 'model-2'],
    selectedImageModelId: 'model-1',
  };

  let wrapper: VueWrapper<any>;

  beforeEach(() => {
    vi.clearAllMocks();
    mockWindowSize.width.value = 1024;
    mockWindowSize.height.value = 768;
    document.body.innerHTML = '';
  });

  afterEach(() => {
    if (wrapper) {
      wrapper.unmount();
    }
    document.body.innerHTML = '';
  });

  it('renders the tools button', () => {
    wrapper = mount(ChatToolsMenu, { props: defaultProps });
    expect(wrapper.find('[data-testid="chat-tools-button"]').exists()).toBe(true);
  });

  it('toggles menu on click', async () => {
    wrapper = mount(ChatToolsMenu, {
      props: defaultProps,
      attachTo: document.body,
    });
    const button = wrapper.find('[data-testid="chat-tools-button"]');

    await button.trigger('click');
    await flushPromises();
    await vi.dynamicImportSettled();

    expect(document.body.textContent).toContain('Options/Tools');
    expect(document.body.querySelector('[data-testid="chat-tools-backdrop"]')).toBeTruthy();

    await button.trigger('click');
    await flushPromises();
    expect(document.body.querySelector('[data-testid="chat-tools-dropdown"]')).toBeFalsy();
  });

  it('closes when the backdrop is clicked', async () => {
    wrapper = mount(ChatToolsMenu, {
      props: defaultProps,
      attachTo: document.body,
    });
    await wrapper.find('[data-testid="chat-tools-button"]').trigger('click');
    await flushPromises();
    await vi.dynamicImportSettled();

    const backdrop = document.body.querySelector('[data-testid="chat-tools-backdrop"]') as HTMLElement;
    backdrop.click();
    await flushPromises();

    expect(document.body.querySelector('[data-testid="chat-tools-dropdown"]')).toBeFalsy();
  });

  it('closes when the close button is clicked', async () => {
    wrapper = mount(ChatToolsMenu, {
      props: defaultProps,
      attachTo: document.body,
    });
    await wrapper.find('[data-testid="chat-tools-button"]').trigger('click');
    await flushPromises();
    await vi.dynamicImportSettled();

    const closeButton = document.body.querySelector('[data-testid="chat-tools-footer-close"]') as HTMLElement;
    closeButton.click();

    // Wait for Vue to process the state change
    await nextTick();
    // Wait for Transition to finish
    await flushPromises();

    expect(document.body.querySelector('[data-testid="chat-tools-dropdown"]')).toBeFalsy();
  });

  it('emits toggle-image-mode when clicking the image mode button', async () => {
    wrapper = mount(ChatToolsMenu, {
      props: defaultProps,
      attachTo: document.body,
    });
    await wrapper.find('[data-testid="chat-tools-button"]').trigger('click');
    await flushPromises();
    await vi.dynamicImportSettled();

    const toggleButton = document.body.querySelector('[data-testid="toggle-image-mode-button"]') as HTMLElement;
    toggleButton.click();

    expect(wrapper.emitted('toggle-image-mode')).toBeTruthy();
  });

  it('does not pass extraneous class attributes to image generation settings', async () => {
    using warnSpy = vi.spyOn(console, 'warn').mockImplementation(() => undefined);

    wrapper = mount(ChatToolsMenu, {
      props: { ...defaultProps, isImageMode: true },
      attachTo: document.body,
    });
    await wrapper.find('[data-testid="chat-tools-button"]').trigger('click');
    await flushPromises();
    await vi.dynamicImportSettled();

    const extraneousAttributeWarnings = warnSpy.mock.calls.filter((call) =>
      call.some((value) => String(value).includes('Extraneous non-props attributes')),
    );
    expect(extraneousAttributeWarnings).toHaveLength(0);
  });

  it('shows resolution, count and model selectors when image mode is on', async () => {
    wrapper = mount(ChatToolsMenu, {
      props: { ...defaultProps, isImageMode: true },
      attachTo: document.body,
    });
    await wrapper.find('[data-testid="chat-tools-button"]').trigger('click');
    await flushPromises();
    await vi.dynamicImportSettled();

    expect(document.body.textContent).toContain('Image Model');
    expect(document.body.textContent).toContain('Resolution');
    expect(document.body.textContent).toContain('Number of Images');
    expect(document.body.textContent).toContain('Save Format');

    const resButtons = Array.from(document.body.querySelectorAll('button')).filter(b => b.classList.contains('font-mono') && b.textContent?.includes('x'));
    expect(resButtons.length).toBe(6);

    const countButtons = Array.from(document.body.querySelectorAll('button')).filter(b => /^(1|5|10|50)$/.test(b.textContent || ''));
    expect(countButtons.length).toBe(4); // 1, 5, 10, 50

    const formatButtons = Array.from(document.body.querySelectorAll('button')).filter(b => ['Original', 'WebP', 'JPEG', 'PNG'].includes(b.textContent || ''));
    expect(formatButtons.length).toBe(4);
  });

  it('selects an Ollama image model without closing the tools menu', async () => {
    const selectedImageModelId = 'x/z-image-turbo:latest';
    const otherImageModel = 'x/flux2-klein:latest';
    wrapper = mount(ChatToolsMenu, {
      props: { ...defaultProps, isImageMode: true, selectedImageModelId, availableImageModelIds: [selectedImageModelId, otherImageModel] },
      attachTo: document.body,
    });
    const toolsButton = wrapper.get('[data-testid="chat-tools-button"]');
    await toolsButton.trigger('click');
    await flushPromises();
    await vi.dynamicImportSettled();

    const page = new DOMWrapper(document.body);
    const menu = page.get('[data-testid="chat-tools-dropdown"]');
    const trigger = menu.get('[data-testid="model-selector-trigger"]');
    expect(trigger.attributes('title')).toBe(selectedImageModelId);
    const metadata = trigger.get('[data-testid="model-selector-trigger-metadata"]');
    expect(metadata.element.previousElementSibling?.textContent).toBe('z-image-turbo:latest');
    expect(metadata.text()).toBe('x');

    await trigger.trigger('click');
    const picker = menu.get('[data-testid="model-selector-dropdown"]');
    const option = picker.get(`[data-testid="model-selector-option"][title="${otherImageModel}"]`);
    await option.trigger('mousedown');
    await option.trigger('click');

    expect(wrapper.emitted('update:model')).toEqual([[otherImageModel]]);
    expect(toolsButton.attributes('aria-expanded')).toBe('true');
    expect(menu.find('[data-testid="model-selector-dropdown"]').exists()).toBe(false);
  });

  it('emits update:resolution when a resolution is selected', async () => {
    wrapper = mount(ChatToolsMenu, {
      props: { ...defaultProps, isImageMode: true },
      attachTo: document.body,
    });
    await wrapper.find('[data-testid="chat-tools-button"]').trigger('click');
    await flushPromises();
    await vi.dynamicImportSettled();

    const res256 = Array.from(document.body.querySelectorAll('button')).find(b => b.textContent?.includes('256x256'));
    res256?.click();

    expect(wrapper.emitted('update:resolution')).toEqual([[256, 256]]);
  });

  it('emits update:resolution when a custom resolution is entered', async () => {
    wrapper = mount(ChatToolsMenu, {
      props: { ...defaultProps, isImageMode: true },
      attachTo: document.body,
    });
    await wrapper.find('[data-testid="chat-tools-button"]').trigger('click');
    await flushPromises();
    await vi.dynamicImportSettled();

    const widthInput = document.body.querySelector('input[placeholder="Width"]') as HTMLInputElement;
    const heightInput = document.body.querySelector('input[placeholder="Height"]') as HTMLInputElement;

    widthInput.value = '800';
    widthInput.dispatchEvent(new Event('input'));
    expect(wrapper.emitted('update:resolution')).toContainEqual([800, 512]);

    await wrapper.setProps({ selectedWidth: 800 });

    heightInput.value = '600';
    heightInput.dispatchEvent(new Event('input'));
    expect(wrapper.emitted('update:resolution')).toContainEqual([800, 600]);
  });

  it('emits update:count when a count is selected', async () => {
    wrapper = mount(ChatToolsMenu, {
      props: { ...defaultProps, isImageMode: true },
      attachTo: document.body,
    });
    await wrapper.find('[data-testid="chat-tools-button"]').trigger('click');
    await flushPromises();
    await vi.dynamicImportSettled();

    const count5 = Array.from(document.body.querySelectorAll('button')).find(b => b.textContent === '5');
    count5?.click();

    expect(wrapper.emitted('update:count')).toEqual([[5]]);
  });

  it('emits update:count when a custom count is entered', async () => {
    wrapper = mount(ChatToolsMenu, {
      props: { ...defaultProps, isImageMode: true },
      attachTo: document.body,
    });
    await wrapper.find('[data-testid="chat-tools-button"]').trigger('click');
    await flushPromises();
    await vi.dynamicImportSettled();

    const input = document.body.querySelector('input[placeholder="Qty"]') as HTMLInputElement;
    input.value = '10';
    input.dispatchEvent(new Event('input'));

    expect(wrapper.emitted('update:count')).toEqual([[10]]);
  });

  it('emits update:persist-as when a format is selected', async () => {
    wrapper = mount(ChatToolsMenu, {
      props: { ...defaultProps, isImageMode: true },
      attachTo: document.body,
    });
    await wrapper.find('[data-testid="chat-tools-button"]').trigger('click');
    await flushPromises();
    await vi.dynamicImportSettled();

    const webpBtn = Array.from(document.body.querySelectorAll('button')).find(b => b.textContent === 'WebP');
    webpBtn?.click();

    expect(wrapper.emitted('update:persist-as')).toEqual([['webp']]);
  });

  it('emits update:steps when steps are changed in settings', async () => {
    wrapper = mount(ChatToolsMenu, {
      props: { ...defaultProps, isImageMode: true },
      attachTo: document.body,
    });
    await wrapper.find('[data-testid="chat-tools-button"]').trigger('click');
    await flushPromises();
    await vi.dynamicImportSettled();

    const input = document.body.querySelector('input[placeholder*="steps" i]') as HTMLInputElement;
    if (!input) {
      // Find all number inputs and pick the second to last one (usually steps)
      const inputs = Array.from(document.body.querySelectorAll('input[type="number"]'));
      const stepsInput = inputs[inputs.length - 2] as HTMLInputElement;
      stepsInput.value = '25';
      stepsInput.dispatchEvent(new Event('input'));
    } else {
      input.value = '25';
      input.dispatchEvent(new Event('input'));
    }

    expect(wrapper.emitted('update:steps')).toEqual([[25]]);
  });

  it('emits update:seed when seed is changed in settings', async () => {
    wrapper = mount(ChatToolsMenu, {
      props: { ...defaultProps, isImageMode: true },
      attachTo: document.body,
    });
    await wrapper.find('[data-testid="chat-tools-button"]').trigger('click');
    await flushPromises();
    await vi.dynamicImportSettled();

    const inputs = Array.from(document.body.querySelectorAll('input[type="number"]'));
    const seedInput = inputs[inputs.length - 1] as HTMLInputElement;
    seedInput.value = '12345';
    seedInput.dispatchEvent(new Event('input'));

    expect(wrapper.emitted('update:seed')).toEqual([[12345]]);
  });

  it('shows empty state when no tools are available', async () => {
    wrapper = mount(ChatToolsMenu, {
      props: { ...defaultProps, canGenerateImage: false },
      attachTo: document.body,
    });
    await wrapper.find('[data-testid="chat-tools-button"]').trigger('click');
    await flushPromises();
    await vi.dynamicImportSettled();

    expect(document.body.textContent).toContain('No tools available for this provider');
  });

  describe('Tool status integration', () => {
    it('highlights the gear icon while image generation is enabled', async () => {
      wrapper = mount(ChatToolsMenu, {
        props: { ...defaultProps, isImageMode: true },
      });
      const button = wrapper.find('[data-testid="chat-tools-button"]');
      expect(button.classes()).toContain('text-blue-600');
      expect(button.classes()).toContain('ring-2');
    });

    it('keeps image and tool settings available after reasoning moves to model selection', async () => {
      wrapper = mount(ChatToolsMenu, {
        props: defaultProps,
        attachTo: document.body,
      });
      await wrapper.find('[data-testid="chat-tools-button"]').trigger('click');
      await flushPromises();
      await vi.dynamicImportSettled();

      const reasoningSettings = wrapper.findComponent({ name: 'ReasoningSettings' });
      expect(reasoningSettings.exists()).toBe(false);
      expect(wrapper.findComponent({ name: 'ImageGenerationSettings' }).exists()).toBe(true);
      expect(wrapper.findComponent({ name: 'LmToolsSettings' }).exists()).toBe(true);
    });
  });

  describe('Sheet Behavior', () => {
    it('closes on window width resize', async () => {
      wrapper = mount(ChatToolsMenu, {
        props: defaultProps,
        attachTo: document.body,
      });
      await wrapper.find('[data-testid="chat-tools-button"]').trigger('click');
      await flushPromises();

      expect(document.body.querySelector('[data-testid="chat-tools-dropdown"]')).toBeTruthy();

      mockWindowSize.width.value = 800;
      await nextTick();
      await flushPromises();

      expect(document.body.querySelector('[data-testid="chat-tools-dropdown"]')).toBeFalsy();
    });
  });
});
