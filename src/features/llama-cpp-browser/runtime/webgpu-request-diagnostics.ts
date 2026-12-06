import type { GpuRequests, GpuMetadata, GpuQueueObservation, GpuCapabilitySnapshot, GpuNativeBufferOwnership } from '@/features/llama-cpp-browser/memory-diagnostics';
import { isDebugDiagnosticsEnabled, type Diagnostic } from '@/features/llama-cpp-browser/debug-log';
import type { createGpuAllocationObserver, GpuAllocationWindow } from './webgpu-allocation-diagnostics';

const readers = new WeakMap<object, () => GpuRequests | undefined>();
const allocationClosers = new WeakMap<object, () => void>();
const measuredQueues = new WeakMap<object, () => GpuQueueObservation | undefined>();
const nativeOwnerReaders = new WeakMap<object, () => GpuNativeBufferOwnership['owners'] | undefined>();

export function associateGpuRequests({ core, snapshot, closeAllocations, queue, nativeOwners }: {
  core: object, snapshot: () => GpuRequests | undefined, closeAllocations?: () => void,
  queue?: () => GpuQueueObservation | undefined, nativeOwners?: () => GpuNativeBufferOwnership['owners'] | undefined,
}): void {
  readers.set(core, snapshot);
  if (closeAllocations) {
    allocationClosers.set(core, closeAllocations);
  }
  if (queue) {
    measuredQueues.set(core, queue);
  }
  if (nativeOwners) {
    nativeOwnerReaders.set(core, nativeOwners);
  }
}

export function readGpuQueueObservation({ core }: { core: object }): GpuQueueObservation | undefined {
  return measuredQueues.get(core)?.();
}

export function readGpuNativeOwners({ core }: { core: object }): GpuNativeBufferOwnership['owners'] | undefined {
  return nativeOwnerReaders.get(core)?.();
}

export function closeGpuAllocations({ core }: { core: object }): void {
  allocationClosers.get(core)?.();
  allocationClosers.delete(core);
}

export function readGpuRequests({ core }: { core: object }): GpuRequests | undefined {
  try {
    return readers.get(core)?.();
  } catch {
    return undefined;
  }
}

type Measurement = { open: boolean, now: () => number, allocations?: GpuAllocationWindow };
let measurement: Measurement | undefined;

/** One serialized generate request per Worker; closing also invalidates late promises. */
export function beginGpuMeasurement({ now, observeAllocations }: { now: () => number, observeAllocations?: true }): () => void {
  if (measurement) {
    measurement.open = false;
  }
  const current: Measurement = { open: true, now, ...(observeAllocations ? { allocations: { phase: 'runtime-setup', cleanupReached: false } } : {}) };
  measurement = current;
  return () => {
    current.open = false;
    if (measurement === current) {
      measurement = undefined;
    }
  };
}

export function gpuAllocationWindow(): GpuAllocationWindow | undefined {
  return measurement?.open ? measurement.allocations : undefined;
}

export function observeGpuAllocationStage({ diagnostic }: { diagnostic: Diagnostic }): void {
  const window = gpuAllocationWindow();
  if (!window) {
    return;
  }
  switch (diagnostic.event) {
  case 'load-start': window.phase = 'model-load';
    break;
  case 'context-start': case 'context-retry': window.phase = 'context-initialization';
    break;
  case 'prefill-start': window.phase = 'prefill';
    break;
  case 'generation-start': window.phase = 'decode';
    break;
  case 'generation-complete': window.phase = 'cleanup';
    break;
  case 'native-error': case 'failed':
    switch (diagnostic.failureKind) {
    case 'native-buffer-allocation': window.nativeFailurePhase ??= window.phase;
      break;
    default: break;
    }
    break;
  default: break;
  }
}

function safelyRead<T>({ read }: { read: () => T }): T | undefined {
  try {
    return read();
  } catch {
    return undefined;
  }
}

function readAdapterVendor({ adapter }: { adapter: GPUAdapter | undefined }): GpuCapabilitySnapshot['adapterVendor'] {
  if (!adapter) {
    return { status: 'unavailable', reason: 'adapter-unavailable' };
  }
  try {
    const info: unknown = adapter.info;
    if (info === undefined) {
      return { status: 'unavailable', reason: 'info-unavailable' };
    }
    if (typeof info !== 'object' || info === null) {
      return { status: 'unavailable', reason: 'invalid-type' };
    }
    if (!('vendor' in info)) {
      return { status: 'unavailable', reason: 'vendor-unavailable' };
    }
    const value: unknown = Reflect.get(info, 'vendor', info);
    if (typeof value !== 'string') {
      return { status: 'unavailable', reason: 'invalid-type' };
    }
    return { status: 'available', value: value.slice(0, 256), length: value.length, truncated: value.length > 256 };
  } catch {
    return { status: 'unavailable', reason: 'read-failed' };
  }
}

