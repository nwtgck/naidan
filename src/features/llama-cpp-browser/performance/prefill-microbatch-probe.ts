import { z } from 'zod';
import { diagnosticMicrobatchWidthSchema, diagnosticMicrobatchWidths } from './prefill-batch-schema';
import { libraryPrompt, longContextFixture, longContextPrompt } from './text-prompts';
import type { PerformanceStep, PerformanceTrial } from './types';

export const prefillMicrobatchProbeSchema = z.strictObject({
  stage: z.enum(['screen', 'long-reference', 'long-candidate']),
  width: diagnosticMicrobatchWidthSchema,
});

export const prefillScreenPrompt = libraryPrompt({ weeks: 20 });

export function prefillMicrobatchSteps({ maxTokens }: { maxTokens: number }) {
  const screen = diagnosticMicrobatchWidths.map(width => ({
    scenario: 'short' as const,
    prompt: prefillScreenPrompt,
    maxTokens: 1,
    prefillMicrobatch: { stage: 'screen' as const, width },
  }));
  const long = ([64, 256] as const).map(width => ({
    scenario: 'long' as const,
    prompt: longContextPrompt(),
    promptFixture: longContextFixture.id,
    maxTokens: Math.min(maxTokens, longContextFixture.maximumOutputTokens),
    prefillMicrobatch: { stage: 'long-candidate' as const, width },
  }));
  return [...screen, ...long];
}

// Treat the short runs as screening. Only one different width can proceed to
// the full fixture, and only if the same runtime actually processed the same
// work at the requested width. The longer run is the independent comparison.
export function selectLongPrefillMicrobatch({ steps, trialsByStep, runtimeSegment }: {
  steps: PerformanceStep[], trialsByStep: ReadonlyMap<string, PerformanceTrial>, runtimeSegment: number,
}): 64 | 256 | undefined {
  const observations = new Map<number, { elapsedMs: number, conditions: string }>();
  for (const step of steps) {
    const probe = step.prefillMicrobatch;
    if (!probe) {
      continue;
    }
    switch (probe.stage) {
    case 'long-reference': case 'long-candidate':
      continue;
    case 'screen': break;
    default: {
      const exhaustive: never = probe.stage;
      throw new Error(String(exhaustive));
    }
    }
    const trial = trialsByStep.get(step.id);
    const metrics = trial?.summary?.performance;
    const elapsedMs = metrics?.stages.find(stage => stage.stage === 'prefill-decode')?.elapsedMs;
    if (trial?.status !== 'succeeded' || !trial.output || trial.hiddenObserved || trial.runtimeSegment !== runtimeSegment
      || trial.exclusion.some(reason => reason !== 'instrumented') || metrics?.prefillMicrobatch?.effective !== probe.width
      || metrics.prefillMicrobatch.requested !== probe.width || metrics.reusedTokens !== 0 || metrics.prefillDecodeCalls < 2
      || metrics.promptTokens !== metrics.prefillDecodedTokens || elapsedMs === undefined || elapsedMs <= 0) {
      continue;
    }
    const conditions = JSON.stringify([
      metrics.prefillDecodedTokens, metrics.contextTokens, metrics.prefillBatchTokens, trial.summary?.profile,
      metrics.modelMemoryPlacement?.plePlacement, metrics.modelMemoryPlacement?.pleBytes,
      trial.output.finishReason, trial.output.content, trial.output.reasoningContent,
    ]);
    observations.set(probe.width, { elapsedMs, conditions });
  }
  const reference = observations.get(128);
  if (!reference) {
    return undefined;
  }
  return ([64, 256] as const).flatMap(width => {
    const candidate = observations.get(width);
    return candidate?.conditions === reference.conditions && candidate.elapsedMs <= reference.elapsedMs * 0.95
      ? [{ width, elapsedMs: candidate.elapsedMs }] : [];
  }).sort((a, b) => a.elapsedMs - b.elapsedMs)[0]?.width;
}

export const TEST_ONLY = {
};
