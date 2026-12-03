import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { ensureAllStringsForTest } from '@/strings/utils.test-support';
import { mount as baseMount, flushPromises } from '@vue/test-utils';
import { nextTick } from 'vue';
import MessageItem from './MessageItem.vue';
import { storageService } from '@/storage/service';
import type { MessageNode } from '@/01-models/types';
import { toAttachmentId, toBinaryObjectId, toMessageId, toChatId } from '@/01-models/ids';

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
        ...props,
      },
    });
  }

  return baseMount(component, options);
};

// --- Mocks ---

vi.mock('../storage/service', async () => ({
  storageService: (await import('@/storage/service/binary-object-reads.test-support')).withBinaryObjectReads({
    storage: {
      subscribeLocalModelPromotions: vi.fn(() => () => {}),
      getFile: vi.fn(),
      getBinaryObject: vi.fn(),
      subscribeToChanges: vi.fn(() => vi.fn()), // Returns an unsubscribe function
    },
  }),
}));

const mockOpenPreview = vi.fn();
vi.mock('../composables/useImagePreview', () => ({
  useImagePreview: vi.fn(() => ({
    openPreview: mockOpenPreview,
    closePreview: vi.fn(),
  })),
  MESSAGE_CONTEXTUAL_PREVIEW_KEY: Symbol('MessageContextualPreview'),
}));

// --- Test Data ---

const mockMessage: MessageNode = {
  id: toMessageId({ raw: 'msg-1' }),
  role: 'user',
  replies: { items: [] },
  parts: [{ type: 'text' as const, text: 'Hello with image', completeness: 'complete' as const }, ...([
    {
      id: toAttachmentId({ raw: 'att-1' }),
      binaryObjectId: toBinaryObjectId({ raw: 'bin-1' }),
      originalName: 'test.png',
      mimeType: 'image/png',
      size: 100,
      uploadedAt: 1000,
      status: 'persisted' as const,
    },
  ]).map((attachment) => ({ type: 'attachment' as const, attachment }))],
  createdAt: 1000,
  modelId: undefined,
  lmParameters: undefined,
};

describe('MessageItem.vue Preview Integration', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.spyOn(URL, 'createObjectURL').mockReturnValue('blob:mock-url');
    vi.spyOn(URL, 'revokeObjectURL').mockImplementation(() => {});
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('triggers preview when an attachment image is clicked', async () => {
    vi.mocked(storageService.getFile).mockResolvedValue(new Blob(['data'], { type: 'image/png' }));
    vi.mocked(storageService.getBinaryObject).mockResolvedValue({
      id: toBinaryObjectId({ raw: 'bin-1' }),
      name: 'test.png',
      mimeType: 'image/png',
      size: 100,
      createdAt: 1000,
    });

    const wrapper = mount(MessageItem, {
      props: {
        endpoint: undefined,
        message: mockMessage,
      },
    });

    await flushPromises();

    const img = wrapper.find('img');
    expect(img.exists()).toBe(true);

    await img.trigger('click');
    await flushPromises();

    expect(mockOpenPreview).toHaveBeenCalledWith({
      objects: [
        expect.objectContaining({ id: 'bin-1', name: 'test.png' }),
      ],
      initialId: 'bin-1',
    });
  });

  it('triggers preview when a generated image is clicked', async () => {
    const genId = '00000000-0000-4000-8000-000000000001';
    const genImageMsg: MessageNode = {
      id: toMessageId({ raw: 'msg-2' }),
      role: 'assistant',
      replies: { items: [] },
      parts: [...([{
        type: 'text' as const,
        text: `Here is your image:\n\n\`\`\`naidan_experimental_image
{"binaryObjectId":"${genId}","displayWidth":512,"displayHeight":512,"prompt":"a sunset"}
\`\`\``,
        completeness: 'complete' as const,
      }])],
      createdAt: 2000,
      modelId: undefined,
      lmParameters: undefined,
      interruption: undefined,
    };

    vi.mocked(storageService.getFile).mockResolvedValue(new Blob(['data'], { type: 'image/png' }));
    vi.mocked(storageService.getBinaryObject).mockResolvedValue({
      id: toBinaryObjectId({ raw: genId }),
      name: 'generated.png',
      mimeType: 'image/png',
      size: 500,
      createdAt: 2000,
    });

    const wrapper = mount(MessageItem, {
      props: {
        endpoint: undefined,
        message: genImageMsg,
      },
      global: {
        stubs: {
          ImageConjuringLoader: true,
          SpeechControl: true,
          ChatToolsMenu: true,
        },
      },
    });

    await flushPromises();

    // Poll for the image element to appear (hydration is async)
    for (let i = 0; i < 20; i++) {
      await nextTick();
      if (wrapper.find('.naidan-clickable-img').exists()) {
        break;
      }
      await new Promise(resolve => setTimeout(resolve, 20));
    }

    // The image is rendered via loadGeneratedImages
    const img = wrapper.find('.naidan-clickable-img');
    expect(img.exists()).toBe(true);

    await img.trigger('click');
    await flushPromises();

    expect(mockOpenPreview).toHaveBeenCalledWith({
      objects: [
        expect.objectContaining({ id: genId }),
      ],
      initialId: genId,
    });
  });
});
