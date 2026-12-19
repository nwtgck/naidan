// eslint-disable-next-line local-rules-imports/prefer-root-alias-imports -- Vite configuration imports these schemas before application aliases are available.
import { parseGenerationMetrics } from '../../01-models/generation-metrics.ts';
// eslint-disable-next-line local-rules-imports/prefer-root-alias-imports -- Vite configuration imports these schemas before application aliases are available.
import { parseContextUsage } from '../../01-models/context-usage.ts';
// eslint-disable-next-line local-rules-imports/prefer-root-alias-imports -- Vite configuration imports these schemas before application aliases are available.
import { LLAMA_CPP_BROWSER_MEMORY_POLICIES } from '../../01-models/llama-cpp-browser-memory-policy.ts';
import { z } from 'zod';
import { errorDetails, maximumErrorDetailsLength } from './error-details.ts';
import { chatProfileSchema } from './chat-profiles.ts';

export { chatProfileSchema };
// Diagnostic artifacts are deliberately not part of ordinary chat selection.
export const gpuProfilingProfile = 'webgpu-wasm64-jspi-gpu-profile' as const;
export const profileSchema = z.enum([...chatProfileSchema.options, gpuProfilingProfile]);
export type LlamaCppProfile = z.infer<typeof profileSchema>;

export function usesWebGpu({ profile }: { profile: LlamaCppProfile }): boolean {
  switch (profile) {
  case 'webgpu-wasm64-jspi-gpu-profile':
  case 'webgpu-wasm64-jspi':
  case 'webgpu-wasm32-jspi':
  case 'webgpu-wasm32-asyncify': return true;
  case 'cpu-wasm32': return false;
  default: {
    const exhaustive: never = profile;
    throw new Error(`Unhandled profile: ${exhaustive}`);
  }
  }
}

export const minimumChatContextTokens = 512;
export const maximumChatContextTokens = 1048576;
export const chatContextTokensSchema = z.number().int().min(minimumChatContextTokens).max(maximumChatContextTokens);
export const defaultChatContextTokens = 32768;
export const defaultMaxResidentModels = 2;
export const maxResidentModelsSchema = z.union([z.number().int().positive(), z.literal('unlimited')]);
export const visionBf16StorageSchema = z.enum(['legacy-expand', 'retain-checked']);
export const architectureOptimizationPreferenceSchema = z.enum(['enabled', 'disabled']);
export const memoryPolicySchema = z.enum(LLAMA_CPP_BROWSER_MEMORY_POLICIES);

export const runtimeOptionsSchema = z.object({
  // An omitted override selects the projector's storage mode automatically.
  visionBf16Storage: visionBf16StorageSchema.optional(),
  contextTokens: chatContextTokensSchema.optional(),
  memoryPolicy: memoryPolicySchema.optional(),
  architectureOptimizations: z.object({
    qwen4: architectureOptimizationPreferenceSchema.optional(),
  }).strict().optional(),
  profile: z.union([z.literal('auto'), profileSchema]),
}).strict();
export type RuntimeOptions = z.infer<typeof runtimeOptionsSchema>;

export function mayUseQwen4Optimization({ profile }: { profile: RuntimeOptions['profile'] }): boolean {
  return profile === 'auto' || profile === 'webgpu-wasm64-jspi' || profile === gpuProfilingProfile;
}

/** The public selection value crosses data boundaries unchanged. Operations
 * resolve its meaning against the current model files. */
export const modelIdSchema = z.string();
export const modelSchema = z.object({
  modelId: modelIdSchema,
  source: z.object({ kind: z.literal('host'), directoryId: z.string(), directoryName: z.string(), repository: z.string(), primaryRelativePath: z.string() }).strict().optional(),
  size: z.number().int().positive().max(Number.MAX_SAFE_INTEGER),
  importedAt: z.number().int().nonnegative(),
}).strict();
export const modelDirectoryInputSchema = z.object({ rootName: z.string().min(1), files: z.array(z.object({ relativePath: z.string().min(1), file: z.instanceof(File) }).strict()).min(1) }).strict();
export type ModelDirectoryInput = z.infer<typeof modelDirectoryInputSchema>;
export type LocalModel = z.infer<typeof modelSchema>;
export const modelsSchema = z.array(modelSchema);
export const errorCodeSchema = z.enum([
  'unavailable', 'invalid-gguf', 'duplicate-model', 'missing-model', 'storage-error',
  'runtime-error', 'template-unsupported', 'reasoning-unsupported', 'context-full', 'unsupported-input',
  'resident-model-limit', 'busy', 'aborted', 'worker-failed', 'audio-model-unsupported', 'audio-reference-required', 'audio-reference-invalid', 'audio-output-empty',
]);
export type ErrorCode = z.infer<typeof errorCodeSchema>;
export class LlamaCppBrowserError extends Error {
  constructor({ code, cause, details }: { code: ErrorCode, cause?: unknown, details?: string }) {
    const detail = (details ?? errorDetails({ error: cause }))?.slice(0, maximumErrorDetailsLength);
    super(`llama.cpp browser: ${code}${detail ? `\n${detail}` : ''}`, { cause });
    this.name = 'LlamaCppBrowserError';
  }
}

