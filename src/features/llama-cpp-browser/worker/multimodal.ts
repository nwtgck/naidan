import type { ChatPromptPart } from '@/features/llama-cpp-browser/runtime/chat-bindings';
import { logOperation, logFailure, type DiagnosticStage } from '@/features/llama-cpp-browser/debug-log';
import type { Core } from '@/features/llama-cpp-browser/runtime/core';
import type { LlamaContext, LlamaRecordAllocation, MtmdBitmap, MtmdContext, MtmdInputChunks, MtmdInputParts } from '@/features/llama-cpp-browser/runtime/native-handles';
import type { CInt, CUChar, CULong, Ptr } from 'llama-cpp-browser-core/llama-cpp/api/functions';
import { decodeImage } from '@/features/llama-cpp-browser/runtime/image-input';
import { LlamaCppBrowserError } from '@/features/llama-cpp-browser/types';

export function splitImagePrompt({ prompt, images }: { prompt: readonly ChatPromptPart[], images: { marker: string, blob: Blob }[] }): ({ type: 'text', text: string, isInput: boolean } | { type: 'image', blob: Blob })[] {
  const parts: ({ type: 'text', text: string, isInput: boolean } | { type: 'image', blob: Blob })[] = [];
  const text = prompt.map(part => part.text).join('');
  let end = 0;
  const spans = prompt.map(part => {
    const start = end;
    end += part.text.length;
    return { ...part, start, end };
  });
  let spanIndex = 0;
  const appendText = ({ start, end }: { start: number, end: number }): void => {
    if (start >= end) {
      return;
    }
    while (spanIndex < spans.length) {
      const span = spans[spanIndex]!;
      if (span.end <= start) {
        spanIndex++;
        continue;
      }
      if (span.start >= end) {
        break;
      }
      const from = Math.max(start, span.start);
      const to = Math.min(end, span.end);
      parts.push({ type: 'text', text: text.slice(from, to), isInput: span.isInput });
      if (span.end > end) {
        break;
      }
      spanIndex++;
    }
  };
  let offset = 0;
  for (const { marker, blob } of images) {
    const position = text.indexOf(marker, offset);
    if (!marker || position < 0 || text.indexOf(marker, position + marker.length) !== -1) {
      throw new LlamaCppBrowserError({ code: 'template-unsupported' });
    }
    appendText({ start: offset, end: position });
    parts.push({ type: 'image', blob });
    offset = position + marker.length;
  }
  appendText({ start: offset, end: text.length });
  return parts;
}

