import { createChatContentWrite, readChatContentWrite, chatContentFingerprint, type ChatContentModelBinding } from '@/storage/service/chat-content-binding';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { reactive, toRaw } from 'vue';
import type { AssistantMessageNode, Chat, ChatContent, ChatMeta, Hierarchy, MessageNode } from '@/01-models/types';
import { EMPTY_LM_PARAMETERS } from '@/01-models/types';
import { toAttachmentId, toBinaryObjectId, toChatId, toMessageId, toToolCallId, type ChatId } from '@/01-models/ids';
import { ensureAllStringsForTest } from '@/strings/utils.test-support';
import { copyMessageWithoutReplies } from '@/logic/copy-message-node';
import { getChatBranchIterator } from '@/logic/chat-tree';
import { createChatMessageSnapshot } from '@/01-models/chat-message';
import type { ChatContentAttachmentFile } from '@/storage/service';

const state = vi.hoisted(() => ({
  current: undefined as Chat | undefined,
  fork: undefined as Chat | undefined,
  stored: new Map<ChatId, ChatContent>(),
  live: new Map<ChatId, Chat>(),
  save: vi.fn(),
  captureWrite: vi.fn(),
  metadata: vi.fn(),
  sent: vi.fn(),
  opened: vi.fn(),
  abort: vi.fn(),
  processing: false,
  persistBinary: false,
  saveFile: vi.fn(),
  confirm: vi.fn(),
  heavyContentAlertDismissed: undefined as boolean | undefined,
}));
vi.mock('@/composables/chat/global/chat-core-singletons', () => ({
  getLiveChatById: ({ chatId }: { chatId: ChatId }) => state.live.get(chatId) ?? null,
  getLiveChat: ({ chat }: { chat: Chat }) => chat,
  isProcessing: () => state.processing,
  registerLiveInstance: ({ chat }: { chat: Chat }) => {
    state.fork = chat;
    state.live.set(chat.id, chat);
  },
  rootItems: { value: [] },
  triggerCurrentChat: vi.fn(),
  loadData: vi.fn(),
  synchronizeModelBindingContent: async () => 'synchronized',
  updateChatContent: state.save,
  updateChatMeta: state.metadata,
}));
vi.mock('@/composables/chat/chat-scoped/chat-generation-flow', () => ({ sendMessageToTargetChat: state.sent }));
vi.mock('@/logic/chat-settings-resolver', () => ({ resolveChatSettings: () => ({ endpoint: { type: 'llama_cpp_browser' }, modelId: state.current?.modelId ?? 'm', sources: { endpoint: 'chat', modelId: 'chat' } }) }));
vi.mock('@/composables/useSettings', () => ({ useSettings: () => ({ settings: { value: { heavyContentAlertDismissed: state.heavyContentAlertDismissed } }, synchronizeModelBindingSettings: async () => 'synchronized' }) }));
vi.mock('@/composables/useConfirm', () => ({ useConfirm: () => ({ showConfirm: state.confirm }) }));
vi.mock('@/composables/chat/chat-scoped/chat-processing-abort', () => ({
  stopProcessingForMessageEdit: async () => {
    state.abort();
    state.processing = false;
    return true;
  },
  abortProcessingForChat: () => {
    state.abort();
    state.processing = false;
  },
}));
vi.mock('@/composables/chat/ui/useChatNavigation', () => ({ useChatNavigation: () => ({ openChat: state.opened }) }));
vi.mock('@/storage/service', () => ({
  ChatContentBindingChangedError: class extends Error {},
  storageService: {
    createChatContentWrite: state.captureWrite,
    captureSettingsStorage: () => () => true,
    loadChatContentWithoutAttachments: async () => null,
    get canPersistBinary() {
      return state.persistBinary;
    },
    updateHierarchy: async ({ updater }: { updater: ({ current }: { current: Hierarchy }) => Hierarchy }) => updater({ current: { items: [] } }),
  },
}));
import { beginMessageEditForChat, commitFullHistoryManipulationForChat, commitMessageEditForChat, editMessageForChat, forkChatForChat, switchVersionForChat } from './chat-history-flow';
import { captureChatContentWrite } from './chat-model-binding-operations';

