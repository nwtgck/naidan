// !!! ALLOW-EXTERNAL-COMMAND tar -czf - package:* !!! -- Build tiny local npm archives for offline installation.
// !!! ALLOW-EXTERNAL-COMMAND npm ci --offline --ignore-scripts:* !!! -- Check the staged dependency tree against an isolated fixture cache.
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {chmodSync, existsSync, lstatSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {dirname, join} from 'node:path';
import {it} from 'node:test';
import {prepare, verify} from '../ci-npm-cache.mjs';
import {runCommandSync} from '../../build/command.ts';

const names = ['llama-cpp-browser-core', 'speech-cpp-browser-core', 'stable-diffusion-cpp-browser-core'];

function fixture({t}) {
  const directory = mkdtempSync(join(tmpdir(), 'naidan-ci-npm-'));
  t.after(() => rmSync(directory, {recursive: true, force: true}));
  const root = join(directory, 'checkout');
  const cache = join(directory, 'cache');
  const stage = join(directory, 'install');
  const source = join(directory, 'package');
  mkdirSync(stage);
  mkdirSync(root);
  mkdirSync(source);
  const manifest = {name: 'offline-project', version: '1.0.0', dependencies: {}};
  const lock = {lockfileVersion: 3, packages: {'': structuredClone(manifest)}};
  const archives = [];
  for (const revision of ['a', 'b']) {
    // The cache path must never run hooks before the separate offline rebuild.
    const pkg = {name: 'browser-inference-core', version: '0.1.0', scripts: {postinstall: 'exit 1'}};
    writeFileSync(join(source, 'package.json'), JSON.stringify(pkg));
    writeFileSync(join(source, 'content'), revision);
    const tar = runCommandSync({argv: ['tar', '-czf', '-', 'package'], options: {cwd: directory}});
    assert.equal(tar.status, 0, tar.stderr.toString());
    const hash = createHash('sha512').update(tar.stdout).digest();
    const hex = hash.toString('hex');
    const store = join(cache, '_cacache', 'content-v2', 'sha512', hex.slice(0, 2), hex.slice(2, 4));
    mkdirSync(store, {recursive: true});
    archives.push(join(store, hex.slice(4)));
    writeFileSync(archives.at(-1), tar.stdout);
    const commit = revision.repeat(40);
    for (const name of revision === 'a' ? names.slice(0, 1) : names.slice(1)) {
      const spec = `github:nwtgck/browser-inference-core#${commit}`;
      manifest.dependencies[name] = spec;
      lock.packages[''].dependencies[name] = spec;
      lock.packages[`node_modules/${name}`] = {name: pkg.name, version: pkg.version, hasInstallScript: true,
        resolved: `git+ssh://git@github.com/nwtgck/browser-inference-core.git#${commit}`,
        integrity: `sha512-${hash.toString('base64')}`,
      };
    }
  }
  async function prepareFixture() {
    const configs = {'package.json': manifest, 'package-lock.json': lock};
    for (const [name, value] of Object.entries(configs)) {
      writeFileSync(join(root, name), JSON.stringify(value));
    }
    const ready = await prepare({root, cache, stage});
    for (const [name, value] of Object.entries(configs)) {
      assert.equal(readFileSync(join(root, name), 'utf8'), JSON.stringify(value));
    }
    assert.deepEqual(existsSync(join(stage, 'package.json')), ready);
    return ready;
  }
  async function install() {
    assert.ok(await prepareFixture());
    // Match the read-only cache mount in CI. All writable paths belong to this fixture.
    chmodSync(cache, 0o555);
    chmodSync(join(cache, '_cacache'), 0o555);
    try {
      const result = runCommandSync({argv: ['npm', 'ci', '--offline', '--ignore-scripts'], options: {
        cwd: stage, encoding: 'utf8', env: {
          PATH: dirname(process.execPath), HOME: directory, TMPDIR: directory, CI: 'true',
          npm_config_cache: cache, npm_config_logs_dir: join(directory, 'logs'),
        },
      }});
      assert.equal(result.error, undefined);
      assert.ok(!existsSync(join(root, 'node_modules')));
      return result;
    } finally {
      chmodSync(cache, 0o755);
      chmodSync(join(cache, '_cacache'), 0o755);
    }
  }
  async function expectFallback() {
    assert.equal(await prepareFixture(), false);
    assert.ok(!existsSync(join(root, 'node_modules')));
  }
  return {root, stage, manifest, lock, archives, install, expectFallback};
}

it('uses two verified archives for three aliases with an actual offline npm ci', async t => {
  const {install, root, stage, lock} = fixture({t});
  const result = await install();
  assert.equal(result.status, 0, result.stdout + result.stderr);
  assert.ok(await verify({root, stage}));
  const modules = join(stage, 'node_modules');
  const hidden = JSON.parse(readFileSync(join(modules, '.package-lock.json'), 'utf8'));
  for (const name of names) {
    assert.ok(lstatSync(join(modules, name)).isDirectory());
    assert.equal(readFileSync(join(modules, name, 'content'), 'utf8'), name === names[0] ? 'a' : 'b');
    const key = `node_modules/${name}`;
    assert.equal(hidden.packages[key].resolved, lock.packages[key].resolved);
    assert.equal(hidden.packages[key].integrity, lock.packages[key].integrity);
  }
  hidden.packages[`node_modules/${names[1]}`].integrity = 'different';
  writeFileSync(join(modules, '.package-lock.json'), JSON.stringify(hidden));
  assert.equal(await verify({root, stage}), false);
});

it('falls back before npm ci on a corrupt or absent archive', async t => {
  const {archives, expectFallback} = fixture({t});
  writeFileSync(archives[1], readFileSync(archives[0]));
  await expectFallback();
  rmSync(archives[1]);
  await expectFallback();
});

it('keeps failed installs out of the checkout used by the online retry', async t => {
  const {manifest, install, root} = fixture({t});
  manifest.dependencies['missing-in-offline-cache'] = '1.0.0';
  const result = await install();
  assert.equal(result.status, 1, result.stderr);
  assert.ok(!existsSync(join(root, 'node_modules')));
});

it('requires matching pinned Git revisions, root lock specs and strong integrity', async t => {
  const {manifest, lock, expectFallback} = fixture({t});
  const name = names[0];
  const pkg = lock.packages[`node_modules/${name}`];
  const original = structuredClone(pkg);
  pkg.resolved = pkg.resolved.replace('a'.repeat(40), 'b'.repeat(40));
  await expectFallback();
  pkg.resolved = original.resolved;
  pkg.integrity = 'sha512-unsupported';
  await expectFallback();
  pkg.integrity = original.integrity;
  manifest.dependencies[name] = 'github:nwtgck/browser-inference-core#main';
  await expectFallback();
  manifest.dependencies[name] = lock.packages[''].dependencies[name];
  delete lock.packages[''].dependencies[name];
  await expectFallback();
});

it('defers project-specific npm behavior to the original install', async t => {
  const {root, manifest, expectFallback} = fixture({t});
  manifest.scripts = {prepare: 'echo prepare'};
  await expectFallback();
  delete manifest.scripts;
  writeFileSync(join(root, '.npmrc'), 'audit=false');
  await expectFallback();
});
