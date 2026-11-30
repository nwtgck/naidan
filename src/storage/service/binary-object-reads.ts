import type { BinaryObjectId } from '@/01-models/ids';

export type BinaryObjectReadInvalidation = 'deleted' | 'provider-replaced';
export type BinaryObjectRead = {
  readFile(): Promise<Blob | undefined>,
  isCurrent(): boolean,
  stopWatchingFile(): void,
  release(): void,
};

type InvalidateRead = ({ reason }: { reason: BinaryObjectReadInvalidation }) => void;

export class BinaryObjectReads {
  private readers = new Map<BinaryObjectId, Set<InvalidateRead>>();
  private providerReaders = new Set<InvalidateRead>();

  begin({ binaryObjectId, readFile, onInvalidate }: {
    binaryObjectId: BinaryObjectId, readFile(): Promise<Blob | null>, onInvalidate: InvalidateRead,
  }): BinaryObjectRead {
    const readers = this.readers;
    const providerReaders = this.providerReaders;
    const bucket = readers.get(binaryObjectId) ?? new Set<InvalidateRead>();
    readers.set(binaryObjectId, bucket);
    let active = true;
    const stopWatchingFile = () => {
      if (!active) {
        return;
      }
      active = false;
      bucket.delete(invalidate);
      if (!bucket.size) {
        readers.delete(binaryObjectId);
      }
    };
    const release = () => {
      stopWatchingFile();
      providerReaders.delete(invalidate);
    };
    const invalidate: InvalidateRead = ({ reason }) => {
      switch (reason) {
      case 'deleted':
        if (!active) {
          return;
        }
        stopWatchingFile();
        break;
      case 'provider-replaced':
        if (!providerReaders.has(invalidate)) {
          return;
        }
        release();
        break;
      default: throw new Error(String(reason satisfies never));
      }
      try {
        onInvalidate({ reason });
      } catch (error) {
        console.error('Failed to invalidate a binary object display:', error);
      }
    };
    bucket.add(invalidate);
    providerReaders.add(invalidate);

    return {
      async readFile() {
        if (!active) {
          return undefined;
        }
        const blob = await readFile();
        return active ? blob ?? undefined : undefined;
      },
      isCurrent: () => active,
      // A missing view may need to read from the next provider. Only the
      // observed file leaves the per-ID registry before the view is released.
      stopWatchingFile,
      release,
    };
  }

  delete({ ids }: { ids: ReadonlySet<BinaryObjectId> }): void {
    const affected = [...ids].flatMap(id => [...(this.readers.get(id) ?? [])]);
    for (const invalidate of affected) {
      invalidate({ reason: 'deleted' });
    }
  }

  replaceProvider(): void {
    const previous = this.providerReaders;
    this.readers = new Map();
    this.providerReaders = new Set();
    for (const invalidate of previous) {
      invalidate({ reason: 'provider-replaced' });
    }
  }
}

export const TEST_ONLY = {
};