export class RuntimeControlTimeoutError extends LlamaCppBrowserError {
  constructor() {
    super({ code: 'worker-failed' });
  }
}

export class ResidentModelLimitError extends LlamaCppBrowserError {
  constructor() {
    super({ code: 'resident-model-limit' });
  }
}

export function errorCode({ error }: { error: unknown }): ErrorCode {
  if (error instanceof DOMException && error.name === 'AbortError') {
    return 'aborted';
  }
  if (error instanceof Error) {
    const parsed = parseLlamaCppBrowserErrorMessage({ message: error.message });
    if (parsed) {
      return parsed.code;
    }
    if (error.name === 'AbortError') {
      return 'aborted';
    }
  }
  return 'runtime-error';
}

/** Recognize only our own error envelope; other providers keep their full text. */
export function parseLlamaCppBrowserErrorMessage({ message }: { message: string }): { code: ErrorCode, summary: string, details: string | undefined } | undefined {
  const newline = message.indexOf('\n');
  const summary = newline < 0 ? message : message.slice(0, newline);
  const prefix = 'llama.cpp browser: ';
  const parsed = errorCodeSchema.safeParse(summary.startsWith(prefix) ? summary.slice(prefix.length) : undefined);
  return parsed.success ? { code: parsed.data, summary, details: newline < 0 ? undefined : message.slice(newline + 1, newline + 1 + maximumErrorDetailsLength) } : undefined;
}

const chatPreparationStageSchema = z.enum(['runtime', 'weights', 'projector', 'context']);
const chatPreparationSchema = z.strictObject({
  startedAt: z.number().finite(),
  stageStartedAt: z.number().finite(),
  stage: chatPreparationStageSchema,
  nativeStep: z.enum(['output', 'cache', 'graph', 'qwen4']).optional(),
  finished: z.array(z.strictObject({ stage: chatPreparationStageSchema, durationMs: z.number().nonnegative().finite() })).max(4),
  withProjector: z.boolean(),
  fraction: z.number().min(0).max(1).optional(),
  checking: z.boolean(),
  retrying: z.boolean(),
});
export type ChatPreparation = z.infer<typeof chatPreparationSchema>;

const progressAmounts = {
  chatPreparation: chatPreparationSchema.optional(),
  allocation: z.strictObject({ runtimeId: z.string().min(1).max(64), allocationId: z.string().min(1).max(64) }).optional(),
  cpuBytes: z.number().int().nonnegative().safe().optional(),
  gpuPartial: z.boolean().optional(),
  gpuBytes: z.number().int().nonnegative().safe().optional(),
  completed: z.number().nonnegative().finite(),
  total: z.number().nonnegative().finite(),
};
// Older workers and saved diagnostics have no stage or unit. Keep the high-rate
// text and audio events numeric, with stage details only during preparation.
export const progressSchema = z.discriminatedUnion('phase', [
  z.strictObject({ phase: z.enum(['importing', 'prefill', 'generating', 'decoding-audio']), ...progressAmounts }),
  z.strictObject({
    phase: z.literal('initializing'),
    ...progressAmounts,
    stage: z.enum(['runtime', 'model-files', 'projector', 'context', 'context-retry', 'context-check', 'lookahead']).optional(),
  }).refine(value => value.stage === undefined || (value.completed === 0 && value.total === 0)),
  z.strictObject({
    phase: z.literal('loading'),
    ...progressAmounts,
    unit: z.literal('bytes').optional(),
  }).refine(value => value.unit === undefined ||
    (Number.isSafeInteger(value.completed) && Number.isSafeInteger(value.total) && value.total > 0 && value.completed <= value.total)),
]);
export type Progress = z.infer<typeof progressSchema>;
export type EngineState =
  | { status: 'unavailable' }
  | { status: 'idle' }
  // The host can reserve a chat request before the Worker knows whether it
  // needs a new model. A real Worker prefill can also start with 0 / 0.
  | { status: 'working', progress: Progress, awaitingSession?: true }
  | { status: 'error', code: ErrorCode };
