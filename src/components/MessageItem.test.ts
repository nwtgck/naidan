import { generateId } from '@/01-models/id';
import type { MessageId } from '@/01-models/ids';
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { ensureAllStringsForTest } from '@/strings/utils.test-support';
import { flushPromises, mount as baseMount } from '@vue/test-utils';
import MessageItem from './MessageItem.vue';
import type { MessageEditSubmission } from '@/composables/chat/chat-scoped/chat-history-flow';
import MessageActions from './MessageActions.vue';
import type { GenerationMetricsPresentation } from '@/01-models/generation-metrics';
import type { MessageNode, UserMessageNode, AssistantMessageNode } from '@/01-models/types';
import { EMPTY_LM_PARAMETERS } from '@/01-models/types';
import { CheckIcon } from 'lucide-vue-next';
import { nextTick, ref } from 'vue';
import { useSettings } from '@/composables/useSettings';
import { idToRaw, toAttachmentId, toBinaryObjectId, toMessageId, toChatId } from '@/01-models/ids';
import { notifyBinaryObjectDeletion } from '@/storage/service/binary-object-reads.test-support';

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
        beginEdit: () => undefined,
        onEditDraft: ({ complete }: MessageEditSubmission) => complete({ outcome: 'saved' }),
        ...props,
      },
    });
  }

  return baseMount(component, options);
};

vi.mock('../composables/useSettings', () => ({
  useSettings: vi.fn(),
}));

vi.mock('../storage/service', async () => ({
  storageService: (await import('@/storage/service/binary-object-reads.test-support')).withBinaryObjectReads({
    storage: {
      subscribeLocalModelPromotions: vi.fn(() => () => {}),
      getFile: vi.fn().mockResolvedValue(null),
      getBinaryObject: vi.fn().mockResolvedValue(null),
      subscribeToChanges: vi.fn().mockReturnValue(() => {}),
    },
  }),
}));

