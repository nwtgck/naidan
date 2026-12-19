import { storageService } from '@/storage/service';
import type { ChatGroupId, ChatId, VolumeId } from '@/01-models/ids';
import type { Mount, Settings } from '@/01-models/types';
import type { VolumeAccess } from '@/storage/service/volume-access';
import { getEffectiveWeshMounts, shouldIncludeWritableTmpMount } from './mount-policy';
import { createNaidanSysfsMount } from './naidan-sysfs/mount';
import { normalizePath } from './path';
import type { NaidanSysfsAccessScope, WeshMount } from './types';
import { volumeAccessToWeshMount } from './volume-mount';

export type ChatWeshContext = {
  chatMounts: readonly Mount[] | undefined,
  chatGroupMounts: readonly Mount[] | undefined,
  chatId: ChatId | undefined,
  chatGroupId: ChatGroupId | undefined,
  naidanSysfsAccessScope: NaidanSysfsAccessScope,
};

export async function resolveChatWeshEnvironment({
  settings,
  context,
  tmpHandle,
  signal,
}: {
  settings: Pick<Settings, 'storageType'> & { mounts: readonly Mount[] },
  context: ChatWeshContext,
  tmpHandle: FileSystemDirectoryHandle | undefined,
  signal: AbortSignal | undefined,
}) {
  signal?.throwIfAborted();
  const { chatMounts, chatGroupMounts, chatId, chatGroupId, naidanSysfsAccessScope } = context;
  const mounts: WeshMount[] = [];
  if (shouldIncludeWritableTmpMount({ storageType: settings.storageType })) {
    if (tmpHandle !== undefined) {
      mounts.push({ type: 'directory', path: '/tmp', handle: tmpHandle, readOnly: false });
    } else if (chatId !== undefined) {
      return undefined;
    }
  }

  switch (naidanSysfsAccessScope) {
  case 'none':
    break;
  case 'current_chat_only':
  case 'current_chat_with_chat_group':
  case 'main_chats': {
    const mount = createNaidanSysfsMount({
      storageType: settings.storageType,
      visibility: naidanSysfsAccessScope,
      binaryObjectAccess: 'data',
      currentChatId: chatId,
      currentChatGroupId: chatGroupId,
    });
    if (mount !== undefined) {
      mounts.push(mount);
    }
    break;
  }
  default: {
    const exhaustive: never = naidanSysfsAccessScope;
    throw new Error(`Unhandled Naidan Sysfs access scope: ${String(exhaustive)}`);
  }
  }

  const volumeAccesses = new Map<VolumeId, VolumeAccess>();
  // The last available mount at a path wins, from settings through group to chat.
  for (const mount of [...settings.mounts, ...(chatGroupMounts ?? []), ...(chatMounts ?? [])]) {
    const access = volumeAccesses.get(mount.volumeId) ?? await storageService.resolveVolumeAccess({ volumeId: mount.volumeId });
    signal?.throwIfAborted();
    const resolved = volumeAccessToWeshMount({ mount, access });
    if (resolved !== undefined) {
      mounts.push(resolved);
      volumeAccesses.set(mount.volumeId, access);
    }
  }

  const effectiveMounts = getEffectiveWeshMounts({ mounts });
  const hasHomeMount = effectiveMounts.some(mount => {
    const path = normalizePath({ cwd: '/', path: mount.path });
    return path === '/home/user' || path.startsWith('/home/user/');
  });

  return {
    worker: {
      rootHandle: 'readonly' as const,
      mounts: effectiveMounts,
      user: 'user',
      initialEnv: {},
      initialCwd: hasHomeMount ? '/home/user' : undefined,
    },
    volumeAccesses,
  };
}

// Export internal state and logic used only for testing here. Do not reference these in production logic.
export const TEST_ONLY = {
};
