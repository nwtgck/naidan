import { trackSpeechProduction } from '@/features/speech-cpp-browser/resources';
import { speechBuffersEnvelopeSchema } from '@/features/speech-cpp-browser/worker/protocol';
import configuration from 'virtual:speech-cpp-browser/config';
import { speechHostedUnavailableReason } from '@/features/speech-cpp-browser/runtime/hosted-capability';
import { speechError, SpeechRuntimeError } from '@/features/speech-cpp-browser/types';
import { createDedicatedSpeechTransport } from '@/features/speech-cpp-browser/worker/hosted-transport';
import { postWorkerNotification, subscribeWorkerNotifications, wrapWorkerRemote } from '@/utils/worker-transport';
import { productionCancelSchema, productionProgressSchema, productionResultSchema, type ProductionWorker, type RunProductionWorker } from './types';

export const runProductionWorker: RunProductionWorker = async ({ file, input, signal, onProgress }) => {
  signal.throwIfAborted();
  const unavailable = speechHostedUnavailableReason({ configuration });
  if (configuration.kind !== 'available' || unavailable !== undefined) {
    throw speechError({ code: 'unavailable', message: 'Speech production unavailable (' + unavailable + ')' });
  }
  // Each operation owns its Worker. Aborting must also stop a synchronous
  // native call that cannot yield to process the cancellation notification.
  const worker = new Worker(new URL('./entry.ts', import.meta.url), { type: 'module', name: 'speech-production' });
  const transport = createDedicatedSpeechTransport<ProductionWorker>({
    worker,
    wrap: () => wrapWorkerRemote<ProductionWorker>({ endpoint: worker }),
    cancel: () => postWorkerNotification({ endpoint: worker, schema: productionCancelSchema, value: { type: 'naidan_speech_production_cancel_v1' } }),
  });
  const interrupted = Promise.withResolvers<never>();
  function abort(): void {
    transport.cancel();
    interrupted.reject(signal.reason);
  }
  const unsubscribeFailure = transport.subscribeFailure({
    listener: () => interrupted.reject(speechError({ code: 'runtime_failed', message: 'Speech production Worker failed' })),
  });
  const meter = trackSpeechProduction();
  const unsubscribeBuffers = subscribeWorkerNotifications({
    endpoint: worker,
    schema: speechBuffersEnvelopeSchema,
    listener: ({ value }) => meter.update({ buffers: value.buffers }),
  });
  const unsubscribeProgress = subscribeWorkerNotifications({
    endpoint: worker,
    schema: productionProgressSchema,
    listener: ({ value }) => onProgress({ value: value.progress }),
  });
  signal.addEventListener('abort', abort, { once: true });
  try {
    const baseUrl = new URL(import.meta.env.BASE_URL, location.href).href;
    const pending = transport.remote.run({ file, artifact: configuration.artifact, baseUrl, input });
    const result = productionResultSchema.parse(await Promise.race([pending, interrupted.promise]));
    signal.throwIfAborted();
    switch (result.kind) {
    case 'completed': return result.output;
    case 'failed': {
      const { code, message, nativeInput, nativeStatus } = result.failure;
      throw new SpeechRuntimeError({ details: { code, message, nativeInput, nativeStatus } });
    }
    default: {
      const exhaustive: never = result;
      throw new Error(String(exhaustive));
    }
    }
  } finally {
    signal.removeEventListener('abort', abort);
    unsubscribeBuffers();
    meter.close();
    unsubscribeProgress();
    unsubscribeFailure();
    transport.close();
  }
};

export const TEST_ONLY = {
};
