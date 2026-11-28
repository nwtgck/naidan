import { useChatTmpDirectory } from '@/composables/chat/ui/useChatTmpDirectory';
import { useSettings } from '@/composables/useSettings';
import type { ChatGroupId, ChatId } from '@/01-models/ids';
import type { Mount } from '@/01-models/types';
import { resolveChatWeshEnvironment, type ChatWeshContext } from './chat-worker-environment';
import { shouldIncludeWritableTmpMount } from './mount-policy';
import type { NaidanSysfsAccessScope, WeshMount } from './types';

export async function prepareChatWeshWorker({ context, signal }: { context: ChatWeshContext, signal: AbortSignal | undefined }) {
  const { settings } = useSettings();
  const { storageType, mounts } = settings.value;
  const { chatId } = context;
  const { ensureChatTmpDirectory } = useChatTmpDirectory();
  signal?.throwIfAborted();
  const tmp = chatId !== undefined && shouldIncludeWritableTmpMount({ storageType })
    ? await ensureChatTmpDirectory({ chatId })
    : undefined;
  const environment = await resolveChatWeshEnvironment({
    settings: { storageType, mounts },
    context,
    tmpHandle: tmp?.handle,
    signal,
  });
  if (environment === undefined) {
    throw new Error('The chat temporary directory is unavailable.');
  }
  return environment.worker;
}

export async function buildWorkerMountsForChat({
  chatMounts,
  chatGroupMounts,
  chatId,
  chatGroupId,
  naidanSysfsAccessScope,
}: {
  chatMounts: readonly Mount[],
  chatGroupMounts: readonly Mount[] | undefined,
  chatId: ChatId | undefined,
  chatGroupId: ChatGroupId | undefined,
  naidanSysfsAccessScope: NaidanSysfsAccessScope,
}): Promise<WeshMount[]> {
  const worker = await prepareChatWeshWorker({
    context: { chatMounts, chatGroupMounts, chatId, chatGroupId, naidanSysfsAccessScope },
    signal: undefined,
  });
  return worker.mounts;
}

// Export internal state and logic used only for testing here. Do not reference these in production logic.
export const TEST_ONLY = {
};