describe('MessageItem Rendering', () => {
  const createMessage = (content: string, role: 'user' | 'assistant' = 'assistant'): MessageNode => ({
    id: generateId<MessageId>(),
    role,
    replies: { items: [] },
    parts: [...(content !== undefined ? [{ type: 'text' as const, text: content, completeness: 'complete' as const }] : [])],
    createdAt: Date.now(),
    modelId: undefined,
    lmParameters: undefined,
    interruption: undefined,
  });

  beforeEach(() => {
    vi.clearAllMocks();
    (useSettings as any).mockReturnValue({
      settings: ref({}),
    });
  });

  it('keeps speed before the complete action group when extensions are expanded', async () => {
    const presentation: GenerationMetricsPresentation = { runId: 1, live: false, scope: 'last', updatedAt: 0, calls: [], metrics: { speed: { unit: 'tokens', measurement: 'llama_cpp_predicted', perSecond: 42.6 } } };
    const wrapper = baseMount(MessageItem, { props: { chatId: toChatId({ raw: 'chat-1' }), endpoint: undefined, message: createMessage('completed'), generationMetrics: presentation } });
    using cleanup = { [Symbol.dispose]: () => wrapper.unmount() };
    const speed = wrapper.get('[data-testid="generation-speed"]').element;
    const actions = wrapper.getComponent(MessageActions);
    expect(speed.nextElementSibling).toBe(actions.element);
    expect(wrapper.findAll('[data-testid="generation-speed"]')).toHaveLength(1);
    await actions.get('button').trigger('click');
    expect(actions.props('showExtensions')).toBe(true);
    expect(speed.nextElementSibling).toBe(actions.element);
    expect(wrapper.findAll('[data-testid="generation-speed"]')).toHaveLength(1);
    void cleanup;
  });

  it('renders basic markdown correctly', () => {
    const message = createMessage('**bold text** and [link](https://example.com)');
    const wrapper = mount(MessageItem, { props: { endpoint: undefined, message } });

    const html = wrapper.html();
    expect(html).toContain('<strong>bold text</strong>');
    expect(html).toContain('<a href="https://example.com"');
  });

  it('applies syntax highlighting to code blocks', async () => {
    const message = createMessage(`\
\`\`\`python
print("hello")
\`\`\``);
    const wrapper = mount(MessageItem, { props: { endpoint: undefined, message } });

    expect(wrapper.html()).toContain('print("hello")');
    expect(wrapper.html()).not.toContain('hljs');

    await flushPromises();
    await nextTick();

    await vi.waitFor(() => {
      const html = wrapper.html();
      // BlockMarkdownRenderer uses hljs for highlighting and shows the language label.
      expect(html).toContain('hljs');
      expect(html).toContain('python');
    });
  });

  it('sanitizes dangerous HTML', () => {
    const message = createMessage('Dangerous <script>alert("xss")</script><img src=x onerror=alert(1)>');
    const wrapper = mount(MessageItem, { props: { endpoint: undefined, message } });

    const html = wrapper.html();
    expect(html).not.toContain('<script>');
    expect(html).not.toContain('onerror');
  });

  it('displays the assistant model name with correct casing', () => {
    const modelId = 'gemma3:1b-Assistant-Case';
    const message: MessageNode = {
      id: toMessageId({ raw: 'msg-1' }),
      role: 'assistant',
      modelId,
      replies: { items: [] },
      parts: [{ type: 'text' as const, text: 'Hello', completeness: 'complete' as const }],
      createdAt: Date.now(),
      lmParameters: undefined,
      interruption: undefined,
    };
    const wrapper = mount(MessageItem, { props: { endpoint: undefined, message, isFirstInTurn: true } });

    expect(wrapper.text()).toContain(modelId);
    expect(wrapper.text()).not.toContain(modelId.toUpperCase());
    // Ensure "You" is not shown
    expect(wrapper.text()).not.toContain('You');
  });

  it('displays "You" for user messages with correct styling', () => {
    const message = createMessage('Hello', 'user');
    const wrapper = mount(MessageItem, { props: { endpoint: undefined, message, isFirstInTurn: true } });

    const youSpan = wrapper.find('.uppercase.tracking-widest');
    expect(youSpan.exists()).toBe(true);
    expect(youSpan.text()).toBe('You');
  });

  it('correctly separates and displays thinking blocks', async () => {
    const message = createMessage('<think>Internal thought</think>Actual response');

    // 1. Thinking Part
    const thinkingWrapper = mount(MessageItem, { props: { endpoint: undefined, message, mode: 'thinking' } });
    expect(thinkingWrapper.text()).toContain('Thought Process');

    // 2. Content Part
    const contentWrapper = mount(MessageItem, { props: { endpoint: undefined, message, mode: 'content' } });
    const contentArea = contentWrapper.find('[data-testid="message-content"]');
    expect(contentArea.text()).toBe('Actual response');
    expect(contentArea.text()).not.toContain('Internal thought');
  });

  it('detects active thinking state (isThinkingNow)', () => {
    const message = createMessage('<think>Ongoing thought...');
    const wrapper = mount(MessageItem, { props: { endpoint: undefined, message, mode: 'thinking', isGenerating: true } });

    // Should show "Thinking..." instead of "Show Thought Process"
    expect(wrapper.text()).toContain('Thinking...');
    expect(wrapper.find('.thinking-gradient-border').exists()).toBe(true);
  });

  it('handles multiple thinking blocks and case-insensitivity', async () => {
    const message = createMessage('<THINK>Thought 1</THINK>Response 1<think>Thought 2</think>Response 2');

    // 1. Content Part
    const contentWrapper = mount(MessageItem, { props: { endpoint: undefined, message, mode: 'content' } });
    const contentArea = contentWrapper.find('[data-testid="message-content"]');
    expect(contentArea.text()).toContain('Response 1');
    expect(contentArea.text()).toContain('Response 2');
    expect(contentArea.text()).not.toContain('Thought 1');
    expect(contentArea.text()).not.toContain('Thought 2');

    // 2. Thinking Part
    const thinkingWrapper = mount(MessageItem, { props: { endpoint: undefined, message, mode: 'thinking' } });
    const toggle = thinkingWrapper.find('[data-testid="toggle-thinking"]');
    await toggle.trigger('click');

    const thinkingArea = thinkingWrapper.find('[data-testid="thinking-content"]');
    expect(thinkingArea.text()).toContain('Thought 1');
    expect(thinkingArea.text()).toContain('Thought 2');
    expect(thinkingArea.text()).toContain('---');
  });

  it('hides loading indicator when thinking is active', () => {
    // Content is empty, but <think> is present
    const message = createMessage('<think>Thinking only');
    const wrapper = mount(MessageItem, { props: { endpoint: undefined, message, mode: 'thinking' } });

    expect(wrapper.find('[data-testid="loading-indicator"]').exists()).toBe(false);
    expect(wrapper.find('[data-testid="thinking-block"]').exists()).toBe(true);
  });

  it('copies clean message content to clipboard (excluding markers and thinking)', async () => {
    const message = createMessage('<think>Secret thought</think><!-- naidan_experimental_image_request {} -->Copy me');
    const wrapper = mount(MessageItem, { props: { endpoint: undefined, message } });

    // Mock clipboard
    const writeText = vi.fn().mockImplementation(() => Promise.resolve());
    Object.defineProperty(navigator, 'clipboard', {
      value: { writeText },
      configurable: true,
    });

    const copyButton = wrapper.find('[data-testid="copy-message-button"]');
    await copyButton.trigger('click');

    expect(writeText).toHaveBeenCalledWith('Copy me');

    // Wait for Vue to update the DOM
    await nextTick();

    // Icon should change to checkmark
    expect(wrapper.findComponent(CheckIcon).exists()).toBe(true);
  });

  it('copies raw message content to clipboard via more actions menu', async () => {
    const content = '<think>Secret thought</think>Raw message';
    const message = createMessage(content);
    const wrapper = mount(MessageItem, { props: { endpoint: undefined, message }, attachTo: document.body });

    // Mock clipboard
    const writeText = vi.fn().mockImplementation(() => Promise.resolve());
    Object.defineProperty(navigator, 'clipboard', {
      value: { writeText },
      configurable: true,
    });

    // Open menu
    await wrapper.find('[data-testid="message-more-actions-button"]').trigger('click');
    await nextTick();

    const copyRawBtn = document.body.querySelector('[data-testid="copy-raw-button"]');
    expect(copyRawBtn).toBeTruthy();

    await (copyRawBtn as HTMLButtonElement).click();
    await nextTick();

    expect(writeText).toHaveBeenCalledWith(content);

    wrapper.unmount();
  });

  it('copies a message link via more actions menu', async () => {
    const message = createMessage('Linkable message');
    const wrapper = mount(MessageItem, { props: { endpoint: undefined, chatId: toChatId({ raw: 'chat-1' }), message }, attachTo: document.body });

    const writeText = vi.fn().mockImplementation(() => Promise.resolve());
    Object.defineProperty(navigator, 'clipboard', {
      value: { writeText },
      configurable: true,
    });

    await wrapper.find('[data-testid="message-more-actions-button"]').trigger('click');
    await nextTick();

    const copyLinkBtn = document.body.querySelector('[data-testid="copy-message-link-button"]');
    expect(copyLinkBtn).toBeTruthy();

    await (copyLinkBtn as HTMLButtonElement).click();
    await nextTick();

    expect(writeText).toHaveBeenCalledWith(window.location.origin + window.location.pathname + window.location.search + '#/chat/chat-1?message-id=' + idToRaw({ id: message.id }));

    wrapper.unmount();
  });

  it('toggles mermaid display modes', async () => {
    const message = createMessage(`\
\`\`\`mermaid
graph TD; A-->B;
\`\`\``);
    const wrapper = mount(MessageItem, { props: { endpoint: undefined, message } });
    await nextTick();

    // Default mode: preview area exists
    expect(wrapper.find('.mermaid').exists()).toBe(true);
    expect(wrapper.find('button[title="Code"]').exists()).toBe(true);

    // Switch to Code mode — code text should be visible
    await wrapper.find('button[title="Code"]').trigger('click');
    await nextTick();
    expect(wrapper.text()).toContain('graph TD; A-->B;');

    // Switch to Split View — still shows code text
    await wrapper.find('button[title="Split View"]').trigger('click');
    await nextTick();
    expect(wrapper.text()).toContain('graph TD; A-->B;');
  });

  describe('Mermaid UI Design Consistency', () => {
    it('has the correct layout structure and classes for positioning', async () => {
      const message = createMessage(`\
\`\`\`mermaid
graph TD; A-->B;
\`\`\``);
      const wrapper = mount(MessageItem, { props: { endpoint: undefined, message } });
      await nextTick();
      await nextTick();

      const html = wrapper.html();
      expect(html).toContain('mermaid-block');
      expect(html).toContain('group/mermaid');
    });

    it('contains Mermaid mode buttons', async () => {
      const message = createMessage(`\
\`\`\`mermaid
graph TD; A-->B;
\`\`\``);
      const wrapper = mount(MessageItem, { props: { endpoint: undefined, message } });
      await nextTick();
      await nextTick();

      expect(wrapper.find('button[title="Preview"]').exists()).toBe(true);
      expect(wrapper.find('button[title="Code"]').exists()).toBe(true);
      expect(wrapper.find('button[title="Split View"]').exists()).toBe(true);
    });

    it('handles Mermaid copy button click', async () => {
      vi.useFakeTimers();
      const message = createMessage(`\
\`\`\`mermaid
graph TD; A-->B;
\`\`\``);
      const wrapper = mount(MessageItem, {
        props: { endpoint: undefined, message },
        attachTo: document.body,
      });
      await nextTick();
      await nextTick();

      const writeText = vi.fn().mockImplementation(() => Promise.resolve());
      Object.defineProperty(navigator, 'clipboard', {
        value: { writeText },
        configurable: true,
      });

      const copyBtn = wrapper.find('.mermaid-block button[title="Copy Source"]');
      expect(copyBtn.exists()).toBe(true);

      await copyBtn.trigger('click');
      await nextTick();

      expect(writeText).toHaveBeenCalledWith('graph TD; A-->B;');
      expect(wrapper.find('.mermaid-block button[title="Copied"]').exists()).toBe(true);

      // Check revert
      vi.advanceTimersByTime(2100);
      await nextTick();
      expect(wrapper.find('.mermaid-block button[title="Copy Source"]').exists()).toBe(true);

      vi.useRealTimers();
      wrapper.unmount();
    });

    it('has the correct design classes for Mermaid copy button', async () => {
      const message = createMessage(`\
\`\`\`mermaid
graph TD; A-->B;
\`\`\``);
      const wrapper = mount(MessageItem, { props: { endpoint: undefined, message } });
      await nextTick();
      await nextTick();

      const copyBtn = wrapper.find('.mermaid-block button[title="Copy Source"]');
      expect(copyBtn.exists()).toBe(true);
      expect(copyBtn.classes()).toContain('rounded-md');
    });
  });

  describe('Code Block Toolbar', () => {
    it('renders the code block toolbar with language label and copy button', () => {
      const message = createMessage(`\
\`\`\`javascript
const a = 1;
\`\`\``);
      const wrapper = mount(MessageItem, { props: { endpoint: undefined, message } });
      const html = wrapper.html();

      // Check for wrapper structure
      expect(html).toContain('code-block-wrapper');
      expect(html).toContain('group/code');

      // Check for header toolbar
      expect(html).toContain('javascript'); // Language label
      expect(wrapper.find('button[title="Copy code"]').exists()).toBe(true);
    });

    it('ensures correct styling classes are applied to avoid white frame', () => {
      const message = createMessage(`\
\`\`\`python
print("test")
\`\`\``);
      const wrapper = mount(MessageItem, { props: { endpoint: undefined, message } });
      const html = wrapper.html();

      // Check for key classes that prevent white frame issue
      expect(html).toContain('!bg-transparent');
      expect(html).toContain('!m-0');
      expect(html).toContain('!p-4');
      expect(html).toContain('!border-none');
      // Ensure wrapper has the dark background
      expect(html).toContain('bg-[#0d1117]');
    });

    it('handles copy button click and visual feedback', async () => {
      vi.useFakeTimers();

      const message = createMessage(`\
\`\`\`typescript
const x: number = 42;
\`\`\``);
      const wrapper = mount(MessageItem, {
        props: { endpoint: undefined, message },
        attachTo: document.body,
      });

      // Mock clipboard
      const writeText = vi.fn().mockImplementation(() => Promise.resolve());
      Object.defineProperty(navigator, 'clipboard', {
        value: { writeText },
        configurable: true,
      });

      const copyBtn = wrapper.find('button[title="Copy code"]');
      expect(copyBtn.exists()).toBe(true);

      await copyBtn.trigger('click');
      await nextTick();

      // After click, button title changes to 'Copied'
      expect(writeText).toHaveBeenCalledWith('const x: number = 42;');
      expect(wrapper.find('button[title="Copied"]').exists()).toBe(true);

      // Advance timers and wait for Vue to update the DOM
      vi.advanceTimersByTime(2100);
      await nextTick();

      expect(wrapper.find('button[title="Copy code"]').exists()).toBe(true);

      vi.useRealTimers();
      wrapper.unmount();
    });

    it('has the correct design classes for standard code block copy button', () => {
      const message = createMessage(`\
\`\`\`js
console.log(1);
\`\`\``);
      const wrapper = mount(MessageItem, { props: { endpoint: undefined, message } });
      const copyBtn = wrapper.find('button[title="Copy code"]');

      expect(copyBtn.exists()).toBe(true);
      expect(copyBtn.classes()).toContain('flex');
      expect(copyBtn.classes()).toContain('items-center');
      expect(copyBtn.classes()).toContain('hover:text-white');
      expect(copyBtn.classes()).toContain('transition-colors');
    });
  });
});

