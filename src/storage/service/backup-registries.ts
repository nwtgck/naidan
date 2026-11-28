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
}> {
  const { modelGraph, rpcConnections, ...unhandled } = files;
  unhandled satisfies Record<PropertyKey, never>;

  const graph = modelGraph === undefined ? undefined : modelGraphRegistryFormat.parseForTransfer({
    value: readRegistryJson({ text: await modelGraph.readText({ maxBytes: maxRegistryBytes }) }),
  });
  const rpc = rpcConnections === undefined ? undefined : naidanRpcRegistryFormat.parseForTransfer({
    value: readRegistryJson({ text: await rpcConnections.readText({ maxBytes: maxRegistryBytes }) }),
  });

  return {
    async restore({ provider }) {
      if (graph !== undefined) {
        await provider.writeModelGraphRegistryForTransfer({ registry: graph });
      }
      if (rpc !== undefined) {
        await provider.writeNaidanRpcRegistryForTransfer({ registry: rpc });
      }
    },
  };
}

export const TEST_ONLY = {
};
