import { createWeshOwnedBytes } from '@/features/wesh/types';
import type {
  WeshOpenFlags,
  WeshFileHandle,
  WeshEfficientFileWriteResult,
  WeshEfficientBlobReadResult,
} from '@/features/wesh/types';

export function computeStableInode({
  kind,
  path,
}: {
  kind: 'handle' | 'registry' | 'synthetic_directory' | 'special',
  path: string,
}): number {
  let hash = 2166136261;
  const input = `${kind}:${path}`;
  for (let index = 0; index < input.length; index += 1) {
    hash ^= input.charCodeAt(index);
    hash = Math.imul(hash, 16777619);
  }

  return (hash >>> 0) || 1;
}

export async function closeFileHandleReferences({ handles }: {
  handles: Iterable<WeshFileHandle>,
}): Promise<{ error: unknown } | undefined> {
  let firstFailure: { error: unknown } | undefined;
  for (const handle of new Set(handles)) {
    try {
      await handle.close();
    } catch (error: unknown) {
      firstFailure ??= { error };
    }
  }
  return firstFailure;
}

/**
 * Read all remaining bytes from a sequential file handle without closing it.
 *
 * This is intended for shared descriptors such as stdin, where later reads
 * must observe the consumed offset rather than reopening or rewinding input.
 */
export async function readAllHandleBytes({
  handle,
}: {
  handle: WeshFileHandle,
}): Promise<Uint8Array> {
  const chunks: Uint8Array[] = [];
  let totalLength = 0;

  while (true) {
    const buffer = new Uint8Array(64 * 1024);
    const { bytesRead } = await handle.read({ buffer });
    if (bytesRead === 0) {
      break;
    }

    const chunk = bytesRead === buffer.byteLength ? buffer : buffer.slice(0, bytesRead);
    chunks.push(chunk);
    totalLength += chunk.byteLength;
  }

  if (chunks.length === 1) {
    return chunks[0]!;
  }

  const result = new Uint8Array(totalLength);
  let offset = 0;
  for (const chunk of chunks) {
    result.set(chunk, offset);
    offset += chunk.byteLength;
  }
  return result;
}

interface WeshFileCapabilities {
  open({ path, flags, mode }: { path: string, flags: WeshOpenFlags, mode?: number }): Promise<WeshFileHandle>,
  stat({ path }: { path: string }): Promise<unknown>,
  tryReadBlobEfficiently?({ path }: { path: string }): Promise<WeshEfficientBlobReadResult>,
  tryCreateFileWriterEfficiently?({ path, mode }: {
    path: string,
    mode: 'truncate' | 'append',
  }): Promise<WeshEfficientFileWriteResult>,
}

/**
 * Read the entire content of a file as a Uint8Array.
 */
export async function readAllFileBytes({ files, path }: { files: WeshFileCapabilities, path: string }): Promise<Uint8Array> {
  if (files.tryReadBlobEfficiently !== undefined) {
    const blobResult = await files.tryReadBlobEfficiently({ path });
    switch (blobResult.kind) {
    case 'blob':
      return new Uint8Array(await blobResult.blob.arrayBuffer());
    case 'fallback_required':
      break;
    default: {
      const _ex: never = blobResult;
      throw new Error(`Unhandled blob result: ${JSON.stringify(_ex)}`);
    }
    }
  }

  const flags: WeshOpenFlags = {
    access: 'read',
    creation: 'never',
    truncate: 'preserve',
    append: 'preserve',
  };
  const handle = await files.open({ path, flags });
  try {
    const stat = await handle.stat();
    const buffer = new Uint8Array(stat.size);
    let totalRead = 0;
    while (totalRead < stat.size) {
      const { bytesRead } = await handle.read({
        buffer,
        offset: totalRead,
        length: stat.size - totalRead,
      });
      if (bytesRead === 0) {
        return buffer.subarray(0, totalRead);
      }
      totalRead += bytesRead;
    }

    switch (stat.type) {
    case 'file':
      break;
    case 'directory':
    case 'fifo':
    case 'chardev':
    case 'symlink':
      // Devices and FIFOs may not reach EOF; keep non-file reads bounded by stat.size.
      return buffer;
    default: {
      const _ex: never = stat.type;
      throw new Error(`Unhandled file type: ${_ex}`);
    }
    }

    // A lazy reader can capture a larger file than the earlier stat observed.
    // Keep the initial buffer unless a positive-length read finds more bytes.
    const lookahead = new Uint8Array(1);
    if ((await handle.read({ buffer: lookahead })).bytesRead === 0) {
      return buffer;
    }

    const chunks = [buffer, lookahead];
    let totalLength = buffer.byteLength + lookahead.byteLength;
    while (true) {
      const chunk = new Uint8Array(64 * 1024);
      const { bytesRead } = await handle.read({ buffer: chunk });
      if (bytesRead === 0) {
        break;
      }
      chunks.push(bytesRead === chunk.byteLength ? chunk : chunk.slice(0, bytesRead));
      totalLength += bytesRead;
    }

    const result = new Uint8Array(totalLength);
    let offset = 0;
    for (const chunk of chunks) {
      result.set(chunk, offset);
      offset += chunk.byteLength;
    }
    return result;
  } finally {
    await handle.close();
  }
}

