import { describe, expect, it, vi } from 'vitest';
import { diagnosticSchema, logDiagnostic } from '@/features/llama-cpp-browser/debug-log';
import { createGenerationPerformance } from './generation-performance';

const profile = 'cpu-wasm32' as const;

describe('bounded generation performance summaries', () => {
  it('performs no clock reads or reporting when disabled', () => {
    const now = vi.fn(() => 100);
    const metrics = createGenerationPerformance({ enabled: false, now });
    metrics.enter({ next: 'native-sample' });
    metrics.sampled();
    metrics.rendered({ endOfGeneration: false });
    metrics.delivered();
    expect(metrics.prefillBatches).toBeUndefined();
    expect(metrics.finish({ outcome: 'completed', profile })).toBeUndefined();
    expect(now).not.toHaveBeenCalled();
  });

  it('measures exclusive stages including repeats and cleanup without keeping a token history', () => {
    let at = 10;
    const metrics = createGenerationPerformance({ enabled: true, now: () => at });
    at = 15;
    metrics.enter({ next: 'tokenize' });
    metrics.counters.tokenizeCalls++;
    at = 19;
    metrics.enter({ next: 'native-sample' });
    at = 21;
    metrics.sampled();
    metrics.enter({ next: 'stream-emit' });
    at = 25;
    metrics.delivered();
    metrics.enter({ next: 'native-sample' });
    at = 28;
    metrics.sampled();
    metrics.enter({ next: 'cleanup' });
    at = 30;
    const report = diagnosticSchema.parse(metrics.finish({ outcome: 'completed', profile }));
    expect(report.elapsedMs).toBe(20);
    expect(report.performance).toEqual({
      sampleWindows: [],
      earlyGenerationTiming: {
        version: 1,
        limit: 16,
        stageIntervals: [
          { stage: 'native-sample', ordinal: 1, sampleCountAtStart: 0, startMs: 9, elapsedMs: 2, closedBy: 'stage-transition' },
          { stage: 'native-sample', ordinal: 2, sampleCountAtStart: 1, startMs: 15, elapsedMs: 3, closedBy: 'stage-transition' },
        ],
        samples: [{ ordinal: 1, atMs: 11 }, { ordinal: 2, atMs: 18 }],
        intervalsTruncated: false,
        samplesTruncated: false,
        clockAnomalies: 0,
      },
      nonEogTokens: 0,
      version: 1,
      outcome: 'completed',
      input: 'unknown',
      sampledTokens: 2,
      decodedTokens: 0,
      prefillDecodedTokens: 0,
      prefillDecodeCalls: 0,
      maximumPrefillBatchTokens: 0,
      tokenizeCalls: 1,
      checkpointTokenizeCalls: 0,
      terminalDecodeDeferred: false,
      firstSampleMs: 11,
      firstDeliveryMs: 15,
      postFirstSample: { unit: 't/s', sampledTokens: 1, elapsedMs: 7, tokensPerSecond: 1000 / 7 },
      stages: [
        { stage: 'session', visits: 1, elapsedMs: 5 }, { stage: 'tokenize', visits: 1, elapsedMs: 4 },
        { stage: 'native-sample', visits: 2, elapsedMs: 5 }, { stage: 'stream-emit', visits: 1, elapsedMs: 4 },
        { stage: 'cleanup', visits: 1, elapsedMs: 2 },
      ],
    });
    expect(report.performance!.stages.reduce((sum, entry) => sum + entry.elapsedMs, 0)).toBe(report.elapsedMs);
    metrics.counters.decodedTokens = 99;
    metrics.enter({ next: 'native-sample' });
    expect(report.performance!.decodedTokens).toBe(0);
    expect(metrics.finish({ outcome: 'failed', profile })).toBeUndefined();
  });

  it.each(['aborted', 'failed'] as const)('reports %s without inventing a first token time', outcome => {
    const metrics = createGenerationPerformance({ enabled: true, now: () => 0 });
    const report = diagnosticSchema.parse(metrics.finish({ outcome, profile }));
    expect(report.performance!.outcome).toBe(outcome);
    expect(report.performance!.firstSampleMs).toBeUndefined();
    expect(report.performance!.firstDeliveryMs).toBeUndefined();
    expect(report.performance!.stages).toHaveLength(1);
  });

  it('keeps one aggregate per stage even after a long generation', () => {
    const metrics = createGenerationPerformance({ enabled: true, now: () => 0 });
    for (let i = 0; i < 10000; i++) {
      metrics.enter({ next: 'native-sample' });
      metrics.sampled();
      metrics.enter({ next: 'generation-decode' });
      metrics.counters.decodedTokens++;
    }
    const report = diagnosticSchema.parse(metrics.finish({ outcome: 'completed', profile }));
    expect(report.performance!.stages).toHaveLength(3);
    expect(report.performance!.sampledTokens).toBe(10000);
    expect(report.performance!.earlyGenerationTiming!.stageIntervals).toHaveLength(32);
    expect(report.performance!.earlyGenerationTiming!.samples).toHaveLength(16);
    expect(JSON.stringify(report).length).toBeLessThan(10000);
  });

  it('snapshots numeric settings without retaining a mutable sampling object', () => {
    const metrics = createGenerationPerformance({ enabled: true, now: () => 0 });
    const sampling = { temperature: 0.7, topP: 0.95, presencePenalty: -1, frequencyPenalty: 2, seed: 4294967295 };
    metrics.counters.sampling = sampling;
    metrics.counters.contextTokens = 4096;
    metrics.counters.maximumTokens = 128;
    const report = metrics.finish({ outcome: 'completed', profile })!;
    sampling.seed = 0;
    expect(report.performance!.sampling!.seed).toBe(4294967295);
    expect(diagnosticSchema.safeParse(report).success).toBe(true);
    expect(diagnosticSchema.safeParse({ ...report, performance: { ...report.performance!, sampling: { ...sampling, prompt: 'private' } } }).success).toBe(false);
    expect(diagnosticSchema.safeParse({ ...report, performance: { ...report.performance!, sampling: { ...sampling, seed: -1 } } }).success).toBe(false);
  });

  it('snapshots the cache decision independently of later requests and rejects private or invalid cache metadata', () => {
    const metrics = createGenerationPerformance({ enabled: true, now: () => 0 });
    const cacheReuse = {
      tokens: 80,
      cachedTokens: 60,
      commonPrefixTokens: 24,
      reusedTokens: 20,
      evaluatedTokens: 60,
      cacheComparison: 'token-mismatch' as const,
      reason: 'checkpoint-match' as const,
      nativeMemoryKind: 'hybrid' as const,
      nativePositionMin: 0,
      nativePositionMax: 59,
      nativeRollbackTokens: 0,
      cacheRemoval: 'full-only' as const,
      checkpointTokens: 20,
      checkpointBytes: 4096,
    };
    metrics.counters.cacheReuse = cacheReuse;
    const report = metrics.finish({ outcome: 'completed', profile })!;
    expect(diagnosticSchema.parse(report).performance!.cacheReuse).toEqual(cacheReuse);
    cacheReuse.cachedTokens = 999;
    expect(report.performance!.cacheReuse!.cachedTokens).toBe(60);
    for (const extra of [
      { tokenIds: [1, 2] }, { prompt: 'private text' }, { checkpointBytes: -1 },
      { commonPrefixTokens: -1 }, { nativePositionMin: -2 }, { reason: 'private reason' }, { cacheRemoval: 'private state' },
    ]) {
      expect(diagnosticSchema.safeParse({ ...report, performance: { ...report.performance!, cacheReuse: { ...report.performance!.cacheReuse!, ...extra } } }).success).toBe(false);
    }
    // Older v1 summaries remain accepted without the additive cache field.
    const { cacheReuse: _cacheReuse, ...older } = report.performance!;
    expect(diagnosticSchema.safeParse({ ...report, performance: older }).success).toBe(true);
    const withoutMemory = { ...report.performance!.cacheReuse!, nativeMemoryKind: 'none', nativePositionMin: undefined, nativePositionMax: undefined };
    expect(diagnosticSchema.safeParse({ ...report, performance: { ...older, cacheReuse: withoutMemory } }).success).toBe(true);
  });

  it('validates and publishes the summary without accepting nested content', () => {
    const metrics = createGenerationPerformance({ enabled: true, now: () => 0 });
    const report = metrics.finish({ outcome: 'completed', profile })!;
    using log = vi.spyOn(console, 'log').mockImplementation(() => {});
    logDiagnostic({ diagnostic: report });
    expect(log).toHaveBeenCalledOnce();
    const untrusted = { ...report, performance: { ...report.performance!, prompt: 'private prompt', tokenIds: [123] } };
    expect(diagnosticSchema.safeParse(untrusted).success).toBe(false);
    logDiagnostic({ diagnostic: untrusted });
    expect(log).toHaveBeenCalledOnce();
    expect(JSON.stringify(log.mock.calls)).not.toContain('private');
    expect(diagnosticSchema.safeParse({
      ...report,
      performance: {
        ...report.performance!,
        stages: [{ stage: 'tokenize', visits: 1, elapsedMs: 2, tokenIds: [123] }],
      },
    }).success).toBe(false);
  });
});

