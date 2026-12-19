// @vitest-environment node
import { describe, expect, it, vi } from 'vitest';
import type { WeshFileHandle, WeshStat } from '@/features/wesh/types';
import { readAllFileBytes, readAllFileText } from './fs';

function fileReader({ bytes, initialSize, maximumReadLength }: {
  bytes: Uint8Array;
  initialSize: number;
  maximumReadLength: number | undefined;
}) {
  let cursor = 0;
  const read = vi.fn<WeshFileHandle['read']>(async ({ buffer, offset, length, position }) => {
    const destinationOffset = offset ?? 0;
    const readPosition = position ?? cursor;
    const bytesRead = Math.min(
      length ?? buffer.byteLength - destinationOffset,
      Math.max(0, bytes.byteLength - readPosition),
      maximumReadLength ?? bytes.byteLength,
    );
    buffer.set(bytes.subarray(readPosition, readPosition + bytesRead), destinationOffset);
    if (position === undefined) {
      cursor += bytesRead;
    }
    return { bytesRead };
  });
  const stat = vi.fn(async (): Promise<WeshStat> => ({ size: initialSize, mode: 0o644, type: 'file', mtime: 0, ino: 1, uid: 0, gid: 0 }));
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
  const files = {
    open: vi.fn(async () => handle),
    stat,
  };
  return { files, read, stat, close };
}

