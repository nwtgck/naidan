import { describe, expect, it } from 'vitest';
import { maximumGpuDecodeTimelineCalls, maximumGpuDistributionRowsPerKind, maximumGpuNativePhaseRecords, maximumGpuProfileGroups, maximumPendingGpuProfilePasses } from '@/features/llama-cpp-browser/performance/gpu-profile-schema';
import { maximumQwen4WindowPhaseRecords } from '@/features/llama-cpp-browser/performance/qwen4-window-phase-schema';
import { beginGpuProductionProfileMeasurement, captureGpuDistributionLine, captureGpuNativePhaseLine } from './gpu-profiler';
import { createGpuProfileFixture, createMeasurementFixture, nativeDistributionLines, nativePhaseLines, nativeWindowPhaseLines } from './gpu-profiler.test-support';

describe('diagnostic-only public WebGPU timestamp observation', () => {
  it('times an existing mixed-pipeline production pass without splitting it or adding a submit', async () => {
    const scope = beginGpuProductionProfileMeasurement();
    using _cleanup = { [Symbol.dispose]: () => scope.finish() };
    using gpu = createGpuProfileFixture({ production: true });
    scope.enter({ phase: 'decode' });
    scope.beginDecodeStep();
    const pass = gpu.encoder.beginComputePass();
    pass.setPipeline({ label: 'first' } as GPUComputePipeline);
    pass.dispatchWorkgroups(2);
    pass.setPipeline({ label: 'second' } as GPUComputePipeline);
    pass.dispatchWorkgroups(4);
    pass.end();
    const command = gpu.encoder.finish();
    expect(gpu.calls.maps).toBe(0);
    gpu.device.queue.submit([command]);
    scope.endDecodeStep({ succeeded: true });
    await scope.drain?.({ signal: undefined });
    const result = scope.finish();
    expect(result).toMatchObject({
      schedule: 'production',
      status: 'complete',
      observedPasses: 1,
      measuredPasses: 1,
      ambiguousPasses: 0,
      totalGpuMs: 1,
      readbacks: { source: 'profile-owned-buffer-mapAsync' },
      scheduleWork: { commandBuffers: 1, computePasses: 1, copyBytes: 0, unknownCopySizes: 0, mapRequests: 0, unobservedMapBuffers: 0 },
    });
    expect(result.rows).toMatchObject([{ shader: 'profile_production_pass', passes: 1, dispatches: 2, multiDispatchPasses: 1 }]);
    expect(gpu.calls).toEqual({ buffers: 2, passes: 1, dispatches: 2, resolves: 1, copies: 1, maps: 1, reads: 1, submits: 1 });
  });

  it('leaves commands that were never submitted as incomplete observations', async () => {
    const scope = beginGpuProductionProfileMeasurement();
    using _cleanup = { [Symbol.dispose]: () => scope.finish() };
    using gpu = createGpuProfileFixture({ production: true });
    gpu.encoder.beginComputePass().end();
    gpu.encoder.finish();
    await scope.drain?.({ signal: undefined });
    expect(scope.finish()).toMatchObject({ status: 'unavailable', pendingPasses: 1, measuredPasses: 0 });
    expect(gpu.calls.maps).toBe(0);
    expect(gpu.calls.submits).toBe(0);
  });

  it('captures a delayed burst of 128 command buffers with two readbacks', async () => {
    const scope = beginGpuProductionProfileMeasurement();
    using _cleanup = { [Symbol.dispose]: () => scope.finish() };
    using gpu = createGpuProfileFixture({ production: true });
    scope.enter({ phase: 'prefill' });
    const commands = Array.from({ length: 128 }, () => {
      const encoder = gpu.device.createCommandEncoder();
      const pass = encoder.beginComputePass();
      pass.dispatchWorkgroups(1);
      pass.end();
      return encoder.finish();
    });
    expect(gpu.calls).toMatchObject({ buffers: 4, maps: 0, submits: 0 });
    gpu.device.queue.submit(commands.slice(0, 63));
    expect(gpu.calls.maps).toBe(0);
    gpu.device.queue.submit(commands.slice(63));
    expect(gpu.calls.maps).toBe(2);
    await scope.drain?.({ signal: undefined });
    expect(scope.finish()).toMatchObject({
      status: 'complete',
      observedPasses: 128,
      measuredPasses: 128,
      droppedPasses: 0,
      scheduleWork: { commandBuffers: 128, computePasses: 128 },
      rows: [{ phase: 'prefill', shader: 'profile_production_pass', passes: 128, totalGpuMs: 128 }],
    });
    expect(gpu.calls).toMatchObject({ buffers: 4, resolves: 128, copies: 128, maps: 2, submits: 2 });
  });

  it('captures more than 32 passes in an encoder and reads only submitted slices at the end', async () => {
    const scope = beginGpuProductionProfileMeasurement();
    using _cleanup = { [Symbol.dispose]: () => scope.finish() };
    using gpu = createGpuProfileFixture({ production: true });
    const encode = ({ passes }: { passes: number }) => {
      const encoder = gpu.device.createCommandEncoder();
      for (let i = 0; i < passes; i++) {
        const pass = encoder.beginComputePass();
        pass.dispatchWorkgroups(1);
        pass.end();
      }
      return encoder.finish();
    };
    scope.enter({ phase: 'prefill' });
    const prefill = encode({ passes: 40 });
    encode({ passes: 3 });
    scope.enter({ phase: 'decode' });
    const decode = encode({ passes: 2 });
    gpu.device.queue.submit([prefill, decode]);
    expect(gpu.calls.maps).toBe(0);
    await scope.drain?.({ signal: undefined });
    expect(scope.finish()).toMatchObject({
      status: 'partial',
      observedPasses: 45,
      measuredPasses: 42,
      pendingPasses: 3,
      droppedPasses: 0,
      scheduleWork: { commandBuffers: 2, computePasses: 42 },
      rows: [{ phase: 'prefill', passes: 40 }, { phase: 'decode', passes: 2 }],
    });
    expect(gpu.calls).toMatchObject({ buffers: 2, resolves: 5, copies: 5, maps: 1, reads: 4, submits: 1 });
  });

  it.each([
    {
      name: 'prefill fills every shared page',
      prefill: Array.from({ length: 7_028 }, (_, index) => index < 6_770 ? 3 : 2),
      measuredPrefill: 3_072,
      total: 21_240,
    },
    {
      name: 'prefill fills the shared sample budget',
      prefill: Array.from({ length: 256 }, () => 16),
      measuredPrefill: 4_096,
      total: 4_510,
    },
  ])('preserves the first speculative window when $name and counts dropped passes during later calls', async ({ prefill, measuredPrefill, total }) => {
    const scope = beginGpuProductionProfileMeasurement();
    using _cleanup = { [Symbol.dispose]: () => scope.finish() };
    using gpu = createGpuProfileFixture({ production: true });
    const deferredMaps: (() => void)[] = [];
    gpu.setMapResult({ run: () => new Promise<void>(resolve => deferredMaps.push(resolve)) });

    const encode = ({ passes }: { passes: number }) => {
      const encoder = gpu.device.createCommandEncoder();
      for (let index = 0; index < passes; index++) {
        const pass = encoder.beginComputePass();
        pass.dispatchWorkgroups(1);
        pass.end();
      }
      return encoder.finish();
    };
    scope.enter({ phase: 'prefill' });
    for (let start = 0; start < prefill.length; start += 64) {
      gpu.device.queue.submit(prefill.slice(start, start + 64).map(passes => encode({ passes })));
    }

    scope.enter({ phase: 'decode' });
    const prefillMaps = deferredMaps.length;
    // The first ordinary decode precedes the first speculative window.
    scope.beginDecodeStep();
    for (let index = 0; index < 16; index++) {
      gpu.device.queue.submit([encode({ passes: 3 })]);
    }
    scope.endDecodeStep({ succeeded: true });
    expect(deferredMaps).toHaveLength(prefillMaps);

    scope.beginDecodeStep();
    for (let index = 0; index < 56; index++) {
      gpu.device.queue.submit([encode({ passes: index < 27 ? 7 : 6 })]);
    }
    scope.endDecodeStep({ succeeded: true });
    expect(deferredMaps).toHaveLength(prefillMaps + 1);
    for (let index = 0; index < 2; index++) {
      scope.beginDecodeStep();
      scope.endDecodeStep({ succeeded: true });
    }
    expect(deferredMaps).toHaveLength(prefillMaps + 2);

    scope.beginDecodeStep();
    gpu.device.queue.submit([encode({ passes: 3 })]);
    scope.endDecodeStep({ succeeded: true });
    scope.beginDecodeStep();
    scope.endDecodeStep({ succeeded: true });

    const drain = scope.drain?.({ signal: undefined });
    for (const complete of deferredMaps) {
      complete();
    }
    await drain;
    expect(scope.finish()).toMatchObject({
      status: 'partial',
      observedPasses: total,
      measuredPasses: measuredPrefill + 411,
      droppedPasses: total - measuredPrefill - 411,
      pendingPasses: 0,
      instrumentationErrors: 0,
      scheduleWork: { computePasses: total },
      decodeTimeline: {
        calls: 6,
        firstCalls: [
          { succeeded: true, observedPasses: 48, measuredPasses: 48, coveredMs: 48 },
          { succeeded: true, observedPasses: 363, measuredPasses: 363 },
          { succeeded: true, observedPasses: 0, measuredPasses: 0 },
          { succeeded: true, observedPasses: 0, measuredPasses: 0 },
          { succeeded: true, observedPasses: 3, measuredPasses: 0 },
          { succeeded: true, observedPasses: 0, measuredPasses: 0 },
        ],
      },
    });
  });

  it('bounds early decode pages and waits for submitted slices before reading', async () => {
    const scope = beginGpuProductionProfileMeasurement();
    using _cleanup = { [Symbol.dispose]: () => scope.finish() };
    using gpu = createGpuProfileFixture({ production: true });
    scope.enter({ phase: 'decode' });
    scope.beginDecodeStep();
    const commands = Array.from({ length: 257 }, () => {
      const encoder = gpu.device.createCommandEncoder();
      const pass = encoder.beginComputePass();
      pass.dispatchWorkgroups(1);
      pass.end();
      return encoder.finish();
    });
    scope.endDecodeStep({ succeeded: true });
    expect(gpu.calls).toMatchObject({ buffers: 8, maps: 0 });
    gpu.device.queue.submit(commands);
    await scope.drain?.({ signal: undefined });
    expect(scope.finish()).toMatchObject({
      observedPasses: 257,
      measuredPasses: 256,
      droppedPasses: 1,
      pendingPasses: 0,
      decodeTimeline: { firstCalls: [{ observedPasses: 257, measuredPasses: 256 }] },
    });
    expect(gpu.calls).toMatchObject({ submits: 1, maps: 4 });
  });

  it('reads a partially filled early page only after reserved commands are submitted', async () => {
    const scope = beginGpuProductionProfileMeasurement();
    using _cleanup = { [Symbol.dispose]: () => scope.finish() };
    using gpu = createGpuProfileFixture({ production: true });
    scope.enter({ phase: 'decode' });
    scope.beginDecodeStep();
    const commands = Array.from({ length: 2 }, () => {
      const encoder = gpu.device.createCommandEncoder();
      const pass = encoder.beginComputePass();
      pass.dispatchWorkgroups(1);
      pass.end();
      return encoder.finish();
    });
    scope.endDecodeStep({ succeeded: true });
    for (let index = 0; index < 3; index++) {
      scope.beginDecodeStep();
      scope.endDecodeStep({ succeeded: true });
    }
    expect(gpu.calls).toMatchObject({ buffers: 2, maps: 0 });
    gpu.device.queue.submit(commands.slice(0, 1));
    expect(gpu.calls.maps).toBe(0);
    gpu.device.queue.submit(commands.slice(1));
    expect(gpu.calls.maps).toBe(1);
    await scope.drain?.({ signal: undefined });
    expect(scope.finish()).toMatchObject({
      observedPasses: 2,
      measuredPasses: 2,
      pendingPasses: 0,
    });
  });

  it('continues the original GPU pass if the next timestamp page cannot be allocated', async () => {
    const scope = beginGpuProductionProfileMeasurement();
    using _cleanup = { [Symbol.dispose]: () => scope.finish() };
    using gpu = createGpuProfileFixture({ production: true });
    const encoder = gpu.device.createCommandEncoder();
    for (let index = 0; index < 1024; index++) {
      const pass = encoder.beginComputePass();
      pass.dispatchWorkgroups(1);
      pass.end();
    }
    gpu.failNextQueryAllocation();
    const unmeasured = encoder.beginComputePass();
    unmeasured.dispatchWorkgroups(1);
    unmeasured.end();
    gpu.device.queue.submit([encoder.finish()]);
    await scope.drain?.({ signal: undefined });
    expect(scope.finish()).toMatchObject({
      status: 'partial',
      observedPasses: 1025,
      measuredPasses: 1024,
      droppedPasses: 1,
      instrumentationErrors: 1,
      scheduleWork: { commandBuffers: 1, computePasses: 1025 },
    });
    expect(gpu.calls).toMatchObject({ dispatches: 1025, resolves: 64, maps: 1, submits: 1 });
  });

  it('reuses existing query readback without adding GPU work and keeps native receivers and buffer identity', () => {
    using scope = createMeasurementFixture();
    using gpu = createGpuProfileFixture();
    scope.enter({ phase: 'decode' });
    const querySet = gpu.query();
    gpu.pass({ querySet }).end();
    const bytes = gpu.read({ querySet });
    expect(new DataView(bytes).getBigUint64(8, true)).toBe(3000000n);
    const result = scope.finish();
    expect(result).toMatchObject({ status: 'complete', observedPasses: 1, measuredPasses: 1, pendingPasses: 0, totalGpuMs: 2 });
    expect(result.computePassTimeline).toEqual([{ phase: 'decode', measuredPasses: 1, spanMs: 2, coveredMs: 2 }]);
    expect(result.rows).toEqual([{ phase: 'decode', shader: 'mul_mat_vec_q4_K_f32', workgroups: [8, 2, 1], passes: 1, dispatches: 1, multiDispatchPasses: 0, totalGpuMs: 2, meanPassMs: 2, minimumPassMs: 2, maximumPassMs: 2, zeroDurationPasses: 0 }]);
    expect(gpu.calls).toEqual({ buffers: 2, passes: 1, dispatches: 1, resolves: 1, copies: 1, maps: 0, reads: 1, submits: 0 });
    const weights = gpu.device.createBuffer({ size: 16, usage: 0x0080 });
    expect(weights).toBe(gpu.rawBuffers.at(-1));
    expect(scope.finish()).toBe(result);
  });

  it('attributes timestamps to the phase at encoding, never the later readback phase', () => {
    using scope = createMeasurementFixture();
    using gpu = createGpuProfileFixture();
    const querySet = gpu.query();
    scope.enter({ phase: 'prefill' });
    gpu.pass({ querySet }).end();
    scope.enter({ phase: 'checkpoint' });
    gpu.read({ querySet });
    expect(scope.finish().rows[0]?.phase).toBe('prefill');
  });

  it('separates quantization, actual workgroup grids and phases without parsing shader names', () => {
    using scope = createMeasurementFixture();
    using gpu = createGpuProfileFixture();
    for (const phase of ['prefill', 'decode'] as const) {
      for (const shader of ['mul_mat_vec_q4_K_f32', 'mul_mat_vec_q6_K_f32']) {
        scope.enter({ phase });
        const querySet = gpu.query();
        gpu.pass({ querySet, shader }).end();
        gpu.read({ querySet });
      }
    }
    expect(scope.finish().rows).toHaveLength(4);
    expect(scope.finish().totalGpuMs).toBe(8);
  });

  it('aggregates repeated shader passes with counts, minima and maxima', () => {
    using scope = createMeasurementFixture();
    using gpu = createGpuProfileFixture();
    for (const end of [2000000n, 5000000n]) {
      const querySet = gpu.query({ values: [1000000n, end] });
      gpu.pass({ querySet }).end();
      gpu.read({ querySet });
    }
    expect(scope.finish().rows[0]).toMatchObject({ passes: 2, dispatches: 2, totalGpuMs: 5, meanPassMs: 2.5, minimumPassMs: 1, maximumPassMs: 4 });
  });

  it('reports the span and union of measured intervals within each phase', () => {
    using scope = createMeasurementFixture();
    using gpu = createGpuProfileFixture();
    scope.enter({ phase: 'decode' });
    const origin = 2n ** 56n;
    for (const [start, end] of [[0n, 2000000n], [1000000n, 4000000n], [6000000n, 8000000n]] as const) {
      const querySet = gpu.query({ values: [origin + start, origin + end] });
      gpu.pass({ querySet }).end();
      gpu.read({ querySet });
    }
    scope.enter({ phase: 'checkpoint' });
    const querySet = gpu.query({ values: [origin + 10000000n, origin + 11000000n] });
    gpu.pass({ querySet }).end();
    gpu.read({ querySet });
    expect(scope.finish().computePassTimeline).toEqual([
      { phase: 'decode', measuredPasses: 3, spanMs: 8, coveredMs: 6 },
      { phase: 'checkpoint', measuredPasses: 1, spanMs: 1, coveredMs: 1 },
    ]);
  });

  it('keeps the span and omits coverage when query readbacks arrive out of timestamp order', () => {
    using scope = createMeasurementFixture();
    using gpu = createGpuProfileFixture();
    const first = gpu.query({ values: [1000000n, 3000000n] });
    const second = gpu.query({ values: [5000000n, 7000000n] });
    gpu.pass({ querySet: first }).end();
    gpu.pass({ querySet: second }).end();
    gpu.read({ querySet: second });
    gpu.read({ querySet: first });
    expect(scope.finish().computePassTimeline).toStrictEqual([
      { phase: 'other', measuredPasses: 2, spanMs: 6, coveredMs: undefined },
    ]);
  });

  it('omits the phase span when its timestamps come from different devices', () => {
    using scope = createMeasurementFixture();
    using first = createGpuProfileFixture();
    using second = createGpuProfileFixture();
    for (const gpu of [first, second]) {
      const querySet = gpu.query();
      gpu.pass({ querySet }).end();
      gpu.read({ querySet });
    }
    expect(scope.finish()).toMatchObject({ measuredPasses: 2, totalGpuMs: 4 });
    expect(scope.finish()).not.toHaveProperty('computePassTimeline');
  });

  it('attributes delayed GPU timestamps to the native decode that recorded them', () => {
    using scope = createMeasurementFixture();
    using gpu = createGpuProfileFixture();
    scope.enter({ phase: 'decode' });
    const origin = 2n ** 56n;
    const first = gpu.query({ values: [origin, origin + 1000000n] });
    const second = gpu.query({ values: [origin + 3000000n, origin + 7000000n] });
    for (const querySet of [first, second]) {
      scope.beginDecodeStep();
      gpu.pass({ querySet }).end();
      scope.endDecodeStep({ succeeded: true });
    }
    gpu.read({ querySet: second });
    gpu.read({ querySet: first });
    expect(scope.finish().decodeTimeline).toEqual({
      calls: 2,
      firstCalls: [
        { succeeded: true, observedPasses: 1, measuredPasses: 1, spanMs: 1, coveredMs: 1 },
        { succeeded: true, observedPasses: 1, measuredPasses: 1, spanMs: 4, coveredMs: 4, previousGapMs: 2 },
      ],
    });
  });

  it('omits cross-call intervals after failed, incomplete or intervening GPU work', () => {
    using scope = createMeasurementFixture();
    using gpu = createGpuProfileFixture();
    using other = createGpuProfileFixture();
    scope.enter({ phase: 'decode' });
    for (const [index, options] of [
      { success: false, measure: true, between: false, differentDevice: false },
      { success: true, measure: true, between: false, differentDevice: false },
      { success: true, measure: true, between: true, differentDevice: false },
      { success: true, measure: false, between: false, differentDevice: false },
      { success: true, measure: true, between: false, differentDevice: false },
      { success: true, measure: true, between: false, differentDevice: true },
    ].entries()) {
      const start = BigInt(index) * 4000000n;
      if (options.between) {
        const querySet = gpu.query({ values: [start - 2000000n, start - 1000000n] });
        gpu.pass({ querySet }).end();
        gpu.read({ querySet });
      }
      const device = options.differentDevice ? other : gpu;
      const querySet = device.query({ values: [start, start + 1000000n] });
      scope.beginDecodeStep();
      device.pass({ querySet }).end();
      if (options.measure) {
        device.read({ querySet });
      }
      scope.endDecodeStep({ succeeded: options.success });
    }
    const timeline = scope.finish().decodeTimeline;
    expect(timeline?.firstCalls).toHaveLength(6);
    expect(timeline?.firstCalls.every(call => call.previousGapMs === undefined)).toBe(true);
    expect(timeline?.firstCalls[3]).toMatchObject({ succeeded: true, observedPasses: 1, measuredPasses: 0 });
  });

  it('bounds retained native decode calls', () => {
    using scope = createMeasurementFixture();
    for (let call = 0; call < maximumGpuDecodeTimelineCalls + 4; call++) {
      scope.beginDecodeStep();
      scope.endDecodeStep({ succeeded: true });
    }
    const timeline = scope.finish().decodeTimeline;
    expect(timeline?.calls).toBe(maximumGpuDecodeTimelineCalls + 4);
    expect(timeline?.firstCalls).toHaveLength(maximumGpuDecodeTimelineCalls);
    expect(timeline?.firstCalls[0]).toMatchObject({ succeeded: true, observedPasses: 0, measuredPasses: 0 });
  });

  it('observes real multi-dispatch passes without inventing per-dispatch latency or grids', () => {
    using scope = createMeasurementFixture();
    using gpu = createGpuProfileFixture();
    const querySet = gpu.query();
    gpu.pass({ querySet, dispatches: 3 }).end();
    gpu.read({ querySet });
    expect(scope.finish().rows[0]).toMatchObject({ passes: 1, dispatches: 3, multiDispatchPasses: 1, workgroups: undefined, totalGpuMs: 2 });
  });

  it('labels mixed-pipeline passes as ambiguous, not as the last shader', () => {
    using scope = createMeasurementFixture();
    using gpu = createGpuProfileFixture();
    const querySet = gpu.query();
    const pass = gpu.pass({ querySet });
    pass.setPipeline({ label: 'rms_norm' } as GPUComputePipeline);
    pass.dispatchWorkgroups(1);
    pass.end();
    gpu.read({ querySet });
    expect(scope.finish()).toMatchObject({ status: 'partial', ambiguousPasses: 1, rows: [{ shader: '[multiple-pipelines]', dispatches: 2 }] });
  });

  it('uses only the exact native HC pass labels and keeps each labeled pass separate', () => {
    using scope = createMeasurementFixture();
    using gpu = createGpuProfileFixture();
    const labels = [
      'profile_hc_k8192_m260_warm_r8',
      'profile_hc_k8192_m260_warm_r4',
      'profile_hc_k8192_m260_aa0_r8',
      'profile_hc_k8192_m260_aa1_r8',
      'profile_hc_k8192_m260_aa2_r8',
      'profile_hc_k8192_m260_aa3_r8',
      'profile_hc_k8192_m260_abba0_r8',
      'profile_hc_k8192_m260_abba1_r4',
      'profile_hc_k8192_m260_abba2_r4',
      'profile_hc_k8192_m260_abba3_r8',
      'profile_hc_k8192_m260_baab0_r4',
      'profile_hc_k8192_m260_baab1_r8',
      'profile_hc_k8192_m260_baab2_r8',
      'profile_hc_k8192_m260_baab3_r4',
    ];
    const querySets: GPUQuerySet[] = [];
    for (const profilePassLabel of labels) {
      const querySet = gpu.query();
      querySets.push(querySet);
      gpu.pass({ querySet, profilePassLabel }).end();
    }
    for (const querySet of querySets) {
      gpu.read({ querySet });
    }
    const result = scope.finish();
    expect(result.rows.map(row => row.shader)).toEqual(labels);
    expect(result.rows).toHaveLength(14);
    expect(result.rows.every(row => row.dispatches === 1 && row.passes === 1)).toBe(true);
    expect(gpu.calls).toMatchObject({ passes: 14, dispatches: 14, resolves: 14, copies: 14, maps: 0, reads: 14, submits: 0 });
  });

  it('keeps unknown and accessor pass labels on the pipeline label path without re-reading getters', () => {
    using scope = createMeasurementFixture();
    using gpu = createGpuProfileFixture();
    let descriptorLabelReads = 0;
    let pipelineLabelReads = 0;
    const firstQuery = gpu.query();
    gpu.pass({ querySet: firstQuery, profilePassLabel: 'profile_hc_k8192_m260_unknown_r8', shader: 'stock_hc_projection' }).end();
    const secondQuery = gpu.query();
    gpu.pass({
      querySet: secondQuery,
      shader: 'stock_hc_projection',
      labelDescriptor: {
        configurable: true,
        get() {
          descriptorLabelReads++;
          return 'profile_hc_k8192_m260_aa0_r8';
        },
      },
    }).end();
    const thirdQuery = gpu.query();
    const pass = gpu.pass({ querySet: thirdQuery, profilePassLabel: 'profile_hc_k8192_m260_aa0_r8', shader: 'stock_hc_projection' });
    pass.setPipeline(Object.defineProperty({}, 'label', {
      configurable: true,
      get() {
        pipelineLabelReads++;
        return 'stock_hc_projection';
      },
    }) as GPUComputePipeline);
    pass.dispatchWorkgroups(1);
    pass.end();
    gpu.read({ querySet: firstQuery });
    gpu.read({ querySet: secondQuery });
    gpu.read({ querySet: thirdQuery });
    expect(scope.finish().rows).toMatchObject([
      { shader: 'stock_hc_projection', passes: 2 },
      { shader: 'profile_hc_k8192_m260_aa0_r8', passes: 1 },
    ]);
    expect(descriptorLabelReads).toBe(0);
    expect(pipelineLabelReads).toBe(1);
    expect(gpu.calls).toMatchObject({ passes: 3, dispatches: 4, resolves: 3, copies: 3, maps: 0, reads: 3, submits: 0 });
  });

  it('keeps mixed-pipeline ambiguity when an HC profile label is present', () => {
    using scope = createMeasurementFixture();
    using gpu = createGpuProfileFixture();
    const querySet = gpu.query();
    const pass = gpu.pass({ querySet, profilePassLabel: 'profile_hc_k8192_m260_aa0_r8' });
    pass.setPipeline({ label: 'second_pipeline' } as GPUComputePipeline);
    pass.dispatchWorkgroups(1);
    pass.end();
    gpu.read({ querySet });
    expect(scope.finish()).toMatchObject({
      status: 'partial',
      ambiguousPasses: 1,
      rows: [{ shader: '[multiple-pipelines]', dispatches: 2 }],
    });
  });

  it('does not retain HC pass labels from work encoded outside a measurement', () => {
    using scope = createMeasurementFixture();
    using gpu = createGpuProfileFixture();
    scope.finish();
    const querySet = gpu.query();
    gpu.pass({ querySet, profilePassLabel: 'profile_hc_k8192_m260_aa0_r8' }).end();
    gpu.read({ querySet });
    expect(scope.finish().rows).toEqual([]);
    expect(gpu.calls).toMatchObject({ passes: 1, dispatches: 1, resolves: 1, copies: 1, maps: 0, reads: 1, submits: 0 });
  });

  it('records indirect dispatches without claiming to know their grid', () => {
    using scope = createMeasurementFixture();
    using gpu = createGpuProfileFixture();
    const querySet = gpu.query();
    const pass = gpu.pass({ querySet, dispatches: 0 });
    pass.dispatchWorkgroupsIndirect(gpu.hostBuffer(), 0);
    pass.end();
    gpu.read({ querySet });
    expect(scope.finish().rows[0]).toMatchObject({ dispatches: 1, workgroups: undefined });
  });

  it.each([0n, 100n])('preserves very short or quantized-zero measurements (%s ns)', ns => {
    using scope = createMeasurementFixture();
    using gpu = createGpuProfileFixture();
    const querySet = gpu.query({ values: [1000n, 1000n + ns] });
    gpu.pass({ querySet }).end();
    gpu.read({ querySet });
    expect(scope.finish()).toMatchObject({ status: 'complete', totalGpuMs: Number(ns) / 1000000, zeroDurationPasses: Number(ns === 0n), precision: 'browser-defined' });
  });

  it.each([[5n, 4n], [0n, BigInt(Number.MAX_SAFE_INTEGER) + 1n]])('rejects reversed or imprecise timestamps %s', (start, end) => {
    using scope = createMeasurementFixture();
    using gpu = createGpuProfileFixture();
    const querySet = gpu.query({ values: [start, end] });
    gpu.pass({ querySet }).end();
    gpu.read({ querySet });
    expect(scope.finish()).toMatchObject({ status: 'unavailable', invalidPasses: 1, measuredPasses: 0, pendingPasses: 0, rows: [] });
  });

  it('rejects empty passes rather than attributing their elapsed time to a kernel', () => {
    using scope = createMeasurementFixture();
    using gpu = createGpuProfileFixture();
    const querySet = gpu.query();
    gpu.pass({ querySet, dispatches: 0 }).end();
    gpu.read({ querySet });
    expect(scope.finish()).toMatchObject({ invalidPasses: 1, rows: [] });
  });

  it('ignores untimestamped passes and reports unavailable instead of a false zero GPU duration', () => {
    using scope = createMeasurementFixture();
    using gpu = createGpuProfileFixture();
    gpu.encoder.beginComputePass().end();
    expect(scope.finish()).toMatchObject({ status: 'unavailable', observedPasses: 0, rows: [] });
  });

  it('reports pending and malformed timestamp pairs explicitly', () => {
    using scope = createMeasurementFixture();
    using gpu = createGpuProfileFixture();
    const querySet = gpu.query();
    gpu.pass({ querySet }).end();
    gpu.encoder.beginComputePass({ timestampWrites: { querySet, beginningOfPassWriteIndex: 2 } }).end();
    expect(scope.finish()).toMatchObject({ observedPasses: 2, pendingPasses: 1, invalidPasses: 1, status: 'unavailable' });
  });

  it('supports partial query resolves, buffer offsets, split copies and partial mapped ranges', () => {
    using scope = createMeasurementFixture();
    using gpu = createGpuProfileFixture();
    const querySet = gpu.query({ values: [0n, 0n, 1000000n, 3000000n] });
    gpu.pass({ querySet, start: 2, end: 3 }).end();
    const source = gpu.resolve({ querySet, first: 2, count: 2 });
    const host = gpu.hostBuffer({ size: 64 });
    gpu.encoder.copyBufferToBuffer(source, 0, host, 16, 8);
    gpu.encoder.copyBufferToBuffer(source, 8, host, 40, 8);
    host.getMappedRange(40, 8);
    host.getMappedRange(16, 8);
    expect(scope.finish()).toMatchObject({ measuredPasses: 1, totalGpuMs: 2, pendingPasses: 0 });
  });

  it('supports the offset-free copy overload and implicit full-buffer size', () => {
    using scope = createMeasurementFixture();
    using gpu = createGpuProfileFixture();
    const querySet = gpu.query();
    gpu.pass({ querySet }).end();
    const source = gpu.resolve({ querySet });
    const host = gpu.hostBuffer();
    gpu.encoder.copyBufferToBuffer(source, host);
    host.getMappedRange();
    expect(scope.finish().measuredPasses).toBe(1);
  });

  it('does not count repeated mapping of the same timestamps twice', () => {
    using scope = createMeasurementFixture();
    using gpu = createGpuProfileFixture();
    const querySet = gpu.query();
    gpu.pass({ querySet }).end();
    const source = gpu.resolve({ querySet });
    const host = gpu.hostBuffer();
    gpu.encoder.copyBufferToBuffer(source, 0, host, 0, 16);
    host.getMappedRange();
    host.getMappedRange();
    expect(scope.finish().measuredPasses).toBe(1);
    expect(gpu.calls.reads).toBe(2);
  });

  it('invalidates metadata when a later non-timestamp copy overwrites the buffer', () => {
    using scope = createMeasurementFixture();
    using gpu = createGpuProfileFixture();
    const querySet = gpu.query();
    gpu.pass({ querySet }).end();
    const source = gpu.resolve({ querySet });
    const host = gpu.hostBuffer();
    gpu.encoder.copyBufferToBuffer(source, 0, host, 0, 16);
    const other = gpu.device.createBuffer({ size: 16, usage: 4 });
    gpu.encoder.copyBufferToBuffer(other, 0, host, 0, 16);
    host.getMappedRange();
    expect(scope.finish()).toMatchObject({ measuredPasses: 0, pendingPasses: 1 });
  });

  it('never attributes late readback to the next request, including when query slots are reused', () => {
    using old = createMeasurementFixture();
    using gpu = createGpuProfileFixture();
    const querySet = gpu.query();
    gpu.pass({ querySet }).end();
    const oldSource = gpu.resolve({ querySet });
    const oldHost = gpu.hostBuffer();
    gpu.encoder.copyBufferToBuffer(oldSource, 0, oldHost, 0, 16);
    const oldResult = old.finish();
    using next = createMeasurementFixture();
    gpu.pass({ querySet }).end();
    oldHost.getMappedRange();
    gpu.read({ querySet });
    expect(old.finish()).toBe(oldResult);
    expect(oldResult.pendingPasses).toBe(1);
    expect(next.finish()).toMatchObject({ measuredPasses: 1, pendingPasses: 0, totalGpuMs: 2 });
  });

  it('contains observer failures while preserving native exceptions', () => {
    using scope = createMeasurementFixture();
    using gpu = createGpuProfileFixture();
    gpu.freezeBuffers();
    expect(() => gpu.hostBuffer()).not.toThrow();
    gpu.failReads();
    expect(() => gpu.rawBuffers[0]!.getMappedRange()).toThrow(gpu.nativeFailure);
    expect(scope.finish().instrumentationErrors).toBe(1);
  });

  it('caps retained shader groups while still reporting total measured time and omissions', () => {
    using scope = createMeasurementFixture();
    using gpu = createGpuProfileFixture();
    for (let i = 0; i <= maximumGpuProfileGroups; i++) {
      const querySet = gpu.query();
      gpu.pass({ querySet, shader: `shader-${i}` }).end();
      gpu.read({ querySet });
    }
    expect(scope.finish()).toMatchObject({ status: 'partial', measuredPasses: maximumGpuProfileGroups + 1, ungroupedPasses: 1, totalGpuMs: (maximumGpuProfileGroups + 1) * 2 });
    expect(scope.finish().rows).toHaveLength(maximumGpuProfileGroups);
  });

  it('bounds pending samples even when the application never reads timestamps', () => {
    using scope = createMeasurementFixture();
    using gpu = createGpuProfileFixture();
    for (let i = 0; i <= maximumPendingGpuProfilePasses; i++) {
      gpu.pass({ querySet: gpu.query() }).end();
    }
    expect(scope.finish()).toMatchObject({ pendingPasses: maximumPendingGpuProfilePasses, droppedPasses: 1, measuredPasses: 0 });
  });
});

