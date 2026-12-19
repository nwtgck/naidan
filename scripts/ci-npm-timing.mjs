import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';

const directory = '/tmp/naidan-npm-timing';
const packages = [
  'llama-cpp-browser-core', 'speech-cpp-browser-core', 'stable-diffusion-cpp-browser-core',
  'onnxruntime-node', 'onnxruntime-web', '@huggingface/transformers', 'esbuild', 'sharp', 'protobufjs',
];

function readLog({ name }) {
  const path = join(directory, name);
  if (statSync(path).size > 8 * 1024 * 1024) {
    return '';
  }
  return readFileSync(path, 'utf8');
}

function distribution({ values }) {
  if (!values.length) {
    return { count: 0 };
  }
  values.sort((left, right) => left - right);
  return {
    count: values.length,
    p95Ms: values[Math.ceil(values.length * 0.95) - 1],
    maxMs: values.at(-1),
  };
}

// npm logs HTTP requests when the response stream ends. Durations may include
// local backpressure. Git subprocesses and lifecycle downloads are invisible.
function summarizeHttp({ files, prefix }) {
  const fetches = [];
  const coreFetches = [];
  const counts = { logs: 0, cacheHits: 0, coreCacheHits: 0, misses: 0, revalidated: 0, updated: 0, retried: 0 };
  for (const name of files) {
    if (!name.startsWith(prefix) || !/^debug-\d+\.log$/.test(name.slice(prefix.length))) {
      continue;
    }
    try {
      const log = readLog({ name });
      if (!log) {
        continue;
      }
      counts.logs++;
      for (const line of log.split('\n')) {
        const match = /^\d+ http (cache|fetch) (?:[A-Z]+ \d{3} )?(\S+) (\d{1,10})ms(?: attempt #(\d+))?(?: \(cache (\w+)\))?$/.exec(line);
        if (!match) {
          continue;
        }
        const [, type, resource, ms, attempt, cache] = match;
        const core = resource.includes('/nwtgck/browser-inference-core/');
        if (type === 'cache') {
          counts.cacheHits++;
          if (core) {
            counts.coreCacheHits++;
          }
          continue;
        }
        fetches.push(Number(ms));
        if (core) {
          coreFetches.push(Number(ms));
        }
        if (cache === 'miss') {
          counts.misses++;
        }
        if (cache === 'revalidated') {
          counts.revalidated++;
        }
        if (cache === 'updated') {
          counts.updated++;
        }
        if (Number(attempt) > 1) {
          counts.retried++;
        }
      }
    } catch {
      // Still report the phase timers if a debug log is unavailable.
    }
  }
  return { ...counts, fetches: distribution({ values: fetches }), coreFetches: distribution({ values: coreFetches }) };
}

// npm timer names and metadata may contain paths, URLs or command arguments.
// Copy only known measurements. Timers overlap and should not be summed.
function summarize({ timers, files, prefix }) {
  function durations({ keys }) {
    return Object.fromEntries(keys
      .filter(key => Number.isSafeInteger(timers[key]) && timers[key] >= 0)
      .map(key => [key, timers[key]])
      .sort(([, left], [, right]) => right - left));
  }

  return {
    kind: 'npm-ci',
    phasesMs: durations({ keys: [
      'npm', 'npm:load', 'command:ci', 'npm-ci:rm', 'idealTree', 'reify', 'reify:loadTrees',
      'reify:diffTrees', 'reify:createSparse', 'reify:unpack', 'reify:audit', 'reify:build',
      'reify:save', 'build:run:preinstall', 'build:run:install', 'build:run:postinstall',
    ] }),
    http: summarizeHttp({ files, prefix }),
    reifyNodes: distribution({ values: Object.entries(timers)
      .filter(([key, ms]) => key.startsWith('reifyNode:') && Number.isSafeInteger(ms) && ms >= 0)
      .map(([, ms]) => ms) }),
    packagesMs: durations({ keys: packages.map(name => `reifyNode:node_modules/${name}`) }),
    scriptsMs: durations({ keys: packages.flatMap(name => ['install', 'postinstall']
      .map(event => `build:run:${event}:node_modules/${name}`)) }),
  };
}

let reported = false;
try {
  const files = readdirSync(directory, { withFileTypes: true })
    .filter(entry => entry.isFile()).map(entry => entry.name);
  for (const name of files) {
    if (!name.endsWith('-timing.json')) {
      continue;
    }
    try {
      const { timers, unfinishedTimers } = JSON.parse(readLog({ name }));
      if (Number.isSafeInteger(timers?.['command:ci']) || Array.isArray(unfinishedTimers?.['command:ci'])) {
        const prefix = name.slice(0, -'timing.json'.length);
        console.log('[ci-timing]', JSON.stringify(summarize({ timers, files, prefix })));
        reported = true;
      }
    } catch {
      // Ignore truncated or incompatible timing files.
    }
  }
} catch {
  // Missing diagnostics must not affect the install result.
}
if (!reported) {
  console.log('[ci-timing]', JSON.stringify({ kind: 'npm-ci', timingAvailable: false }));
}
