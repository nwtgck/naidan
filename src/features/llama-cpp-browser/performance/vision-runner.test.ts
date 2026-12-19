// @vitest-environment node
import JSZip from 'jszip';
import { describe, expect, it, vi } from 'vitest';
import { createPerformanceRunner } from './runner';
import { createCombinedPerformancePlan, createVisionPerformancePlan } from './plan';
import { performanceEnvironment, performancePlan, performanceReport } from '@/features/llama-cpp-browser/test-utils/performance.test-support';
import { LlamaCppBrowserError } from '@/features/llama-cpp-browser/types';
import type { LlamaCppBrowserService, LlamaCppPerformanceScope } from '@/features/llama-cpp-browser/service-contract';
import { snapshotSchema } from './types';
import { performanceArchive } from './archive';
import { visionAdmission } from './vision.test-support';
import { trialRates, summarizePerformance } from './summary';

function setup({ mode, models, workload, longContext, contextTokens }: {
  mode: 'standard' | 'gpu-profile', models: number, workload?: 'combined', longContext?: '16k', contextTokens?: number,
}) {
  const createPlan = workload === 'combined' ? createCombinedPerformancePlan : createVisionPerformancePlan;
  const source = performancePlan({ repeats: longContext === undefined ? 2 : 1, mode, models });
  const plan = createPlan({
    ...source,
    settings: { ...source.settings, ...(longContext === undefined ? {} : { longContext, diagnostics: 'placement' }) },
    options: { ...source.options, ...(contextTokens === undefined ? {} : { contextTokens }) },
  });
  const generate = vi.fn<LlamaCppPerformanceScope['generate']>(async ({ onSummary, onEvent }) => {
    const report = performanceReport();
    report.performance!.input = 'multimodal';
    report.performance!.sessionPreparation = { projector: generate.mock.calls.length === 1 ? 'loaded' : 'reused', releasedTextContext: false };
    onSummary({ diagnostic: report });
    await onEvent({ event: { type: 'text', text: 'shapes' } });
    return { content: 'shapes', reasoningContent: '', toolCalls: [], finishReason: 'length' };
  });
  const service = {
    listModelEntries: vi.fn<LlamaCppBrowserService['listModelEntries']>(async () => plan.models),
    runPerformanceOperation: vi.fn<LlamaCppBrowserService['runPerformanceOperation']>(async ({ options, operation, signal }) => {
      await operation({ scope: { options, workerMode: 'dedicated', signal: signal ?? new AbortController().signal, generate } });
    }),
  };
  const kernel = vi.fn();
  let hidden = false;
  const scopeFinished = vi.fn<NonNullable<Parameters<typeof createPerformanceRunner>[0]['scopeFinished']>>();
  const runner = createPerformanceRunner({
    service,
    now: () => 100,
    date: () => plan.createdAt,
    hidden: () => hidden,
    waitUntilVisible: async () => {
      hidden = false;
    },
    publish: () => {},
    runKernelDiagnostic: kernel,
    scopeFinished,
  });
  return {
    plan,
    scopeFinished,
    generate,
    service,
    kernel,
    runner,
    hide: () => {
      hidden = true;
      runner.visibilityChanged();
    },
    start: () => runner.start({ plan, environment: performanceEnvironment() }),
  };
}

