import { z } from 'zod';

export const hcWeightTypeSchema = z.enum(['bf16', 'q8_0']);
export const hcGridWidth = { r4: 65, r8: 33 } as const;
export const hcCanonicalVariant = { bf16: 'r8', q8_0: 'r4' } as const;
const variant = z.enum(['r4', 'r8']);
const ordinal = z.number().int().min(0).max(79);
const milliseconds = z.number().finite().min(0).max(10000);
const dispatches = z.literal([16, 32, 64, 128]);
const sample = z.strictObject({
  sequence: z.enum(['aa', 'abba', 'baab']),
  index: z.literal([0, 1, 2, 3]),
  variant,
  dispatches,
  grid: z.tuple([z.literal([33, 65]), z.literal(1), z.literal(1)]),
  totalMs: milliseconds,
  meanDispatchMs: milliseconds,
}).refine(row => row.grid[0] === hcGridWidth[row.variant]
  && row.meanDispatchMs === row.totalMs / row.dispatches);

const statistics = z.strictObject({
  repetitions: dispatches,
  medianR4Ms: milliseconds,
  medianR8Ms: milliseconds,
  aaSpreadMs: milliseconds,
  abbaDeltaMs: z.number().finite().min(-10000).max(10000),
  baabDeltaMs: z.number().finite().min(-10000).max(10000),
});
const weight = z.strictObject({
  weightType: hcWeightTypeSchema,
  ordinal,
  cohort: z.enum(['warm', 'representative']),
  status: z.enum(['complete', 'missing', 'insufficient-resolution']),
  samples: z.array(sample).max(48),
  statistics: statistics.optional(),
}).refine(row => (row.status === 'complete') === (row.statistics !== undefined));
const production = z.strictObject({
  weightType: hcWeightTypeSchema,
  ordinal,
  variant,
  totalMs: milliseconds,
}).refine(row => row.variant === hcCanonicalVariant[row.weightType]);

const censusWeight = z.strictObject({
  ordinal,
  weightType: hcWeightTypeSchema,
  order: z.enum(['ab', 'ba']),
  r4TotalMs: milliseconds.optional(),
  r8TotalMs: milliseconds.optional(),
});
const census = z.strictObject({
  expectedWeights: z.literal(80),
  dispatches: z.literal(128),
  pairedWeights: z.number().int().min(0).max(80),
  resolvedWeights: z.number().int().min(0).max(80),
  status: z.enum(['complete', 'missing', 'insufficient-resolution']),
  weights: z.array(censusWeight).max(80),
  sums: z.strictObject({ r4Ms: milliseconds, r8Ms: milliseconds }).optional(),
}).refine(value => {
  const paired = value.weights.filter(weight => weight.r4TotalMs !== undefined && weight.r8TotalMs !== undefined);
  const resolved = paired.filter(weight => (weight.r4TotalMs ?? 0) >= 2 && (weight.r8TotalMs ?? 0) >= 2);
  return new Set(value.weights.map(weight => weight.ordinal)).size === value.weights.length
    && value.pairedWeights === paired.length && value.resolvedWeights === resolved.length
    && ((value.status === 'complete') === (value.resolvedWeights === value.expectedWeights && value.sums !== undefined))
    && ((value.status === 'missing') === (value.pairedWeights !== value.expectedWeights))
    && (value.status === 'complete' || value.sums === undefined);
});

export const hcOccupancySchema = z.strictObject({
  source: z.literal('webgpu-pass-timestamps'),
  precision: z.literal('browser-defined'),
  minimumTimedIntervalMs: z.literal(2),
  expectedProductionWeights: z.literal(80),
  productionStatus: z.enum(['complete', 'partial']),
  production: z.array(production).max(80),
  productionTotalMs: z.number().finite().min(0).max(800000).optional(),
  weights: z.array(weight).max(7),
  census: census.optional(),
}).refine(report => (report.weights.length > 0 || report.census !== undefined)
  && new Set(report.production.map(row => row.ordinal)).size === report.production.length
  && (report.productionStatus === 'complete') === (report.production.length === report.expectedProductionWeights
    && report.productionTotalMs !== undefined)
  && (report.productionStatus === 'complete' || report.productionTotalMs === undefined));

export type HcOccupancy = z.infer<typeof hcOccupancySchema>;
export type HcWeightType = z.infer<typeof hcWeightTypeSchema>;
export type HcOccupancyWeight = z.infer<typeof weight>;
export type HcOccupancySample = z.infer<typeof sample>;
export type HcCensusWeight = z.infer<typeof censusWeight>;

// Export internal state and logic used only for testing here. Do not reference these in production logic.
// ESLint-required for TypeScript modules.
export const TEST_ONLY = {
};
