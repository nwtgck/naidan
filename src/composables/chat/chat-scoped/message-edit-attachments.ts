import type { Attachment, MessageNode } from '@/01-models/types';
import type { BinaryObjectId } from '@/01-models/ids';
import { generateId } from '@/01-models/id';
import { storageService, type ChatContentAttachmentFile } from '@/storage/service';
import { useConfirm } from '@/composables/useConfirm';
import { useSettings } from '@/composables/useSettings';
import { ensureStrings } from '@/strings';

export async function persistMessageAttachment({ attachment }: { attachment: Attachment }): Promise<Attachment> {
  switch (attachment.status) {
  case 'memory': {
    if (!storageService.canPersistBinary) {
      return attachment;
    }
    const { blob, status: _status, ...metadata } = attachment;
    try {
      await storageService.saveFile({ blob, binaryObjectId: metadata.binaryObjectId, name: metadata.originalName });
      return { ...metadata, status: 'persisted' };
    } catch {
      return attachment;
    }
  }
  case 'persisted':
  case 'missing':
    return attachment;
  default: throw new Error(String(attachment satisfies never));
  }
}

/** Update the private proposed nodes and stage their new files for the same write. */
export function stageEditedAttachmentFiles({ messages }: { messages: readonly MessageNode[] }): ChatContentAttachmentFile[] {
  const canPersistBinary = storageService.canPersistBinary;
  const files = new Map<BinaryObjectId, ChatContentAttachmentFile>();
  for (const message of messages) {
    for (const part of message.parts) {
      if (part.type !== 'attachment' || part.attachment.status !== 'memory') {
        continue;
      }
      const { blob, status: _status, ...metadata } = part.attachment;
      // Older records can retain a memory descriptor after losing its body.
      if (blob === undefined) {
        part.attachment = { ...metadata, status: 'missing' };
        continue;
      }
      if (!canPersistBinary) {
        continue;
      }
      const file = files.get(metadata.binaryObjectId) ?? { binaryObjectId: generateId<BinaryObjectId>(), blob, name: metadata.originalName };
      files.set(metadata.binaryObjectId, file);
      part.attachment = { ...metadata, binaryObjectId: file.binaryObjectId, status: 'persisted' };
    }
  }
  return [...files.values()];
}

export async function confirmTemporaryAttachments(): Promise<boolean> {
  const settings = useSettings();
  if (settings.settings.value.heavyContentAlertDismissed !== false) {
    return true;
  }
  const confirmed = await useConfirm().showConfirm({
    title: await ensureStrings.chatGenerationFlow__attachments_cannot_be_saved(),
    message: await ensureStrings.chatGenerationFlow__local_storage_attachments_are_only_available_during_this_session(),
    confirmButtonText: await ensureStrings.chatGenerationFlow__continue_anyway(),
    cancelButtonText: await ensureStrings.chatGenerationFlow__cancel(),
  });
  if (confirmed) {
    settings.setHeavyContentAlertDismissed?.({ dismissed: true });
  }
  return confirmed;
}

export async function confirmNewTemporaryAttachments({ messages, previousMessages }: {
  messages: readonly MessageNode[], previousMessages: Iterable<MessageNode>,
}): Promise<boolean> {
  if (storageService.canPersistBinary) {
    return true;
  }
  const previous = new Set<BinaryObjectId>();
  for (const message of previousMessages) {
    for (const part of message.parts) {
      switch (part.type) {
      case 'attachment': previous.add(part.attachment.binaryObjectId);
        break;
      case 'text': case 'reasoning': case 'tool_call': case 'tool_result': break;
      default: throw new Error(String(part satisfies never));
      }
    }
  }
  const hasNew = messages.some(message => message.parts.some(part => part.type === 'attachment'
    && part.attachment.status === 'memory' && part.attachment.blob !== undefined && !previous.has(part.attachment.binaryObjectId)));
  return !hasNew || await confirmTemporaryAttachments();
}

export const TEST_ONLY = {
};
