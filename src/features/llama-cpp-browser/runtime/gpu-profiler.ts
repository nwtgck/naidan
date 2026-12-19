import { gpuDistributionRecordSchema, gpuProfileSchema, maximumGpuDecodeTimelineCalls, maximumGpuDistributionRowsPerKind, maximumGpuProfileGroups, maximumPendingGpuProfilePasses, type GpuDistributionRecord, type GpuNativePhases, type GpuProfile, type GpuProfileDistributions, type GpuProfilePhase, type GpuProfileRow, type GpuProfileReadbackRow } from '@/features/llama-cpp-browser/performance/gpu-profile-schema';
import { nativeWindowPhaseSource, type Qwen4WindowPhases } from '@/features/llama-cpp-browser/performance/qwen4-window-phase-schema';
import { HcOccupancyCapture, parseHcPassLabel, type HcPass } from './gpu-hc-occupancy';
import { accumulateGpuNativePhase, nativePhasePrefix } from './gpu-native-phases';
import { beginProductionPassCapture, maximumPendingEarlyDecodePasses, productionPassLabel, wrapProductionPassDevice } from './gpu-production-passes';
import { createPrefillAttribution, nativePrefillPrefix, type ObservedPrefillPass, type PrefillAttribution } from './gpu-prefill-attribution';
import { captureWindowPhase, nativeWindowPhasePrefix } from './gpu-window-phases';

type DistributionCapture = {
  result: GpuProfileDistributions,
  retained: { q4k: number, qsa_t1: number, qsa_t1_topology: number, qsa_prefill_route: number, q4k_coverage: number, qsa_t1_coverage: number, qsa_t1_topology_coverage: number, qsa_prefill_route_coverage: number },
};

type PhaseTimestamps = {
  device: GPUDevice,
  mixedDevices: boolean,
  measuredPasses: number,
  first: bigint,
  last: bigint,
  previousStart: bigint,
  covered: bigint | undefined,
};
type DecodeStep = {
  before: number,
  after?: number,
  succeeded: boolean,
  diagnosticWork?: true,
  earlyDecode: boolean,
  hcPassEpoch: number,
  timestamps?: PhaseTimestamps,
};

type Measurement = {
  open: boolean,
  production: boolean,
  phase: GpuProfilePhase,
  result: GpuProfile,
  groups: Map<string, GpuProfileRow>,
  readbacks: Map<GpuProfilePhase, GpuProfileReadbackRow>,
  phaseTimestamps: Map<GpuProfilePhase, PhaseTimestamps>,
  decodeCalls: number,
  decodeSteps: DecodeStep[],
  hc: HcOccupancyCapture,
  hcPhases: Set<GpuProfilePhase>,
  pendingHcPasses: number,
  pendingEarlyDecodePasses: number,
  hcPassEpoch: number,
  currentDecode?: DecodeStep,
  distributions?: DistributionCapture,
  nativePhases?: GpuNativePhases,
  prefillAttribution?: PrefillAttribution,
  qwen4WindowPhases?: Qwen4WindowPhases,
};
type Sample = {
  owner: Measurement,
  device: GPUDevice,
  phase: GpuProfilePhase,
  shader: string,
  grid?: [number, number, number],
  dispatches: number,
  ambiguous: boolean,
  settled: boolean,
  hcPass?: Exclude<HcPass, { kind: 'warmup' }>,
  decodeStep?: DecodeStep,
  prefill?: ObservedPrefillPass,
  start?: bigint,
  end?: bigint,
};
type Timestamp = { sample: Sample, point: 'start' | 'end' };

function timedHcPass({ pass }: { pass: HcPass | undefined }): Sample['hcPass'] {
  if (!pass) {
    return undefined;
  }
  switch (pass.kind) {
  case 'warmup': return undefined;
  case 'probe': case 'census': case 'production': return pass;
  default: {
    const exhaustive: never = pass;
    throw new Error(String(exhaustive));
  }
  }
}

const hcProfilePassLabels = new Set([
  'profile_hc_k8192_m260_warm_r8',
  'profile_hc_k8192_m260_warm_r4',
  'profile_hc_k8192_m260_aa0_r8',
  'profile_hc_k8192_m260_aa1_r8',
  'profile_hc_k8192_m260_aa2_r8',
  'profile_hc_k8192_m260_aa3_r8',
  'profile_hc_k8192_m260_abba0_r8',
  'profile_hc_k8192_m260_abba1_r4',
  'profile_hc_k8192_m260_abba2_r4',
  'profile_hc_k8192_m260_abba3_r8',
  'profile_hc_k8192_m260_baab0_r4',
  'profile_hc_k8192_m260_baab1_r8',
  'profile_hc_k8192_m260_baab2_r8',
  'profile_hc_k8192_m260_baab3_r4',
]);
let measurement: Measurement | undefined;
// A production call can emit an ordinary decode before it opens the first
// speculative window. Share the reserved pages across the early calls.
const reservedProductionDecodeCalls = 4;

