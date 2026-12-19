// @vitest-environment node
import { afterEach, describe, expect, it, vi } from 'vitest';
import { MeasurementWorkerReleaseError, type LlamaCppBrowserService, type LlamaCppPerformanceScope } from '@/features/llama-cpp-browser/service-contract';
import { LlamaCppBrowserError, RuntimeControlTimeoutError } from '@/features/llama-cpp-browser/types';
import { performanceEnvironment, performancePlan, performanceReport } from '@/features/llama-cpp-browser/test-utils/performance.test-support';
import { createPerformanceRunner } from './runner';
import { createPerformancePlan } from './plan';
import { maximumExecutionIntervals, planSchema, snapshotSchema, type MeasurementMode, type MemoryPolicyVariant } from './types';
import { createScopedExportTracker } from './scoped-export';
import { summarizePerformance, performanceFindings, summarizeQwen4Comparison } from './summary';
import type { Q8DiagnosticClient } from './q8-diagnostic-worker-types';

function setup({ models = 1, diagnostics = 'none', mode, repeats = 1, workload, q2Placement, swaCache, promptLookup, qwen4Comparison, memoryPolicyVariants }: { repeats?: number, models?: number, diagnostics?: 'none' | 'placement', mode?: MeasurementMode, workload?: 'baseline' | 'tool-continuation', q2Placement?: 'ab', swaCache?: 'ab', promptLookup?: true, qwen4Comparison?: 'ab' | 'ba', memoryPolicyVariants?: MemoryPolicyVariant[] } = {}) {
  const original = performancePlan({ models, diagnostics, mode, repeats, workload });
  const selected = promptLookup ? original.models.map(model => ({ ...model, modelId: `user/Qwen4-${model.modelId}` })) : original.models;
  const plan = q2Placement === undefined && swaCache === undefined && !promptLookup && qwen4Comparison === undefined && memoryPolicyVariants === undefined ? original
    : createPerformancePlan({ ...original, models: selected, settings: { ...original.settings, q2Placement, swaCache, qwen4Comparison, memoryPolicyVariants } });
  const order: string[] = [];
  let clock = 0, hidden = false;
  const generate = vi.fn<LlamaCppPerformanceScope['generate']>(async ({ input, sequence, promptLookup, onEvent, onSummary }) => {
    order.push(input.modelId);
    clock += 100;
    await onEvent({ event: { type: 'reasoning', text: 'reasoning' } });
    clock += 100;
    await onEvent({ event: { type: 'text', text: 'answer' } });
    const diagnostic = performanceReport({ reused: sequence === 'fresh' ? 0 : 32 });
    if (promptLookup !== undefined && diagnostic.performance) {
      diagnostic.performance.promptLookup = { enabled: true, batches: 1, proposed: 2, accepted: 2, discarded: 0 };
    }
    onSummary({ diagnostic });
    return { content: 'answer', reasoningContent: 'reasoning', toolCalls: [], finishReason: 'stop' };
  });
  const service = {
    listModelEntries: vi.fn<LlamaCppBrowserService['listModelEntries']>(async () => plan.models),
    runPerformanceOperation: vi.fn<LlamaCppBrowserService['runPerformanceOperation']>(async ({ options, signal, operation }) => {
      order.push('acquire');
      using _cleanupResource = {
        [Symbol.dispose]() {
          order.push('release');
        },
      };
      await operation({ scope: { options, workerMode: 'dedicated', signal: signal ?? new AbortController().signal, generate } });
    }),
  };
  const waitUntilVisible = vi.fn(async ({ signal }: { signal: AbortSignal }) => {
    signal.throwIfAborted();
    hidden = false;
  });
  const publish = vi.fn<Parameters<typeof createPerformanceRunner>[0]['publish']>();
  const scopeFinished = vi.fn<NonNullable<Parameters<typeof createPerformanceRunner>[0]['scopeFinished']>>();
  const runner = createPerformanceRunner({
    service,
    runKernelDiagnostic: undefined,
    now: () => clock,
    date: () => plan.createdAt,
    hidden: () => hidden,
    waitUntilVisible,
    publish,
    scopeFinished,
  });
  return {
    publish,
    scopeFinished,
    advance: (ms: number) => {
      clock += ms;
    },
    plan,
    runner,
    service,
    generate,
    order,
    waitUntilVisible,
    hide: () => {
      hidden = true;
      runner.visibilityChanged();
    },
    start: () => runner.start({ plan, environment: performanceEnvironment() }),
  };
}

afterEach(() => {
  vi.useRealTimers();
});

it('runs independent Qwen4 optimization arms and keeps an unconfirmed route out of throughput results', async () => {
  const test = setup({ mode: 'both', qwen4Comparison: 'ab' });
  await test.start();
  expect(test.service.runPerformanceOperation.mock.calls.map(([{ options }]) =>
    [options.profile, options.architectureOptimizations?.qwen4])).toEqual([
    ['webgpu-wasm64-jspi-gpu-profile', 'disabled'],
    ['webgpu-wasm64-jspi-gpu-profile', 'enabled'],
    ['webgpu-wasm64-jspi', 'disabled'],
    ['webgpu-wasm64-jspi', 'enabled'],
  ]);
  const snapshot = snapshotSchema.parse(test.runner.snapshot());
  const succeeded = snapshot.trials.filter(trial => trial.status === 'succeeded');
  expect(succeeded.length).toBeGreaterThan(0);
  expect(succeeded.every(trial => trial.exclusion.includes('qwen4-optimization-unconfirmed'))).toBe(true);
  expect(succeeded.some(trial => trial.exclusion.includes('sampling-unconfirmed'))).toBe(true);
  expect(summarizePerformance({ snapshot })).toEqual([]);
});

it('pairs the same confirmed Qwen4 workloads and leaves mismatched results without a ratio', async () => {
  const test = setup({ mode: 'standard', qwen4Comparison: 'ab', diagnostics: 'placement' });
  const runScope = test.service.runPerformanceOperation.getMockImplementation()!;
  let preference: 'enabled' | 'disabled' = 'disabled';
  test.service.runPerformanceOperation.mockImplementation(async args => {
    preference = args.options.architectureOptimizations?.qwen4 ?? 'disabled';
    return runScope(args);
  });
  test.generate.mockImplementation(async ({ sequence, input, samplingSeed, onSummary }) => {
    const diagnostic = performanceReport({ reused: sequence === 'fresh' ? 0 : 32 });
    diagnostic.modelExecution = { kind: 'nativeArchitecture', qwen4Optimization: { requested: preference, selected: preference } };
    diagnostic.performance!.sampling = {
      temperature: input.temperature,
      topP: input.topP,
      presencePenalty: input.presencePenalty,
      frequencyPenalty: input.frequencyPenalty,
      seed: samplingSeed,
    };
    if (preference === 'enabled') {
      diagnostic.performance!.lastNonEogSampleMs! -= 50;
      if (samplingSeed !== undefined) {
        diagnostic.performance!.qwen4DecodeWindow = {
          capacity: 3,
          attempts: 2,
          tickets: 1,
          evaluated: 2,
          accepted: 1,
          maximumAccepted: 1,
          discarded: 0,
          ranked: { mismatches: 1 },
        };
      }
    }
    onSummary({ diagnostic });
    return { content: 'same answer', reasoningContent: '', toolCalls: [], finishReason: 'stop' };
  });
  await test.start();
  const snapshot = snapshotSchema.parse(test.runner.snapshot());
  const row = summarizeQwen4Comparison({ snapshot })?.pairs.find(pair => pair.position === 'before');
  expect(row?.reasons).toEqual([]);
  expect(row?.optimizedToBaselineRatio).toBe(2);
  expect(row?.sampling).toEqual({ temperature: 0.7, topP: 0.95, seed: 9 });
  expect(row?.optimizedDecodeWindow).toMatchObject({ accepted: 1, ranked: { mismatches: 1 } });
  const placement = test.generate.mock.calls.filter(([{ observation }]) => observation === 'placement');
  expect(placement).toHaveLength(2);
  expect(placement.every(([{ samplingSeed, input }]) => samplingSeed === undefined && input.temperature === 0)).toBe(true);
  expect(summarizeQwen4Comparison({ snapshot })?.pairs.some(pair => pair.scenario === 'placement')).toBe(false);
  expect(snapshot.execution?.intervals.filter(i => i.kind === 'model-acquire').map(i => i.qwen4Optimization)).toEqual(['disabled', 'enabled']);
  const regular = test.generate.mock.calls.filter(([{ input, observation }]) => input.tools === undefined && !observation);
  const toolCalls = test.generate.mock.calls.filter(([{ input }]) => input.tools !== undefined);
  expect(regular.length).toBeGreaterThan(0);
  expect(regular.every(([{ input, samplingSeed }]) => input.temperature === 0.7 && input.topP === 0.95 && samplingSeed !== undefined)).toBe(true);
  expect(toolCalls.length).toBeGreaterThan(0);
  expect(toolCalls.every(([{ input, samplingSeed }]) => input.temperature === 0 && input.topP === 1 && samplingSeed === undefined)).toBe(true);
  const trial = snapshot.trials.find(value => value.id === row?.optimizedAttempt)!;
  expect(row?.optimizedDecodePolicy).toBeUndefined();
  delete trial.summary!.performance!.qwen4DecodeWindow;
  trial.summary!.performance!.qwen4DecodePolicy = 'single-token';
  const direct = summarizeQwen4Comparison({ snapshot })?.pairs.find(pair => pair.position === 'before');
  expect(direct?.optimizedDecodeWindow).toBeUndefined();
  expect(direct?.optimizedDecodePolicy).toBe('single-token');
  expect(direct?.optimizedToBaselineRatio).toBe(2);
  trial.summary!.performance!.sampling!.seed = 10;
  const changedSeed = summarizeQwen4Comparison({ snapshot })?.pairs.find(pair => pair.position === 'before');
  expect(changedSeed?.reasons).toContain('different-input-or-sampling');
  expect(changedSeed?.optimizedToBaselineRatio).toBeUndefined();
  trial.summary!.performance!.sampling!.seed = 9;
  trial.output!.content = 'unmatched answer';
  const rejected = summarizeQwen4Comparison({ snapshot })?.pairs.find(pair => pair.position === 'before');
  expect(rejected?.reasons).toContain('different-generated-output');
  expect(rejected?.optimizedToBaselineRatio).toBeUndefined();
});

