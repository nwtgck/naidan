import type { ChatContentWrite } from '@/storage/service';
import { ensureStrings } from '@/strings';
import { reactive, toRaw } from 'vue';
import type { AssistantMessageNode, Attachment, Chat, Hierarchy, HierarchyChatGroupNode, HierarchyNode, LmParameters, MessageNode, SystemPrompt } from '@/01-models/types';
import { copyMessageWithoutReplies } from '@/logic/copy-message-node';
import { cloneLmParameters } from '@/utils/lm-parameters';
import { ChatContentBindingChangedError, storageService } from '@/storage/service';
import {
  createBranchFromMessages,
  findDeepestLeaf,
  findNodeInBranch,
  findParentInBranch,
  getChatBranchIterator,
  insertEditedSibling,
} from '@/logic/chat-tree';
import { generateId } from '@/01-models/id';
import {
  getLiveChat,
  getLiveChatById,
  isProcessing,
  loadData,
  registerLiveInstance,
  triggerCurrentChat as notifyChatChanged,
  updateChatContent,
  updateChatMeta,
} from '@/composables/chat/global/chat-core-singletons';
import {
  sendMessageToTargetChat,
} from '@/composables/chat/chat-scoped/chat-generation-flow';
import {
  abortProcessingForChat, stopProcessingForMessageEdit,
} from '@/composables/chat/chat-scoped/chat-processing-abort';
import type { ChatId, ChatGroupId, MessageId } from '@/01-models/ids';
import { cloneToolConfigs } from '@/features/tools/tool-config';
import {
  useChatNavigation,
} from '@/composables/chat/ui/useChatNavigation';
import { assertChatContentWriteCurrent, checkUserEditBeforeStop, rememberUserEdit, resolveMessageEditWrite, captureChatContentWrite, acquireChatModelBindingOperation, synchronizeChatModelBindingAdmission, withChatModelBindingOperation, type ChatModelBindingOperation } from './chat-model-binding-operations';
import { confirmNewTemporaryAttachments, stageEditedAttachmentFiles } from './message-edit-attachments';

export type MessageEditAction = 'save' | 'send';
export type MessageEditOutcome = 'saved' | 'failed' | 'chat_changed';
export type MessageEditSubmission = {
  chatId: ChatId | undefined,
  message: MessageNode,
  action: MessageEditAction,
  write: ChatContentWrite | undefined,
  complete: ({ outcome }: { outcome: MessageEditOutcome }) => void,
};

export function beginMessageEditForChat({ chatId, messageId }: { chatId: ChatId, messageId: MessageId }): ChatContentWrite | undefined {
  const chat = getLiveChatById({ chatId });
  if (chat === null) {
    return undefined;
  }
  const node = findNodeInBranch({ items: chat.root.items, targetId: messageId });
  if (!node) {
    return undefined;
  }
  const write = captureChatContentWrite({ chat, dependency: 'model', bindingOperation: undefined });
  switch (node.role) {
  case 'user': rememberUserEdit({ chat, messageId, write });
    break;
  case 'assistant': case 'system': case 'tool': break;
  default: throw new Error(String(node satisfies never));
  }
  return write;
}

