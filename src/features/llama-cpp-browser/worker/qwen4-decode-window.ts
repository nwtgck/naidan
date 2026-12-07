import type { Core } from '@/features/llama-cpp-browser/runtime/core';
import type { Diagnostic } from '@/features/llama-cpp-browser/debug-log';
import type { LlamaContext } from '@/features/llama-cpp-browser/runtime/native-handles';
import { LlamaCppBrowserError } from '@/features/llama-cpp-browser/types';
import type { LlamaSampler } from './chat-sampler';
import type { createQwen4WindowRoundObserver } from './qwen4-window-round-observer';
import type { Qwen4WindowRound } from '@/features/llama-cpp-browser/performance/qwen4-window-round-schema';

type NativeWindow = NonNullable<Core['qwen4Window']>;

export function createQwen4DecodeWindow({ core, native, ranked, context, batch, sampler, output, capacity, checkCancelled, publish, observation, readSampleOrdinal, rounds }: {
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
  readSampleOrdinal: (() => number) | undefined,
  rounds?: ReturnType<typeof createQwen4WindowRoundObserver>,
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

  function finishRound({ outcome, committedTokens }: { outcome: Qwen4WindowRound['outcome'], committedTokens: number | undefined }): void {
    rounds?.finish({ round: { outcome, requested, evaluated, sampled, accepted, committedTokens } });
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
      if (observation) {
        rounds?.beginSettle();
      }
      const status = await native.finish({ context, ticket: owned, sampled: commit ? sampled : 0, accepted: count, commit });
      if (commit && status === -2) {
        throw new LlamaCppBrowserError({ code: 'aborted' });
      }
      if (status !== count) {
        throw invalid();
      }
    } catch (error) {
      contextFailed = true;
      if (observation) {
        finishRound({ outcome: 'failed', committedTokens: undefined });
      }
      throw error;
    }
    if (!commit) {
      contextFailed = true;
      if (observation) {
        observation.discarded++;
        finishRound({ outcome: 'discarded', committedTokens: undefined });
      }
      return;
    }
    if (observation) {
      observation.accepted += count;
      observation.maximumAccepted = Math.max(observation.maximumAccepted, count);
      finishRound({ outcome: 'committed', committedTokens: 1 + count });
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
      let firstDecodeStartedAt: number | undefined;
      let firstAttempt: NonNullable<typeof observation>['firstAttempt'];
      if (observation) {
        observation.attempts++;
        rounds?.begin();
        if (observation.attempts === 1) {
          if (readSampleOrdinal) {
            firstAttempt = observation.firstAttempt = { sampleOrdinal: readSampleOrdinal(), requested: limit };
          }
          firstDecodeStartedAt = performance.now();
        }
      }
      try {
        try {
          status = await (ranked ?? native).decode({ context, batch, sampler, limit, output });
          if (firstAttempt) {
            firstAttempt.nativeStatus = status;
          }
        } finally {
          // Native can publish an owned ticket before trapping, and suspension
          // can replace the heap. Reacquire the view before checking status.
          ticket = native.ticket({ output });
          if (ticket !== 0n && observation) {
            observation.tickets++;
          }
          if (firstAttempt) {
            firstAttempt.ticket = ticket === 0n ? 'none' : 'published';
          }
          if (observation && firstDecodeStartedAt !== undefined) {
            const duration = performance.now() - firstDecodeStartedAt;
            if (Number.isFinite(duration) && duration >= 0) {
              observation.firstNativeDecodeMs = duration;
            }
          }
        }
      } catch (error) {
        contextFailed = ticket === 0n;
        if (observation && contextFailed) {
          finishRound({ outcome: 'failed', committedTokens: undefined });
        }
        throw error;
      } finally {
        if (observation) {
          rounds?.finishDecode();
        }
      }
      if (status !== 0) {
        // Cancellation can restore the GPU rows but leave this context
        // blocked before publishing a ticket.
        contextFailed = (status === 2 || status < -1) && ticket === 0n;
        if (observation && ticket === 0n) {
          finishRound({ outcome: 'failed', committedTokens: undefined });
        }
        return status;
      }
      if (ticket === 0n) {
        if (observation) {
          finishRound({ outcome: 'base-only', committedTokens: 1 });
        }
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
        if (firstAttempt) {
          firstAttempt.evaluated = evaluated;
        }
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
