import type { ImageGenerationRecord, ImageGenerationSummary } from '@/01-models/image-generation-history';
import { idToRaw, toBinaryObjectId, type BinaryObjectId, type ImageGenerationId } from '@/01-models/ids';
import * as dtozod from '@/utils/dtozod';
import { ExperimentalImageGenerationDtoSchema, ExperimentalImageGenerationIndexDtoSchema, unavailableDirectRpcRecord, type ExperimentalImageGenerationDto, type ExperimentalImageGenerationSummaryDto } from './00-dto/experimental-image-generation.dto';
import type { FileLocation } from './file-record';
import { imageGenerationToIndexSummary } from './image-generation-index';
import { imageGenerationFile, imageGenerationInputBinaryIds, imageGenerationRecordCodec, parseImageGenerationRawId, UnavailableRpcRecordError, type ImageGenerationIo, type ImageGenerationSavedFile } from './image-generation-record';
import { layoutEntry, layoutShardName } from './01-layout/layout-entries';
import { imageGenerationSummaryToDomain, imageGenerationToDomain, imageGenerationToDto } from './mapper/image-generation-history';

// The legacy intent is a single-field identity object.
const deletionSchema = dtozod.object({ id: dtozod.string() });

function recordBinaryIds({ record }: { record: Pick<ExperimentalImageGenerationDto, 'result' | 'previews'> & { request: Pick<ExperimentalImageGenerationDto['request'], 'imageInputs'> } }): string[] {
  return [record.result.binaryObjectId, ...record.previews.map(image => image.binaryObjectId), ...imageGenerationInputBinaryIds({ imageInputs: record.request.imageInputs })];
}