export async function commitMessageEditForChat({ chatId, message, action, write }: {
  chatId: ChatId, message: MessageNode, action: MessageEditAction, write: ChatContentWrite,
}): Promise<boolean> {
  const draft = copyMessageWithoutReplies({ message });
  const targetChat = getLiveChatById({ chatId });
  if (targetChat === null) {
    return false;
  }
  if (isProcessing({ chatId })) {
    switch (draft.role) {
    case 'user': break;
    case 'assistant': case 'system': case 'tool': return false;
    default: throw new Error(String(draft satisfies never));
    }
    checkUserEditBeforeStop({ chat: targetChat, messageId: draft.id, write });
    if (!await stopProcessingForMessageEdit({ chatId })) {
      return false;
    }
  }
  switch (action) {
  case 'send':
    switch (draft.role) {
    case 'user': return await sendMessageToTargetChat({ targetChat, content: '', parentId: undefined, attachments: undefined, lmParameters: draft.lmParameters, edit: { message: draft, write } });
    case 'assistant':
    case 'system':
    case 'tool': return false;
    default: throw new Error(String(draft satisfies never));
    }
  case 'save': break;
  default: throw new Error(String(action satisfies never));
  }

  return await withChatModelBindingOperation({
    chatId,
    operation: async ({ bindingOperation }) => {
      await assertHistoryBindingAdmission({ chatId });
      const chat = getLiveChatById({ chatId });
      if (chat === null || isProcessing({ chatId })) {
        return false;
      }
      const currentWrite = resolveMessageEditWrite({ chat, messageId: draft.id, write, bindingOperation });
      const original = findNodeInBranch({ items: chat.root.items, targetId: draft.id });
      if (!original) {
        throw new ChatContentBindingChangedError();
      }
      if (!await confirmNewTemporaryAttachments({ messages: [draft], previousMessages: [original] })) {
        return false;
      }
      const sibling = { ...draft, id: generateId<MessageId>(), createdAt: Date.now() };
      const newAttachmentFiles = stageEditedAttachmentFiles({ messages: [sibling] });
      await updateChatContent({
        id: chatId,
        write: currentWrite,
        newAttachmentFiles,
        updater: ({ current }) => {
          const items = current && insertEditedSibling({ items: current.root.items, sourceId: draft.id, sibling });
          if (!items) {
            throw new ChatContentBindingChangedError();
          }
          return { root: { items }, currentLeafId: sibling.id };
        },
      });
      return true;
    },
  });
}

export async function forkChatForChat({
  chatId,
  messageId,
}: {
  chatId: ChatId,
  messageId: MessageId,
}): Promise<ChatId | null> {
  return await withChatModelBindingOperation({
    chatId,
    operation: async () => {
      await assertHistoryBindingAdmission({ chatId });
      return await forkChatFromTarget({ targetChat: getLiveChatById({ chatId }), messageId });
    },
  });
}

export async function editMessageForChat({
  chatId,
  messageId,
  newContent,
  lmParameters,
}: {
  chatId: ChatId,
  messageId: MessageId,
  newContent: string,
  lmParameters: LmParameters | undefined,
}): Promise<void> {
  const targetChat = getLiveChatById({ chatId });
  if (targetChat === null) {
    return;
  }
  await editMessageInTarget({
    targetChat,
    messageId,
    newContent,
    lmParameters,
  });
}

export async function switchVersionForChat({
  chatId,
  messageId,
}: {
  chatId: ChatId,
  messageId: MessageId,
}): Promise<void> {
  await withChatModelBindingOperation({
    chatId,
    operation: async ({ bindingOperation }) => {
      await assertHistoryBindingAdmission({ chatId });
      const targetChat = getLiveChatById({ chatId });
      if (targetChat !== null) {
        await switchVersionInTarget({ targetChat, messageId, bindingOperation });
      }
    },
  });
}

export type HistoryEditResult = 'saved' | 'saved_without_system_prompt' | 'cancelled' | 'unavailable';

export async function commitFullHistoryManipulationForChat({
  chatId,
  messages,
  systemPrompt,
  systemPromptChange,
  ...expectation
}: {
  chatId: ChatId,
  messages: readonly MessageNode[],
  systemPrompt: SystemPrompt | undefined,
  systemPromptChange?: 'preserve' | 'replace',
  write?: ChatContentWrite,
}): Promise<HistoryEditResult> {
  const chat = getLiveChatById({ chatId });
  if (chat === null) {
    return 'unavailable';
  }
  const write = expectation.write ?? captureChatContentWrite({ chat, dependency: 'model', bindingOperation: undefined });

  // Snapshot the complete proposed branch before any storage awaits. Only these
  // copies become the new branch; the editor and existing replies remain intact.
  const newNodes = createBranchFromMessages({ messages });
  const prompt = systemPrompt === undefined ? undefined : (() => {
    const { behavior, content, ...unhandled } = systemPrompt;
    unhandled satisfies Record<PropertyKey, never>;
    switch (behavior) {
    case 'override': return { behavior, content };
    case 'append':
      if (content === null) {
        throw new Error('An append prompt must contain text.');
      }
      return { behavior, content };
    default: {
      const _ex: never = behavior;
      throw new Error(`Unhandled prompt: ${_ex}`);
    }
    }
  })();

  return await withChatModelBindingOperation({ chatId, operation: ({ bindingOperation }) => commitFullHistoryWithBinding({ chat, newNodes, prompt, write, bindingOperation, systemPromptChange: systemPromptChange ?? 'replace' }) });
}

