import { combinedProtocol, visionFixture, visionPrompt, visionProtocol } from './vision-plan';
import { defaultLlamaCppSampling, gpuProfilingProfile, type RuntimeOptions } from '@/features/llama-cpp-browser/types';
import { measurementLanes, performanceProtocol, planSchema, qwen4OptimizationArms, type MeasurementLane, type MeasurementMode, type PerformancePlan, type PerformanceStep } from './types';
import { toolCallPrompt, toolCallTokenLimit, toolChatSampling, toolContinuationTokenLimit, toolResult } from './tool-continuation';
import { swaCacheProtocol, swaCacheSteps } from './swa-cache';
import { libraryPrompt, longContextFixture, longContextPrompt, shortPrompt } from './text-prompts';
import { promptLookupTrial } from './prompt-lookup';
import { promptLookupCandidateLimits, promptLookupModes } from '@/features/llama-cpp-browser/prompt-lookup-mode';
import { prefillMicrobatchSteps } from './prefill-microbatch-probe';
import { resolveQwen4Selection } from './optimization-variants';
import { currentQwen4NameMatching, isQwen4DiagnosticModel, longChatSamplingWorkload, productionProfileProbeSteps } from './production-profile-probe';

const longPrompt = libraryPrompt({ weeks: 12 });
const followUp = 'Choose the most important limitation from your previous explanation and describe a concrete way to reduce its impact. Answer in English.';

function orderedLaneSteps({ steps, settings }: { steps: PerformanceStep[], settings: PerformancePlan['settings'] }): PerformanceStep[] {
  // Allocate the established step IDs before reordering. Stable sorting keeps
  // every dependency and the production workload within its original lane.
  return settings.gpuProfileFirst
    ? steps.toSorted((left, right) => left.modelIndex - right.modelIndex || Number(right.lane === 'gpu-profile') - Number(left.lane === 'gpu-profile'))
    : steps;
}

export function createPerformancePlan({ id, createdAt, models, settings, options, notes }: { id: PerformancePlan['id'], createdAt: PerformancePlan['createdAt'], models: PerformancePlan['models'], settings: PerformancePlan['settings'], options: PerformancePlan['options'], notes: PerformancePlan['notes'] }): PerformancePlan {
  return withMemoryPolicyVariants({ input: { id, createdAt, models, settings, options, notes }, create: ({ input }) => createTextPlan({ input, protocol: performanceProtocol }) });
}

export const createCombinedPerformancePlan: typeof createPerformancePlan = ({ id, createdAt, models, settings, options, notes }) =>
  withMemoryPolicyVariants({ input: { id, createdAt, models, settings, options, notes }, create: ({ input }) => createTextPlan({ input, protocol: combinedProtocol }) });

function withMemoryPolicyVariants({ input, create }: { input: Parameters<typeof createPerformancePlan>[0], create: ({ input }: { input: Parameters<typeof createPerformancePlan>[0] }) => PerformancePlan }): PerformancePlan {
  const { memoryPolicyVariants, gpuProfileFirst: _gpuProfileFirst, ...requested } = input.settings;
  const settings = { ...requested, qwen4NameMatching: currentQwen4NameMatching };
  const orderedSettings = settings.mode === 'both' && !settings.q2Placement && !settings.swaCache ? { ...settings, gpuProfileFirst: true as const } : settings;
  const resolved = settings.qwen4Selection && resolveQwen4Selection({ selection: settings.qwen4Selection, models: input.models, matching: settings.qwen4NameMatching });
  const base = create({
    input: {
      ...input,
      settings: resolved ? { ...orderedSettings, qwen4Comparison: resolved.order } : orderedSettings,
      options: resolved ? { ...input.options, architectureOptimizations: { ...input.options.architectureOptimizations, qwen4: resolved.preference } } : input.options,
    },
  });
  if (memoryPolicyVariants === undefined) {
    return base;
  }

  // Every policy gets the same inputs and a separate load scope. Prefix both
  // ends of dependency links so no continuation can reuse another scope.
  const steps = memoryPolicyVariants.flatMap(memoryPolicyVariant => {
    const prefix = `memory-${memoryPolicyVariant}-`;
    return base.steps.map(step => ({
      ...step,
      memoryPolicyVariant,
      id: `${prefix}${step.id}`,
      dependsOn: step.dependsOn === undefined ? undefined : `${prefix}${step.dependsOn}`,
    }));
  });
  return planSchema.parse({ ...base, settings: { ...base.settings, memoryPolicyVariants }, steps });
}