describe('MessageItem Keyboard Shortcuts', () => {
  const createMessage = (content: string, role: 'user' | 'assistant' = 'user'): MessageNode => ({
    id: generateId<MessageId>(),
    role,
    replies: { items: [] },
    parts: [...(content !== undefined ? [{ type: 'text' as const, text: content, completeness: 'complete' as const }] : [])],
    createdAt: Date.now(),
    modelId: undefined,
    lmParameters: undefined,
    interruption: undefined,
  });

  it('cancels editing on Escape key', async () => {
    const message = createMessage('Original content');
    const wrapper = mount(MessageItem, { props: { endpoint: undefined, message } });

    // Enter edit mode
    await wrapper.find('[data-testid="edit-message-button"]').trigger('click');
    expect(wrapper.find('[data-testid="edit-mode"]').exists()).toBe(true);

    const textarea = wrapper.find('[data-testid="edit-textarea"]');
    await textarea.setValue('Changed content');

    // Trigger Escape
    await textarea.trigger('keydown', { key: 'Escape' });

    expect(wrapper.find('[data-testid="edit-mode"]').exists()).toBe(false);
    expect(wrapper.find('[data-testid="message-content"]').text()).toBe('Original content');
  });

  it('saves and branches on Ctrl+Enter', async () => {
    const message = createMessage('Original content');
    const wrapper = mount(MessageItem, { props: { endpoint: undefined, message } });

    await wrapper.find('[data-testid="edit-message-button"]').trigger('click');
    const textarea = wrapper.find('[data-testid="edit-textarea"]');
    await textarea.setValue('New branch content');

    // Trigger Ctrl+Enter
    await textarea.trigger('keydown', { key: 'Enter', ctrlKey: true });

    expect(wrapper.emitted('edit-draft')?.[0]?.[0]).toMatchObject({
      action: 'send',
      message: { id: message.id, parts: [{ type: 'text', text: 'New branch content' }] },
    });
    expect(wrapper.find('[data-testid="edit-mode"]').exists()).toBe(false);
  });

  it('saves and branches on Cmd+Enter', async () => {
    const message = createMessage('Original content');
    const wrapper = mount(MessageItem, { props: { endpoint: undefined, message } });

    await wrapper.find('[data-testid="edit-message-button"]').trigger('click');
    const textarea = wrapper.find('[data-testid="edit-textarea"]');
    await textarea.setValue('Meta content');

    // Trigger Cmd+Enter (metaKey)
    await textarea.trigger('keydown', { key: 'Enter', metaKey: true });

    expect(wrapper.emitted('edit-draft')?.[0]?.[0]).toMatchObject({
      action: 'send',
      message: { id: message.id, parts: [{ type: 'text', text: 'Meta content' }] },
    });
  });

  it('clears all content when Clear button is clicked', async () => {
    const message = createMessage('Original content');
    const wrapper = mount(MessageItem, { props: { endpoint: undefined, message } });

    // Enter edit mode
    await wrapper.find('[data-testid="edit-message-button"]').trigger('click');
    const textarea = wrapper.find('[data-testid="edit-textarea"]');
    await textarea.setValue('Some text to clear');

    // Clear button should exist since textarea has content
    const clearBtn = wrapper.find('[data-testid="clear-edit-content"]');
    expect(clearBtn.exists()).toBe(true);

    await clearBtn.trigger('click');
    await nextTick();

    expect((textarea.element as HTMLTextAreaElement).value).toBe('');
    // Clear button should be hidden when content is empty
    expect(wrapper.find('[data-testid="clear-edit-content"]').exists()).toBe(false);
  });
});