async function commitFullHistoryWithBinding({ chat, newNodes, prompt, write, bindingOperation, systemPromptChange }: {
  chat: Chat, newNodes: MessageNode[], prompt: SystemPrompt | undefined, write: ChatContentWrite, bindingOperation: ChatModelBindingOperation,
  systemPromptChange: 'preserve' | 'replace',
}): Promise<HistoryEditResult> {
  await assertHistoryBindingAdmission({ chatId: chat.id });
  assertChatContentWriteCurrent({ chat: getLiveChatById({ chatId: chat.id }) ?? chat, write, bindingOperation });
  const mutableChat = getLiveChat({ chat });
  const proposedLeafId = newNodes.length === 0 ? mutableChat.currentLeafId : newNodes[newNodes.length - 1]!.id;
  if (newNodes.length > 0) {
    if (!await confirmNewTemporaryAttachments({ messages: newNodes, previousMessages: getChatBranchIterator({ chat: mutableChat }) })) {
      return 'cancelled';
    }
    const newAttachmentFiles = stageEditedAttachmentFiles({ messages: newNodes });
    await updateChatContent({
      id: mutableChat.id,
      write,
      newAttachmentFiles,
      updater: ({ current }) => ({ root: { items: [...(current ?? mutableChat).root.items, newNodes[0]!] }, currentLeafId: proposedLeafId }),
    });
  }
  try {
    await updateChatMeta({
      id: mutableChat.id,
      write,
      updater: ({ current }) => ({
        ...(current ?? mutableChat),
        systemPrompt: resolveHistorySystemPrompt({ change: systemPromptChange, prompt, current: (current ?? mutableChat).systemPrompt }),
        updatedAt: Date.now(),
        currentLeafId: proposedLeafId,
      }),
    });
  } catch (error) {
    if (newNodes.length === 0) {
      throw error;
    }
    switch (systemPromptChange) {
    case 'replace': return 'saved_without_system_prompt';
    case 'preserve':
      console.error('Edited history was saved, but chat metadata could not be updated:', error);
      break;
    default: throw new Error(String(systemPromptChange satisfies never));
    }
  }
  return 'saved';
}

function resolveHistorySystemPrompt({ change, prompt, current }: {
  change: 'preserve' | 'replace', prompt: SystemPrompt | undefined, current: SystemPrompt | undefined,
}): SystemPrompt | undefined {
  switch (change) {
  case 'preserve': return current;
  case 'replace': return prompt;
  default: throw new Error(String(change satisfies never));
  }
}

