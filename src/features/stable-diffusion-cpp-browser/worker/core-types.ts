/* eslint-disable local-rules-named-args/require-named-args -- This file describes external generated ABI/host-helper signatures of an optional artifact, not Naidan-owned command signatures. */
import type { LowLevelFunctions, NativeMemory } from 'stable-diffusion-cpp-browser-core/stable-diffusion-cpp/api/functions';
import { declaresOptionalImageFunction, type ImageFunctionSchema, type OptionalImageFunction } from '@/features/stable-diffusion-cpp-browser/runtime-contract';

type RequiredFunction = 'sd_ctx_params_init' | 'sd_img_gen_params_init' | 'new_sd_ctx' | 'free_sd_ctx'
  | 'sd_cancel_generation' | 'sd_ctx_supports_image_generation' | 'sd_get_model_version_name'
  | 'sd_get_default_sample_method' | 'sd_get_default_scheduler' | 'str_to_sample_method' | 'str_to_scheduler'
  | 'sd_set_log_callback' | 'sd_set_graph_diagnostics' | 'sd_set_progress_callback' | 'sd_set_generation_progress_callback'
  | 'sd_set_preview_callback' | 'generate_image' | 'free_sd_image_generation_result';

/** Generated signatures for the functions used by the verified ABI 3 worker. */
export type NativeApi = Pick<LowLevelFunctions, RequiredFunction> & Partial<Pick<LowLevelFunctions, OptionalImageFunction>>;
export type ImageContext = Awaited<ReturnType<NativeApi['new_sd_ctx']>>;
export interface CoreModule {
  HEAPU8: Uint8Array<ArrayBuffer>;
  FS: { mkdir(path: string): unknown };
  addFunction(callback: (...args: (number | bigint)[]) => void, signature: string): number | bigint;
  removeFunction(pointer: number | bigint): void;
  _bicore_abi_version(): number;
  /** Reviewed synchronous, allocation-free callback/flag setter. Not a generic busy-time API. */
  _sd_set_preview_callback?(callback: number | bigint, mode: number, interval: number, denoised: number, noisy: number, data: number | bigint): void;
  /** Reviewed atomic cancellation flag store; no graph access or suspension. */
  _sd_cancel_generation?(context: number | bigint, mode: number): void;
  _bicore_model_io_capabilities?(): number;
}
export interface Core extends Pick<NativeMemory, 'constant' | 'alloc' | 'free' | 'allocRecord' | 'utf8'> {
  module: CoreModule;
  api: NativeApi;
  schema: ImageFunctionSchema;
  readonly busy: boolean;
  pointerBytes: number;
  recordSize(name: string): number;
  fieldAddress(name: string, pointer: bigint, field: string): bigint;
  getField(name: string, pointer: bigint, field: string): number | bigint;
  setField(name: string, pointer: bigint, field: string, value: number | bigint): void;
  bytes(pointer: bigint, length: number | bigint): Uint8Array<ArrayBuffer>;
  readUtf8(pointer: bigint, maximum?: number): string | null;
}

export function optionalImageFunction<Name extends OptionalImageFunction>({ core, name }: {
  core: Pick<Core, 'schema'> & { api: Pick<NativeApi, Name> }, name: Name,
}): NativeApi[Name] | undefined {
  const candidate = core.api[name];
  return typeof candidate === 'function' && declaresOptionalImageFunction({ schema: core.schema, name }) ? candidate : undefined;
}

export type CoreFactory = (options: {
  wasmBinary: Uint8Array<ArrayBuffer>;
  locateFile(path: string): string;
  print(message: string): void;
  printErr(message: string): void;
  onAbort(reason: unknown): void;
}) => Promise<CoreModule>;
export interface HostHelpers {
  schema: { abiVersion: number, schemaSha256: string };
  attachCore(module: CoreModule, schema: object, options: { suspension: 'direct' | 'asyncify' }): Core;
  mountReadOnlyFile(core: Core, path: string, source: { size: number, read(destination: Uint8Array, offset: number): number }, options: { maxChunkBytes: number }): { path: string, remove(): void };
}

// Export internal state and logic used only for testing here. Do not reference these in production logic.
// ESLint-required for TypeScript modules.
export const TEST_ONLY = {
};