export function imageGenerationHistory({ parent, recordSuffix, indexName, deletionSuffix }: {
  parent: readonly string[], recordSuffix: string, indexName: string, deletionSuffix: string,
}) {
  function shardLocation({ rawId }: { rawId: string }) {
    return layoutEntry({ parent, name: layoutShardName({ rawId }) });
  }

  function recordFile({ rawId }: { rawId: string }) {
    const location = layoutEntry({ parent: shardLocation({ rawId }).path, name: rawId + recordSuffix });
    const codec = imageGenerationRecordCodec<ExperimentalImageGenerationDto>({
      parse: ({ value }) => ExperimentalImageGenerationDtoSchema.parse(value),
      rawId,
      recordId: ({ record }) => record.id,
      unavailableRecord({ raw }) {
        const dto = unavailableDirectRpcRecord({ raw });
        return dto && { id: dto.id, binaryIds: recordBinaryIds({ record: dto }) };
      },
      identityError: 'Image generation record identity does not match its filename',
    });
    return imageGenerationFile({ location, maxBytes: undefined, decode: codec.toDto, encode: codec.toJsonText });
  }

  function deletionMarker({ rawId }: { rawId: string }) {
    const location = layoutEntry({ parent: shardLocation({ rawId }).path, name: rawId + deletionSuffix });
    return imageGenerationFile({
      location,
      maxBytes: undefined,
      decode({ text }) {
        const raw: unknown = JSON.parse(text);
        const marker = deletionSchema.parse(raw);
        if (Object.keys(raw as object).length !== 1 || marker.id !== rawId) {
          throw new Error('Image history deletion identity mismatch');
        }
        return marker;
      },
      encode: ({ dto }) => JSON.stringify(dto),
    });
  }

  function listedRecordId({ name, kind, shard }: { name: string, kind: 'file' | 'directory', shard: string }) {
    if (kind !== 'file' || name === indexName || !name.endsWith(recordSuffix)) {
      return undefined;
    }
    const id = parseImageGenerationRawId({ raw: name.slice(0, -recordSuffix.length) });
    if (layoutShardName({ rawId: id }) !== shard) {
      throw new Error('Image generation record is in the wrong shard');
    }
    return id;
  }

  function put({ index, summary }: { index: Record<string, ExperimentalImageGenerationSummaryDto>, summary: ExperimentalImageGenerationSummaryDto }) {
    Object.defineProperty(index, summary.id, { value: summary, configurable: true, enumerable: true, writable: true });
  }

  function savedIndex({ shard }: { shard: FileLocation }) {
    return imageGenerationFile({
      location: layoutEntry({ parent: shard.path, name: indexName }),
      maxBytes: undefined,
      decode({ text }) {
        const index = ExperimentalImageGenerationIndexDtoSchema.parse(JSON.parse(text));
        for (const [rawId, summary] of Object.entries(index.generations)) {
          if (summary.id !== rawId || layoutShardName({ rawId }) !== shard.name) {
            throw new Error('Image generation index identity mismatch');
          }
        }
        return index;
      },
      encode: ({ dto }) => JSON.stringify(dto),
    });
  }

  async function readAndRepairIndex({ io, shard }: { io: ImageGenerationIo, shard: FileLocation }) {
    const indexFile = savedIndex({ shard });
    const index = await indexFile.read({ io }) ?? { generations: {} };
    const files = new Set<string>();
    for await (const item of io.entries()) {
      const rawId = listedRecordId({ ...item, shard: shard.name });
      if (rawId !== undefined) {
        files.add(rawId);
      }
    }
    let changed = false;
    for (const rawId of Object.keys(index.generations)) {
      if (!files.has(rawId)) {
        delete index.generations[rawId];
        changed = true;
      }
    }
    const unavailable: string[] = [];
    for (const rawId of files) {
      try {
        const record = await recordFile({ rawId }).read({ io });
        if (!record) {
          throw new Error('Image generation record disappeared during index recovery');
        }
        const summary = imageGenerationToIndexSummary({ record });
        if (JSON.stringify(index.generations[rawId]) !== JSON.stringify(summary)) {
          put({ index: index.generations, summary });
          changed = true;
        }
      } catch (error) {
        if (!(error instanceof UnavailableRpcRecordError)) {
          throw error;
        }
        unavailable.push(rawId);
        if (Object.hasOwn(index.generations, rawId)) {
          delete index.generations[rawId];
          changed = true;
        }
      }
    }
    const writeIndex = () => indexFile.prepare({ dto: index }).write({ io });
    if (changed) {
      await writeIndex();
    }
    return { index, unavailable, writeIndex };
  }

  return {
    savedFile({ path }: { path: readonly string[] }): ImageGenerationSavedFile | undefined {
      const [shard, name] = path;
      if (path.length !== 2 || !shard || !/^[a-z0-9_-]{2}$/.test(shard) || !name) {
        return undefined;
      }
      if (name === indexName) {
        const index = savedIndex({ shard: layoutEntry({ parent, name: shard }) });
        return {
          maxBytes: index.file.maxBytes,
          inspect({ text }) {
            index.interpret({ text });
            return {};
          },
          appendText({ current, incoming }) {
            if (current === undefined) {
              return incoming;
            }
            const saved = index.interpret({ text: current });
            const imported = index.interpret({ text: incoming });
            for (const [id, entry] of Object.entries(imported.generations)) {
              const existing = Object.hasOwn(saved.generations, id) ? saved.generations[id] : undefined;
              if (existing !== undefined && JSON.stringify(existing) !== JSON.stringify(entry)) {
                throw new Error(`A saved image history entry already uses the backup ID: ${id}`);
              }
              Object.defineProperty(saved.generations, id, { value: entry, enumerable: true, configurable: true });
            }
            return index.prepare({ dto: saved }).text;
          },
        };
      }
      if (name.endsWith(deletionSuffix)) {
        const rawId = parseImageGenerationRawId({ raw: name.slice(0, -deletionSuffix.length) });
        if (layoutShardName({ rawId }) !== shard) {
          throw new Error('Image generation deletion intent is in the wrong shard');
        }
        const marker = deletionMarker({ rawId });
        return {
          maxBytes: marker.file.maxBytes,
          conflictsWith: recordFile({ rawId }).file,
          inspect({ text }) {
            marker.interpret({ text });
            return {};
          },
        };
      }
      const rawId = listedRecordId({ name, kind: 'file', shard });
      if (rawId === undefined) {
        return undefined;
      }
      const record = recordFile({ rawId });
      return {
        maxBytes: record.file.maxBytes,
        conflictsWith: deletionMarker({ rawId }).file,
        inspect({ text }) {
          try {
            return { legacyBinaryIds: recordBinaryIds({ record: record.interpret({ text }) }) };
          } catch (error) {
            if (error instanceof UnavailableRpcRecordError) {
              return { legacyBinaryIds: error.binaryIds };
            }
            throw error;
          }
        },
      };
    },
    async load({ io, id }: { io: ImageGenerationIo, id: ImageGenerationId }) {
      const rawId = parseImageGenerationRawId({ raw: idToRaw({ id }) });
      const shard = await io.open({ location: shardLocation({ rawId }), create: false });
      const dto = shard && await recordFile({ rawId }).read({ io: shard });
      return dto && imageGenerationToDomain({ dto });
    },
    prepareWrite({ value }: { value: ImageGenerationRecord }) {
      const dto = ExperimentalImageGenerationDtoSchema.parse(imageGenerationToDto({ record: value }));
      const rawId = dto.id;
      return {
        async write({ io: root, beforeCommit }: {
          io: ImageGenerationIo, beforeCommit({ binaryIds }: { binaryIds: BinaryObjectId[] }): Promise<void>,
        }) {
          const shard = shardLocation({ rawId });
          const io = (await root.open({ location: shard, create: true }))!;
          if (await deletionMarker({ rawId }).read({ io }) !== undefined) {
            throw new Error('This image history record was deleted');
          }
          const { index, writeIndex } = await readAndRepairIndex({ io, shard });
          const file = recordFile({ rawId });
          const existing = await file.read({ io });
          // Compare the projected persisted values, independently of domain defaults.
          if (existing && JSON.stringify(existing) !== JSON.stringify(dto)) {
            throw new Error('Image generation records are immutable');
          }
          await beforeCommit({
            binaryIds: recordBinaryIds({ record: dto }).map(raw => toBinaryObjectId({ raw })),
          });
          if (!existing) {
            await file.prepare({ dto }).write({ io });
          }
          put({ index: index.generations, summary: imageGenerationToIndexSummary({ record: dto }) });
          await writeIndex();
        },
      };
    },
    async remove({ io: root, id }: { io: ImageGenerationIo, id: ImageGenerationId }) {
      const rawId = parseImageGenerationRawId({ raw: idToRaw({ id }) });
      const shard = shardLocation({ rawId });
      const io = await root.open({ location: shard, create: true, allowMissing: true });
      if (!io) {
        return;
      }
      const { index, writeIndex } = await readAndRepairIndex({ io, shard });
      const file = recordFile({ rawId });
      const existing = await file.read({ io });
      const marker = deletionMarker({ rawId });
      // Acknowledgement may be lost. Keep the durable intent before deleting metadata.
      if (await marker.read({ io }) === undefined) {
        await marker.prepare({ dto: { id: rawId } }).write({ io });
      }
      if (existing) {
        await io.remove({ location: file.file, recursive: false });
      }
      delete index.generations[rawId];
      await writeIndex();
    },
    async *list({ io, warn }: {
      io: ImageGenerationIo, warn({ path, cause }: { path: string, cause: unknown }): void,
    }): AsyncIterable<ImageGenerationSummary> {
      for await (const item of io.entries()) {
        if (item.kind !== 'directory' || !/^[a-z0-9_-]{2}$/.test(item.name)) {
          continue;
        }
        const shard = layoutEntry({ parent, name: item.name });
        const directory = item.directory();
        try {
          const { index, unavailable } = await readAndRepairIndex({ io: directory, shard });
          for (const id of unavailable) {
            warn({ path: `${shard.name}/${recordFile({ rawId: id }).file.name}`, cause: new UnavailableRpcRecordError({ id }) });
          }
          for (const dto of Object.values(index.generations)) {
            yield imageGenerationSummaryToDomain({ dto });
          }
          continue;
        } catch (cause) {
          warn({ path: shard.name, cause });
        }

        // Preserve corrupt bytes and report every readable result in this shard.
        try {
          for await (const recordEntry of directory.entries()) {
            try {
              const rawId = listedRecordId({ ...recordEntry, shard: shard.name });
              if (rawId === undefined) {
                continue;
              }
              const record = await recordFile({ rawId }).read({ io: directory });
              if (!record) {
                throw new Error('Image generation record disappeared during history reading');
              }
              yield imageGenerationSummaryToDomain({ dto: imageGenerationToIndexSummary({ record }) });
            } catch (cause) {
              warn({ path: `${shard.name}/${recordEntry.name}`, cause });
            }
          }
        } catch (cause) {
          warn({ path: shard.name, cause });
        }
      }
    },
  };
}

// Export internal state and logic used only for testing here. Do not reference these in production logic.
export const TEST_ONLY = {
};
