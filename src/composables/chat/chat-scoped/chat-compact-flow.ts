import { isConfiguredEndpoint } from '@/01-models/endpoint';
import { ensureStrings } from '@/strings';
import type { ChatGroup, Endpoint, LmParameters, SidebarItem } from '@/01-models/types';
import {
  buildCompactRequestMessages,
  createCompactBranchFromResponse,
  createCompactChatMessagesFromPrefix,
  createCompactRequestPreview,
  createProviderForCompact,
  getHeaderCompactBoundary,
  splitCompactPath,
  type ContextCompactPromptMode,
} from '@/logic/context-compact';
import { resolveChatSettings } from '@/logic/chat-settings-resolver';
import { getChatBranchIterator } from '@/logic/chat-tree';
import { copyMessageWithoutReplies } from '@/logic/copy-message-node';
import { consumeChatGeneration } from '@/logic/consume-chat-generation';
import { getMessageText } from '@/01-models/message-text';
import { storageService } from '@/storage/service';
import { generateId } from '@/01-models/id';
import { useGlobalEvents } from '@/composables/useGlobalEvents';
import { useSettings } from '@/composables/useSettings';
import { useChatWeshPreferences } from '@/features/tools/composables/useChatWeshPreferences';
import type { ChatId, MessageId } from '@/01-models/ids';
import {
  chatRuntimeStore,
  contextCompactRuntime,
  getLiveChat,
  getLiveChatById,
  getReadonlyChat,
  isProcessing,
  registerLiveInstance,
  rootItems,
  triggerCurrentChat as notifyChatChanged,
  updateChatContent,
  updateChatMeta,
} from '@/composables/chat/global/chat-core-singletons';
import { captureChatContentWrite, beginChatModelBindingGeneration, getKnownChatModelBindingMessages, synchronizeChatModelBindingAdmission, withChatModelBindingOperation, type ChatModelBindingOperation } from '@/composables/chat/chat-scoped/chat-model-binding-operations';

export type CompactCurrentBranchResult =
  | {
      status: 'compacted',
      chatId: ChatId,
      compactNodeId: MessageId,
      currentLeafId: MessageId,
    }
  | {
      status: 'skipped',
      reason:
        | 'no_current_chat'
        | 'already_processing'
        | 'not_enough_messages'
        | 'empty_prefix'
        | 'missing_model_or_endpoint'
        | 'empty_response',
    }
  | {
      status: 'aborted',
    };

function resolveCompactModelId({
  chatModelId,
  resolvedModelId,
}: {
  chatModelId: string | undefined,
  resolvedModelId: string,
}): string | undefined {
  return chatModelId || resolvedModelId;
}

function resolveCompactLmParameters({
  endpoint,
  parameters,
}: {
  endpoint: Endpoint,
  parameters: LmParameters | undefined,
}): LmParameters | undefined {
  switch (endpoint.type) {
  case 'browser_provided_lm':
  case 'unsupported_experimental_endpoint':
    return undefined;
  case 'naidan_rpc':
  case 'openai':
  case 'ollama':
  case 'llama_cpp_browser':
  case 'transformers_js':
    return parameters;
  default: {
    const _ex: never = endpoint;
    throw new Error(`Unhandled endpoint: ${((_ex satisfies never) as { readonly type: string }).type}`);
  }
  }
}

export async function runCompactCurrentBranchForChat({
  chatId,
  keepRecentMessages,
  instructionOverride,
}: {
  chatId: ChatId,
  keepRecentMessages: number,
  instructionOverride: string | undefined,
}): Promise<CompactCurrentBranchResult> {
  return await withChatModelBindingOperation({ chatId, operation: ({ bindingOperation }) => runCompactBranchWithBinding({ chatId, keepRecentMessages, instructionOverride, bindingOperation }) });
}

