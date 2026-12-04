import type { Core } from '@/features/llama-cpp-browser/runtime/core';
import type { LlamaContext, LlamaMemory } from '@/features/llama-cpp-browser/runtime/native-handles';
import { LlamaCppBrowserError } from '@/features/llama-cpp-browser/types';

export const promptLookupCandidates = 3;
const lookupWindow = 4096;

function lookup({ tokens, seed, limit }: { tokens: readonly number[], seed: number, limit: number }): number[] {
  const tail = tokens.length - 2;
  const floor = Math.max(2, tokens.length - lookupWindow);
  // Match the last two committed tokens and the newly sampled seed. Only
  // propose a continuation entirely before the current matching prefix.
  for (let i = tail - 2; i >= floor; i--) {
    if (tokens[i] === seed && tokens[i - 1] === tokens[tail + 1] && tokens[i - 2] === tokens[tail]) {
      return tokens.slice(i + 1, Math.min(i + 1 + limit, tail));
    }
  }
  return [];
}

export function createPromptLookupVerification({ core, context, memory, checkCancelled }: {
  core: Pick<Core, 'alloc' | 'bytes' | 'constant' | 'free'> & { api: Pick<Core['api'],
    'llama_batch_ext_init' | 'llama_batch_ext_free' | 'llama_batch_ext_clear' | 'llama_batch_ext_add_token'
    | 'llama_batch_ext_set_pos' | 'llama_batch_ext_set_output_logits' | 'llama_process' | 'llama_memory_seq_rm'> },
  context: LlamaContext,
  memory: LlamaMemory,
  checkCancelled: () => void,
}) {
  const api = core.api;
  const counters = { enabled: true, batches: 0, proposed: 0, accepted: 0, discarded: 0 };
  let batch: Awaited<ReturnType<typeof api.llama_batch_ext_init>> = 0n;
  let position: Exclude<Parameters<typeof api.llama_batch_ext_set_pos>[2], 0n> | undefined;
  let pending: { start: number, candidates: number[], next: number } | undefined;
  const discard = async (): Promise<boolean> => {
    if (!pending) {
      return false;
    }
    if (!await api.llama_memory_seq_rm(memory, 0, pending.start + pending.next, -1)) {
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
      if (pending) {
        if (pending.start + pending.next !== nextPosition) {
          throw new LlamaCppBrowserError({ code: 'runtime-error', details: 'Unexpected position in the unconfirmed decode suffix.' });
        }
        if (pending.candidates[pending.next] !== token) {
          await discard();
          return false;
        }
        pending.next++;
        counters.accepted++;
        if (pending.next === pending.candidates.length) {
          pending = undefined;
        }
        return true;
      }
      if (limit < 1) {
        return false;
      }
      const candidates = lookup({ tokens, seed: token, limit });
      if (!candidates.length) {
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
      const status = await api.llama_process(context, core.constant({ name: 'LLAMA_PROCESS_TYPE_DECODE' }), batch);
      if (status === 2) {
        checkCancelled();
      }
      if (status !== 0) {
        throw new LlamaCppBrowserError({ code: 'runtime-error', details: 'The runtime could not evaluate the verification batch.' });
      }
      counters.batches++;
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
  lookup,
};
