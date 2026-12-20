import assert from 'node:assert/strict';
import {EventEmitter} from 'node:events';
import {mkdir, mkdtemp, readFile, readdir, rename, rm, symlink, writeFile} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import path from 'node:path';
import {it} from 'node:test';
import {UI_LOCALES} from '../../src/01-models/ui-locale.ts';
import {hostedHandoff, overlapBuilds, runCiWebBuild, standaloneProgress} from '../ci-web-build.mjs';

const universal = 'naidan-standalone.zip';
const packages = [universal, ...UI_LOCALES.map(locale => `naidan-standalone-${locale}.zip`)];

it('starts only Hosted for the hosted command and never starts a worker on invalid arguments', async () => {
  const modes = [];
  await runCiWebBuild({
    args: ['hosted'],
    startStandalone: assert.fail,
    build({mode, plugin}) {
      modes.push(mode);
      assert.equal(plugin.name, 'naidan-ci-wait-for-standalone');
    },
  });
  assert.deepEqual(modes, ['hosted']);
  for (const args of [['unknown'], ['hosted', 'extra']]) {
    await assert.rejects(runCiWebBuild({args, build: assert.fail, startStandalone: assert.fail}), /Usage/);
  }
});

async function handoffFixture({t, timeoutMs, state}) {
  const root = await mkdtemp(path.join(tmpdir(), 'naidan-handoff-'));
  t.after(() => rm(root, {recursive: true, force: true}));
  const handoff = path.join(root, 'handoff');
  const dist = path.join(root, 'dist');
  await mkdir(handoff);
  await mkdir(dist);
  const ready = path.join(handoff, 'ready');
  const plugin = hostedHandoff({handoff, dist, timeoutMs});
  if (state === 'ready') {
    for (const name of packages) {
      await writeFile(path.join(handoff, name), name);
    }
    await writeFile(ready, '');
  }
  return {handoff, dist, ready, plugin};
}

it('lets Hosted run until closeBundle and waits for the verified marker even with all ZIPs present', async t => {
  const {handoff, dist, ready, plugin} = await handoffFixture({t, timeoutMs: 5000, state: 'pending'});
  assert.equal(plugin.enforce, 'pre');
  assert.equal(plugin.closeBundle.order, 'pre');
  assert.equal(plugin.closeBundle.sequential, true);
  const finish = plugin.closeBundle.handler();
  for (const name of packages) {
    await writeFile(path.join(handoff, name), 'unverified');
  }
  assert.deepEqual(await readdir(dist), []);
  for (const name of packages) {
    await writeFile(path.join(handoff, name), `verified ${name}`);
  }
  await writeFile(ready, '');
  await finish;
  assert.deepEqual((await readdir(dist)).sort(), [...packages].sort());
  for (const name of packages) {
    assert.equal(await readFile(path.join(dist, name), 'utf8'), `verified ${name}`);
  }
});

it('accepts an already completed Standalone artifact and leaves diagnostics out of the Hosted copy', async t => {
  const {handoff, dist, plugin} = await handoffFixture({t, timeoutMs: 5000, state: 'ready'});
  await mkdir(path.join(handoff, 'debug-tailwind-standalone'));
  await writeFile(path.join(handoff, 'debug-file-protocol-standalone-build-report.json'), '{}');
  await plugin.closeBundle.handler();
  assert.deepEqual((await readdir(dist)).sort(), [...packages].sort());
});

it('fails a missing handoff within the deadline and propagates Hosted errors without waiting', async t => {
  const {dist, plugin} = await handoffFixture({t, timeoutMs: 30, state: 'pending'});
  await assert.rejects(plugin.closeBundle.handler(new Error('Hosted failed')), /Hosted failed/);
  await assert.rejects(plugin.closeBundle.handler(), /Timed out waiting for Standalone packages/);
  assert.deepEqual(await readdir(dist), []);
});

for (const [problem, invalidate, expected] of [
  ['missing universal ZIP', ({handoff}) => rm(path.join(handoff, universal)), /naidan-standalone\.zip/],
  ['missing locale ZIP', ({last}) => rm(last), /Missing Standalone package/],
  ['empty ZIP', ({last}) => writeFile(last, ''), /nonempty regular Standalone package/],
  ['unexpected locale', ({handoff}) => writeFile(path.join(handoff, 'naidan-standalone-extra.zip'), 'extra'), /Unexpected Standalone package/],
  ['directory as ZIP', async ({last}) => {
    await rm(last);
    await mkdir(last);
  }, /nonempty regular Standalone package/],
  ['symlink as ZIP', async ({last}) => {
    await rm(last);
    await symlink(universal, last);
  }, /nonempty regular Standalone package/],
  ['symlink as marker', async ({ready}) => {
    await rm(ready);
    await symlink(universal, ready);
  }, /regular handoff marker/],
  ['symlink as handoff directory', async ({handoff}) => {
    await rename(handoff, `${handoff}-real`);
    await symlink(`${handoff}-real`, handoff);
  }, /real handoff directory/],
]) {
  it(`rejects invalid handoff before copying any downloads (${problem})`, async t => {
    const {handoff, dist, ready, plugin} = await handoffFixture({t, timeoutMs: 5000, state: 'ready'});
    await invalidate({handoff, ready, last: path.join(handoff, packages.at(-1))});
    await assert.rejects(plugin.closeBundle.handler(), expected);
    assert.deepEqual(await readdir(dist), []);
  });
}

it('refuses to overwrite an existing ZIP or follow a destination symlink', async t => {
  const {dist, ready, plugin} = await handoffFixture({t, timeoutMs: 5000, state: 'ready'});
  const existing = path.join(dist, universal);
  await writeFile(existing, 'previous');
  await assert.rejects(plugin.closeBundle.handler(), {code: 'EEXIST'});
  assert.equal(await readFile(existing, 'utf8'), 'previous');
  await rm(existing);
  await symlink(ready, existing);
  await assert.rejects(plugin.closeBundle.handler(), {code: 'EEXIST'});
  assert.equal(await readFile(ready, 'utf8'), '');
  await rename(dist, `${dist}-real`);
  await symlink(`${dist}-real`, dist);
  await assert.rejects(plugin.closeBundle.handler(), /real distribution directory/);
});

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
