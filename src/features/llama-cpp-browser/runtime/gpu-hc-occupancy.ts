import { hcCanonicalVariant, hcGridWidth, type HcCensusWeight, type HcOccupancy, type HcOccupancySample, type HcOccupancyWeight, type HcWeightType } from '@/features/llama-cpp-browser/performance/hc-occupancy-schema';

const minimumTimedIntervalMs = 2;
const maximumTimedIntervalMs = 10000;
const expectedProductionWeights = 80;
const probeLevels = [16, 32, 64, 128] as const;
const sequences = ['aa', 'abba', 'baab'] as const;
const probeVariants = {
  aa: ['r8', 'r8', 'r8', 'r8'],
  abba: ['r8', 'r4', 'r4', 'r8'],
  baab: ['r4', 'r8', 'r8', 'r4'],
} as const;
const indexes = [0, 1, 2, 3] as const;
const censusDispatches = 128;
const representativeOrdinals = new Set([2, 3, 38, 39, 78, 79]);

type Variant = HcOccupancySample['variant'];
type Weight = Pick<HcOccupancyWeight, 'weightType' | 'ordinal'>;
type Cohort = HcOccupancyWeight['cohort'];
type Probe = Weight & Pick<HcOccupancySample, 'sequence' | 'index' | 'variant' | 'dispatches'> & { kind: 'probe', cohort: Cohort };
type Census = Weight & { kind: 'census', order: HcCensusWeight['order'], variant: Variant };
type Production = Weight & { kind: 'production', variant: Variant };
export type HcPass = Probe | Production | Census | { kind: 'warmup' };

function matchWeightType({ input }: { input: string | undefined }): HcWeightType | undefined {
  return input === 'bf16' || input === 'q8_0' ? input : undefined;
}

function matchOrdinal({ input }: { input: string | undefined }): number | undefined {
  if (input === undefined) {
    return undefined;
  }
  const ordinal = Number(input);
  return Number.isInteger(ordinal) && ordinal >= 0 && ordinal < expectedProductionWeights ? ordinal : undefined;
}

export function parseHcPassLabel({ label }: { label: unknown }): HcPass | undefined {
  if (typeof label !== 'string' || !label.startsWith('profile_hc_v2_') || label.length > 80) {
    return undefined;
  }
  if (label === 'profile_hc_v2_warmup') {
    return { kind: 'warmup' };
  }
  const production = /^profile_hc_v2_(bf16|q8_0)_canonical_(0|[1-9]\d?)_(r4|r8)$/.exec(label);
  if (production) {
    const weightType = matchWeightType({ input: production[1] });
    const ordinal = matchOrdinal({ input: production[2] });
    if (weightType !== undefined && ordinal !== undefined && production[3] === hcCanonicalVariant[weightType]) {
      return { kind: 'production', weightType, ordinal, variant: hcCanonicalVariant[weightType] };
    }
    return undefined;
  }
  const census = /^profile_hc_v2_(bf16|q8_0)_census_(0|[1-9]\d?)_(ab|ba)([01])_(r4|r8)_x128$/.exec(label);
  if (census) {
    const weightType = matchWeightType({ input: census[1] });
    const ordinal = matchOrdinal({ input: census[2] });
    const order = census[3] === 'ab' ? 'ab' : 'ba';
    const variant = (census[4] === '0') === (order === 'ab') ? 'r8' : 'r4';
    const expectedOrder = ordinal !== undefined && (Math.floor(ordinal / 2) + ordinal % 2) % 2 === 0 ? 'ab' : 'ba';
    return weightType !== undefined && ordinal !== undefined && order === expectedOrder && census[5] === variant
      ? { kind: 'census', weightType, ordinal, order, variant } : undefined;
  }
  const match = /^profile_hc_v2_(bf16|q8_0)_(warm|representative)_(0|[1-9]\d?)_(aa|abba|baab)([0-3])_(r4|r8)_x(16|32|64|128)$/.exec(label);
  if (!match) {
    return undefined;
  }
  const weightType = matchWeightType({ input: match[1] });
  const cohort = match[2] === 'warm' ? 'warm' : 'representative';
  const ordinal = matchOrdinal({ input: match[3] });
  const sequence = sequences.find(value => value === match[4]);
  const index = indexes.find(value => value === Number(match[5]));
  const dispatches = probeLevels.find(value => value === Number(match[7]));
  if (weightType === undefined || ordinal === undefined || sequence === undefined || index === undefined || dispatches === undefined
    || (cohort === 'representative' && !representativeOrdinals.has(ordinal))) {
    return undefined;
  }
  const variant = probeVariants[sequence][index];
  return match[6] === variant ? { kind: 'probe', weightType, cohort, ordinal, sequence, index, variant, dispatches } : undefined;
}

