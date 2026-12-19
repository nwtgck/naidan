import type { VolumeId } from '@/01-models/ids';
import type { VolumeAccess } from '@/storage/service/volume-access';

const _extensionsByVolume = new Map<VolumeId, Set<string>>();
const _controllers = new Map<VolumeId, AbortController>();
const _scanPromises = new Map<VolumeId, Promise<void>>();

function getExtension({ filename }: { filename: string }): string | undefined {
  const dot = filename.lastIndexOf('.');
  if (dot === -1 || dot === filename.length - 1) {
    return undefined;
  }
  return filename.slice(dot).toLowerCase();
}

async function _doScan({
  volumeId,
  handle,
  maxFiles,
  maxDepth,
  signal,
}: {
  volumeId: VolumeId,
  handle: FileSystemDirectoryHandle,
  maxFiles: number,
  maxDepth: number,
  signal: AbortSignal,
}): Promise<void> {
  const extensions = _extensionsByVolume.get(volumeId) ?? new Set<string>();
  _extensionsByVolume.set(volumeId, extensions);

  let fileCount = 0;
  const queue: Array<{ dir: FileSystemDirectoryHandle, depth: number }> = [
    { dir: handle, depth: 0 },
  ];

  while (queue.length > 0 && fileCount < maxFiles && !signal.aborted) {
    const item = queue.shift()!;
    try {
      for await (const [name, entry] of item.dir.entries()) {
        if (signal.aborted || fileCount >= maxFiles) {
          break;
        }
        switch (entry.kind) {
        case 'file': {
          const ext = getExtension({ filename: name });
          if (ext) {
            extensions.add(ext);
          }
          fileCount++;
          break;
        }
        case 'directory': {
          if (item.depth < maxDepth) {
            queue.push({ dir: entry as FileSystemDirectoryHandle, depth: item.depth + 1 });
          }
          break;
        }
        default: {
          throw new Error(`Unhandled entry kind: ${((entry satisfies never) as { readonly kind: string }).kind}`);
        }
        }
      }
    } catch {
      // inaccessible directory — skip
    }
  }
}

export function startVolumeExtensionScan({
  volumeId,
  handle,
}: {
  volumeId: VolumeId,
  handle: FileSystemDirectoryHandle,
}): Promise<void> {
  _controllers.get(volumeId)?.abort();
  const controller = new AbortController();
  _controllers.set(volumeId, controller);
  const promise = _doScan({ volumeId, handle, maxFiles: 300, maxDepth: 4, signal: controller.signal });
  _scanPromises.set(volumeId, promise);
  return promise;
}

export async function startVolumeAccessExtensionScan({ volumeId, access }: {
  volumeId: VolumeId,
  access: VolumeAccess,
}): Promise<void> {
  switch (access.kind) {
  case 'native':
    return startVolumeExtensionScan({ volumeId, handle: access.handle });
  case 'managed': {
    const { storageService } = await import('@/storage/service');
    const { createRemoteDirectoryHandle } = await import('@/utils/remote-directory-handle');
    const connection = await storageService.createManagedVolumeAccess({ reference: access.reference, readOnly: true });
    try {
      await startVolumeExtensionScan({ volumeId, handle: createRemoteDirectoryHandle(connection) });
    } finally {
      await connection.dispose();
    }
    return;
  }
  case 'incomplete':
  case 'missing':
    return;
  default: {
    const exhaustive: never = access;
    throw new Error(`Unhandled volume access: ${String(exhaustive)}`);
  }
  }
}

export function abortOngoingScans(): void {
  for (const controller of _controllers.values()) {
    controller.abort();
  }
  _controllers.clear();
}

export function getVolumeExtensions({ volumeId }: { volumeId: VolumeId }): Set<string> {
  return _extensionsByVolume.get(volumeId) ?? new Set();
}

export function isVolumeScanned({ volumeId }: { volumeId: VolumeId }): boolean {
  return _extensionsByVolume.has(volumeId);
}

export const TEST_ONLY = {
  reset() {
    abortOngoingScans();
    _extensionsByVolume.clear();
    _scanPromises.clear();
  },
  scanPromises: _scanPromises,
};
