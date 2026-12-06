import { z } from 'zod';

const count = z.number().int().nonnegative();
const milliseconds = z.number().finite().nonnegative();
export const maximumQwen4WindowRounds = 128;
const ownedBuffers = z.strictObject({ bytes: count, undoBytes: count, logitsBytes: count, windowBytes: count });
export const qwen4WindowRoundSchema = z.strictObject({
  outcome: z.enum(['committed', 'base-only', 'discarded', 'failed']),
  requested: count.min(1).max(3),
  evaluated: count.max(3),
  sampled: count.max(4),
  accepted: count.max(3),
  committedTokens: count.max(4).optional(),
  elapsedMs: milliseconds,
  decodeMs: milliseconds.optional(),
  settleMs: milliseconds.optional(),
  submitCalls: count.optional(),
  completionWaitCalls: count.optional(),
  commandBuffers: count.optional(),
  computePasses: count.optional(),
  copyBytes: count.optional(),
  mapRequests: count.optional(),
  nativeBuffersBefore: ownedBuffers.optional(),
  nativeBuffersAfter: ownedBuffers.optional(),
}).refine(row => row.accepted <= row.evaluated && row.evaluated <= row.requested && row.accepted <= row.sampled);
export type Qwen4WindowRound = z.infer<typeof qwen4WindowRoundSchema>;

export const qwen4WindowRoundsSchema = z.strictObject({
  records: z.array(qwen4WindowRoundSchema).max(maximumQwen4WindowRounds),
  omitted: count,
});

export const TEST_ONLY = {
};
