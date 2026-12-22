// @vitest-environment node
import { describe, expect, it } from 'vitest';
import { performancePlan } from '@/features/llama-cpp-browser/test-utils/performance.test-support';
import { createCombinedPerformancePlan, createPerformancePlan, createVisionPerformancePlan, optionsForLane } from './plan';
import { planSchema } from './types';
import { toolChatSampling } from './tool-continuation';

describe('versioned English performance workload', () => {
  it('uses fixed English inputs for every step, independent of UI locale', () => {
    const plan = performancePlan({ models: 2, repeats: 3 });
    expect(plan.protocol).toBe('targeted-text-en-v4');
    for (const step of plan.steps) {
      expect(step.prompt).toContain('English');
      expect(Array.from(step.prompt).every(character => character.charCodeAt(0) < 128)).toBe(true);
    }
    const first = plan.steps.filter(step => step.modelIndex === 0);
    const second = plan.steps.filter(step => step.modelIndex === 1);
    expect(first.map(step => step.prompt)).toEqual(second.map(step => step.prompt));
    const short = first.find(step => step.scenario === 'short')!;
    const long = first.find(step => step.scenario === 'long')!;
    expect(long.prompt.length).toBeGreaterThan(short.prompt.length * 10);
    expect(first.filter(step => step.scenario === 'short').every(step => step.prompt === short.prompt)).toBe(true);
    expect(first.filter(step => step.scenario === 'long').every(step => step.prompt === long.prompt)).toBe(true);
  });

  it('does not silently label the old Japanese workload as the new English protocol', () => {
    expect(planSchema.safeParse({ ...performancePlan(), protocol: 'standard-text-v1' }).success).toBe(false);
  });
});

it('schedules a fixed chat sampler control and tool round trip in both measured lanes', () => {
  const source = performancePlan({ repeats: 1, mode: 'both' });
  const plan = createCombinedPerformancePlan({ ...source, settings: { ...source.settings, chatSamplingProbe: true, memoryPolicyVariants: ['global', 'speed-priority'] } });
  const probes = plan.steps.filter(step => step.chatSamplingProbe === true);
  const scenarios = ['short', 'tool-call', 'tool-continuation'];
  expect(probes.map(step => [step.memoryPolicyVariant, step.lane, step.scenario])).toEqual(
    ['global', 'speed-priority'].flatMap(policy => ['gpu-profile', 'standard'].flatMap(lane => scenarios.map(scenario => [policy, lane, scenario]))));
  expect(probes.every(step => step.sampling?.temperature === toolChatSampling.temperature
    && step.sampling.topP === toolChatSampling.topP && step.sampling.seed === toolChatSampling.seed)).toBe(true);
  const [short, call, continuation] = probes;
  expect(continuation?.dependsOn).toBe(call?.id);
  expect(short?.prompt).toBe(plan.steps.find(step => step.position === 'before')?.prompt);
  const greedy = plan.steps.find(step => step.scenario === 'tool-call' && !step.chatSamplingProbe);
  expect(call?.prompt).toBe(greedy?.prompt);
  expect(planSchema.safeParse({ ...plan, steps: plan.steps.map(step => step === continuation ? { ...step, dependsOn: greedy?.id } : step) }).success).toBe(false);
});

it('adds a separate production-schedule probe only for Qwen4 in the profiling lane', () => {
  const source = performancePlan({ models: 2, mode: 'both' });
  const qwen = { ...source.models[0]!, modelId: 'host/ggml-org/Qwen4-35B-A3B-GGUF/Q4_K_M' };
  const plan = createCombinedPerformancePlan({
    ...source,
    models: [qwen, source.models[1]!],
    settings: {
      ...source.settings,
      gpuProductionProbe: true,
      chatSamplingProbe: true,
      memoryPolicyVariants: ['speed-priority', 'balanced'],
    },
  });
  const marked = plan.steps.filter(step => step.gpuProfileProduction);
  expect(marked.map(step => [step.modelIndex, step.memoryPolicyVariant, step.lane, step.scenario])).toEqual([
    [0, 'speed-priority', 'gpu-profile', 'short'],
    [0, 'speed-priority', 'gpu-profile', 'tool-call'],
    [0, 'speed-priority', 'gpu-profile', 'tool-continuation'],
    [0, 'balanced', 'gpu-profile', 'short'],
    [0, 'balanced', 'gpu-profile', 'tool-call'],
    [0, 'balanced', 'gpu-profile', 'tool-continuation'],
  ]);
  expect(marked[2]?.dependsOn).toBe(marked[1]?.id);
  expect(planSchema.safeParse({ ...plan, settings: { ...plan.settings, gpuProductionProbe: undefined } }).success).toBe(false);
});

