import { describe, expect, it } from 'vitest';
import { reactive } from 'vue';
import type { AssistantMessageNode, Chat, ToolMessageNode } from '@/01-models/types';
import type { ContextUsage } from '@/01-models/context-usage';
import { toChatId, toMessageId } from '@/01-models/ids';
import type { ChatGenerationResult } from '@/01-models/lm';
import { createContextUsageState } from './context-usage-state';

const usage: ContextUsage = {
  contextCapacityTokens: 4096,
  inputTokens: 17,
  inputContextSlots: 17,
  maximumOutputTokens: 40,
  reusedInputTokens: 15,
  outputTokens: 1,
  modelAllocation: { runtimeId: 'runtime', allocationId: 'allocation' },
};

function assistant({ id }: { id: string }): AssistantMessageNode {
  return { id: toMessageId({ raw: id }), role: 'assistant', modelId: 'model', lmParameters: undefined, createdAt: 1, interruption: undefined, parts: [], replies: { items: [] } };
}

function fixture() {
  const node = reactive(assistant({ id: 'assistant' }));
  const chat: Chat = reactive({ id: toChatId({ raw: 'chat' }), title: null, createdAt: 1, updatedAt: 1, debugEnabled: false, root: { items: [node] }, currentLeafId: node.id });
  const state = createContextUsageState();
  const controller = new AbortController();
  state.start({ chatId: chat.id, owner: controller.signal });
  return { node, chat, state, controller };
}

function startCall({ state, chat, node, owner }: {
  state: ReturnType<typeof createContextUsageState>, chat: Chat, node: AssistantMessageNode, owner: AbortSignal,
}): void {
  state.observe({ chatId: chat.id, owner, node, event: { type: 'started', messageId: node.id } });
}

function finishCall({ state, chat, node, owner, result }: {
  state: ReturnType<typeof createContextUsageState>, chat: Chat, node: AssistantMessageNode, owner: AbortSignal, result: ChatGenerationResult,
}): void {
  state.observe({ chatId: chat.id, owner, node, event: { type: 'finished', messageId: node.id, result } });
}

