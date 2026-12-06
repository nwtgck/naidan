import { z } from 'zod';
import { gpuNativeSampleRouteSchema, grammarRankUnavailableSchema, maximumGpuNativePhaseRecords, type GpuNativePhases, type GpuProfilePhase, type GrammarRankBucket } from '@/features/llama-cpp-browser/performance/gpu-profile-schema';

export const nativePhasePrefix = 'webgpu_phase_v1 ';
const nativeSample = /^sample route=(backend|raw|grammar|full) sync_us=(\d+) prepare_us=(\d+) apply_us=(\d+) accept_us=(\d+) grammar_apply_us=(\d+) grammar_accept_us=(\d+) grammar_calls=(\d+)$/;
const nativeLogits = /^logits host=([01]) bytes=(\d+) request_us=(\d+)$/;
const grammarRank = /^grammar-rank result=([a-z-]+) eligible=(\d+) required=(\d+) observe_us=(\d+)$/;
const maximumNativePhaseLineLength = 256;
// Each value must remain exact when summed across the entire record budget.
const nativePhaseValue = z.number().int().nonnegative().max(Math.floor(Number.MAX_SAFE_INTEGER / maximumGpuNativePhaseRecords));
const grammarRankRecord = {
  kind: z.literal('grammar-rank'),
  observeUs: nativePhaseValue,
};
const nativePhaseRecordSchema = z.union([
  z.strictObject({
    kind: z.literal('sample'),
    route: gpuNativeSampleRouteSchema,
    syncUs: nativePhaseValue,
    prepareUs: nativePhaseValue,
    applyUs: nativePhaseValue,
    acceptUs: nativePhaseValue,
    grammarApplyUs: nativePhaseValue,
    grammarAcceptUs: nativePhaseValue,
    grammarCalls: nativePhaseValue,
  }),
  z.strictObject({
    kind: z.literal('logits'),
    host: z.boolean(),
    bytes: nativePhaseValue,
    requestUs: nativePhaseValue,
  }),
  z.strictObject({
    ...grammarRankRecord,
    result: z.literal('rank'),
    eligible: nativePhaseValue.min(40),
    required: nativePhaseValue.min(40),
  }),
  z.strictObject({
    ...grammarRankRecord,
    result: grammarRankUnavailableSchema,
    eligible: nativePhaseValue,
    required: z.literal(0),
  }),
]);

function rankBucket({ required }: { required: number }): GrammarRankBucket {
  if (required <= 64) {
    return 'le-64';
  }
  if (required <= 128) {
    return 'le-128';
  }
  if (required <= 256) {
    return 'le-256';
  }
  if (required <= 512) {
    return 'le-512';
  }
  return required <= 1024 ? 'le-1024' : 'over-1024';
}

function parseNativePhaseLine({ message }: { message: string }): z.infer<typeof nativePhaseRecordSchema> | undefined {
  if (message.length > maximumNativePhaseLineLength) {
    return undefined;
  }
  const line = message.slice(nativePhasePrefix.length).replace(/\r?\n$/, '');
  const sample = nativeSample.exec(line);
  const logits = nativeLogits.exec(line);
  const rank = grammarRank.exec(line);
  let record: unknown;
  if (sample?.[0] === line) {
    const [, route, sync, prepare, apply, accept, grammarApply, grammarAccept, grammarCalls] = sample;
    record = {
      kind: 'sample',
      route,
      syncUs: Number(sync),
      prepareUs: Number(prepare),
      applyUs: Number(apply),
      acceptUs: Number(accept),
      grammarApplyUs: Number(grammarApply),
      grammarAcceptUs: Number(grammarAccept),
      grammarCalls: Number(grammarCalls),
    };
  } else if (logits?.[0] === line) {
    const [, host, bytes, request] = logits;
    record = { kind: 'logits', host: host === '1', bytes: Number(bytes), requestUs: Number(request) };
  } else if (rank?.[0] === line) {
    const [, result, eligible, required, observeUs] = rank;
    record = { kind: 'grammar-rank', result, eligible: Number(eligible), required: Number(required), observeUs: Number(observeUs) };
  } else {
    return undefined;
  }
  const parsed = nativePhaseRecordSchema.safeParse(record);
  return parsed.success ? parsed.data : undefined;
}

export function accumulateGpuNativePhase({ capture, message, phase }: {
  capture: GpuNativePhases,
  message: string,
  phase: GpuProfilePhase,
}): void {
  if (capture.capturedRecords >= maximumGpuNativePhaseRecords) {
    capture.droppedRecords = Math.min(Number.MAX_SAFE_INTEGER, capture.droppedRecords + 1);
    return;
  }
  const record = parseNativePhaseLine({ message });
  if (!record) {
    capture.invalidRecords = Math.min(Number.MAX_SAFE_INTEGER, capture.invalidRecords + 1);
    return;
  }
  capture.capturedRecords++;
  switch (record.kind) {
  case 'sample': {
    const { kind: _kind, route, ...timing } = record;
    const row = capture.samples.find(sample => sample.route === route);
    if (row) {
      row.calls++;
      row.syncUs += timing.syncUs;
      row.prepareUs += timing.prepareUs;
      row.applyUs += timing.applyUs;
      row.acceptUs += timing.acceptUs;
      row.grammarApplyUs += timing.grammarApplyUs;
      row.grammarAcceptUs += timing.grammarAcceptUs;
      row.grammarCalls += timing.grammarCalls;
    } else {
      capture.samples.push({ route, calls: 1, ...timing });
    }
    break;
  }
  case 'logits': {
    const { host, bytes, requestUs } = record;
    const row = capture.logits.find(logits => logits.phase === phase && logits.host === host);
    if (row) {
      row.calls++;
      row.bytes += bytes;
      row.requestUs += requestUs;
    } else {
      capture.logits.push({ phase, host, calls: 1, bytes, requestUs });
    }
    break;
  }
  case 'grammar-rank': {
    const { result, eligible, required, observeUs } = record;
    const bucket = (() => {
      switch (result) {
      case 'rank': return rankBucket({ required });
      case 'too-few':
      case 'tied':
      case 'nonfinite':
      case 'reordered':
      case 'waiting':
      case 'unavailable': return result;
      default: {
        const exhaustive: never = result;
        throw new Error(String(exhaustive));
      }
      }
    })();
    const ranks = capture.grammarRanks ??= [];
    const row = ranks.find(entry => entry.bucket === bucket);
    if (row) {
      row.calls++;
      row.eligibleTotal += eligible;
      row.maximumRequired = Math.max(required, row.maximumRequired);
      row.observeUs += observeUs;
    } else {
      ranks.push({ bucket, calls: 1, eligibleTotal: eligible, maximumRequired: required, observeUs });
    }
    break;
  }
  default: {
    const exhaustive: never = record;
    throw new Error(String(exhaustive));
  }
  }
}

export const TEST_ONLY = {
};
