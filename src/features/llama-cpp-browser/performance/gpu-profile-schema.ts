import { z } from 'zod';
import { gpuPrefillAttributionSchema } from './gpu-prefill-attribution-schema';
import { hcOccupancySchema } from './hc-occupancy-schema';
import { qwen4WindowPhasesSchema } from './qwen4-window-phase-schema';

export const gpuProfilePhaseSchema = z.enum(['prefill', 'decode', 'checkpoint', 'other']);
export type GpuProfilePhase = z.infer<typeof gpuProfilePhaseSchema>;
export const maximumGpuProfileGroups = 1024;
export const maximumPendingGpuProfilePasses = 4096;
export const maximumGpuDecodeTimelineCalls = 128;
const count = z.number().int().nonnegative().max(Number.MAX_SAFE_INTEGER);
const milliseconds = z.number().finite().nonnegative();
const expertCount = count.max(256);
const routedSlots = count.max(1024);
const kvRows = count.max(32768);
const nativeCount = count.max(0xffffffff);
export const maximumGpuDistributionRowsPerKind = 64;

export const gpuDistributionRecordSchema = z.discriminatedUnion('kind', [
  z.strictObject({
    kind: z.literal('q4k'),
    tokens: count.min(2).max(128),
    tile: count.min(1).max(128),
    slots: routedSlots,
    skipped: routedSlots,
    tiles: count.max(280),
    tilesWithOneToFourSlots: count.max(280),
    maximumExpertSlots: routedSlots,
    expertHistogram: z.tuple([expertCount, expertCount, expertCount, expertCount, expertCount,
      expertCount, expertCount, expertCount, expertCount, expertCount]),
  }).refine(row => row.slots + row.skipped === row.tokens * 8 && row.tiles <= row.slots
    && row.tilesWithOneToFourSlots <= row.tiles && row.maximumExpertSlots <= row.slots
    && row.expertHistogram.reduce((total, experts) => total + experts, 0) === 256),
  z.strictObject({
    kind: z.literal('qsa_t1'),
    kv: kvRows.min(16384).multipleOf(2),
    tile: count.min(1).max(32),
    visible: kvRows,
    empty: kvRows,
    mixed: kvRows,
    full: kvRows,
  }).refine(row => row.visible <= row.kv && row.empty + row.mixed + row.full === Math.ceil(row.kv / row.tile)),
  z.strictObject({
    kind: z.literal('qsa_t1_topology'),
    kv: nativeCount.min(8192),
    heads: z.literal([2, 4, 8, 16]),
    reported: z.literal([1, 2, 4, 8, 16, 32, 64, 128]),
    subgroups: nativeCount.min(1),
    active: count.min(1).max(32),
    firstLane: count.max(127),
    run: count.min(1).max(32),
    full: z.boolean(),
  }).refine(row => {
    if (row.active > row.reported || row.run > row.active || row.firstLane + row.run > row.reported) {
      return false;
    }
    if (row.heads !== 16) {
      // Older ZIPs store the per-workgroup head count and the power-of-two run.
      return row.kv <= 32768 && (row.reported === 16 || row.reported === 32) && [1, 2, 4, 8, 16, 32].includes(row.run)
        && row.full === (row.subgroups === 1 && row.active === row.reported && row.firstLane === 0 && row.run === row.reported);
    }
    const otherSubgroups = row.subgroups - 1;
    const otherInvocations = 32 - row.active;
    return row.subgroups <= 32 && row.run <= 32 - row.firstLane % 32
      && otherSubgroups <= otherInvocations && otherInvocations <= otherSubgroups * row.reported
      && row.full === (row.subgroups === 1 && row.reported === 32);
  }),
  z.strictObject({
    kind: z.literal('qsa_prefill_route'),
    kv: kvRows.min(8192),
    tokens: count.min(32).max(128),
    visible: count,
    visited: count,
    unsupported: z.boolean(),
    indexed: z.boolean(),
  }).refine(row => row.visible <= row.visited && row.visited <= Math.ceil(row.tokens / 4) * row.kv
    && (!row.indexed || (!row.unsupported && row.visited > 0 && 4 * row.visible <= 3 * row.visited))),
  z.strictObject({
    kind: z.literal('coverage'),
    sampleKind: z.enum(['q4k', 'qsa_t1', 'qsa_t1_topology', 'qsa_prefill_route']),
    seen: nativeCount.min(1),
    copied: nativeCount.max(4),
    valid: nativeCount.max(4),
    duplicate: nativeCount,
    budget: nativeCount,
    unavailable: nativeCount,
  }).refine(row => row.seen === row.copied + row.duplicate + row.budget + row.unavailable && row.valid <= row.copied
    && (row.sampleKind === 'q4k' || (row.copied <= 1 && row.duplicate === 0))),
]);