async function forkChatFromTarget({
  targetChat,
  messageId,
}: {
  targetChat: Chat | Readonly<Chat> | null,
  messageId: MessageId,
}): Promise<ChatId | null> {
  if (targetChat === null) {
    return null;
  }

  const mutableChat = getLiveChat({ chat: targetChat });
  const path = Array.from(getChatBranchIterator({ chat: mutableChat }));
  const pathIndex = path.findIndex((message) => message.id === messageId);
  if (pathIndex === -1) {
    return null;
  }

  const forkPath = path.slice(0, pathIndex + 1);
  const clonedNodes = forkPath.map(message => copyMessageWithoutReplies({ message }));

  for (let index = 0; index < clonedNodes.length - 1; index += 1) {
    clonedNodes[index]!.replies.items.push(clonedNodes[index + 1]!);
  }

  const untitledChatTitle = await ensureStrings.SHARED__new_chat();
  const forkTitle = await ensureStrings.chatHistoryFlow__fork_of_chat({
    chatTitle: mutableChat.title || untitledChatTitle,
  });
  const newChatId = generateId<ChatId>();
  const newChat: Chat = reactive({
    ...toRaw(mutableChat),
    id: newChatId,
    title: forkTitle,
    root: { items: [clonedNodes[0]!] },
    currentLeafId: clonedNodes[clonedNodes.length - 1]?.id,
    originChatId: mutableChat.id,
    originMessageId: messageId,
    createdAt: Date.now(),
    updatedAt: Date.now(),
    modelId: mutableChat.modelId,
    lmParameters: cloneLmParameters({ lmParameters: mutableChat.lmParameters }),
    toolConfigs: cloneToolConfigs({ toolConfigs: mutableChat.toolConfigs }),
  });

  registerLiveInstance({ chat: newChat });
  const forkWrite = storageService.createChatContentWrite({ id: newChatId, content: undefined, binding: undefined });
  await updateChatContent({
    id: newChatId,
    write: forkWrite,
    updater: () => ({ root: newChat.root, currentLeafId: newChat.currentLeafId }),
  });
  await updateChatMeta({
    id: newChatId,
    write: forkWrite,
    creation: 'new-chat',
    updater: () => newChat,
  });
  await storageService.updateHierarchy({
    contentWrite: { id: newChatId, write: forkWrite },
    updater: ({ current }) => {
      return prependForkedChatToHierarchy({
        current,
        newChatId,
        chatGroupId: mutableChat.groupId,
      });
    },
  });
  await loadData();
  await useChatNavigation().openChat({ chatId: newChat.id, leafId: undefined });
  return newChat.id;
}

async function editMessageInTarget({
  targetChat,
  messageId,
  newContent,
  lmParameters,
}: {
  targetChat: Chat | Readonly<Chat>,
  messageId: MessageId,
  newContent: string,
  lmParameters: LmParameters | undefined,
}): Promise<void> {
  if (isProcessing({ chatId: targetChat.id })) {
    abortProcessingForChat({
      chatId: targetChat.id,
    });
    while (isProcessing({ chatId: targetChat.id })) {
      await new Promise((resolve) => setTimeout(resolve, 10));
    }
  }

  const bindingOperation = await acquireChatModelBindingOperation({ chatId: targetChat.id });
  let sendEdited: (() => Promise<void>) | undefined;
  try {
    await assertHistoryBindingAdmission({ chatId: targetChat.id });
    const mutableChat = getLiveChat({ chat: targetChat });
    const write = captureChatContentWrite({ chat: mutableChat, dependency: 'model', bindingOperation });
    const node = findNodeInBranch({ items: mutableChat.root.items, targetId: messageId });
    if (node === null) {
      return;
    }

    switch (node.role) {
    case 'assistant': {
    // A manual replacement creates a sibling, not an edited version of generated reasoning or calls.
    // Keep the original node and every descendant intact for version switching.
      const correctedNode: AssistantMessageNode = {
        id: generateId<MessageId>(),
        role: 'assistant',
        parts: [{ type: 'text', text: newContent, completeness: 'complete' }],
        createdAt: Date.now(),
        modelId: node.modelId,
        replies: { items: [] },
        interruption: undefined,
        lmParameters: cloneLmParameters({ lmParameters: node.lmParameters }),
      };
      const parent = findParentInBranch({ items: mutableChat.root.items, childId: messageId });
      if (parent) {
        parent.replies.items.push(correctedNode);
      } else {
        mutableChat.root.items.push(correctedNode);
      }
      mutableChat.currentLeafId = correctedNode.id;
      await updateChatContent({
        id: mutableChat.id,
        write,
        updater: ({ current }) => ({ ...current, root: mutableChat.root, currentLeafId: mutableChat.currentLeafId }),
      });
      notifyChatChanged({ chatId: mutableChat.id });
      break;
    }
    case 'user':
      sendEdited = () => sendEditedMessage({
        mutableChat,
        messageId,
        newContent,
        attachments: node.parts.flatMap(part => {
          switch (part.type) {
          case 'text': return [];
          case 'attachment': return [part.attachment];
          default: {
            const _ex: never = part;
            throw new Error(`Unhandled user part: ${_ex}`);
          }
          }
        }),
        lmParameters,
      });
      break;
    case 'system':
      sendEdited = () => sendEditedMessage({
        mutableChat,
        messageId,
        newContent,
        attachments: undefined,
        lmParameters,
      });
      break;
    case 'tool':
      break;
    default: {
      const _ex: never = node;
      throw new Error(`Unhandled role: ${(_ex as { role: string }).role}`);
    }
    }
  } finally {
    bindingOperation.release();
  }
  await sendEdited?.();
}

