import { z } from 'zod';

const tokenCount = z.number().int().nonnegative().max(Number.MAX_SAFE_INTEGER);
const allocationId = z.string().min(1);

/** Display-only metadata for one completed inference call. */
export const contextUsageSchema = z.object({
  contextCapacityTokens: tokenCount.positive(),
  inputTokens: tokenCount.positive(),
  inputContextSlots: tokenCount.positive(),
  maximumOutputTokens: tokenCount.positive(),
  reusedInputTokens: tokenCount,
  outputTokens: tokenCount.optional(),
  mediaInputTokens: tokenCount.optional(),
  modelAllocation: z.object({ runtimeId: allocationId, allocationId }).strict().optional(),
}).strict().refine(usage =>
  usage.inputContextSlots >= usage.inputTokens
  && usage.inputContextSlots < usage.contextCapacityTokens
  && usage.maximumOutputTokens <= usage.contextCapacityTokens - usage.inputContextSlots
  && usage.reusedInputTokens <= usage.inputTokens
  && (usage.outputTokens === undefined || usage.outputTokens <= usage.maximumOutputTokens)
  && (usage.mediaInputTokens === undefined || usage.mediaInputTokens <= usage.inputTokens),
);

export type ContextUsage = z.infer<typeof contextUsageSchema>;

export function parseContextUsage({ value }: { value: unknown }): ContextUsage | undefined {
  const parsed = contextUsageSchema.safeParse(value);
  return parsed.success ? parsed.data : undefined;
}

export const TEST_ONLY = {
};
