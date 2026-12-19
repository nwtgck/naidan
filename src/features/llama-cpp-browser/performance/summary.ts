import { observedModelExecution, modelExecutionIdentity, observedQwen4Optimization } from './model-execution';
import type { ModelExecution } from './model-execution-schema';
import { isGpuProfileTrial } from './gpu-profile-summary';
import { q2PlacementForLane } from './plan';
import { swaCacheModeForLane } from './swa-cache';
import { matchesPlannedSampling, type PerformanceSnapshot, type PerformanceStep, type PerformanceTrial } from './types';

export function trialRates({ trial }: { trial: PerformanceTrial }) {
  const metrics = trial.summary?.performance;
  const start = metrics?.firstNonEogSampleMs, end = metrics?.lastNonEogSampleMs;
  const tokens = metrics?.nonEogTokens;
  const prefillMs = metrics?.stages.find(stage => stage.stage === 'prefill-decode')?.elapsedMs;
  return {
    generationTokensPerSecond: tokens !== undefined && tokens > 1 && start !== undefined && end !== undefined && end > start
      ? (tokens - 1) * 1000 / (end - start) : undefined,
    prefillTokensPerSecond: metrics?.input !== 'multimodal' && prefillMs !== undefined && prefillMs > 0 && metrics?.prefillDecodedTokens
      ? metrics.prefillDecodedTokens * 1000 / prefillMs : undefined,
  };
}

function median({ values }: { values: number[] }): number | undefined {
  if (!values.length) {
    return undefined;
  }
  const sorted = values.toSorted((a, b) => a - b);
  const middle = Math.floor(sorted.length / 2);
  return sorted.length % 2 ? sorted[middle] : (sorted[middle - 1]! + sorted[middle]!) / 2;
}

/** Partition by effective context/batch, finish reason and actual work. Never
 * average an allocation fallback or a shortened answer into another condition. */
export function summarizePerformance({ snapshot }: { snapshot: PerformanceSnapshot }) {
  const stepsById = new Map(snapshot.plan.steps.map(step => [step.id, step]));
  const trialsByStep = new Map(snapshot.trials.toReversed().map(trial => [trial.stepId, trial]));
  const groups = new Map<string, { modelExecution: ModelExecution | undefined, modelIndex: number, memoryPolicyVariant?: NonNullable<PerformanceStep['memoryPolicyVariant']>, memoryPolicy?: NonNullable<PerformanceTrial['options']['memoryPolicy']>, chatSamplingProbe?: true, prefillMicrobatch?: NonNullable<PerformanceStep['prefillMicrobatch']> & { effective: number | undefined }, q2Placement?: 'baseline' | 'gpu', swaCacheMode?: 'full' | 'compact', promptLookup?: NonNullable<PerformanceStep['promptLookup']>, runtimeSegment: number, runtimeRestarted: boolean, scenario: string, position: string, profile: string, workerMode: PerformanceTrial['workerMode'], contextTokens: number | undefined,
    batchTokens: number | undefined, finishReason: string | undefined, parentFinishReason: string | undefined, promptTokens: number | undefined,
    reusedTokens: number | undefined, generatedTokens: number | undefined, vision: { fixtureSha256: string | undefined, residency: 'cold' | 'warm', storage: NonNullable<NonNullable<PerformanceTrial['summary']>['performance']>['visionStorage'], files: NonNullable<NonNullable<NonNullable<PerformanceTrial['summary']>['performance']>['vision']>['files'] | undefined } | undefined, trials: PerformanceTrial[] }>();
  for (const trial of snapshot.trials) {
    const step = stepsById.get(trial.stepId);
    if (!step || step.role !== 'measurement' || isGpuProfileTrial({ trial, snapshot, stepsById }) || trial.status !== 'succeeded' || trial.exclusion.length) {
      continue;
    }
    const metrics = trial.summary?.performance;
    const q2Placement = q2PlacementForLane({ lane: step.lane });
    const swaCacheMode = swaCacheModeForLane({ lane: step.lane });
    const condition = {
      modelExecution: observedModelExecution({ summary: trial.summary }),
      modelIndex: trial.modelIndex,
      ...(step.memoryPolicyVariant === undefined ? {} : { memoryPolicyVariant: step.memoryPolicyVariant }),
      ...(trial.options.memoryPolicy === undefined ? {} : { memoryPolicy: trial.options.memoryPolicy }),
      ...(step.chatSamplingProbe === true ? { chatSamplingProbe: true as const } : {}),
      ...(step.prefillMicrobatch === undefined ? {} : { prefillMicrobatch: { ...step.prefillMicrobatch, effective: metrics?.prefillMicrobatch?.effective } }),
      ...(q2Placement === undefined ? {} : { q2Placement }),
      ...(swaCacheMode === undefined ? {} : { swaCacheMode }),
      ...(step.promptLookup === undefined ? {} : { promptLookup: step.promptLookup }),
      runtimeSegment: trial.runtimeSegment ?? 0,
      runtimeRestarted: trial.warnings.includes('runtime-restarted'),
      scenario: step.vision ? `image-${step.vision.residency}` : step.scenario,
      position: step.position,
      profile: trial.summary?.profile ?? trial.options.profile,
      workerMode: trial.workerMode,
      contextTokens: metrics?.contextTokens,
      batchTokens: metrics?.prefillBatchTokens,
      finishReason: trial.output?.finishReason,
      parentFinishReason: step.dependsOn === undefined ? undefined : trialsByStep.get(step.dependsOn)?.output?.finishReason,
      promptTokens: metrics?.promptTokens,
      reusedTokens: metrics?.reusedTokens,
      generatedTokens: metrics?.nonEogTokens,
      vision: step.vision ? { fixtureSha256: snapshot.plan.visionFixture?.sha256, residency: step.vision.residency, storage: metrics?.visionStorage ?? trial.visionAdmission?.diagnostic.storage, files: metrics?.vision?.files } : undefined,
    };
    const key = JSON.stringify({ ...condition, modelExecution: modelExecutionIdentity({ execution: condition.modelExecution }) });
    const group = groups.get(key) ?? { ...condition, trials: [] };
    group.trials.push(trial);
    groups.set(key, group);
  }
  return Array.from(groups.values(), ({ trials, ...condition }) => ({
    ...condition,
    count: trials.length,
    medianFirstReceivedMs: median({ values: trials.flatMap(trial => trial.firstReceivedMs === undefined ? [] : [trial.firstReceivedMs]) }),
    medianElapsedMs: median({ values: trials.flatMap(trial => trial.elapsedMs === undefined ? [] : [trial.elapsedMs]) }),
    medianGenerationTokensPerSecond: median({
      values: trials.flatMap(trial => {
        const value = trialRates({ trial }).generationTokensPerSecond;
        return value === undefined ? [] : [value];
      }),
    }),
  }));
}

