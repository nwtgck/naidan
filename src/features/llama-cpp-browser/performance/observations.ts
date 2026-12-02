import type { ContextUsage } from '@/01-models/context-usage';
import { gpuProfilingProfile, usesWebGpu } from '@/features/llama-cpp-browser/types';
import type { ClientRuntimeMemory } from '@/features/llama-cpp-browser/worker/types';
import type { BrowserInferenceAllocationIdentity } from '@/01-models/browser-inference-resources';
import type { TrialResidentMemory } from './memory-schema';
import type { PerformanceTrial } from './types';

export function performanceContextUsage({ contextUsage }: { contextUsage: ContextUsage | undefined }): Omit<ContextUsage, 'modelAllocation'> | undefined {
  if (contextUsage === undefined) {
    return undefined;
  }
  const { modelAllocation: _modelAllocation, ...counts } = contextUsage;
  return counts;
}

export function readTrialResidentMemory({ snapshot, modelId, allocation }: {
  snapshot: ClientRuntimeMemory | undefined, modelId: string, allocation: BrowserInferenceAllocationIdentity | undefined,
}): TrialResidentMemory | undefined {
  if (snapshot === undefined) {
    return undefined;
  }
  const runtimes = snapshot.runtimes ?? [snapshot];
  const runtime = runtimes[0];
  if (runtimes.length !== 1 || runtime?.loadedModelCount !== 1 || runtime.modelIds?.length !== 1 || runtime.modelIds[0] !== modelId) {
    return undefined;
  }
  const observed = runtime.memory?.allocations[0];
  if (allocation !== undefined && runtime.memory !== undefined
    && (runtime.memory.runtimeId !== allocation.runtimeId || observed?.allocationId !== allocation.allocationId)) {
    return undefined;
  }
  const webGpu = runtime.memory?.allocations.length === 1 && observed?.resourceId === modelId ? observed.webGpu : undefined;
  const profile = runtime.runtimeProfiles[0];
  return {
    wasmCapacityBytes: runtime.wasmCapacityBytes,
    webGpu: webGpu ?? { status: profile !== undefined && !usesWebGpu({ profile }) ? 'not_used' : runtime.memory === undefined ? 'unsupported' : 'unavailable' },
  };
}

export function wasmCapacityMaxObserved({ trial }: { trial: PerformanceTrial }): number | undefined {
  const performance = trial.summary?.performance;
  const memory = performance?.memoryObservation;
  const history = trial.memoryDiagnostics;
  const values = [
    trial.residentMemory?.wasmCapacityBytes,
    history?.wasmCapacityMaxObservedBytes,
    memory?.wasmHeapBeforeBytes,
    memory?.wasmHeapAfterBytes,
    performance?.vision?.wasmCapacityMaxObservedBytes,
    trial.visionAdmission?.diagnostic.wasmCapacityMaxObservedBytes,
  ];
  if (history?.wasmCapacityMaxObservedBytes === undefined && history !== undefined) {
    values.push(...history.samples.map(sample => sample.capacityBytes));
  }
  const measured = values.filter(value => value !== undefined);
  return measured.length === 0 ? undefined : Math.max(...measured);
}

export function gpuProfileMemoryCheckpoints({ trial }: { trial: PerformanceTrial }) {
  const history = trial.memoryDiagnostics;
  const rows = [];
  let previous: NonNullable<typeof history>['samples'][number] | undefined;
  for (const sample of history?.samples ?? []) {
    if (sample.profile !== gpuProfilingProfile) {
      previous = undefined;
      continue;
    }
    const requested = sample.gpuRequests?.bufferBytes;
    const previousRequested = previous?.gpuRequests?.bufferBytes;
    const comparable = previous !== undefined && previous.instanceId === sample.instanceId && previous.profile === sample.profile
      && previous.timestamp <= sample.timestamp && requested !== undefined && previousRequested !== undefined && requested >= previousRequested;
    rows.push({
      checkpoint: sample.checkpoint,
      sampledAtMs: sample.timestamp,
      wasmCapacityBytes: sample.capacityBytes,
      // A difference between retained checkpoints can span discarded samples.
      gpuBufferRequestedBytesSincePreviousCheckpoint: comparable ? requested - previousRequested : undefined,
    });
    previous = sample;
  }
  return rows;
}

export const TEST_ONLY = {
};
