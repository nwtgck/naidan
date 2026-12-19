import {createHash} from 'node:crypto';
import {createReadStream, existsSync} from 'node:fs';
import {copyFile, lstat, readFile, writeFile} from 'node:fs/promises';
import {join} from 'node:path';

const aliases = ['llama-cpp-browser-core', 'speech-cpp-browser-core', 'stable-diffusion-cpp-browser-core'];
const lifecycle = ['preinstall', 'install', 'postinstall', 'prepublish', 'preprepare', 'prepare', 'postprepare',
  'predependencies', 'dependencies', 'postdependencies'];

function plan({manifest, lock}) {
  // A temporary root must never bypass project configuration or lifecycle scripts.
  if (manifest.workspaces || lifecycle.some(event => Object.hasOwn(manifest.scripts ?? {}, event))
    || lock.lockfileVersion !== 3 || Object.values(lock.packages).some(pkg => pkg.link || pkg.resolved?.startsWith('file:'))) {
    return;
  }
  const archives = new Map();
  for (const name of aliases) {
    const spec = manifest.dependencies[name];
    const commit = /^github:nwtgck\/browser-inference-core#([a-f0-9]{40})$/.exec(spec)?.[1];
    const pkg = lock.packages[`node_modules/${name}`];
    if (!commit || lock.packages[''].dependencies[name] !== spec || pkg?.name !== 'browser-inference-core'
      || pkg.resolved !== `git+ssh://git@github.com/nwtgck/browser-inference-core.git#${commit}`
      || !/^sha512-[A-Za-z0-9+/]{86}==$/.test(pkg.integrity)) {
      return;
    }
    const digest = Buffer.from(pkg.integrity.slice(7), 'base64').toString('hex');
    const local = `file:${digest}.tgz`;
    archives.set(digest, pkg.integrity);
    manifest.dependencies[name] = local;
    lock.packages[''].dependencies[name] = local;
    pkg.resolved = local;
  }
  return archives;
}

// npm's Git fetcher packs the source on every install, but also writes the resulting
// tarball to the content store already restored by setup-node. Treat it as untrusted.
async function stageArchive({cache, stage, digest, integrity}) {
  const file = join(cache, '_cacache', 'content-v2', 'sha512', digest.slice(0, 2), digest.slice(2, 4), digest.slice(4));
  if (!existsSync(file) || !(await lstat(file)).isFile()) {
    return false;
  }
  const copy = join(stage, `${digest}.tgz`);
  await copyFile(file, copy);
  const hash = createHash('sha512');
  for await (const chunk of createReadStream(copy)) {
    hash.update(chunk);
  }
  return `sha512-${hash.digest('base64')}` === integrity;
}

async function readJson({file}) {
  return JSON.parse(await readFile(file, 'utf8'));
}

// Both commands run with a read-only checkout and cache. The action itself
// runs npm ci in the isolated staging directory between these two operations.
export async function prepare({root, cache, stage}) {
  if (['node_modules', '.npmrc', 'npm-shrinkwrap.json', 'binding.gyp'].some(file => existsSync(join(root, file)))) {
    return false;
  }
  const manifest = await readJson({file: join(root, 'package.json')});
  const lock = await readJson({file: join(root, 'package-lock.json')});
  const archives = plan({manifest, lock});
  if (!archives) {
    return false;
  }
  for (const [digest, integrity] of archives) {
    if (!await stageArchive({cache, stage, digest, integrity})) {
      return false;
    }
  }
  await writeFile(join(stage, 'package.json'), JSON.stringify(manifest));
  await writeFile(join(stage, 'package-lock.json'), JSON.stringify(lock));
  console.log(`npm ci using ${archives.size} verified browser core archives`);
  return true;
}

export async function verify({root, stage}) {
  const lock = await readJson({file: join(root, 'package-lock.json')});
  const modules = join(stage, 'node_modules');
  const hidden = join(modules, '.package-lock.json');
  if (!(await lstat(modules)).isDirectory() || !(await lstat(hidden)).isFile()) {
    return false;
  }
  const installed = await readJson({file: hidden});
  for (const name of aliases) {
    const key = `node_modules/${name}`;
    const pkg = installed.packages[key];
    if (pkg.integrity !== lock.packages[key].integrity || !(await lstat(join(modules, name))).isDirectory()) {
      return false;
    }
    pkg.resolved = lock.packages[key].resolved;
  }
  await writeFile(hidden, JSON.stringify(installed, undefined, 2) + '\n');
  return true;
}

if (import.meta.main) {
  const options = {root: '/work', stage: '/install', cache: '/npm-cache'};
  const action = process.argv[2];
  const ok = action === 'prepare' ? await prepare(options) : action === 'verify' && await verify(options);
  if (!ok) {
    console.log('Offline install unavailable, falling back to npm ci');
    process.exitCode = 1;
  }
}
