// @vitest-environment node
import { describe, expect, it, vi } from 'vitest';
import JSZip from 'jszip';
import { performanceEnvironment, performancePlan, performanceReport } from '@/features/llama-cpp-browser/test-utils/performance.test-support';
import { createPerformanceArchiveStream, performanceArchive } from './archive';
import { summarizePerformance, performanceFindings, trialRates } from './summary';
import { runtimeBuildEvidence } from './runtime-evidence';
import { diagnosticSchema } from '@/features/llama-cpp-browser/debug-log';
import { createBlobZipSource, createWebZipCompressionCodec, StreamingZipReader } from '@/utils/zip-stream';
import type { PerformanceSnapshot } from './types';
import { performanceTools } from './tool-continuation';
import { createCombinedPerformancePlan, createPerformancePlan, optionsForLane } from './plan';
import { captureScopedArchive } from './scoped-export';
import { gpuProfilingProfile } from '@/features/llama-cpp-browser/types';
import { beginGpuProfileMeasurement } from '@/features/llama-cpp-browser/runtime/gpu-profiler';

function snapshot(): PerformanceSnapshot {
  const plan = performancePlan();
  return {
    plan,
    environment: performanceEnvironment(),
    status: 'completed',
    modelErrors: [],
    trials: [{
      id: 'attempt_one',
      stepId: plan.steps[0]!.id,
      modelIndex: 0,
      status: 'succeeded',
      startedAt: plan.createdAt,
      input: [{ role: 'user', content: 'fixture' }],
      options: plan.options,
      partialText: 'answer',
      partialReasoning: '',
      output: { content: 'answer', reasoningContent: '', toolCalls: [], finishReason: 'stop' },
      elapsedMs: 300,
      receivedEvents: 1,
      hiddenObserved: false,
      summary: performanceReport(),
      warnings: [],
      exclusion: [],
    }],
  };
}

