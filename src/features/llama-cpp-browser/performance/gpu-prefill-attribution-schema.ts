import { z } from 'zod';

const u32 = z.number().int().min(0).max(0xffffffff);
const nonzero = u32.min(1);
const count = z.number().int().nonnegative().max(Number.MAX_SAFE_INTEGER);
const positionBucket = z.enum(['0-4k', '4-8k', '8-16k', '16k+']);
const queryBucket = z.enum(['1-32', '33-64', '65-128', '129+']);
export const prefillStage = z.enum([
  'qsa-index', 'qsa-select', 'qsa-finite', 'qsa-attention', 'qsa-reduce',
  'expert-route', 'expert-gate-up', 'expert-down', 'expert-shared',
  'hc-down', 'hc-up', 'hc-mix',
]);
export const prefillRoute = z.enum([
  'backend', 'dense-geometry', 'dense-resource', 'gpu-selector',
  'conditional-dense', 'conditional-indexed', 'conditional-finite-replay', 'indexed', 'dense-admission', 'dense-binding',
]);

const tensor = z.strictObject({ type: u32.max(255), shape: z.tuple([nonzero, nonzero, nonzero, nonzero]) });
export const gpuPrefillPassSchema = z.strictObject({
  ubatch: nonzero,
  position: u32,
  tokens: nonzero,
  layer: u32.max(65535),
  kv: u32,
  operation: nonzero,
  stage: prefillStage,
  route: prefillRoute,
  input: tensor,
  output: tensor,
});
export type GpuPrefillPass = z.infer<typeof gpuPrefillPassSchema>;

const passBucket = z.strictObject({
  position: positionBucket,
  query: queryBucket,
  stage: prefillStage,
  route: prefillRoute,
  observedPasses: count.min(1),
  measuredPasses: count,
  gpuMs: z.number().finite().nonnegative(),
}).refine(row => row.measuredPasses <= row.observedPasses && (row.measuredPasses > 0 || row.gpuMs === 0));

const ubatchBucket = z.strictObject({
  position: positionBucket,
  query: queryBucket,
  ubatches: count.min(1),
  reusedGraphs: count,
  graphBuildUs: count,
  graphAllocUs: count,
  graphWallUs: count,
  encodeUs: count,
  pipelines: count,
  pipelineUs: count,
  succeeded: count,
}).refine(row => row.reusedGraphs <= row.ubatches && row.succeeded <= row.ubatches);

const selectorBucket = z.strictObject({
  position: positionBucket,
  query: queryBucket,
  samples: count.min(1),
  indexed: count,
  unsupported: count,
  noVisitedRows: count,
  denseByDensity: count,
  visibleRows: count,
  visitedRows: count,
}).refine(row => row.indexed + row.unsupported + row.noVisitedRows + row.denseByDensity === row.samples
  && row.visibleRows <= row.visitedRows);

const selectorExample = z.strictObject({
  call: count.min(1),
  ubatch: nonzero,
  position: u32,
  tokens: nonzero.min(32).max(128),
  layer: u32.max(65535),
  kv: u32.min(8192).max(32768),
  visibleRows: u32,
  visitedRows: u32,
  unsupported: z.boolean(),
  indexed: z.boolean(),
}).refine(row => row.visibleRows <= row.visitedRows && row.visitedRows <= Math.ceil(row.tokens / 4) * row.kv
  && row.indexed === (!row.unsupported && row.visitedRows > 0 && 4 * row.visibleRows <= 3 * row.visitedRows));

const example = gpuPrefillPassSchema.extend({
  call: count.min(1),
  kernel: z.string().regex(/^[a-zA-Z0-9_.-]{1,128}$/),
});
const groups = positionBucket.options.length * queryBucket.options.length;
export const gpuPrefillAttributionSchema = z.strictObject({
  source: z.literal('bicore-prefill-v1'),
  calls: count,
  invalidRecords: count,
  passes: z.array(passBucket).max(groups * prefillStage.options.length * prefillRoute.options.length),
  ubatches: z.array(ubatchBucket).max(groups),
  selectors: z.array(selectorBucket).max(groups),
  selectorExamples: z.array(selectorExample).max(positionBucket.options.length),
  examples: z.array(example).max(positionBucket.options.length * prefillStage.options.length * prefillRoute.options.length),
}).refine(result =>
  new Set(result.passes.map(row => [row.position, row.query, row.stage, row.route].join('/'))).size === result.passes.length
  && new Set(result.ubatches.map(row => [row.position, row.query].join('/'))).size === result.ubatches.length
  && new Set(result.selectors.map(row => [row.position, row.query].join('/'))).size === result.selectors.length
  && new Set(result.selectorExamples.map(row => prefillPositionBucket({ position: row.position }))).size === result.selectorExamples.length
  && new Set(result.examples.map(row => [prefillPositionBucket({ position: row.position }), row.stage, row.route].join('/'))).size === result.examples.length
  && (result.calls > 0 || result.passes.length + result.ubatches.length + result.selectors.length + result.selectorExamples.length + result.examples.length === 0),
);
export type GpuPrefillAttribution = z.infer<typeof gpuPrefillAttributionSchema>;

export function prefillPositionBucket({ position }: { position: number }): z.infer<typeof positionBucket> {
  return position < 4096 ? '0-4k' : position < 8192 ? '4-8k' : position < 16384 ? '8-16k' : '16k+';
}

export function prefillQueryBucket({ tokens }: { tokens: number }): z.infer<typeof queryBucket> {
  return tokens <= 32 ? '1-32' : tokens <= 64 ? '33-64' : tokens <= 128 ? '65-128' : '129+';
}

// Export internal state and logic used only for testing here. Do not reference these in production logic.
// ESLint-required for TypeScript modules.
export const TEST_ONLY = {
};
