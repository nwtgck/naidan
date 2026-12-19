import { relative } from 'node:path';

// Rounded worker seconds (setup, collection and execution) for the roughly
// minute-long CI outliers. Refresh these from per-file timings if the slowest
// shard drifts. New and renamed tests automatically receive the remaining mean.
const slowFiles = new Map([
  ['build/llama-cpp-browser-standalone.test.ts', 240],
  ['build/stable-diffusion-cpp-browser-boundary.test.ts', 160],
  ['src/features/transformers-js/model-support-investigation/components/ModelSupportInvestigationSession.full-flow.test.ts', 160],
  ['src/features/transformers-js/replay-models/onnx-community--qwen3.5-2b-onnx/provider-replay-qwen3.5-2b.test.ts', 100],
  ['src/features/transformers-js/replay-models/onnx-community--gemma-4-e2b-it-onnx/provider-replay-gemma4-e2b.test.ts', 100],
  ['build/llama-cpp-browser-runtime.test.ts', 90],
  ['src/features/transformers-js/replay-models/onnx-community--gpt-oss-20b-onnx/provider-replay-gpt-oss-20b.test.ts', 70],
  ['src/features/transformers-js/replay-models/onnx-community--qwen3.5-4b-onnx/provider-replay-qwen3.5-4b.test.ts', 60],
]);
const defaultSeconds = 2;

export function estimatedSeconds({ root, moduleId }: { root: string, moduleId: string }): number {
  return slowFiles.get(relative(root, moduleId).replaceAll('\\', '/')) ?? defaultSeconds;
}

export function splitTestShards<T extends { moduleId: string }>({ files, root, count }: { files: readonly T[], root: string, count: number }): T[][] {
  // Every runner must make the same assignments regardless of discovery order,
  // locale, local caches or which shard it is running.
  const ordered = files.map(file => ({
    file,
    seconds: estimatedSeconds({ root, moduleId: file.moduleId }),
  })).sort((a, b) => {
    if (a.seconds !== b.seconds) {
      return b.seconds - a.seconds;
    }
    return a.file.moduleId < b.file.moduleId ? -1 : a.file.moduleId > b.file.moduleId ? 1 : 0;
  });
  const shards = Array.from({ length: count }, () => ({ seconds: 0, files: new Array<T>() }));
  // Projects can discover multiple specifications of one module in different
  // orders. Keep them on one runner so a tie cannot duplicate or omit a spec.
  const assignments = new Map<string, typeof shards[number]>();
  for (const { file, seconds } of ordered) {
    const lightest = assignments.get(file.moduleId) ?? shards.reduce((a, b) => a.seconds <= b.seconds ? a : b);
    assignments.set(file.moduleId, lightest);
    lightest.files.push(file);
    lightest.seconds += seconds;
  }
  return shards.map(shard => shard.files);
}