describe('image workload through the ordinary generation scope', () => {
  it('preserves requested storage evidence in the ZIP and separates equal image work by mode', async () => {
    const test = setup({ mode: 'standard', models: 1 });
    test.generate.mockImplementation(async ({ onSummary, onVisionAdmission }) => {
      const selectedMode = test.generate.mock.calls.length === 3 ? 'legacy-expand' : 'retain-checked';
      const storage = { preference: selectedMode, selectedMode, contextRequestedMode: selectedMode, capability: 'available', status: 'initialized', apiVersion: 1, evidence: 'requested-policy-only', reason: 'explicit' } as const;
      const admission = visionAdmission({ decision: 'ready' });
      admission.diagnostic.storage = storage;
      onVisionAdmission?.({ admission });
      const report = performanceReport();
      report.performance!.input = 'multimodal';
      report.performance!.sessionPreparation = { projector: test.generate.mock.calls.length === 1 ? 'loaded' : 'reused', releasedTextContext: false };
      report.performance!.visionStorage = storage;
      onSummary({ diagnostic: report });
      return { content: 'answer', reasoningContent: '', toolCalls: [], finishReason: 'stop' };
    });
    await test.start();
    const snapshot = test.runner.snapshot()!;
    const warm = summarizePerformance({ snapshot }).filter(group => group.scenario === 'image-warm');
    expect(warm.map(group => group.vision?.storage?.selectedMode)).toEqual(['retain-checked', 'legacy-expand']);
    expect(warm.map(group => group.count)).toEqual([1, 1]);
    const zip = await JSZip.loadAsync(await (await performanceArchive({ snapshot })).arrayBuffer());
    const records = (await zip.file('trials.jsonl')!.async('string')).trim().split('\n').map(line => JSON.parse(line));
    expect(records[1].summary.performance.visionStorage).toMatchObject({ selectedMode: 'retain-checked', contextRequestedMode: 'retain-checked', evidence: 'requested-policy-only' });
    expect(records[2].summary.performance.visionStorage.selectedMode).toBe('legacy-expand');
    expect(await zip.file('README.md')!.async('string')).toContain('not proof of GPU BF16 residency');
  });

  it.each(['standard', 'gpu-profile'] as const)('uses identical committed Blob bytes, fresh sequences and no automatic Q8 workload: %s', async mode => {
    const test = setup({ mode, models: 1 });
    await test.start();
    expect(test.service.runPerformanceOperation).toHaveBeenCalledOnce();
    expect(test.kernel).not.toHaveBeenCalled();
    expect(test.generate).toHaveBeenCalledTimes(3);
    const images: Blob[] = [];
    for (const [call] of test.generate.mock.calls) {
      expect(call.sequence).toBe('fresh');
      expect(call.observation).toBe('vision');
      expect(call.input).toMatchObject({ debug: 'off', temperature: 0, maxTokens: 32 });
      const content = call.input.messages[0]!.content;
      expect(Array.isArray(content)).toBe(true);
      if (typeof content !== 'string' && content[0]?.type === 'image') {
        images.push(content[0].blob);
      }
    }
    expect(images).toHaveLength(3);
    expect(images[0]).toBe(images[1]);
    expect(images[1]).toBe(images[2]);
    expect(images[0]!.size).toBe(test.plan.visionFixture?.bytes);
    const snapshot = test.runner.snapshot()!;
    expect(snapshotSchema.safeParse(snapshot).success).toBe(true);
    expect(snapshot.trials.map(trial => trial.vision?.residency)).toEqual(['cold', 'warm', 'warm']);
    expect(snapshot.trials.every(trial => trial.status === 'succeeded')).toBe(true);
    expect(snapshot.trials.every(trial => trial.input.every(message => typeof message.content === 'string'))).toBe(true);
    expect(trialRates({ trial: snapshot.trials[0]! }).prefillTokensPerSecond).toBeUndefined();
    const zip = await JSZip.loadAsync(await (await performanceArchive({ snapshot })).arrayBuffer());
    expect(await zip.file('README.md')!.async('string')).toContain('targeted-vision-en-v1');
    const metadata = JSON.parse(await zip.file('vision-fixture.json')!.async('string'));
    expect(metadata).toMatchObject({ imageBytesIncluded: false, decodedRgbIdentity: 'not-observed', pureLmPrefill: 'unavailable', physicalMemoryPeak: 'unavailable' });
    expect(Object.keys(zip.files).some(path => /\.png$|\.rgb$/.test(path))).toBe(false);
    const output = await zip.file(`outputs/${snapshot.trials[0]!.id}.json`)!.async('string');
    expect(output).not.toContain('base64');
    expect(JSON.parse(output).vision).toMatchObject({ residency: 'cold' });
  });

  it('retains unsupported failures and skips remaining work without fallback', async () => {
    const test = setup({ mode: 'standard', models: 1 });
    test.generate.mockImplementationOnce(async ({ onProgress, onSummary }) => {
      onProgress?.({ progress: { phase: 'prefill', completed: 0, total: 0 } });
      onSummary({ diagnostic: performanceReport({ outcome: 'failed' }) });
      throw new LlamaCppBrowserError({ code: 'unsupported-input' });
    });
    await test.start();
    const snapshot = test.runner.snapshot()!;
    expect(test.generate).toHaveBeenCalledOnce();
    expect(snapshot.trials.map(trial => trial.status)).toEqual(['failed', 'skipped', 'skipped']);
    expect(snapshot.trials[0]).toMatchObject({ vision: { residency: 'cold' }, error: 'unsupported-input', lastProgress: { phase: 'prefill' }, summary: { performance: { outcome: 'failed' } } });
  });

  it('keeps hidden and aborted attempt evidence and does not continue the native scope', async () => {
    const test = setup({ mode: 'standard', models: 1 });
    test.generate.mockImplementationOnce(async ({ signal, onSummary }) => {
      test.hide();
      test.runner.stop();
      onSummary({ diagnostic: performanceReport({ outcome: 'aborted' }) });
      signal.throwIfAborted();
      throw new Error('unreachable');
    });
    await test.start();
    expect(test.generate).toHaveBeenCalledOnce();
    expect(test.runner.snapshot()).toMatchObject({ status: 'cancelled', trials: [expect.objectContaining({ status: 'cancelled', hiddenObserved: true, exclusion: expect.arrayContaining(['page-hidden']) }), expect.anything(), expect.anything()] });
  });
});