describe('text prefill batches', () => {
  it.each([128, 197])('keeps the first and last native decode calls in order when observing %i batches', batchCount => {
    let at = 30;
    const metrics = createGenerationPerformance({ enabled: true, now: () => at });
    const batches = metrics.prefillBatches!;
    batches.observe();
    for (let index = 0; index < batchCount; index++) {
      at += 2; // Batch preparation happens outside the timed native call.
      const startAt = batches.startBatch();
      at += 3;
      batches.completeBatch({
        startAt,
        tokenOffset: index * 128,
        tokenCount: 128,
        checkpointSplit: false,
        final: index === batchCount - 1,
        logits: index === batchCount - 1 ? 'requested' : 'skipped',
        status: 0,
      });
    }
    const report = diagnosticSchema.parse(metrics.finish({ outcome: 'completed', profile }));
    const performance = report.performance!;
    const trace = performance.prefillBatches!;
    expect(trace.omittedBatches).toBe(batchCount - 128);
    const firstOffsets = Array.from({ length: 64 }, (_, index) => index * 128);
    const lastOffsets = Array.from({ length: 64 }, (_, index) => (batchCount - 64 + index) * 128);
    expect(trace.records.map(batch => batch.tokenOffset)).toEqual([...firstOffsets, ...lastOffsets]);
    expect(trace.records.every(batch => batch.elapsedMs === 3)).toBe(true);
    expect(trace.records[0]).toMatchObject({ startMs: 2, final: false, logits: 'skipped', status: 0 });
    expect(trace.records.at(-1)).toMatchObject({ startMs: batchCount * 5 - 3, final: true, logits: 'requested', status: 0 });

    for (const records of [[...trace.records, trace.records[0]], [{ ...trace.records[0], tokens: [123] }]]) {
      expect(diagnosticSchema.safeParse({ ...report, performance: { ...performance, prefillBatches: { ...trace, records } } }).success).toBe(false);
    }
    const { prefillBatches: _prefillBatches, ...older } = performance;
    expect(diagnosticSchema.safeParse({ ...report, performance: older }).success).toBe(true);
  });
});

