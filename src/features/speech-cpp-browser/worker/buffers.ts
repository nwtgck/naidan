import type { Core } from 'speech-cpp-browser-core/speech-cpp/host';
import type { BrowserInferenceBuffers } from '@/01-models/browser-inference-resources';
import { observeInferenceBuffers } from '@/logic/browser-inference-buffers';
import { postWorkerNotification } from '@/utils/worker-transport';
import { speechBuffersEnvelopeSchema } from './protocol';

// Shared workers publish their own role and generation with each sample.
// Dedicated workers have just one owner for the lifetime of the transport.
export function createSpeechBuffers({ onChange }: { onChange?: () => void }) {
  let current: BrowserInferenceBuffers | undefined;
  let monitor: ReturnType<typeof observeInferenceBuffers>;
  function stop() {
    monitor?.stop();
    monitor = undefined;
    current = undefined;
  }
  return {
    attach({ core }: { core: Core }) {
      stop();
      monitor = observeInferenceBuffers({
        core,
        runtime: 'speech',
        onChange({ buffers }) {
          current = buffers;
          if (onChange) {
            onChange();
          } else {
            postWorkerNotification({ endpoint: undefined, schema: speechBuffersEnvelopeSchema, value: { type: 'naidan_speech_buffers_v1', buffers } });
          }
        },
      });
    },
    read: () => current,
    flush: () => monitor?.flush(),
    stop,
  };
}

export const TEST_ONLY = {
};