function durationMs({ nanoseconds }: { nanoseconds: bigint }): number | undefined {
  return nanoseconds >= 0n && nanoseconds <= BigInt(Number.MAX_SAFE_INTEGER) ? Number(nanoseconds) / 1000000 : undefined;
}

function completeDecode(step: DecodeStep): step is DecodeStep & { after: number, timestamps: PhaseTimestamps } {
  const { after, timestamps } = step;
  return !step.diagnosticWork && step.succeeded && after !== undefined && timestamps !== undefined && !timestamps.mixedDevices
    && timestamps.measuredPasses === after - step.before && durationMs({ nanoseconds: timestamps.last - timestamps.first }) !== undefined;
}

function decodeTimeline({ current }: { current: Measurement }): GpuProfile['decodeTimeline'] {
  if (!current.decodeSteps.length) {
    return undefined;
  }
  return {
    calls: current.decodeCalls,
    firstCalls: current.decodeSteps.map((step, index) => {
      const previous = current.decodeSteps[index - 1];
      const times = step.timestamps;
      const spanMs = times && !times.mixedDevices && !step.diagnosticWork ? durationMs({ nanoseconds: times.last - times.first }) : undefined;
      const previousGapMs = previous && completeDecode(previous) && completeDecode(step)
        && previous.after === step.before && previous.hcPassEpoch === step.hcPassEpoch && previous.timestamps.device === step.timestamps.device
        ? durationMs({ nanoseconds: step.timestamps.first - previous.timestamps.last }) : undefined;
      return {
        succeeded: step.succeeded,
        observedPasses: (step.after ?? current.result.observedPasses) - step.before,
        measuredPasses: times?.measuredPasses ?? 0,
        spanMs,
        coveredMs: spanMs !== undefined && times?.covered !== undefined ? durationMs({ nanoseconds: times.covered }) : undefined,
        previousGapMs,
      };
    }),
  };
}

/** The worker serializes requests. Encoded samples retain their original owner,
 * so a late readback can never be attributed to the next request or phase. */
export function beginGpuProfileMeasurement() {
  return beginMeasurement({ production: false });
}

export function beginGpuProductionProfileMeasurement() {
  return beginMeasurement({ production: true });
}

