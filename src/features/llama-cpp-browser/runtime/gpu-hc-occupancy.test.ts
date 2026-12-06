import { describe, expect, it } from 'vitest';

import { HcOccupancyCapture, parseHcPassLabel } from './gpu-hc-occupancy';
import { createGpuProfileFixture, createMeasurementFixture } from './gpu-profiler.test-support';

const sequences = { aa: '8888', abba: '8448', baab: '4884' };
type Fixture = ReturnType<typeof createGpuProfileFixture>;

function recordPass({ gpu, label, groups, dispatches, ns, measure = true, origin = 100n }: {
  gpu: Fixture, label: string, groups: number, dispatches: number, ns: bigint, measure?: boolean, origin?: bigint,
}) {
  const query = gpu.query({ values: [origin, origin + ns] });
  const pass = gpu.pass({ querySet: query, profilePassLabel: label, shader: 'ordinary_hc', dispatches: 0 });
  for (let dispatch = 0; dispatch < dispatches; dispatch++) {
    pass.dispatchWorkgroups(groups);
  }
  pass.end();
  if (measure) {
    gpu.read({ querySet: query });
  }
  return query;
}

describe('HC occupancy measurements', () => {
  it('uses the first complete time level over the resolution floor and leaves production timing separate', () => {
    using gpu = createGpuProfileFixture();
    using scope = createMeasurementFixture();
    scope.enter({ phase: 'decode' });
    scope.beginDecodeStep();
    gpu.encoder.beginComputePass({ label: 'profile_hc_v2_warmup' }).end();
    for (const dispatches of [16, 32]) {
      for (const [sequence, variants] of Object.entries(sequences)) {
        for (const [index, variant] of [...variants].entries()) {
          const ns = dispatches === 16 ? 65536n : variant === '4' ? 2400000n : 3200000n;
          recordPass({
            gpu,
            dispatches,
            ns,
            groups: variant === '4' ? 65 : 33,
            label: `profile_hc_v2_bf16_warm_0_${sequence}${index}_r${variant}_x${dispatches}`,
          });
        }
      }
    }
    recordPass({ gpu, label: 'profile_hc_v2_bf16_canonical_0_r8', groups: 33, dispatches: 1, ns: 65536n });
    scope.endDecodeStep({ succeeded: true });
    const result = scope.finish();
    expect(result).toMatchObject({
      observedPasses: 1,
      measuredPasses: 1,
      totalGpuMs: 0.065536,
      rows: [{ shader: 'ordinary_hc', workgroups: [33, 1, 1] }],
      decodeTimeline: { firstCalls: [{ observedPasses: 1, measuredPasses: 1 }] },
      hcOccupancy: {
        productionStatus: 'partial',
        production: [{ ordinal: 0, variant: 'r8', totalMs: 0.065536 }],
        weights: [{
          ordinal: 0,
          cohort: 'warm',
          status: 'complete',
          statistics: { repetitions: 32, medianR4Ms: 0.075, medianR8Ms: 0.1, aaSpreadMs: 0 },
        }],
      },
    });
    expect(result.computePassTimeline).toBeUndefined();
    expect(result.decodeTimeline?.firstCalls[0]?.spanMs).toBeUndefined();
    expect(result.hcOccupancy?.weights[0]?.statistics?.abbaDeltaMs).toBeCloseTo(-0.025);
    expect(result.hcOccupancy?.weights[0]?.statistics?.baabDeltaMs).toBeCloseTo(-0.025);
    expect(result.hcOccupancy?.weights[0]?.samples).toHaveLength(24);
  });

  it('preserves a late missing readback, rejects a mismatched grid, and keeps a new request separate', () => {
    using gpu = createGpuProfileFixture();
    using first = createMeasurementFixture();
    const querySet = recordPass({
      gpu,
      label: 'profile_hc_v2_q8_0_representative_78_abba1_r4_x128',
      groups: 65,
      dispatches: 128,
      ns: 3000000n,
      measure: false,
    });
    expect(first.finish().hcOccupancy?.weights).toEqual([{
      weightType: 'q8_0',
      ordinal: 78,
      cohort: 'representative',
      status: 'missing',
      samples: [],
    }]);
    using second = createMeasurementFixture();
    gpu.read({ querySet });
    const query = gpu.query({ values: [100n, 4000000n] });
    const pass = gpu.pass({ querySet: query, profilePassLabel: 'profile_hc_v2_q8_0_representative_78_aa0_r8_x16', dispatches: 0 });
    for (let i = 0; i < 16; i++) {
      pass.dispatchWorkgroups(i === 1 ? 65 : 33);
    }
    pass.end();
    gpu.read({ querySet: query });
    expect(second.finish()).toMatchObject({
      observedPasses: 0,
      measuredPasses: 0,
      pendingPasses: 0,
      hcOccupancy: { weights: [{ ordinal: 78, status: 'missing', samples: [] }] },
    });
  });

  it('reports insufficient resolution only after the complete maximum repetition level', () => {
    const profile = new HcOccupancyCapture();
    for (const [sequence, variants] of Object.entries(sequences)) {
      for (const [index, variant] of [...variants].entries()) {
        const pass = parseHcPassLabel({ label: `profile_hc_v2_q8_0_representative_3_${sequence}${index}_r${variant}_x128` });
        if (!pass || pass.kind !== 'probe') {
          throw new Error('fixture must use a valid labelled interval');
        }
        profile.begin({ pass });
        profile.record({ pass, durationMs: 0.065536, dispatches: 128, grid: [variant === '4' ? 65 : 33, 1, 1], ambiguous: false });
      }
    }
    expect(profile.finish()?.weights[0]).toMatchObject({ status: 'insufficient-resolution', ordinal: 3, cohort: 'representative' });
    expect(profile.finish()?.weights[0]?.statistics).toBeUndefined();
    expect(parseHcPassLabel({ label: 'profile_hc_v2_q8_0_representative_4_baab0_r4_x128' })).toBeUndefined();
    expect(parseHcPassLabel({ label: 'profile_hc_v2_bf16_warm_0_baab0_r8_x128' })).toBeUndefined();
  });

  it('reports census sums only for both resolved variants on exactly the same 80 weights', () => {
    const capture = new HcOccupancyCapture();
    for (let ordinal = 0; ordinal < 80; ordinal++) {
      const order = (Math.floor(ordinal / 2) + ordinal % 2) % 2 === 0 ? 'ab' : 'ba';
      for (const [position, variant] of [...(order === 'ab' ? '84' : '48')].entries()) {
        const pass = parseHcPassLabel({ label: `profile_hc_v2_q8_0_census_${ordinal}_${order}${position}_r${variant}_x128` });
        if (!pass || pass.kind !== 'census') {
          throw new Error('fixture must use a valid census interval');
        }
        capture.begin({ pass });
        if (ordinal === 79 && variant === '4') {
          expect(capture.finish()?.census).toMatchObject({ status: 'missing', pairedWeights: 79, resolvedWeights: 79 });
          expect(capture.finish()?.census?.sums).toBeUndefined();
          capture.record({ pass, durationMs: Infinity, dispatches: 128, grid: [65, 1, 1], ambiguous: false });
          expect(capture.finish()?.census?.pairedWeights).toBe(79);
        }
        capture.record({
          pass,
          durationMs: variant === '4' ? 2.56 : 3.2,
          dispatches: 128,
          grid: [variant === '4' ? 65 : 33, 1, 1],
          ambiguous: false,
        });
      }
    }
    expect(capture.finish()?.census).toMatchObject({ pairedWeights: 80, resolvedWeights: 80, status: 'complete' });
    expect(capture.finish()?.census?.sums?.r4Ms).toBeCloseTo(1.6);
    expect(capture.finish()?.census?.sums?.r8Ms).toBeCloseTo(2);
    expect(capture.finish()?.production).toEqual([]);
  });

  it('excludes census intervals that occur between ordinary decode calls from phase spans and gaps', () => {
    using gpu = createGpuProfileFixture();
    using scope = createMeasurementFixture();
    scope.enter({ phase: 'decode' });
    scope.beginDecodeStep();
    recordPass({ gpu, label: 'profile_hc_v2_q8_0_canonical_0_r4', groups: 65, dispatches: 1, ns: 65536n });
    scope.endDecodeStep({ succeeded: true });
    recordPass({ gpu, label: 'profile_hc_v2_q8_0_census_0_ab0_r8_x128', groups: 33, dispatches: 128, ns: 3000000n });
    scope.beginDecodeStep();
    recordPass({ gpu, label: 'profile_hc_v2_q8_0_canonical_1_r4', groups: 65, dispatches: 1, ns: 65536n, origin: 5000000n });
    scope.endDecodeStep({ succeeded: true });
    const result = scope.finish();
    expect(result).toMatchObject({
      observedPasses: 2,
      measuredPasses: 2,
      totalGpuMs: 0.131072,
      hcOccupancy: { census: { pairedWeights: 0, weights: [{ ordinal: 0, r8TotalMs: 3 }] } },
    });
    expect(result.computePassTimeline).toBeUndefined();
    expect(result.decodeTimeline?.firstCalls[1]?.previousGapMs).toBeUndefined();
  });
});