describe('portable performance results', () => {
  it.each(['standard', 'gpu-profile'] as const)('preserves worker measurements in %s ZIPs', async mode => {
    const source = snapshot();
    const trial = source.trials[0]!;
    if (mode === 'gpu-profile') {
      trial.options = { ...trial.options, profile: gpuProfilingProfile };
      trial.summary!.profile = gpuProfilingProfile;
      trial.summary!.performance!.gpuProfile = beginGpuProfileMeasurement().finish();
    }
    const prefillBatches = {
      records: [{ tokenOffset: 4, tokenCount: 28, checkpointSplit: false, final: true, logits: 'requested' as const, status: 0, startMs: 12, elapsedMs: 45 }],
      omittedBatches: 0,
    };
    trial.summary!.performance!.prefillBatches = prefillBatches;
    const retainedModelReads = {
      shardOrdinal: 2,
      prefill: { requests: 4, deliveredBytes: 512, sourceCalls: 4, sourceBytes: 512 },
      generation: { requests: 2, deliveredBytes: 192, sourceCalls: 1, sourceBytes: 128 },
    };
    trial.summary!.performance!.retainedModelReads = retainedModelReads;
    const qwen4DecodePair = mode === 'standard' ? { attempts: 12, tickets: 7, accepted: 4, rejected: 2, discarded: 1 } : undefined;
    trial.summary!.performance!.qwen4DecodePair = qwen4DecodePair;
    const modelMemoryPlacement = {
      requestedPolicy: 'speed-priority',
      plePlacement: mode === 'standard' ? 'gpu-resident' : 'file-backed',
      reason: 'none',
      pleBytes: mode === 'standard' ? '14080315392' : '0',
      residentEmbeddingBytes: mode === 'standard' ? '694296576' : '0',
    } as const;
    trial.summary!.performance!.modelMemoryPlacement = modelMemoryPlacement;
    const zip = await JSZip.loadAsync(await (await performanceArchive({ snapshot: source })).arrayBuffer());
    const raw: { summary: unknown, gpuProfileFile?: string } = JSON.parse(await zip.file('trials.jsonl')!.async('string'));
    const performance = diagnosticSchema.parse(raw.summary).performance;
    expect(performance).toMatchObject({ prefillBatches, retainedModelReads });
    expect(performance?.qwen4DecodePair).toEqual(qwen4DecodePair);
    expect(performance?.modelMemoryPlacement).toEqual(modelMemoryPlacement);
    expect(raw.gpuProfileFile).toBe(mode === 'gpu-profile' ? 'gpu-profile.jsonl' : undefined);
    const readme = await zip.file('README.md')!.async('string');
    expect(readme).toContain('summary.performance.prefillBatches');
    expect(readme).toContain('summary.performance.qwen4DecodePair');
    expect(readme).toContain('residentEmbeddingBytes');
  });

  it('exports Q2 speed and placement observations with distinct arm identifiers', async () => {
    const source = snapshot();
    const ordinary = source.trials[0]!;
    source.plan = createPerformancePlan({ ...source.plan, settings: { ...source.plan.settings, q2Placement: 'ab' } });
    source.trials = source.plan.steps.filter(step => step.scenario === 'initial' || step.scenario === 'placement').map(step => ({
      ...ordinary,
      id: step.id,
      stepId: step.id,
      lane: step.lane,
      options: source.plan.options,
      exclusion: step.scenario === 'placement' ? ['instrumented'] : [],
    }));
    const zip = await JSZip.loadAsync(await (await performanceArchive({ snapshot: source })).arrayBuffer());
    const summary = JSON.parse(await zip.file('summary.json')!.async('string'));
    expect(summary).toHaveLength(2);
    expect(summary).toMatchObject([{ q2Placement: 'baseline', scenario: 'initial' }, { q2Placement: 'gpu', scenario: 'initial' }]);
    const csv = await zip.file('summary.csv')!.async('string');
    expect(csv).toContain('"standard","q2-baseline","webgpu-wasm64-jspi"');
    expect(csv).toContain('"standard","q2-gpu","webgpu-wasm64-jspi"');
    expect(JSON.parse(await zip.file('backend-placement.json')!.async('string'))).toMatchObject([
      { lane: 'q2-baseline', status: 'succeeded' },
      { lane: 'q2-gpu', status: 'succeeded' },
    ]);
    expect((await zip.file('gpu-profile.jsonl')!.async('string')).trim()).toBe('');
    expect(JSON.parse(await zip.file('manifest.json')!.async('string'))).toMatchObject({ q2Placement: 'ab' });
    const readme = await zip.file('README.md')!.async('string');
    expect(readme).toContain('Q2_0 expert weights on CPU, and q2-gpu places the same weights on WebGPU.');
    expect(readme).not.toContain('## Text measurement schedule');
    expect(readme).not.toContain('## Tool result continuation');
  });

  it('preserves each SWA comparison arm and its observed cache capacity in the same archive', async () => {
    const source = snapshot();
    const ordinary = source.trials[0]!;
    source.plan = createPerformancePlan({ ...source.plan, settings: { ...source.plan.settings, swaCache: 'ab' } });
    source.trials = source.plan.steps.filter(step => step.scenario === 'initial').map(step => {
      const compact = step.lane === 'swa-compact';
      return {
        ...ordinary,
        id: step.id,
        stepId: step.id,
        lane: step.lane,
        options: source.plan.options,
        memoryDiagnostics: {
          samples: [],
          droppedSamples: 0,
          nativeAllocations: [],
          droppedNativeAllocations: 0,
          droppedNativeSettings: 0,
          nativeSettings: [
            { observedMs: 1, contextAttempt: 1, nativeMetric: 'kv_swa_cells', nativeValue: compact ? 1280 : 32768 },
            { observedMs: 2, swaCacheMode: compact ? 'compact' : 'full', slidingWindowTokens: compact ? 1024 : 0 },
          ],
        },
      };
    });
    const zip = await JSZip.loadAsync(await (await performanceArchive({ snapshot: source })).arrayBuffer());
    expect(JSON.parse(await zip.file('manifest.json')!.async('string'))).toMatchObject({ swaCache: 'ab', mode: 'standard' });
    expect(JSON.parse(await zip.file('summary.json')!.async('string'))).toMatchObject([{ swaCacheMode: 'full' }, { swaCacheMode: 'compact' }]);
    const rows = (await zip.file('trials.jsonl')!.async('string')).trim().split('\n').map(row => JSON.parse(row));
    expect(rows.map(row => row.lane)).toEqual(['swa-full', 'swa-compact']);
    expect(JSON.parse(await zip.file(rows[1].memoryDiagnosticsFile)!.async('string')).nativeSettings).toMatchObject([
      { nativeMetric: 'kv_swa_cells', nativeValue: 1280, contextAttempt: 1 }, { swaCacheMode: 'compact', slidingWindowTokens: 1024 },
    ]);
  });

  it('keeps optional kernel diagnostics separate from model trials and throughput summaries', async () => {
    const source = snapshot();
    const summary = summarizePerformance({ snapshot: source });
    source.q8KernelDiagnostic = { status: 'unavailable', startedMs: 500, elapsedMs: 1, hiddenObserved: false, result: { status: 'unavailable', reason: 'artifact' } };
    const zip = await JSZip.loadAsync(await (await performanceArchive({ snapshot: source })).arrayBuffer());
    expect(JSON.parse(await zip.file('q8-kernel-diagnostic.json')!.async('string'))).toEqual(source.q8KernelDiagnostic);
    expect(JSON.parse(await zip.file('summary.json')!.async('string'))).toEqual(JSON.parse(JSON.stringify(summary)));
    expect(await zip.file('trials.jsonl')!.async('string')).not.toContain('q8KernelDiagnostic');
    const readme = await zip.file('README.md')!.async('string');
    expect(readme).toContain('self-authored Q8 weights');
    expect(readme).toContain(`\
neither
ordinary chat tok/s`);
    expect(readme).toContain('timingStatus=quantized');
  });

  it('writes an actual readable ZIP, keeping messages in per-attempt outputs rather than metrics', async () => {
    const source = snapshot();
    const archive = await performanceArchive({ snapshot: source });
    const zip = await JSZip.loadAsync(await archive.arrayBuffer());
    const records = await zip.file('trials.jsonl')!.async('string');
    expect(JSON.parse(records).input).toBeUndefined();
    expect(JSON.parse(records)).not.toHaveProperty('workerMode');
    expect(records).not.toContain('answer');
    expect(JSON.parse(await zip.file('outputs/attempt_one.json')!.async('string')).output.content).toBe('answer');
    const exportedPlan = JSON.parse(await zip.file('plan.json')!.async('string'));
    expect(exportedPlan.id).toBe(source.plan.id);
    expect(exportedPlan.models).toEqual([{ modelId: 'user/m0', size: 4096, importedAt: 1 }]);
    expect(JSON.parse(await zip.file('environment.json')!.async('string')).timeOrigin).toBe(1000);
    expect(Object.keys(zip.files).some(name => name.endsWith('.gguf'))).toBe(false);
    expect(source.trials[0]?.output?.content).toBe('answer');
    expect(zip.file('q8-kernel-diagnostic.json')).toBeNull();
  });

  it('records the optimization choice even if the runtime falls back or leaves the actual path unobserved', async () => {
    const source = snapshot();
    source.plan = createPerformancePlan({
      ...source.plan,
      models: [{ ...source.plan.models[0]!, modelId: 'user/Qwen4-35B' }],
      settings: { ...source.plan.settings, qwen4Selection: { global: 'disabled', variants: ['enabled'] } },
    });
    const trial = source.trials[0]!;
    trial.options = source.plan.options;
    trial.stepId = source.plan.steps[0]!.id;
    trial.summary!.modelExecution = { kind: 'nativeArchitecture', qwen4Optimization: { requested: 'enabled', selected: 'disabled' } };
    const zip = await JSZip.loadAsync(await (await performanceArchive({ snapshot: source })).arrayBuffer());
    const settings = JSON.parse(await zip.file('plan.json')!.async('string')).settings;
    expect(settings.qwen4NameMatching).toBe(2);
    expect(settings.qwen4Selection).toEqual({ global: 'disabled', variants: ['enabled'] });
    const [header, record] = (await zip.file('summary.csv')!.async('string')).trim().split(/\r?\n/);
    expect(header).toContain('"qwen4_optimization_planned"');
    expect(record).toContain('"enabled","disabled",');
    expect(record?.endsWith(',"enabled"')).toBe(true);
  });

  it('keeps planned Qwen4 settings distinct from observed paths for placement and short trials', async () => {
    const source = snapshot();
    const plan = createPerformancePlan({
      ...source.plan,
      models: [{ ...source.plan.models[0]!, modelId: 'user/Qwen4-35B' }],
      settings: { ...source.plan.settings, diagnostics: 'placement', memoryPolicyVariants: ['balanced'], qwen4Selection: { global: 'enabled', variants: ['enabled', 'disabled'] } },
    });
    source.plan = plan;
    const base = source.trials[0]!;
    source.trials = plan.steps.filter(step => step.position === 'before' || step.position === 'after' || step.scenario === 'placement').map(step => {
      const summary = performanceReport();
      const requested = step.qwen4Optimization!;
      if (step.position !== 'after') {
        summary.modelExecution = { kind: 'nativeArchitecture', qwen4Optimization: { requested, selected: 'disabled' } };
      }
      return {
        ...base,
        id: step.id,
        stepId: step.id,
        lane: step.lane,
        summary,
        options: optionsForLane({ plan, lane: 'standard', memoryPolicyVariant: step.memoryPolicyVariant, qwen4Optimization: requested }),
        exclusion: step.scenario === 'placement' ? ['instrumented'] : [],
      };
    });
    const zip = await JSZip.loadAsync(await (await performanceArchive({ snapshot: source })).arrayBuffer());
    const placements = JSON.parse(await zip.file('backend-placement.json')!.async('string'));
    const findings = JSON.parse(await zip.file('findings.json')!.async('string'));
    for (const [index, requested] of ['enabled', 'disabled'].entries()) {
      const observed = { requested, selected: 'disabled' };
      expect(placements[index]).toMatchObject({
        qwen4OptimizationPlanned: requested,
        modelExecution: { qwen4Optimization: observed },
        memoryPolicyVariant: 'balanced',
        memoryPolicy: 'balanced',
      });
      expect(findings[index]).toMatchObject({ qwen4OptimizationPlanned: requested, beforeQwen4Optimization: observed });
      expect(findings[index]).not.toHaveProperty('afterQwen4Optimization');
    }
    expect(await zip.file('README.md')!.async('string')).toContain('paired or window decoding');
  });

  it('exports the observed Worker kind for model trials and the separate Q8 diagnostic', async () => {
    const source = snapshot();
    source.trials[0]!.workerMode = 'dedicated';
    source.q8KernelDiagnostic = { status: 'unavailable', startedMs: 500, elapsedMs: 1, hiddenObserved: false, result: { status: 'unavailable', reason: 'native-exports', workerMode: 'dedicated' } };
    const zip = await JSZip.loadAsync(await (await performanceArchive({ snapshot: source })).arrayBuffer());
    expect(JSON.parse(await zip.file('trials.jsonl')!.async('string')).workerMode).toBe('dedicated');
    expect(JSON.parse(await zip.file('summary.json')!.async('string'))[0].workerMode).toBe('dedicated');
    expect(JSON.parse(await zip.file('q8-kernel-diagnostic.json')!.async('string')).result.workerMode).toBe('dedicated');
    const [header, trial] = (await zip.file('summary.csv')!.async('string')).trim().split(/\r?\n/);
    expect(header).toContain(',"worker_mode","input_context_slots"');
    expect(trial).toContain(',"dedicated",');
  });

  it('exports per-trial capacity and context counts without the live allocation identity', async () => {
    const source = snapshot();
    source.plan = performancePlan({ mode: 'gpu-profile' });
    const trial = source.trials[0]!;
    trial.stepId = source.plan.steps[0]!.id;
    trial.lane = 'gpu-profile';
    trial.options = { profile: 'webgpu-wasm64-jspi-gpu-profile' };
    trial.output!.contextUsage = {
      contextCapacityTokens: 1024,
      inputTokens: 384,
      inputContextSlots: 400,
      maximumOutputTokens: 128,
      reusedInputTokens: 96,
      mediaInputTokens: 16,
      outputTokens: 40,
      modelAllocation: { runtimeId: 'private-runtime', allocationId: 'private-allocation' },
    };
    trial.residentMemory = {
      wasmCapacityBytes: 131_072,
      webGpu: {
        status: 'partial',
        trackedBytes: '82678120448',
        weightsBytes: '78383153152',
        stateBytes: '4294967296',
        kvCacheBytes: '4294967296',
      },
    };
    const requests = { bufferCount: 1, bufferBytes: 2048, writeCount: 0, writeBytes: 0, largestWriteBytes: 0, writesAtLeast4MiB: 0 };
    trial.memoryDiagnostics = {
      samples: [
        { kind: 'naidan-llama-cpp-memory', instanceId: 'core-a', profile: 'webgpu-wasm64-jspi-gpu-profile', checkpoint: 'model-loaded', capacityBytes: 65_536, timestamp: 1, gpuRequests: requests },
        { kind: 'naidan-llama-cpp-memory', instanceId: 'core-a', profile: 'webgpu-wasm64-jspi-gpu-profile', checkpoint: 'context-ready', capacityBytes: 131_072, timestamp: 3, gpuRequests: { ...requests, bufferCount: 2, bufferBytes: 6144 } },
        { kind: 'naidan-llama-cpp-memory', instanceId: 'core-b', profile: 'webgpu-wasm64-jspi-gpu-profile', checkpoint: 'generation-cleaned', capacityBytes: 131_072, timestamp: 5, gpuRequests: { ...requests, bufferCount: 3, bufferBytes: 8192 } },
      ],
      droppedSamples: 1,
      wasmCapacityMaxObservedBytes: 196_608,
      nativeAllocations: [],
      droppedNativeAllocations: 0,
      nativeSettings: [],
      droppedNativeSettings: 0,
    };
    const zip = await JSZip.loadAsync(await (await performanceArchive({ snapshot: source })).arrayBuffer());
    const record = JSON.parse(await zip.file('trials.jsonl')!.async('string'));
    expect(record.residentMemory).toEqual(trial.residentMemory);
    expect(record.wasmCapacityMaxObservedBytes).toBe(196_608);
    expect(record.contextUsage).toMatchObject({ inputContextSlots: 400, mediaInputTokens: 16, reusedInputTokens: 96 });
    expect(record.contextUsage.modelAllocation).toBeUndefined();
    expect(await zip.file(`outputs/${trial.id}.json`)!.async('string')).not.toContain('private-allocation');
    expect(await zip.file('summary.csv')!.async('string')).toContain('"400","624","128","16","40","25","131072","196608","partial","82678120448"');
    expect(JSON.parse(await zip.file('gpu-profile.jsonl')!.async('string')).memoryCheckpoints).toEqual([
      { checkpoint: 'model-loaded', sampledAtMs: 1, wasmCapacityBytes: 65_536 },
      { checkpoint: 'context-ready', sampledAtMs: 3, wasmCapacityBytes: 131_072, gpuBufferRequestedBytesSincePreviousCheckpoint: 4096 },
      { checkpoint: 'generation-cleaned', sampledAtMs: 5, wasmCapacityBytes: 131_072 },
    ]);
  });

  it('exports exact tool requests alongside continuation timing and cache decisions', async () => {
    const source = snapshot();
    source.plan = performancePlan({ workload: 'tool-continuation' });
    const trial = source.trials[0]!;
    trial.stepId = source.plan.steps.at(-1)!.id;
    trial.tools = performanceTools;
    const rawArguments = '{"passage": "example","label": "archive"}';
    trial.input.push(
      { role: 'assistant', content: '', tool_calls: [{ id: 'example01', type: 'function', function: { name: 'record_sample', arguments: rawArguments } }] },
      { role: 'tool', content: '{"ok":true}', name: 'record_sample', tool_call_id: 'example01' },
    );
    const metrics = trial.summary!.performance!;
    metrics.cacheReuse = {
      tokens: 80,
      cachedTokens: 60,
      commonPrefixTokens: 24,
      reusedTokens: 20,
      evaluatedTokens: 60,
      cacheComparison: 'token-mismatch',
      reason: 'checkpoint-match',
      nativeMemoryKind: 'hybrid',
      nativePositionMin: 0,
      nativePositionMax: 59,
      nativeRollbackTokens: 0,
      cacheRemoval: 'full-only',
      checkpointTokens: 20,
      checkpointBytes: 4096,
    };
    metrics.checkpoint = {
      captureAttempts: 0,
      restoreAttempts: 1,
      retainedRestoredCaptures: 1,
      phases: [{ phase: 'restore-write', visits: 1, elapsedMs: 123 }],
    };
    metrics.earlyGenerationTiming = {
      version: 1,
      limit: 16,
      stageIntervals: [{ stage: 'generation-overlap', ordinal: 1, sampleCountAtStart: 1, startMs: 100, elapsedMs: 1512, closedBy: 'stage-transition' }],
      samples: [{ ordinal: 1, atMs: 99 }, { ordinal: 2, atMs: 1613 }],
      intervalsTruncated: false,
      samplesTruncated: false,
      clockAnomalies: 0,
    };
    metrics.firstLogits = { finite: 16, nan: 2, positiveInfinity: 1, negativeInfinity: 3, finiteRange: { minimum: -2, maximum: 5, secondHighest: 5 } };
    const zip = await JSZip.loadAsync(await (await performanceArchive({ snapshot: source })).arrayBuffer());
    const record = JSON.parse(await zip.file('trials.jsonl')!.async('string'));
    expect(record.tools).toBeUndefined();
    expect(record.input).toBeUndefined();
    expect(JSON.parse(await zip.file('outputs/attempt_one.json')!.async('string'))).toMatchObject({ input: trial.input, tools: performanceTools });
    const exported = diagnosticSchema.parse(record.summary).performance!;
    expect(exported.cacheReuse).toEqual(metrics.cacheReuse);
    expect(exported.checkpoint).toEqual(metrics.checkpoint);
    expect(exported.earlyGenerationTiming).toEqual(metrics.earlyGenerationTiming);
    expect(exported.firstLogits).toEqual(metrics.firstLogits);
    const readme = await zip.file('README.md')!.async('string');
    expect(readme).toContain('cacheReuse records the cache decision before prefill');
    expect(readme).toContain('## Tool result continuation');
    expect(readme).toContain('Current paired runs include both lanes.');
    expect(readme).toContain('generation-overlap includes delivery and decode');
  });

  it('keeps the first native lookahead and its sample ordinal in the standard trial summary', async () => {
    const source = snapshot();
    const trial = source.trials[0]!;
    trial.lane = 'standard';
    const metrics = trial.summary!.performance!;
    metrics.qwen4DecodeWindow = {
      capacity: 3,
      attempts: 17,
      tickets: 17,
      accepted: 45,
      evaluated: 45,
      maximumAccepted: 3,
      discarded: 0,
      firstNativeDecodeMs: 4500,
      firstAttempt: { sampleOrdinal: 2, requested: 1, evaluated: 1, nativeStatus: 0, ticket: 'published' },
      ranked: { mismatches: 0 },
    };
    const zip = await JSZip.loadAsync(await (await performanceArchive({ snapshot: source })).arrayBuffer());
    const record = JSON.parse(await zip.file('trials.jsonl')!.async('string'));
    expect(record.lane).toBe('standard');
    expect(diagnosticSchema.parse(record.summary).performance!.qwen4DecodeWindow).toEqual(metrics.qwen4DecodeWindow);
  });

  it.each(['clean', 'dirty', 'unknown'] as const)('preserves the run app identity with a %s working tree at export', async workingTree => {
    const source = snapshot();
    source.environment.appSource = { sourceCommit: 'a'.repeat(40), workingTree };
    vi.stubGlobal('__APP_SOURCE__', { sourceCommit: 'b'.repeat(40), workingTree: 'clean' });
    using _cleanupResource = {
      [Symbol.dispose]() {
        vi.unstubAllGlobals();
      },
    };
    const zip = await JSZip.loadAsync(await (await performanceArchive({ snapshot: source })).arrayBuffer());
    const environment = JSON.parse(await zip.file('environment.json')!.async('string'));
    expect(environment.appVersion).toBe('test');
    expect(environment.appSource).toEqual(source.environment.appSource);
  });

  it('exports unavailable app revision explicitly without manufacturing a clean checkout', async () => {
    const zip = await JSZip.loadAsync(await (await performanceArchive({ snapshot: snapshot() })).arrayBuffer());
    expect(JSON.parse(await zip.file('environment.json')!.async('string')).appSource).toEqual({ workingTree: 'unknown' });
    const readme = await zip.file('README.md')!.async('string');
    expect(readme).toContain('sourceCommit means the revision was unavailable');
    expect(readme).toContain('Development hot updates and changes after config loading are not captured');
    expect(readme).not.toContain('Record the Naidan commit');
  });

  it('rejects malformed app source revisions at the archive boundary', async () => {
    const source = snapshot();
    source.environment.appSource.sourceCommit = 'not-a-revision';
    await expect(performanceArchive({ snapshot: source })).rejects.toThrow();
  });

  it('exports all-failed plans and missing values without inventing numeric zero', async () => {
    const source = snapshot();
source.trials[0]!.status = 'failed';
source.trials[0]!.summary = undefined;
    source.trials[0]!.exclusion = ['failed', 'missing-summary'];
    source.modelErrors.push({ modelIndex: 0, error: 'test failure' });
    const zip = await JSZip.loadAsync(await (await performanceArchive({ snapshot: source })).arrayBuffer());
    expect(JSON.parse(await zip.file('summary.json')!.async('string'))).toEqual([]);
    expect(await zip.file('summary.csv')!.async('string')).toContain('"failed;missing-summary","300","","","","",""');
    expect(JSON.parse(await zip.file('manifest.json')!.async('string')).modelErrors).toEqual(source.modelErrors);
  });

  it('quotes formula-like metadata and rejects path-like run identifiers', async () => {
    const source = snapshot();
source.trials[0]!.error = '=1+1';
const zip = await JSZip.loadAsync(await (await performanceArchive({ snapshot: source })).arrayBuffer());
expect(await zip.file('summary.csv')!.async('string')).toContain('"\'=1+1"');
    source.trials[0]!.id = '../invalid';
    await expect(performanceArchive({ snapshot: source })).rejects.toThrow();
  });

  it('exports a point-in-time record while the run continues', async () => {
    const source = snapshot();
    source.status = 'running';
    source.execution = { startedAt: source.plan.createdAt, intervals: [], visibility: [], droppedVisibilityEvents: 0 };
    const otherStep = source.plan.steps[1]!;
    const live: PerformanceSnapshot['trials'][number] = {
      ...source.trials[0]!,
      id: 'attempt_live',
      stepId: otherStep.id,
      status: 'running',
      partialText: 'in progress',
      output: undefined,
      elapsedMs: undefined,
      summary: undefined,
    };
    source.trials.push(live);

    const capturedAt = new Date('2026-11-20T00:00:00.000Z');
    const stream = createPerformanceArchiveStream({ snapshot: source, capturedAt, signal: new AbortController().signal });
    const exporting = new Response(stream).arrayBuffer();
    live.status = 'succeeded';
    live.partialText = 'continued after export';
    source.trials.push({ ...live, id: 'attempt_later', stepId: source.plan.steps[2]!.id });
    source.status = 'completed';
    source.execution.finishedAt = source.plan.createdAt;

    const zip = await JSZip.loadAsync(await exporting);
    const manifest = JSON.parse(await zip.file('manifest.json')!.async('string'));
    expect(manifest).toMatchObject({ status: 'running', capturedAt: capturedAt.toISOString() });
    expect(Date.parse(manifest.exportedAt)).toBeGreaterThan(capturedAt.getTime());
    expect(JSON.parse(await zip.file('execution.json')!.async('string')).finishedAt).toBeUndefined();
    expect(JSON.parse(await zip.file('plan.json')!.async('string')).steps).toHaveLength(source.plan.steps.length);
    const trials = (await zip.file('trials.jsonl')!.async('string')).trim().split('\n').map(line => JSON.parse(line));
    expect(trials).toHaveLength(2);
    expect(trials).toMatchObject([{ id: 'attempt_one', status: 'succeeded' }, { id: 'attempt_live', status: 'running' }]);
    expect(JSON.parse(await zip.file('outputs/attempt_live.json')!.async('string'))).toMatchObject({
      status: 'running',
      partialText: 'in progress',
    });
    expect(zip.file('outputs/attempt_later.json')).toBeNull();
  });

  it('uses non-EOG intervals, not event/decode counts; one token and zero duration stay missing', () => {
    const source = snapshot();
    const trial = source.trials[0]!;
    expect(trialRates({ trial }).generationTokensPerSecond).toBe(10);
    trial.summary!.performance!.nonEogTokens = 1;
    expect(trialRates({ trial }).generationTokensPerSecond).toBeUndefined();
    trial.summary!.performance!.nonEogTokens = 2;
trial.summary!.performance!.lastNonEogSampleMs = 100;
expect(trialRates({ trial }).generationTokensPerSecond).toBeUndefined();
  });

  it('separates allocation fallback conditions instead of averaging them together', () => {
    const source = snapshot();
    const first = source.trials[0]!;
    source.trials.push({ ...first, id: 'attempt_two', summary: performanceReport() });
    source.trials[1]!.summary!.performance!.contextTokens = 2048;
    expect(summarizePerformance({ snapshot: source })).toHaveLength(2);
  });

  it('keeps truncated-parent measurements useful but separate from completed-parent continuations', async () => {
    const source = snapshot();
    source.plan = performancePlan({ repeats: 2 });
    const base = source.trials[0]!;
    source.trials = source.plan.steps.filter(step => step.scenario === 'short' && step.position === 'before' || step.scenario === 'continuation').map((step, index) => ({
      ...base,
      id: `attempt_${index}`,
      stepId: step.id,
      output: { ...base.output!, finishReason: index === 2 ? 'length' : 'stop' },
      warnings: index === 3 ? ['incomplete-parent'] : [],
      // Parent measurements stay valid; restrict this assertion to continuations.
    }));
    expect(summarizePerformance({ snapshot: source }).filter(group => group.scenario === 'continuation')).toMatchObject([
      { scenario: 'continuation', parentFinishReason: 'stop', count: 1 },
      { scenario: 'continuation', parentFinishReason: 'length', count: 1 },
    ]);
    const zip = await JSZip.loadAsync(await (await performanceArchive({ snapshot: source })).arrayBuffer());
    expect(await zip.file('summary.csv')!.async('string')).toContain('incomplete-parent');
    expect(JSON.parse(await zip.file('summary.json')!.async('string'))).toHaveLength(4);
  });

  it.each([5, 6])('records llama inner payload identities from a format-%i package and treats incompatible pairs as unknown', async formatVersion => {
    const sha256 = 'a'.repeat(64), sourceCommit = 'b'.repeat(40);
    const llama = { path: 'profiles/cpu-wasm32/browser/core.wasm', bytes: 123, sha256 };
    const api = { path: 'api/schema.json', bytes: 45, sha256 };
    const manifest = {
      formatVersion,
      sourceCommit,
      files: ['LICENSE', 'README.md', 'package.json', 'runtimes/llama-cpp-browser-core/manifest.json', 'runtimes/stable-diffusion-cpp-browser-core/manifest.json'].map(path => ({ path, bytes: 1, sha256 })),
    };
    const runtimeManifest = { formatVersion: 2, runtime: 'llama-cpp', sourceCommit, files: [{ ...llama, futureMetadata: 'allowed' }, api, { ...llama, path: 'host/index.mjs' }] };
    const expected = { sourceCommit, files: [llama, api].map(file => ({ ...file, path: `runtimes/llama-cpp-browser-core/${file.path}` })) };
    const source = snapshot();
    source.environment.runtimeBuild = runtimeBuildEvidence({ manifest, runtimeManifest });
    expect(source.environment.runtimeBuild).toEqual(expected);
    const zip = await JSZip.loadAsync(await (await performanceArchive({ snapshot: source })).arrayBuffer());
    expect(JSON.parse(await zip.file('environment.json')!.async('string')).runtimeBuild).toEqual(expected);
    for (const pair of [
      { manifest: { ...manifest, formatVersion: 4 }, runtimeManifest },
      { manifest: { ...manifest, formatVersion: 7 }, runtimeManifest },
      { manifest, runtimeManifest: { ...runtimeManifest, formatVersion: 1 } },
      { manifest, runtimeManifest: { ...runtimeManifest, runtime: 'stable-diffusion-cpp' } },
      { manifest, runtimeManifest: { ...runtimeManifest, sourceCommit: 'c'.repeat(40) } },
    ]) {
      expect(runtimeBuildEvidence(pair)).toBeUndefined();
    }
    source.environment.runtimeBuild = { ...expected, files: [{ ...expected.files[0]!, sha256: 'invalid' }] };
    await expect(performanceArchive({ snapshot: source })).rejects.toThrow();
  });
});