it('keeps kernel measurements when the runtime cannot start the separate production schedule', async () => {
  const test = setup({ mode: 'gpu-profile' });
  const models = [{ ...test.plan.models[0]!, modelId: 'host/ggml-org/Qwen4-35B-A3B-GGUF/Q4_K_M' }];
  const plan = createPerformancePlan({ ...test.plan, models, settings: { ...test.plan.settings, chatSamplingProbe: true, gpuProductionProbe: true } });
  test.service.listModelEntries.mockResolvedValue(models);
  const generate = test.generate.getMockImplementation()!;
  test.generate.mockImplementation(async args => {
    if (args.gpuProfileProduction) {
      throw new LlamaCppBrowserError({ code: 'unsupported-input' });
    }
    return generate(args);
  });
  await test.runner.start({ plan, environment: performanceEnvironment() });
  const snapshot = snapshotSchema.parse(test.runner.snapshot());
  const production = plan.steps.filter(step => step.gpuProfileProduction);
  expect(production).toHaveLength(3);
  expect(test.service.runPerformanceOperation).toHaveBeenCalledTimes(2);
  expect(test.generate.mock.calls.filter(([args]) => args.gpuProfileProduction)).toHaveLength(1);
  expect(snapshot.trials.filter(trial => production.some(step => step.id === trial.stepId))).toMatchObject(
    Array.from({ length: 3 }, () => ({ status: 'skipped', skipReason: 'gpu-production-profile-unavailable' })),
  );
  expect(snapshot.trials.some(trial => trial.status === 'succeeded' && trial.lane === 'gpu-profile')).toBe(true);
  expect(snapshot.modelErrors).toEqual([]);
});

it('runs all three short decode arms in one resident production scope before standard measurements', async () => {
  const test = setup({ mode: 'both' });
  const models = [{ ...test.plan.models[0]!, modelId: 'host/ggml-org/Qwen4-35B-A3B-GGUF/Q4_K_M' }];
  const plan = createPerformancePlan({
    ...test.plan,
    models,
    settings: { ...test.plan.settings, chatSamplingProbe: true, gpuProductionProbe: true, qwen4DecodeProbe: true },
  });
  test.service.listModelEntries.mockResolvedValue(models);
  const scopes: unknown[][] = [];
  const generate = test.generate.getMockImplementation()!;
  test.service.runPerformanceOperation.mockImplementation(async ({ options, signal, operation }) => {
    const arms: unknown[] = [];
    scopes.push(arms);
    await operation({
      scope: {
        options,
        workerMode: 'dedicated',
        signal: signal ?? new AbortController().signal,
        generate: async args => {
          if (args.qwen4DecodeMode !== undefined) {
            arms.push({ mode: args.qwen4DecodeMode, input: args.input, samplingSeed: args.samplingSeed, sequence: args.sequence });
          }
          return generate(args);
        },
      },
    });
  });
  await test.runner.start({ plan, environment: performanceEnvironment() });
  expect(scopes.map(scope => scope.length)).toEqual([0, 3, 0]);
  expect(scopes[1]).toEqual(['window-and-pair', 'pair-only', 't1-only'].map(mode => ({
    ...(scopes[1]?.[0] as object),
    mode,
    sequence: 'fresh',
  })));
  const snapshot = snapshotSchema.parse(test.runner.snapshot());
  expect(snapshot.trials.map(trial => trial.stepId)).toEqual(plan.steps.map(step => step.id));
  expect(test.service.runPerformanceOperation.mock.calls.map(([args]) => args.options.profile)).toEqual([
    'webgpu-wasm64-jspi-gpu-profile', 'webgpu-wasm64-jspi-gpu-profile', 'webgpu-wasm64-jspi',
  ]);
});

it.each([256, 128])('selects at most one measured microbatch width for the longer input when 256 takes effect as %i', async effective => {
  const test = setup();
  const plan = createPerformancePlan({ ...test.plan, settings: { ...test.plan.settings, longContext: '16k', prefillMicrobatchProbe: true } });
  test.generate.mockImplementation(async ({ input, sequence, prefillMicrobatchWidth, onSummary }) => {
    const diagnostic = performanceReport({ reused: sequence === 'fresh' ? 0 : 32 });
    const metrics = diagnostic.performance!;
    if (prefillMicrobatchWidth !== undefined) {
      metrics.prefillMicrobatch = { requested: prefillMicrobatchWidth, effective: prefillMicrobatchWidth === 256 ? effective : prefillMicrobatchWidth };
      metrics.prefillDecodeCalls = 4;
      metrics.promptTokens = metrics.prefillDecodedTokens = 1920;
      const elapsedMs = { 64: 90, 128: 100, 256: 75 }[prefillMicrobatchWidth];
      metrics.stages = [{ stage: 'prefill-decode', elapsedMs, visits: 1 }];
    }
    onSummary({ diagnostic });
    return { content: input.maxTokens === 1 ? 'A' : 'Long answer', reasoningContent: '', toolCalls: [], finishReason: 'stop' };
  });
  await test.runner.start({ plan, environment: performanceEnvironment() });
  const snapshot = snapshotSchema.parse(test.runner.snapshot());
  const marked = plan.steps.filter(step => step.prefillMicrobatch !== undefined);
  const completed = [128, 128, 64, 256, effective === 256 ? 256 : 64];
  expect(test.generate.mock.calls.map(([{ prefillMicrobatchWidth }]) => prefillMicrobatchWidth).filter(width => width !== undefined)).toEqual(completed);
  const skipped = marked[effective === 256 ? 4 : 5];
  expect(snapshot.trials.find(item => item.stepId === skipped?.id)).toMatchObject({ status: 'skipped', skipReason: 'prefill-microbatch-not-selected' });
});

it('sends each prompt lookup mode only for its matching verification request', async () => {
  const test = setup({ promptLookup: true });
  await test.start();
  const calls = test.generate.mock.calls.map(([{ promptLookup, input, sequence }]) => ({ promptLookup, input, sequence }));
  const baseline = calls.at(-3)!;
  expect(baseline.sequence).toBe('fresh');
  expect(calls.at(-2)).toEqual({ ...baseline, promptLookup: 'verify' });
  expect(calls.at(-1)).toEqual({ ...baseline, promptLookup: 'verify-wide' });
  expect(calls.slice(0, -2).every(call => call.promptLookup === undefined)).toBe(true);
  const snapshot = snapshotSchema.parse(test.runner.snapshot());
  expect(summarizePerformance({ snapshot }).flatMap(row => row.promptLookup ?? [])).toEqual(['baseline', 'verify', 'verify-wide']);
});

it('keeps the ordinary fallback in the raw trial and excludes it from wide verification speeds', async () => {
  const test = setup({ promptLookup: true });
  const generate = test.generate.getMockImplementation()!;
  test.generate.mockImplementation(args => generate({
    ...args,
    onSummary: ({ diagnostic }) => {
      const lookup = diagnostic.performance?.promptLookup;
      if (args.promptLookup === 'verify-wide' && lookup !== undefined) {
        Object.assign(lookup, { enabled: false, batches: 0, proposed: 0, accepted: 0, discarded: 0 });
      }
      args.onSummary({ diagnostic });
    },
  }));
  await test.start();
  const snapshot = snapshotSchema.parse(test.runner.snapshot());
  const wide = snapshot.plan.steps.find(step => step.promptLookup === 'verify-wide')!;
  expect(snapshot.trials.find(trial => trial.stepId === wide.id)).toMatchObject({
    status: 'succeeded',
    exclusion: ['prompt-lookup-unavailable'],
    output: { content: 'answer' },
  });
  expect(summarizePerformance({ snapshot }).flatMap(row => row.promptLookup ?? [])).toEqual(['baseline', 'verify']);
});

it('isolates SWA cache capacity by scope and measures the real long-prompt continuation in each arm', async () => {
  const test = setup({ swaCache: 'ab' });
  await test.start();
  expect(test.order).toEqual([
    'acquire', ...Array<string>(5).fill('user/m0'), 'release',
    'acquire', ...Array<string>(5).fill('user/m0'), 'release',
  ]);
  expect(test.service.runPerformanceOperation.mock.calls.map(([{ options }]) => options.profile)).toEqual(['webgpu-wasm64-jspi', 'webgpu-wasm64-jspi']);
  const calls = test.generate.mock.calls.map(([{ input, sequence, observation, swaCacheMode }]) => ({ input, sequence, observation, swaCacheMode }));
  const full = calls.slice(0, 5);
  expect(full.map(call => call.swaCacheMode)).toEqual(Array<string>(5).fill('full'));
  expect(calls.slice(5)).toEqual(full.map(call => ({ ...call, swaCacheMode: 'compact' })));
  expect(full.map(call => call.sequence)).toEqual(['fresh', 'fresh', 'fresh', 'continue', 'fresh']);
  expect(full.every(call => call.observation === undefined)).toBe(true);
  expect(full[3]?.input.messages.slice(0, 2)).toMatchObject([full[2]!.input.messages[0]!, { role: 'assistant', content: 'answer' }]);
  const snapshot = snapshotSchema.parse(test.runner.snapshot());
  expect(summarizePerformance({ snapshot }).filter(row => row.scenario === 'continuation')).toMatchObject([
    { swaCacheMode: 'full', reusedTokens: 32 }, { swaCacheMode: 'compact', reusedTokens: 32 },
  ]);
  expect(performanceFindings({ snapshot }).map(row => row.swaCacheMode)).toEqual(['full', 'compact']);
});

