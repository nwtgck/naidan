import type { BrowserInferenceAllocationMemory, BrowserInferenceResourceSnapshot, BrowserInferenceWebGpuBufferCapacity } from '@/01-models/browser-inference-resources';
import { combineWorkerLoadedModels, type ClientRuntimeMemory, type WorkerRuntimeMemory } from './types';

const breakdownFields = ['weightsBytes', 'stateBytes', 'kvCacheBytes', 'computeBytes', 'projectorBytes'] as const;
type MeasuredCapacity = Extract<BrowserInferenceWebGpuBufferCapacity, { trackedBytes: string }>;

function combineModelMemory({ values }: { values: readonly BrowserInferenceWebGpuBufferCapacity[] }): BrowserInferenceWebGpuBufferCapacity {
  const measured = values.filter((value): value is MeasuredCapacity => 'trackedBytes' in value);
  if (measured.length === 0) {
    if (values.some(value => value.status === 'unavailable')) {
      return { status: 'unavailable' };
    }
    return { status: values.some(value => value.status === 'unsupported') ? 'unsupported' : 'not_used' };
  }
  const complete = values.every(value => value.status === 'measured' || value.status === 'not_used');
  const breakdown = Object.fromEntries(breakdownFields.flatMap(field => {
    if (!complete || !measured.every(value => value[field] !== undefined)) {
      return [];
    }
    return [[field, measured.reduce((sum, value) => sum + BigInt(value[field]!), 0n).toString()]];
  }));
  const tracked = measured.reduce((sum, value) => sum + BigInt(value.trackedBytes), 0n);
  // For one contributor, retain useful known fields even when other
  // allocations, such as a companion projector, are outside coverage.
  const only = values.length === 1 ? measured[0] : undefined;
  return { ...only, ...breakdown, status: complete ? 'measured' : 'partial', trackedBytes: tracked.toString() };
}

export function combineRuntimeMemory({ snapshots }: { snapshots: readonly ClientRuntimeMemory[] }): BrowserInferenceResourceSnapshot {
  const legacy: WorkerRuntimeMemory[] = [];
  const collected = new Map<string, { revision: number, source: WorkerRuntimeMemory, allocations: Map<string, BrowserInferenceAllocationMemory> }>();
  for (const snapshot of snapshots.flatMap(snapshot => snapshot.runtimes ?? [snapshot])) {
    const memory = snapshot.memory;
    if (!memory) {
      legacy.push(snapshot);
      continue;
    }
    let runtime = collected.get(memory.runtimeId);
    if (runtime && runtime.revision > memory.revision) {
      continue;
    }
    if (!runtime || runtime.revision < memory.revision) {
      runtime = { revision: memory.revision, source: snapshot, allocations: new Map() };
      collected.set(memory.runtimeId, runtime);
    } else if (snapshot.modelIds !== undefined) {
      runtime.source = { ...runtime.source, modelIds: [...new Set([...(runtime.source.modelIds ?? []), ...snapshot.modelIds])] };
    }
    for (const allocation of memory.allocations) {
      runtime.allocations.set(allocation.allocationId, { ...allocation, runtimeId: memory.runtimeId });
    }
  }
  const workers = [...legacy, ...[...collected.values()].map(runtime => runtime.source)];
  const allocations = [...collected.values()].flatMap(runtime => [...runtime.allocations.values()]);
  const byModel = new Map<string, BrowserInferenceWebGpuBufferCapacity[]>();
  for (const { resourceId, webGpu } of allocations) {
    const entries = byModel.get(resourceId);
    if (entries) {
      entries.push(webGpu);
    } else {
      byModel.set(resourceId, [webGpu]);
    }
  }
  for (const snapshot of legacy) {
    for (const resourceId of snapshot.modelIds ?? []) {
      byModel.get(resourceId)?.push({ status: 'unsupported' });
    }
  }
  return {
    wasmCapacityBytes: workers.reduce((sum, value) => sum + value.wasmCapacityBytes, 0),
    runtimeProfiles: [...new Set(workers.flatMap(value => value.runtimeProfiles))],
    ...combineWorkerLoadedModels({ snapshots: workers }),
    ...(collected.size === 0 ? {} : {
      allocations,
      models: [...byModel].map(([resourceId, values]) => ({ resourceId, webGpu: combineModelMemory({ values }) })),
    }),
  };
}

export const TEST_ONLY = {
};