export type GpuDistributionRecord = z.infer<typeof gpuDistributionRecordSchema>;
const gpuProfileDistributionsSchema = z.strictObject({
  source: z.literal('webgpu_distribution_v1'),
  droppedRows: count,
  rows: z.array(z.strictObject({
    phase: gpuProfilePhaseSchema,
    record: gpuDistributionRecordSchema,
  })).min(1).max(8 * maximumGpuDistributionRowsPerKind),
});
export type GpuProfileDistributions = z.infer<typeof gpuProfileDistributionsSchema>;

export const gpuProfileRowSchema = z.object({
  phase: gpuProfilePhaseSchema,
  shader: z.string().min(1).max(512),
  // A pass can contain several native dispatches after grid splitting. In that
  // case no single grid or individual-dispatch latency is claimed.
  workgroups: z.tuple([count, count, count]).optional(),
  passes: count,
  dispatches: count,
  multiDispatchPasses: count,
  totalGpuMs: milliseconds,
  meanPassMs: milliseconds,
  minimumPassMs: milliseconds,
  maximumPassMs: milliseconds,
  zeroDurationPasses: count,
}).strict();
export const gpuProfileReadbackRowSchema = z.object({
  // Phase at the existing map request, not the timestamp's encoding phase.
  phase: gpuProfilePhaseSchema,
  requested: count,
  completed: count,
  rejected: count,
  pending: count,
  invalidTimings: count,
  totalWaitMs: milliseconds,
  maximumWaitMs: milliseconds,
}).strict();
export type GpuProfileReadbackRow = z.infer<typeof gpuProfileReadbackRowSchema>;
export const maximumGpuNativePhaseRecords = 4096;
export const gpuNativeSampleRouteSchema = z.enum(['backend', 'raw', 'grammar', 'full']);
export const grammarRankUnavailableSchema = z.enum(['too-few', 'tied', 'nonfinite', 'reordered', 'waiting', 'unavailable']);
const grammarRankBucketSchema = z.enum(['le-64', 'le-128', 'le-256', 'le-512', 'le-1024', 'over-1024', ...grammarRankUnavailableSchema.options]);
export type GrammarRankBucket = z.infer<typeof grammarRankBucketSchema>;
const nativePhaseCalls = count.min(1).max(maximumGpuNativePhaseRecords);
const gpuNativePhasesSchema = z.strictObject({
  source: z.literal('webgpu_phase_v1'),
  capturedRecords: count.max(maximumGpuNativePhaseRecords),
  invalidRecords: count,
  droppedRecords: count,
  samples: z.array(z.strictObject({
    route: gpuNativeSampleRouteSchema,
    calls: nativePhaseCalls,
    syncUs: count,
    prepareUs: count,
    applyUs: count,
    acceptUs: count,
    grammarApplyUs: count,
    grammarAcceptUs: count,
    grammarCalls: count,
  })).max(gpuNativeSampleRouteSchema.options.length),
  logits: z.array(z.strictObject({
    phase: gpuProfilePhaseSchema,
    host: z.boolean(),
    calls: nativePhaseCalls,
    bytes: count,
    requestUs: count,
  })).max(2 * gpuProfilePhaseSchema.options.length),
  grammarRanks: z.array(z.strictObject({
    bucket: grammarRankBucketSchema,
    calls: nativePhaseCalls,
    eligibleTotal: count,
    maximumRequired: count,
    observeUs: count,
  })).max(grammarRankBucketSchema.options.length).optional(),
}).refine(value => value.samples.reduce((sum, row) => sum + row.calls, 0)
  + value.logits.reduce((sum, row) => sum + row.calls, 0)
  + (value.grammarRanks?.reduce((sum, row) => sum + row.calls, 0) ?? 0) === value.capturedRecords
  && new Set(value.samples.map(row => row.route)).size === value.samples.length
  && new Set(value.logits.map(row => `${row.phase}:${row.host}`)).size === value.logits.length
  && new Set(value.grammarRanks?.map(row => row.bucket)).size === (value.grammarRanks?.length ?? 0));