it('writes an English README and explicitly describes observations that were not collected', async () => {
  const zip = await JSZip.loadAsync(await (await performanceArchive({ snapshot: snapshot() })).arrayBuffer());
  expect(zip.file('README-ja.md')).toBeNull();
  const readme = await zip.file('README.md')!.async('string');
  expect(Array.from(readme).every(char => char.charCodeAt(0) < 128)).toBe(true);
  expect(readme).toContain('NOT collected');
  expect(readme).toContain('not GPU kernel time');
  expect(zip.file('findings.json')).not.toBeNull();
  expect(zip.file('backend-placement.json')).not.toBeNull();
});

it('keeps chronological drift distinct from output changes, missing data, and excluded attempts', () => {
  const source = snapshot();
  const base = source.trials[0]!;
  const before = source.plan.steps.find(step => step.position === 'before')!;
  const after = source.plan.steps.find(step => step.position === 'after')!;
  source.trials = [before, after].map((step, index) => ({ ...base, id: `attempt_${index}`, stepId: step.id, summary: performanceReport() }));
  for (const trial of source.trials) {
trial.summary!.performance!.preparationEvents = [{ event: 'model-reused', observedMs: 0 }];
  }
  source.trials[1]!.summary!.performance!.lastNonEogSampleMs = 300;
  expect(performanceFindings({ snapshot: source })).toMatchObject([{ reasons: [], afterToBeforeRatio: 0.5 }]);
  source.trials[1]!.exclusion = ['page-hidden'];
  expect(performanceFindings({ snapshot: source })[0]!.afterToBeforeRatio).toBeUndefined();
  source.trials[1]!.exclusion = [];
source.trials[1]!.output = { ...base.output!, content: 'different' };
expect(performanceFindings({ snapshot: source })[0]!.reasons).toContain('different-generated-output');
source.trials.pop();
expect(performanceFindings({ snapshot: source })[0]!.reasons).toContain('missing-attempt');
});

