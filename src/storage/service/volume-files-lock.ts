import type { StorageSynchronizer } from './synchronizer';

let volumeSynchronizer: StorageSynchronizer | undefined;

export async function getVolumeSynchronizer(): Promise<StorageSynchronizer> {
  const { StorageSynchronizer } = await import('./synchronizer');
  volumeSynchronizer ??= new StorageSynchronizer();
  return volumeSynchronizer;
}

export async function withVolumeFilesLock<T>({ operation }: { operation(): Promise<T> }): Promise<T> {
  const synchronizer = await getVolumeSynchronizer();
  // Root creation/removal and publication share this lane. Lazy copies release
  // it while transferring bytes and validate their captured root before publishing.
  return synchronizer.withLock({ lockKey: 'naidan-volume-files', fn: operation });
}

export const TEST_ONLY = {
};
