import { createChatContentWrite, readChatContentWrite } from '@/storage/service/chat-content-binding';
import { toChatId, toMessageId, toAttachmentId, toBinaryObjectId, toToolCallId } from '@/01-models/ids';
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { flushPromises, mount, type VueWrapper } from '@vue/test-utils';
import { copyMessageWithoutReplies } from '@/logic/copy-message-node';
import HistoryManipulationModal from './HistoryManipulationModal.vue';
import { useCurrentChatState } from '@/composables/chat/ui/useCurrentChatState';
import { ChatContentBindingChangedError, storageService } from '@/storage/service';
import { computed, nextTick, ref } from 'vue';
import { commitFullHistoryManipulationForChat, type HistoryEditResult } from '@/composables/chat/chat-scoped/chat-history-flow';
import { ensureAllStringsForTest } from '@/strings/utils.test-support';
import type { Attachment, Chat, MessageNode } from '@/01-models/types';
import { EMPTY_LM_PARAMETERS } from '@/01-models/types';
import { cloneLmParameters } from '@/utils/lm-parameters';
import { notifyBinaryObjectDeletion } from '@/storage/service/binary-object-reads.test-support';
import { resolveChatSettings } from '@/logic/chat-settings-resolver';
const { mockSetActiveFocusArea, mockCaptureWrite } = vi.hoisted(() => ({
  mockCaptureWrite: vi.fn(),
  mockSetActiveFocusArea: vi.fn(),
}));
// Mock vuedraggable
vi.mock('vuedraggable', () => ({
  default: {
    name: 'draggable',
    template: '<div class="draggable-root"><slot name="item" v-for="(element, index) in modelValue" :element="element" :index="index"></slot></div>',
    props: ['modelValue', 'itemKey', 'handle'],
  },
}));
vi.mock('../composables/chat/ui/useCurrentChatState', () => ({
  useCurrentChatState: vi.fn(),
}));
vi.mock('../composables/chat/chat-scoped/chat-history-flow', () => ({
  commitFullHistoryManipulationForChat: vi.fn(),
}));
vi.mock('@/composables/chat/chat-scoped/chat-model-binding-operations', () => ({ captureChatContentWrite: mockCaptureWrite }));
vi.mock('@/storage/service', async importOriginal => ({
  ...await importOriginal<typeof import('@/storage/service')>(),
  storageService: (await import('@/storage/service/binary-object-reads.test-support')).withBinaryObjectReads({ storage: { getFile: vi.fn() } }),
}));
// Mock useLayout
vi.mock('../composables/useLayout', () => ({
  useLayout: () => ({
    setActiveFocusArea: mockSetActiveFocusArea,
  }),
}));