describe('streaming work counters', () => {
  it('snapshots the bounded counters and rejects extra content-bearing fields', () => {
    const metrics = createGenerationPerformance({ enabled: true, now: () => 0 });
    const streaming = {
      mode: 'coalesced' as const,
      partialParseCalls: 3,
      finalParseCalls: 1,
      parsedCodeUnits: 30,
      skippedPartialParses: 14,
      deliveredEvents: 2,
    };
    metrics.counters.streaming = streaming;
    const report = diagnosticSchema.parse(metrics.finish({ outcome: 'completed', profile }));
    streaming.partialParseCalls = 999;
    expect(report.performance!.streaming!.partialParseCalls).toBe(3);
    expect(diagnosticSchema.safeParse({
      ...report,
      performance: {
        ...report.performance!,
        streaming: { ...streaming, output: 'private' },
      },
    }).success).toBe(false);
    expect(diagnosticSchema.safeParse({
      ...report,
      performance: {
        ...report.performance!,
        streaming: { ...streaming, parsedCodeUnits: -1 },
      },
    }).success).toBe(false);
    // Additive version-1 compatibility: 012 summaries have no streaming field.
    expect(diagnosticSchema.safeParse({ ...report, performance: { ...report.performance!, streaming: undefined } }).success).toBe(true);
  });
});

describe('token rendering work counters', () => {
  it('snapshots bounded counters without accepting cached bytes or token identifiers', () => {
    const metrics = createGenerationPerformance({ enabled: true, now: () => 0 });
    const tokenRendering = {
      cacheHits: 32,
      cacheMisses: 1,
      eogCalls: 1,
      pieceCalls: 1,
      evictions: 0,
      oversizedPieces: 0,
      peakEntries: 1,
      peakCachedBytes: 1,
    };
    metrics.counters.tokenRendering = tokenRendering;
    const report = diagnosticSchema.parse(metrics.finish({ outcome: 'completed', profile }));
    tokenRendering.cacheHits = 100;
    expect(report.performance!.tokenRendering!.cacheHits).toBe(32);
    for (const extra of [{ token: 123 }, { bytes: [65] }, { peakEntries: 1025 }, { peakCachedBytes: 262145 }, { cacheHits: -1 },
      { allocationFallbacks: -1 }, { allocationFallbacks: 0.5 }, { allocationFallbacks: 2 }]) {
      expect(diagnosticSchema.safeParse({ ...report, performance: { ...report.performance!, tokenRendering: { ...tokenRendering, ...extra } } }).success).toBe(false);
    }
    for (const allocationFallbacks of [undefined, 0, 1]) {
      expect(diagnosticSchema.safeParse({ ...report, performance: { ...report.performance!, tokenRendering: { ...tokenRendering, allocationFallbacks } } }).success).toBe(true);
    }
    expect(diagnosticSchema.safeParse({ ...report, performance: { ...report.performance!, tokenRendering: undefined } }).success).toBe(true);
  });
});

describe('prefill output work counters', () => {
  it('snapshots requested outputs without accepting logits or token identities', () => {
    const metrics = createGenerationPerformance({ enabled: true, now: () => 0 });
    const prefillOutputs = { requestedLogits: 1, skippedLogits: 7, allocationFallbacks: 0 };
    metrics.counters.prefillOutputs = prefillOutputs;
    const report = diagnosticSchema.parse(metrics.finish({ outcome: 'completed', profile }));
    prefillOutputs.skippedLogits = 999;
    expect(report.performance!.prefillOutputs!.skippedLogits).toBe(7);
    for (const extra of [{ logits: [1] }, { tokens: [123] }, { skippedLogits: -1 }, { requestedLogits: 1.5 }, { allocationFallbacks: 2 }]) {
      expect(diagnosticSchema.safeParse({ ...report, performance: { ...report.performance!, prefillOutputs: { ...prefillOutputs, ...extra } } }).success).toBe(false);
    }
    expect(diagnosticSchema.safeParse({ ...report, performance: { ...report.performance!, prefillOutputs: undefined } }).success).toBe(true);
  });
});

