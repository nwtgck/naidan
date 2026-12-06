import type { GpuAllocationEvidence, GpuAllocationFamily, GpuAllocationPhase } from '@/features/llama-cpp-browser/memory-diagnostics';
import { createGpuNativeBufferOwnership } from './webgpu-native-buffer-ownership';
import { createGpuResidentUploadEvidence } from './webgpu-resident-upload-evidence';

export type GpuAllocationWindow = { phase: GpuAllocationPhase, cleanupReached: boolean, nativeFailurePhase?: GpuAllocationPhase };

type Resource = { family: GpuAllocationFamily, size: number, usage: number };
type Entry = { resource: Resource, restore(): void };
type Phase = GpuAllocationEvidence['phases'][number];
type Failure = GpuAllocationEvidence['failures'][number];
type Scope = { filter: GPUErrorFilter, phase: GpuAllocationPhase, count: number, first?: Resource };

const maximumHooks = 4096;
const maximumScopes = 32;
const maximumPendingScopes = 64;
const maximumFailures = 16;

function familyFor({ label }: { label: string }): GpuAllocationFamily {
  if (label === 'qwen4 resident PLE') {
    // The last PLE shard can also own the token embedding table.
    return 'resident-rows';
  }
  if (label === 'qwen4 attention row backup' || label === 'qwen4 window checkpoint') {
    return 'undo';
  }
  if (label.startsWith('qwen4 isolated logits') || label === 'qwen4 window retained logits stamp') {
    return 'logits';
  }
  if (label.startsWith('qwen4 window ') || label.startsWith('qwen4 ranked window ') || label.startsWith('qwen4 capture ')) {
    return 'window';
  }
  if (label === 'qwen4 row key upload') {
    return 'upload-buffer';
  }
  if (label === 'qwen4 row keys' || label === 'qwen4 row values' || label === 'qwen4 row lookup parameters') {
    return 'row-cache';
  }
  if (/^tensor_buf[0-9]+$/.test(label)) {
    return 'tensor-buffer';
  }
  return 'unknown';
}

function errorKind({ error }: { error: GPUError }): 'out-of-memory' | 'validation' | 'internal' | 'unclassified' {
  if (typeof GPUOutOfMemoryError === 'function' && error instanceof GPUOutOfMemoryError) {
    return 'out-of-memory';
  }
  if (typeof GPUValidationError === 'function' && error instanceof GPUValidationError) {
    return 'validation';
  }
  if (typeof GPUInternalError === 'function' && error instanceof GPUInternalError) {
    return 'internal';
  }
  return 'unclassified';
}

/** Measures capacity on returned API objects. Weak references avoid extending
 * GPUBuffer lifetimes, and native objects and promises keep their identities. */