/** Native mtmd owns image preprocessing, embedding and model-specific positions. */
export async function prepareMultimodal({ core, projector, prompt, images }: {
  core: Core, projector: MtmdContext | 0n, prompt: readonly ChatPromptPart[], images: { marker: string, blob: Blob }[],
}): Promise<{ positions: number, tokenCount: number, textTokens: number[], evaluate: ({ context, capacity }: { context: LlamaContext | 0n, capacity: number }) => Promise<number>, dispose: () => Promise<void> }> {
  if (projector === 0n) {
    throw new LlamaCppBrowserError({ code: 'unsupported-input' });
  }
  let stage: DiagnosticStage = 'image-decode';
  const allocations: bigint[] = [];
  const bitmaps: MtmdBitmap[] = [];
  let chunks: MtmdInputChunks | 0n = 0n;
  const record = <Name extends string>({ name }: { name: Name }): LlamaRecordAllocation<Name> => {
    const pointer = core.allocRecord({ name });
    allocations.push(pointer);
    return pointer;
  };
  const allocate = ({ bytes }: { bytes: number }): bigint => {
    const pointer = core.alloc({ bytes });
    allocations.push(pointer);
    return pointer;
  };
  const dispose = async (): Promise<void> => {
    if (chunks !== 0n) {
      const owned = chunks;
      chunks = 0n;
      await core.api.mtmd_input_chunks_free(owned);
    }
  };
  try {
    const parts: LlamaRecordAllocation<'mtmd_input_part'>[] = [];
    for (const part of splitImagePrompt({ prompt, images })) {
      const input = record({ name: 'mtmd_input_part' });
      parts.push(input);
      switch (part.type) {
      case 'text': {
        const text = record({ name: 'mtmd_input_text' });
        const data = core.utf8({ text: part.text });
        allocations.push(data);
        for (const [field, value] of Object.entries({ text: data, text_len: BigInt(new TextEncoder().encode(part.text).length), add_special: 0, parse_special: Number(!part.isInput) })) {
          core.setField({ name: 'mtmd_input_text', pointer: text, field, value });
        }
        core.setField({ name: 'mtmd_input_part', pointer: input, field: 'text', value: text });
        break;
      }
      case 'image': {
        await logOperation({ diagnostic: { event: 'operation-start', stage: 'image-decode', imageCount: images.length, imageIndex: bitmaps.length } });
        const { width, height, rgb } = await decodeImage({ blob: part.blob });
        const data: bigint = core.alloc({ bytes: rgb.byteLength });
        core.bytes({ pointer: data, length: rgb.byteLength }).set(rgb);
        let bitmap: MtmdBitmap | 0n;
        try {
          bitmap = await core.api.mtmd_bitmap_init(width, height, data as Ptr<CUChar>);
        } finally {
          core.free({ pointer: data });
        }
        if (bitmap === 0n) {
          throw new LlamaCppBrowserError({ code: 'unsupported-input' });
        }
        await logOperation({ diagnostic: { event: 'operation-complete', stage: 'image-decode', imageCount: images.length, imageIndex: bitmaps.length, imageWidth: width, imageHeight: height } });
        bitmaps.push(bitmap);
        core.setField({ name: 'mtmd_input_part', pointer: input, field: 'bitmap', value: bitmap });
        break;
      }
      default: {
        const exhaustive: never = part;
        throw new Error(`Unknown part: ${exhaustive}`);
      }
      }
    }
    const pointers = allocate({ bytes: parts.length * core.pointerBytes });
    const bytes = core.bytes({ pointer: pointers, length: parts.length * core.pointerBytes });
    const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
    parts.forEach((pointer, index) => {
      if (core.pointerBytes === 8) {
        view.setBigUint64(index * 8, pointer, true);
      } else {
        view.setUint32(index * 4, Number(pointer), true);
      }
    });
    stage = 'image-tokenize';
    await logOperation({ diagnostic: { event: 'operation-start', stage, imageCount: images.length } });
    chunks = await core.api.mtmd_input_chunks_init();
    if (chunks === 0n) {
      throw new LlamaCppBrowserError({ code: 'unsupported-input' });
    }
    const statusCode = await core.api.mtmd_tokenize_from_parts(projector, chunks, pointers as MtmdInputParts, BigInt(parts.length), 1);
    if (statusCode !== 0) {
      await logOperation({ diagnostic: { event: 'operation-complete', stage, imageCount: images.length, statusCode } });
      throw new LlamaCppBrowserError({ code: 'unsupported-input' });
    }
    const count = await core.api.mtmd_input_chunks_size(chunks);
    // Sampling needs logits from a final text token, typically the assistant prefix.
    if (count === 0n || await core.api.mtmd_input_chunk_get_type(await core.api.mtmd_input_chunks_get(chunks, count - 1n)) !== core.constant({ name: 'MTMD_INPUT_CHUNK_TYPE_TEXT' })) {
      throw new LlamaCppBrowserError({ code: 'template-unsupported' });
    }
    const positions = await core.api.mtmd_helper_get_n_pos(chunks);
    const tokenCount = Number(await core.api.mtmd_helper_get_n_tokens(chunks));
    if (!Number.isSafeInteger(tokenCount) || tokenCount < 1) {
      throw new LlamaCppBrowserError({ code: 'runtime-error' });
    }
    const textTokens: number[] = [];
    const tokenSize = allocate({ bytes: core.pointerBytes });
    for (let index = 0n; index < count; index++) {
      const chunk = await core.api.mtmd_input_chunks_get(chunks, index);
      if (await core.api.mtmd_input_chunk_get_type(chunk) !== core.constant({ name: 'MTMD_INPUT_CHUNK_TYPE_TEXT' })) {
        continue;
      }
      const pointer = await core.api.mtmd_input_chunk_get_tokens_text(chunk, tokenSize as Ptr<CULong>);
      const sizeBytes = core.bytes({ pointer: tokenSize, length: core.pointerBytes });
      const sizeView = new DataView(sizeBytes.buffer, sizeBytes.byteOffset, sizeBytes.byteLength);
      const length = core.pointerBytes === 8 ? Number(sizeView.getBigUint64(0, true)) : sizeView.getUint32(0, true);
      const bytes = core.bytes({ pointer, length: length * 4 });
      const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
      for (let index = 0; index < length; index++) {
        textTokens.push(view.getInt32(index * 4, true));
      }
    }
    if (!Number.isSafeInteger(positions) || positions < 1) {
      throw new LlamaCppBrowserError({ code: 'runtime-error' });
    }
    await logOperation({ diagnostic: { event: 'operation-complete', stage, imageCount: images.length, chunkCount: Number(count), positions, tokens: tokenCount, statusCode } });
    return {
      positions,
      tokenCount,
      textTokens,
      dispose,
      async evaluate({ context, capacity }) {
        const nextPosition: bigint = core.alloc({ bytes: Int32Array.BYTES_PER_ELEMENT });
        try {
          core.bytes({ pointer: nextPosition, length: 4 }).fill(0);
          await logOperation({ diagnostic: { event: 'operation-start', stage: 'image-evaluate', imageCount: images.length, chunkCount: Number(count), positions, tokens: tokenCount } });
          const status = await core.api.mtmd_helper_eval_chunks(projector, context, chunks, 0, 0, 128, 1, nextPosition as Ptr<CInt>);
          if (status !== 0) {
            await logOperation({ diagnostic: { event: 'operation-complete', stage: 'image-evaluate', statusCode: status } });
            throw new LlamaCppBrowserError({ code: 'runtime-error' });
          }
          const bytes = core.bytes({ pointer: nextPosition, length: 4 });
          const position = new DataView(bytes.buffer, bytes.byteOffset, 4).getInt32(0, true);
          await logOperation({ diagnostic: { event: 'operation-complete', stage: 'image-evaluate', statusCode: status, nextPosition: position, positions, tokens: tokenCount } });
          if (position < 1 || position >= capacity) {
            throw new LlamaCppBrowserError({ code: 'context-full' });
          }
          return position;
        } catch (error) {
          logFailure({ stage: 'image-evaluate', error });
          throw error;
        } finally {
          core.free({ pointer: nextPosition });
        }
      },
    };
  } catch (error) {
    logFailure({ stage, error });
    await dispose();
    throw error;
  } finally {
    for (const bitmap of bitmaps.reverse()) {
      await core.api.mtmd_bitmap_free(bitmap);
    }
    for (const pointer of allocations.reverse()) {
      core.free({ pointer });
    }
  }
}

export const TEST_ONLY = {
};
