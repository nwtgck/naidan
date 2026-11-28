import { resolveChatWeshEnvironment } from '@/features/wesh/chat-worker-environment';
import type { Tool } from '@/01-models/tool';
import type { ChatGroupId, ChatId } from '@/01-models/ids';
import type { Mount, Settings } from '@/01-models/types';
import { shouldIncludeWritableTmpMount } from '@/features/wesh/mount-policy';
import type { NaidanSysfsAccessScope } from '@/features/wesh/types';
import { createFileProtocolCompatibleWeshWorkerClient } from '@/features/wesh/worker/client';
import { createWeshTool } from '@/features/tools/wesh';
import {
  abortOngoingScans,
  getVolumeExtensions,
  isVolumeScanned,
  startVolumeAccessExtensionScan,
} from '@/features/tools/wesh/volume-extension-cache';
import { buildShellDescription } from '@/features/tools/wesh/shell-description';

export async function createShellExecuteTool({
  settings,
  chatGroupMounts,
  chatMounts,
  chatId,
  chatGroupId,
  naidanSysfsAccessScope,
  tmpHandle,
}: {
  settings: Settings,
  chatGroupMounts: Mount[] | undefined,
  chatMounts: Mount[] | undefined,
  chatId: ChatId | undefined,
  chatGroupId: ChatGroupId | undefined,
  naidanSysfsAccessScope: NaidanSysfsAccessScope,
  tmpHandle: FileSystemDirectoryHandle | undefined,
}): Promise<Tool | undefined> {
  if (shouldIncludeWritableTmpMount({ storageType: settings.storageType }) && tmpHandle === undefined) {
    return undefined;
  }
  const environment = await resolveChatWeshEnvironment({
    settings,
    context: { chatGroupMounts, chatMounts, chatId, chatGroupId, naidanSysfsAccessScope },
    tmpHandle,
    signal: undefined,
  });
  if (environment === undefined) {
    return undefined;
  }

  const client = await createFileProtocolCompatibleWeshWorkerClient(environment.worker);
  const { mounts } = environment.worker;
  const allMounts = [...settings.mounts, ...(chatGroupMounts ?? []), ...(chatMounts ?? [])];

  abortOngoingScans();
  const detectedExtensions = new Set<string>();
  for (const mount of allMounts) {
    for (const extension of getVolumeExtensions({ volumeId: mount.volumeId })) {
      detectedExtensions.add(extension);
    }
  }

  for (const [volumeId, access] of environment.volumeAccesses) {
    if (!isVolumeScanned({ volumeId })) {
      void startVolumeAccessExtensionScan({ volumeId, access }).catch(() => undefined);
    }
  }

  return createWeshTool({
    client,
    mounts,
    name: 'shell_execute',
    description: buildShellDescription({ mounts, detectedExtensions }),
    defaultStdoutLimit: 32768,
    defaultStderrLimit: 16384,
  });
}

// Export internal state and logic used only for testing here. Do not reference these in production logic.
// ESLint-required for TypeScript modules.
export const TEST_ONLY = {
};