describe('generation task yield counters', () => {
  it('snapshots additive scheduling counts without accepting content or token histories', () => {
    const metrics = createGenerationPerformance({ enabled: true, now: () => 0 });
    const generationYield = {
      mode: 'coalesced' as const,
      checks: 32,
      requestedYields: 8,
      completedYields: 8,
      coalescedYields: 24,
      maximumDecodesBetweenYields: 4,
    };
    metrics.counters.generationYield = generationYield;
    const report = diagnosticSchema.parse(metrics.finish({ outcome: 'completed', profile }));
    generationYield.completedYields = 99;
    expect(report.performance!.generationYield!.completedYields).toBe(8);
    for (const extra of [{ content: 'private' }, { tokens: [1] }, { checks: -1 },
      { completedYields: 0.5 }, { mode: 'unknown' }, { maximumDecodesBetweenYields: 5 }]) {
      expect(diagnosticSchema.safeParse({
        ...report,
        performance: {
          ...report.performance!,
          generationYield: { ...generationYield, ...extra },
        },
      }).success).toBe(false);
    }
    expect(diagnosticSchema.safeParse({ ...report, performance: { ...report.performance!, generationYield: undefined } }).success).toBe(true);
  });
});

describe('initial memory reset counters', () => {
  it('snapshots the one-use counters and rejects private or invalid fields', () => {
    const metrics = createGenerationPerformance({ enabled: true, now: () => 0 });
    const memoryReset = { requestedClears: 0, skippedInitialClears: 1 };
    metrics.counters.memoryReset = memoryReset;
    const report = diagnosticSchema.parse(metrics.finish({ outcome: 'completed', profile }));
    memoryReset.skippedInitialClears = 0;
    expect(report.performance!.memoryReset).toEqual({ requestedClears: 0, skippedInitialClears: 1 });
    for (const extra of [{ skippedInitialClears: 2 }, { requestedClears: -1 }, { requestedClears: 0.5 }, { pointer: '123' }, { tokens: [1] }]) {
      expect(diagnosticSchema.safeParse({ ...report, performance: { ...report.performance!, memoryReset: { ...memoryReset, ...extra } } }).success).toBe(false);
    }
    expect(diagnosticSchema.safeParse({ ...report, performance: { ...report.performance!, memoryReset: undefined } }).success).toBe(true);
  });
});

describe('paired delivery and decode accounting', () => {
  it('keeps joint time exclusive and child waits explicitly overlapping', () => {
    let now = 0;
    const metrics = createGenerationPerformance({ enabled: true, now: () => now });
    const pair = {
      mode: 'overlap' as const,
      pairedSteps: 1,
      settledPairs: 1,
      serialSteps: 0,
      deliveryWaitMs: 20,
      decodeWaitMs: 30,
      jointWaitMs: 30,
    };
    metrics.counters.deliveryDecode = pair;
    metrics.enter({ next: 'generation-overlap' });
    now = 30;
    metrics.enter({ next: 'cleanup' });
    now = 35;
    const report = diagnosticSchema.parse(metrics.finish({ outcome: 'completed', profile }));
    expect(report.performance!.stages.reduce((sum, item) => sum + item.elapsedMs, 0)).toBe(35);
    expect(report.performance!.deliveryDecode).toEqual(pair);
    pair.pairedSteps = 99;
    expect(report.performance!.deliveryDecode!.pairedSteps).toBe(1);
    for (const extra of [{ text: 'private' }, { token: 17 }, { pairedSteps: -1 }, { decodeWaitMs: Infinity }]) {
      expect(diagnosticSchema.safeParse({ ...report, performance: { ...report.performance!, deliveryDecode: { ...pair, ...extra } } }).success).toBe(false);
    }
    expect(diagnosticSchema.safeParse({ ...report, performance: { ...report.performance!, deliveryDecode: undefined } }).success).toBe(true);
  });
});

describe('session preparation measurements', () => {
  it.each(['absent', 'deferred', 'retained', 'loaded', 'reused'] as const)('snapshots the %s preparation outcome without private data', projector => {
    const measurements = createGenerationPerformance({ enabled: true, now: () => 0 });
    const preparation = { projector, releasedTextContext: false };
    measurements.counters.sessionPreparation = preparation;
    const report = measurements.finish({ outcome: 'completed', profile })!;
    preparation.releasedTextContext = true;
    expect(diagnosticSchema.parse(report).performance!.sessionPreparation).toEqual({ projector, releasedTextContext: false });
    expect(diagnosticSchema.safeParse({ ...report, performance: { ...report.performance!, sessionPreparation: { ...preparation, model: 'private' } } }).success).toBe(false);
  });
});

