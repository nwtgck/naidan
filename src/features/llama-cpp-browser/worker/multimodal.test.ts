import { afterEach, describe, expect, it, vi } from 'vitest';
import { prepareMultimodal, splitImagePrompt } from './multimodal';
import type { Core } from '@/features/llama-cpp-browser/runtime/core';
import type { LlamaContext, MtmdContext } from '@/features/llama-cpp-browser/runtime/native-handles';
import { decodeImage } from '@/features/llama-cpp-browser/runtime/image-input';

vi.mock('../runtime/image-input', () => ({ decodeImage: vi.fn(async () => ({ width: 1, height: 1, rgb: new Uint8Array([10, 20, 30]) })) }));

afterEach(() => vi.clearAllMocks());

function fixture({ pointerBytes }: { pointerBytes: 4 | 8 }) {
  const memory = new Uint8Array(65536);
  let next = 16;
  const allocated = new Set<bigint>();
  const records = new Map<bigint, Record<string, number | bigint>>();
  const observedParts: string[] = [];
  const observedText: { text: string, addSpecial: number | bigint | undefined, parseSpecial: number | bigint | undefined }[] = [];
  const allocate = ({ bytes }: { bytes: number }): bigint => {
    const pointer = BigInt(next);
    next += bytes + 16;
    allocated.add(pointer);
    return pointer;
  };
  const tokenPointer = allocate({ bytes: 8 });
  new DataView(memory.buffer).setInt32(Number(tokenPointer), 7, true);
  new DataView(memory.buffer).setInt32(Number(tokenPointer) + 4, 8, true);
  const api = {
    mtmd_bitmap_init: vi.fn(async () => allocate({ bytes: 16 })),
    mtmd_bitmap_free: vi.fn(async (pointer: bigint) => {
      allocated.delete(pointer);
    }),
    mtmd_input_chunks_init: vi.fn(async () => allocate({ bytes: 16 })),
    mtmd_input_chunks_free: vi.fn(async (pointer: bigint) => {
      allocated.delete(pointer);
    }),
    mtmd_tokenize_from_parts: vi.fn(async (_projector: bigint, _chunks: bigint, pointers: bigint, count: bigint) => {
      const view = new DataView(memory.buffer);
      for (let index = 0; index < Number(count); index++) {
        const offset = Number(pointers) + index * pointerBytes;
        const pointer = pointerBytes === 8 ? view.getBigUint64(offset, true) : BigInt(view.getUint32(offset, true));
        const part = records.get(pointer)!;
        observedParts.push(part.bitmap ? 'image' : 'text');
        if (part.text) {
          const record = records.get(BigInt(part.text))!;
          const start = Number(record.text);
          observedText.push({ text: new TextDecoder().decode(memory.subarray(start, start + Number(record.text_len))), addSpecial: record.add_special, parseSpecial: record.parse_special });
        }
      }
      return 0;
    }),
    mtmd_input_chunks_size: vi.fn(async () => 1n),
    mtmd_input_chunks_get: vi.fn(async () => 5000n),
    mtmd_input_chunk_get_type: vi.fn(async () => 0),
    mtmd_helper_get_n_pos: vi.fn(async () => 11),
    mtmd_helper_get_n_tokens: vi.fn(async () => 40n),
    mtmd_input_chunk_get_tokens_text: vi.fn(async (_chunk: bigint, size: bigint) => {
      const view = new DataView(memory.buffer);
      if (pointerBytes === 8) {
        view.setBigUint64(Number(size), 2n, true);
      } else {
        view.setUint32(Number(size), 2, true);
      }
      return tokenPointer;
    }),
    mtmd_helper_eval_chunks: vi.fn(async (_projector: bigint, _context: bigint, _chunks: bigint, _past: number, _sequence: number, _batch: number, _logits: number, output: bigint) => {
      new DataView(memory.buffer).setInt32(Number(output), 13, true);
      return 0;
    }),
  };
  const core = {
    pointerBytes,
    api,
    alloc: allocate,
    allocRecord: ({ name: _name }: { name: string }) => {
      const pointer = allocate({ bytes: 64 });
      records.set(pointer, {});
      return pointer;
    },
    free: ({ pointer }: { pointer: bigint }) => {
      allocated.delete(pointer);
    },
    bytes: ({ pointer, length }: { pointer: bigint, length: number }) => memory.subarray(Number(pointer), Number(pointer) + length),
    utf8: ({ text }: { text: string }) => {
      const data = new TextEncoder().encode(text);
      const pointer = allocate({ bytes: data.length + 1 });
      memory.set(data, Number(pointer));
      return pointer;
    },
    setField: ({ pointer, field, value }: { pointer: bigint, field: string, value: number | bigint }) => {
 records.get(pointer)![field] = value;
    },
    constant: () => 0,
  } as unknown as Core;
  return { core, api, allocated, tokenPointer, observedParts, observedText };
}

const blob = new Blob(['image'], { type: 'image/png' });

