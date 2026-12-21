import { expect, it } from 'vitest';
import { automaticCpuGiB, gibibyte, memoryBudgets, memoryEvictions } from './browser-inference-memory';

it.each([
  { size: 7, released: [] },
  { size: 7.1, released: ['A'] },
  { size: 12, released: ['A'] },
  { size: 12.1, released: ['A', 'B'] },
  { size: 32, released: ['A', 'B'] },
])('keeps the new $size GiB model and only releases older models above the threshold', ({ size, released }) => {
  const models = [
    { id: 'B', lastUsed: 2, gpu: 4, cpu: undefined, protected: false },
    { id: 'A', lastUsed: 1, gpu: 5, cpu: undefined, protected: false },
    { id: 'C', lastUsed: 3, gpu: size, cpu: undefined, protected: true },
  ];
  expect(memoryEvictions({ models, budgets: { gpu: 16, cpu: 16 } }).map(model => model.id)).toEqual(released);
});

it('skips running, unknown and GPU-only models for CPU pressure', () => {
  const models = [
    { lastUsed: 1, gpu: 7, cpu: 0, protected: false },
    { lastUsed: 2, gpu: undefined, cpu: undefined, protected: false },
    { lastUsed: 3, gpu: 1, cpu: 5, protected: true },
    { lastUsed: 4, gpu: 0, cpu: 6, protected: false },
    { lastUsed: 5, gpu: 1, cpu: 32, protected: true },
  ];
  expect(memoryEvictions({ models, budgets: { gpu: 16, cpu: 10 } })).toEqual([models[3]]);
});

it('uses the configured thresholds and defaults to half the reported RAM up to 16 GiB', () => {
  expect(memoryBudgets({ limits: undefined, deviceMemory: 8 })).toEqual({ gpu: 16 * gibibyte, cpu: 4 * gibibyte });
  expect(automaticCpuGiB({ deviceMemory: 64 })).toBe(16);
  expect(automaticCpuGiB({ deviceMemory: undefined })).toBe(16);
  expect(memoryBudgets({ limits: { gpuBytes: 'unlimited', cpuBytes: 10 * gibibyte }, deviceMemory: 4 })).toEqual({ gpu: Infinity, cpu: 10 * gibibyte });
});
