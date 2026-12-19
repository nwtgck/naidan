// @vitest-environment node
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { parse } from 'yaml';
import { expect, it } from 'vitest';
import { splitTestShards } from './vitest-shards.ts';

const root = process.cwd();
const standalone = { moduleId: resolve(root, 'build/llama-cpp-browser-standalone.test.ts') };
const runtime = { moduleId: resolve(root, 'build/llama-cpp-browser-runtime.test.ts') };
const ordinary = Array.from({ length: 120 }, (_, i) => ({
  moduleId: resolve(root, `src/new-suite/test-${i}.test.ts`),
}));

it('runs all shard indexes exactly once in CI, without filtering to previously failed tests', () => {
  const { jobs } = parse(readFileSync(resolve(root, '.github/workflows/main.yml'), 'utf8'));
  const { shardIndex, shardTotal } = jobs.test.strategy.matrix;
  expect(shardTotal).toEqual([8]);
  expect(shardIndex).toEqual(Array.from({ length: shardTotal[0] }, (_, index) => index + 1));
  const step = jobs.test.steps.find((entry: { name: string }) => entry.name === 'Run tests');
  expect(step.run).toContain('npm run test:only-failed -- --reporter=default --config build/vitest.ci.config.ts --shard=${{ matrix.shardIndex }}/${{ matrix.shardTotal }}');
  const { scripts } = JSON.parse(readFileSync(resolve(root, 'package.json'), 'utf8'));
  expect(scripts['test:only-failed']).toBe('vitest --reporter=./src/FailedOnlyReporter.ts --run');
});

it('assigns each original specification to exactly one of eight independent CI runners', () => {
  const files = [...ordinary, runtime, standalone];
  const shards = Array.from({ length: 8 }, (_, i) => {
    const discovered = [...files.slice(i), ...files.slice(0, i)];
    return splitTestShards({ files: discovered, root, count: 8 })[i];
  });
  expect(shards).toEqual(splitTestShards({ files, root, count: 8 }));
  expect(shards.flat()).toHaveLength(files.length);
  expect(new Set(shards.flat())).toEqual(new Set(files));
});

it('starts outliers on separate shards and accounts for their duration when assigning new files', () => {
  const files = [...ordinary, runtime, standalone];
  const [heavy, lighter] = splitTestShards({ files, root, count: 2 });
  expect(heavy?.[0]).toBe(standalone);
  expect(lighter?.[0]).toBe(runtime);
  expect(heavy?.length).toBeLessThan(lighter?.length ?? 0);
});

it('keeps all specifications of the same module and balances unmeasured files evenly', () => {
  const filtered = { moduleId: resolve(root, 'src/new-suite/test-0.test.ts'), testLines: [10] };
  const files = [...ordinary, filtered];
  const shards = splitTestShards({ files, root, count: 8 });
  expect(shards.map(shard => shard.length)).toEqual([16, 15, 15, 15, 15, 15, 15, 15]);
  expect(shards.flat()).toContain(filtered);
  expect(shards.flat()).toContain(ordinary[0]);
});

it('gives every specification a single owner when projects discover a shared file in opposite orders', () => {
  const specs = ['a', 'b'].map(project => ({ moduleId: 'shared.test.ts', project }));
  const first = splitTestShards({ files: specs, root, count: 2 })[0];
  const second = splitTestShards({ files: [...specs].reverse(), root, count: 2 })[1];
  const selected = [...first, ...second];
  expect(selected).toHaveLength(specs.length);
  expect(new Set(selected)).toEqual(new Set(specs));
});
