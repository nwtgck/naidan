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

export async function transformSystemJsChunks({ chunks, parallelism }: {
  chunks: readonly ChunkSource[];
  parallelism: number;
}): Promise<string[]> {
  // Loading Babel in separate V8 heaps has a fixed startup and memory cost.
  // Small bundles run inline and large bundles use at most three heaps.
  const count = Math.min(3, parallelism, Math.ceil(chunks.length / 512));
  if (count <= 1) {
    return chunks.map(transformSystemJsChunk);
  }

  // Balance the largest modules first. Include a small per-module cost for
  // the many tiny locale chunks, which still require a full Babel pass.
  const batches = Array.from({ length: count }, () => ({ weight: 0, indices: new Array<number>() }));
  const indices = chunks.map((_, index) => index).sort((a, b) => chunks[b].code.length - chunks[a].code.length);
  for (const index of indices) {
    const batch = batches.reduce((a, b) => a.weight <= b.weight ? a : b);
    batch.indices.push(index);
    batch.weight += chunks[index].code.length + 1024;
  }

  const results = new Array<string>(chunks.length);
  const workers: Worker[] = [];
  try {
    await Promise.all(batches.map(async ({ indices }, batchIndex) => {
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
