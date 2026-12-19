import path from 'node:path';
import * as vitest from 'vitest/node';

// Keep only repository-relative paths. Absolute, virtual and URL identifiers
// outside the checkout must not leak into the diagnostic output.
function slowImports({ durations }) {
  return Object.entries(durations ?? {}).map(([id, item]) => {
    const file = path.relative(process.cwd(), id).split(path.sep).join('/');
    const local = /^(src|docs|build|node_modules|eslint-local-rules)\/[\w@./-]{1,220}$/.test(file);
    return [local ? file : '(other)', Math.round(item.selfTime), Math.round(item.totalTime)];
  });
}

/** @param {{ testModule: import('vitest/node').TestModule }} options */
function getWorkerTiming({ testModule }) {
  try {
    const file = vitest.experimental_getRunnerTask(testModule);
    // Use worker timestamps. Vitest batches reporter events, including hook events.
    const runStartMs = file.result?.startTime;
    const duration = file.result?.duration;
    const runEndMs = runStartMs !== undefined && duration !== undefined
      ? runStartMs + Math.round(duration)
      : undefined;
    let cases = 0;
    let timedCases = 0;
    let caseSum = 0;
    let concurrent = false;
    const slow = [];
    // Counts of suites/cases with beforeAll, afterAll, beforeEach, afterEach.
    // Vitest records hook states but does not report individual hook durations.
    const hookTargets = [0, 0, 0, 0];
    for (const suite of [testModule, ...testModule.children.allSuites()]) {
      const task = vitest.experimental_getRunnerTask(suite);
      if (task.concurrent) {
        concurrent = true;
      }
      if (task.result?.hooks?.beforeAll) {
        hookTargets[0]++;
      }
      if (task.result?.hooks?.afterAll) {
        hookTargets[1]++;
      }
    }
    for (const test of testModule.children.allTests()) {
      cases++;
      const task = vitest.experimental_getRunnerTask(test);
      if (task.concurrent) {
        concurrent = true;
      }
      if (task.result?.hooks?.beforeEach) {
        hookTargets[2]++;
      }
      if (task.result?.hooks?.afterEach) {
        hookTargets[3]++;
      }
      const elapsed = task.result?.duration;
      if (elapsed === undefined) {
        continue;
      }
      timedCases++;
      caseSum += elapsed;
      // One-based collection order, source line (0 if unavailable), duration in ms.
      if (elapsed >= 250) {
        slow.push([cases, test.location?.line ?? 0, Math.round(elapsed)]);
      }
    }
    slow.sort((a, b) => b[2] - a[2]);
    return {
      runStartMs,
      runEndMs,
      setupFetchMs: file.setupFetchDuration === undefined ? undefined : Math.round(file.setupFetchDuration),
      collectFetchMs: file.collectFetchDuration === undefined ? undefined : Math.round(file.collectFetchDuration),
      cases,
      timedCases,
      // Case times include per-test hooks and retries. Only subtract serial cases:
      // the remainder includes suite hooks, fixture teardown and runner overhead.
      caseSumMs: Math.round(caseSum),
      outsideCasesMs: !concurrent && duration !== undefined ? Math.round(duration - caseSum) : undefined,
      concurrent: concurrent || undefined,
      hookTargets: hookTargets.some(Boolean) ? hookTargets : undefined,
      slow: slow.length ? slow.slice(0, 3) : undefined,
    };
  } catch {
    // Keep the stable diagnostics if the experimental runner API changes.
    return {};
  }
}

export default class VitestTimingReporter {
  onTestRunStart(specifications) {
    console.log('[ci-timing]', JSON.stringify({
      kind: 'vitest-run', event: 'start', atMs: Date.now(), files: specifications.length,
    }));
  }

  onTestRunEnd(modules, errors, reason) {
    console.log('[ci-timing]', JSON.stringify({
      kind: 'vitest-run', event: 'end', atMs: Date.now(), files: modules.length, errors: errors.length, reason,
    }));
  }

  /** @param {import('vitest/node').TestModule} testModule */
  onTestModuleEnd(testModule) {
    try {
      const timing = testModule.diagnostic();
      // Transform waits are included in setup and collection.
      console.log('[ci-timing]', JSON.stringify({
        kind: 'vitest',
        relativeModuleId: testModule.relativeModuleId,
        state: testModule.state(),
        envMs: Math.round(timing.environmentSetupDuration),
        prepareMs: Math.round(timing.prepareDuration),
        setupMs: Math.round(timing.setupDuration),
        collectMs: Math.round(timing.collectDuration),
        runMs: Math.round(timing.duration),
        heapBytes: timing.heap,
        viteEnvironment: testModule.viteEnvironment?.name,
        imports: slowImports({ durations: timing.importDurations }),
        slot: timing.concurrencyId,
        worker: timing.workerId,
        ...getWorkerTiming({ testModule }),
      }));
    } catch {
      // Keep diagnostics best-effort and leave test outcomes to Vitest.
    }
  }
}
