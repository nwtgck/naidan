import { layoutDirectory, layoutEntry, type LayoutEntry, layoutShardName } from './layout-entries';
import { opfsFormat } from './layout';
import { createAudioGenerationFormat } from '@/00-format/audio-generation';
import { assertImageGenerationSessionIdentity, imageGenerationInputBinaryIds, parseImageGenerationRawId, unavailableImageGenerationRunRecord, type ImageGenerationIo, type ImageGenerationSavedFile } from '@/00-format/image-generation-record';
import { imageGenerationOperationToDomain, imageGenerationOperationToDto, validateImageGenerationOperation } from '@/00-format/image-generation-operation';
import { imageGenerationAssetToIndexSummary, imageGenerationRunToIndexSummary } from '@/00-format/image-generation-index';
import { imageGenerationAnnotationsToDomain, imageGenerationAnnotationsToDto, imageGenerationAssetSummaryToDomain, imageGenerationAssetToDomain, imageGenerationAssetToDto, imageGenerationRunSummaryToDomain, imageGenerationRunToDomain, imageGenerationRunToDto, imageGenerationSessionToDomain, imageGenerationSessionToDto } from '@/00-format/mapper/image-generation';
import { imageGenerationActivity, imageGenerationBinaryDeletion, imageGenerationCatalog, imageGenerationCompositionDraft, imageGenerationDraft } from '@/00-format/image-generation-workspace';
import { imageGenerationHistory } from '@/00-format/image-generation-history';
import { imageWorkspaceTable } from '@/00-format/image-generation-table';
import { createWorkflowDocumentFormat, createWorkflowRunFormat } from '@/00-format/workflow-records';
import type { ImageGenerationRun, ImageGenerationSession } from '@/01-models/image-generation';
import type { ImageGenerationSessionId } from '@/01-models/ids';
import {
  ExperimentalImageGenerationAnnotationsIndexDtoSchema,
  ExperimentalImageGenerationAssetAnnotationsDtoSchema,
  ExperimentalImageGenerationAssetDtoSchema,
  ExperimentalImageGenerationAssetIndexDtoSchema,
  ExperimentalImageGenerationOperationDtoSchema,
  ExperimentalImageGenerationOperationIndexDtoSchema,
  ExperimentalImageGenerationRunDtoSchema,
  ExperimentalImageGenerationRunIndexDtoSchema,
  ExperimentalImageGenerationSessionDtoSchema,
  ExperimentalImageGenerationSessionIndexDtoSchema,
  type ExperimentalImageGenerationRunDto,
  type ExperimentalImageGenerationSessionDto,
} from '@/00-format/00-dto/experimental-image-generation.dto';

const imageWorkspaceFileNames = {
  recordSuffix: '.json',
  session: 'session.json',
  index: 'index.json',
  dirty: 'index.dirty',
};

type ImageGenerationDirectory = LayoutEntry<'image-generation'> & {
  activity: LayoutEntry<'session-activity.json'>,
  generations: LayoutEntry<'generations'>,
};

function bindExperimentalOpfsFormat({ directories, matchesResultsPath }: {
  directories: {
    audioGeneration: { narration: LayoutEntry<'narration'>, drama: LayoutEntry<'drama'> },
    workflows: { documents: LayoutEntry<'documents'>, runs: LayoutEntry<'runs'> },
    imageGeneration: ImageGenerationDirectory,
  },
  matchesResultsPath({ path }: { path: readonly string[] }): boolean,
}) {
  return {
    audioGeneration: createAudioGenerationFormat({ directories: directories.audioGeneration }),
    workflows: {
      documents: createWorkflowDocumentFormat({ directory: directories.workflows.documents }),
      runs: createWorkflowRunFormat({ directory: directories.workflows.runs, matchesResultsPath }),
    },
    imageGeneration: imageGenerationEntries({ directory: directories.imageGeneration }),
  };
}