it('compares three fresh short Qwen4 decode routes using identical input and sampling', () => {
  const source = performancePlan({ models: 2, mode: 'both' });
  const models = [{ ...source.models[0]!, modelId: 'host/ggml-org/Qwen4-35B-A3B-GGUF/Q4_K_M' }, source.models[1]!];
  const args = { ...source, models, settings: { ...source.settings, chatSamplingProbe: true as const, gpuProductionProbe: true as const } };
  const baseline = createCombinedPerformancePlan(args);
  const plan = createCombinedPerformancePlan({ ...args, settings: { ...args.settings, qwen4DecodeProbe: true } });
  const arms = plan.steps.filter(step => step.qwen4DecodeMode !== undefined);
  expect(plan.steps.length - baseline.steps.length).toBe(2);
  expect(arms.map(step => step.qwen4DecodeMode)).toEqual(['window-and-pair', 'pair-only', 't1-only']);
  expect(arms[0]?.id).toBe(baseline.steps.find(step => step.gpuProfileProduction && step.scenario === 'short')?.id);
  expect(new Set(arms.map(step => step.prompt)).size).toBe(1);
  for (const arm of arms) {
    expect(arm).toMatchObject({
      lane: 'gpu-profile',
      gpuProfileProduction: true,
      scenario: 'short',
      modelIndex: 0,
      sequence: 'fresh',
      maxTokens: plan.settings.maxTokens,
      sampling: toolChatSampling,
    });
  }
  expect(planSchema.safeParse({ ...plan, steps: plan.steps.filter(step => step !== arms[1]) }).success).toBe(false);
  const missingSampler = plan.steps.map(step => step === arms[1] ? { ...step, chatSamplingProbe: undefined, sampling: undefined } : step);
  expect(planSchema.safeParse({ ...plan, steps: missingSampler }).success).toBe(false);
  const disabled = createCombinedPerformancePlan({
    ...args,
    options: { ...args.options, architectureOptimizations: { qwen4: 'disabled' } },
    settings: { ...args.settings, qwen4DecodeProbe: true },
  });
  expect(disabled.settings.qwen4DecodeProbe).toBeUndefined();
  expect(disabled.steps).toEqual(baseline.steps);
});

it.each([createPerformancePlan, createCombinedPerformancePlan, createVisionPerformancePlan])('runs profiles first for both lanes without changing established IDs', createPlan => {
  const plan = createPlan(performancePlan({ models: 2, mode: 'both' }));
  expect(plan.settings.gpuProfileFirst).toBe(true);
  expect([...new Set(plan.steps.map(step => `${step.modelIndex}/${step.lane}`))]).toEqual([
    '0/gpu-profile', '0/standard', '1/gpu-profile', '1/standard',
  ]);
  const legacySteps = plan.steps.toSorted((left, right) => left.modelIndex - right.modelIndex || Number(left.lane === 'gpu-profile') - Number(right.lane === 'gpu-profile'));
  const legacy = { ...plan, settings: { ...plan.settings, gpuProfileFirst: undefined }, steps: legacySteps };
  expect(planSchema.safeParse(legacy).success).toBe(true);
  expect(legacySteps[0]?.id).toBe('m0-0');
  expect(planSchema.safeParse(createPlan(legacy)).data?.steps.map(step => step.id)).toEqual(plan.steps.map(step => step.id));
});

it('matches the 16K Qwen4 chat workload across standard and production-schedule profiling', () => {
  const source = performancePlan({ models: 2, mode: 'both' });
  const models = [{ ...source.models[0]!, modelId: 'hf.co/ISTA-DASLab/Qwen4-35B-A3B-GSQ-RCO-GGUF:IQ3_S' }, source.models[1]!];
  const plan = createCombinedPerformancePlan({
    ...source,
    models,
    settings: { ...source.settings, maxTokens: 128, longContext: '16k', chatSamplingProbe: true, gpuProductionProbe: true, memoryPolicyVariants: ['balanced', 'speed-priority'] },
  });
  expect(plan.settings.standardLongChatProbe).toBe(true);
  const candidates = plan.steps.filter(step => step.scenario === 'long' && step.chatSamplingProbe);
  expect(candidates.map(step => [step.modelIndex, step.memoryPolicyVariant, step.lane, step.gpuProfileProduction ?? false])).toEqual([
    [0, 'balanced', 'gpu-profile', true], [0, 'balanced', 'standard', false],
    [0, 'speed-priority', 'gpu-profile', true], [0, 'speed-priority', 'standard', false],
  ]);
  expect(candidates.every(step => step.prompt === candidates[0]?.prompt && step.sequence === 'fresh')).toBe(true);
  for (const step of candidates) {
    expect(step).toMatchObject({ promptFixture: 'public-library-16k-en-v1', maxTokens: 64, sampling: toolChatSampling });
  }
  const standard = plan.steps.filter(step => step.scenario === 'long' && step.chatSamplingProbe && step.lane === 'standard');
  const legacySteps = plan.steps.filter(step => !standard.includes(step));
  expect(planSchema.safeParse({ ...plan, steps: legacySteps }).success).toBe(false);
  expect(planSchema.safeParse({ ...plan, steps: legacySteps, settings: { ...plan.settings, standardLongChatProbe: undefined } }).success).toBe(true);
  expect(planSchema.safeParse({ ...plan, steps: plan.steps.map(step => standard.includes(step) ? { ...step, prompt: 'Different input' } : step) }).success).toBe(false);
});