/** A successful request can reload changed local files or retry allocation.
 * Preserve its measurements, but do not treat it as an unchanged warm sample.
 * The recorder has no dropped count: reaching its cap cannot certify coverage. */
function warmPreparationEvidence({ trial, position }: { trial: PerformanceTrial, position: 'before' | 'after' }) {
  const events = trial.summary?.performance?.preparationEvents;
  const reasons: string[] = [], uncertainties: string[] = [];
  if (trial.warnings.includes('runtime-restarted')) {
    reasons.push(`${position}-runtime-restarted`);
  }
  if (events === undefined || !events.some(event => event.event === 'model-reused')) {
    uncertainties.push(`${position}-model-reuse-unconfirmed`);
  }
  if (events !== undefined && events.length >= 64) {
    uncertainties.push(`${position}-preparation-evidence-at-cap`);
  }
  if (events?.some(event => event.event === 'load-start' || event.event === 'load-complete')) {
    reasons.push(`${position}-model-reloaded`);
  }
  if (events?.some(event => event.event === 'context-retry')) {
    reasons.push(`${position}-context-retried`);
  }
  return { reasons, uncertainties };
}

/** An exploratory comparison, never a causal or significance claim. Preserve
 * both attempts and explain every rejected comparison instead of filtering by
 * which direction a result moved. */