describe('MessageItem Attachment Rendering', () => {
  const createMessageWithAttachments = (attachments: any[]): MessageNode => ({
    id: generateId<MessageId>(),
    role: 'user',
    modelId: undefined,
    lmParameters: EMPTY_LM_PARAMETERS,
    replies: { items: [] },
    parts: [{ type: 'text' as const, text: 'Message with images', completeness: 'complete' as const }, ...(attachments ?? []).map((attachment) => ({ type: 'attachment' as const, attachment }))],
    createdAt: Date.now(),
  } as UserMessageNode);

  beforeEach(() => {
    vi.spyOn(URL, 'createObjectURL').mockReturnValue('mock-url');
    vi.spyOn(URL, 'revokeObjectURL').mockImplementation(() => {});
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('renders memory attachments using local blobs', async () => {
    const message = createMessageWithAttachments([{
      id: 'att-mem',
      status: 'memory',
      blob: new Blob([''], { type: 'image/png' }),
      originalName: 'mem.png',
      mimeType: 'image/png',
      size: 10,
      uploadedAt: Date.now(),
    }]);

    const wrapper = mount(MessageItem, { props: { endpoint: undefined, message } });
    await nextTick();
    await nextTick();

    const img = wrapper.find('img');
    expect(img.exists()).toBe(true);
    expect(img.attributes('src')).toBe('mock-url');
  });

  it('renders persisted attachments by fetching from storage', async () => {
    // Mock storageService
    const { storageService } = await import('@/storage/service');
    vi.spyOn(storageService, 'getFile').mockResolvedValue(new Blob([''], { type: 'image/png' }));

    const message = createMessageWithAttachments([{
      id: 'att-persisted',
      binaryObjectId: 'binary-id-123',
      status: 'persisted',
      originalName: 'persisted.png',
      mimeType: 'image/png',
      size: 20,
      uploadedAt: Date.now(),
    }]);

    const wrapper = mount(MessageItem, { props: { endpoint: undefined, message } });
    await nextTick();
    await nextTick();
    await nextTick(); // Wait for loadAttachments async

    const img = wrapper.find('img');
    expect(img.exists()).toBe(true);
    expect(storageService.getFile).toHaveBeenCalledWith({ binaryObjectId: 'binary-id-123' });
    notifyBinaryObjectDeletion({ storage: storageService, binaryObjectId: toBinaryObjectId({ raw: 'binary-id-123' }) });
    await flushPromises();
    expect(wrapper.find('img').exists()).toBe(false);
    expect(wrapper.text()).toContain('Image missing');
    expect(URL.revokeObjectURL).toHaveBeenCalledExactlyOnceWith('mock-url');
    expect(storageService.getFile).toHaveBeenCalledTimes(1);
    wrapper.unmount();
  });

  it('renders a fallback for missing attachments', async () => {
    const message = createMessageWithAttachments([{
      id: 'att-missing',
      status: 'missing',
      originalName: 'missing.png',
      mimeType: 'image/png',
      size: 30,
      uploadedAt: Date.now(),
    }]);

    const wrapper = mount(MessageItem, { props: { endpoint: undefined, message } });
    await nextTick();

    expect(wrapper.text()).toContain('Image missing');
    expect(wrapper.text()).toContain('missing.png');
    expect(wrapper.text()).toContain('30.0 B');
    expect(wrapper.find('img').exists()).toBe(false);
  });

  it('renders a download button for valid attachments', async () => {
    const message = createMessageWithAttachments([{
      id: 'att-mem',
      status: 'memory',
      blob: new Blob([''], { type: 'image/png' }),
      originalName: 'mem.png',
      mimeType: 'image/png',
      size: 10,
      uploadedAt: Date.now(),
    }]);

    const wrapper = mount(MessageItem, { props: { endpoint: undefined, message } });
    await nextTick();
    await nextTick();

    const downloadBtn = wrapper.find('[data-testid="download-attachment"]');
    expect(downloadBtn.exists()).toBe(true);
    expect(downloadBtn.attributes('href')).toBe('mock-url');
    expect(downloadBtn.attributes('download')).toBe('mem.png');
  });
});

describe('MessageItem States', () => {
  const createAssistantMessage = (content: string, error?: string): MessageNode => ({
    id: generateId<MessageId>(),
    role: 'assistant',
    modelId: 'test-model',
    lmParameters: EMPTY_LM_PARAMETERS,
    replies: { items: [] },
    parts: [...(content !== undefined ? [{ type: 'text' as const, text: content, completeness: 'complete' as const }] : [])],
    createdAt: Date.now(),
    interruption: error !== undefined ? { type: 'error' as const, message: error } : undefined,
  } as AssistantMessageNode);

  it('displays loading indicator when waiting for response', async () => {
    const message = createAssistantMessage('');
    const wrapper = mount(MessageItem, { props: { endpoint: undefined, message, mode: 'waiting', isFirstInTurn: true } });
    await flushPromises();

    expect(wrapper.find('[data-testid="loading-indicator"]').exists()).toBe(true);
    expect(wrapper.find('[data-testid="message-content"]').exists()).toBe(false);
  });

  it('does NOT display loading indicator when content exists', () => {
    const message = createAssistantMessage('Hello');
    const wrapper = mount(MessageItem, { props: { endpoint: undefined, message } });

    expect(wrapper.find('[data-testid="loading-indicator"]').exists()).toBe(false);
    expect(wrapper.find('[data-testid="message-content"]').exists()).toBe(true);
  });

  it('displays error message when generation failed', () => {
    const message = createAssistantMessage('', 'Network Error');
    const wrapper = mount(MessageItem, { props: { endpoint: undefined, message } });

    const errorEl = wrapper.find('[data-testid="error-message"]');
    expect(errorEl.exists()).toBe(true);
    expect(errorEl.text()).toContain('Generation Failed');
    expect(errorEl.text()).toContain('Network Error');
    expect(wrapper.find('[data-testid="loading-indicator"]').exists()).toBe(false);
  });

  it('displays partial content AND error message', () => {
    const message = createAssistantMessage('Partial content', 'Stream Error');
    const wrapper = mount(MessageItem, { props: { endpoint: undefined, message } });

    expect(wrapper.find('[data-testid="message-content"]').text()).toBe('Partial content');

    const errorEl = wrapper.find('[data-testid="error-message"]');
    expect(errorEl.exists()).toBe(true);
    expect(errorEl.text()).toContain('Stream Error');
  });

  it('emits regenerate event when button clicked', async () => {
    const message = createAssistantMessage('', 'Error');
    const wrapper = mount(MessageItem, { props: { endpoint: undefined, message } });

    await wrapper.find('[data-testid="retry-button"]').trigger('click');

    expect(wrapper.emitted('regenerate')).toBeTruthy();
    expect(wrapper.emitted('regenerate')?.[0]).toEqual([message.id]);
  });

  it('emits regenerate event when action bar button clicked', async () => {
    const message = createAssistantMessage('Existing content');
    const wrapper = mount(MessageItem, { props: { endpoint: undefined, message } });

    await wrapper.find('[data-testid="regenerate-button"]').trigger('click');

    expect(wrapper.emitted('regenerate')).toBeTruthy();
    expect(wrapper.emitted('regenerate')?.[0]).toEqual([message.id]);
  });
});

describe('MessageItem Edit Labels', () => {
  const createMessage = (role: 'user' | 'assistant'): MessageNode => {
    const common = {
      id: generateId<MessageId>(),
      parts: [{ type: 'text' as const, text: 'Some content', completeness: 'complete' as const }],
      createdAt: Date.now(),
      replies: { items: [] },
    };
    if (role === 'user') {
      return {
        ...common,
        role: 'user',
        modelId: undefined,
        lmParameters: EMPTY_LM_PARAMETERS,
      } as UserMessageNode;
    }
    return {
      ...common,
      role: 'assistant',
      interruption: undefined,
      modelId: 'test-model',
      lmParameters: EMPTY_LM_PARAMETERS,
    } as AssistantMessageNode;
  };

  it('shows "Send & Branch" when editing a user message', async () => {
    const message = createMessage('user');
    const wrapper = mount(MessageItem, { props: { endpoint: undefined, message } });

    // Enter edit mode
    await wrapper.find('[data-testid="edit-message-button"]').trigger('click');

    const saveBtn = wrapper.find('[data-testid="save-edit"]');
    expect(saveBtn.text()).toContain('Send & Branch');
  });

  it('shows "Update & Branch" when editing an assistant message', async () => {
    const message = createMessage('assistant');
    const wrapper = mount(MessageItem, { props: { endpoint: undefined, message } });

    // Enter edit mode
    await wrapper.find('[data-testid="edit-message-button"]').trigger('click');

    const saveBtn = wrapper.find('[data-testid="save-edit"]');
    expect(saveBtn.text()).toContain('Update & Branch');
  });

  it('allows "Send & Branch" even if content is NOT edited', async () => {
    const message = createMessage('user');
    const wrapper = mount(MessageItem, { props: { endpoint: undefined, message } });

    await wrapper.find('[data-testid="edit-message-button"]').trigger('click');

    // Trigger Save without changing setValue
    await wrapper.find('[data-testid="save-edit"]').trigger('click');

    expect(wrapper.emitted('edit-draft')?.[0]?.[0]).toMatchObject({
      action: 'send',
      message: { id: message.id, parts: [{ type: 'text', text: 'Some content' }] },
    });
  });

  it('shows "Resend" button for user messages and emits edit event', async () => {
    const message = createMessage('user');
    const wrapper = mount(MessageItem, { props: { endpoint: undefined, message } });

    const resendBtn = wrapper.find('[data-testid="resend-button"]');
    expect(resendBtn.exists()).toBe(true);
    expect(resendBtn.attributes('title')).toBe('Resend message');

    await resendBtn.trigger('click');

    expect(wrapper.emitted('edit')).toBeTruthy();
    expect(wrapper.emitted('edit')?.[0]).toEqual(expect.arrayContaining([message.id, 'Some content']));
  });

  it('preserves lmParameters when resending a user message', async () => {
    const lmParameters = { ...EMPTY_LM_PARAMETERS, reasoning: { effort: 'high' as const } };
    const message: UserMessageNode = {
      id: generateId<MessageId>(),
      role: 'user',
      replies: { items: [] },
      lmParameters,
      parts: [{ type: 'text' as const, text: 'Original content', completeness: 'complete' as const }],
      createdAt: Date.now(),
      modelId: undefined,
    };
    const wrapper = mount(MessageItem, { props: { endpoint: undefined, message } });

    await wrapper.find('[data-testid="resend-button"]').trigger('click');

    expect(wrapper.emitted('edit')).toBeTruthy();
    expect(wrapper.emitted('edit')?.[0]).toEqual([message.id, 'Original content', lmParameters]);
  });

  it('does NOT show "Resend" button for assistant messages', () => {
    const message = createMessage('assistant');
    const wrapper = mount(MessageItem, { props: { endpoint: undefined, message } });

    expect(wrapper.find('[data-testid="resend-button"]').exists()).toBe(false);
  });
});

describe('MessageItem Action Visibility', () => {
  const createMessage = (role: 'user' | 'assistant'): MessageNode => {
    const common = {
      id: generateId<MessageId>(),
      parts: [{ type: 'text' as const, text: 'Some content', completeness: 'complete' as const }],
      createdAt: Date.now(),
      replies: { items: [] },
    };
    if (role === 'user') {
      return {
        ...common,
        role: 'user',
        modelId: undefined,
        lmParameters: EMPTY_LM_PARAMETERS,
      } as UserMessageNode;
    }
    return {
      ...common,
      role: 'assistant',
      interruption: undefined,
      modelId: 'test-model',
      lmParameters: EMPTY_LM_PARAMETERS,
    } as AssistantMessageNode;
  };

  it('ensures message actions are always visible (no hover-only opacity classes)', () => {
    const message = createMessage('assistant');
    const wrapper = mount(MessageItem, { props: { endpoint: undefined, message } });

    // Find the container of message actions. It's the sibling of version paging or an empty div.
    // In our template it's: <div class="flex items-center gap-1">
    // We can find it by looking for one of the buttons inside it.
    const copyButton = wrapper.find('[data-testid="copy-message-button"]');
    const container = copyButton.element.parentElement;

    expect(container?.className).not.toContain('opacity-0');
    expect(container?.className).not.toContain('group-hover:opacity-100');
  });
});

describe('MessageItem Touch Support', () => {
  it('applies touch-visible class to attachment download buttons', async () => {
    const message: MessageNode = {
      id: generateId<MessageId>(),
      role: 'user',
      replies: { items: [] },
      parts: [{ type: 'text' as const, text: 'Message with images', completeness: 'complete' as const }, ...([{
        id: toAttachmentId({ raw: 'att-1' }),
        binaryObjectId: toBinaryObjectId({ raw: 'binary-id-1' }),
        status: 'memory' as const,
        blob: new Blob([''], { type: 'image/png' }),
        originalName: 'mem.png',
        mimeType: 'image/png',
        size: 10,
        uploadedAt: Date.now(),
      }]).map((attachment) => ({ type: 'attachment' as const, attachment }))],
      createdAt: Date.now(),
      modelId: undefined,
      lmParameters: undefined,
    };

    const createObjectUrlSpy = vi.spyOn(URL, 'createObjectURL').mockReturnValue('mock-url');
    const revokeObjectUrlSpy = vi.spyOn(URL, 'revokeObjectURL').mockImplementation(() => {});

    const wrapper = mount(MessageItem, { props: { endpoint: undefined, message } });
    await nextTick();
    await nextTick();

    const downloadBtn = wrapper.find('[data-testid="download-attachment"]');
    expect(downloadBtn.classes()).toContain('touch-visible');

    createObjectUrlSpy.mockRestore();
    revokeObjectUrlSpy.mockRestore();
  });
});

describe('MessageItem Abort Button', () => {
  const createAssistantMessage = (content: string): MessageNode => ({
    id: generateId<MessageId>(),
    role: 'assistant',
    replies: { items: [] },
    parts: [...(content !== undefined ? [{ type: 'text' as const, text: content, completeness: 'complete' as const }] : [])],
    createdAt: Date.now(),
    modelId: undefined,
    lmParameters: undefined,
    interruption: undefined,
  });

  it('renders the abort button when isGenerating is true', () => {
    const message = createAssistantMessage('Generation in progress...');
    const wrapper = mount(MessageItem, { props: { endpoint: undefined, message, isGenerating: true, isFirstInTurn: true } });

    const abortBtn = wrapper.find('[data-testid="message-abort-button"]');
    expect(abortBtn.exists()).toBe(true);
    expect(abortBtn.attributes('title')).toBe('Stop generation');
  });

  it('does not render the abort button when isGenerating is false', () => {
    const message = createAssistantMessage('Generation finished');
    const wrapper = mount(MessageItem, { props: { endpoint: undefined, message, isGenerating: false, isFirstInTurn: true } });

    const abortBtn = wrapper.find('[data-testid="message-abort-button"]');
    expect(abortBtn.exists()).toBe(false);
  });

  it('emits abort event when abort button is clicked', async () => {
    const message = createAssistantMessage('Generation in progress...');
    const wrapper = mount(MessageItem, { props: { endpoint: undefined, message, isGenerating: true, isFirstInTurn: true } });

    const abortBtn = wrapper.find('[data-testid="message-abort-button"]');
    await abortBtn.trigger('click');

    expect(wrapper.emitted('abort')).toBeTruthy();
  });

  it('has the correct subtle styling for the abort button', () => {
    const message = createAssistantMessage('Generation in progress...');
    const wrapper = mount(MessageItem, { props: { endpoint: undefined, message, isGenerating: true, isFirstInTurn: true } });

    const abortBtn = wrapper.find('[data-testid="message-abort-button"]');
    const cls = abortBtn.classes();
    expect(cls).toContain('text-gray-400');
    expect(cls).toContain('hover:text-red-500');
    expect(cls).not.toContain('animate-pulse');
  });

  describe('Reasoning Effort Badge', () => {
    it('shows "Think" badge and correct tooltip for low/medium/high effort', () => {
      const message = {
        id: toMessageId({ raw: 'msg-1' }),
        role: 'assistant',
        lmParameters: { ...EMPTY_LM_PARAMETERS, reasoning: { effort: 'medium' } },
        replies: { items: [] },
        parts: [{ type: 'text' as const, text: 'Hello', completeness: 'complete' as const }],
        createdAt: Date.now(),
        modelId: undefined,
        interruption: undefined,
      } as AssistantMessageNode;
      const wrapper = mount(MessageItem, { props: { endpoint: undefined, message, isFirstInTurn: true } });

      const badge = wrapper.find('[data-testid="reasoning-effort-badge"]');

      expect(badge.exists()).toBe(true);
      expect(badge.text()).toBe('Think');
      expect(badge.attributes('title')).toContain('Think: Medium Effort');
    });

    it('shows "Off" badge and correct tooltip for "none" effort', () => {
      const message = {
        id: toMessageId({ raw: 'msg-1' }),
        role: 'assistant',
        lmParameters: { ...EMPTY_LM_PARAMETERS, reasoning: { effort: 'none' } },
        replies: { items: [] },
        parts: [{ type: 'text' as const, text: 'Hello', completeness: 'complete' as const }],
        createdAt: Date.now(),
        modelId: undefined,
        interruption: undefined,
      } as AssistantMessageNode;
      const wrapper = mount(MessageItem, { props: { endpoint: undefined, message, isFirstInTurn: true } });

      const badge = wrapper.find('[data-testid="reasoning-effort-badge"]');

      expect(badge.exists()).toBe(true);
      expect(badge.text()).toBe('Off');
      expect(badge.attributes('title')).toBe('Think: Disabled');
    });

    it('hides badge when effort is undefined (Default)', () => {
      const message = {
        id: toMessageId({ raw: 'msg-1' }),
        role: 'assistant',
        lmParameters: EMPTY_LM_PARAMETERS,
        replies: { items: [] },
        parts: [{ type: 'text' as const, text: 'Hello', completeness: 'complete' as const }],
        createdAt: Date.now(),
        modelId: undefined,
        interruption: undefined,
      } as AssistantMessageNode;

      const wrapper = mount(MessageItem, { props: { endpoint: undefined, message } });
      const badge = wrapper.find('[data-testid="reasoning-effort-badge"]');

      expect(badge.exists()).toBe(false);
    });
  });

  describe('MessageItem Edit Mode Auto-Expansion', () => {
    it('shows non-default effort on the collapsed control', async () => {
      const message = {
        id: toMessageId({ raw: 'msg-1' }),
        role: 'user',
        lmParameters: { ...EMPTY_LM_PARAMETERS, reasoning: { effort: 'high' } },
        replies: { items: [] },
        parts: [{ type: 'text' as const, text: 'Hello', completeness: 'complete' as const }],
        createdAt: Date.now(),
        modelId: undefined,
      } as UserMessageNode;

      const wrapper = mount(MessageItem, { props: { endpoint: undefined, message } });

      // Enter edit mode
      await wrapper.find('[data-testid="edit-message-button"]').trigger('click');
      await nextTick();
      await nextTick(); // Second tick for watcher side-effects

      const effort = wrapper.get('[data-testid="edit-effort"]');
      expect(effort.text()).toContain('High');
      expect(effort.attributes('aria-expanded')).toBe('false');
      expect(wrapper.find('[data-testid="embedded-experimental-tools"]').exists()).toBe(false);
    });

    it('should NOT auto-expand tools panel when editing a message with default reasoning effort', async () => {
      const message = {
        id: toMessageId({ raw: 'msg-1' }),
        role: 'user',
        lmParameters: EMPTY_LM_PARAMETERS,
        replies: { items: [] },
        parts: [{ type: 'text' as const, text: 'Hello', completeness: 'complete' as const }],
        createdAt: Date.now(),
        modelId: undefined,
      } as UserMessageNode;

      const wrapper = mount(MessageItem, { props: { endpoint: undefined, message } });

      await wrapper.find('[data-testid="edit-message-button"]').trigger('click');
      await nextTick();
      await nextTick();

      expect(wrapper.find('[data-testid="embedded-experimental-tools"]').exists()).toBe(false);
    });
  });
});

describe('MessageItem Actions Menu', () => {
  const createMessage = (content: string): MessageNode => ({
    id: generateId<MessageId>(),
    role: 'assistant',
    replies: { items: [] },
    parts: [...(content !== undefined ? [{ type: 'text' as const, text: content, completeness: 'complete' as const }] : [])],
    createdAt: Date.now(),
    modelId: undefined,
    lmParameters: undefined,
    interruption: undefined,
  });

  it('toggles the actions menu when the more-actions button is clicked', async () => {
    const message = createMessage('Hello');
    const wrapper = mount(MessageItem, { props: { endpoint: undefined, message }, attachTo: document.body });

    const menuButton = wrapper.find('[data-testid="message-more-actions-button"]');
    expect(menuButton.exists()).toBe(true);

    // Menu should be hidden by default (MessageActionsMenu is teleported, check body)
    // We don't have a direct data-testid on the MessageActionsMenu div yet, but we can check the button inside
    expect(document.body.querySelector('[data-testid="compare-versions-button"]')).toBeFalsy();

    await menuButton.trigger('click');
    await nextTick();

    // Menu should be visible in body (teleported)
    const compareBtn = document.body.querySelector('[data-testid="compare-versions-button"]');
    expect(compareBtn).toBeTruthy();
    expect(compareBtn?.textContent).toContain('Compare Versions');

    wrapper.unmount();
  });

  it('opens the MessageDiffModal when "Compare Versions" is clicked', async () => {
    const message = createMessage('Hello');
    const wrapper = mount(MessageItem, {
      props: { endpoint: undefined, message },
      attachTo: document.body,
      global: {
        stubs: {
          MessageDiffModal: {
            template: '<div data-testid="message-diff-modal"></div>',
          },
        },
      },
    });

    // Open menu
    await wrapper.find('[data-testid="message-more-actions-button"]').trigger('click');
    await nextTick();

    const compareBtn = document.body.querySelector('[data-testid="compare-versions-button"]');
    expect(compareBtn).toBeTruthy();

    await (compareBtn as HTMLButtonElement).click();
    await nextTick();

    // Check if MessageDiffModal is triggered
    const modal = wrapper.find('[data-testid="message-diff-modal"]');
    expect(modal.exists()).toBe(true);

    wrapper.unmount();
  });

  it('emits fork event when "Fork Chat" is clicked in the more actions menu', async () => {
    const message = createMessage('Hello');
    const wrapper = mount(MessageItem, { props: { endpoint: undefined, message }, attachTo: document.body });

    // Open menu
    await wrapper.find('[data-testid="message-more-actions-button"]').trigger('click');
    await nextTick();

    const forkBtn = document.body.querySelector('[data-testid="fork-message-button"]');
    expect(forkBtn).toBeTruthy();

    await (forkBtn as HTMLButtonElement).click();
    await nextTick();

    // Check if 'fork' event is emitted
    expect(wrapper.emitted('fork')).toBeTruthy();
    expect(wrapper.emitted('fork')?.[0]).toEqual([message.id]);

    wrapper.unmount();
  });
});

describe('MessageItem showGeneratingIndicator', () => {
  const createAssistantMessage = (content: string, thinking?: string): MessageNode => ({
    id: generateId<MessageId>(),
    role: 'assistant',
    replies: { items: [] },
    parts: [...(thinking !== undefined ? [{ type: 'reasoning' as const, text: thinking, completeness: 'complete' as const }] : []), ...(content !== undefined ? [{ type: 'text' as const, text: content, completeness: 'complete' as const }] : [])],
    createdAt: Date.now(),
    modelId: undefined,
    lmParameters: undefined,
    interruption: undefined,
  });

  beforeEach(() => {
    vi.clearAllMocks();
    (useSettings as any).mockReturnValue({
      settings: ref({}),
    });
  });

  describe('content mode', () => {
    it('shows generating indicator when showGeneratingIndicator=true and content is present', () => {
      const message = createAssistantMessage('Hello world');
      const wrapper = mount(MessageItem, {
        props: { endpoint: undefined, message, mode: 'content', showGeneratingIndicator: true },
      });

      expect(wrapper.find('[data-testid="generating-indicator"]').exists()).toBe(true);
    });

    it('does not show generating indicator when showGeneratingIndicator=false', () => {
      const message = createAssistantMessage('Hello world');
      const wrapper = mount(MessageItem, {
        props: { endpoint: undefined, message, mode: 'content', showGeneratingIndicator: false },
      });

      expect(wrapper.find('[data-testid="generating-indicator"]').exists()).toBe(false);
    });

    it('does not show generating indicator when content is empty even if showGeneratingIndicator=true', () => {
      // Empty content → BlockMarkdownRenderer not rendered, so no indicator
      const message = createAssistantMessage('');
      const wrapper = mount(MessageItem, {
        props: { endpoint: undefined, message, mode: 'content', showGeneratingIndicator: true },
      });

      expect(wrapper.find('[data-testid="generating-indicator"]').exists()).toBe(false);
    });
  });

  describe('thinking mode', () => {
    it('shows generating indicator in thinking mode (active thinking) when showGeneratingIndicator=true', () => {
      // Unclosed think tag → collapsed-active → indicator renders inline
      const message = createAssistantMessage('<think>Streaming...');
      const wrapper = mount(MessageItem, {
        props: { endpoint: undefined, message, mode: 'thinking', showGeneratingIndicator: true },
      });

      expect(wrapper.find('[data-testid="generating-indicator"]').exists()).toBe(true);
    });

    it('shows generating indicator after thinking pill (collapsed-finished) when showGeneratingIndicator=true', () => {
      const message = createAssistantMessage('Response', 'Completed thought');
      const wrapper = mount(MessageItem, {
        props: { endpoint: undefined, message, mode: 'thinking', showGeneratingIndicator: true },
      });

      expect(wrapper.find('[data-testid="generating-indicator"]').exists()).toBe(true);
    });

    it('does not show generating indicator in thinking mode when showGeneratingIndicator=false', () => {
      const message = createAssistantMessage('<think>Streaming...');
      const wrapper = mount(MessageItem, {
        props: { endpoint: undefined, message, mode: 'thinking', showGeneratingIndicator: false },
      });

      expect(wrapper.find('[data-testid="generating-indicator"]').exists()).toBe(false);
    });
  });

  describe('waiting mode', () => {
    it('does NOT show generating indicator in waiting mode even when showGeneratingIndicator=true', () => {
      // waiting mode intentionally never shows the indicator
      const message = createAssistantMessage('');
      const wrapper = mount(MessageItem, {
        props: { endpoint: undefined, message, mode: 'waiting', showGeneratingIndicator: true },
      });

      expect(wrapper.find('[data-testid="generating-indicator"]').exists()).toBe(false);
    });
  });

  describe('default prop value', () => {
    it('defaults showGeneratingIndicator to false', () => {
      const message = createAssistantMessage('Hello');
      const wrapper = mount(MessageItem, { props: { endpoint: undefined, message } });

      expect(wrapper.find('[data-testid="generating-indicator"]').exists()).toBe(false);
    });
  });
});
