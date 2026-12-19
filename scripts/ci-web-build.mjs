import {once} from 'node:events';
import {constants, lstatSync, readdirSync, watch} from 'node:fs';
import {access, copyFile} from 'node:fs/promises';
import path from 'node:path';
import {isMainThread, parentPort, Worker} from 'node:worker_threads';
import {getStandalonePackageFileNames} from '../build/hosted-standalone-packages.ts';
import {UI_LOCALES} from '../src/01-models/ui-locale.ts';

function standalonePackageGate({preparePackages}) {
  return {
    name: 'naidan-ci-wait-for-standalone',
    enforce: 'pre',
    // Run before the ZIP copy, service worker manifest and Hosted ZIP.
    closeBundle: {
      order: 'pre',
      sequential: true,
      async handler(error) {
        if (error) {
          throw error;
        }
        await preparePackages();
      },
    },
  };
}

async function waitForHandoff({handoff, timeoutMs}) {
  if (!lstatSync(handoff).isDirectory()) {
    throw new Error(`Expected a real handoff directory: ${handoff}`);
  }
  const ready = path.join(handoff, 'ready');
  const signal = AbortSignal.timeout(timeoutMs);
  // Watch the read-only bind mount before checking the marker. Standalone
  // may have finished already, or may finish as Hosted enters closeBundle.
  const watcher = watch(handoff);
  try {
    for (;;) {
      const marker = lstatSync(ready, {throwIfNoEntry: false});
      if (marker) {
        if (!marker.isFile()) {
          throw new Error(`Expected a regular handoff marker: ${ready}`);
        }
        return;
      }
      await once(watcher, 'change', {signal});
    }
  } catch (error) {
    if (signal.aborted) {
      throw new Error(`Timed out waiting for Standalone packages: ${ready}`, {cause: error});
    }
    throw error;
  } finally {
    watcher.close();
  }
}

export function hostedHandoff({handoff, dist, timeoutMs}) {
  return standalonePackageGate({
    async preparePackages() {
      await waitForHandoff({handoff, timeoutMs});
      if (!lstatSync(dist).isDirectory()) {
        throw new Error(`Expected a real distribution directory: ${dist}`);
      }
      const names = getStandalonePackageFileNames({locales: UI_LOCALES});
      // The artifact also contains diagnostics. Only stage the full set of
      // downloads expected by the Hosted copy plugin.
      for (const name of readdirSync(handoff)) {
        if (name.startsWith('naidan-standalone') && name.endsWith('.zip') && !names.includes(name)) {
          throw new Error(`Unexpected Standalone package: ${name}`);
        }
      }
      for (const name of names) {
        const info = lstatSync(path.join(handoff, name), {throwIfNoEntry: false});
        if (!info) {
          throw new Error(`Missing Standalone package: ${name}`);
        }
        if (!info.isFile() || info.size === 0) {
          throw new Error(`Expected a nonempty regular Standalone package: ${name}`);
        }
      }
      for (const name of names) {
        await copyFile(path.join(handoff, name), path.join(dist, name), constants.COPYFILE_EXCL);
      }
    },
  });
}

// Start the second module graph only when Standalone has finished rendering
// its chunks. Its SystemJS conversion, validation and packaging overlap Hosted
// startup without scheduling both builds' peak-memory transforms together.
export function standaloneProgress({notify}) {
  return {
    name: 'naidan-ci-start-hosted',
    generateBundle: {
      order: 'pre',
      handler() {
        notify();
      },
    },
  };
}

export async function overlapBuilds({standalone, buildHosted, checkPackages}) {
  const ready = Promise.withResolvers();
  let built = false;
  standalone.on('message', message => {
    if (message === 'chunks-rendered') {
      ready.resolve();
    } else if (message === 'built') {
      built = true;
    }
  });
  const finished = once(standalone, 'exit').then(([code]) => {
    if (code !== 0 || !built) {
      throw new Error(`Standalone build failed (worker exit ${code})`);
    }
  });
  try {
    // A build without the progress hook can safely run sequentially.
    await Promise.race([ready.promise, finished]);
    const hosted = buildHosted(standalonePackageGate({
      async preparePackages() {
        await finished;
        await checkPackages();
      },
    }));
    await Promise.all([finished, hosted]);
  } finally {
    await standalone.terminate();
  }
}

async function bundle({mode, plugin}) {
  const {createBuilder} = await import('vite');
  const builder = await createBuilder({mode, logLevel: 'warn', plugins: [plugin]}, null);
  await builder.buildApp();
}

export async function runCiWebBuild({args, build, startStandalone}) {
  if (args.length === 1 && args[0] === 'hosted') {
    await build({
      mode: 'hosted',
      plugin: hostedHandoff({handoff: '/handoff', dist: 'dist', timeoutMs: 30 * 60_000}),
    });
    return;
  }
  if (args.length !== 0) {
    throw new Error('Usage: node scripts/ci-web-build.mjs [hosted]');
  }
  await overlapBuilds({
    standalone: startStandalone(),
    buildHosted: plugin => build({mode: 'hosted', plugin}),
    // The regular copy plugin checks that every locale accompanies this file.
    checkPackages: () => access('dist/naidan-standalone.zip'),
  });
}

if (import.meta.main) {
  if (isMainThread) {
    await runCiWebBuild({
      args: process.argv.slice(2),
      build: bundle,
      // Isolate Vite module state and heaps without launching another command.
      startStandalone: () => new Worker(new URL(import.meta.url)),
    });
  } else {
    await bundle({
      mode: 'standalone',
      plugin: standaloneProgress({notify: () => parentPort.postMessage('chunks-rendered')}),
    });
    parentPort.postMessage('built');
  }
}
