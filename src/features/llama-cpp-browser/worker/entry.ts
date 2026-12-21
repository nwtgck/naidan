import { memoryDiagnosticSchema } from '@/features/llama-cpp-browser/memory-diagnostics';
import { subscribeMemoryDiagnostics } from '@/features/llama-cpp-browser/runtime/memory-diagnostics';
import { exposeWorkerRemote, postWorkerNotification } from "@/utils/worker-transport";
import { createIdleModelRelease } from './idle-model-release';
import { createWorkerApi } from "./api";
import { workerLoadedModelsNoticeSchema, workerModelActivityNoticeSchema, type LlamaCppWorkerApi } from "./types";
import { createLoadedModelsPublisher, subscribeWorkerLoadedModelsChanged } from './loaded-model-events';
import { readWorkerModelActivity, subscribeWorkerModelActivity } from './model-activity';

subscribeMemoryDiagnostics({ listener: ({ diagnostic }) => postWorkerNotification({ endpoint: undefined, schema: memoryDiagnosticSchema, value: diagnostic }) });

const api = createWorkerApi({ idleModelRelease: createIdleModelRelease() });
const publishModels = createLoadedModelsPublisher({
  deliver: ({ models }) => postWorkerNotification({ endpoint: undefined, schema: workerLoadedModelsNoticeSchema, value: { kind: 'naidan-llama-cpp-loaded-models', models } }),
});
subscribeWorkerLoadedModelsChanged({
  listener: () => {
    void api.readLoadedModels({ sourceScopeId: undefined }).then(models => publishModels({ models })).catch(() => {});
  },
});
subscribeWorkerModelActivity({
  listener: () => postWorkerNotification({ endpoint: undefined, schema: workerModelActivityNoticeSchema, value: { kind: 'naidan-llama-cpp-model-activity', activity: readWorkerModelActivity({ sourceScopeId: undefined }) } }),
});
exposeWorkerRemote<LlamaCppWorkerApi>({ api, endpoint: undefined });
export const TEST_ONLY = {
};
