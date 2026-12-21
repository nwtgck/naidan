import { computed, ref } from 'vue';
import { mount, flushPromises } from '@vue/test-utils';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import MessageItem from './MessageItem.vue';
import MessageEditToolResult from './MessageEditToolResult.vue';
import MessageEditAttachment from './MessageEditAttachment.vue';
import SettingsSelect from './SettingsSelect.vue';
import ModelSelector from './ModelSelector.vue';
import { storageService } from '@/storage/service';
import MessageThinking from './MessageThinking.vue';
import MessageActions from './MessageActions.vue';
import type { AssistantMessageNode } from '@/01-models/types';
import { toAttachmentId, toBinaryObjectId, toChatId, toMessageId, toToolCallId } from '@/01-models/ids';
import { ensureAllStringsForTest } from '@/strings/utils.test-support';
import { useChatDisplayFlow } from '@/composables/useChatDisplayFlow';
import type { Attachment, Chat, UserMessageNode } from '@/01-models/types';
import type { MessageEditSubmission } from '@/composables/chat/chat-scoped/chat-history-flow';
import type { ToolExecutionResult } from '@/01-models/tool';
import { createChatContentWrite } from '@/storage/service/chat-content-binding';
import { LocalStorageProvider } from '@/storage/service/local-storage';

vi.mock('@/storage/service', async () => ({ storageService: (await import('@/storage/service/binary-object-reads.test-support')).withBinaryObjectReads({ storage: { subscribeLocalModelPromotions: vi.fn(() => () => {}), getFile: vi.fn().mockResolvedValue(null), getBinaryObject: vi.fn().mockResolvedValue(null), subscribeToChanges: vi.fn().mockReturnValue(() => {}) } }) }));

function assistant({ parts, interruption }: { parts: AssistantMessageNode['parts'], interruption: AssistantMessageNode['interruption'] }): AssistantMessageNode {
  return { id: toMessageId({ raw: 'a' }), role: 'assistant', parts, interruption, createdAt: 1, modelId: undefined, lmParameters: undefined, replies: { items: [] } };
}

beforeEach(async () => {
  await ensureAllStringsForTest({ locale: 'en' });
});

