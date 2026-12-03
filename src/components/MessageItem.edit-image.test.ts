import { toChatId } from '@/01-models/ids';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { ensureAllStringsForTest } from '@/strings/utils.test-support';
import { mount as baseMount, flushPromises } from '@vue/test-utils';
import { nextTick } from 'vue';
import MessageItem from './MessageItem.vue';
import type { MessageEditSubmission } from '@/composables/chat/chat-scoped/chat-history-flow';
import { getMessageText } from '@/01-models/message-text';
import { createImageRequestMarker, TEST_ONLY as IMAGE_GENERATION_TEST_ONLY } from '@/utils/image-generation';

beforeEach(async () => {
  await ensureAllStringsForTest({ locale: 'en' });
});

const mount: any = (component: unknown, options?: Record<string, unknown>) => {
  if (component === MessageItem) {
    const normalizedOptions = options ?? {};
    const props = (normalizedOptions.props as Record<string, unknown> | undefined) ?? {};

    return baseMount(component, {
      ...normalizedOptions,
      props: {
        chatId: toChatId({ raw: 'chat-1' }),
        beginEdit: () => undefined,
        onEditDraft: ({ complete }: MessageEditSubmission) => complete({ outcome: 'saved' }),
        ...props,
      },
    });
  }

  return baseMount(component, options);
};

// Mock storage service
vi.mock('../storage/service', async () => ({
  storageService: (await import('@/storage/service/binary-object-reads.test-support')).withBinaryObjectReads({
    storage: {
      subscribeLocalModelPromotions: vi.fn(() => () => {}),
      getFile: vi.fn(),
      getBinaryObject: vi.fn(),
      subscribeToChanges: vi.fn(),
      loadSettings: vi.fn().mockResolvedValue({}),
      saveSettings: vi.fn(),
    },
  }),
}));

// Mock speech service
vi.mock('../features/speech/logic/web-speech', () => ({
  webSpeechService: {
    state: { status: 'inactive' },
    isSupported: vi.fn().mockReturnValue(true),
    speak: vi.fn(),
    pause: vi.fn(),
    resume: vi.fn(),
    stop: vi.fn(),
  },
}));