function fixture(): { chat: Chat, user: MessageNode, assistant: AssistantMessageNode } {
  const assistant: AssistantMessageNode = {
    id: toMessageId({ raw: 'a' }),
    role: 'assistant',
    createdAt: 2,
    modelId: 'm',
    lmParameters: { ...EMPTY_LM_PARAMETERS, stop: ['STOP'], reasoning: { effort: 'high' } },
    interruption: { type: 'error', message: '記録済みの理由' },
    parts: [
      { type: 'reasoning', text: '  R\n', completeness: 'complete' },
      { type: 'text', text: '<think>literal</think>A ', completeness: 'partial' },
      { type: 'tool_call', toolCall: { id: toToolCallId({ raw: 'call' }), type: 'function', function: { name: 'f', arguments: '{ "n": 1 }' } } },
    ],
    replies: { items: [] },
  };
  const user: MessageNode = { id: toMessageId({ raw: 'u' }), role: 'user', createdAt: 1, modelId: undefined, lmParameters: undefined, parts: [{ type: 'text', text: 'question', completeness: 'complete' }], replies: { items: [assistant] } };
  const chat = reactive<Chat>({ id: toChatId({ raw: 'chat' }), title: 'Original', root: { items: [user] }, currentLeafId: assistant.id, createdAt: 1, updatedAt: 1, debugEnabled: false });
  state.current = chat;
  state.live.set(chat.id, chat);
  const actualUser = chat.root.items[0]!, actualAssistant = actualUser.replies.items[0]!;
  if (actualAssistant.role !== 'assistant') {
    throw new Error('Invalid fixture');
  }
  return { chat, user: actualUser, assistant: actualAssistant };
}

beforeEach(async () => {
  await ensureAllStringsForTest({ locale: 'en' });
  vi.clearAllMocks();
  state.stored.clear();
  state.live.clear();
  state.fork = undefined;
  state.processing = false;
  state.persistBinary = false;
  state.heavyContentAlertDismissed = undefined;
  state.saveFile.mockReset();
  state.captureWrite.mockImplementation(({ id, content, binding }: { id: Chat['id'], content: import('@/01-models/types').ChatContent | undefined, binding: ChatContentModelBinding | undefined }) => createChatContentWrite({ id, content, binding, isCurrent: () => true }));
  state.save.mockImplementation(async ({ id, updater, newAttachmentFiles }: { id: ChatId, updater: ({ current }: { current: ChatContent | null }) => ChatContent, newAttachmentFiles?: readonly ChatContentAttachmentFile[] }) => {
    const next = updater({ current: state.stored.get(id) ?? null });
    for (const file of newAttachmentFiles ?? []) {
      await state.saveFile(file);
    }
    state.stored.set(id, next);
    const live = state.live.get(id);
    if (live !== undefined) {
      Object.assign(live, next);
    }
    return next;
  });
  state.metadata.mockImplementation(async ({ id, updater }: { id: ChatId, updater: ({ current }: { current: ChatMeta | null }) => ChatMeta }) => {
    const next = updater({ current: state.live.get(id) ?? null });
    const live = state.live.get(id);
    if (live !== undefined) {
      Object.assign(live, next);
    }
    return next;
  });
});

