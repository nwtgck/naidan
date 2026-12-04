import { LlamaCppBrowserError } from '@/features/llama-cpp-browser/types';
import { canReportModelId, type WorkerResolvedModel } from './model-transport-schema';
import { runtimeControlNow, type ReleaseLoadedModelResult } from './types';

type ReleaseTarget = { modelId: string, sourceScopeId: string };
type BoundaryResult = ReleaseLoadedModelResult | 'after-generation';
type Boundary = () => Promise<void> | undefined;
type PendingRelease = {
  target: ReleaseTarget,
  claim: () => boolean,
  finish: ({ result }: { result: 'busy' | 'after-generation' }) => void,
  completion: ReturnType<typeof Promise.withResolvers<BoundaryResult>>,
};

export function createIdleModelRelease() {
  let current: { model: WorkerResolvedModel, pending: Set<PendingRelease> } | undefined;

  function enqueue({ modelId, sourceScopeId, expiresAt, signal }: { modelId: string, sourceScopeId: string, expiresAt: number, signal: AbortSignal }): Promise<BoundaryResult> | undefined {
    const generation = current;
    if (!generation || (generation.model.modelId === modelId && canReportModelId({ files: generation.model.directory.files, sourceScopeId }))) {
      return;
    }
    const remaining = expiresAt - runtimeControlNow();
    if (remaining <= 0 || signal.aborted) {
      return Promise.resolve('busy');
    }
    const completion = Promise.withResolvers<BoundaryResult>();
    const finish = ({ result }: { result: 'busy' | 'after-generation' }) => {
      detach();
      completion.resolve(result);
    };
    const abort = () => finish({ result: 'busy' });
    const timer = setTimeout(abort, remaining);
    const detach = () => {
      generation.pending.delete(request);
      clearTimeout(timer);
      signal.removeEventListener('abort', abort);
    };
    const request = {
      target: { modelId, sourceScopeId },
      claim() {
        if (signal.aborted || expiresAt <= runtimeControlNow()) {
          finish({ result: 'busy' });
          return false;
        }
        detach();
        return true;
      },
      finish,
      completion,
    };
    generation.pending.add(request);
    signal.addEventListener('abort', abort, { once: true });
    return completion.promise;
  }

  async function run<T>({ model, signal, generate, release, recover }: {
    model: WorkerResolvedModel,
    signal: AbortSignal | undefined,
    generate: ({ boundary }: { boundary: Boundary }) => Promise<T>,
    release: ({ target }: { target: ReleaseTarget }) => Promise<BoundaryResult>,
    recover: () => Promise<void>,
  }): Promise<T> {
    const generation = { model, pending: new Set<PendingRelease>() };
    current = generation;
    let failed = false;
    async function drain(): Promise<void> {
      for (const request of [...generation.pending]) {
        if (!generation.pending.has(request)) {
          continue;
        }
        if (signal?.aborted) {
          return;
        }
        if (!request.claim()) {
          continue;
        }
        try {
          request.completion.resolve(await release({ target: request.target }));
        } catch (error) {
          request.completion.reject(error);
          failed = true;
          throw new LlamaCppBrowserError({ code: 'runtime-error', cause: error });
        }
      }
    }
    try {
      return await generate({ boundary: () => generation.pending.size ? drain() : undefined });
    } finally {
      current = undefined;
      for (const request of generation.pending) {
        request.finish({ result: failed ? 'busy' : 'after-generation' });
      }
      // The active request still has native cleanup after its last boundary.
      // Retire the invalidated runtime once that cleanup has finished.
      if (failed) {
        try {
          await recover();
        } catch { /* Preserve the original native error. */ }
      }
    }
  }
  return { enqueue, run };
}

export type IdleModelRelease = ReturnType<typeof createIdleModelRelease>;

// Export internal state and logic used only for testing here. Do not reference these in production logic.
// ESLint-required for TypeScript modules.
export const TEST_ONLY = {
};
