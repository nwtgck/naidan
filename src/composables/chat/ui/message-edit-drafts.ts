import type { ChatId, MessageId } from '@/01-models/ids';
import type { MessageNode } from '@/01-models/types';
import type { MessageEditAction, MessageEditOutcome } from '@/composables/chat/chat-scoped/chat-history-flow';
import type { ChatContentWrite } from '@/storage/service';
import type { ImageRequestParams } from '@/utils/image-generation';
import { shallowReactive } from 'vue';

type MessageEditDraft = {
  chatId: ChatId,
  message: MessageNode,
  write: ChatContentWrite,
  action: MessageEditAction,
  image: ImageRequestParams | undefined,
  imageSettingsOpen: boolean,
  failure: Exclude<MessageEditOutcome, 'saved'> | undefined,
};

const drafts = new Map<ChatId, Map<MessageId, MessageEditDraft>>();
const pending = shallowReactive(new Set<string>());

export function isMessageEditPending({ chatId, messageId }: { chatId: ChatId, messageId: MessageId }): boolean {
  return pending.has(JSON.stringify([chatId, messageId]));
}

export function beginPendingMessageEdit({ chatId, messageId }: { chatId: ChatId, messageId: MessageId }): () => void {
  const key = JSON.stringify([chatId, messageId]);
  pending.add(key);
  return () => {
    pending.delete(key);
  };
}

export function takeMessageEditDraft({ chatId, messageId }: { chatId: ChatId, messageId: MessageId }): MessageEditDraft | undefined {
  const entries = drafts.get(chatId);
  const draft = entries?.get(messageId);
  if (entries?.delete(messageId) && entries.size === 0) {
    drafts.delete(chatId);
  }
  return draft;
}

export function holdMessageEditDraft({ draft }: { draft: MessageEditDraft }): void {
  const entries = drafts.get(draft.chatId) ?? new Map<MessageId, MessageEditDraft>();
  entries.set(draft.message.id, draft);
  drafts.set(draft.chatId, entries);
}

export const TEST_ONLY = {
};
