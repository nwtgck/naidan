import { createFileMoveSupportCache, moveStagedFile, publicationFileName, temporaryFileName } from '@/utils/file-system-publication';
import type { InspectionReport } from '@/features/stable-diffusion-cpp-browser/inventory-worker/types';
import { modelFileIsPending, modelFileMarker, publishModelFile, readModelFileReceipt, type ModelFileReceipt } from '@/logic/model-file-publication';
import { readJournal } from '@/features/llama-cpp-browser/hugging-face/storage';
import { z } from 'zod';
import { validModelPath } from './model-path';
import { hostModelHandles } from '@/storage/service/host-model-handles';
import { toHostModelDirectoryId } from '@/01-models/ids';
import { hostModelPermissionGranted } from '@/logic/host-model-directories';
import { readStoredModelFile } from '@/logic/model-file-system';
import { openOpfsModelDirectory } from '@/storage/service/model-files';
import { openDirectoryPath } from '@/utils/file-system-directory-path';

// Use the existing model-import marker and mutation lock. Other model readers
// therefore cannot expose an incomplete repository while the copy is in flight.
const pendingName = '.llama-cpp-import-pending';
const lockName = 'naidan-llama-cpp-browser-model-mutation';
const fileSchema = z.custom<File>(value => typeof File !== 'undefined' && value instanceof File && Number.isSafeInteger(value.size) && value.size >= 0);
const inputSchema = z.object({
  rootName: z.string().min(1).max(255).refine(value => validModelPath({ path: value }) && !value.includes('/') && !value.startsWith('.')),
  files: z.array(z.object({ relativePath: z.string().refine(path => validModelPath({ path })), file: fileSchema })).min(1).max(20_000),
});
export type RepositoryInput = z.infer<typeof inputSchema>;
export type RepositoryFile = { relativePath: string, file: File, receipt?: ModelFileReceipt };
export type HostImageRepositorySource = { directoryId: string, directoryName: string, repository: string };
export type HostImageDirectory = { directoryId: string, directoryName: string };
export type LocalImageRepository = { repositoryKey: string, repositoryLabel: string, files: RepositoryFile[], issues?: { relativePath: string, message: string }[], hostSource?: HostImageRepositorySource };
export type ImportProgress = { completed: number, total: number, path: string };

function missing({ error }: { error: unknown }): boolean {
  return error instanceof DOMException && error.name === 'NotFoundError';
}

function unreadableRepository({ error, signal }: { error: unknown, signal: AbortSignal | undefined }): Pick<LocalImageRepository, 'files' | 'issues'> {
  signal?.throwIfAborted();
  if ((error instanceof Error || error instanceof DOMException) && error.name === 'AbortError') {
    throw error;
  }
  // A failed tree cannot expose its partial file list as a usable model, but
  // independent repositories remain available and the failure stays visible.
  return { files: [], issues: [{ relativePath: '', message: error instanceof Error ? error.message : String(error) }] };
}

async function optionalDirectory({ root, path }: { root: FileSystemDirectoryHandle, path: readonly string[] }): Promise<FileSystemDirectoryHandle | undefined> {
  try {
    return await openDirectoryPath({ root, path, create: undefined });
  } catch (error) {
    if (missing({ error })) {
      return undefined;
    }
    throw error;
  }
}

async function pending({ folder }: { folder: FileSystemDirectoryHandle }): Promise<boolean> {
  try {
    await folder.getFileHandle(pendingName);
    return true;
  } catch (error) {
    if (missing({ error })) {
      return false;
    }
    // A conflicting directory is not a complete published repository either.
    if (error instanceof DOMException && error.name === 'TypeMismatchError') {
      return true;
    }
    throw error;
  }
}

