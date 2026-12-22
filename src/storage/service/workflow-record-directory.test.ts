import { afterEach, expect, it, vi } from 'vitest';
import { opfsFormat } from '@/00-format/01-layout/layout';
import { idToRaw } from '@/01-models/ids';
import { SYNC_LOCK_KEY } from '@/constants';
import { createWorkflowDocumentStore } from './workflow-document';
import { createWorkflowTestFileSystem } from './workflow-files.test-support';
import { createWorkflowTestLocks } from './workflow-locks.test-support';
import { createWorkflowRunStore } from './workflow-run';

afterEach(() => vi.unstubAllGlobals());

it('reads without creating directories and holds the sync and record locks through each write', async () => {
  using files = createWorkflowTestFileSystem();
  const { locks, events, held } = createWorkflowTestLocks();
  vi.stubGlobal('navigator', { locks, storage: { getDirectory: async () => files.root } });
  const documents = await createWorkflowDocumentStore({ storageType: 'opfs' });
  const runs = await createWorkflowRunStore({ storageType: 'opfs' });
  expect((await documents.list()).items).toEqual([]);
  expect((await runs.list()).items).toEqual([]);
  expect(events).toEqual([]);
  await expect(files.root.getDirectoryHandle(opfsFormat.storage.name)).rejects.toMatchObject({ name: 'NotFoundError' });

  const definition = { name: 'Saved workflow', steps: [] };
  files.beforeClose({
    hook: async () => {
      expect([...held]).toEqual([SYNC_LOCK_KEY, 'naidan-experimental-workflows']);
    },
  });
  const document = await documents.save({ previous: undefined, definition, kind: 'workflow' });
  files.beforeClose({
    hook: async () => {
      expect([...held].slice(-2)).toEqual([SYNC_LOCK_KEY, 'naidan-experimental-workflow-runs']);
    },
  });
  const run = await runs.create({ workflowId: document.document.id, definition });
  await using _lease = { [Symbol.asyncDispose]: () => runs.release({ id: run.record.id }) };
  const { documents: documentPath, runs: runPath } = opfsFormat.storage.experimental.workflows;
  expect(files.text({ path: `${documentPath.path.join('/')}/${idToRaw({ id: document.document.id })}.json` })).toBe(document.source);
  expect(files.text({ path: `${runPath.path.join('/')}/${idToRaw({ id: run.record.id })}.json` })).toBe(run.source);
});

it('does not treat a missing OPFS root or a failed directory creation as an empty listing', async () => {
  using files = createWorkflowTestFileSystem();
  const { locks } = createWorkflowTestLocks();
  const missing = new DOMException('Unavailable', 'NotFoundError');
  const getDirectory = vi.fn(async () => files.root).mockRejectedValueOnce(missing);
  vi.stubGlobal('navigator', { locks, storage: { getDirectory } });
  const documents = await createWorkflowDocumentStore({ storageType: 'opfs' });
  await expect(documents.list()).rejects.toBe(missing);
  using _create = vi.spyOn(files.root, 'getDirectoryHandle').mockRejectedValueOnce(missing);
  await expect(documents.save({ previous: undefined, definition: { name: 'Document', steps: [] }, kind: 'workflow' })).rejects.toBe(missing);
});
