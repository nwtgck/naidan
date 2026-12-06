import { maximumQwen4WindowRounds, type Qwen4WindowRound } from '@/features/llama-cpp-browser/performance/qwen4-window-round-schema';
import { readGpuNativeOwners, readGpuQueueObservation } from '@/features/llama-cpp-browser/runtime/webgpu-request-diagnostics';
import type { Core } from '@/features/llama-cpp-browser/runtime/core';
import type { ProductionGpuWork } from '@/features/llama-cpp-browser/runtime/gpu-production-passes';

export function createQwen4WindowRoundObserver({ core, now, readScheduleWork }: { core: Core, now: () => number, readScheduleWork: () => ProductionGpuWork }) {
  const trace = { records: [] as Qwen4WindowRound[], omitted: 0 };
  let window: { start: number, work: ProductionGpuWork, nativeBuffersBefore?: Qwen4WindowRound['nativeBuffersBefore'], submitCalls?: number, completionWaitCalls?: number, decodeMs?: number, settleStart?: number } | undefined;

  const elapsed = ({ start, end }: { start: number, end: number }): number => Math.max(0, end - start);
  const delta = ({ from, to }: { from: number | undefined, to: number | undefined }): number | undefined =>
    from !== undefined && to !== undefined && to >= from ? to - from : undefined;
  const nativeBuffers = () => {
    const owners = readGpuNativeOwners({ core });
    return owners && { bytes: owners.bytes, undoBytes: owners.byFamily.undo ?? 0, logitsBytes: owners.byFamily.logits ?? 0, windowBytes: owners.byFamily.window ?? 0 };
  };

  return {
    trace,
    begin(): void {
      if (trace.records.length >= maximumQwen4WindowRounds) {
        trace.omitted++;
        return;
      }
      const queue = readGpuQueueObservation({ core });
      window = { start: now(), work: readScheduleWork(), nativeBuffersBefore: nativeBuffers(), submitCalls: queue?.submitCount, completionWaitCalls: queue?.completionWaitCount };
    },
    finishDecode(): void {
      if (window) {
        window.decodeMs = elapsed({ start: window.start, end: now() });
      }
    },
    beginSettle(): void {
      if (window) {
        window.settleStart = now();
      }
    },
    finish({ round }: { round: Pick<Qwen4WindowRound, 'outcome' | 'requested' | 'evaluated' | 'sampled' | 'accepted' | 'committedTokens'> }): void {
      if (!window) {
        return;
      }
      const end = now();
      const queue = readGpuQueueObservation({ core });
      const work = readScheduleWork();
      trace.records.push({
        ...round,
        elapsedMs: elapsed({ start: window.start, end }),
        decodeMs: window.decodeMs,
        settleMs: window.settleStart === undefined ? undefined : elapsed({ start: window.settleStart, end }),
        submitCalls: delta({ from: window.submitCalls, to: queue?.submitCount }),
        completionWaitCalls: delta({ from: window.completionWaitCalls, to: queue?.completionWaitCount }),
        commandBuffers: delta({ from: window.work.commandBuffers, to: work.commandBuffers }),
        computePasses: delta({ from: window.work.computePasses, to: work.computePasses }),
        copyBytes: work.unknownCopySizes === window.work.unknownCopySizes ? delta({ from: window.work.copyBytes, to: work.copyBytes }) : undefined,
        mapRequests: work.unobservedMapBuffers === 0 ? delta({ from: window.work.mapRequests, to: work.mapRequests }) : undefined,
        nativeBuffersBefore: window.nativeBuffersBefore,
        nativeBuffersAfter: nativeBuffers(),
      });
      window = undefined;
    },
  };
}

export const TEST_ONLY = {
};