function beginMeasurement({ production }: { production: boolean }) {
  if (measurement?.open) {
    measurement.result.instrumentationErrors++;
    measurement.open = false;
  }
  const current: Measurement = {
    open: true,
    production,
    phase: 'other',
    groups: new Map(),
    readbacks: new Map(),
    phaseTimestamps: new Map(),
    decodeCalls: 0,
    decodeSteps: [],
    hc: new HcOccupancyCapture(),
    hcPhases: new Set(),
    pendingHcPasses: 0,
    pendingEarlyDecodePasses: 0,
    hcPassEpoch: 0,
    result: {
      version: 1,
      source: 'webgpu-pass-timestamps',
      status: 'unavailable',
      observedPasses: 0,
      measuredPasses: 0,
      pendingPasses: 0,
      invalidPasses: 0,
      droppedPasses: 0,
      ungroupedPasses: 0,
      ambiguousPasses: 0,
      instrumentationErrors: 0,
      zeroDurationPasses: 0,
      totalGpuMs: 0,
      precision: 'browser-defined',
      rows: [],
    },
  };
  measurement = current;
  const productionCapture = production ? beginProductionPassCapture({
    onDroppedPass() {
      // Count an uncaptured pass at encode time so the enclosing decode call
      // reports its work even after its timestamp pages reach capacity.
      if (current.open) {
        current.result.observedPasses++;
        current.result.droppedPasses++;
      }
    },
  }) : undefined;
  function closeDecodeStep({ succeeded }: { succeeded: boolean }): void {
    const step = current.currentDecode;
    if (step) {
      step.after = current.result.observedPasses;
      step.succeeded = succeeded;
      current.currentDecode = undefined;
      if (step.earlyDecode) {
        productionCapture?.endEarlyDecode({ seal: current.decodeCalls === reservedProductionDecodeCalls });
      }
    }
  }
  let result: GpuProfile | undefined;
  return {
    drain: productionCapture?.drain,
    readScheduleWork: productionCapture?.snapshot,
    enter({ phase }: { phase: GpuProfilePhase }): void {
      if (current.open) {
        current.phase = phase;
      }
    },
    beginDecodeStep(): void {
      if (!current.open) {
        return;
      }
      if (current.currentDecode) {
        closeDecodeStep({ succeeded: false });
        current.result.instrumentationErrors++;
      }
      current.decodeCalls++;
      if (current.decodeSteps.length < maximumGpuDecodeTimelineCalls) {
        const earlyDecode = production && current.decodeCalls <= reservedProductionDecodeCalls;
        if (earlyDecode) {
          productionCapture?.beginEarlyDecode();
        }
        const step = { before: current.result.observedPasses, succeeded: false, hcPassEpoch: current.hcPassEpoch, earlyDecode };
        current.currentDecode = step;
        current.decodeSteps.push(step);
      }
    },
    endDecodeStep: closeDecodeStep,
    finish(): GpuProfile {
      if (result) {
        return result;
      }
      current.open = false;
      if (measurement === current) {
        measurement = undefined;
      }
      const state = current.result;
      if (productionCapture) {
        const capture = productionCapture.finish();
        state.schedule = 'production';
        state.instrumentationErrors += capture.errors;
        state.scheduleWork = productionCapture.snapshot();
      }
      const incompleteReadbacks = [...current.readbacks.values()].some(row => row.pending + row.rejected + row.invalidTimings > 0);
      const partial = incompleteReadbacks || state.pendingPasses + state.invalidPasses + state.droppedPasses + state.ungroupedPasses + state.ambiguousPasses + state.instrumentationErrors > 0;
      const timeline = [...current.phaseTimestamps].flatMap(([phase, times]) => {
        const span = times.last - times.first;
        if (current.hcPhases.has(phase) || times.mixedDevices || span > BigInt(Number.MAX_SAFE_INTEGER)) {
          return [];
        }
        return [{
          phase,
          measuredPasses: times.measuredPasses,
          spanMs: Number(span) / 1000000,
          coveredMs: times.covered === undefined ? undefined : Number(times.covered) / 1000000,
        }];
      });
      const decode = decodeTimeline({ current });
      const hcOccupancy = current.hc.finish();
      result = gpuProfileSchema.parse({
        ...state,
        status: state.measuredPasses === 0 ? 'unavailable' : partial ? 'partial' : 'complete',
        rows: [...current.groups.values()].map(row => ({ ...row, meanPassMs: row.totalGpuMs / row.passes })),
        readbacks: { source: productionCapture ? 'profile-owned-buffer-mapAsync' : 'existing-timestamp-buffer-mapAsync', phaseAt: 'map-request', rows: [...current.readbacks.values()] },
        ...(timeline.length > 0 && { computePassTimeline: timeline }),
        ...(decode && { decodeTimeline: decode }),
        ...(hcOccupancy && { hcOccupancy }),
        ...(current.distributions && { distributions: current.distributions.result }),
        ...(current.prefillAttribution && { prefillAttribution: current.prefillAttribution.finish() }),
        ...(current.nativePhases && { nativePhases: current.nativePhases }),
        ...(current.qwen4WindowPhases && { qwen4WindowPhases: current.qwen4WindowPhases }),
      });
      current.hc.clear();
      current.groups.clear();
      current.readbacks.clear();
      current.phaseTimestamps.clear();
      current.decodeSteps.length = 0;
      current.currentDecode = undefined;
      current.distributions = undefined;
      current.nativePhases = undefined;
      current.prefillAttribution = undefined;
      current.qwen4WindowPhases = undefined;
      return result;
    },
  };
}

export type GpuProfileMeasurement = ReturnType<typeof beginGpuProfileMeasurement>;

/** Native phase lines are emitted before the serial native call returns. */
export function captureGpuNativePhaseLine({ message }: { message: unknown }): boolean {
  if (typeof message !== 'string') {
    return false;
  }
  const current = measurement;
  if (message.startsWith(nativePrefillPrefix)) {
    if (current?.open && current.phase === 'prefill') {
      (current.prefillAttribution ??= createPrefillAttribution()).captureNative({ message });
    }
    return true;
  }
  if (message.startsWith(nativeWindowPhasePrefix)) {
    if (current?.open && current.production && current.phase === 'decode') {
      const capture = current.qwen4WindowPhases ??= {
        source: nativeWindowPhaseSource,
        invalidRecords: 0,
        droppedRecords: 0,
        records: [],
      };
      captureWindowPhase({ capture, message });
    }
    return true;
  }
  if (!message.startsWith(nativePhasePrefix)) {
    return false;
  }
  if (current?.open) {
    const capture = current.nativePhases ??= {
      source: 'webgpu_phase_v1',
      capturedRecords: 0,
      invalidRecords: 0,
      droppedRecords: 0,
      samples: [],
      logits: [],
    };
    accumulateGpuNativePhase({ capture, message, phase: current.phase });
  }
  return true;
}

