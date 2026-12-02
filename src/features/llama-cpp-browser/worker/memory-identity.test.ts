import { expect, it, vi } from 'vitest';
import { TEST_ONLY } from './memory-identity';

it('produces a display identity without the secure-context UUID method', () => {
  const getRandomValues = vi.fn((values: Uint32Array) => {
    values.fill(1);
    return values;
  });
  vi.stubGlobal('crypto', { getRandomValues });
  try {
    expect(TEST_ONLY.createRuntimeId()).toBe('00000001000000010000000100000001');
    expect(getRandomValues).toHaveBeenCalledTimes(1);
  } finally {
    vi.unstubAllGlobals();
  }
});
