import { describe, expect, it } from 'vitest';
import { combineRuntimeMemory } from './resource-memory';
import { workerRuntimeMemorySchema, type WorkerRuntimeMemory } from './types';

function source({ runtimeId, revision, allocations }: {
  runtimeId: string, revision: number, allocations: NonNullable<WorkerRuntimeMemory['memory']>['allocations'],
}): WorkerRuntimeMemory {
  return {
    wasmCapacityBytes: 64,
    runtimeProfiles: ['webgpu-wasm64-jspi'],
    loadedModelCount: 2,
    modelIds: allocations.map(allocation => allocation.resourceId),
    memory: { runtimeId, revision, allocations },
  };
}

describe('browser inference memory', () => {
  it('merges visible ports once and excludes snapshots of earlier revisions', () => {
    const a = { allocationId: 'a', resourceId: 'model-a', webGpu: { status: 'measured', trackedBytes: '120795955200', stateBytes: '3221225472', kvCacheBytes: '2147483648' } } as const;
    const b = { allocationId: 'b', resourceId: 'model-b', webGpu: { status: 'measured', trackedBytes: '1024' } } as const;
    const stale = { allocationId: 'old', resourceId: 'model-old', webGpu: { status: 'measured', trackedBytes: '400' } } as const;
    const latest = source({ runtimeId: 'shared-worker', revision: 2, allocations: [a] });
    const anotherPort = source({ runtimeId: 'shared-worker', revision: 2, allocations: [a, b] });
    const retired = source({ runtimeId: 'shared-worker', revision: 1, allocations: [stale] });
    const dedicated = source({ runtimeId: 'dedicated-worker', revision: 1, allocations: [{ ...a, webGpu: { status: 'measured', trackedBytes: '1073741824' } }] });
    const combined = combineRuntimeMemory({ snapshots: [latest, anotherPort, retired, dedicated] });

    expect(combined.wasmCapacityBytes).toBe(128);
    expect(combined.allocations?.map(value => value.allocationId)).toEqual(['a', 'b', 'a']);
    expect(combined.models).toEqual([
      { resourceId: 'model-a', webGpu: { status: 'measured', trackedBytes: '121869697024' } },
      { resourceId: 'model-b', webGpu: { status: 'measured', trackedBytes: '1024' } },
    ]);
  });

  it('keeps partial totals distinct from known zero and rejects invalid unsigned sizes', () => {
    const known = source({ runtimeId: 'known', revision: 1, allocations: [{ allocationId: '1', resourceId: 'model', webGpu: { status: 'measured', trackedBytes: '0' } }] });
    const unsupported = source({ runtimeId: 'unknown', revision: 1, allocations: [{ allocationId: '1', resourceId: 'model', webGpu: { status: 'unsupported' } }] });
    expect(combineRuntimeMemory({ snapshots: [known, unsupported] }).models).toEqual([
      { resourceId: 'model', webGpu: { status: 'partial', trackedBytes: '0' } },
    ]);
    const malformed = source({ runtimeId: 'known', revision: 1, allocations: [{ allocationId: '1', resourceId: 'model', webGpu: { status: 'measured', trackedBytes: 'NaN', weightsBytes: 'Infinity' } }] });
    expect(workerRuntimeMemorySchema.safeParse(malformed).success).toBe(false);
  });
});
