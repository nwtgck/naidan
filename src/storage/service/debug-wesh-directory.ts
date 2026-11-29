import { opfsFormat } from '@/00-format/01-layout/layout';
import { openDirectoryPath } from '@/utils/file-system-directory-path';

export async function prepareDebugWeshDirectory({ signal }: { signal: AbortSignal }) {
  if (!navigator.storage || typeof navigator.storage.getDirectory !== 'function') {
    throw new Error('OPFS is not available in this environment.');
  }
  const root = await navigator.storage.getDirectory();
  signal.throwIfAborted();
  const directory = opfsFormat.debugWesh.global;
  const rootHandle = await openDirectoryPath({ root, path: directory.path, create: true, signal });
  const homePath = directory.home.path.slice(directory.path.length);
  const tmpPath = directory.tmp.path.slice(directory.path.length);
  await openDirectoryPath({ root: rootHandle, path: homePath, create: true, signal });
  await openDirectoryPath({ root: rootHandle, path: tmpPath, create: true, signal });
  signal.throwIfAborted();
  return { rootHandle, home: '/' + homePath.join('/'), tmp: '/' + tmpPath.join('/') };
}

export const TEST_ONLY = {
};