describe('native WebGPU workload distributions', () => {
  it('stores exact aggregate fields and uses the phase at emission', () => {
    using scope = createMeasurementFixture();
    scope.enter({ phase: 'prefill' });
    expect(captureGpuDistributionLine({ message: nativeDistributionLines.q4 })).toBe(true);
    expect(captureGpuDistributionLine({ message: nativeDistributionLines.coverage })).toBe(true);
    expect(captureGpuDistributionLine({ message: nativeDistributionLines.prefillRoute })).toBe(true);
    expect(captureGpuDistributionLine({ message: nativeDistributionLines.prefillRouteCoverage })).toBe(true);
    scope.enter({ phase: 'decode' });
    expect(captureGpuDistributionLine({ message: nativeDistributionLines.qsa })).toBe(true);
    expect(captureGpuDistributionLine({ message: `${nativeDistributionLines.topology}\r\n` })).toBe(true);
    expect(captureGpuDistributionLine({ message: nativeDistributionLines.topologyCoverage })).toBe(true);
    expect(scope.finish().distributions).toEqual({
      source: 'webgpu_distribution_v1',
      droppedRows: 0,
      rows: [
        { phase: 'prefill', record: { kind: 'q4k', tokens: 128, tile: 32, slots: 7, skipped: 1017, tiles: 2, tilesWithOneToFourSlots: 1, maximumExpertSlots: 5, expertHistogram: [254, 0, 1, 0, 0, 1, 0, 0, 0, 0] } },
        { phase: 'prefill', record: { kind: 'coverage', sampleKind: 'q4k', seen: 4, copied: 2, valid: 2, duplicate: 2, budget: 0, unavailable: 0 } },
        { phase: 'prefill', record: { kind: 'qsa_prefill_route', kv: 8192, tokens: 33, visible: 55296, visited: 73728, unsupported: false, indexed: true } },
        { phase: 'prefill', record: { kind: 'coverage', sampleKind: 'qsa_prefill_route', seen: 4, copied: 1, valid: 1, duplicate: 0, budget: 2, unavailable: 1 } },
        { phase: 'decode', record: { kind: 'qsa_t1', kv: 16384, tile: 32, visible: 33, empty: 510, mixed: 1, full: 1 } },
        { phase: 'decode', record: { kind: 'qsa_t1_topology', kv: 17664, heads: 16, reported: 32, subgroups: 2, active: 16, firstLane: 0, run: 16, full: false } },
        { phase: 'decode', record: { kind: 'coverage', sampleKind: 'qsa_t1_topology', seen: 2, copied: 1, valid: 1, duplicate: 0, budget: 1, unavailable: 0 } },
      ],
    });
  });

  it('retains the native raw ballot run and the WG32 full flag', () => {
    using scope = createMeasurementFixture();
    scope.enter({ phase: 'decode' });
    captureGpuDistributionLine({ message: 'webgpu_distribution_v1 qsa_t1_topology kv=4294967295 heads=16 reported=128 subgroups=2 active=17 first_lane=111 run=17 full=0' });
    captureGpuDistributionLine({ message: 'webgpu_distribution_v1 qsa_t1_topology kv=8192 heads=16 reported=32 subgroups=1 active=32 first_lane=0 run=32 full=1' });
    expect(scope.finish().distributions?.rows).toEqual([
      { phase: 'decode', record: { kind: 'qsa_t1_topology', kv: 4294967295, heads: 16, reported: 128, subgroups: 2, active: 17, firstLane: 111, run: 17, full: false } },
      { phase: 'decode', record: { kind: 'qsa_t1_topology', kv: 8192, heads: 16, reported: 32, subgroups: 1, active: 32, firstLane: 0, run: 32, full: true } },
    ]);
  });

  it('retains observed partial topology and a prefill route that falls back to stock', () => {
    using scope = createMeasurementFixture();
    scope.enter({ phase: 'decode' });
    captureGpuDistributionLine({ message: 'webgpu_distribution_v1 qsa_t1_topology kv=32768 heads=4 reported=32 subgroups=2 active=11 first_lane=8 run=8 full=0' });
    scope.enter({ phase: 'prefill' });
    captureGpuDistributionLine({ message: nativeDistributionLines.prefillRoute.replace('indexed=1', 'indexed=0') });
    captureGpuDistributionLine({ message: nativeDistributionLines.prefillRoute.replace('unsupported=0 indexed=1', 'unsupported=1 indexed=0') });
    expect(scope.finish().distributions?.rows).toEqual([
      { phase: 'decode', record: { kind: 'qsa_t1_topology', kv: 32768, heads: 4, reported: 32, subgroups: 2, active: 11, firstLane: 8, run: 8, full: false } },
      { phase: 'prefill', record: { kind: 'qsa_prefill_route', kv: 8192, tokens: 33, visible: 55296, visited: 73728, unsupported: false, indexed: false } },
      { phase: 'prefill', record: { kind: 'qsa_prefill_route', kv: 8192, tokens: 33, visible: 55296, visited: 73728, unsupported: true, indexed: false } },
    ]);
  });

  it('retains prefill route coverage when no sample copy was available', () => {
    using scope = createMeasurementFixture();
    scope.enter({ phase: 'prefill' });
    const message = 'webgpu_distribution_v1 coverage kind=qsa_prefill_route seen=2 copied=0 valid=0 duplicate=0 budget=0 unavailable=2';
    expect(captureGpuDistributionLine({ message })).toBe(true);
    expect(scope.finish().distributions?.rows).toEqual([
      { phase: 'prefill', record: { kind: 'coverage', sampleKind: 'qsa_prefill_route', seen: 2, copied: 0, valid: 0, duplicate: 0, budget: 0, unavailable: 2 } },
    ]);
  });

  it('omits distributions from empty and older profilers and consumes only reserved lines', () => {
    using scope = createMeasurementFixture();
    expect(captureGpuDistributionLine({ message: 'ggml_webgpu: 14 kernels' })).toBe(false);
    expect(captureGpuDistributionLine({ message: undefined })).toBe(false);
    for (const message of [
      nativeDistributionLines.q4 + ' expert_ids=1,2,3',
      nativeDistributionLines.q4 + ' '.repeat(256),
      nativeDistributionLines.q4.replace('skipped=1017', 'skipped=1024'),
      nativeDistributionLines.q4.replace('hist=254', 'hist=300'),
      nativeDistributionLines.qsa.replace('kv=16384', 'kv=65536'),
      nativeDistributionLines.qsa.replace('visible=33', 'visible=10000000000000000000000000'),
      nativeDistributionLines.coverage.replace('seen=4', 'seen=1'),
      nativeDistributionLines.coverage.replace('valid=2', 'valid=3'),
      nativeDistributionLines.legacyTopology.replace('reported=16', 'reported=64'),
      nativeDistributionLines.legacyTopology.replace('run=16', 'run=12'),
      nativeDistributionLines.legacyTopology.replace('full=1', 'full=0'),
      nativeDistributionLines.topology.replace('kv=17664', 'kv=8191'),
      nativeDistributionLines.topology.replace('kv=17664', 'kv=4294967296'),
      nativeDistributionLines.topology.replace('heads=16', 'heads=32'),
      nativeDistributionLines.topology.replace('reported=32', 'reported=24'),
      nativeDistributionLines.topology.replace('reported=32', 'reported=256'),
      nativeDistributionLines.topology.replace('active=16', 'active=33'),
      nativeDistributionLines.topology.replace('subgroups=2', 'subgroups=33'),
      nativeDistributionLines.topology.replace('subgroups=2', 'subgroups=1'),
      nativeDistributionLines.topology.replace('first_lane=0', 'first_lane=17'),
      nativeDistributionLines.topology.replace('reported=32 subgroups=2 active=16 first_lane=0', 'reported=64 subgroups=2 active=16 first_lane=17'),
      nativeDistributionLines.topology.replace('run=16', 'run=0'),
      nativeDistributionLines.topology.replace('full=0', 'full=1'),
      nativeDistributionLines.topology.replace('subgroups=2 active=16 first_lane=0 run=16', 'subgroups=1 active=32 first_lane=0 run=32'),
      nativeDistributionLines.topology + ' lane_ids=0,1',
      nativeDistributionLines.topologyCoverage.replace('copied=1 valid=1 duplicate=0 budget=1', 'copied=2 valid=1 duplicate=0 budget=0'),
      nativeDistributionLines.topologyCoverage.replace('duplicate=0 budget=1', 'duplicate=1 budget=0'),
      nativeDistributionLines.prefillRoute.replace('tokens=33', 'tokens=31'),
      nativeDistributionLines.prefillRoute.replace('tokens=33', 'tokens=32'),
      nativeDistributionLines.prefillRoute.replace('visited=73728', 'visited=55295'),
      nativeDistributionLines.prefillRoute.replace('visible=55296 visited=73728', 'visible=0 visited=0'),
      nativeDistributionLines.prefillRoute.replace('visible=55296', 'visible=55297'),
      nativeDistributionLines.prefillRoute.replace('unsupported=0', 'unsupported=1'),
      nativeDistributionLines.prefillRoute.replace('indexed=1', 'indexed=2'),
      nativeDistributionLines.prefillRouteCoverage.replace('seen=4', 'seen=5'),
      nativeDistributionLines.prefillRouteCoverage.replace('valid=1', 'valid=2'),
      nativeDistributionLines.prefillRouteCoverage.replace('copied=1 valid=1 duplicate=0 budget=2', 'copied=2 valid=1 duplicate=0 budget=1'),
      nativeDistributionLines.prefillRouteCoverage.replace('duplicate=0 budget=2', 'duplicate=1 budget=1'),
      nativeDistributionLines.prefillRouteCoverage.replace(' duplicate=0', ''),
      `${nativeDistributionLines.q4}\n${nativeDistributionLines.qsa}`,
    ]) {
      expect(captureGpuDistributionLine({ message })).toBe(true);
    }
    expect(scope.finish()).not.toHaveProperty('distributions');
  });

  it('bounds each record category independently and closes interrupted measurements', () => {
    using interrupted = createMeasurementFixture();
    interrupted.enter({ phase: 'prefill' });
    const { q4, coverage, qsa, qsaCoverage, topology, topologyCoverage, prefillRoute, prefillRouteCoverage } = nativeDistributionLines;
    for (const message of [q4, coverage, prefillRoute, prefillRouteCoverage]) {
      for (let i = 0; i <= maximumGpuDistributionRowsPerKind; i++) {
        captureGpuDistributionLine({ message });
      }
    }
    interrupted.enter({ phase: 'decode' });
    for (const message of [qsa, qsaCoverage, topologyCoverage, topology]) {
      for (let i = 0; i <= maximumGpuDistributionRowsPerKind; i++) {
        captureGpuDistributionLine({ message });
      }
    }
    const result = interrupted.finish();
    expect(result.distributions?.droppedRows).toBe(8);
    expect(result.distributions?.rows).toHaveLength(8 * maximumGpuDistributionRowsPerKind);
    for (const kind of ['q4k', 'qsa_t1', 'qsa_t1_topology', 'qsa_prefill_route']) {
      expect(result.distributions?.rows.filter(row => row.record.kind === kind)).toHaveLength(maximumGpuDistributionRowsPerKind);
    }
    for (const sampleKind of ['q4k', 'qsa_t1', 'qsa_t1_topology', 'qsa_prefill_route']) {
      expect(result.distributions?.rows.filter(({ record }) => record.kind === 'coverage' && record.sampleKind === sampleKind))
        .toHaveLength(maximumGpuDistributionRowsPerKind);
    }
    expect(result.distributions?.rows.at(-1)).toMatchObject({ phase: 'decode', record: { kind: 'qsa_t1_topology' } });
    expect(captureGpuDistributionLine({ message: nativeDistributionLines.coverage })).toBe(true);
    expect(interrupted.finish()).toBe(result);
    using next = createMeasurementFixture();
    expect(next.finish()).not.toHaveProperty('distributions');
  });
});