describe('message parts UI boundaries', () => {
  it('shows volatile tool arguments without adding content or a result to the message', async () => {
    const message = assistant({ parts: [], interruption: undefined });
    const wrapper = mount(MessageItem, {
      props: {
        endpoint: undefined,
        chatId: toChatId({ raw: 'c' }),
        message,
        mode: 'tool_calls',
        isGenerating: true,
        toolCallDrafts: [{ partId: 'call-0', index: 0, beforePartIndex: 0, name: 'shell_execute', arguments: '{"shell_script":"echo hello' }],
      },
    });
    expect(wrapper.get('[data-testid="tool-call-draft"]').text()).toContain('Generating tool call…');
    expect(wrapper.get('[data-testid="tool-call-draft-arguments"]').text()).toContain('$ echo hello');
    expect(message.parts).toEqual([]);
    expect(wrapper.find('[data-testid="message-content"]').exists()).toBe(false);
    await wrapper.setProps({ toolCallDrafts: [] });
    expect(wrapper.find('[data-testid="tool-call-draft"]').exists()).toBe(false);
    expect(message.parts).toEqual([]);
    wrapper.unmount();
  });

  it('renders a recorded Japanese error unchanged under an English UI', () => {
    const message = assistant({ parts: [], interruption: { type: 'error', message: '通信に失敗しました。' } });
    const wrapper = mount(MessageItem, { props: { endpoint: undefined, chatId: toChatId({ raw: 'c' }), message } });
    expect(wrapper.find('[data-testid="error-message"]').text()).toContain('通信に失敗しました。');
    expect(message.parts).toEqual([]);
    wrapper.unmount();
  });

  it('keeps saved browser runtime details collapsed without changing the recorded error', async () => {
    const recorded = `\
llama.cpp browser: runtime-error
Native runtime output:
error loading model: key not found`;
    const message = assistant({ parts: [], interruption: { type: 'error', message: recorded } });
    const wrapper = mount(MessageItem, { props: { endpoint: undefined, chatId: toChatId({ raw: 'c' }), message } });
    using _cleanup = {
      [Symbol.dispose]() {
        wrapper.unmount();
      },
    };
    expect(wrapper.get('[data-testid="llama-error-summary-row"]').text()).toContain('llama.cpp browser: runtime-error');
    expect(wrapper.find('[data-testid="llama-error-details-text"]').exists()).toBe(false);
    await wrapper.get('[data-testid="llama-error-details-toggle"]').trigger('click');
    expect(wrapper.get('[data-testid="llama-error-details-text"]').text()).toContain('error loading model: key not found');
    expect(message.interruption).toEqual({ type: 'error', message: recorded });
  });

  it('does not split another provider multiline error into a browser runtime detail', () => {
    const recorded = `\
Other provider failed
Keep this second line`;
    const message = assistant({ parts: [], interruption: { type: 'error', message: recorded } });
    const wrapper = mount(MessageItem, { props: { endpoint: undefined, chatId: toChatId({ raw: 'c' }), message } });
    using _cleanup = {
      [Symbol.dispose]() {
        wrapper.unmount();
      },
    };
    expect(wrapper.get('[data-testid="error-message"]').text()).toContain(recorded);
    expect(wrapper.find('[data-testid="llama-error-details-toggle"]').exists()).toBe(false);
  });

  it('a cancelled native partial is displayed without a running border or a fabricated tag', () => {
    const message = assistant({ parts: [{ type: 'reasoning', text: '  途中の理由', completeness: 'partial' }], interruption: { type: 'cancelled' } });
    const wrapper = mount(MessageItem, { props: { endpoint: undefined, chatId: toChatId({ raw: 'c' }), message, mode: 'thinking' } });
    expect(wrapper.findComponent(MessageThinking).exists()).toBe(true);
    expect(wrapper.find('.thinking-gradient-border').exists()).toBe(false);
    expect(message.parts[0]).toEqual({ type: 'reasoning', text: '  途中の理由', completeness: 'partial' });
    wrapper.unmount();
  });

  it('copy raw uses the original text instead of the read-only thinking projection', async () => {
    const raw = '<think> R </think> Answer\n';
    const message = assistant({ parts: [{ type: 'text', text: raw, completeness: 'complete' }], interruption: undefined });
    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, 'clipboard', { value: { writeText }, configurable: true });
    const wrapper = mount(MessageActions, { props: { chatId: toChatId({ raw: 'c' }), message, isImageResponse: false, isUser: false, isGenerating: false, speechText: 'Answer', displayContent: 'Answer', showExtensions: false }, attachTo: document.body });
    await wrapper.find('[data-testid="message-more-actions-button"]').trigger('click');
    await flushPromises();
    const rawButton = document.body.querySelector<HTMLButtonElement>('[data-testid="copy-raw-button"]');
    expect(rawButton).not.toBeNull();
rawButton!.click();
await flushPromises();
expect(writeText).toHaveBeenCalledWith(raw);
expect(message.parts[0]).toMatchObject({ text: raw });
wrapper.unmount();
  });

  it('empty earlier text becoming visible does not change the later reasoning identity', () => {
    const message = assistant({ parts: [{ type: 'text', text: '', completeness: 'partial' }, { type: 'reasoning', text: 'R', completeness: 'partial' }], interruption: undefined });
    const chat = ref({ id: toChatId({ raw: 'c' }), root: { items: [message] }, currentLeafId: message.id } as Chat);
    const { chatFlow } = useChatDisplayFlow({ getToolCallDrafts: undefined, chat: computed(() => chat.value), isProcessing: () => true });
    const first = chatFlow.value[0];
    expect(first?.type).toBe('message');
    const node = chat.value.root.items[0];
    const part = node?.parts[0];
    if (part?.type !== 'text') {
      throw new Error('Missing test part.');
    }
    part.text = 'A';
    const second = chatFlow.value[1];
    expect(second?.type === 'message' && second.key).toBe(first?.type === 'message' && first.key);
  });

  it('edits a historical tool call regardless of the tool schema and leaves the original intact', async () => {
    const message = assistant({
      parts: [
        { type: 'text', text: 'answer', completeness: 'complete' },
        { type: 'tool_call', toolCall: { id: toToolCallId({ raw: 'old-id' }), type: 'function', function: { name: 'old-function', arguments: '{ "old_param": 2 }' } } },
      ],
      interruption: undefined,
    });
    const submit = vi.fn();
    const wrapper = mount(MessageItem, {
      props: { endpoint: undefined, chatId: toChatId({ raw: 'tools' }), message, beginEdit: () => undefined, onEditDraft: submit },
    });
    using _wrapper = {
      [Symbol.dispose]() {
        wrapper.unmount();
      },
    };
    await wrapper.get('[data-testid="edit-message-button"]').trigger('click');
    const call = wrapper.get('[data-part-kind="tool_call"]');
    const [id, name] = call.findAll('input');
    await id!.setValue('call-edited');
    await name!.setValue('renamed-tool');
    await call.get('textarea').setValue('{  "different_version": true  }');
    await wrapper.get('[data-testid="save-edit"]').trigger('click');
    expect(submit).toHaveBeenCalledWith(expect.objectContaining({
      action: 'save',
      message: expect.objectContaining({
        parts: [
          { type: 'text', text: 'answer', completeness: 'complete' },
          { type: 'tool_call', toolCall: { id: 'call-edited', type: 'function', function: { name: 'renamed-tool', arguments: '{  "different_version": true  }' } } },
        ],
      }),
    }));
    expect(message.parts[1]).toMatchObject({ toolCall: { id: 'old-id', function: { name: 'old-function' } } });
  });

  it('selects save in the split menu without executing and preserves replacement files across a local reload', async () => {
    const chatId = toChatId({ raw: 'replace-test' });
    const original = new File(['original'], 'original.txt', { type: 'text/plain' });
    const replacement = new File(['new content'], 'replacement.txt', { type: 'text/plain' });
    const message: UserMessageNode = {
      id: toMessageId({ raw: 'u' }),
      role: 'user',
      createdAt: 1,
      lmParameters: undefined,
      modelId: undefined,
      replies: { items: [] },
      parts: [
        { type: 'text', text: 'original text', completeness: 'complete' },
        { type: 'attachment', attachment: { id: toAttachmentId({ raw: 'original-id' }), binaryObjectId: toBinaryObjectId({ raw: 'original-bin' }), originalName: original.name, mimeType: original.type, size: original.size, uploadedAt: 1, status: 'memory', blob: original } },
      ],
    };
    const beginEdit = () => createChatContentWrite({ id: chatId, content: { root: { items: [message] }, currentLeafId: message.id }, binding: undefined, isCurrent: () => true });
    const submit = vi.fn<(request: MessageEditSubmission) => void>();
    const wrapper = mount(MessageItem, { attachTo: document.body, props: { endpoint: undefined, chatId, message, beginEdit, onEditDraft: submit } });
    using _wrapper = {
      [Symbol.dispose]() {
        wrapper.unmount();
      },
    };

    await wrapper.get('[data-testid="edit-message-button"]').trigger('click');
    expect(wrapper.findAll('[data-part-kind]').map(part => part.attributes('data-part-kind'))).toEqual(['attachment', 'text']);
    await wrapper.get('[data-testid="clear-edit-content"]').trigger('click');
    const attachment = wrapper.get('[data-part-kind="attachment"]');
    await attachment.get('[data-testid="edit-part-actions"]').trigger('click');
    const input = attachment.get('input[type=file]');
    Object.defineProperty(input.element, 'files', { value: [replacement] });
    await input.trigger('change');

    await wrapper.get('[data-testid="edit-branch-options"]').trigger('click');
    await flushPromises();
    const dismiss = document.querySelector<HTMLDivElement>('[data-testid="edit-branch-dismiss"]');
    expect(dismiss).not.toBeNull();
    dismiss?.click();
    await flushPromises();
    expect(document.querySelector('[data-testid="edit-branch-dismiss"]')).toBeNull();
    await wrapper.get('[data-testid="edit-branch-options"]').trigger('click');
    await flushPromises();
    const choice = document.querySelectorAll<HTMLButtonElement>('[data-testid="edit-branch-choice"]')[1]!;
    expect(choice.textContent).toContain('Save & Branch');
    choice.click();
    await flushPromises();
    expect(submit).not.toHaveBeenCalled();

    await wrapper.get('[data-testid="save-edit"]').trigger('click');
    const request = submit.mock.calls[0]![0];
    expect(request.action).toBe('save');
    const edited = request.message.parts[1];
    const old = message.parts[1];
    if (edited?.type !== 'attachment' || old?.type !== 'attachment') {
      throw new Error('Expected attachment in each branch');
    }
    expect(edited.attachment).toMatchObject({ originalName: 'replacement.txt', blob: replacement });
    expect(edited.attachment.id).not.toBe(old.attachment.id);
    expect(edited.attachment.binaryObjectId).not.toBe(old.attachment.binaryObjectId);
    expect(request.message.parts[0]).toMatchObject({ type: 'text', text: '' });
    const saved = { ...request.message, id: toMessageId({ raw: 'edited' }) };
    const provider = new LocalStorageProvider();
    using _storage = {
      [Symbol.dispose]() {
        localStorage.clear();
      },
    };
    await provider.saveChatContent({ id: chatId, content: { root: { items: [message, saved] }, currentLeafId: saved.id } });
    const content = await provider.loadChatContent({ id: chatId });
    const beforeReload = content?.root.items[0]?.parts[1];
    const afterReload = content?.root.items[1]?.parts[1];
    if (beforeReload?.type !== 'attachment' || beforeReload.attachment.status !== 'memory' || afterReload?.type !== 'attachment' || afterReload.attachment.status !== 'memory') {
      throw new Error('Expected both local attachment bodies after reloading');
    }
    expect(beforeReload.attachment.blob).toBe(original);
    expect(afterReload.attachment.blob).toBe(replacement);
    request.complete({ outcome: 'saved' });
  });

  it('allows a user draft during generation and leaves the running response alone on cancel', async () => {
    const chatId = toChatId({ raw: 'streaming-edit' });
    const message: UserMessageNode = {
      id: toMessageId({ raw: 'u' }),
      role: 'user',
      createdAt: 1,
      lmParameters: undefined,
      modelId: undefined,
      replies: { items: [] },
      parts: [{ type: 'text', text: 'question', completeness: 'complete' }],
    };
    const beginEdit = () => createChatContentWrite({ id: chatId, content: { root: { items: [message] }, currentLeafId: message.id }, binding: undefined, isCurrent: () => true });
    const onEditDraft = vi.fn<(request: MessageEditSubmission) => void>();
    const wrapper = mount(MessageItem, { props: { endpoint: undefined, chatId, message, beginEdit, isProcessing: true, onEditDraft } });
    using _component = { [Symbol.dispose]: () => wrapper.unmount() };
    await wrapper.get('[data-testid="edit-message-button"]').trigger('click');
    expect(wrapper.get('[data-testid="edit-stops-processing"]').text()).toContain('Saving or sending');
    await wrapper.get('[data-testid="edit-textarea"]').setValue('draft');
    await wrapper.get('[data-testid="cancel-edit"]').trigger('click');
    expect(onEditDraft).not.toHaveBeenCalled();
    expect(wrapper.emitted('abort')).toBeUndefined();
    await wrapper.get('[data-testid="edit-message-button"]').trigger('click');
    expect(wrapper.get<HTMLTextAreaElement>('[data-testid="edit-textarea"]').element.value).toBe('question');
    await wrapper.setProps({ isProcessing: false });
    expect(wrapper.find('[data-testid="edit-stops-processing"]').exists()).toBe(false);
    await wrapper.get('[data-testid="cancel-edit"]').trigger('click');
    await wrapper.setProps({ message: assistant({ parts: [], interruption: undefined }), isProcessing: true });
    expect(wrapper.find('[data-testid="edit-message-button"]').exists()).toBe(false);
  });

  it('restores a failed edit after returning to a message while its save was pending', async () => {
    const chatId = toChatId({ raw: 'pending-test' });
    const message = assistant({ parts: [{ type: 'text', text: 'original', completeness: 'complete' }], interruption: undefined });
    const beginEdit = vi.fn(() => createChatContentWrite({ id: chatId, content: { root: { items: [message] }, currentLeafId: message.id }, binding: undefined, isCurrent: () => true }));
    const onEditDraft = vi.fn<(request: MessageEditSubmission) => void>();
    const props = { endpoint: undefined, chatId, message, beginEdit, onEditDraft };
    const first = mount(MessageItem, { props });
    await first.get('[data-testid="edit-message-button"]').trigger('click');
    await first.get('[data-testid="edit-textarea"]').setValue('keep my draft');
    await first.get('[data-testid="save-edit"]').trigger('click');
    first.unmount();
    const second = mount(MessageItem, { props });
    using _wrapper = {
      [Symbol.dispose]() {
        second.unmount();
      },
    };
    expect(second.find('[data-testid="edit-message-button"]').exists()).toBe(false);
    onEditDraft.mock.calls[0]![0].complete({ outcome: 'failed' });
    await flushPromises();
    await second.get('[data-testid="edit-message-button"]').trigger('click');
    expect(beginEdit).toHaveBeenCalledOnce();
    expect(second.get<HTMLTextAreaElement>('[data-testid="edit-textarea"]').element.value).toBe('keep my draft');
    expect(second.get('[role="alert"]').text()).toContain('Your draft is kept.');
    await second.get('[data-testid="cancel-edit"]').trigger('click');
  });

  it('keeps a binary tool result when its advanced editor closes without a text change', async () => {
    const read = Promise.withResolvers<Blob>();
    vi.mocked(storageService.getFile).mockReturnValueOnce(read.promise);
    const id = toBinaryObjectId({ raw: 'tool-bin' });
    const result = { toolCallId: toToolCallId({ raw: 'old-call' }), status: 'success' as const, content: { type: 'binary_object' as const, id } };
    const wrapper = mount(MessageEditToolResult, { props: { modelValue: result } });
    using _wrapper = {
      [Symbol.dispose]() {
        wrapper.unmount();
      },
    };
    const open = wrapper.get('[data-testid="tool-result-advanced"]');
    expect(open.attributes('disabled')).toBeDefined();
    read.resolve(Object.assign(new Blob(['stored']), { text: async () => 'stored' }));
    await flushPromises();
    expect(open.attributes('disabled')).toBeUndefined();
    await open.trigger('click');
    const request = wrapper.emitted<{ value: string, apply: ({ value }: { value: string }) => void }[]>('advanced')![0]![0]!;
    expect(request.value).toBe('stored');
    request.apply({ value: 'stored' });
    expect(wrapper.emitted('update:modelValue')).toBeUndefined();
    request.apply({ value: 'changed' });
    expect(wrapper.emitted('update:modelValue')?.[0]?.[0]).toEqual({ ...result, content: { type: 'text', text: 'changed' } });
  });

  it('restores the result body and code on returning to error after reopening the editor', async () => {
    const result = {
      toolCallId: toToolCallId({ raw: 'failed-call' }),
      status: 'error' as const,
      error: { code: 'timeout' as const, message: { type: 'binary_object' as const, id: toBinaryObjectId({ raw: 'result-file' }) } },
    };
    let wrapper = mount(MessageEditToolResult, { props: { modelValue: result } });
    using _wrapper = {
      [Symbol.dispose]() {
        wrapper.unmount();
      },
    };
    for (const status of ['executing', 'success', 'error']) {
      wrapper.getComponent(SettingsSelect).vm.$emit('update:modelValue', status);
      const updated = wrapper.emitted<[ToolExecutionResult]>('update:modelValue')!.at(-1)![0];
      wrapper.unmount();
      wrapper = mount(MessageEditToolResult, { props: { modelValue: updated } });
    }
    expect(wrapper.props('modelValue')).toEqual(result);
    await wrapper.setProps({ readOnly: true });
    expect(wrapper.text()).toContain('Failed');
    expect(wrapper.text()).toContain('timeout');
  });

  it('closes photo editing on dialog cancellation and restores its trigger', async () => {
    const blob = new Blob(['photo'], { type: 'image/jpeg' });
    const attachment: Attachment = {
      id: toAttachmentId({ raw: 'photo' }),
      binaryObjectId: toBinaryObjectId({ raw: 'photo-file' }),
      originalName: 'photo.jpg',
      mimeType: blob.type,
      size: blob.size,
      uploadedAt: 1,
      status: 'memory',
      blob,
    };
    const wrapper = mount(MessageEditAttachment, { props: { modelValue: attachment, compact: false, first: true, last: true }, attachTo: document.body });
    using _wrapper = {
      [Symbol.dispose]() {
        wrapper.unmount();
      },
    };
    const opener = wrapper.get<HTMLButtonElement>('button[aria-label="Edit Image"]');
    opener.element.focus();
    await opener.trigger('click');
    const dialog = document.body.querySelector<HTMLDialogElement>('dialog[aria-label="Image Editor"]');
    expect(dialog?.open).toBe(true);
    await vi.waitFor(() => expect(dialog?.querySelector('[data-testid="image-editor-finish-button"]')).not.toBeNull());
    dialog!.dispatchEvent(new Event('cancel', { cancelable: true }));
    await flushPromises();
    expect(dialog?.isConnected).toBe(false);
    expect(document.activeElement).toBe(opener.element);
    expect(wrapper.emitted('imageEdited')).toBeUndefined();
  });

  it('shows the missing image message only after a persisted attachment read finishes', async () => {
    const read = Promise.withResolvers<Blob | null>();
    vi.mocked(storageService.getFile).mockReturnValueOnce(read.promise);
    const attachment: Attachment = {
      id: toAttachmentId({ raw: 'att-missing' }),
      binaryObjectId: toBinaryObjectId({ raw: 'bin-missing' }),
      originalName: 'missing.png',
      mimeType: 'image/png',
      size: 512,
      uploadedAt: 1,
      status: 'persisted',
    };
    const editor = mount(MessageEditAttachment, { props: { modelValue: attachment, compact: false, first: true, last: true }, attachTo: document.body });
    using _wrapper = {
      [Symbol.dispose]() {
        editor.unmount();
      },
    };

    expect(editor.find('[data-testid="edit-image-missing"]').exists()).toBe(false);
    expect(editor.find('[aria-busy="true"]').exists()).toBe(true);
    read.resolve(null);
    await flushPromises();
    expect(editor.get('[data-testid="edit-image-missing"]').text()).toContain('Image missing (missing.png)');
    expect(editor.find('[data-testid="remove-edit-attachment"]').exists()).toBe(true);
    await editor.get('[data-testid="edit-part-actions"]').trigger('click');
    expect(document.body.querySelector('[data-testid="replace-edit-attachment"]')).not.toBeNull();
  });

  it('marks a missing non-image attachment on its card', async () => {
    const attachment: Attachment = {
      id: toAttachmentId({ raw: 'att-missing-pdf' }),
      binaryObjectId: toBinaryObjectId({ raw: 'bin-missing-pdf' }),
      originalName: 'notes.pdf',
      mimeType: 'application/pdf',
      size: 512,
      uploadedAt: 1,
      status: 'missing',
    };
    const editor = mount(MessageEditAttachment, { props: { modelValue: attachment, compact: true, first: true, last: true } });
    using _wrapper = {
      [Symbol.dispose]() {
        editor.unmount();
      },
    };
    expect(editor.get('[data-testid="edit-file-missing"]').text()).toContain('File unavailable');
    expect(editor.text()).toContain('notes.pdf');
    expect(editor.find('[data-testid="remove-history-attachment"]').exists()).toBe(true);
  });

  it('lists the recorded historical model and decorates each add-part choice', async () => {
    const message = { ...assistant({ parts: [{ type: 'text', text: 'answer', completeness: 'complete' }], interruption: undefined }), modelId: 'historical/model' };
    const wrapper = mount(MessageItem, { props: { endpoint: undefined, chatId: toChatId({ raw: 'part-icons' }), message, beginEdit: () => undefined, availableModelIds: ['current/model'] }, attachTo: document.body });
    using _wrapper = {
      [Symbol.dispose]() {
        wrapper.unmount();
      },
    };

    await wrapper.get('[data-testid="edit-message-button"]').trigger('click');
    await wrapper.get('[data-testid="add-message-part"]').trigger('click');
    const choices = [...document.body.querySelectorAll<HTMLButtonElement>('button[data-add-kind]')];
    expect(choices).toHaveLength(5);
    expect(choices.every(choice => Boolean(choice.querySelector('svg[aria-hidden="true"]')))).toBe(true);
    expect(choices.find(choice => choice.dataset.addKind === 'attachment')?.disabled).toBe(true);
    await wrapper.get('[data-testid="add-message-part"]').trigger('click');
    await wrapper.get('[data-testid="edit-message-details"]').trigger('click');
    const models = wrapper.getComponent(ModelSelector);
    expect(models.props('modelValue')).toBe('historical/model');
    expect(models.props('models').map(model => model.id)).toEqual(['current/model', 'historical/model']);
    models.vm.$emit('update:modelValue', 'current/model');
    await flushPromises();
    expect(models.props('modelValue')).toBe('current/model');
    expect(message.modelId).toBe('historical/model');
  });

  it('focuses the thinking field when opening an editor with no body text', async () => {
    const message = assistant({ parts: [{ type: 'reasoning', text: 'Recorded thought', completeness: 'complete' }], interruption: undefined });
    const wrapper = mount(MessageItem, { props: { endpoint: undefined, chatId: toChatId({ raw: 'thought-focus' }), message, beginEdit: () => undefined }, attachTo: document.body });
    using _wrapper = {
      [Symbol.dispose]() {
        wrapper.unmount();
      },
    };
    await wrapper.get('[data-testid="edit-message-button"]').trigger('click');
    await flushPromises();
    expect(document.activeElement).toBe(wrapper.get('[data-part-kind="reasoning"] textarea').element);
  });

  it('keeps the draft when Escape or Ctrl plus Enter belongs to an IME composition', async () => {
    const message = assistant({ parts: [{ type: 'text', text: '入力中', completeness: 'complete' }], interruption: undefined });
    const wrapper = mount(MessageItem, { props: { endpoint: undefined, chatId: toChatId({ raw: 'ime-edit' }), message, beginEdit: () => undefined } });
    using _wrapper = {
      [Symbol.dispose]() {
        wrapper.unmount();
      },
    };
    await wrapper.get('[data-testid="edit-message-button"]').trigger('click');
    const editor = wrapper.get('[data-testid="edit-textarea"]');
    await editor.trigger('keydown', { key: 'Enter', ctrlKey: true, isComposing: true });
    await editor.trigger('keydown', { key: 'Escape', isComposing: true });
    expect(wrapper.emitted('edit-draft')).toBeUndefined();
    expect(wrapper.find('[data-testid="edit-mode"]').exists()).toBe(true);
    await editor.trigger('keydown', { key: 'Escape' });
    expect(wrapper.find('[data-testid="edit-mode"]').exists()).toBe(false);
  });

  it('explains a chat conflict and keeps the edited body available to copy', async () => {
    const message = assistant({ parts: [{ type: 'text', text: 'original', completeness: 'complete' }], interruption: undefined });
    const wrapper = mount(MessageItem, { props: { endpoint: undefined, chatId: toChatId({ raw: 'conflicting-edit' }), message, beginEdit: () => undefined, onEditDraft: ({ complete }: MessageEditSubmission) => complete({ outcome: 'chat_changed' }) } });
    using _wrapper = {
      [Symbol.dispose]() {
        wrapper.unmount();
      },
    };
    await wrapper.get('[data-testid="edit-message-button"]').trigger('click');
    await wrapper.get('[data-testid="edit-textarea"]').setValue('keep this');
    await wrapper.get('[data-testid="save-edit"]').trigger('click');
    expect(wrapper.get('[role="alert"]').text()).toContain('The chat changed');
    expect(wrapper.get<HTMLTextAreaElement>('[data-testid="edit-textarea"]').element.value).toBe('keep this');
  });

  it('edit emits the complete raw body with whitespace instead of its rendered projection', async () => {
    const raw = '<think>Reason</think> Body \n';
    const message = assistant({ parts: [{ type: 'text', text: raw, completeness: 'complete' }], interruption: undefined });
    const wrapper = mount(MessageItem, { props: { endpoint: undefined, chatId: toChatId({ raw: 'c' }), message, beginEdit: () => undefined } });
    await wrapper.find('[data-testid="edit-message-button"]').trigger('click');
    const textarea = wrapper.find<HTMLTextAreaElement>('[data-testid="edit-textarea"]');
    expect(textarea.element.value).toBe(raw);
    await wrapper.find('[data-testid="save-edit"]').trigger('click');
    expect(wrapper.emitted('edit-draft')?.[0]?.[0]).toMatchObject({ action: 'save', message: { parts: [{ type: 'text', text: raw }] } });
    wrapper.unmount();
  });
});
