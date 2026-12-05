import type { Core } from '@/features/llama-cpp-browser/runtime/core';
import type { Diagnostic } from '@/features/llama-cpp-browser/debug-log';
import type { LlamaContext } from '@/features/llama-cpp-browser/runtime/native-handles';
import { LlamaCppBrowserError } from '@/features/llama-cpp-browser/types';
import type { LlamaSampler } from './chat-sampler';

type NativeWindow = NonNullable<Core['qwen4Window']>;

export function createQwen4DecodeWindow({ core, native, ranked, context, batch, sampler, output, capacity, checkCancelled, publish, observation }: {
  core: Core,
  native: NativeWindow,
  ranked: NativeWindow['ranked'],
  context: LlamaContext,
  batch: Parameters<NativeWindow['decode']>[0]['batch'],
  sampler: LlamaSampler,
  output: bigint,
  capacity: number,
  checkCancelled: () => void,
  publish: ({ tokens }: { tokens: number[] }) => void,
  observation: NonNullable<Diagnostic['performance']>['qwen4DecodeWindow'],
}) {
  let ticket = 0n;
  let ids: number[] = [];
  let requested = 0;
  let evaluated = 0;
  let sampled = 0;
  let accepted = 0;
  let hits = 0;
  let retryIn = 0;
  let retryDelay = 4;
  let contextFailed = false;

  function invalid(): LlamaCppBrowserError {
    return new LlamaCppBrowserError({ code: 'runtime-error', details: 'Invalid Qwen4 decode window.' });
  }

  async function settle({ commit }: { commit: boolean }): Promise<void> {
    if (ticket === 0n || contextFailed) {
      return;
    }
    const owned = ticket;
    // An uncertain completion must retire the context. The ticket is never
    // submitted twice, even if the ABI call rejects after committing.
    ticket = 0n;
    const count = commit ? accepted : 0;
    try {
      const status = await native.finish({ context, ticket: owned, sampled: commit ? sampled : 0, accepted: count, commit });
      if (commit && status === -2) {
        throw new LlamaCppBrowserError({ code: 'aborted' });
      }
      if (status !== count) {
        throw invalid();
      }
    } catch (error) {
      contextFailed = true;
      throw error;
    }
    if (!commit) {
      contextFailed = true;
      if (observation) {
        observation.discarded++;
      }
      return;
    }
    if (observation) {
      observation.accepted += count;
      observation.maximumAccepted = Math.max(observation.maximumAccepted, count);
    }
    checkCancelled();
    if (count) {
      publish({ tokens: ids.slice(0, count) });
    }
    hits = count === requested && sampled > count ? Math.min(2, hits + 1) : 0;
  }

  return {
    settle,
    get contextFailed() {
      return contextFailed;
    },
    get pending() {
      return ticket !== 0n;
    },
    sample() {
      if (ticket === 0n) {
        return undefined;
      }
      return ranked ? ranked.sample({ context, ticket, sampler, ordinal: sampled }) : ids[sampled];
    },
    shouldStart() {
      if (retryIn > 0) {
        retryIn--;
        return false;
      }
      return true;
    },
    async decode({ maximumEvaluated }: { maximumEvaluated: number }): Promise<number> {
      const limit = Math.min(capacity, maximumEvaluated, hits === 2 ? 3 : 1);
      requested = limit;
      ids = [];
      evaluated = sampled = accepted = 0;
      core.bytes({ pointer: output, length: native.resultSize }).fill(0);
      let status: number;
      if (observation) {
        observation.attempts++;
      }
      try {
        try {
          status = await (ranked ?? native).decode({ context, batch, sampler, limit, output });
        } finally {
          // Native can publish an owned ticket before trapping, and suspension
          // can replace the heap. Reacquire the view before checking status.
          ticket = native.ticket({ output });
          if (ticket !== 0n && observation) {
            observation.tickets++;
          }
        }
      } catch (error) {
        contextFailed = ticket === 0n;
        throw error;
      }
      if (status !== 0) {
        // Cancellation can restore the GPU rows but leave this context
        // blocked before publishing a ticket.
        contextFailed = (status === 2 || status < -1) && ticket === 0n;
        return status;
      }
      if (ticket === 0n) {
        hits = 0;
        retryIn = retryDelay;
        retryDelay = Math.min(16, retryDelay * 2);
        return status;
      }
      const result = native.read({ output });
      if (!Number.isSafeInteger(result.evaluated) || result.evaluated < 0 || result.evaluated > limit
        || result.ids.length <= result.evaluated
        || result.ids.slice(0, result.evaluated + Number(ranked === undefined)).some(id => !Number.isSafeInteger(id) || id < 0)
        || (ranked && result.ids[result.evaluated] !== -1)) {
        throw invalid();
      }
      retryDelay = 4;
      ids = result.ids;
      evaluated = result.evaluated;
      if (observation) {
        observation.evaluated += evaluated;
      }
      return status;
    },
    consume({ token, continuing }: { token: number, continuing: boolean }): boolean {
      const proposed = sampled < evaluated;
      const matches = proposed && token === ids[sampled];
      const staged = continuing && matches;
      if (observation?.ranked && proposed && !matches) {
        observation.ranked.mismatches++;
      }
      sampled++;
      if (staged) {
        accepted++;
      }
      return staged;
    },
  };
}

export const TEST_ONLY = {
};
