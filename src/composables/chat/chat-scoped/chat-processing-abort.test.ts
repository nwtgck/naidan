import { nextTick, ref } from 'vue';
import { toChatId } from '@/01-models/ids';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const {
  mockNotify,
  mockProcessing,
  mockAbortTitleGeneration,
  mockGetActiveGeneration,
  mockDeleteActiveGeneration,
  mockHasExternalGeneration,
  mockGetActiveContextCompaction,
  mockActiveGenerations,
} = vi.hoisted(() => ({
  mockNotify: vi.fn(),
  mockProcessing: vi.fn(),
  mockAbortTitleGeneration: vi.fn(),
  mockGetActiveGeneration: vi.fn(),
  mockDeleteActiveGeneration: vi.fn(),
  mockHasExternalGeneration: vi.fn(),
  mockGetActiveContextCompaction: vi.fn(),
  mockActiveGenerations: new Map<string, unknown>(),
}));

vi.mock('@/storage/service', () => ({
  storageService: {
    notify: mockNotify,
  },
}));

vi.mock('@/composables/chat/global/chat-core-singletons', () => ({
  isProcessing: mockProcessing,
  chatRuntimeStore: {
    activeGenerations: mockActiveGenerations,
    getActiveGeneration: mockGetActiveGeneration,
    deleteActiveGeneration: mockDeleteActiveGeneration,
    hasExternalGeneration: mockHasExternalGeneration,
  },
  contextCompactRuntime: {
    getActiveContextCompaction: mockGetActiveContextCompaction,
  },
}));

vi.mock('@/composables/chat/chat-scoped/chat-title-flow', () => ({
  abortTitleGenerationForChat: mockAbortTitleGeneration,
}));

import { abortProcessingForChat, stopProcessingForMessageEdit } from './chat-processing-abort';

describe('abortProcessingForChat', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.useFakeTimers();
    mockActiveGenerations.clear();
    mockGetActiveGeneration.mockReturnValue(undefined);
    mockHasExternalGeneration.mockReturnValue(false);
    mockGetActiveContextCompaction.mockReturnValue(undefined);
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('aborts local generation, compaction, and title generation', async () => {
    const abortGeneration = vi.fn();
    const abortCompaction = vi.fn();
    mockGetActiveGeneration.mockReturnValue({
      controller: {
        abort: abortGeneration,
      },
    });
    mockGetActiveContextCompaction.mockReturnValue({
      abort: abortCompaction,
    });

    abortProcessingForChat({
      chatId: toChatId({ raw: 'chat-1' }),
    });
    await vi.runAllTimersAsync();

    expect(abortGeneration).toHaveBeenCalledTimes(1);
    expect(mockDeleteActiveGeneration).not.toHaveBeenCalled();
    expect(abortCompaction).toHaveBeenCalledTimes(1);
    expect(mockAbortTitleGeneration).toHaveBeenCalledWith({
      chatId: toChatId({ raw: 'chat-1' }),
    });
    expect(mockNotify).toHaveBeenCalledWith({
      event: {
        type: 'chat_content_generation',
        id: 'chat-1',
        status: 'abort_request',
        timestamp: expect.any(Number),
      },
    });
  });

  it('stops compaction as soon as its controller is registered and waits for the task to finish', async () => {
    const processing = ref(true);
    const ready = ref(false);
    const abort = vi.fn();
    mockProcessing.mockImplementation(() => processing.value);
    mockGetActiveContextCompaction.mockImplementation(() => ready.value ? { abort } : undefined);
    const pending = stopProcessingForMessageEdit({ chatId: toChatId({ raw: 'compact' }) });
    expect(abort).not.toHaveBeenCalled();
    ready.value = true;
    await nextTick();
    expect(abort).toHaveBeenCalledOnce();
    processing.value = false;
    await expect(pending).resolves.toBe(true);
    expect(mockNotify).not.toHaveBeenCalled();
  });

  it('keeps the draft if another tab never confirms the stop', async () => {
    mockProcessing.mockReturnValue(true);
    mockHasExternalGeneration.mockReturnValue(true);
    const pending = stopProcessingForMessageEdit({ chatId: toChatId({ raw: 'other-tab' }) });
    expect(mockNotify).toHaveBeenCalledOnce();
    await vi.advanceTimersByTimeAsync(30_000);
    await expect(pending).resolves.toBe(false);
  });

  it('requests abort for external generations even without a local controller', () => {
    mockHasExternalGeneration.mockReturnValue(true);

    abortProcessingForChat({
      chatId: toChatId({ raw: 'chat-2' }),
    });

    expect(mockDeleteActiveGeneration).not.toHaveBeenCalled();
    expect(mockNotify).toHaveBeenCalledWith({
      event: {
        type: 'chat_content_generation',
        id: 'chat-2',
        status: 'abort_request',
        timestamp: expect.any(Number),
      },
    });
    expect(mockAbortTitleGeneration).toHaveBeenCalledWith({
      chatId: toChatId({ raw: 'chat-2' }),
    });
  });
});
