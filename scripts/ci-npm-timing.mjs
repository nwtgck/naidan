import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

const directory = '/tmp/naidan-npm-timing';
const packages = [
  'llama-cpp-browser-core', 'speech-cpp-browser-core', 'stable-diffusion-cpp-browser-core',
  'onnxruntime-node', 'onnxruntime-web', '@huggingface/transformers', 'esbuild', 'sharp', 'protobufjs',
];

// npm timer names and metadata may contain paths, URLs or command arguments.
// Copy only known measurements. Timers overlap and should not be summed.
function summarize({ timers }) {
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
      'reify:unpack', 'reify:audit', 'reify:build', 'build:run:install', 'build:run:postinstall',
    ] }),
    packagesMs: durations({ keys: packages.map(name => `reifyNode:node_modules/${name}`) }),
    scriptsMs: durations({ keys: packages.flatMap(name => ['install', 'postinstall']
      .map(event => `build:run:${event}:node_modules/${name}`)) }),
  };
}

try {
  for (const entry of readdirSync(directory, { withFileTypes: true })) {
    if (!entry.isFile() || !entry.name.endsWith('-timing.json')) {
      continue;
    }
    try {
      const { timers } = JSON.parse(readFileSync(join(directory, entry.name), 'utf8'));
      if (Number.isSafeInteger(timers?.['command:ci'])) {
        console.log('[ci-timing]', JSON.stringify(summarize({ timers })));
      }
    } catch {
      // Ignore truncated or incompatible timing files.
    }
  }
} catch {
  // Missing diagnostics must not affect the install result.
}