describe('post-first-sample throughput', () => {
  it('requires 100 total samples and three seconds, then reports each three-second sample window', () => {
    let at = 0;
    const metrics = createGenerationPerformance({ enabled: true, now: () => at });
    at = 1000;
    expect(metrics.sampled()).toBeUndefined();
    at = 3999;
    for (let i = 1; i < 100; i++) {
      expect(metrics.sampled()).toBeUndefined();
    }
    at = 4000;
    expect(diagnosticSchema.parse(metrics.sampled()).generationThroughput).toEqual({
      sampledTokens: 101,
      firstSampleMs: 1000,
      postFirstSample: { unit: 't/s', sampledTokens: 100, elapsedMs: 3000, tokensPerSecond: 100000 / 3000 },
      interval: { unit: 't/s', sampledTokens: 100, elapsedMs: 3000, tokensPerSecond: 100000 / 3000 },
    });
    at = 6999;
    expect(metrics.sampled()).toBeUndefined();
    at = 7000;
    expect(diagnosticSchema.parse(metrics.sampled()).generationThroughput).toEqual({
      sampledTokens: 103,
      firstSampleMs: 1000,
      postFirstSample: { unit: 't/s', sampledTokens: 102, elapsedMs: 6000, tokensPerSecond: 17 },
      interval: { unit: 't/s', sampledTokens: 2, elapsedMs: 3000, tokensPerSecond: 2000 / 3000 },
    });
    at = 9000;
    expect(metrics.finish({ outcome: 'completed', profile })!.performance!.postFirstSample)
      .toEqual({ unit: 't/s', sampledTokens: 102, elapsedMs: 6000, tokensPerSecond: 17 });
    expect(metrics.sampled()).toBeUndefined();
  });

  it('starts reporting on sample 100 when the time threshold is already met', () => {
    let at = 0;
    const metrics = createGenerationPerformance({ enabled: true, now: () => at });
    expect(metrics.sampled()).toBeUndefined();
    at = 4000;
    for (let i = 1; i < 99; i++) {
      expect(metrics.sampled()).toBeUndefined();
    }
    expect(diagnosticSchema.parse(metrics.sampled()).generationThroughput).toEqual({
      sampledTokens: 100,
      firstSampleMs: 0,
      postFirstSample: { unit: 't/s', sampledTokens: 99, elapsedMs: 4000, tokensPerSecond: 24.75 },
      interval: { unit: 't/s', sampledTokens: 99, elapsedMs: 4000, tokensPerSecond: 24.75 },
    });
  });

  it.each(['completed', 'aborted', 'failed'] as const)('keeps %s throughput separate from TTFT, delivery and cleanup', outcome => {
    let at = 0;
    const metrics = createGenerationPerformance({ enabled: true, now: () => at });
    at = 1000;
    metrics.sampled();
    at = 1040;
    metrics.sampled();
    at = 1100;
    metrics.sampled();
    at = 2000;
    metrics.delivered();
    metrics.enter({ next: 'cleanup' });
    at = 3000;
    const report = diagnosticSchema.parse(metrics.finish({ outcome, profile }));
    expect(report.elapsedMs).toBe(3000);
    expect(report.performance).toMatchObject({
      outcome,
      sampledTokens: 3,
      firstSampleMs: 1000,
      firstDeliveryMs: 2000,
      postFirstSample: { unit: 't/s', sampledTokens: 2, elapsedMs: 100, tokensPerSecond: 20 },
    });
  });

  it.each([0, 1, 2])('omits an undefined rate for %s samples with no measurable interval', count => {
    const metrics = createGenerationPerformance({ enabled: true, now: () => 0 });
    for (let i = 0; i < count; i++) {
      metrics.sampled();
    }
    const report = diagnosticSchema.parse(metrics.finish({ outcome: 'completed', profile }));
    expect(report.performance!.postFirstSample).toEqual({ unit: 't/s', sampledTokens: Math.max(0, count - 1), elapsedMs: 0 });
    expect(report.performance!.firstSampleMs).toBe(count ? 0 : undefined);
  });

  it('keeps interleaved requests and finished reports independent', () => {
    let at = 0;
    const first = createGenerationPerformance({ enabled: true, now: () => at });
    at = 100;
    first.sampled();
    const second = createGenerationPerformance({ enabled: true, now: () => at });
    at = 200;
    second.sampled();
    at = 300;
    first.sampled();
    const report = first.finish({ outcome: 'completed', profile })!;
    at = 400;
    second.sampled();
    first.sampled();
    at = 500;
    second.sampled();
    expect(report.performance!.postFirstSample).toEqual({ unit: 't/s', sampledTokens: 1, elapsedMs: 200, tokensPerSecond: 5 });
    expect(report.performance!.sampledTokens).toBe(2);
    expect(first.finish({ outcome: 'failed', profile })).toBeUndefined();
    expect(second.finish({ outcome: 'aborted', profile })!.performance!.postFirstSample).toEqual({ unit: 't/s', sampledTokens: 2, elapsedMs: 300, tokensPerSecond: 2000 / 300 });
  });

  it('accepts older summaries but rejects invalid rates and content-bearing fields', () => {
    const metrics = createGenerationPerformance({ enabled: true, now: () => 0 });
    const report = metrics.finish({ outcome: 'completed', profile })!;
    expect(diagnosticSchema.safeParse({ ...report, performance: { ...report.performance!, postFirstSample: undefined } }).success).toBe(true);
    for (const extra of [{ tokensPerSecond: Infinity }, { tokensPerSecond: NaN }, { tokensPerSecond: -1 },
      { elapsedMs: -1 }, { sampledTokens: 0.5 }, { text: 'private' }, { tokenIds: [123] }]) {
      expect(diagnosticSchema.safeParse({
        ...report,
        performance: {
          ...report.performance!,
          postFirstSample: { ...report.performance!.postFirstSample!, ...extra },
        },
      }).success).toBe(false);
    }
  });
});

