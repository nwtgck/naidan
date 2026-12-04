// @vitest-environment node
import { expect, it, vi } from 'vitest';
import { createPromptLookupVerification, TEST_ONLY } from './prompt-lookup-verification';

const history = [8, 9, 10, 20, 30, 40, 7, 8, 9];

function fixture() {
  const positionBuffer = new Uint8Array(4);
  const api = {
    llama_batch_ext_init: vi.fn(async () => 3n),
    llama_batch_ext_free: vi.fn(async () => {}),
    llama_batch_ext_clear: vi.fn(async () => {}),
    llama_batch_ext_add_token: vi.fn().mockResolvedValueOnce(0).mockResolvedValueOnce(1).mockResolvedValueOnce(2).mockResolvedValueOnce(3),
    llama_batch_ext_set_pos: vi.fn(async () => {
      positions.push(new DataView(positionBuffer.buffer).getInt32(0, true));
      return 1;
    }),
    llama_batch_ext_set_output_logits: vi.fn(async () => 1),
    llama_process: vi.fn(async () => 0),
    llama_memory_seq_rm: vi.fn(async () => 1),
  };
  const positions: number[] = [];
  const free = vi.fn();
  const core = { api, alloc: () => 4n, bytes: () => positionBuffer, free, constant: () => 2 } as unknown as Parameters<typeof createPromptLookupVerification>[0]['core'];
  const checkCancelled = vi.fn();
  const verification = createPromptLookupVerification({ core, context: 1n as Parameters<typeof createPromptLookupVerification>[0]['context'], memory: 2n as Parameters<typeof createPromptLookupVerification>[0]['memory'], checkCancelled });
  return { verification, api, positions, free, checkCancelled };
}

it('uses the most recent non-overlapping n-gram in the bounded history', () => {
  expect(TEST_ONLY.lookup({ tokens: history, seed: 10, limit: 3 })).toEqual([20, 30, 40]);
  expect(TEST_ONLY.lookup({ tokens: [...history, 10, 60, 61, 8, 9], seed: 10, limit: 3 })).toEqual([60, 61]);
  expect(TEST_ONLY.lookup({ tokens: [8, 9, 10, ...Array<number>(4097).fill(30), 8, 9], seed: 10, limit: 3 })).toEqual([]);
  expect(TEST_ONLY.lookup({ tokens: [1, 1, 1, 1, 1], seed: 1, limit: 3 })).toEqual([]);
});

it('uses the corresponding logits rows and discards only the unconfirmed suffix', async () => {
  const { verification, api, positions, free } = fixture();
  let observedMs = 0;
  using clock = vi.spyOn(performance, 'now').mockImplementation(() => observedMs++);
  try {
    expect(verification.sampleIndex()).toBe(-1);
    expect(await verification.decode({ tokens: history, token: 10, nextPosition: 9, limit: 3 })).toBe(true);
    expect(positions).toEqual([9, 10, 11, 12]);
    expect(api.llama_batch_ext_add_token.mock.calls).toEqual([[3n, 0, 10], [3n, 0, 20], [3n, 0, 30], [3n, 0, 40]]);
    expect(api.llama_batch_ext_set_output_logits.mock.calls).toEqual([[3n, 0, 1], [3n, 1, 1], [3n, 2, 1], [3n, 3, 1]]);
    expect(verification.sampleIndex()).toBe(0);
    expect(await verification.decode({ tokens: history, token: 20, nextPosition: 10, limit: 0 })).toBe(true);
    expect(verification.sampleIndex()).toBe(1);
    expect(await verification.decode({ tokens: history, token: 31, nextPosition: 11, limit: 0 })).toBe(false);
    expect(api.llama_memory_seq_rm).toHaveBeenCalledExactlyOnceWith(2n, 0, 11, -1);
    expect(api.llama_process).toHaveBeenCalledTimes(1);
    expect(verification.sampleIndex()).toBe(-1);
    expect(clock).toHaveBeenCalledTimes(6);
    expect(verification.counters).toEqual({
      enabled: true,
      batches: 1,
      proposed: 3,
      accepted: 1,
      discarded: 2,
      timing: {
        lookup: { calls: 1, totalMs: 1 },
        rollback: { calls: 1, totalMs: 1 },
        verificationByRows: [{ rows: 4, calls: 1, prepareMs: 1, decodeMs: 1 }],
      },
    });
  } finally {
    await verification.dispose();
  }
  expect(api.llama_batch_ext_free).toHaveBeenCalledExactlyOnceWith(3n);
  expect(free).toHaveBeenCalledExactlyOnceWith({ pointer: 4n });
});

it('leaves the final row available when all candidates are accepted', async () => {
  const { verification, api } = fixture();
  try {
    await verification.decode({ tokens: history, token: 10, nextPosition: 9, limit: 3 });
    for (const [i, token] of [20, 30, 40].entries()) {
      expect(verification.sampleIndex()).toBe(i);
      expect(await verification.decode({ tokens: history, token, nextPosition: 10 + i, limit: 0 })).toBe(true);
    }
    expect(verification.sampleIndex()).toBe(-1);
    await verification.discard();
    expect(api.llama_memory_seq_rm).not.toHaveBeenCalled();
    expect(verification.counters).toMatchObject({ accepted: 3, discarded: 0 });
  } finally {
    await verification.dispose();
  }
});

it('rolls back the unconsumed rows at a stop and propagates an unsafe rollback', async () => {
  const { verification, api } = fixture();
  try {
    await verification.decode({ tokens: history, token: 10, nextPosition: 9, limit: 3 });
    api.llama_memory_seq_rm.mockResolvedValueOnce(0);
    await expect(verification.discard()).rejects.toThrow('runtime-error');
    expect(verification.sampleIndex()).toBe(0);
    await verification.discard();
    expect(api.llama_memory_seq_rm).toHaveBeenLastCalledWith(2n, 0, 10, -1);
    expect(verification.counters).toMatchObject({ accepted: 0, discarded: 3 });
  } finally {
    await verification.dispose();
  }
});

it('does not run a staged batch after cancellation during setup', async () => {
  const { verification, api, free, checkCancelled } = fixture();
  try {
    checkCancelled.mockImplementationOnce(() => {
      throw new Error('cancelled');
    });
    await expect(verification.decode({ tokens: history, token: 10, nextPosition: 9, limit: 3 })).rejects.toThrow('cancelled');
    expect(api.llama_process).not.toHaveBeenCalled();
    expect(verification.sampleIndex()).toBe(-1);
    expect(verification.counters.timing.verificationByRows).toEqual([]);
  } finally {
    await verification.dispose();
  }
  expect(api.llama_batch_ext_free).toHaveBeenCalledTimes(1);
  expect(free).toHaveBeenCalledTimes(1);
});
