import type { BrowserInferenceAllocationIdentity } from '@/01-models/browser-inference-resources';
import { canReportModelId, type WorkerResolvedModel } from './model-transport-schema';
import type { WorkerModelActivity } from './types';

type Phase = 'loading' | 'running';
let current: { model: WorkerResolvedModel, phase: Phase, allocation?: BrowserInferenceAllocationIdentity } | undefined;
const listeners = new Set<() => void>();

function publish(): void {
  for (const listener of listeners) {
    try {
      listener();
    } catch { /* Resource observers do not control inference. */ }
  }
}

export function setWorkerModelActivity({ model, phase, allocation }: { model: WorkerResolvedModel | undefined, phase: Phase, allocation?: BrowserInferenceAllocationIdentity }): void {
  if (model === undefined || (current?.model === model && current.phase === phase && current.allocation === allocation)) {
    return;
  }
  current = { model, phase, allocation };
  publish();
}

export function clearWorkerModelActivity(): void {
  if (current !== undefined) {
    current = undefined;
    publish();
  }
}

export function readWorkerModelActivity({ sourceScopeId }: { sourceScopeId: string | undefined }): WorkerModelActivity {
  if (current === undefined || current.model.modelId.length > 4096 || !canReportModelId({ files: current.model.directory.files, sourceScopeId })) {
    return { loadingModelIds: [], runningModelIds: [] };
  }
  const { phase, model: { modelId } } = current;
  switch (phase) {
  case 'loading': return {
    loadingModelIds: [modelId],
    runningModelIds: [],
    ...(sourceScopeId !== undefined && current.allocation && { modelAllocations: [{ resourceId: modelId, ...current.allocation }] }),
  };
  case 'running': return { loadingModelIds: [], runningModelIds: [modelId] };
  default: {
    const exhaustive: never = phase;
    return exhaustive;
  }
  }
}

export function subscribeWorkerModelActivity({ listener }: { listener(): void }): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export const TEST_ONLY = {
};
