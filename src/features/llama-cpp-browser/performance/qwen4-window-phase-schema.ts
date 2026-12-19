import { z } from 'zod';
import { maximumQwen4WindowRounds } from './qwen4-window-round-schema';

export const maximumQwen4WindowPhaseRecords = maximumQwen4WindowRounds * 3;
export const nativeWindowPhaseSource = 'webgpu_window_phase_v1';

const count = z.number().int().nonnegative();
const ticket = z.string().regex(/^(?:0|[1-9][0-9]{0,19})$/)
  .refine(value => value.length < 20 || value <= '18446744073709551615');
const reservedTicket = ticket.refine(value => value !== '0');
const requested = count.min(1).max(3);
const duration = z.number().int().min(-1);

export const qwen4WindowPhaseRecordSchema = z.discriminatedUnion('scope', [
  z.strictObject({
    scope: z.literal('context'),
    ticket,
    ranked: z.boolean(),
    requested,
    evaluated: count.max(3),
    published: z.boolean(),
    totalUs: count,
    factoryUs: duration,
    baseUs: duration,
    reserveUs: duration,
    deviceUs: duration,
    finalizeUs: duration,
  }).refine(row => row.evaluated <= row.requested),
  z.strictObject({
    scope: z.literal('registry'),
    ticket: reservedTicket,
    requested,
    totalUs: count,
    sealUs: duration,
    createUs: duration,
    submitWaitUs: duration,
  }),
  z.strictObject({
    scope: z.literal('provider'),
    ticket: reservedTicket,
    requested,
    reused: z.boolean(),
    totalUs: count,
    undoUs: duration,
    rankedSetupUs: duration,
    retentionSetupUs: duration,
    bindUs: duration,
    encodeSubmitUs: duration,
    collectUs: duration,
    mapWaitUs: duration,
  }),
]);

export const qwen4WindowPhasesSchema = z.strictObject({
  source: z.literal(nativeWindowPhaseSource),
  invalidRecords: count,
  droppedRecords: count,
  records: z.array(qwen4WindowPhaseRecordSchema).max(maximumQwen4WindowPhaseRecords),
});
export type Qwen4WindowPhases = z.infer<typeof qwen4WindowPhasesSchema>;

// Export internal state and logic used only for testing here. Do not reference these in production logic.
// ESLint-required for TypeScript modules.
export const TEST_ONLY = {
};
