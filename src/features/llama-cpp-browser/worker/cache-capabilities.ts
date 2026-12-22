import type { Core } from '@/features/llama-cpp-browser/runtime/core';
import type { LlamaContext, LlamaRecordAllocation, LlamaTokenBuffer } from '@/features/llama-cpp-browser/runtime/native-handles';
import { allocNativeTokenBuffer } from './tokenize-prompt';

export type SequenceRemoval = 'none' | 'full-only' | 'bounded' | 'partial';

/** The caller must own a newly initialized, unwritten context. An empty
 * sequence alone cannot establish that its backing buffers are pristine. */
export async function probeNewContextSequenceRemoval({ core, context }: {
  core: Pick<Core, 'alloc' | 'bytes' | 'free'> & Partial<Pick<Core, 'newContextSequenceRemoval'>> & {
    allocRecord: ({ name }: { name: 'llama_batch' }) => LlamaRecordAllocation<'llama_batch'>,
    api: Pick<Core['api'], 'llama_get_memory' | 'llama_memory_clear' | 'llama_batch_get_one' | 'llama_decode'
      | 'llama_n_rs_seq' | 'llama_memory_seq_rm' | 'llama_synchronize'>,
  },
  context: LlamaContext,
}): Promise<SequenceRemoval> {
  const api = core.api;
  const memory = await api.llama_get_memory(context);
  if (memory === 0n) {
    return 'none';
  }
  let tokens: LlamaTokenBuffer | 0n = 0n;
  let batch: LlamaRecordAllocation<'llama_batch'> | 0n = 0n;
  let clearData = true;
  try {
    if (core.newContextSequenceRemoval) {
      const removal = await core.newContextSequenceRemoval({ context });
      if (removal !== undefined) {
        // These native memory implementations zero the buffers at allocation.
        // No decode or state write has occurred. Reset metadata and fence the
        // original initialization before session preparation can publish it.
        clearData = false;
        return removal;
      }
    }
    await api.llama_memory_clear(memory, 1);
    tokens = allocNativeTokenBuffer({ core, capacity: 2 });
    core.bytes({ pointer: tokens, length: 8 }).fill(0);
    batch = core.allocRecord({ name: 'llama_batch' });
    await api.llama_batch_get_one(batch, tokens, 2);
    // A declined probe disables advanced reuse, not ordinary generation.
    // Exceptions still propagate so the session discards an unsafe context.
    if (await api.llama_decode(context, batch) !== 0) {
      return 'none';
    }
    if (await api.llama_n_rs_seq(context) > 0) {
      return 'bounded';
    }
    return await api.llama_memory_seq_rm(memory, 0, 1, -1) ? 'partial' : 'full-only';
  } finally {
    try {
      await api.llama_memory_clear(memory, clearData ? 1 : 0);
      await api.llama_synchronize(context);
    } finally {
      if (batch !== 0n) {
        core.free({ pointer: batch });
      }
      if (tokens !== 0n) {
        core.free({ pointer: tokens });
      }
    }
  }
}

export const TEST_ONLY = {
};
