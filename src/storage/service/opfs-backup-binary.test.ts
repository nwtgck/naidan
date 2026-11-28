import { Blob as NodeBlob, File as NodeFile } from 'node:buffer';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { toBinaryObjectId } from '@/01-models/ids';
import type { BinaryObject } from '@/01-models/types';
import { openDirectoryPath } from '@/utils/file-system-directory-path';
import { captureOpfsBackupBinary, captureOptionalOpfsBackupBinary, preflightOpfsBackupBinaryRestore, restoreOpfsBackupBinary } from './opfs-backup-binary';
import { createWorkflowTestFileSystem } from './workflow-files.test-support';

beforeEach(() => {
  vi.stubGlobal('Blob', NodeBlob);
  vi.stubGlobal('File', NodeFile);
});

afterEach(() => vi.unstubAllGlobals());

function stream({ parts }: { parts: readonly string[] }): ReadableStream<Uint8Array> {
  return new ReadableStream({
    start(controller) {
      for (const part of parts) {
        controller.enqueue(new TextEncoder().encode(part));
      }
      controller.close();
    },
  });
}

describe('OPFS backup binary objects', () => {
  const object: BinaryObject = { id: toBinaryObjectId({ raw: 'object-aA' }), size: 5, mimeType: 'image/test', createdAt: 1, name: 'output.png' };
  const openStream = async () => stream({ parts: ['ab', '', 'cde'] });
  const path = 'naidan-storage/binary-objects/aa';

  it('writes a streamed body before its marker and restores the index metadata', async () => {
    using fs = createWorkflowTestFileSystem();
    await preflightOpfsBackupBinaryRestore({ opfsRoot: fs.root, object, openStream });
    await expect(fs.root.getDirectoryHandle('naidan-storage')).rejects.toMatchObject({ name: 'NotFoundError' });

    fs.beforeClose({
      hook: async () => {
        expect(fs.files.has(`${path}/.object-aA.bin.complete`)).toBe(false);
        expect(fs.files.has(`${path}/index.json`)).toBe(false);
      },
    });
    await restoreOpfsBackupBinary({ opfsRoot: fs.root, object, openStream });
    const capture = await captureOpfsBackupBinary({ opfsRoot: fs.root, id: object.id });
    expect(capture).toMatchObject({ id: 'object-aA', size: 5, mimeType: 'image/test', createdAt: 1, name: 'output.png' });
    expect(await capture.blob.text()).toBe('abcde');
    expect(fs.files.get(`${path}/.object-aA.bin.complete`)?.byteLength).toBe(0);
    expect(fs.calls.lastIndexOf(`close:${path}/object-aA.bin`)).toBeLessThan(fs.calls.indexOf(`close:${path}/index.json`));
  });

  it('reuses an identical inactive OPFS object and rejects an ID collision before writing', async () => {
    using fs = createWorkflowTestFileSystem();
    await restoreOpfsBackupBinary({ opfsRoot: fs.root, object, openStream });
    const count = fs.calls.length;
    await restoreOpfsBackupBinary({ opfsRoot: fs.root, object, openStream: async () => stream({ parts: ['a', 'bcde'] }) });
    expect(fs.calls).toHaveLength(count);

    await expect(preflightOpfsBackupBinaryRestore({
      opfsRoot: fs.root,
      object,
      openStream: async () => stream({ parts: ['abcdf'] }),
    })).rejects.toThrow('different saved OPFS binary');
    expect(fs.text({ path: `${path}/object-aA.bin` })).toBe('abcde');
    expect(fs.calls).toHaveLength(count);
  });

  it('never publishes a partial streamed file and preserves existing shard records', async () => {
    using fs = createWorkflowTestFileSystem();
    await restoreOpfsBackupBinary({ opfsRoot: fs.root, object, openStream });
    const index = fs.text({ path: `${path}/index.json` });

    await expect(restoreOpfsBackupBinary({
      opfsRoot: fs.root,
      object: { ...object, id: toBinaryObjectId({ raw: 'short-aa' }) },
      openStream: async () => stream({ parts: ['ab'] }),
    })).rejects.toThrow('declared size');
    expect(fs.files.has(`${path}/short-aa.bin`)).toBe(false);
    expect(fs.files.has(`${path}/.short-aa.bin.complete`)).toBe(false);
    expect(fs.text({ path: `${path}/index.json` })).toBe(index);
  });

  it('rejects a known half-published binary and preserves its metadata', async () => {
    using fs = createWorkflowTestFileSystem();
    await restoreOpfsBackupBinary({ opfsRoot: fs.root, object, openStream });
    const shard = await openDirectoryPath({ root: fs.root, path: path.split('/'), create: false });
    await shard.removeEntry('.object-aA.bin.complete');
    await expect(preflightOpfsBackupBinaryRestore({ opfsRoot: fs.root, object, openStream })).rejects.toThrow('Incomplete saved OPFS backup binary');
    expect(fs.text({ path: `${path}/object-aA.bin` })).toBe('abcde');
  });

  it('distinguishes a removed legacy image from a dangling body', async () => {
    using fs = createWorkflowTestFileSystem();
    expect(await captureOptionalOpfsBackupBinary({ opfsRoot: fs.root, id: object.id })).toBeUndefined();
    await openDirectoryPath({ root: fs.root, path: path.split('/'), create: true });
    fs.setText({ path: `${path}/object-aA.bin`, text: 'abcde' });
    await expect(captureOptionalOpfsBackupBinary({ opfsRoot: fs.root, id: object.id })).rejects.toThrow('Incomplete saved OPFS backup binary');
  });

  it('treats prototype property names as ordinary persisted IDs', async () => {
    using fs = createWorkflowTestFileSystem();
    for (const raw of ['same-shard-or', 'constructor']) {
      const id = toBinaryObjectId({ raw });
      await restoreOpfsBackupBinary({ opfsRoot: fs.root, object: { ...object, id }, openStream });
      await expect(captureOpfsBackupBinary({ opfsRoot: fs.root, id })).resolves.toMatchObject({ id: raw });
    }
    await expect(restoreOpfsBackupBinary({ opfsRoot: fs.root, object: { ...object, id: toBinaryObjectId({ raw: '__proto__' }) }, openStream })).rejects.toThrow('Invalid OPFS backup binary ID');
  });
});

export const TEST_ONLY = {
};
