import type { AllocatedPtr, CPointer, CSdImageGenerationResultT, NullablePtr } from 'stable-diffusion-cpp-browser-core/stable-diffusion-cpp/api/functions';
import type { Core } from './core-types';

/** Convert the public bigint pointer convention to a direct C export's width. */
export function nativePointer({ pointer, pointerBytes }: { pointer: number | bigint, pointerBytes: number }): number | bigint {
  if (pointerBytes !== 4 && pointerBytes !== 8) {
    throw new RangeError('Unsupported native pointer width');
  }
  if (typeof pointer === 'number' && !Number.isSafeInteger(pointer)) {
    throw new RangeError('Native pointer must be an exact integer');
  }
  const value = BigInt(pointer);
  if (value < 0n || value >= 1n << BigInt(pointerBytes * 8)) {
    throw new RangeError('Native pointer overflow');
  }
  return pointerBytes === 4 ? Number(value) : value;
}

/** Recover an unsigned address from the signed integer delivered to a raw Wasm callback. */
export function fromCallbackPointer({ pointer, pointerBytes }: { pointer: number | bigint, pointerBytes: number }): bigint {
  if (pointerBytes === 4 && typeof pointer === 'number' && Number.isInteger(pointer) && pointer >= -0x80000000 && pointer < 0) {
    return BigInt(pointer >>> 0);
  }
  if (pointerBytes === 8 && typeof pointer === 'bigint' && pointer >= -(1n << 63n) && pointer < 0n) {
    return BigInt.asUintN(64, pointer);
  }
  return BigInt(nativePointer({ pointer, pointerBytes }));
}

type ImageResultSlot = AllocatedPtr<CPointer<CSdImageGenerationResultT>>;

export function allocImageResultSlot({ core }: { core: Pick<Core, 'alloc' | 'pointerBytes'> }): ImageResultSlot {
  const address: bigint = core.alloc(core.pointerBytes);
  // generate_image writes a nullable sd_image_generation_result_t* into this slot.
  return address as ImageResultSlot;
}

export function readImageResultSlot({ core, slot }: { core: Pick<Core, 'bytes' | 'pointerBytes'>, slot: ImageResultSlot }): NullablePtr<CSdImageGenerationResultT> {
  const bytes = core.bytes(slot, core.pointerBytes);
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  const address = core.pointerBytes === 8 ? view.getBigUint64(0, true) : BigInt(view.getUint32(0, true));
  return address as NullablePtr<CSdImageGenerationResultT>;
}

export const TEST_ONLY = {
};