function createTextPlan({ input, protocol }: {
  input: Parameters<typeof createPerformancePlan>[0], protocol: typeof performanceProtocol | typeof combinedProtocol,
}): PerformancePlan {
  const { id, createdAt, models, settings: requestedSettings, options, notes } = input;
  const { longContext: requestedLongContext, prefillMicrobatchProbe: requestedPrefillMicrobatchProbe, gpuProductionProbe: requestedProductionProbe,
    qwen4DecodeProbe: requestedDecodeProbe, standardLongChatProbe: _standardLongChatProbe, ...baseSettings } = requestedSettings;
  const longContext = baseSettings.q2Placement === undefined && baseSettings.swaCache === undefined ? requestedLongContext : undefined;
  const prefillMicrobatchProbe = longContext === '16k' && baseSettings.qwen4Comparison === undefined && requestedPrefillMicrobatchProbe === true;
  const gpuProductionProbe = requestedProductionProbe === true && baseSettings.chatSamplingProbe === true
    && baseSettings.swaCache === undefined && baseSettings.q2Placement === undefined && baseSettings.qwen4Comparison === undefined
    && (baseSettings.mode === 'both' || baseSettings.mode === 'gpu-profile');
  const qwen4DecodeProbe = requestedDecodeProbe === true && gpuProductionProbe && baseSettings.maxTokens >= 4
    && options.architectureOptimizations?.qwen4 !== 'disabled';
  const standardLongChatProbe = longContext === '16k' && baseSettings.chatSamplingProbe === true
    && baseSettings.qwen4Comparison === undefined && performanceLanes({ mode: baseSettings.mode }).includes('standard')
    && models.some(model => isQwen4DiagnosticModel({ model, matching: baseSettings.qwen4NameMatching }));
  const settings = {
    ...baseSettings,
    ...(longContext === undefined ? {} : { longContext }),
    ...(prefillMicrobatchProbe ? { prefillMicrobatchProbe: true as const } : {}),
    ...(gpuProductionProbe ? { gpuProductionProbe: true as const } : {}),
    ...(qwen4DecodeProbe ? { qwen4DecodeProbe: true as const } : {}),
    ...(standardLongChatProbe ? { standardLongChatProbe: true as const } : {}),
  };
  const measuredLongPrompt = longContext === undefined ? longPrompt : longContextPrompt();
  const combined = protocol === combinedProtocol;
  if (new Set(models.map(model => model.modelId)).size !== models.length) {
    throw new Error('Duplicate modelId');
  }
  if (settings.swaCache !== undefined) {
    if (combined) {
      throw new Error('SWA cache comparison requires a text-only plan');
    }
    return planSchema.parse({
      version: 1,
      protocol: swaCacheProtocol,
      id,
      createdAt,
      models,
      notes,
      settings: { ...settings, mode: 'standard', diagnostics: 'none' },
      options: { ...options, profile: 'webgpu-wasm64-jspi' },
      steps: swaCacheSteps({ modelCount: models.length, repeats: settings.repeats, maxTokens: settings.maxTokens }),
    });
  }
  const steps: PerformanceStep[] = [];
  const q2Placement = settings.q2Placement !== undefined;
  if (combined && q2Placement) {
    throw new Error('Q2 placement comparison requires a text-only plan');
  }
  const diagnostics = q2Placement ? 'placement' : settings.diagnostics;
  const lanes = performanceLanes({ mode: settings.mode, q2Placement: settings.q2Placement });
  let baselineIndex = 0;
  for (const { modelIndex, lane, qwen4Optimization } of models.flatMap((model, modelIndex) =>
    lanes.flatMap(lane => qwen4OptimizationArms({ settings, model }).map(qwen4Optimization => ({ modelIndex, lane, qwen4Optimization }))))) {
    const qwen4 = isQwen4DiagnosticModel({ model: models[modelIndex]!, matching: settings.qwen4NameMatching });
    const scope = { modelIndex, lane, ...(qwen4Optimization === undefined ? {} : { qwen4Optimization }) };
    const add = ({ scenario, position, repetition, dependsOn, prompt, maxTokens }: { scenario: PerformanceStep['scenario'], position: PerformanceStep['position'], repetition: PerformanceStep['repetition'], dependsOn?: PerformanceStep['dependsOn'], prompt: PerformanceStep['prompt'], maxTokens: PerformanceStep['maxTokens'] }): string => {
      const id = `m${modelIndex}-${baselineIndex++}`;
      // Use the same draw sequence across arms and before/after runs. Vary it
      // between repetitions so the benchmark does not measure one answer only.
      const sampling = qwen4Optimization === undefined || scenario === 'placement' ? undefined : { ...defaultLlamaCppSampling, seed: 8 + repetition };
      steps.push({
        id,
        ...scope,
        scenario,
        position,
        role: 'measurement',
        repetition,
        dependsOn,
        prompt,
        maxTokens,
        sequence: dependsOn === undefined ? 'fresh' : 'continue',
        ...(sampling === undefined ? {} : { sampling }),
        ...(scenario === 'long' && longContext !== undefined ? { promptFixture: longContextFixture.id } : {}),
        ...(prefillMicrobatchProbe && scenario === 'long' && repetition === 1
          ? { prefillMicrobatch: { stage: 'long-reference' as const, width: 128 as const } } : {}),
      });
      return id;
    };
    // The initial call already warms the short-prompt and single-token graphs.
    // Do not repeat a full decode solely to label it a separate warm-up.
    add({ scenario: 'initial', position: 'initial', repetition: 0, dependsOn: undefined, prompt: shortPrompt, maxTokens: Math.min(8, settings.maxTokens) });
    for (let repetition = 1; repetition <= settings.repeats; repetition++) {
      const parent = add({ scenario: 'short', position: 'before', repetition, dependsOn: undefined, prompt: shortPrompt, maxTokens: settings.maxTokens });
      // Reuse a measurement's real response rather than generate another parent.
      if (!q2Placement) {
        add({ scenario: 'continuation', position: 'workload', repetition, dependsOn: parent, prompt: followUp, maxTokens: Math.min(16, settings.maxTokens) });
      }
      // Only the opt-in fixture also exercises extended single-token decode.
      add({
        scenario: 'long',
        position: 'workload',
        repetition,
        dependsOn: undefined,
        prompt: measuredLongPrompt,
        maxTokens: Math.min(longContext === undefined ? 8 : longContextFixture.maximumOutputTokens, settings.maxTokens),
      });
      // Identical fresh input before/after: expose drift instead of blending it
      // into an apparently more precise median of exchangeable repetitions.
      add({ scenario: 'short', position: 'after', repetition, dependsOn: undefined, prompt: shortPrompt, maxTokens: settings.maxTokens });
    }
    if (prefillMicrobatchProbe) {
      for (const step of prefillMicrobatchSteps({ maxTokens: settings.maxTokens })) {
        steps.push({
          ...step,
          ...scope,
          id: `m${modelIndex}-${lane}-ubatch-${step.prefillMicrobatch.stage}-${step.prefillMicrobatch.width}`,
          position: 'diagnostic',
          role: 'measurement',
          repetition: 0,
          sequence: 'fresh',
        });
      }
    }
    switch (diagnostics) {
    case 'placement':
      add({ scenario: 'placement', position: 'diagnostic', repetition: 0, dependsOn: undefined, prompt: q2Placement ? shortPrompt : longPrompt, maxTokens: 2 });
      break;
    case 'none': case undefined: break;
    default: {
      const exhaustive: never = diagnostics;
      throw new Error(String(exhaustive));
    }
    }
    // Complete the ordinary trials before trying the model's tool template.
    if (!q2Placement) {
      const runtimePrefix = lane === lanes[0] ? `m${modelIndex}` : `m${modelIndex}-${lane}`;
      const idPrefix = qwen4Optimization === undefined ? runtimePrefix : `${runtimePrefix}-qwen4-${qwen4Optimization}`;
      for (const chat of settings.chatSamplingProbe === true ? [false, true] : [false]) {
        const prefix = chat ? `${idPrefix}-chat-sampling` : idPrefix;
        const conditions = { ...scope, ...(chat ? { chatSamplingProbe: true as const, sampling: toolChatSampling } : {}) };
        if (chat) {
          steps.push({
            ...conditions,
            id: `${prefix}-short`,
            scenario: 'short',
            position: 'diagnostic',
            role: 'measurement',
            repetition: 0,
            sequence: 'fresh',
            prompt: shortPrompt,
            maxTokens: settings.maxTokens,
          });
          if (standardLongChatProbe && qwen4 && lane === 'standard') {
            steps.push({ ...scope, id: `${prefix}-long`, ...longChatSamplingWorkload({ maxTokens: settings.maxTokens }) });
          }
        }
        const id = `${prefix}-tool-call`;
        steps.push({
          ...conditions,
          id,
          scenario: 'tool-call',
          position: 'workload',
          role: 'preparation',
          repetition: 0,
          sequence: 'fresh',
          prompt: toolCallPrompt,
          maxTokens: toolCallTokenLimit,
        }, {
          ...conditions,
          id: `${prefix}-tool-continuation`,
          scenario: 'tool-continuation',
          position: 'workload',
          role: 'measurement',
          repetition: 0,
          sequence: 'continue',
          dependsOn: id,
          prompt: toolResult,
          maxTokens: Math.min(toolContinuationTokenLimit, settings.maxTokens),
        });
      }
    }
    if (combined) {
      appendVisionSteps({ steps, ...scope, settings, idPrefix: `m${modelIndex}-image` });
    }
    if (qwen4 && qwen4Optimization === undefined && (lane === 'standard' || lane === 'gpu-profile') && settings.maxTokens >= 8) {
      const trial = promptLookupTrial({ maxTokens: settings.maxTokens, longContext: longContext !== undefined });
      for (const promptLookup of ['baseline', ...promptLookupModes] as const) {
        // The loop leaves the last output unevaluated. The wide comparison
        // needs room for the seed, all seven candidates, and that final output.
        if (promptLookup === 'verify-wide' && trial.maxTokens < promptLookupCandidateLimits[promptLookup] + 2) {
          continue;
        }
        steps.push({
          ...trial,
          id: `m${modelIndex}-${lane}-prompt-lookup-${promptLookup}`,
          modelIndex,
          lane,
          position: 'diagnostic',
          role: 'measurement',
          repetition: 0,
          sequence: 'fresh',
          promptLookup,
        });
      }
    }
    if (gpuProductionProbe && qwen4 && lane === 'gpu-profile') {
      steps.push(...productionProfileProbeSteps({ modelIndex, maxTokens: settings.maxTokens, longContext: longContext !== undefined, compareDecode: qwen4DecodeProbe }));
    }
  }
  const plan = planSchema.parse({
    version: 1,
    protocol,
    ...(combined ? { visionFixture } : {}),
    id,
    createdAt,
    models,
    settings: q2Placement ? { ...settings, mode: 'standard', diagnostics } : { ...settings, diagnostics },
    options: q2Placement || settings.qwen4Comparison !== undefined || settings.mode === 'both' || settings.mode === 'gpu-profile'
      ? { ...options, profile: 'webgpu-wasm64-jspi' } : options,
    notes,
    steps: orderedLaneSteps({ steps, settings }),
  });
  return plan;
}