const nativeDistributionPrefix = 'webgpu_distribution_v1 ';
const nativeQ4Distribution = /^q4k tokens=(\d+) tile=(\d+) slots=(\d+) skipped=(\d+) tiles=(\d+) tiles_1to4=(\d+) max=(\d+) hist=(\d+(?:,\d+){9})$/;
const nativeQsaDistribution = /^qsa_t1 kv=(\d+) tile=(\d+) visible=(\d+) empty=(\d+) mixed=(\d+) full=(\d+)$/;
const nativeQsaT1Topology = /^qsa_t1_topology kv=(\d+) heads=(\d+) reported=(\d+) subgroups=(\d+) active=(\d+) first_lane=(\d+) run=(\d+) full=([01])$/;
const nativeQsaPrefillRoute = /^qsa_prefill_route kv=(\d+) tokens=(\d+) visible=(\d+) visited=(\d+) unsupported=([01]) indexed=([01])$/;
const nativeDistributionCoverage = /^coverage kind=(q4k|qsa_t1|qsa_t1_topology|qsa_prefill_route) seen=(\d+) copied=(\d+) valid=(\d+) duplicate=(\d+) budget=(\d+) unavailable=(\d+)$/;

function parseDistributionLine({ line }: { line: string }): GpuDistributionRecord | undefined {
  const q4 = nativeQ4Distribution.exec(line);
  const qsa = nativeQsaDistribution.exec(line);
  const topology = nativeQsaT1Topology.exec(line);
  const prefillRoute = nativeQsaPrefillRoute.exec(line);
  const coverage = nativeDistributionCoverage.exec(line);
  let record: unknown;
  if (q4?.[0] === line) {
    const [, tokens, tile, slots, skipped, tiles, tilesWithOneToFourSlots, maximumExpertSlots, histogram] = q4;
    record = {
      kind: 'q4k',
      tokens: Number(tokens),
      tile: Number(tile),
      slots: Number(slots),
      skipped: Number(skipped),
      tiles: Number(tiles),
      tilesWithOneToFourSlots: Number(tilesWithOneToFourSlots),
      maximumExpertSlots: Number(maximumExpertSlots),
      expertHistogram: histogram?.split(',').map(Number),
    };
  } else if (qsa?.[0] === line) {
    const [, kv, tile, visible, empty, mixed, full] = qsa;
    record = {
      kind: 'qsa_t1',
      kv: Number(kv),
      tile: Number(tile),
      visible: Number(visible),
      empty: Number(empty),
      mixed: Number(mixed),
      full: Number(full),
    };
  } else if (topology?.[0] === line) {
    const [, kv, heads, reported, subgroups, active, firstLane, run, full] = topology;
    record = {
      kind: 'qsa_t1_topology',
      kv: Number(kv),
      heads: Number(heads),
      reported: Number(reported),
      subgroups: Number(subgroups),
      active: Number(active),
      firstLane: Number(firstLane),
      run: Number(run),
      full: full === '1',
    };
  } else if (prefillRoute?.[0] === line) {
    const [, kv, tokens, visible, visited, unsupported, indexed] = prefillRoute;
    record = {
      kind: 'qsa_prefill_route',
      kv: Number(kv),
      tokens: Number(tokens),
      visible: Number(visible),
      visited: Number(visited),
      unsupported: unsupported === '1',
      indexed: indexed === '1',
    };
  } else if (coverage?.[0] === line) {
    const [, sampleKind, seen, copied, valid, duplicate, budget, unavailable] = coverage;
    record = {
      kind: 'coverage',
      sampleKind,
      seen: Number(seen),
      copied: Number(copied),
      valid: Number(valid),
      duplicate: Number(duplicate),
      budget: Number(budget),
      unavailable: Number(unavailable),
    };
  } else {
    return undefined;
  }
  const parsed = gpuDistributionRecordSchema.safeParse(record);
  return parsed.success ? parsed.data : undefined;
}

/** Consume the reserved native log format only for the active measurement. */
export function captureGpuDistributionLine({ message }: { message: unknown }): boolean {
  if (typeof message !== 'string' || !message.startsWith(nativeDistributionPrefix)) {
    return false;
  }
  const current = measurement;
  if (!current?.open || message.length > 256) {
    return true;
  }
  const record = parseDistributionLine({ line: message.slice(nativeDistributionPrefix.length).replace(/\r?\n$/, '') });
  if (record) {
    const capture = current.distributions ??= {
      result: { source: 'webgpu_distribution_v1', rows: [], droppedRows: 0 },
      retained: { q4k: 0, qsa_t1: 0, qsa_t1_topology: 0, qsa_prefill_route: 0, q4k_coverage: 0, qsa_t1_coverage: 0, qsa_t1_topology_coverage: 0, qsa_prefill_route_coverage: 0 },
    };
    let category: keyof DistributionCapture['retained'];
    switch (record.kind) {
    case 'coverage': category = `${record.sampleKind}_coverage`;
      break;
    case 'q4k':
    case 'qsa_t1':
    case 'qsa_t1_topology':
    case 'qsa_prefill_route': category = record.kind;
      break;
    default: {
      const exhaustive: never = record;
      throw new Error(String(exhaustive));
    }
    }
    if (capture.retained[category] < maximumGpuDistributionRowsPerKind) {
      capture.retained[category]++;
      capture.result.rows.push({ phase: current.phase, record });
    } else {
      capture.result.droppedRows++;
    }
  }
  return true;
}

