import { describe, expect, it, vi } from 'vitest';
import { encodeChatPrompt, tokenizeChatPrompt } from './tokenize-chat-prompt';
import { coalescePromptTokenBoundaries } from './prompt-token-boundaries';
import type { ChatPromptPart } from '@/features/llama-cpp-browser/runtime/chat-bindings';
import type { LlamaAllocation, LlamaCharBuffer, LlamaConstant, LlamaVocabulary } from '@/features/llama-cpp-browser/runtime/native-handles';

const vocab = 1n as LlamaVocabulary;

type PromptApi = Parameters<typeof tokenizeChatPrompt>[0]['core']['api'];
type VocabularyType = Awaited<ReturnType<PromptApi['llama_vocab_type']>>;
type TokenAttribute = Awaited<ReturnType<PromptApi['llama_vocab_get_attr']>>;

function fixture({ parts }: { parts: ChatPromptPart[] }) {
  const encoded = encodeChatPrompt({ parts });
  const memory = new Uint8Array(8 * 1024 * 1024);
  const prompt = 16n as LlamaCharBuffer;
  memory.set(encoded.data, Number(prompt));
  let next = Math.ceil((encoded.data.length + 64) / 16) * 16;
  const allocations = new Map<bigint, number>();
  const policy = { bos: true, eos: false, sep: false, vocabType: 2, mergeWhitespace: false, userDefined: false, userDefinedText: '<u>', ordinaryAttrs: 0, specialAttrs: 0, roundTripMismatch: false };
  const constants: Record<string, number> = {
    LLAMA_VOCAB_TYPE_BPE: 2,
    LLAMA_TOKEN_ATTR_UNKNOWN: 1,
    LLAMA_TOKEN_ATTR_NORMAL: 4,
    LLAMA_TOKEN_ATTR_CONTROL: 8,
    LLAMA_TOKEN_ATTR_USER_DEFINED: 16,
    LLAMA_TOKEN_ATTR_BYTE: 32,
    LLAMA_TOKEN_ATTR_NORMALIZED: 64,
    LLAMA_TOKEN_ATTR_LSTRIP: 128,
    LLAMA_TOKEN_ATTR_RSTRIP: 256,
  };
  const tryAlloc = vi.fn(({ bytes }: { bytes: number | bigint }): bigint | undefined => {
    const length = Number(bytes);
    const pointer = BigInt(next);
    next += length + 16;
    allocations.set(pointer, length);
    return pointer;
  });
  const core = {
    constant: <Name extends string>({ name }: { name: Name }): LlamaConstant<Name> => {
      const value = constants[name];
      if (value === undefined) {
        throw new Error(`Unknown native constant: ${name}`);
      }
      return value as LlamaConstant<Name>;
    },
    tryAlloc,
    alloc: ({ bytes }: { bytes: number | bigint }) => {
      const pointer = tryAlloc({ bytes });
      if (pointer === undefined) {
        throw new Error('allocation failed');
      }
      return pointer as LlamaAllocation;
    },
    free: vi.fn(({ pointer }: { pointer: bigint }) => {
      if (!allocations.delete(pointer)) {
        throw new Error('Unowned or repeated free');
      }
    }),
    bytes: vi.fn(({ pointer, length }: { pointer: bigint, length: number | bigint }) => {
      const capacity = allocations.get(pointer);
      const source = pointer >= prompt && pointer + BigInt(length) <= prompt + BigInt(encoded.data.length);
      if (!source && (capacity === undefined || capacity < Number(length))) {
        throw new RangeError('Invalid native token span');
      }
      return memory.subarray(Number(pointer), Number(pointer) + Number(length));
    }),
    api: {
      llama_vocab_type: vi.fn(async (_vocab: bigint) => policy.vocabType as VocabularyType),
      llama_vocab_get_attr: vi.fn(async (_vocab: bigint, token: number) => (token <= 3 ? 8 | policy.specialAttrs : token === 696 ? 16 | policy.specialAttrs : 4 | policy.ordinaryAttrs) as TokenAttribute),
      llama_token_to_piece: vi.fn(async (_vocab: bigint, token: number, destination: bigint, capacity: number, lstrip: number, special: number) => {
        let bytes: Uint8Array;
        switch (token) {
        case 1: bytes = new TextEncoder().encode(special ? '<s>' : '');
          break;
        case 2: bytes = new TextEncoder().encode(special ? '</s>' : '');
          break;
        case 3: bytes = new TextEncoder().encode(special ? '<sep>' : '');
          break;
        case 695: bytes = Uint8Array.of(32, 10);
          break;
        case 696: bytes = new TextEncoder().encode(policy.userDefinedText);
          break;
        default: bytes = Uint8Array.of(policy.roundTripMismatch && token === 114 ? 63 : token - 10);
          break;
        }
        let removed = 0;
        while (removed < lstrip && bytes[removed] === 32) {
          removed++;
        }
        bytes = bytes.subarray(removed);
        if (bytes.length > capacity) {
          return -bytes.length;
        }
        memory.set(bytes, Number(destination));
        return bytes.length;
      }),
      llama_vocab_get_add_bos: vi.fn(async (): Promise<0 | 1> => policy.bos ? 1 : 0),
      llama_vocab_get_add_eos: vi.fn(async (): Promise<0 | 1> => policy.eos ? 1 : 0),
      llama_vocab_get_add_sep: vi.fn(async (): Promise<0 | 1> => policy.sep ? 1 : 0),
      llama_vocab_bos: vi.fn(async () => 1),
      llama_vocab_eos: vi.fn(async () => 2),
      llama_vocab_sep: vi.fn(async () => 3),
      llama_tokenize: vi.fn(async (_vocab: bigint, source: bigint, length: number, destination: bigint, capacity: number, addSpecial: number, parseSpecial: number) => {
        const text = new TextDecoder().decode(memory.subarray(Number(source), Number(source) + length));
        const tokens: number[] = [];
        if (addSpecial && policy.bos) {
          tokens.push(1);
        }
        for (const part of text.split(/(<s>|<\/s>|<u>|x \ny)/u)) {
          if (parseSpecial && part === '<s>') {
            tokens.push(1);
          } else if (parseSpecial && part === '</s>') {
            tokens.push(2);
          } else if (policy.userDefined && part === policy.userDefinedText) {
            tokens.push(696);
          } else {
            const bytes = new TextEncoder().encode(part);
            for (let index = 0; index < bytes.length; index++) {
              if (policy.mergeWhitespace && bytes[index] === 32 && bytes[index + 1] === 10) {
                tokens.push(695);
                index++;
              } else {
                tokens.push(bytes[index]! + 10);
              }
            }
          }
        }
        if (addSpecial && policy.eos) {
          tokens.push(2);
        }
        if (addSpecial && policy.sep) {
          tokens.push(3);
        }
        if (tokens.length > capacity) {
          return -tokens.length;
        }
        if (destination !== 0n) {
          const view = new DataView(memory.buffer, Number(destination), capacity * 4);
          tokens.forEach((token, index) => view.setInt32(index * 4, token, true));
        }
        return tokens.length;
      }),
    },
  };
  const onTokenize = vi.fn();
  return {
    core,
    prompt,
    encoded,
    allocations,
    policy,
    onTokenize,
    run({ contextTokens }: { contextTokens: number }) {
      return tokenizeChatPrompt({ core, vocab, prompt, parts: encoded.parts, contextTokens, onTokenize });
    },
    [Symbol.dispose]() {
      for (const pointer of allocations.keys()) {
        core.free({ pointer });
      }
    },
  };
}