it('keeps each native microbatch comparison in its own model, lane and memory policy', () => {
  const source = performancePlan({ models: 2, mode: 'both' });
  const plan = createCombinedPerformancePlan({
    ...source,
    settings: {
      ...source.settings,
      longContext: '16k',
      prefillMicrobatchProbe: true,
      memoryPolicyVariants: ['balanced', 'speed-priority'],
    },
  });
  const marked = plan.steps.filter(step => step.prefillMicrobatch !== undefined);
  expect(marked).toHaveLength(2 * 2 * 2 * 6);
  const first = marked.slice(0, 6);
  expect(first.map(step => [step.prefillMicrobatch?.stage, step.prefillMicrobatch?.width])).toEqual([
    ['long-reference', 128], ['screen', 128], ['screen', 64], ['screen', 256], ['long-candidate', 64], ['long-candidate', 256],
  ]);
  expect(first.every(step => step.sequence === 'fresh' && step.vision === undefined)).toBe(true);
  expect(first[4]?.prompt).toBe(first[0]?.prompt);
  expect(first[4]?.maxTokens).toBe(first[0]?.maxTokens);
  expect(planSchema.safeParse({ ...plan, steps: plan.steps.map(step => step === first[2] ? { ...step, prompt: 'Different input' } : step) }).success).toBe(false);
});

it('keeps the bounded baseline and adds a tool round trip once per model', () => {
  const source = performancePlan();
  const plan = createPerformancePlan({ ...source, settings: { ...source.settings, repeats: 1, maxTokens: 64, diagnostics: 'placement' } });
  expect(plan.steps.slice(0, 6).map(step => [step.scenario, step.position, step.maxTokens])).toEqual([
    ['initial', 'initial', 8], ['short', 'before', 64], ['continuation', 'workload', 16],
    ['long', 'workload', 8], ['short', 'after', 64], ['placement', 'diagnostic', 2],
  ]);
  expect(plan.steps.slice(0, 6).reduce((sum, step) => sum + step.maxTokens, 0)).toBe(162);
  expect(plan.steps[2]!.dependsOn).toBe(plan.steps[1]!.id);
  expect(plan.steps[4]!.prompt).toBe(plan.steps[1]!.prompt);
  expect(plan.steps[4]!.sequence).toBe('fresh');
  expect(plan.protocol).toBe('targeted-text-en-v5');
  expect(plan.steps.slice(6)).toMatchObject([
    { scenario: 'tool-call', sequence: 'fresh', role: 'preparation', maxTokens: 512 },
    { scenario: 'tool-continuation', sequence: 'continue', role: 'measurement', dependsOn: plan.steps[6]!.id, maxTokens: 32 },
  ]);
});

