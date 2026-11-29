import { modelGraphRegistryFormat } from '@/00-format/model-graph-registry';
import { naidanRpcRegistryFormat } from '@/00-format/naidan-rpc-registry';
import type { BackupContents } from './backup-types';
import type { IStorageProvider } from './interface';
import type { MigrationChunkDto } from './migration-chunk';

// These two registries are stored as single JSON documents by both providers.
const maxRegistryBytes = 32 * 1024 * 1024;

function registryBackupText({ registry }: { registry: unknown }): string {
  const text = JSON.stringify(registry);
  if (new TextEncoder().encode(text).byteLength > maxRegistryBytes) {
    throw new Error('Registry exceeds the backup size limit');
  }
  return text;
}

function readRegistryJson({ text }: { text: string }): unknown {
  try {
    return JSON.parse(text);
  } catch {
    throw new Error('A backup registry contains malformed JSON');
  }
}

function appendRegistrations<T extends { id: string }>({ current, incoming }: { current: readonly T[], incoming: readonly T[] }): T[] {
  const registrations = new Map(current.map(record => [record.id, record]));
  for (const record of incoming) {
    const existing = registrations.get(record.id);
    if (existing === undefined) {
      registrations.set(record.id, record);
    } else if (JSON.stringify(existing) !== JSON.stringify(record)) {
      throw new Error(`A different saved registration uses the backup ID: ${record.id}`);
    }
  }
  return [...registrations.values()];
}

export async function* captureBackupRegistries({ provider }: { provider: IStorageProvider }): AsyncGenerator<Extract<MigrationChunkDto, { type: 'backup_registry' }>> {
  try {
    const modelGraph = await provider.readModelGraphRegistryForTransfer();
    if (modelGraph !== undefined) {
      yield { type: 'backup_registry', section: 'modelGraph', text: registryBackupText({ registry: modelGraph }) };
    }
    const rpcConnections = await provider.readNaidanRpcRegistryForTransfer();
    if (rpcConnections !== undefined) {
      yield { type: 'backup_registry', section: 'rpcConnections', text: registryBackupText({ registry: rpcConnections }) };
    }
  } catch (error) {
    // Syntax errors from JSON.parse can contain fragments of transport headers.
    if (error instanceof SyntaxError) {
      throw new Error('A saved registry contains malformed JSON');
    }
    throw error;
  }
}

export async function prepareBackupRegistries({ files }: { files: BackupContents['files'] }): Promise<{
  restore({ provider }: { provider: IStorageProvider }): Promise<void>,
  planAppend({ provider }: { provider: IStorageProvider }): Promise<() => Promise<void>>,
}> {
  const { modelGraph, rpcConnections, ...unhandled } = files;
  unhandled satisfies Record<PropertyKey, never>;

  const graph = modelGraph === undefined ? undefined : modelGraphRegistryFormat.parseForTransfer({
    value: readRegistryJson({ text: await modelGraph.readText({ maxBytes: maxRegistryBytes }) }),
  });
  const rpc = rpcConnections === undefined ? undefined : naidanRpcRegistryFormat.parseForTransfer({
    value: readRegistryJson({ text: await rpcConnections.readText({ maxBytes: maxRegistryBytes }) }),
  });

  // Verify the same invariants as the application reader before either mode
  // changes the destination. Keep the original transfer DTOs for writing.
  await modelGraphRegistryFormat.read({ readForTransfer: async () => graph });
  await naidanRpcRegistryFormat.read({ readForTransfer: async () => rpc });

  return {
    async restore({ provider }) {
      if (graph !== undefined) {
        await provider.writeModelGraphRegistryForTransfer({ registry: graph });
      }
      if (rpc !== undefined) {
        await provider.writeNaidanRpcRegistryForTransfer({ registry: rpc });
      }
    },
    async planAppend({ provider }) {
      let mergedGraph = graph;
      let mergedRpc = rpc;
      if (graph !== undefined) {
        const current = await provider.readModelGraphRegistryForTransfer();
        if (current !== undefined) {
          const registrations = appendRegistrations({ current: current.registrations, incoming: graph.registrations });
          mergedGraph = registrations.length === current.registrations.length
            ? undefined
            : { version: current.version, id: current.id, revision: current.revision + 1, registrations };
          await modelGraphRegistryFormat.read({ readForTransfer: async () => mergedGraph });
        }
      }
      if (rpc !== undefined) {
        const current = await provider.readNaidanRpcRegistryForTransfer();
        if (current !== undefined) {
          const registrations = appendRegistrations({ current: current.registrations, incoming: rpc.registrations });
          mergedRpc = registrations.length === current.registrations.length
            ? undefined
            : { version: current.version, id: current.id, registrations };
          await naidanRpcRegistryFormat.read({ readForTransfer: async () => mergedRpc });
        }
      }
      return async () => {
        if (mergedGraph !== undefined) {
          await provider.writeModelGraphRegistryForTransfer({ registry: mergedGraph });
        }
        if (mergedRpc !== undefined) {
          await provider.writeNaidanRpcRegistryForTransfer({ registry: mergedRpc });
        }
      };
    },
  };
}

export const TEST_ONLY = {
};
