import { maxPromptLookupReplayTokens, promptLookupCandidateLimits, promptLookupModes } from '@/features/llama-cpp-browser/prompt-lookup-mode';
import type { Diagnostic } from '@/features/llama-cpp-browser/debug-log';
import { lookupPromptContinuation, promptLookupWindow } from './prompt-lookup-verification';

type Replay = NonNullable<NonNullable<Diagnostic['performance']>['promptLookupReplay']>;

/** Replay predictions on the observed decoded prefix once profiling has ended. */
export function replayPromptLookup({ tokens, promptTokens, decodedTokens, maximumTokens }: {
  tokens: readonly number[], promptTokens: number, decodedTokens: number, maximumTokens: number,
}): Replay | undefined {
  if (decodedTokens === 0 || tokens.length !== promptTokens + decodedTokens || decodedTokens > maximumTokens) {
    return undefined;
  }
  const replayedTokens = Math.min(decodedTokens, maxPromptLookupReplayTokens);
  const end = promptTokens + replayedTokens;
  // A match at the lookback boundary still needs its two preceding tokens.
  const prefixStart = Math.max(0, promptTokens - promptLookupWindow - 2);
  const policies: Replay['policies'] = [];
  for (const mode of promptLookupModes) {
    for (const policy of ['recent', 'corroborated'] as const) {
      const history = tokens.slice(prefixStart, promptTokens);
      const buckets = new Map<string, Replay['policies'][number]['rounds'][number]>();
      let rejected = false;
      let pendingCandidates = 0;
      for (let i = promptTokens; i < end;) {
        const limit = Math.min(promptLookupCandidateLimits[mode], maximumTokens - (i - promptTokens) - 2);
        const candidates: readonly number[] = limit > 0 ? lookupPromptContinuation({
          tokens: history,
          seed: tokens[i]!,
          limit,
          requireCorroboration: rejected || policy === 'corroborated',
        }) : [];
        const proposed = candidates.length;
        let accepted = 0;
        while (accepted < proposed && i + 1 + accepted < end && candidates[accepted] === tokens[i + 1 + accepted]) {
          accepted++;
        }
        const next = i + 1 + accepted;
        rejected = accepted < proposed && next < end;
        pendingCandidates = next === end ? proposed - accepted : 0;
        const key = `${proposed}/${accepted}`;
        const bucket = buckets.get(key);
        if (bucket) {
          bucket.count++;
        } else {
          buckets.set(key, { proposed, accepted, count: 1 });
        }
        for (; i < next; i++) {
          history.push(tokens[i]!);
        }
      }
      policies.push({ mode, policy, pendingCandidates, rounds: [...buckets.values()] });
    }
  }
  return { decodedTokens, replayedTokens, policies };
}

export const TEST_ONLY = {
};
