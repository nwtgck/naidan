import { opfsFormat } from '@/00-format/01-layout/layout';
import { openDirectoryPath } from '@/utils/file-system-directory-path';

type ModelDirectory = 'models' | 'user' | 'legacy-local' | 'hugging-face';
type ModelSubdirectory = Exclude<ModelDirectory, 'models'>;

function modelDirectoryPath({ directory }: { directory: ModelDirectory }): readonly string[] {
  switch (directory) {
  case 'models': return opfsFormat.models.path;
  case 'user': return opfsFormat.models.user.path;
  case 'legacy-local': return opfsFormat.models.legacyLocal.path;
  case 'hugging-face': return opfsFormat.models.huggingFace.path;
  default: {
    const exhaustive: never = directory;
    return exhaustive;
  }
  }
}

/** Model files belong to this origin's OPFS, independently of the active provider. */
export function openOpfsModelDirectory({ root, directory, create }: {
  root: FileSystemDirectoryHandle, directory: ModelDirectory, create: boolean | undefined,
}): Promise<FileSystemDirectoryHandle> {
  return openDirectoryPath({ root, path: modelDirectoryPath({ directory }), create });
}

export function openOpfsModelSubdirectory({ models, directory, create }: {
  models: FileSystemDirectoryHandle, directory: ModelSubdirectory, create: boolean | undefined,
}): Promise<FileSystemDirectoryHandle> {
  const path = modelDirectoryPath({ directory }).slice(opfsFormat.models.path.length);
  return openDirectoryPath({ root: models, path, create });
}

export function opfsModelPath({ directory, relativePath }: {
  directory: ModelDirectory, relativePath: string,
}): string {
  return modelDirectoryPath({ directory }).join('/') + '/' + relativePath;
}

export function opfsModelRelativeParts({ parts }: { parts: readonly string[] }): readonly string[] | undefined {
  const { path } = opfsFormat.models;
  return path.every((segment, index) => parts[index] === segment) ? parts.slice(path.length) : undefined;
}

export function openOpfsModelRepository({ root, repository, create }: {
  root: FileSystemDirectoryHandle, repository: string, create: boolean | undefined,
}): Promise<FileSystemDirectoryHandle> {
  return openDirectoryPath({ root, path: opfsFormat.models.huggingFace.repository({ id: repository }).path, create });
}

export function openOpfsModelRevisionsDirectory({ root, repository, create }: {
  root: FileSystemDirectoryHandle, repository: string, create: boolean | undefined,
}): Promise<FileSystemDirectoryHandle> {
  return openDirectoryPath({ root, path: opfsFormat.models.huggingFace.repository({ id: repository }).revisions.path, create });
}

export function openOpfsModelRevisionDirectory({ root, repository, revision, create, signal }: {
  root: FileSystemDirectoryHandle, repository: string, revision: string, create: boolean, signal?: AbortSignal,
}): Promise<FileSystemDirectoryHandle> {
  const { path } = opfsFormat.models.huggingFace.repository({ id: repository }).revisions;
  signal?.throwIfAborted();
  return openDirectoryPath({ root, path: [...path, revision], create, signal });
}

export function opfsModelRevisionPath({ repository, revision, relativePath }: {
  repository: string, revision: string, relativePath: string,
}): string {
  return opfsModelRevisionsPath({ repository }) + '/' + revision + '/' + relativePath;
}

export function opfsModelRevisionsPath({ repository }: { repository: string }): string {
  return opfsFormat.models.huggingFace.repository({ id: repository }).revisions.path.join('/');
}

export const TEST_ONLY = {
};
