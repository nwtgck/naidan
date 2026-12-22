import { visionAdmissionSchema } from './vision-admission-schema';
import { combinedProtocol, visionFixtureSchema, visionPrompt, visionProtocol, visionTrialSchema } from './vision-plan';
import { memoryDiagnosticsSchema, trialResidentMemorySchema } from './memory-schema';
import { q8DiagnosticObservationSchema } from './q8-diagnostic-observation';
import { qwen4ModelOptimizationSchema } from './model-execution-schema';
import { z } from 'zod';
import { diagnosticSchema, type Diagnostic } from '@/features/llama-cpp-browser/debug-log';
import { architectureOptimizationPreferenceSchema, type LocalModel, generateInputSchema, generationResultSchema, gpuProfilingProfile, measurementSamplingSeedSchema, modelSchema, progressSchema, runtimeOptionsSchema, toolCallSchema } from '@/features/llama-cpp-browser/types';
import { toolCallPrompt, toolCallTokenLimit, toolChatSampling, toolContinuationTokenLimit, toolResult } from './tool-continuation';
import { swaCacheLanes, swaCacheProtocol, swaCacheSteps } from './swa-cache';
import { longContextFixture, longContextPrompt, shortPrompt } from './text-prompts';
import { promptLookupTrial } from './prompt-lookup';
import { promptLookupCandidateLimits, promptLookupModes } from '@/features/llama-cpp-browser/prompt-lookup-mode';
import { LLAMA_CPP_BROWSER_MEMORY_POLICIES } from '@/01-models/llama-cpp-browser-memory-policy';
import { prefillMicrobatchProbeSchema, prefillMicrobatchSteps } from './prefill-microbatch-probe';
import { currentQwen4NameMatching, isQwen4DiagnosticModel, longChatSamplingWorkload, productionProfileProbeSteps } from './production-profile-probe';
import { optimizationSelectionSchema, qwen4ComparisonValues, resolveQwen4Selection } from './optimization-variants';
import { qwen4DecodeModeSchema } from './qwen4-decode-mode';

export const maximumExecutionIntervals = 8192;

export const performanceProtocol = 'targeted-text-en-v5' as const;
export const measurementModeSchema = z.enum(['gpu-profile', 'standard', 'both']);
export const measurementWorkerModeSchema = z.enum(['dedicated', 'shared']);
export const longContextModeSchema = z.enum(['16k']);
export const qwen4ComparisonSchema = z.enum(['ab', 'ba']);
export const memoryPolicyVariantSchema = z.enum(['global', ...LLAMA_CPP_BROWSER_MEMORY_POLICIES]);
export type MemoryPolicyVariant = z.infer<typeof memoryPolicyVariantSchema>;
export type Qwen4Preference = z.infer<typeof architectureOptimizationPreferenceSchema>;
export const measurementLaneSchema = z.enum(['standard', 'gpu-profile', 'q2-baseline', 'q2-gpu', ...swaCacheLanes]);
export type MeasurementMode = z.infer<typeof measurementModeSchema>;
export type MeasurementLane = z.infer<typeof measurementLaneSchema>;

export function qwen4OptimizationArms({ settings, model }: { settings: Pick<z.infer<typeof protocolSchema>, 'qwen4Comparison' | 'qwen4Selection' | 'qwen4NameMatching'>, model: LocalModel }): (Qwen4Preference | undefined)[] {
  // Earlier A/B archives scheduled both arms for every model.
  const order = settings.qwen4Selection && !isQwen4DiagnosticModel({ model, matching: settings.qwen4NameMatching }) ? undefined : settings.qwen4Comparison;
  return order === undefined ? [undefined] : qwen4ComparisonValues[order];
}

export function measurementLanes({ mode, q2Placement, swaCache, gpuProfileFirst }: { mode: MeasurementMode | undefined, q2Placement?: 'ab' | undefined, swaCache?: 'ab' | undefined, gpuProfileFirst?: true }): MeasurementLane[] {
  if (swaCache !== undefined) {
    return [...swaCacheLanes];
  }
  if (q2Placement !== undefined) {
    return ['q2-baseline', 'q2-gpu'];
  }
  switch (mode) {
  case 'both': return gpuProfileFirst ? ['gpu-profile', 'standard'] : ['standard', 'gpu-profile'];
  case 'standard': case undefined: return ['standard'];
  case 'gpu-profile': return ['gpu-profile'];
  default: {
    const exhaustive: never = mode;
    throw new Error(String(exhaustive));
  }
  }
}

const idSchema = z.string().regex(/^[A-Za-z0-9_-]+$/).max(128);
const milliseconds = z.number().finite().nonnegative();
export const protocolSchema = z.object({
  // Missing in v3 archives: those always used an ordinary runtime.
  mode: measurementModeSchema.optional(),
  workerMode: measurementWorkerModeSchema.optional(),
  repeats: z.number().int().min(1).max(5),
  maxTokens: z.number().int().min(1).max(512),
  timeoutMs: z.number().int().min(1000).max(3600000),
  diagnostics: z.enum(['none', 'placement']).optional(),
  q2Placement: z.literal('ab').optional(),
  swaCache: z.literal('ab').optional(),
  qwen4Comparison: qwen4ComparisonSchema.optional(),
  qwen4Selection: optimizationSelectionSchema.optional(),
  qwen4NameMatching: z.literal(currentQwen4NameMatching).optional(),
  memoryPolicyVariants: z.array(memoryPolicyVariantSchema).min(1).refine(values => new Set(values).size === values.length).optional(),
  chatSamplingProbe: z.literal(true).optional(),
  standardLongChatProbe: z.literal(true).optional(),
  longContext: longContextModeSchema.optional(),
  prefillMicrobatchProbe: z.literal(true).optional(),
  gpuProductionProbe: z.literal(true).optional(),
  qwen4DecodeProbe: z.literal(true).optional(),
  gpuProfileFirst: z.literal(true).optional(),
}).strict();
const textMessageSchema = z.discriminatedUnion('role', [
  z.object({ role: z.literal('user'), content: z.string() }).strict(),
  z.object({ role: z.literal('assistant'), content: z.string(), reasoning_content: z.string().optional(), tool_calls: z.array(toolCallSchema).optional() }).strict(),
  z.object({ role: z.literal('tool'), content: z.string(), tool_call_id: z.string(), name: z.string() }).strict(),
]);
const pairedSamplingSchema = z.strictObject({
  temperature: generateInputSchema.shape.temperature.positive(),
  topP: generateInputSchema.shape.topP,
  seed: measurementSamplingSeedSchema,
});