it('compares both prompt lookup widths with one fresh Qwen4 text baseline in each lane', () => {
  const source = performancePlan({ models: 2, repeats: 1, mode: 'both' });
  const selected = { ...source.models[0]!, modelId: 'host/ggml-org/Qwen4-35B-A3B-GGUF/Q4_K_M' };
  const plan = createCombinedPerformancePlan({ ...source, models: [selected, source.models[1]!] });
  const lookup = plan.steps.filter(step => step.promptLookup !== undefined);
  expect(lookup.map(step => [step.modelIndex, step.lane, step.promptLookup])).toEqual([
    [0, 'gpu-profile', 'baseline'], [0, 'gpu-profile', 'verify'], [0, 'gpu-profile', 'verify-wide'],
    [0, 'standard', 'baseline'], [0, 'standard', 'verify'], [0, 'standard', 'verify-wide'],
  ]);
  expect(new Set(lookup.map(step => step.prompt)).size).toBe(1);
  expect(lookup.every(step => step.sequence === 'fresh' && step.vision === undefined)).toBe(true);
  expect(planSchema.safeParse({ ...plan, steps: plan.steps.filter(step => step !== lookup[1]) }).success).toBe(false);
  expect(planSchema.safeParse({ ...plan, steps: plan.steps.filter(step => step.promptLookup !== 'verify-wide') }).success).toBe(true);
  const short = createCombinedPerformancePlan({ ...source, models: plan.models, settings: { ...source.settings, maxTokens: 8 } });
  expect(short.steps.filter(step => step.promptLookup !== undefined).map(step => step.promptLookup))
    .toEqual(['baseline', 'verify', 'baseline', 'verify']);
});

it('exercises both prompt lookup widths using the same long input when 16K is selected', () => {
  const source = performancePlan({ repeats: 1, mode: 'both' });
  const models = [{ ...source.models[0]!, modelId: 'host/ggml-org/Qwen4-35B-A3B-GGUF/Q4_K_M' }];
  const short = createPerformancePlan({ ...source, models, settings: { ...source.settings, maxTokens: 128 } });
  const long = createPerformancePlan({ ...source, models, settings: { ...short.settings, longContext: '16k' } });
  const shortLookup = short.steps.filter(step => step.promptLookup !== undefined);
  const longLookup = long.steps.filter(step => step.promptLookup !== undefined);
  expect(longLookup).toHaveLength(shortLookup.length);
  expect(longLookup).toHaveLength(6);
  for (const [index, step] of longLookup.entries()) {
    expect(step).toMatchObject({ scenario: 'long', maxTokens: 64, promptFixture: 'public-library-16k-en-v1' });
    expect(step.prompt).toContain('Week 176:');
    expect(step.prompt.endsWith(shortLookup[index]!.prompt)).toBe(true);
  }
  const previousArchive = long.steps.map(step => shortLookup.find(shortStep => shortStep.id === step.id) ?? step);
  expect(planSchema.safeParse({ ...long, steps: previousArchive }).success).toBe(true);
  const mixed = long.steps.map(step => step.id === longLookup[1]!.id ? shortLookup[1]! : step);
  expect(planSchema.safeParse({ ...long, steps: mixed }).success).toBe(false);
});

it('replaces only the regular long text trial and keeps the paired lanes, placement and images', () => {
  const source = performancePlan({ models: 2, repeats: 2, mode: 'both', diagnostics: 'placement' });
  const base = createCombinedPerformancePlan({ ...source, settings: { ...source.settings, maxTokens: 128 } });
  const settings = { ...base.settings, longContext: '16k' as const };
  const plan = createCombinedPerformancePlan({ ...source, settings });
  expect(plan.settings.longContext).toBe('16k');
  const long = plan.steps.filter(step => step.scenario === 'long');
  expect(long).toHaveLength(8);
  expect(new Set(long.map(step => step.prompt)).size).toBe(1);
  for (const step of long) {
    expect(step).toMatchObject({ promptFixture: 'public-library-16k-en-v1', sequence: 'fresh', maxTokens: 64 });
    expect(step.prompt).toContain('Week 176:');
  }
  expect(plan.steps.filter(step => step.scenario !== 'long')).toEqual(base.steps.filter(step => step.scenario !== 'long'));
  const image = createVisionPerformancePlan({ ...source, settings });
  expect(image.settings.longContext).toBeUndefined();
  expect(image.steps.every(step => step.vision && !step.promptFixture)).toBe(true);
  for (const comparison of [{ q2Placement: 'ab' as const }, { swaCache: 'ab' as const }]) {
    const plan = createPerformancePlan({ ...source, settings: { ...settings, ...comparison } });
    expect(plan.settings.longContext).toBeUndefined();
    expect(plan.steps.some(step => step.promptFixture)).toBe(false);
  }
});