function setupCombined({ models, longContext, contextTokens }: { models: number, longContext?: '16k', contextTokens?: number }) {
  const test = setup({ mode: 'standard', models, workload: 'combined', longContext, contextTokens });
  const imageCounts = new Map<string, number>();
  test.generate.mockImplementation(async ({ input, sequence, observation, onSummary, onVisionAdmission }) => {
    const report = performanceReport({ reused: sequence === 'continue' ? 16 : 0 });
    if (observation === 'vision') {
      const count = imageCounts.get(input.modelId) ?? 0;
      imageCounts.set(input.modelId, count + 1);
      onVisionAdmission?.({ admission: visionAdmission({ decision: 'ready' }) });
      report.performance!.input = 'multimodal';
      report.performance!.sessionPreparation = { projector: count === 0 ? 'loaded' : 'reused', releasedTextContext: count === 0 };
    }
    onSummary({ diagnostic: report });
    return {
      content: 'answer',
      reasoningContent: '',
      toolCalls: input.tools && sequence === 'fresh' ? [{
        id: 'fixture1',
        type: 'function',
        function: { name: 'record_sample', arguments: JSON.stringify({ label: 'archive', passage: 'Text in the library archive. '.repeat(14) }) },
      }] : [],
      finishReason: 'stop',
    };
  });
  return test;
}

