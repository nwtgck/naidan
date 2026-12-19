import type { MeasurementLane, PerformancePlan, PerformanceSnapshot } from './types';

type MeasurementKind = 'standard' | 'gpu-profile';
type ScopedExportKind = MeasurementKind | 'model';
type ScopedExportStatus = 'complete' | 'partial';
export type ScopedExport = { modelIndex: number, kind: ScopedExportKind };
type AvailableExport = ScopedExport & { modelId: string, status: ScopedExportStatus };
export type ScopedExportRow = { modelIndex: number, modelId: string, actions: AvailableExport[] };
export type ScopedExportProgress = {
  count: number,
  latest: AvailableExport | undefined,
  rows: ScopedExportRow[],
};
export type ScopedArchiveManifest = AvailableExport & {
  runStatus: PerformanceSnapshot['status'],
  lanes: MeasurementLane[],
};

export type FinishedPerformanceScope = {
  modelIndex: number,
  lane: MeasurementLane,
  finishedSteps: number,
  hasEvidence: boolean,
};

function measurementKind({ lane }: { lane: MeasurementLane | undefined }): MeasurementKind {
  switch (lane) {
  case 'gpu-profile': return 'gpu-profile';
  case 'standard': case 'q2-baseline': case 'q2-gpu': case 'swa-full': case 'swa-compact': case undefined: return 'standard';
  default: {
    const exhaustive: never = lane;
    throw new Error(String(exhaustive));
  }
  }
}

export function createScopedExportTracker({ plan }: { plan: PerformancePlan }) {
  const models = plan.models.map(model => ({
    modelId: model.modelId,
    modes: new Map<MeasurementKind, { planned: number, finished: number, hasEvidence: boolean }>(),
  }));
  for (const step of plan.steps) {
    const modes = models[step.modelIndex]?.modes;
    if (!modes) {
      continue;
    }
    const kind = measurementKind({ lane: step.lane });
    const mode = modes.get(kind) ?? { planned: 0, finished: 0, hasEvidence: false };
    mode.planned++;
    modes.set(kind, mode);
  }
  let latest: AvailableExport | undefined;

  function actionsFor({ modelIndex, ended }: { modelIndex: number, ended: boolean }): AvailableExport[] {
    const model = models[modelIndex];
    if (!model) {
      return [];
    }
    const { modelId, modes } = model;
    const actions: AvailableExport[] = [];
    for (const [kind, mode] of modes) {
      if (mode.finished === mode.planned) {
        actions.push({ modelIndex, modelId, kind, status: 'complete' });
      } else if (ended && mode.hasEvidence) {
        actions.push({ modelIndex, modelId, kind, status: 'partial' });
      }
    }
    if (modes.size > 1 && actions.length) {
      if (actions.length === modes.size && actions.every(action => action.status === 'complete')) {
        actions.push({ modelIndex, modelId, kind: 'model', status: 'complete' });
      } else if (ended) {
        actions.push({ modelIndex, modelId, kind: 'model', status: 'partial' });
      }
    }
    return actions;
  }

  return {
    record({ scope }: { scope: FinishedPerformanceScope }): boolean {
      const { modelIndex, lane, finishedSteps, hasEvidence } = scope;
      const kind = measurementKind({ lane });
      const mode = models[modelIndex]?.modes.get(kind);
      if (!mode) {
        return false;
      }
      mode.hasEvidence ||= hasEvidence;
      mode.finished += finishedSteps;
      if (mode.finished !== mode.planned) {
        return false;
      }
      latest = actionsFor({ modelIndex, ended: false }).at(-1);
      return true;
    },
    progress({ ended }: { ended: boolean }): ScopedExportProgress {
      const rows = models.flatMap(({ modelId }, modelIndex) => {
        const actions = actionsFor({ modelIndex, ended });
        return actions.length === 0 ? [] : [{ modelIndex, modelId, actions }];
      });
      return { count: rows.reduce((count, row) => count + row.actions.length, 0), latest, rows };
    },
  };
}

/** The runner no longer mutates evidence in closed scopes. Only allocate new
 * containers and remap local references, leaving large trial payloads shared. */
export function captureScopedArchive({ snapshot, selection }: {
  snapshot: PerformanceSnapshot, selection: AvailableExport,
}): { snapshot: PerformanceSnapshot, scope: ScopedArchiveManifest } {
  const { modelIndex, kind } = selection;
  const model = snapshot.plan.models[modelIndex];
  if (!model) {
    throw new Error('Unknown model for diagnostic export');
  }
  const steps = snapshot.plan.steps.filter(step => step.modelIndex === modelIndex
    && (kind === 'model' || measurementKind({ lane: step.lane }) === kind));
  const stepIds = new Set(steps.map(step => step.id));
  const lanes = [...new Set(steps.map(step => step.lane ?? 'standard'))];
  const { execution, plan, status, environment, trials, modelErrors, q8KernelDiagnostic: _q8KernelDiagnostic, ...unhandled } = snapshot;
  unhandled satisfies Record<PropertyKey, never>;
  const capturedTrials = trials.filter(trial => stepIds.has(trial.stepId)).map(trial => ({ ...trial, modelIndex: 0 }));
  const intervals = execution?.intervals.filter(interval => interval.modelIndex === modelIndex
    && (interval.stepId === undefined ? interval.lane === undefined || lanes.includes(interval.lane) : stepIds.has(interval.stepId)))
    .map(interval => ({ ...interval, modelIndex: 0 }));
  return {
    scope: { ...selection, runStatus: status, lanes },
    snapshot: {
      plan: { ...plan, models: [model], steps: steps.map(step => ({ ...step, modelIndex: 0 })) },
      environment,
      status,
      trials: capturedTrials,
      modelErrors: modelErrors.filter(error => error.modelIndex === modelIndex && (error.lane === undefined || lanes.includes(error.lane)))
        .map(error => ({ ...error, modelIndex: 0 })),
      ...(execution === undefined || intervals === undefined ? {} : {
        execution: {
          ...execution,
          intervals,
          visibility: execution.visibility.filter(({ atMs }) =>
            intervals.some(interval => interval.startedMs <= atMs && atMs <= interval.startedMs + interval.elapsedMs)
            || capturedTrials.some(trial => trial.startedMs !== undefined && trial.elapsedMs !== undefined
              && trial.startedMs <= atMs && atMs <= trial.startedMs + trial.elapsedMs)),
        },
      }),
    },
  };
}

export const TEST_ONLY = {
};