function median({ values }: { values: number[] }): number {
  values.sort((a, b) => a - b);
  const middle = values.length >> 1;
  return (values[middle]! + values[(values.length - 1) >> 1]!) / 2;
}

function sequenceDelta({ samples }: { samples: HcOccupancySample[] }): number {
  return median({ values: samples.filter(sample => sample.variant === 'r4').map(sample => sample.meanDispatchMs) })
    - median({ values: samples.filter(sample => sample.variant === 'r8').map(sample => sample.meanDispatchMs) });
}

function summarize({ samples }: { samples: HcOccupancySample[] }): Pick<HcOccupancyWeight, 'status' | 'statistics'> {
  let lastLevelComplete = false;
  for (const repetitions of probeLevels) {
    const level = samples.filter(row => row.dispatches === repetitions);
    if (level.length !== 12) {
      continue;
    }
    lastLevelComplete = repetitions === probeLevels.at(-1);
    if (level.some(row => row.totalMs < minimumTimedIntervalMs)) {
      continue;
    }
    const aa = level.filter(row => row.sequence === 'aa').map(row => row.meanDispatchMs);
    const ab = level.filter(row => row.sequence !== 'aa');
    return {
      status: 'complete',
      statistics: {
        repetitions,
        medianR4Ms: median({ values: ab.filter(row => row.variant === 'r4').map(row => row.meanDispatchMs) }),
        medianR8Ms: median({ values: ab.filter(row => row.variant === 'r8').map(row => row.meanDispatchMs) }),
        aaSpreadMs: Math.max(...aa) - Math.min(...aa),
        abbaDeltaMs: sequenceDelta({ samples: ab.filter(row => row.sequence === 'abba') }),
        baabDeltaMs: sequenceDelta({ samples: ab.filter(row => row.sequence === 'baab') }),
      },
    };
  }
  return { status: lastLevelComplete ? 'insufficient-resolution' : 'missing' };
}

type RecordedWeight = Weight & { cohort: Cohort, samples: Map<string, HcOccupancySample> };
export class HcOccupancyCapture {
  private warm?: RecordedWeight;
  private readonly representatives = new Map<number, RecordedWeight>();
  private readonly production = new Map<number, HcOccupancy['production'][number]>();
  private readonly census = new Map<number, HcCensusWeight>();
  private firstProduction?: Weight;
  private readonly seenProduction = new Map<number, Weight>();

  private weight({ pass }: { pass: Probe }): RecordedWeight | undefined {
    switch (pass.cohort) {
    case 'warm':
      this.warm ??= { ordinal: pass.ordinal, weightType: pass.weightType, cohort: pass.cohort, samples: new Map() };
      return this.warm.ordinal === pass.ordinal && this.warm.weightType === pass.weightType ? this.warm : undefined;
    case 'representative': break;
    default: {
      const exhaustive: never = pass.cohort;
      throw new Error(String(exhaustive));
    }
    }
    const existing = this.representatives.get(pass.ordinal);
    if (existing) {
      return existing.weightType === pass.weightType ? existing : undefined;
    }
    const weight = { ordinal: pass.ordinal, weightType: pass.weightType, cohort: pass.cohort, samples: new Map<string, HcOccupancySample>() };
    this.representatives.set(pass.ordinal, weight);
    return weight;
  }

  begin({ pass }: { pass: Probe | Production | Census }): void {
    switch (pass.kind) {
    case 'probe': this.weight({ pass });
      return;
    case 'census': {
      const { ordinal, weightType, order } = pass;
      if (!this.census.has(ordinal)) {
        this.census.set(ordinal, { ordinal, weightType, order });
      }
      return;
    }
    case 'production': {
      const weight = { ordinal: pass.ordinal, weightType: pass.weightType };
      this.firstProduction ??= weight;
      if (!this.seenProduction.has(weight.ordinal)) {
        this.seenProduction.set(weight.ordinal, weight);
      }
      return;
    }
    default: {
      const exhaustive: never = pass;
      throw new Error(String(exhaustive));
    }
    }
  }