it('exports partial memory evidence with model attribution even without a terminal summary', async () => {
  const source = snapshot(), trial = source.trials[0]!;
  trial.status = 'failed';
  trial.summary = undefined;
  trial.memoryDiagnostics = {
    samples: [{ kind: 'naidan-llama-cpp-memory', instanceId: 'core-one', profile: 'cpu-wasm32', checkpoint: 'model-load-failed', capacityBytes: 65536, timestamp: 10 }],
    droppedSamples: 2,
    nativeAllocations: [{ observedMs: 4, nativeMetric: 'recurrent_buffer_mib', nativeBackend: 'CPU', nativeValue: 8.25 }],
    droppedNativeAllocations: 0,
    nativeSettings: [],
    droppedNativeSettings: 0,
  };
  const zip = await JSZip.loadAsync(await (await performanceArchive({ snapshot: source })).arrayBuffer());
  const record = JSON.parse((await zip.file('trials.jsonl')!.async('string')).trim());
  expect(record.memoryDiagnosticsFile).toBe(`memory/${trial.id}.json`);
  const observations = JSON.parse(await zip.file(record.memoryDiagnosticsFile)!.async('string'));
  expect(observations).toEqual({ attemptId: trial.id, modelIndex: 0, status: 'failed', ...trial.memoryDiagnostics });
  expect(record.memoryDiagnostics).toBeUndefined();
  expect(record.memoryDiagnosticsCoverage).toEqual({ samples: 1, droppedSamples: 2, nativeAllocations: 1, droppedNativeAllocations: 0, nativeSettings: 0, droppedNativeSettings: 0 });
  expect(zip.file('memory-diagnostics.json')).toBeNull();
  expect(Object.keys(zip.files).filter(path => path.startsWith('memory/'))).toEqual([`memory/${trial.id}.json`]);
  expect(await zip.file('README.md')!.async('string')).toContain('Missing records/counters mean unavailable, not zero');
  expect(await zip.file('README.md')!.async('string')).toContain('not live GPU allocation');
});

