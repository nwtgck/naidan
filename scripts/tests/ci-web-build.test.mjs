import assert from 'node:assert/strict';
import {EventEmitter} from 'node:events';
import {it} from 'node:test';
import {overlapBuilds, standaloneProgress} from '../ci-web-build.mjs';

function worker() {
  return Object.assign(new EventEmitter(), {
    terminated: false,
    terminate() {
      this.terminated = true;
      this.emit('exit', 1);
    },
    finish(code) {
      if (code === 0) {
        this.emit('message', 'built');
      }
      this.emit('exit', code);
    },
  });
}

it('overlaps Hosted with packaging, but gates all Hosted close hooks on complete Standalone ZIPs', async () => {
  const standalone = worker();
  const started = Promise.withResolvers();
  const events = [];
  const run = overlapBuilds({
    standalone,
    async buildHosted(plugin) {
      events.push('hosted');
      started.resolve();
      assert.equal(plugin.enforce, 'pre');
      assert.equal(plugin.closeBundle.order, 'pre');
      assert.equal(plugin.closeBundle.sequential, true);
      await plugin.closeBundle.handler();
      events.push('copy');
    },
    checkPackages: () => events.push('check'),
  });
  assert.deepEqual(events, []);
  const progress = standaloneProgress({notify: () => standalone.emit('message', 'chunks-rendered')});
  progress.generateBundle.handler();
  await started.promise;
  assert.deepEqual(events, ['hosted']);
  standalone.finish(0);
  await run;
  assert.deepEqual(events, ['hosted', 'check', 'copy']);
});

for (const phase of ['before', 'during']) {
  it(`propagates Standalone failure ${phase} Hosted without packaging a partial build`, async () => {
    const standalone = worker();
    const run = overlapBuilds({
      standalone,
      async buildHosted(plugin) {
        assert.equal(phase, 'during');
        standalone.finish(1);
        await plugin.closeBundle.handler();
      },
      checkPackages: assert.fail,
    });
    if (phase === 'before') {
      standalone.finish(1);
    } else {
      standalone.emit('message', 'chunks-rendered');
    }
    await assert.rejects(run, /Standalone build failed/);
  });
}

it('stops the Standalone worker if Hosted fails early', async () => {
  const standalone = worker();
  const run = overlapBuilds({
    standalone,
    buildHosted: plugin => plugin.closeBundle.handler(new Error('Hosted failed')),
    checkPackages: assert.fail,
  });
  standalone.emit('message', 'chunks-rendered');
  await assert.rejects(run, /Hosted failed/);
  assert.ok(standalone.terminated);
});

it('checks for packages even when Standalone finished before reporting progress', async () => {
  const standalone = worker();
  const run = overlapBuilds({
    standalone,
    buildHosted: plugin => plugin.closeBundle.handler(),
    checkPackages: () => {
      throw new Error('Missing universal ZIP');
    },
  });
  standalone.finish(0);
  await assert.rejects(run, /Missing universal ZIP/);
});

it('requires confirmed worker completion even after a zero exit', async () => {
  const standalone = worker();
  const run = overlapBuilds({standalone, buildHosted: assert.fail, checkPackages: assert.fail});
  standalone.emit('exit', 0);
  await assert.rejects(run, /Standalone build failed/);
});

it('propagates worker exceptions before Hosted starts', async () => {
  const standalone = worker();
  const run = overlapBuilds({standalone, buildHosted: assert.fail, checkPackages: assert.fail});
  standalone.emit('error', new Error('Worker failed to load'));
  await assert.rejects(run, /Worker failed to load/);
});
