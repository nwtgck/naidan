import { createByteBpeVocabulary } from './byte-bpe-vocabulary.test-support';

/** A deterministic, untrained one-layer F32 fixture. Never used by application code. */
export function createSyntheticGguf({ chatTemplate, userDefinedTokens }: { chatTemplate: string, userDefinedTokens?: readonly string[] }): Uint8Array {
  return createFixtureGguf({ chatTemplate, weights: 'constant-output', vocabulary: 'byte-spm', preTokenizer: 'gpt-2', userDefinedTokens: userDefinedTokens ?? [] });
}

/** Uniform causal attention makes logits depend on the complete decoded prefix. */
export function createInputSensitiveGguf({ chatTemplate }: { chatTemplate: string }): Uint8Array {
  return createFixtureGguf({ chatTemplate, weights: 'input-sensitive', vocabulary: 'byte-spm', preTokenizer: 'gpt-2', userDefinedTokens: [] });
}

/** Nonzero Q/K and RoPE make equal token multisets sensitive to their order. */
export function createPositionSensitiveGguf({ chatTemplate }: { chatTemplate: string }): Uint8Array {
  return createFixtureGguf({ chatTemplate, weights: 'position-sensitive', vocabulary: 'byte-spm', preTokenizer: 'gpt-2', userDefinedTokens: [] });
}

/** Self-authored BPE metadata with one whitespace merge and explicit user tokens. */
export function createByteBpeMetadataGguf({ preTokenizer, userDefinedTokens }: { preTokenizer: 'gpt-2' | 'qwen35', userDefinedTokens: readonly string[] }): Uint8Array {
  return createFixtureGguf({ chatTemplate: 'chatml', weights: 'constant-output', vocabulary: 'byte-bpe-metadata-only', preTokenizer, userDefinedTokens });
}

/** Small input-sensitive attention weights paired with the self-authored BPE. */
export function createInputSensitiveByteBpeGguf({ chatTemplate, preTokenizer }: { chatTemplate: string, preTokenizer: 'gpt-2' | 'qwen35' }): Uint8Array {
  return createFixtureGguf({ chatTemplate, weights: 'input-sensitive', vocabulary: 'byte-bpe', preTokenizer, userDefinedTokens: [] });
}

// A complete interleaved group of three local layers and one global layer.
// With n_ubatch=128, the compact 8-token window occupies 256 padded cells.
export function createTinyMuseGguf({ chatTemplate }: { chatTemplate: string }): Uint8Array {
  return createFixtureGguf({ chatTemplate, weights: 'position-sensitive', vocabulary: 'byte-spm', preTokenizer: 'gpt-2', userDefinedTokens: [], museWindow: 8 });
}