describe('readAllFileBytes', () => {
  it('keeps the initial buffer for an exact-size file and adds only a one-byte EOF read', async () => {
    const bytes = new Uint8Array(128 * 1024 + 3).fill(17);
    const fixture = fileReader({ bytes, initialSize: bytes.byteLength, maximumReadLength: undefined });

    const result = await readAllFileBytes({ files: fixture.files, path: '/large.bin' });

    expect(result).toEqual(bytes);
    expect(result.buffer).toBe(fixture.read.mock.calls[0]![0].buffer.buffer);
    expect(fixture.read).toHaveBeenCalledTimes(2);
    expect(fixture.read.mock.calls[0]![0]).toMatchObject({ offset: 0, length: bytes.byteLength });
    expect(fixture.read.mock.calls[1]![0].buffer.byteLength).toBe(1);
    expect(fixture.stat).toHaveBeenCalledOnce();
    expect(fixture.close).toHaveBeenCalledOnce();
  });

  it.each([
    { type: 'chardev', size: 0, expected: '', reads: 0 },
    { type: 'fifo', size: 2, expected: 'ab', reads: 1 },
  ] as const)('does not read beyond the reported size of a $type', async ({ type, size, expected, reads }) => {
    const fixture = fileReader({ bytes: new TextEncoder().encode('abc'), initialSize: size, maximumReadLength: undefined });
    fixture.stat.mockResolvedValueOnce({ size, type, mode: 0o666, mtime: 0, ino: 1, uid: 0, gid: 0 });

    const result = await readAllFileBytes({ files: fixture.files, path: '/special' });

    expect(new TextDecoder().decode(result)).toBe(expected);
    expect(fixture.read).toHaveBeenCalledTimes(reads);
    expect(fixture.close).toHaveBeenCalledOnce();
  });

  it('does not treat a short read as EOF', async () => {
    const fixture = fileReader({ bytes: new TextEncoder().encode('abcdef'), initialSize: 6, maximumReadLength: 2 });

    const result = await readAllFileBytes({ files: fixture.files, path: '/short.txt' });

    expect(new TextDecoder().decode(result)).toBe('abcdef');
    expect(fixture.read).toHaveBeenCalledTimes(4);
    expect(fixture.read.mock.calls.map(([request]) => request.offset ?? 0)).toEqual([0, 2, 4, 0]);
    expect(fixture.read.mock.calls.every(([request]) => (request.length ?? request.buffer.byteLength) > 0)).toBe(true);
    expect(fixture.close).toHaveBeenCalledOnce();
  });

  it.each([
    { initialSize: 8, content: 'xy' },
    { initialSize: 0, content: '' },
    { initialSize: 0, content: 'grown from empty' },
    { initialSize: 4, content: '' },
  ])('reads to EOF with initial size $initialSize and content "$content"', async ({ initialSize, content }) => {
    const fixture = fileReader({ bytes: new TextEncoder().encode(content), initialSize, maximumReadLength: undefined });

    const result = await readAllFileBytes({ files: fixture.files, path: '/value.txt' });

    expect(new TextDecoder().decode(result)).toBe(content);
    expect(fixture.read.mock.calls.every(([request]) => (request.length ?? request.buffer.byteLength) > 0)).toBe(true);
    expect(fixture.close).toHaveBeenCalledOnce();
  });

  it('retains the lookahead byte and all growth chunks without rereading the prefix', async () => {
    const bytes = new Uint8Array(2 * 64 * 1024 + 9).fill(35);
    bytes.set([11, 12, 13, 14]);
    bytes.set([91, 92, 93], bytes.byteLength - 3);
    const fixture = fileReader({ bytes, initialSize: 2, maximumReadLength: undefined });

    const result = await readAllFileBytes({ files: fixture.files, path: '/grown.bin' });

    expect(result).toEqual(bytes);
    expect([...result.subarray(0, 4)]).toEqual([11, 12, 13, 14]);
    expect([...result.subarray(-3)]).toEqual([91, 92, 93]);
    expect(fixture.read.mock.calls.every(([request]) => request.position === undefined)).toBe(true);
    expect(fixture.stat).toHaveBeenCalledOnce();
    expect(fixture.close).toHaveBeenCalledOnce();
  });

  it('keeps short growth chunks compact instead of retaining their full read buffers', async () => {
    const fixture = fileReader({ bytes: new TextEncoder().encode('abcdefg'), initialSize: 2, maximumReadLength: 1 });
    using views = vi.spyOn(Uint8Array.prototype, 'subarray');
    using copies = vi.spyOn(Uint8Array.prototype, 'slice');

    const result = await readAllFileBytes({ files: fixture.files, path: '/short-growth.txt' });

    const retained = [views, copies].flatMap(spy => spy.mock.results.flatMap((result, index) => {
      const source = spy.mock.contexts[index];
      return source instanceof Uint8Array && source.byteLength === 64 * 1024 && result.type === 'return'
        ? [result.value]
        : [];
    }));
    expect(new TextDecoder().decode(result)).toBe('abcdefg');
    expect(fixture.read.mock.calls.every(([request]) => (request.length ?? request.buffer.byteLength) > 0)).toBe(true);
    expect(retained).toHaveLength(4);
    expect(retained.map(chunk => ({ length: chunk.byteLength, backingLength: chunk.buffer.byteLength })))
      .toEqual(Array.from({ length: 4 }, () => ({ length: 1, backingLength: 1 })));
    expect(fixture.close).toHaveBeenCalledOnce();
  });

  it.each(['initial', 'lookahead', 'growth'] as const)('rejects a failed %s read and closes instead of returning a prefix', async phase => {
    const fixture = fileReader({ bytes: new TextEncoder().encode('abcdef'), initialSize: 2, maximumReadLength: undefined });
    const read = fixture.read.getMockImplementation()!;
    const failure = new Error(`${phase} read failed`);
    if (phase !== 'initial') {
      fixture.read.mockImplementationOnce(read);
    }
    if (phase === 'growth') {
      fixture.read.mockImplementationOnce(read);
    }
    fixture.read.mockRejectedValueOnce(failure);

    await expect(readAllFileBytes({ files: fixture.files, path: '/failed.bin' })).rejects.toBe(failure);

    expect(fixture.close).toHaveBeenCalledOnce();
  });

  it('propagates a close failure after reading through EOF', async () => {
    const fixture = fileReader({ bytes: new TextEncoder().encode('abc'), initialSize: 3, maximumReadLength: undefined });
    const failure = new Error('close failed');
    fixture.close.mockRejectedValueOnce(failure);

    await expect(readAllFileBytes({ files: fixture.files, path: '/value.txt' })).rejects.toBe(failure);

    expect(fixture.close).toHaveBeenCalledOnce();
  });

  it('preserves the direct Blob fast path without opening a generic handle', async () => {
    const fixture = fileReader({ bytes: new Uint8Array(), initialSize: 0, maximumReadLength: undefined });
    const files = {
      ...fixture.files,
      tryReadBlobEfficiently: vi.fn(async () => ({ kind: 'blob' as const, blob: new Blob([Uint8Array.of(0, 17, 255)]) })),
    };

    expect(await readAllFileBytes({ files, path: '/direct.bin' })).toEqual(Uint8Array.of(0, 17, 255));
    expect(files.open).not.toHaveBeenCalled();
    expect(fixture.stat).not.toHaveBeenCalled();
    expect(fixture.close).not.toHaveBeenCalled();
  });

  it('decodes text only after reading the complete grown content', async () => {
    const fixture = fileReader({ bytes: new TextEncoder().encode('{"value":42}'), initialSize: 2, maximumReadLength: undefined });

    expect(await readAllFileText({ files: fixture.files, path: '/value.json' })).toBe('{"value":42}');
    expect(fixture.close).toHaveBeenCalledOnce();
  });
});
