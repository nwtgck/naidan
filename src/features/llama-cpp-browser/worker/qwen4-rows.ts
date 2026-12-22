import type { Core } from '@/features/llama-cpp-browser/runtime/core';
import type { LlamaContext, LlamaModel } from '@/features/llama-cpp-browser/runtime/native-handles';
import { LlamaCppBrowserError } from '@/features/llama-cpp-browser/types';
import type { Diagnostic } from '@/features/llama-cpp-browser/debug-log';
import type { LlamaSampler } from './chat-sampler';
import { supportsDeferredSingleToken } from './qwen4-single-token';

type Counters = Pick<NonNullable<Diagnostic['performance']>, 'modelMemoryPlacement' | 'qwen4Rows'>;
type Observation = NonNullable<Counters['qwen4Rows']>;

// One instance per request. A previous request may have been cancelled
// immediately before or after publication of the model's shared buffers.
export function createQwen4Rows({ core, model, context, prepare, allowSingleToken, counters }: {
  core: Core, model: LlamaModel, context: LlamaContext,
  prepare: NonNullable<Core['prepareQwen4Rows']>, allowSingleToken: boolean, counters: Counters,
}) {
  const observation: Observation = { initial: 'failed' };
  let contextFailed = false;
  return {
    get contextFailed() {
      return contextFailed;
    },
    get needsPreparation() {
      return observation.initial === 'deferred';
    },
    get available() {
      return observation.initial === 'ready' || observation.initial === 'deferred';
    },
    get preferSingleToken() {
      return allowSingleToken && supportsDeferredSingleToken({
        placement: counters.modelMemoryPlacement,
        deferred: observation.initial === 'deferred',
      });
    },
    async inspect(): Promise<void> {
      counters.qwen4Rows = observation;
      contextFailed = true;
      const result = await prepare({ context, sampler: 0n });
      switch (result) {
      case 'ready': case 'deferred': case 'unavailable':
        observation.initial = result;
        contextFailed = false;
        return;
      case 'busy': case 'cancelled': case 'unsupported-sampler':
        throw new LlamaCppBrowserError({ code: 'runtime-error', details: 'Invalid Qwen4 row query result.' });
      default: {
        const exhaustive: never = result;
        throw new Error(String(exhaustive));
      }
      }
    },
    async activate({ sampler }: { sampler: LlamaSampler }): Promise<boolean> {
      // Never let a stale placement report survive a cancelled or failed upload.
      observation.placementBefore = counters.modelMemoryPlacement;
      counters.modelMemoryPlacement = undefined;
      observation.preparation = 'failed';
      contextFailed = true;
      const result = await prepare({ context, sampler });
      switch (result) {
      case 'deferred':
        throw new LlamaCppBrowserError({ code: 'runtime-error', details: 'Invalid Qwen4 row preparation result.' });
      case 'ready': case 'unavailable': case 'unsupported-sampler': case 'busy': case 'cancelled':
        observation.preparation = result;
        contextFailed = false;
        break;
      default: {
        const exhaustive: never = result;
        throw new Error(String(exhaustive));
      }
      }
      try {
        counters.modelMemoryPlacement = await core.readModelMemoryPlacement?.({ model });
      } catch { /* Missing placement evidence cannot affect sampling. */ }
      switch (result) {
      case 'cancelled': throw new LlamaCppBrowserError({ code: 'aborted' });
      case 'busy': throw new LlamaCppBrowserError({ code: 'busy' });
      case 'ready': return true;
      case 'unavailable': case 'unsupported-sampler': return false;
      default: {
        const exhaustive: never = result;
        throw new Error(String(exhaustive));
      }
      }
    },
  };
}

export const TEST_ONLY = {
};