  record({ pass, durationMs, grid, dispatches, ambiguous }: {
    pass: Probe | Production | Census, durationMs: number | undefined, grid?: [number, number, number], dispatches: number, ambiguous: boolean,
  }): void {
    if (durationMs === undefined || !Number.isFinite(durationMs) || durationMs < 0 || durationMs > maximumTimedIntervalMs || ambiguous
      || grid?.[0] !== hcGridWidth[pass.variant] || grid[1] !== 1 || grid[2] !== 1) {
      return;
    }
    switch (pass.kind) {
    case 'production':
      if (dispatches === 1 && !this.production.has(pass.ordinal)) {
        this.production.set(pass.ordinal, { ordinal: pass.ordinal, weightType: pass.weightType, variant: pass.variant, totalMs: durationMs });
      }
      return;
    case 'census': {
      const weight = this.census.get(pass.ordinal);
      if (weight?.weightType === pass.weightType && weight.order === pass.order && dispatches === censusDispatches) {
        const key = { r4: 'r4TotalMs', r8: 'r8TotalMs' } as const;
        weight[key[pass.variant]] ??= durationMs;
      }
      return;
    }
    case 'probe': break;
    default: {
      const exhaustive: never = pass;
      throw new Error(String(exhaustive));
    }
    }
    if (dispatches !== pass.dispatches) {
      return;
    }
    const weight = this.weight({ pass });
    const key = `${pass.dispatches}/${pass.sequence}/${pass.index}`;
    if (weight && !weight.samples.has(key)) {
      weight.samples.set(key, {
        sequence: pass.sequence,
        index: pass.index,
        variant: pass.variant,
        dispatches: pass.dispatches,
        grid: [grid[0], 1, 1],
        totalMs: durationMs,
        meanDispatchMs: durationMs / pass.dispatches,
      });
    }
  }

  finish(): HcOccupancy | undefined {
    const weights: HcOccupancyWeight[] = [];
    const warm = this.warm ?? (this.firstProduction && { ...this.firstProduction, cohort: 'warm' as const, samples: new Map() });
    const representatives = [...representativeOrdinals].flatMap(ordinal => {
      const known = this.representatives.get(ordinal);
      const seen = this.seenProduction.get(ordinal);
      return known ? [known] : seen ? [{ ...seen, cohort: 'representative' as const, samples: new Map() }] : [];
    });
    for (const weight of [...(warm ? [warm] : []), ...representatives]) {
      const { samples: recorded, ...identity } = weight;
      const samples = [...recorded.values()].sort((a, b) => a.dispatches - b.dispatches
        || sequences.indexOf(a.sequence) - sequences.indexOf(b.sequence) || a.index - b.index);
      weights.push({ ...identity, samples, ...summarize({ samples }) });
    }
    if (!weights.length && !this.census.size) {
      return undefined;
    }
    const censusWeights = [...this.census.values()].sort((a, b) => a.ordinal - b.ordinal);
    const paired = censusWeights.filter(weight => weight.r4TotalMs !== undefined && weight.r8TotalMs !== undefined);
    const resolved = paired.filter(weight => (weight.r4TotalMs ?? 0) >= minimumTimedIntervalMs
      && (weight.r8TotalMs ?? 0) >= minimumTimedIntervalMs);
    const censusStatus = resolved.length === expectedProductionWeights ? 'complete'
      : paired.length === expectedProductionWeights ? 'insufficient-resolution' : 'missing';
    const production = [...this.production.values()].sort((a, b) => a.ordinal - b.ordinal);
    const complete = production.length === expectedProductionWeights;
    return {
      source: 'webgpu-pass-timestamps',
      precision: 'browser-defined',
      minimumTimedIntervalMs,
      expectedProductionWeights,
      productionStatus: complete ? 'complete' : 'partial',
      production,
      ...(complete && { productionTotalMs: production.reduce((total, row) => total + row.totalMs, 0) }),
      weights,
      census: {
        expectedWeights: expectedProductionWeights,
        dispatches: censusDispatches,
        pairedWeights: paired.length,
        resolvedWeights: resolved.length,
        status: censusStatus,
        weights: censusWeights,
        ...(censusStatus === 'complete' && {
          sums: {
            r4Ms: resolved.reduce((sum, row) => sum + (row.r4TotalMs ?? 0) / censusDispatches, 0),
            r8Ms: resolved.reduce((sum, row) => sum + (row.r8TotalMs ?? 0) / censusDispatches, 0),
          },
        }),
      },
    };
  }

  clear(): void {
    this.warm = undefined;
    this.firstProduction = undefined;
    this.census.clear();
    this.representatives.clear();
    this.production.clear();
    this.seenProduction.clear();
  }
}

// Export internal state and logic used only for testing here. Do not reference these in production logic.
// ESLint-required for TypeScript modules.
export const TEST_ONLY = {
};
