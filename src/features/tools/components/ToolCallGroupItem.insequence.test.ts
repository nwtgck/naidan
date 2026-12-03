import { beforeEach, describe, expect, it } from 'vitest';
import { ensureAllStringsForTest } from '@/strings/utils.test-support';
import { mount } from '@vue/test-utils';
import { computed, h, nextTick } from 'vue';
import ToolCallGroupItem from './ToolCallGroupItem.vue';
import type { CombinedToolCall, ToolMessageNode } from '@/01-models/types';
import { useToolCallOutput } from '@/composables/chat/ui/useToolCallOutput';
import { toChatId, toMessageId, toToolCallId } from '@/01-models/ids';

import { beginPendingMessageEdit } from '@/composables/chat/ui/message-edit-drafts';

vi.mock('lucide-vue-next', async (importOriginal) => {
  const actual = await importOriginal() as Record<string, unknown>;
  return {
    ...actual,
    BirdIcon: { render: () => h('span') },
    ShapesIcon: { render: () => h('span') },
    HammerIcon: { render: () => h('span') },
    CheckCircle2Icon: { render: () => h('span') },
    AlertCircleIcon: { render: () => h('span') },
    ChevronDownIcon: { render: () => h('span') },
    ChevronUpIcon: { render: () => h('span') },
    Loader2Icon: { render: () => h('span') },
  };
});

import { vi } from 'vitest';

beforeEach(async () => {
  await ensureAllStringsForTest({ locale: 'en' });
});

vi.mock('@/storage/service', () => ({
  storageService: { getFile: vi.fn() },
}));

vi.mock('@/composables/chat/ui/useToolCallOutput', () => ({
  useToolCallOutput: vi.fn(),
}));

const makeToolCall = (): CombinedToolCall => ({
  id: toToolCallId({ raw: 'tc-1' }),
  nodeId: toMessageId({ raw: 'node-1' }),
  call: { id: toToolCallId({ raw: 'call-1' }), type: 'function', function: { name: 'shell_execute', arguments: '{}' } },
  result: { toolCallId: toToolCallId({ raw: 'call-1' }), status: 'success', content: { type: 'text', text: 'done' } },
});

describe('ToolCallGroupItem in-sequence auto-expand', () => {
  beforeEach(() => {
    vi.mocked(useToolCallOutput).mockReturnValue({
      getOutput: vi.fn().mockReturnValue(computed(() => undefined)),
      TEST_ONLY: {},
    });
  });

  it('is collapsed by default outside a sequence', () => {
    const wrapper = mount(ToolCallGroupItem, {
      props: { toolCalls: [makeToolCall()] },
    });

    expect(wrapper.vm.TEST_ONLY.isExpanded.value).toBe(false);
  });

  it('auto-expands when inSequence is provided', () => {
    const wrapper = mount(ToolCallGroupItem, {
      props: { toolCalls: [makeToolCall()] },
      global: { provide: { inSequence: true } },
    });

    expect(wrapper.vm.TEST_ONLY.isExpanded.value).toBe(true);
  });

  it('renders ToolCallItem contents when inSequence', () => {
    const wrapper = mount(ToolCallGroupItem, {
      props: { toolCalls: [makeToolCall()] },
      global: { provide: { inSequence: true } },
    });

    expect(wrapper.find('[data-testid="lm-tool-call"]').exists()).toBe(true);
  });

  it('clicking inside expanded content does not collapse the group', async () => {
    const wrapper = mount(ToolCallGroupItem, {
      props: { toolCalls: [makeToolCall()] },
      global: { provide: { inSequence: true } },
    });

    expect(wrapper.vm.TEST_ONLY.isExpanded.value).toBe(true);

    // Click inside the ToolCallItem (the preview area bubbles up in DOM)
    await wrapper.find('[data-testid="lm-tool-call"]').trigger('click');

    // Group should still be expanded — click.stop on content area prevents collapse
    expect(wrapper.vm.TEST_ONLY.isExpanded.value).toBe(true);
  });

  it('disables editing the same grouped result while its draft is saving', async () => {
    const call = makeToolCall();
    const chatId = toChatId({ raw: 'tool-chat' });
    const node: ToolMessageNode = { id: call.nodeId, role: 'tool', createdAt: 0, replies: { items: [] }, lmParameters: undefined, modelId: undefined, parts: [{ type: 'tool_result', result: call.result }] };
    const finish = beginPendingMessageEdit({ chatId, messageId: node.id });
    const wrapper = mount(ToolCallGroupItem, { props: { node, chatId, toolCalls: [call], beginEdit: () => undefined } });
    using _cleanup = {
      [Symbol.dispose]() {
        finish();
        wrapper.unmount();
      },
    };
    expect(wrapper.get('[data-testid="edit-tool-results"]').attributes('disabled')).toBeDefined();
    finish();
    await nextTick();
    expect(wrapper.get('[data-testid="edit-tool-results"]').attributes('disabled')).toBeUndefined();
  });

  it('clicking the group header collapses the group', async () => {
    const wrapper = mount(ToolCallGroupItem, {
      props: { toolCalls: [makeToolCall()] },
      global: { provide: { inSequence: true } },
    });

    expect(wrapper.vm.TEST_ONLY.isExpanded.value).toBe(true);

    await wrapper.find('[data-testid="tool-call-group-header"]').trigger('click');

    expect(wrapper.vm.TEST_ONLY.isExpanded.value).toBe(false);
  });
});