function readWgslLanguageFeatures({ gpu }: { gpu: GPU | undefined }): GpuCapabilitySnapshot['wgslLanguageFeatures'] {
  if (!gpu) {
    return { status: 'unavailable', reason: 'gpu-unavailable' };
  }
  try {
    if (!('wgslLanguageFeatures' in gpu)) {
      return { status: 'unavailable', reason: 'property-unavailable' };
    }
    const features: unknown = Reflect.get(gpu, 'wgslLanguageFeatures', gpu);
    if (typeof features !== 'object' || features === null) {
      return { status: 'unavailable', reason: 'invalid-value' };
    }
    const has: unknown = Reflect.get(features, 'has', features);
    if (typeof has !== 'function') {
      return { status: 'unavailable', reason: 'invalid-value' };
    }
    const supported: unknown = Reflect.apply(has, features, ['packed_4x8_integer_dot_product']);
    if (typeof supported !== 'boolean') {
      return { status: 'unavailable', reason: 'invalid-value' };
    }
    return { status: 'available', packed_4x8_integer_dot_product: supported };
  } catch {
    return { status: 'unavailable', reason: 'read-failed' };
  }
}

function readCapabilitySnapshot({ adapter, gpu, capture }: { adapter: GPUAdapter | undefined, gpu: GPU | undefined, capture: GpuCapabilitySnapshot['capture'] }): GpuCapabilitySnapshot {
  return { capture, adapterVendor: readAdapterVendor({ adapter }), wgslLanguageFeatures: readWgslLanguageFeatures({ gpu }) };
}

function readMetadata({ device, adapter }: { device: GPUDevice, adapter: GPUAdapter | undefined }): GpuMetadata {
  const adapterInfo: NonNullable<GpuMetadata['adapterInfo']> = {};
  for (const name of ['vendor', 'architecture', 'device', 'description'] as const) {
    const value = safelyRead({ read: () => Reflect.get(adapter?.info ?? {}, name) as unknown });
    if (typeof value === 'string' && value.length > 0) {
      adapterInfo[name] = value.slice(0, 256);
    }
  }
  for (const name of ['subgroupMinSize', 'subgroupMaxSize'] as const) {
    const value = safelyRead({ read: () => Reflect.get(adapter?.info ?? {}, name) as unknown });
    if (typeof value === 'number' && Number.isSafeInteger(value) && value >= 0) {
      adapterInfo[name] = value;
    }
  }
  const currentFallback = safelyRead({ read: () => adapter?.info?.isFallbackAdapter });
  const fallback = typeof currentFallback === 'boolean' ? currentFallback : safelyRead({ read: () => adapter ? Reflect.get(adapter, 'isFallbackAdapter') as unknown : undefined });
  function features({ source }: { source: () => GPUSupportedFeatures | undefined }): string[] | undefined {
    return safelyRead({
      read: () => {
        const values = source();
        if (!values) {
          return undefined;
        }
        const result: string[] = [];
        for (const value of values) {
          if (result.length >= 128) {
            break;
          }
          if (typeof value === 'string') {
            result.push(value.slice(0, 128));
          }
        }
        return result.sort();
      },
    });
  }
  const deviceLimits: Record<string, number> = {};
  // WebIDL limit accessors are usually inherited and non-enumerable.
  for (const name of ['maxTextureDimension1D', 'maxTextureDimension2D', 'maxTextureDimension3D', 'maxTextureArrayLayers', 'maxBindGroups', 'maxBindGroupsPlusVertexBuffers', 'maxBindingsPerBindGroup', 'maxDynamicUniformBuffersPerPipelineLayout', 'maxDynamicStorageBuffersPerPipelineLayout', 'maxSampledTexturesPerShaderStage', 'maxSamplersPerShaderStage', 'maxStorageBuffersPerShaderStage', 'maxStorageTexturesPerShaderStage', 'maxUniformBuffersPerShaderStage', 'maxUniformBufferBindingSize', 'maxStorageBufferBindingSize', 'minUniformBufferOffsetAlignment', 'minStorageBufferOffsetAlignment', 'maxVertexBuffers', 'maxBufferSize', 'maxVertexAttributes', 'maxVertexBufferArrayStride', 'maxInterStageShaderVariables', 'maxColorAttachments', 'maxColorAttachmentBytesPerSample', 'maxComputeWorkgroupStorageSize', 'maxComputeInvocationsPerWorkgroup', 'maxComputeWorkgroupSizeX', 'maxComputeWorkgroupSizeY', 'maxComputeWorkgroupSizeZ', 'maxComputeWorkgroupsPerDimension']) {
    const value = safelyRead({ read: () => Reflect.get(device.limits, name) as unknown });
    if (typeof value === 'number' && Number.isFinite(value) && value >= 0) {
      deviceLimits[name] = value;
    }
  }
  return {
    adapterInfo: Object.keys(adapterInfo).length ? adapterInfo : undefined,
    fallbackAdapter: typeof fallback === 'boolean' ? fallback : undefined,
    adapterFeatures: features({ source: () => adapter?.features }),
    deviceFeatures: features({ source: () => device.features }),
    deviceLimits: Object.keys(deviceLimits).length ? deviceLimits : undefined,
  };
}

