import { yieldBeforeModelReady } from '@/logic/browser-inference-worker-lifetime';
import { createWebGpuDeviceLifetime, createWebGpuNavigator } from '@/utils/webgpu-device-lifetime';
import type { Core, CoreFactory } from 'speech-cpp-browser-core/speech-cpp/host';
import { speechPointerBytes, type SpeechArtifact } from '@/features/speech-cpp-browser/artifacts';
import { speechError, type SpeechLoadProgress } from '@/features/speech-cpp-browser/types';
import { readSpeechWasm } from './load-progress';

type Helpers = typeof import('speech-cpp-browser-core/speech-cpp/host');

// Dialogue and recognition can coexist in the same SharedWorker. Each
// activation owns a different Wasm instance, even when they load concurrently.
export async function loadSpeechModel<T extends { release(): Promise<void> }>({ open, signal }: {
  open: ({ devices }: { devices: ReturnType<typeof createWebGpuDeviceLifetime> }) => Promise<T>,
  signal: AbortSignal,
}): Promise<T> {
  const devices = createWebGpuDeviceLifetime();
  try {
    const model = await open({ devices });
    await yieldBeforeModelReady();
    if (signal.aborted) {
      await model.release();
      signal.throwIfAborted();
    }
    return {
      ...model,
      async release() {
        try {
          await model.release();
        } finally {
          devices.destroy();
        }
      },
    };
  } catch (error) {
    devices.destroy();
    throw error;
  }
}

export async function loadSpeechCore({ artifact, baseUrl, devices, onProgress }: { artifact: SpeechArtifact, baseUrl: string, devices: ReturnType<typeof createWebGpuDeviceLifetime>, onProgress: ({ progress }: { progress: SpeechLoadProgress }) => void }): Promise<{ core: Core, helpers: Helpers }> {
  onProgress({ progress: { stage: 'preparing_runtime' } });
  const base = new URL(baseUrl);
  if (base.origin !== self.location.origin || !['https:', 'http:'].includes(base.protocol) || base.search || base.hash) {
    throw speechError({ code: 'unavailable', message: 'Speech assets must belong to the hosting application' });
  }
  const response = await fetch(new URL(artifact.wasmPath, base), { credentials: 'same-origin', redirect: 'error' });
  if (!response.ok || response.body === null) {
    throw speechError({ code: 'unavailable', message: `Speech Wasm request failed (${response.status})` });
  }
  const wasmBinary = await readSpeechWasm({ response, wasmBytes: artifact.wasmBytes, onProgress });
  onProgress({ progress: { stage: 'preparing_runtime' } });
  const digest = new Uint8Array(await crypto.subtle.digest('SHA-256', wasmBinary));
  if (Array.from(digest, byte => byte.toString(16).padStart(2, '0')).join('') !== artifact.wasmSha256) {
    throw new Error('Speech Wasm integrity mismatch');
  }
  const factoryModule: unknown = await import(/* @vite-ignore */ new URL(artifact.modulePath, base).href);
  const helperModule: unknown = await import(/* @vite-ignore */ new URL(artifact.helpersPath, base).href);
  if (factoryModule === null || typeof factoryModule !== 'object' || !('default' in factoryModule) || typeof factoryModule.default !== 'function' || helperModule === null || typeof helperModule !== 'object' || !('attachCore' in helperModule) || typeof helperModule.attachCore !== 'function' || !('mountReadOnlyFile' in helperModule) || typeof helperModule.mountReadOnlyFile !== 'function' || !('schema' in helperModule) || helperModule.schema === null || typeof helperModule.schema !== 'object' || !('schemaSha256' in helperModule.schema) || helperModule.schema.schemaSha256 !== artifact.schemaSha256) {
    throw new Error('Missing or incompatible generated speech host helpers');
  }
  // The immutable artifact's inventory/fingerprint is verified by the build
  // reader; these callable types come from that artifact's generated declarations.
  const create = factoryModule.default as CoreFactory;
  const helpers = helperModule as Helpers;
  const module = await create({
    wasmBinary,
    hostNavigator: createWebGpuNavigator({ navigator: globalThis.navigator, observeDevice: devices.track }),
  });
  const core = helpers.attachCore(module, helpers.schema, { suspension: 'jspi' });
  if (core.pointerBytes !== speechPointerBytes({ profile: artifact.profile }) || core.schema.runtime !== 'speech-cpp' || core.schema.abiVersion !== 3 || await core.api.speech_api_version_major() !== 4 || await core.api.speech_api_version_minor() < 2) {
    throw new Error('Speech dialogue ABI 3 / upstream API 4.2 is required');
  }
  return { core, helpers };
}

export const TEST_ONLY = {
};
