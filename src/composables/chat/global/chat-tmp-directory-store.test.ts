import { beforeEach, describe, expect, it, vi } from 'vitest';
import { toChatId } from '@/01-models/ids';
import { clearChatTmpDirectories, deleteChatTmpDirectory, ensureChatTmpDirectory, getChatTmpDirectory } from './chat-tmp-directory-store';

const { createTmpDirectory } = vi.hoisted(() => ({ createTmpDirectory: vi.fn() }));
vi.mock('@/storage/service/opfs-tmp-manager', () => ({ getOPFSTmpManager: () => ({ createTmpDirectory }) }));

describe('chat temporary directory', () => {
  const chatId = toChatId({ raw: 'chat-1' });

  beforeEach(() => {
    createTmpDirectory.mockReset();
    clearChatTmpDirectories();
  });

  it('gives concurrent callers the same directory for one chat', async () => {
    const pending = Promise.withResolvers<FileSystemDirectoryHandle>();
    createTmpDirectory.mockReturnValue(pending.promise);
    const terminal = ensureChatTmpDirectory({ chatId });
    const tool = ensureChatTmpDirectory({ chatId });
    expect(createTmpDirectory).toHaveBeenCalledOnce();
    expect(createTmpDirectory).toHaveBeenCalledWith({ prefix: 'chat-1' });

    const handle = { name: 'shared' } as FileSystemDirectoryHandle;
    pending.resolve(handle);
    const terminalEntry = await terminal;
    expect(await tool).toBe(terminalEntry);
    expect(terminalEntry).toEqual({ handle, mountPath: '/tmp' });
    expect(getChatTmpDirectory({ chatId })).toEqual(terminalEntry);
  });

  it('allows retry after a failed creation', async () => {
    const failure = new Error('Directory unavailable');
    const handle = { name: 'retry' } as FileSystemDirectoryHandle;
    createTmpDirectory.mockRejectedValueOnce(failure).mockResolvedValueOnce(handle);

    await expect(ensureChatTmpDirectory({ chatId })).rejects.toBe(failure);
    await expect(ensureChatTmpDirectory({ chatId })).resolves.toEqual({ handle, mountPath: '/tmp' });
    expect(createTmpDirectory).toHaveBeenCalledTimes(2);
  });

  it('does not publish an invalidated creation over a replacement', async () => {
    const pending = Promise.withResolvers<FileSystemDirectoryHandle>();
    const handle = { name: 'replacement' } as FileSystemDirectoryHandle;
    createTmpDirectory.mockReturnValueOnce(pending.promise).mockResolvedValueOnce(handle);

    const outdated = ensureChatTmpDirectory({ chatId });
    const rejected = expect(outdated).rejects.toMatchObject({ name: 'AbortError' });
    deleteChatTmpDirectory({ chatId });
    await ensureChatTmpDirectory({ chatId });
    pending.resolve({ name: 'outdated' } as FileSystemDirectoryHandle);

    await rejected;
    expect(getChatTmpDirectory({ chatId })).toEqual({ handle, mountPath: '/tmp' });
  });
});
