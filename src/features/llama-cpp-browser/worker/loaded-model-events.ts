import type { WorkerLoadedModels } from './types';

const listeners = new Set<() => void>();

export function notifyWorkerLoadedModelsChanged(): void {
  for (const listener of listeners) {
    try {
      listener();
    } catch { /* Observation must not affect model ownership. */ }
  }
}

export function subscribeWorkerLoadedModelsChanged({ listener }: { listener(): void }): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function createLoadedModelsPublisher({ deliver }: { deliver({ models }: { models: WorkerLoadedModels }): void }) {
  let previous: string | undefined;
  return ({ models }: { models: WorkerLoadedModels }): void => {
    const next = JSON.stringify(models);
    if (next !== previous) {
      previous = next;
      deliver({ models });
    }
  };
}

export const TEST_ONLY = {
};
