import { describe, expect, it } from 'vitest';
import { createWebZipCompressionCodec, StreamingZipWriter } from '@/utils/zip-stream';
import { createMemoryZipCentralDirectoryStore } from '@/utils/zip-stream/memory';
import { backupDirectoryPath, backupFilePath, readBackupSection, readBackupSectionFile } from './backup-archive';
import { openIndexedZipArchive } from './zip-archive';

const rootPath = 'naidan-data/';
const modelGraphPath = rootPath + 'experimental/experimental-model-graph-registry.json';
const volumesPath = rootPath + 'volumes/';

type FixtureEntry = { name: string, content?: string, externalAttributes?: number };

async function openArchive({ entries, corruptFirstFile }: { entries: readonly FixtureEntry[], corruptFirstFile: boolean }) {
  const parts: ArrayBuffer[] = [];
  const centralDirectoryStore = createMemoryZipCentralDirectoryStore();
  await using _centralDirectory = {
    async [Symbol.asyncDispose]() {
      await centralDirectoryStore.dispose();
    },
  };
  const writer = new StreamingZipWriter({
    output: {
      async write({ chunk }) {
        parts.push(Uint8Array.from(chunk).buffer);
      },
    },
    centralDirectoryStore,
    compressionCodec: createWebZipCompressionCodec(),
  });
  for (const { name, content, externalAttributes } of entries) {
    const modifiedAt = new Date(2025, 0, 1);
    if (content === undefined) {
      await writer.addDirectory({ name, modifiedAt, externalAttributes });
      continue;
    }
    const bytes = new TextEncoder().encode(content);
    const stream = new ReadableStream<Uint8Array>({
      start(controller) {
        controller.enqueue(bytes);
        controller.close();
      },
    });
    await writer.addFile({ name, modifiedAt, stream, compression: 'store', externalAttributes });
  }
  await writer.finalize();
  let blob = new Blob(parts);
  if (corruptFirstFile) {
    const bodyOffset = 30 + new TextEncoder().encode(entries[0]!.name).byteLength;
    blob = new Blob([blob.slice(0, bodyOffset), new Uint8Array([0]), blob.slice(bodyOffset + 1)]);
  }
  const zip = await openIndexedZipArchive({ blob });
  return {
    zip,
    async [Symbol.asyncDispose]() {
      await zip.close();
    },
  };
}