export function performanceFindings({ snapshot }: { snapshot: PerformanceSnapshot }) {
  const stepsById = new Map(snapshot.plan.steps.map(step => [step.id, step]));
  const trialsByStep = new Map(snapshot.trials.toReversed().map(trial => [trial.stepId, trial]));
  const comparisonKey = ({ step }: { step: PerformanceStep }) => `${step.modelIndex}/${step.lane ?? 'standard'}/${step.qwen4Optimization ?? ''}/${step.memoryPolicyVariant ?? ''}/${step.repetition}`;
  const afterSteps = new Map(snapshot.plan.steps.filter(step => step.position === 'after' && step.lane !== 'gpu-profile').toReversed().map(step => [comparisonKey({ step }), step]));
  return snapshot.plan.steps.filter(step => step.position === 'before' && step.lane !== 'gpu-profile').map(beforeStep => {
    const afterStep = afterSteps.get(comparisonKey({ step: beforeStep }));
    const q2Placement = q2PlacementForLane({ lane: beforeStep.lane });
    const swaCacheMode = swaCacheModeForLane({ lane: beforeStep.lane });
    const before = trialsByStep.get(beforeStep.id);
    const after = afterStep ? trialsByStep.get(afterStep.id) : undefined;
    const reasons: string[] = [], uncertainties: string[] = [];
    if (!before || !after) {
      reasons.push('missing-attempt');
    }
    if (before && after) {
      const beforeExecution = observedModelExecution({ summary: before.summary }), afterExecution = observedModelExecution({ summary: after.summary });
      if (!beforeExecution || !afterExecution) {
        uncertainties.push('model-execution-unconfirmed');
      }
      if (modelExecutionIdentity({ execution: beforeExecution }) !== modelExecutionIdentity({ execution: afterExecution })) {
        reasons.push('different-model-execution');
      }
      for (const preparation of [warmPreparationEvidence({ trial: before, position: 'before' }), warmPreparationEvidence({ trial: after, position: 'after' })]) {
        reasons.push(...preparation.reasons);
        uncertainties.push(...preparation.uncertainties);
      }
      if (before.status !== 'succeeded' || after.status !== 'succeeded') {
        reasons.push('unsuccessful-attempt');
      }
      if (before.exclusion.length || after.exclusion.length || isGpuProfileTrial({ trial: before, snapshot, stepsById }) || isGpuProfileTrial({ trial: after, snapshot, stepsById })) {
        reasons.push('excluded-attempt');
      }
      if ((before.runtimeSegment ?? 0) !== (after.runtimeSegment ?? 0)) {
        reasons.push('different-runtime-segment');
      }
      if (before.workerMode !== after.workerMode) {
        reasons.push('different-or-unconfirmed-worker-mode');
      }
      const a = before.summary?.performance, b = after.summary?.performance;
      if (!a || !b) {
        reasons.push('missing-summary');
      } else {
        for (const field of ['contextTokens', 'prefillBatchTokens', 'promptTokens', 'reusedTokens', 'nonEogTokens'] as const) {
          if (a[field] === undefined || b[field] === undefined || a[field] !== b[field]) {
            reasons.push(`different-or-missing-${field}`);
          }
        }
      }
      if (JSON.stringify(before.input) !== JSON.stringify(after.input) || JSON.stringify(before.options) !== JSON.stringify(after.options)) {
        reasons.push('different-input-or-options');
      }
      if (JSON.stringify(beforeStep.sampling) !== JSON.stringify(afterStep?.sampling)
        || !matchesPlannedSampling({ planned: beforeStep.sampling, observed: a?.sampling })
        || !matchesPlannedSampling({ planned: afterStep?.sampling, observed: b?.sampling })) {
        reasons.push('different-or-unconfirmed-sampling');
      }
      if (before.output?.content !== after.output?.content || before.output?.reasoningContent !== after.output?.reasoningContent || JSON.stringify(before.output?.toolCalls) !== JSON.stringify(after.output?.toolCalls)) {
        reasons.push('different-generated-output');
      }
      if (before.output?.finishReason !== after.output?.finishReason) {
        reasons.push('different-finish-reason');
      }
    }
    const a = before ? trialRates({ trial: before }).generationTokensPerSecond : undefined;
    const b = after ? trialRates({ trial: after }).generationTokensPerSecond : undefined;
    if (a === undefined || b === undefined || a <= 0) {
      reasons.push('insufficient-output-for-rate');
    }
    return {
      modelIndex: beforeStep.modelIndex,
      ...(beforeStep.memoryPolicyVariant === undefined ? {} : { memoryPolicyVariant: beforeStep.memoryPolicyVariant }),
      qwen4OptimizationPlanned: beforeStep.qwen4Optimization ?? snapshot.plan.options.architectureOptimizations?.qwen4,
      beforeQwen4Optimization: observedQwen4Optimization({ summary: before?.summary }),
      afterQwen4Optimization: observedQwen4Optimization({ summary: after?.summary }),
      ...(q2Placement === undefined ? {} : { q2Placement }),
      ...(swaCacheMode === undefined ? {} : { swaCacheMode }),
      repetition: beforeStep.repetition,
      beforeAttempt: before?.id,
      beforeRuntimeSegment: before?.runtimeSegment,
      afterRuntimeSegment: after?.runtimeSegment,
      afterAttempt: after?.id,
      meaning: 'chronological-same-workload-comparison-not-a-causal-estimate',
      reasons,
      uncertainties,
      beforeTokensPerSecond: a,
      afterTokensPerSecond: b,
      afterToBeforeRatio: !reasons.length && a !== undefined && b !== undefined ? b / a : undefined,
    };
  });
}

/** Pair complete ordinary-runtime trials with identical evaluated work. The
 * raw archive still retains rejected pairs and all profiling observations. */