function imageGenerationEntries({ directory }: { directory: ImageGenerationDirectory }) {
  const { name, path } = directory;
  function appendSession({ dto, remapChat }: {
    dto: ExperimentalImageGenerationSessionDto, remapChat({ id }: { id: string }): string | undefined,
  }): ExperimentalImageGenerationSessionDto {
    const id = dto.assistantChatId;
    return id === undefined ? dto : { ...dto, assistantChatId: remapChat({ id }) ?? id };
  }
  const sessions = imageWorkspaceTable({
    location: layoutEntry({ parent: path, name: 'sessions' }),
    names: imageWorkspaceFileNames,
    sessionDirectories: true,
    serializeBeforeOpening: true,
    schema: ExperimentalImageGenerationSessionDtoSchema,
    indexSchema: ExperimentalImageGenerationSessionIndexDtoSchema,
    recordId: ({ record }) => record.id,
    summaryId: ({ summary }) => summary.id,
    summarize: ({ record }) => ({ ...record }),
    toDomain: imageGenerationSessionToDomain,
    toDto: ({ value }) => imageGenerationSessionToDto({ session: value }),
    summaryToDomain: imageGenerationSessionToDomain,
    appendRecord: appendSession,
    appendSummary: appendSession,
    applyChanges({ dto, changes }: {
      dto: ExperimentalImageGenerationSessionDto,
      changes: Pick<ImageGenerationSession, 'revision' | 'updatedAt'> & (
        Pick<ImageGenerationSession, 'activityOrder'>
        | { state: 'deleting' }
        | { state: 'deleted', title: string, clearAssociations: boolean }
      ),
    }): ExperimentalImageGenerationSessionDto {
      const updated = { ...dto, revision: changes.revision, updatedAt: changes.updatedAt };
      if (!('state' in changes)) {
        return { ...updated, activityOrder: changes.activityOrder };
      }
      switch (changes.state) {
      case 'deleting':
        return { ...updated, state: 'deleting', assistantChatId: undefined, translation: undefined };
      case 'deleted':
        return {
          ...updated,
          state: 'deleted',
          title: changes.title,
          assistantChatId: changes.clearAssociations ? undefined : dto.assistantChatId,
          translation: changes.clearAssociations ? undefined : dto.translation,
        };
      default: {
        const exhaustive: never = changes;
        throw new Error(String(exhaustive));
      }
      }
    },
  });

  function sessionLocation({ rawId }: { rawId: string }) {
    const sessionId = parseImageGenerationRawId({ raw: rawId });
    return layoutEntry({ parent: [...sessions.path, layoutShardName({ rawId: sessionId })], name: sessionId });
  }

  const records = {
    name,
    path,
    catalog: imageGenerationCatalog({ location: layoutEntry({ parent: path, name: 'catalog.json' }) }),
    activity: imageGenerationActivity({ location: directory.activity }),
    generations: imageGenerationHistory({ parent: directory.generations.path, recordSuffix: '.json', indexName: 'index.json', deletionSuffix: '.deleted' }),
    deletedBinaries: layoutDirectory({
      parent: path,
      name: 'deleted-binaries',
      entries: ({ path }) => imageGenerationBinaryDeletion({ parent: path, suffix: '.json' }),
    }),
    sessions: {
      path: sessions.path,
      open: sessions.open,
      prepareWrite: sessions.prepareWrite,
      async readForExport({ id, io }: { id: ImageGenerationSessionId, io: ImageGenerationIo }) {
        const captured = await sessions.captureForExport({ id, io });
        if (captured === undefined) {
          return undefined;
        }
        const { dto } = captured;
        return { dto, state: imageGenerationSessionToDomain({ dto }).state };
      },
      location: sessionLocation,
      root({ rawId }: { rawId: string }) {
        const { name: sessionId, path } = sessionLocation({ rawId });
        const validate = ({ record }: { record: { sessionId: string } }) => assertImageGenerationSessionIdentity({ actual: record.sessionId, expected: sessionId });
        return {
          name: sessionId,
          path,
          draft: imageGenerationDraft({ location: layoutEntry({ parent: path, name: 'draft.json' }), sessionId }),
          compositionDraft: imageGenerationCompositionDraft({ location: layoutEntry({ parent: path, name: 'composition-draft.json' }), sessionId }),
          operations: imageWorkspaceTable({
            location: layoutEntry({ parent: path, name: 'operations' }),
            names: imageWorkspaceFileNames,
            schema: ExperimentalImageGenerationOperationDtoSchema,
            indexSchema: ExperimentalImageGenerationOperationIndexDtoSchema,
            recordId: ({ record }) => record.id,
            summaryId: ({ summary }) => summary.id,
            summarize: ({ record }) => ({ ...record, runIds: [...record.runIds] }),
            toDto: ({ value }) => imageGenerationOperationToDto({ operation: value }),
            toDomain: imageGenerationOperationToDomain,
            summaryToDomain: imageGenerationOperationToDomain,
            validate: ({ record }) => validateImageGenerationOperation({ record, sessionId }),
          }),
          runs: imageWorkspaceTable({
            location: layoutEntry({ parent: path, name: 'runs' }),
            names: imageWorkspaceFileNames,
            schema: ExperimentalImageGenerationRunDtoSchema,
            indexSchema: ExperimentalImageGenerationRunIndexDtoSchema,
            recordId: ({ record }) => record.id,
            summaryId: ({ summary }) => summary.id,
            summarize: imageGenerationRunToIndexSummary,
            toDomain: ({ dto }) => imageGenerationRunToDomain({ dto, validateRuntime: false }),
            toDomainForEditing: imageGenerationRunToDomain,
            toDto: ({ value }) => imageGenerationRunToDto({ run: value }),
            summaryToDomain: imageGenerationRunSummaryToDomain,
            applyChanges({ dto, changes }: {
              dto: ExperimentalImageGenerationRunDto,
              changes: Pick<ImageGenerationRun, 'revision' | 'execution'>,
            }) {
              return { ...dto, revision: changes.revision, execution: changes.execution };
            },
            validate,
            unavailableRecord: ({ raw }) => unavailableImageGenerationRunRecord({ raw, sessionId }),
          }),
          assets: imageWorkspaceTable({
            location: layoutEntry({ parent: path, name: 'assets' }),
            names: imageWorkspaceFileNames,
            schema: ExperimentalImageGenerationAssetDtoSchema,
            indexSchema: ExperimentalImageGenerationAssetIndexDtoSchema,
            recordId: ({ record }) => record.id,
            summaryId: ({ summary }) => summary.id,
            summarize: imageGenerationAssetToIndexSummary,
            toDomain: imageGenerationAssetToDomain,
            toDto: ({ value }) => imageGenerationAssetToDto({ asset: value }),
            summaryToDomain: imageGenerationAssetSummaryToDomain,
            validate,
          }),
          annotations: imageWorkspaceTable({
            location: layoutEntry({ parent: path, name: 'annotations' }),
            names: imageWorkspaceFileNames,
            schema: ExperimentalImageGenerationAssetAnnotationsDtoSchema,
            indexSchema: ExperimentalImageGenerationAnnotationsIndexDtoSchema,
            recordId: ({ record }) => record.assetId,
            summaryId: ({ summary }) => summary.assetId,
            summarize: ({ record }) => ({ ...record }),
            toDomain: imageGenerationAnnotationsToDomain,
            toDto: ({ value }) => imageGenerationAnnotationsToDto({ annotations: value }),
            summaryToDomain: imageGenerationAnnotationsToDomain,
            validate,
          }),
          async removableChildren({ io }: { io: ImageGenerationIo }) {
            const removals = [];
            for await (const { name } of io.entries()) {
              if (name !== imageWorkspaceFileNames.session) {
                removals.push(layoutEntry({ parent: path, name }));
              }
            }
            return removals;
          },
        };
      },
    },
    savedFile({ path }: { path: readonly string[] }): ImageGenerationSavedFile | undefined {
      const [first, ...rest] = path;
      if (first === undefined) {
        return undefined;
      }
      if (rest.length === 0) {
        if (first === records.catalog.name) {
          return records.catalog.savedFile;
        }
        if (first === records.activity.name) {
          return records.activity.savedFile;
        }
        return undefined;
      }
      if (first === directory.generations.name) {
        return records.generations.savedFile({ path: rest });
      }
      if (first === records.deletedBinaries.name) {
        return records.deletedBinaries.savedFile({ path: rest });
      }
      if (first !== sessions.name) {
        return undefined;
      }

      const [shard, rawId, childName, ...childPath] = rest;
      if (rawId === undefined || childName === undefined) {
        return sessions.savedFile({ path: rest });
      }
      const session = records.sessions.root({ rawId });
      if (session.path.at(-2) !== shard) {
        throw new Error('Image Generation session is in the wrong shard.');
      }
      if (childPath.length === 0) {
        if (childName === session.draft.name) {
          return session.draft.savedFile;
        }
        if (childName === session.compositionDraft.name) {
          return session.compositionDraft.savedFile;
        }
        return sessions.savedFile({ path: rest });
      }
      if (childName === session.operations.name) {
        return session.operations.savedFile({ path: childPath });
      }
      if (childName === session.runs.name) {
        return session.runs.savedFile({ path: childPath, references: ({ dto }) => imageGenerationInputBinaryIds({ imageInputs: dto.request.imageInputs }) });
      }
      if (childName === session.assets.name) {
        return session.assets.savedFile({ path: childPath, references: ({ dto }) => [dto.result.binaryObjectId, ...dto.previews.map(image => image.binaryObjectId)] });
      }
      if (childName === session.annotations.name) {
        return session.annotations.savedFile({ path: childPath });
      }
      return undefined;
    },
  };
  return records;
}

export type ExperimentalOpfsFormat = ReturnType<typeof bindExperimentalOpfsFormat>;
export const experimentalOpfsFormat: ExperimentalOpfsFormat = bindExperimentalOpfsFormat({
  directories: opfsFormat.storage.experimental,
  matchesResultsPath: opfsFormat.tmp.workflowResults.matchesPath,
});

// Export internal state and logic used only for testing here. Do not reference these in production logic.
export const TEST_ONLY = {
};