export function matchesPlannedSampling({ planned, observed }: {
  planned: z.infer<typeof pairedSamplingSchema> | undefined,
  observed: NonNullable<Diagnostic['performance']>['sampling'],
}): boolean {
  return planned === undefined || (observed?.seed === planned.seed && observed.temperature === planned.temperature
    && observed.topP === planned.topP && observed.presencePenalty === 0 && observed.frequencyPenalty === 0);
}

export const stepSchema = z.object({
  id: idSchema,
  modelIndex: z.number().int().nonnegative(),
  lane: measurementLaneSchema.optional(),
  scenario: z.enum(['initial', 'short', 'long', 'continuation', 'placement', 'tool-call', 'tool-continuation']),
  position: z.enum(['initial', 'before', 'after', 'workload', 'diagnostic']),
  maxTokens: z.number().int().min(1).max(512),
  role: z.enum(['measurement', 'preparation']),
  repetition: z.number().int().nonnegative(),
  sequence: z.enum(['fresh', 'continue']),
  dependsOn: idSchema.optional(),
  prompt: z.string(),
  promptFixture: z.literal(longContextFixture.id).optional(),
  vision: visionTrialSchema.optional(),
  promptLookup: z.enum(['baseline', ...promptLookupModes]).optional(),
  qwen4Optimization: architectureOptimizationPreferenceSchema.optional(),
  memoryPolicyVariant: memoryPolicyVariantSchema.optional(),
  chatSamplingProbe: z.literal(true).optional(),
  prefillMicrobatch: prefillMicrobatchProbeSchema.optional(),
  gpuProfileProduction: z.literal(true).optional(),
  qwen4DecodeMode: qwen4DecodeModeSchema.optional(),
  sampling: pairedSamplingSchema.optional(),
}).strict();
const basePlanSchema = z.object({
  version: z.literal(1),
  protocol: z.enum(['targeted-text-en-v3', 'targeted-text-en-v4', performanceProtocol, visionProtocol, combinedProtocol, swaCacheProtocol]),
  visionFixture: visionFixtureSchema.optional(),
  id: idSchema,
  createdAt: z.string(),
  models: z.array(modelSchema).min(1),
  settings: protocolSchema,
  options: runtimeOptionsSchema,
  notes: z.string().max(10000),
  steps: z.array(stepSchema).min(1),
}).strict();

export const planSchema = basePlanSchema.superRefine((plan, context) => {
  const variants = plan.settings.memoryPolicyVariants;
  if (variants === undefined) {
    if (plan.steps.some(step => step.memoryPolicyVariant !== undefined)) {
      context.addIssue({ code: 'custom', message: 'Unexpected memory policy variant' });
    }
    validatePlan({ plan, steps: plan.steps, context });
    return;
  }
  const count = plan.steps.length / variants.length;
  if (!Number.isInteger(count) || !count || new Set(plan.steps.map(step => step.id)).size !== plan.steps.length) {
    context.addIssue({ code: 'custom', message: 'Expected a complete workload for each memory policy' });
    return;
  }
  const signatures = ({ steps }: { steps: PerformanceStep[] }) => {
    const positions = new Map(steps.map((step, index) => [step.id, index]));
    return steps.map(({ id: _id, dependsOn, memoryPolicyVariant: _variant, ...workload }) =>
      JSON.stringify([workload, dependsOn === undefined ? undefined : positions.get(dependsOn) ?? -1]));
  };
  const first = plan.steps.slice(0, count);
  const reference = signatures({ steps: first });
  for (const [index, variant] of variants.entries()) {
    const steps = plan.steps.slice(index * count, (index + 1) * count);
    if (steps.some(step => step.memoryPolicyVariant !== variant)
      || signatures({ steps }).some((signature, position) => signature !== reference[position])) {
      context.addIssue({ code: 'custom', message: 'Memory policies must run identical workloads in separate scopes' });
      return;
    }
  }
  validatePlan({ plan, steps: first, context });
});

