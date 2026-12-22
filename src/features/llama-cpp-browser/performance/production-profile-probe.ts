import type { LocalModel } from '@/features/llama-cpp-browser/types';
import { longContextFixture, longContextPrompt, shortPrompt } from './text-prompts';
import { toolCallPrompt, toolCallTokenLimit, toolChatSampling, toolContinuationTokenLimit, toolResult } from './tool-continuation';
import { qwen4DecodeModeSchema } from './qwen4-decode-mode';

export const currentQwen4NameMatching = 2 as const;
export type Qwen4NameMatching = typeof currentQwen4NameMatching | undefined;

export function isQwen4DiagnosticModel({ model, matching }: { model: LocalModel, matching: Qwen4NameMatching }): boolean {
  // An unversioned plan must reproduce the inventory filter used to build it.
  // In newer names underscores separate words and qwen4exp is the architecture.
  const name = matching === undefined ? /\bqwen4\b/i : /(?:^|[^a-z0-9])qwen4(?:exp)?(?=$|[^a-z0-9])/i;
  return [model.modelId, model.source?.repository, model.source?.primaryRelativePath]
    .some(value => value !== undefined && name.test(value));
}

export function longChatSamplingWorkload({ maxTokens }: { maxTokens: number }) {
  return {
    scenario: 'long' as const,
    position: 'diagnostic' as const,
    sequence: 'fresh' as const,
    role: 'measurement' as const,
    repetition: 0,
    chatSamplingProbe: true as const,
    sampling: toolChatSampling,
    prompt: longContextPrompt(),
    promptFixture: longContextFixture.id,
    maxTokens: Math.min(maxTokens, longContextFixture.maximumOutputTokens),
  };
}

export function productionProfileProbeSteps({ modelIndex, maxTokens, longContext, compareDecode }: {
  modelIndex: number, maxTokens: number, longContext: boolean, compareDecode: boolean,
}) {
  const scope = {
    modelIndex,
    lane: 'gpu-profile' as const,
    gpuProfileProduction: true as const,
    repetition: 0,
    chatSamplingProbe: true as const,
    sampling: toolChatSampling,
  };
  const prefix = `m${modelIndex}-gpu-production`;
  const short = {
    ...scope,
    id: `${prefix}-short`,
    scenario: 'short' as const,
    position: 'diagnostic' as const,
    sequence: 'fresh' as const,
    role: 'measurement' as const,
    prompt: shortPrompt,
    maxTokens,
  };
  const shortSteps = compareDecode
    ? qwen4DecodeModeSchema.options.map((qwen4DecodeMode, index) => ({
      ...short,
      id: index === 0 ? short.id : `${short.id}-${qwen4DecodeMode}`,
      qwen4DecodeMode,
    }))
    : [short];
  return [...shortSteps, ...(longContext ? [{
    ...scope,
    id: `${prefix}-long`,
    ...longChatSamplingWorkload({ maxTokens }),
  }] : []), {
    ...scope,
    id: `${prefix}-tool-call`,
    scenario: 'tool-call' as const,
    position: 'workload' as const,
    sequence: 'fresh' as const,
    role: 'preparation' as const,
    prompt: toolCallPrompt,
    maxTokens: toolCallTokenLimit,
  }, {
    ...scope,
    id: `${prefix}-tool-continuation`,
    scenario: 'tool-continuation' as const,
    position: 'workload' as const,
    sequence: 'continue' as const,
    role: 'measurement' as const,
    dependsOn: `${prefix}-tool-call`,
    prompt: toolResult,
    maxTokens: Math.min(maxTokens, toolContinuationTokenLimit),
  }];
}

export const TEST_ONLY = {
};
