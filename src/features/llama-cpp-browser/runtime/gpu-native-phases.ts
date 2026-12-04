import { z } from 'zod';
import { gpuNativeSampleRouteSchema, maximumGpuNativePhaseRecords, type GpuNativePhases, type GpuProfilePhase } from '@/features/llama-cpp-browser/performance/gpu-profile-schema';

export const nativePhasePrefix = 'webgpu_phase_v1 ';
const nativeSample = /^sample route=(backend|raw|grammar|full) sync_us=(\d+) prepare_us=(\d+) apply_us=(\d+) accept_us=(\d+) grammar_apply_us=(\d+) grammar_accept_us=(\d+) grammar_calls=(\d+)$/;
const nativeLogits = /^logits host=([01]) bytes=(\d+) request_us=(\d+)$/;
const maximumNativePhaseLineLength = 256;
// Each value must remain exact when summed across the entire record budget.
const nativePhaseValue = z.number().int().nonnegative().max(Math.floor(Number.MAX_SAFE_INTEGER / maximumGpuNativePhaseRecords));
const nativePhaseRecordSchema = z.discriminatedUnion('kind', [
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
]);

function parseNativePhaseLine({ message }: { message: string }): z.infer<typeof nativePhaseRecordSchema> | undefined {
  if (message.length > maximumNativePhaseLineLength) {
    return undefined;
  }
  const line = message.slice(nativePhasePrefix.length).replace(/\r?\n$/, '');
  const sample = nativeSample.exec(line);
  const logits = nativeLogits.exec(line);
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
  default: {
    const exhaustive: never = record;
    throw new Error(String(exhaustive));
  }
  }
}

export const TEST_ONLY = {
};
