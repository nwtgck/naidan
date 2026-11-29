import type { ImageCompositionDraft, ImageGenerationCatalog, ImageGenerationRunExecution, ImageGenerationSessionDraft, ImageGenerationTagReference } from '@/01-models/image-generation';
import type { ImageGenerationStoreId } from '@/01-models/ids';
import { idToRaw, toImageGenerationRunId, toImageGenerationSessionId, toImageGenerationStoreId } from '@/01-models/ids';
import type { FileLocation } from './file-record';
import * as dtozod from '@/utils/dtozod';
import type { DtoSchema, output } from '@/utils/dtozod';
import { ExperimentalImageGenerationActivityJournalDtoSchema, ExperimentalImageGenerationBinaryDeletionDtoSchema, ExperimentalImageGenerationCatalogDtoSchema, ExperimentalImageGenerationCompositionDtoSchema, ExperimentalImageGenerationDraftDtoSchema, ExperimentalImageGenerationRunExecutionDtoSchema, ExperimentalImageGenerationTagReferenceDtoSchema } from './00-dto/experimental-image-generation.dto';
import { assertActivityJournal, initializeLegacyActivityJournal } from './image-generation-activity';
import { validateImageGenerationComposition } from './image-generation-composition';
import { imageGenerationFile, imageGenerationInputBinaryIds, imageGenerationMetadataLimit, ImageGenerationSnapshot, parseImageGenerationRawId, type ImageGenerationIo, type ImageGenerationSavedFile } from './image-generation-record';
import { imageCompositionToDomain, imageCompositionToDto } from './mapper/image-generation-composition';
import { imageGenerationCatalogToDomain, imageGenerationCatalogToDto, imageGenerationDraftToDomain, imageGenerationDraftToDto, imageGenerationTagReferenceToDomain, imageGenerationTagReferenceToDto } from './mapper/image-generation';
import { layoutEntry, layoutShardName } from './01-layout/layout-entries';

function workspaceRecord<S extends DtoSchema & { _zod: DtoSchema['_zod'] & { output: { revision: number } } }, T extends object>({ location, schema, toDomain, toDto, validate }: {
  location: FileLocation,
  schema: S,
  toDomain({ dto }: { dto: output<S> }): T,
  toDto({ value }: { value: T }): output<S>,
  validate?({ dto }: { dto: output<S> }): void,
}) {
  const file = imageGenerationFile({
    location,
    maxBytes: imageGenerationMetadataLimit,
    decode({ text }) {
      const dto = schema.parse(JSON.parse(text));
      validate?.({ dto });
      return dto;
    },
    encode: ({ dto }) => JSON.stringify(dto),
  });
  function prepareDto({ dto }: { dto: output<S> }) {
    validate?.({ dto });
    const prepared = file.prepare({ dto });
    return {
      snapshot: new ImageGenerationSnapshot({ project: () => toDomain({ dto }), canonicalText: () => prepared.text, revision: dto.revision }),
      write: prepared.write,
    };
  }
  function toSnapshot({ dto }: { dto: output<S> }): ImageGenerationSnapshot<T> {
    return new ImageGenerationSnapshot({ project: () => toDomain({ dto }), canonicalText: () => JSON.stringify(dto), revision: dto.revision });
  }
  return {
    async read({ io }: { io: ImageGenerationIo }): Promise<ImageGenerationSnapshot<T> | undefined> {
      const dto = await file.read({ io });
      return dto === undefined ? undefined : toSnapshot({ dto });
    },
    prepareWrite({ value }: { value: T }) {
      return prepareDto({ dto: schema.parse(toDto({ value })) });
    },
    prepareDto,
    readDto: file.read,
    toSnapshot,
    captureForExport: file.capture,
    interpret: file.interpret,
  };
}

