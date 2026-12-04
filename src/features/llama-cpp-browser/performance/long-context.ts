import { longContextFixture } from './text-prompts';
import type { PerformanceStep, PerformanceTrial } from './types';

export function observeLongContext({ step, trial }: { step: PerformanceStep | undefined, trial: PerformanceTrial }) {
  if (step?.promptFixture !== longContextFixture.id) {
    return undefined;
  }
  const metrics = trial.summary?.performance;
  const usage = trial.output?.contextUsage;
  const promptTokens = usage?.inputTokens ?? metrics?.promptTokens;
  const inputContextSlots = usage?.inputContextSlots;
  const effectiveContextTokens = usage?.contextCapacityTokens ?? metrics?.contextTokens;
  const prefillDecodedTokens = metrics?.prefillDecodedTokens;
  const decodedTokens = metrics?.decodedTokens;
  const qsaPaddedKvRows = metrics?.gpuProfile?.distributions?.rows.reduce<number | undefined>(
    (maximum, { phase, record }) => phase === 'decode' && record.kind === 'qsa_t1' ? Math.max(maximum ?? 0, record.kv) : maximum,
    undefined,
  );
  const target = longContextFixture.minimumInputTokens;
  let reason: 'trial-incomplete' | 'input-unobserved' | 'input-below-target' | 'incomplete-prefill' | 'insufficient-decode' | undefined;
  switch (trial.status) {
  case 'running': case 'cancelled': case 'skipped': case 'failed': case 'interrupted':
    reason = 'trial-incomplete';
    break;
  case 'succeeded':
    if (promptTokens === undefined || inputContextSlots === undefined || effectiveContextTokens === undefined) {
      reason = 'input-unobserved';
    } else if (promptTokens < target || inputContextSlots < target || effectiveContextTokens <= inputContextSlots) {
      reason = 'input-below-target';
    } else if (prefillDecodedTokens !== promptTokens || (usage?.reusedInputTokens ?? metrics?.reusedTokens) !== 0) {
      reason = 'incomplete-prefill';
    } else if (decodedTokens === undefined || decodedTokens < longContextFixture.minimumDecodeTokens) {
      reason = 'insufficient-decode';
    }
    break;
  default: {
    const exhaustive: never = trial.status;
    throw new Error(String(exhaustive));
  }
  }
  return {
    fixtureId: step.promptFixture,
    status: reason === undefined ? 'confirmed' as const : 'unconfirmed' as const,
    reason,
    targetInputTokens: target,
    minimumDecodeTokens: longContextFixture.minimumDecodeTokens,
    requestedContextTokens: trial.options.contextTokens,
    effectiveContextTokens,
    promptTokens,
    inputContextSlots,
    prefillDecodedTokens,
    decodedTokens,
    qsaPaddedKvRows,
  };
}

export const TEST_ONLY = {
};