/** The first image request loads the projector for subsequent fresh requests. */
function appendVisionSteps({ steps, modelIndex, lane, settings, idPrefix, qwen4Optimization }: {
  steps: PerformanceStep[], modelIndex: number, lane: MeasurementLane, settings: PerformancePlan['settings'], idPrefix: string, qwen4Optimization?: PerformanceStep['qwen4Optimization'],
}): void {
  for (let repetition = 0; repetition <= settings.repeats; repetition++) {
    steps.push({
      id: `${idPrefix}-${steps.length}`,
      modelIndex,
      lane,
      ...(qwen4Optimization === undefined ? {} : { qwen4Optimization }),
      scenario: repetition === 0 ? 'initial' : 'short',
      position: repetition === 0 ? 'initial' : 'workload',
      role: 'measurement',
      repetition,
      sequence: 'fresh',
      prompt: visionPrompt,
      maxTokens: Math.min(32, settings.maxTokens),
      vision: { fixtureId: visionFixture.id, residency: repetition === 0 ? 'cold' : 'warm' },
    });
  }
}

export function createVisionPerformancePlan({ id, createdAt, models, settings, options, notes }: { id: PerformancePlan['id'], createdAt: PerformancePlan['createdAt'], models: PerformancePlan['models'], settings: PerformancePlan['settings'], options: PerformancePlan['options'], notes: PerformancePlan['notes'] }): PerformancePlan {
  return withMemoryPolicyVariants({ input: { id, createdAt, models, settings, options, notes }, create: ({ input }) => createVisionPlan(input) });
}

