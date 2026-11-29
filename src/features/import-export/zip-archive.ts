import {
  createBlobZipSource,
  createWebZipCompressionCodec,
  iterateZipStreamChunks,
  StreamingZipReader,
  type ZipArchiveEntry,
} from '@/utils/zip-stream';

/**
 * Import/export adapter over the environment-independent ZIP core.
 *
 * DEPENDENCY DIRECTION — KEEP IMPORT/EXPORT INDEPENDENT OF WESH
 * =============================================================
 *
 * This module may import `@/utils/zip-stream`. It must never import the Wesh ZIP
 * adapter or any Wesh filesystem module. Import/export runs on the main side;
 * importing Wesh here can bundle worker-only implementation into hosted and
 * standalone application chunks.
 */

export interface IndexedZipFile {
  readonly name: string,
  readonly isDirectory: boolean,
  readonly isSymbolicLink: boolean,
  readonly uncompressedSize: number,
  openStream(): Promise<ReadableStream<Uint8Array>>,
  readText(): Promise<string>,
  readTextLimited({ maxBytes }: { maxBytes: number }): Promise<string>,
  readBlob(): Promise<Blob>,
}

export interface IndexedZipArchive {
  readonly fileNames: readonly string[],
  /** Central-directory order, including repeated names. */
  readonly entries: readonly IndexedZipFile[],
  file({ name }: { name: string }): IndexedZipFile | undefined,
  close(): Promise<void>,
}

function createBlobPart({ chunk }: { chunk: Uint8Array }): BlobPart {
  if (chunk.buffer instanceof ArrayBuffer) {
    if (chunk.byteOffset === 0 && chunk.byteLength === chunk.buffer.byteLength) {
      return chunk.buffer;
    }
    return chunk.buffer.slice(chunk.byteOffset, chunk.byteOffset + chunk.byteLength);
  }
  return chunk.slice().buffer;
}

function createIndexedZipFile({
  reader,
  entry,
}: {
  reader: StreamingZipReader,
  entry: ZipArchiveEntry,
}): IndexedZipFile {
  const openStream = () => reader.openEntry({ entry });

  async function readText({ maxBytes }: { maxBytes: number | undefined }): Promise<string> {
    if (maxBytes !== undefined && entry.uncompressedSize > maxBytes) {
      throw new Error(`ZIP entry exceeds the ${maxBytes}-byte text limit: ${entry.name}`);
    }
    const decoder = new TextDecoder('utf-8', { fatal: maxBytes !== undefined });
    const textParts: string[] = [];
    const stream = await openStream();
    // The ZIP reader also checks the actual decoded byte count and CRC.
    for await (const chunk of iterateZipStreamChunks({ stream })) {
      textParts.push(decoder.decode(chunk, { stream: true }));
    }
    textParts.push(decoder.decode());
    return textParts.join('');
  }

  return {
    name: entry.name,
    isDirectory: entry.isDirectory,
    isSymbolicLink: entry.isSymbolicLink,
    uncompressedSize: entry.uncompressedSize,
    openStream,
    readText() {
      return readText({ maxBytes: undefined });
    },
    readTextLimited({ maxBytes }) {
      return readText({ maxBytes });
    },
    async readBlob() {
      const parts: BlobPart[] = [];
      const stream = await openStream();
      for await (const chunk of iterateZipStreamChunks({ stream })) {
        parts.push(createBlobPart({ chunk }));
      }
      return new Blob(parts);
    },
  };
}

export async function openIndexedZipArchive({
  blob,
}: {
  blob: Blob,
}): Promise<IndexedZipArchive> {
  const reader = new StreamingZipReader({
    source: createBlobZipSource({ blob }),
    compressionCodec: createWebZipCompressionCodec(),
  });

  try {
    const files = new Map<string, IndexedZipFile>();
    const entries: IndexedZipFile[] = [];
    for await (const entry of reader.entries()) {
      const file = createIndexedZipFile({ reader, entry });
      entries.push(file);
      if (files.has(entry.name)) {
        files.delete(entry.name);
      }
      files.set(entry.name, file);
    }

    return {
      fileNames: [...files.keys()],
      entries,
      file({ name }) {
        return files.get(name);
      },
      async close() {
        await reader.close();
      },
    };
  } catch (error: unknown) {
    await reader.close();
    throw error;
  }
}

// Export internal state and logic used only for testing here. Do not reference these in production logic.
// ESLint-required for TypeScript modules.
export const TEST_ONLY = {
};
