import { exposeWorkerRemote, subscribeWorkerNotifications } from '@/utils/worker-transport';
import { createSpeechRecognitionWorker } from './recognition-worker';
import { recognitionCancelSchema, type SpeechRecognitionWorker } from './protocol';

const { api, cancel } = createSpeechRecognitionWorker({ endpoint: () => undefined });
subscribeWorkerNotifications({
  endpoint: undefined,
  schema: recognitionCancelSchema,
  listener: cancel,
});
exposeWorkerRemote<SpeechRecognitionWorker>({ api, endpoint: undefined });

export const TEST_ONLY = {
};