describe('native Qwen4 window phases', () => {
  it('retains nested production-decode intervals with an exact ticket and skipped intervals', () => {
    const scope = beginGpuProductionProfileMeasurement();
    using _cleanup = { [Symbol.dispose]: () => scope.finish() };
    scope.enter({ phase: 'prefill' });
    expect(captureGpuNativePhaseLine({ message: nativeWindowPhaseLines.context })).toBe(true);
    scope.enter({ phase: 'decode' });
    for (const message of Object.values(nativeWindowPhaseLines)) {
      expect(captureGpuNativePhaseLine({ message: message + '\r\n' })).toBe(true);
    }
    const result = scope.finish();
    expect(result.qwen4WindowPhases).toEqual({
      source: 'webgpu_window_phase_v1',
      invalidRecords: 0,
      droppedRecords: 0,
      records: [
        { scope: 'provider', ticket: '18446744073709551615', requested: 1, reused: false, totalUs: 200, undoUs: 20, rankedSetupUs: 30, retentionSetupUs: 0, bindUs: 10, encodeSubmitUs: 40, collectUs: 80, mapWaitUs: 60 },
        { scope: 'registry', ticket: '18446744073709551615', requested: 1, totalUs: 350, sealUs: 20, createUs: 10, submitWaitUs: 300 },
        { scope: 'context', ticket: '18446744073709551615', requested: 3, ranked: true, evaluated: 1, published: true, totalUs: 900, factoryUs: 5, baseUs: 450, reserveUs: 20, deviceUs: 400, finalizeUs: 5 },
        { scope: 'context', ticket: '0', requested: 1, ranked: false, evaluated: 0, published: false, totalUs: 10, factoryUs: 0, baseUs: -1, reserveUs: -1, deviceUs: -1, finalizeUs: -1 },
      ],
    });
    expect(result.nativePhases).toBeUndefined();
    expect(captureGpuNativePhaseLine({ message: nativeWindowPhaseLines.provider })).toBe(true);
    expect(scope.finish()).toBe(result);
    using ordinary = createMeasurementFixture();
    ordinary.enter({ phase: 'decode' });
    expect(captureGpuNativePhaseLine({ message: nativeWindowPhaseLines.provider })).toBe(true);
    expect(ordinary.finish().qwen4WindowPhases).toBeUndefined();
  });

  it('counts invalid records and bounds retained records', () => {
    const scope = beginGpuProductionProfileMeasurement();
    using _cleanup = { [Symbol.dispose]: () => scope.finish() };
    scope.enter({ phase: 'decode' });
    const line = nativeWindowPhaseLines.context;
    const invalid = [
      line.replace('context', 'unknown'),
      line.replace('ranked=1', 'ranked=2'),
      line.replace('evaluated=1', 'evaluated=4'),
      line.replace('base_us=450', 'base_us=-2'),
      line.replace('base_us=450', 'base_us=9007199254740992'),
      line.replace('18446744073709551615', '18446744073709551616'),
      nativeWindowPhaseLines.registry.replace('18446744073709551615', '0'),
      line.replace(' reserve_us=20', ''),
      line + ' device_us=5',
      line + ' ignored=42',
      line + '\ndevice_us=5',
      line + ' '.repeat(512),
    ];
    for (const message of invalid) {
      expect(captureGpuNativePhaseLine({ message })).toBe(true);
    }
    for (let index = 0; index <= maximumQwen4WindowPhaseRecords; index++) {
      captureGpuNativePhaseLine({ message: line });
    }
    const capture = scope.finish().qwen4WindowPhases!;
    expect(capture).toMatchObject({ invalidRecords: invalid.length, droppedRecords: 1 });
    expect(capture.records).toHaveLength(maximumQwen4WindowPhaseRecords);
  });
});

