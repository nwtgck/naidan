import type { BrowserInferenceWorkerEngine } from '@/01-models/types';

/** Synchronous Wasm can finish a load through microtasks while a Stop
 * message is queued. Give the worker one task turn before committing the
 * new owner. Cache hits and the generation loop never wait here. */
export function yieldBeforeModelReady(): Promise<void> {
  return new Promise(resolve => setTimeout(resolve, 0));
}

type WorkerHandle = {
  engine: BrowserInferenceWorkerEngine,
  stop: () => void | Promise<void>,
};

// Track physical workers and ports independently of model residency. Opening
// settings or stopping an empty engine must never instantiate a worker.
const workers = new Set<WorkerHandle>();
const listeners = new Set<() => void>();
const stopping = new Map<BrowserInferenceWorkerEngine, Promise<void>>();
const acceptedWork = new Map<BrowserInferenceWorkerEngine, AbortController>();

function notify(): void {
  for (const listener of listeners) {
    try {
      listener();
    } catch { /* A settings observer cannot interrupt worker lifecycle changes. */ }
  }
}

/** Queued calls accepted before Force stop must not start a replacement. */
export function captureInferenceWorkerStop({ engine }: { engine: BrowserInferenceWorkerEngine }): AbortSignal {
  let controller = acceptedWork.get(engine);
  if (!controller) {
    controller = new AbortController();
    acceptedWork.set(engine, controller);
  }
  return controller.signal;
}

export function subscribeInferenceWorkerLifetime({ listener }: { listener: () => void }): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function registerInferenceWorker({ engine, stop }: { engine: BrowserInferenceWorkerEngine, stop: () => void | Promise<void> }): () => void {
  const handle = { engine, stop };
  workers.add(handle);
  notify();
  return () => {
    if (workers.delete(handle)) {
      notify();
    }
  };
}

export function inferenceWorkerState({ engine }: { engine: BrowserInferenceWorkerEngine }): 'stopped' | 'running' | 'stopping' {
  if (stopping.has(engine)) {
    return 'stopping';
  }
  return Array.from(workers).some(worker => worker.engine === engine) ? 'running' : 'stopped';
}

export function forceStopInferenceWorkers({ engine }: { engine: BrowserInferenceWorkerEngine }): Promise<void> {
  const current = stopping.get(engine);
  if (current) {
    return current;
  }
  // Capture just the workers that existed at the click. A later request may
  // legitimately start a new worker while another port is acknowledging shutdown.
  const targets = Array.from(workers).filter(worker => worker.engine === engine);
  const pending = Promise.resolve().then(async () => {
    const results = await Promise.allSettled(targets.map(async worker => {
      if (workers.has(worker)) {
        await worker.stop();
      }
    }));
    const failure = results.find(result => result.status === 'rejected');
    if (failure) {
      throw failure.reason;
    }
  }).finally(() => {
    stopping.delete(engine);
    notify();
  });
  stopping.set(engine, pending);
  const previous = acceptedWork.get(engine);
  acceptedWork.delete(engine);
  previous?.abort();
  notify();
  return pending;
}

export const TEST_ONLY = {
};