function createFixtureGguf({ chatTemplate, weights, vocabulary, preTokenizer, userDefinedTokens, museWindow }: { chatTemplate: string, museWindow?: number, weights: 'constant-output' | 'input-sensitive' | 'position-sensitive', vocabulary: 'byte-spm' | 'byte-bpe' | 'byte-bpe-metadata-only', preTokenizer: 'gpt-2' | 'qwen35', userDefinedTokens: readonly string[] }): Uint8Array {
  function join({ parts }: { parts: Uint8Array[] }): Uint8Array {
    const result = new Uint8Array(parts.reduce((total, part) => total + part.length, 0));
    let offset = 0;
    for (const part of parts) {
      result.set(part, offset);
      offset += part.length;
    }
    return result;
  }
  function u32({ value }: { value: number }): Uint8Array {
    const b = new Uint8Array(4);
    new DataView(b.buffer).setUint32(0, value, true);
    return b;
  }
  function u64({ value }: { value: number }): Uint8Array {
    const b = new Uint8Array(8);
    new DataView(b.buffer).setBigUint64(0, BigInt(value), true);
    return b;
  }
  function f32({ value }: { value: number }): Uint8Array {
    const b = new Uint8Array(4);
    new DataView(b.buffer).setFloat32(0, value, true);
    return b;
  }
  function text({ value }: { value: string }): Uint8Array {
    const b = new TextEncoder().encode(value);
    return join({ parts: [u64({ value: b.length }), b] });
  }
  function entry({ name, type, data }: { name: string, type: number, data: Uint8Array }): Uint8Array {
    return join({ parts: [text({ value: name }), u32({ value: type }), data] });
  }
  const { bpe, includeWeights } = (() => {
    switch (vocabulary) {
    case 'byte-spm': return { bpe: undefined, includeWeights: true };
    case 'byte-bpe': return { bpe: createByteBpeVocabulary(), includeWeights: true };
    case 'byte-bpe-metadata-only': return { bpe: createByteBpeVocabulary(), includeWeights: false };
    default: {
      const exhaustive: never = vocabulary;
      throw new Error(`Unknown fixture vocabulary: ${exhaustive}`);
    }
    }
  })();
  const vocab = [...(bpe?.tokens ?? ['<unk>', '<s>', '</s>', ...Array.from({ length: 256 }, (_, i) => `<0x${i.toString(16).toUpperCase().padStart(2, '0')}>`)]), ...userDefinedTokens];
  const metadata: Uint8Array[] = [];
  const arch = museWindow === undefined ? 'llama' : 'muse-glimmer';
  for (const [name, value] of [['general.architecture', arch], ['general.name', 'untrained integration fixture'], ['tokenizer.ggml.model', bpe ? 'gpt2' : 'llama'], ['tokenizer.chat_template', chatTemplate]] satisfies [string, string][]) {
    metadata.push(entry({ name, type: 8, data: text({ value }) }));
  }
  for (const [name, value] of [[`${arch}.context_length`, museWindow === undefined ? 256 : 1024], [`${arch}.embedding_length`, 32], [`${arch}.block_count`, museWindow === undefined ? 1 : 4], [`${arch}.feed_forward_length`, 64], [`${arch}.attention.head_count`, 4], [`${arch}.attention.head_count_kv`, 4], [`${arch}.rope.dimension_count`, 8], ['tokenizer.ggml.bos_token_id', 1], ['tokenizer.ggml.eos_token_id', 2], ['tokenizer.ggml.unknown_token_id', 0]] satisfies [string, number][]) {
    metadata.push(entry({ name, type: 4, data: u32({ value }) }));
  }
  if (museWindow !== undefined) {
    metadata.push(entry({ name: 'muse-glimmer.attention.sliding_window', type: 4, data: u32({ value: museWindow }) }));
    metadata.push(entry({ name: 'muse-glimmer.logit_scale', type: 6, data: f32({ value: 1 }) }));
  }
  // Byte fixtures must not silently prepend a space to each separately tokenized marker.
  metadata.push(entry({ name: 'tokenizer.ggml.add_space_prefix', type: 7, data: new Uint8Array([0]) }));
  if (bpe) {
    metadata.push(entry({ name: 'tokenizer.ggml.pre', type: 8, data: text({ value: preTokenizer }) }));
    metadata.push(entry({ name: 'tokenizer.ggml.add_bos_token', type: 7, data: new Uint8Array([0]) }));
    metadata.push(entry({ name: 'tokenizer.ggml.add_eos_token', type: 7, data: new Uint8Array([0]) }));
    metadata.push(entry({ name: 'tokenizer.ggml.merges', type: 9, data: join({ parts: [u32({ value: 8 }), u64({ value: bpe.merges.length }), ...bpe.merges.map(value => text({ value }))] }) }));
  }
  metadata.push(entry({ name: `${arch}.attention.layer_norm_rms_epsilon`, type: 6, data: f32({ value: 1e-5 }) }));
  metadata.push(entry({ name: 'tokenizer.ggml.tokens', type: 9, data: join({ parts: [u32({ value: 8 }), u64({ value: vocab.length }), ...vocab.map(value => text({ value }))] }) }));
  metadata.push(entry({ name: 'tokenizer.ggml.scores', type: 9, data: join({ parts: [u32({ value: 6 }), u64({ value: vocab.length }), ...vocab.map(() => f32({ value: 0 }))] }) }));
  metadata.push(entry({ name: 'tokenizer.ggml.token_type', type: 9, data: join({ parts: [u32({ value: 5 }), u64({ value: vocab.length }), ...vocab.map((_, i) => u32({ value: i === 0 ? 2 : i < 3 ? 3 : i >= vocab.length - userDefinedTokens.length ? 4 : bpe ? 1 : 6 }))] }) }));
  const shapes: [string, number[]][] = !includeWeights ? [] : [
    ['token_embd.weight', [32, vocab.length]], ['output_norm.weight', [32]], ['output.weight', [32, vocab.length]],
    ['blk.0.attn_norm.weight', [32]], ['blk.0.attn_q.weight', [32, 32]], ['blk.0.attn_k.weight', [32, 32]],
    ['blk.0.attn_v.weight', [32, 32]], ['blk.0.attn_output.weight', [32, 32]], ['blk.0.ffn_norm.weight', [32]],
    ['blk.0.ffn_gate.weight', [32, 64]], ['blk.0.ffn_down.weight', [64, 32]], ['blk.0.ffn_up.weight', [32, 64]],
  ];
  if (museWindow !== undefined) {
    shapes.push(['blk.0.post_attention_norm.weight', [32]], ['blk.0.post_ffw_norm.weight', [32]],
      ['blk.0.attn_q_norm.weight', [8]], ['blk.0.attn_k_norm.weight', [8]], ['blk.0.attn_gate.weight', [32, 32]]);
    const local = shapes.filter(([name]) => name.startsWith('blk.0.'));
    for (let i = 1; i < 4; ++i) {
      for (const [name, shape] of local) {
        shapes.push([name.replace('blk.0.', `blk.${i}.`), shape]);
      }
    }
  }
  const descriptors: Uint8Array[] = [];
  const payload: Uint8Array[] = [];
  let offset = 0;
  for (const [name, shape] of shapes) {
    const aligned = Math.ceil(offset / 32) * 32;
    payload.push(new Uint8Array(aligned - offset));
    offset = aligned;
    descriptors.push(join({ parts: [text({ value: name }), u32({ value: shape.length }), ...shape.map(value => u64({ value })), u32({ value: 0 }), u64({ value: offset })] }));
    const data = new Uint8Array(shape.reduce((a, b) => a * b, 1) * 4);
    if (name.includes('norm.weight')) {
      const view = new DataView(data.buffer);
      for (let i = 0; i < data.length; i += 4) {
        view.setFloat32(i, 1, true);
      }
    }
    // Keep the original fixture's constant ordinary byte token ('A').
    if (name === 'token_embd.weight') {
      const view = new DataView(data.buffer);
      for (let offset = 0; offset < data.length; offset += 32 * 4) {
        view.setFloat32(offset, 1, true);
      }
    }
    if (name === 'output.weight') {
      new DataView(data.buffer).setFloat32((3 + 65) * 32 * 4, 1, true);
    }
    switch (weights) {
    case 'constant-output': break;
    case 'input-sensitive': case 'position-sensitive': {
      // Odd/even bytes have opposite embeddings. Uniform causal attention
      // carries earlier values into the final-token logits for A and B.
      const view = new DataView(data.buffer);
      if (name === 'token_embd.weight') {
        for (let token = 3; token < vocab.length; token++) {
          view.setFloat32((token * 32 + 1) * 4, (token - 3) % 2 === 1 ? 0.5 : -0.5, true);
        }
      }
      if (name === 'output.weight') {
        view.setFloat32(((3 + 65) * 32 + 1) * 4, 1, true);
        view.setFloat32((3 + 66) * 32 * 4, 1, true);
        view.setFloat32(((3 + 66) * 32 + 1) * 4, -1, true);
      }
      if (name.endsWith('.attn_v.weight') || name.endsWith('.attn_output.weight')) {
        for (let i = 0; i < 32; i++) {
          view.setFloat32((i * 32 + i) * 4, 1, true);
        }
      }
      if (weights === 'position-sensitive' && (name.endsWith('.attn_q.weight') || name.endsWith('.attn_k.weight'))) {
        for (let i = 0; i < 32; i++) {
          view.setFloat32((i * 32 + i) * 4, 0.25, true);
        }
      }
      break;
    }
    default: {
      const exhaustive: never = weights;
      throw new Error(`Unknown fixture weights: ${exhaustive}`);
    }
    }
    payload.push(data);
    offset += data.length;
  }
  const header = join({ parts: [new TextEncoder().encode('GGUF'), u32({ value: 3 }), u64({ value: shapes.length }), u64({ value: metadata.length }), ...metadata, ...descriptors] });
  return join({ parts: [header, new Uint8Array((32 - header.length % 32) % 32), ...payload] });
}

export const TEST_ONLY = {
};
