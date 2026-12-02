import { acceptSharedWorkerConnection } from '@/utils/shared-worker-connection';
import { checkJspi, supportsMemory64 } from '@/features/llama-cpp-browser/runtime/capability-probes';
import configuration from 'virtual:speech-cpp-browser/config';
import { createSharedSpeechApi } from './shared-speech-api';
import { createSpeechBlobReader } from './model-file';
import { sharedSpeechWorkerEngine, sharedSpeechWorkerRoles, type SharedSpeechWorker } from './shared-protocol';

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
const api = artifact && createSharedSpeechApi({ artifact, baseUrl });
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
  const probe = runtimeAvailable ??= probeRuntime().catch(() => false);
  void probe.then(available => {
    if (!available && runtimeAvailable === probe) {
      runtimeAvailable = undefined;
    }
    acceptSharedWorkerConnection<SharedSpeechWorker>({
      port,
      engine: sharedSpeechWorkerEngine,
      buildId,
      runtimeId,
      roles: sharedSpeechWorkerRoles,
      createApi({ role, connection }) {
        if (!available || api === undefined) {
          throw new Error('Speech runtime is unavailable in this Shared Worker');
        }
        return role === 'dialogue' ? api.openDialogue({ connection }) : api.openRecognition({ connection });
      },
    });
  });
});

export const TEST_ONLY = {
};
