import { observedModelExecution } from './model-execution';
import { gpuProfilingProfile } from '@/features/llama-cpp-browser/types';
import { gpuProfilePhaseSchema } from './gpu-profile-schema';
import type { PerformanceSnapshot, PerformanceTrial, PerformanceStep } from './types';

export function isGpuProfileTrial({ trial, snapshot, stepsById }: { trial: PerformanceTrial, snapshot: PerformanceSnapshot, stepsById?: ReadonlyMap<string, PerformanceStep> }): boolean {
  return trial.lane === 'gpu-profile' || trial.options.profile === gpuProfilingProfile
    || trial.summary?.profile === gpuProfilingProfile
    || (stepsById ? stepsById.get(trial.stepId) : snapshot.plan.steps.find(step => step.id === trial.stepId))?.lane === 'gpu-profile'
    || trial.summary?.performance?.gpuProfile !== undefined;
}

/** Rankings are request- and phase-local. Never merge warm-up, placement,
 * different tensor grids or another model into an apparently precise average. */
export function* summarizeGpuProfiles({ snapshot, stepsById }: { snapshot: PerformanceSnapshot, stepsById: ReadonlyMap<string, PerformanceStep> }) {
  for (const trial of snapshot.trials) {
    if (!isGpuProfileTrial({ trial, snapshot, stepsById })) {
      continue;
    }
    const step = stepsById.get(trial.stepId);
    const profile = trial.summary?.performance?.gpuProfile;
    yield {
      attemptId: trial.id,
      modelExecution: observedModelExecution({ summary: trial.summary }),
      stepId: trial.stepId,
      modelIndex: trial.modelIndex,
      lane: trial.lane ?? step?.lane,
      requestedProfile: trial.options.profile,
      observedProfile: trial.summary?.profile,
      scenario: step?.scenario,
      position: step?.position,
      status: trial.status,
      exclusion: trial.exclusion,
      interruption: trial.interruption,
      runtimeSegment: trial.runtimeSegment,
      observationStatus: profile?.status ?? 'missing',
      requestedSchedule: step?.gpuProfileProduction ? 'production' : undefined,
      observedSchedule: profile?.schedule,
      readbacks: profile?.readbacks,
      computePassTimeline: profile?.computePassTimeline,
      decodeTimeline: profile?.decodeTimeline,
      phases: gpuProfilePhaseSchema.options.map(phase => {
        const rows = profile?.rows.filter(row => row.phase === phase) ?? [];
        const retainedGpuMs = rows.reduce((sum, row) => sum + row.totalGpuMs, 0);
        return {
          phase,
          retainedGpuMs,
          rows: rows.toSorted((a, b) => b.totalGpuMs - a.totalGpuMs).map(row => ({
            ...row,
            // This is a share of retained observations, NOT of request wall time.
            shareOfRetainedPhaseGpuTime: retainedGpuMs > 0 ? row.totalGpuMs / retainedGpuMs : undefined,
            amortizedDispatchMs: row.dispatches > 0 ? row.totalGpuMs / row.dispatches : undefined,
          })),
        };
      }),
    };
  }
}

export const TEST_ONLY = {
};