function facade<T extends object>({ target, overrides }: { target: T, overrides: Partial<T> }): T {
  const methods = new Map<PropertyKey, { original: unknown, bound: unknown }>();
  return new Proxy(target, {
    get(_target, key) {
      if (Object.prototype.hasOwnProperty.call(overrides, key)) {
        return Reflect.get(overrides, key);
      }
      const value: unknown = Reflect.get(target, key, target);
      if (typeof value !== 'function') {
        return value;
      }
      let entry = methods.get(key);
      if (!entry || entry.original !== value) {
        entry = { original: value, bound: value.bind(target) };
        methods.set(key, entry);
      }
      return entry.bound;
    },
    set(_target, key, value) {
      return Reflect.set(target, key, value, target);
    },
  });
}

function observe({ owner = measurement, run }: { owner?: Measurement, run: () => void }): void {
  try {
    run();
  } catch {
    if (owner?.open) {
      owner.result.instrumentationErrors++;
    }
  }
}

function recordInterval({ times, device, start, end }: { times: PhaseTimestamps | undefined, device: GPUDevice, start: bigint, end: bigint }): PhaseTimestamps {
  if (!times) {
    return {
      device,
      mixedDevices: false,
      measuredPasses: 1,
      first: start,
      last: end,
      previousStart: start,
      covered: end - start,
    };
  }
  times.measuredPasses++;
  if (times.device !== device || times.mixedDevices) {
    times.mixedDevices = true;
    return times;
  }
  if (start < times.previousStart) {
    times.covered = undefined;
  } else if (times.covered !== undefined && end > times.last) {
    times.covered += end - (start > times.last ? start : times.last);
  }
  times.previousStart = start;
  times.first = start < times.first ? start : times.first;
  times.last = end > times.last ? end : times.last;
  return times;
}

function completeSample({ sample }: { sample: Sample }): void {
  if (sample.settled || !sample.owner.open || sample.start === undefined || sample.end === undefined) {
    return;
  }
  sample.settled = true;
  const { result, groups } = sample.owner;
  const ns = sample.end - sample.start;
  if (sample.hcPass) {
    sample.owner.hc.record({
      pass: sample.hcPass,
      durationMs: durationMs({ nanoseconds: ns }),
      dispatches: sample.dispatches,
      grid: sample.grid,
      ambiguous: sample.ambiguous,
    });
    switch (sample.hcPass.kind) {
    case 'production': break;
    case 'probe': case 'census':
      sample.owner.pendingHcPasses--;
      return;
    default: {
      const exhaustive: never = sample.hcPass;
      throw new Error(String(exhaustive));
    }
    }
  }
  result.pendingPasses--;
  if (sample.decodeStep?.earlyDecode) {
    sample.owner.pendingEarlyDecodePasses--;
  }
  if (ns < 0n || ns > BigInt(Number.MAX_SAFE_INTEGER) || sample.dispatches === 0) {
    result.invalidPasses++;
    return;
  }
  const elapsedMs = Number(ns) / 1000000;
  result.measuredPasses++;
  if (sample.prefill) {
    sample.owner.prefillAttribution?.measurePass({ sample: sample.prefill, gpuMs: elapsedMs, kernel: sample.ambiguous ? '' : sample.shader });
  }
  result.totalGpuMs += elapsedMs;
  result.zeroDurationPasses += Number(ns === 0n);
  result.ambiguousPasses += Number(sample.ambiguous);
  const { owner, device, phase, start, end, decodeStep } = sample;
  owner.phaseTimestamps.set(phase, recordInterval({ times: owner.phaseTimestamps.get(phase), device, start, end }));
  if (decodeStep) {
    decodeStep.timestamps = recordInterval({ times: decodeStep.timestamps, device, start, end });
  }
  const shader = sample.ambiguous ? '[multiple-pipelines]' : sample.shader;
  const key = JSON.stringify([sample.phase, shader, sample.grid]);
  let row = groups.get(key);
  if (!row) {
    if (groups.size >= maximumGpuProfileGroups) {
      result.ungroupedPasses++;
      return;
    }
    row = { phase: sample.phase, shader, workgroups: sample.grid, passes: 0, dispatches: 0, multiDispatchPasses: 0, totalGpuMs: 0, meanPassMs: 0, minimumPassMs: elapsedMs, maximumPassMs: elapsedMs, zeroDurationPasses: 0 };
    groups.set(key, row);
  }
  row.passes++;
  row.dispatches += sample.dispatches;
  row.multiDispatchPasses += Number(sample.dispatches > 1);
  row.totalGpuMs += elapsedMs;
  row.minimumPassMs = Math.min(row.minimumPassMs, elapsedMs);
  row.maximumPassMs = Math.max(row.maximumPassMs, elapsedMs);
  row.zeroDurationPasses += Number(ns === 0n);
}

