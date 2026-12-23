// @vitest-environment node
import { afterEach, describe, expect, it, vi } from 'vitest';
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { gzipSync } from 'node:zlib';
import { gpuProfilingProfile } from '@/features/llama-cpp-browser/types';
import * as nativeLog from '@/features/llama-cpp-browser/debug-log';
import * as artifacts from './artifacts';
import * as coreModule from './core';
import { createMeasurementFixture, nativeDistributionLines, nativePhaseLines } from './gpu-profiler.test-support';
import { loadRuntime } from './load-runtime';

afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

describe('prebuilt runtime loading', () => {
  it('decompresses the served core asset and initializes the actual supplied CPU Wasm', async () => {
    const base = pathToFileURL(path.resolve('node_modules/llama-cpp-browser-core/runtimes/llama-cpp-browser-core/profiles') + '/');
    const wasm = await readFile(new URL('cpu-wasm32/browser/core.wasm', base));
    const fetcher = vi.fn().mockResolvedValue(new Response(Uint8Array.from(gzipSync(wasm))));
    vi.stubGlobal('fetch', fetcher);
    const debug = vi.spyOn(console, 'log').mockImplementation(() => {});
    const core = await loadRuntime({ profile: 'cpu-wasm32', assetBaseURL: base.href });
    await using _cleanupResource = {
      async [Symbol.asyncDispose]() {
        await core.api.llama_backend_free();
      },
    };
    expect(fetcher).toHaveBeenCalledOnce();
    expect(String(fetcher.mock.calls[0]?.[0])).toBe(new URL('cpu-wasm32/core.wasm.gz', base).href);
    expect(core.pointerBytes).toBe(4);
    expect(Object.hasOwn(core.api, 'ggml_backend_dev_count')).toBe(true);
    expect(core.hasFunction({ name: 'toString' })).toBe(false);
    expect(await core.api.ggml_backend_dev_count()).toBeGreaterThan(0n);
    expect(JSON.stringify(debug.mock.calls)).toContain('runtime-ready');
    expect(JSON.stringify(debug.mock.calls)).not.toContain(base.href);
  }, 30000);

  it.each(['webgpu-wasm64-jspi', 'webgpu-wasm32-jspi', 'webgpu-wasm32-asyncify'] as const)('reports missing WebGPU for %s without fetching or silently falling back', async (profile) => {
    vi.stubGlobal('navigator', {});
    const fetcher = vi.fn();
    vi.stubGlobal('fetch', fetcher);
    await expect(loadRuntime({ profile, assetBaseURL: 'https://example.invalid/runtime/' })).rejects.toThrow('unavailable');
    expect(fetcher).not.toHaveBeenCalled();
  });

  it('releases WebGPU devices if backend initialization fails before a session takes ownership', async () => {
    vi.stubGlobal('navigator', { gpu: {} });
    vi.spyOn(artifacts, 'loadWasmBinary').mockResolvedValue(new Uint8Array(1));
    vi.spyOn(artifacts, 'preloadCoreModule').mockResolvedValue(undefined);
    const destroyGpuDevices = vi.fn();
    const failure = new Error('backend initialization failed');
    vi.spyOn(coreModule, 'createCore').mockResolvedValue({
      api: {
        llama_backend_init: async () => {
          throw failure;
        },
      },
      destroyGpuDevices,
    } as unknown as coreModule.Core);
    await expect(loadRuntime({ profile: 'webgpu-wasm32-asyncify', assetBaseURL: undefined })).rejects.toBe(failure);
    expect(destroyGpuDevices).toHaveBeenCalledOnce();
  });

  it('requests the wasm32 JSPI artifact when JSPI is available', async () => {
    vi.stubGlobal('WebAssembly', { promising() {}, Suspending() {} });
    vi.stubGlobal('navigator', { gpu: {} });
    const fetcher = vi.fn().mockRejectedValue(new Error('runtime asset requested'));
    vi.stubGlobal('fetch', fetcher);
    await expect(loadRuntime({ profile: 'webgpu-wasm32-jspi', assetBaseURL: 'https://example.invalid/runtime/' })).rejects.toThrow('runtime asset requested');
    expect(String(fetcher.mock.calls[0]?.[0])).toBe('https://example.invalid/runtime/webgpu-wasm32-jspi/core.wasm.gz');
  });

  it('requests only the Asyncify artifact when WebGPU exists without JSPI', async () => {
    vi.stubGlobal('WebAssembly', {});
    vi.stubGlobal('navigator', { gpu: {} });
    const fetcher = vi.fn().mockRejectedValue(new Error('runtime asset requested'));
    vi.stubGlobal('fetch', fetcher);
    await expect(loadRuntime({ profile: 'webgpu-wasm32-asyncify', assetBaseURL: 'https://example.invalid/runtime/' })).rejects.toThrow('runtime asset requested');
    expect(fetcher).toHaveBeenCalledOnce();
    expect(String(fetcher.mock.calls[0]?.[0])).toBe('https://example.invalid/runtime/webgpu-wasm32-asyncify/core.wasm.gz');
    fetcher.mockClear();
    for (const profile of ['webgpu-wasm64-jspi', 'webgpu-wasm32-jspi'] as const) {
      await expect(loadRuntime({ profile, assetBaseURL: 'https://example.invalid/runtime/' })).rejects.toThrow('unavailable');
    }
    expect(fetcher).not.toHaveBeenCalled();
  });

  it.each([
    { name: 'compatible profile', profile: gpuProfilingProfile, emitsNativeDiagnostics: true },
    { name: 'older profile', profile: gpuProfilingProfile, emitsNativeDiagnostics: false },
    { name: 'ordinary runtime', profile: 'webgpu-wasm64-jspi', emitsNativeDiagnostics: true },
  ] as const)('handles native callbacks from the $name', async ({ profile, emitsNativeDiagnostics }) => {
    vi.stubGlobal('WebAssembly', { promising() {}, Suspending() {} });
    vi.stubGlobal('navigator', { gpu: {} });
    vi.spyOn(artifacts, 'loadWasmBinary').mockResolvedValue(new Uint8Array(1));
    vi.spyOn(artifacts, 'preloadCoreModule').mockResolvedValue(undefined);
    const ordinary = 'ordinary native message';
    const invalid = nativeDistributionLines.q4 + ' expert_ids=1';
    const logged = vi.spyOn(nativeLog, 'logNativeDiagnostic').mockImplementation(() => {});
    const preflightStop = new Error('runtime callback fixture');
    vi.spyOn(coreModule, 'createCore').mockImplementation(({ moduleOptions }) => {
      if (emitsNativeDiagnostics) {
        moduleOptions.print?.(nativeDistributionLines.q4);
        moduleOptions.printErr?.(nativeDistributionLines.qsa);
        moduleOptions.printErr?.(invalid);
        moduleOptions.printErr?.(nativePhaseLines.sample);
        moduleOptions.print?.(nativePhaseLines.logits);
      }
      moduleOptions.printErr?.(ordinary);
      return Promise.reject(preflightStop);
    });
    using measurement = createMeasurementFixture();
    await expect(loadRuntime({ profile, assetBaseURL: undefined })).rejects.toBe(preflightStop);
    const { distributions, nativePhases } = measurement.finish();
    if (profile === gpuProfilingProfile && emitsNativeDiagnostics) {
      expect(distributions?.rows.map(row => row.record.kind)).toEqual(['q4k', 'qsa_t1']);
      expect(nativePhases).toMatchObject({ capturedRecords: 1, samples: [{ route: 'full', calls: 1 }], logits: [] });
      expect(logged.mock.calls).toEqual([[{ message: nativePhaseLines.logits }], [{ message: ordinary }]]);
    } else {
      expect(distributions).toBeUndefined();
      expect(nativePhases).toBeUndefined();
      expect(logged).toHaveBeenCalledTimes(emitsNativeDiagnostics ? 6 : 1);
    }
  });
});
