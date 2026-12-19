import { createRequire } from 'node:module';
import { promisify } from 'node:util';
import { crc32, deflateRaw } from 'node:zlib';
import type JSZip from 'jszip';

// JSZip 3 has no public precompressed input type. Give it the same object
// that loadAsync uses for a DEFLATE entry. Keep this dependency on its internals
// here so JSZip still owns all ZIP headers, directory records and UTF-8 names.
const require = createRequire(import.meta.url);
export const ZipArchive: typeof JSZip = require('jszip');
export type DeflatedEntry = Readonly<{
  compressedSize: number;
  uncompressedSize: number;
  crc32: number;
  compressedContent: Buffer;
}>;

const compress = promisify(deflateRaw);

export async function deflateZipEntry({ bytes }: { bytes: Buffer }): Promise<DeflatedEntry> {
  // Defer internal API access until packaging, keeping other Vite commands independent.
  const { DEFLATE }: { DEFLATE: object } = require('jszip/lib/compressions.js');
  const CompressedObject: new (
    compressedSize: number, uncompressedSize: number, crc: number, compression: object, data: Buffer,
  ) => DeflatedEntry = require('jszip/lib/compressedObject.js');
  const compressed = await compress(bytes, { level: 9 });
  return new CompressedObject(compressed.length, bytes.length, crc32(bytes), DEFLATE, compressed);
}

export function addDeflatedEntry({ folder, fileName, entry }: {
  folder: JSZip;
  fileName: string;
  entry: DeflatedEntry;
}): void {
  // JSZip stores empty files uncompressed, including empty CompressedObjects.
  const target = folder as JSZip & { file(name: string, data: DeflatedEntry): JSZip };
  target.file(fileName, entry);
}