describe('backup ZIP sections', () => {
  it('keeps experimental entries together at their OPFS-relative paths', async () => {
    expect(backupDirectoryPath({ rootPath, section: 'workflowDocuments' })).toBe(rootPath + 'experimental/workflows/documents/');
    expect(backupDirectoryPath({ rootPath, section: 'workflowRuns' })).toBe(rootPath + 'experimental/workflows/runs/');
    expect(backupDirectoryPath({ rootPath, section: 'imageGeneration' })).toBe(rootPath + 'experimental/image-generation/');
    expect(backupDirectoryPath({ rootPath, section: 'volumes' })).toBe(volumesPath);

    const document = rootPath + 'experimental/workflows/documents/workflow-1.json';
    await using opened = await openArchive({
      entries: [{ name: modelGraphPath, content: '{}' }, { name: document, content: '{}' }],
      corruptFirstFile: false,
    });
    expect(backupFilePath({ rootPath, section: 'modelGraph' })).toBe(modelGraphPath);
    expect(backupFilePath({ rootPath, section: 'rpcConnections' })).toBe(rootPath + 'experimental/naidan-rpc-connections.json');
    expect(readBackupSectionFile({ zip: opened.zip, rootPath, section: 'modelGraph' })?.name).toBe(modelGraphPath);
    expect(readBackupSection({ zip: opened.zip, rootPath, section: 'workflowDocuments' })?.map(({ file }) => file.name)).toEqual([document]);
  });

  it('discovers a saved record without needing metadata in the manifest', async () => {
    await using opened = await openArchive({
      entries: [
        { name: rootPath },
        { name: rootPath + 'export-manifest.json', content: '{historical malformed metadata' },
        { name: modelGraphPath, content: '"保存"' },
      ],
      corruptFirstFile: false,
    });
    const { zip } = opened;
    const file = readBackupSectionFile({ zip, rootPath, section: 'modelGraph' });
    expect(file!.uncompressedSize).toBe(8);
    await expect(file!.readTextLimited({ maxBytes: 7 })).rejects.toThrow(/7-byte text limit/);
    await expect(file!.readTextLimited({ maxBytes: 8 })).resolves.toBe('"保存"');
    expect(readBackupSectionFile({ zip, rootPath, section: 'rpcConnections' })).toBeUndefined();
  });

  it('accepts a historical wrapper with a backslash while rejecting it inside a Volume path', async () => {
    const historicalRoot = 'naidan-data-old\\custom-2025-01-01/';
    const volume = historicalRoot + 'volumes/volume/';
    await using opened = await openArchive({
      entries: [{ name: historicalRoot }, { name: volume + 'entry.txt', content: 'data' }],
      corruptFirstFile: false,
    });
    expect(readBackupSection({ zip: opened.zip, rootPath: historicalRoot, section: 'volumes' })
      ?.map(({ path }) => path)).toEqual([['volume', 'entry.txt']]);

    await using misplaced = await openArchive({
      entries: [{ name: volume + 'bad\\entry.txt', content: 'data' }],
      corruptFirstFile: false,
    });
    expect(() => readBackupSection({ zip: misplaced.zip, rootPath: historicalRoot, section: 'volumes' }))
      .toThrow('Invalid backup entry path');
  });

  it('distinguishes an absent tree from a tree with an empty directory marker', async () => {
    await using opened = await openArchive({ entries: [{ name: volumesPath }], corruptFirstFile: false });
    expect(readBackupSection({ zip: opened.zip, rootPath, section: 'volumes' })).toEqual([]);
    expect(readBackupSection({ zip: opened.zip, rootPath, section: 'workflowDocuments' })).toBeUndefined();
  });

  it.each([
    { name: modelGraphPath + '/' },
    { name: modelGraphPath + '/wrong.json', content: '{}' },
    { name: modelGraphPath + '/data.json/' },
  ])('requires a single file at the record path: $name', async entry => {
    await using opened = await openArchive({ entries: [entry], corruptFirstFile: false });
    expect(() => readBackupSectionFile({ zip: opened.zip, rootPath, section: 'modelGraph' })).toThrow(/Expected a backup file/);
  });

  it('provides relative tree paths and streams, including user files called export-manifest.json', async () => {
    const volumeRoot = volumesPath + 'volume/';
    await using opened = await openArchive({
      entries: [
        { name: rootPath },
        { name: rootPath + 'export-manifest.json', content: '{}' },
        { name: volumesPath },
        { name: volumeRoot },
        { name: volumeRoot + 'empty/' },
        { name: volumeRoot + 'export-manifest.json', content: 'volume bytes' },
      ],
      corruptFirstFile: false,
    });
    const section = readBackupSection({ zip: opened.zip, rootPath, section: 'volumes' })!;
    expect(section.map(({ path, file }) => ({ path, isDirectory: file.isDirectory }))).toEqual([
      { path: ['volume'], isDirectory: true },
      { path: ['volume', 'empty'], isDirectory: true },
      { path: ['volume', 'export-manifest.json'], isDirectory: false },
    ]);
    const payload = await new Response(await section[2]!.file.openStream()).text();
    expect(payload).toBe('volume bytes');
  });

  it('retains the existing last-wins index for files outside the backup sections', async () => {
    const name = rootPath + 'settings.json';
    await using opened = await openArchive({
      entries: [
        { name, content: 'first' },
        { name: rootPath + 'export-manifest.json', content: 'invalid' },
        { name, content: 'last' },
      ],
      corruptFirstFile: false,
    });
    expect(opened.zip.fileNames).toEqual([rootPath + 'export-manifest.json', name]);
    await expect(opened.zip.file({ name })!.readText()).resolves.toBe('last');
    expect(readBackupSection({ zip: opened.zip, rootPath, section: 'volumes' })).toBeUndefined();
  });

  it('rejects a damaged payload when its stream is read', async () => {
    await using opened = await openArchive({ entries: [{ name: modelGraphPath, content: '{}' }], corruptFirstFile: true });
    const file = readBackupSectionFile({ zip: opened.zip, rootPath, section: 'modelGraph' })!;
    await expect(file.readTextLimited({ maxBytes: 10 })).rejects.toThrow(/CRC mismatch/);
  });

  it.each([
    { name: volumesPath + 'dir\\file.bin', expected: /path/ },
    { name: volumesPath + '../file.bin', expected: /path/ },
    { name: volumesPath + '/file.bin', expected: /path/ },
    { name: volumesPath + 'link', externalAttributes: 0xa1ff0000, expected: /Symbolic links/ },
  ])('rejects invalid entry $name in a selected section', async ({ name, externalAttributes, expected }) => {
    await using opened = await openArchive({ entries: [{ name, content: 'bytes', externalAttributes }], corruptFirstFile: false });
    expect(() => readBackupSection({ zip: opened.zip, rootPath, section: 'volumes' })).toThrow(expected);
  });

  it.each([
    { scenario: 'duplicate file', entries: [{ name: volumesPath + 'copy', content: 'duplicate' }] },
    { scenario: 'directory at a file path', entries: [{ name: volumesPath + 'copy/' }] },
    { scenario: 'file used as an implicit directory', entries: [{ name: volumesPath + 'copy/file.txt', content: 'inside' }, { name: volumesPath + 'copy-other', content: 'sibling' }] },
    { scenario: 'file above the section', entries: [{ name: rootPath.slice(0, -1), content: 'blocking the section root' }] },
  ])('rejects $scenario', async ({ entries }) => {
    await using opened = await openArchive({
      entries: [{ name: volumesPath + 'copy', content: 'bytes' }, ...entries],
      corruptFirstFile: false,
    });
    expect(() => readBackupSection({ zip: opened.zip, rootPath, section: 'volumes' })).toThrow(/Duplicate|directory/);
  });
});