describe('native multimodal orchestration', () => {
  it.each([4, 8] as const)('uses %i-byte pointer arrays, preserves part order and trusts native next position', async pointerBytes => {
    const host = fixture({ pointerBytes });
    const prepared = await prepareMultimodal({ core: host.core, projector: 1n as MtmdContext, prompt: [{ text: 'before<marker>after', isInput: false }], images: [{ marker: '<marker>', blob }] });
    expect(host.observedParts).toEqual(['text', 'image', 'text']);
    expect(prepared.positions).toBe(11);
    expect(prepared.tokenCount).toBe(40);
    expect(prepared.textTokens).toEqual([7, 8]);
    expect(await prepared.evaluate({ context: 2n as LlamaContext, capacity: 100 })).toBe(13);
    expect(host.api.mtmd_helper_eval_chunks).toHaveBeenCalledWith(1n, 2n, expect.any(BigInt), 0, 0, 128, 1, expect.any(BigInt));
    expect(host.api.mtmd_bitmap_free).toHaveBeenCalledOnce();
    await prepared.dispose();
    await prepared.dispose();
    expect(host.api.mtmd_input_chunks_free).toHaveBeenCalledOnce();
    expect([...host.allocated]).toEqual([host.tokenPointer]);
  });

  it('frees native parts and bitmaps when preprocessing fails', async () => {
    const host = fixture({ pointerBytes: 8 });
    host.api.mtmd_tokenize_from_parts.mockResolvedValue(2);
    await expect(prepareMultimodal({ core: host.core, projector: 1n as MtmdContext, prompt: [{ text: '<marker>after', isInput: false }], images: [{ marker: '<marker>', blob }] })).rejects.toThrow('unsupported-input');
    expect([...host.allocated]).toEqual([host.tokenPointer]);
  });

  it('rejects an image-ending prompt without valid text logits', async () => {
    const host = fixture({ pointerBytes: 4 });
    host.api.mtmd_input_chunk_get_type.mockResolvedValue(1);
    await expect(prepareMultimodal({ core: host.core, projector: 1n as MtmdContext, prompt: [{ text: '<marker>', isInput: false }], images: [{ marker: '<marker>', blob }] })).rejects.toThrow('template-unsupported');
    expect([...host.allocated]).toEqual([host.tokenPointer]);
  });

  it('fails before decoding when no projector is loaded', async () => {
    await expect(prepareMultimodal({ core: fixture({ pointerBytes: 4 }).core, projector: 0n, prompt: [{ text: '<marker>', isInput: false }], images: [{ marker: '<marker>', blob }] })).rejects.toThrow('unsupported-input');
    expect(decodeImage).not.toHaveBeenCalled();
  });

  it('rejects templates that omit, duplicate or reorder image markers', () => {
    for (const prompt of ['none', '<a><a>', '<b><a>']) {
      expect(() => splitImagePrompt({ prompt: [{ text: prompt, isInput: false }], images: [{ marker: '<a>', blob }, { marker: '<b>', blob }] })).toThrow('template-unsupported');
    }
  });
});

describe('multimodal prompt segment boundaries', () => {
  it.each([4, 8] as const)('preserves literal input and template flags with %i-byte pointers', async pointerBytes => {
    const host = fixture({ pointerBytes });
    const prepared = await prepareMultimodal({
      core: host.core,
      projector: 1n as MtmdContext,
      prompt: [
        { text: '<s>', isInput: false },
        { text: '日本語\0<s><marker></s>', isInput: true },
        { text: 'assistant', isInput: false },
      ],
      images: [{ marker: '<marker>', blob }],
    });
    await using _prepared = {
      async [Symbol.asyncDispose]() {
        await prepared.dispose();
      },
    };
    expect(host.observedParts).toEqual(['text', 'text', 'image', 'text', 'text']);
    expect(host.observedText).toEqual([
      { text: '<s>', addSpecial: 0, parseSpecial: 1 },
      { text: '日本語\0<s>', addSpecial: 0, parseSpecial: 0 },
      { text: '</s>', addSpecial: 0, parseSpecial: 0 },
      { text: 'assistant', addSpecial: 0, parseSpecial: 1 },
    ]);
    await prepared.dispose();
    expect([...host.allocated]).toEqual([host.tokenPointer]);
  });

  it('recognizes a marker crossing native segments without merging literal and template text', () => {
    expect(splitImagePrompt({
      prompt: [
        { text: 'header', isInput: false },
        { text: 'a<mar', isInput: true },
        { text: 'ker>b', isInput: true },
        { text: 'tail', isInput: false },
      ],
      images: [{ marker: '<marker>', blob }],
    })).toEqual([
      { type: 'text', text: 'header', isInput: false },
      { type: 'text', text: 'a', isInput: true },
      { type: 'image', blob },
      { type: 'text', text: 'b', isInput: true },
      { type: 'text', text: 'tail', isInput: false },
    ]);
  });

  it('does not insert empty text chunks between adjacent images or empty segments', () => {
    expect(splitImagePrompt({ prompt: [{ text: '', isInput: false }, { text: '<a><b>', isInput: true }], images: [{ marker: '<a>', blob }, { marker: '<b>', blob }] })).toEqual([
      { type: 'image', blob }, { type: 'image', blob },
    ]);
    expect(() => splitImagePrompt({ prompt: [{ text: 'text', isInput: true }], images: [{ marker: '', blob }] })).toThrow('template-unsupported');
  });
});