describe('Q2 placement comparison', () => {
  it('uses fresh scopes with matching requests and a separate final placement observation', async () => {
    const test = setup({ mode: 'both', q2Placement: 'ab' });
    await test.start();
    expect(test.order).toEqual([
      'acquire', ...Array<string>(5).fill('user/m0'), 'release',
      'acquire', ...Array<string>(5).fill('user/m0'), 'release',
    ]);
    expect(test.service.runPerformanceOperation.mock.calls.map(([{ options }]) => options.profile)).toEqual(['webgpu-wasm64-jspi', 'webgpu-wasm64-jspi']);
    const args = test.generate.mock.calls.map(([{ input, observation, sequence, q2Placement }]) => ({ input, observation, sequence, q2Placement }));
    const [baseline, gpu] = [args.slice(0, 5), args.slice(5)];
    expect(baseline.map(value => value.q2Placement)).toEqual(Array<string>(5).fill('baseline'));
    expect(gpu).toEqual(baseline.map(value => ({ ...value, q2Placement: 'gpu' })));
    expect(gpu.map(value => value.observation)).toEqual([undefined, undefined, undefined, undefined, 'placement']);
    expect(gpu.every(value => value.sequence === 'fresh')).toBe(true);
    const snapshot = snapshotSchema.parse(test.runner.snapshot());
    const summary = summarizePerformance({ snapshot });
    expect(summary).toHaveLength(8);
    expect(summary.map(group => group.q2Placement)).toEqual(['baseline', 'baseline', 'baseline', 'baseline', 'gpu', 'gpu', 'gpu', 'gpu']);
    const findings = performanceFindings({ snapshot });
    expect(findings.map(row => [row.q2Placement, row.beforeAttempt, row.afterAttempt])).toEqual([
      ['baseline', snapshot.trials[1]?.id, snapshot.trials[3]?.id],
      ['gpu', snapshot.trials[6]?.id, snapshot.trials[8]?.id],
    ]);
  });

  it('archives an unsupported arm and a failed placement diagnostic while retaining other scopes', async () => {
    const test = setup({ models: 2, q2Placement: 'ab' });
    const ordinary = test.generate.getMockImplementation()!;
    test.generate.mockImplementation(async args => {
      if (args.input.modelId === 'user/m0' && args.q2Placement === 'baseline') {
        throw new Error('Q2 placement requires a newer runtime');
      }
      if (args.input.modelId === 'user/m1' && args.q2Placement === 'gpu' && args.observation === 'placement') {
        throw new Error('Placement census unavailable');
      }
      return ordinary(args);
    });
    await test.start();
    const snapshot = snapshotSchema.parse(test.runner.snapshot());
    expect(test.service.runPerformanceOperation).toHaveBeenCalledTimes(4);
    expect(snapshot.status).toBe('completed');
    expect(snapshot.modelErrors).toEqual([
      { modelIndex: 0, lane: 'q2-baseline', runtimeSegment: 0, error: 'Q2 placement requires a newer runtime' },
      { modelIndex: 1, lane: 'q2-gpu', runtimeSegment: 0, error: 'Placement census unavailable' },
    ]);
    expect(snapshot.trials.map(trial => trial.status)).toEqual([
      'failed', 'skipped', 'skipped', 'skipped', 'skipped',
      ...Array<string>(14).fill('succeeded'), 'failed',
    ]);
    expect(snapshot.trials[1]).toMatchObject({ lane: 'q2-baseline', runtimeSegment: 0, error: 'Q2 placement requires a newer runtime' });
    expect(summarizePerformance({ snapshot }).filter(group => group.modelIndex === 1 && group.q2Placement === 'gpu')).toHaveLength(4);
  });
});

describe('tool result continuation measurement', () => {
  const rawArguments = `{"passage":"${'Text in the archive. '.repeat(24)}","label": "archive"}`;
  const call = { id: '', type: 'function' as const, function: { name: 'record_sample', arguments: rawArguments } };

  it('replays actual arguments byte for byte and sends the short result in the same runtime', async () => {
    const test = setup({ workload: 'tool-continuation' });
    const ordinary = test.generate.getMockImplementation()!;
    test.generate.mockImplementation(async ({ input, sequence, onSummary, onEvent, ...rest }) => {
      if (input.tools && sequence === 'fresh') {
        onSummary({ diagnostic: performanceReport() });
        return { content: '', reasoningContent: 'choose the tool', toolCalls: [call], finishReason: 'stop' };
      }
      return ordinary({ input, sequence, onSummary, onEvent, ...rest });
    });
    await test.start();

    expect(test.service.runPerformanceOperation).toHaveBeenCalledOnce();
    expect(test.generate).toHaveBeenCalledTimes(7);
    expect(test.generate.mock.calls.slice(0, 5).every(([{ input }]) => input.tools === undefined)).toBe(true);
    const [preparation, continuation] = test.generate.mock.calls.slice(-2).map(([args]) => args);
    expect(continuation).toMatchObject({
      sequence: 'continue',
      input: {
        tools: preparation!.input.tools,
        debug: 'off',
        messages: [
          preparation!.input.messages[0],
          { role: 'assistant', content: '', reasoning_content: 'choose the tool', tool_calls: [{ ...call, id: 'perfcall1' }] },
          { role: 'tool', content: '{"ok":true}', name: 'record_sample', tool_call_id: 'perfcall1' },
        ],
      },
    });
    const snapshot = snapshotSchema.parse(test.runner.snapshot());
    expect(snapshot.trials.at(-1)).toMatchObject({
      runtimeSegment: 0,
      status: 'succeeded',
      input: continuation!.input.messages,
      tools: continuation!.input.tools,
      firstReceivedMs: 100,
      firstReasoningMs: 100,
      firstTextMs: 200,
      summary: { performance: { reusedTokens: 32 } },
    });
    expect(summarizePerformance({ snapshot }).map(group => group.scenario)).toContain('tool-continuation');
    expect(summarizePerformance({ snapshot }).map(group => group.scenario)).not.toContain('tool-call');
  });

  it('uses the matching tool call from each runtime lane in the paired result measurements', async () => {
    const test = setup({ mode: 'both', workload: 'tool-continuation' });
    const ordinary = test.generate.getMockImplementation()!;
    const generated = ['profiled', 'ordinary'].map(lane => ({
      ...call,
      function: { ...call.function, arguments: rawArguments.replace('Text in the archive.', `Text in the ${lane} archive.`) },
    }));
    let preparations = 0;
    test.generate.mockImplementation(async args => {
      const output = await ordinary(args);
      return args.input.tools && args.sequence === 'fresh'
        ? { ...output, toolCalls: [generated[preparations++]!] }
        : output;
    });

    await test.start();

    expect(test.service.runPerformanceOperation.mock.calls.map(([{ options }]) => options.profile)).toEqual([
      'webgpu-wasm64-jspi-gpu-profile', 'webgpu-wasm64-jspi',
    ]);
    const snapshot = snapshotSchema.parse(test.runner.snapshot());
    const results = snapshot.trials.filter(trial => trial.input.at(-1)?.role === 'tool');
    expect(results.map(trial => ({ lane: trial.lane, profile: trial.options.profile, status: trial.status }))).toEqual([
      { lane: 'gpu-profile', profile: 'webgpu-wasm64-jspi-gpu-profile', status: 'succeeded' },
      { lane: 'standard', profile: 'webgpu-wasm64-jspi', status: 'succeeded' },
    ]);
    expect(results.map(trial => trial.input[1])).toMatchObject(generated.map(toolCall => ({
      role: 'assistant',
      tool_calls: [{ ...toolCall, id: 'perfcall1' }],
    })));
    expect(results[0]?.exclusion).toContain('instrumented');
    expect(summarizePerformance({ snapshot }).filter(group => group.scenario === 'tool-continuation')).toHaveLength(1);
  });

  it.each(['no call', 'invalid arguments', 'unfinished call'] as const)('preserves baseline trials and skips the result for %s', async kind => {
    const test = setup({ workload: 'tool-continuation' });
    const ordinary = test.generate.getMockImplementation()!;
    test.generate.mockImplementation(async ({ input, ...rest }) => {
      const output = await ordinary({ input, ...rest });
      if (!input.tools || kind === 'no call') {
        return output;
      }
      return kind === 'invalid arguments'
        ? { ...output, toolCalls: [{ ...call, function: { ...call.function, arguments: '{"label": "archive"}' } }] }
        : { ...output, toolCalls: [call], finishReason: 'length' };
    });
    await test.start();

    expect(test.generate).toHaveBeenCalledTimes(6);
    const snapshot = snapshotSchema.parse(test.runner.snapshot());
    expect(snapshot.modelErrors).toEqual([]);
    expect(snapshot.trials.slice(0, -1).every(trial => trial.status === 'succeeded')).toBe(true);
    expect(snapshot.trials.at(-1)).toMatchObject({ status: 'skipped', skipReason: 'no-usable-tool-call' });
  });

  it('keeps measuring the next model if the current template rejects tool input', async () => {
    const test = setup({ models: 2, workload: 'tool-continuation' });
    const ordinary = test.generate.getMockImplementation()!;
    test.generate.mockImplementation(async ({ input, ...rest }) => {
      if (input.modelId === 'user/m0' && input.tools) {
        throw new LlamaCppBrowserError({ code: 'template-unsupported' });
      }
      return ordinary({ input, ...rest });
    });
    await test.start();

    const snapshot = snapshotSchema.parse(test.runner.snapshot());
    expect(snapshot.modelErrors).toEqual([]);
    expect(snapshot.trials.filter(trial => trial.skipReason === 'tool-template-unsupported').map(trial => trial.modelIndex)).toEqual([0, 0]);
    expect(snapshot.trials.filter(trial => trial.modelIndex === 1 && trial.status === 'succeeded')).toHaveLength(6);
  });
});

function setupKernelDiagnostic({ mode, run }: { mode: MeasurementMode, run: Q8DiagnosticClient['run'] }) {
  const test = setup({ mode, models: 2 });
  const runner = createPerformanceRunner({
    service: test.service,
    runKernelDiagnostic: run,
    now: () => 0,
    date: () => test.plan.createdAt,
    hidden: () => false,
    waitUntilVisible: test.waitUntilVisible,
    publish: test.publish,
  });
  return { ...test, runner, start: () => runner.start({ plan: test.plan, environment: performanceEnvironment() }) };
}

