import type { GpuNativeBufferOwnership, GpuResidentUploadEvidence } from '@/features/llama-cpp-browser/memory-diagnostics';
import type { GpuAllocationWindow } from './webgpu-allocation-diagnostics';

type Attempt = GpuResidentUploadEvidence['attempts'][number];
const maximumAttempts = 8;

export function createGpuResidentUploadEvidence({ window, nativeOwners, now }: {
  window: () => GpuAllocationWindow | undefined,
  nativeOwners: () => GpuNativeBufferOwnership['owners'] | undefined,
  now: () => number,
}) {
  let active: GpuAllocationWindow | undefined;
  let attempts: Attempt[] = [];
  let omittedAttempts = 0, rejectedEvents = 0;
  let drainStarted: number | undefined;

  function isActive(): boolean {
    const owner = window();
    if (!owner) {
      return false;
    }
    if (owner !== active) {
      active = owner;
      attempts = [];
      omittedAttempts = 0;
      rejectedEvents = 0;
      drainStarted = undefined;
    }
    return true;
  }

  return {
    record({ event, bytes }: { event: number, bytes: number }): void {
      if (!isActive()) {
        return;
      }
      if (!Number.isSafeInteger(bytes) || bytes < 0 || !Number.isSafeInteger(event)) {
        rejectedEvents++;
        return;
      }
      if (event === 0) {
        if (attempts.length >= maximumAttempts) {
          attempts.shift();
          omittedAttempts++;
        }
        attempts.push({
          readBytes: 0,
          writtenBytes: 0,
          checkedAndDrainedBytes: 0,
          wasmStagingPeakBytes: 0,
          drainWaits: 0,
          drainWallMs: 0,
          uploadCleanupReached: false,
          committed: false,
        });
        drainStarted = undefined;
        return;
      }
      const attempt = attempts.at(-1);
      if (!attempt) {
        rejectedEvents++;
        return;
      }
      const fail = ({ stage }: { stage: NonNullable<Attempt['failure']>['stage'] }): void => {
        attempt.failure ??= { stage, ...(bytes > 0 ? { bytes } : {}), nativeOwners: nativeOwners() };
      };
      const finishDrain = (): void => {
        if (drainStarted !== undefined) {
          const elapsed = now() - drainStarted;
          if (Number.isFinite(elapsed) && elapsed >= 0) {
            attempt.drainWallMs += elapsed;
          } else {
            rejectedEvents++;
          }
          drainStarted = undefined;
        }
      };
      // These IDs match ggml_webgpu_ple_profile_event in the profile build.
      switch (event) {
      case 1: attempt.gpuAllocationRequestedBytes = bytes;
        break;
      case 2: fail({ stage: 'allocate' });
        break;
      case 3: fail({ stage: 'allocate-out-of-memory' });
        break;
      case 4: attempt.wasmStagingPeakBytes = Math.max(attempt.wasmStagingPeakBytes, bytes);
        break;
      case 5: fail({ stage: 'staging-out-of-memory' });
        break;
      case 6: attempt.readBytes += bytes;
        break;
      case 7: fail({ stage: 'read' });
        break;
      case 8: attempt.writtenBytes += bytes;
        break;
      case 9:
        attempt.drainWaits++;
        drainStarted = now();
        break;
      case 10: finishDrain();
        break;
      case 11:
        finishDrain();
        fail({ stage: 'drain' });
        break;
      case 12: attempt.checkedAndDrainedBytes += bytes;
        break;
      case 13: fail({ stage: 'upload' });
        break;
      case 14: attempt.uploadedBytes = bytes;
        break;
      case 15: fail({ stage: 'cancelled' });
        break;
      case 16: attempt.uploadCleanupReached = true;
        break;
      case 17:
        attempt.commitAttempted = true;
        attempt.committed = true;
        break;
      case 18: fail({ stage: 'device-limits' });
        break;
      case 19: fail({ stage: 'upload-out-of-memory' });
        break;
      case 20: fail({ stage: 'unsupported' });
        break;
      case 21: attempt.commitAttempted = true;
        break;
      case 22: fail({ stage: 'commit' });
        break;
      case 23: fail({ stage: 'commit-out-of-memory' });
        break;
      default: rejectedEvents++;
      }
    },
    snapshot(): GpuResidentUploadEvidence | undefined {
      if (!isActive() || !attempts.length) {
        return undefined;
      }
      return { attempts: attempts.map(attempt => ({ ...attempt })), omittedAttempts, rejectedEvents };
    },
  };
}

export const TEST_ONLY = {
};