async function readTree({ folder, repositoryKey, hidden, signal, onProgress, publication }: { folder: FileSystemDirectoryHandle, repositoryKey: string, hidden: Set<string>, signal: AbortSignal | undefined, onProgress?: InspectionReport, publication: 'opfs-user' | 'opfs-hugging-face' | 'host' }): Promise<Pick<LocalImageRepository, 'files' | 'issues'>> {
  const files: RepositoryFile[] = [], issues: { relativePath: string, message: string }[] = [];
  const { requiresReceipt, storageKind } = (() => {
    switch (publication) {
    case 'opfs-hugging-face': return { requiresReceipt: true, storageKind: 'opfs' as const };
    case 'opfs-user': return { requiresReceipt: false, storageKind: 'opfs' as const };
    case 'host': return { requiresReceipt: false, storageKind: 'host' as const };
    default: {
      const exhaustive: never = publication;
      throw new Error(String(exhaustive));
    }
    }
  })();
  let count = 0;
  async function walk({ directory, prefix, depth }: { directory: FileSystemDirectoryHandle, prefix: string, depth: number }): Promise<void> {
    signal?.throwIfAborted();
    if (depth > 64) {
      throw new Error('Local model directory is too deeply nested');
    }
    for await (const [name, entry] of directory.entries()) {
      signal?.throwIfAborted();
      if (name === '.git' || name === pendingName || /^\..*\.(complete|pending)$/.test(name)) {
        continue;
      }
      if (++count > 20_000) {
        throw new Error('Local model repository contains too many entries');
      }
      const path = prefix + name;
      onProgress?.({ progress: { phase: 'listing', completed: count, total: 0, entryPath: `${repositoryKey}/${path}`.slice(0, 2048) } });
      if (!validModelPath({ path })) {
        throw new Error('Unsafe path in local model repository');
      }
      switch (entry.kind) {
      case 'directory': await walk({ directory: entry, prefix: path + '/', depth: depth + 1 });
        break;
      case 'file': {
        const stagingFor = name.endsWith('.tmp') ? name.slice(0, -4) : undefined;
        const hideTemporary = (() => {
          switch (publication) {
          case 'opfs-hugging-face': case 'host': return stagingFor !== undefined;
          case 'opfs-user': return /\.(?:gguf|safetensors|sft)\.tmp$/i.test(name);
          default: {
            const exhaustive: never = publication;
            throw new Error(String(exhaustive));
          }
          }
        })();
        if (hideTemporary || hidden.has(path) || await modelFileIsPending({ directory, name }) ||
            (stagingFor && await modelFileIsPending({ directory, name: stagingFor }))) {
          issues.push({ relativePath: path, message: 'Download is incomplete. Resume the catalog download.' });
          break;
        }
        const storedFile = await readStoredModelFile({ relativePath: path, handle: entry, storageKind, signal });
        const file = storedFile.file;
        const receipt = await readModelFileReceipt({ directory, name, file });
        // Legacy user imports were committed with a repository-wide marker.
        // A finished move is a normal file with no receipt. Legacy receipts
        // still carry provenance, but their absence cannot hide new downloads.
        if (requiresReceipt && receipt) {
          const source = receipt?.source;
          if (!receipt || source?.kind !== 'hugging-face' || source.path !== path ||
              ![ `huggingface.co/${source.repository}/resolve/main`, `huggingface.co/${source.repository}/resolve/${source.revision}` ].includes(repositoryKey)) {
            if (/\.(gguf|safetensors|sft)$/i.test(path)) {
              issues.push({ relativePath: path, message: 'No valid completion receipt. Use Download in the catalog to verify this saved file.' });
            }
            break;
          }
        }
        files.push({ relativePath: storedFile.relativePath, file: storedFile.file, ...(receipt ? { receipt } : {}) });
        break;
      }
      default: {
        const exhaustive: never = entry;
        throw new Error(String(exhaustive));
      }
      }
    }
  }
  await walk({ directory: folder, prefix: '', depth: 0 });
  return { files: files.sort((a, b) => a.relativePath.localeCompare(b.relativePath)), issues };
}

