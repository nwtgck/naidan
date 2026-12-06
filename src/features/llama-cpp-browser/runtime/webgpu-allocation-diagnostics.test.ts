// @vitest-environment node
import { expect, it, vi } from 'vitest';
import { createGpuAllocationObserver, type GpuAllocationWindow } from './webgpu-allocation-diagnostics';
import { beginMemoryDiagnosticCleanup } from './memory-diagnostics';
import { beginGpuMeasurement, gpuAllocationWindow } from './webgpu-request-diagnostics';

function fixture() {
  const window: GpuAllocationWindow = { phase: 'context-initialization', cleanupReached: false };
  const observer = createGpuAllocationObserver({ window: () => window });
  const lost = Promise.withResolvers<GPUDeviceLostInfo>();
  const device = Object.assign(new EventTarget(), { lost: lost.promise });
  const destroy = vi.fn();
  const buffer = { label: 'qwen4 resident PLE', size: 24, usage: 136, destroy } as unknown as GPUBuffer;
  const createBuffer = vi.fn(() => buffer);
  const hooks = observer.wrap({ device: device as unknown as GPUDevice, createBuffer });
  return { observer, buffer, createBuffer, destroy, create: hooks.createBuffer! };
}

it('counts each native buffer once across aliases and observes native release separately from explicit destroy', () => {
  const { observer, buffer, create, destroy } = fixture();
  using _cleanup = { [Symbol.dispose]: observer.close };
  const native = observer.nativeOwnershipObserver;
  native.attach();
  expect(create({ size: 24, usage: 136 })).toBe(buffer);
  native.retain({ buffer });
  native.retain({ buffer });
  expect(observer.snapshot()).toMatchObject({
    outstandingBytes: 24,
    nativeOwnership: { owners: { bytes: 24, buffers: 1, handles: 2 }, coverage: { deduplicatedHandles: 1 } },
  });

  buffer.destroy();
  expect(destroy).toHaveBeenCalledOnce();
  expect(observer.snapshot()).toMatchObject({
    outstandingBytes: 0,
    nativeOwnership: { owners: { bytes: 24, buffers: 1, handles: 2 } },
  });

  native.release({ buffer });
  expect(observer.snapshot()?.nativeOwnership?.owners).toMatchObject({ bytes: 24, buffers: 1, handles: 1 });
  native.release({ buffer });
  expect(observer.snapshot()?.nativeOwnership).toMatchObject({
    owners: { bytes: 0, buffers: 0, handles: 0 },
    phases: [{ phase: 'context-initialization', startBytes: 0, peakBytes: 24, lastObservedBytes: 0 }],
  });
});

it('preserves the original object and descriptor with no native evidence until the profile bridge attaches', () => {
  const { observer, buffer, createBuffer, create, destroy } = fixture();
  using _cleanup = { [Symbol.dispose]: observer.close };
  const descriptor = { size: 24, usage: 136 };
  Object.defineProperty(buffer, 'destroy', { configurable: false });
  expect(create(descriptor)).toBe(buffer);
  expect(createBuffer).toHaveBeenCalledExactlyOnceWith(descriptor);
  buffer.destroy();
  expect(destroy).toHaveBeenCalledOnce();
  expect(observer.snapshot()).toMatchObject({ outstandingBytes: 24, coverage: { destroyHooksUnavailable: 1 } });
  expect(observer.snapshot()?.nativeOwnership).toBeUndefined();
});

it('attributes cleanup resources to cleanup before the terminal checkpoint', () => {
  using _measurement = { [Symbol.dispose]: beginGpuMeasurement({ now: () => 0, observeAllocations: true }) };
  const window = gpuAllocationWindow()!;
  window.phase = 'decode';
  beginMemoryDiagnosticCleanup();
  expect(window).toMatchObject({ phase: 'cleanup', cleanupReached: false });
});