describe('standard and profiling workload lanes', () => {
  it.each(['standard', 'gpu-profile', 'both'] as const)('builds complete identical workloads for %s', mode => {
    const plan = performancePlan({ models: 2, repeats: 3, diagnostics: 'placement', mode });
    expect(plan.steps).toHaveLength(2 * 14 * (mode === 'both' ? 2 : 1));
    expect(new Set(plan.steps.map(step => step.id)).size).toBe(plan.steps.length);
    expect(plan.options.profile).toBe('webgpu-wasm64-jspi');
    for (const step of plan.steps) {
      if (step.dependsOn) {
        const parent = plan.steps.find(candidate => candidate.id === step.dependsOn)!;
        expect(parent.modelIndex).toBe(step.modelIndex);
        expect(parent.lane).toBe(step.lane);
        expect(plan.steps.indexOf(parent)).toBeLessThan(plan.steps.indexOf(step));
      }
    }
    if (mode === 'both') {
      for (let modelIndex = 0; modelIndex < 2; modelIndex++) {
        const normal = plan.steps.filter(step => step.modelIndex === modelIndex && step.lane === 'standard');
        const diagnostic = plan.steps.filter(step => step.modelIndex === modelIndex && step.lane === 'gpu-profile');
        expect(normal.map(step => [step.scenario, step.position, step.repetition, step.prompt, step.maxTokens, step.sequence])).toEqual(diagnostic.map(step => [step.scenario, step.position, step.repetition, step.prompt, step.maxTokens, step.sequence]));
      }
    }
  });
});

it('requires identical input in both Q2 lanes and a placement observation after the speed trials', () => {
  const source = performancePlan({ models: 2, repeats: 2, mode: 'both' });
  const plan = createPerformancePlan({ ...source, settings: { ...source.settings, q2Placement: 'ab' }, options: { profile: 'cpu-wasm32' } });
  expect(plan.options.profile).toBe('webgpu-wasm64-jspi');
  expect(plan.steps).toHaveLength(32);
  for (const modelIndex of [0, 1]) {
    const steps = plan.steps.filter(step => step.modelIndex === modelIndex);
    expect(steps.map(step => [step.lane, step.scenario])).toEqual(['q2-baseline', 'q2-gpu'].flatMap(lane =>
      ['initial', 'short', 'long', 'short', 'short', 'long', 'short', 'placement'].map(scenario => [lane, scenario])));
  }
  expect(planSchema.safeParse({ ...plan, steps: plan.steps.slice(1) }).success).toBe(false);
  expect(planSchema.safeParse({
    ...plan,
    steps: plan.steps.map((step, index) => index === 8 ? { ...step, prompt: 'different input' } : step),
  }).success).toBe(false);
  expect(planSchema.safeParse({ ...plan, options: { profile: 'cpu-wasm32' } }).success).toBe(false);
});

it.each([createPerformancePlan, createCombinedPerformancePlan, createVisionPerformancePlan])('keeps both Qwen4 arms paired inside each profile', createPlan => {
  const source = performancePlan({ mode: 'both' });
  const plan = createPlan({ ...source, settings: { ...source.settings, qwen4Comparison: 'ba', diagnostics: 'placement' } });
  expect(plan.options.profile).toBe('webgpu-wasm64-jspi');
  expect(plan.steps.filter(step => step.scenario === 'placement')).toHaveLength(createPlan === createVisionPerformancePlan ? 0 : 4);
  for (const lane of ['standard', 'gpu-profile'] as const) {
    const steps = plan.steps.filter(step => step.lane === lane);
    const side = steps.length / 2;
    expect(steps.slice(0, side).map(step => step.qwen4Optimization)).toEqual(Array<string>(side).fill('enabled'));
    expect(steps.slice(side).map(step => step.qwen4Optimization)).toEqual(Array<string>(side).fill('disabled'));
    const workload = steps.map(step => [step.prompt, step.maxTokens, step.scenario, step.position, step.vision, step.sampling]);
    expect(workload.slice(0, side)).toEqual(workload.slice(side));
    expect(optionsForLane({ plan, lane, qwen4Optimization: 'disabled' })).toMatchObject({
      profile: lane === 'standard' ? 'webgpu-wasm64-jspi' : 'webgpu-wasm64-jspi-gpu-profile',
      architectureOptimizations: { qwen4: 'disabled' },
    });
  }
  const modified = { ...plan, steps: plan.steps.map((step, index) => index === 0 ? { ...step, prompt: 'changed input' } : step) };
  expect(planSchema.safeParse(modified).success).toBe(false);
  for (const step of plan.steps) {
    const seeded = step.vision === undefined && step.scenario !== 'placement' && step.scenario !== 'tool-call' && step.scenario !== 'tool-continuation';
    expect(step.sampling).toEqual(seeded ? { temperature: 0.7, topP: 0.95, seed: 8 + step.repetition } : undefined);
  }
  const changedSeed = {
    ...plan,
    steps: plan.steps.map((step, index) =>
      index === 0 && step.sampling ? { ...step, sampling: { ...step.sampling, seed: 1 } } : step),
  };
  expect(planSchema.safeParse(changedSeed).success).toBe(plan.steps[0]?.sampling === undefined);
  const previousArchive = { ...plan, settings: { ...plan.settings, qwen4NameMatching: undefined }, steps: plan.steps.map(({ sampling: _sampling, ...step }) => step) };
  expect(planSchema.safeParse(previousArchive).success).toBe(true);
});