describe('additional GPU kernel diagnostics', () => {
  it('does not call the diagnostic path for ordinary measurements', async () => {
    const run = vi.fn<Q8DiagnosticClient['run']>();
    const test = setupKernelDiagnostic({ mode: 'standard', run });
    await test.start();
    expect(run).not.toHaveBeenCalled();
    expect(test.runner.snapshot()?.q8KernelDiagnostic).toBeUndefined();
    expect(test.service.runPerformanceOperation).toHaveBeenCalledTimes(2);
  });

  it.each(['gpu-profile', 'both'] as const)('runs once after every model scope has released, in its own exclusive scope: %s', async mode => {
    const run = vi.fn<Q8DiagnosticClient['run']>(async ({ onProgress }) => {
      test.order.push('kernel');
      onProgress({ progress: { shapeIndex: 0, shapeCount: 8, phase: 'preparing', completedSamples: 0, totalSamples: 192 } });
      return { status: 'unavailable', reason: 'artifact' };
    });
    const test = setupKernelDiagnostic({ mode, run });
    await test.start();
    expect(run).toHaveBeenCalledOnce();
    expect(test.order.slice(-4)).toEqual(['release', 'acquire', 'kernel', 'release']);
    expect(test.generate).toHaveBeenCalledTimes(mode === 'both' ? 20 : 10);
    expect(test.runner.snapshot()?.q8KernelDiagnostic).toMatchObject({ status: 'unavailable', result: { status: 'unavailable', reason: 'artifact' }, progress: { shapeIndex: 0 } });
    expect(run.mock.calls[0]![0].timeoutMs).toBeLessThanOrEqual(120000);
    expect(snapshotSchema.safeParse(test.runner.snapshot()).success).toBe(true);
  });

  it('marks ZIP overlap in the separate Q8 kernel evidence', async () => {
    const run = vi.fn<Q8DiagnosticClient['run']>(async () => {
      test.runner.beginArchiveExport();
      test.runner.endArchiveExport();
      return { status: 'unavailable', reason: 'artifact' };
    });
    const test = setupKernelDiagnostic({ mode: 'gpu-profile', run });
    await test.start();
    const snapshot = snapshotSchema.parse(test.runner.snapshot());
    expect(snapshot.q8KernelDiagnostic).toMatchObject({ archiveExportOverlap: true });
    expect(snapshot.trials.every(trial => !trial.exclusion.includes('archive-export-overlap'))).toBe(true);
  });

  it('keeps completed model evidence when an additional diagnostic fails', async () => {
    const test = setupKernelDiagnostic({
      mode: 'gpu-profile',
      run: vi.fn(async () => {
        throw new Error('diagnostic native failure');
      }),
    });
    await test.start();
    const snapshot = snapshotSchema.parse(test.runner.snapshot());
    expect(snapshot.status).toBe('completed');
    expect(snapshot.trials.every(trial => trial.status === 'succeeded')).toBe(true);
    expect(snapshot.q8KernelDiagnostic).toMatchObject({ status: 'failed', error: 'diagnostic native failure' });
    expect(snapshot.modelErrors).toEqual([]);
  });

  it('marks cancellation during the service capability probe before the diagnostic callback starts', async () => {
    const run = vi.fn<Q8DiagnosticClient['run']>();
    const test = setupKernelDiagnostic({ mode: 'gpu-profile', run });
    const original = test.service.runPerformanceOperation.getMockImplementation()!;
    test.service.runPerformanceOperation.mockImplementation(async ({ options, signal, operation }) => {
      if (test.service.runPerformanceOperation.mock.calls.length === 3) {
        throw new LlamaCppBrowserError({ code: 'aborted' });
      }
      await original({ options, signal, operation });
    });
    await test.start();
    expect(run).not.toHaveBeenCalled();
    expect(test.runner.snapshot()).toMatchObject({ status: 'cancelled', q8KernelDiagnostic: { status: 'cancelled' } });
    expect(test.runner.snapshot()?.trials.every(trial => trial.status === 'succeeded')).toBe(true);
  });

  it('retains the diagnostic cause when the service translates the public error', async () => {
    const test = setupKernelDiagnostic({
      mode: 'gpu-profile',
      run: vi.fn(async () => {
        throw new Error('specific diagnostic failure');
      }),
    });
    const original = test.service.runPerformanceOperation.getMockImplementation()!;
    test.service.runPerformanceOperation.mockImplementation(async ({ options, signal, operation }) => {
      try {
        await original({ options, signal, operation });
      } catch {
        throw new LlamaCppBrowserError({ code: 'runtime-error' });
      }
    });
    await test.start();
    expect(test.runner.snapshot()?.q8KernelDiagnostic).toMatchObject({ status: 'failed', error: 'specific diagnostic failure' });
  });
});

describe('in-memory sequential performance measurement', () => {
  it('adds repeated blocks only when explicitly requested and reuses their measured parent', () => {
    const plan = performancePlan({ models: 2, repeats: 3 });
    expect(plan.steps).toHaveLength(26);
    expect(plan.steps.filter(step => step.role === 'measurement')).toHaveLength(26);
    expect(plan.steps.filter(step => step.sequence === 'continue')).toHaveLength(6);
    expect(plan.steps.every(step => (step.sequence === 'continue') === Boolean(step.dependsOn))).toBe(true);
  });

  it('owns one model at a time, retains exact parent output, and performs no alternate inference', async () => {
    const test = setup({ models: 2 });
    await test.start();
    expect(test.order).toEqual(['acquire', ...Array(5).fill('user/m0'), 'release', 'acquire', ...Array(5).fill('user/m1'), 'release']);
    expect(test.generate).toHaveBeenCalledTimes(10);
    const snapshot = snapshotSchema.parse(test.runner.snapshot());
    expect(snapshot.status).toBe('completed');
    expect(new Set(snapshot.trials.map(trial => trial.id)).size).toBe(10);
    expect(snapshot.trials.every(trial => trial.status === 'succeeded' && !trial.exclusion.length)).toBe(true);
    expect(snapshot.trials[0]).toMatchObject({ firstReceivedMs: 100, firstReasoningMs: 100, firstTextMs: 200, elapsedMs: 200 });
    const followup = test.generate.mock.calls[2]![0];
    expect(followup.input.messages).toEqual([snapshot.trials[1]!.input[0], { role: 'assistant', content: 'answer', reasoning_content: 'reasoning' }, { role: 'user', content: test.plan.steps[2]!.prompt }]);
    for (const [index, [call]] of test.generate.mock.calls.entries()) {
      expect(call.input).toMatchObject({ temperature: 0, topP: 1, debug: 'off', maxTokens: test.plan.steps[index]!.maxTokens });
    }
    expect(summarizePerformance({ snapshot })).toHaveLength(10);
  });

  it('rejects changed model inventory without beginning that model', async () => {
    const test = setup();
    test.service.listModelEntries.mockResolvedValue([{ ...test.plan.models[0]!, importedAt: 2 }]);
    await test.start();
    expect(test.generate).not.toHaveBeenCalled();
    expect(test.runner.snapshot()?.trials.every(trial => trial.status === 'skipped')).toBe(true);
    expect(test.runner.snapshot()?.modelErrors[0]?.error).toContain('inventory changed');
  });

  it('records a model failure, retires that model, and continues with the next model', async () => {
    const test = setup({ models: 2 });
    test.generate.mockRejectedValueOnce(new LlamaCppBrowserError({ code: 'runtime-error' }));
    await test.start();
    expect(test.generate).toHaveBeenCalledTimes(6);
    const snapshot = test.runner.snapshot()!;
    expect(snapshot.trials[0]?.status).toBe('failed');
    expect(snapshot.trials.slice(1, 5).every(trial => trial.status === 'skipped')).toBe(true);
    expect(snapshot.trials.slice(5).every(trial => trial.status === 'succeeded')).toBe(true);
  });

  it('preserves a cooperative cancellation summary and partial output; drops late events', async () => {
    const test = setup({ models: 2 });
    let late: Parameters<LlamaCppPerformanceScope['generate']>[0] | undefined;
    test.generate.mockImplementationOnce(async args => {
      late = args;
      await args.onEvent({ event: { type: 'text', text: 'partial' } });
      test.runner.stop();
      args.onSummary({ diagnostic: performanceReport({ outcome: 'aborted' }) });
      throw new LlamaCppBrowserError({ code: 'aborted' });
    });
    await test.start();
    expect(test.runner.snapshot()?.status).toBe('cancelled');
    const trial = test.runner.snapshot()!.trials[0]!;
    expect(trial.partialText).toBe('partial');
    expect(trial.summary?.performance?.outcome).toBe('aborted');
    await late!.onEvent({ event: { type: 'text', text: 'too late' } });
    late!.onSummary({ diagnostic: performanceReport() });
    expect(trial.partialText).toBe('partial');
    expect(trial.summary?.performance?.outcome).toBe('aborted');
    expect(test.generate).toHaveBeenCalledOnce();
  });

  it('aborts timed out inference and waits for it to settle instead of racing the next model', async () => {
    vi.useFakeTimers();
    const test = setup();
    test.generate.mockImplementationOnce(({ signal }) => new Promise((_, reject) => {
      signal.addEventListener('abort', () => reject(new LlamaCppBrowserError({ code: 'aborted' })), { once: true });
    }));
    const pending = test.start();
    await vi.advanceTimersByTimeAsync(1001);
    await pending;
    expect(test.runner.snapshot()?.trials[0]).toMatchObject({ status: 'failed', error: 'trial-timeout' });
    expect(test.generate).toHaveBeenCalledOnce();
  });

  it('excludes hidden trials without replacing a slow measurement or hiding raw evidence', async () => {
    const test = setup();
    const original = test.generate.getMockImplementation()!;
    test.generate.mockImplementationOnce(async args => {
      test.hide();
      return original(args);
    });
    await test.start();
    expect(test.runner.snapshot()?.trials).toHaveLength(5);
    expect(test.runner.snapshot()?.trials[0]?.exclusion).toContain('page-hidden');
    expect(summarizePerformance({ snapshot: test.runner.snapshot()! }).some(group => group.scenario === 'initial')).toBe(false);
    expect(test.waitUntilVisible).toHaveBeenCalledTimes(6);
  });

  it('does not fabricate a continuation after an empty preparation', async () => {
    const test = setup();
    const original = test.generate.getMockImplementation()!;
    let calls = 0;
    test.generate.mockImplementation(async args => {
      const result = await original(args);
      calls++;
      return calls === 2 ? { ...result, content: '', reasoningContent: '' } : result;
    });
    await test.start();
    expect(test.generate).toHaveBeenCalledTimes(4);
    expect(test.runner.snapshot()?.trials[2]?.status).toBe('skipped');
  });

  it('separates truncated-parent continuations while excluding unexpected fresh reuse', async () => {
    const test = setup();
    const original = test.generate.getMockImplementation()!;
    test.generate.mockImplementation(async args => {
      const result = await original(args);
      args.onSummary({ diagnostic: performanceReport({ reused: 8 }) });
      return { ...result, finishReason: 'length' };
    });
    await test.start();
    expect(test.runner.snapshot()?.trials[0]?.exclusion).toContain('unexpected-reuse');
    expect(test.runner.snapshot()?.trials[2]?.warnings).toContain('incomplete-parent');
    expect(summarizePerformance({ snapshot: test.runner.snapshot()! })).toMatchObject([{ scenario: 'continuation', parentFinishReason: 'length', count: 1 }]);
  });

  it('records missing metrics as missing, never zero', async () => {
    const test = setup();
    test.generate.mockResolvedValue({ content: '', reasoningContent: '', toolCalls: [], finishReason: 'stop' });
    await test.start();
    expect(test.runner.snapshot()?.trials[0]?.exclusion).toContain('missing-summary');
    expect(test.runner.snapshot()?.trials[0]?.exclusion).not.toContain('unexpected-reuse');
    expect(test.runner.snapshot()?.trials[0]?.firstReceivedMs).toBeUndefined();
  });

  it('rejects overlapping starts', async () => {
    const test = setup();
    const gate = Promise.withResolvers<void>();
    test.waitUntilVisible.mockImplementationOnce(async () => gate.promise);
    const first = test.start();
    await expect(test.start()).rejects.toThrow('already running');
    test.runner.stop();
    gate.resolve();
    await first;
    expect(test.generate).not.toHaveBeenCalled();
  });
});

