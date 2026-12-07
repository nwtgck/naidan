// @vitest-environment node
import { expect, it, vi } from 'vitest';
import { createPromptLookupVerification, createTokenVerification, TEST_ONLY } from './prompt-lookup-verification';

const history = [8, 9, 10, 20, 30, 40, 7, 8, 9];
const correctionHistory = [10, 20, 31, 80, 81, 99, 10, 20, 31, 80, 82, 98, ...history];

function fixture({ propose }: { propose: Parameters<typeof createTokenVerification>[0]['propose'] | undefined }) {
  const positionBuffer = new Uint8Array(4);
  let rows = 0;
  const api = {
    llama_batch_ext_init: vi.fn(async () => 3n),
    llama_batch_ext_free: vi.fn(async () => {}),
    llama_batch_ext_clear: vi.fn(async () => {
      rows = 0;
    }),
    llama_batch_ext_add_token: vi.fn(async () => rows++),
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
  const args = { core, context: 1n as Parameters<typeof createPromptLookupVerification>[0]['context'], memory: 2n as Parameters<typeof createPromptLookupVerification>[0]['memory'], checkCancelled };
  const verification = propose === undefined ? createPromptLookupVerification(args) : createTokenVerification({ ...args, vocabularySize: 100, propose });
  return { verification, api, positions, free, checkCancelled };
}

it('uses the most recent non-overlapping n-gram in the bounded history', () => {
  expect(TEST_ONLY.lookup({ tokens: history, seed: 10, limit: 3, requireCorroboration: false })).toEqual([20, 30, 40]);
  expect(TEST_ONLY.lookup({ tokens: [...history, 10, 60, 61, 8, 9], seed: 10, limit: 3, requireCorroboration: false })).toEqual([60, 61]);
  expect(TEST_ONLY.lookup({ tokens: [8, 9, 10, ...Array<number>(4097).fill(30), 8, 9], seed: 10, limit: 3, requireCorroboration: false })).toEqual([]);
  expect(TEST_ONLY.lookup({ tokens: [1, 1, 1, 1, 1], seed: 1, limit: 3, requireCorroboration: false })).toEqual([]);
});

it('uses the corresponding logits rows and discards only the unconfirmed suffix', async () => {
  const { verification, api, positions, free } = fixture({ propose: undefined });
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
        rollback: { calls: 1, totalMs: 1, retriedBatches: 0 },
        verificationByRows: [{ rows: 4, calls: 1, prepareMs: 1, decodeMs: 1 }],
      },
    });
  } finally {
    await verification.dispose();
  }
  expect(api.llama_batch_ext_free).toHaveBeenCalledExactlyOnceWith(3n);
  expect(free).toHaveBeenCalledExactlyOnceWith({ pointer: 4n });
});

it('batches the corrected token and corroborated continuation after removing the rejected suffix', async () => {
  const { verification, api, positions } = fixture({ propose: undefined });
  const start = correctionHistory.length;
  try {
    expect(await verification.decode({ tokens: correctionHistory, token: 10, nextPosition: start, limit: 3 })).toBe(true);
    const prefix = [...correctionHistory, 10];
    expect(await verification.decode({ tokens: prefix, token: 20, nextPosition: start + 1, limit: 3 })).toBe(true);
    prefix.push(20);
    expect(await verification.decode({ tokens: prefix, token: 31, nextPosition: start + 2, limit: 3 })).toBe(true);
    expect(api.llama_memory_seq_rm).toHaveBeenCalledExactlyOnceWith(2n, 0, start + 2, -1);
    expect(api.llama_memory_seq_rm.mock.invocationCallOrder[0]).toBeLessThan(api.llama_batch_ext_clear.mock.invocationCallOrder[1]!);
    expect(api.llama_batch_ext_add_token.mock.calls.slice(4)).toEqual([[3n, 0, 31], [3n, 0, 80]]);
    expect(positions.slice(4)).toEqual([start + 2, start + 3]);
    expect(verification.sampleIndex()).toBe(0);
    expect(verification.counters).toMatchObject({
      batches: 2,
      proposed: 4,
      accepted: 1,
      discarded: 2,
      timing: { rollback: { calls: 1, retriedBatches: 1 } },
    });
    expect(await verification.decode({ tokens: [...prefix, 31], token: 80, nextPosition: start + 3, limit: 3 })).toBe(true);
    expect(verification.sampleIndex()).toBe(-1);
    expect(await verification.discard()).toBe(false);
  } finally {
    await verification.dispose();
  }
});