export function imageGenerationCatalog({ location }: { location: FileLocation }) {
  const file = workspaceRecord({
    location,
    schema: ExperimentalImageGenerationCatalogDtoSchema,
    toDomain: imageGenerationCatalogToDomain,
    toDto: ({ value }: { value: ImageGenerationCatalog }) => imageGenerationCatalogToDto({ catalog: value }),
  });
  return {
    name: location.name,
    savedFile: {
      maxBytes: imageGenerationMetadataLimit,
      inspect({ text }) {
        file.interpret({ text });
        return {};
      },
      appendText({ current, incoming }) {
        const imported = file.interpret({ text: incoming });
        if (current === undefined) {
          return incoming;
        }
        const saved = file.interpret({ text: current });
        const tags = new Map(saved.tags.map(tag => [tag.id, tag]));
        for (const tag of imported.tags) {
          const existing = tags.get(tag.id);
          if (existing !== undefined && JSON.stringify(existing) !== JSON.stringify(tag)) {
            throw new Error(`A different Image Generation tag uses the backup ID: ${tag.id}`);
          }
          tags.set(tag.id, tag);
        }
        return JSON.stringify({
          ...saved,
          // Revision zero is the generated catalog with default preferences.
          preferences: saved.revision === 0 ? imported.preferences : saved.preferences,
          revision: Math.max(saved.revision, imported.revision) + 1,
          tags: [...tags.values()],
        });
      },
    } satisfies ImageGenerationSavedFile,
    async read({ io }: { io: ImageGenerationIo }) {
      const catalog = await file.readDto({ io });
      return catalog && { id: toImageGenerationStoreId({ raw: catalog.id }), catalog: file.toSnapshot({ dto: catalog }) };
    },
    prepareWrite: file.prepareWrite,
    async readForExport({ io }: { io: ImageGenerationIo }) {
      const catalog = await file.readDto({ io });
      return catalog && { id: toImageGenerationStoreId({ raw: catalog.id }), catalog };
    },
    prepareInitial({ id, createdAt }: { id: ImageGenerationStoreId, createdAt: number }) {
      return file.prepareWrite({ value: { id, revision: 0, createdAt, tags: [], preferences: { generationMonitorPresentation: 'visual', experimentalNoticeDismissedAt: undefined, assistantLayout: 'floating', assistantVisibility: 'closed', translation: undefined } } });
    },
  };
}

export function imageGenerationDraft({ location, sessionId }: { location: FileLocation, sessionId: string }) {
  const file = workspaceRecord({
    location,
    schema: ExperimentalImageGenerationDraftDtoSchema,
    toDomain: imageGenerationDraftToDomain,
    toDto: ({ value }: { value: ImageGenerationSessionDraft }) => imageGenerationDraftToDto({ draft: value }),
    validate({ dto }) {
      if (dto.sessionId !== sessionId) {
        throw new Error('Image Generation draft belongs to another session.');
      }
    },
  });
  return {
    name: location.name,
    savedFile: {
      maxBytes: imageGenerationMetadataLimit,
      inspect({ text }) {
        const dto = file.interpret({ text });
        return { binaryIds: imageGenerationInputBinaryIds({ imageInputs: dto.request.imageInputs }) };
      },
    } satisfies ImageGenerationSavedFile,
    read: file.read,
    prepareWrite: file.prepareWrite,
    captureForExport({ io }: { io: ImageGenerationIo }) {
      return file.captureForExport({
        io,
        decodeForRecovery({ text }) {
          const dto = ExperimentalImageGenerationDraftDtoSchema.parse(JSON.parse(text));
          if (dto.sessionId !== sessionId) {
            throw new Error('The draft belongs to another session.');
          }
          return dto;
        },
      });
    },
  };
}

const compositionDto = Symbol('composition DTO');

export function captureImageGenerationCompositionWrite({ draft }: { draft: ImageCompositionDraft }) {
  return {
    sessionId: draft.sessionId,
    [compositionDto]: ExperimentalImageGenerationCompositionDtoSchema.parse(imageCompositionToDto({ draft })),
  };
}