describe('nonterminal token interval measurement', () => {
  it('does not count EOG as a displayed token or include its final wait', () => {
    let at = 100;
    const metrics = createGenerationPerformance({ enabled: true, now: () => at });
    at = 110;
    metrics.sampled();
    metrics.rendered({ endOfGeneration: false });
    at = 140;
    metrics.sampled();
    metrics.rendered({ endOfGeneration: false });
    at = 160;
    metrics.sampled();
    metrics.rendered({ endOfGeneration: true });
    const report = diagnosticSchema.parse(metrics.finish({ outcome: 'completed', profile }));
    expect(report.performance).toMatchObject({ sampledTokens: 3, nonEogTokens: 2, firstNonEogSampleMs: 10, lastNonEogSampleMs: 40 });
  });
});

it('uses already acquired sample timestamps for bounded windows without extra clock reads', () => {
  let time = 0;
  const now = vi.fn(() => time);
  const metrics = createGenerationPerformance({ enabled: true, now });
  for (let i = 0; i < 35; i++) {
    time++;
    metrics.sampled();
    metrics.rendered({ endOfGeneration: false });
  }
  expect(now).toHaveBeenCalledTimes(36);
  const result = metrics.finish({ outcome: 'completed', profile: 'cpu-wasm32' });
  expect(result?.performance?.sampleWindows).toEqual([
    { firstSample: 1, lastSample: 16, firstMs: 1, lastMs: 16 },
    { firstSample: 17, lastSample: 32, firstMs: 17, lastMs: 32 },
    { firstSample: 33, lastSample: 35, firstMs: 33, lastMs: 35 },
  ]);
  expect(diagnosticSchema.safeParse(result).success).toBe(true);
});

it('keeps inclusive debug throughput and nonterminal investigation intervals distinct in one summary', () => {
  let at = 0;
  const metrics = createGenerationPerformance({ enabled: true, now: () => at });
  at = 100;
  metrics.sampled();
  metrics.rendered({ endOfGeneration: false });
  at = 150;
  metrics.sampled();
  metrics.rendered({ endOfGeneration: false });
  at = 210;
  metrics.sampled();
  metrics.rendered({ endOfGeneration: true });
  at = 250;
  const report = diagnosticSchema.parse(metrics.finish({ outcome: 'completed', profile }));
  expect(report.performance).toMatchObject({
    sampledTokens: 3,
    postFirstSample: { sampledTokens: 2, elapsedMs: 110, tokensPerSecond: 2000 / 110 },
    nonEogTokens: 2,
    firstNonEogSampleMs: 100,
    lastNonEogSampleMs: 150,
    sampleWindows: [{ firstSample: 1, lastSample: 2, firstMs: 100, lastMs: 150 }],
  });
});

describe('passive native graph counter summaries', () => {
  it('snapshots both boundaries and validates additive metadata without content', () => {
    const metrics = createGenerationPerformance({ enabled: true, now: () => 0 });
    const nativeGraphCounters = {
      method: 'llama-perf-context' as const,
      errors: 0,
      before: { n_reused: 2, n_reallocs_same: 1, n_reallocs_diff: 3 },
      after: { n_reused: 65, n_reallocs_same: 1, n_reallocs_diff: 4 },
    };
    metrics.counters.nativeGraphCounters = nativeGraphCounters;
    const report = metrics.finish({ outcome: 'completed', profile })!;
    nativeGraphCounters.before.n_reused = 999;
    nativeGraphCounters.after.n_reallocs_diff = 999;
    expect(report.performance!.nativeGraphCounters!.before!.n_reused).toBe(2);
    expect(report.performance!.nativeGraphCounters!.after!.n_reallocs_diff).toBe(4);
    expect(diagnosticSchema.safeParse(report).success).toBe(true);
    for (const extra of [{ errors: -1 }, { tokens: [123] }, { method: 'reset-and-read' }]) {
      expect(diagnosticSchema.safeParse({
        ...report,
        performance: { ...report.performance!, nativeGraphCounters: { ...nativeGraphCounters, ...extra } },
      }).success).toBe(false);
    }
    expect(diagnosticSchema.safeParse({
      ...report,
      performance: { ...report.performance!, nativeGraphCounters: undefined },
    }).success).toBe(true);
    expect(diagnosticSchema.safeParse({
      ...report,
      performance: { ...report.performance!, nativeGraphCounters: { method: 'llama-perf-context', errors: 1 } },
    }).success).toBe(true);
  });
});