describe('context usage of the selected chat branch', () => {
  it('keeps one-token results from completed calls without speed metrics', () => {
    const { node, chat, state, controller } = fixture();
    const owner = controller.signal;
    state.prepare({ chatId: chat.id, owner, node });
    expect(state.presentation({ chat })).toEqual({ status: 'pending', messageId: node.id, modelId: 'model', previousMeasurement: undefined });
    startCall({ state, chat, node, owner });
    finishCall({ state, chat, node, owner, result: { type: 'interrupted', reason: 'limit', contextUsage: usage } });
    state.finish({ chatId: chat.id, owner });
    expect(state.presentation({ chat })).toEqual({ status: 'recorded', messageId: node.id, modelId: 'model', contextUsage: usage });
    expect(JSON.stringify(chat)).not.toContain('contextUsage');
    expect(createContextUsageState().presentation({ chat })).toBeUndefined();
  });

  it('keeps the last measurement visible through a tool wait and continuation until the new measurement arrives', () => {
    const { node, chat, state, controller } = fixture();
    const owner = controller.signal;
    startCall({ state, chat, node, owner });
    finishCall({ state, chat, node, owner, result: { type: 'finished', next: 'tool_results', contextUsage: usage } });
    const tool: ToolMessageNode = { id: toMessageId({ raw: 'tool' }), role: 'tool', modelId: undefined, lmParameters: undefined, createdAt: 2, parts: [], replies: { items: [] } };
    node.replies.items.push(tool);
    chat.currentLeafId = tool.id;
    expect(state.presentation({ chat })).toMatchObject({ status: 'recorded', messageId: node.id });

    const continuation = reactive(assistant({ id: 'continuation' }));
    tool.replies.items.push(continuation);
    chat.currentLeafId = continuation.id;
    expect(state.presentation({ chat })).toMatchObject({ status: 'recorded', messageId: node.id });
    state.prepare({ chatId: chat.id, owner, node: continuation });
    expect(state.presentation({ chat })).toEqual({
      status: 'pending',
      messageId: continuation.id,
      modelId: 'model',
      previousMeasurement: { status: 'recorded', messageId: node.id, modelId: 'model', contextUsage: usage },
    });
    startCall({ state, chat, node: continuation, owner });
    const continuationUsage = { ...usage, inputTokens: 100, inputContextSlots: 100, reusedInputTokens: 30 };
    finishCall({ state, chat, node: continuation, owner, result: { type: 'finished', next: 'user', contextUsage: continuationUsage } });
    expect(state.presentation({ chat })).toMatchObject({ status: 'recorded', messageId: continuation.id, contextUsage: continuationUsage });
  });

  it('uses the latest valid measurement on the selected branch with its own model identity', () => {
    const { node, chat, state, controller } = fixture();
    const owner = controller.signal;
    startCall({ state, chat, node, owner });
    finishCall({ state, chat, node, owner, result: { type: 'finished', next: 'user', contextUsage: usage } });

    const edited = reactive(assistant({ id: 'edited' }));
    node.replies.items.push(edited);
    startCall({ state, chat, node: edited, owner });
    finishCall({ state, chat, node: edited, owner, result: { type: 'finished', next: 'user', contextUsage: { ...usage, outputTokens: 2 } } });
    edited.parts.push({ type: 'text', text: 'Edited after completion', completeness: 'complete' });

    const current = reactive({ ...assistant({ id: 'current' }), modelId: 'new-model' });
    edited.replies.items.push(current);
    chat.currentLeafId = current.id;
    startCall({ state, chat, node: current, owner });
    expect(state.presentation({ chat })).toEqual({
      status: 'pending',
      messageId: current.id,
      modelId: 'new-model',
      previousMeasurement: { status: 'recorded', messageId: node.id, modelId: 'model', contextUsage: usage },
    });
  });

  it('rejects a replaced owner and assistant instance and retains unavailable for the new call', () => {
    const { node, chat, state, controller } = fixture();
    startCall({ state, chat, node, owner: controller.signal });
    const owner = new AbortController().signal;
    const replacement = reactive(assistant({ id: 'assistant' }));
    chat.root.items.splice(0, 1, replacement);
    state.start({ chatId: chat.id, owner });
    startCall({ state, chat, node: replacement, owner });
    const result = { type: 'finished', next: 'user', contextUsage: usage } as const;
    finishCall({ state, chat, node, owner: controller.signal, result });
    finishCall({ state, chat, node, owner, result });
    state.finish({ chatId: chat.id, owner: controller.signal });
    expect(state.presentation({ chat })).toMatchObject({ status: 'pending' });
    finishCall({ state, chat, node: replacement, owner, result: { type: 'finished', next: 'user' } });
    expect(state.presentation({ chat })).toMatchObject({ status: 'unavailable' });
  });

  it('rejects an aborted result and switches to the value of the selected branch', () => {
    const { node, chat, state, controller } = fixture();
    startCall({ state, chat, node, owner: controller.signal });
    finishCall({ state, chat, node, owner: controller.signal, result: { type: 'finished', next: 'user', contextUsage: usage } });
    const second = reactive(assistant({ id: 'other-branch' }));
    chat.root.items.push(second);
    chat.currentLeafId = second.id;
    expect(state.presentation({ chat })).toBeUndefined();

    const next = new AbortController();
    state.start({ chatId: chat.id, owner: next.signal });
    state.prepare({ chatId: chat.id, owner: next.signal, node: second });
    expect(state.presentation({ chat })).toEqual({ status: 'pending', messageId: second.id, modelId: 'model', previousMeasurement: undefined });
    next.abort();
    finishCall({ state, chat, node: second, owner: next.signal, result: { type: 'finished', next: 'user', contextUsage: usage } });
    expect(state.presentation({ chat })).toMatchObject({ status: 'interrupted', messageId: second.id });
    chat.currentLeafId = node.id;
    expect(state.presentation({ chat })).toMatchObject({ status: 'recorded', messageId: node.id });
    node.parts.push({ type: 'text', text: 'edited', completeness: 'complete' });
    expect(state.presentation({ chat })).toBeUndefined();
  });

  it('prunes deleted messages and retires a pending call even without its terminal event', () => {
    const { node, chat, state, controller } = fixture();
    const owner = controller.signal;
    startCall({ state, chat, node, owner });
    state.finish({ chatId: chat.id, owner });
    expect(state.presentation({ chat })).toMatchObject({ status: 'interrupted' });
    state.prune({ chat: { ...chat, root: { items: [] } } });
    expect(state.presentation({ chat })).toBeUndefined();
  });
});
