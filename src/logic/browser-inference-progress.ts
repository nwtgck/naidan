import type { BrowserInferenceAllocationIdentity } from '@/01-models/browser-inference-resources';
import type { BrowserInferenceWorkerEngine } from '@/01-models/types';

export type ModelProgress = {
  engine: BrowserInferenceWorkerEngine,
  resourceId: string,
  phase: 'loading' | 'prefill' | 'generating' | 'image' | 'audio' | 'done',
  completed: number,
  total: number,
  allocation?: BrowserInferenceAllocationIdentity,
  gpuPartial?: boolean,
  gpuBytes?: number,
  cpuBytes?: number,
};

const observers = new Set<({ progress }: { progress: ModelProgress }) => void>();

export function subscribeModelProgress({ listener }: { listener: ({ progress }: { progress: ModelProgress }) => void }): () => void {
  observers.add(listener);
  return () => observers.delete(listener);
}

export function reportModelProgress({ progress }: { progress: ModelProgress }): void {
  for (const listener of observers) {
    try {
      listener({ progress });
    } catch { /* A display failure must not interrupt generation. */ }
  }
}

export const TEST_ONLY = {
};