describe('measurement ownership and surviving failure evidence', () => {
  it('stops a hidden-page wait when the owning service cancels, and never starts the next model', async () => {
    const test = setup({ models: 2 });
    const owner = new AbortController();
    test.service.runPerformanceOperation.mockImplementationOnce(async ({ options, operation }) => operation({ scope: { options, workerMode: 'dedicated', signal: owner.signal, generate: test.generate } }));
    test.waitUntilVisible.mockImplementationOnce(async () => {});
    test.waitUntilVisible.mockImplementationOnce(({ signal }) => new Promise((_, reject) => {
      signal.addEventListener('abort', () => reject(new DOMException('Aborted', 'AbortError')), { once: true });
    }));
    const pending = test.start();
    await vi.waitFor(() => expect(test.waitUntilVisible).toHaveBeenCalledTimes(2));
    owner.abort();
    await pending;
    expect(test.runner.snapshot()?.status).toBe('cancelled');
    expect(test.generate).not.toHaveBeenCalled();
    expect(test.service.runPerformanceOperation).toHaveBeenCalledOnce();
  });

  it('detaches from the scope before ordinary model cleanup aborts that scope', async () => {
    const test = setup({ models: 2 });
    test.service.runPerformanceOperation.mockImplementation(async ({ options, operation }) => {
      const owner = new AbortController();
      using _cleanupResource = {
        [Symbol.dispose]() {
          owner.abort();
        },
      };
      await operation({ scope: { options, workerMode: 'dedicated', signal: owner.signal, generate: test.generate } });
    });
    await test.start();
    expect(test.runner.snapshot()?.status).toBe('completed');
    expect(test.generate).toHaveBeenCalledTimes(10);
  });

  it('keeps the last loading progress when the worker dies without a terminal summary', async () => {
    const test = setup();
    let late: Parameters<LlamaCppPerformanceScope['generate']>[0]['onProgress'];
    test.generate.mockImplementationOnce(async ({ onProgress }) => {
      late = onProgress;
      onProgress?.({ progress: { phase: 'loading', completed: 0.75, total: 1 } });
      throw new LlamaCppBrowserError({ code: 'worker-failed' });
    });
    await test.start();
    const trial = test.runner.snapshot()!.trials[0]!;
    expect(trial).toMatchObject({ status: 'failed', error: 'worker-failed', lastProgress: { phase: 'loading', completed: 0.75, total: 1 }, lastProgressMs: 0 });
    expect(trial.summary).toBeUndefined();
    late?.({ progress: { phase: 'generating', completed: 100, total: 100 } });
    expect(trial.lastProgress?.phase).toBe('loading');
  });
});

it('runs one final instrumented census outside speed aggregates and never requests it for speed trials', async () => {
  const test = setup({ diagnostics: 'placement' });
  await test.start();
  expect(test.generate).toHaveBeenCalledTimes(6);
  expect(test.generate.mock.calls.map(([call]) => call.observation)).toEqual([undefined, undefined, undefined, undefined, undefined, 'placement']);
  const snapshot = test.runner.snapshot()!;
  expect(snapshot.trials.at(-1)?.exclusion).toEqual(['instrumented']);
  expect(snapshot.trials.at(-1)?.warnings).toEqual(['placement-missing']);
  expect(summarizePerformance({ snapshot }).map(group => group.scenario)).not.toContain('placement');
});

describe('orchestration timing, separate from inference', () => {
  it('records hidden waits between trials rather than charging them to GPU time', async () => {
    const test = setup();
    let calls = 0;
    test.waitUntilVisible.mockImplementation(async ({ signal }) => {
      signal.throwIfAborted();
      if (++calls === 3) {
        test.hide();
        test.advance(13000);
      }
      if (calls === 6) {
        test.hide();
        test.advance(61000);
      }
    });
    await test.start();
    const snapshot = snapshotSchema.parse(test.runner.snapshot());
    expect(snapshot.execution?.elapsedMs).toBe(75000);
    expect(snapshot.trials.reduce((sum, trial) => sum + (trial.elapsedMs ?? 0), 0)).toBe(1000);
    expect(snapshot.execution?.intervals.filter(part => part.elapsedMs > 1000).map(part => [part.kind, part.elapsedMs])).toEqual([['visibility-wait', 13000], ['visibility-wait', 61000]]);
    expect(snapshot.trials.map(trial => trial.startedMs)).toEqual([0, 13200, 13400, 13600, 74800]);
    expect(snapshot.execution?.visibility.some(event => event.hidden)).toBe(true);
    expect(snapshot.execution?.finishedAt).toBeDefined();
  });

  it('accounts for cancellation while waiting and bounds visibility history', async () => {
    const test = setup();
    test.waitUntilVisible.mockImplementationOnce(async ({ signal }) => {
      for (let index = 0; index < 300; index++) {
        test.hide();
      }
      test.advance(7000);
      test.runner.stop();
      signal.throwIfAborted();
    });
    await test.start();
    const snapshot = snapshotSchema.parse(test.runner.snapshot());
    expect(snapshot.status).toBe('cancelled');
    expect(snapshot.execution).toMatchObject({ elapsedMs: 7000, droppedVisibilityEvents: 45 });
    expect(snapshot.execution?.visibility).toHaveLength(256);
    expect(snapshot.execution?.intervals).toContainEqual(expect.objectContaining({ kind: 'visibility-wait', elapsedMs: 7000, outcome: 'cancelled' }));
    expect(test.generate).not.toHaveBeenCalled();
    test.hide();
    expect(snapshot.execution?.visibility).toHaveLength(256);
  });
});

it('retains diagnostic capability and truncation warnings despite successful generation', async () => {
  const test = setup({ diagnostics: 'placement' });
  const original = test.generate.getMockImplementation()!;
  test.generate.mockImplementation(async args => {
    const result = await original(args);
    if (args.observation === 'placement') {
      const diagnostic = performanceReport();
      diagnostic.performance!.backendCensus = {
        version: 1,
        method: 'native-eval-metadata',
        timing: 'not-a-speed-measurement',
        placementMeaning: 'destination-buffer-not-execution-backend',
        capability: 'tensor-layout-only',
        observedNodes: 12,
        droppedNodes: 1,
        errors: 1,
        entries: [],
      };
      args.onSummary({ diagnostic });
    }
    return result;
  });
  await test.start();
  const snapshot = snapshotSchema.parse(test.runner.snapshot());
  expect(snapshot.trials.at(-1)).toMatchObject({ status: 'succeeded', exclusion: ['instrumented'], warnings: ['placement-layout-only', 'placement-incomplete'] });
  expect(snapshot.trials.slice(0, -1).every(trial => !trial.warnings.length)).toBe(true);
});

it('reads each successful trial’s owned memory after the trial clock has stopped', async () => {
  const test = setup();
  const entered = Promise.withResolvers<void>();
  const memory = Promise.withResolvers<{ wasmCapacityBytes: number, webGpu: { status: 'not_used' } }>();
  const readTrialResidentMemory = vi.fn<NonNullable<LlamaCppPerformanceScope['readTrialResidentMemory']>>()
    .mockImplementationOnce(() => {
      entered.resolve();
      return memory.promise;
    })
    .mockRejectedValue(new Error('Observation unavailable'));
  test.service.runPerformanceOperation.mockImplementation(async ({ options, operation, signal }) => {
    await operation({
      scope: {
        options,
        signal: signal ?? new AbortController().signal,
        workerMode: 'dedicated',
        generate: test.generate,
        readTrialResidentMemory,
      },
    });
  });
  const run = test.start();
  await entered.promise;
  const first = test.runner.snapshot()!.trials[0]!;
  expect(test.generate).toHaveBeenCalledOnce();
  expect(first.elapsedMs).toBe(200);
  expect(test.runner.canInterruptCurrent({ trialId: first.id })).toBe(false);
  test.advance(10_000);
  memory.resolve({ wasmCapacityBytes: 65_536, webGpu: { status: 'not_used' } });
  await run;

  const snapshot = snapshotSchema.parse(test.runner.snapshot());
  expect(snapshot.trials[0]).toMatchObject({ status: 'succeeded', elapsedMs: 200, residentMemory: { wasmCapacityBytes: 65_536, webGpu: { status: 'not_used' } } });
  expect(snapshot.trials.slice(1).every(trial => trial.status === 'succeeded' && trial.residentMemory === undefined)).toBe(true);
  expect(readTrialResidentMemory).toHaveBeenCalledTimes(snapshot.trials.length);
});