it.each([createPerformancePlan, createCombinedPerformancePlan, createVisionPerformancePlan])('expands optimization settings only on matching models for every memory policy', createPlan => {
  const source = performancePlan({ models: 2, mode: 'both', repeats: 5 });
  const model = { ...source.models[0]!, modelId: 'user/Qwen4-35B' };
  const plan = createPlan({
    ...source,
    models: [model, source.models[1]!],
    settings: {
      ...source.settings,
      workerMode: 'shared',
      memoryPolicyVariants: ['global', 'speed-priority'],
      diagnostics: 'placement',
      qwen4Selection: { global: 'enabled', variants: ['disabled', 'global', 'enabled'] },
    },
  });
  expect(plan.settings.qwen4Comparison).toBe('ab');
  expect(plan.settings.workerMode).toBe('shared');
  for (const policy of plan.settings.memoryPolicyVariants!) {
    for (const lane of ['standard', 'gpu-profile']) {
      const group = plan.steps.filter(step => step.lane === lane && step.memoryPolicyVariant === policy);
      const qwen = group.filter(step => step.modelIndex === 0);
      expect([...new Set(qwen.map(step => step.qwen4Optimization))]).toEqual(['disabled', 'enabled']);
      expect(group.length).toBe(qwen.length * 1.5);
      expect(group.filter(step => step.modelIndex === 1).every(step => !step.qwen4Optimization && !step.sampling)).toBe(true);
    }
  }
  expect(planSchema.safeParse({ ...plan, settings: { ...plan.settings, qwen4Comparison: 'ba' } }).success).toBe(false);
  expect(planSchema.safeParse({ ...plan, steps: plan.steps.filter(step => step.qwen4Optimization !== 'disabled') }).success).toBe(false);
});

it('recognizes separated Qwen4 and qwen4exp names in each inventory field without matching other names', () => {
  const source = performancePlan({ mode: 'standard' });
  const model = source.models[0]!;
  const host = { kind: 'host' as const, directoryId: 'd', directoryName: 'models', repository: 'user/r', primaryRelativePath: 'weights.gguf' };
  const models = [
    { ...model, modelId: 'qwen4exp' },
    { ...model, modelId: 'user/a_QwEn4_35B' },
    { ...model, modelId: 'folder/1', source: { ...host, repository: 'user/Qwen4Exp-GGUF' } },
    { ...model, modelId: 'folder/2', source: { ...host, primaryRelativePath: 'model_QWEN4EXP_Q4.gguf' } },
    ...['otherqwen4', 'Qwen40', 'qwen4extra', 'qwen4exp2', 'Qwen3.8'].map(modelId => ({ ...model, modelId })),
  ];
  const plan = createPerformancePlan({
    ...source,
    models,
    settings: { ...source.settings, qwen4Selection: { global: 'disabled', variants: ['enabled', 'disabled'] } },
  });
  expect(plan.settings.qwen4NameMatching).toBe(2);
  expect(plan.settings.qwen4Comparison).toBe('ba');
  expect(models.map((_, index) => plan.steps.filter(step => step.modelIndex === index && step.scenario === 'initial')
    .map(step => step.qwen4Optimization))).toEqual([
    ['enabled', 'disabled'], ['enabled', 'disabled'], ['enabled', 'disabled'], ['enabled', 'disabled'],
    [undefined], [undefined], [undefined], [undefined], [undefined],
  ]);
  expect(planSchema.safeParse({ ...plan, settings: { ...plan.settings, qwen4NameMatching: undefined } }).success).toBe(false);
  expect(planSchema.safeParse({ ...plan, settings: { ...plan.settings, qwen4NameMatching: 3 } }).success).toBe(false);
});

it('validates unversioned comparison and profiling archives using their original word boundaries', () => {
  const source = performancePlan({ models: 2, mode: 'both' });
  const [first, second] = source.models;
  const models = [{ ...first!, modelId: 'user/Qwen4-35B' }, second!];
  for (const plan of [
    createPerformancePlan({
      ...source,
      models,
      settings: { ...source.settings, qwen4Selection: { global: 'enabled', variants: ['disabled', 'enabled'] } },
    }),
    createCombinedPerformancePlan({
      ...source,
      models,
      settings: { ...source.settings, chatSamplingProbe: true, gpuProductionProbe: true, longContext: '16k' },
    }),
  ]) {
    const { qwen4NameMatching: _version, ...settings } = plan.settings;
    const archived = { ...plan, settings, models: [models[0]!, { ...second!, modelId: 'custom_qwen4exp_Q4' }] };
    expect(planSchema.safeParse(archived).success).toBe(true);
    expect(planSchema.safeParse({ ...archived, settings: plan.settings }).success).toBe(false);
  }
});