function validatePlan({ plan: input, steps, context }: { plan: z.infer<typeof basePlanSchema>, steps: PerformanceStep[], context: z.RefinementCtx }): void {
  const plan = { ...input, steps };
  const q2Placement = plan.settings.q2Placement !== undefined;
  const combined = plan.protocol === combinedProtocol;
  const visionOnly = plan.protocol === visionProtocol;
  const hasToolRoundTrip = !q2Placement && (plan.protocol === performanceProtocol || combined);
  const swaCache = plan.settings.swaCache !== undefined;
  const qwen4Comparison = plan.settings.qwen4Comparison;
  const selection = plan.settings.qwen4Selection;
  if (selection) {
    const resolved = resolveQwen4Selection({ selection, models: plan.models, matching: plan.settings.qwen4NameMatching });
    if (q2Placement || swaCache || resolved.order !== qwen4Comparison || resolved.preference !== plan.options.architectureOptimizations?.qwen4) {
      context.addIssue({ code: 'custom', message: 'Qwen4 settings must resolve to the recorded preference and execution order' });
    }
  }
  const chatSamplingProbe = plan.settings.chatSamplingProbe === true;
  const standardLongChatProbe = plan.settings.standardLongChatProbe === true;
  if (chatSamplingProbe && (!hasToolRoundTrip || qwen4Comparison !== undefined || swaCache)) {
    context.addIssue({ code: 'custom', message: 'The chat sampling probe requires a regular text workload' });
  }
  if (qwen4Comparison !== undefined && (q2Placement || swaCache || plan.options.profile !== 'webgpu-wasm64-jspi')) {
    context.addIssue({ code: 'custom', message: 'Qwen4 comparison requires Wasm64 WebGPU and its own measurement scopes' });
  }
  if (plan.settings.longContext && (visionOnly || q2Placement || swaCache || !plan.steps.some(step => step.scenario === 'long'))) {
    context.addIssue({ code: 'custom', message: 'Long context requires a regular text workload' });
  }
  for (const step of plan.steps) {
    const longContext = plan.settings.longContext !== undefined && step.scenario === 'long' && !step.vision;
    if ((step.promptFixture !== undefined) !== longContext || (longContext && step.maxTokens > longContextFixture.maximumOutputTokens)) {
      context.addIssue({ code: 'custom', message: 'Invalid long-context fixture or output limit' });
    }
  }
  if (swaCache !== (plan.protocol === swaCacheProtocol) || (swaCache && (q2Placement || plan.settings.mode !== 'standard'
    || plan.settings.diagnostics !== 'none' || plan.options.profile !== 'webgpu-wasm64-jspi'))) {
    context.addIssue({ code: 'custom', message: 'SWA cache comparison requires the ordinary text WebGPU profile and exclusive lanes' });
  }
  if (q2Placement && (plan.protocol !== performanceProtocol || plan.settings.mode !== 'standard' || plan.settings.diagnostics !== 'placement'
    || plan.options.profile !== 'webgpu-wasm64-jspi')) {
    context.addIssue({ code: 'custom', message: 'Q2 placement comparison requires the ordinary text WebGPU profile' });
  }
  if (plan.options.profile === gpuProfilingProfile) {
    context.addIssue({ code: 'custom', message: 'Select the profiling measurement mode, not a diagnostic chat profile' });
  }
  switch (plan.settings.mode) {
  case 'both': case 'gpu-profile':
    switch (plan.options.profile) {
    case 'webgpu-wasm64-jspi': break;
    case 'auto': case 'cpu-wasm32': case 'webgpu-wasm32-jspi': case 'webgpu-wasm32-asyncify': case 'webgpu-wasm64-jspi-gpu-profile':
      context.addIssue({ code: 'custom', message: 'GPU profiling requires the ordinary wasm64/JSPI reference profile' });
      break;
    default: {
      const exhaustive: never = plan.options.profile;
      throw new Error(String(exhaustive));
    }
    }
    break;
  case 'standard': case undefined: break;
  default: {
    const exhaustive: never = plan.settings.mode;
    throw new Error(String(exhaustive));
  }
  }
  if ((visionOnly || combined) !== (plan.visionFixture !== undefined)) {
    context.addIssue({ code: 'custom', message: 'Image protocol requires its fixed fixture metadata' });
  }
  const allowed = measurementLanes({ mode: plan.settings.mode, q2Placement: plan.settings.q2Placement, swaCache: plan.settings.swaCache, gpuProfileFirst: plan.settings.gpuProfileFirst });
  if (plan.settings.gpuProfileFirst && plan.settings.mode !== 'both') {
    context.addIssue({ code: 'custom', message: 'GPU Profile first requires both measurement lanes' });
  }
  if (standardLongChatProbe && (!chatSamplingProbe || plan.settings.longContext !== '16k' || !allowed.includes('standard')
    || !plan.models.some(model => isQwen4DiagnosticModel({ model, matching: plan.settings.qwen4NameMatching })))) {
    context.addIssue({ code: 'custom', message: 'Long chat sampling requires standard 16K Qwen4 workloads' });
  }
  validatePrefillMicrobatchProbe({ plan, allowed, context });
  const productionToolPairs = validateProductionProfileProbe({ plan, allowed, hasToolRoundTrip, context });
  // Earlier paired archives scheduled tool requests only in the standard lane.
  // Once a profiling tool pair is present, require both lanes for every model.
  const pairedToolRoundTrips = hasToolRoundTrip && plan.settings.mode === 'both'
    && plan.steps.some(step => step.lane === 'gpu-profile' && (step.scenario === 'tool-call' || step.scenario === 'tool-continuation'));
  const toolLanes = pairedToolRoundTrips || chatSamplingProbe ? allowed : allowed.slice(0, 1);
  if (swaCache) {
    const expected = swaCacheSteps({ modelCount: plan.models.length, repeats: plan.settings.repeats, maxTokens: plan.settings.maxTokens });
    if (expected.length !== plan.steps.length || expected.some((step, index) => {
      const actual = plan.steps[index];
      const prefix = actual?.memoryPolicyVariant === undefined ? '' : `memory-${actual.memoryPolicyVariant}-`;
      return !actual || actual.id !== `${prefix}${step.id}` || actual.modelIndex !== step.modelIndex || actual.lane !== step.lane
        || actual.scenario !== step.scenario || actual.position !== step.position || actual.repetition !== step.repetition
        || actual.prompt !== step.prompt || actual.maxTokens !== step.maxTokens || actual.dependsOn !== (step.dependsOn === undefined ? undefined : `${prefix}${step.dependsOn}`)
        || actual.role !== step.role || actual.sequence !== step.sequence;
    })) {
      context.addIssue({ code: 'custom', message: 'SWA cache comparison requires the same ordered text workloads for both cache modes' });
    }
  }
  if (q2Placement) {
    const expected = [
      { scenario: 'initial', position: 'initial', repetition: 0, maxTokens: Math.min(8, plan.settings.maxTokens) },
      ...Array.from({ length: plan.settings.repeats }, (_, index) => [
        { scenario: 'short', position: 'before', repetition: index + 1, maxTokens: plan.settings.maxTokens },
        { scenario: 'long', position: 'workload', repetition: index + 1, maxTokens: Math.min(8, plan.settings.maxTokens) },
        { scenario: 'short', position: 'after', repetition: index + 1, maxTokens: plan.settings.maxTokens },
      ]).flat(),
      { scenario: 'placement', position: 'diagnostic', repetition: 0, maxTokens: 2 },
    ];
    const laneLength = expected.length;
    const modelLength = laneLength * allowed.length;
    if (plan.steps.length !== plan.models.length * modelLength || plan.steps.some((step, index) => {
      const lane = allowed[Math.floor((index % modelLength) / laneLength)];
      const shape = expected[index % laneLength];
      return !shape || step.modelIndex !== Math.floor(index / modelLength) || step.lane !== lane
        || step.role !== 'measurement' || step.dependsOn !== undefined || step.sequence !== 'fresh'
        || step.scenario !== shape.scenario || step.position !== shape.position || step.repetition !== shape.repetition || step.maxTokens !== shape.maxTokens
        || (lane === 'q2-gpu' && step.prompt !== plan.steps[index - laneLength]?.prompt);
    })) {
      context.addIssue({ code: 'custom', message: 'Q2 placement comparison requires both matching text workloads for every model' });
    }
  }
  if (visionOnly) {
    const expected = plan.models.flatMap((model, modelIndex) => allowed.flatMap(lane => qwen4OptimizationArms({ settings: plan.settings, model }).flatMap(qwen4Optimization =>
      Array.from({ length: plan.settings.repeats + 1 }, (_, repetition) => ({ modelIndex, lane, qwen4Optimization, repetition })))));
    if (plan.settings.diagnostics !== 'none' || expected.length !== plan.steps.length || expected.some((value, index) => {
      const actual = plan.steps[index];
      return actual?.modelIndex !== value.modelIndex || actual.lane !== value.lane || actual.qwen4Optimization !== value.qwen4Optimization || actual.repetition !== value.repetition;
    })) {
      context.addIssue({ code: 'custom', message: 'Image workload order must contain an initial request followed by its resident requests' });
    }
  }
  if (combined || pairedToolRoundTrips || chatSamplingProbe || qwen4Comparison !== undefined && !visionOnly) {
    const textOrder = [
      { scenario: 'initial', position: 'initial', repetition: 0 },
      ...Array.from({ length: plan.settings.repeats }, (_, index) => [
        { scenario: 'short', position: 'before', repetition: index + 1 },
        { scenario: 'continuation', position: 'workload', repetition: index + 1 },
        { scenario: 'long', position: 'workload', repetition: index + 1 },
        { scenario: 'short', position: 'after', repetition: index + 1 },
      ]).flat(),
    ];
    switch (plan.settings.diagnostics) {
    case 'placement':
      textOrder.push({ scenario: 'placement', position: 'diagnostic', repetition: 0 });
      break;
    case 'none': case undefined: break;
    default: {
      const exhaustive: never = plan.settings.diagnostics;
      throw new Error(String(exhaustive));
    }
    }
    const imageOrder = Array.from({ length: combined ? plan.settings.repeats + 1 : 0 }, (_, repetition) =>
      ({ scenario: repetition === 0 ? 'initial' : 'short', position: repetition === 0 ? 'initial' : 'workload', repetition }));
    const toolOrder = ['tool-call', 'tool-continuation'].map(scenario => ({ scenario, position: 'workload', repetition: 0 }));
    const expected = plan.models.flatMap((model, modelIndex) => allowed.flatMap(lane => qwen4OptimizationArms({ settings: plan.settings, model }).flatMap(qwen4Optimization => {
      const scope = { modelIndex, lane, qwen4Optimization };
      const probeOrder = [
        { scenario: 'short', position: 'diagnostic', repetition: 0 },
        ...(standardLongChatProbe && lane === 'standard' && isQwen4DiagnosticModel({ model, matching: plan.settings.qwen4NameMatching }) ? [{ scenario: 'long', position: 'diagnostic', repetition: 0 }] : []),
        ...toolOrder,
      ];
      return [
        ...textOrder.map(step => ({ ...step, ...scope, image: false, probe: undefined })),
        ...(toolLanes.includes(lane) ? toolOrder.map(step => ({ ...step, ...scope, image: false, probe: undefined })) : []),
        ...(chatSamplingProbe ? probeOrder.map(step => ({ ...step, ...scope, image: false, probe: true })) : []),
        ...imageOrder.map(step => ({ ...step, ...scope, image: true, probe: undefined })),
      ];
    })));
    const ordinary = plan.steps.filter(step => step.promptLookup === undefined && !step.gpuProfileProduction && !isExtraMicrobatchStep({ step }));
    const inOrder = expected.length === ordinary.length && expected.every((value, index) => {
      const step = ordinary[index];
      return step && step.modelIndex === value.modelIndex && step.lane === value.lane && step.qwen4Optimization === value.qwen4Optimization && step.scenario === value.scenario
        && step.position === value.position && step.repetition === value.repetition && (step.vision !== undefined) === value.image
        && step.chatSamplingProbe === value.probe;
    });
    if (new Set(plan.models.map(model => model.modelId)).size !== plan.models.length || !inOrder) {
      context.addIssue({ code: 'custom', message: 'Expected ordered workloads for each model and runtime lane' });
    }
  }
  const seen = new Map<string, typeof plan.steps[number]>();
  const toolCalls = new Set<string>();
  const lookupPairs = new Set<string>();
  let lookupBaseline: PerformanceStep | undefined;
  let previous: PerformanceStep | undefined;
  const comparisonWorkloads = new Map<string, { prompt: string, maxTokens: number, sampling: string | undefined }>();
  const longChat = standardLongChatProbe ? longChatSamplingWorkload({ maxTokens: plan.settings.maxTokens }) : undefined;
  for (const step of plan.steps) {
    const model = plan.models[step.modelIndex];
    const paired = qwen4Comparison !== undefined && (!selection || model !== undefined && isQwen4DiagnosticModel({ model, matching: plan.settings.qwen4NameMatching }));
    if (step.chatSamplingProbe === true) {
      if (!chatSamplingProbe || step.vision !== undefined || step.promptLookup !== undefined || !step.sampling
        || step.sampling.temperature !== toolChatSampling.temperature || step.sampling.topP !== toolChatSampling.topP
        || step.sampling.seed !== toolChatSampling.seed || step.scenario === 'short' && (step.prompt !== shortPrompt || step.maxTokens !== plan.settings.maxTokens)) {
        context.addIssue({ code: 'custom', message: 'The chat sampling probe requires the same inputs and fixed sampler settings' });
      }
      if (step.scenario === 'long' && !step.gpuProfileProduction && (step.prompt !== longChat?.prompt || step.maxTokens !== longChat?.maxTokens)) {
        context.addIssue({ code: 'custom', message: 'The standard long chat workload must match the production GPU Profile input and output limit' });
      }
    } else if (step.sampling !== undefined && (!paired || step.vision !== undefined
      || step.promptLookup !== undefined || step.scenario === 'placement' || step.scenario === 'tool-call' || step.scenario === 'tool-continuation')) {
      context.addIssue({ code: 'custom', message: 'Fixed sampling requires a Qwen4 text comparison' });
    }
    if (paired && step.qwen4Optimization !== undefined && step.promptLookup === undefined) {
      if (selection && !step.vision && step.scenario !== 'placement' && step.scenario !== 'tool-call' && step.scenario !== 'tool-continuation' && !step.sampling) {
        context.addIssue({ code: 'custom', message: 'A paired text workload requires matched sampling' });
      }
      const key = JSON.stringify([step.modelIndex, step.lane, step.scenario, step.position, step.repetition, step.vision]);
      const first = comparisonWorkloads.get(key);
      const sampling = JSON.stringify(step.sampling);
      if (first !== undefined && (first.prompt !== step.prompt || first.maxTokens !== step.maxTokens || first.sampling !== sampling)) {
        context.addIssue({ code: 'custom', message: 'Qwen4 comparison requires the same prompt, output limit and sampling in both arms' });
      }
      comparisonWorkloads.set(key, { prompt: step.prompt, maxTokens: step.maxTokens, sampling });
    } else if (paired || step.qwen4Optimization !== undefined) {
      context.addIssue({ code: 'custom', message: 'Unexpected Qwen4 comparison workload' });
    }
    if (step.promptLookup !== undefined) {
      const trial = promptLookupTrial({ maxTokens: plan.settings.maxTokens, longContext: step.scenario === 'long' && plan.settings.longContext !== undefined });
      const valid = hasToolRoundTrip && step.vision === undefined
        && (step.lane === 'standard' || step.lane === 'gpu-profile') && step.scenario === trial.scenario && step.position === 'diagnostic'
        && step.sequence === 'fresh' && step.dependsOn === undefined && step.role === 'measurement' && step.repetition === 0
        && step.prompt === trial.prompt && step.maxTokens === trial.maxTokens;
      if (!valid) {
        context.addIssue({ code: 'custom', message: 'Prompt lookup requires a matched fresh text comparison' });
      }
    }
    switch (step.promptLookup) {
    case 'baseline': {
      const key = `${step.modelIndex}:${step.lane}`;
      if (lookupBaseline || lookupPairs.has(key)) {
        context.addIssue({ code: 'custom', message: 'Unexpected prompt lookup baseline' });
      }
      lookupPairs.add(key);
      lookupBaseline = step;
      break;
    }
    case 'verify':
      if (lookupBaseline?.modelIndex !== step.modelIndex || lookupBaseline?.lane !== step.lane
        || lookupBaseline.scenario !== step.scenario) {
        context.addIssue({ code: 'custom', message: 'Prompt lookup verification must follow its baseline' });
      }
      lookupBaseline = undefined;
      break;
    case 'verify-wide':
      if (previous?.promptLookup !== 'verify' || previous.modelIndex !== step.modelIndex || previous.lane !== step.lane
        || previous.scenario !== step.scenario || step.maxTokens < promptLookupCandidateLimits[step.promptLookup] + 2) {
        context.addIssue({ code: 'custom', message: 'Wide prompt lookup must follow matching verification with room for eight decode rows' });
      }
      break;
    case undefined:
      if (lookupBaseline) {
        context.addIssue({ code: 'custom', message: 'Missing prompt lookup verification after its baseline' });
        lookupBaseline = undefined;
      }
      break;
    default: {
      const exhaustive: never = step.promptLookup;
      throw new Error(String(exhaustive));
    }
    }
    if (visionOnly || combined && step.vision) {
      if (!step.vision || step.dependsOn !== undefined || step.sequence !== 'fresh' || step.prompt !== visionPrompt
        || step.maxTokens !== Math.min(32, plan.settings.maxTokens) || step.role !== 'measurement'
        || step.scenario !== (step.repetition === 0 ? 'initial' : 'short') || step.position !== (step.repetition === 0 ? 'initial' : 'workload')
        || (step.vision.residency === 'cold') !== (step.repetition === 0)) {
        context.addIssue({ code: 'custom', message: 'Invalid image workload step' });
      }
    } else if (step.vision) {
      context.addIssue({ code: 'custom', message: 'Text protocol cannot contain an image workload' });
    }
    if (!allowed.includes(step.lane ?? 'standard')) {
      context.addIssue({ code: 'custom', message: 'Measurement lane does not match the selected mode' });
    }

    if (seen.has(step.id) || step.modelIndex >= plan.models.length) {
      context.addIssue({ code: 'custom', message: 'Invalid measurement step identity' });
    }
    const parent = step.dependsOn === undefined ? undefined : seen.get(step.dependsOn);
    if (step.dependsOn !== undefined) {
      if (!parent || parent.modelIndex !== step.modelIndex || (parent.lane ?? 'standard') !== (step.lane ?? 'standard')
        || parent.qwen4Optimization !== step.qwen4Optimization || parent.chatSamplingProbe !== step.chatSamplingProbe
        || parent.gpuProfileProduction !== step.gpuProfileProduction || combined && parent.vision) {
        context.addIssue({ code: 'custom', message: 'Continuation crosses a model, runtime lane or workload' });
      }
    }
    switch (step.scenario) {
    case 'tool-call': case 'tool-continuation': {
      const preparation = step.scenario === 'tool-call';
      const lane = step.lane ?? 'standard';
      const scope = `${step.modelIndex}:${lane}:${step.qwen4Optimization ?? ''}:${step.chatSamplingProbe === true ? 'chat' : 'baseline'}:${step.gpuProfileProduction === true ? 'production' : ''}`;
      if (!hasToolRoundTrip || !toolLanes.includes(lane)
        || step.position !== 'workload' || step.repetition !== 0 || (preparation
        ? step.role !== 'preparation' || step.dependsOn !== undefined || step.sequence !== 'fresh' || step.prompt !== toolCallPrompt
            || step.maxTokens !== toolCallTokenLimit || toolCalls.has(scope)
        : step.role !== 'measurement' || !parent || parent !== previous || parent.scenario !== 'tool-call' || step.sequence !== 'continue'
            || step.prompt !== toolResult || step.maxTokens !== Math.min(toolContinuationTokenLimit, plan.settings.maxTokens))) {
        context.addIssue({ code: 'custom', message: 'Invalid tool continuation workload' });
      }
      if (preparation) {
        toolCalls.add(scope);
      }
      break;
    }
    case 'initial': case 'short': case 'long': case 'continuation': case 'placement': {
      if ((combined || pairedToolRoundTrips || chatSamplingProbe || qwen4Comparison !== undefined) && !step.vision) {
        const continuation = step.scenario === 'continuation';
        if (step.role !== 'measurement' || (continuation
          ? step.sequence !== 'continue' || !parent || parent !== previous || parent.scenario !== 'short'
            || parent.position !== 'before' || parent.repetition !== step.repetition
          : step.sequence !== 'fresh' || step.dependsOn !== undefined)) {
          context.addIssue({ code: 'custom', message: 'Invalid ordered text workload sequence' });
        }
      }
      break;
    }
    default: {
      const exhaustive: never = step.scenario;
      throw new Error(String(exhaustive));
    }
    }
    if (previous?.scenario === 'tool-call' && step.scenario !== 'tool-continuation') {
      context.addIssue({ code: 'custom', message: 'Missing tool continuation after tool call preparation' });
    }
    seen.set(step.id, step);
    previous = step;
  }
  if (lookupBaseline) {
    context.addIssue({ code: 'custom', message: 'Missing prompt lookup verification after its baseline' });
  }
  const scopes = plan.models.reduce((count, model) => count + qwen4OptimizationArms({ settings: plan.settings, model }).length, 0);
  const expectedToolCalls = scopes * toolLanes.length * (chatSamplingProbe ? 2 : 1) + productionToolPairs;
  if (previous?.scenario === 'tool-call' || (hasToolRoundTrip && toolCalls.size !== expectedToolCalls)) {
    context.addIssue({ code: 'custom', message: 'Expected one tool round trip per model in each scheduled lane' });
  }
}

