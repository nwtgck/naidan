import { exposeWorkerRemote, subscribeWorkerNotifications } from '@/utils/worker-transport';
import { createSpeechDialogueWorker } from './dialogue-worker';
import { speechStopSchema, type SpeechWorker } from './protocol';

const { api } = createSpeechDialogueWorker({ endpoint: () => undefined, onState: undefined });
subscribeWorkerNotifications({
  endpoint: undefined,
  schema: speechStopSchema,
  listener: ({ value }) => {
    void api.stop(value).catch(() => undefined);
  },
});
exposeWorkerRemote<SpeechWorker>({ api, endpoint: undefined });

export const TEST_ONLY = {
};