/** Read the existing model tree only. No Hugging Face/network requests. */
export async function listImageRepositories({ signal, onProgress, repositoryKeys }: { signal: AbortSignal | undefined, onProgress?: InspectionReport, repositoryKeys?: readonly string[] }): Promise<LocalImageRepository[]> {
  signal?.throwIfAborted();
  if (!navigator.storage?.getDirectory) {
    throw new Error('Local model storage is unavailable');
  }
  const opfsRoot = await navigator.storage.getDirectory();
  let root: FileSystemDirectoryHandle;
  try {
    root = await openOpfsModelDirectory({ root: opfsRoot, directory: 'models', create: undefined });
  } catch (error) {
    if (missing({ error })) {
      return [];
    }
    throw error;
  }
  const result: LocalImageRepository[] = [];
  async function append({ folder, repositoryKey }: { folder: FileSystemDirectoryHandle, repositoryKey: string }): Promise<void> {
    signal?.throwIfAborted();
    // A known publication invalidates only its repository. Do not acquire new
    // File snapshots (or reread headers) for unrelated retained model sources.
    if (repositoryKeys && !repositoryKeys.includes(repositoryKey)) {
      return;
    }
    onProgress?.({ progress: { phase: 'listing', completed: result.length, total: 0, entryPath: repositoryKey.slice(0, 2048) } });
    try {
      const hidden = new Set<string>();
      if (await pending({ folder })) {
        if (repositoryKey.startsWith('user/')) {
          return;
        }
        // Respect llama.cpp's existing download journal without hiding unrelated
        // completed files in that same repository. Empty/unknown import markers
        // remain a repository-wide publication barrier.
        try {
          const journal = await readJournal({ folder });
          for (const [index, file] of journal.selection.files.entries()) {
            if (!journal.reused?.[index]) {
              hidden.add(file.path);
            }
          }
        } catch (error) {
          if (error instanceof SyntaxError || error instanceof z.ZodError) {
            return;
          }
          throw error;
        }
      }
      const content = await readTree({ folder, repositoryKey, hidden, signal, onProgress, publication: repositoryKey.startsWith('huggingface.co/') ? 'opfs-hugging-face' : 'opfs-user' });
      if (content.files.length || content.issues?.length) {
        result.push({ repositoryKey, repositoryLabel: repositoryKey, ...content });
      }
    } catch (error) {
      result.push({ repositoryKey, repositoryLabel: repositoryKey, ...unreadableRepository({ error, signal }) });
    }
  }
  const user = await optionalDirectory({ root, path: ['user'] });
  if (user) {
    for await (const [name, entry] of user.entries()) {
      if (entry.kind === 'directory' && !name.startsWith('.')) {
        await append({ folder: entry, repositoryKey: `user/${name}` });
      }
    }
  }
  // Existing cached repositories are useful as companions. This is storage
  // enumeration, not a downloader or a change to their source paths.
  const hf = await optionalDirectory({ root, path: ['huggingface.co'] });
  if (hf) {
    for await (const [owner, ownerDir] of hf.entries()) {
      switch (ownerDir.kind) {
      case 'file': continue;
      case 'directory': break;
      default: {
        const exhaustive: never = ownerDir;
        throw new Error(String(exhaustive));
      }
      }
      for await (const [repo, repoDir] of ownerDir.entries()) {
        switch (repoDir.kind) {
        case 'file': continue;
        case 'directory': break;
        default: {
          const exhaustive: never = repoDir;
          throw new Error(String(exhaustive));
        }
        }
        const resolve = await optionalDirectory({ root: repoDir, path: ['resolve'] });
        if (!resolve) {
          continue;
        }
        for await (const [revision, folder] of resolve.entries()) {
          switch (folder.kind) {
          case 'directory': await append({ folder, repositoryKey: `huggingface.co/${owner}/${repo}/resolve/${revision}` });
            break;
          case 'file': break;
          default: {
            const exhaustive: never = folder;
            throw new Error(String(exhaustive));
          }
          }
        }
      }
    }
  }
  signal?.throwIfAborted();
  return result.sort((a, b) => a.repositoryKey.localeCompare(b.repositoryKey));
}

/** Linked roots contain owner/repository directly. Unlike OPFS downloads,
 * user-provided files intentionally need no Naidan completion receipt. Known
 * pending files stay hidden, and inspection never creates publication markers.
 */
