// @vitest-environment node

import { describe, expect, it } from 'vitest';
import { openDirectoryPath } from '@/utils/file-system-directory-path';
import type { BackupEntry } from './backup-types';
import { captureWorkflowBackup, prepareWorkflowBackup } from './workflow-backup';
import { createWorkflowTestFileSystem } from './workflow-files.test-support';

const documentPath = ['naidan-storage', 'experimental', 'workflows', 'documents'];
const runPath = ['naidan-storage', 'experimental', 'workflows', 'runs'];

const document = {
  name: 'custom-workflow.json',
  source: '{ "id": "custom-workflow", "kind": "workflow", "createdAt": 1, "updatedAt": 2, "definition": { "name": "Work", "steps": [] } }\n',
};
const run = {
  name: 'custom-run.json',
  source: '{ "id": "custom-run", "workflowId": "custom-workflow", "startedAt": 1, "finishedAt": 2, "status": "completed", "definition": { "name": "Work", "steps": [] }, "entries": [], "resultsPath": ["naidan-tmp", "source-owner", "workflow-results-source"] }\n',
};

function backupFile({ name, source }: { name: string, source: string }): BackupEntry {
  const blob = new Blob([source]);
  return {
    kind: 'file',
    path: [name],
    size: blob.size,
    openStream: async () => blob.stream(),
    readText: async () => blob.text(),
  };
}

describe('Workflow backup files', () => {
  it('round-trips named document and run records, preserving the original text and temporary results reference', async () => {
    using original = createWorkflowTestFileSystem();
    using restored = createWorkflowTestFileSystem();
    await openDirectoryPath({ root: original.root, path: documentPath, create: true });
    await openDirectoryPath({ root: original.root, path: runPath, create: true });
    const documentBytes = new TextEncoder().encode('\uFEFF' + document.source);
    original.files.set([...documentPath, document.name].join('/'), documentBytes);
    original.setText({ path: [...runPath, run.name].join('/'), text: run.source });
    original.setText({ path: [...documentPath, 'notes.txt'].join('/'), text: 'not a workflow document' });

    const documents = await Array.fromAsync(captureWorkflowBackup({ area: 'workflowDocuments', opfsRoot: original.root }));
    const runs = await Array.fromAsync(captureWorkflowBackup({ area: 'workflowRuns', opfsRoot: original.root }));
    expect(documents).toMatchObject([{ kind: 'file', path: [document.name] }]);
    expect(runs).toMatchObject([{ kind: 'file', path: [run.name] }]);
    expect(original.calls).toEqual([]);

    for (const [area, record] of [['workflowDocuments', documents[0]!], ['workflowRuns', runs[0]!]] as const) {
      if (record.kind !== 'file') {
        throw new Error('Expected a workflow file');
      }
      const backup = await prepareWorkflowBackup({
        area,
        entries: [{
          kind: 'file',
          path: record.path,
          size: record.blob.size,
          openStream: async () => record.blob.stream(),
          readText: async () => record.blob.text(),
        }],
      });
      await backup.restore({ opfsRoot: restored.root });
    }
    expect(restored.text({ path: [...documentPath, document.name].join('/') })).toBe(document.source);
    expect(restored.files.get([...documentPath, document.name].join('/'))).toEqual(documentBytes);
    expect(restored.text({ path: [...runPath, run.name].join('/') })).toBe(run.source);
    expect(restored.files.size).toBe(2);
  });

  it('treats a missing directory as empty without creating storage', async () => {
    using files = createWorkflowTestFileSystem();
    await expect(Array.fromAsync(captureWorkflowBackup({ area: 'workflowDocuments', opfsRoot: files.root }))).resolves.toEqual([]);
    await expect(files.root.getDirectoryHandle('naidan-storage')).rejects.toMatchObject({ name: 'NotFoundError' });
  });

  it('reports an unreadable known record during export', async () => {
    using files = createWorkflowTestFileSystem();
    await openDirectoryPath({ root: files.root, path: documentPath, create: true });
    files.setText({ path: [...documentPath, 'another-workflow.json'].join('/'), text: document.source });
    await expect(Array.fromAsync(captureWorkflowBackup({ area: 'workflowDocuments', opfsRoot: files.root }))).rejects.toThrow('identity does not match');
  });

  it.each(['', '.json', '../custom-workflow.json'])('rejects the invalid record filename %j before writing', async name => {
    using files = createWorkflowTestFileSystem();
    await expect(prepareWorkflowBackup({ area: 'workflowDocuments', entries: [backupFile({ name, source: document.source })] })).rejects.toThrow('Invalid Workflow backup filename');
    await expect(files.root.getDirectoryHandle('naidan-storage')).rejects.toMatchObject({ name: 'NotFoundError' });
  });

  it.each([
    { area: 'workflowDocuments', name: document.name, limit: 2 * 1024 * 1024 },
    { area: 'workflowRuns', name: run.name, limit: 8 * 1024 * 1024 },
  ] as const)('applies the UTF-8 size limit for $area before decoding', async ({ area, name, limit }) => {
    const source = 'あ'.repeat(Math.floor(limit / 3) + 1);
    await expect(prepareWorkflowBackup({ area, entries: [backupFile({ name, source })] })).rejects.toThrow('too large');
  });

  it('retains existing contents when a replacement fails before close', async () => {
    using files = createWorkflowTestFileSystem();
    const path = [...documentPath, document.name].join('/');
    await openDirectoryPath({ root: files.root, path: documentPath, create: true });
    files.setText({ path, text: document.source });
    files.failClose({ error: new Error('Disk unavailable') });
    const updated = { name: document.name, source: document.source.replace('"Work"', '"Updated"') };

    const backup = await prepareWorkflowBackup({ area: 'workflowDocuments', entries: [backupFile(updated)] });
    await expect(backup.restore({ opfsRoot: files.root })).rejects.toThrow('Disk unavailable');
    expect(files.text({ path })).toBe(document.source);
  });

  it('removes a newly created record if publication fails', async () => {
    using files = createWorkflowTestFileSystem();
    files.failClose({ error: new Error('Disk unavailable') });

    const backup = await prepareWorkflowBackup({ area: 'workflowDocuments', entries: [backupFile(document)] });
    await expect(backup.restore({ opfsRoot: files.root })).rejects.toThrow('Disk unavailable');
    expect(files.files.size).toBe(0);
  });
});