describe('combined text and image workload', () => {
  it('uses one scope and one archive with recognizable text and projector-residency evidence', async () => {
    const test = setupCombined({ models: 1 });
    await test.start();
    expect(test.service.runPerformanceOperation).toHaveBeenCalledOnce();
    expect(test.generate.mock.calls.slice(-3).map(([call]) => call.observation)).toEqual(['vision', 'vision', 'vision']);
    expect(test.generate.mock.calls.slice(0, -3).every(([call]) => call.observation === undefined)).toBe(true);
    expect(test.generate.mock.calls.at(-4)?.[0]).toMatchObject({ sequence: 'continue', input: { messages: expect.arrayContaining([expect.objectContaining({ role: 'tool' })]) } });
    const snapshot = snapshotSchema.parse(test.runner.snapshot());
    expect(snapshot.trials.map(trial => trial.vision?.residency)).toEqual([...Array<undefined>(11).fill(undefined), 'cold', 'warm', 'warm']);
    expect(snapshot.trials.every(trial => trial.status === 'succeeded' && trial.runtimeSegment === 0)).toBe(true);
    const zip = await JSZip.loadAsync(await (await performanceArchive({ snapshot })).arrayBuffer());
    const readme = await zip.file('README.md')!.async('string');
    expect(readme).toContain('## Combined text and image measurement');
    expect(readme).toContain('## Tool result continuation');
    expect(zip.file('vision-fixture.json')).toBeTruthy();
    const csv = (await zip.file('summary.csv')!.async('string')).trim().split('\r\n');
    expect(csv[0]).toContain('"workload","image_residency","worker_mode"');
    expect(csv[1]).toContain(',"text","","dedicated",');
    expect(csv.at(-3)).toContain(',"image","cold","dedicated",');
    expect(csv.at(-1)).toContain(',"image","warm","dedicated",');
    const scenarios = summarizePerformance({ snapshot }).map(group => group.scenario);
    expect(scenarios).toEqual(expect.arrayContaining(['short', 'image-cold', 'image-warm', 'tool-continuation']));
  });

  it.each(['missing-projector', 'native-no-vision'] as const)('keeps text and other models when image admission reports %s', async decision => {
    const test = setupCombined({ models: 2 });
    const ordinary = test.generate.getMockImplementation()!;
    test.generate.mockImplementation(async args => {
      if (args.input.modelId === 'user/m0' && args.observation === 'vision') {
        args.onVisionAdmission?.({ admission: visionAdmission({ decision }) });
        throw new LlamaCppBrowserError({ code: 'unsupported-input' });
      }
      return ordinary(args);
    });
    await test.start();
    expect(test.service.runPerformanceOperation).toHaveBeenCalledTimes(2);
    expect(test.generate.mock.calls.filter(([args]) => args.input.modelId === 'user/m0' && args.observation === 'vision')).toHaveLength(1);
    const snapshot = snapshotSchema.parse(test.runner.snapshot());
    expect(snapshot.modelErrors).toEqual([]);
    expect(snapshot.trials.filter(trial => trial.modelIndex === 0 && !trial.vision).every(trial => trial.status === 'succeeded')).toBe(true);
    expect(snapshot.trials.filter(trial => trial.modelIndex === 0 && trial.vision)).toMatchObject(Array.from({ length: 3 }, () => ({ status: 'skipped', skipReason: decision })));
    expect(snapshot.trials.filter(trial => trial.modelIndex === 1 && trial.vision).every(trial => trial.status === 'succeeded')).toBe(true);
  });

  it('preserves text measurements when the fixed image fails to load', async () => {
    const fixture = await import('./vision-fixture');
    const create = vi.spyOn(fixture, 'createVisionFixture').mockRejectedValueOnce(new Error('Image integrity check failed'));
    const test = setupCombined({ models: 2 });
    try {
      await test.start();
      expect(create).toHaveBeenCalledOnce();
      expect(test.generate.mock.calls.every(([args]) => args.observation !== 'vision')).toBe(true);
      const snapshot = snapshotSchema.parse(test.runner.snapshot());
      expect(snapshot).toMatchObject({ status: 'completed', modelErrors: [] });
      expect(snapshot.trials.filter(trial => !trial.vision).map(trial => trial.status)).toEqual(Array(22).fill('succeeded'));
      expect(snapshot.trials.filter(trial => trial.vision)).toMatchObject(Array.from({ length: 6 }, () => ({
        status: 'skipped',
        error: 'Unable to prepare image fixture (Image integrity check failed)',
        runtimeSegment: 0,
      })));
    } finally {
      create.mockRestore();
    }
  });

  it('retires a scope that rejected the tool template before starting image measurement', async () => {
    const test = setupCombined({ models: 1 });
    const ordinary = test.generate.getMockImplementation()!;
    test.generate.mockImplementation(async args => {
      if (args.input.tools) {
        throw new LlamaCppBrowserError({ code: 'template-unsupported' });
      }
      expect(test.scopeFinished).not.toHaveBeenCalled();
      return ordinary(args);
    });
    await test.start();
    expect(test.service.runPerformanceOperation).toHaveBeenCalledTimes(2);
    expect(test.scopeFinished).toHaveBeenCalledExactlyOnceWith({
      scope: { modelIndex: 0, lane: 'standard', finishedSteps: test.plan.steps.length, hasEvidence: true },
    });
    expect(test.generate.mock.calls.filter(([args]) => args.input.tools)).toHaveLength(1);
    const snapshot = snapshotSchema.parse(test.runner.snapshot());
    expect(snapshot.modelErrors).toEqual([]);
    expect(snapshot.trials.filter(trial => trial.skipReason === 'tool-template-unsupported')).toHaveLength(2);
    expect(snapshot.trials.at(-3)).toMatchObject({ status: 'succeeded', runtimeSegment: 1, vision: { residency: 'cold' }, warnings: ['runtime-restarted'] });
    expect(snapshot.trials.at(-1)).toMatchObject({ status: 'succeeded', runtimeSegment: 1, vision: { residency: 'warm' }, exclusion: [] });
  });

  it('measures images in a fresh scope after a text prompt exceeds the context', async () => {
    const test = setupCombined({ models: 1 });
    const ordinary = test.generate.getMockImplementation()!;
    const long = test.plan.steps.find(step => step.scenario === 'long')!;
    test.generate.mockImplementation(async args => {
      if (args.input.messages.at(-1)?.content === long.prompt) {
        throw new LlamaCppBrowserError({ code: 'context-full' });
      }
      return ordinary(args);
    });
    await test.start();
    expect(test.service.runPerformanceOperation).toHaveBeenCalledTimes(2);
    const snapshot = snapshotSchema.parse(test.runner.snapshot());
    expect(snapshot.trials.find(trial => trial.stepId === long.id)).toMatchObject({
      status: 'failed',
      error: 'context-full',
      runtimeSegment: 0,
    });
    expect(snapshot.modelErrors).toHaveLength(1);
    const images = snapshot.trials.filter(trial => trial.vision);
    expect(images).toHaveLength(3);
    expect(images.every(trial => trial.status === 'succeeded' && trial.runtimeSegment === 1)).toBe(true);
    expect(images[0]?.warnings).toContain('runtime-restarted');
  });

  it.each([8192, 24576])('records an oversized 16K fixture and continues independent text and images with requested context %i', async contextTokens => {
    const test = setupCombined({ models: 1, longContext: '16k', contextTokens });
    const ordinary = test.generate.getMockImplementation()!;
    const long = test.plan.steps.find(step => step.promptFixture !== undefined)!;
    test.generate.mockImplementation(async args => {
      if (args.input.messages.at(-1)?.content === long.prompt) {
        const report = performanceReport({ outcome: 'failed' });
        report.performance!.contextTokens = 8192;
        args.onSummary({ diagnostic: report });
        throw new LlamaCppBrowserError({ code: 'context-full' });
      }
      return ordinary(args);
    });
    await test.start();
    expect(test.service.runPerformanceOperation).toHaveBeenCalledTimes(2);
    const snapshot = snapshotSchema.parse(test.runner.snapshot());
    expect(snapshot.status).toBe('completed');
    expect(snapshot.modelErrors).toEqual([]);
    const index = test.plan.steps.indexOf(long);
    expect(snapshot.trials.map(trial => trial.stepId)).toEqual(test.plan.steps.map(step => step.id));
    expect(snapshot.trials[index]).toMatchObject({
      status: 'failed',
      error: 'context-full',
      runtimeSegment: 0,
      summary: { performance: { contextTokens: 8192 } },
    });
    expect(snapshot.trials[index + 1]?.warnings).toContain('runtime-restarted');
    expect(snapshot.trials.slice(index + 1).every(trial => trial.status === 'succeeded' && trial.runtimeSegment === 1)).toBe(true);
    expect(test.plan.steps.slice(index + 1).map(step => step.scenario)).toEqual(['short', 'placement', 'tool-call', 'tool-continuation', 'initial', 'short']);
  });

  it('keeps remaining images skipped when the image itself exceeds the context', async () => {
    const test = setupCombined({ models: 1 });
    const ordinary = test.generate.getMockImplementation()!;
    test.generate.mockImplementation(async args => {
      if (args.observation === 'vision') {
        throw new LlamaCppBrowserError({ code: 'context-full' });
      }
      return ordinary(args);
    });
    await test.start();
    expect(test.service.runPerformanceOperation).toHaveBeenCalledOnce();
    const snapshot = snapshotSchema.parse(test.runner.snapshot());
    expect(snapshot.trials.filter(trial => trial.vision).map(trial => trial.status)).toEqual(['failed', 'skipped', 'skipped']);
  });
});

