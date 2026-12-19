export default class VitestTimingReporter {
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
        slot: timing.concurrencyId,
        worker: timing.workerId,
      }));
    } catch {
      // Keep diagnostics best-effort and leave test outcomes to Vitest.
    }
  }
}
