import { workflowResultsFormat } from '@/00-format/workflow-results';

export const createWorkflowResultsWriter = workflowResultsFormat.createWriter;
export const readArchivedWorkflowConversation = workflowResultsFormat.readConversation;
export const serializeArchivedWorkflowConversation = workflowResultsFormat.serializeConversation;

export function listStoredWorkflowResults({ directory, signal }: {
  directory: FileSystemDirectoryHandle, signal: AbortSignal,
}) {
  return workflowResultsFormat.listViewableResults({
    signal,
    openFile: async ({ name }) => (await directory.getFileHandle(name)).getFile(),
  });
}

export const TEST_ONLY = {
};
