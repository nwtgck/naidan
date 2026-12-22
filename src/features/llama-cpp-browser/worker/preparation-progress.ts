import type { ChatPreparation, Progress } from '@/features/llama-cpp-browser/types';

type Stage = ChatPreparation['stage'];

// Overall progress is a weighted estimate, not a wall-clock prediction.
// Only real loader events advance it. The current stage's own fraction is
// separate so an encoder finishing never looks like a ready chat model.
export function createPreparationProgress({ onProgress, chat }: {
  onProgress: ({ progress }: { progress: Progress }) => void,
  chat?: { withProjector: boolean },
}) {
  const weightsEnd = chat?.withProjector ? 82 : 90;
  const contextStart = chat ? 90 : 93;
  const checkingStart = chat ? 99 : 98;
  let detail: ChatPreparation | undefined;
  let lastNativeUpdate = -Infinity;
  function enter({ stage, fraction }: { stage: Stage, fraction?: number }) {
    if (!chat) {
      return;
    }
    const now = performance.timeOrigin + performance.now();
    if (!detail) {
      detail = { stage, startedAt: now, stageStartedAt: now, finished: [], withProjector: chat.withProjector, checking: false, retrying: false };
    } else if (detail.stage !== stage) {
      // A storage fallback may return to a previously attempted step.
      const previous = detail.finished.findIndex(entry => entry.stage === stage);
      const finished = previous < 0
        ? [...detail.finished, { stage: detail.stage, durationMs: now - detail.stageStartedAt }]
        : detail.finished.slice(0, previous);
      detail = { ...detail, finished, stage, stageStartedAt: now, nativeStep: undefined, checking: false, retrying: previous >= 0 };
    }
    detail = { ...detail, fraction };
  }
  function publish({ progress }: { progress: Progress }) {
    onProgress({ progress: detail ? { ...progress, chatPreparation: detail } : progress });
  }

  let completed = 0;
  let started = false;
  return {
    initializing({ step }: { step: 'projector' | 'context' | 'checking' }) {
      const milestone = { projector: weightsEnd, context: contextStart, checking: checkingStart }[step];
      switch (step) {
      case 'projector': case 'context': enter({ stage: step });
        break;
      case 'checking':
        if (detail) {
          detail = { ...detail, nativeStep: undefined, fraction: undefined, checking: true, retrying: false };
        }
        break;
      default: return step satisfies never;
      }
      completed = Math.max(completed, milestone);
      started = true;
      publish({ progress: { phase: 'initializing', completed, total: 100 } });
    },
    retryContext() {
      if (!detail) {
        return;
      }
      switch (detail.stage) {
      case 'runtime': case 'weights': case 'projector': return;
      case 'context':
        detail = { ...detail, retrying: true, nativeStep: undefined, fraction: undefined };
        publish({ progress: { phase: 'initializing', completed, total: 100 } });
        break;
      default: return detail.stage satisfies never;
      }
    },
    // BiCore v1 reports a stage boundary with no denominator, or bytes
    // already transferred at an existing GPU synchronization boundary.
    contextProgress: chat ? ({ code, done, total }: { code: number, done: bigint, total: bigint }) => {
      const nativeStep = ([undefined, 'output', 'cache', 'graph', 'qwen4'] as const)[code];
      if (nativeStep && detail?.stage === 'context' && done >= 0n && done <= total) {
        const now = performance.now();
        if (detail.nativeStep !== nativeStep || now - lastNativeUpdate >= 150 || (total > 0n && (done === 0n || done === total))) {
          lastNativeUpdate = now;
          const fraction = total > 0n ? Number(done) / Number(total) : undefined;
          const estimate = { output: 91, cache: 92, graph: 94, qwen4: 95 + 3 * (fraction ?? 0) }[nativeStep];
          completed = Math.max(completed, estimate);
          detail = { ...detail, nativeStep, fraction, retrying: false };
          try {
            publish({ progress: { phase: 'initializing', completed, total: 100 } });
          } catch { /* An observer cannot unwind native initialization. */ }
        }
      }
    } : undefined,
    projectorProgress: chat?.withProjector ? ({ fraction }: { fraction: number }) => {
      enter({ stage: 'projector', fraction });
      completed = Math.max(completed, weightsEnd + (contextStart - weightsEnd) * fraction);
      publish({ progress: { phase: 'initializing', completed, total: 100 } });
    } : undefined,
    report({ progress }: { progress: Progress }) {
      let next: number;
      switch (progress.phase) {
      case 'loading':
        if (!progress.allocation) {
          enter({ stage: 'weights', fraction: progress.total > 0 ? Math.min(1, progress.completed / progress.total) : undefined });
        }
        next = weightsEnd * (progress.total > 0 ? Math.min(1, progress.completed / progress.total) : 0);
        break;
      case 'initializing':
        enter({ stage: 'runtime' });
        next = 0;
        break;
      case 'importing': case 'prefill': case 'generating': case 'decoding-audio':
        onProgress({ progress });
        return;
      default: return progress.phase satisfies never;
      }
      started = true;
      // A storage fallback can repeat an earlier step. Allocation reports
      // also arrive after context creation and must preserve the current stage.
      completed = Math.max(completed, next);
      const phase = completed > 90 || detail?.stage === 'context' || detail?.stage === 'projector' ? 'initializing' : progress.phase;
      publish({ progress: { ...progress, phase, completed, total: 100 } });
    },
    ready() {
      if (started) {
        onProgress({ progress: { phase: 'initializing', completed: 100, total: 100 } });
      }
    },
  };
}

export const TEST_ONLY = {
};
