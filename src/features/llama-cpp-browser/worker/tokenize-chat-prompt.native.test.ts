// @vitest-environment node
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import createNativeModule from 'llama-cpp-browser-core/llama-cpp/profiles/cpu-wasm32/test/core.mjs';
import { attachCore } from '@/features/llama-cpp-browser/runtime/core';
import type { ChatPromptPart } from '@/features/llama-cpp-browser/runtime/chat-bindings';
import type { LlamaVocabulary } from '@/features/llama-cpp-browser/runtime/native-handles';
import { allocNativeCharBuffer } from '@/features/llama-cpp-browser/runtime/native-utf8';
import { createByteBpeMetadataGguf } from './test-utils/synthetic-gguf.test-support';
import { encodeChatPrompt, tokenizeChatPrompt } from './tokenize-chat-prompt';
import { tokenizePrompt } from './tokenize-prompt';
import { promptCheckpointBoundary } from './prompt-checkpoint';

describe.each(['gpt-2', 'qwen35'] as const)('native BPE pretokenizer %s', preTokenizer => {
  const filename = '/byte-bpe-token-boundaries.gguf';
  const shortUserDefined = '<fixture>';
  const crossingUserDefined = `\
JOIN\u0020
NEXT`;
  const longUserDefined = '<fixture:' + '日'.repeat(100) + '>';
  let core: ReturnType<typeof attachCore>;
  let model: Awaited<ReturnType<typeof core.api.llama_model_load_from_file>> = 0n;
  let vocab: LlamaVocabulary;

  beforeAll(async () => {
    const folder = path.resolve('node_modules/llama-cpp-browser-core/runtimes/llama-cpp-browser-core/profiles/cpu-wasm32/test');
    const module = await createNativeModule({
      wasmBinary: await readFile(path.join(folder, 'core.wasm')),
      print() {},
      printErr() {},
    });
    core = attachCore({ module, callMode: 'direct' });
    await core.api.llama_backend_init();
    core.module.FS.writeFile(filename, createByteBpeMetadataGguf({ preTokenizer, userDefinedTokens: [shortUserDefined, crossingUserDefined, longUserDefined] }));
    const source = core.utf8({ text: filename });
    const params = core.allocRecord({ name: 'llama_model_params' });
    using _cleanup = {
      [Symbol.dispose]() {
        core.free({ pointer: params });
        core.free({ pointer: source });
      },
    };
    await core.api.llama_model_default_params(params);
    core.setField({ name: 'llama_model_params', pointer: params, field: 'vocab_only', value: 1 });
    core.setField({ name: 'llama_model_params', pointer: params, field: 'n_gpu_layers', value: 0 });
    model = await core.api.llama_model_load_from_file(source, params);
    expect(model).not.toBe(0n);
    const nativeVocabulary = await core.api.llama_model_get_vocab(model);
    if (nativeVocabulary === 0n) {
      throw new Error('Synthetic model did not expose a vocabulary');
    }
    vocab = nativeVocabulary;
    expect(await core.api.llama_vocab_type(vocab)).toBe(core.constant({ name: 'LLAMA_VOCAB_TYPE_BPE' }));
    expect(await core.api.llama_vocab_n_tokens(vocab)).toBe(263);
  });

  afterAll(async () => {
    if (!core) {
      return;
    }
    try {
      if (model !== 0n) {
        await core.api.llama_model_free(model);
      }
    } finally {
      if (core.module.FS.analyzePath(filename, false).exists) {
        core.module.FS.unlink(filename);
      }
      await core.api.llama_backend_free();
    }
  });

  async function nativeTokens({ text, parseSpecial }: { text: string, parseSpecial: boolean }): Promise<number[]> {
    const source = core.utf8({ text });
    using _source = {
      [Symbol.dispose]() {
        core.free({ pointer: source });
      },
    };
    const result = await tokenizePrompt({
      core,
      vocab,
      prompt: source,
      promptBytes: new TextEncoder().encode(text).length,
      contextTokens: 4096,
      addSpecial: false,
      parseSpecial,
      onTokenize: () => {},
    });
    using _result = {
      [Symbol.dispose]() {
        core.free({ pointer: result.pointer });
      },
    };
    return result.tokens;
  }

  async function preparedPrompt({ parts, contextTokens }: { parts: ChatPromptPart[], contextTokens: number }) {
    const encoded = encodeChatPrompt({ parts });
    const prompt = allocNativeCharBuffer({ core, bytes: Math.max(1, encoded.data.length) });
    core.bytes({ pointer: prompt, length: encoded.data.length }).set(encoded.data);
    let transferred = false;
    try {
      const result = await tokenizeChatPrompt({ core, vocab, prompt, parts: encoded.parts, contextTokens, onTokenize: () => {} });
      transferred = true;
      return {
        ...result,
        prompt,
        text: parts.map(part => part.text).join(''),
        [Symbol.dispose]() {
          try {
            core.free({ pointer: result.pointer });
          } finally {
            core.free({ pointer: prompt });
          }
        },
      };
    } finally {
      if (!transferred) {
        core.free({ pointer: prompt });
      }
    }
  }

  describe('prompt boundaries with a real native byte-level BPE vocabulary', () => {
    it('joins an ordinary whitespace merge that separate native span calls lose', async () => {
      const whole = await nativeTokens({ text: 'hello \n', parseSpecial: false });
      const oldSegments = [...await nativeTokens({ text: 'hello ', parseSpecial: false }), ...await nativeTokens({ text: '\n', parseSpecial: true })];
      expect(oldSegments).not.toEqual(whole);
      // The self-authored vocabulary puts its only merged token after the 256 bytes.
      expect(whole.at(-1)).toBe(259);
      using result = await preparedPrompt({ parts: [{ text: 'hello ', isInput: true }, { text: '\n', isInput: false }], contextTokens: 4096 });
      expect(result.tokens).toEqual(whole);
      expect(result.parts).toEqual([{ byteOffset: 0, byteLength: 7, parseSpecial: false, tokenOffset: 0, tokenCount: 6, addSpecial: false }]);
    });

    it('keeps trusted controls and identical literal input text distinct', async () => {
      using result = await preparedPrompt({ parts: [{ text: '<s>', isInput: false }, { text: '<s>hello ', isInput: true }, { text: '\n</s>', isInput: false }], contextTokens: 4096 });
      const ordinary = await nativeTokens({ text: '<s>hello \n', parseSpecial: false });
      expect(result.tokens).toEqual([1, ...ordinary, 2]);
      expect(result.tokens.filter(token => token === 1)).toHaveLength(1);
      expect(result.tokens.filter(token => token === 2)).toHaveLength(1);
      expect(result.tokens).toContain(259);
      expect(result.parts.map(part => part.parseSpecial)).toEqual([true, false, true]);
    });

    it('preserves Unicode and NUL bytes while allowing the final whitespace merge', async () => {
      const text = '日本語\0😀 \n';
      using result = await preparedPrompt({ parts: [{ text: '日本語\0😀 ', isInput: true }, { text: '\n', isInput: false }], contextTokens: 4096 });
      expect(result.tokens).toEqual(await nativeTokens({ text, parseSpecial: false }));
      expect(result.tokens.at(-1)).toBe(259);
      expect(Array.from(core.bytes({ pointer: result.prompt, length: new TextEncoder().encode(text).length }))).toEqual(Array.from(new TextEncoder().encode(text)));
    });

    it('keeps native USER_DEFINED input tokens as barriers even when parseSpecial is false', async () => {
      expect(await nativeTokens({ text: shortUserDefined, parseSpecial: false })).toEqual([260]);
      expect(await core.api.llama_vocab_get_attr(vocab, 260) & core.constant({ name: 'LLAMA_TOKEN_ATTR_USER_DEFINED' })).not.toBe(0);
      using result = await preparedPrompt({ parts: [{ text: `hello ${shortUserDefined}tail `, isInput: true }, { text: '\n', isInput: false }], contextTokens: 4096 });
      expect(result.tokens).toEqual(await nativeTokens({ text: `hello ${shortUserDefined}tail \n`, parseSpecial: false }));
      const special = result.parts.find(part => result.tokens[part.tokenOffset] === 260);
      expect(special).toMatchObject({ byteLength: shortUserDefined.length, parseSpecial: true, tokenCount: 1 });
      expect(result.tokens.at(-1)).toBe(259);
    });

    it('retains original spans when joining whitespace would newly recognize a USER_DEFINED token', async () => {
      expect(await nativeTokens({ text: crossingUserDefined, parseSpecial: false })).toEqual([261]);
      const baseline = [...await nativeTokens({ text: 'JOIN ', parseSpecial: false }), ...await nativeTokens({ text: '\nNEXT', parseSpecial: true })];
      using result = await preparedPrompt({ parts: [{ text: 'JOIN ', isInput: true }, { text: '\nNEXT', isInput: false }], contextTokens: 4096 });
      expect(result.tokens).toEqual(baseline);
      expect(result.tokens).not.toContain(261);
      expect(result.parts.map(part => part.parseSpecial)).toEqual([false, true]);
    });

    it.each(['memory-growth', 'allocation-refused'] as const)('handles real long UTF-8 native token pieces and %s without retaining scratch views', async scenario => {
      const length = new TextEncoder().encode(longUserDefined).length;
      expect(length).toBeGreaterThan(256);
      const parts = [{ text: `prefix ${longUserDefined}tail `, isInput: true }, { text: '\n', isInput: false }];
      const whole = await nativeTokens({ text: parts.map(part => part.text).join(''), parseSpecial: false });
      const baseline = [...await nativeTokens({ text: parts[0]!.text, parseSpecial: false }), ...await nativeTokens({ text: parts[1]!.text, parseSpecial: true })];
      expect(whole).not.toEqual(baseline);
      const nativePiece = core.api.llama_token_to_piece;
      const allocate = core.tryAlloc;
      const allocateRequired = core.alloc;
      const reads: { capacity: number, returned: number, pointer: bigint }[] = [];
      const allocations: bigint[] = [];
      using freed = vi.spyOn(core, 'free');
      let refused = false;
      {
        let growth: bigint | undefined;
        using _growth = {
          [Symbol.dispose]() {
            if (growth !== undefined) {
              core.free({ pointer: growth });
            }
          },
        };
        using _allocation = vi.spyOn(core, 'tryAlloc').mockImplementation(args => {
          if (scenario === 'allocation-refused' && !refused && args.bytes === length) {
            refused = true;
            return undefined;
          }
          const pointer = allocate(args);
          if (pointer !== undefined) {
            allocations.push(pointer);
          }
          return pointer;
        });
        using _requiredAllocation = vi.spyOn(core, 'alloc').mockImplementation(args => {
          const pointer = allocateRequired(args);
          allocations.push(pointer);
          return pointer;
        });
        using _pieces = vi.spyOn(core.api, 'llama_token_to_piece').mockImplementation(async (...args) => {
          const returned = await nativePiece(...args);
          if (args[1] === 262) {
            reads.push({ capacity: args[3], returned, pointer: args[2] });
            if (scenario === 'memory-growth' && returned === length && growth === undefined) {
              const before = core.module.HEAPU8.buffer;
              // Force actual allocator-driven Wasm growth after the native write,
              // before the awaited caller reads the piece from its numeric pointer.
              expect(before.byteLength).toBeLessThanOrEqual(128 * 1024 * 1024);
              growth = core.alloc({ bytes: before.byteLength + 1 });
              expect(core.module.HEAPU8.buffer).not.toBe(before);
              expect(before.byteLength).toBe(0);
            }
          }
          return returned;
        });
        {
          using result = await preparedPrompt({ parts, contextTokens: 4096 });
          expect(reads[0]).toMatchObject({ capacity: 256, returned: -length });
          if (scenario === 'memory-growth') {
            expect(growth).toBeDefined();
            expect(reads).toHaveLength(2);
            expect(reads[1]).toMatchObject({ capacity: length, returned: length });
            expect(result.tokens).toEqual(whole);
            expect(result.parts.find(part => result.tokens[part.tokenOffset] === 262)).toMatchObject({ byteLength: length, parseSpecial: true, tokenCount: 1 });
          } else {
            expect(refused).toBe(true);
            expect(reads).toHaveLength(1);
            expect(result.tokens).toEqual(baseline);
          }
        }
      }
      for (const read of reads) {
        // The allocator may reuse an address; each corresponding allocation
        // must have one free, rather than requiring distinct numeric pointers.
        const count = allocations.filter(pointer => pointer === read.pointer).length;
        expect(freed.mock.calls.filter(([args]) => args.pointer === read.pointer)).toHaveLength(count);
      }
    });

    it('uses canonical run metadata to checkpoint before the generation marker', async () => {
      const generationPrompt = '<s>assistant\n';
      using result = await preparedPrompt({ parts: [{ text: 'hello ', isInput: true }, { text: `\n${generationPrompt}`, isInput: false }], contextTokens: 4096 });
      const prefix = await nativeTokens({ text: 'hello \n', parseSpecial: false });
      const boundary = await promptCheckpointBoundary({
        core,
        vocab,
        prompt: result.text,
        promptPointer: result.prompt,
        generationPrompt,
        tokens: result.tokens,
        parts: result.parts,
        onTokenize: () => {},
      });
      expect(boundary).toBe(prefix.length);
      expect(result.tokens.slice(0, boundary)).toEqual(prefix);
    });

    it('places a checkpoint before a token that crosses the generation suffix boundary', async () => {
      using result = await preparedPrompt({ parts: [{ text: 'hello ', isInput: true }, { text: '\n<s>assistant\n', isInput: false }], contextTokens: 4096 });
      const prefix = await nativeTokens({ text: 'hello', parseSpecial: false });
      const boundary = await promptCheckpointBoundary({
        core,
        vocab,
        prompt: result.text,
        promptPointer: result.prompt,
        generationPrompt: '\n<s>assistant\n',
        tokens: result.tokens,
        parts: result.parts,
        onTokenize: () => {},
      });
      expect(boundary).toBe(prefix.length);
      expect(result.tokens.slice(0, boundary)).toEqual(prefix);
      expect(result.tokens[boundary]).toBe(259);
    });

    it('preserves a valid generated suffix as the exact prefix of a cold continuation', async () => {
      const initial = '<s>assistant\n';
      const generated = `\
hello 
</s>`;
      const cached = [...await nativeTokens({ text: initial, parseSpecial: true }), ...await nativeTokens({ text: generated, parseSpecial: true })];
      using continuation = await preparedPrompt({
        contextTokens: 4096,
        parts: [{ text: initial, isInput: false }, { text: 'hello ', isInput: true }, {
          text: `\

</s><s>tool
ok</s><s>assistant
`,
          isInput: false,
        }],
      });
      expect(continuation.tokens.slice(0, cached.length)).toEqual(cached);
      expect(continuation.tokens.length).toBeGreaterThan(cached.length);
    });

    it.each(['hello', '日本語\0😀', 'e\u0301'])('reserves exactly one generation slot after canonicalizing %j', async prefix => {
      const parts = [{ text: prefix + ' ', isInput: true }, { text: '\n', isInput: false }];
      const whole = await nativeTokens({ text: prefix + ' \n', parseSpecial: false });
      using result = await preparedPrompt({ parts, contextTokens: whole.length + 1 });
      expect(result.tokens).toEqual(whole);
      await expect(preparedPrompt({ parts, contextTokens: whole.length })).rejects.toThrow('context-full');
    });

    it('allows multiple boundary merges to fit the final context budget', async () => {
      const parts = [{ text: 'a ', isInput: true }, { text: '\n ', isInput: false }, { text: '\n ', isInput: true }, { text: '\n', isInput: false }];
      const whole = await nativeTokens({ text: 'a \n \n \n', parseSpecial: false });
      expect(whole).toEqual([100, 259, 259, 259]);
      using result = await preparedPrompt({ parts, contextTokens: 5 });
      expect(result.tokens).toEqual(whole);
      await expect(preparedPrompt({ parts, contextTokens: 4 })).rejects.toThrow('context-full');
    });
  });
});
