import type { BinaryObjectId } from '@/01-models/ids';
import type { StorageService } from './index';
import { BinaryObjectReads } from './binary-object-reads';

const registries = new WeakMap<object, BinaryObjectReads>();

export function withBinaryObjectReads<T extends Pick<StorageService, 'getFile'>>({ storage }: { storage: T }): T & Pick<StorageService, 'beginBinaryObjectRead'> {
  const registry = new BinaryObjectReads();
  const fixture: T & Pick<StorageService, 'beginBinaryObjectRead'> = {
    ...storage,
    beginBinaryObjectRead({ binaryObjectId, onInvalidate }) {
      return registry.begin({ binaryObjectId, readFile: () => fixture.getFile({ binaryObjectId }), onInvalidate });
    },
  };
  registries.set(fixture, registry);
  return fixture;
}

export function notifyBinaryObjectDeletion({ storage, binaryObjectId }: {
  storage: Pick<StorageService, 'beginBinaryObjectRead'>, binaryObjectId: BinaryObjectId,
}): void {
  const registry = registries.get(storage);
  if (!registry) {
    throw new Error('The storage fixture has no binary object readers');
  }
  registry.delete({ ids: new Set([binaryObjectId]) });
}