const createVisionPlan: typeof createPerformancePlan = ({ id, createdAt, models, settings, options, notes }) => {
  const { longContext: _longContext, prefillMicrobatchProbe: _prefillMicrobatchProbe, gpuProductionProbe: _gpuProductionProbe,
    qwen4DecodeProbe: _qwen4DecodeProbe, standardLongChatProbe: _standardLongChatProbe, ...imageSettings } = settings;
  const steps: PerformanceStep[] = [];
  const lanes = performanceLanes({ mode: settings.mode });
  for (const { modelIndex, lane, qwen4Optimization } of models.flatMap((model, modelIndex) =>
    lanes.flatMap(lane => qwen4OptimizationArms({ settings, model }).map(qwen4Optimization => ({ modelIndex, lane, qwen4Optimization }))))) {
    appendVisionSteps({ steps, modelIndex, lane, settings, idPrefix: `m${modelIndex}`, qwen4Optimization });
  }
  if (new Set(models.map(model => model.modelId)).size !== models.length) {
    throw new Error('Duplicate modelId');
  }
  return planSchema.parse({
    version: 1,
    protocol: visionProtocol,
    visionFixture,
    id,
    createdAt,
    models,
    settings: { ...imageSettings, diagnostics: 'none' },
    options: settings.qwen4Comparison !== undefined || settings.mode === 'both' || settings.mode === 'gpu-profile'
      ? { ...options, profile: 'webgpu-wasm64-jspi' } : options,
    notes,
    steps: orderedLaneSteps({ steps, settings: imageSettings }),
  });
};