function validateProductionProfileProbe({ plan, allowed, hasToolRoundTrip, context }: {
  plan: z.infer<typeof basePlanSchema>, allowed: MeasurementLane[], hasToolRoundTrip: boolean, context: z.RefinementCtx,
}): number {
  const marked = plan.steps.filter(step => step.gpuProfileProduction === true);
  const compareDecode = plan.settings.qwen4DecodeProbe === true;
  if (plan.steps.some(step => step.qwen4DecodeMode !== undefined && !step.gpuProfileProduction)
    || compareDecode && (!plan.settings.gpuProductionProbe || plan.settings.maxTokens < 4
      || plan.options.architectureOptimizations?.qwen4 === 'disabled')) {
    context.addIssue({ code: 'custom', message: 'The Qwen4 decode comparison requires optimized production GPU Profile text' });
  }
  if (!plan.settings.gpuProductionProbe) {
    if (marked.length) {
      context.addIssue({ code: 'custom', message: 'Unexpected production GPU Profile workloads' });
    }
    return 0;
  }
  if (!hasToolRoundTrip || !plan.settings.chatSamplingProbe || !allowed.includes('gpu-profile') || plan.settings.qwen4Comparison !== undefined) {
    context.addIssue({ code: 'custom', message: 'The production GPU Profile probe requires chat sampling and the GPU Profile lane' });
    return 0;
  }
  const expected = plan.models.flatMap((model, modelIndex) => isQwen4DiagnosticModel({ model, matching: plan.settings.qwen4NameMatching })
    ? productionProfileProbeSteps({ modelIndex, maxTokens: plan.settings.maxTokens, longContext: plan.settings.longContext !== undefined, compareDecode }) : []);
  if (marked.length !== expected.length || expected.some((value, index) => {
    const step = marked[index];
    const prefix = step?.memoryPolicyVariant === undefined ? '' : `memory-${step.memoryPolicyVariant}-`;
    return !step || step.id !== `${prefix}${value.id}` || step.modelIndex !== value.modelIndex || step.lane !== value.lane
      || step.scenario !== value.scenario || step.position !== value.position || step.role !== value.role || step.repetition !== value.repetition
      || step.sequence !== value.sequence || step.prompt !== value.prompt || step.maxTokens !== value.maxTokens
      || step.chatSamplingProbe !== value.chatSamplingProbe
      || step.qwen4DecodeMode !== ('qwen4DecodeMode' in value ? value.qwen4DecodeMode : undefined)
      || step.dependsOn !== ('dependsOn' in value ? `${prefix}${value.dependsOn}` : undefined)
      || step.vision !== undefined || step.promptLookup !== undefined || step.prefillMicrobatch !== undefined || step.qwen4Optimization !== undefined;
  })) {
    context.addIssue({ code: 'custom', message: 'Expected matching production GPU Profile chat and tool workloads' });
  }
  return plan.models.filter(model => isQwen4DiagnosticModel({ model, matching: plan.settings.qwen4NameMatching })).length;
}

