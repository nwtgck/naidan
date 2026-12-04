type SyncAccess = {
  getSize(): number,
  // eslint-disable-next-line local-rules-named-args/require-named-args -- Native FileSystemSyncAccessHandle.read contract.
  read(bytes: Uint8Array<ArrayBuffer>, options: { at: number }): number,
  // eslint-disable-next-line local-rules-named-args/require-named-args -- Native FileSystemSyncAccessHandle.write contract.
  write(bytes: Uint8Array<ArrayBuffer>, options: { at: number }): number,
  // eslint-disable-next-line local-rules-named-args/require-named-args -- Native FileSystemSyncAccessHandle.truncate contract.
  truncate(size: number): void,
  flush(): void,
  close(): void,
};

async function openSyncAccess({ handle }: { handle: FileSystemFileHandle }): Promise<SyncAccess> {
  const native = handle as FileSystemFileHandle & { createSyncAccessHandle?: () => Promise<SyncAccess> };
  if (!native.createSyncAccessHandle) {
    throw new Error('Random-access download storage is unavailable');
  }
  return native.createSyncAccessHandle();
}

export type HostWriteFailure = { cause: unknown };

export type ModelDownloadAccess = {
  checkpointMode: 'periodic' | 'on-close',
  getSize(): number,
  read({ bytes, at }: { bytes: Uint8Array<ArrayBuffer>, at: number }): Promise<number>,
  write({ bytes, at }: { bytes: Uint8Array<ArrayBuffer>, at: number }): Promise<number>,
  truncate({ size }: { size: number }): Promise<void>,
  flush(): Promise<void>,
  close(): Promise<void>,
  abort(): Promise<void>,
  hostWriteFailure?: ({ error }: { error: unknown }) => HostWriteFailure | undefined,
};

export async function openModelDownloadAccess({ handle, kind, offset }: {
  handle: FileSystemFileHandle, kind: 'opfs' | 'host', offset: number,
}): Promise<ModelDownloadAccess> {
  switch (kind) {
  case 'opfs': {
    const access = await openSyncAccess({ handle });
    if (!('read' in access) || typeof access.read !== 'function') {
      access.close();
      throw new Error('Random-access model verification is unavailable');
    }
    const read = access.read.bind(access);
    return {
      checkpointMode: 'periodic',
      getSize: () => access.getSize(),
      async read({ bytes, at }) {
        return read(bytes, { at });
      },
      async write({ bytes, at }) {
        return access.write(bytes, { at });
      },
      async truncate({ size }) {
        access.truncate(size);
      },
      async flush() {
        access.flush();
      },
      async close() {
        access.close();
      },
      async abort() {
        access.close();
      },
    };
  }
  case 'host': {
    const snapshot = await handle.getFile();
    let writer: FileSystemWritableFileStream | undefined;
    let closed = false;
    let failure: HostWriteFailure | undefined;
    async function discard({ cause }: { cause: unknown }): Promise<never> {
      const active = writer;
      writer = undefined;
      // Keep the original rejection for every subsequent flush or close.
      failure = { cause };
      await active?.abort().catch(() => undefined);
      throw cause;
    }
    async function writeToFile({ operation }: { operation: ({ active }: { active: FileSystemWritableFileStream }) => Promise<void> }): Promise<void> {
      if (failure) {
        throw failure.cause;
      }
      if (closed) {
        throw new Error('Model writer is closed');
      }
      try {
        writer ??= await handle.createWritable({ keepExistingData: offset > 0 });
        await operation({ active: writer });
      } catch (cause) {
        await discard({ cause });
      }
    }
    async function close(): Promise<void> {
      if (failure) {
        throw failure.cause;
      }
      if (writer) {
        try {
          await writer.close();
          writer = undefined;
        } catch (cause) {
          await discard({ cause });
        }
      }
      closed = true;
    }
    return {
      checkpointMode: 'on-close',
      hostWriteFailure: ({ error }) => failure && Object.is(failure.cause, error) ? failure : undefined,
      getSize: () => snapshot.size,
      async read({ bytes, at }) {
        const source = new Uint8Array(await snapshot.slice(at, at + bytes.length).arrayBuffer());
        bytes.set(source);
        return source.length;
      },
      async write({ bytes, at }) {
        await writeToFile({ operation: ({ active }) => active.write({ type: 'write', position: at, data: bytes }) });
        return bytes.length;
      },
      async truncate({ size }) {
        await writeToFile({ operation: ({ active }) => active.truncate(size) });
      },
      // Host filesystem writes become visible only on close. Reopening keepExistingData
      // can copy the full prefix, so do not create periodic host checkpoints.
      // Graceful pause commits progress; a hard crash can lose this session's suffix.
      flush: close,
      close,
      async abort() {
        closed = true;
        const active = writer;
        writer = undefined;
        await active?.abort();
      },
    };
  }
  default: {
    const exhaustive: never = kind;
    throw new Error(String(exhaustive));
  }
  }
}

export const TEST_ONLY = {
};
