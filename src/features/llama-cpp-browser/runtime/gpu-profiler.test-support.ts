/* eslint-disable local-rules-named-args/require-named-args -- WebGPU fixture methods reproduce the browser API positional signatures and receiver semantics. */
import { beginGpuProfileMeasurement, createGpuProfileObserver, createGpuProductionProfileObserver } from './gpu-profiler';

export const nativeDistributionLines = {
  q4: 'webgpu_distribution_v1 q4k tokens=128 tile=32 slots=7 skipped=1017 tiles=2 tiles_1to4=1 max=5 hist=254,0,1,0,0,1,0,0,0,0',
  qsa: 'webgpu_distribution_v1 qsa_t1 kv=16384 tile=32 visible=33 empty=510 mixed=1 full=1',
  coverage: 'webgpu_distribution_v1 coverage kind=q4k seen=4 copied=2 valid=2 duplicate=2 budget=0 unavailable=0',
  qsaCoverage: 'webgpu_distribution_v1 coverage kind=qsa_t1 seen=1 copied=1 valid=1 duplicate=0 budget=0 unavailable=0',
  legacyTopology: 'webgpu_distribution_v1 qsa_t1_topology kv=8192 heads=8 reported=16 subgroups=1 active=16 first_lane=0 run=16 full=1',
  topology: 'webgpu_distribution_v1 qsa_t1_topology kv=17664 heads=16 reported=32 subgroups=2 active=16 first_lane=0 run=16 full=0',
  topologyCoverage: 'webgpu_distribution_v1 coverage kind=qsa_t1_topology seen=2 copied=1 valid=1 duplicate=0 budget=1 unavailable=0',
  prefillRoute: 'webgpu_distribution_v1 qsa_prefill_route kv=8192 tokens=33 visible=55296 visited=73728 unsupported=0 indexed=1',
  prefillRouteCoverage: 'webgpu_distribution_v1 coverage kind=qsa_prefill_route seen=4 copied=1 valid=1 duplicate=0 budget=2 unavailable=1',
};

export const nativePhaseLines = {
  sample: 'webgpu_phase_v1 sample route=full sync_us=1 prepare_us=2 apply_us=3 accept_us=4 grammar_apply_us=2 grammar_accept_us=1 grammar_calls=1',
  logits: 'webgpu_phase_v1 logits host=0 bytes=993280 request_us=20',
};

// Beyond the JavaScript safe-integer range, so ticket correlation exercises the string contract.
export const nativeWindowPhaseLines = {
  provider: 'webgpu_window_phase_v1 provider ticket=18446744073709551615 requested=1 reused=0 total_us=200 undo_us=20 ranked_setup_us=30 retention_setup_us=0 bind_us=10 encode_submit_us=40 collect_us=80 map_wait_us=60',
  registry: 'webgpu_window_phase_v1 registry ticket=18446744073709551615 requested=1 total_us=350 seal_us=20 create_us=10 submit_wait_us=300',
  context: 'webgpu_window_phase_v1 context ticket=18446744073709551615 ranked=1 requested=3 evaluated=1 published=1 total_us=900 factory_us=5 base_us=450 reserve_us=20 device_us=400 finalize_us=5',
  failed: 'webgpu_window_phase_v1 context ticket=0 ranked=0 requested=1 evaluated=0 published=0 total_us=10 factory_us=0 base_us=-1 reserve_us=-1 device_us=-1 finalize_us=-1',
};

export function createMeasurementFixture() {
  const scope = beginGpuProfileMeasurement();
  return {
    ...scope,
    [Symbol.dispose]() {
      scope.finish();
    },
  };
}

/** A strict-receiver WebGPU fixture. Only the application issues GPU work;
 * readback calls and pass/dispatch counts expose accidental observer work. */
