import type { TokenizedPromptPart } from './tokenize-chat-prompt';
import { tryAllocNativeTokenBuffer } from './tokenize-prompt';
import type { CheckpointObserver } from './checkpoint-performance';
import type { Core } from '@/features/llama-cpp-browser/runtime/core';
import type { LlamaCharBuffer, LlamaContext, LlamaStateBuffer, LlamaVocabulary } from '@/features/llama-cpp-browser/runtime/native-handles';
import { offsetNativeCharBuffer } from '@/features/llama-cpp-browser/runtime/native-utf8';
import { logDiagnostic } from '@/features/llama-cpp-browser/debug-log';

// Public llama.h ABI macro; unlike enums, it is absent from the generated schema.
const partialOnly = 1;

type CheckpointCore = Pick<Core, 'pointerBytes' | 'tryAlloc' | 'bytes' | 'free'> & {
  api: Pick<Core['api'], 'llama_get_memory' | 'llama_memory_seq_pos_min' | 'llama_memory_seq_pos_max'
    | 'llama_state_seq_get_size_ext' | 'llama_state_seq_get_data_ext' | 'llama_state_seq_set_data_ext'
    | 'llama_memory_seq_rm' | 'llama_tokenize' | 'llama_synchronize'>,
};

export type PromptCheckpoint = {
  pointer: LlamaStateBuffer,
  bytes: number,
  tokens: number[],
  // Exact bounds expected after the native snapshot has been read back.
  positionMin: number,
  positionMax: number,
};

export function disposePromptCheckpoint({ core, checkpoint }: { core: Pick<Core, 'free'>, checkpoint: PromptCheckpoint | undefined }): void {
  if (checkpoint) {
    core.free({ pointer: checkpoint.pointer });
  }
}

/** Keep one host-side Wasm allocation, with no duplicate JavaScript state buffer.
 * ON_DEVICE copies outlive host blobs, so this path permits explicit disposal. */
export async function capturePromptCheckpoint({ core, context, tokens, observer, standardSwaWindow }: {
  core: CheckpointCore, context: LlamaContext, tokens: number[], observer?: CheckpointObserver, standardSwaWindow?: number,
}): Promise<PromptCheckpoint | undefined> {
  try {
    const started = performance.now();
    const api = core.api;
    observer?.enter({ phase: 'capture-position' });
    const memory = await api.llama_get_memory(context);
    if (memory === 0n || tokens.length === 0) {
      return undefined;
    }
    const residentMin = await api.llama_memory_seq_pos_min(memory, 0);
    const positionMax = await api.llama_memory_seq_pos_max(memory, 0);
    if (!Number.isSafeInteger(residentMin) || residentMin < 0 || residentMin > positionMax || positionMax !== tokens.length - 1) {
      return undefined;
    }
    // Single-sequence state_write skips SWA-masked rows, including the
    // extra cells kept for a microbatch. A contiguous resident interval
    // must cover the entire serialized window before trusting its bounds.
    let positionMin = residentMin;
    if (standardSwaWindow !== undefined) {
      if (!Number.isSafeInteger(standardSwaWindow) || standardSwaWindow <= 0) {
        return undefined;
      }
      positionMin = Math.max(0, tokens.length - standardSwaWindow);
      if (residentMin > positionMin) {
        return undefined;
      }
    }
    observer?.enter({ phase: 'capture-size' });
    const size = await api.llama_state_seq_get_size_ext(context, 0, partialOnly);
    const pointerLimit = (1n << BigInt(core.pointerBytes * 8)) - 1n;
    if (size <= 0n || size > BigInt(Number.MAX_SAFE_INTEGER) || size > pointerLimit) {
      logDiagnostic({ diagnostic: { event: 'checkpoint-skipped', reason: 'checkpoint-size', tokens: tokens.length } });
      return undefined;
    }
    observer?.enter({ phase: 'capture-allocation' });
    const bytes = Number(size);
    // Reserve exactly the size reported by the state serializer for this buffer.
    const pointer = core.tryAlloc({ bytes }) as LlamaStateBuffer | undefined;
    if (pointer === undefined) {
      logDiagnostic({ diagnostic: { event: 'checkpoint-skipped', reason: 'checkpoint-allocation', bytes, tokens: tokens.length } });
      return undefined;
    }
    let owned = true;
    try {
      // Check the complete range before the native writer uses this pointer.
      core.bytes({ pointer, length: bytes });
      if (observer) {
        // The native writer also synchronizes. Only diagnostics add this earlier
        // wait to separate prior inference from serialization and readback.
        observer.enter({ phase: 'capture-prior-compute-wait' });
        await api.llama_synchronize(context);
      }
      observer?.enter({ phase: 'capture-readback' });
      if (await api.llama_state_seq_get_data_ext(context, pointer, size, 0, partialOnly) !== size) {
        logDiagnostic({ diagnostic: { event: 'checkpoint-skipped', reason: 'checkpoint-invalid', bytes, tokens: tokens.length } });
        return undefined;
      }
      const checkpoint = { pointer, bytes, tokens: tokens.slice(), positionMin, positionMax };
      logDiagnostic({ diagnostic: { event: 'checkpoint-created', bytes, tokens: tokens.length, elapsedMs: performance.now() - started } });
      owned = false;
      return checkpoint;
    } finally {
      if (owned) {
        core.free({ pointer });
      }
    }
  } finally {
    observer?.end();
  }
}