async function runCompactBranchWithBinding({ chatId, keepRecentMessages, instructionOverride, bindingOperation }: {
  chatId: ChatId, keepRecentMessages: number, instructionOverride: string | undefined, bindingOperation: ChatModelBindingOperation,
}): Promise<CompactCurrentBranchResult> {
  const targetChat = getLiveChatById({ chatId });
  if (targetChat === null) {
    return { status: 'skipped', reason: 'no_current_chat' };
  }
  if (isProcessing({ chatId })) {
    return { status: 'skipped', reason: 'already_processing' };
  }
  const synchronized = await synchronizeChatModelBindingAdmission({ chatId });
  switch (synchronized) {
  case 'changed':
    useGlobalEvents().addErrorEvent({ source: 'chat-compact-flow:model-binding', message: await ensureStrings.LlamaCppBrowserModelLaunch__chat_settings_changed() });
    return { status: 'aborted' };
  case 'synchronized': break;
  default: {
    const exhaustive: never = synchronized;
    throw new Error(String(exhaustive));
  }
  }
  const mutableChat = getLiveChat({ chat: targetChat });
  const write = captureChatContentWrite({ chat: mutableChat, dependency: 'model', bindingOperation });
  if (isProcessing({ chatId: mutableChat.id })) {
    return { status: 'skipped', reason: 'already_processing' };
  }

  const path = Array.from(getChatBranchIterator({ chat: mutableChat }), message => copyMessageWithoutReplies({ message }));
  const boundaryMessageId = getHeaderCompactBoundary({
    path,
    keepRecentMessages,
  });
  if (boundaryMessageId === undefined) {
    return { status: 'skipped', reason: 'not_enough_messages' };
  }

  const split = splitCompactPath({
    path,
    boundaryMessageId,
  });
  if (split === undefined || split.prefix.length === 0) {
    return { status: 'skipped', reason: 'empty_prefix' };
  }

  const controller = new AbortController();
  contextCompactRuntime.setActiveContextCompaction({
    chatId: mutableChat.id,
    controller,
  });
  chatRuntimeStore.startTask({ key: { kind: 'process', chatId: mutableChat.id } });
  registerLiveInstance({ chat: mutableChat });
  contextCompactRuntime.setProgress({
    chatId: mutableChat.id,
    progress: {
      phase: 'preparing',
      compactedMessageCount: split.prefix.length,
      suffixMessageCount: split.suffix.length,
    },
  });

  try {
    const { settings } = useSettings();
    const { addErrorEvent } = useGlobalEvents();
    const { getNaidanSysfsAccessScope } = useChatWeshPreferences();
    const loadedChat = getReadonlyChat({ chatId: mutableChat.id }) ?? mutableChat;
    const resolved = resolveChatSettings({
      chat: loadedChat,
      groups: collectChatGroups({ items: rootItems.value }),
      globalSettings: settings.value,
    });
    const resolvedModel = resolveCompactModelId({
      chatModelId: mutableChat.modelId,
      resolvedModelId: resolved.modelId,
    });

    const hasReachableEndpoint = isConfiguredEndpoint({
      endpoint: resolved.endpoint,
    });
    if (!resolvedModel || !hasReachableEndpoint) {
      const message = await ensureStrings.contextCompact__requires_a_configured_model_and_endpoint();
      addErrorEvent({
        source: 'useChat:compactCurrentBranch',
        message,
      });
      contextCompactRuntime.setProgress({
        chatId: mutableChat.id,
        progress: {
          phase: 'failed',
          message,
        },
      });
      return { status: 'skipped', reason: 'missing_model_or_endpoint' };
    }
    bindingOperation.captureModelSource({ endpoint: resolved.endpoint, modelId: resolvedModel });
    const bindingGeneration = beginChatModelBindingGeneration({ chatId, endpoint: resolved.endpoint, modelId: resolvedModel });
    const knownMessages = new Set(getKnownChatModelBindingMessages({ chatId, modelId: resolvedModel }));

    const promptMode = resolveCompactPromptMode({
      accessScope: getNaidanSysfsAccessScope({ chatId: mutableChat.id }),
    });
    contextCompactRuntime.setProgress({
      chatId: mutableChat.id,
      progress: {
        phase: 'building_request',
        compactedMessageCount: split.prefix.length,
        suffixMessageCount: split.suffix.length,
        requestPreview: undefined,
      },
    });

    const prefixMessages = await createCompactChatMessagesFromPrefix({
      prefix: split.prefix,
      promptMode,
    });
    const requestMessages = buildCompactRequestMessages({
      prefix: prefixMessages,
      promptMode,
      instructionContent: instructionOverride,
    });
    const requestPreview = createCompactRequestPreview({
      messages: requestMessages,
    });
    const provider = await createProviderForCompact({
      endpoint: resolved.endpoint,
      llamaCppBrowserImageInput: resolved.llamaCppBrowser?.multimodalInput.image,
    });

    let compactContent = '';
    contextCompactRuntime.setProgress({
      chatId: mutableChat.id,
      progress: {
        phase: 'requesting_model',
        compactedMessageCount: split.prefix.length,
        suffixMessageCount: split.suffix.length,
        requestPreview,
      },
    });

    const draft = createCompactBranchFromResponse({
      compactContent: '',
      suffix: [],
      compactModelId: resolvedModel,
      createMessageId: () => generateId<MessageId>(),
      now: () => Date.now(),
    }).compactNode;
    // Consume every child, including reasoning, without installing a partial
    // compaction as a new branch. The original tree remains the source of truth.
    draft.parts = [];
    const result = await consumeChatGeneration({
      onToolCallDraftsChange: undefined,
      node: draft,
      items: provider.chat({
        debug: undefined,
        messages: requestMessages,
        model: resolvedModel,
        parameters: resolveCompactLmParameters({ endpoint: resolved.endpoint, parameters: resolved.lmParameters }),
        tools: undefined,
        readBinaryObject: async ({ binaryObjectId, signal }) => {
          signal?.throwIfAborted();
          const blob = await storageService.getFile({ binaryObjectId });
          signal?.throwIfAborted();
          if (!blob) {
            throw new Error('Cannot compact a missing binary object.');
          }
          return blob;
        },
        signal: controller.signal,
      }),
      abortController: controller,
      onChange: () => {
        compactContent = getMessageText({ message: draft });
        contextCompactRuntime.setProgress({
          chatId: mutableChat.id,
          progress: {
            phase: 'receiving_compact',
            compactedMessageCount: split.prefix.length,
            suffixMessageCount: split.suffix.length,
            outputChars: compactContent.length,
            requestPreview,
            outputPreview: compactContent,
          },
        });
      },
    });
    controller.signal.throwIfAborted();
    switch (result.type) {
    case 'finished':
      switch (result.next) {
      case 'user': break;
      case 'tool_results': throw new Error('Context compaction requested a tool instead of a summary.');
      default: {
        const _ex: never = result.next;
        throw new Error(`Unhandled compaction step: ${_ex}`);
      }
      }
      break;
    case 'error': throw result.error;
    case 'interrupted':
      switch (result.reason) {
      case 'aborted': throw new DOMException('Context compaction aborted.', 'AbortError');
      case 'limit':
      case 'stop_sequence':
      case 'unknown': throw new Error(`Context compaction stopped before completion: ${result.reason}`);
      default: {
        const _ex: never = result.reason;
        throw new Error(`Unhandled compaction interruption: ${_ex}`);
      }
      }
    default: {
      const _ex: never = result;
      throw new Error(`Unhandled compaction result: ${_ex}`);
    }
    }

    const finalCompactContent = compactContent;
    if (finalCompactContent.trim().length === 0) {
      contextCompactRuntime.setProgress({
        chatId: mutableChat.id,
        progress: {
          phase: 'failed',
          message: await ensureStrings.contextCompact__response_was_empty(),
        },
      });
      return { status: 'skipped', reason: 'empty_response' };
    }

    contextCompactRuntime.setProgress({
      chatId: mutableChat.id,
      progress: {
        phase: 'applying_branch',
        outputChars: finalCompactContent.length,
        requestPreview,
        outputPreview: finalCompactContent,
      },
    });

    const branchResult = createCompactBranchFromResponse({
      compactContent: finalCompactContent,
      suffix: split.suffix,
      compactModelId: resolvedModel,
      createMessageId: () => generateId<MessageId>(),
      now: () => Date.now(),
    });
    mutableChat.root.items.push(branchResult.compactNode);
    bindingGeneration.recordAssistant({ messageId: branchResult.compactNode.id });
    // The compaction helper copies this linear suffix in exactly the supplied order.
    let copied = branchResult.copiedSuffixHead;
    for (const original of split.suffix) {
      if (copied && knownMessages.has(original.id)) {
        bindingGeneration.recordAssistant({ messageId: copied.id });
      }
      copied = copied?.replies.items[0];
    }

    mutableChat.currentLeafId = branchResult.currentLeafId;
    mutableChat.updatedAt = Date.now();

    await updateChatContent({
      id: mutableChat.id,
      write,
      updater: ({ current }) => ({
        ...current,
        root: mutableChat.root,
        currentLeafId: mutableChat.currentLeafId,
      }),
    });
    await updateChatMeta({
      id: mutableChat.id,
      write,

      updater: ({ current }) => {
        if (current === null) {
          return mutableChat;
        }

        return {
          ...current,
          updatedAt: mutableChat.updatedAt,
          currentLeafId: mutableChat.currentLeafId,
        };
      },
    });
    notifyChatChanged({ chatId: mutableChat.id });
    bindingGeneration.finish({ persisted: true });

    contextCompactRuntime.setProgress({
      chatId: mutableChat.id,
      progress: {
        phase: 'complete',
        requestPreview,
        outputPreview: finalCompactContent,
      },
    });

    return {
      status: 'compacted',
      chatId: mutableChat.id,
      compactNodeId: branchResult.compactNode.id,
      currentLeafId: branchResult.currentLeafId,
    };
  } catch (error) {
    if ((error instanceof Error || error instanceof DOMException) && (error.name === 'AbortError' || error.message === 'Generation aborted')) {
      contextCompactRuntime.setProgress({
        chatId: mutableChat.id,
        progress: { phase: 'aborted' },
      });
      return { status: 'aborted' };
    }

    contextCompactRuntime.setProgress({
      chatId: mutableChat.id,
      progress: {
        phase: 'failed',
        message: error instanceof Error ? error.message : String(error),
      },
    });
    throw error;
  } finally {
    contextCompactRuntime.clearActiveContextCompaction({
      chatId: mutableChat.id,
      controller,
    });
    chatRuntimeStore.finishTask({ key: { kind: 'process', chatId: mutableChat.id } });
  }
}