export function createGpuProfileFixture({ now, production }: { now?: () => number, production?: true } = {}) {
  const calls = { buffers: 0, passes: 0, dispatches: 0, resolves: 0, copies: 0, maps: 0, reads: 0, submits: 0 };
  const storage = new WeakMap<GPUBuffer, ArrayBuffer>();
  const timestamps = new WeakMap<GPUQuerySet, bigint[]>();
  const rawBuffers: GPUBuffer[] = [];
  let frozenBuffer = false;
  let frozenMapMethod = false;
  const nativeFailure = new Error('native read failure');
  let queryAllocationFailed = false;
  let readFailure = false;
  let mapResult: (() => Promise<void>) | undefined;
  function brand({ received, expected }: { received: unknown, expected: unknown }): void {
    if (received !== expected) {
      throw new Error('illegal native receiver');
    }
  }
  const native = {
    label: 'fixture device',
    queue: {
      submit(_commands: GPUCommandBuffer[]) {
        brand({ received: this, expected: native.queue });
        calls.submits++;
      },
    },
    createQuerySet({ count }: GPUQuerySetDescriptor) {
      brand({ received: this, expected: native });
      if (queryAllocationFailed) {
        queryAllocationFailed = false;
        throw new Error('timestamp query allocation failed');
      }
      const querySet = {
        destroy() {
          brand({ received: this, expected: querySet });
        },
      } as GPUQuerySet;
      timestamps.set(querySet, Array.from({ length: count }, (_, index) => BigInt(index + 1) * 1000000n));
      return querySet;
    },
    createBuffer(descriptor: GPUBufferDescriptor) {
      brand({ received: this, expected: native });
      calls.buffers++;
      const data = new ArrayBuffer(Number(descriptor.size));
      const raw = {
        size: Number(descriptor.size),
        usage: descriptor.usage,
        mapAsync() {
          brand({ received: this, expected: raw });
          calls.maps++;
          return mapResult ? mapResult() : Promise.resolve();
        },
        getMappedRange(offset = 0, size = data.byteLength - offset) {
          brand({ received: this, expected: raw });
          calls.reads++;
          if (readFailure) {
            throw nativeFailure;
          }
          return data.slice(offset, offset + size);
        },
        unmap() {
          brand({ received: this, expected: raw });
        },
        destroy() {
          brand({ received: this, expected: raw });
        },
      };
      const buffer = raw as unknown as GPUBuffer;
      storage.set(buffer, data);
      rawBuffers.push(buffer);
      if (frozenMapMethod) {
        Object.defineProperty(buffer, 'mapAsync', { configurable: false, writable: false });
      }
      if (frozenBuffer) {
        Object.freeze(buffer);
      }
      return buffer;
    },
    createCommandEncoder() {
      brand({ received: this, expected: native });
      const encoder = {
        beginComputePass(_descriptor?: GPUComputePassDescriptor) {
          brand({ received: this, expected: encoder });
          calls.passes++;
          const pass = {
            setPipeline(_pipeline: GPUComputePipeline) {
              brand({ received: this, expected: pass });
            },
            dispatchWorkgroups(_x: number, _y?: number, _z?: number) {
              brand({ received: this, expected: pass });
              calls.dispatches++;
            },
            dispatchWorkgroupsIndirect(_buffer: GPUBuffer, _offset: number) {
              brand({ received: this, expected: pass });
              calls.dispatches++;
            },
            end() {
              brand({ received: this, expected: pass });
            },
          };
          return pass as unknown as GPUComputePassEncoder;
        },
        resolveQuerySet(query: GPUQuerySet, first: number, count: number, target: GPUBuffer, offset: number) {
          brand({ received: this, expected: encoder });
          calls.resolves++;
          const view = new DataView(storage.get(target)!);
          for (let i = 0; i < count; i++) {
            view.setBigUint64(offset + i * 8, timestamps.get(query)?.[first + i] ?? 0n, true);
          }
        },
        copyBufferToBuffer(...args: [GPUBuffer, GPUBuffer, number?] | [GPUBuffer, number, GPUBuffer, number, number?]) {
          brand({ received: this, expected: encoder });
          calls.copies++;
          const source = args[0];
          const from = typeof args[1] === 'number' ? args[1] : 0;
          const target = typeof args[1] === 'number' ? args[2] as GPUBuffer : args[1];
          const to = typeof args[1] === 'number' ? args[3] ?? 0 : 0;
          const size = (typeof args[1] === 'number' ? args[4] : args[2] as number | undefined) ?? source.size - from;
          new Uint8Array(storage.get(target)!).set(new Uint8Array(storage.get(source)!, from, size), to);
        },
        finish() {
          brand({ received: this, expected: encoder });
          return {} as GPUCommandBuffer;
        },
      };
      return encoder as unknown as GPUCommandEncoder;
    },
  };
  const observer = production ? createGpuProductionProfileObserver() : createGpuProfileObserver({ now });
  const device = observer.wrapDevice({ device: native as unknown as GPUDevice });
  const encoder = device.createCommandEncoder();
  function query({ values = [1000000n, 3000000n] }: { values?: bigint[] } = {}): GPUQuerySet {
    const result = {} as GPUQuerySet;
    timestamps.set(result, values);
    return result;
  }
  function pass({ querySet, start = 0, end = 1, shader = 'mul_mat_vec_q4_K_f32', dispatches = 1,
    profilePassLabel, labelDescriptor,
  }: {
    querySet: GPUQuerySet, start?: number, end?: number, shader?: string, dispatches?: number,
    profilePassLabel?: string, labelDescriptor?: PropertyDescriptor,
  }): GPUComputePassEncoder {
    const descriptor: GPUComputePassDescriptor = {
      timestampWrites: { querySet, beginningOfPassWriteIndex: start, endOfPassWriteIndex: end },
    };
    if (profilePassLabel !== undefined) {
      Object.defineProperty(descriptor, 'label', { configurable: true, enumerable: true, value: profilePassLabel });
    } else if (labelDescriptor !== undefined) {
      Object.defineProperty(descriptor, 'label', labelDescriptor);
    }
    const result = encoder.beginComputePass(descriptor);
    result.setPipeline({ label: shader } as GPUComputePipeline);
    for (let i = 0; i < dispatches; i++) {
      result.dispatchWorkgroups(8, 2);
    }
    return result;
  }
  function resolve({ querySet, first = 0, count = 2 }: { querySet: GPUQuerySet, first?: number, count?: number }): GPUBuffer {
    const buffer = device.createBuffer({ size: count * 8, usage: 0x0200 | 0x0004 });
    encoder.resolveQuerySet(querySet, first, count, buffer, 0);
    return buffer;
  }
  function hostBuffer({ size = 16 }: { size?: number } = {}): GPUBuffer {
    return device.createBuffer({ size, usage: 0x0001 | 0x0008 });
  }
  function read({ querySet }: { querySet: GPUQuerySet }): ArrayBuffer {
    const source = resolve({ querySet });
    const target = hostBuffer();
    encoder.copyBufferToBuffer(source, 0, target, 0, 16);
    return target.getMappedRange();
  }
  return {
    device,
    encoder,
    query,
    pass,
    resolve,
    hostBuffer,
    read,
    calls,
    rawBuffers,
    nativeFailure,
    failNextQueryAllocation() {
      queryAllocationFailed = true;
    },
    setMapResult({ run }: { run: () => Promise<void> }) {
      mapResult = run;
    },
    freezeMapMethods() {
      frozenMapMethod = true;
    },
    freezeBuffers() {
      frozenBuffer = true;
    },
    failReads() {
      readFailure = true;
    },
    [Symbol.dispose]() { /* The fixture owns no native resources or global hooks. */ },
  };
}