export type GpuNativePhases = z.infer<typeof gpuNativePhasesSchema>;
const gpuProfileComputePassTimelineRowSchema = z.strictObject({
  phase: gpuProfilePhaseSchema,
  measuredPasses: count.min(1),
  spanMs: milliseconds,
  // Union of captured pass intervals when their starts were read in order.
  coveredMs: milliseconds.optional(),
}).refine(row => row.coveredMs === undefined || row.coveredMs <= row.spanMs);
const gpuDecodeTimelineRowSchema = z.strictObject({
  succeeded: z.boolean(),
  observedPasses: count,
  measuredPasses: count,
  spanMs: milliseconds.optional(),
  coveredMs: milliseconds.optional(),
  previousGapMs: milliseconds.optional(),
}).refine(row => row.measuredPasses <= row.observedPasses
  && (row.spanMs === undefined || row.measuredPasses > 0)
  && (row.coveredMs === undefined || (row.spanMs !== undefined && row.coveredMs <= row.spanMs))
  && (row.previousGapMs === undefined || (row.succeeded && row.spanMs !== undefined && row.measuredPasses === row.observedPasses)));
const gpuDecodeTimelineSchema = z.strictObject({
  calls: count.min(1),
  firstCalls: z.array(gpuDecodeTimelineRowSchema).min(1).max(maximumGpuDecodeTimelineCalls),
}).refine(timeline => timeline.firstCalls.length === Math.min(timeline.calls, maximumGpuDecodeTimelineCalls)
  && timeline.firstCalls.every((row, index, calls) => {
    if (row.previousGapMs === undefined) {
      return true;
    }
    const previous = calls[index - 1];
    return previous?.succeeded && previous.spanMs !== undefined && previous.observedPasses === previous.measuredPasses;
  }));
export const gpuProfileSchema = z.object({
  version: z.literal(1),
  source: z.literal('webgpu-pass-timestamps'),
  schedule: z.literal('production').optional(),
  scheduleWork: z.strictObject({
    commandBuffers: count,
    computePasses: count,
    copyBytes: count,
    unknownCopySizes: count,
    mapRequests: count,
    unobservedMapBuffers: count,
  }).optional(),
  status: z.enum(['complete', 'partial', 'unavailable']),
  // Both schedules retain pass timestamps, with different readback sources.
  observedPasses: count,
  measuredPasses: count,
  pendingPasses: count,
  invalidPasses: count,
  droppedPasses: count,
  ungroupedPasses: count,
  ambiguousPasses: count,
  instrumentationErrors: count,
  zeroDurationPasses: count,
  totalGpuMs: milliseconds,
  precision: z.literal('browser-defined'),
  rows: z.array(gpuProfileRowSchema).max(maximumGpuProfileGroups),
  // Optional so older profiling archives remain valid. This host interval
  // includes GPU completion and Promise delivery; it is not GPU idle time.
  readbacks: z.object({
    source: z.enum(['existing-timestamp-buffer-mapAsync', 'profile-owned-buffer-mapAsync']),
    phaseAt: z.literal('map-request'),
    rows: z.array(gpuProfileReadbackRowSchema).max(4),
  }).strict().optional(),
  computePassTimeline: z.array(gpuProfileComputePassTimelineRowSchema).min(1).max(gpuProfilePhaseSchema.options.length)
    .refine(rows => new Set(rows.map(row => row.phase)).size === rows.length).optional(),
  decodeTimeline: gpuDecodeTimelineSchema.optional(),
  distributions: gpuProfileDistributionsSchema.optional(),
  prefillAttribution: gpuPrefillAttributionSchema.optional(),
  hcOccupancy: hcOccupancySchema.optional(),
  nativePhases: gpuNativePhasesSchema.optional(),
  qwen4WindowPhases: qwen4WindowPhasesSchema.optional(),
}).strict().refine(profile => (profile.computePassTimeline?.reduce((total, row) => total + row.measuredPasses, 0) ?? 0)
  <= profile.measuredPasses
  && (profile.qwen4WindowPhases === undefined || profile.schedule === 'production')
  && (profile.decodeTimeline?.firstCalls.reduce((total, row) => total + row.observedPasses, 0) ?? 0) <= profile.observedPasses
  && (profile.decodeTimeline?.firstCalls.reduce((total, row) => total + row.measuredPasses, 0) ?? 0) <= profile.measuredPasses
  && (profile.prefillAttribution?.passes.reduce((total, row) => total + row.observedPasses, 0) ?? 0) <= profile.observedPasses
  && (profile.prefillAttribution?.passes.reduce((total, row) => total + row.measuredPasses, 0) ?? 0) <= profile.measuredPasses);
export type GpuProfile = z.infer<typeof gpuProfileSchema>;
export type GpuProfileRow = z.infer<typeof gpuProfileRowSchema>;

export const TEST_ONLY = {
};
