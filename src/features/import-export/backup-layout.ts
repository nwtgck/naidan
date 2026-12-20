import type { indexedDbFormat } from '@/00-format/01-layout/indexed-db.layout';
import type { opfsFormat } from '@/00-format/01-layout/layout';
import type { localStorageFormat } from '@/00-format/01-layout/local-storage.layout';
import type { BackupSection } from '@/storage/service/backup-types';

type BackupDisposition = BackupSection | 'core' | 'excluded' | 'retired' | 'legacy' | 'reconnect';
type BackupCoverage = BackupDisposition | { readonly [key: string]: BackupCoverage };
type LayoutKeys<T> = Exclude<keyof T, 'name' | 'path' | 'load' | 'prefix' | 'ownsKey'>;
type ExperimentalOpfs = Awaited<ReturnType<typeof opfsFormat.storage.experimental.load>>;
type ImageSession = ReturnType<ExperimentalOpfs['imageGeneration']['sessions']['root']>;

// A new saved location needs an explicit decision about how it participates in a backup.
export const backupLayout = {
  opfs: {
    storage: {
      settings: 'core',
      hierarchy: 'core',
      chatMetas: 'core',
      chatContents: 'core',
      chatGroups: 'core',
      binaryObjects: 'core',
      volumes: 'volumes',
      experimental: {
        workflows: {
          documents: 'workflowDocuments',
          runs: 'workflowRuns',
        } satisfies Record<LayoutKeys<typeof opfsFormat.storage.experimental.workflows>, BackupDisposition>,
        // Replacement preserves these local workspaces until the archive has
        // a section for their indexes and generated audio.
        audioGeneration: {
          narration: 'excluded',
          drama: 'excluded',
        } satisfies Record<LayoutKeys<typeof opfsFormat.storage.experimental.audioGeneration>, BackupDisposition>,
        imageGeneration: {
          activity: 'imageGeneration',
          generations: 'imageGeneration',
          catalog: 'imageGeneration',
          deletedBinaries: 'imageGeneration',
          sessions: {
            draft: 'imageGeneration',
            compositionDraft: 'imageGeneration',
            operations: 'imageGeneration',
            runs: 'imageGeneration',
            assets: 'imageGeneration',
            annotations: 'imageGeneration',
          } satisfies Record<Exclude<LayoutKeys<ImageSession>, 'removableChildren'>, BackupDisposition>,
        } satisfies Record<LayoutKeys<typeof opfsFormat.storage.experimental.imageGeneration> | Exclude<LayoutKeys<ExperimentalOpfs['imageGeneration']>, 'savedFile'>, BackupCoverage>,
        modelGraph: 'modelGraph',
        rpcConnections: 'rpcConnections',
      } satisfies Record<LayoutKeys<typeof opfsFormat.storage.experimental>, BackupCoverage>,
      uploadedFiles: 'legacy',
      volumeShards: 'retired',
      migrationState: 'excluded',
    } satisfies Record<LayoutKeys<typeof opfsFormat.storage>, BackupCoverage>,
    chatWesh: 'retired',
    debugWesh: 'excluded',
    tmp: 'excluded',
    models: 'excluded',
  } satisfies Record<keyof typeof opfsFormat, BackupCoverage>,
  localStorage: {
    provider: {
      settings: 'core',
      hierarchy: 'core',
      chatMetas: 'core',
      chatContents: 'core',
      chatGroups: 'core',
      chats: 'core',
      modelGraph: 'modelGraph',
      rpcConnections: 'rpcConnections',
    } satisfies Record<LayoutKeys<typeof localStorageFormat.provider>, BackupDisposition>,
    legacyFeatureFlags: 'legacy',
    themeMode: 'excluded',
    // Restore keeps the destination provider, including its bootstrap choice.
    storageType: 'excluded',
    pendingTmpCleanups: 'excluded',
  } satisfies Record<LayoutKeys<typeof localStorageFormat>, BackupCoverage>,
  indexedDb: {
    hostVolumes: 'reconnect',
    hostModelDirectories: 'reconnect',
    rpcIdentity: 'reconnect',
  } satisfies Record<keyof typeof indexedDbFormat, BackupDisposition>,
};

// Export internal state and logic used only for testing here. Do not reference these in production logic.
export const TEST_ONLY = {
};
