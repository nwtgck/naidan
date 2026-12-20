import { layoutDirectory, layoutEntry, layoutShardName } from './layout-entries';
import { idToRaw, type BinaryObjectId, type OPFSTmpDirectoryId, type OPFSTmpOwnerScopeId, type VolumeId } from '@/01-models/ids';
import type { ExperimentalOpfsFormat } from './experimental.layout';
import type { OpfsStorageRecords } from './opfs-records';

function weshTerminalDirectory({ name, homeUser }: { name: string, homeUser: string }) {
  return layoutDirectory({
    parent: [],
    name,
    entries: ({ path }) => ({
      global: layoutDirectory({
        parent: path,
        name: 'global',
        entries: ({ path }) => ({
          home: layoutEntry({ parent: [...path, 'home'], name: homeUser }),
          tmp: layoutEntry({ parent: path, name: 'tmp' }),
        }),
      }),
    }),
  });
}

// Model workers import this tree to locate /models. Keep its static dependencies
// limited to path construction and lazy loading. The load methods bring in schemas and record operations.
export const opfsFormat = {
  storage: layoutDirectory({
    parent: [],
    name: 'naidan-storage',
    entries: ({ path }) => ({
      settings: layoutEntry({ parent: path, name: 'settings.json' }),
      hierarchy: layoutEntry({ parent: path, name: 'hierarchy.json' }),
      chatMetas: layoutEntry({ parent: path, name: 'chat-metas' }),
      chatContents: layoutEntry({ parent: path, name: 'chat-contents' }),
      chatGroups: layoutEntry({ parent: path, name: 'chat-groups' }),
      binaryObjects: layoutDirectory({
        parent: path,
        name: 'binary-objects',
        entries: ({ path }) => ({
          shardName: ({ id }: { id: BinaryObjectId }) => layoutShardName({ rawId: idToRaw({ id }) }),
          indexName: 'index.json',
          files({ id }: { id: BinaryObjectId }) {
            const rawId = idToRaw({ id });
            const parent = [...path, layoutShardName({ rawId })];
            return {
              parentPath: parent,
              body: rawId + '.bin',
              // The body is readable only after this empty marker exists.
              complete: '.' + rawId + '.bin.complete',
            };
          },
        }),
      }),
      volumes: layoutDirectory({
        parent: path,
        name: 'volumes',
        entries: ({ path }) => ({
          indexName: 'index.json',
          root({ id }: { id: VolumeId }) {
            const rawId = idToRaw({ id });
            return layoutEntry({ parent: [...path, layoutShardName({ rawId })], name: rawId });
          },
        }),
      }),
      experimental: layoutDirectory({
        parent: path,
        name: 'experimental',
        entries: ({ path }) => ({
          workflows: layoutDirectory({
            parent: path,
            name: 'workflows',
            entries: ({ path }) => ({
              documents: layoutEntry({ parent: path, name: 'documents' }),
              runs: layoutEntry({ parent: path, name: 'runs' }),
            }),
          }),
          audioGeneration: layoutDirectory({
            parent: path,
            name: 'audio-generation',
            entries: ({ path }) => ({
              narration: layoutEntry({ parent: path, name: 'narration' }),
              drama: layoutEntry({ parent: path, name: 'drama' }),
            }),
          }),
          imageGeneration: layoutDirectory({
            parent: path,
            name: 'image-generation',
            entries: ({ path }) => ({
              activity: layoutEntry({ parent: path, name: 'session-activity.json' }),
              generations: layoutEntry({ parent: path, name: 'generations' }),
            }),
          }),
          modelGraph: layoutEntry({ parent: path, name: 'experimental-model-graph-registry.json' }),
          rpcConnections: layoutEntry({ parent: path, name: 'naidan-rpc-connections.json' }),
          async load(): Promise<ExperimentalOpfsFormat> {
            return (await import('./experimental.layout')).experimentalOpfsFormat;
          },
        }),
      }),
      // V1 stores each attachment at uploaded-files/<attachmentId>/<originalName>.
      uploadedFiles: layoutEntry({ parent: path, name: 'uploaded-files' }),
      // Retained for explicit deletion of the historical directory.
      volumeShards: layoutEntry({ parent: path, name: 'volume-shards' }),
      migrationState: layoutEntry({ parent: path, name: 'migration-state.json' }),
      async load(): Promise<OpfsStorageRecords> {
        return (await import('./opfs-records')).opfsStorageRecords;
      },
    }),
  }),
  chatWesh: { retiredRootName: 'naidan-chat-wesh' },
  debugWesh: weshTerminalDirectory({ name: 'naidan-debug-wesh', homeUser: 'debug' }),
  tmp: layoutDirectory({
    parent: [],
    name: 'naidan-tmp',
    entries: ({ path: tmpPath }) => {
      const workflowResultsDirectoryPrefix = 'workflow-results';
      return {
        owner({ id }: { id: OPFSTmpOwnerScopeId }) {
          return layoutEntry({ parent: tmpPath, name: idToRaw({ id }) });
        },
        directoryName: ({ prefix, id }: { prefix: string, id: OPFSTmpDirectoryId }) => prefix + '-' + idToRaw({ id }),
        workflowResults: {
          createDirectory({ createTmpDirectory }: {
            createTmpDirectory({ prefix }: { prefix: string }): Promise<FileSystemDirectoryHandle>,
          }): Promise<FileSystemDirectoryHandle> {
            return createTmpDirectory({ prefix: workflowResultsDirectoryPrefix });
          },
          matchesPath({ path }: { path: readonly string[] }): boolean {
            return path.length === tmpPath.length + 2
              && tmpPath.every((segment, index) => path[index] === segment)
              && path[tmpPath.length + 1]?.startsWith(workflowResultsDirectoryPrefix + '-') === true
              && path.every(segment => segment && segment !== '.' && segment !== '..' && !segment.includes('/') && !segment.includes('\\'));
          },
        },
      };
    },
  }),
  models: layoutDirectory({
    parent: [],
    name: 'models',
    entries: ({ path }) => ({
      user: layoutEntry({ parent: path, name: 'user' }),
      // Retain the old Transformers.js location. New imports use the user directory.
      legacyLocal: layoutEntry({ parent: path, name: 'local' }),
      huggingFace: layoutDirectory({
        parent: path,
        name: 'huggingface.co',
        entries: ({ path }) => ({
          repository({ id }: { id: string }) {
            const repositoryPath = [...path, ...id.split('/')];
            return {
              path: repositoryPath,
              revisions: layoutEntry({ parent: repositoryPath, name: 'resolve' }),
            };
          },
        }),
      }),
    }),
  }),
};

// Export internal state and logic used only for testing here. Do not reference these in production logic.
export const TEST_ONLY = {
};
