// @vitest-environment node
import { describe, expect, it } from 'vitest';
import JSZip from 'jszip';
import { performanceEnvironment, performancePlan, performanceReport } from '@/features/llama-cpp-browser/test-utils/performance.test-support';
import { gpuProfilingProfile } from '@/features/llama-cpp-browser/types';
import { beginGpuProductionProfileMeasurement, captureGpuDistributionLine, captureGpuNativePhaseLine } from '@/features/llama-cpp-browser/runtime/gpu-profiler';
import { createGpuProfileFixture, createMeasurementFixture, nativeDistributionLines, nativeWindowPhaseLines } from '@/features/llama-cpp-browser/runtime/gpu-profiler.test-support';
import { performanceArchive } from './archive';
import { summarizePerformance } from './summary';
import { summarizeGpuProfiles } from './gpu-profile-summary';
import { gpuProfileSchema, maximumGpuProfileGroups } from './gpu-profile-schema';
import { planSchema, type PerformanceSnapshot } from './types';
import { createPerformancePlan } from './plan';

function snapshot(): PerformanceSnapshot {
  const plan = performancePlan();
  return {
    plan,
    environment: performanceEnvironment(),
    status: 'completed',
    modelErrors: [],
    trials: [{
      id: 'gpu_attempt',
      stepId: plan.steps[0]!.id,
      modelIndex: 0,
      status: 'succeeded',
      startedAt: plan.createdAt,
      input: [{ role: 'user', content: 'fixture' }],
      options: { ...plan.options, profile: gpuProfilingProfile },
      partialText: 'answer',
      partialReasoning: '',
      output: { content: 'answer', reasoningContent: '', toolCalls: [], finishReason: 'stop' },
      elapsedMs: 300,
      receivedEvents: 1,
      hiddenObserved: false,
      summary: performanceReport(),
      warnings: [],
      exclusion: [],
    }],
  };
}

function profile() {
  using gpu = createGpuProfileFixture();
  using measurement = createMeasurementFixture();
  for (const { phase, shader, start, end } of [
    { phase: 'prefill', shader: 'mul_mat_q4_K', start: 1000000n, end: 9000000n },
    { phase: 'decode', shader: 'mul_mat_vec_q4_K', start: 10000000n, end: 12000000n },
    { phase: 'decode', shader: 'mul_mat_vec_q6_K', start: 15000000n, end: 21000000n },
  ] as const) {
    measurement.enter({ phase });
    if (phase === 'decode') {
      measurement.beginDecodeStep();
      captureGpuNativePhaseLine({ message: 'webgpu_phase_v1 grammar-rank result=rank eligible=65 required=80 observe_us=5' });
    }
    const querySet = gpu.query({ values: [start, end] });
    gpu.pass({ querySet, shader }).end();
    gpu.read({ querySet });
    if (phase === 'decode') {
      measurement.endDecodeStep({ succeeded: true });
    }
  }
  return measurement.finish();
}

