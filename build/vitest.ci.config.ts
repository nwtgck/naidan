import { defineConfig, mergeConfig } from 'vitest/config';
import { BaseSequencer, type TestSpecification } from 'vitest/node';
import applicationConfig from '../vite.config.ts';
import { estimatedSeconds, splitTestShards } from './vitest-shards.ts';

class CiSequencer extends BaseSequencer {
  override async shard(files: TestSpecification[]) {
    const { root, shard } = this.ctx.config;
    if (!shard) {
      return files;
    }
    const selected = splitTestShards({ files, root, count: shard.count })[shard.index - 1];
    if (!selected) {
      throw new RangeError(`Invalid test shard ${shard.index}/${shard.count}`);
    }
    return selected;
  }

  override async sort(files: TestSpecification[]) {
    // Vitest calls sort after shard. Start the outliers immediately, keeping
    // Vitest's normal failure, duration and size ordering for everything else.
    const ordered = await super.sort(files);
    const { root } = this.ctx.config;
    return ordered.sort((a, b) =>
      estimatedSeconds({ root, moduleId: b.moduleId }) - estimatedSeconds({ root, moduleId: a.moduleId }));
  }
}

export default defineConfig(env => mergeConfig(applicationConfig(env), {
  test: {
    maxWorkers: 3,
    sequence: { sequencer: CiSequencer },
  },
}));
