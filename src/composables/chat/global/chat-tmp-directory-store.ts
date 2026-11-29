import { reactive, ref } from 'vue';
import { idToRaw } from '@/01-models/ids';
import type { ChatId } from '@/01-models/ids';
import { getOPFSTmpManager } from '@/storage/service/opfs-tmp-manager';

export type ChatTmpDirectoryEntry = {
  handle: FileSystemDirectoryHandle,
  mountPath: '/tmp',
};

export const chatTmpDirectories = reactive(new Map<ChatId, ChatTmpDirectoryEntry>());
export const chatTmpDirectoryEpoch = ref(0);
const pendingDirectories = new Map<ChatId, Promise<ChatTmpDirectoryEntry>>();

export async function ensureChatTmpDirectory({
  chatId,
}: {
  chatId: ChatId,
}): Promise<ChatTmpDirectoryEntry> {
  const existing = chatTmpDirectories.get(chatId);
  if (existing !== undefined) {
    return existing;
  }

  const pending = pendingDirectories.get(chatId);
  if (pending !== undefined) {
    return pending;
  }

  const creation: Promise<ChatTmpDirectoryEntry> = getOPFSTmpManager()
    .createTmpDirectory({ prefix: idToRaw({ id: chatId }) })
    .then(handle => {
      if (pendingDirectories.get(chatId) !== creation) {
        throw new DOMException('The chat temporary directory was invalidated.', 'AbortError');
      }
      const entry: ChatTmpDirectoryEntry = { handle, mountPath: '/tmp' };
      chatTmpDirectories.set(chatId, entry);
      return entry;
    })
    .finally(() => {
      if (pendingDirectories.get(chatId) === creation) {
        pendingDirectories.delete(chatId);
      }
    });
  pendingDirectories.set(chatId, creation);
  return creation;
}

export function getChatTmpDirectory({
  chatId,
}: {
  chatId: ChatId | undefined,
}): ChatTmpDirectoryEntry | undefined {
  if (chatId === undefined) {
    return undefined;
  }

  return chatTmpDirectories.get(chatId);
}

export function clearChatTmpDirectories(): void {
  if (pendingDirectories.size === 0 && chatTmpDirectories.size === 0) {
    return;
  }
  pendingDirectories.clear();
  chatTmpDirectories.clear();
  chatTmpDirectoryEpoch.value++;
}

export function deleteChatTmpDirectory({
  chatId,
}: {
  chatId: ChatId,
}): void {
  pendingDirectories.delete(chatId);
  chatTmpDirectories.delete(chatId);
}

// Export internal state and logic used only for testing here. Do not reference these in production logic.
// ESLint-required for TypeScript modules.
export const TEST_ONLY = {
};