/**
 * Read the entire content of a file as a UTF-8 string.
 */
export async function readAllFileText({ files, path }: { files: WeshFileCapabilities, path: string }): Promise<string> {
  if (files.tryReadBlobEfficiently !== undefined) {
    const blobResult = await files.tryReadBlobEfficiently({ path });
    switch (blobResult.kind) {
    case 'blob':
      return blobResult.blob.text();
    case 'fallback_required':
      break;
    default: {
      const _ex: never = blobResult;
      throw new Error(`Unhandled blob result: ${JSON.stringify(_ex)}`);
    }
    }
  }
  return new TextDecoder().decode(await readAllFileBytes({ files, path }));
}

/**
 * Open a file as a ReadableStream<Uint8Array>, using blob-backed streaming when available.
 */
export async function openFileReadStream({
  files,
  path,
}: {
  files: WeshFileCapabilities,
  path: string,
}): Promise<ReadableStream<Uint8Array>> {
  if (files.tryReadBlobEfficiently !== undefined) {
    const blobResult = await files.tryReadBlobEfficiently({ path });
    switch (blobResult.kind) {
    case 'blob':
      return blobResult.blob.stream() as ReadableStream<Uint8Array>;
    case 'fallback_required':
      break;
    default: {
      const _ex: never = blobResult;
      throw new Error(`Unhandled blob result: ${JSON.stringify(_ex)}`);
    }
    }
  }

  const flags: WeshOpenFlags = {
    access: 'read',
    creation: 'never',
    truncate: 'preserve',
    append: 'preserve',
  };
  const handle = await files.open({ path, flags });
  return openHandleReadStream({ handle });
}

export async function writeAllBytesToHandle({
  handle,
  data,
}: {
  handle: WeshFileHandle,
  data: Uint8Array,
}): Promise<void> {
  let totalWritten = 0;
  while (totalWritten < data.byteLength) {
    const { bytesWritten } = await handle.write({
      buffer: data,
      offset: totalWritten,
      length: data.byteLength - totalWritten,
    });
    if (bytesWritten === 0) {
      return;
    }
    totalWritten += bytesWritten;
  }
}

/**
 * Write the entire content of a Uint8Array to a file.
 */
export async function writeAllFileBytes({
  files,
  path,
  data,
}: {
  files: WeshFileCapabilities,
  path: string,
  data: Uint8Array,
}): Promise<void> {
  const flags: WeshOpenFlags = {
    access: 'write',
    creation: 'if-needed',
    truncate: 'truncate',
    append: 'preserve',
  };
  const handle = await files.open({ path, flags });
  try {
    let totalWritten = 0;
    while (totalWritten < data.length) {
      const { bytesWritten } = await handle.write({
        buffer: data,
        offset: totalWritten,
        length: data.length - totalWritten,
      });
      if (bytesWritten === 0) {
        break;
      }
      totalWritten += bytesWritten;
    }
  } finally {
    await handle.close();
  }
}

/**
 * Check if a file or directory exists.
 */
