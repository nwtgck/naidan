import { createSharedInferenceWorkerLifetime } from '@/logic/shared-inference-worker-lifetime';
import { acceptSharedWorkerConnection } from '@/utils/shared-worker-connection';
import { advertiseSharedInferenceWorker } from '@/logic/shared-inference-worker-discovery';
import { checkJspi, supportsMemory64 } from '@/features/llama-cpp-browser/runtime/capability-probes';
import configuration from 'virtual:speech-cpp-browser/config';
import { createSharedSpeechApi } from './shared-speech-api';
import { createSpeechBlobReader } from './model-file';
import { sharedSpeechInvestigationSuffix, sharedSpeechResourceRole, sharedSpeechWorkerConnectionRoles, sharedSpeechWorkerEngine, sharedSpeechWorkerRoles, type SharedSpeechWorker } from './shared-protocol';

const scope: EventTarget = self;
const baseUrl = import.meta.env.DEV ? new URL(import.meta.env.BASE_URL, self.location.origin).href : new URL('../', self.location.href).href;
const artifact = (() => {
  switch (configuration.kind) {
  case 'available': return configuration.artifact;
  case 'unavailable': return undefined;
  default: {
    const exhaustive: never = configuration;
    throw new Error(String(exhaustive));
  }
  }
})();
const workerName: unknown = Reflect.get(globalThis, 'name');
const suffixStart = typeof workerName === 'string' ? workerName.lastIndexOf(sharedSpeechInvestigationSuffix) : -1;
const discoverable = typeof workerName === 'string' && workerName.length > 0 && (suffixStart < 0 || !/^[0-9a-f-]{36}$/u.test(workerName.slice(suffixStart + sharedSpeechInvestigationSuffix.length)));
const lifetime = createSharedInferenceWorkerLifetime({ close: () => self.close() });
const api = artifact && createSharedSpeechApi({
  artifact,
  baseUrl,
  advertiseResources: discoverable ? ({ signal }) => advertiseSharedInferenceWorker({ engine: sharedSpeechWorkerEngine, role: sharedSpeechResourceRole, signal }) : undefined,
  retireRuntime: lifetime.shutdown,
});
const buildId = __PWA_BUILD_ID__;
const runtimeId = crypto.randomUUID();
let runtimeAvailable: Promise<boolean> | undefined;

async function probeRuntime(): Promise<boolean> {
  if (artifact === undefined || !navigator.gpu || artifact.profile === 'webgpu-wasm64-jspi' && !supportsMemory64()) {
    return false;
  }
  const readBlob = createSpeechBlobReader();
  const sample = new File([new Uint8Array([7])], 'speech-capability');
  if (new Uint8Array(readBlob({ blob: sample }))[0] !== 7) {
    return false;
  }
  await checkJspi();
  return (await navigator.gpu.requestAdapter()) !== null;
}

scope.addEventListener('connect', event => {
  const [port] = (event as MessageEvent).ports;
  if (!port) {
    return;
  }
  const connection = acceptSharedWorkerConnection<SharedSpeechWorker>({
    port,
    engine: sharedSpeechWorkerEngine,
    buildId,
    runtimeId,
    watchOwnerExit: discoverable,
    roles: discoverable ? sharedSpeechWorkerConnectionRoles : sharedSpeechWorkerRoles,
    async createApi({ role, connection }) {
      if (api === undefined) {
        throw new Error('Speech runtime is unavailable in this Shared Worker');
      }
      // A stale advertisement can open an empty Worker. Only an inference
      // connection should probe JSPI or request a WebGPU adapter there.
      if (role === sharedSpeechResourceRole) {
        return api.openResources({ connection });
      }
      const probe = runtimeAvailable ??= probeRuntime().catch(() => false);
      if (!await probe) {
        if (runtimeAvailable === probe) {
          runtimeAvailable = undefined;
        }
        throw new Error('Speech runtime is unavailable in this Shared Worker');
      }
      connection.signal.throwIfAborted();
      switch (role) {
      case 'dialogue': return api.openDialogue({ connection });
      case 'recognition': return api.openRecognition({ connection });
      default: throw new Error(`Unknown speech Shared Worker role: ${role}`);
      }
    },
  });
  lifetime.track({ connection });
});

export const TEST_ONLY = {
};