describe('HistoryManipulationModal', () => {
  const mockCommit = vi.fn();
  const wrappers: VueWrapper[] = [];
  const originalCreateObjectURL = URL.createObjectURL;
  const originalRevokeObjectURL = URL.revokeObjectURL;
  const originalGetFile = storageService.getFile;

  afterEach(() => {
    for (const wrapper of wrappers.splice(0)) {
      wrapper.unmount();
    }
    URL.createObjectURL = originalCreateObjectURL;
    URL.revokeObjectURL = originalRevokeObjectURL;
    storageService.getFile = originalGetFile;
  });

  const mockCurrentChat = ref<Chat>(chatFixture());
  const mockActiveMessages = ref<MessageNode[]>([
    messageFixture({ id: '1', role: 'user', content: 'Msg 1', attachments: undefined }),
    messageFixture({ id: '2', role: 'assistant', content: 'Msg 2', attachments: undefined }),
  ]);
  const mockInheritedSettings = ref({
    systemPromptMessages: ['Inherited Prompt'],
  });
  const mockResolvedSettings = ref<ReturnType<typeof resolveChatSettings> | null>(null);

  beforeEach(async () => {
    await ensureAllStringsForTest({ locale: 'en' });
    vi.clearAllMocks();
    mockCommit.mockReset();
    mockCommit.mockResolvedValue('saved');
    mockCaptureWrite.mockImplementation(({ chat }: { chat: Chat }) => createChatContentWrite({ id: chat.id, content: chat, binding: { groupId: undefined, endpoint: { type: 'llama_cpp_browser' }, modelId: chat.modelId ?? 'test-model', endpointSource: 'global', modelSource: chat.modelId === undefined ? 'global' : 'chat' }, isCurrent: () => true }));
    URL.createObjectURL = vi.fn(() => 'blob:history-preview');
    URL.revokeObjectURL = vi.fn();
    vi.mocked(useCurrentChatState).mockReturnValue({
      currentChatId: computed(() => toChatId({ raw: 'chat-1' })),
      currentChat: computed(() => mockCurrentChat.value),
      currentChatGroup: computed(() => null),
      activeMessages: computed(() => mockActiveMessages.value),
      resolvedSettings: computed(() => mockResolvedSettings.value),
      inheritedSettings: computed(() => mockInheritedSettings.value as any),
      chatGroups: computed(() => []),
      sidebarItems: computed(() => []),
      TEST_ONLY: {
        allMessages: computed(() => mockActiveMessages.value),
      },
    });
    vi.mocked(commitFullHistoryManipulationForChat).mockImplementation(mockCommit);
    mockActiveMessages.value = [
      messageFixture({ id: '1', role: 'user', content: 'Msg 1', attachments: undefined }),
      messageFixture({ id: '2', role: 'assistant', content: 'Msg 2', attachments: undefined }),
    ];
    mockCurrentChat.value = chatFixture();
    mockResolvedSettings.value = null;
  });

  const mountModal = async () => {
    const wrapper = mount(HistoryManipulationModal, {
      props: { isOpen: false },
      global: {
        stubs: {
          Transition: {
            template: '<div><slot /></div>',
          },
        },
      },
    });
    wrappers.push(wrapper);
    await wrapper.setProps({ isOpen: true });
    await nextTick();
    await nextTick();
    return wrapper;
  };

  it('preserves focus on a closed mount and restores chat focus only after closing', async () => {
    const wrapper = mount(HistoryManipulationModal, {
      props: { isOpen: false },
    });
    wrappers.push(wrapper);
    await nextTick();

    expect(mockSetActiveFocusArea).not.toHaveBeenCalled();

    await wrapper.setProps({ isOpen: true });
    expect(mockSetActiveFocusArea.mock.calls).toEqual([[{ area: 'dialog' }]]);

    await wrapper.setProps({ isOpen: false });
    expect(mockSetActiveFocusArea.mock.calls).toEqual([
      [{ area: 'dialog' }],
      [{ area: 'chat' }],
    ]);
  });

  it('renders messages when open', async () => {
    const wrapper = await mountModal();
    // System prompt textarea might not be present if behavior is 'inherit' (it shows info div)
    // In our component, if behavior is 'inherit', it shows a div.
    // So there should be as many textareas as messages.
    const messageTextareas = wrapper.findAll('textarea[placeholder="Type message content..."]');
    expect(messageTextareas.length).toBe(2);
    expect((messageTextareas[0]!.element as HTMLTextAreaElement).value).toBe('Msg 1');
    expect((messageTextareas[1]!.element as HTMLTextAreaElement).value).toBe('Msg 2');
  });

  it('can add and remove messages', async () => {
    const wrapper = await mountModal();
    // Add message after first one
    const addButtons = wrapper.findAll('button[title="Add Message After"]');
    await addButtons[0]!.trigger('click');
    await nextTick();
    let messageTextareas = wrapper.findAll('textarea[placeholder="Type message content..."]');
    expect(messageTextareas.length).toBe(3);
    // Remove first message
    const removeButtons = wrapper.findAll('button[title="Remove Message"]');
    await removeButtons[0]!.trigger('click');
    await nextTick();
    messageTextareas = wrapper.findAll('textarea[placeholder="Type message content..."]');
    expect(messageTextareas.length).toBe(2);
    expect((messageTextareas[0]!.element as HTMLTextAreaElement).value).toBe('');
  });

  it('can duplicate messages', async () => {
    const wrapper = await mountModal();
    const duplicateButton = wrapper.find('button[title="Copy Message"]');
    await duplicateButton.trigger('click');
    await nextTick();
    const messageTextareas = wrapper.findAll('textarea[placeholder="Type message content..."]');
    expect(messageTextareas.length).toBe(3);
    expect((messageTextareas[0]!.element as HTMLTextAreaElement).value).toBe('Msg 1');
    expect((messageTextareas[1]!.element as HTMLTextAreaElement).value).toBe('Msg 1');
  });

  it('switches roles when clicking role button', async () => {
    const wrapper = await mountModal();
    const roleButtons = wrapper.findAll('button[title^="Switch Role"]');
    // First message is 'user', click to change to 'assistant'
    await roleButtons[0]!.trigger('click');
    await nextTick();
    expect(wrapper.find('.bg-purple-50').exists()).toBe(true);
    // Click again to change back to 'user'
    await roleButtons[0]!.trigger('click');
    await nextTick();
    expect(wrapper.find('.bg-blue-50').exists()).toBe(true);
  });

  it('configures draggable correctly and updates order', async () => {
    const wrapper = await mountModal();
    const draggable = wrapper.findComponent({ name: 'draggable' });
    expect(draggable.exists()).toBe(true);
    expect(draggable.props('handle')).toBe('.handle');
    expect(draggable.props('itemKey')).toBe('localId');
    // Simulate drag start
    await draggable.vm.$emit('start');
    await nextTick();
    expect(wrapper.find('.pb-40').exists()).toBe(true);
    // Simulate reordering: swap Msg 1 and Msg 2
    const currentList = draggable.props('modelValue');
    const newList = [currentList[1], currentList[0]];
    await draggable.vm.$emit('update:modelValue', newList);
    await nextTick();
    // Verify DOM reflects new order
    const messageTextareas = wrapper.findAll('textarea[placeholder="Type message content..."]');
    expect((messageTextareas[0]!.element as HTMLTextAreaElement).value).toBe('Msg 2');
    expect((messageTextareas[1]!.element as HTMLTextAreaElement).value).toBe('Msg 1');
    // Simulate drag end
    await draggable.vm.$emit('end');
    await nextTick();
    expect(wrapper.find('.pb-40').exists()).toBe(false);
  });

  it('uses the same editing column for every history row', async () => {
    const wrapper = await mountModal();
    const rows = wrapper.findAll('[data-testid="history-edit-row"]');
    expect(rows).toHaveLength(2);
    for (const row of rows) {
      expect(row.classes()).toContain('grid-cols-[2.5rem_minmax(0,1fr)_2rem]');
      expect(row.get('[data-testid="history-parts"]').element.parentElement?.classList.contains('w-full')).toBe(true);
    }
  });

  it('keeps inherited LM parameters when changing only the thinking effort', async () => {
    mockActiveMessages.value[1]!.lmParameters = undefined;
    mockResolvedSettings.value = resolveChatSettings({
      chat: mockCurrentChat.value!,
      groups: [],
      globalSettings: { endpoint: { type: 'llama_cpp_browser' }, lmParameters: { ...EMPTY_LM_PARAMETERS, temperature: 0.3, stop: ['END'], reasoning: { effort: 'medium' } } },
    });
    const wrapper = await mountModal();
    await wrapper.findAll('[data-testid="edit-effort"]')[1]!.trigger('click');
    document.body.querySelector<HTMLButtonElement>('[data-testid="reasoning-effort-high"]')!.click();
    await wrapper.get('[data-testid="history-apply-changes"]').trigger('click');
    expect(mockCommit.mock.calls[0]![0].messages[1].lmParameters).toMatchObject({ temperature: 0.3, stop: ['END'], reasoning: { effort: 'high' } });
  });

  it('finishes a pointer-only drop and preserves the last order', async () => {
    const wrapper = await mountModal();
    const sortable = wrapper.getComponent({ name: 'draggable' });
    const release = vi.fn();
    document.addEventListener('mouseup', release);
    using _listener = {
      [Symbol.dispose]() {
        document.removeEventListener('mouseup', release);
      },
    };

    await sortable.vm.$emit('start');
    expect(wrapper.get('[data-testid="history-apply-changes"]').attributes('disabled')).toBeDefined();
    const [first, second] = sortable.props('modelValue');
    await sortable.vm.$emit('update:modelValue', [second, first]);
    document.dispatchEvent(new Event('pointerup'));
    await vi.waitFor(() => expect(release).toHaveBeenCalledOnce());
    await nextTick();
    expect(wrapper.find('.pb-40').exists()).toBe(false);
    await wrapper.get('[data-testid="history-apply-changes"]').trigger('click');
    expect(mockCommit.mock.calls[0]![0].messages.map((entry: MessageNode) => entry.id)).toEqual([second.message.id, first.message.id]);
  });

  it('releases the drag handle even if the window loses focus before Sortable starts', async () => {
    const wrapper = await mountModal();
    const release = vi.fn();
    document.addEventListener('mouseup', release);
    using _listener = {
      [Symbol.dispose]() {
        document.removeEventListener('mouseup', release);
      },
    };

    await wrapper.get('[data-testid="history-drag-handle"]').trigger('mousedown', { button: 0 });
    expect(wrapper.find('.pb-40').exists()).toBe(false);
    window.dispatchEvent(new Event('blur'));
    expect(release).toHaveBeenCalledOnce();
    window.dispatchEvent(new Event('blur'));
    expect(release).toHaveBeenCalledOnce();
  });

  it.each(['blur', 'touchcancel'])('restores pre-drag order on %s', async event => {
    const wrapper = await mountModal();
    const sortable = wrapper.getComponent({ name: 'draggable' });
    await sortable.vm.$emit('start');
    const [first, second] = sortable.props('modelValue');
    await sortable.vm.$emit('update:modelValue', [second, first]);
    const target = event === 'blur' ? window : document;
    target.dispatchEvent(new Event(event));
    await nextTick();
    expect(wrapper.find('.pb-40').exists()).toBe(false);
    expect(sortable.props('modelValue')).toEqual([first, second]);
  });

  it('preserves new order when committing changes after drag-and-drop reordering', async () => {
    const wrapper = await mountModal();
    const draggable = wrapper.findComponent({ name: 'draggable' });
    const currentList = draggable.props('modelValue');
    const newList = [currentList[1], currentList[0]];
    await draggable.vm.$emit('update:modelValue', newList);
    await nextTick();
    // Click Apply Changes
    const buttons = wrapper.findAll('button');
    const saveButton = buttons.find(b => b.text().includes('Apply Changes'));
    await saveButton?.trigger('click');
    expect(mockCommit).toHaveBeenCalledWith({
      chatId: toChatId({ raw: 'chat-1' }),
      write: mockCaptureWrite.mock.results[0]!.value,
      messages: [
        expect.objectContaining({ parts: [expect.objectContaining({ type: "text", text: 'Msg 2' })] }),
        expect.objectContaining({ parts: [expect.objectContaining({ type: "text", text: 'Msg 1' })] }),
      ],
      systemPrompt: undefined,
      systemPromptChange: 'preserve',
    });
  });

  it('calls commitFullHistoryManipulation on save', async () => {
    const wrapper = await mountModal();
    const messageTextareas = wrapper.findAll('textarea[placeholder="Type message content..."]');
    await messageTextareas[0]!.setValue('Updated Msg 1');
    const buttons = wrapper.findAll('button');
    const saveButton = buttons.find(b => b.text().includes('Apply Changes'));
    await saveButton?.trigger('click');
    expect(mockCommit).toHaveBeenCalledWith({
      chatId: toChatId({ raw: 'chat-1' }),
      write: mockCaptureWrite.mock.results[0]!.value,
      messages: [
        expect.objectContaining({ parts: [expect.objectContaining({ type: "text", text: 'Updated Msg 1' })] }),
        expect.objectContaining({ parts: [expect.objectContaining({ type: "text", text: 'Msg 2' })] }),
      ],
      systemPrompt: undefined,
      systemPromptChange: 'preserve',
    });
    expect(wrapper.emitted().close).toBeTruthy();
  });

  it('commits system prompt changes', async () => {
    const wrapper = await mountModal();
    // 1. Select 'override'
    const overrideButton = wrapper.findAll('button').find(b => b.text().toLowerCase() === 'override');
    await overrideButton!.trigger('click');
    await nextTick();
    // 2. Set content
    const sysTextarea = wrapper.find('textarea[placeholder="Enter system prompt content..."]');
    await sysTextarea.setValue('New System Prompt');
    // 3. Save
    const saveButton = wrapper.findAll('button').find(b => b.text().includes('Apply Changes'));
    await saveButton?.trigger('click');
    expect(mockCommit).toHaveBeenCalledWith({
      chatId: toChatId({ raw: 'chat-1' }),
      write: mockCaptureWrite.mock.results[0]!.value,
      messages: [
        expect.objectContaining({ parts: [expect.objectContaining({ type: "text", text: 'Msg 1' })] }),
        expect.objectContaining({ parts: [expect.objectContaining({ type: "text", text: 'Msg 2' })] }),
      ],
      systemPrompt: { behavior: 'override', content: 'New System Prompt' },
      systemPromptChange: 'replace',
    });
  });

  it('commits system prompt CLEAR behavior', async () => {
    const wrapper = await mountModal();
    const clearButton = wrapper.findAll('button').find(b => b.text().toLowerCase() === 'clear');
    await clearButton!.trigger('click');
    await nextTick();
    const saveButton = wrapper.findAll('button').find(b => b.text().includes('Apply Changes'));
    await saveButton?.trigger('click');
    expect(mockCommit).toHaveBeenCalledWith({
      chatId: toChatId({ raw: 'chat-1' }),
      write: mockCaptureWrite.mock.results[0]!.value,
      messages: [
        expect.objectContaining({ parts: [expect.objectContaining({ type: "text", text: 'Msg 1' })] }),
        expect.objectContaining({ parts: [expect.objectContaining({ type: "text", text: 'Msg 2' })] }),
      ],
      systemPrompt: { behavior: 'override', content: null },
      systemPromptChange: 'replace',
    });
  });

  it('commits system prompt INHERIT behavior', async () => {
    mockCurrentChat.value = { ...chatFixture(), systemPrompt: { behavior: 'override', content: 'Old' } };
    const wrapper = await mountModal();
    const inheritButton = wrapper.findAll('button').find(b => b.text().toLowerCase() === 'inherit');
    await inheritButton!.trigger('click');
    await nextTick();
    const saveButton = wrapper.findAll('button').find(b => b.text().includes('Apply Changes'));
    await saveButton?.trigger('click');
    expect(mockCommit).toHaveBeenCalledWith({
      chatId: toChatId({ raw: 'chat-1' }),
      write: mockCaptureWrite.mock.results[0]!.value,
      messages: [
        expect.objectContaining({ parts: [expect.objectContaining({ type: "text", text: 'Msg 1' })] }),
        expect.objectContaining({ parts: [expect.objectContaining({ type: "text", text: 'Msg 2' })] }),
      ],
      systemPrompt: undefined,
      systemPromptChange: 'replace',
    });
  });

  it.each(['model', 'content'])('keeps the opening write when live %s changes before save', async change => {
    mockCurrentChat.value.modelId = 'temp/model';
    const wrapper = await mountModal();
    const write = mockCaptureWrite.mock.results[0]!.value;
    const baseline = readChatContentWrite({ write, id: mockCurrentChat.value.id }).baseline;
    if (change === 'model') {
      mockCurrentChat.value.modelId = 'user/saved';
    } else {
      mockCurrentChat.value.root.items.push(messageFixture({ id: 'foreign', role: 'assistant', content: 'Foreign answer', attachments: undefined }));
    }
    await wrapper.findAll('button').find(button => button.text().includes('Apply Changes'))!.trigger('click');
    expect(mockCommit.mock.calls[0]![0]).toMatchObject({ chatId: toChatId({ raw: 'chat-1' }), write });
    expect(mockCaptureWrite).toHaveBeenCalledOnce();
    expect(readChatContentWrite({ write, id: mockCurrentChat.value.id })).toMatchObject({ baseline, binding: { modelId: 'temp/model' } });
  });

  it('explains a binding conflict while preserving the edited messages and prompt', async () => {
    mockCommit.mockRejectedValueOnce(new ChatContentBindingChangedError());
    const wrapper = await mountModal();
    const message = wrapper.findAll('textarea[placeholder="Type message content..."]')[0]!;
    await message.setValue('Keep this unfinished edit');
    await wrapper.findAll('button').find(button => button.text().toLowerCase() === 'override')!.trigger('click');
    const prompt = wrapper.get('textarea[placeholder="Enter system prompt content..."]');
    await prompt.setValue('Keep this prompt');
    await wrapper.get('[data-testid="history-apply-changes"]').trigger('click');
    await flushPromises();
    const alert = wrapper.get('[data-testid="history-save-error"]');
    expect(alert.attributes('role')).toBe('alert');
    expect(alert.text()).toContain('Your edits remain here');
    expect(alert.text()).toContain('closing and reopening');
    expect((message.element as HTMLTextAreaElement).value).toBe('Keep this unfinished edit');
    expect((prompt.element as HTMLTextAreaElement).value).toBe('Keep this prompt');
    expect(wrapper.emitted('close')).toBeUndefined();
    expect(wrapper.find('[inert]').exists()).toBe(false);
    expect(wrapper.get('[data-testid="history-apply-changes"]').attributes('disabled')).toBeUndefined();
    await wrapper.setProps({ isOpen: false });
    await wrapper.setProps({ isOpen: true });
    expect(wrapper.find('[data-testid="history-save-error"]').exists()).toBe(false);
  });

  it('does not publish a binding conflict from an older editing session into a reopened dialog', async () => {
    const pending = Promise.withResolvers<HistoryEditResult>();
    using cleanup = {
      [Symbol.dispose]() {
        pending.resolve('saved');
      },
    };
    void cleanup;
    mockCommit.mockReturnValueOnce(pending.promise);
    const wrapper = await mountModal();
    await wrapper.get('[data-testid="history-apply-changes"]').trigger('click');
    await wrapper.setProps({ isOpen: false });
    await wrapper.setProps({ isOpen: true });
    pending.reject(new ChatContentBindingChangedError());
    await flushPromises();
    expect(wrapper.find('[data-testid="history-save-error"]').exists()).toBe(false);
    expect(wrapper.emitted('close')).toBeUndefined();
    expect(wrapper.find('[inert]').exists()).toBe(false);
  });

  it('shows a non-binding save failure and keeps the draft', async () => {
    const failure = new Error('content storage failure');
    using log = vi.spyOn(console, 'error').mockImplementation(() => {});
    mockCommit.mockRejectedValueOnce(failure);
    const wrapper = mount(HistoryManipulationModal, {
      props: { isOpen: false },
    });
    wrappers.push(wrapper);
    await wrapper.setProps({ isOpen: true });
    await wrapper.get('[data-testid="history-apply-changes"]').trigger('click');
    await flushPromises();
    expect(log).toHaveBeenCalledWith('Unable to save edited history:', failure);
    expect(wrapper.get('[data-testid="history-save-error"]').text()).toContain('Your draft is kept.');
    expect(wrapper.emitted('close')).toBeUndefined();
    expect(wrapper.get('[data-testid="history-apply-changes"]').attributes('disabled')).toBeUndefined();
  });

  it('emits close on discard', async () => {
    const wrapper = await mountModal();
    const buttons = wrapper.findAll('button');
    const discardButton = buttons.find(b => b.text().includes('Discard'));
    await discardButton?.trigger('click');
    expect(wrapper.emitted().close).toBeTruthy();
  });

  it('renders empty state when no messages and can add first message', async () => {
    mockActiveMessages.value = [];
    const wrapper = await mountModal();
    expect(wrapper.text()).toContain('Forge empty history');
    const addButton = wrapper.find('button:has(.lucide-plus)');
    await addButton.trigger('click');
    await nextTick();
    const messageTextareas = wrapper.findAll('textarea[placeholder="Type message content..."]');
    expect(messageTextareas.length).toBe(1);
    expect((messageTextareas[0]!.element as HTMLTextAreaElement).value).toBe('');
    expect(wrapper.find('[data-testid="role-label"]').text()).toBe('User');
  });

  it('predicts roles correctly when inserting messages (alternating role heuristic)', async () => {
    mockActiveMessages.value = [
      messageFixture({ id: '1', role: 'user', content: 'U1', attachments: undefined }),
      messageFixture({ id: '2', role: 'assistant', content: 'A1', attachments: undefined }),
    ];
    const wrapper = await mountModal();
    const addButtons = wrapper.findAll('button[title="Add Message After"]');
    await addButtons[0]!.trigger('click');
    await nextTick();
    let labels = wrapper.findAll('[data-testid="role-label"]');
    expect(labels[1]!.text()).toBe('Assistant');
    const newAddButtons = wrapper.findAll('button[title="Add Message After"]');
    await newAddButtons[2]!.trigger('click');
    await nextTick();
    labels = wrapper.findAll('[data-testid="role-label"]');
    expect(labels[3]!.text()).toBe('User');
  });

  it('predicts role correctly when inserting at the beginning', async () => {
    mockActiveMessages.value = [
      messageFixture({ id: '1', role: 'user', content: 'U1', attachments: undefined }),
    ];
    const wrapper = await mountModal();
    const buttons = wrapper.findAll('button');
    const appendButton = buttons.find(b => b.text().includes('Append Message'));
    await appendButton!.trigger('click');
    await nextTick();
    const labels = wrapper.findAll('[data-testid="role-label"]');
    expect(labels[1]!.text()).toBe('Assistant');
  });

  it('loads existing attachments and shows previews', async () => {
    const mockAtt: Attachment = { id: toAttachmentId({ raw: 'att-1' }), binaryObjectId: toBinaryObjectId({ raw: 'binary-1' }), status: 'persisted', originalName: 'test.png', mimeType: 'image/png', size: 100, uploadedAt: Date.now() };
    mockActiveMessages.value = [
      messageFixture({ id: '1', role: 'user', content: 'Msg 1', attachments: [mockAtt] }),
    ];
    const mockCreateObjectURL = vi.fn().mockReturnValue('blob:test-persisted');
    global.URL.createObjectURL = mockCreateObjectURL;
    // Manual mock for this test
    const mockGetFile = vi.fn().mockResolvedValue(new Blob([''], { type: 'image/png' }));
    storageService.getFile = mockGetFile;
    const wrapper = await mountModal();
    expect(wrapper.find('img').exists()).toBe(true);
    expect(wrapper.find('img').attributes('src')).toBe('blob:test-persisted');
    notifyBinaryObjectDeletion({ storage: storageService, binaryObjectId: mockAtt.binaryObjectId });
    await nextTick();
    expect(wrapper.find('img').exists()).toBe(false);
    expect(mockGetFile).toHaveBeenCalledTimes(1);
  });

  it('can add attachments via file input', async () => {
    const mockCreateObjectURL = vi.fn().mockReturnValue('blob:test-upload');
    global.URL.createObjectURL = mockCreateObjectURL;
    const wrapper = await mountModal();
    const fileInput = wrapper.find('input[type="file"]');
    const file = new File([''], 'test.png', { type: 'image/png' });
    Object.defineProperty(fileInput.element, 'files', {
      value: [file],
    });
    await fileInput.trigger('change');
    await nextTick();
    expect(wrapper.find('img').exists()).toBe(true);
    expect(wrapper.find('img').attributes('src')).toBe('blob:test-upload');
  });

  it('can remove attachments', async () => {
    const mockAtt: Attachment = { id: toAttachmentId({ raw: 'att-1' }), binaryObjectId: toBinaryObjectId({ raw: 'binary-1' }), status: 'memory', blob: new Blob(['']), originalName: 'test.png', mimeType: 'image/png', size: 100, uploadedAt: Date.now() };
    mockActiveMessages.value = [
      messageFixture({ id: '1', role: 'user', content: 'Msg 1', attachments: [mockAtt] }),
    ];
    const mockRevokeObjectURL = vi.fn();
    global.URL.revokeObjectURL = mockRevokeObjectURL;
    const wrapper = await mountModal();
    expect(wrapper.find('img').exists()).toBe(true);
    const removeAttButton = wrapper.get('[data-testid="remove-history-attachment"]');
    await removeAttButton.trigger('click');
    await nextTick();
    expect(wrapper.find('img').exists()).toBe(false);
  });

  it('can paste images into a message', async () => {
    const mockCreateObjectURL = vi.fn().mockReturnValue('blob:test');
    global.URL.createObjectURL = mockCreateObjectURL;
    const wrapper = await mountModal();
    const messageTextareas = wrapper.findAll('textarea[placeholder="Type message content..."]');
    const messageTextarea = messageTextareas[0];
    const file = new File([''], 'test.png', { type: 'image/png' });
    await messageTextarea!.trigger('paste', {
      clipboardData: {
        items: [
          {
            type: 'image/png',
            getAsFile: () => file,
          },
        ],
      },
    });
    await nextTick();
    expect(wrapper.find('img').exists()).toBe(true);
  });

  it('keeps every selected part, tool result, timestamp and interruption on a no-op edit', async () => {
    const assistant: MessageNode = {
      ...messageFixture({ id: '2', role: 'assistant', content: '', attachments: undefined }),
      role: 'assistant',
      createdAt: 0,
      interruption: { type: 'error', message: '保存された日本語' },
      parts: [
        { type: 'reasoning', text: '  R\n', completeness: 'complete' },
        { type: 'text', text: '', completeness: 'complete' },
        { type: 'text', text: '<think>literal</think>A ', completeness: 'partial' },
        { type: 'tool_call', toolCall: { id: toToolCallId({ raw: 'call-1' }), type: 'function', function: { name: 'f', arguments: '{ "x": 1 }' } } },
      ],
    };
    const tool: MessageNode = { id: toMessageId({ raw: 'tool' }), role: 'tool', createdAt: 3, modelId: undefined, lmParameters: undefined, parts: [{ type: 'tool_result', result: { toolCallId: toToolCallId({ raw: 'call-1' }), status: 'success', content: { type: 'text', text: '  done\n' } } }], replies: { items: [] } };
    mockActiveMessages.value = [mockActiveMessages.value[0]!, assistant, tool];
    const original = mockActiveMessages.value.map(message => copyMessageWithoutReplies({ message }));
    const wrapper = await mountModal();
    expect(wrapper.findAll('[data-testid="role-label"]').map(label => label.text())).toEqual(['User', 'Assistant', 'Tool']);
    expect(wrapper.findAll('[data-testid="history-parts"]')).toHaveLength(3);
    const callElement = wrapper.get('[data-testid="history-part-tool_call"]');
    expect(callElement.text()).toContain('Tool call');
    expect(callElement.get('textarea').element.value).toBe('{ "x": 1 }');
    const roleButtons = wrapper.findAll('button[title="Switch Role"]');
    expect(roleButtons[1]!.attributes('disabled')).toBeDefined();
    expect(roleButtons[2]!.attributes('disabled')).toBeDefined();
    expect(wrapper.findAll('button[title="Copy Message"]')[1]!.attributes('disabled')).toBeUndefined();
    await wrapper.findAll('button').find(button => button.text().includes('Apply Changes'))!.trigger('click');
    expect(mockCommit.mock.calls[0]![0].messages).toEqual(original);
    expect(mockActiveMessages.value.map(message => copyMessageWithoutReplies({ message }))).toEqual(original);
  });

  it('edits each text part without folding reasoning, trimming text, or promoting partial', async () => {
    mockActiveMessages.value = [{
      ...messageFixture({ id: '2', role: 'assistant', content: '', attachments: undefined }),
      role: 'assistant',
      interruption: { type: 'cancelled' },
      parts: [
        { type: 'reasoning', text: 'R', completeness: 'complete' },
        { type: 'text', text: 'first', completeness: 'complete' },
        { type: 'text', text: 'second', completeness: 'partial' },
      ],
    }];
    const wrapper = await mountModal();
    const textareas = wrapper.findAll('textarea[placeholder="Type message content..."]');
    expect(textareas).toHaveLength(2);
    const edited = `\
  <think>literal edit</think>\\r
🙂`;
    await textareas[1]!.setValue(edited);
    await wrapper.findAll('button').find(button => button.text().includes('Apply Changes'))!.trigger('click');
    const saved = mockCommit.mock.calls[0]![0].messages[0];
    expect(saved.parts).toEqual([
      { type: 'reasoning', text: 'R', completeness: 'complete' },
      { type: 'text', text: 'first', completeness: 'complete' },
      // HTML textareas normalize CRLF on input; the application does not trim the resulting value.
      { type: 'text', text: edited.replace('\r\n', '\n'), completeness: 'partial' },
    ]);
    expect(saved.interruption).toEqual({ type: 'cancelled' });
    expect(mockActiveMessages.value[0]!.parts[2]).toMatchObject({ text: 'second' });
  });

  it('duplicates independent parts and leaves attachments on users with role switching disabled', async () => {
    const attachment: Attachment = { id: toAttachmentId({ raw: 'att' }), binaryObjectId: toBinaryObjectId({ raw: 'bin' }), originalName: 'x.png', mimeType: 'image/png', size: 1, uploadedAt: 1, status: 'memory', blob: new Blob(['x']) };
    mockActiveMessages.value = [messageFixture({ id: '1', role: 'user', content: 'A', attachments: [attachment] })];
    const wrapper = await mountModal();
    expect(wrapper.find('button[title="Switch Role"]').attributes('disabled')).toBeDefined();
    await wrapper.find('button[title="Copy Message"]').trigger('click');
    const areas = wrapper.findAll('textarea[placeholder="Type message content..."]');
    await areas[1]!.setValue('B');
    await wrapper.findAll('[data-testid="remove-history-attachment"]')[1]!.trigger('click');
    await wrapper.findAll('button').find(button => button.text().includes('Apply Changes'))!.trigger('click');
    const saved = mockCommit.mock.calls[0]![0].messages;
    expect(saved[0].parts).toHaveLength(2);
    expect(saved[1].parts).toHaveLength(1);
    expect(saved[0].parts[0].text).toBe('A');
    expect(saved[1].parts[0].text).toBe('B');
    expect(mockActiveMessages.value[0]!.parts).toHaveLength(2);
  });

  it('removes only the selected occurrence when attachments share the same binary and identity', async () => {
    const attachment: Attachment = { id: toAttachmentId({ raw: 'att' }), binaryObjectId: toBinaryObjectId({ raw: 'bin' }), originalName: 'x.png', mimeType: 'image/png', size: 1, uploadedAt: 1, status: 'memory', blob: new Blob(['x']) };
    const message = messageFixture({ id: '1', role: 'user', content: 'A', attachments: [attachment, attachment] });
    if (message.role !== 'user') {
      throw new Error('Expected user fixture.');
    }
    message.parts.splice(2, 0, { type: 'text', text: 'between', completeness: 'complete' });
    mockActiveMessages.value = [message];
    const wrapper = await mountModal();
    await wrapper.findAll('[data-testid="remove-history-attachment"]')[1]!.trigger('click');
    await wrapper.findAll('button').find(button => button.text().includes('Apply Changes'))!.trigger('click');
    const saved = mockCommit.mock.calls[0]![0].messages[0];
    expect(saved.parts).toEqual(message.parts.slice(0, 3));
    expect(message.parts).toHaveLength(4);
  });

  it('keeps the original draft after switching to a different chat', async () => {
    const wrapper = await mountModal();
    mockCurrentChat.value = { ...chatFixture(), id: toChatId({ raw: 'other-chat' }) };
    await wrapper.findAll('button').find(button => button.text().includes('Apply Changes'))!.trigger('click');
    expect(mockCommit).not.toHaveBeenCalled();
    expect(wrapper.get('[data-testid="history-save-error"]').text()).toContain('The chat changed');
    expect(wrapper.findAll('[data-testid="edit-textarea"]')).toHaveLength(2);
  });

  it('retries only the system prompt after the branch has been saved', async () => {
    mockCommit.mockResolvedValueOnce('saved_without_system_prompt');
    const wrapper = await mountModal();
    await wrapper.findAll('button').find(button => button.text().toLowerCase() === 'clear')!.trigger('click');
    await wrapper.get('[data-testid="history-apply-changes"]').trigger('click');
    await flushPromises();
    expect(wrapper.get('[data-testid="history-save-error"]').text()).toContain('The branch was saved.');
    expect(mockCommit.mock.calls[0]![0].messages).toHaveLength(2);
    await wrapper.get('[data-testid="history-apply-changes"]').trigger('click');
    expect(mockCommit.mock.calls[1]![0]).toMatchObject({ messages: [], systemPromptChange: 'replace' });
    expect(wrapper.emitted('close')).toHaveLength(1);
  });

  it('does not close a reopened dialog when an earlier save settles', async () => {
    let finish!: () => void;
    mockCommit.mockImplementationOnce(() => new Promise<HistoryEditResult>(resolve => {
      finish = () => resolve('saved');
    }));
    const wrapper = await mountModal();
    await wrapper.findAll('button').find(button => button.text().includes('Apply Changes'))!.trigger('click');
    expect(wrapper.find('[inert]').exists()).toBe(true);
    await wrapper.setProps({ isOpen: false });
    await wrapper.setProps({ isOpen: true });
    finish();
    await nextTick();
    await nextTick();
    expect(wrapper.emitted('close')).toBeUndefined();
  });

  it('does not publish or leak a persisted preview after removal and unmount', async () => {
    let finish!: (blob: Blob) => void;
    storageService.getFile = vi.fn(() => new Promise<Blob>(resolve => {
      finish = resolve;
    }));
    const attachment: Attachment = { id: toAttachmentId({ raw: 'att' }), binaryObjectId: toBinaryObjectId({ raw: 'bin' }), originalName: 'x.png', mimeType: 'image/png', size: 1, uploadedAt: 1, status: 'persisted' };
    mockActiveMessages.value = [messageFixture({ id: '1', role: 'user', content: 'A', attachments: [attachment] })];
    const wrapper = await mountModal();
    await wrapper.get('[data-testid="remove-history-attachment"]').trigger('click');
    wrapper.unmount();
    finish(new Blob(['x']));
    await nextTick();
    await nextTick();
    expect(URL.createObjectURL).not.toHaveBeenCalled();
  });

  it('keeps attachment actions visible but prevents attaching media to assistant or tool rows', async () => {
    const wrapper = await mountModal();
    expect(wrapper.findAll('[data-testid="history-attach-media"]')[1]!.attributes('disabled')).toBeDefined();
    await wrapper.findAll('textarea[placeholder="Type message content..."]')[1]!.trigger('paste', { clipboardData: { items: [{ type: 'image/png', getAsFile: () => new File(['x'], 'x.png', { type: 'image/png' }) }] } });
    expect(wrapper.findAll('img')).toHaveLength(0);
  });
});

function messageFixture({ id, role, content, attachments }: { id: string; role: 'user' | 'assistant'; content: string; attachments: Attachment[] | undefined }): MessageNode {
  const common = { id: toMessageId({ raw: id }), createdAt: 1, replies: { items: [] }, modelId: undefined, lmParameters: cloneLmParameters({ lmParameters: EMPTY_LM_PARAMETERS }) };
  const body = { type: 'text', text: content, completeness: 'complete' } as const;
  switch (role) {
  case 'user': return { ...common, role, parts: [body, ...(attachments ?? []).map(attachment => ({ type: 'attachment' as const, attachment }))] };
  case 'assistant': return { ...common, role, parts: [body], interruption: undefined };
  default: {
    const _ex: never = role;
    throw new Error('Unexpected role: ' + _ex);
  }
  }
}

function chatFixture(): Chat {
  return { id: toChatId({ raw: 'chat-1' }), title: 'Chat', createdAt: 1, updatedAt: 1, root: { items: [] }, currentLeafId: undefined, systemPrompt: undefined, debugEnabled: false };
}
