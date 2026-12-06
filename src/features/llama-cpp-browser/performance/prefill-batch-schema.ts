import { z } from 'zod';

export const prefillBatchTraceEdge = 64;

export const diagnosticMicrobatchWidths = [128, 64, 256] as const;
export const diagnosticMicrobatchWidthSchema = z.literal(diagnosticMicrobatchWidths);
export type DiagnosticMicrobatchWidth = z.infer<typeof diagnosticMicrobatchWidthSchema>;
export const prefillMicrobatchObservationSchema = z.strictObject({
  requested: diagnosticMicrobatchWidthSchema,
  effective: z.number().int().positive().optional(),
});

/** Requested text batches whose native call returned, in prompt order. */
export const prefillBatchTraceSchema = z.object({
  records: z.array(z.object({
    tokenOffset: z.number().int().nonnegative(),
    tokenCount: z.number().int().positive(),
    checkpointSplit: z.boolean(),
    final: z.boolean(),
    logits: z.enum(['requested', 'skipped']),
    status: z.number().int(),
    startMs: z.number().finite().nonnegative(),
    elapsedMs: z.number().finite().nonnegative(),
  }).strict()).max(prefillBatchTraceEdge * 2),
  omittedBatches: z.number().int().nonnegative(),
}).strict();

export type PrefillBatchTrace = z.infer<typeof prefillBatchTraceSchema>;

export const TEST_ONLY = {
};
