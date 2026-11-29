import type { FileLocation, ReadFileText, WriteFileText } from '@/00-format/file-record';
import { modelGraphRegistryFormat } from '@/00-format/model-graph-registry';
import { naidanRpcRegistryFormat } from '@/00-format/naidan-rpc-registry';

function registryFile<D>({ file, parse }: {
  file: FileLocation, parse({ value }: { value: unknown }): D,
}) {
  return {
    async readForTransfer({ readText }: { readText: ReadFileText }): Promise<D | undefined> {
      const text = await readText({ file });
      return text === undefined ? undefined : parse({ value: JSON.parse(text) });
    },
    async writeForTransfer({ registry, writeText, removeFile }: {
      registry: D | undefined, writeText: WriteFileText, removeFile({ file }: { file: FileLocation }): Promise<void>,
    }): Promise<void> {
      if (registry === undefined) {
        await removeFile({ file });
        return;
      }
      await writeText({ file, text: JSON.stringify(parse({ value: registry })) });
    },
  };
}

function registryKey<D>({ key, parse }: {
  key: string, parse({ value }: { value: unknown }): D,
}) {
  return {
    readForTransfer({ storage }: { storage: Pick<Storage, 'getItem'> }): D | undefined {
      const text = storage.getItem(key);
      return text === null ? undefined : parse({ value: JSON.parse(text) });
    },
    writeForTransfer({ registry, storage }: {
      registry: D | undefined, storage: Pick<Storage, 'setItem' | 'removeItem'>,
    }): void {
      if (registry === undefined) {
        storage.removeItem(key);
        return;
      }
      storage.setItem(key, JSON.stringify(parse({ value: registry })));
    },
  };
}

export function opfsRegistryFiles({ modelGraph, rpcConnections }: { modelGraph: FileLocation, rpcConnections: FileLocation }) {
  return {
    modelGraph: registryFile({ file: modelGraph, parse: modelGraphRegistryFormat.parseForTransfer }),
    rpcConnections: registryFile({ file: rpcConnections, parse: naidanRpcRegistryFormat.parseForTransfer }),
  };
}

export function localModelGraphRegistryKey({ key }: { key: string }) {
  return registryKey({ key, parse: modelGraphRegistryFormat.parseForTransfer });
}

export function localRpcRegistryKey({ key }: { key: string }) {
  return registryKey({ key, parse: naidanRpcRegistryFormat.parseForTransfer });
}

// Export internal state and logic used only for testing here. Do not reference these in production logic.
export const TEST_ONLY = {
};