it('keeps the ordinary workload and the selected preference when explicit and global agree', () => {
  const source = performancePlan({ diagnostics: 'placement' });
  const models = [{ ...source.models[0]!, modelId: 'user/Qwen4-35B' }];
  for (const variants of [['disabled'], ['global', 'disabled']] as const) {
    const plan = createPerformancePlan({
      ...source,
      models,
      settings: {
        ...source.settings,
        qwen4Selection: { global: variants.length === 1 ? 'enabled' : 'disabled', variants: [...variants] },
      },
    });
    expect(plan.settings.qwen4Comparison).toBeUndefined();
    expect(plan.options.architectureOptimizations?.qwen4).toBe('disabled');
    expect(plan.steps).toEqual(createPerformancePlan({ ...source, models }).steps);
  }
});

it('compares both SWA modes with identical ordered long inputs and lane-local continuations', () => {
  const source = performancePlan({ models: 2, repeats: 2 });
  const plan = createPerformancePlan({ ...source, settings: { ...source.settings, swaCache: 'ab' } });
  expect(plan).toMatchObject({ protocol: 'swa-cache-en-v1', settings: { mode: 'standard', diagnostics: 'none', swaCache: 'ab' }, options: { profile: 'webgpu-wasm64-jspi' } });
  expect(plan.steps).toHaveLength(36);
  for (const modelIndex of [0, 1]) {
    const full = plan.steps.filter(step => step.modelIndex === modelIndex && step.lane === 'swa-full');
    const compact = plan.steps.filter(step => step.modelIndex === modelIndex && step.lane === 'swa-compact');
    expect(full.map(step => step.scenario)).toEqual(['initial', 'short', 'long', 'continuation', 'short', 'short', 'long', 'continuation', 'short']);
    expect(full[2]?.prompt).toContain('Week 32:');
    expect(full[3]?.dependsOn).toBe(full[2]?.id);
    expect(compact[3]?.dependsOn).toBe(compact[2]?.id);
    expect(compact.map(step => [step.scenario, step.prompt, step.maxTokens])).toEqual(full.map(step => [step.scenario, step.prompt, step.maxTokens]));
  }
  const steps = plan.steps.map((step, index) => index === 12 ? { ...step, dependsOn: plan.steps[2]!.id } : step);
  expect(planSchema.safeParse({ ...plan, steps }).success).toBe(false);
  expect(planSchema.safeParse({ ...plan, settings: { ...plan.settings, q2Placement: 'ab' } }).success).toBe(false);
});

it.each(['standard', 'gpu-profile', 'both'] as const)('keeps the tool result adjacent to its real call in each selected %s lane', mode => {
  const plan = performancePlan({ models: 2, repeats: 3, mode, workload: 'tool-continuation' });
  const pairs = plan.steps.filter(step => step.scenario === 'tool-call' || step.scenario === 'tool-continuation');
  const lanes = mode === 'both' ? ['gpu-profile', 'standard'] : [mode];
  expect(pairs.map(step => [step.modelIndex, step.lane, step.scenario])).toEqual([0, 1].flatMap(modelIndex =>
    lanes.flatMap(lane => ['tool-call', 'tool-continuation'].map(scenario => [modelIndex, lane, scenario]))));
  expect(new Set(pairs.map(step => step.id)).size).toBe(pairs.length);
  for (const step of pairs.filter(step => step.scenario === 'tool-continuation')) {
    expect(step.dependsOn).toBe(plan.steps[plan.steps.indexOf(step) - 1]?.id);
  }
  const lastContinuation = pairs.at(-1)!;
  expect(planSchema.safeParse({ ...plan, steps: plan.steps.filter(step => step.id !== lastContinuation.id) }).success).toBe(false);
});