function isExtraMicrobatchStep({ step }: { step: PerformanceStep }): boolean {
  if (!step.prefillMicrobatch) {
    return false;
  }
  switch (step.prefillMicrobatch.stage) {
  case 'screen': case 'long-candidate': return true;
  case 'long-reference': return false;
  default: {
    const exhaustive: never = step.prefillMicrobatch.stage;
    throw new Error(String(exhaustive));
  }
  }
}

function validatePrefillMicrobatchProbe({ plan, allowed, context }: {
  plan: z.infer<typeof basePlanSchema>, allowed: MeasurementLane[], context: z.RefinementCtx,
}): void {
  const marked = plan.steps.filter(step => step.prefillMicrobatch !== undefined);
  if (!plan.settings.prefillMicrobatchProbe) {
    if (marked.length) {
      context.addIssue({ code: 'custom', message: 'Unexpected prefill microbatch step' });
    }
    return;
  }
  if (plan.settings.longContext !== '16k' || plan.protocol === visionProtocol || plan.settings.qwen4Comparison !== undefined
    || plan.settings.q2Placement !== undefined || plan.settings.swaCache !== undefined) {
    context.addIssue({ code: 'custom', message: 'Prefill microbatch comparisons require the regular 16K text workload' });
    return;
  }
  const maxTokens = Math.min(plan.settings.maxTokens, longContextFixture.maximumOutputTokens);
  const workloads = [{
    scenario: 'long',
    prompt: longContextPrompt(),
    maxTokens,
    promptFixture: longContextFixture.id,
    position: 'workload',
    repetition: 1,
    prefillMicrobatch: { stage: 'long-reference', width: 128 },
  }, ...prefillMicrobatchSteps({ maxTokens }).map(step => ({ ...step, position: 'diagnostic', repetition: 0 }))];
  const conditions = plan.models.flatMap((_, modelIndex) => allowed.flatMap(lane => workloads.map(workload => ({ ...workload, modelIndex, lane }))));
  if (marked.length !== conditions.length || conditions.some((expected, index) => {
    const step = marked[index];
    return !step || step.modelIndex !== expected.modelIndex || step.lane !== expected.lane
      || step.prefillMicrobatch?.stage !== expected.prefillMicrobatch.stage || step.prefillMicrobatch.width !== expected.prefillMicrobatch.width
      || step.scenario !== expected.scenario || step.prompt !== expected.prompt || step.maxTokens !== expected.maxTokens
      || step.position !== expected.position || step.repetition !== expected.repetition || step.vision !== undefined
      || step.dependsOn !== undefined || step.sequence !== 'fresh' || step.role !== 'measurement' || step.promptLookup !== undefined;
  })) {
    context.addIssue({ code: 'custom', message: 'Expected one reference and matched screening and long-candidate prefill microbatch steps per lane' });
  }
}