it('records an explicit native skip and proceeds to other models without counting it as a successful image run', async () => {
  const test = setup({ mode: 'standard', models: 2 });
  test.generate.mockImplementationOnce(async ({ onVisionAdmission }) => {
    onVisionAdmission?.({ admission: visionAdmission({ decision: 'missing-projector' }) });
    throw new LlamaCppBrowserError({ code: 'unsupported-input' });
  });
  await test.start();
  const result = test.runner.snapshot()!;
  expect(result.trials.map(trial => trial.status)).toEqual(['skipped', 'skipped', 'skipped', 'succeeded', 'succeeded', 'succeeded']);
  expect(result.trials.slice(0, 3).every(trial => trial.skipReason === 'missing-projector')).toBe(true);
  expect(result.trials[0]?.visionAdmission).toMatchObject({ status: 'skipped', reason: 'missing-projector' });
  expect(result.modelErrors).toHaveLength(0);
  expect(test.generate).toHaveBeenCalledTimes(4);
});

it('does not count a reloaded projector after an interrupted cold request as warm', async () => {
  const test = setup({ mode: 'standard', models: 1 });
  test.generate.mockImplementationOnce(async ({ signal, onSummary }) => {
    const current = test.runner.snapshot()!.trials.at(-1)!;
    test.runner.interruptCurrent({ trialId: current.id });
    onSummary({ diagnostic: performanceReport({ outcome: 'aborted' }) });
    signal.throwIfAborted();
    throw new Error('unreachable');
  });
  test.generate.mockImplementationOnce(async ({ onVisionAdmission, onSummary }) => {
    const admission = visionAdmission({ decision: 'ready' });
    admission.diagnostic.rows.push({ ordinal: 1, observedMs: 0, event: 'operation-start', stage: 'projector-load' });
    onVisionAdmission?.({ admission });
    const report = performanceReport();
    report.performance!.sessionPreparation = { projector: 'reused', releasedTextContext: false };
    onSummary({ diagnostic: report });
    return { content: 'answer', reasoningContent: '', toolCalls: [], finishReason: 'stop' };
  });
  await test.start();
  const trial = test.runner.snapshot()!.trials[1]!;
  expect(test.service.runPerformanceOperation).toHaveBeenCalledTimes(2);
  expect(trial).toMatchObject({ status: 'succeeded', runtimeSegment: 1, vision: { residency: 'warm' } });
  expect(trial.warnings).toContain('runtime-restarted');
  expect(trial.exclusion).toContain('residency-unconfirmed');
});