describe('native WebGPU phases', () => {
  it('groups samples by native route and output retrieval by measurement phase and host status', () => {
    using scope = createMeasurementFixture();
    scope.enter({ phase: 'prefill' });
    expect(captureGpuNativePhaseLine({ message: nativePhaseLines.logits })).toBe(true);
    scope.enter({ phase: 'decode' });
    captureGpuNativePhaseLine({ message: nativePhaseLines.logits });
    captureGpuNativePhaseLine({ message: nativePhaseLines.logits });
    captureGpuNativePhaseLine({ message: nativePhaseLines.logits.replace('host=0', 'host=1') });
    scope.enter({ phase: 'other' });
    captureGpuNativePhaseLine({ message: nativePhaseLines.sample });
    captureGpuNativePhaseLine({ message: nativePhaseLines.sample + '\n' });
    for (const route of ['backend', 'raw', 'grammar']) {
      captureGpuNativePhaseLine({ message: nativePhaseLines.sample.replace('route=full', `route=${route}`) });
    }
    const result = scope.finish();
    expect(result.status).toBe('unavailable');
    expect(result.nativePhases).toEqual({
      source: 'webgpu_phase_v1',
      capturedRecords: 9,
      invalidRecords: 0,
      droppedRecords: 0,
      samples: [
        { route: 'full', calls: 2, syncUs: 2, prepareUs: 4, applyUs: 6, acceptUs: 8, grammarApplyUs: 4, grammarAcceptUs: 2, grammarCalls: 2 },
        ...['backend', 'raw', 'grammar'].map(route => ({ route, calls: 1, syncUs: 1, prepareUs: 2, applyUs: 3, acceptUs: 4, grammarApplyUs: 2, grammarAcceptUs: 1, grammarCalls: 1 })),
      ],
      logits: [
        { phase: 'prefill', host: false, calls: 1, bytes: 993280, requestUs: 20 },
        { phase: 'decode', host: false, calls: 2, bytes: 1986560, requestUs: 40 },
        { phase: 'decode', host: true, calls: 1, bytes: 993280, requestUs: 20 },
      ],
    });
  });

  it('counts malformed reserved lines without recording timing data', () => {
    using scope = createMeasurementFixture();
    expect(captureGpuNativePhaseLine({ message: 'ordinary message' })).toBe(false);
    expect(captureGpuNativePhaseLine({ message: null })).toBe(false);
    const malformed = [
      nativePhaseLines.sample.replace('route=full', 'route=unsupported'),
      nativePhaseLines.sample.replace('sync_us=1', 'sync_us=-1'),
      nativePhaseLines.sample.replace('prepare_us=2', 'prepare_us=9007199254740990'),
      nativePhaseLines.sample + ' token_id=42',
      nativePhaseLines.sample + '\n\n',
      nativePhaseLines.logits.replace('host=0', 'host=2'),
      nativePhaseLines.logits + ' '.repeat(256),
      `${nativePhaseLines.logits}\n${nativePhaseLines.sample}`,
    ];
    for (const message of malformed) {
      expect(captureGpuNativePhaseLine({ message })).toBe(true);
    }
    expect(scope.finish().nativePhases).toEqual({
      source: 'webgpu_phase_v1',
      capturedRecords: 0,
      invalidRecords: malformed.length,
      droppedRecords: 0,
      samples: [],
      logits: [],
    });
  });

  it('aggregates the required unmasked grammar rank and counts samples without a rank', () => {
    using scope = createMeasurementFixture();
    scope.enter({ phase: 'decode' });
    for (const message of [
      'webgpu_phase_v1 grammar-rank result=rank eligible=44 required=96 observe_us=7',
      'webgpu_phase_v1 grammar-rank result=rank eligible=61 required=128 observe_us=12',
      'webgpu_phase_v1 grammar-rank result=rank eligible=40 required=129 observe_us=5',
      'webgpu_phase_v1 grammar-rank result=waiting eligible=0 required=0 observe_us=1',
      'webgpu_phase_v1 grammar-rank result=tied eligible=52 required=0 observe_us=8',
      'webgpu_phase_v1 grammar-rank result=rank eligible=40 required=39 observe_us=4',
      'webgpu_phase_v1 grammar-rank result=waiting eligible=0 required=1 observe_us=1',
    ]) {
      expect(captureGpuNativePhaseLine({ message })).toBe(true);
    }
    expect(scope.finish().nativePhases).toEqual({
      source: 'webgpu_phase_v1',
      capturedRecords: 5,
      invalidRecords: 2,
      droppedRecords: 0,
      samples: [],
      logits: [],
      grammarRanks: [
        { bucket: 'le-128', calls: 2, eligibleTotal: 105, maximumRequired: 128, observeUs: 19 },
        { bucket: 'le-256', calls: 1, eligibleTotal: 40, maximumRequired: 129, observeUs: 5 },
        { bucket: 'waiting', calls: 1, eligibleTotal: 0, maximumRequired: 0, observeUs: 1 },
        { bucket: 'tied', calls: 1, eligibleTotal: 52, maximumRequired: 0, observeUs: 8 },
      ],
    });
  });

  it('caps aggregation and leaves attempts with no native records unchanged', () => {
    using closed = createMeasurementFixture();
    for (let i = 0; i <= maximumGpuNativePhaseRecords; i++) {
      captureGpuNativePhaseLine({ message: nativePhaseLines.sample });
    }
    const result = closed.finish();
    expect(result.nativePhases).toMatchObject({
      capturedRecords: maximumGpuNativePhaseRecords,
      droppedRecords: 1,
      samples: [{ route: 'full', calls: maximumGpuNativePhaseRecords }],
    });
    expect(captureGpuNativePhaseLine({ message: nativePhaseLines.logits })).toBe(true);
    expect(closed.finish()).toBe(result);
    expect(result.nativePhases?.logits).toEqual([]);
    using next = createMeasurementFixture();
    expect(next.finish()).not.toHaveProperty('nativePhases');
  });
});