export function imageGenerationCompositionDraft({ location, sessionId }: { location: FileLocation, sessionId: string }) {
  function decodeForRecovery({ text }: { text: string }) {
    const dto = ExperimentalImageGenerationCompositionDtoSchema.parse(JSON.parse(text));
    // A same-session checkpoint remains recoverable when no longer editable.
    if (dto.sessionId !== sessionId) {
      throw new Error('The composition belongs to another session.');
    }
    return dto;
  }
  const file = workspaceRecord({
    location,
    schema: ExperimentalImageGenerationCompositionDtoSchema,
    toDomain: imageCompositionToDomain,
    toDto: ({ value }: { value: ImageCompositionDraft }) => imageCompositionToDto({ draft: value }),
    validate: ({ dto }) => validateImageGenerationComposition({ dto, sessionId }),
  });
  return {
    name: location.name,
    savedFile: {
      maxBytes: imageGenerationMetadataLimit,
      inspect({ text }) {
        decodeForRecovery({ text });
        return {};
      },
    } satisfies ImageGenerationSavedFile,
    read: file.read,
    prepareWrite({ captured }: { captured: ReturnType<typeof captureImageGenerationCompositionWrite> }) {
      return file.prepareDto({ dto: captured[compositionDto] });
    },
    captureForExport({ io }: { io: ImageGenerationIo }) {
      return file.captureForExport({ io, decodeForRecovery });
    },
  };
}

function journalToDomain({ dto }: { dto: output<typeof ExperimentalImageGenerationActivityJournalDtoSchema> }) {
  return {
    sequence: dto.sequence,
    pending: dto.pending.map(entry => ({ ...entry, sessionId: toImageGenerationSessionId({ raw: entry.sessionId }), runId: toImageGenerationRunId({ raw: entry.runId }) })),
  };
}

export type ImageGenerationActivityJournal = ReturnType<typeof journalToDomain>;

function journalToDto({ journal }: { journal: ImageGenerationActivityJournal }) {
  return ExperimentalImageGenerationActivityJournalDtoSchema.parse({
    version: 1,
    sequence: journal.sequence,
    pending: journal.pending.map(entry => ({ ...entry, sessionId: idToRaw({ id: entry.sessionId }), runId: idToRaw({ id: entry.runId }) })),
  });
}

export function imageGenerationActivity({ location }: { location: FileLocation }) {
  const file = imageGenerationFile({
    location,
    maxBytes: imageGenerationMetadataLimit,
    decode({ text }) {
      const dto = ExperimentalImageGenerationActivityJournalDtoSchema.parse(JSON.parse(text));
      assertActivityJournal({ journal: dto });
      return dto;
    },
    encode: ({ dto }) => JSON.stringify(ExperimentalImageGenerationActivityJournalDtoSchema.parse(dto)),
  });
  return {
    name: location.name,
    savedFile: {
      maxBytes: imageGenerationMetadataLimit,
      inspect({ text }) {
        file.interpret({ text });
        return {};
      },
      appendText({ current, incoming }) {
        if (current === undefined) {
          return incoming;
        }
        const saved = file.interpret({ text: current });
        const imported = file.interpret({ text: incoming });
        const pending = new Map(saved.pending.map(entry => [JSON.stringify([entry.sessionId, entry.runId]), entry]));
        for (const entry of imported.pending) {
          const key = JSON.stringify([entry.sessionId, entry.runId]);
          const existing = pending.get(key);
          if (existing !== undefined && existing.order !== entry.order) {
            throw new Error('An imported image run conflicts with the saved activity journal.');
          }
          pending.set(key, entry);
        }
        const merged = {
          version: saved.version,
          sequence: Math.max(saved.sequence, imported.sequence),
          pending: [...pending.values()],
        };
        assertActivityJournal({ journal: merged });
        return JSON.stringify(merged);
      },
    } satisfies ImageGenerationSavedFile,
    async read({ io }: { io: ImageGenerationIo }): Promise<ImageGenerationActivityJournal | undefined> {
      const dto = await file.read({ io });
      if (dto === undefined) {
        return undefined;
      }
      return journalToDomain({ dto });
    },
    write({ io, journal }: { io: ImageGenerationIo, journal: ImageGenerationActivityJournal }) {
      const dto = journalToDto({ journal });
      assertActivityJournal({ journal: dto });
      return file.prepare({ dto }).write({ io });
    },
    initializeLegacy({ sessions, warningCount }: { sessions: readonly { activityOrder: number | undefined }[], warningCount: number }) {
      return journalToDomain({ dto: initializeLegacyActivityJournal({ sessions, warningCount }) });
    },
  };
}