describe('GPU profiling archive attribution and quality', () => {
  it('keeps an observed profiling runtime out of ordinary rates even without timing observations', async () => {
    const source = snapshot();
    const trial = source.trials[0]!;
    trial.options.profile = 'webgpu-wasm64-jspi';
    trial.summary!.profile = gpuProfilingProfile;
    trial.summary!.modelExecution = { kind: 'nativeArchitecture', qwen4Optimization: { requested: 'enabled', selected: 'disabled' } };
    expect(summarizePerformance({ snapshot: source })).toEqual([]);
    const zip = await JSZip.loadAsync(await (await performanceArchive({ snapshot: source })).arrayBuffer());
    const runtime = {
      requestedProfile: 'webgpu-wasm64-jspi',
      observedProfile: gpuProfilingProfile,
      observationStatus: 'missing',
    };
    expect(JSON.parse(await zip.file('gpu-profile.jsonl')!.async('string'))).toMatchObject(runtime);
    expect([...summarizeGpuProfiles({ snapshot: source, stepsById: new Map(source.plan.steps.map(step => [step.id, step])) })]).toMatchObject([runtime]);
    const [header, row] = (await zip.file('summary.csv')!.async('string')).trim().split('\r\n');
    const columns = header!.split(',');
    const cells = row!.split(',');
    expect(cells[columns.indexOf('"qwen4_optimization_requested"')]).toBe('"enabled"');
    expect(cells[columns.indexOf('"qwen4_optimization_selected"')]).toBe('"disabled"');
  });

  it.each([
    { name: 'confirmed', input: 17001, decode: 48, rankPhase: 'decode', interrupted: false, status: 'confirmed', reason: undefined },
    { name: 'padding alone', input: 16000, decode: 48, rankPhase: 'decode', interrupted: false, status: 'unconfirmed', reason: 'input-below-target' },
    { name: 'early EOS', input: 17001, decode: 3, rankPhase: 'decode', interrupted: false, status: 'unconfirmed', reason: 'insufficient-decode' },
    { name: 'prefill sample only', input: 17001, decode: 48, rankPhase: 'prefill', interrupted: false, status: 'confirmed', reason: undefined },
    { name: 'older core or no ranked attention', input: 17001, decode: 48, rankPhase: undefined, interrupted: false, status: 'confirmed', reason: undefined },
    { name: 'interrupted', input: 17001, decode: 48, rankPhase: 'decode', interrupted: true, status: 'unconfirmed', reason: 'trial-incomplete' },
  ] as const)('reports long-context evidence separately from trial status for $name', async ({ input, decode, rankPhase, interrupted, status, reason }) => {
    const source = snapshot();
    source.plan = createPerformancePlan({
      ...source.plan,
      options: { ...source.plan.options, contextTokens: 32768 },
      settings: { ...source.plan.settings, mode: 'gpu-profile', longContext: '16k' },
    });
    const trial = source.trials[0]!;
    trial.stepId = source.plan.steps.find(step => step.promptFixture !== undefined)!.id;
    trial.options.contextTokens = 32768;
    using measurement = createMeasurementFixture();
    if (rankPhase) {
      measurement.enter({ phase: rankPhase });
      captureGpuDistributionLine({ message: nativeDistributionLines.qsa.replace('kv=16384', 'kv=17408').replace('empty=510', 'empty=542') });
    }
    const metrics = trial.summary!.performance!;
    Object.assign(metrics, { contextTokens: 24576, promptTokens: input, prefillDecodedTokens: input, reusedTokens: 0, decodedTokens: decode, gpuProfile: measurement.finish() });
    if (interrupted) {
      trial.status = 'interrupted';
      trial.output = undefined;
      trial.interruption = { reason: 'user-skip', requestedMs: 10, settledMs: 20, recovery: 'new-scope' };
    } else {
      trial.output!.contextUsage = {
        inputTokens: input,
        inputContextSlots: input,
        contextCapacityTokens: 24576,
        maximumOutputTokens: 64,
        reusedInputTokens: 0,
        outputTokens: decode,
      };
    }
    const zip = await JSZip.loadAsync(await (await performanceArchive({ snapshot: source })).arrayBuffer());
    const raw = JSON.parse(await zip.file('trials.jsonl')!.async('string'));
    expect(raw.status).toBe(interrupted ? 'interrupted' : 'succeeded');
    expect(raw.longContext).toMatchObject({
      fixtureId: 'public-library-16k-en-v1',
      status,
      requestedContextTokens: 32768,
      effectiveContextTokens: 24576,
      promptTokens: input,
      prefillDecodedTokens: input,
      decodedTokens: decode,
    });
    expect(raw.longContext.reason).toBe(reason);
    expect(raw.longContext.inputContextSlots).toBe(interrupted ? undefined : input);
    expect(raw.longContext.qsaPaddedKvRows).toBe(rankPhase === 'decode' ? 17408 : undefined);
    expect((await zip.file('README.md')!.async('string'))).toContain('Decode-phase GPU timings cover the first and later decode calls');
  });

  it('confirms a successful standard-lane 16K decode without GPU profiling evidence', async () => {
    const source = snapshot();
    source.plan = createPerformancePlan({ ...source.plan, settings: { ...source.plan.settings, mode: 'standard', longContext: '16k' } });
    const trial = source.trials[0]!;
    trial.stepId = source.plan.steps.find(step => step.promptFixture !== undefined)!.id;
    trial.lane = 'standard';
    trial.options.profile = 'webgpu-wasm64-jspi';
    Object.assign(trial.summary!.performance!, { prefillDecodedTokens: 17001, reusedTokens: 0, decodedTokens: 48 });
    trial.output!.contextUsage = {
      inputTokens: 17001,
      inputContextSlots: 17001,
      contextCapacityTokens: 24576,
      maximumOutputTokens: 64,
      reusedInputTokens: 0,
      outputTokens: 48,
    };
    const zip = await JSZip.loadAsync(await (await performanceArchive({ snapshot: source })).arrayBuffer());
    const raw = JSON.parse(await zip.file('trials.jsonl')!.async('string'));
    expect(raw.longContext.status).toBe('confirmed');
    expect(raw.longContext.qsaPaddedKvRows).toBeUndefined();
    expect(raw.gpuProfileFile).toBeUndefined();
  });

  it('exports real timestamp observations with phase rankings, counts and raw records exactly once', async () => {
    const source = snapshot();
    const computePassTimeline = [
      { phase: 'prefill', measuredPasses: 1, spanMs: 8, coveredMs: 8 },
      { phase: 'decode', measuredPasses: 2, spanMs: 11, coveredMs: 8 },
    ];
    source.trials[0]!.summary!.performance!.gpuProfile = profile();
    const zip = await JSZip.loadAsync(await (await performanceArchive({ snapshot: source })).arrayBuffer());
    const raw = JSON.parse(await zip.file('gpu-profile.jsonl')!.async('string'));
    expect(raw.attemptId).toBe('gpu_attempt');
    expect(raw.observation.rows).toHaveLength(3);
    expect(raw.observation).toMatchObject({ status: 'complete', totalGpuMs: 16, measuredPasses: 3, pendingPasses: 0 });
    expect(raw.observation.computePassTimeline).toEqual(computePassTimeline);
    const decodeTimeline = {
      calls: 2,
      firstCalls: [
        { succeeded: true, observedPasses: 1, measuredPasses: 1, spanMs: 2, coveredMs: 2 },
        { succeeded: true, observedPasses: 1, measuredPasses: 1, spanMs: 6, coveredMs: 6, previousGapMs: 3 },
      ],
    };
    expect(raw.observation.decodeTimeline).toEqual(decodeTimeline);
    const observation = gpuProfileSchema.parse(raw.observation);
    expect(observation).not.toHaveProperty('distributions');
    expect(observation.nativePhases?.grammarRanks).toEqual([
      { bucket: 'le-128', calls: 2, eligibleTotal: 130, maximumRequired: 80, observeUs: 10 },
    ]);
    const summary = JSON.parse(await zip.file('gpu-profile-summary.json')!.async('string'));
    expect(summary[0].computePassTimeline).toEqual(computePassTimeline);
    expect(summary[0].decodeTimeline).toEqual(decodeTimeline);
    const decode = summary[0].phases.find((phase: { phase: string }) => phase.phase === 'decode');
    expect(decode.retainedGpuMs).toBe(8);
    expect(decode.rows.map((row: { shader: string }) => row.shader)).toEqual(['mul_mat_vec_q6_K', 'mul_mat_vec_q4_K']);
    expect(decode.rows[0]).toMatchObject({ dispatches: 1, meanPassMs: 6, amortizedDispatchMs: 6, shareOfRetainedPhaseGpuTime: 0.75 });
    const record = JSON.parse(await zip.file('trials.jsonl')!.async('string'));
    expect(JSON.stringify(record)).not.toContain('mul_mat_vec_q6_K');
    expect(record.summary.performance.gpuProfile).toBeUndefined();
    expect(record.gpuProfileFile).toBe('gpu-profile.jsonl');
    expect(record.gpuProfileCoverage.measuredPasses).toBe(3);
    expect(record.gpuProfileCoverage).not.toHaveProperty('computePassTimeline');
    expect(record.gpuProfileCoverage).not.toHaveProperty('decodeTimeline');
    expect(JSON.parse(await zip.file('summary.json')!.async('string'))).toEqual([]);
    // The missing exclusion flag cannot accidentally publish profiled throughput
    // as ordinary speed; requested runtime identity is a second boundary.
    expect(summarizePerformance({ snapshot: source })).toEqual([]);
    const csv = await zip.file('summary.csv')!.async('string');
    expect(csv).toContain('instrumented_generation_tokens_s');
    expect(source.trials[0]!.summary!.performance!.gpuProfile!.rows).toHaveLength(3);
  });

  it('exports existing readback waits separately without adding them to phase GPU times', async () => {
    using measurement = createMeasurementFixture();
    let time = 1;
    using gpu = createGpuProfileFixture({ now: () => time++ });
    measurement.enter({ phase: 'decode' });
    const querySet = gpu.query();
    gpu.pass({ querySet }).end();
    const buffer = gpu.resolve({ querySet });
    const host = gpu.hostBuffer();
    gpu.encoder.copyBufferToBuffer(buffer, 0, host, 0, 16);
    await host.mapAsync(1);
    host.getMappedRange();
    const observation = measurement.finish();
    const source = snapshot();
    source.trials[0]!.summary!.performance!.gpuProfile = observation;
    const zip = await JSZip.loadAsync(await (await performanceArchive({ snapshot: source })).arrayBuffer());
    const raw = JSON.parse(await zip.file('gpu-profile.jsonl')!.async('string'));
    const summary = JSON.parse(await zip.file('gpu-profile-summary.json')!.async('string'));
    expect(raw.observation.readbacks).toEqual(observation.readbacks);
    expect(summary[0].readbacks).toEqual(observation.readbacks);
    expect(summary[0].phases.find((phase: { phase: string }) => phase.phase === 'decode').retainedGpuMs).toBe(2);
    expect(raw.observation.readbacks.rows[0]).toMatchObject({ completed: 1, totalWaitMs: 1 });
    expect(JSON.parse(await zip.file('summary.json')!.async('string'))).toEqual([]);
  });

  it('does not fabricate zero timings when a profiled request failed before producing timestamps', async () => {
    const source = snapshot();
    source.trials[0]!.status = 'failed';
    source.trials[0]!.summary = undefined;
    const zip = await JSZip.loadAsync(await (await performanceArchive({ snapshot: source })).arrayBuffer());
    const raw = JSON.parse(await zip.file('gpu-profile.jsonl')!.async('string'));
    expect(raw.observationStatus).toBe('missing');
    expect(raw.observation).toBeUndefined();
    expect(JSON.parse(await zip.file('gpu-profile-summary.json')!.async('string'))[0].observationStatus).toBe('missing');
  });

  it('preserves Qwen4 window phase records in one ZIP entry, even without pass timestamps', async () => {
    const scope = beginGpuProductionProfileMeasurement();
    using _cleanup = { [Symbol.dispose]: () => scope.finish() };
    scope.enter({ phase: 'decode' });
    for (const message of Object.values(nativeWindowPhaseLines)) {
      captureGpuNativePhaseLine({ message });
    }
    const observation = scope.finish();
    const source = snapshot();
    source.trials[0]!.summary!.performance!.gpuProfile = observation;
    const zip = await JSZip.loadAsync(await (await performanceArchive({ snapshot: source })).arrayBuffer());
    const archived = JSON.parse(await zip.file('gpu-profile.jsonl')!.async('string'));
    expect(archived.observation).toMatchObject({
      status: 'unavailable',
      schedule: 'production',
      qwen4WindowPhases: {
        source: 'webgpu_window_phase_v1',
        records: [
          { scope: 'provider', ticket: '18446744073709551615', mapWaitUs: 60 },
          { scope: 'registry', ticket: '18446744073709551615', submitWaitUs: 300 },
          { scope: 'context', ticket: '18446744073709551615', baseUs: 450 },
          { scope: 'context', ticket: '0', baseUs: -1 },
        ],
      },
    });
    expect(gpuProfileSchema.parse(archived.observation).qwen4WindowPhases).toEqual(observation.qwen4WindowPhases);
    const trialRecord = JSON.parse(await zip.file('trials.jsonl')!.async('string'));
    expect(trialRecord.gpuProfileCoverage).not.toHaveProperty('qwen4WindowPhases');
    expect(await zip.file('gpu-profile-summary.json')!.async('string')).not.toContain('qwen4WindowPhases');
  });

  it('exports the planned Qwen4 arm and observed model reuse when a partial run has finished profiling', async () => {
    const source = snapshot();
    const { plan } = source;
    source.plan = createPerformancePlan({
      ...plan,
      models: [{ ...plan.models[0]!, modelId: 'host/ggml-org/Qwen4-35B-A3B-GGUF/Q4_K_M' }],
      settings: { ...plan.settings, mode: 'both', chatSamplingProbe: true, gpuProductionProbe: true, qwen4DecodeProbe: true },
    });
    const step = source.plan.steps.find(step => step.qwen4DecodeMode === 'pair-only')!;
    const trial = source.trials[0]!;
    trial.stepId = step.id;
    trial.lane = step.lane;
    trial.runtimeSegment = 0;
    source.status = 'running';
    Object.assign(trial.summary!.performance!, {
      preparationEvents: [{ event: 'model-reused', observedMs: 1 }, { event: 'context-ready', observedMs: 8 }],
      qwen4DecodeProbe: {
        pairContext: true,
        firstDecodeCalls: [
          { entry: 't1', sampleOrdinal: 1, elapsedMs: 4, nativeStatus: 0 },
          { entry: 'pair', sampleOrdinal: 2, elapsedMs: 24, nativeStatus: 0 },
        ],
      },
    });
    const zip = await JSZip.loadAsync(await (await performanceArchive({ snapshot: source })).arrayBuffer());
    const record = JSON.parse(await zip.file('gpu-profile.jsonl')!.async('string'));
    expect(record).toMatchObject({
      stepId: step.id,
      runtimeSegment: 0,
      requestedSchedule: 'production',
      qwen4DecodeComparison: {
        mode: 'pair-only',
        order: 2,
        modelWeights: 'reused',
        pairContext: true,
        firstDecodeCalls: [
          { entry: 't1', sampleOrdinal: 1, elapsedMs: 4, nativeStatus: 0 },
          { entry: 'pair', sampleOrdinal: 2, elapsedMs: 24, nativeStatus: 0 },
        ],
      },
    });
    expect(JSON.parse(await zip.file('plan.json')!.async('string')).settings.gpuProfileFirst).toBe(true);
  });

  it('preserves aggregate distributions already observed when a diagnostic is interrupted', async () => {
    using measurement = createMeasurementFixture();
    measurement.enter({ phase: 'prefill' });
    captureGpuDistributionLine({ message: nativeDistributionLines.q4 });
    captureGpuDistributionLine({ message: nativeDistributionLines.prefillRoute });
    captureGpuDistributionLine({ message: nativeDistributionLines.prefillRouteCoverage });
    using gpu = createGpuProfileFixture();
    captureGpuNativePhaseLine({ message: 'webgpu_prefill_v1 call serial=70' });
    const queries = gpu.query();
    gpu.pass({ querySet: queries, shader: 'flash_attn_ranked_tile_index', profilePassLabel: 'bicore-prefill-v1 70/1/16384/128/19/17664/0/3/0/256/128/16/1/0/256/16/128/1/17' }).end();
    gpu.read({ querySet: queries });
    measurement.enter({ phase: 'decode' });
    captureGpuDistributionLine({ message: nativeDistributionLines.qsa });
    captureGpuDistributionLine({ message: nativeDistributionLines.topology });
    captureGpuDistributionLine({ message: nativeDistributionLines.topologyCoverage });
    const observation = measurement.finish();
    const source = snapshot();
    const trial = source.trials[0]!;
    trial.status = 'interrupted';
    trial.interruption = { reason: 'user-skip', requestedMs: 10, settledMs: 20, recovery: 'new-scope' };
    trial.summary!.performance!.gpuProfile = observation;
    const zip = await JSZip.loadAsync(await (await performanceArchive({ snapshot: source })).arrayBuffer());
    const text = await zip.file('gpu-profile.jsonl')!.async('string');
    const raw = JSON.parse(text);
    const retained = gpuProfileSchema.parse(raw.observation);
    expect(raw.status).toBe('interrupted');
    expect(retained.distributions).toEqual(observation.distributions);
    expect(retained.prefillAttribution).toEqual(observation.prefillAttribution);
    expect(retained.prefillAttribution?.examples).toMatchObject([{ call: 1, ubatch: 1, layer: 19, kernel: 'flash_attn_ranked_tile_index' }]);
    expect(retained.distributions?.rows).toMatchObject([
      { phase: 'prefill', record: { kind: 'q4k', slots: 7 } },
      { phase: 'prefill', record: { kind: 'qsa_prefill_route', visible: 55296, visited: 73728, indexed: true } },
      { phase: 'prefill', record: { kind: 'coverage', sampleKind: 'qsa_prefill_route', copied: 1, budget: 2, unavailable: 1 } },
      { phase: 'decode', record: { kind: 'qsa_t1', visible: 33 } },
      { phase: 'decode', record: { kind: 'qsa_t1_topology', kv: 17664, heads: 16, reported: 32, subgroups: 2, active: 16, firstLane: 0, run: 16, full: false } },
      { phase: 'decode', record: { kind: 'coverage', sampleKind: 'qsa_t1_topology', seen: 2, copied: 1, valid: 1, duplicate: 0, budget: 1, unavailable: 0 } },
    ]);
    expect(text).not.toContain(nativeDistributionLines.q4);
    const trialRecord = JSON.parse(await zip.file('trials.jsonl')!.async('string'));
    expect(trialRecord.summary.performance).not.toHaveProperty('gpuProfile');
    expect(trialRecord.gpuProfileCoverage).not.toHaveProperty('distributions');
    expect(trialRecord.gpuProfileCoverage).not.toHaveProperty('prefillAttribution');
    const distributions = retained.distributions!;
    expect(gpuProfileSchema.safeParse({
      ...retained,
      distributions: {
        ...distributions,
        rows: [
          { ...distributions.rows[0], record: { ...distributions.rows[0]!.record, expertIds: [1] } },
        ],
      },
    }).success).toBe(false);
  });

  it('reads legacy ZIP topology rows with per-workgroup head counts', () => {
    const distributions = {
      source: 'webgpu_distribution_v1',
      droppedRows: 0,
      rows: [2, 4, 8].map(heads => ({
        phase: 'decode',
        record: { kind: 'qsa_t1_topology', kv: 8192, heads, reported: 16, subgroups: 1, active: 16, firstLane: 0, run: 16, full: true },
      })),
    };
    expect(gpuProfileSchema.parse({ ...profile(), distributions }).distributions).toEqual(distributions);
  });

  it('retains raw GPU timings and rankings with the ZIP overlap exclusion in both profiling entries', async () => {
    const source = snapshot();
    const result = profile();
    result.status = 'partial';
    result.ungroupedPasses = 1;
    result.totalGpuMs = 20;
    source.trials[0]!.summary!.performance!.gpuProfile = result;
    source.trials[0]!.exclusion.push('archive-export-overlap');
    const zip = await JSZip.loadAsync(await (await performanceArchive({ snapshot: source })).arrayBuffer());
    expect(JSON.parse(await zip.file('gpu-profile.jsonl')!.async('string'))).toMatchObject({
      observation: { totalGpuMs: 20, rows: result.rows },
      exclusion: ['archive-export-overlap'],
    });
    const [summary] = JSON.parse(await zip.file('gpu-profile-summary.json')!.async('string'));
    expect(summary).toMatchObject({
      observationStatus: 'partial',
      exclusion: ['archive-export-overlap'],
      phases: [
        { phase: 'prefill', retainedGpuMs: 8 },
        { phase: 'decode', retainedGpuMs: 8, rows: [{ totalGpuMs: 6 }, { totalGpuMs: 2 }] },
        { retainedGpuMs: 0 },
        { retainedGpuMs: 0 },
      ],
    });
  });

  it('rejects unbounded or non-finite GPU reports at the schema boundary', () => {
    const result = profile();
    expect(gpuProfileSchema.safeParse({ ...result, totalGpuMs: Infinity }).success).toBe(false);
    expect(gpuProfileSchema.safeParse({ ...result, rows: Array.from({ length: maximumGpuProfileGroups + 1 }, () => result.rows[0]) }).success).toBe(false);
    expect(gpuProfileSchema.safeParse({ ...result, measuredPasses: -1 }).success).toBe(false);
    const readback = { phase: 'decode', requested: 1, completed: 1, rejected: 0, pending: 0, invalidTimings: 0, totalWaitMs: 0, maximumWaitMs: 0 };
    const readbacks = { source: 'existing-timestamp-buffer-mapAsync', phaseAt: 'map-request', rows: [readback] };
    expect(gpuProfileSchema.safeParse({ ...result, readbacks: { ...readbacks, rows: Array.from({ length: 5 }, () => readback) } }).success).toBe(false);
    expect(gpuProfileSchema.safeParse({ ...result, readbacks: { ...readbacks, rows: [{ ...readback, totalWaitMs: Infinity }] } }).success).toBe(false);
  });

  it('rejects forged cross-lane plans and non-matching reference runtime settings', () => {
    const plan = performancePlan();
    expect(planSchema.safeParse({ ...plan, settings: { ...plan.settings, mode: 'gpu-profile' } }).success).toBe(false);
    expect(planSchema.safeParse({ ...plan, options: { profile: gpuProfilingProfile } }).success).toBe(false);
    expect(planSchema.safeParse({ ...plan, settings: { ...plan.settings, mode: 'both' }, options: { profile: 'cpu-wasm32' } }).success).toBe(false);
  });
});