it('retains failed-attempt memory and rejects late evidence from the previous model', async () => {
  const test = setup({ models: 2 });
  let late: Parameters<LlamaCppPerformanceScope['generate']>[0] | undefined;
  const memory = { samples: [], droppedSamples: 0, nativeAllocations: [], droppedNativeAllocations: 0, nativeSettings: [], droppedNativeSettings: 0 };
  test.generate.mockImplementationOnce(async args => {
    late = args;
    args.onMemoryDiagnostics?.({ memory });
    throw new LlamaCppBrowserError({ code: 'missing-model' });
  });
  await test.start();
  const trials = test.runner.snapshot()!.trials;
  expect(trials[0]?.memoryDiagnostics).toEqual(memory);
  expect(trials[0]?.status).toBe('failed');
  expect(trials.some(trial => trial.modelIndex === 1 && trial.status === 'succeeded')).toBe(true);
  late!.onMemoryDiagnostics?.({ memory: { ...memory, droppedSamples: 99 } });
  expect(trials[0]?.memoryDiagnostics?.droppedSamples).toBe(0);
  expect(trials.filter(trial => trial.modelIndex === 1).every(trial => trial.memoryDiagnostics === undefined)).toBe(true);
});

it('opens a fresh runtime before the next trial after a memory observation loses its Worker', async () => {
  const test = setup();
  const readTrialResidentMemory = vi.fn<NonNullable<LlamaCppPerformanceScope['readTrialResidentMemory']>>()
    .mockRejectedValueOnce(new RuntimeControlTimeoutError())
    .mockResolvedValue(undefined);
  test.service.runPerformanceOperation.mockImplementation(async ({ options, operation, signal }) => {
    test.order.push('acquire');
    await operation({
      scope: {
        options,
        signal: signal ?? new AbortController().signal,
        workerMode: 'dedicated',
        generate: test.generate,
        readTrialResidentMemory,
      },
    });
    test.order.push('release');
  });
  await test.start();

  const snapshot = snapshotSchema.parse(test.runner.snapshot());
  expect(test.order.slice(0, 4)).toEqual(['acquire', 'user/m0', 'release', 'acquire']);
  expect(test.service.runPerformanceOperation).toHaveBeenCalledTimes(2);
  expect(snapshot.trials[0]).toMatchObject({ elapsedMs: 200, status: 'succeeded', warnings: ['memory-worker-unresponsive'] });
  expect(snapshot.trials[0]?.residentMemory).toBeUndefined();
  expect(snapshot.trials[1]).toMatchObject({ runtimeSegment: 1, status: 'succeeded', warnings: ['runtime-restarted'] });
  expect(snapshot.modelErrors).toEqual([]);
});

it.each(['errors', 'skippedNodes', 'unattributedNodes', 'unfinishedNodes', 'untimed'] as const)('excludes and marks incomplete diagnostic completion timing with %s', failure => {
  const test = setup({ diagnostics: 'placement' });
  const original = test.generate.getMockImplementation()!;
  test.generate.mockImplementation(async args => {
    const result = await original(args);
    if (args.observation === 'placement') {
      const diagnostic = performanceReport();
      const timing = {
        method: 'per-node-synchronized-wall-time' as const,
        requestedNodes: 1,
        completedNodes: 1,
        timedNodes: 1,
        unattributedNodes: 0,
        unfinishedNodes: 0,
        skippedNodes: 0,
        errors: 0,
        totalMs: 20,
      };
      if (failure === 'untimed') {
        timing.timedNodes = 0;
      } else {
        timing[failure] = 1;
      }
      diagnostic.performance!.backendCensus = {
        version: 1,
        method: 'native-eval-metadata',
        timing: 'not-a-speed-measurement',
        placementMeaning: 'destination-buffer-not-execution-backend',
        capability: 'synchronous-leaf-bindings-v1',
        observedNodes: 1,
        droppedNodes: 0,
        errors: 0,
        entries: [],
        decodeCompletionTiming: timing,
      };
      args.onSummary({ diagnostic });
    }
    return result;
  });
  return test.start().then(() => {
    const snapshot = snapshotSchema.parse(test.runner.snapshot());
    expect(snapshot.trials.at(-1)).toMatchObject({ status: 'succeeded', exclusion: ['instrumented'], warnings: ['placement-incomplete'] });
    expect(snapshot.trials.slice(0, -1).every(trial => !trial.warnings.length)).toBe(true);
    expect(summarizePerformance({ snapshot }).every(group => group.scenario !== 'placement')).toBe(true);
  });
});

describe('runtime profiling lane isolation', () => {
  it('runs both complete plans serially, releases each worker scope and doubles calls rather than mixing contexts', async () => {
    const test = setup({ models: 2, diagnostics: 'placement', mode: 'both' });
    await test.start();
    expect(test.order).toEqual([0, 0, 1, 1].flatMap(index => ['acquire', ...Array(6).fill(`user/m${index}`), 'release']));
    expect(test.service.runPerformanceOperation.mock.calls.map(([args]) => args.options.profile)).toEqual(['webgpu-wasm64-jspi-gpu-profile', 'webgpu-wasm64-jspi', 'webgpu-wasm64-jspi-gpu-profile', 'webgpu-wasm64-jspi']);
    const snapshot = snapshotSchema.parse(test.runner.snapshot());
    expect(snapshot.trials).toHaveLength(24);
    expect(snapshot.trials.every(trial => trial.status === 'succeeded')).toBe(true);
    const diagnostic = snapshot.trials.filter(trial => trial.lane === 'gpu-profile');
    expect(diagnostic).toHaveLength(12);
    expect(diagnostic.every(trial => trial.exclusion.includes('instrumented') && trial.warnings.includes('gpu-profile-missing'))).toBe(true);
    expect(snapshot.execution?.intervals.filter(interval => interval.kind === 'model-release').map(interval => interval.lane)).toEqual(['gpu-profile', 'standard', 'gpu-profile', 'standard']);
    expect(snapshot.trials.map(trial => trial.stepId)).toEqual(snapshot.plan.steps.map(step => step.id));
    expect(summarizePerformance({ snapshot })).toHaveLength(10);
    for (const start of [0, 6, 12, 18]) {
      expect(snapshot.trials[start + 2]!.input[1]?.content).toBe(snapshot.trials[start + 1]!.output?.content);
    }
  });

  it('has no ordinary-speed aggregates when only profiling is requested', async () => {
    const test = setup({ mode: 'gpu-profile' });
    await test.start();
    expect(test.generate).toHaveBeenCalledTimes(5);
    const snapshot = snapshotSchema.parse(test.runner.snapshot());
    expect(snapshot.trials.every(trial => trial.options.profile === 'webgpu-wasm64-jspi-gpu-profile' && trial.exclusion.includes('instrumented'))).toBe(true);
    expect(summarizePerformance({ snapshot })).toEqual([]);
  });

  it('keeps the other lane after one lane fails instead of claiming a silent fallback', async () => {
    const test = setup({ mode: 'both' });
    test.generate.mockRejectedValueOnce(new LlamaCppBrowserError({ code: 'runtime-error' }));
    await test.start();
    const snapshot = snapshotSchema.parse(test.runner.snapshot());
    expect(snapshot.trials.slice(0, 5).map(trial => trial.status)).toEqual(['failed', 'skipped', 'skipped', 'skipped', 'skipped']);
    expect(snapshot.trials.slice(5).every(trial => trial.lane === 'standard' && trial.status === 'succeeded')).toBe(true);
    expect(test.service.runPerformanceOperation).toHaveBeenCalledTimes(2);
  });

  it('cancels remaining lanes without creating another worker and preserves lane identities for skipped calls', async () => {
    const test = setup({ mode: 'both' });
    test.generate.mockImplementationOnce(async () => {
      test.runner.stop();
      throw new LlamaCppBrowserError({ code: 'aborted' });
    });
    await test.start();
    const snapshot = snapshotSchema.parse(test.runner.snapshot());
    expect(snapshot.status).toBe('cancelled');
    expect(test.service.runPerformanceOperation).toHaveBeenCalledOnce();
    expect(snapshot.trials.slice(5).every(trial => trial.status === 'skipped' && trial.lane === 'standard' && trial.options.profile === 'webgpu-wasm64-jspi')).toBe(true);
  });

  it('rejects cross-lane continuations, mismatched modes and an accidentally selected diagnostic chat profile', () => {
    const plan = performancePlan({ mode: 'both' });
    const continuation = plan.steps.find(step => step.lane === 'gpu-profile' && step.dependsOn)!;
    continuation.dependsOn = plan.steps.find(step => step.lane === 'standard' && step.scenario === 'short')!.id;
    expect(planSchema.safeParse(plan).success).toBe(false);
    const normal = performancePlan();
    normal.steps[0]!.lane = 'gpu-profile';
    expect(planSchema.safeParse(normal).success).toBe(false);
    const wrong = performancePlan();
    wrong.options.profile = 'webgpu-wasm64-jspi-gpu-profile';
    expect(planSchema.safeParse(wrong).success).toBe(false);
  });
});

function runningId({ test }: { test: ReturnType<typeof setup> }): string {
  return test.runner.snapshot()!.trials.find(trial => trial.status === 'running')!.id;
}

