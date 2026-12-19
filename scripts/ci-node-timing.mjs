import { basename } from 'node:path';
import { PerformanceObserver } from 'node:perf_hooks';
import { isMainThread } from 'node:worker_threads';

// NODE_OPTIONS also reaches npm and worker threads. Monitor only the tool's
// main isolate, without recording arbitrary command lines or paths.
const tool = basename(process.argv[1] ?? '').replace(/\.js$/, '');
if (isMainThread && ['tsc', 'vue-tsc', 'generate-string-catalogs.ts', 'vite', 'eslint'].includes(tool)) {
  const target = ['tsconfig.strings.json', 'pwa/tsconfig.json', 'standalone', 'hosted']
    .find(value => process.argv.includes(value));
  let gcEvents = 0, gcMs = 0, longestMs = 0;
  function record({ entries }) {
    for (const { duration } of entries) {
      gcEvents++;
      gcMs += duration;
      longestMs = Math.max(longestMs, duration);
    }
  }
  const observer = new PerformanceObserver(list => record({ entries: list.getEntries() }));
  observer.observe({ entryTypes: ['gc'] });
  process.once('exit', () => {
    record({ entries: observer.takeRecords() });
    const usage = process.resourceUsage();
    console.error('[ci-timing]', JSON.stringify({
      kind: 'node', tool, target, atMs: Date.now(), uptimeMs: Math.round(process.uptime() * 1000),
      peakRssKiB: usage.maxRSS, userUs: usage.userCPUTime, systemUs: usage.systemCPUTime,
      // Synchronous compilers can exit before any GC events are delivered.
      observedGc: gcEvents ? { count: gcEvents, ms: Math.round(gcMs), longestMs: Math.round(longestMs) } : undefined,
    }));
  });
}