export const toolCallSchema = z.object({ id: z.string(), type: z.literal('function'), function: z.object({ name: z.string(), arguments: z.string() }).strict() }).strict();
const chatMessageSchema = z.object({
  role: z.enum(['system', 'user', 'assistant', 'tool']),
  content: z.union([z.string(), z.array(z.discriminatedUnion('type', [z.object({ type: z.literal('text'), text: z.string() }).strict(), z.object({ type: z.literal('image'), blob: z.instanceof(Blob) }).strict()]))]),
  reasoning_content: z.string().optional(),
  tool_calls: z.array(toolCallSchema).optional(),
  tool_call_id: z.string().optional(),
  name: z.string().optional(),
}).strict();
export const generationResultSchema = z.object({
  content: z.string(),
  reasoningContent: z.string(),
  toolCalls: z.array(toolCallSchema),
  finishReason: z.enum(['stop', 'length', 'stop_sequence']),
  generationMetrics: z.unknown().transform(value => parseGenerationMetrics({ value })).optional(),
  contextUsage: z.unknown().transform(value => parseContextUsage({ value })).optional(),
}).strict();
// Draft arguments are native parser snapshots, which may normalize or revise
// incomplete JSON. Suffix patches keep these previews separate from final calls.
export const generationEventSchema = z.discriminatedUnion('type', [
  // Telemetry alone is tolerant; content/call envelopes below remain strict.
  z.object({ type: z.literal('generation_metrics'), metrics: z.unknown().transform(value => parseGenerationMetrics({ value })).optional() }),
  z.object({ type: z.literal('text'), text: z.string() }).strict(),
  z.object({ type: z.literal('reasoning'), text: z.string() }).strict(),
  z.object({ type: z.literal('tool_call_start'), index: z.number().int().nonnegative() }).strict(),
  z.object({
    type: z.literal('tool_call_draft'),
    index: z.number().int().nonnegative(),
    name: z.string().optional(),
    arguments: z.object({ offset: z.number().int().nonnegative(), text: z.string() }).strict().optional(),
  }).strict(),
  z.object({ type: z.literal('tool_call'), index: z.number().int().nonnegative(), toolCall: toolCallSchema }).strict(),
]);
export type GenerationEvent = z.infer<typeof generationEventSchema>;
export type GenerationCallback = ({ event }: { event: GenerationEvent }) => void | Promise<void>;
export type GenerationResult = z.infer<typeof generationResultSchema>;
export const defaultLlamaCppSampling = { temperature: 0.7, topP: 0.95 } as const;
// llama.cpp treats UINT32_MAX as a request for a random seed.
export const measurementSamplingSeedSchema = z.number().int().min(0).max(0xfffffffe);
export type GenerateInput = z.infer<typeof generateInputSchema>;
export const generateInputSchema = z.object({
  imageInput: z.enum(['when_available', 'disabled']).optional(),
  debug: z.enum(['off', 'on']).optional(),
  modelId: modelIdSchema,
  messages: z.array(chatMessageSchema).min(1),
  tools: z.array(z.object({ type: z.literal('function'), function: z.object({ name: z.string().min(1), description: z.string(), parameters: z.record(z.string(), z.json()) }).strict() }).strict()).optional(),
  reasoningEffort: z.enum(['none', 'low', 'medium', 'high']).optional(),
  // Values are JSON, not pre-serialized strings. Only the native bridge encodes them.
  chatTemplateKwargs: z.record(z.string(), z.json()).optional(),
  temperature: z.number().min(0).max(10),
  topP: z.number().min(0).max(1),
  maxTokens: z.number().int().min(1).max(Number.MAX_SAFE_INTEGER).optional(),
  presencePenalty: z.number().min(-2).max(2),
  frequencyPenalty: z.number().min(-2).max(2),
  stop: z.array(z.string().min(1).max(512)).max(32),
  options: runtimeOptionsSchema,
}).strict();
export const TEST_ONLY = {
};
