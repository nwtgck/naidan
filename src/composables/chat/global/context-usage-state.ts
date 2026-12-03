import { shallowReactive, toRaw } from 'vue';
import type { ContextUsage } from '@/01-models/context-usage';
import type { ChatId, MessageId } from '@/01-models/ids';
import type { AssistantMessageNode, Chat } from '@/01-models/types';
import type { ChatGenerationTelemetryEvent } from '@/logic/generate-chat-turn';
import { getChatBranchIterator } from '@/logic/chat-tree';
import { readGenerationAssistantProof } from './generation-metrics-state';

const MAX_RETAINED_CALLS = 256;

type ContextUsageMeasurement = { modelId: string | undefined, contextUsage: ContextUsage };
type RecordedPresentation = ContextUsageMeasurement & { status: 'recorded', messageId: MessageId };
type Entry =
  | { status: 'pending', node: AssistantMessageNode }
  | ({ status: 'recorded', proof: string } & ContextUsageMeasurement)
  | { status: 'interrupted' | 'unavailable', modelId: string | undefined };
type ContextUsageEvent = Exclude<ChatGenerationTelemetryEvent, { type: 'sample' }>;

export type ContextUsagePresentation = RecordedPresentation | (
  { messageId: MessageId, modelId: string | undefined } & (
    | { status: 'pending', previousMeasurement: RecordedPresentation | undefined }
    | { status: 'interrupted' | 'unavailable' }
  )
);

function readRecorded({ node, entry }: { node: AssistantMessageNode, entry: Entry | undefined }): RecordedPresentation | undefined {
  if (entry?.status === 'recorded' && entry.modelId === node.modelId && entry.proof === readGenerationAssistantProof({ node })) {
    return { status: 'recorded', messageId: node.id, modelId: entry.modelId, contextUsage: entry.contextUsage };
  }
  return undefined;
}

/** Retain the context of a completed call on the page that issued it. */
export function createContextUsageState() {
  const chats = shallowReactive(new Map<ChatId, Map<MessageId, Entry>>());
  const active = new Map<ChatId, { owner: AbortSignal, node: AssistantMessageNode | undefined }>();

  function finish({ chatId, owner }: { chatId: ChatId, owner: AbortSignal }): void {
    const run = active.get(chatId);
    if (run?.owner !== owner) {
      return;
    }
    active.delete(chatId);
    const entries = chats.get(chatId);
    const node = run.node;
    if (node !== undefined && entries?.get(node.id)?.status === 'pending') {
      entries.set(node.id, { status: 'interrupted', modelId: node.modelId });
    }
  }

  function start({ chatId, owner }: { chatId: ChatId, owner: AbortSignal }): void {
    const previous = active.get(chatId);
    if (previous !== undefined) {
      finish({ chatId, owner: previous.owner });
    }
    if (!owner.aborted) {
      active.set(chatId, { owner, node: undefined });
    }
  }

  function prepare({ chatId, owner, node }: { chatId: ChatId, owner: AbortSignal, node: AssistantMessageNode }): void {
    const run = active.get(chatId);
    if (run?.owner !== owner || owner.aborted || run.node !== undefined) {
      return;
    }
    let entries = chats.get(chatId);
    if (entries === undefined) {
      entries = shallowReactive(new Map<MessageId, Entry>());
      chats.set(chatId, entries);
    }
    run.node = toRaw(node);
    entries.delete(node.id);
    entries.set(node.id, { status: 'pending', node: run.node });
    if (entries.size > MAX_RETAINED_CALLS) {
      const oldest = entries.keys().next();
      if (!oldest.done) {
        entries.delete(oldest.value);
      }
    }
  }

  function observe({ chatId, owner, node, event }: { chatId: ChatId, owner: AbortSignal, node: AssistantMessageNode, event: ContextUsageEvent }): void {
    const run = active.get(chatId);
    if (run?.owner !== owner || node.id !== event.messageId) {
      return;
    }
    switch (event.type) {
    case 'started':
      prepare({ chatId, owner, node });
      return;
    case 'finished': {
      const entries = chats.get(chatId);
      if (run.node !== toRaw(node) || entries?.get(node.id)?.status !== 'pending') {
        return;
      }
      run.node = undefined;
      const { result } = event;
      const completed = !owner.aborted && (result?.type === 'finished'
        || (result?.type === 'interrupted' && (result.reason === 'limit' || result.reason === 'stop_sequence')));
      if (completed && result.contextUsage !== undefined) {
        entries.set(node.id, { status: 'recorded', modelId: node.modelId, contextUsage: result.contextUsage, proof: readGenerationAssistantProof({ node }) });
      } else {
        entries.set(node.id, { status: completed ? 'unavailable' : 'interrupted', modelId: node.modelId });
      }
      return;
    }
    default: {
      const exhaustive: never = event;
      throw new Error(`Unhandled generation telemetry: ${exhaustive}`);
    }
    }
  }

  function presentation({ chat }: { chat: Chat }): ContextUsagePresentation | undefined {
    const entries = chats.get(chat.id);
    if (entries === undefined) {
      return undefined;
    }
    const [node, ...earlierNodes] = [...getChatBranchIterator({ chat })].reverse().filter(item => item.role === 'assistant');
    if (node === undefined) {
      return undefined;
    }
    const previousMeasurement = (): RecordedPresentation | undefined => {
      for (const earlierNode of earlierNodes) {
        const measurement = readRecorded({ node: earlierNode, entry: entries.get(earlierNode.id) });
        if (measurement !== undefined) {
          return measurement;
        }
      }
      return undefined;
    };
    const entry = entries.get(node.id);
    switch (entry?.status) {
    case undefined:
      // An assistant can become visible while the turn is still being saved.
      return previousMeasurement();
    case 'pending':
      return entry.node === toRaw(node)
        ? { status: 'pending', messageId: node.id, modelId: node.modelId, previousMeasurement: previousMeasurement() }
        : undefined;
    case 'recorded':
      return readRecorded({ node, entry });
    case 'interrupted': case 'unavailable':
      return entry.modelId === node.modelId ? { status: entry.status, messageId: node.id, modelId: entry.modelId } : undefined;
    default: {
      const exhaustive: never = entry;
      throw new Error(`Unhandled context usage state: ${exhaustive}`);
    }
    }
  }

  function prune({ chat }: { chat: Chat }): void {
    const entries = chats.get(chat.id);
    if (entries === undefined) {
      return;
    }
    const ids = new Set<MessageId>();
    const stack = [...chat.root.items];
    while (stack.length > 0) {
      const node = stack.pop()!;
      switch (node.role) {
      case 'assistant':
        ids.add(node.id);
        break;
      case 'user': case 'system': case 'tool': break;
      default: {
        const exhaustive: never = node;
        throw new Error(`Unhandled chat message: ${exhaustive}`);
      }
      }
      stack.push(...node.replies.items);
    }
    for (const [id, entry] of entries) {
      if (entry.status !== 'pending' && !ids.has(id)) {
        entries.delete(id);
      }
    }
  }

  function clearChat({ chatId }: { chatId: ChatId }): void {
    active.delete(chatId);
    chats.delete(chatId);
  }

  function clear(): void {
    active.clear();
    chats.clear();
  }

  return { start, prepare, observe, finish, presentation, prune, clearChat, clear };
}

export const contextUsageState = createContextUsageState();

export const TEST_ONLY = {
};
