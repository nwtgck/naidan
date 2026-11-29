import { idToRaw, toBinaryObjectId, toVolumeId, type BinaryObjectId, type VolumeId } from '@/01-models/ids';
import type { BinaryObject, Volume } from '@/01-models/types';
import { BinaryShardIndexDtoSchema, VolumeIndexDtoSchema, type BinaryShardIndexDto, type VolumeIndexDto } from './00-dto/dto';
import type { FileLocation, ReadFileText, WriteFileText } from './file-record';
import { layoutEntry, layoutShardName } from './01-layout/layout-entries';
import { binaryObjectToDomain, binaryObjectToDto, volumeToDomain, volumeToDto } from './mapper/mappers';

export function binaryShardIndexFormat({ parent, name }: { parent: readonly string[], name: string }) {
  async function read({ file, readText }: { file: FileLocation, readText: ReadFileText }): Promise<BinaryShardIndexDto> {
    const text = await readText({ file });
    return text === undefined ? { objects: {} } : BinaryShardIndexDtoSchema.parse(JSON.parse(text));
  }

  return {
    name,
    forId({ id }: { id: BinaryObjectId }) {
      const key = idToRaw({ id });
      const shard = layoutShardName({ rawId: key });
      const file = layoutEntry({ parent: [...parent, shard], name });
      return {
        async read({ readText }: { readText: ReadFileText }): Promise<BinaryObject | undefined> {
          const index = await read({ file, readText });
          const dto = Object.hasOwn(index.objects, key) ? index.objects[key] : undefined;
          return dto === undefined ? undefined : binaryObjectToDomain({ dto });
        },
        async edit({ readText }: { readText: ReadFileText }) {
          const index = await read({ file, readText });
          return {
            async put({ object, writeText }: { object: Omit<BinaryObject, 'id'>, writeText: WriteFileText }): Promise<void> {
              const dto = binaryObjectToDto({ domain: { ...object, id } });
              Object.defineProperty(index.objects, key, { value: dto, enumerable: true, configurable: true, writable: true });
              await writeText({ file, text: JSON.stringify(index) });
            },
            async remove({ writeText }: { writeText: WriteFileText }): Promise<void> {
              if (Object.hasOwn(index.objects, key)) {
                delete index.objects[key];
                await writeText({ file, text: JSON.stringify(index) });
              }
            },
          };
        },
      };
    },
    async readShard({ shard, readText }: { shard: string, readText: ReadFileText }) {
      const file = layoutEntry({ parent: [...parent, shard], name });
      const { objects } = await read({ file, readText });
      return {
        get({ id }: { id: BinaryObjectId }): BinaryObject | undefined {
          const key = idToRaw({ id });
          const dto = Object.hasOwn(objects, key) ? objects[key] : undefined;
          return dto === undefined ? undefined : binaryObjectToDomain({ dto });
        },
        *entries(): Iterable<{ lookupId: BinaryObjectId, object: BinaryObject }> {
          // Backup reads the body at the index key even if the record has a different ID.
          for (const key of Object.keys(objects)) {
            yield { lookupId: toBinaryObjectId({ raw: key }), object: binaryObjectToDomain({ dto: objects[key]! }) };
          }
        },
      };
    },
  };
}

export function volumeShardIndexFormat({ parent, name }: { parent: readonly string[], name: string }) {
  async function read({ file, readText }: { file: FileLocation, readText: ReadFileText }): Promise<VolumeIndexDto> {
    const text = await readText({ file });
    return text === undefined ? { volumes: {} } : VolumeIndexDtoSchema.parse(JSON.parse(text));
  }

  async function readShard({ shard, readText }: { shard: string, readText: ReadFileText }) {
    const file = layoutEntry({ parent: [...parent, shard], name });
    const { volumes } = await read({ file, readText });
    return {
      *entries(): Iterable<{ lookupId: VolumeId, volume: Volume }> {
        for (const [key, dto] of Object.entries(volumes)) {
          yield { lookupId: toVolumeId({ raw: key }), volume: volumeToDomain({ dto }) };
        }
      },
    };
  }

  return {
    forId({ id }: { id: VolumeId }) {
      const key = idToRaw({ id });
      const shard = layoutShardName({ rawId: key });
      const file = layoutEntry({ parent: [...parent, shard], name });
      return {
        shard,
        shardPath: file.path.slice(0, -1),
        async read({ readText }: { readText: ReadFileText }): Promise<Volume | undefined> {
          const index = await read({ file, readText });
          const dto = index.volumes[key];
          return dto === undefined ? undefined : volumeToDomain({ dto });
        },
        async edit({ readText }: { readText: ReadFileText }) {
          const index = await read({ file, readText });
          return {
            get(): Volume | undefined {
              const dto = index.volumes[key];
              return dto === undefined ? undefined : volumeToDomain({ dto });
            },
            async put({ volume, writeText }: { volume: Omit<Volume, 'id'>, writeText: WriteFileText }): Promise<void> {
              index.volumes[key] = volumeToDto({ domain: { ...volume, id } });
              await writeText({ file, text: JSON.stringify(index) });
            },
            async rename({ name, writeText }: { name: string, writeText: WriteFileText }): Promise<void> {
              const dto = index.volumes[key];
              if (!dto) {
                throw new Error(`Volume not found: ${key}`);
              }
              index.volumes[key] = { ...dto, name };
              await writeText({ file, text: JSON.stringify(index) });
            },
            async remove({ writeText }: { writeText: WriteFileText }): Promise<void> {
              if (index.volumes[key] !== undefined) {
                delete index.volumes[key];
                await writeText({ file, text: JSON.stringify(index) });
              }
            },
          };
        },
      };
    },
    readShard,
    async prepareShardAppend({ shard, readText, readIncomingText }: {
      shard: string, readText: ReadFileText, readIncomingText: ReadFileText,
    }) {
      const file = layoutEntry({ parent: [...parent, shard], name });
      const current = await read({ file, readText });
      const incoming = await read({ file, readText: readIncomingText });
      const conflicts = new Map<string, { saved: Volume, incoming: Volume }>();
      let changed = false;
      for (const [id, volume] of Object.entries(incoming.volumes)) {
        if (Object.hasOwn(current.volumes, id)) {
          conflicts.set(id, {
            saved: volumeToDomain({ dto: current.volumes[id]! }),
            incoming: volumeToDomain({ dto: volume }),
          });
        } else {
          Object.defineProperty(current.volumes, id, { value: volume, enumerable: true });
          changed = true;
        }
      }
      if (current.experimental === undefined && incoming.experimental !== undefined) {
        current.experimental = incoming.experimental;
        changed = true;
      }
      return { file, text: changed ? JSON.stringify(current) : undefined, conflicts };
    },
    async *listShard({ shard, readText }: { shard: string, readText: ReadFileText }): AsyncIterable<Volume> {
      const index = await readShard({ shard, readText });
      for (const { volume } of index.entries()) {
        yield volume;
      }
    },
  };
}

export const TEST_ONLY = {
};
