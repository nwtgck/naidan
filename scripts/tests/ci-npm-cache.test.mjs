// !!! ALLOW-EXTERNAL-COMMAND tar -czf - package:* !!! -- Build tiny local npm archives for offline installation.
// !!! ALLOW-EXTERNAL-COMMAND npm ci --offline --ignore-scripts:* !!! -- Check the staged dependency tree against an isolated fixture cache.
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {chmodSync, existsSync, lstatSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {dirname, join} from 'node:path';
import {it} from 'node:test';
import {runCommandSync} from '../../build/command.ts';

const names = ['llama-cpp-browser-core', 'speech-cpp-browser-core', 'stable-diffusion-cpp-browser-core'];

function fixture({t}) {
  const directory = mkdtempSync(join(tmpdir(), 'naidan-ci-npm-'));
  t.after(() => rmSync(directory, {recursive: true, force: true}));
  const cache = join(directory, 'cache');
  const work = join(directory, 'work');
  const modules = join(work, 'node_modules');
  const source = join(directory, 'package');
  mkdirSync(modules, {recursive: true});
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
    const tag = `s-${revision.repeat(12)}-a-${hex.slice(0, 12)}`;
    const spec = `https://github.com/nwtgck/browser-inference-core/releases/download/${tag}/browser-inference-core.tgz`;
    for (const name of revision === 'a' ? names.slice(0, 1) : names.slice(1)) {
      manifest.dependencies[name] = spec;
      lock.packages[''].dependencies[name] = spec;
      lock.packages[`node_modules/${name}`] = {name: pkg.name, version: pkg.version, hasInstallScript: true,
        resolved: spec,
        integrity: `sha512-${hash.toString('base64')}`,
      };
    }
  }
  function install() {
    // CI mounts both manifests and the cache read-only. Only node_modules and
    // temporary files may be written before the separate offline rebuild.
    const configs = {'package.json': manifest, 'package-lock.json': lock};
    for (const [name, value] of Object.entries(configs)) {
      writeFileSync(join(work, name), JSON.stringify(value), {mode: 0o444});
    }
    const readonly = [work, cache, join(cache, '_cacache'), ...archives.map(file => dirname(file))];
    for (const dir of readonly) {
      chmodSync(dir, 0o555);
    }
    try {
      const result = runCommandSync({argv: ['npm', 'ci', '--offline', '--ignore-scripts'], options: {
        cwd: work, encoding: 'utf8', env: {
          PATH: dirname(process.execPath), HOME: directory, TMPDIR: directory, CI: 'true',
          npm_config_cache: cache, npm_config_logs_dir: join(directory, 'logs'),
        },
      }});
      assert.equal(result.error, undefined);
      for (const [name, value] of Object.entries(configs)) {
        assert.equal(readFileSync(join(work, name), 'utf8'), JSON.stringify(value));
      }
      return result;
    } finally {
      for (const dir of readonly) {
        chmodSync(dir, 0o755);
      }
    }
  }
  return {modules, lock, archives, install};
}

it('installs three independently pinned aliases from two cached release tarballs without hooks', t => {
  const {install, modules, lock} = fixture({t});
  const result = install();
  assert.equal(result.status, 0, result.stdout + result.stderr);
  const hidden = JSON.parse(readFileSync(join(modules, '.package-lock.json'), 'utf8'));
  for (const name of names) {
    assert.ok(lstatSync(join(modules, name)).isDirectory());
    assert.equal(readFileSync(join(modules, name, 'content'), 'utf8'), name === names[0] ? 'a' : 'b');
    const key = `node_modules/${name}`;
    assert.equal(hidden.packages[key].resolved, lock.packages[key].resolved);
    assert.equal(hidden.packages[key].integrity, lock.packages[key].integrity);
  }
});

for (const state of ['missing', 'corrupt']) {
  it(`fails the offline install when a release tarball is ${state}`, t => {
    const {install, modules, archives} = fixture({t});
    if (state === 'missing') {
      rmSync(archives[1]);
    } else {
      writeFileSync(archives[1], readFileSync(archives[0]));
    }
    const result = install();
    // npm may try to evict corrupt data from the read-only cache before retrying.
    assert.ok(result.status > 0, result.stdout + result.stderr);
    assert.match(result.stderr, state === 'missing' ? /ENOTCACHED/ : /corrupt|EINTEGRITY/i);
    assert.ok(!existsSync(join(modules, '.package-lock.json')));
  });
}
