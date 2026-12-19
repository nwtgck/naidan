import type { Core } from '@/features/llama-cpp-browser/runtime/core';
import type { LlamaContext, LlamaMemory } from '@/features/llama-cpp-browser/runtime/native-handles';
import { LlamaCppBrowserError } from '@/features/llama-cpp-browser/types';

export const promptLookupWindow = 4096;

export function lookupPromptContinuation({ tokens, seed, limit, requireCorroboration }: {
  tokens: readonly number[], seed: number, limit: number, requireCorroboration: boolean,
}): number[] {
  const tail = tokens.length - 2;
  const floor = Math.max(2, tokens.length - promptLookupWindow);
  let latestMatch = -1;
  // Match the last two committed tokens and the newly sampled seed. Only
  // propose a continuation entirely before the current matching prefix.
  for (let i = tail - 2; i >= floor; i--) {
    if (tokens[i] !== seed || tokens[i - 1] !== tokens[tail + 1] || tokens[i - 2] !== tokens[tail]) {
      continue;
    }
    if (!requireCorroboration) {
      return tokens.slice(i + 1, Math.min(i + 1 + limit, tail));
    }
    if (latestMatch === -1) {
      latestMatch = i;
      continue;
    }
    // A rejection already spent one verification. Retry only the prefix
    // shared by the newest match and an earlier complete occurrence.
    let shared = 0;
    const available = Math.min(limit, tail - latestMatch - 1);
    while (shared < available && tokens[latestMatch + 1 + shared] === tokens[i + 1 + shared]) {
      shared++;
    }
    if (shared > 0) {
      return tokens.slice(latestMatch + 1, latestMatch + 1 + shared);
    }
  }
  return [];
}

export function createPromptLookupVerification({ core, context, memory, checkCancelled }: {
  core: Parameters<typeof createTokenVerification>[0]['core'],
  context: LlamaContext,
  memory: LlamaMemory,
  checkCancelled: () => void,
}) {
  // History already contains target tokens. No vocabulary query is needed.
  return createTokenVerification({
    core,
    context,
    memory,
    checkCancelled,
    vocabularySize: 0x8000_0000,
    propose: ({ tokens, seed, limit, afterRollback }) => lookupPromptContinuation({ tokens, seed, limit, requireCorroboration: afterRollback }),
  });
}