export function performanceLanes({ mode, q2Placement, swaCache }: { mode: MeasurementMode | undefined, q2Placement?: 'ab' | undefined, swaCache?: 'ab' | undefined }): MeasurementLane[] {
  return measurementLanes({ mode, q2Placement, swaCache });
}

export function q2PlacementForLane({ lane }: { lane: MeasurementLane | undefined }): 'baseline' | 'gpu' | undefined {
  switch (lane) {
  case 'q2-baseline': return 'baseline';
  case 'q2-gpu': return 'gpu';
  case 'standard': case 'gpu-profile': case 'swa-full': case 'swa-compact': case undefined: return undefined;
  default: {
    const exhaustive: never = lane;
    throw new Error(String(exhaustive));
  }
  }
}

export function optionsForLane({ plan, lane, qwen4Optimization, memoryPolicyVariant }: { plan: PerformancePlan, lane: MeasurementLane, qwen4Optimization?: PerformanceStep['qwen4Optimization'], memoryPolicyVariant?: PerformanceStep['memoryPolicyVariant'] }): RuntimeOptions {
  const options = {
    ...plan.options,
    ...(qwen4Optimization === undefined ? {} : { architectureOptimizations: { ...plan.options.architectureOptimizations, qwen4: qwen4Optimization } }),
    ...(memoryPolicyVariant === undefined || memoryPolicyVariant === 'global' ? {} : { memoryPolicy: memoryPolicyVariant }),
  };
  switch (lane) {
  case 'gpu-profile': return { ...options, profile: gpuProfilingProfile };
  case 'standard': case 'q2-baseline': case 'q2-gpu': case 'swa-full': case 'swa-compact': return { ...options };
  default: {
    const exhaustive: never = lane;
    throw new Error(String(exhaustive));
  }
  }
}

export const TEST_ONLY = {
};