/** Partial restore leaves ordinary attention in place; trim its old suffix only
 * after restoring the recurrent/SWA state for the same verified token prefix. */
export async function restorePromptCheckpoint({ core, context, checkpoint, observer }: {
  core: CheckpointCore, context: LlamaContext, checkpoint: PromptCheckpoint, observer?: CheckpointObserver,
}): Promise<boolean> {
  try {
    const started = performance.now();
    const { pointer, bytes, tokens, positionMin, positionMax, ...unhandled } = checkpoint;
    unhandled satisfies Record<PropertyKey, never>;
    const api = core.api;
    observer?.enter({ phase: 'restore-memory' });
    const memory = await api.llama_get_memory(context);
    if (memory === 0n) {
      return false;
    }
    observer?.enter({ phase: 'restore-write' });
    if (await api.llama_state_seq_set_data_ext(context, pointer, BigInt(bytes), 0, partialOnly) !== BigInt(bytes)) {
      return false;
    }
    observer?.enter({ phase: 'restore-trim' });
    if (!await api.llama_memory_seq_rm(memory, 0, tokens.length, -1)) {
      return false;
    }
    observer?.enter({ phase: 'restore-verify' });
    if (await api.llama_memory_seq_pos_min(memory, 0) !== positionMin
      || await api.llama_memory_seq_pos_max(memory, 0) !== positionMax) {
      return false;
    }
    logDiagnostic({ diagnostic: { event: 'checkpoint-restored', bytes, tokens: tokens.length, elapsedMs: performance.now() - started } });
    return true;
  } finally {
    observer?.end();
  }
}

/** Prefer the native generation suffix boundary only when both text and actual
 * tokenization agree. Retain a final token for fresh logits in every case. */
export async function promptCheckpointBoundary({ core, vocab, prompt, promptPointer, generationPrompt, tokens, parts, onTokenize }: {
  core: CheckpointCore, vocab: LlamaVocabulary, prompt: string, promptPointer: LlamaCharBuffer, generationPrompt: string, tokens: number[], parts: readonly TokenizedPromptPart[], onTokenize: () => void,
}): Promise<number> {
  const fallback = Math.max(0, tokens.length - 1);
  if (!generationPrompt || !prompt.endsWith(generationPrompt)) {
    return fallback;
  }
  const prefix = prompt.slice(0, -generationPrompt.length);
  const length = new TextEncoder().encode(prefix).length;
  if (tokens.length < 2) {
    return fallback;
  }
  const part = parts.find(part => length >= part.byteOffset && length <= part.byteOffset + part.byteLength);
  if (!part) {
    return fallback;
  }
  // Earlier segments already have a proven token boundary. Never re-tokenize
  // user text as template syntax just to find an optional checkpoint.
  if (!part.addSpecial && length === part.byteOffset + part.byteLength) {
    return Math.min(fallback, part.tokenOffset + part.tokenCount);
  }
  if (!part.addSpecial && length === part.byteOffset) {
    return Math.min(fallback, part.tokenOffset);
  }
  const maximumCount = Math.min(part.tokenCount, tokens.length - 1 - part.tokenOffset);
  if (maximumCount < 1) {
    return fallback;
  }
  const textPointer = offsetNativeCharBuffer({ pointer: promptPointer, byteOffset: part.byteOffset });
  const textLength = length - part.byteOffset;
  const addSpecial = part.addSpecial ? 1 : 0;
  const parseSpecial = part.parseSpecial ? 1 : 0;
  let capacity = Math.min(maximumCount, 65536);
  let pointer = tryAllocNativeTokenBuffer({ core, capacity });
  if (pointer === undefined) {
    return fallback;
  }
  try {
    // Validate before passing native code a writable range, and reacquire the
    // view after it settles because tokenization can grow Wasm memory.
    core.bytes({ pointer, length: capacity * 4 });
    onTokenize();
    let count = await core.api.llama_tokenize(vocab, textPointer, textLength, pointer, capacity, addSpecial, parseSpecial);
    if (Number.isInteger(count) && count >= -2147483647 && count < -capacity && count >= -maximumCount) {
      const required = -count;
      const previous = pointer;
      pointer = undefined;
      core.free({ pointer: previous });
      capacity = required;
      pointer = tryAllocNativeTokenBuffer({ core, capacity });
      if (pointer === undefined) {
        return fallback;
      }
      core.bytes({ pointer, length: capacity * 4 });
      onTokenize();
      count = await core.api.llama_tokenize(vocab, textPointer, textLength, pointer, capacity, addSpecial, parseSpecial);
      if (count !== required) {
        return fallback;
      }
    }
    // A checkpoint is optional. Failed/overflowing tokenization must never
    // cause a huge allocation or invent a prefix boundary.
    if (!Number.isInteger(count) || count < 0 || count > capacity || count > maximumCount) {
      return fallback;
    }
    const bytes = core.bytes({ pointer, length: count * 4 });
    const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
    let common = 0;
    while (common < count && view.getInt32(common * 4, true) === tokens[part.tokenOffset + common]) {
      common++;
    }
    // Tokenization can merge across the generation suffix boundary. Capture
    // before that changed token instead of assuming the text split is a token split.
    return part.tokenOffset + common > 0 ? part.tokenOffset + common : fallback;
  } finally {
    if (pointer !== undefined) {
      core.free({ pointer });
    }
  }
}

export const TEST_ONLY = {
};
