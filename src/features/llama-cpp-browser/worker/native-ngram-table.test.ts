// @vitest-environment node
import { afterAll, beforeAll, expect, it } from 'vitest';
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import createNativeModule from 'llama-cpp-browser-core/llama-cpp/profiles/cpu-wasm32/test/core.mjs';
import { attachCore } from '@/features/llama-cpp-browser/runtime/core';
import { inspectModelGraphGguf } from '@/features/llama-cpp-browser/model-graph/gguf';
import type { LlamaModelPathTable } from '@/features/llama-cpp-browser/runtime/native-handles';
import { createByteBpeMetadataGguf } from './test-utils/synthetic-gguf.test-support';

function scalar({ value, width }: { value: number, width: 2 | 4 | 8 }): Buffer {
  const bytes = Buffer.alloc(width);
  bytes.writeUIntLE(value, 0, Math.min(width, 4));
  return bytes;
}

function ggufString({ value }: { value: string }): Buffer {
  const text = Buffer.from(value);
  return Buffer.concat([scalar({ value: text.length, width: 8 }), text]);
}

function splitEntry({ key, value, width }: { key: string, value: number, width: 2 | 4 }): Buffer {
  return Buffer.concat([ggufString({ value: key }), scalar({ value: width === 2 ? 2 : 5, width: 4 }), scalar({ value, width })]);
}

function gguf({ metadata, metadataCount, name, dtype, bytes }: { metadata: Buffer, metadataCount: number, name: string, dtype: number, bytes: number }): Uint8Array {
  const header = Buffer.concat([
    Buffer.from('GGUF'), scalar({ value: 3, width: 4 }), scalar({ value: 1, width: 8 }),
    scalar({ value: metadataCount, width: 8 }), metadata,
    ggufString({ value: name }), scalar({ value: 2, width: 4 }), scalar({ value: 32, width: 8 }),
    scalar({ value: 1, width: 8 }), scalar({ value: dtype, width: 4 }), scalar({ value: 0, width: 8 }),
  ]);
  return Buffer.concat([header, Buffer.alloc((32 - header.length % 32) % 32 + bytes)]);
}

function backbone({ numbered, tensorCount }: { numbered: boolean, tensorCount: number }): Uint8Array {
  const bytes = createByteBpeMetadataGguf({ preTokenizer: 'gpt-2', userDefinedTokens: [] });
  const source = {
    size: bytes.length,
    read: ({ offset, destination }: { offset: number, destination: Uint8Array }) => {
      destination.set(bytes.subarray(offset, offset + destination.length));
      return destination.length;
    },
  };
  const { metadataEnd } = inspectModelGraphGguf({ source, signal: undefined });
  const extra = numbered ? [splitEntry({ key: 'split.no', value: 0, width: 2 }), splitEntry({ key: 'split.count', value: 2, width: 2 }), splitEntry({ key: 'split.tensors.count', value: tensorCount, width: 4 })] : [];
  const metadataCount = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength).getUint32(16, true) + extra.length;
  return gguf({ metadata: Buffer.concat([...extra, bytes.subarray(24, metadataEnd)]), metadataCount, name: 'token_embd.weight', dtype: 0, bytes: 128 });
}

let core: ReturnType<typeof attachCore>;
const numbered = '/repo/Qwen4-35B-A3B-GSQ-RCO-IQ3_S-00001-of-00002.gguf';
const unnumbered = '/repo/Qwen4-35B-A3B-GSQ-RCO-IQ3_S.gguf';
const incomplete = '/repo/other-00001-of-00002.gguf';
const bf16 = '/repo/ngram/Qwen4-35B-A3B-ngram-BF16.gguf';
const q8 = '/repo/ngram/Qwen4-35B-A3B-ngram-Q8_0.gguf';
const unrelated = '/repo/ngram/unrelated.gguf';

beforeAll(async () => {
  const folder = path.resolve('node_modules/llama-cpp-browser-core/runtimes/llama-cpp-browser-core/profiles/cpu-wasm32/test');
  const module = await createNativeModule({ wasmBinary: await readFile(path.join(folder, 'core.wasm')), print() {}, printErr() {} });
  core = attachCore({ module, callMode: 'direct' });
  await core.api.llama_backend_init();
  const { FS } = core.module;
  FS.mkdirTree('/repo/ngram', 0o777);
  FS.writeFile(numbered, backbone({ numbered: true, tensorCount: 2 }));
  FS.writeFile(unnumbered, backbone({ numbered: false, tensorCount: 2 }));
  FS.writeFile(incomplete, backbone({ numbered: true, tensorCount: 3 }));
  FS.writeFile(bf16, gguf({ metadata: Buffer.alloc(0), metadataCount: 0, name: 'per_layer_token_embd.weight', dtype: 30, bytes: 64 }));
  FS.writeFile(q8, gguf({ metadata: Buffer.alloc(0), metadataCount: 0, name: 'per_layer_token_embd.weight', dtype: 8, bytes: 34 }));
  FS.writeFile(unrelated, gguf({ metadata: Buffer.alloc(0), metadataCount: 0, name: 'unrelated.weight', dtype: 8, bytes: 34 }));
}, 30000);

afterAll(async () => {
  if (core) {
    await core.api.llama_backend_free();
  }
});

it.each([
  { files: [numbered, bf16], loads: true },
  { files: [numbered, q8], loads: true },
  { files: [unnumbered, bf16], loads: true },
  { files: [numbered, q8, bf16], loads: false },
  { files: [numbered, unrelated], loads: false },
  { files: [incomplete, q8], loads: false },
])('accepts only a valid external n-gram shard layout $files', async ({ files, loads }) => {
  const pointers = files.map(file => core.utf8({ text: file }));
  const allocation: bigint = core.alloc({ bytes: core.pointerBytes * pointers.length });
  const table = allocation as LlamaModelPathTable;
  const params = core.allocRecord({ name: 'llama_model_params' });
  using _cleanup = {
    [Symbol.dispose]() {
      core.free({ pointer: params });
      core.free({ pointer: table });
      for (const pointer of pointers) {
        core.free({ pointer });
      }
    },
  };
  const bytes = core.bytes({ pointer: table, length: core.pointerBytes * pointers.length });
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  pointers.forEach((pointer, index) => view.setUint32(index * core.pointerBytes, Number(pointer), true));
  await core.api.llama_model_default_params(params);
  core.setField({ name: 'llama_model_params', pointer: params, field: 'vocab_only', value: 1 });
  const model = await core.api.llama_model_load_from_splits(table, BigInt(files.length), params);
  try {
    expect(model !== 0n).toBe(loads);
  } finally {
    if (model !== 0n) {
      await core.api.llama_model_free(model);
    }
  }
});