describe('MessageItem Edit Image Generation', () => {
  const createMessage = (content: string, role: 'user' | 'assistant' = 'user') => ({
    id: 'msg-123',
    role,
    replies: { items: [] },
    parts: [...(content !== undefined ? [{ type: 'text' as const, text: content, completeness: 'complete' as const }] : [])],
    createdAt: Date.now(),
    modelId: undefined,
    lmParameters: undefined,
    interruption: undefined,
  });

  const stubs = {
    ImageGenerationSettings: {
      name: 'ImageGenerationSettings',
      template: '<div data-testid="mock-image-settings"></div>',
      props: ['canGenerateImage', 'isProcessing', 'isImageMode', 'selectedWidth', 'selectedHeight', 'selectedCount', 'selectedPersistAs', 'availableImageModelIds', 'selectedImageModelId', 'showHeader'],
    },
  };

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('populates image generation parameters when editing an image request', async () => {
    const params = {
      width: 1024,
      height: 1024,
      model: 'x/z-image-turbo:v1',
      count: 3,
      persistAs: 'webp' as const,
    };
    const marker = createImageRequestMarker(params);
    const content = 'A majestic mountain range';
    const message = createMessage(`${marker}\n${content}`);

    const wrapper = mount(MessageItem, {
      props: {
        endpoint: undefined,
        message,
        canGenerateImage: true,
        availableImageModelIds: ['x/z-image-turbo:v1', 'x/other-model:v1'],
      },
      global: { stubs },
    });

    // Enter edit mode
    await wrapper.find('[data-testid="edit-message-button"]').trigger('click');
    await nextTick();
    await flushPromises();

    expect(wrapper.find('[data-testid="edit-mode"]').exists()).toBe(true);

    const settings = wrapper.findComponent({ name: 'ImageGenerationSettings' });
    expect(settings.exists()).toBe(true);
    expect(settings.props('isImageMode')).toBe(true);
    expect(settings.props('selectedWidth')).toBe(1024);
    expect(settings.props('selectedCount')).toBe(3);
    expect(settings.props('selectedPersistAs')).toBe('webp');
    expect(settings.props('selectedImageModelId')).toBe('x/z-image-turbo:v1');

    // Panel should be embedded in the edit mode container
    expect(wrapper.find('[data-testid="embedded-experimental-tools"]').exists()).toBe(true);

    // Textarea should contain only the prompt, without markers
    const textarea = wrapper.find('textarea');
    expect(textarea.element.value).toBe(content);
  });

  it('emits edit event with updated marker when parameters are changed', async () => {
    const originalParams = { width: 512, height: 512, count: 1, persistAs: 'original' as const };
    const marker = createImageRequestMarker(originalParams);
    const content = 'A cute cat';
    const message = createMessage(`${marker}\n${content}`);

    const wrapper = mount(MessageItem, {
      props: {
        endpoint: undefined,
        message,
        canGenerateImage: true,
        availableImageModelIds: ['x/z-image-turbo:v1'],
      },
      global: { stubs },
    });

    await wrapper.find('[data-testid="edit-message-button"]').trigger('click');
    await nextTick();
    await flushPromises();

    const settings = wrapper.findComponent({ name: 'ImageGenerationSettings' });

    // Simulate changing resolution and count via emits
    await settings.vm.$emit('update:resolution', 256, 256);
    await settings.vm.$emit('update:count', 4);
    await settings.vm.$emit('update:persist-as', 'png');

    // Save changes
    await wrapper.find('[data-testid="save-edit"]').trigger('click');

    const emitted = wrapper.emitted('edit-draft');
    expect(emitted).toBeTruthy();
    const [request] = emitted![0] as [MessageEditSubmission];
    const newContent = getMessageText({ message: request.message });

    expect(request.message.id).toBe(message.id);
    expect(newContent).toContain(IMAGE_GENERATION_TEST_ONLY.SENTINEL_IMAGE_REQUEST_PREFIX);
    expect(newContent).toContain('"width":256');
    expect(newContent).toContain('"count":4');
    expect(newContent).toContain('"persistAs":"png"');
    expect(newContent).toContain('A cute cat');
  });

  it('can convert a regular message to an image request', async () => {
    const content = 'Convert me to an image';
    const message = createMessage(content);

    const wrapper = mount(MessageItem, {
      props: {
        endpoint: undefined,
        message,
        canGenerateImage: true,
        availableImageModelIds: ['x/z-image-turbo:v1'],
      },
      global: { stubs },
    });

    await wrapper.find('[data-testid="edit-message-button"]').trigger('click');
    await nextTick();

    const toggleButton = wrapper.find('[data-testid="toggle-edit-image-mode"]');

    // Show image settings panel
    await toggleButton.trigger('click');
    await nextTick();
    await flushPromises();

    const settings = wrapper.findComponent({ name: 'ImageGenerationSettings' });
    expect(settings.exists()).toBe(true);

    // Enable image mode via the settings component
    await settings.vm.$emit('toggle-image-mode');
    await nextTick();

    await wrapper.find('[data-testid="save-edit"]').trigger('click');

    const emitted = wrapper.emitted('edit-draft');
    const [request] = emitted![0] as [MessageEditSubmission];
    const newContent = getMessageText({ message: request.message });
    expect(newContent).toContain(IMAGE_GENERATION_TEST_ONLY.SENTINEL_IMAGE_REQUEST_PREFIX);
    expect(newContent).toContain('Convert me to an image');
  });

  it('can convert an image request back to a regular message', async () => {
    const marker = createImageRequestMarker({ width: 512, height: 512, persistAs: 'original' });
    const content = 'I want to be text only';
    const message = createMessage(`${marker}\n${content}`);

    const wrapper = mount(MessageItem, {
      props: {
        endpoint: undefined,
        message,
        canGenerateImage: true,
        availableImageModelIds: ['x/z-image-turbo:v1'],
      },
      global: { stubs },
    });

    await wrapper.find('[data-testid="edit-message-button"]').trigger('click');
    await nextTick();
    await flushPromises();

    const settings = wrapper.findComponent({ name: 'ImageGenerationSettings' });
    expect(settings.exists()).toBe(true);

    // Disable image mode via the settings component
    await settings.vm.$emit('toggle-image-mode');
    await nextTick();

    await wrapper.find('[data-testid="save-edit"]').trigger('click');

    const emitted = wrapper.emitted('edit-draft');
    const [request] = emitted![0] as [MessageEditSubmission];
    const newContent = getMessageText({ message: request.message });
    expect(newContent).not.toContain(IMAGE_GENERATION_TEST_ONLY.SENTINEL_IMAGE_REQUEST_PREFIX);
    expect(newContent).toBe('I want to be text only');
  });

  it('toggles the embedded experimental tools panel when the tool button is clicked', async () => {
    const message = createMessage('Some text');
    const wrapper = mount(MessageItem, {
      props: { endpoint: undefined, message, canGenerateImage: true },
      global: { stubs },
    });

    await wrapper.find('[data-testid="edit-message-button"]').trigger('click');
    await nextTick();

    const toggleButton = wrapper.find('[data-testid="toggle-edit-image-mode"]');

    // Initially hidden
    expect(wrapper.find('[data-testid="embedded-experimental-tools"]').exists()).toBe(false);

    // Toggle ON
    await toggleButton.trigger('click');
    await nextTick();
    await flushPromises();
    expect(wrapper.find('[data-testid="embedded-experimental-tools"]').exists()).toBe(true);

    // Toggle OFF
    await toggleButton.trigger('click');
    await nextTick();
    await flushPromises();
    expect(wrapper.find('[data-testid="embedded-experimental-tools"]').exists()).toBe(false);
  });

  it('shows only the toggle button when tools are opened, then settings when toggle is clicked', async () => {
    const message = createMessage('Regular text');
    const wrapper = mount(MessageItem, {
      props: { endpoint: undefined, message, canGenerateImage: true },
      global: {
        stubs: {
          ImageGenerationSettings: {
            name: 'ImageGenerationSettings',
            template: `
              <div data-testid="mock-image-settings">
                <button v-if="!isImageMode" @click="$emit('toggle-image-mode')" data-testid="mock-create-image-btn">Create Image</button>
                <div v-else data-testid="mock-full-settings">Full Settings</div>
              </div>
            `,
            props: ['isImageMode'],
          },
        },
      },
    });

    await wrapper.find('[data-testid="edit-message-button"]').trigger('click');
    await nextTick();

    // Open tools
    await wrapper.find('[data-testid="toggle-edit-image-mode"]').trigger('click');
    await nextTick();

    expect(wrapper.find('[data-testid="embedded-experimental-tools"]').exists()).toBe(true);
    expect(wrapper.find('[data-testid="mock-create-image-btn"]').exists()).toBe(true);
    expect(wrapper.find('[data-testid="mock-full-settings"]').exists()).toBe(false);

    // Click "Create Image" inside the settings
    const createBtn = wrapper.find('[data-testid="mock-create-image-btn"]');
    await createBtn.trigger('click');
    await nextTick();

    expect(wrapper.find('[data-testid="mock-full-settings"]').exists()).toBe(true);
  });

  it('maintains intentional leading whitespace for regular messages', async () => {
    const content = '    Indent is important';
    const message = createMessage(content);

    const wrapper = mount(MessageItem, {
      props: { endpoint: undefined, message, canGenerateImage: false },
    });

    await wrapper.find('[data-testid="edit-message-button"]').trigger('click');
    await nextTick();

    const textarea = wrapper.find('textarea');
    expect(textarea.element.value).toBe(content);

    await wrapper.find('[data-testid="save-edit"]').trigger('click');
    const [request] = wrapper.emitted('edit-draft')![0] as [MessageEditSubmission];
    const newContent = getMessageText({ message: request.message });
    expect(newContent).toBe(content); // Should not be trimStart'ed
  });
});
