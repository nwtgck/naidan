import { promiseAllKeyed } from '@/utils/promise';
import { loadWasmBinary, preloadCoreModule } from '@/features/llama-cpp-browser/runtime/artifacts';
import { createCore, type Core } from './core';
import { gpuProfilingProfile, LlamaCppBrowserError, usesWebGpu, type LlamaCppProfile } from '@/features/llama-cpp-browser/types';
import { logDiagnostic, logNativeDiagnostic } from '@/features/llama-cpp-browser/debug-log';

// Invoke both inputs immediately and turn synchronous throws into rejections.
// These operations only acquire bytes/factories; neither creates native state.
async function acquireInput<T>({ operation }: { operation: () => Promise<T> }): Promise<T> {
  return operation();
}

export async function loadRuntime({ profile, assetBaseURL, gpuProfileProduction }: { profile: LlamaCppProfile, assetBaseURL: string | undefined, gpuProfileProduction?: true }): Promise<Core> {
  const wasmFeatures: object = WebAssembly;
  if (usesWebGpu({ profile }) && (typeof navigator === 'undefined' || !navigator.gpu)) {
    throw new LlamaCppBrowserError({ code: 'unavailable' });
  }
  if ((profile === 'webgpu-wasm64-jspi-gpu-profile' || profile === 'webgpu-wasm64-jspi' || profile === 'webgpu-wasm32-jspi') && (!('promising' in wasmFeatures) || typeof wasmFeatures.promising !== 'function' || !('Suspending' in wasmFeatures) || typeof wasmFeatures.Suspending !== 'function')) {
    throw new LlamaCppBrowserError({ code: 'unavailable' });
  }
  const acquisition = new AbortController();
  const { binary: wasmBinary } = await promiseAllKeyed({
    binary: acquireInput({ operation: () => loadWasmBinary({ profile, assetBaseURL, signal: acquisition.signal }) }),
    factory: acquireInput({ operation: () => preloadCoreModule({ profile, baseURL: assetBaseURL }) }),
  }).catch(error => {
    // Do not hide a known startup failure behind a stalled sibling. Stop the
    // byte download; the import remains observed and can never instantiate a
    // late native module. The first observed failure remains the owning error.
    acquisition.abort();
    throw error;
  });
  let logRuntimeMessage = logNativeDiagnostic;
  let logRuntimeError = logNativeDiagnostic;
  if (profile === gpuProfilingProfile) {
    const { captureGpuDistributionLine, captureGpuNativePhaseLine } = await import('./gpu-profiler');
    logRuntimeMessage = ({ message }) => {
      if (!captureGpuDistributionLine({ message })) {
        logNativeDiagnostic({ message });
      }
    };
    logRuntimeError = ({ message }) => {
      if (!captureGpuNativePhaseLine({ message })) {
        logRuntimeMessage({ message });
      }
    };
  }
  const core = await createCore({
    profile,
    baseURL: assetBaseURL,
    moduleOptions: {
      wasmBinary,
      ...(gpuProfileProduction && { bicoreWebGpuProfileMode: 'production' }),
      // Keep only this operation's bounded context for a subsequent failure.
      // eslint-disable-next-line local-rules-named-args/require-named-args -- Emscripten logging callback ABI.
      print(message) {
        logRuntimeMessage({ message });
      },
      // eslint-disable-next-line local-rules-named-args/require-named-args -- Emscripten logging callback ABI.
      printErr(message) {
        logRuntimeError({ message });
      },
    },
  });
  try {
    if (gpuProfileProduction && Reflect.get(core.module, 'bicoreWebGpuProductionProfilingVersion') !== 1) {
      throw new LlamaCppBrowserError({ code: 'unsupported-input', details: 'The profiling core does not support production WebGPU scheduling.' });
    }
    await core.api.llama_backend_init();
    if (usesWebGpu({ profile })) {
      const device = await core.api.ggml_backend_dev_by_type(core.constant({ name: 'GGML_BACKEND_DEVICE_TYPE_GPU' }));
      if (device === 0n) {
        throw new LlamaCppBrowserError({ code: 'unavailable' });
      }
    }
    logDiagnostic({ diagnostic: { event: 'runtime-ready', profile } });
    return core;
  } catch (error) {
    core.destroyGpuDevices?.();
    throw error;
  }
}

export const TEST_ONLY = {
};