it('retains empty vendor and false WGSL membership in the exported memory evidence', async () => {
  const source = snapshot(), trial = source.trials[0]!;
  const capabilitySnapshot = {
    capture: 'device-created',
    adapterVendor: { status: 'available', value: '', length: 0, truncated: false },
    wgslLanguageFeatures: { status: 'available', packed_4x8_integer_dot_product: false },
  } as const;
  trial.memoryDiagnostics = {
    samples: [{
      kind: 'naidan-llama-cpp-memory',
      instanceId: 'core-one',
      profile: 'webgpu-wasm64-jspi',
      checkpoint: 'runtime-ready',
      capacityBytes: 65536,
      timestamp: 10,
      gpuRequests: { bufferCount: 0, bufferBytes: 0, writeCount: 0, writeBytes: 0, largestWriteBytes: 0, writesAtLeast4MiB: 0, metadata: { capabilitySnapshot } },
    }],
    droppedSamples: 0,
    nativeAllocations: [],
    droppedNativeAllocations: 0,
    nativeSettings: [],
    droppedNativeSettings: 0,
  };
  const zip = await JSZip.loadAsync(await (await performanceArchive({ snapshot: source })).arrayBuffer());
  const observations = JSON.parse(await zip.file(`memory/${trial.id}.json`)!.async('string'));
  expect(observations.samples[0].gpuRequests.metadata.capabilitySnapshot).toEqual(capabilitySnapshot);
  expect(await zip.file('README.md')!.async('string')).toContain('Unavailable membership is unknown, never false');
});

