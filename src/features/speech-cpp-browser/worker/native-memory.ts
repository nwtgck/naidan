import { fromNativePointer } from 'speech-cpp-browser-core/speech-cpp/host/abi';
import type { Core } from 'speech-cpp-browser-core/speech-cpp/host';

type Api = Core['api'];
export type SpeechAllocation = ReturnType<Core['alloc']>;
export type SpeechModelHandle = Parameters<Api['speech_model_free']>[0];
export type SpeechRequestHandle = Parameters<Api['speech_request_free']>[0];
export type SpeechDialogueHandle = Parameters<Api['speech_dialogue_free']>[0];
export type SpeechLoadParamsHandle = Parameters<Api['speech_load_params_free']>[0];
export type SpeechModelInfoHandle = Parameters<Api['speech_model_info_free']>[0];
export type SpeechResultHandle = Awaited<ReturnType<Api['speech_request_result']>>;
export type SpeechUtf8Pointer = Awaited<ReturnType<Api['speech_last_error']>>;

type PointerSlots = {
  loadParams: { address: Parameters<Api['speech_load_params_new']>[0], value: SpeechLoadParamsHandle },
  model: { address: Parameters<Api['speech_model_load']>[2], value: SpeechModelHandle },
  modelInfo: { address: Parameters<Api['speech_model_get_info']>[1], value: SpeechModelInfoHandle },
  request: { address: Parameters<Api['speech_request_new']>[1], value: SpeechRequestHandle },
  dialogue: { address: Parameters<Api['speech_dialogue_start']>[4], value: SpeechDialogueHandle },
};

/** Public API handles are bigint on both targets; C pointer slots follow the ABI. */
export function readSpeechPointer({ core, address }: { core: Core, address: SpeechAllocation }): bigint {
  const bytes = core.bytes(address, core.pointerBytes);
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  switch (core.pointerBytes) {
  case 4: return BigInt(view.getUint32(0, true));
  case 8: return view.getBigUint64(0, true);
  default: {
    const exhaustive: never = core.pointerBytes;
    throw new Error(String(exhaustive));
  }
  }
}

/** Reuse one aligned pointer-width allocation for sequential C outputs. The
 * operation selects the type of both the C output argument and its result. */
export function allocateSpeechPointerSlot({ core }: { core: Core }) {
  const allocation = core.alloc(core.pointerBytes);
  return {
    prepare<Kind extends keyof PointerSlots>({ kind: _kind }: { kind: Kind }): { address: PointerSlots[Kind]['address'], read: () => PointerSlots[Kind]['value'] } {
      core.bytes(allocation, core.pointerBytes).fill(0);
      return {
        address: speechAllocationAddress<PointerSlots[Kind]['address']>({ allocation, byteOffset: 0n }),
        // This value comes from the C output paired with the slot address.
        read: () => readSpeechPointer({ core, address: allocation }) as PointerSlots[Kind]['value'],
      };
    },
    free() {
      core.free(allocation);
    },
  };
}

/** Bind a raw allocation to a C parameter after the caller establishes its layout. */
export function speechAllocationAddress<Address extends bigint>({ allocation, byteOffset }: { allocation: SpeechAllocation, byteOffset: bigint }): Address {
  return (byteOffset === 0n ? allocation : allocation + byteOffset) as Address;
}

/** Synchronous error leaves return a scalar through callSync. They expose
 * borrowed const char* values that must be copied before the next native call. */
export function readSpeechErrorString({ core, value }: { core: Core, value: bigint | number | void }): string | null {
  return typeof value === 'bigint' ? core.readUtf8(value as SpeechUtf8Pointer) : null;
}

/** A const callback buffer can only be borrowed while the native call is active. */
export function borrowSpeechBytes({ core, address, length }: { core: Core, address: bigint, length: bigint }): Uint8Array<ArrayBufferLike> {
  const heap = core.module.HEAPU8;
  if (address < 0n || length < 0n || address + length > BigInt(heap.byteLength)) {
    throw new RangeError('Native callback memory is out of bounds');
  }
  return heap.subarray(Number(address), Number(address + length));
}

/** Raw Wasm callbacks bypass the generated public API's scalar conversion. */
export function speechCallbackPointer<Pointer extends bigint = bigint>({ core, value }: { core: Core, value: number | bigint }): Pointer {
  return fromNativePointer({ value, pointerBytes: core.pointerBytes }) as Pointer;
}

export const TEST_ONLY = {
};