export function createGpuAllocationObserver({ window }: { window: () => GpuAllocationWindow | undefined }) {
  const native = createGpuNativeBufferOwnership({ window, familyFor });
  const residentUpload = createGpuResidentUploadEvidence({ window, nativeOwners: native.owners, now: () => performance.now() });
  const observed = new WeakMap<GPUBuffer, Entry>();
  const families = new WeakMap<GPUBuffer, GpuAllocationFamily>();
  const cleanup = new Set<() => void>();
  const owned: Partial<Record<GpuAllocationFamily, number>> = {};
  const coverage = { returnedBuffers: 0, invalidMetadata: 0, destroyHooksInstalled: 0, destroyHooksUnavailable: 0, explicitDestroys: 0, droppedErrorScopes: 0, droppedFailures: 0, observationErrors: 0 };
  let ownedBytes = 0;
  let deviceEnded = false;
  let active: GpuAllocationWindow | undefined;
  let phases = new Map<GpuAllocationPhase, Phase>();
  let failures: Failure[] = [];
  let phase: Phase | undefined;
  let nativeFailureRecorded = false;
  let residentRowUploads: GpuAllocationEvidence['residentRowUploads'];

  function observe({ run }: { run: () => void }): void {
    try {
      run();
    } catch {
      coverage.observationErrors++;
    }
  }

  function currentPhase(): Phase | undefined {
    const current = window();
    if (!current) {
      return undefined;
    }
    if (active !== current) {
      active = current;
      phases = new Map();
      failures = [];
      phase = undefined;
      nativeFailureRecorded = false;
      residentRowUploads = undefined;
      coverage.droppedFailures = 0;
    }
    if (phase?.phase !== current.phase) {
      phase = phases.get(current.phase);
      if (!phase) {
        phase = {
          phase: current.phase,
          startBytes: ownedBytes,
          lastObservedBytes: ownedBytes,
          peakBytes: ownedBytes,
          peakByFamily: { ...owned },
          createdBytes: 0,
          explicitlyDestroyedBytes: 0,
          largestReturnedBufferBytes: 0,
        };
        phases.set(current.phase, phase);
      }
    }
    return phase;
  }

  function update({ row }: { row: Phase | undefined }): void {
    if (!row) {
      return;
    }
    row.lastObservedBytes = ownedBytes;
    if (ownedBytes > row.peakBytes) {
      row.peakBytes = ownedBytes;
      row.peakByFamily = { ...owned };
    }
  }

  function failed({ kind, source, candidate, at }: {
    kind: Failure['kind'], source: Failure['source'], candidate?: Resource, at?: GpuAllocationPhase,
  }): void {
    const row = currentPhase();
    if (!row) {
      return;
    }
    if (failures.length >= maximumFailures) {
      failures.shift();
      coverage.droppedFailures++;
    }
    failures.push({
      phase: at ?? row.phase,
      kind,
      source,
      ...(candidate ? { candidateBuffer: { bytes: candidate.size, usage: candidate.usage, family: candidate.family } } : {}),
      nativeOwners: native.owners(),
      notExplicitlyDestroyedBytes: ownedBytes,
      notExplicitlyDestroyedByFamily: { ...owned },
    });
  }

  return {
    nativeOwnershipObserver: { ...native.observer, pleUpload: residentUpload.record },
    nativeOwners: native.owners,
    snapshot(): GpuAllocationEvidence | undefined {
      const row = currentPhase();
      if (!row || !active) {
        return undefined;
      }
      update({ row });
      if (active.nativeFailurePhase && !nativeFailureRecorded) {
        nativeFailureRecorded = true;
        failed({ kind: 'native-buffer-allocation', source: 'native-diagnostic', at: active.nativeFailurePhase });
      }
      return {
        kind: 'gpu-buffer-created-minus-explicitly-destroyed',
        deviceEnded,
        cleanupReached: active.cleanupReached,
        outstandingBytes: ownedBytes,
        outstandingByFamily: { ...owned },
        nativeOwnership: native.snapshot(),
        residentUploadNative: residentUpload.snapshot(),
        ...(residentRowUploads ? { residentRowUploads: { ...residentRowUploads } } : {}),
        phases: [...phases.values()].map(value => ({ ...value, peakByFamily: { ...value.peakByFamily } })),
        failures: failures.map(value => ({ ...value, notExplicitlyDestroyedByFamily: { ...value.notExplicitlyDestroyedByFamily } })),
        coverage: { ...coverage },
      };
    },

    close(): void {
      for (const stop of cleanup) {
        observe({ run: stop });
      }
      cleanup.clear();
    },

    wrapQueue({ queue }: { queue: GPUQueue }): Partial<GPUQueue> {
      let queueWindow: GpuAllocationWindow | undefined;
      let written = 0;
      let completed = 0;
      let pending = 0;
      return {
        writeBuffer(...args: Parameters<GPUQueue['writeBuffer']>) {
          queue.writeBuffer(...args);
          observe({
            run() {
              const [buffer, , source, start, length] = args;
              if (families.get(buffer) !== 'resident-rows' || !currentPhase() || !active) {
                return;
              }
              if (queueWindow !== active) {
                queueWindow = active;
                written = 0;
                completed = 0;
              }
              const unit = ArrayBuffer.isView(source) && 'BYTES_PER_ELEMENT' in source ? Number(source.BYTES_PER_ELEMENT) : 1;
              const size = length === undefined ? source.byteLength - (start ?? 0) * unit : length * unit;
              if (!Number.isSafeInteger(size) || size < 0 || !Number.isSafeInteger(written + size)) {
                coverage.observationErrors++;
                return;
              }
              const uploads = residentRowUploads ??= { writeCalls: 0, writtenBytes: 0, writtenBytesAtResolvedWait: 0, waitCalls: 0, resolvedWaits: 0, rejectedWaits: 0, unobservedWaits: 0 };
              uploads.writeCalls++;
              uploads.writtenBytes += size;
              written += size;
            },
          });
        },
        onSubmittedWorkDone() {
          const result = queue.onSubmittedWorkDone();
          const owner = window();
          const uploads = residentRowUploads;
          if (!owner || owner !== queueWindow || !uploads || written <= completed) {
            return result;
          }
          uploads.waitCalls++;
          if (pending >= maximumPendingScopes) {
            uploads.unobservedWaits++;
            return result;
          }
          pending++;
          const precedingWrites = written;
          try {
            void result.then(() => {
              pending--;
              if (window() === owner) {
                uploads.resolvedWaits++;
                const confirmed = Math.max(completed, precedingWrites);
                uploads.writtenBytesAtResolvedWait += confirmed - completed;
                completed = confirmed;
              }
            }, () => {
              pending--;
              if (window() === owner) {
                uploads.rejectedWaits++;
              }
            });
          } catch {
            pending--;
            uploads.unobservedWaits++;
          }
          return result;
        },
      };
    },

    wrap({ device, createBuffer }: { device: GPUDevice, createBuffer: GPUDevice['createBuffer'] }): Partial<GPUDevice> {
      const entries = new Set<Entry>();
      const scopes: Scope[] = [];
      let skippedDepth = 0;
      let pendingScopes = 0;
      let ended = false;
      const weakDevice = typeof WeakRef === 'function' ? new WeakRef(device) : undefined;

      function restoreHooks(): void {
        for (const entry of entries) {
          observe({ run: entry.restore });
        }
        entries.clear();
      }

      // eslint-disable-next-line local-rules-named-args/require-named-args -- WebGPU EventTarget supplies the native event object.
      function uncaptured({ error }: GPUUncapturedErrorEvent): void {
        observe({ run: () => failed({ kind: errorKind({ error }), source: 'uncaptured-error' }) });
      }

      function stop(): void {
        if (!ended) {
          ended = true;
          restoreHooks();
          weakDevice?.deref()?.removeEventListener('uncapturederror', uncaptured);
          cleanup.delete(stop);
        }
      }

      function endDevice(): void {
        deviceEnded = true;
        stop();
      }

      cleanup.add(stop);
      observe({
        run() {
          device.addEventListener('uncapturederror', uncaptured);
          void device.lost.then(({ reason }) => observe({
            run() {
              if (!ended && reason !== 'destroyed') {
                failed({ kind: 'device-lost', source: 'device-lost' });
              }
              endDevice();
            },
          })).catch(() => {});
        },
      });

      return {
        createBuffer(descriptor) {
          let buffer: GPUBuffer;
          try {
            buffer = createBuffer(descriptor);
          } catch (error) {
            // A throwing call has no native buffer metadata. Inspecting the
            // input descriptor again might re-run user getters.
            observe({ run: () => failed({ kind: 'create-threw', source: 'create-buffer' }) });
            throw error;
          }
          observe({
            run() {
              coverage.returnedBuffers++;
              const size = buffer.size;
              const usage = buffer.usage;
              if (!Number.isSafeInteger(size) || size < 0 || !Number.isSafeInteger(usage) || usage < 0 || !Number.isSafeInteger(ownedBytes + size)) {
                coverage.invalidMetadata++;
                return;
              }
              const row = currentPhase();
              const resource = { size, usage, family: familyFor({ label: buffer.label }) };
              families.set(buffer, resource.family);
              ownedBytes += size;
              owned[resource.family] = (owned[resource.family] ?? 0) + size;
              if (row) {
                row.createdBytes += size;
                row.largestReturnedBufferBytes = Math.max(row.largestReturnedBufferBytes, size);
                update({ row });
                for (const scope of scopes) {
                  scope.count++;
                  if (scope.count === 1) {
                    scope.first = resource;
                  } else {
                    scope.first = undefined;
                  }
                }
              }
              if (ended || typeof WeakRef !== 'function' || entries.size >= maximumHooks) {
                coverage.destroyHooksUnavailable++;
                return;
              }
              const prior = Object.getOwnPropertyDescriptor(buffer, 'destroy');
              const original = buffer.destroy;
              const weakBuffer = new WeakRef(buffer);
              function wrapped(this: GPUBuffer): void {
                // Call the original with the real receiver, including explicitly
                // borrowed calls. Update the matching object only after success.
                original.call(this);
                observe({
                  run: () => {
                    const entry = observed.get(this);
                    if (!entry) {
                      return;
                    }
                    const activeRow = currentPhase();
                    observed.delete(this);
                    const { family, size } = entry.resource;
                    ownedBytes -= size;
                    owned[family] = (owned[family] ?? 0) - size;
                    coverage.explicitDestroys++;
                    if (activeRow) {
                      activeRow.explicitlyDestroyedBytes += size;
                      update({ row: activeRow });
                    }
                    entry.restore();
                  },
                });
              }
              try {
                Object.defineProperty(buffer, 'destroy', { configurable: true, writable: true, value: wrapped });
              } catch {
                coverage.destroyHooksUnavailable++;
                return;
              }
              const entry = {
                resource,
                restore() {
                  entries.delete(entry);
                  const target = weakBuffer.deref();
                  if (target && Object.getOwnPropertyDescriptor(target, 'destroy')?.value === wrapped) {
                    observed.delete(target);
                    if (prior) {
                      Object.defineProperty(target, 'destroy', prior);
                    } else {
                      Reflect.deleteProperty(target, 'destroy');
                    }
                  }
                },
              };
              observed.set(buffer, entry);
              entries.add(entry);
              coverage.destroyHooksInstalled++;
            },
          });
          return buffer;
        },
        destroy() {
          device.destroy();
          observe({ run: endDevice });
        },
        pushErrorScope(filter) {
          device.pushErrorScope(filter);
          observe({
            run() {
              if (scopes.length >= maximumScopes || skippedDepth > 0) {
                skippedDepth++;
                coverage.droppedErrorScopes++;
              } else {
                scopes.push({ filter, phase: currentPhase()?.phase ?? 'runtime-setup', count: 0 });
              }
            },
          });
        },
        popErrorScope() {
          const result = device.popErrorScope();
          let scope: Scope | undefined;
          if (skippedDepth > 0) {
            skippedDepth--;
          } else {
            scope = scopes.pop();
          }
          const owner = window();
          if (!scope || !owner || pendingScopes >= maximumPendingScopes) {
            if (scope && owner) {
              coverage.droppedErrorScopes++;
            }
            return result;
          }
          pendingScopes++;
          try {
            void result.then(error => {
              pendingScopes--;
              if (error && window() === owner) {
                observe({
                  // With a single returned allocation, an OOM scope gives a
                  // candidate. A broader scope cannot identify the request.
                  run: () => failed({ kind: errorKind({ error }), source: 'error-scope', ...(scope.filter === 'out-of-memory' && scope.first ? { candidate: scope.first } : {}), at: scope.phase }),
                });
              }
            }, () => {
              pendingScopes--;
            });
          } catch {
            pendingScopes--;
            coverage.droppedErrorScopes++;
          }
          return result;
        },
      };
    },
  };
}

export const TEST_ONLY = {
};