it.each([
  ['-formula_safe', "'-formula_safe"],
  ['_ordinary_id', '_ordinary_id'],
  ['ordinary_id', 'ordinary_id'],
])('keeps JSON/file joins canonical when the CSV attempt ID is %s', async (id, csvId) => {
  const source = snapshot();
source.trials[0]!.id = id;
const zip = await JSZip.loadAsync(await (await performanceArchive({ snapshot: source })).arrayBuffer());
expect(JSON.parse((await zip.file('trials.jsonl')!.async('string')).trim()).id).toBe(id);
expect(zip.file(`outputs/${id}.json`)).not.toBeNull();
expect((await zip.file('summary.csv')!.async('string')).split('\r\n')[1]!.startsWith(`"${csvId}",`)).toBe(true);
expect(await zip.file('README.md')!.async('string')).toContain('only when the resulting ID matches trials.jsonl');
});

it('keeps flash request/resolution and retry boundaries in the existing failed-attempt history', async () => {
  const source = snapshot();
  const trial = source.trials[0]!;
  trial.status = 'failed';
  trial.memoryDiagnostics = {
    samples: [],
    droppedSamples: 0,
    nativeAllocations: [],
    droppedNativeAllocations: 0,
    nativeSettings: [
      { observedMs: 1, contextAttempt: 1, contextEvent: 'context-start' },
      { observedMs: 2, contextAttempt: 1, nativeFlashAttention: { kind: 'requested', mode: 'auto' } },
      { observedMs: 3, contextAttempt: 1, nativeFlashAttention: { kind: 'resolved', mode: 'enabled' } },
      { observedMs: 4, contextAttempt: 2, contextEvent: 'context-retry' },
      { observedMs: 5, nativeMetric: 'n_ctx', nativeValue: 4096 },
    ],
    droppedNativeSettings: 2,
  };
  const zip = await JSZip.loadAsync(await (await performanceArchive({ snapshot: source })).arrayBuffer());
  const record = JSON.parse((await zip.file('trials.jsonl')!.async('string')).trim());
  const observations = JSON.parse(await zip.file(record.memoryDiagnosticsFile)!.async('string'));
  expect(observations.nativeSettings).toEqual(trial.memoryDiagnostics.nativeSettings);
  expect(record.memoryDiagnosticsCoverage.nativeSettings).toBe(5);
  expect(record.memoryDiagnosticsCoverage.droppedNativeSettings).toBe(2);
  expect(observations.status).toBe('failed');
  expect(await zip.file('README.md')!.async('string')).toContain('Requested mode alone is never resolved selection');
});

it('exports a loaded descriptor with lossless counts after cancellation without a terminal summary', async () => {
  const source = snapshot();
  const trial = source.trials[0]!;
  trial.status = 'cancelled';
  trial.summary = undefined;
  trial.memoryDiagnostics = { samples: [], droppedSamples: 0, nativeAllocations: [], droppedNativeAllocations: 0, nativeSettings: [{ observedMs: 1, loadedModelDescriptor: { source: 'loaded-model-native-api', architecture: 'qwen35', fileType: 15, parameterCount: '9007199254740993', tensorBytes: '18446744073709551615' } }], droppedNativeSettings: 0 };
  const zip = await JSZip.loadAsync(await (await performanceArchive({ snapshot: source })).arrayBuffer());
  const record = JSON.parse((await zip.file('trials.jsonl')!.async('string')).trim());
  const observations = JSON.parse(await zip.file(record.memoryDiagnosticsFile)!.async('string'));
  expect(observations.nativeSettings).toEqual(trial.memoryDiagnostics.nativeSettings);
  expect(observations.status).toBe('cancelled');
  expect(await zip.file('README.md')!.async('string')).toContain('source=loaded-model-native-api');
});

it('keeps app and runtime identity beside native model and Flash Attention observations in one archive', async () => {
  const source = snapshot();
  const trial = source.trials[0]!;
  source.environment.appSource = { sourceCommit: 'a'.repeat(40), workingTree: 'dirty' };
  source.environment.runtimeBuild = {
    sourceCommit: 'b'.repeat(40),
    files: [{ path: 'runtimes/llama-cpp-browser-core/profiles/cpu-wasm32/browser/core.wasm', bytes: 123, sha256: 'c'.repeat(64) }],
  };
  trial.memoryDiagnostics = {
    samples: [],
    droppedSamples: 0,
    nativeAllocations: [],
    droppedNativeAllocations: 0,
    nativeSettings: [
      { observedMs: 1, loadedModelDescriptor: { source: 'loaded-model-native-api', architecture: 'qwen35', parameterCount: '9007199254740993' } },
      { observedMs: 2, contextAttempt: 1, contextEvent: 'context-start' },
      { observedMs: 3, contextAttempt: 1, nativeFlashAttention: { kind: 'requested', mode: 'auto' } },
      { observedMs: 4, contextAttempt: 1, nativeFlashAttention: { kind: 'resolved', mode: 'enabled' } },
      { observedMs: 5, contextAttempt: 1, contextEvent: 'context-ready' },
    ],
    droppedNativeSettings: 0,
  };
  const zip = await JSZip.loadAsync(await (await performanceArchive({ snapshot: source })).arrayBuffer());
  const environment = JSON.parse(await zip.file('environment.json')!.async('string'));
  expect(environment.appSource).toEqual(source.environment.appSource);
  expect(environment.runtimeBuild).toEqual(source.environment.runtimeBuild);
  const record = JSON.parse((await zip.file('trials.jsonl')!.async('string')).trim());
  const observations = JSON.parse(await zip.file(record.memoryDiagnosticsFile)!.async('string'));
  expect(observations.nativeSettings).toEqual(trial.memoryDiagnostics.nativeSettings);
  expect(record.memoryDiagnosticsCoverage.nativeSettings).toBe(5);
  const readme = await zip.file('README.md')!.async('string');
  expect(readme).toContain('source-checkout evidence, not a hash of built or executing app bytes');
  expect(readme).toContain('source=loaded-model-native-api');
  expect(readme).toContain('Requested mode alone is never resolved selection');
});

it('round-trips optional diagnostic completion groups and their interpretation without putting them in speed summaries', async () => {
  const source = snapshot();
  source.plan = performancePlan({ diagnostics: 'placement' });
  source.trials[0]!.stepId = source.plan.steps.find(step => step.scenario === 'placement')!.id;
  source.trials[0]!.exclusion = ['instrumented'];
  const census = {
    version: 1 as const,
    method: 'native-eval-metadata' as const,
    timing: 'not-a-speed-measurement' as const,
    placementMeaning: 'destination-buffer-not-execution-backend' as const,
    observedNodes: 1,
    droppedNodes: 0,
    errors: 0,
    decodeCompletionTiming: {
      method: 'per-node-synchronized-wall-time' as const,
      requestedNodes: 1,
      completedNodes: 1,
      timedNodes: 1,
      unattributedNodes: 0,
      unfinishedNodes: 0,
      skippedNodes: 0,
      errors: 0,
      totalMs: 9,
    },
    entries: [{
      phase: 'decode' as const,
      description: 'MUL_MAT_ID',
      compute: true,
      op: 'GGML_OP_MUL_MAT_ID',
      type: 'GGML_TYPE_F32',
      shape: [2560, 10, 1, 1],
      inputs: [{ type: 'GGML_TYPE_Q5_1', shape: [640, 2560, 512, 1] }],
      buffer: 'WebGPU',
      storage: 'device' as const,
      webgpuSupport: 'supported' as const,
      metadataOnly: false,
      nodes: 1,
      examples: ['ffn_moe_down-43'],
      completionTiming: { samples: 1, totalMs: 9, minMs: 9, maxMs: 9, maxNodeName: 'ffn_moe_down-43', maxNodeIndex: 1 },
    }],
  };
  source.trials[0]!.summary!.performance!.backendCensus = census;
  const zip = await JSZip.loadAsync(await (await performanceArchive({ snapshot: source })).arrayBuffer());
  expect(JSON.parse(await zip.file('backend-placement.json')!.async('string'))[0].diagnostic).toEqual(census);
  expect(JSON.parse(await zip.file('summary.json')!.async('string'))).toEqual([]);
  const readme = await zip.file('README.md')!.async('string');
  expect(readme).toContain('not GPU kernel time');
  expect(readme).toContain('including views');
  expect(readme).toContain('unfinishedNodes');
  expect(readme).toContain('maxNodeIndex');
  expect(readme).toContain('split-input copies');
  expect(readme).toContain('orthogonal to the selected standard/GPU-profiling lane');
});