export function abortContextCompactForChat({
  chatId,
}: {
  chatId: ChatId | undefined,
}): void {
  if (chatId === undefined) {
    return;
  }

  contextCompactRuntime.getActiveContextCompaction({ chatId })?.abort();
}

function resolveCompactPromptMode({
  accessScope,
}: {
  accessScope: ReturnType<ReturnType<typeof useChatWeshPreferences>['getNaidanSysfsAccessScope']>,
}): ContextCompactPromptMode {
  switch (accessScope) {
  case 'none':
    return 'without_message_ids';
  case 'current_chat_only':
  case 'current_chat_with_chat_group':
  case 'main_chats':
    return 'with_message_ids';
  default: {
    const _ex: never = accessScope;
    throw new Error(`Unhandled naidan sysfs access scope: ${_ex}`);
  }
  }
}

function collectChatGroups({
  items,
}: {
  items: SidebarItem[],
}): ChatGroup[] {
  const groups: ChatGroup[] = [];

  for (const item of items) {
    switch (item.type) {
    case 'chat':
      break;
    case 'chat_group':
      groups.push(item.chatGroup);
      break;
    default: {
      const _ex: never = item;
      return _ex;
    }
    }
  }

  return groups;
}

// Export internal state and logic used only for testing here. Do not reference these in production logic.
// ESLint-required for TypeScript modules.
export const TEST_ONLY = {
};
