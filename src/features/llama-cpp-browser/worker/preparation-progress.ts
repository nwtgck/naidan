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
  const contextStart = 90;
  const checkingStart = 99;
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
      // Launch and diagnostics report the actual unit or an indeterminate
      // step. Only chat converts these events into an overall percentage.
      if (!chat) {
        onProgress({ progress });
        return;
      }
      let next: number;
      switch (progress.phase) {
      case 'loading':
        if (!progress.allocation) {
          enter({ stage: 'weights', fraction: progress.total > 0 ? Math.min(1, progress.completed / progress.total) : undefined });
        }
        next = weightsEnd * (progress.total > 0 ? Math.min(1, progress.completed / progress.total) : 0);
        break;
      case 'initializing':
        switch (progress.stage) {
        case undefined: case 'runtime':
          enter({ stage: 'runtime' });
          next = 0;
          break;
        case 'model-files':
          enter({ stage: 'weights' });
          next = 0;
          break;
        case 'projector':
          enter({ stage: 'projector' });
          next = weightsEnd;
          break;
        case 'context':
          enter({ stage: 'context' });
          next = contextStart;
          break;
        case 'context-retry':
          enter({ stage: 'context' });
          if (detail) {
            detail = { ...detail, retrying: true, nativeStep: undefined, checking: false };
          }
          next = contextStart;
          break;
        case 'context-check':
          if (detail) {
            detail = { ...detail, nativeStep: undefined, fraction: undefined, checking: true, retrying: false };
          }
          next = checkingStart;
          break;
        case 'lookahead':
          // Deferred weights may be prepared after prefill on a reused context.
          // This step has no measured total and must not reopen the load bar.
          onProgress({ progress });
          return;
        default: return progress.stage satisfies never;
        }
        break;
      case 'importing': case 'prefill': case 'generating': case 'decoding-audio':
        onProgress({ progress });
        return;
      default: return progress satisfies never;
      }
      started = true;
      // A storage fallback can repeat an earlier step. Allocation reports
      // also arrive after context creation and must preserve the current stage.
      completed = Math.max(completed, next);
      const phase = completed > 90 || detail?.stage === 'context' || detail?.stage === 'projector' ? 'initializing' : progress.phase;
      const { allocation, cpuBytes, gpuBytes, gpuPartial } = progress;
      publish({ progress: { phase, completed, total: 100, ...(allocation && { allocation, cpuBytes, gpuBytes, gpuPartial }) } });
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