export function imageGenerationBinaryDeletion({ parent, suffix }: { parent: readonly string[], suffix: string }) {
  function markerFile({ id }: { id: string }) {
    return imageGenerationFile({
      location: layoutEntry({ parent: [...parent, layoutShardName({ rawId: id })], name: id + suffix }),
      maxBytes: imageGenerationMetadataLimit,
      decode({ text }) {
        const marker = ExperimentalImageGenerationBinaryDeletionDtoSchema.parse(JSON.parse(text));
        if (marker.binaryObjectId !== id) {
          throw new Error('Image Generation binary deletion identity mismatch.');
        }
        return marker;
      },
      encode: ({ dto }) => JSON.stringify(ExperimentalImageGenerationBinaryDeletionDtoSchema.parse(dto)),
    });
  }
  return {
    savedFile({ path }: { path: readonly string[] }): ImageGenerationSavedFile | undefined {
      const [shard, name] = path;
      if (path.length !== 2 || !shard || !name?.endsWith(suffix)) {
        return undefined;
      }
      const id = parseImageGenerationRawId({ raw: name.slice(0, -suffix.length) });
      if (layoutShardName({ rawId: id }) !== shard) {
        throw new Error('Image Generation binary deletion is in the wrong shard.');
      }
      const file = markerFile({ id });
      return { maxBytes: file.file.maxBytes, inspect: ({ text }) => ({ deletedBinaryId: file.interpret({ text }).binaryObjectId }) };
    },
    forId({ id: raw }: { id: string }) {
      const id = parseImageGenerationRawId({ raw });
      const file = markerFile({ id });
      return {
        async isMarked({ io }: { io: ImageGenerationIo }) {
          return await file.read({ io }) !== undefined;
        },
        async mark({ io }: { io: ImageGenerationIo }) {
          const parentLocation = layoutEntry({ parent, name: layoutShardName({ rawId: id }) });
          const shard = (await io.open({ location: parentLocation, create: true }))!;
          if (await file.read({ io: shard }) === undefined) {
            await file.prepare({ dto: { binaryObjectId: id } }).write({ io: shard });
          }
        },
        async captureForExport({ io }: { io: ImageGenerationIo }) {
          return (await file.capture({ io }))?.blob;
        },
      };
    },
  };
}

export function imageGenerationExecutionForStorage({ execution }: { execution: ImageGenerationRunExecution }): ImageGenerationRunExecution {
  return ExperimentalImageGenerationRunExecutionDtoSchema.parse(execution);
}

export function imageGenerationTagsForStorage({ tags }: { tags: ImageGenerationTagReference[] }): ImageGenerationTagReference[] {
  return dtozod.array(ExperimentalImageGenerationTagReferenceDtoSchema)
    .parse(tags.map(tag => imageGenerationTagReferenceToDto({ tag })))
    .map(dto => imageGenerationTagReferenceToDomain({ dto }));
}

// Export internal state and logic used only for testing here. Do not reference these in production logic.
export const TEST_ONLY = {
};