describe('parts history branches', () => {
  it('forks only the selected path with exact content, states, stable IDs and independent parts', async () => {
    const { chat, user, assistant } = fixture();
    user.replies.items.push({ ...assistant, id: toMessageId({ raw: 'other' }), parts: [], replies: { items: [] } });
    const before = Array.from(getChatBranchIterator({ chat })).map(node => createChatMessageSnapshot({ node }));
    const forkId = await forkChatForChat({ chatId: chat.id, messageId: assistant.id });
    expect(forkId).not.toBeNull();
    const fork = state.fork!;
    expect(Array.from(getChatBranchIterator({ chat: fork })).map(node => createChatMessageSnapshot({ node }))).toEqual(before);
    const copied = fork.root.items[0]!.replies.items[0]!;
    expect(copied.createdAt).toBe(2);
    expect(copied.role === 'assistant' && copied.interruption).toEqual({ type: 'error', message: '記録済みの理由' });
    expect(fork.root.items[0]!.replies.items).toHaveLength(1);
    const part = copied.parts[1];
    if (part?.type !== 'text') {
      throw new Error('Missing body');
    }
    part.text = 'new';
    expect(assistant.parts[1]).toMatchObject({ text: '<think>literal</think>A ', completeness: 'partial' });
    expect(state.opened).toHaveBeenCalledWith({ chatId: fork.id, leafId: undefined });
  });

  it('manual assistant edits create a sibling without overwriting generated parts or descendants', async () => {
    const { chat, user, assistant } = fixture();
    const before = JSON.stringify(assistant);
    const edited = '<think>literal edit</think> B \n';
    await editMessageForChat({ chatId: chat.id, messageId: assistant.id, newContent: edited, lmParameters: undefined });
    expect(user.replies.items).toHaveLength(2);
    const copy = user.replies.items[1]!;
    expect(copy.id).not.toBe(assistant.id);
    expect(copy.parts).toEqual([{ type: 'text', text: edited, completeness: 'complete' }]);
    expect(copy.role === 'assistant' && copy.interruption).toBeUndefined();
    expect(JSON.stringify(assistant)).toBe(before);
    expect(chat.currentLeafId).toBe(copy.id);
    if (copy.lmParameters?.stop) {
      copy.lmParameters.stop.push('changed');
    }
    expect(assistant.lmParameters?.stop).toEqual(['STOP']);
  });

  it('saves an edited tool call and thinking on a sibling with the original reply intact', async () => {
    const { chat, assistant } = fixture();
    const before = JSON.stringify(chat.root);
    state.stored.set(chat.id, { root: chat.root, currentLeafId: chat.currentLeafId });
    const write = beginMessageEditForChat({ chatId: chat.id, messageId: assistant.id })!;
    const draft = copyMessageWithoutReplies({ message: assistant });
    const thinking = draft.parts[0];
    const call = draft.parts[2];
    if (thinking?.type !== 'reasoning' || call?.type !== 'tool_call') {
      throw new Error('Expected thinking and tool call');
    }
    thinking.text = 'edited thought';
    call.toolCall.function.arguments = '{ "earlier_schema": true }';
    const save = Promise.withResolvers<void>();
    const update = state.save.getMockImplementation()!;
    state.save.mockImplementationOnce(async request => {
      await save.promise;
      return await update(request);
    });
    const request = commitMessageEditForChat({ chatId: chat.id, message: draft, action: 'save', write });
    await vi.waitFor(() => expect(state.save).toHaveBeenCalledOnce());
    expect(JSON.stringify(chat.root)).toBe(before);
    save.resolve();
    await expect(request).resolves.toBe(true);
    const siblings = chat.root.items[0]!.replies.items;
    expect(siblings).toHaveLength(2);
    expect(siblings[0]).toEqual(assistant);
    expect(siblings[1]).toMatchObject({ parts: draft.parts, interruption: assistant.interruption });
    expect(chat.currentLeafId).toBe(siblings[1]!.id);
    expect(state.sent).not.toHaveBeenCalled();
  });

  it.each([true, false])('saves a user draft and keeps the streamed response on the original branch (still running=%s)', async running => {
    const { chat, user, assistant } = fixture();
    state.processing = true;
    const write = beginMessageEditForChat({ chatId: chat.id, messageId: user.id })!;
    const draft = copyMessageWithoutReplies({ message: user });
    expect(state.abort).not.toHaveBeenCalled();
    assistant.parts.push({ type: 'text', text: 'final chunk', completeness: 'complete' });
    state.stored.set(chat.id, { root: chat.root, currentLeafId: chat.currentLeafId });
    state.processing = running;
    const expected = chatContentFingerprint({ content: chat });
    await expect(commitMessageEditForChat({ chatId: chat.id, message: draft, action: 'save', write })).resolves.toBe(true);
    expect(state.abort).toHaveBeenCalledTimes(running ? 1 : 0);
    expect(state.sent).not.toHaveBeenCalled();
    expect(readChatContentWrite({ write: state.save.mock.calls[0]![0].write, id: chat.id }).baseline).toBe(expected);
    expect(chat.root.items).toHaveLength(2);
    expect(chat.root.items[0]!.replies.items[0]!.parts.at(-1)).toMatchObject({ text: 'final chunk' });
    expect(chat.currentLeafId).toBe(chat.root.items[1]!.id);
  });

  it('checks the edited prompt again after stopping the old request', async () => {
    const { chat, user } = fixture();
    state.processing = true;
    const write = beginMessageEditForChat({ chatId: chat.id, messageId: user.id })!;
    const draft = copyMessageWithoutReplies({ message: user });
    state.abort.mockImplementationOnce(() => {
      user.parts.length = 0;
    });
    await expect(commitMessageEditForChat({ chatId: chat.id, message: draft, action: 'save', write })).rejects.toThrow();
    expect(state.abort).toHaveBeenCalledOnce();
    expect(state.save).not.toHaveBeenCalled();
  });

  it.each(['source', 'branch', 'model'] as const)('does not stop or overwrite a changed %s when submitting a user draft', async change => {
    const { chat, user } = fixture();
    state.processing = true;
    const write = beginMessageEditForChat({ chatId: chat.id, messageId: user.id })!;
    const draft = copyMessageWithoutReplies({ message: user });
    switch (change) {
    case 'source': user.parts.length = 0;
      break;
    case 'branch': chat.currentLeafId = user.id;
      break;
    case 'model': chat.modelId = 'another-model';
      break;
    default: return change satisfies never;
    }
    await expect(commitMessageEditForChat({ chatId: chat.id, message: draft, action: 'send', write })).rejects.toThrow();
    expect(state.abort).not.toHaveBeenCalled();
    expect(state.sent).not.toHaveBeenCalled();
    expect(state.save).not.toHaveBeenCalled();
  });

  it('user resend forwards attachment parts and chosen parameters', async () => {
    const { chat, user } = fixture();
    if (user.role !== 'user') {
      throw new Error('Wrong user');
    }
    const attachment = { id: toAttachmentId({ raw: 'a' }), binaryObjectId: toBinaryObjectId({ raw: 'b' }), originalName: 'f', size: 1, mimeType: 'image/png', uploadedAt: 1, status: 'memory' as const, blob: new Blob(['x']) };
    user.parts.push({ type: 'attachment', attachment });
    const parameters = { ...EMPTY_LM_PARAMETERS, reasoning: { effort: 'low' as const } };
    await editMessageForChat({ chatId: chat.id, messageId: user.id, newContent: 'new', lmParameters: parameters });
    expect(state.sent).toHaveBeenCalledWith({ targetChat: chat, content: 'new', parentId: null, attachments: [attachment], lmParameters: parameters });
  });

  it('switching versions preserves original interruption and partial parts', async () => {
    const { chat, user, assistant } = fixture();
    const original = JSON.stringify(assistant);
    await editMessageForChat({ chatId: chat.id, messageId: assistant.id, newContent: 'replacement', lmParameters: undefined });
    expect(user.replies.items).toHaveLength(2);
    await switchVersionForChat({ chatId: chat.id, messageId: assistant.id });
    expect(chat.currentLeafId).toBe(assistant.id);
    expect(JSON.stringify(assistant)).toBe(original);
  });

  it('waits for generation ownership to end before creating an edited branch', async () => {
    const { chat, assistant } = fixture();
    state.processing = true;
    await editMessageForChat({ chatId: chat.id, messageId: assistant.id, newContent: 'replacement', lmParameters: undefined });
    expect(state.abort).toHaveBeenCalledOnce();
    expect(state.processing).toBe(false);
    expect(chat.currentLeafId).not.toBe(assistant.id);
  });

  it('commits an entire parts path without flattening tool results or rewriting original nodes', async () => {
    const { chat, user, assistant } = fixture();
    const tool: MessageNode = { id: toMessageId({ raw: 'tool' }), role: 'tool', createdAt: 3, modelId: undefined, lmParameters: undefined, parts: [{ type: 'tool_result', result: { toolCallId: toToolCallId({ raw: 'call' }), status: 'success', content: { type: 'text', text: '  observed\n' } } }], replies: { items: [] } };
    assistant.replies.items.push(tool);
    const original = JSON.stringify(chat.root.items);
    const prompt = { behavior: 'append', content: '  instructions\n' } as const;
    await commitFullHistoryManipulationForChat({ chatId: chat.id, messages: [user, assistant, tool], systemPrompt: prompt });
    expect(chat.root.items).toHaveLength(2);
    expect(JSON.stringify([chat.root.items[0]])).toBe(original);
    const copiedUser = chat.root.items[1]!;
    const copiedAssistant = copiedUser.replies.items[0]!;
    const copiedTool = copiedAssistant.replies.items[0]!;
    expect(copiedAssistant.parts).toEqual(assistant.parts);
    expect(copiedAssistant).toMatchObject({ createdAt: 2, interruption: { type: 'error', message: '記録済みの理由' } });
    expect(copiedTool.parts).toEqual(tool.parts);
    expect(chat.currentLeafId).toBe(copiedTool.id);
    expect(toRaw(state.stored.get(chat.id)!.root)).toBe(toRaw(chat.root));
    const updater = state.metadata.mock.calls.at(-1)![0].updater;
    expect(updater({ current: { ...chat, systemPrompt: undefined } }).systemPrompt).toEqual(prompt);
  });

  it.each(['content', 'empty model binding'])('keeps an editor proposal when storage rejects its opening %s expectation', async change => {
    const { chat, user } = fixture();
    if (user.role !== 'user') {
      throw new Error('Wrong user');
    }
    chat.modelId = 'temp/model';
    state.persistBinary = true;
    user.parts.push({ type: 'attachment', attachment: { id: toAttachmentId({ raw: 'stale-file' }), binaryObjectId: toBinaryObjectId({ raw: 'stale-body' }), originalName: 'kept.txt', size: 1, mimeType: 'text/plain', uploadedAt: 1, status: 'memory', blob: new Blob(['x']) } });
    if (change === 'empty model binding') {
      chat.root.items = [];
    }
    const write = captureChatContentWrite({ chat, dependency: 'model', bindingOperation: undefined });
    const baseline = readChatContentWrite({ write, id: chat.id }).baseline;
    if (change === 'content') {
      chat.root.items = [];
    } else {
      chat.modelId = 'user/saved';
    }
    const original = JSON.stringify(chat.root);
    const proposal = JSON.stringify(user);
    await expect(commitFullHistoryManipulationForChat({
      chatId: chat.id,
      messages: [user],
      systemPrompt: undefined,
      write,
    })).rejects.toThrow();
    expect(JSON.stringify(chat.root)).toBe(original);
    expect(JSON.stringify(user)).toBe(proposal);
    expect(state.save).not.toHaveBeenCalled();
    expect(readChatContentWrite({ write, id: chat.id })).toMatchObject({ baseline, binding: { modelId: 'temp/model' } });
    expect(state.saveFile).not.toHaveBeenCalled();
    expect(state.metadata).not.toHaveBeenCalled();
  });

  it('freezes message and prompt snapshots before persisting a memory attachment', async () => {
    const { chat, user, assistant } = fixture();
    if (user.role !== 'user') {
      throw new Error('Expected user');
    }
    const attachment = { id: toAttachmentId({ raw: 'a' }), binaryObjectId: toBinaryObjectId({ raw: 'b' }), originalName: 'x.png', mimeType: 'image/png', size: 1, uploadedAt: 1, status: 'memory' as const, blob: new Blob(['x']) };
    user.parts.push({ type: 'attachment', attachment });
    state.persistBinary = true;
    let finish!: () => void;
    state.saveFile.mockImplementationOnce(() => new Promise<void>(resolve => {
      finish = resolve;
    }));
    const prompt = { behavior: 'append', content: 'original' } as const;
    const mutablePrompt: { behavior: 'append'; content: string } = { ...prompt };
    const originalContent = chatContentFingerprint({ content: chat });
    const pending = commitFullHistoryManipulationForChat({ chatId: chat.id, messages: [user, assistant], systemPrompt: mutablePrompt });
    await vi.waitFor(() => expect(state.saveFile).toHaveBeenCalledOnce());
    const body = user.parts[0];
    if (body?.type !== 'text') {
      throw new Error('Expected text');
    }
    body.text = 'later edit';
    mutablePrompt.content = 'later prompt';
    attachment.originalName = 'later.png';
    chat.modelId = 'user/new-live-model';
    finish();
    await pending;
    const savedUser = chat.root.items[1]!;
    expect(savedUser.parts[0]).toMatchObject({ text: 'question' });
    const savedImage = savedUser.parts[1];
    if (savedImage?.type !== 'attachment') {
      throw new Error('Expected image');
    }
    expect(savedImage.attachment).toMatchObject({ status: 'persisted', originalName: 'x.png' });
    expect(savedImage.attachment).not.toHaveProperty('blob');
    const write = state.captureWrite.mock.results[0]!.value;
    expect(state.save.mock.calls[0]![0].write).toBe(write);
    expect(readChatContentWrite({ write, id: chat.id })).toMatchObject({ baseline: originalContent, binding: { modelId: 'm' } });
    expect(attachment.status).toBe('memory');
    expect(attachment.blob).toBeInstanceOf(Blob);
    expect(chat.systemPrompt).toEqual(prompt);
  });

  it('keeps the original and draft when attachment persistence fails', async () => {
    const { chat, user } = fixture();
    if (user.role !== 'user') {
      throw new Error('Expected user');
    }
    const blob = new Blob(['original']);
    user.parts.push({ type: 'attachment', attachment: { id: toAttachmentId({ raw: 'a' }), binaryObjectId: toBinaryObjectId({ raw: 'b' }), originalName: 'x.png', mimeType: 'image/png', size: blob.size, uploadedAt: 1, status: 'memory', blob } });
    state.persistBinary = true;
    state.saveFile.mockRejectedValueOnce(new Error('disk full'));
    await expect(commitFullHistoryManipulationForChat({ chatId: chat.id, messages: [user], systemPrompt: undefined })).rejects.toThrow('disk full');
    expect(state.stored.has(chat.id)).toBe(false);
    expect(user.parts[1]).toMatchObject({ type: 'attachment', attachment: { status: 'memory', blob } });
    expect(chat.root.items).toHaveLength(1);
  });

  it('keeps the draft if the user declines to keep a new Local Storage attachment only for this session', async () => {
    const { chat, user } = fixture();
    const draft = copyMessageWithoutReplies({ message: user });
    if (draft.role !== 'user') {
      throw new Error('Expected a user');
    }
    const blob = new Blob(['temporary']);
    draft.parts.push({ type: 'attachment', attachment: { id: toAttachmentId({ raw: 'a' }), binaryObjectId: toBinaryObjectId({ raw: 'b' }), originalName: 'test.png', mimeType: 'image/png', size: blob.size, uploadedAt: 1, status: 'memory', blob } });
    state.heavyContentAlertDismissed = false;
    state.confirm.mockResolvedValueOnce(false);
    const write = beginMessageEditForChat({ chatId: chat.id, messageId: draft.id })!;
    await expect(commitMessageEditForChat({ chatId: chat.id, message: draft, action: 'save', write })).resolves.toBe(false);
    expect(state.confirm).toHaveBeenCalledOnce();
    expect(state.save).not.toHaveBeenCalled();
    expect(draft.parts[1]).toMatchObject({ attachment: { status: 'memory', blob } });
  });

  it.each([false, true])('branches from a legacy attachment without its body when canPersistBinary=%s', async canPersistBinary => {
    const { chat, user } = fixture();
    if (user.role !== 'user') {
      throw new Error('Expected a user');
    }
    // Metadata-only memory records can be read from older versions of OPFS data.
    user.parts.push({ type: 'attachment', attachment: { id: toAttachmentId({ raw: 'legacy' }), binaryObjectId: toBinaryObjectId({ raw: 'legacy-bin' }), originalName: 'legacy.png', mimeType: 'image/png', size: 1, uploadedAt: 1, status: 'memory', blob: undefined! } });
    state.persistBinary = canPersistBinary;
    state.stored.set(chat.id, { root: chat.root, currentLeafId: chat.currentLeafId });
    const write = beginMessageEditForChat({ chatId: chat.id, messageId: user.id })!;
    const draft = copyMessageWithoutReplies({ message: user });
    await expect(commitMessageEditForChat({ chatId: chat.id, message: draft, action: 'save', write })).resolves.toBe(true);
    expect(state.saveFile).not.toHaveBeenCalled();
    expect(chat.root.items[1]!.parts[1]).toMatchObject({ attachment: { status: 'missing', originalName: 'legacy.png' } });
    expect(user.parts[1]).toMatchObject({ attachment: { status: 'memory' } });
  });

  it('keeps the editor proposal without installing it over the original nodes when content save fails', async () => {
    const { chat, user } = fixture();
    const original = JSON.stringify(chat.root);
    const proposal = JSON.stringify(user);
    state.save.mockRejectedValueOnce(new Error('content storage failure'));
    await expect(commitFullHistoryManipulationForChat({ chatId: chat.id, messages: [user], systemPrompt: undefined })).rejects.toThrow('content storage failure');
    expect(JSON.stringify(chat.root)).toBe(original);
    expect(JSON.stringify(user)).toBe(proposal);
    expect(state.stored.has(chat.id)).toBe(false);
    expect(state.metadata).not.toHaveBeenCalled();
  });

  it('keeps an awaiting history commit bound to its original chat after navigation', async () => {
    const { chat, user } = fixture();
    if (user.role !== 'user') {
      throw new Error('Expected user');
    }
    user.parts.push({ type: 'attachment', attachment: { id: toAttachmentId({ raw: 'a' }), binaryObjectId: toBinaryObjectId({ raw: 'b' }), originalName: 'x.png', mimeType: 'image/png', size: 1, uploadedAt: 1, status: 'memory', blob: new Blob(['x']) } });
    state.persistBinary = true;
    let finish!: () => void;
    state.saveFile.mockImplementationOnce(() => new Promise<void>(resolve => {
      finish = resolve;
    }));
    const pending = commitFullHistoryManipulationForChat({ chatId: chat.id, messages: [user], systemPrompt: undefined });
    await vi.waitFor(() => expect(state.saveFile).toHaveBeenCalledOnce());
    const other: Chat = reactive({ ...chat, id: toChatId({ raw: 'other' }), root: { items: [] } });
    state.current = other;
    finish();
    await pending;
    expect(chat.root.items).toHaveLength(2);
    expect(other.root.items).toHaveLength(0);
    expect(state.save.mock.calls[0]![0].id).toEqual(chat.id);
  });
});
