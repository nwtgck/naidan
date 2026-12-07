import { z } from 'zod';

export const qwen4DecodeModeSchema = z.enum(['window-and-pair', 'pair-only', 't1-only']);
export type Qwen4DecodeMode = z.infer<typeof qwen4DecodeModeSchema>;

export const maximumEarlyQwen4DecodeCalls = 4;
const qwen4DecodeEntrySchema = z.enum(['window', 'pair', 'pair-continue', 't1']);
export type Qwen4DecodeEntry = z.infer<typeof qwen4DecodeEntrySchema>;

export const qwen4DecodeProbeSchema = z.strictObject({
  pairContext: z.boolean(),
  firstDecodeCalls: z.array(z.strictObject({
    entry: qwen4DecodeEntrySchema,
    sampleOrdinal: z.number().int().positive(),
    elapsedMs: z.number().finite().nonnegative(),
    nativeStatus: z.number().int().optional(),
  })).max(maximumEarlyQwen4DecodeCalls),
});

// Export internal state and logic used only for testing here. Do not reference these in production logic.
// ESLint-required for TypeScript modules.
export const TEST_ONLY = {
};