it('uses single-token correction when the history has only one matching continuation', async () => {
  const { verification, api } = fixture({ propose: undefined });
  const tokens = correctionHistory.slice(6);
  try {
    expect(await verification.decode({ tokens, token: 10, nextPosition: tokens.length, limit: 3 })).toBe(true);
    expect(await verification.decode({ tokens: [...tokens, 10], token: 20, nextPosition: tokens.length + 1, limit: 3 })).toBe(true);
    expect(await verification.decode({ tokens: [...tokens, 10, 20], token: 31, nextPosition: tokens.length + 2, limit: 3 })).toBe(false);
    expect(verification.sampleIndex()).toBe(-1);
    expect(api.llama_process).toHaveBeenCalledTimes(1);
    expect(verification.counters.timing.rollback).toMatchObject({ calls: 1, retriedBatches: 0 });
  } finally {
    await verification.dispose();
  }
});

it('checks cancellation after removing a rejected suffix before preparing a correction', async () => {
  const { verification, api, checkCancelled } = fixture({ propose: undefined });
  const tokens = correctionHistory;
  try {
    await verification.decode({ tokens, token: 10, nextPosition: tokens.length, limit: 3 });
    await verification.decode({ tokens: [...tokens, 10], token: 20, nextPosition: tokens.length + 1, limit: 3 });
    api.llama_memory_seq_rm.mockImplementationOnce(async () => {
      checkCancelled.mockImplementation(() => {
        throw new Error('cancelled');
      });
      return 1;
    });
    await expect(verification.decode({ tokens: [...tokens, 10, 20], token: 31, nextPosition: tokens.length + 2, limit: 3 })).rejects.toThrow('cancelled');
    expect(verification.sampleIndex()).toBe(-1);
    expect(api.llama_batch_ext_clear).toHaveBeenCalledTimes(1);
    expect(api.llama_process).toHaveBeenCalledTimes(1);
  } finally {
    await verification.dispose();
  }
});

it('leaves the final row available when all candidates are accepted', async () => {
  const { verification, api } = fixture({ propose: undefined });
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
  const { verification, api } = fixture({ propose: undefined });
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
  const { verification, api, free, checkCancelled } = fixture({ propose: undefined });
  try {
    api.llama_batch_ext_clear.mockImplementationOnce(async () => {
      checkCancelled.mockImplementation(() => {
        throw new Error('cancelled');
      });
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

it('uses owned IDs from an asynchronous draft and corrects the first rejected position', async () => {
  const ids = [50, 60];
  const propose = vi.fn<Parameters<typeof createTokenVerification>[0]['propose']>()
    .mockResolvedValueOnce(ids)
    .mockResolvedValueOnce([]);
  const { verification, api, positions } = fixture({ propose });
  api.llama_batch_ext_init.mockImplementationOnce(async () => {
    ids[0] = 90;
    return 3n;
  });
  try {
    expect(await verification.decode({ tokens: [], token: 10, nextPosition: 27, limit: 2 })).toBe(true);
    expect(positions).toEqual([27, 28, 29]);
    expect(api.llama_batch_ext_add_token.mock.calls).toEqual([[3n, 0, 10], [3n, 0, 50], [3n, 0, 60]]);
    expect(verification.sampleIndex()).toBe(0);
    expect(await verification.decode({ tokens: [10], token: 50, nextPosition: 28, limit: 2 })).toBe(true);
    expect(verification.sampleIndex()).toBe(1);
    expect(await verification.decode({ tokens: [10, 50], token: 71, nextPosition: 29, limit: 2 })).toBe(false);
    expect(api.llama_memory_seq_rm).toHaveBeenCalledExactlyOnceWith(2n, 0, 29, -1);
    expect(propose.mock.calls).toEqual([
      [{ tokens: [], seed: 10, nextPosition: 27, limit: 2, afterRollback: false }],
      [{ tokens: [10, 50], seed: 71, nextPosition: 29, limit: 2, afterRollback: true }],
    ]);
    expect(verification.counters).toMatchObject({ batches: 1, proposed: 2, accepted: 1, discarded: 1 });
  } finally {
    await verification.dispose();
  }
});

it.each([[4, 5], [100], [-1], [0.5]])('keeps an invalid draft out of the target batch (%s)', async (...ids) => {
  const { verification, api } = fixture({ propose: async () => ids });
  expect(await verification.decode({ tokens: [], token: 10, nextPosition: 27, limit: 1 })).toBe(false);
  expect(api.llama_batch_ext_init).not.toHaveBeenCalled();
  expect(api.llama_process).not.toHaveBeenCalled();
  expect(verification.sampleIndex()).toBe(-1);
});

it('checks cancellation when the asynchronous draft finishes before staging target rows', async () => {
  const result = Promise.withResolvers<readonly number[]>();
  const { verification, api, checkCancelled } = fixture({ propose: () => result.promise });
  const decode = verification.decode({ tokens: [], token: 10, nextPosition: 27, limit: 1 });
  checkCancelled.mockImplementation(() => {
    throw new Error('cancelled');
  });
  result.resolve([50]);
  await expect(decode).rejects.toThrow('cancelled');
  expect(api.llama_batch_ext_init).not.toHaveBeenCalled();
  expect(api.llama_process).not.toHaveBeenCalled();
  expect(verification.sampleIndex()).toBe(-1);
});
