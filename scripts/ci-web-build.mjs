import {access} from 'node:fs/promises';
import {once} from 'node:events';
import {isMainThread, parentPort, Worker} from 'node:worker_threads';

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
    const hosted = buildHosted({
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
          await finished;
          await checkPackages();
        },
      },
    });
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

if (import.meta.main) {
  if (!isMainThread) {
    await bundle({
      mode: 'standalone',
      plugin: standaloneProgress({notify: () => parentPort.postMessage('chunks-rendered')}),
    });
    parentPort.postMessage('built');
  } else {
    await overlapBuilds({
      // Isolate Vite module state and heaps without launching another command.
      standalone: new Worker(new URL(import.meta.url)),
      buildHosted: plugin => bundle({mode: 'hosted', plugin}),
      // The regular copy plugin checks that every locale accompanies this file.
      checkPackages: () => access('dist/naidan-standalone.zip'),
    });
  }
}