it.each([
  { name: 'text', create: createPerformancePlan },
  { name: 'combined', create: createCombinedPerformancePlan },
])('reads earlier paired $name plans and requires complete ordered profiling tool pairs in new plans', ({ create }) => {
  const plan = create(performancePlan({ models: 2, mode: 'both' }));
  const isProfilingTool = (step: typeof plan.steps[number]) => step.lane === 'gpu-profile' && (step.scenario === 'tool-call' || step.scenario === 'tool-continuation');
  const legacy = plan.steps.filter(step => !isProfilingTool(step))
    .toSorted((left, right) => left.modelIndex - right.modelIndex || Number(left.lane === 'gpu-profile') - Number(right.lane === 'gpu-profile'));
  expect(planSchema.safeParse({ ...plan, settings: { ...plan.settings, gpuProfileFirst: undefined }, steps: legacy }).success).toBe(true);
  expect(planSchema.safeParse({ ...plan, steps: plan.steps.filter(step => !(step.modelIndex === 1 && isProfilingTool(step))) }).success).toBe(false);
  const standardCall = plan.steps.find(step => step.lane === 'standard' && step.scenario === 'tool-call')!;
  const [profileCall, profileContinuation] = plan.steps.filter(isProfilingTool);
  expect(planSchema.safeParse({
    ...plan,
    steps: plan.steps.map(step => step === profileContinuation ? { ...step, dependsOn: standardCall.id } : step),
  }).success).toBe(false);
  expect(planSchema.safeParse({
    ...plan,
    steps: plan.steps.map(step => step === profileCall ? { ...step, id: standardCall.id } : step),
  }).success).toBe(false);
  const firstProfileStep = plan.steps.findIndex(step => step.lane === 'gpu-profile');
  const reordered = plan.steps.filter(step => step !== profileCall && step !== profileContinuation);
  reordered.splice(firstProfileStep, 0, profileCall!, profileContinuation!);
  expect(planSchema.safeParse({ ...plan, steps: reordered }).success).toBe(false);
});

it('combines the normal text and image steps in the same model-lane order', () => {
  const source = performancePlan({ models: 2, repeats: 2, diagnostics: 'placement', mode: 'both' });
  const text = createPerformancePlan(source);
  const image = createVisionPerformancePlan(source);
  const combined = createCombinedPerformancePlan(source);
  expect(combined.protocol).toBe('targeted-text-vision-en-v1');
  expect(combined.visionFixture).toEqual(image.visionFixture);
  expect(combined.steps.filter(step => !step.vision)).toEqual(text.steps);
  expect(combined.steps.filter(step => step.vision).map(({ id: _id, ...step }) => step))
    .toEqual(image.steps.map(({ id: _id, ...step }) => step));
  expect(new Set(combined.steps.map(step => step.id)).size).toBe(combined.steps.length);
  const scopes = combined.models.flatMap((_, index) => ['gpu-profile', 'standard'].map(lane =>
    combined.steps.filter(step => step.modelIndex === index && step.lane === lane)));
  expect(combined.steps).toEqual(scopes.flat());
  for (const scope of scopes) {
    expect(scope.slice(0, -3).every(step => step.vision === undefined)).toBe(true);
    expect(scope.slice(-3).map(step => step.vision?.residency)).toEqual(['cold', 'warm', 'warm']);
  }
});

it('rejects missing, duplicate, reordered or cross-lane combined steps', () => {
  const plan = createCombinedPerformancePlan(performancePlan({ mode: 'both' }));
  const [first, second, ...tail] = plan.steps;
  const continuation = plan.steps.find(step => step.scenario === 'continuation')!;
  const cold = plan.steps.find(step => step.vision?.residency === 'cold')!;
  const warm = plan.steps.find(step => step.vision?.residency === 'warm')!;
  const invalid = [
    [second!, first!, ...tail],
    [first!, { ...second!, id: first!.id }, ...tail],
    plan.steps.filter(step => step !== cold),
    plan.steps.map(step => step === cold ? warm : step === warm ? cold : step),
    plan.steps.map(step => step === cold ? { ...step, lane: 'standard' as const } : step),
    plan.steps.map(step => step === continuation ? { ...step, sequence: 'fresh' as const, dependsOn: undefined } : step),
    plan.steps.map(step => step === continuation ? { ...step, dependsOn: first!.id } : step),
  ];
  for (const steps of invalid) {
    expect(planSchema.safeParse({ ...plan, steps }).success).toBe(false);
  }
  expect(planSchema.safeParse({ ...plan, visionFixture: undefined }).success).toBe(false);
  expect(() => createCombinedPerformancePlan({ ...plan, settings: { ...plan.settings, q2Placement: 'ab' } })).toThrow('text-only plan');
  expect(() => createCombinedPerformancePlan({ ...plan, settings: { ...plan.settings, swaCache: 'ab' } })).toThrow('text-only plan');
});
