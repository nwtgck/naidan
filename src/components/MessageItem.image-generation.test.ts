import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { ensureAllStringsForTest } from '@/strings/utils.test-support';
import { mount as baseMount, flushPromises } from '@vue/test-utils';
import { nextTick, ref } from 'vue';
import { useSettings } from '@/composables/useSettings';
import { useImageGeneration } from '@/composables/useImageGeneration';
import { toBinaryObjectId, toChatId } from '@/01-models/ids';

const mount: any = (component: unknown, options?: Record<string, unknown>) => {
  if (component === MessageItem) {
    const normalizedOptions = options ?? {};
    const props = (normalizedOptions.props as Record<string, unknown> | undefined) ?? {};

    return baseMount(component, {
      ...normalizedOptions,
      props: {
        chatId: toChatId({ raw: 'chat-1' }),
        ...props,
      },
    });
  }

  return baseMount(component, options);
};

// --- Mocks must come BEFORE imports that use them ---

// Mock useSettings
vi.mock('../composables/useSettings', () => ({
  useSettings: vi.fn(),
}));

// Mock storage service
vi.mock('../storage/service', async () => ({
  storageService: (await import('@/storage/service/binary-object-reads.test-support')).withBinaryObjectReads({
    storage: {
      subscribeLocalModelPromotions: vi.fn(() => () => {}),
      getFile: vi.fn().mockResolvedValue(new Blob(['data'], { type: 'image/png' })),
      getBinaryObject: vi.fn().mockResolvedValue({
        id: 'default-id',
        name: 'default.png',
        mimeType: 'image/png',
        size: 100,
        createdAt: Date.now(),
      }),
      subscribeToChanges: vi.fn(),
      loadSettings: vi.fn().mockResolvedValue({}),
      saveSettings: vi.fn(),
    },
  }),
}));