export async function checkFileExists({ files, path }: { files: WeshFileCapabilities, path: string }): Promise<boolean> {
  try {
    await files.stat({ path });
    return true;
  } catch {
    return false;
  }
}

/**
 * Convert a WeshFileHandle to a ReadableStream<Uint8Array>.
 */
export function openHandleReadStream({
  handle,
  chunkSize = 64 * 1024,
}: {
  handle: WeshFileHandle,
  chunkSize?: number,
}): ReadableStream<Uint8Array> {
  return new ReadableStream({
    async pull(controller) {
      const buffer = new Uint8Array(chunkSize);
      try {
        const { bytesRead } = await handle.read({ buffer });
        if (bytesRead === 0) {
          await handle.close();
          controller.close();
          return;
        }
        controller.enqueue(bytesRead === buffer.length ? buffer : buffer.subarray(0, bytesRead));
      } catch (e) {
        await handle.close();
        controller.error(e);
      }
    },
    async cancel() {
      await handle.close();
    },
  });
}

/**
 * Write a ReadableStream<Uint8Array> to a WeshFileHandle.
 */
export async function writeAllStreamToHandle({
  stream,
  handle,
  closeHandle,
  checkActive,
}: {
  stream: ReadableStream<Uint8Array>,
  handle: WeshFileHandle,
  closeHandle: boolean,
  checkActive?: () => void,
}): Promise<void> {
  const reader = stream.getReader();
  try {
    while (true) {
      checkActive?.();
      const { done, value } = await reader.read();
      checkActive?.();
      if (done) {
        break;
      }

      if (handle.writeOwned !== undefined) {
        await handle.writeOwned({
          chunk: createWeshOwnedBytes({ bytes: value }),
        });
        continue;
      }

      let written = 0;
      while (written < value.length) {
        const { bytesWritten } = await handle.write({
          buffer: value,
          offset: written,
          length: value.length - written,
        });
        if (bytesWritten === 0) {
          return;
        }
        written += bytesWritten;
      }
    }
  } finally {
    reader.releaseLock();
    if (closeHandle) {
      await handle.close();
    }
  }
}

export async function writeAllStreamToFile({
  files,
  path,
  stream,
  mode,
}: {
  files: WeshFileCapabilities,
  path: string,
  stream: ReadableStream<Uint8Array>,
  mode: 'truncate' | 'append',
}): Promise<void> {
  const efficientWriterResult = files.tryCreateFileWriterEfficiently === undefined
    ? undefined
    : await files.tryCreateFileWriterEfficiently({
      path,
      mode,
    });

  switch (efficientWriterResult?.kind) {
  case 'writer': {
    const reader = stream.getReader();
    try {
      while (true) {
        const { done, value } = await reader.read();
        if (done) {
          break;
        }

        await efficientWriterResult.writer.write({
          chunk: value,
        });
      }
      await efficientWriterResult.writer.close();
      return;
    } catch (error: unknown) {
      await efficientWriterResult.writer.abort({
        reason: error,
      });
      throw error;
    } finally {
      reader.releaseLock();
    }
  }
  case 'fallback_required':
  case undefined:
    break;
  default: {
    const _ex: never = efficientWriterResult;
    throw new Error(`Unhandled efficient writer result: ${JSON.stringify(_ex)}`);
  }
  }

  const fallbackFlags = (() => {
    switch (mode) {
    case 'truncate':
      return {
        access: 'write',
        creation: 'if-needed',
        truncate: 'truncate',
        append: 'preserve',
      } satisfies WeshOpenFlags;
    case 'append':
      return {
        access: 'write',
        creation: 'if-needed',
        truncate: 'preserve',
        append: 'append',
      } satisfies WeshOpenFlags;
    default: {
      const _ex: never = mode;
      throw new Error(`Unhandled stream-to-path mode: ${_ex}`);
    }
    }
  })();

  const handle = await files.open({
    path,
    flags: fallbackFlags,
  });
  await writeAllStreamToHandle({
    stream,
    handle,
    closeHandle: true,
  });
}

// Export internal state and logic used only for testing here. Do not reference these in production logic.
// ESLint-required for TypeScript modules.
export const TEST_ONLY = {
};
