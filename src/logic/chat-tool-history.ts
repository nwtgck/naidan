import type { MessageId, ToolCallId } from '@/01-models/ids';
import type { MessageNode } from '@/01-models/types';

export function toolNamesByResultMessage({ messages }: { messages: readonly MessageNode[] }): ReadonlyMap<MessageId, ReadonlyMap<ToolCallId, string>> {
  const byMessage = new Map<MessageId, ReadonlyMap<ToolCallId, string>>();
  const names = new Map<ToolCallId, string>();
  for (const node of messages) {
    switch (node.role) {
    case 'user':
      names.clear();
      break;
    case 'assistant':
      for (const part of node.parts) {
        switch (part.type) {
        case 'tool_call': names.set(part.toolCall.id, part.toolCall.function.name);
          break;
        case 'text':
        case 'reasoning': break;
        default: throw new Error(String(part satisfies never));
        }
      }
      break;
    case 'system': break;
    case 'tool': byMessage.set(node.id, new Map(names));
      break;
    default: throw new Error(String(node satisfies never));
    }
  }
  return byMessage;
}

export const TEST_ONLY = {
};