describe('interrupted observations in the actual ZIP', () => {
  it.each(['new-scope', 'not-needed', 'stopped', 'failed'] as const)('retains outputs, partial GPU timing, memory and recovery=%s', async recovery => {
    const source = snapshot(), trial = source.trials[0]!;
    trial.status = 'interrupted';
    trial.runtimeSegment = 0;
    trial.interruption = { reason: 'user-skip', requestedMs: 200, settledMs: 300, recovery };
    trial.output = undefined;
    trial.partialText = 'partial answer';
    trial.partialReasoning = 'partial reasoning';
    trial.exclusion = ['interrupted', 'instrumented', 'incomplete-output', 'incomplete-summary'];
    trial.options = { ...trial.options, profile: 'webgpu-wasm64-jspi-gpu-profile' };
    trial.summary = performanceReport({ outcome: 'aborted' });
    trial.summary.performance!.gpuProfile = {
      version: 1,
      source: 'webgpu-pass-timestamps',
      status: 'partial',
      observedPasses: 2,
      measuredPasses: 1,
      pendingPasses: 1,
      invalidPasses: 0,
      droppedPasses: 0,
      ungroupedPasses: 0,
      ambiguousPasses: 0,
      instrumentationErrors: 0,
      zeroDurationPasses: 0,
      totalGpuMs: 12.5,
      precision: 'browser-defined',
      rows: [{
        phase: 'decode',
        shader: 'fixture_q4_K',
        passes: 1,
        dispatches: 1,
        multiDispatchPasses: 0,
        totalGpuMs: 12.5,
        meanPassMs: 12.5,
        minimumPassMs: 12.5,
        maximumPassMs: 12.5,
        zeroDurationPasses: 0,
      }],
      nativePhases: {
        source: 'webgpu_phase_v1',
        capturedRecords: 2,
        invalidRecords: 0,
        droppedRecords: 0,
        samples: [{ route: 'full', calls: 1, syncUs: 1, prepareUs: 2, applyUs: 3, acceptUs: 4, grammarApplyUs: 2, grammarAcceptUs: 1, grammarCalls: 1 }],
        logits: [{ phase: 'decode', host: false, calls: 1, bytes: 993280, requestUs: 20 }],
      },
    };
    trial.memoryDiagnostics = {
      samples: [{ kind: 'naidan-llama-cpp-memory', instanceId: 'interrupted-core', profile: 'webgpu-wasm64-jspi-gpu-profile', checkpoint: 'generation-interrupted', capacityBytes: 65536, timestamp: 190 }],
      droppedSamples: 1,
      nativeAllocations: [],
      droppedNativeAllocations: 0,
      nativeSettings: [],
      droppedNativeSettings: 0,
    };
    const zip = await JSZip.loadAsync(await (await performanceArchive({ snapshot: source })).arrayBuffer());
    const record = JSON.parse(await zip.file('trials.jsonl')!.async('string'));
    expect(record).toMatchObject({ status: 'interrupted', interruption: trial.interruption, runtimeSegment: 0, gpuProfileCoverage: { status: 'partial', pendingPasses: 1 } });
    expect(record.summary.performance.gpuProfile).toBeUndefined();
    expect(record.gpuProfileCoverage.nativePhases).toBeUndefined();
    const output = JSON.parse(await zip.file(`outputs/${trial.id}.json`)!.async('string'));
    expect(output).toMatchObject({ status: 'interrupted', interruption: trial.interruption, partialText: 'partial answer', partialReasoning: 'partial reasoning' });
    expect(output.output).toBeUndefined();
    expect(JSON.parse(await zip.file(`memory/${trial.id}.json`)!.async('string'))).toMatchObject({ status: 'interrupted', interruption: trial.interruption, ...trial.memoryDiagnostics });
    expect(JSON.parse(await zip.file('gpu-profile.jsonl')!.async('string'))).toMatchObject({ status: 'interrupted', interruption: trial.interruption, observation: { totalGpuMs: 12.5, status: 'partial', nativePhases: trial.summary.performance!.gpuProfile.nativePhases } });
    expect(JSON.parse(await zip.file('gpu-profile-summary.json')!.async('string'))).toMatchObject([{ status: 'interrupted', interruption: trial.interruption, runtimeSegment: 0, observationStatus: 'partial' }]);
    expect(JSON.parse(await zip.file('summary.json')!.async('string'))).toEqual([]);
    const csv = await zip.file('summary.csv')!.async('string');
    expect(csv).toContain('"interrupt_requested_ms"');
    expect(csv).toContain(`"0","200","300","${recovery}",""`);
    expect(await zip.file('README.md')!.async('string')).toContain('Unsaved Worker-local data cannot be recovered');
  });

  it('keeps missing summaries unavailable after forced termination instead of inventing a zero GPU time', async () => {
    const source = snapshot(), trial = source.trials[0]!;
    trial.status = 'interrupted';
    trial.interruption = { reason: 'user-skip', requestedMs: 10, settledMs: 5010, recovery: 'new-scope' };
    trial.options = { ...trial.options, profile: 'webgpu-wasm64-jspi-gpu-profile' };
    trial.summary = undefined;
    trial.output = undefined;
    trial.exclusion = ['interrupted', 'missing-summary', 'incomplete-output', 'instrumented'];
    const zip = await JSZip.loadAsync(await (await performanceArchive({ snapshot: source })).arrayBuffer());
    const gpu = JSON.parse(await zip.file('gpu-profile.jsonl')!.async('string'));
    expect(gpu.observationStatus).toBe('missing');
    expect(gpu.observation).toBeUndefined();
    expect(gpu.status).toBe('interrupted');
    expect(JSON.parse(await zip.file('outputs/attempt_one.json')!.async('string')).partialText).toBe('answer');
  });
});