describe('early generation wall timing', () => {
  it('separates the first long interval from the following six and reuses every existing clock', () => {
    let at = 0;
    const now = vi.fn(() => at);
    const metrics = createGenerationPerformance({ enabled: true, now });
    const decodeMs = [1512, 150, 140, 160, 170, 160, 190];
    for (let index = 0; index < 8; index++) {
      metrics.enter({ next: 'native-sample' });
      at += 2;
      metrics.sampled();
      metrics.enter({ next: 'token-render' });
      metrics.rendered({ endOfGeneration: false });
      if (index < decodeMs.length) {
        metrics.enter({ next: index % 2 ? 'generation-decode' : 'generation-overlap' });
        at += decodeMs[index]!;
        metrics.counters.decodedTokens++;
        metrics.enter({ next: 'event-loop-yield' });
      }
    }
    expect(now).toHaveBeenCalledTimes(1 + 8 * 3 + 7 * 2);
    const report = diagnosticSchema.parse(metrics.finish({ outcome: 'completed', profile }));
    expect(now).toHaveBeenCalledTimes(2 + 8 * 3 + 7 * 2);
    const timing = report.performance!.earlyGenerationTiming!;
    const sampling = timing.stageIntervals.filter(interval => interval.stage === 'native-sample');
    const decoding = timing.stageIntervals.filter(interval => interval.stage !== 'native-sample');
    expect(sampling.map(interval => interval.elapsedMs)).toEqual(Array(8).fill(2));
    expect(decoding.map(interval => interval.elapsedMs)).toEqual(decodeMs);
    expect(decoding.map(interval => interval.ordinal)).toEqual([1, 2, 3, 4, 5, 6, 7]);
    expect(decoding.map(interval => interval.sampleCountAtStart)).toEqual([1, 2, 3, 4, 5, 6, 7]);
    expect(decoding[0]).toMatchObject({ stage: 'generation-overlap', ordinal: 1, startMs: 2, elapsedMs: 1512 });
    expect(decoding[1]).toMatchObject({ stage: 'generation-decode', ordinal: 2, elapsedMs: 150 });
    expect(decoding.slice(1).reduce((sum, interval) => sum + interval.elapsedMs, 0)).toBe(970);
    expect(timing.samples.map(sample => sample.ordinal)).toEqual([1, 2, 3, 4, 5, 6, 7, 8]);
    expect(timing.samples.slice(1).map((sample, index) => sample.atMs - timing.samples[index]!.atMs)).toEqual(decodeMs.map(duration => duration + 2));
    expect(timing).toMatchObject({ intervalsTruncated: false, samplesTruncated: false, clockAnomalies: 0 });
    expect(report.performance!.stages.reduce((sum, interval) => sum + interval.elapsedMs, 0)).toBe(at);
    expect(report.performance!.postFirstSample!.elapsedMs).toBe(at - 2);
  });

  it.each([16, 17, 1000])('bounds both interval series and sample times at %s samples', count => {
    const metrics = createGenerationPerformance({ enabled: true, now: () => 0 });
    for (let index = 0; index < count; index++) {
      metrics.enter({ next: 'native-sample' });
      metrics.sampled();
      metrics.enter({ next: index % 2 ? 'generation-decode' : 'generation-overlap' });
    }
    const timing = diagnosticSchema.parse(metrics.finish({ outcome: 'completed', profile })).performance!.earlyGenerationTiming!;
    expect(timing.stageIntervals).toHaveLength(32);
    expect(timing.samples).toHaveLength(16);
    expect(timing.stageIntervals.filter(interval => interval.stage === 'native-sample').map(interval => interval.ordinal)).toEqual(Array.from({ length: 16 }, (_, index) => index + 1));
    expect(timing.stageIntervals.filter(interval => interval.stage !== 'native-sample').map(interval => interval.ordinal)).toEqual(Array.from({ length: 16 }, (_, index) => index + 1));
    expect(timing.intervalsTruncated).toBe(count > 16);
    expect(timing.samplesTruncated).toBe(count > 16);
  });

  it.each(['aborted', 'failed'] as const)('closes an active %s request without claiming a completed decode', outcome => {
    let at = 0;
    const metrics = createGenerationPerformance({ enabled: true, now: () => at });
    at = 10;
    metrics.enter({ next: 'generation-overlap' });
    at = 40;
    const report = diagnosticSchema.parse(metrics.finish({ outcome, profile }));
    expect(report.performance!.decodedTokens).toBe(0);
    expect(report.performance!.earlyGenerationTiming!.stageIntervals).toEqual([
      { stage: 'generation-overlap', ordinal: 1, sampleCountAtStart: 0, startMs: 10, elapsedMs: 30, closedBy: 'request-finish' },
    ]);
    expect(report.performance!.outcome).toBe(outcome);
  });

  it.each(['aborted', 'failed'] as const)('retains the stage-transition boundary when %s cleanup closes an unfinished decode', outcome => {
    let at = 0;
    const metrics = createGenerationPerformance({ enabled: true, now: () => at });
    metrics.enter({ next: 'generation-decode' });
    at = 20;
    metrics.enter({ next: 'cleanup' });
    at = 25;
    const report = diagnosticSchema.parse(metrics.finish({ outcome, profile }));
    expect(report.performance!.decodedTokens).toBe(0);
    expect(report.performance!.earlyGenerationTiming!.stageIntervals).toEqual([
      { stage: 'generation-decode', ordinal: 1, sampleCountAtStart: 0, startMs: 0, elapsedMs: 20, closedBy: 'stage-transition' },
    ]);
  });

  it('reports exceptional, non-finite and backward clocks without interrupting measurement', () => {
    const now = vi.fn<() => number>()
      .mockReturnValueOnce(100)
      .mockReturnValueOnce(110)
      .mockImplementationOnce(() => {
        throw new Error('clock failure');
      })
      .mockReturnValueOnce(NaN)
      .mockReturnValueOnce(90)
      .mockReturnValueOnce(130);
    const metrics = createGenerationPerformance({ enabled: true, now });
    metrics.enter({ next: 'native-sample' });
    metrics.sampled();
    metrics.enter({ next: 'generation-decode' });
    metrics.delivered();
    const report = diagnosticSchema.parse(metrics.finish({ outcome: 'failed', profile }));
    expect(now).toHaveBeenCalledTimes(6);
    expect(report.elapsedMs).toBe(30);
    expect(report.performance!.stages.reduce((sum, interval) => sum + interval.elapsedMs, 0)).toBe(30);
    expect(report.performance!.earlyGenerationTiming).toMatchObject({
      clockAnomalies: 3,
      samples: [{ ordinal: 1, atMs: 10 }],
      stageIntervals: [{ stage: 'native-sample', elapsedMs: 0 }, { stage: 'generation-decode', elapsedMs: 20 }],
    });
  });

  it.each([NaN, Infinity, -Infinity, -1])('marks invalid initial clock %s and keeps later fields finite', initial => {
    const now = vi.fn().mockReturnValueOnce(initial).mockReturnValue(5);
    const metrics = createGenerationPerformance({ enabled: true, now });
    metrics.enter({ next: 'native-sample' });
    metrics.sampled();
    const report = diagnosticSchema.parse(metrics.finish({ outcome: 'completed', profile }));
    expect(report.performance!.earlyGenerationTiming!.clockAnomalies).toBe(1);
    expect(report.performance!.earlyGenerationTiming!.samples).toEqual([{ ordinal: 1, atMs: 5 }]);
  });

  it('keeps request snapshots independent and accepts old summaries without the optional trace', () => {
    let at = 0;
    const first = createGenerationPerformance({ enabled: true, now: () => at });
    const second = createGenerationPerformance({ enabled: true, now: () => at });
    first.enter({ next: 'native-sample' });
    at = 1;
    first.sampled();
    const firstReport = first.finish({ outcome: 'completed', profile })!;
    second.enter({ next: 'native-sample' });
    at = 3;
    second.sampled();
    const secondReport = second.finish({ outcome: 'completed', profile })!;
    const firstTiming = firstReport.performance!.earlyGenerationTiming!;
    const secondTiming = secondReport.performance!.earlyGenerationTiming!;
    expect(firstTiming.stageIntervals).not.toBe(secondTiming.stageIntervals);
    expect(firstTiming.samples).not.toBe(secondTiming.samples);
    firstTiming.samples[0]!.atMs = 999;
    firstTiming.stageIntervals[0]!.elapsedMs = 999;
    expect(secondTiming.samples[0]!.atMs).toBe(3);
    expect(secondTiming.stageIntervals[0]!.elapsedMs).toBe(2);
    const before = JSON.stringify(secondReport);
    second.enter({ next: 'generation-decode' });
    second.sampled();
    expect(JSON.stringify(secondReport)).toBe(before);
    const { earlyGenerationTiming: _timing, ...older } = secondReport.performance!;
    expect(diagnosticSchema.safeParse({ ...secondReport, performance: older }).success).toBe(true);
    for (const extra of [{ tokens: [123] }, { output: 'private' }, { clockAnomalies: -1 }, { samples: Array(17).fill({ ordinal: 1, atMs: 0 }) },
      { stageIntervals: [{ ...secondTiming.stageIntervals[0]!, ordinal: 17 }] },
      { stageIntervals: [{ ...secondTiming.stageIntervals[0]!, elapsedMs: Infinity }] },
      { stageIntervals: [{ ...secondTiming.stageIntervals[0]!, tokenId: 123 }] }]) {
      expect(diagnosticSchema.safeParse({ ...secondReport, performance: { ...secondReport.performance!, earlyGenerationTiming: { ...secondTiming, ...extra } } }).success).toBe(false);
    }
  });
});