describe('native prefill attribution', () => {
  it('joins existing timestamps to the encode owner and aggregates after the first 64 samples', () => {
    using scope = createMeasurementFixture();
    using gpu = createGpuProfileFixture();
    scope.enter({ phase: 'prefill' });
    for (let i = 0; i < 80; i++) {
      const serial = 900 + i;
      const pos = i < 40 ? 8192 + 128 * i : 16384 + 128 * i;
      expect(captureGpuNativePhaseLine({ message: `webgpu_prefill_v1 call serial=${serial}\n` })).toBe(true);
      const querySet = gpu.query();
      const label = `bicore-prefill-v1 ${serial}/1/${pos}/128/19/17664/3/5/0/256/128/16/1/0/256/16/128/1/17`;
      gpu.pass({ querySet, profilePassLabel: label, shader: 'flash_attn_ranked_tile_pair_sg32' }).end();
      captureGpuNativePhaseLine({ message: `webgpu_prefill_v1 selector serial=${serial} ubatch=1 pos=${pos} tokens=128 layer=19 kv=17664 visible=20 visited=100 unsupported=0 indexed=1` });
      captureGpuNativePhaseLine({ message: `webgpu_prefill_v1 ubatch serial=${serial} ubatch=1 pos=${pos} tokens=128 reuse=1 build_us=0 alloc_us=0 graph_wall_us=2000 encode_us=600 pipelines=1 pipeline_us=100 success=1` });
      scope.enter({ phase: 'checkpoint' });
      gpu.read({ querySet });
      scope.enter({ phase: 'prefill' });
    }
    const data = scope.finish().prefillAttribution!;
    expect(data.calls).toBe(80);
    expect(data.invalidRecords).toBe(0);
    expect(data.passes).toEqual(['8-16k', '16k+'].map(position => ({
      position,
      query: '65-128',
      stage: 'qsa-attention',
      route: 'conditional-indexed',
      observedPasses: 40,
      measuredPasses: 40,
      gpuMs: 80,
    })));
    expect(data.ubatches).toEqual(['8-16k', '16k+'].map(position => ({
      position,
      query: '65-128',
      ubatches: 40,
      reusedGraphs: 40,
      graphBuildUs: 0,
      graphAllocUs: 0,
      graphWallUs: 80000,
      encodeUs: 24000,
      pipelines: 40,
      pipelineUs: 4000,
      succeeded: 40,
    })));
    expect(data.selectors.map(row => [row.samples, row.indexed, row.visibleRows, row.visitedRows])).toEqual([[40, 40, 800, 4000], [40, 40, 800, 4000]]);
    expect(data.selectorExamples).toHaveLength(2);
    expect(data.examples).toHaveLength(2);
    expect(data.examples[0]).toMatchObject({ stage: 'qsa-attention', kv: 17664, layer: 19, tokens: 128, kernel: 'flash_attn_ranked_tile_pair_sg32' });
    expect(gpu.calls).toEqual({ buffers: 160, passes: 80, dispatches: 80, resolves: 80, copies: 80, maps: 0, reads: 80, submits: 0 });
  });

  it('retains pending coverage after interruption and rejects stale native attribution', () => {
    using interrupted = createMeasurementFixture();
    using gpu = createGpuProfileFixture();
    interrupted.enter({ phase: 'prefill' });
    const querySet = gpu.query();
    captureGpuNativePhaseLine({ message: 'webgpu_prefill_v1 call serial=40' });
    gpu.pass({ querySet, profilePassLabel: 'bicore-prefill-v1 40/1/24569/32/22/0/10/0/1/4096/8192/1/1/0/8192/32/1/1/23' }).end();
    const old = interrupted.finish();
    expect(old.prefillAttribution?.passes).toEqual([{
      position: '16k+',
      query: '1-32',
      stage: 'hc-up',
      route: 'backend',
      observedPasses: 1,
      measuredPasses: 0,
      gpuMs: 0,
    }]);
    using next = createMeasurementFixture();
    next.enter({ phase: 'prefill' });
    captureGpuNativePhaseLine({ message: 'webgpu_prefill_v1 call serial=41' });
    const stale = gpu.query();
    gpu.pass({ querySet: stale, profilePassLabel: 'bicore-prefill-v1 40/1/24569/32/22/0/10/0/1/4096/8192/1/1/0/8192/32/1/1/23' }).end();
    gpu.read({ querySet: stale });
    gpu.read({ querySet });
    expect(next.finish().prefillAttribution).toMatchObject({ invalidRecords: 1, passes: [], examples: [] });
    expect(interrupted.finish()).toBe(old);
  });
});