export function createTokenVerification({ core, context, memory, checkCancelled, vocabularySize, propose }: {
  core: Pick<Core, 'alloc' | 'bytes' | 'constant' | 'free'> & { api: Pick<Core['api'],
    'llama_batch_ext_init' | 'llama_batch_ext_free' | 'llama_batch_ext_clear' | 'llama_batch_ext_add_token'
    | 'llama_batch_ext_set_pos' | 'llama_batch_ext_set_output_logits' | 'llama_process' | 'llama_memory_seq_rm'> },
  context: LlamaContext,
  memory: LlamaMemory,
  checkCancelled: () => void,
  vocabularySize: number,
  propose: ({ tokens, seed, nextPosition, limit, afterRollback }: {
    tokens: readonly number[], seed: number, nextPosition: number, limit: number, afterRollback: boolean,
  }) => readonly number[] | Promise<readonly number[]>,
}) {
  const api = core.api;
  const verificationByRows: { rows: number, calls: number, prepareMs: number, decodeMs: number }[] = [];
  const timing = {
    lookup: { calls: 0, totalMs: 0 },
    rollback: { calls: 0, totalMs: 0, retriedBatches: 0 },
    verificationByRows,
  };
  const counters = { enabled: true, batches: 0, proposed: 0, accepted: 0, discarded: 0, timing };
  let batch: Awaited<ReturnType<typeof api.llama_batch_ext_init>> = 0n;
  let position: Exclude<Parameters<typeof api.llama_batch_ext_set_pos>[2], 0n> | undefined;
  let pending: { start: number, candidates: number[], next: number } | undefined;
  const discard = async (): Promise<boolean> => {
    if (!pending) {
      return false;
    }
    const rollbackStarted = performance.now();
    const removed = await api.llama_memory_seq_rm(memory, 0, pending.start + pending.next, -1);
    timing.rollback.calls++;
    timing.rollback.totalMs += performance.now() - rollbackStarted;
    if (!removed) {
      throw new LlamaCppBrowserError({ code: 'runtime-error', details: 'The runtime could not discard the unconfirmed decode suffix.' });
    }
    counters.discarded += pending.candidates.length - pending.next;
    pending = undefined;
    return true;
  };
  return {
    counters,
    sampleIndex: (): number => pending?.next ?? -1,
    async decode({ tokens, token, nextPosition, limit }: {
      tokens: readonly number[], token: number, nextPosition: number, limit: number,
    }): Promise<boolean> {
      let afterRollback = false;
      if (pending) {
        if (pending.start + pending.next !== nextPosition) {
          throw new LlamaCppBrowserError({ code: 'runtime-error', details: 'Unexpected position in the unconfirmed decode suffix.' });
        }
        if (pending.candidates[pending.next] === token) {
          pending.next++;
          counters.accepted++;
          if (pending.next === pending.candidates.length) {
            pending = undefined;
          }
          return true;
        }
        afterRollback = await discard();
        checkCancelled();
      }
      if (limit < 1) {
        return false;
      }
      const lookupStarted = performance.now();
      const proposal = propose({ tokens, seed: token, nextPosition, limit, afterRollback });
      const proposed = proposal instanceof Promise ? await proposal : proposal;
      const lookupFinished = performance.now();
      timing.lookup.calls++;
      timing.lookup.totalMs += lookupFinished - lookupStarted;
      checkCancelled();
      if (!proposed.length || proposed.length > limit) {
        return false;
      }
      // An asynchronous draft can reuse its result buffer after this call.
      // Own the IDs before staging rows or comparing future target samples.
      const candidates = [...proposed];
      if (candidates.some(id => !Number.isInteger(id) || id < 0 || id >= vocabularySize)) {
        return false;
      }
      if (batch === 0n) {
        batch = await api.llama_batch_ext_init(context);
        if (batch === 0n) {
          throw new LlamaCppBrowserError({ code: 'runtime-error', details: 'The runtime could not allocate the verification batch.' });
        }
        // This owned i32 is the single position of a text token row.
        const address: bigint = core.alloc({ bytes: 4 });
        position = address as Exclude<Parameters<typeof api.llama_batch_ext_set_pos>[2], 0n>;
      }
      if (position === undefined) {
        throw new LlamaCppBrowserError({ code: 'runtime-error', details: 'The verification batch has no position buffer.' });
      }
      await api.llama_batch_ext_clear(batch);
      for (const [i, id] of [token, ...candidates].entries()) {
        checkCancelled();
        const bytes = core.bytes({ pointer: position, length: 4 });
        new DataView(bytes.buffer, bytes.byteOffset, 4).setInt32(0, nextPosition + i, true);
        if (await api.llama_batch_ext_add_token(batch, 0, id) !== i
          || !await api.llama_batch_ext_set_pos(batch, i, position)
          || !await api.llama_batch_ext_set_output_logits(batch, i, 1)) {
          throw new LlamaCppBrowserError({ code: 'runtime-error', details: 'The runtime rejected a verification batch row.' });
        }
      }
      checkCancelled();
      const decodeStarted = performance.now();
      const status = await api.llama_process(context, core.constant({ name: 'LLAMA_PROCESS_TYPE_DECODE' }), batch);
      const decodeFinished = performance.now();
      // A returned error status still spent time in native decode. Abandoned
      // preparations and rejected native calls do not contribute a sample.
      const rows = candidates.length + 1;
      let bucket = verificationByRows.find(entry => entry.rows === rows);
      if (bucket === undefined) {
        bucket = { rows, calls: 0, prepareMs: 0, decodeMs: 0 };
        verificationByRows.push(bucket);
      }
      bucket.calls++;
      bucket.prepareMs += decodeStarted - lookupFinished;
      bucket.decodeMs += decodeFinished - decodeStarted;
      if (status === 2) {
        checkCancelled();
      }
      if (status !== 0) {
        throw new LlamaCppBrowserError({ code: 'runtime-error', details: 'The runtime could not evaluate the verification batch.' });
      }
      counters.batches++;
      if (afterRollback) {
        timing.rollback.retriedBatches++;
      }
      counters.proposed += candidates.length;
      pending = { start: nextPosition + 1, candidates, next: 0 };
      return true;
    },
    discard,
    async dispose(): Promise<void> {
      try {
        if (batch !== 0n) {
          await api.llama_batch_ext_free(batch);
        }
      } finally {
        if (position !== undefined) {
          core.free({ pointer: position });
        }
      }
    },
  };
}

export const TEST_ONLY = {
  lookup: lookupPromptContinuation,
};
