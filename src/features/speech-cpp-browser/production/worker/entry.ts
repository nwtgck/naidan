import { exposeWorkerRemote, postWorkerNotification, subscribeWorkerNotifications } from '@/utils/worker-transport';
import { createProductionWorker } from './production-worker';
import { productionCancelSchema, productionProgressSchema, type ProductionWorker } from './types';

const controller = new AbortController();
subscribeWorkerNotifications({ endpoint: undefined, schema: productionCancelSchema, listener: () => controller.abort() });
const api = createProductionWorker({
  signal: controller.signal,
  onProgress: ({ value }) => postWorkerNotification({
    endpoint: undefined,
    schema: productionProgressSchema,
    value: { type: 'naidan_speech_production_progress_v1', progress: value },
  }),
});
exposeWorkerRemote<ProductionWorker>({ api, endpoint: undefined });

export const TEST_ONLY = {
};