export async function listHostImageRepositories({ directories, signal, onProgress }: {
  directories: readonly HostImageDirectory[], signal: AbortSignal | undefined, onProgress?: InspectionReport,
}): Promise<LocalImageRepository[]> {
  const result: LocalImageRepository[] = [];
  for (const directory of directories) {
    signal?.throwIfAborted();
    const issueId = `host/${encodeURIComponent(directory.directoryId)}`;
    try {
      const root = await hostModelHandles.get({ id: toHostModelDirectoryId({ raw: directory.directoryId }) });
      if (!root) {
        throw new Error('Reconnect this model directory');
      }
      if (!hostModelPermissionGranted({ permission: await root.queryPermission({ mode: 'read' }) })) {
        throw new Error('Model directory needs read permission');
      }
      for await (const [owner, ownerDirectory] of root.entries()) {
        if (ownerDirectory.kind !== 'directory' || owner.startsWith('.')) {
          continue;
        }
        for await (const [repo, folder] of ownerDirectory.entries()) {
          signal?.throwIfAborted();
          if (folder.kind !== 'directory' || repo.startsWith('.')) {
            continue;
          }
          const repository = `${owner}/${repo}`;
          if (!/^[A-Za-z0-9][A-Za-z0-9_.-]*\/[A-Za-z0-9][A-Za-z0-9_.-]*$/.test(repository)) {
            continue;
          }
          const repositoryKey = `${issueId}/${repository}`;
          let content: Pick<LocalImageRepository, 'files' | 'issues'>;
          try {
            content = await readTree({ folder, repositoryKey, hidden: new Set(), signal, onProgress, publication: 'host' });
          } catch (error) {
            content = unreadableRepository({ error, signal });
          }
          if (content.files.length || content.issues?.length) {
            result.push({
              repositoryKey,
              repositoryLabel: `${directory.directoryName}/${repository}`,
              ...content,
              hostSource: { directoryId: directory.directoryId, directoryName: directory.directoryName, repository },
            });
          }
        }
      }
    } catch (error) {
      // A disconnected external root must not hide usable models in other roots
      // or OPFS. Preserve and display this failure; never erase its registration.
      result.push({ repositoryKey: issueId, repositoryLabel: directory.directoryName, ...unreadableRepository({ error, signal }) });
    }
  }
  return result;
}