/** A private facade preserves native receivers and never changes browser objects. */
function facade<T extends object>({ target, overrides }: { target: T, overrides: Partial<T> }): T {
  const methods = new Map<PropertyKey, { original: unknown, bound: unknown }>();
  return new Proxy(target, {
    get(_target, key) {
      if (Object.prototype.hasOwnProperty.call(overrides, key)) {
        return Reflect.get(overrides, key);
      }
      const value: unknown = Reflect.get(target, key, target);
      if (typeof value !== 'function') {
        return value;
      }
      let entry = methods.get(key);
      if (!entry || entry.original !== value) {
        entry = { original: value, bound: value.bind(target) };
        methods.set(key, entry);
      }
      return entry.bound;
    },
    set(_target, key, value) {
      return Reflect.set(target, key, value, target);
    },
  });
}

export function createGpuRequestObserver({ allocations }: { allocations?: ReturnType<typeof createGpuAllocationObserver> | undefined } = {}) {
  let available = true;
  let metadata: GpuMetadata | undefined;
  let capabilitySource: { adapter: GPUAdapter | undefined, gpu: GPU | undefined } | undefined;
  let capabilitySnapshot: GpuCapabilitySnapshot | undefined;
  const capabilityObservationEnabled = (): boolean => measurement?.open === true || isDebugDiagnosticsEnabled();
  const queues = new WeakMap<Measurement, GpuQueueObservation>();
  // Promise reactions cannot be detached. Bound outstanding observers across
  // request windows, including closed windows whose native waits never settle.
  const maximumOutstandingWaitObservers = 256;
  let outstandingWaitObservers = 0;
  function queueState({ current }: { current: Measurement }): GpuQueueObservation {
    let state = queues.get(current);
    if (!state) {
      state = { submitCount: 0, completionWaitCount: 0, completionWaitResolved: 0, completionWaitRejected: 0, completionWaitPending: 0, completionWaitUnobserved: 0, completionWaitDurationMs: 0, longestCompletionWaitDurationMs: 0 };
      queues.set(current, state);
    }
    return state;
  }
  function increment({ state, key }: { state: GpuQueueObservation, key: 'submitCount' | 'completionWaitCount' | 'completionWaitResolved' | 'completionWaitRejected' | 'completionWaitPending' | 'completionWaitUnobserved' }): void {
    state[key] = Math.min(Number.MAX_SAFE_INTEGER, state[key] + 1);
  }
  const totals: Omit<GpuRequests, 'metadata' | 'queue' | 'allocations'> = { bufferCount: 0, bufferBytes: 0, writeCount: 0, writeBytes: 0, largestWriteBytes: 0, writesAtLeast4MiB: 0 };
  function observe({ update }: { update: () => void }): void {
    if (!available) {
      return;
    }
    try {
      update();
      if (Object.values(totals).some(value => !Number.isSafeInteger(value) || value < 0)) {
        available = false;
      }
    } catch {
      available = false;
    }
  }
  const queueSnapshot = () => measurement?.open ? { ...queueState({ current: measurement }) } : undefined;
  const baseline = {
    queueSnapshot,
    snapshot(): GpuRequests | undefined {
      if (!available) {
        return undefined;
      }
      const queue = queueSnapshot();
      const includeCapabilities = capabilityObservationEnabled();
      if (includeCapabilities && capabilitySource && !capabilitySnapshot) {
        // A retained Worker can enter its first diagnostic request after normal
        // initialization. Use the same selected objects, without another probe.
        capabilitySnapshot = readCapabilitySnapshot({ ...capabilitySource, capture: 'retained-device' });
      }
      const observedMetadata = metadata && includeCapabilities && capabilitySnapshot ? { ...metadata, capabilitySnapshot } : metadata;
      return { ...totals, ...(observedMetadata ? { metadata: structuredClone(observedMetadata) } : {}), ...(queue ? { queue } : {}) };
    },
    wrapDevice({ device, adapter, gpu }: { device: GPUDevice, adapter?: GPUAdapter, gpu?: GPU }): GPUDevice {
      metadata = safelyRead({ read: () => readMetadata({ device, adapter }) });
      capabilitySource = { adapter, gpu };
      capabilitySnapshot = capabilityObservationEnabled() ? readCapabilitySnapshot({ adapter, gpu, capture: 'device-created' }) : undefined;
      const queue = device.queue;
      const wrapped = facade({
        target: device,
        overrides: {
          createBuffer(descriptor) {
            const buffer = device.createBuffer(descriptor);
            // Read the returned object's size, never evaluate descriptor getters again.
            observe({
              update() {
                totals.bufferCount++;
                totals.bufferBytes += buffer.size;
              },
            });
            return buffer;
          },
          queue: facade({
            target: queue,
            overrides: {
              submit(...args: Parameters<GPUQueue['submit']>) {
                const result = queue.submit(...args);
                const current = measurement;
                if (current?.open) {
                  increment({ state: queueState({ current }), key: 'submitCount' });
                }
                return result;
              },
              onSubmittedWorkDone() {
                const current = measurement;
                const started = current?.open && outstandingWaitObservers < maximumOutstandingWaitObservers ? safelyRead({ read: current.now }) : undefined;
                const result = queue.onSubmittedWorkDone();
                if (!current?.open) {
                  return result;
                }
                // Return the original promise, with native receiver and rejection unchanged.
                // Side observers never fence, await, or feed timing back into inference.
                const state = queueState({ current });
                increment({ state, key: 'completionWaitCount' });
                if (outstandingWaitObservers >= maximumOutstandingWaitObservers) {
                  increment({ state, key: 'completionWaitUnobserved' });
                  return result;
                }
                outstandingWaitObservers++;
                increment({ state, key: 'completionWaitPending' });
                function settled({ outcome }: { outcome: 'completionWaitResolved' | 'completionWaitRejected' }): void {
                  outstandingWaitObservers--;
                  if (!current?.open) {
                    return;
                  }
                  safelyRead({
                    read: () => {
                      increment({ state, key: outcome });
                      state.completionWaitPending = Math.max(0, state.completionWaitPending - 1);
                      const ended = safelyRead({ read: current.now });
                      const elapsed = started === undefined || ended === undefined ? NaN : ended - started;
                      const sum = (state.completionWaitDurationMs ?? NaN) + elapsed;
                      if (!Number.isFinite(elapsed) || elapsed < 0 || !Number.isFinite(sum)) {
                        state.completionWaitDurationMs = undefined;
                        state.longestCompletionWaitDurationMs = undefined;
                      } else {
                        state.completionWaitDurationMs = sum;
                        state.longestCompletionWaitDurationMs = Math.max(state.longestCompletionWaitDurationMs ?? 0, elapsed);
                      }
                    },
                  });
                }
                try {
                  void result.then(() => settled({ outcome: 'completionWaitResolved' }), () => settled({ outcome: 'completionWaitRejected' }));
                } catch {
                  outstandingWaitObservers--;
                  state.completionWaitPending--;
                  increment({ state, key: 'completionWaitUnobserved' });
                }
                return result;
              },
              writeBuffer(...args: Parameters<GPUQueue['writeBuffer']>) {
                const result = queue.writeBuffer(...args);
                // This is call traffic, not GPU completion or successful allocation.
                observe({
                  update() {
                    const data = args[2];
                    const unit = ArrayBuffer.isView(data) && 'BYTES_PER_ELEMENT' in data ? Number(data.BYTES_PER_ELEMENT) : 1;
                    const bytes = args[4] === undefined ? data.byteLength - (args[3] ?? 0) * unit : args[4] * unit;
                    totals.writeCount++;
                    totals.writeBytes += bytes;
                    totals.largestWriteBytes = Math.max(totals.largestWriteBytes, bytes);
                    if (bytes >= 4 * 1024 * 1024) {
                      totals.writesAtLeast4MiB++;
                    }
                  },
                });
                return result;
              },
            },
          }),
        },
      });
      if (!allocations) {
        return wrapped;
      }
      const observedQueue = wrapped.queue;
      return facade({
        target: wrapped,
        overrides: {
          ...allocations.wrap({ device, createBuffer: wrapped.createBuffer }),
          queue: facade({ target: observedQueue, overrides: allocations.wrapQueue({ queue: observedQueue }) }),
        },
      });
    },
  };
  return allocations ? {
    ...baseline,
    snapshot() {
      const value = baseline.snapshot();
      return value === undefined ? undefined : { ...value, allocations: allocations.snapshot() };
    },
  } : baseline;
}

export const TEST_ONLY = {
};
