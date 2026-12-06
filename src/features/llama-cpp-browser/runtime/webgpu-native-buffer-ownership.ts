import type { GpuAllocationFamily, GpuAllocationPhase, GpuNativeBufferOwnership } from '@/features/llama-cpp-browser/memory-diagnostics';
import type { GpuAllocationWindow } from './webgpu-allocation-diagnostics';

export type GpuNativeBufferOwnershipObserver = {
  attach(): void;
  retain({ buffer }: { buffer: GPUBuffer }): void;
  release({ buffer }: { buffer: GPUBuffer }): void;
  pleUpload?({ event, bytes }: { event: number, bytes: number }): void;
};
type OwnedBuffer = { bytes: number, family: GpuAllocationFamily, handles: number };
type PhaseTotals = GpuNativeBufferOwnership['phases'][number];
const maximumOwners = 16384;

export function createGpuNativeBufferOwnership({ window, familyFor }: {
  window: () => GpuAllocationWindow | undefined,
  familyFor: ({ label }: { label: string }) => GpuAllocationFamily,
}) {
  const resources = new WeakMap<GPUBuffer, OwnedBuffer>();
  const byFamily: Partial<Record<GpuAllocationFamily, number>> = {};
  const coverage = { invalidBuffers: 0, untrackedBuffers: 0, unmatchedReleases: 0, retainedHandles: 0, releasedHandles: 0, deduplicatedHandles: 0 };
  let attached = false;
  let liveBytes = 0;
  let liveBuffers = 0;
  let liveHandles = 0;
  let active: GpuAllocationWindow | undefined;
  let phases = new Map<GpuAllocationPhase, PhaseTotals>();

  function stage(): PhaseTotals | undefined {
    const current = window();
    if (!current) {
      return undefined;
    }
    if (current !== active) {
      active = current;
      phases = new Map();
    }
    let row = phases.get(current.phase);
    if (!row) {
      row = { phase: current.phase, startBytes: liveBytes, lastObservedBytes: liveBytes, peakBytes: liveBytes, peakByFamily: { ...byFamily } };
      phases.set(current.phase, row);
    }
    return row;
  }

  function update({ row }: { row: PhaseTotals | undefined }): void {
    if (!row) {
      return;
    }
    row.lastObservedBytes = liveBytes;
    if (liveBytes > row.peakBytes) {
      row.peakBytes = liveBytes;
      row.peakByFamily = { ...byFamily };
    }
  }

  const observer: GpuNativeBufferOwnershipObserver = {
    attach() {
      attached = true;
    },
    retain({ buffer }) {
      const row = stage();
      coverage.retainedHandles++;
      const existing = resources.get(buffer);
      if (existing) {
        existing.handles++;
        liveHandles++;
        coverage.deduplicatedHandles++;
        return;
      }
      if (liveBuffers >= maximumOwners) {
        coverage.untrackedBuffers++;
        return;
      }
      const bytes = buffer.size;
      if (!Number.isSafeInteger(bytes) || bytes < 0 || !Number.isSafeInteger(liveBytes + bytes)) {
        coverage.invalidBuffers++;
        return;
      }
      const family = familyFor({ label: buffer.label });
      resources.set(buffer, { bytes, family, handles: 1 });
      liveHandles++;
      liveBuffers++;
      liveBytes += bytes;
      byFamily[family] = (byFamily[family] ?? 0) + bytes;
      update({ row });
    },
    release({ buffer }) {
      const row = stage();
      coverage.releasedHandles++;
      const existing = resources.get(buffer);
      if (!existing) {
        coverage.unmatchedReleases++;
        return;
      }
      liveHandles--;
      if (--existing.handles === 0) {
        resources.delete(buffer);
        liveBuffers--;
        liveBytes -= existing.bytes;
        byFamily[existing.family] = (byFamily[existing.family] ?? 0) - existing.bytes;
        update({ row });
      }
    },
  };

  return {
    observer,
    owners(): GpuNativeBufferOwnership['owners'] | undefined {
      return attached ? { bytes: liveBytes, buffers: liveBuffers, handles: liveHandles, byFamily: { ...byFamily } } : undefined;
    },
    snapshot(): GpuNativeBufferOwnership | undefined {
      if (!attached) {
        return undefined;
      }
      update({ row: stage() });
      return {
        kind: 'emdawn-native-buffer-handles',
        owners: { bytes: liveBytes, buffers: liveBuffers, handles: liveHandles, byFamily: { ...byFamily } },
        phases: [...phases.values()].map(row => ({ ...row, peakByFamily: { ...row.peakByFamily } })),
        coverage: { ...coverage },
      };
    },
  };
}

export const TEST_ONLY = {
};
