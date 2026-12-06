import { bindNativeChat } from './chat-bindings';
import { LlamaCppBrowserError, type LlamaCppProfile } from '@/features/llama-cpp-browser/types';
import type { GpuNativeBufferOwnershipObserver } from './webgpu-native-buffer-ownership';

export type CoreModuleOptions = {
  wasmBinary: Uint8Array | ArrayBuffer;
  // The browser package scopes this optional host facade to its native factory.
  hostNavigator?: Pick<Navigator, 'gpu'>;
  hostGpuBufferOwnershipObserver?: GpuNativeBufferOwnershipObserver;
  bicoreWebGpuProfileMode?: 'production';
  // eslint-disable-next-line local-rules-named-args/require-named-args -- Emscripten logging callback ABI.
  print: (message: unknown) => void;
  // eslint-disable-next-line local-rules-named-args/require-named-args -- Emscripten logging callback ABI.
  printErr: (message: unknown) => void;
};

export async function loadWasmBinary({ profile, assetBaseURL, signal }: { profile: LlamaCppProfile, assetBaseURL: string | undefined, signal: AbortSignal | undefined }): Promise<Uint8Array> {
  signal?.throwIfAborted();
  if (assetBaseURL === undefined) {
    throw new LlamaCppBrowserError({ code: 'runtime-error' });
  }
  const response = await fetch(new URL(`${profile}/core.wasm.gz`, assetBaseURL), { signal });
  if (!response.ok || !response.body) {
    throw new LlamaCppBrowserError({ code: 'runtime-error' });
  }
  return new Uint8Array(await new Response(response.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer());
}

/** Import only the selected factory while its Wasm bytes are in transit. The
 * module loader owns deduplication; never cache an instantiated native module. */
export async function preloadCoreModule({ profile, baseURL }: { profile: LlamaCppProfile, baseURL: URL | string | undefined }): Promise<void> {
  if (baseURL === undefined) {
    throw new LlamaCppBrowserError({ code: 'runtime-error' });
  }
  switch (profile) {
  case 'cpu-wasm32': await import('virtual:llama-cpp-browser-core/cpu-wasm32');
    return;
  case 'webgpu-wasm64-jspi-gpu-profile': await import('virtual:llama-cpp-browser-core/webgpu-wasm64-jspi-gpu-profile');
    return;
  case 'webgpu-wasm32-asyncify': await import('virtual:llama-cpp-browser-core/webgpu-wasm32-asyncify');
    return;
  case 'webgpu-wasm32-jspi': await import('virtual:llama-cpp-browser-core/webgpu-wasm32-jspi');
    return;
  case 'webgpu-wasm64-jspi': await import('virtual:llama-cpp-browser-core/webgpu-wasm64-jspi');
    return;
  default: {
    const exhaustive: never = profile;
    throw new Error(`Unhandled profile: ${exhaustive}`);
  }
  }
}

export async function loadCoreModule({ profile, baseURL, moduleOptions }: {
  profile: LlamaCppProfile, baseURL: URL | string | undefined, moduleOptions: CoreModuleOptions,
}) {
  if (baseURL === undefined) {
    throw new LlamaCppBrowserError({ code: 'runtime-error' });
  }
  switch (profile) {
  case 'cpu-wasm32': {
    const module = await (await import('virtual:llama-cpp-browser-core/cpu-wasm32')).default(moduleOptions);
    return { module, chat: bindNativeChat({ native: module }) };
  }
  case 'webgpu-wasm64-jspi-gpu-profile': {
    const module = await (await import('virtual:llama-cpp-browser-core/webgpu-wasm64-jspi-gpu-profile')).default(moduleOptions);
    return { module, chat: bindNativeChat({ native: module }) };
  }
  case 'webgpu-wasm32-asyncify': {
    const module = await (await import('virtual:llama-cpp-browser-core/webgpu-wasm32-asyncify')).default(moduleOptions);
    return { module, chat: bindNativeChat({ native: module }) };
  }
  case 'webgpu-wasm32-jspi': {
    const module = await (await import('virtual:llama-cpp-browser-core/webgpu-wasm32-jspi')).default(moduleOptions);
    return { module, chat: bindNativeChat({ native: module }) };
  }
  case 'webgpu-wasm64-jspi': {
    const module = await (await import('virtual:llama-cpp-browser-core/webgpu-wasm64-jspi')).default(moduleOptions);
    return { module, chat: bindNativeChat({ native: module }) };
  }
  default: {
    const exhaustive: never = profile;
    throw new Error(`Unhandled profile: ${exhaustive}`);
  }
  }
}

export const TEST_ONLY = {
};