const parts: ChatPromptPart[] = [
  { text: '<s>', isInput: false },
  { text: '<s>日本語\0😀</s>', isInput: true },
  { text: '</s>', isInput: false },
];

describe('segmented native chat prompt tokenization', () => {
  it('preserves Unicode, embedded NUL and byte boundaries while encoding each part once', () => {
    using encode = vi.spyOn(TextEncoder.prototype, 'encode');
    const result = encodeChatPrompt({ parts });
    expect(encode.mock.calls).toEqual(parts.map(part => [part.text]));
    expect(new TextDecoder().decode(result.data)).toBe(parts.map(part => part.text).join(''));
    expect(result.parts).toEqual([
      { byteOffset: 0, byteLength: 3, isInput: false },
      { byteOffset: 3, byteLength: 21, isInput: true },
      { byteOffset: 24, byteLength: 4, isInput: false },
    ]);
  });

  it('recognizes template markers but keeps identical user text as ordinary tokens', async () => {
    using f = fixture({ parts });
    const result = await f.run({ contextTokens: 100 });
    expect(result.tokens).toEqual([1, 1, ...Array.from(new TextEncoder().encode(parts[1]!.text), byte => byte + 10), 2]);
    expect(result.parts.map(part => [part.tokenOffset, part.tokenCount, part.addSpecial])).toEqual([[1, 1, false], [2, 21, false], [23, 1, false]]);
    expect(f.core.api.llama_tokenize.mock.calls.map(call => [call[1], call[2], call[5], call[6]])).toEqual([
      [16n, 3, 0, 1], [19n, 21, 0, 0], [40n, 4, 0, 1],
    ]);
    expect(f.onTokenize).toHaveBeenCalledTimes(3);
    expect([...f.allocations.keys()]).toEqual([result.pointer]);
    const bytes = f.core.bytes({ pointer: result.pointer, length: result.tokens.length * 4 });
    expect(Array.from(new Int32Array(bytes.buffer, bytes.byteOffset, result.tokens.length))).toEqual(result.tokens);
  });

  it.each([false, true])('keeps the one-call fast path with input marking %s', async isInput => {
    using f = fixture({ parts: [{ text: '<s>', isInput }] });
    const result = await f.run({ contextTokens: 32 });
    expect(result.tokens).toEqual(isInput ? [1, 70, 125, 72] : [1, 1]);
    expect(f.core.api.llama_tokenize).toHaveBeenCalledOnce();
    expect(f.core.api.llama_tokenize.mock.calls[0]?.slice(5)).toEqual([1, Number(!isInput)]);
    expect(f.core.api.llama_vocab_get_add_bos).not.toHaveBeenCalled();
  });

  it('places automatic ending and separator tokens after all prompt parts', async () => {
    using f = fixture({ parts });
    f.policy.eos = true;
    f.policy.sep = true;
    const result = await f.run({ contextTokens: 100 });
    expect(result.tokens.slice(-3)).toEqual([2, 2, 3]);
    expect(result.tokens.filter(token => token === 3)).toHaveLength(1);
    expect(result.tokens.filter(token => token === 1)).toHaveLength(2);
  });

  it('reserves context for automatic ending tokens and one generated token', async () => {
    using f = fixture({ parts: [{ text: 'a', isInput: true }, { text: 'b', isInput: false }] });
    f.policy.eos = true;
    await expect(f.run({ contextTokens: 4 })).rejects.toThrow('context-full');
    expect(f.allocations.size).toBe(0);
    const result = await f.run({ contextTokens: 5 });
    expect(result.tokens).toEqual([1, 107, 108, 2]);
  });

  it('rejects invalid native automatic token IDs without allocating a buffer', async () => {
    using f = fixture({ parts });
    f.core.api.llama_vocab_bos.mockResolvedValue(-1);
    await expect(f.run({ contextTokens: 100 })).rejects.toThrow('runtime-error');
    expect(f.core.tryAlloc).not.toHaveBeenCalled();
    expect(f.core.api.llama_tokenize).not.toHaveBeenCalled();
  });

  it('handles an empty native part without treating the whole prompt as empty', async () => {
    using f = fixture({ parts: [{ text: ' ', isInput: true }, { text: 'a', isInput: false }] });
    f.core.api.llama_tokenize.mockResolvedValueOnce(0);
    const result = await f.run({ contextTokens: 3 });
    expect(result.tokens).toEqual([1, 107]);
    expect(result.parts[0]?.tokenCount).toBe(0);
    expect(f.allocations.size).toBe(1);
  });

  it('waits for a suspended native failure before releasing its segment buffer', async () => {
    using f = fixture({ parts });
    const native = Promise.withResolvers<number>();
    f.core.api.llama_tokenize.mockReturnValueOnce(native.promise);
    const pending = f.run({ contextTokens: 100 });
    const failure = new WebAssembly.RuntimeError('native tokenizer trap');
    const rejected = expect(pending).rejects.toBe(failure);
    await vi.waitFor(() => expect(f.core.api.llama_tokenize).toHaveBeenCalledOnce());
    expect(f.allocations.size).toBe(1);
    expect(f.core.free).not.toHaveBeenCalled();
    native.reject(failure);
    await rejected;
    expect(f.allocations.size).toBe(0);
    expect(f.core.free).toHaveBeenCalledOnce();
  });

  it('releases earlier and failing segment buffers when a later native call rejects', async () => {
    using f = fixture({ parts });
    f.core.api.llama_tokenize.mockResolvedValueOnce(0).mockRejectedValueOnce(new Error('second segment'));
    await expect(f.run({ contextTokens: 100 })).rejects.toThrow('second segment');
    expect(f.allocations.size).toBe(0);
    expect(f.core.free).toHaveBeenCalledTimes(2);
  });

  it('releases the final buffer if copying the assembled tokens fails', async () => {
    using f = fixture({ parts });
    const read = f.core.bytes.getMockImplementation()!;
    f.core.bytes.mockImplementation(args => {
      if (f.core.api.llama_tokenize.mock.calls.length === 3 && f.allocations.size === 1 && args.length === 24 * 4) {
        throw new RangeError('assembly failed');
      }
      return read(args);
    });
    await expect(f.run({ contextTokens: 100 })).rejects.toThrow('assembly failed');
    expect(f.allocations.size).toBe(0);
  });

  it('rejects discontinuous byte spans before calling native code', async () => {
    using f = fixture({ parts });
    await expect(tokenizeChatPrompt({ core: f.core, vocab, prompt: f.prompt, parts: [{ byteOffset: 1, byteLength: 3, isInput: false }], contextTokens: 32, onTokenize: f.onTokenize })).rejects.toThrow('runtime-error');
    expect(f.core.api.llama_tokenize).not.toHaveBeenCalled();
  });

  it('enforces the byte limit across multiple parts rather than individually', () => {
    expect(() => encodeChatPrompt({ parts: [{ text: 'a'.repeat(4 * 1024 * 1024), isInput: false }, { text: 'x', isInput: true }] })).toThrow('context-full');
  });

  it('keeps an empty prompt representable for native automatic tokens', async () => {
    using f = fixture({ parts: [{ text: '', isInput: true }] });
    const result = await f.run({ contextTokens: 2 });
    expect(result.tokens).toEqual([1]);
    expect(f.core.api.llama_tokenize).toHaveBeenCalledOnce();
  });

  it('matches ordinary BPE tokenization across an input trailing-space and template newline boundary', async () => {
    using split = fixture({ parts: [{ text: 'hello ', isInput: true }, { text: '\n', isInput: false }] });
    using flat = fixture({ parts: [{ text: 'hello \n', isInput: true }] });
    split.policy.mergeWhitespace = true;
    flat.policy.mergeWhitespace = true;
    const result = await split.run({ contextTokens: 32 });
    const whole = await flat.run({ contextTokens: 32 });
    expect(result.tokens).toEqual(whole.tokens);
    expect(result.tokens).toEqual([1, 114, 111, 118, 118, 121, 695]);
    expect(result.parts).toEqual([{ byteOffset: 0, byteLength: 7, parseSpecial: false, tokenOffset: 1, tokenCount: 6, addSpecial: false }]);
    expect(new TextDecoder().decode(split.core.bytes({ pointer: split.prompt, length: split.encoded.data.length }))).toBe('hello \n');
    expect([...split.allocations.keys()]).toEqual([result.pointer]);
  });

  it('keeps a string without trailing space equivalent to its unsplit form', async () => {
    using split = fixture({ parts: [{ text: 'hello', isInput: true }, { text: '\n', isInput: false }] });
    using flat = fixture({ parts: [{ text: 'hello\n', isInput: true }] });
    split.policy.mergeWhitespace = true;
    flat.policy.mergeWhitespace = true;
    expect((await split.run({ contextTokens: 32 })).tokens).toEqual((await flat.run({ contextTokens: 32 })).tokens);
  });

  it('does not inspect token pieces when the input/template boundary has no whitespace', async () => {
    using f = fixture({ parts: [{ text: 'hello', isInput: true }, { text: 'world', isInput: false }] });
    f.policy.mergeWhitespace = true;
    const result = await f.run({ contextTokens: 32 });
    expect(result.tokens).toEqual([1, ...Array.from(new TextEncoder().encode('helloworld'), byte => byte + 10)]);
    expect(f.core.api.llama_vocab_get_attr).not.toHaveBeenCalled();
    expect(f.core.api.llama_token_to_piece).not.toHaveBeenCalled();
  });

  it('reuses a whole unrelated input run while canonicalizing a later boundary', async () => {
    const argumentsText = JSON.stringify({ text: '日本語 <s> "quoted"' }).repeat(16);
    const argumentBytes = new TextEncoder().encode(argumentsText);
    const input: ChatPromptPart[] = [
      { text: '<s>', isInput: false },
      { text: argumentsText, isInput: true },
      { text: '</s>', isInput: false },
      { text: 'ok ', isInput: true },
      { text: '\n', isInput: false },
    ];
    using f = fixture({ parts: input });
    f.policy.mergeWhitespace = true;
    const result = await f.run({ contextTokens: 2048 });
    expect(result.tokens).toEqual([1, 1, ...Array.from(argumentBytes, byte => byte + 10), 2, 121, 117, 695]);
    const argumentPointer = f.prompt + 3n;
    const argumentCalls = f.core.api.llama_tokenize.mock.calls.filter(call => call[1] === argumentPointer && call[2] === argumentBytes.length);
    expect(argumentCalls).toHaveLength(1);
    expect(argumentCalls[0]!.slice(5)).toEqual([0, 0]);
    // The later input/template whitespace still gets canonicalized together.
    const joinedPointer = argumentPointer + BigInt(argumentBytes.length + 4);
    expect(f.core.api.llama_tokenize.mock.calls.some(call => call[1] === joinedPointer && call[2] === 4 && call[5] === 0 && call[6] === 0)).toBe(true);
    expect([...f.allocations.keys()]).toEqual([result.pointer]);
  });

  it('updates later token offsets after a merge and skips an empty original segment', async () => {
    const value = 'literal<s>日本語';
    const valueBytes = new TextEncoder().encode(value);
    using f = fixture({
      parts: [
        { text: 'a ', isInput: true }, { text: '\n', isInput: false },
        { text: value, isInput: true }, { text: '</s>', isInput: false },
      ],
    });
    f.policy.mergeWhitespace = true;
    const tokens = [1, 107, 42, 20, ...Array.from(valueBytes, byte => byte + 10), 2];
    const result = await coalescePromptTokenBoundaries({
      core: f.core,
      vocab,
      prompt: f.prompt,
      tokens,
      contextTokens: 128,
      onTokenize: f.onTokenize,
      joinedBoundaries: new Set([2]),
      parts: [
        { byteOffset: 0, byteLength: 2, tokenOffset: 1, tokenCount: 2, addSpecial: false, parseSpecial: false },
        { byteOffset: 2, byteLength: 0, tokenOffset: 3, tokenCount: 0, addSpecial: false, parseSpecial: false },
        { byteOffset: 2, byteLength: 1, tokenOffset: 3, tokenCount: 1, addSpecial: false, parseSpecial: true },
        { byteOffset: 3, byteLength: valueBytes.length, tokenOffset: 4, tokenCount: valueBytes.length, addSpecial: false, parseSpecial: false },
        { byteOffset: 3 + valueBytes.length, byteLength: 4, tokenOffset: 4 + valueBytes.length, tokenCount: 1, addSpecial: false, parseSpecial: true },
      ],
    });
    expect(result?.tokens).toEqual([1, 107, 695, ...Array.from(valueBytes, byte => byte + 10), 2]);
    expect(result?.parts).toContainEqual({ byteOffset: 3, byteLength: valueBytes.length, tokenOffset: 3, tokenCount: valueBytes.length, addSpecial: false, parseSpecial: false });
    expect(f.core.api.llama_tokenize.mock.calls.some(call => call[1] === f.prompt + 3n && call[2] === valueBytes.length)).toBe(false);
    expect(f.allocations.size).toBe(0);
  });

  it('keeps tokenization calls bounded for many independent segments', async () => {
    const input: ChatPromptPart[] = [{ text: 'a ', isInput: true }, { text: '\n', isInput: false }];
    for (let index = 2; index < 512; index++) {
      input.push({ text: index % 2 === 0 ? 'b' : 'c', isInput: index % 2 === 0 });
    }
    using f = fixture({ parts: input });
    f.policy.mergeWhitespace = true;
    const result = await f.run({ contextTokens: 2048 });
    expect(result.tokens).toEqual([1, 107, 695, ...input.slice(2).map(part => part.text.charCodeAt(0) + 10)]);
    expect(f.core.api.llama_tokenize).toHaveBeenCalledTimes(512 + 1 + 255);
    expect([...f.allocations.keys()]).toEqual([result.pointer]);
  });

  it('falls back to segmented tokens if an unchanged run cannot allocate its optional buffer', async () => {
    const argumentsText = 'large-input'.repeat(16);
    const argumentBytes = new TextEncoder().encode(argumentsText);
    using f = fixture({
      parts: [
        { text: '<s>', isInput: false }, { text: argumentsText, isInput: true },
        { text: '</s>', isInput: false }, { text: 'ok ', isInput: true }, { text: '\n', isInput: false },
      ],
    });
    f.policy.mergeWhitespace = true;
    const allocate = f.core.tryAlloc.getMockImplementation()!;
    let attempts = 0;
    f.core.tryAlloc.mockImplementation(args => {
      if (Number(args.bytes) === (argumentBytes.length + 8) * 4 && ++attempts === 2) {
        return undefined;
      }
      return allocate(args);
    });
    const result = await f.run({ contextTokens: 2048 });
    expect(attempts).toBe(2);
    expect(result.tokens).toEqual([1, 1, ...Array.from(argumentBytes, byte => byte + 10), 2, 121, 117, 42, 20]);
    expect([...f.allocations.keys()]).toEqual([result.pointer]);
  });

  it('still propagates errors from tokenizing a genuinely joined run', async () => {
    const argumentsText = 'large-input'.repeat(16);
    const argumentBytes = new TextEncoder().encode(argumentsText);
    using f = fixture({
      parts: [
        { text: '<s>', isInput: false }, { text: argumentsText, isInput: true },
        { text: '</s>', isInput: false }, { text: 'ok ', isInput: true }, { text: '\n', isInput: false },
      ],
    });
    f.policy.mergeWhitespace = true;
    const tokenize = f.core.api.llama_tokenize.getMockImplementation()!;
    const joinedPointer = f.prompt + 3n + BigInt(argumentBytes.length + 4);
    const failure = new WebAssembly.RuntimeError('joined tokenization failed');
    f.core.api.llama_tokenize.mockImplementation(async (...args) => {
      if (args[1] === joinedPointer && args[2] === 4) {
        throw failure;
      }
      return tokenize(...args);
    });
    await expect(f.run({ contextTokens: 2048 })).rejects.toBe(failure);
    expect(f.allocations.size).toBe(0);
  });

  it('preserves trusted control tokens while keeping identical input markers literal', async () => {
    using f = fixture({ parts: [{ text: '<s>', isInput: false }, { text: '<s>hello ', isInput: true }, { text: '\n</s>', isInput: false }] });
    f.policy.mergeWhitespace = true;
    const result = await f.run({ contextTokens: 40 });
    expect(result.tokens).toEqual([1, 1, ...Array.from(new TextEncoder().encode('<s>hello'), byte => byte + 10), 695, 2]);
    expect(result.tokens.filter(token => token === 1)).toHaveLength(2);
    expect(result.tokens.filter(token => token === 2)).toHaveLength(1);
    expect(result.parts).toEqual([
      { byteOffset: 0, byteLength: 3, parseSpecial: true, tokenOffset: 1, tokenCount: 1, addSpecial: false },
      { byteOffset: 3, byteLength: 10, parseSpecial: false, tokenOffset: 2, tokenCount: 9, addSpecial: false },
      { byteOffset: 13, byteLength: 4, parseSpecial: true, tokenOffset: 11, tokenCount: 1, addSpecial: false },
    ]);
  });

  it('does not recognize a control token assembled across input and template fragments', async () => {
    using f = fixture({ parts: [{ text: 'x <', isInput: true }, { text: 's> ', isInput: false }, { text: 'y ', isInput: true }, { text: '\n', isInput: false }] });
    f.policy.mergeWhitespace = true;
    const result = await f.run({ contextTokens: 40 });
    expect(result.tokens).toEqual([1, ...Array.from(new TextEncoder().encode('x <s> y'), byte => byte + 10), 695]);
    expect(result.tokens.filter(token => token === 1)).toHaveLength(1);
  });

  it('keeps recognized user-defined tokens as barriers even when they come from input', async () => {
    using f = fixture({ parts: [{ text: 'left <u> ', isInput: true }, { text: '\n', isInput: false }] });
    f.policy.mergeWhitespace = true;
    f.policy.userDefined = true;
    const result = await f.run({ contextTokens: 40 });
    expect(result.tokens).toEqual([1, ...Array.from(new TextEncoder().encode('left '), byte => byte + 10), 696, 695]);
    expect(result.tokens.filter(token => token === 696)).toHaveLength(1);
  });

  it('falls back if a merged ordinary run would introduce a new user-defined token', async () => {
    const input = [{ text: 'x ', isInput: true }, { text: '\ny', isInput: false }];
    using f = fixture({ parts: input });
    f.policy.mergeWhitespace = true;
    f.policy.userDefined = true;
    f.policy.userDefinedText = input.map(part => part.text).join('');
    const result = await f.run({ contextTokens: 40 });
    expect(result.tokens).toEqual([1, ...Array.from(new TextEncoder().encode(f.policy.userDefinedText), byte => byte + 10)]);
    expect(result.tokens).not.toContain(696);
    expect(result.tokens).not.toContain(695);
    expect([...f.allocations.keys()]).toEqual([result.pointer]);
  });

  it('preserves unrelated marked boundaries when a later whitespace boundary is optimized', async () => {
    using f = fixture({ parts: [{ text: 'x <', isInput: true }, { text: 'u> ', isInput: false }, { text: 'y ', isInput: true }, { text: '\n', isInput: false }] });
    f.policy.mergeWhitespace = true;
    f.policy.userDefined = true;
    const result = await f.run({ contextTokens: 40 });
    expect(result.tokens).toEqual([1, ...Array.from(new TextEncoder().encode('x <u> y'), byte => byte + 10), 695]);
    expect(result.tokens).not.toContain(696);
  });

  it.each([64, 128, 256])('keeps baseline tokens when native attributes require normalization or stripping (%s)', async ordinaryAttrs => {
    using f = fixture({ parts: [{ text: 'hello ', isInput: true }, { text: '\n', isInput: false }] });
    f.policy.mergeWhitespace = true;
    f.policy.ordinaryAttrs = ordinaryAttrs;
    const result = await f.run({ contextTokens: 32 });
    expect(result.tokens).toEqual([1, ...Array.from(new TextEncoder().encode('hello \n'), byte => byte + 10)]);
    expect(result.tokens).not.toContain(695);
    expect([...f.allocations.keys()]).toEqual([result.pointer]);
  });

  it('leaves non-BPE vocabularies on their original segmented path', async () => {
    using f = fixture({ parts: [{ text: 'hello ', isInput: true }, { text: '\n', isInput: false }] });
    f.policy.vocabType = 1;
    f.policy.mergeWhitespace = true;
    const result = await f.run({ contextTokens: 32 });
    expect(result.tokens).toEqual([1, ...Array.from(new TextEncoder().encode('hello \n'), byte => byte + 10)]);
    expect(f.core.api.llama_vocab_get_attr).not.toHaveBeenCalled();
    expect(f.core.api.llama_token_to_piece).not.toHaveBeenCalled();
  });

  it('falls back when native token pieces do not reconstruct the original bytes', async () => {
    using f = fixture({ parts: [{ text: 'hello ', isInput: true }, { text: '\n', isInput: false }] });
    f.policy.mergeWhitespace = true;
    f.policy.roundTripMismatch = true;
    const result = await f.run({ contextTokens: 32 });
    expect(result.tokens).toEqual([1, ...Array.from(new TextEncoder().encode('hello \n'), byte => byte + 10)]);
    expect([...f.allocations.keys()]).toEqual([result.pointer]);
  });

  it('preserves Unicode bytes and NUL while joining an ordinary whitespace boundary', async () => {
    const text = '日本語\0😀';
    using f = fixture({ parts: [{ text: `${text} `, isInput: true }, { text: '\n', isInput: false }] });
    f.policy.mergeWhitespace = true;
    const result = await f.run({ contextTokens: 64 });
    expect(result.tokens).toEqual([1, ...Array.from(new TextEncoder().encode(text), byte => byte + 10), 695]);
    expect(Array.from(f.core.bytes({ pointer: f.prompt, length: f.encoded.data.length }))).toEqual(Array.from(new TextEncoder().encode(`${text} \n`)));
  });

  it('keeps automatic ending tokens outside the canonical run and reserves a generation slot', async () => {
    using f = fixture({ parts: [{ text: 'hello ', isInput: true }, { text: '\n', isInput: false }] });
    f.policy.mergeWhitespace = true;
    f.policy.eos = true;
    f.policy.sep = true;
    await expect(f.run({ contextTokens: 9 })).rejects.toThrow('context-full');
    expect(f.allocations.size).toBe(0);
    const result = await f.run({ contextTokens: 10 });
    expect(result.tokens).toEqual([1, 114, 111, 118, 118, 121, 695, 2, 3]);
    expect(result.parts).toEqual([{ byteOffset: 0, byteLength: 7, parseSpecial: false, tokenOffset: 1, tokenCount: 6, addSpecial: false }]);
  });

  it('rejects a candidate whose actual final tokens still fill the context', async () => {
    using f = fixture({ parts: [{ text: 'hello ', isInput: true }, { text: '\n', isInput: false }] });
    await expect(f.run({ contextTokens: 8 })).rejects.toThrow('context-full');
    expect(f.core.api.llama_token_to_piece).toHaveBeenCalled();
    expect(f.allocations.size).toBe(0);
    const result = await f.run({ contextTokens: 9 });
    expect(result.tokens).toEqual([1, ...Array.from(new TextEncoder().encode('hello \n'), byte => byte + 10)]);
    expect([...f.allocations.keys()]).toEqual([result.pointer]);
  });

  it.each(['attributes', 'bytes', 'allocation'] as const)('checks the real context budget after an unsafe merge falls back: %s', async condition => {
    using f = fixture({ parts: [{ text: 'hello ', isInput: true }, { text: '\n', isInput: false }] });
    f.policy.mergeWhitespace = true;
    switch (condition) {
    case 'attributes': f.policy.ordinaryAttrs = 64;
      break;
    case 'bytes': f.policy.roundTripMismatch = true;
      break;
    case 'allocation': {
      const allocate = f.core.tryAlloc.getMockImplementation()!;
      f.core.tryAlloc.mockImplementation(args => Number(args.bytes) === 256 ? undefined : allocate(args));
      break;
    }
    default: {
      const exhaustive: never = condition;
      throw new Error(`Unknown fallback: ${exhaustive}`);
    }
    }
    await expect(f.run({ contextTokens: 8 })).rejects.toThrow('context-full');
    expect(f.core.api.llama_vocab_get_attr).toHaveBeenCalled();
    expect(f.allocations.size).toBe(0);
    const result = await f.run({ contextTokens: 9 });
    expect(result.tokens).toEqual([1, ...Array.from(new TextEncoder().encode('hello \n'), byte => byte + 10)]);
    expect([...f.allocations.keys()]).toEqual([result.pointer]);
  });

  it.each(['no-boundary', 'non-bpe'] as const)('stops at the first oversized span without inspecting later spans: %s', async condition => {
    using f = fixture({ parts: [{ text: condition === 'no-boundary' ? 'hello' : 'hello ', isInput: true }, { text: '\n', isInput: false }, { text: 'later', isInput: true }] });
    f.policy.vocabType = condition === 'non-bpe' ? 1 : 2;
    await expect(f.run({ contextTokens: 4 })).rejects.toThrow('context-full');
    expect(f.core.api.llama_tokenize).toHaveBeenCalledOnce();
    expect(f.core.api.llama_vocab_get_attr).not.toHaveBeenCalled();
    expect(f.allocations.size).toBe(0);
  });

  it('propagates a native candidate query failure before allocating span buffers', async () => {
    using f = fixture({ parts: [{ text: 'hello ', isInput: true }, { text: '\n', isInput: false }] });
    const failure = new WebAssembly.RuntimeError('vocabulary query failed');
    f.core.api.llama_vocab_type.mockRejectedValueOnce(failure);
    await expect(f.run({ contextTokens: 32 })).rejects.toBe(failure);
    expect(f.core.api.llama_tokenize).not.toHaveBeenCalled();
    expect(f.allocations.size).toBe(0);
  });

  it('propagates a native inspection failure and releases every owned allocation', async () => {
    using f = fixture({ parts: [{ text: 'hello ', isInput: true }, { text: '\n', isInput: false }] });
    f.policy.mergeWhitespace = true;
    const failure = new WebAssembly.RuntimeError('attribute query failed');
    f.core.api.llama_vocab_get_attr.mockRejectedValueOnce(failure);
    await expect(f.run({ contextTokens: 32 })).rejects.toBe(failure);
    expect(f.allocations.size).toBe(0);
  });

  it('retains baseline tokens when optional native piece scratch allocation fails', async () => {
    using f = fixture({ parts: [{ text: 'hello ', isInput: true }, { text: '\n', isInput: false }] });
    f.policy.mergeWhitespace = true;
    const allocate = f.core.tryAlloc.getMockImplementation()!;
    let declined = false;
    f.core.tryAlloc.mockImplementation(args => {
      if (!declined && f.core.api.llama_vocab_get_attr.mock.calls.length > 0) {
        declined = true;
        return undefined;
      }
      return allocate(args);
    });
    const result = await f.run({ contextTokens: 32 });
    expect(declined).toBe(true);
    expect(result.tokens).toEqual([1, ...Array.from(new TextEncoder().encode('hello \n'), byte => byte + 10)]);
    expect(f.core.api.llama_token_to_piece).not.toHaveBeenCalled();
    expect([...f.allocations.keys()]).toEqual([result.pointer]);
  });
});
