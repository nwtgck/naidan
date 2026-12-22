import { DEFAULT_LLAMA_CPP_BROWSER_MEMORY_POLICY } from '@/01-models/llama-cpp-browser-memory-policy';
import type { Diagnostic } from '@/features/llama-cpp-browser/debug-log';
import type { LoadedModelDescriptor } from '@/features/llama-cpp-browser/loaded-model-descriptor';
import type { GpuMetadata } from '@/features/llama-cpp-browser/memory-diagnostics';
import type { WorkerGenerateInput } from './types';

type Placement = NonNullable<Diagnostic['performance']>['modelMemoryPlacement'];

// A fast path is optional. Missing device data or an unrecognized layout
// leaves the normal lookahead and its existing admission checks in charge.
export function supportsSingleTokenDevice({ metadata }: { metadata: GpuMetadata | undefined }): boolean {
  const info = metadata?.adapterInfo;
  return metadata?.fallbackAdapter === false && info?.vendor === 'apple' && info.architecture === 'metal-3'
    && info.subgroupMinSize === 32 && info.subgroupMaxSize === 32
    && !/software|llvmpipe|lavapipe|swiftshader|softpipe|swrast|microsoft[ _-]+basic|\bwarp\b/iu.test([info.device, info.description].join(' '));
}

export function supportsSingleTokenModel({ descriptor }: { descriptor: LoadedModelDescriptor }): boolean {
  return descriptor.architecture === 'qwen4exp' && descriptor.fileType === 15
    && descriptor.embeddingDimensions === 2048 && descriptor.layers === 40
    && descriptor.attentionHeads === 16 && descriptor.keyValueHeads === 2 && descriptor.slidingWindowTokens === 0
    && descriptor.parameterCount === '55518065792' && descriptor.tensorBytes === '35996910080';
}

export function supportsSingleTokenPlacement({ placement }: { placement: Placement }): boolean {
  if (!placement || placement.reason !== 'none') {
    return false;
  }
  switch (placement.requestedPolicy) {
  case 'balanced':
    return placement.plePlacement === 'file-backed' && placement.pleBytes === '0' && placement.residentEmbeddingBytes === '0';
  case 'speed-priority':
    return placement.plePlacement === 'gpu-resident'
      && placement.pleBytes === '14080315392' && placement.residentEmbeddingBytes === '286064640';
  case 'memory-saving': return false;
  default: {
    const exhaustive: never = placement.requestedPolicy;
    throw new Error(String(exhaustive));
  }
  }
}

// A file-backed table can also mean an allocation failure or an old runtime.
// Count the unattempted case only with a fresh context-specific observation.
export function supportsDeferredSingleToken({ placement, deferred }: { placement: Placement, deferred: boolean }): boolean {
  return placement?.requestedPolicy === 'speed-priority' && (supportsSingleTokenPlacement({ placement })
    || (deferred && placement.plePlacement === 'file-backed' && placement.reason === 'unsupported'
      && placement.pleBytes === '0' && placement.residentEmbeddingBytes === '0'));
}

// On this layout, sequential sampler-assisted decoding beat ranked lookahead
// on short prompts, even with high acceptance. Recheck both wall time and
// next-token logits when the provider changes its dispatch or sampling paths.
// The verified prefix-reuse case started from an identical short prompt.
// Partial reuse and longer cached prompts keep their usual admission checks.
const largestVerifiedPrompt = { fresh: 423, identical: 78 } as const;

// Called once at the normal pair decision, after sampler and context admission.
// Keep the same lane until this response ends, even for an unset output cap.
export function preferSingleToken({ request, promptTokens, reusedTokens }: {
  request: WorkerGenerateInput, promptTokens: number, reusedTokens: number,
}): boolean {
  const measurement = request.measurement;
  const policy = request.options.memoryPolicy ?? DEFAULT_LLAMA_CPP_BROWSER_MEMORY_POLICY;
  const verifiedPrompt = reusedTokens === 0
    ? measurement?.sequence !== 'continue' && promptTokens <= largestVerifiedPrompt.fresh
    : reusedTokens === promptTokens && promptTokens <= largestVerifiedPrompt.identical;
  return measurement?.qwen4DecodeMode === undefined && !measurement?.gpuProfileProduction
    && measurement?.promptLookup === undefined && measurement?.prefillMicrobatchWidth === undefined
    && measurement?.observation === undefined
    && !request.tools?.length && request.temperature === 0.7 && request.topP === 0.95
    && request.presencePenalty === 0 && request.frequencyPenalty === 0
    && policy !== 'memory-saving' && promptTokens > 0 && verifiedPrompt;
}

export const TEST_ONLY = {
};