export async function importImageRepository({ input, signal, onProgress }: {
  input: RepositoryInput, signal: AbortSignal | undefined, onProgress: ({ progress }: { progress: ImportProgress }) => void,
}): Promise<string> {
  const directory = inputSchema.parse(input);
  signal?.throwIfAborted();
  const paths = new Set<string>();
  // Validate BEFORE the first persistent write. A README/config/tokenizer file is
  // retained; unsupported weights are reported by inspection, not discarded.
  for (const entry of directory.files) {
    if (entry.relativePath.split('/')[0] === pendingName || entry.relativePath.split('/').includes('.git') || entry.relativePath.split('/').some(part => /^\..*\.(complete|pending)$/.test(part)) || paths.has(entry.relativePath)) {
      throw new Error('Reserved or duplicate repository path');
    }
    paths.add(entry.relativePath);
  }
  const inputEntries = new Set(paths);
  for (const path of paths) {
    const parent = path.split('/');
    parent.pop();
    while (parent.length) {
      if (paths.has(parent.join('/'))) {
        throw new Error('File/directory path collision');
      }
      inputEntries.add(parent.join('/'));
      parent.pop();
    }
  }
  const total = directory.files.reduce((sum, entry) => sum + entry.file.size, 0);
  if (!Number.isSafeInteger(total)) {
    throw new Error('Repository byte count exceeds the exact offset range');
  }
  if (!navigator.locks || !navigator.storage?.getDirectory) {
    throw new Error('Safe local model import is unavailable');
  }
  return navigator.locks.request(lockName, { mode: 'exclusive', signal }, async () => {
    signal?.throwIfAborted();
    const user = await openOpfsModelDirectory({ root: await navigator.storage.getDirectory(), directory: 'user', create: true });
    // Reject files as well as directories with that name; never overwrite, rename
    // or merge a previous import (including incomplete ones) implicitly.
    for await (const [name] of user.entries()) {
      if (name === directory.rootName) {
        throw new Error(`A local repository named "${name}" already exists`);
      }
    }
    signal?.throwIfAborted();
    const root = await user.getDirectoryHandle(directory.rootName, { create: true });
    const created: { parent: FileSystemDirectoryHandle, name: string, finalName: string | undefined, handle: FileSystemFileHandle, size: number, modified: number }[] = [];
    const folders: { parent: FileSystemDirectoryHandle, name: string }[] = [];
    const known = new Map<string, FileSystemDirectoryHandle>([['', root]]);
    let completed = 0;
    const moveSupport = createFileMoveSupportCache();
    async function makeFile({ parent, name, finalName }: { parent: FileSystemDirectoryHandle, name: string, finalName?: string }): Promise<(typeof created)[number]> {
      for await (const [existing] of parent.entries()) {
        if (existing === name) {
          throw new Error('Repository destination changed during import');
        }
      }
      const handle = await parent.getFileHandle(name, { create: true });
      const file = await handle.getFile();
      const record = { parent, name, finalName, handle, size: file.size, modified: file.lastModified };
      created.push(record);
      return record;
    }
    try {
      const marker = await makeFile({ parent: root, name: pendingName });
      for (const { relativePath: path, file } of directory.files) {
        signal?.throwIfAborted();
        const segments = path.split('/'), name = segments.pop()!;
        let parent = root, prefix = '';
        for (const part of segments) {
          const next = prefix ? `${prefix}/${part}` : part;
          let folder = known.get(next);
          if (!folder) {
            folder = await parent.getDirectoryHandle(part, { create: true });
            folders.push({ parent, name: part });
            known.set(next, folder);
          }
          parent = folder;
          prefix = next;
        }
        const stagedName = temporaryFileName({ name });
        const stagedPath = prefix ? `${prefix}/${stagedName}` : stagedName;
        const collides = inputEntries.has(stagedPath);
        const publication = collides ? 'unsupported' : await moveSupport.detect({ directory: parent });
        const record = await makeFile({ parent, name: publicationFileName({ name, support: publication }), finalName: name });
        const writer = await record.handle.createWritable();
        const reader = file.stream().getReader();
        const cancelRead = (): void => {
          void reader.cancel().catch(() => undefined);
        };
        signal?.addEventListener('abort', cancelRead, { once: true });
        let written = 0;
        try {
          while (true) {
            signal?.throwIfAborted();
            const { value, done } = await reader.read();
            signal?.throwIfAborted();
            if (done) {
              break;
            }
            if (value.byteLength > file.size - written) {
              throw new Error('Source changed during local import');
            }
            await writer.write(value);
            written += value.byteLength;
            completed += value.byteLength;
            try {
              onProgress({ progress: { completed, total, path } });
            } catch { /* notification only */ }
          }
          if (written !== file.size) {
            throw new Error('Incomplete local repository copy');
          }
          signal?.throwIfAborted();
          await writer.close();
          const published = await record.handle.getFile();
          record.size = published.size;
          record.modified = published.lastModified;
          if (published.size !== file.size) {
            throw new Error('Local copy size mismatch');
          }
          signal?.throwIfAborted();
          switch (publication) {
          case 'supported': {
            await moveStagedFile({ directory: parent, name, handle: record.handle, snapshot: published, moveSupport });
            // Rollback follows the renamed entry, never a stale temporary name.
            record.name = name;
            const moved = await record.handle.getFile();
            record.size = moved.size;
            record.modified = moved.lastModified;
            break;
          }
          case 'unsupported': {
            const receipt = await makeFile({ parent, name: modelFileMarker({ name, state: 'complete' }) });
            await publishModelFile({ directory: parent, name, handle: record.handle, file: published, source: { kind: 'local' } });
            const receiptFile = await receipt.handle.getFile();
            receipt.size = receiptFile.size;
            receipt.modified = receiptFile.lastModified;
            break;
          }
          default: {
            const exhaustive: never = publication;
            throw new Error(String(exhaustive));
          }
          }
        } catch (error) {
          await reader.cancel().catch(() => undefined);
          await writer.abort().catch(() => undefined);
          throw error;
        } finally {
          signal?.removeEventListener('abort', cancelRead);
          reader.releaseLock();
        }
      }
      signal?.throwIfAborted();
      await root.removeEntry(marker.name);
      return `user/${directory.rootName}`;
    } catch (error) {
      // An unrelated file explorer need not honor our lock. Remove only files
      // still matching this import's handles/metadata, then EMPTY directories.
      // Never recursively sweep the root or remove someone else's changed data.
      for (const record of [...created].reverse().filter(entry => entry.name !== pendingName)) {
        for (const name of new Set([record.name, record.finalName].filter((name): name is string => name !== undefined))) {
          try {
            const current = await record.parent.getFileHandle(name);
            const file = await current.getFile();
            if (await current.isSameEntry(record.handle) && file.size === record.size && file.lastModified === record.modified) {
              await record.parent.removeEntry(name);
            }
          } catch { /* preserve ambiguous leftovers */ }
        }
      }
      for (const folder of [...folders].reverse()) {
        await folder.parent.removeEntry(folder.name).catch(() => undefined);
      }
      const remaining: string[] = [];
      for await (const [name] of root.entries()) {
        if (name !== pendingName) {
          remaining.push(name);
        }
      }
      if (remaining.length === 0) {
        await root.removeEntry(pendingName).catch(() => undefined);
        await user.removeEntry(directory.rootName).catch(() => undefined);
      }
      // Otherwise the marker deliberately keeps this partial import unpublished.
      throw error;
    }
  });
}

export const TEST_ONLY = {
};
