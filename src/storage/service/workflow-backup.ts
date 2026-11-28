import { opfsFormat } from '@/00-format/01-layout/layout';
import { openDirectoryPath } from '@/utils/file-system-directory-path';
import { workflowFileNotFound } from './workflow-files';
import { writeBackupFileStream } from './backup-opfs-files';
import type { BackupEntry, BackupSourceEntry } from './backup-types';

export type WorkflowBackupArea = 'workflowDocuments' | 'workflowRuns';

async function workflowBackupFormat({ area }: { area: WorkflowBackupArea }) {
  const { workflows } = await opfsFormat.storage.experimental.load();
  switch (area) {
  case 'workflowDocuments': return workflows.documents;
  case 'workflowRuns': return workflows.runs;
  default: {
    const exhaustive: never = area;
    throw new Error(`Unhandled Workflow backup area: ${exhaustive}`);
  }
  }
}

export async function* captureWorkflowBackup({ area, opfsRoot }: {
  area: WorkflowBackupArea, opfsRoot: FileSystemDirectoryHandle,
}): AsyncIterable<BackupSourceEntry> {
  const format = await workflowBackupFormat({ area });
  let directory: FileSystemDirectoryHandle;
  try {
    directory = await openDirectoryPath({ root: opfsRoot, path: format.path, create: undefined });
  } catch (error) {
    if (workflowFileNotFound({ error })) {
      return;
    }
    throw error;
  }
  for await (const [name, handle] of directory.entries()) {
    const file = format.listedFile({ name });
    if (file === undefined) {
      continue;
    }
    const kind = handle.kind;
    switch (kind) {
    case 'file': break;
    case 'directory': throw new Error(`Workflow backup record is not a file: ${name}`);
    default: {
      const exhaustive: never = kind;
      throw new Error(`Unhandled Workflow backup entry kind: ${exhaustive}`);
    }
    }
    const blob = await (handle as FileSystemFileHandle).getFile();
    await file.read({ readFile: ({ read }) => read({ contents: blob }) });
    yield { kind: 'file', path: [name], blob };
  }
}

export async function prepareWorkflowBackup({ area, entries }: {
  area: WorkflowBackupArea, entries: readonly BackupEntry[],
}): Promise<{ restore({ opfsRoot }: { opfsRoot: FileSystemDirectoryHandle }): Promise<void> }> {
  const format = await workflowBackupFormat({ area });
  const validated: { name: string, file: Extract<BackupEntry, { kind: 'file' }> }[] = [];
  for (const entry of entries) {
    const name = entry.path[0];
    if (entry.kind !== 'file' || entry.path.length !== 1 || name === undefined) {
      throw new Error('Expected a Workflow backup record file');
    }
    const file = format.listedFile({ name });
    if (file === undefined) {
      throw new Error(`Invalid Workflow backup filename: ${name}`);
    }
    await file.read({
      readFile: ({ read }) => read({
        contents: { size: entry.size, text: () => entry.readText({ maxBytes: entry.size }) },
      }),
    });
    validated.push({ name: file.file.name, file: entry });
  }
  return {
    async restore({ opfsRoot }) {
      let parent: FileSystemDirectoryHandle | undefined;
      for (const { name, file } of validated) {
        parent ??= await openDirectoryPath({ root: opfsRoot, path: format.path, create: true });
        await writeBackupFileStream({ parent, name, openStream: file.openStream, size: file.size });
      }
    },
  };
}

export async function clearWorkflowBackup({ area, opfsRoot }: {
  area: WorkflowBackupArea, opfsRoot: FileSystemDirectoryHandle,
}): Promise<void> {
  const format = await workflowBackupFormat({ area });
  try {
    const parent = await openDirectoryPath({ root: opfsRoot, path: format.path.slice(0, -1), create: undefined });
    await parent.removeEntry(format.name, { recursive: true });
  } catch (error) {
    if (!workflowFileNotFound({ error })) {
      throw error;
    }
  }
}

export const TEST_ONLY = {
};
