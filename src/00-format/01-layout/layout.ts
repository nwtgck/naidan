import * as layout from './layout-entries';
import { idToRaw, type BinaryObjectId, type OPFSTmpDirectoryId, type OPFSTmpOwnerScopeId, type VolumeId } from '@/01-models/ids';
import type { ExperimentalOpfsFormat } from './experimental.layout';
import type { OpfsStorageRecords } from './opfs-records';

function weshTerminalDirectory({ name, homeUser }: { name: string, homeUser: string }) {
  return layout.directory({
    parent: [],
    name,
    entries: ({ path }) => ({
      global: layout.directory({
        parent: path,
        name: 'global',
        entries: ({ path }) => ({
          home: layout.entry({ parent: [...path, 'home'], name: homeUser }),
          tmp: layout.entry({ parent: path, name: 'tmp' }),
        }),
      }),
    }),
  });
}

// Model workers import this tree to locate /models. Keep its static dependencies
// limited to path construction and lazy loading. The load methods bring in schemas and record operations.
export const opfsFormat = {
  storage: layout.directory({
    parent: [],
    name: 'naidan-storage',
    entries: ({ path }) => ({
      settings: layout.entry({ parent: path, name: 'settings.json' }),
      hierarchy: layout.entry({ parent: path, name: 'hierarchy.json' }),
      chatMetas: layout.entry({ parent: path, name: 'chat-metas' }),
      chatContents: layout.entry({ parent: path, name: 'chat-contents' }),
      chatGroups: layout.entry({ parent: path, name: 'chat-groups' }),
      binaryObjects: layout.directory({
        parent: path,
        name: 'binary-objects',
        entries: ({ path }) => ({
          shardName: ({ id }: { id: BinaryObjectId }) => layout.storageShardName({ rawId: idToRaw({ id }) }),
          indexName: 'index.json',
          files({ id }: { id: BinaryObjectId }) {
            const rawId = idToRaw({ id });
            const parent = [...path, layout.storageShardName({ rawId })];
            return {
              parentPath: parent,
              body: rawId + '.bin',
              // The body is readable only after this empty marker exists.
              complete: '.' + rawId + '.bin.complete',
            };
          },
        }),
      }),
      volumes: layout.directory({
        parent: path,
        name: 'volumes',
        entries: ({ path }) => ({
          indexName: 'index.json',
          root({ id }: { id: VolumeId }) {
            const rawId = idToRaw({ id });
            return layout.entry({ parent: [...path, layout.storageShardName({ rawId })], name: rawId });
          },
        }),
      }),
      experimental: layout.directory({
        parent: path,
        name: 'experimental',
        entries: ({ path }) => ({
          workflows: layout.directory({
            parent: path,
            name: 'workflows',
            entries: ({ path }) => ({
              documents: layout.entry({ parent: path, name: 'documents' }),
              runs: layout.entry({ parent: path, name: 'runs' }),
            }),
          }),
          imageGeneration: layout.directory({
            parent: path,
            name: 'image-generation',
            entries: ({ path }) => ({
              activity: layout.entry({ parent: path, name: 'session-activity.json' }),
              generations: layout.entry({ parent: path, name: 'generations' }),
            }),
          }),
          modelGraph: layout.entry({ parent: path, name: 'experimental-model-graph-registry.json' }),
          rpcConnections: layout.entry({ parent: path, name: 'naidan-rpc-connections.json' }),
          async load(): Promise<ExperimentalOpfsFormat> {
            return (await import('./experimental.layout')).experimentalOpfsFormat;
          },
        }),
      }),
      // V1 stores each attachment at uploaded-files/<attachmentId>/<originalName>.
      uploadedFiles: layout.entry({ parent: path, name: 'uploaded-files' }),
      // Retained for explicit deletion of the historical directory.
      volumeShards: layout.entry({ parent: path, name: 'volume-shards' }),
      migrationState: layout.entry({ parent: path, name: 'migration-state.json' }),
      async load(): Promise<OpfsStorageRecords> {
        return (await import('./opfs-records')).opfsStorageRecords;
      },
    }),
  }),
  chatWesh: weshTerminalDirectory({ name: 'naidan-chat-wesh', homeUser: 'user' }),
  debugWesh: weshTerminalDirectory({ name: 'naidan-debug-wesh', homeUser: 'debug' }),
  tmp: layout.directory({
    parent: [],
    name: 'naidan-tmp',
    entries: ({ path: tmpPath }) => {
      const workflowResultsDirectoryPrefix = 'workflow-results';
      return {
        owner({ id }: { id: OPFSTmpOwnerScopeId }) {
          return layout.entry({ parent: tmpPath, name: idToRaw({ id }) });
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
  models: layout.entry({ parent: [], name: 'models' }),
};

// Export internal state and logic used only for testing here. Do not reference these in production logic.
export const TEST_ONLY = {
};