describe('interrupt only the current performance trial', () => {
  it.each([undefined, 'gpu-profile', 'both'] as const)('keeps partial evidence and skips only dependent continuation in %s mode', async mode => {
    const test = setup({ models: 2, diagnostics: 'placement', mode });
    const normal = test.generate.getMockImplementation()!;
    test.generate.mockImplementationOnce(normal).mockImplementationOnce(async args => {
      const id = runningId({ test });
      expect(test.runner.canInterruptCurrent({ trialId: id })).toBe(true);
      await args.onEvent({ event: { type: 'text', text: 'partial answer' } });
      test.advance(50);
      expect(test.runner.interruptCurrent({ trialId: id })).toBe(true);
      expect(args.signal.aborted).toBe(true);
      expect(test.service.runPerformanceOperation.mock.calls[0]![0].signal?.aborted).toBe(false);
      expect(test.runner.canInterruptCurrent({ trialId: id })).toBe(false);
      await args.onEvent({ event: { type: 'reasoning', text: 'drained reasoning' } });
      test.advance(75);
      args.onMemoryDiagnostics?.({ memory: { samples: [], droppedSamples: 0, nativeAllocations: [], droppedNativeAllocations: 0, nativeSettings: [], droppedNativeSettings: 0 } });
      args.onSummary({ diagnostic: performanceReport({ outcome: 'aborted' }) });
      throw new LlamaCppBrowserError({ code: 'aborted' });
    });
    await test.start();
    const snapshot = snapshotSchema.parse(test.runner.snapshot());
    expect(snapshot.status).toBe('completed');
    expect(snapshot.modelErrors).toEqual([]);
    expect(snapshot.trials[1]).toMatchObject({ status: 'interrupted', runtimeSegment: 0, partialText: 'partial answer', partialReasoning: 'drained reasoning', interruption: { reason: 'user-skip', requestedMs: 50, settledMs: 125, recovery: 'new-scope' }, summary: { performance: { outcome: 'aborted' } }, memoryDiagnostics: { samples: [] } });
    expect(snapshot.trials[2]).toMatchObject({ status: 'skipped', skipReason: 'dependency-interrupted', input: [], exclusion: ['dependency-unavailable'] });
    expect(snapshot.trials[3]).toMatchObject({ status: 'succeeded', runtimeSegment: 1, warnings: expect.arrayContaining(['runtime-restarted']) });
    expect(snapshot.trials[4]).toMatchObject({ status: 'succeeded', runtimeSegment: 1 });
    expect(snapshot.trials.slice(6).every(trial => trial.status === 'succeeded' && trial.runtimeSegment === 0)).toBe(true);
    expect(test.order.slice(0, 8)).toEqual(['acquire', 'user/m0', 'release', 'acquire', 'user/m0', 'user/m0', 'user/m0', 'release']);
    const expected = mode === 'both' ? 24 : 12;
    expect(snapshot.trials).toHaveLength(expected);
    expect(test.generate).toHaveBeenCalledTimes(expected - 1);
    expect(test.service.runPerformanceOperation).toHaveBeenCalledTimes((mode === 'both' ? 4 : 2) + 1);
    expect(snapshot.execution?.intervals).toContainEqual(expect.objectContaining({ kind: 'model-release', runtimeSegment: 0, outcome: 'interrupted' }));
    expect(summarizePerformance({ snapshot }).some(group => group.scenario === 'short' && group.position === 'before' && group.modelIndex === 0)).toBe(mode === 'both');
  });

  it.each([0, 2, 3, 4, 5])('interrupts step %i without retrying it or changing other independent work', async index => {
    const test = setup({ diagnostics: 'placement' });
    const normal = test.generate.getMockImplementation()!;
    let calls = 0;
    test.generate.mockImplementation(async args => {
      if (calls++ === index) {
        test.runner.interruptCurrent({ trialId: runningId({ test }) });
        throw new LlamaCppBrowserError({ code: 'aborted' });
      }
      return normal(args);
    });
    await test.start();
    const result = snapshotSchema.parse(test.runner.snapshot());
    expect(result.trials).toHaveLength(6);
    expect(result.trials[index]).toMatchObject({ status: 'interrupted', interruption: { recovery: index === 5 ? 'not-needed' : 'new-scope' } });
    expect(result.trials.filter(trial => trial.status === 'skipped')).toEqual([]);
    expect(test.generate).toHaveBeenCalledTimes(6);
    expect(test.service.runPerformanceOperation).toHaveBeenCalledTimes(index === 5 ? 1 : 2);
    expect(test.service.listModelEntries).toHaveBeenCalledTimes(index === 5 ? 1 : 2);
  });

  it('waits for generation settlement and asynchronous scope retirement before reacquiring', async () => {
    const test = setup();
    const aborted = Promise.withResolvers<void>(), settle = Promise.withResolvers<void>(), released = Promise.withResolvers<void>();
    using _cleanup = {
      [Symbol.dispose]() {
        settle.resolve();
        released.resolve();
        test.runner.stop();
      },
    };
    test.generate.mockImplementationOnce(async args => {
      test.runner.interruptCurrent({ trialId: runningId({ test }) });
      aborted.resolve();
      await settle.promise;
      args.onSummary({ diagnostic: performanceReport({ outcome: 'aborted' }) });
      throw new LlamaCppBrowserError({ code: 'aborted' });
    });
    test.service.runPerformanceOperation.mockImplementationOnce(async ({ options, signal, operation }) => {
      await using _retirement = {
        async [Symbol.asyncDispose]() {
          await released.promise;
          test.order.push('retired');
        },
      };
      await operation({ scope: { options, workerMode: 'dedicated', signal: signal!, generate: test.generate } });
    });
    const pending = test.start();
    await aborted.promise;
    expect(test.runner.snapshot()!.trials[0]).toMatchObject({ status: 'running', interruption: { recovery: 'pending' } });
    expect(test.service.runPerformanceOperation).toHaveBeenCalledOnce();
    settle.resolve();
    await vi.waitFor(() => expect(test.runner.snapshot()!.trials[0]?.status).toBe('interrupted'));
    expect(test.service.runPerformanceOperation).toHaveBeenCalledOnce();
    released.resolve();
    await pending;
    expect(test.order[0]).toBe('retired');
    expect(test.order[1]).toBe('acquire');
    expect(test.runner.snapshot()!.trials[1]?.runtimeSegment).toBe(1);
  });

  it('rejects duplicate, stale, idle and pre-acquisition clicks', async () => {
    const test = setup();
    expect(test.runner.interruptCurrent({ trialId: 'stale' })).toBe(false);
    let previous = '';
    const normal = test.generate.getMockImplementation()!;
    test.generate.mockImplementationOnce(async () => {
      previous = runningId({ test });
      expect(test.runner.interruptCurrent({ trialId: previous })).toBe(true);
      expect(test.runner.interruptCurrent({ trialId: previous })).toBe(false);
      throw new LlamaCppBrowserError({ code: 'aborted' });
    }).mockImplementationOnce(async args => {
      expect(test.runner.interruptCurrent({ trialId: previous })).toBe(false);
      expect(args.signal.aborted).toBe(false);
      return normal(args);
    });
    await test.start();
    expect(test.runner.interruptCurrent({ trialId: previous })).toBe(false);
    expect(test.runner.snapshot()!.trials.filter(trial => trial.status === 'interrupted')).toHaveLength(1);
  });

  it('accepts a click in the initial publish without even starting the native request', async () => {
    const test = setup();
    let handled = false;
    test.publish.mockImplementation(({ current }) => {
      if (current && !handled) {
        handled = true;
        expect(test.runner.interruptCurrent({ trialId: current.id })).toBe(true);
      }
    });
    await test.start();
    expect(test.generate).toHaveBeenCalledTimes(4);
    expect(test.runner.snapshot()!.trials[0]).toMatchObject({ status: 'interrupted', partialText: '', receivedEvents: 0 });
  });

  it('never reclassifies a timeout that won the race as a user interruption', async () => {
    vi.useFakeTimers();
    const test = setup();
    let id = '';
    test.generate.mockImplementationOnce(async ({ signal }) => {
      id = runningId({ test });
      await new Promise<void>(resolve => signal.addEventListener('abort', () => {
        expect(test.runner.interruptCurrent({ trialId: id })).toBe(false);
        resolve();
      }, { once: true }));
      throw new LlamaCppBrowserError({ code: 'aborted' });
    });
    const pending = test.start();
    await vi.advanceTimersByTimeAsync(1001);
    await pending;
    expect(test.runner.snapshot()!.trials[0]).toMatchObject({ status: 'failed', error: 'trial-timeout' });
    expect(test.runner.snapshot()!.trials[0]?.interruption).toBeUndefined();
    expect(test.service.runPerformanceOperation).toHaveBeenCalledOnce();
  });

  it('does not let the timer turn a pending user interruption into a timeout', async () => {
    vi.useFakeTimers();
    const test = setup();
    test.generate.mockImplementationOnce(async () => {
      test.runner.interruptCurrent({ trialId: runningId({ test }) });
      await new Promise(resolve => setTimeout(resolve, 5000));
      throw new LlamaCppBrowserError({ code: 'aborted' });
    });
    const pending = test.start();
    await vi.advanceTimersByTimeAsync(5001);
    await pending;
    expect(test.runner.snapshot()!.trials[0]).toMatchObject({ status: 'interrupted', error: 'aborted' });
    expect(test.runner.snapshot()!.status).toBe('completed');
  });

  it('retains a result that arrives concurrently with interruption, without counting it as success', async () => {
    const test = setup();
    const normal = test.generate.getMockImplementation()!;
    test.generate.mockImplementationOnce(async args => {
      const result = await normal(args);
      test.runner.interruptCurrent({ trialId: runningId({ test }) });
      return result;
    });
    await test.start();
    expect(test.runner.snapshot()!.trials[0]).toMatchObject({ status: 'interrupted', output: { content: 'answer' }, summary: { performance: { outcome: 'completed' } } });
    expect(summarizePerformance({ snapshot: test.runner.snapshot()! }).map(row => row.scenario)).not.toContain('initial');
  });

  it('drops late callbacks from the interrupted request instead of contaminating the new scope', async () => {
    const test = setup();
    const normal = test.generate.getMockImplementation()!;
    let late: Parameters<LlamaCppPerformanceScope['generate']>[0] | undefined;
    test.generate.mockImplementationOnce(async args => {
      late = args;
      args.onProgress?.({ progress: { phase: 'loading', completed: 0.1, total: 1 } });
      test.runner.interruptCurrent({ trialId: runningId({ test }) });
      throw new LlamaCppBrowserError({ code: 'aborted' });
    }).mockImplementationOnce(async args => {
      await late!.onEvent({ event: { type: 'text', text: 'too late' } });
      late!.onSummary({ diagnostic: performanceReport() });
      late!.onProgress?.({ progress: { phase: 'generating', completed: 1, total: 1 } });
      late!.onMemoryDiagnostics?.({ memory: { samples: [], droppedSamples: 0, nativeAllocations: [], droppedNativeAllocations: 0, nativeSettings: [], droppedNativeSettings: 0 } });
      return normal(args);
    });
    await test.start();
    const trial = test.runner.snapshot()!.trials[0]!;
    expect(trial.partialText).toBe('');
    expect(trial.summary).toBeUndefined();
    expect(trial.memoryDiagnostics).toBeUndefined();
    expect(trial.lastProgress?.phase).toBe('loading');
    expect(trial.firstReceivedMs).toBeUndefined();
  });

  it('prioritizes Stop while interruption is settling and never acquires another scope', async () => {
    const test = setup({ mode: 'both', models: 2 });
    test.generate.mockImplementationOnce(async args => {
      test.runner.interruptCurrent({ trialId: runningId({ test }) });
      test.runner.stop();
      args.onSummary({ diagnostic: performanceReport({ outcome: 'aborted' }) });
      throw new LlamaCppBrowserError({ code: 'aborted' });
    });
    await test.start();
    expect(test.runner.snapshot()!.trials[0]).toMatchObject({ status: 'cancelled', interruption: { recovery: 'stopped' }, summary: { performance: { outcome: 'aborted' } } });
    expect(test.runner.snapshot()!.trials.slice(1).every(trial => trial.status === 'skipped')).toBe(true);
    expect(test.service.runPerformanceOperation).toHaveBeenCalledOnce();
  });

  it('honors Stop in the gap after retirement and before reacquisition', async () => {
    const test = setup();
    test.generate.mockImplementationOnce(async () => {
      test.runner.interruptCurrent({ trialId: runningId({ test }) });
      throw new LlamaCppBrowserError({ code: 'aborted' });
    });
    test.publish.mockImplementation(({ snapshot, current }) => {
      if (!current && snapshot.execution?.intervals.some(part => part.kind === 'model-release')) {
        test.runner.stop();
      }
    });
    await test.start();
    expect(test.runner.snapshot()!.status).toBe('cancelled');
    expect(test.runner.snapshot()!.trials[0]?.interruption?.recovery).toBe('stopped');
    expect(test.service.runPerformanceOperation).toHaveBeenCalledOnce();
  });

  it('revalidates the model inventory on recovery instead of loading a replacement', async () => {
    const test = setup({ models: 2 });
    test.generate.mockImplementationOnce(async () => {
      test.runner.interruptCurrent({ trialId: runningId({ test }) });
      throw new LlamaCppBrowserError({ code: 'aborted' });
    });
    test.service.listModelEntries.mockResolvedValueOnce(test.plan.models).mockResolvedValueOnce(test.plan.models.map(model => ({ ...model, importedAt: 999 })));
    await test.start();
    expect(test.runner.snapshot()!.trials[0]?.interruption?.recovery).toBe('failed');
    expect(test.runner.snapshot()!.modelErrors[0]?.error).toContain('inventory changed');
    expect(test.runner.snapshot()!.trials.slice(1, 5).every(trial => trial.status === 'skipped')).toBe(true);
    expect(test.runner.snapshot()!.trials.slice(5).every(trial => trial.status === 'succeeded')).toBe(true);
  });

  it('does not disguise a failed retirement as an ordinary skip and continue loop', async () => {
    const test = setup({ models: 2 });
    test.generate.mockImplementationOnce(async () => {
      test.runner.interruptCurrent({ trialId: runningId({ test }) });
      throw new LlamaCppBrowserError({ code: 'aborted' });
    });
    const original = test.service.runPerformanceOperation.getMockImplementation()!;
    test.service.runPerformanceOperation.mockImplementationOnce(async args => {
      await original(args).catch(() => {});
      throw new LlamaCppBrowserError({ code: 'worker-failed' });
    });
    await test.start();
    expect(test.runner.snapshot()!.trials[0]?.interruption?.recovery).toBe('failed');
    expect(test.runner.snapshot()!.modelErrors[0]?.error).toContain('worker-failed');
    expect(test.service.runPerformanceOperation).toHaveBeenCalledTimes(2);
  });

  it('excludes before/after speed comparisons spanning an interruption-induced restart', async () => {
    const test = setup();
    const normal = test.generate.getMockImplementation()!;
    let count = 0;
    test.generate.mockImplementation(async args => {
      if (++count === 3) {
        test.runner.interruptCurrent({ trialId: runningId({ test }) });
        throw new LlamaCppBrowserError({ code: 'aborted' });
      }
      return normal(args);
    });
    await test.start();
    const result = performanceFindings({ snapshot: test.runner.snapshot()! })[0]!;
    expect(result.reasons).toContain('different-runtime-segment');
    expect(result.afterToBeforeRatio).toBeUndefined();
    expect(result).toMatchObject({ beforeRuntimeSegment: 0, afterRuntimeSegment: 1 });
  });

  it('does not allocate a new scope when only transitive dependent steps remain', async () => {
    const test = setup();
    test.plan.steps = test.plan.steps.slice(0, 3).map((step, index, all) => ({ ...step, dependsOn: index ? all[index - 1]!.id : undefined, sequence: index ? 'continue' : 'fresh' }));
    test.generate.mockImplementationOnce(async () => {
      test.runner.interruptCurrent({ trialId: runningId({ test }) });
      throw new LlamaCppBrowserError({ code: 'aborted' });
    });
    await test.start();
    expect(test.runner.snapshot()!.trials.map(trial => trial.status)).toEqual(['interrupted', 'skipped', 'skipped']);
    expect(test.runner.snapshot()!.trials.slice(1).every(trial => trial.skipReason === 'dependency-interrupted')).toBe(true);
    expect(test.runner.snapshot()!.trials[0]?.interruption?.recovery).toBe('not-needed');
    expect(test.service.runPerformanceOperation).toHaveBeenCalledOnce();
  });

  it('keeps a maximum-size repeatedly interrupted plan within the export bounds', async () => {
    const test = setup({ models: 16, repeats: 5, diagnostics: 'placement', mode: 'both' });
    test.generate.mockImplementation(async () => {
      expect(test.runner.interruptCurrent({ trialId: runningId({ test }) })).toBe(true);
      throw new LlamaCppBrowserError({ code: 'aborted' });
    });
    await test.start();
    const result = snapshotSchema.parse(test.runner.snapshot());
    expect(result.trials).toHaveLength(704);
    expect(new Set(result.trials.map(trial => trial.stepId)).size).toBe(704);
    expect(result.trials.every(trial => trial.status === 'interrupted' || trial.skipReason === 'dependency-interrupted')).toBe(true);
    expect(result.execution!.intervals.length).toBeGreaterThan(2048);
    expect(result.execution!.intervals.length).toBeLessThan(8192);
  });
});

