import { toChatId } from '@/01-models/ids';
import { computed } from 'vue';
import { beforeEach, describe, expect, it, vi } from 'vitest';

const {
  mockAvailableModels,
  mockIsImageMode,
  mockToggleImageMode,
  mockGetResolution,
  mockUpdateResolution,
  mockGetCount,
  mockUpdateCount,
  mockGetPersistAs,
  mockUpdatePersistAs,
  mockGetSteps,
  mockUpdateSteps,
  mockGetSeed,
  mockUpdateSeed,
  mockSetImageModel,
  mockGetSelectedImageModel,
  mockSendImageRequestForChat,
  mockSendMessage,
} = vi.hoisted(() => ({
  mockAvailableModels: { value: ['model-a', 'model-b'] as string[] },
  mockIsImageMode: vi.fn(),
  mockToggleImageMode: vi.fn(),
  mockGetResolution: vi.fn(),
  mockUpdateResolution: vi.fn(),
  mockGetCount: vi.fn(),
  mockUpdateCount: vi.fn(),
  mockGetPersistAs: vi.fn(),
  mockUpdatePersistAs: vi.fn(),
  mockGetSteps: vi.fn(),
  mockUpdateSteps: vi.fn(),
  mockGetSeed: vi.fn(),
  mockUpdateSeed: vi.fn(),
  mockSetImageModel: vi.fn(),
  mockGetSelectedImageModel: vi.fn(),
  mockSendImageRequestForChat: vi.fn(),
  mockSendMessage: vi.fn(),
}));

vi.mock('@/composables/chat/global/chat-core-singletons', () => ({
  availableModelIds: mockAvailableModels,
}));

vi.mock('@/composables/useImageGeneration', () => ({
  useImageGeneration: () => ({
    isImageMode: mockIsImageMode,
    toggleImageMode: mockToggleImageMode,
    getResolution: mockGetResolution,
    updateResolution: mockUpdateResolution,
    getCount: mockGetCount,
    updateCount: mockUpdateCount,
    getPersistAs: mockGetPersistAs,
    updatePersistAs: mockUpdatePersistAs,
    getSteps: mockGetSteps,
    updateSteps: mockUpdateSteps,
    getSeed: mockGetSeed,
    updateSeed: mockUpdateSeed,
    setImageModel: mockSetImageModel,
    getSelectedImageModelId: mockGetSelectedImageModel,
  }),
}));

vi.mock('@/composables/chat/chat-scoped/chat-image-flow', () => ({
  sendImageRequestForChat: mockSendImageRequestForChat,
}));

vi.mock('@/composables/chat/chat-scoped/chat-generation-flow', () => ({
  sendMessageForChat: mockSendMessage,
}));

import { useChatImageGeneration } from './useChatImageGeneration';

describe('useChatImageGeneration', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockAvailableModels.value = ['model-a', 'model-b'];
    mockIsImageMode.mockReturnValue(false);
    mockGetResolution.mockReturnValue({ width: 512, height: 512 });
    mockGetCount.mockReturnValue(1);
    mockGetPersistAs.mockReturnValue('original');
    mockGetSteps.mockReturnValue(30);
    mockGetSeed.mockReturnValue('browser_random');
    mockGetSelectedImageModel.mockReturnValue('model-a');
    mockSendImageRequestForChat.mockResolvedValue(true);
  });

  it('binds image settings to the scoped chatId', () => {
    mockIsImageMode.mockReturnValue(true);
    mockGetResolution.mockReturnValue({ width: 1024, height: 768 });
    mockGetCount.mockReturnValue(3);
    mockGetPersistAs.mockReturnValue('png');
    mockGetSteps.mockReturnValue(30);
    mockGetSeed.mockReturnValue(99);
    mockGetSelectedImageModel.mockReturnValue('model-b');

    const chatImageGeneration = useChatImageGeneration({
      chatId: computed(() => toChatId({ raw: 'chat-1' })),
    });

    expect(chatImageGeneration.isImageMode.value).toBe(true);
    expect(chatImageGeneration.resolution.value).toEqual({ width: 1024, height: 768 });
    expect(chatImageGeneration.count.value).toBe(3);
    expect(chatImageGeneration.persistAs.value).toBe('png');
    expect(chatImageGeneration.steps.value).toBe(30);
    expect(chatImageGeneration.seed.value).toBe(99);
    expect(chatImageGeneration.selectedImageModelId.value).toBe('model-b');
    expect(mockGetSelectedImageModel).toHaveBeenCalledWith({
      chatId: toChatId({ raw: 'chat-1' }),
      availableModelIds: ['model-a', 'model-b'],
    });

    chatImageGeneration.toggleImageMode();
    chatImageGeneration.updateResolution({ width: 640, height: 480 });
    chatImageGeneration.updateCount({ count: 4 });
    chatImageGeneration.updatePersistAs({ format: 'jpeg' });
    chatImageGeneration.updateSteps({ steps: 12 });
    chatImageGeneration.updateSeed({ seed: 'browser_random' });
    chatImageGeneration.setImageModel({ modelId: 'model-a' });

    expect(mockToggleImageMode).toHaveBeenCalledWith({ chatId: toChatId({ raw: 'chat-1' }) });
    expect(mockUpdateResolution).toHaveBeenCalledWith({ chatId: toChatId({ raw: 'chat-1' }), width: 640, height: 480 });
    expect(mockUpdateCount).toHaveBeenCalledWith({ chatId: toChatId({ raw: 'chat-1' }), count: 4 });
    expect(mockUpdatePersistAs).toHaveBeenCalledWith({ chatId: toChatId({ raw: 'chat-1' }), format: 'jpeg' });
    expect(mockUpdateSteps).toHaveBeenCalledWith({ chatId: toChatId({ raw: 'chat-1' }), steps: 12 });
    expect(mockUpdateSeed).toHaveBeenCalledWith({ chatId: toChatId({ raw: 'chat-1' }), seed: 'browser_random' });
    expect(mockSetImageModel).toHaveBeenCalledWith({ chatId: toChatId({ raw: 'chat-1' }), modelId: 'model-a' });
  });

  it('binds image requests to the scoped chatId', async () => {
    const chatImageGeneration = useChatImageGeneration({
      chatId: computed(() => toChatId({ raw: 'chat-1' })),
    });

    await expect(chatImageGeneration.sendImageRequest({
      prompt: 'draw a cat',
      width: 512,
      height: 512,
      count: 1,
      steps: 20,
      seed: 42,
      persistAs: 'png',
      attachments: [],
    })).resolves.toBe(true);

    expect(mockSendImageRequestForChat).toHaveBeenCalledWith({
      chatId: toChatId({ raw: 'chat-1' }),
      prompt: 'draw a cat',
      width: 512,
      height: 512,
      count: 1,
      steps: 20,
      seed: 42,
      persistAs: 'png',
      attachments: [],
      availableModelIds: ['model-a', 'model-b'],
      sendMessage: expect.any(Function),
    });
  });
});