const interruptionSchema = z.object({
  reason: z.literal('user-skip'),
  // Both clocks are relative to the interrupted trial, not the complete run.
  requestedMs: milliseconds,
  settledMs: milliseconds.optional(),
  recovery: z.enum(['pending', 'new-scope', 'not-needed', 'stopped', 'failed']),
}).strict();
export const trialSchema = z.object({
  id: idSchema,
  stepId: idSchema,
  modelIndex: z.number().int().nonnegative(),
  lane: measurementLaneSchema.optional(),
  status: z.enum(['running', 'succeeded', 'failed', 'cancelled', 'skipped', 'interrupted']),
  workerMode: measurementWorkerModeSchema.optional(),
  interruption: interruptionSchema.optional(),
  // Segment is local to model/lane. Omitted in older archives (segment zero).
  runtimeSegment: z.number().int().nonnegative().optional(),
  skipReason: z.enum(['dependency-interrupted', 'dependency-runtime-reset', 'missing-projector', 'native-no-vision', 'tool-template-unsupported', 'no-usable-tool-call', 'prefill-microbatch-not-selected', 'gpu-production-profile-unavailable']).optional(),
  startedAt: z.string(),
  startedMs: milliseconds.optional(),
  elapsedMs: milliseconds.optional(),
  input: z.array(textMessageSchema),
  tools: generateInputSchema.shape.tools,
  visionAdmission: visionAdmissionSchema.optional(),
  vision: visionTrialSchema.optional(),
  options: runtimeOptionsSchema,
  output: generationResultSchema.optional(),
  partialText: z.string(),
  partialReasoning: z.string(),
  firstReceivedMs: milliseconds.optional(),
  firstTextMs: milliseconds.optional(),
  firstReasoningMs: milliseconds.optional(),
  lastProgress: progressSchema.optional(),
  lastProgressMs: milliseconds.optional(),
  receivedEvents: z.number().int().nonnegative(),
  maximumDeliveryGapMs: milliseconds.optional(),
  hiddenObserved: z.boolean(),
  qwen4Optimization: qwen4ModelOptimizationSchema.optional(),
  summary: diagnosticSchema.optional(),
  memoryDiagnostics: memoryDiagnosticsSchema.optional(),
  residentMemory: trialResidentMemorySchema.optional(),
  error: z.string().optional(),
  warnings: z.array(z.enum(['incomplete-parent', 'placement-layout-only', 'placement-missing', 'placement-incomplete', 'gpu-profile-missing', 'gpu-profile-incomplete', 'runtime-restarted', 'vision-residency-unconfirmed', 'memory-worker-unresponsive'])),
  exclusion: z.array(z.enum(['archive-export-overlap', 'page-hidden', 'missing-summary', 'incomplete-summary', 'unexpected-reuse', 'incomplete-output', 'failed', 'instrumented', 'interrupted', 'dependency-unavailable', 'residency-unconfirmed', 'prompt-lookup-unavailable', 'qwen4-optimization-unconfirmed', 'sampling-unconfirmed'])),
}).strict();
const intervalSchema = z.object({
  runtimeSegment: z.number().int().nonnegative().optional(),
  modelIndex: z.number().int().nonnegative(),
  lane: measurementLaneSchema.optional(),
  memoryPolicyVariant: memoryPolicyVariantSchema.optional(),
  qwen4Optimization: architectureOptimizationPreferenceSchema.optional(),
  stepId: idSchema.optional(),
  kind: z.enum(['visibility-wait', 'model-inventory', 'model-acquire', 'model-release']),
  startedMs: milliseconds,
  elapsedMs: milliseconds,
  hiddenAtStart: z.boolean(),
  outcome: z.enum(['completed', 'failed', 'cancelled', 'interrupted']),
}).strict();
export const snapshotSchema = z.object({
  q8KernelDiagnostic: q8DiagnosticObservationSchema.optional(),
  execution: z.object({
    startedAt: z.string(),
    finishedAt: z.string().optional(),
    elapsedMs: milliseconds.optional(),
    // Evidence remains bounded independently of model/step count. Missing means
    // the older recorder did not report coverage, not proof of zero loss.
    intervals: z.array(intervalSchema).max(maximumExecutionIntervals),
    droppedIntervals: z.number().int().nonnegative().optional(),
    visibility: z.array(z.object({ atMs: milliseconds, hidden: z.boolean() }).strict()).max(256),
    droppedVisibilityEvents: z.number().int().nonnegative(),
  }).strict().optional(),
  plan: planSchema,
  environment: z.object({
    appVersion: z.string(),
    appSource: z.object({
      sourceCommit: z.string().regex(/^(?:[0-9a-f]{40}|[0-9a-f]{64})$/).optional(),
      workingTree: z.enum(['clean', 'dirty', 'unknown']),
    }).strict(),
    buildMode: z.string(),
    userAgent: z.string(),
    hardwareConcurrency: z.number().int().nonnegative(),
    crossOriginIsolated: z.boolean(),
    timeOrigin: milliseconds,
    runtimeBuild: z.object({
      sourceCommit: z.string().regex(/^[0-9a-f]{40}$/),
      files: z.array(z.object({ path: z.string(), bytes: z.number().int().nonnegative(), sha256: z.string().regex(/^[0-9a-f]{64}$/) }).strict()),
    }).strict().optional(),
  }).strict(),
  status: z.enum(['running', 'completed', 'cancelled']),
  trials: z.array(trialSchema),
  modelErrors: z.array(z.object({
    modelIndex: z.number().int().nonnegative(),
    lane: measurementLaneSchema.optional(),
    qwen4Optimization: architectureOptimizationPreferenceSchema.optional(),
    memoryPolicyVariant: memoryPolicyVariantSchema.optional(),
    runtimeSegment: z.number().int().nonnegative().optional(),
    error: z.string(),
  }).strict()),
}).strict();
// An exported model retains its original step IDs and references. It describes
// evidence from a validated run, with no requirement to be a runnable plan.
export const scopedArchiveSnapshotSchema = snapshotSchema.extend({ plan: basePlanSchema });
export type PerformancePlan = z.infer<typeof planSchema>;
export type PerformanceStep = z.infer<typeof stepSchema>;
export type PerformanceTrial = z.infer<typeof trialSchema>;
export type PerformanceSnapshot = z.infer<typeof snapshotSchema>;
export const TEST_ONLY = {
};