it('runs large plans beyond the old model/step limits and bounds only orchestration evidence', async () => {
  const test = setup({ models: 160, repeats: 5, mode: 'both', diagnostics: 'placement' });
  using _cleanup = {
    [Symbol.dispose]() {
      test.runner.stop();
    },
  };
  expect(test.plan.steps.length).toBeGreaterThan(1024);
  await test.start();
  const result = snapshotSchema.parse(test.runner.snapshot());
  expect(result.status).toBe('completed');
  expect(result.plan.models).toHaveLength(160);
  expect(result.trials).toHaveLength(test.plan.steps.length);
  expect(result.trials.every(trial => trial.status === 'succeeded')).toBe(true);
  expect(result.execution?.intervals).toHaveLength(maximumExecutionIntervals);
  expect(result.execution?.droppedIntervals).toBeGreaterThan(0);
  expect(test.service.runPerformanceOperation).toHaveBeenCalledTimes(320);
}, 30000);

it('offers a mode only after releasing all memory policy and optimization scopes for that model', async () => {
  const test = setup({ models: 2, mode: 'both', qwen4Comparison: 'ab', memoryPolicyVariants: ['balanced', 'speed-priority'] });
  const tracker = createScopedExportTracker({ plan: test.plan });
  const counts: number[] = [];
  test.scopeFinished.mockImplementation(({ scope }) => {
    expect(test.order.at(-1)).toBe('release');
    tracker.record({ scope });
    counts.push(tracker.progress({ ended: false }).count);
  });
  test.generate.mockRejectedValue(new LlamaCppBrowserError({ code: 'runtime-error' }))
    .mockRejectedValueOnce(new Error('cancelled'));
  await test.start();
  // The first eight scopes only finish the balanced memory policy. The
  // speed-priority policy completes a mode only after both optimization arms.
  expect(counts).toEqual([0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 3, 3, 4, 4, 6]);
  expect(tracker.progress({ ended: true }).latest).toMatchObject({ modelIndex: 1, kind: 'model', status: 'complete' });
  expect(test.runner.snapshot()?.trials.map(trial => trial.status)).toContain('skipped');
});

it('excludes only timed attempts overlapping a ZIP stream', async () => {
  const test = setup();
  const generate = test.generate.getMockImplementation()!;
  test.generate.mockImplementationOnce(async args => {
    test.runner.beginArchiveExport();
    return generate(args);
  }).mockImplementationOnce(async args => {
    test.runner.endArchiveExport();
    return generate(args);
  });
  await test.start();
  const measured = test.runner.snapshot()!;
  expect(measured.trials.map(trial => trial.exclusion.includes('archive-export-overlap')))
    .toEqual([true, true, false, false, false]);
  expect(summarizePerformance({ snapshot: measured }).every(group => group.scenario !== 'initial')).toBe(true);
});

it('retains the requested memory policy in cancellation records for unstarted scopes', async () => {
  const test = setup({ memoryPolicyVariants: ['balanced', 'speed-priority'] });
  test.generate.mockImplementationOnce(async ({ signal }) => {
    test.runner.stop();
    signal.throwIfAborted();
    throw new Error('Expected the runner to stop');
  });
  await test.start();
  const snapshot = snapshotSchema.parse(test.runner.snapshot());
  expect(snapshot.status).toBe('cancelled');
  expect(snapshot.trials.map(trial => trial.options.memoryPolicy))
    .toEqual(test.plan.steps.map(step => step.memoryPolicyVariant));
  const speedSteps = new Set(test.plan.steps.filter(step => step.memoryPolicyVariant === 'speed-priority').map(step => step.id));
  expect(snapshot.trials.filter(trial => speedSteps.has(trial.stepId))).toMatchObject(
    [...speedSteps].map(() => ({ status: 'skipped', error: 'cancelled', options: { memoryPolicy: 'speed-priority' } })),
  );
});

it('stops before the next model when the measured Shared runtime has no release acknowledgement', async () => {
  const test = setup({ models: 2 });
  test.service.runPerformanceOperation.mockRejectedValueOnce(new MeasurementWorkerReleaseError({ cause: new Error('Worker stopped responding') }));
  await test.start();
  const snapshot = snapshotSchema.parse(test.runner.snapshot());
  expect(snapshot.status).toBe('cancelled');
  expect(test.service.runPerformanceOperation).toHaveBeenCalledOnce();
  expect(snapshot.modelErrors).toMatchObject([{ modelIndex: 0, error: 'Could not confirm release of the diagnostics SharedWorker runtime' }]);
  expect(snapshot.trials.every(trial => trial.status === 'skipped' && trial.error === 'cancelled')).toBe(true);
});
