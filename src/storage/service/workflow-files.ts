import type { WriteFileText } from '@/00-format/file-record';
import type { ReadWorkflowFile } from '@/00-format/workflow-records';

export const WORKFLOW_LIST_RECORD_LIMIT = 2000;

export function workflowFileNotFound({ error }: { error: unknown }): boolean {
  return (error instanceof Error || error instanceof DOMException) && error.name === 'NotFoundError';
}

export function workflowFileReader({ directory }: { directory: FileSystemDirectoryHandle }): ReadWorkflowFile {
  return async ({ file, read }) => {
    try {
      const contents = await (await directory.getFileHandle(file.name)).getFile();
      return await read({ contents });
    } catch (error) {
      if (workflowFileNotFound({ error })) {
        return undefined;
      }
      throw error;
    }
  };
}

export function workflowFileWriter({ directory }: { directory: FileSystemDirectoryHandle }): WriteFileText {
  return async ({ file, text }) => {
    const handle = await directory.getFileHandle(file.name, { create: true });
    const writer = await handle.createWritable();
    try {
      await writer.write(text);
      await writer.close();
    } catch (error) {
      await writer.abort(error).catch(() => undefined);
      throw error;
    }
  };
}

export const TEST_ONLY = {
};