describe('Diagnostics streaming archive', () => {
  it('compresses both document and line-streamed entries', async () => {
    const blob = await performanceArchive({ snapshot: snapshot() });
    const reader = new StreamingZipReader({
      source: createBlobZipSource({ blob }),
      compressionCodec: createWebZipCompressionCodec(),
    });
    await using _cleanup = {
      async [Symbol.asyncDispose]() {
        await reader.close();
      },
    };
    const names: string[] = [];
    for await (const entry of reader.entries()) {
      expect(entry.compression).toBe('deflate');
      names.push(entry.name);
    }
    expect(names).toEqual(expect.arrayContaining(['README.md', 'trials.jsonl', 'summary.csv']));
  });

  it('validates before exposing a stream and does not mutate or reread the live snapshot', async () => {
    const source = snapshot();
    using cleanup = {
      control: new AbortController(),
      [Symbol.dispose]() {
        this.control.abort();
      },
    };
    const stream = createPerformanceArchiveStream({ snapshot: source, capturedAt: undefined, signal: cleanup.control.signal });
    source.trials[0]!.partialText = 'later modification';
    source.trials[0]!.output!.content = 'later output';
    const zip = await JSZip.loadAsync(await new Response(stream).arrayBuffer());
    expect(JSON.parse(await zip.file('outputs/attempt_one.json')!.async('string')).output.content).toBe('answer');
  });

  it('rejects an already-aborted export without creating a reader', () => {
    const control = new AbortController();
    control.abort(new DOMException('Stopped export', 'AbortError'));
    expect(() => createPerformanceArchiveStream({ snapshot: snapshot(), capturedAt: undefined, signal: control.signal })).toThrow('Stopped export');
  });

  it('cancels a backpressured producer before consuming its ZIP', async () => {
    const stream = createPerformanceArchiveStream({ snapshot: snapshot(), capturedAt: undefined, signal: new AbortController().signal });
    await expect(stream.cancel('download cancelled')).resolves.toBeUndefined();
    expect((await stream.getReader().read()).done).toBe(true);
  });

  it('propagates abort to a partially consumed archive rather than returning a truncated successful ZIP', async () => {
    const control = new AbortController();
    const reader = createPerformanceArchiveStream({ snapshot: snapshot(), capturedAt: undefined, signal: control.signal }).getReader();
    using _cleanup = {
      [Symbol.dispose]() {
        control.abort();
        reader.releaseLock();
      },
    };
    expect((await reader.read()).done).toBe(false);
    control.abort(new DOMException('Stopped export', 'AbortError'));
    await expect(reader.read()).rejects.toThrow('Stopped export');
  });

  it('retains interval coverage loss separately from complete trial records', async () => {
    const source = snapshot();
    source.execution = { startedAt: source.plan.createdAt, intervals: [], droppedIntervals: 123, visibility: [], droppedVisibilityEvents: 0 };
    const stream = createPerformanceArchiveStream({ snapshot: source, capturedAt: undefined, signal: new AbortController().signal });
    const zip = await JSZip.loadAsync(await new Response(stream).arrayBuffer());
    expect(JSON.parse(await zip.file('execution.json')!.async('string')).droppedIntervals).toBe(123);
    expect(JSON.parse(await zip.file('trials.jsonl')!.async('string')).id).toBe('attempt_one');
    expect(await zip.file('README.md')!.async('string')).toContain('droppedIntervals');
  });
});

it('streams one model and mode with local model indexes and intact trial, image, and dependency references', async () => {
  const source = snapshot();
  const modelPlan = performancePlan({ models: 2, mode: 'both' });
  source.plan = createCombinedPerformancePlan({
    ...modelPlan,
    settings: { ...modelPlan.settings, diagnostics: 'none', qwen4Comparison: 'ba', memoryPolicyVariants: ['global', 'speed-priority'] },
  });
  source.status = 'cancelled';
  source.q8KernelDiagnostic = { status: 'running', startedMs: 32, hiddenObserved: false };
  const base = source.trials[0]!;
  const inScope = source.plan.steps.filter(step => step.modelIndex === 1 && step.lane === 'standard');
  source.trials = source.plan.steps.map((step, index) => ({
    ...base,
    id: `attempt-${index}`,
    stepId: step.id,
    modelIndex: step.modelIndex,
    lane: step.lane,
    vision: step.vision,
    status: step === inScope[0] ? 'failed' : step === inScope[1] ? 'cancelled' : 'skipped',
    partialText: step.modelIndex === 1 && step.lane === 'standard' ? 'selected-output' : 'outside-output',
  }));
  source.modelErrors = [
    { modelIndex: 1, lane: 'standard', error: 'selected-error' },
    { modelIndex: 1, lane: 'gpu-profile', error: 'outside-gpu-error' },
    { modelIndex: 0, lane: 'standard', error: 'outside-model-error' },
  ];
  source.execution = {
    startedAt: source.plan.createdAt,
    intervals: source.plan.steps.map(step => ({
      kind: 'visibility-wait',
      modelIndex: step.modelIndex,
      lane: step.lane,
      memoryPolicyVariant: step.memoryPolicyVariant,
      stepId: step.id,
      startedMs: inScope.includes(step) ? 10 : 20,
      elapsedMs: 1,
      hiddenAtStart: false,
      outcome: 'completed',
    })),
    droppedIntervals: 1,
    visibility: [{ atMs: 10, hidden: true }, { atMs: 20, hidden: false }],
    droppedVisibilityEvents: 0,
  };
  const captured = captureScopedArchive({
    snapshot: source,
    selection: { modelIndex: 1, modelId: 'user/m1', kind: 'standard', status: 'partial' },
  });
  // The arrays and live status may advance after the click, before writing starts.
  source.trials.push({ ...base, id: 'later', stepId: inScope[0]!.id, modelIndex: 1 });
  source.modelErrors.push({ modelIndex: 1, error: 'later' });
  const stream = createPerformanceArchiveStream({ ...captured, capturedAt: new Date('2026-12-06'), signal: new AbortController().signal });
  const zip = await JSZip.loadAsync(await new Response(stream).arrayBuffer());
  const read = ({ name }: { name: string }) => zip.file(name)!.async('string');
  expect(JSON.parse(await read({ name: 'manifest.json' }))).toMatchObject({
    id: source.plan.id,
    status: 'cancelled',
    scope: { modelIndex: 1, modelId: 'user/m1', kind: 'standard', status: 'partial', runStatus: 'cancelled', lanes: ['standard'] },
    modelErrors: [{ modelIndex: 0, lane: 'standard', error: 'selected-error' }],
  });
  const plan: PerformanceSnapshot['plan'] = JSON.parse(await read({ name: 'plan.json' }));
  expect(plan.models).toEqual([source.plan.models[1]]);
  expect(plan.settings.memoryPolicyVariants).toEqual(['global', 'speed-priority']);
  expect(new Set(plan.steps.map(step => step.qwen4Optimization))).toEqual(new Set(['disabled', 'enabled']));
  expect(plan.steps).toEqual(inScope.map(step => {
    // JSON omits undefined optional fields.
    return JSON.parse(JSON.stringify({ ...step, modelIndex: 0 }));
  }));
  expect(plan.steps.some(step => step.vision)).toBe(true);
  const stepIds = plan.steps.map(step => step.id);
  expect(plan.steps.filter(step => step.dependsOn).every(step => stepIds.includes(step.dependsOn!))).toBe(true);
  const trials: PerformanceSnapshot['trials'] = (await read({ name: 'trials.jsonl' })).trim().split('\n').map(row => JSON.parse(row));
  expect(trials.map(trial => trial.stepId)).toEqual(stepIds);
  expect(trials.map(trial => trial.status).slice(0, 3)).toEqual(['failed', 'cancelled', 'skipped']);
  expect(trials.every(trial => trial.modelIndex === 0 && trial.lane === 'standard')).toBe(true);
  expect(Object.keys(zip.files).filter(name => name.startsWith('outputs/'))).toEqual(trials.map(trial => `outputs/${trial.id}.json`));
  for (const trial of trials) {
    expect(await read({ name: `outputs/${trial.id}.json` })).toContain('selected-output');
  }
  const execution: PerformanceSnapshot['execution'] = JSON.parse(await read({ name: 'execution.json' }));
  expect(execution?.intervals.map(interval => [interval.stepId, interval.modelIndex, interval.lane]))
    .toEqual(stepIds.map(id => [id, 0, 'standard']));
  expect(execution?.visibility).toEqual([{ atMs: 10, hidden: true }]);
  expect((await read({ name: 'gpu-profile.jsonl' })).trim()).toBe('');
  expect(zip.file('vision-fixture.json')).toBeTruthy();
  expect(zip.file('q8-kernel-diagnostic.json')).toBeNull();
});