async function switchVersionInTarget({
  targetChat,
  messageId,
  bindingOperation,
}: {
  targetChat: Chat | Readonly<Chat>,
  messageId: MessageId,
  bindingOperation: ChatModelBindingOperation,
}): Promise<void> {
  const mutableChat = getLiveChat({ chat: targetChat });
  const write = captureChatContentWrite({ chat: mutableChat, dependency: 'model', bindingOperation });
  const node = findNodeInBranch({ items: mutableChat.root.items, targetId: messageId });
  if (node === null) {
    return;
  }

  mutableChat.currentLeafId = findDeepestLeaf({ node }).id;
  notifyChatChanged({ chatId: mutableChat.id });
  await updateChatContent({
    id: mutableChat.id,
    write,
    updater: ({ current }) => ({ ...current, root: mutableChat.root, currentLeafId: mutableChat.currentLeafId }),
  });
}

function prependForkedChatToHierarchy({
  current,
  newChatId,
  chatGroupId,
}: {
  current: Hierarchy,
  newChatId: ChatId,
  chatGroupId: ChatGroupId | null | undefined,
}): Hierarchy {
  const node: HierarchyNode = { type: 'chat', id: newChatId };
  if (chatGroupId) {
    const group = current.items.find(
      (item) => item.type === 'chat_group' && item.id === chatGroupId,
    ) as HierarchyChatGroupNode | undefined;
    if (group) {
      group.chat_ids.unshift(newChatId);
      return current;
    }
  }

  const firstChatIndex = current.items.findIndex((item) => item.type === 'chat');
  const insertIndex = firstChatIndex !== -1 ? firstChatIndex : current.items.length;
  current.items.splice(insertIndex, 0, node);
  return current;
}

async function sendEditedMessage({
  mutableChat,
  messageId,
  newContent,
  attachments,
  lmParameters,
}: {
  mutableChat: Chat,
  messageId: MessageId,
  newContent: string,
  attachments: Attachment[] | undefined,
  lmParameters: LmParameters | undefined,
}): Promise<void> {
  const parent = findParentInBranch({ items: mutableChat.root.items, childId: messageId });
  await sendMessageToTargetChat({
    targetChat: mutableChat,
    content: newContent,
    parentId: parent ? parent.id : null,
    attachments,
    lmParameters,
  });
}

async function assertHistoryBindingAdmission({ chatId }: { chatId: ChatId }): Promise<void> {
  const outcome = await synchronizeChatModelBindingAdmission({ chatId });
  switch (outcome) {
  case 'synchronized': return;
  case 'changed': throw new ChatContentBindingChangedError();
  default: {
    const exhaustive: never = outcome;
    throw new Error(String(exhaustive));
  }
  }
}

// Export internal state and logic used only for testing here. Do not reference these in production logic.
// ESLint-required for TypeScript modules.
export const TEST_ONLY = {
};
