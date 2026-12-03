import type { Core } from './core';
import type { LlamaCharBuffer } from './native-handles';

/** Byte storage for a C API that reads or writes characters. */
export function allocNativeCharBuffer({ core, bytes }: { core: Pick<Core, 'alloc'>, bytes: number }): LlamaCharBuffer {
  const address: bigint = core.alloc({ bytes });
  return address as LlamaCharBuffer;
}

/** Reserve character storage for paths that can recover from allocation failure. */
export function tryAllocNativeCharBuffer({ core, bytes }: { core: Pick<Core, 'tryAlloc'>, bytes: number }): LlamaCharBuffer | undefined {
  return core.tryAlloc({ bytes }) as LlamaCharBuffer | undefined;
}

/** Derive an address within an existing character buffer; release the original allocation. */
export function offsetNativeCharBuffer({ pointer, byteOffset }: { pointer: LlamaCharBuffer, byteOffset: number }): LlamaCharBuffer {
  return (pointer + BigInt(byteOffset)) as LlamaCharBuffer;
}

/** Copy already encoded, JavaScript-owned text into a native C string. The
 * caller owns the returned pointer. Do not retain a native heap view here:
 * allocating the destination can grow WebAssembly memory. */
export function copyNativeUtf8({ core, data }: {
  core: Pick<Core, 'alloc' | 'bytes' | 'free'>, data: Uint8Array,
}): LlamaCharBuffer {
  const pointer = allocNativeCharBuffer({ core, bytes: data.byteLength + 1 });
  try {
    const span = core.bytes({ pointer, length: data.byteLength + 1 });
    span.set(data);
    span[data.byteLength] = 0;
    return pointer;
  } catch (error) {
    // Ownership transfers only after the complete string and terminator exist.
    core.free({ pointer });
    throw error;
  }
}

export const TEST_ONLY = {
};