export function summarizeQwen4Comparison({ snapshot }: { snapshot: PerformanceSnapshot }) {
  const order = snapshot.plan.settings.qwen4Comparison;
  if (order === undefined) {
    return undefined;
  }
  const stepsById = new Map(snapshot.plan.steps.map(step => [step.id, step]));
  const trials = new Map(snapshot.trials.map(trial => [trial.stepId, trial]));
  const workloadKey = ({ step }: { step: PerformanceStep }) =>
    JSON.stringify([step.modelIndex, step.lane, step.memoryPolicyVariant, step.scenario, step.position, step.repetition, step.vision]);
  const optimized = new Map(snapshot.plan.steps.filter(step => step.qwen4Optimization === 'enabled')
    .map(step => [workloadKey({ step }), step]));
  const pairs = snapshot.plan.steps.filter(step => step.lane === 'standard' && step.qwen4Optimization === 'disabled'
    && step.role === 'measurement' && step.scenario !== 'initial' && step.scenario !== 'placement').map(step => {
    const other = optimized.get(workloadKey({ step }));
    const baseline = trials.get(step.id), candidate = other === undefined ? undefined : trials.get(other.id);
    const reasons: string[] = [];
    if (!baseline || !candidate) {
      reasons.push('missing-attempt');
    } else {
      if (baseline.status !== 'succeeded' || candidate.status !== 'succeeded' || baseline.exclusion.length || candidate.exclusion.length
        || isGpuProfileTrial({ trial: baseline, snapshot, stepsById }) || isGpuProfileTrial({ trial: candidate, snapshot, stepsById })) {
        reasons.push('excluded-attempt');
      }
      if (baseline.summary?.profile !== 'webgpu-wasm64-jspi' || candidate.summary?.profile !== baseline.summary.profile
        || baseline.workerMode === undefined || baseline.workerMode !== candidate.workerMode) {
        reasons.push('different-or-missing-runtime');
      }
      const observedBaseline = observedQwen4Optimization({ summary: baseline.summary });
      const observedCandidate = observedQwen4Optimization({ summary: candidate.summary });
      if (observedBaseline?.requested !== 'disabled' || observedBaseline.selected !== 'disabled'
        || observedCandidate?.requested !== 'enabled' || observedCandidate.selected !== 'enabled') {
        reasons.push('qwen4-optimization-unconfirmed');
      }
      if (baseline.runtimeSegment !== candidate.runtimeSegment || baseline.warnings.includes('runtime-restarted') || candidate.warnings.includes('runtime-restarted')) {
        reasons.push('runtime-restarted');
      }
      const a = baseline.summary?.performance, b = candidate.summary?.performance;
      for (const field of ['contextTokens', 'prefillBatchTokens', 'promptTokens', 'reusedTokens', 'nonEogTokens'] as const) {
        if (a?.[field] === undefined || a[field] !== b?.[field]) {
          reasons.push(`different-or-missing-${field}`);
        }
      }
      if (JSON.stringify(step.sampling) !== JSON.stringify(other?.sampling)
        || !matchesPlannedSampling({ planned: step.sampling, observed: a?.sampling })
        || !matchesPlannedSampling({ planned: other?.sampling, observed: b?.sampling })
        || JSON.stringify(a?.sampling) !== JSON.stringify(b?.sampling)
        || JSON.stringify(baseline.input) !== JSON.stringify(candidate.input)
        || JSON.stringify(baseline.tools) !== JSON.stringify(candidate.tools)) {
        reasons.push('different-input-or-sampling');
      }
      if (baseline.output?.finishReason !== candidate.output?.finishReason || baseline.output?.content !== candidate.output?.content
        || baseline.output?.reasoningContent !== candidate.output?.reasoningContent
        || JSON.stringify(baseline.output?.toolCalls) !== JSON.stringify(candidate.output?.toolCalls)) {
        reasons.push('different-generated-output');
      }
    }
    const baselineRate = baseline && trialRates({ trial: baseline }).generationTokensPerSecond;
    const optimizedRate = candidate && trialRates({ trial: candidate }).generationTokensPerSecond;
    if (baselineRate === undefined || optimizedRate === undefined || baselineRate <= 0) {
      reasons.push('insufficient-output-for-rate');
    }
    return {
      modelIndex: step.modelIndex,
      ...(step.memoryPolicyVariant === undefined ? {} : { memoryPolicyVariant: step.memoryPolicyVariant }),
      scenario: step.scenario,
      position: step.position,
      repetition: step.repetition,
      vision: step.vision?.residency,
      sampling: step.sampling,
      baselineAttempt: baseline?.id,
      optimizedAttempt: candidate?.id,
      baselineTokensPerSecond: baselineRate,
      optimizedTokensPerSecond: optimizedRate,
      optimizedDecodePolicy: candidate?.summary?.performance?.qwen4DecodePolicy,
      optimizedDecodeWindow: candidate?.summary?.performance?.qwen4DecodeWindow,
      optimizedToBaselineRatio: !reasons.length && baselineRate !== undefined && optimizedRate !== undefined ? optimizedRate / baselineRate : undefined,
      reasons,
    };
  });
  return { order, pairs };
}

export const TEST_ONLY = {
};