// Mock global events
vi.mock('../composables/useGlobalEvents', () => ({
  useGlobalEvents: vi.fn().mockReturnValue({
    addErrorEvent: vi.fn(),
    addInfoEvent: vi.fn(),
    addSuccessEvent: vi.fn(),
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

// --- Now import the component and other things ---

import MessageItem from './MessageItem.vue';
import ImageDownloadButton from './ImageDownloadButton.vue';
import { SENTINEL_IMAGE_PENDING, SENTINEL_IMAGE_PROCESSED, IMAGE_BLOCK_LANG } from '@/utils/image-generation';
import { storageService } from '@/storage/service';

beforeEach(async () => {
  await ensureAllStringsForTest({ locale: 'en' });
});

describe('MessageItem Image Generation', () => {
  const createMessage = (content: string) => ({
    id: '1',
    role: 'assistant' as const,
    replies: { items: [] },
    parts: [...(content !== undefined ? [{ type: 'text' as const, text: content, completeness: 'complete' as const }] : [])],
    createdAt: Date.now(),
    modelId: undefined,
    lmParameters: undefined,
  });

  beforeEach(() => {
    vi.clearAllMocks();

    (useSettings as any).mockReturnValue({
      settings: ref({}),
    });

    useImageGeneration().imageProgressMap.value.clear();

    // Reset storage service mocks for each test
    vi.mocked(storageService.getFile).mockResolvedValue(new Blob(['data'], { type: 'image/png' }));
    vi.mocked(storageService.getBinaryObject).mockResolvedValue({
      id: toBinaryObjectId({ raw: 'default-id' }),
      name: 'test.png',
      mimeType: 'image/png',
      size: 100,
      createdAt: Date.now(),
    });

    // Preserve the URL constructor because Vite needs it to resolve dynamic imports.
    vi.spyOn(URL, 'createObjectURL').mockReturnValue('blob:mock-url');
    vi.spyOn(URL, 'revokeObjectURL').mockImplementation(() => {});
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('shows ImageConjuringLoader when generation is pending', () => {
    const message = createMessage(SENTINEL_IMAGE_PENDING);
    const wrapper = mount(MessageItem, {
      props: { endpoint: undefined, message, isCurrentChatStreaming: false },
    });

    expect(wrapper.findComponent({ name: 'ImageConjuringLoader' }).exists()).toBe(true);
  });

  it('shows ImageConjuringLoader for initial pending image generation in waiting mode', () => {
    const message = createMessage(SENTINEL_IMAGE_PENDING);
    const wrapper = mount(MessageItem, {
      props: { endpoint: undefined, message, mode: 'waiting', isGenerating: true },
    });

    expect(wrapper.findComponent({ name: 'ImageConjuringLoader' }).exists()).toBe(true);
    expect(wrapper.find('[data-testid="loading-indicator"]').exists()).toBe(false);
  });

  it('shows the first active step for initial pending image generation in waiting mode', () => {
    const message = createMessage(SENTINEL_IMAGE_PENDING);
    useImageGeneration().imageProgressMap.value.set(toChatId({ raw: 'chat-1' }), {
      currentStep: 0,
      totalSteps: 25,
    });

    const wrapper = mount(MessageItem, {
      props: { endpoint: undefined, message, mode: 'waiting', isGenerating: true },
    });

    expect(wrapper.find('[data-testid="step-display"]').text()).toContain('1/ 25');
  });

  it('renders image when generation is processed (Legacy img tag)', () => {
    const imageUrl = 'blob:test';
    const content = `${SENTINEL_IMAGE_PROCESSED}<img src="${imageUrl}" alt="generated image">`;
    const message = createMessage(content);

    const wrapper = mount(MessageItem, {
      props: { endpoint: undefined, message, isCurrentChatStreaming: false },
    });

    const img = wrapper.find('img');
    expect(img.exists()).toBe(true);
    expect(img.attributes('src')).toBe(imageUrl);
  });

  it('renders and hydrates JSON-based image block (New OPFS mode)', async () => {
    const binaryObjectId = '4dbb8a9f-d41f-4d18-b145-73ffcbf1661a';
    const block = {
      binaryObjectId,
      displayWidth: 400,
      displayHeight: 300,
      prompt: 'a beautiful sunset',
    };
    const content = `${SENTINEL_IMAGE_PROCESSED}\n\n\`\`\`${IMAGE_BLOCK_LANG}\n${JSON.stringify(block)}\n\`\`\``;
    const message = createMessage(content);

    const wrapper = mount(MessageItem, {
      props: { endpoint: undefined, message, isCurrentChatStreaming: false, chatId: toChatId({ raw: 'test-chat' }) },
      global: {
        components: { ImageDownloadButton },
      },
    });

    await flushPromises();

    let hydrated = false;
    for (let i = 0; i < 40; i++) {
      await nextTick();
      if (wrapper.find('.naidan-generated-image img').exists()) {
        hydrated = true;
        break;
      }
      await new Promise(r => setTimeout(r, 20));
    }

    expect(hydrated).toBe(true);
    expect(wrapper.find('[data-testid="download-gen-image-button"]').exists()).toBe(true);
  });

  it('renders "With Metadata" option in the dropdown', async () => {
    const binaryObjectId = 'ffffffff-eeee-dddd-cccc-bbbbbbbbbbbb';
    const block = {
      binaryObjectId,
      displayWidth: 400,
      displayHeight: 300,
      prompt: 'meta-test',
    };
    const content = `${SENTINEL_IMAGE_PROCESSED}\n\n\`\`\`${IMAGE_BLOCK_LANG}\n${JSON.stringify(block)}\n\`\`\``;
    const message = createMessage(content);

    vi.mocked(storageService.getFile).mockResolvedValue(new Blob(['data'], { type: 'image/png' }));
    vi.mocked(storageService.getBinaryObject).mockResolvedValue({
      id: toBinaryObjectId({ raw: binaryObjectId }),
      name: 'test.png',
      mimeType: 'image/png',
      size: 100,
      createdAt: Date.now(),
    });

    const wrapper = mount(MessageItem, {
      props: { endpoint: undefined, message, isCurrentChatStreaming: false, chatId: toChatId({ raw: 'test-chat' }) },
      global: {
        components: { ImageDownloadButton },
      },
    });

    await flushPromises();

    // Check if initial rendering logic worked (markdown parsing)
    if (!wrapper.html().includes('naidan-generated-image')) {
      console.log('MARKDOWN PARSING FAILED. HTML:', wrapper.html());
    }
    expect(wrapper.html()).toContain('naidan-generated-image');

    // Poll for hydration
    let hydrated = false;
    for (let i = 0; i < 60; i++) {
      await nextTick();
      if (wrapper.find('.naidan-generated-image img').exists()) {
        hydrated = true;
        break;
      }
      await new Promise(r => setTimeout(r, 20));
    }

    expect(hydrated).toBe(true);

    let metaOption = wrapper.find('[data-testid="download-with-metadata-option"]');
    if (!metaOption.exists()) {
      // Open via the toggle button
      const toggle = wrapper.find('[data-testid="download-gen-image-dropdown-toggle"]');
      if (toggle.exists()) {
        await toggle.trigger('click');
      }
      await nextTick();
      metaOption = wrapper.find('[data-testid="download-with-metadata-option"]');
    }

    expect(metaOption.exists()).toBe(true);
    expect(metaOption.text()).toContain('With Metadata');
  });

  it('handles invalid JSON in image block gracefully', async () => {
    const content = `${SENTINEL_IMAGE_PROCESSED}\n\n\`\`\`${IMAGE_BLOCK_LANG}\n{ "invalid": json }\n\`\`\``;
    const message = createMessage(content);

    const wrapper = mount(MessageItem, {
      props: { endpoint: undefined, message, isCurrentChatStreaming: false },
    });

    await flushPromises();
    await nextTick();

    // GeneratedImageBlock renders nothing when JSON is invalid (v-if="parsed" is false)
    expect(wrapper.find('.naidan-generated-image').exists()).toBe(false);
  });

  it('handles Zod validation failure in image block gracefully', async () => {
    const content = `${SENTINEL_IMAGE_PROCESSED}\n\n\`\`\`${IMAGE_BLOCK_LANG}\n{ "width": 400 }\n\`\`\``;
    const message = createMessage(content);

    const wrapper = mount(MessageItem, {
      props: { endpoint: undefined, message, isCurrentChatStreaming: false },
    });

    await flushPromises();
    expect(wrapper.find('.naidan-generated-image').exists()).toBe(false);
  });

  it('shows error message when storage fails to provide the image', async () => {
    const binaryObjectId = '4dbb8a9f-d41f-4d18-b145-73ffcbf1661a';
    const content = `${SENTINEL_IMAGE_PROCESSED}\n\n\`\`\`${IMAGE_BLOCK_LANG}\n{ "binaryObjectId": "${binaryObjectId}", "displayWidth": 100, "displayHeight": 100 }\n\`\`\``;
    const message = createMessage(content);

    vi.mocked(storageService.getFile).mockResolvedValue(null);

    const wrapper = mount(MessageItem, {
      props: { endpoint: undefined, message, isCurrentChatStreaming: false, chatId: toChatId({ raw: 'test-chat' }) },
    });

    await flushPromises();
    await nextTick();

    // GeneratedImageBlock shows error state when storage returns null
    expect(wrapper.find('.naidan-generated-image').exists()).toBe(true);
    expect(wrapper.find('.naidan-generated-image').text()).toContain('Image not found in storage');
  });

  it('revokes generated image URLs on unmount', async () => {
    const binaryObjectId = '4dbb8a9f-d41f-4d18-b145-73ffcbf1661a';
    const content = `${SENTINEL_IMAGE_PROCESSED}\n\n\`\`\`${IMAGE_BLOCK_LANG}\n{ "binaryObjectId": "${binaryObjectId}", "displayWidth": 100, "displayHeight": 100 }\n\`\`\``;
    const message = createMessage(content);

    const wrapper = mount(MessageItem, {
      props: { endpoint: undefined, message, isCurrentChatStreaming: false, chatId: toChatId({ raw: 'test-chat' }) },
    });

    await flushPromises();
    for (let i = 0; i < 40; i++) {
      await nextTick();
      if (wrapper.find('.naidan-generated-image img').exists()) {
        break;
      }
      await new Promise(r => setTimeout(r, 20));
    }

    wrapper.unmount();
    expect(URL.revokeObjectURL).toHaveBeenCalled();
  });

  it('hides speech controls for pending image generation', () => {
    const message = createMessage(SENTINEL_IMAGE_PENDING);
    const wrapper = mount(MessageItem, {
      props: { endpoint: undefined, message, isCurrentChatStreaming: false },
    });

    // SpeechControl should be hidden or not rendered
    expect(wrapper.findComponent({ name: 'SpeechControl' }).exists()).toBe(false);
  });

  it('hides speech controls for processed image responses', () => {
    const content = `${SENTINEL_IMAGE_PROCESSED}<img src="blob:test">`;
    const message = createMessage(content);
    const wrapper = mount(MessageItem, {
      props: { endpoint: undefined, message, isCurrentChatStreaming: false },
    });

    const speechControl = wrapper.findComponent({ name: 'SpeechControl' });
    expect(speechControl.exists()).toBe(false);
  });

  it('uses correct extension from storage when downloading a generated image', async () => {
    const binaryObjectId = '4dbb8a9f-d41f-4d18-b145-73ffcbf1661a';
    const content = `${SENTINEL_IMAGE_PROCESSED}\n\n\`\`\`${IMAGE_BLOCK_LANG}\n{ "binaryObjectId": "${binaryObjectId}", "displayWidth": 100, "displayHeight": 100, "prompt": "blue cat" }\n\`\`\``;
    const message = createMessage(content);

    vi.mocked(storageService.getFile).mockResolvedValue(new Blob(['data'], { type: 'image/webp' }));
    vi.mocked(storageService.getBinaryObject).mockResolvedValue({
      id: toBinaryObjectId({ raw: binaryObjectId }),
      name: 'blue cat.webp',
      mimeType: 'image/webp',
      size: 123,
      createdAt: Date.now(),
    });

    const wrapper = mount(MessageItem, {
      props: { endpoint: undefined, message, isCurrentChatStreaming: false, chatId: toChatId({ raw: 'test-chat' }) },
      global: {
        components: { ImageDownloadButton },
      },
    });

    await flushPromises();

    // Wait for hydration
    for (let i = 0; i < 20; i++) {
      await nextTick();
      if (wrapper.find('.naidan-generated-image img').exists()) {
        break;
      }
      await new Promise(r => setTimeout(r, 20));
    }

    // Mock document.createElement for the link
    const link = {
      click: vi.fn(),
      download: '',
      href: '',
      style: {},
    };
    const createElementSpy = vi.spyOn(document, 'createElement').mockReturnValue(link as any);
    const appendChildSpy = vi.spyOn(document.body, 'appendChild').mockImplementation(() => link as any);
    const removeChildSpy = vi.spyOn(document.body, 'removeChild').mockImplementation(() => link as any);

    // Trigger download (Standard download button)
    const downloadBtn = wrapper.find('[data-testid="download-gen-image-button"]');
    expect(downloadBtn.exists()).toBe(true);
    await downloadBtn.trigger('click');

    // Should have called getBinaryObject
    expect(storageService.getBinaryObject).toHaveBeenCalledWith({ binaryObjectId });

    // Should have set correct filename with .webp extension
    expect(link.download).toBe('blue cat.webp');
    expect(link.click).toHaveBeenCalled();

    createElementSpy.mockRestore();
    appendChildSpy.mockRestore();
    removeChildSpy.mockRestore();
  });

  it('renders and hydrates ImageInfoDisplay with metadata', async () => {
    const binaryObjectId = 'info-test-id';
    const block = {
      binaryObjectId,
      displayWidth: 400,
      displayHeight: 300,
      prompt: 'a futuristic city',
      steps: 30,
      seed: 12345,
    };
    const content = `${SENTINEL_IMAGE_PROCESSED}\n\n\`\`\`${IMAGE_BLOCK_LANG}\n${JSON.stringify(block)}\n\`\`\``;
    const message = createMessage(content);

    const wrapper = mount(MessageItem, {
      props: { endpoint: undefined, message, isCurrentChatStreaming: false, chatId: toChatId({ raw: 'test-chat' }) },
      global: {
        components: { ImageDownloadButton },
      },
    });

    await flushPromises();

    // Poll for hydration
    let hydrated = false;
    for (let i = 0; i < 40; i++) {
      await nextTick();
      if (wrapper.find('[data-testid="image-info-button"]').exists()) {
        hydrated = true;
        break;
      }
      await new Promise(r => setTimeout(r, 20));
    }

    expect(hydrated).toBe(true);

    const infoButton = wrapper.find('[data-testid="image-info-button"]');
    expect(infoButton.exists()).toBe(true);

    // Initial state: popup should not be visible (it's v-if based)
    expect(wrapper.text()).not.toContain('Steps');

    // Click to open
    await infoButton.trigger('click');
    await nextTick();

    // Verify content
    expect(wrapper.text()).toContain('a futuristic city');
    expect(wrapper.text()).toContain('Steps');
    expect(wrapper.text()).toContain('30');
    expect(wrapper.text()).toContain('Seed');
    expect(wrapper.text()).toContain('12345');
  });

  it('maintains layout stability with aspect-ratio skeleton and hydrates multiple images in parallel', async () => {
    const images = [
      { id: 'img-1', w: 512, h: 512 },
      { id: 'img-2', w: 1024, h: 768 },
    ];
    const content = SENTINEL_IMAGE_PROCESSED + '\n\n' + images.map(img => (
      `\`\`\`${IMAGE_BLOCK_LANG}\n${JSON.stringify({
        binaryObjectId: img.id,
        displayWidth: img.w,
        displayHeight: img.h,
        prompt: `image ${img.id}`,
      })}\n\`\`\``
    )).join('\n\n');

    const message = createMessage(content);

    const wrapper = mount(MessageItem, {
      props: { endpoint: undefined, message, isCurrentChatStreaming: false, chatId: toChatId({ raw: 'parallel-test' }) },
    });

    // Check skeletons immediately after mount
    const skeletons = wrapper.findAll('.naidan-image-skeleton');
    expect(skeletons).toHaveLength(2);

    const skeleton0 = skeletons.at(0)?.element as HTMLElement;
    const skeleton1 = skeletons.at(1)?.element as HTMLElement;
    expect(skeleton0.style.aspectRatio).toBe('512 / 512');
    expect(skeleton0.style.maxWidth).toBe('100%');
    expect(skeleton1.style.aspectRatio).toBe('1024 / 768');
    expect(skeleton1.style.maxWidth).toBe('100%');
    await flushPromises();

    // Poll for hydration of all images
    let allHydrated = false;
    for (let i = 0; i < 50; i++) {
      await nextTick();
      const imgs = wrapper.findAll('.naidan-generated-image img.naidan-clickable-img');
      if (imgs.length === 2) {
        allHydrated = true;
        break;
      }
      await new Promise(r => setTimeout(r, 20));
    }

    expect(allHydrated).toBe(true);
    const hydratedImgs = wrapper.findAll('.naidan-generated-image img.naidan-clickable-img');
    expect(hydratedImgs[0]?.attributes('src')).toBe('blob:mock-url');
    expect(hydratedImgs[1]?.attributes('src')).toBe('blob:mock-url');

    // Skeletons should be gone
    expect(wrapper.find('.naidan-image-skeleton').exists()).toBe(false);
  });

  it('reuses existing image elements and avoids redundant storage reads (cache/idempotency)', async () => {
    const binaryObjectId = 'idempotency-test';
    const block = { binaryObjectId, displayWidth: 100, displayHeight: 100 };
    const content = `${SENTINEL_IMAGE_PROCESSED}\n\n\`\`\`${IMAGE_BLOCK_LANG}\n${JSON.stringify(block)}\n\`\`\``;

    // Create a reactive message object to trigger updates
    const message = {
      id: '1',
      role: 'assistant' as const,
      replies: { items: [] },
      parts: [...(content !== undefined ? [{ type: 'text' as const, text: content, completeness: 'complete' as const }] : [])],
      createdAt: Date.now(),
      modelId: undefined,
      lmParameters: undefined,
    };

    const wrapper = mount(MessageItem, {
      props: { endpoint: undefined, message, isCurrentChatStreaming: false, chatId: toChatId({ raw: 'cache-test' }) },
    });

    // 1. Wait for first hydration
    for (let i = 0; i < 40; i++) {
      await nextTick();
      if (wrapper.find('img.naidan-clickable-img').exists()) {
        break;
      }
      await new Promise(r => setTimeout(r, 20));
    }

    const initialGetFileCount = vi.mocked(storageService.getFile).mock.calls.length;

    // 2. Trigger a message content update (e.g. streaming more text)
    // This will trigger the watch(parsedContent) and loadGeneratedImages again
    await wrapper.setProps({
      message: {
        ...message,
        parts: [{ type: 'text', text: content + '\n\nMore text added to message.', completeness: 'complete' }],
      },
    });

    // Wait for potential re-hydration
    await flushPromises();
    await nextTick();

    // 3. Wait for re-hydration
    for (let i = 0; i < 40; i++) {
      await nextTick();
      if (wrapper.find('img.naidan-clickable-img').exists()) {
        break;
      }
      await new Promise(r => setTimeout(r, 20));
    }

    expect(wrapper.find('img.naidan-clickable-img').exists()).toBe(true);

    // 4. Verify no new getFile calls were made for metadata/image loading for this ID
    // The count should stay the same as after the first hydration due to caching
    const finalGetFileCount = vi.mocked(storageService.getFile).mock.calls.length;
    expect(finalGetFileCount).toBe(initialGetFileCount);
  });
});
