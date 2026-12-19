import { transformSync } from '@babel/core';
import { once } from 'node:events';
import { join } from 'node:path';
import { Worker } from 'node:worker_threads';
import { z } from 'zod';
import { babelTransformDynamicImportPlugin, babelTransformModulesSystemjsPlugin } from '../babel-runtime.ts';

type ChunkSource = Readonly<{ fileName: string; code: string }>;

export function transformSystemJsChunk({ fileName, code }: { fileName: string; code: string }): string {
  const transformed = transformSync(code, {
    filename: fileName,
    babelrc: false,
    configFile: false,
    ast: false,
    code: true,
    compact: true,
    minified: true,
    comments: false,
    sourceType: 'module',
    sourceMaps: false,
    plugins: [babelTransformDynamicImportPlugin, babelTransformModulesSystemjsPlugin],
  });
  if (!transformed?.code) {
    throw new Error(`No SystemJS transform output for ${fileName}`);
  }
  if (!transformed.code.includes('System.register(')) {
    throw new Error(`SystemJS transform did not emit System.register for ${fileName}`);
  }
  return `${transformed.code}\n`;
}

export function planSystemJsBatches({ chunks, chunkNodeCounts, count }: {
  chunks: readonly ChunkSource[];
  chunkNodeCounts: ReadonlyMap<string, number>;
  count: number;
}): number[][] {
  // The Raw Worker pass already counted the syntax nodes. A large embedded
  // binary can be a single literal and cost much less than a small code module.
  // These counts are scheduling hints only. Later plugins can change or add
  // chunks, so always transform the current code and fall back to its length.
  const weights = chunks.map(({ fileName, code }) => {
    // Minified code averages about four characters per node. Use the same
    // scale for the 1 KiB per-module cost of starting a Babel pass.
    const nodes = chunkNodeCounts.get(fileName) ?? code.length / 4;
    return nodes + 256;
  });
  const batches = Array.from({ length: count }, () => ({ weight: 0, indices: new Array<number>() }));
  const indices = chunks.map((_, index) => index).sort((a, b) => weights[b] - weights[a]);
  for (const index of indices) {
    const batch = batches.reduce((a, b) => a.weight <= b.weight ? a : b);
    batch.indices.push(index);
    batch.weight += weights[index];
  }
  return batches.map(batch => batch.indices);
}

export async function transformSystemJsChunks({ chunks, chunkNodeCounts, parallelism }: {
  chunks: readonly ChunkSource[];
  chunkNodeCounts: ReadonlyMap<string, number>;
  parallelism: number;
}): Promise<string[]> {
  // Loading Babel in separate V8 heaps has a fixed startup and memory cost.
  // Small bundles run inline and large bundles use at most three heaps.
  const count = Math.min(3, parallelism, Math.ceil(chunks.length / 512));
  if (count <= 1) {
    return chunks.map(transformSystemJsChunk);
  }

  const batches = planSystemJsBatches({ chunks, chunkNodeCounts, count });
  const results = new Array<string>(chunks.length);
  const workers: Worker[] = [];
  try {
    await Promise.all(batches.map(async (indices, batchIndex) => {
      // Start the helpers before using the build's existing Babel instance
      // for the last batch. This saves another worker heap and startup.
      if (batchIndex === batches.length - 1) {
        for (const index of indices) {
          results[index] = transformSystemJsChunk(chunks[index]);
        }
        return;
      }
      const worker = new Worker(join(import.meta.dirname, 'systemjs-worker.ts'), {
        workerData: indices.map(index => chunks[index]),
        execArgv: [],
      });
      workers.push(worker);
      let reply: unknown;
      worker.once('message', (value: unknown) => {
        reply = value;
      });
      const [status] = await once(worker, 'exit');
      if (status !== 0) {
        throw new Error(`SystemJS worker exited with status ${String(status)}`);
      }
      const codes = z.array(z.string()).length(indices.length).parse(reply);
      for (const [offset, index] of indices.entries()) {
        results[index] = codes[offset];
      }
    }));
    return results;
  } finally {
    await Promise.all(workers.map(worker => worker.terminate()));
  }
}
