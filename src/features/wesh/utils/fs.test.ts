// @vitest-environment node
import { expect, it, vi } from 'vitest';
import type { WeshFileHandle, WeshStat } from '@/features/wesh/types';
import { readAllFileBytes } from './fs';

function fileReader({ bytes, size, type, maximumReadLength }: {
  bytes: Uint8Array,
  size: number,
  type: WeshStat['type'],
  maximumReadLength: number | undefined,
}) {
  let position = 0;
  const read = vi.fn<WeshFileHandle['read']>(async ({ buffer, offset = 0, length = buffer.byteLength - offset }) => {
    const bytesRead = Math.min(length, bytes.byteLength - position, maximumReadLength ?? length);
    buffer.set(bytes.subarray(position, position + bytesRead), offset);
    position += bytesRead;
    return { bytesRead };
  });
  const stat = vi.fn(async (): Promise<WeshStat> => ({ size, type, mode: 0o644, mtime: 0, ino: 1, uid: 0, gid: 0 }));
  const close = vi.fn(async () => {});
  const handle: WeshFileHandle = {
    read,
    stat,
    close,
    async write() {
      throw new Error('Unexpected write');
    },
    async truncate() {
      throw new Error('Unexpected truncate');
    },
    async ioctl() {
      throw new Error('Unexpected ioctl');
    },
  };
  return { files: { open: vi.fn(async () => handle), stat }, read, stat, close };
}

it.each([
  { size: 8, content: 'xy', maximumReadLength: undefined },
  { size: 0, content: '', maximumReadLength: undefined },
  { size: 0, content: 'grown from empty', maximumReadLength: undefined },
  { size: 4, content: '', maximumReadLength: undefined },
  { size: 6, content: 'abcdef', maximumReadLength: 2 },
  { size: 2, content: 'abcdefg', maximumReadLength: 1 },
])('reads to EOF with a reported size of $size and actual content "$content"', async ({ size, content, maximumReadLength }) => {
  const bytes = new TextEncoder().encode(content);
  const fixture = fileReader({ bytes, size, type: 'file', maximumReadLength });

  expect(await readAllFileBytes({ files: fixture.files, path: '/value.txt' })).toEqual(bytes);
  expect(fixture.read.mock.calls.every(([request]) => (request.length ?? request.buffer.byteLength) > 0)).toBe(true);
  expect(fixture.close).toHaveBeenCalledOnce();
});

it.each([
  { type: 'chardev', size: 0, expected: '', reads: 0 },
  { type: 'fifo', size: 2, expected: 'ab', reads: 1 },
] as const)('does not read $type beyond its reported size', async ({ type, size, expected, reads }) => {
  const bytes = new TextEncoder().encode('abc');
  const fixture = fileReader({ bytes, size, type, maximumReadLength: undefined });

  const result = await readAllFileBytes({ files: fixture.files, path: '/special' });

  expect(new TextDecoder().decode(result)).toBe(expected);
  expect(fixture.read).toHaveBeenCalledTimes(reads);
  expect(fixture.close).toHaveBeenCalledOnce();
});

it('retains the lookahead and every subsequent chunk in order', async () => {
  const bytes = new Uint8Array(2 * 64 * 1024 + 9).fill(35);
  bytes.set([11, 12, 13, 14]);
  bytes.set([91, 92, 93], bytes.byteLength - 3);
  const fixture = fileReader({ bytes, size: 2, type: 'file', maximumReadLength: undefined });

  expect(await readAllFileBytes({ files: fixture.files, path: '/grown.bin' })).toEqual(bytes);
  expect(fixture.stat).toHaveBeenCalledOnce();
  expect(fixture.close).toHaveBeenCalledOnce();
});

it('closes the file when the EOF check fails', async () => {
  const fixture = fileReader({ bytes: Uint8Array.of(7), size: 1, type: 'file', maximumReadLength: undefined });
  const read = fixture.read.getMockImplementation()!;
  const failure = new Error('read failed');
  fixture.read.mockImplementationOnce(read).mockRejectedValueOnce(failure);

  await expect(readAllFileBytes({ files: fixture.files, path: '/failed.bin' })).rejects.toBe(failure);
  expect(fixture.close).toHaveBeenCalledOnce();
});

it('propagates a close failure after reading through EOF', async () => {
  const fixture = fileReader({ bytes: Uint8Array.of(7), size: 1, type: 'file', maximumReadLength: undefined });
  const failure = new Error('close failed');
  fixture.close.mockRejectedValueOnce(failure);

  await expect(readAllFileBytes({ files: fixture.files, path: '/value.bin' })).rejects.toBe(failure);
});

it('uses the direct Blob without opening a generic handle', async () => {
  const bytes = Uint8Array.of(0, 17, 255);
  const fixture = fileReader({ bytes, size: 0, type: 'file', maximumReadLength: undefined });
  const files = {
    ...fixture.files,
    tryReadBlobEfficiently: async () => ({ kind: 'blob' as const, blob: new Blob([bytes]) }),
  };

  expect(await readAllFileBytes({ files, path: '/direct.bin' })).toEqual(bytes);
  expect(files.open).not.toHaveBeenCalled();
  expect(fixture.stat).not.toHaveBeenCalled();
});
