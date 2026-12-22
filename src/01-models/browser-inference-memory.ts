import { z } from 'zod';
import type { BrowserInferenceMemoryLimits } from './types';

export const gibibyte = 2 ** 30;
export const defaultGpuGiB = 16;
const limit = z.union([z.number().int().positive().safe(), z.literal('unlimited')]);
export const memoryLimitsSchema = z.strictObject({ gpuBytes: limit.optional(), cpuBytes: limit.optional() });

// Use the shortest decimal that round-trips to the measured byte boundary.
// In particular an input of 0.1 GiB should reopen as 0.1, not 0.0999999996.
export function displayGiB({ bytes }: { bytes: number }) {
  const gib = bytes / gibibyte;
  for (let digits = 0; digits <= 10; digits++) {
    const value = Number(gib.toFixed(digits));
    if (Math.round(value * gibibyte) === bytes) {
      return value;
    }
  }
  return gib;
}

export function automaticCpuGiB({ deviceMemory }: { deviceMemory: unknown }): number {
  return typeof deviceMemory === 'number' && Number.isFinite(deviceMemory) && deviceMemory > 0 ? Math.min(16, deviceMemory / 2) : 16;
}

export function memoryBudgets({ limits, deviceMemory }: { limits: BrowserInferenceMemoryLimits | undefined, deviceMemory: unknown }) {
  const gpu = limit.safeParse(limits?.gpuBytes).data ?? defaultGpuGiB * gibibyte;
  const cpu = limit.safeParse(limits?.cpuBytes).data ?? Math.round(automaticCpuGiB({ deviceMemory }) * gibibyte);
  return {
    gpu: gpu === 'unlimited' ? Infinity : gpu,
    cpu: cpu === 'unlimited' ? Infinity : cpu,
  };
}

export type ModelFootprint = {
  gpu: number | undefined,
  cpu: number | undefined,
  lastUsed: number,
  protected: boolean,
};

// Measured lower bounds are useful even with partial coverage. Unknown allocations
// cannot, on their own, justify dropping a cached model.
export function memoryEvictions<T extends ModelFootprint>({ models, budgets }: {
  models: readonly T[], budgets: { gpu: number, cpu: number },
}): T[] {
  let gpu = -budgets.gpu;
  let cpu = -budgets.cpu;
  for (const model of models) {
    gpu += model.gpu ?? 0;
    cpu += model.cpu ?? 0;
  }
  const victims: T[] = [];
  if (gpu > 0 || cpu > 0) {
    for (const model of models.filter(model => !model.protected).sort((a, b) => a.lastUsed - b.lastUsed)) {
      if ((gpu > 0 && model.gpu) || (cpu > 0 && model.cpu)) {
        victims.push(model);
        gpu -= model.gpu ?? 0;
        cpu -= model.cpu ?? 0;
      }
    }
  }
  return victims;
}

export const TEST_ONLY = {
};