/** Observe public WebGPU calls made by the upstream profiling build, not private
 * ggml structures or its destructor log. Only diagnostic-owned MAP_READ buffers
 * get own mapAsync/getMappedRange methods. Their identity and native WebIDL brand stay
 * intact; browser prototypes and other devices are never modified. */
export function createGpuProfileObserver({ now = () => performance.now() }: { now?: () => number } = {}) {
  const queries = new WeakMap<GPUQuerySet, Map<number, Timestamp>>();
  const buffers = new WeakMap<GPUBuffer, Map<number, Timestamp>>();
  const maximumTimestamps = maximumPendingGpuProfilePasses * 2;

  function copyMetadata({ source, sourceOffset, destination, destinationOffset, size }: {
    source?: Map<number, Timestamp>, sourceOffset: number, destination: GPUBuffer, destinationOffset: number, size: number,
  }): void {
    const old = buffers.get(destination);
    const entries = [...(source ?? [])].filter(([offset]) => offset >= sourceOffset && offset + 8 <= sourceOffset + size);
    if (!old && entries.length === 0) {
      return;
    }
    const target = old ?? new Map<number, Timestamp>();
    // Erase overwritten ranges even when their new contents are not timestamps.
    for (const offset of target.keys()) {
      if (offset < destinationOffset + size && offset + 8 > destinationOffset) {
        target.delete(offset);
      }
    }
    for (const [offset, timestamp] of entries) {
      if (target.size >= maximumTimestamps) {
        throw new Error('GPU timestamp metadata capacity exceeded');
      }
      target.set(destinationOffset + offset - sourceOffset, timestamp);
    }
    buffers.set(destination, target);
  }

  function readback({ buffer, offset, range }: { buffer: GPUBuffer, offset: number, range: ArrayBuffer }): void {
    const positions = buffers.get(buffer);
    if (!positions) {
      return;
    }
    const view = new DataView(range);
    for (const [at, timestamp] of positions) {
      if (at < offset || at + 8 > offset + range.byteLength) {
        continue;
      }
      positions.delete(at);
      const sample = timestamp.sample;
      if (!sample.owner.open || sample.settled) {
        continue;
      }
      // Browser timestamp-query values are nanoseconds. Do not read this mapped
      // range again, retain it after unmap, or create another native readback.
      sample[timestamp.point] = view.getBigUint64(at - offset, true);
      completeSample({ sample });
    }
  }

  function mapReadback({ buffer, mapAsync, args }: { buffer: GPUBuffer, mapAsync: GPUBuffer['mapAsync'], args: Parameters<GPUBuffer['mapAsync']> }): Promise<void> {
    const records: { owner: Measurement, row: GpuProfileReadbackRow, start?: number }[] = [];
    function clock(): number | undefined {
      try {
        const value = now();
        return Number.isFinite(value) && value >= 0 ? value : undefined;
      } catch {
        return undefined;
      }
    }
    observe({
      run() {
        const offset = args[1] ?? 0;
        const size = args[2] ?? buffer.size - offset;
        const owners = new Set<Measurement>();
        for (const [at, timestamp] of buffers.get(buffer) ?? []) {
          if (at >= offset && at + 8 <= offset + size && timestamp.sample.owner.open && !timestamp.sample.settled) {
            owners.add(timestamp.sample.owner);
          }
        }
        // No clock, Promise reaction, or result row for an unrelated readback.
        for (const owner of owners) {
          let row = owner.readbacks.get(owner.phase);
          if (!row) {
            row = { phase: owner.phase, requested: 0, completed: 0, rejected: 0, pending: 0, invalidTimings: 0, totalWaitMs: 0, maximumWaitMs: 0 };
            owner.readbacks.set(owner.phase, row);
          }
          row.requested++;
          row.pending++;
          records.push({ owner, row, start: clock() });
        }
      },
    });
    function settle({ rejected }: { rejected: boolean }): void {
      for (const { owner, row, start } of records) {
        if (!owner.open) {
          continue;
        }
        observe({
          owner,
          run() {
            row.pending--;
            if (rejected) {
              row.rejected++;
            } else {
              row.completed++;
            }
            const end = clock();
            const elapsed = start !== undefined && end !== undefined ? end - start : NaN;
            if (!Number.isFinite(elapsed) || elapsed < 0 || !Number.isFinite(row.totalWaitMs + elapsed)) {
              row.invalidTimings++;
              return;
            }
            row.totalWaitMs += elapsed;
            row.maximumWaitMs = Math.max(row.maximumWaitMs, elapsed);
          },
        });
      }
    }
    let promise: Promise<void>;
    try {
      promise = mapAsync(...args);
    } catch (error) {
      settle({ rejected: true });
      throw error;
    }
    if (records.length > 0) {
      observe({
        run() {
          // Return the original native Promise and preserve its rejection. The
          // side reaction observes existing work; it submits/maps/waits nothing.
          void promise.then(() => settle({ rejected: false }), () => settle({ rejected: true }));
        },
      });
    }
    return promise;
  }

  function wrapEncoder({ encoder, device }: { encoder: GPUCommandEncoder, device: GPUDevice }): GPUCommandEncoder {
    return facade({
      target: encoder,
      overrides: {
        beginComputePass(descriptor) {
          const pass = encoder.beginComputePass(descriptor);
          let sample: Sample | undefined;
          let profilePassLabel: string | undefined;
          const owner = measurement;
          observe({
            owner,
            run() {
              // The native bridge uses own plain data properties. Accessors
              // already ran at the WebIDL boundary and must never run again.
              if (descriptor && owner?.open) {
                const prototype = Object.getPrototypeOf(descriptor);
                if (prototype === Object.prototype || prototype === null) {
                  const property = Object.getOwnPropertyDescriptor(descriptor, 'label');
                  if (property && 'value' in property && typeof property.value === 'string') {
                    profilePassLabel = property.value;
                  }
                }
              }
              const hcPass = parseHcPassLabel({ label: profilePassLabel });
              const isProbe = hcPass?.kind === 'probe' || hcPass?.kind === 'census';
              if (owner?.open && (hcPass?.kind === 'warmup' || isProbe)) {
                owner.hcPhases.add(owner.phase);
                owner.hcPassEpoch++;
                if (owner.currentDecode) {
                  owner.currentDecode.diagnosticWork = true;
                }
              }
              // Do not evaluate timestampWrites accessors a second time after
              // WebIDL conversion.
              const property = descriptor && Object.getOwnPropertyDescriptor(descriptor, 'timestampWrites');
              if (!property || !('value' in property)) {
                return;
              }
              const writes = property.value as GPUComputePassTimestampWrites | undefined;
              if (!writes) {
                return;
              }
              const slots = queries.get(writes.querySet) ?? new Map<number, Timestamp>();
              const start = writes.beginningOfPassWriteIndex;
              const end = writes.endOfPassWriteIndex;
              // Reusing query indices outside an active request invalidates old
              // associations too; query slots are not request identities.
              if (start !== undefined) {
                slots.delete(start);
              }
              if (end !== undefined) {
                slots.delete(end);
              }
              queries.set(writes.querySet, slots);
              if (!owner?.open) {
                return;
              }
              if (hcPass && hcPass.kind !== 'warmup') {
                owner.hc.begin({ pass: hcPass });
              }
              if (!isProbe) {
                owner.result.observedPasses++;
              }
              const prefill = !isProbe && owner.phase === 'prefill' && profilePassLabel !== undefined
                ? owner.prefillAttribution?.observePass({ label: profilePassLabel }) : undefined;
              if (start === undefined || end === undefined || start === end) {
                if (!isProbe) {
                  owner.result.invalidPasses++;
                }
                return;
              }
              const decodeStep = isProbe ? undefined : owner.currentDecode;
              const earlyDecode = decodeStep?.earlyDecode === true;
              // Keep the observation budget aligned with the reserved GPU
              // pages so prefilling can use all of its own pending samples.
              const pendingLimitReached = earlyDecode
                ? owner.pendingEarlyDecodePasses >= maximumPendingEarlyDecodePasses
                : owner.result.pendingPasses - owner.pendingEarlyDecodePasses + owner.pendingHcPasses >= maximumPendingGpuProfilePasses;
              if (pendingLimitReached || slots.size + 2 > maximumTimestamps) {
                if (!isProbe) {
                  owner.result.droppedPasses++;
                }
                return;
              }
              sample = {
                owner,
                device,
                phase: owner.phase,
                shader: '[unlabelled]',
                dispatches: 0,
                ambiguous: false,
                settled: false,
                decodeStep,
                hcPass: timedHcPass({ pass: hcPass }),
                prefill,
              };
              if (isProbe) {
                owner.pendingHcPasses++;
              } else {
                owner.result.pendingPasses++;
                if (earlyDecode) {
                  owner.pendingEarlyDecodePasses++;
                }
              }
              slots.set(start, { sample, point: 'start' });
              slots.set(end, { sample, point: 'end' });
            },
          });
          if (!sample) {
            return pass;
          }
          const captured = sample;
          let shader = '[unlabelled]';
          let previousPipelineShader: string | undefined;
          return facade({
            target: pass,
            overrides: {
              setPipeline(pipeline) {
                pass.setPipeline(pipeline);
                observe({
                  owner,
                  run() {
                    shader = pipeline.label.slice(0, 512) || '[unlabelled]';
                  },
                });
              },
              dispatchWorkgroups(...args: Parameters<GPUComputePassEncoder['dispatchWorkgroups']>) {
                pass.dispatchWorkgroups(...args);
                observe({
                  owner,
                  run() {
                    if (profilePassLabel !== productionPassLabel && captured.dispatches > 0 && previousPipelineShader !== shader) {
                      captured.ambiguous = true;
                    }
                    previousPipelineShader = shader;
                    captured.shader = profilePassLabel && (hcProfilePassLabels.has(profilePassLabel) || profilePassLabel === productionPassLabel)
                      ? profilePassLabel : shader;
                    captured.dispatches++;
                    const x = args[0];
                    const y = args[1] ?? 1;
                    const z = args[2] ?? 1;
                    if (captured.dispatches === 1) {
                      captured.grid = [x, y, z];
                    } else if ((captured.hcPass?.kind !== 'probe' && captured.hcPass?.kind !== 'census')
                      || captured.grid?.[0] !== x || captured.grid[1] !== y || captured.grid[2] !== z) {
                      captured.grid = undefined;
                    }
                  },
                });
              },
              dispatchWorkgroupsIndirect(...args: Parameters<GPUComputePassEncoder['dispatchWorkgroupsIndirect']>) {
                pass.dispatchWorkgroupsIndirect(...args);
                observe({
                  owner,
                  run() {
                    if (profilePassLabel !== productionPassLabel && captured.dispatches > 0 && previousPipelineShader !== shader) {
                      captured.ambiguous = true;
                    }
                    previousPipelineShader = shader;
                    captured.shader = profilePassLabel && (hcProfilePassLabels.has(profilePassLabel) || profilePassLabel === productionPassLabel)
                      ? profilePassLabel : shader;
                    captured.dispatches++;
                    captured.grid = undefined;
                  },
                });
              },
            },
          });
        },
        resolveQuerySet(...args: Parameters<GPUCommandEncoder['resolveQuerySet']>) {
          encoder.resolveQuerySet(...args);
          observe({
            run() {
              const [querySet, first, count, target, offset] = args;
              const timestamps = new Map<number, Timestamp>();
              for (const [index, timestamp] of queries.get(querySet) ?? []) {
                if (index >= first && index < first + count) {
                  timestamps.set((index - first) * 8, timestamp);
                }
              }
              copyMetadata({ source: timestamps, sourceOffset: 0, destination: target, destinationOffset: offset, size: count * 8 });
            },
          });
        },
        copyBufferToBuffer(...args: [GPUBuffer, GPUBuffer, GPUSize64?] | [GPUBuffer, GPUSize64, GPUBuffer, GPUSize64, GPUSize64?]) {
          Reflect.apply(encoder.copyBufferToBuffer, encoder, args);
          observe({
            run() {
              const source = args[0];
              const from = typeof args[1] === 'number' ? args[1] : 0;
              const target = typeof args[1] === 'number' ? args[2] as GPUBuffer : args[1];
              const to = typeof args[1] === 'number' ? args[3] ?? 0 : 0;
              const size = (typeof args[1] === 'number' ? args[4] : args[2] as number | undefined) ?? source.size - from;
              copyMetadata({ source: buffers.get(source), sourceOffset: from, destination: target, destinationOffset: to, size });
            },
          });
        },
      },
    });
  }
  return {
    wrapDevice({ device }: { device: GPUDevice }): GPUDevice {
      return facade({
        target: device,
        overrides: {
          createCommandEncoder(...args: Parameters<GPUDevice['createCommandEncoder']>) {
            const encoder = device.createCommandEncoder(...args);
            return wrapEncoder({ encoder, device });
          },
          createBuffer(...args: Parameters<GPUDevice['createBuffer']>) {
            const buffer = device.createBuffer(...args);
            observe({
              run() {
                // MAP_READ is a stable WebGPU flag (0x0001). Reading buffer.usage
                // avoids evaluating descriptor getters again. Never wrap weights.
                if (!(buffer.usage & 0x0001)) {
                  return;
                }
                const getMappedRange = buffer.getMappedRange.bind(buffer);
                Object.defineProperty(buffer, 'getMappedRange', {
                  configurable: true,
                  writable: true,
                  value(...args: Parameters<GPUBuffer['getMappedRange']>): ArrayBuffer {
                    const range = getMappedRange(...args);
                    observe({
                      run() {
                        readback({ buffer, offset: args[0] ?? 0, range });
                      },
                    });
                    return range;
                  },
                });
                // Keep timestamp collection working if this optional hook is
                // unavailable on a particular native buffer implementation.
                const mapAsync = buffer.mapAsync.bind(buffer);
                Object.defineProperty(buffer, 'mapAsync', {
                  configurable: true,
                  writable: true,
                  value(...args: Parameters<GPUBuffer['mapAsync']>): Promise<void> {
                    return mapReadback({ buffer, mapAsync, args });
                  },
                });
              },
            });
            return buffer;
          },
        },
      });
    },
  };
}

export function createGpuProductionProfileObserver() {
  const observer = createGpuProfileObserver();
  return {
    wrapDevice({ device }: { device: GPUDevice }): GPUDevice {
      return wrapProductionPassDevice({ device: observer.wrapDevice({ device }), facade });
    },
  };
}

export const TEST_ONLY = {
};
