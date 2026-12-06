import { combinedProtocol, visionProtocol } from './vision-plan';
import { optionsForLane, performanceLanes, q2PlacementForLane } from './plan';
import { nanoid } from 'nanoid';
import { MeasurementWorkerReleaseError, type LlamaCppBrowserService } from '@/features/llama-cpp-browser/service-contract';
import { type GenerateInput, type RuntimeOptions, errorCode, RuntimeControlTimeoutError } from '@/features/llama-cpp-browser/types';
import { matchesPlannedSampling, maximumExecutionIntervals, planSchema, qwen4OptimizationArms, type PerformanceSnapshot, type PerformanceStep, type PerformanceTrial } from './types';
import type { Q8DiagnosticClient } from './q8-diagnostic-worker-types';
import { q8DiagnosticWorkerResultSchema } from './q8-diagnostic-worker-types';
import { q8KernelBenchmarkProgressSchema } from './q8-kernel-schema';
import { performanceTools, toolCallForContinuation } from './tool-continuation';
import { swaCacheModeForLane } from './swa-cache';
import { observedQwen4Optimization } from './model-execution';
import { selectLongPrefillMicrobatch } from './prefill-microbatch-probe';
import type { FinishedPerformanceScope } from './scoped-export';

function scopeKey({ modelIndex, lane, qwen4Optimization, memoryPolicyVariant, gpuProfileProduction }: {
  modelIndex: number, lane?: PerformanceStep['lane'], qwen4Optimization?: PerformanceStep['qwen4Optimization'],
  memoryPolicyVariant?: PerformanceStep['memoryPolicyVariant'], gpuProfileProduction?: PerformanceStep['gpuProfileProduction'],
}): string {
  return `${modelIndex}/${lane ?? 'standard'}/${qwen4Optimization ?? ''}/${memoryPolicyVariant ?? ''}/${gpuProfileProduction ? 'production' : ''}`;
}

/** No chat store, alternate inference loop, rendering or archive work here. */
export function createPerformanceRunner({ service, now, date, hidden, waitUntilVisible, publish, runKernelDiagnostic, scopeFinished }: {
  service: Pick<LlamaCppBrowserService, 'runPerformanceOperation' | 'listModelEntries'>,
  now: () => number, date: () => string, hidden: () => boolean,
  waitUntilVisible: ({ signal }: { signal: AbortSignal }) => Promise<void>,
  publish: ({ snapshot, current }: { snapshot: PerformanceSnapshot, current: PerformanceTrial | undefined }) => void,
  runKernelDiagnostic: Q8DiagnosticClient['run'] | undefined,
  scopeFinished?: ({ scope }: { scope: FinishedPerformanceScope }) => void,
}) {
  let controller: AbortController | undefined;
  let snapshot: PerformanceSnapshot | undefined;
  let current: PerformanceTrial | undefined;
  let archiveExportActive = false;
  const trialsByStep = new Map<string, PerformanceTrial>();
  let runStarted: number | undefined;
  // A stale click is bound to an attempt ID, never to whichever request is next.
  let activeAttempt: { trialId: string, started: number, control: AbortController } | undefined;
  const notify = () => {
    if (snapshot) {
      publish({ snapshot, current });
    }
  };
  const skip = ({ step, options, error, skipReason, runtimeSegment }: { step: PerformanceStep, options: RuntimeOptions, error: string, skipReason?: PerformanceTrial['skipReason'], runtimeSegment?: number }): void => {
    const trial: PerformanceTrial = {
      id: nanoid(),
      stepId: step.id,
      modelIndex: step.modelIndex,
      lane: step.lane ?? 'standard',
      ...(runtimeSegment === undefined ? {} : { runtimeSegment }),
      status: 'skipped',
      startedAt: date(),
      input: [],
      vision: step.vision,
      options,
      partialText: '',
      partialReasoning: '',
      receivedEvents: 0,
      hiddenObserved: hidden(),
      error,
      skipReason,
      warnings: [],
      exclusion: [skipReason ? 'dependency-unavailable' : 'failed'],
    };
    snapshot?.trials.push(trial);
    trialsByStep.set(step.id, trial);
  };
  return {
    snapshot: () => snapshot,
    beginArchiveExport(): void {
      archiveExportActive = true;
      if (current?.status === 'running' && !current.exclusion.includes('archive-export-overlap')) {
        current.exclusion.push('archive-export-overlap');
      }
      const kernel = snapshot?.q8KernelDiagnostic;
      if (kernel && kernel.elapsedMs === undefined) {
        kernel.archiveExportOverlap = true;
      }
    },
    endArchiveExport(): void {
      archiveExportActive = false;
    },
    stop(): void {
      controller?.abort();
    },
    canInterruptCurrent({ trialId }: { trialId: string }): boolean {
      return !!activeAttempt && activeAttempt.trialId === trialId && current?.id === trialId && current.status === 'running'
        && !current.interruption && !activeAttempt.control.signal.aborted && !controller?.signal.aborted;
    },
    interruptCurrent({ trialId }: { trialId: string }): boolean {
      const attempt = activeAttempt;
      if (!attempt || attempt.trialId !== trialId || current?.id !== trialId || current.status !== 'running'
        || current.interruption || attempt.control.signal.aborted || controller?.signal.aborted) {
        return false;
      }
      current.interruption = { reason: 'user-skip', requestedMs: Math.max(0, now() - attempt.started), recovery: 'pending' };
      attempt.control.abort();
      notify();
      return true;
    },
    visibilityChanged(): void {
      if (current && hidden()) {
        current.hiddenObserved = true;
      }
      if (snapshot?.q8KernelDiagnostic?.status === 'running' && hidden()) {
        snapshot.q8KernelDiagnostic.hiddenObserved = true;
      }
      if (controller && runStarted !== undefined && snapshot?.execution) {
        const execution = snapshot.execution;
        if (execution.visibility.length < 256) {
          execution.visibility.push({ atMs: Math.max(0, now() - runStarted), hidden: hidden() });
        } else {
          execution.droppedVisibilityEvents++;
        }
      }
      notify();
    },
    async start({ plan: inputPlan, environment }: { plan: PerformanceSnapshot['plan'], environment: PerformanceSnapshot['environment'] }): Promise<void> {
      if (controller) {
        throw new Error('Measurement already running');
      }
      const plan = planSchema.parse(inputPlan);
      const control = new AbortController();
      controller = control;
      runStarted = now();
      const started = runStarted;
      const execution: NonNullable<PerformanceSnapshot['execution']> = {
        startedAt: date(),
        intervals: [],
        droppedIntervals: 0,
        visibility: [{ atMs: 0, hidden: hidden() }],
        droppedVisibilityEvents: 0,
      };
      const elapsed = () => Math.max(0, now() - started);
      // Orchestration intervals are not GPU timings. All clocks here are outside
      // token callbacks and keep hidden-page waiting separate from native work.
      const interval = ({ kind, modelIndex, stepId, lane, runtimeSegment, memoryPolicyVariant }: { kind: typeof execution.intervals[number]['kind'], modelIndex: number, stepId?: string, lane?: PerformanceStep['lane'], runtimeSegment?: number, memoryPolicyVariant?: PerformanceStep['memoryPolicyVariant'] }) => {
        const start = elapsed(), hiddenAtStart = hidden();
        return ({ outcome }: { outcome: typeof execution.intervals[number]['outcome'] }) => {
          if (execution.intervals.length < maximumExecutionIntervals) {
            execution.intervals.push({ kind, modelIndex, stepId, lane, runtimeSegment, ...(memoryPolicyVariant === undefined ? {} : { memoryPolicyVariant }), startedMs: start, elapsedMs: Math.max(0, elapsed() - start), hiddenAtStart, outcome });
          } else {
            execution.droppedIntervals = (execution.droppedIntervals ?? 0) + 1;
          }
        };
      };
      const visible = async ({ modelIndex, stepId, lane, runtimeSegment, memoryPolicyVariant }: { modelIndex: number, stepId?: string, lane?: PerformanceStep['lane'], runtimeSegment?: number, memoryPolicyVariant?: PerformanceStep['memoryPolicyVariant'] }) => {
        const finish = interval({ kind: 'visibility-wait', modelIndex, stepId, lane, runtimeSegment, memoryPolicyVariant });
        let outcome: typeof execution.intervals[number]['outcome'] = 'completed';
        try {
          await waitUntilVisible({ signal: control.signal });
        } catch (error) {
          outcome = control.signal.aborted ? 'cancelled' : 'failed';
          throw error;
        } finally {
          finish({ outcome });
        }
      };
      snapshot = { plan, environment, status: 'running', trials: [], modelErrors: [], execution };
      const activeSnapshot = snapshot;
      trialsByStep.clear();
      const stepsByLane = new Map<string, PerformanceStep[]>();
      for (const step of plan.steps) {
        const key = scopeKey(step);
        const steps = stepsByLane.get(key) ?? [];
        steps.push(step);
        stepsByLane.set(key, steps);
      }
      notify();
      try {
        let pendingImage: Promise<Blob> | undefined;
        control.signal.throwIfAborted();
        const lanes = performanceLanes({ mode: plan.settings.mode, q2Placement: plan.settings.q2Placement, swaCache: plan.settings.swaCache });
        const arms = qwen4OptimizationArms({ order: plan.settings.qwen4Comparison });
        const scopes = (plan.settings.memoryPolicyVariants ?? [undefined]).flatMap(memoryPolicyVariant =>
          plan.models.flatMap((model, modelIndex) => lanes.flatMap(lane =>
            arms.flatMap(qwen4Optimization => {
              const normal = { modelIndex, model, lane, qwen4Optimization, memoryPolicyVariant, gpuProfileProduction: undefined };
              const production = { ...normal, gpuProfileProduction: true as const };
              return stepsByLane.has(scopeKey(production)) ? [normal, production] : [normal];
            }))));
        for (const { modelIndex, model, lane, qwen4Optimization, memoryPolicyVariant, gpuProfileProduction } of scopes) {
          if (control.signal.aborted) {
            break;
          }
          const steps = stepsByLane.get(scopeKey({ modelIndex, lane, qwen4Optimization, memoryPolicyVariant, gpuProfileProduction })) ?? [];
          const options = optionsForLane({ plan, lane, qwen4Optimization, memoryPolicyVariant });
          const q2Placement = q2PlacementForLane({ lane });
          const swaCacheMode = swaCacheModeForLane({ lane });
          const comparison = q2Placement !== undefined || swaCacheMode !== undefined || qwen4Optimization !== undefined || memoryPolicyVariant !== undefined;
          const modelErrorCount = activeSnapshot.modelErrors.length;
          let runtimeSegment = 0;
          let remaining = steps;
          let resuming: PerformanceTrial | undefined;
          let modelSkip: 'missing-projector' | 'native-no-vision' | undefined;
          let toolSkip: 'tool-template-unsupported' | undefined;
          // Never call generate again on a failed scope. Recovery re-enters the
          // existing service only AFTER it retires the Worker and releases its lane.
          while (remaining.length && !control.signal.aborted) {
            let interrupted: PerformanceTrial | undefined;
            let textContextFull = false;
            let longContextFull = false;
            let restartAfterMemoryFailure = false;
            let restartAfterMicrobatchFailure = false;
            try {
              await visible({ modelIndex, lane, runtimeSegment, memoryPolicyVariant });
              control.signal.throwIfAborted();
              const inventory = interval({ kind: 'model-inventory', modelIndex, lane, runtimeSegment, memoryPolicyVariant });
              const stored = await service.listModelEntries({ signal: control.signal }).then(value => {
                inventory({ outcome: 'completed' });
                return value;
              }, error => {
                inventory({ outcome: control.signal.aborted ? 'cancelled' : 'failed' });
                throw error;
              });
              control.signal.throwIfAborted();
              const matching = stored.filter(entry => entry.modelId === model.modelId);
              if (matching.length !== 1 || matching[0]?.size !== model.size || matching[0]?.importedAt !== model.importedAt) {
                throw new Error('Selected model inventory changed');
              }
              const acquired = interval({ kind: 'model-acquire', modelIndex, lane, runtimeSegment, memoryPolicyVariant });
              let entered = false;
              let release: ReturnType<typeof interval> | undefined;
              let operationOutcome: typeof execution.intervals[number]['outcome'] = 'completed';
              try {
                await service.runPerformanceOperation({
                  options,
                  ...(plan.settings.workerMode === undefined ? {} : { workerMode: plan.settings.workerMode }),
                  signal: control.signal,
                  operation: async ({ scope }) => {
                    entered = true;
                    acquired({ outcome: 'completed' });
                    if (resuming?.interruption) {
                      resuming.interruption.recovery = 'new-scope';
                      resuming = undefined;
                    }
                    let firstInScope = true;
                    // Service cancellation must also interrupt visibility waits, not
                    // only a currently running native call. Detach before the service
                    // aborts its scope during ordinary end-of-model cleanup.
                    const abortOperation = () => control.abort();
                    scope.signal.addEventListener('abort', abortOperation, { once: true });
                    if (scope.signal.aborted) {
                      abortOperation();
                    }
                    try {
                      for (const step of remaining) {
                        if (control.signal.aborted) {
                          break;
                        }
                        await visible({ modelIndex, stepId: step.id, lane, runtimeSegment, memoryPolicyVariant });
                        control.signal.throwIfAborted();
                        const probe = step.prefillMicrobatch;
                        if (probe) {
                          switch (probe.stage) {
                          case 'long-candidate':
                            if (probe.width !== selectLongPrefillMicrobatch({ steps, trialsByStep, runtimeSegment })) {
                              skip({ step, options: scope.options, error: 'The screening run did not select this width for the long fixture', skipReason: 'prefill-microbatch-not-selected', runtimeSegment });
                              notify();
                              continue;
                            }
                            break;
                          case 'screen': case 'long-reference': break;
                          default: {
                            const exhaustive: never = probe.stage;
                            throw new Error(String(exhaustive));
                          }
                          }
                        }
                        let image: Blob | undefined;
                        if (step.vision) {
                          try {
                            pendingImage ??= import('./vision-fixture').then(({ createVisionFixture }) => createVisionFixture());
                            image = await pendingImage;
                          } catch (error) {
                            control.signal.throwIfAborted();
                            const message = error instanceof Error ? error.message : String(error);
                            skip({ step, options: scope.options, error: `Unable to prepare image fixture (${message})`, runtimeSegment });
                            notify();
                            continue;
                          }
                          control.signal.throwIfAborted();
                        }
                        const parent = step.dependsOn === undefined ? undefined : trialsByStep.get(step.dependsOn);
                        const toolWorkload = step.scenario === 'tool-call' || step.scenario === 'tool-continuation';
                        const tools = toolWorkload ? performanceTools : undefined;
                        let messages: PerformanceTrial['input'] = [{ role: 'user', content: step.prompt }];
                        if (step.dependsOn !== undefined) {
                          const output = parent?.output;
                          if (!parent || parent.status !== 'succeeded' || (parent.runtimeSegment ?? 0) !== runtimeSegment || !output) {
                            skip({ step, options: scope.options, error: 'Continuation preparation did not produce a usable response in this runtime segment', skipReason: parent?.status === 'succeeded' && (parent.runtimeSegment ?? 0) !== runtimeSegment ? 'dependency-runtime-reset' : undefined });
                            notify();
                            continue;
                          }
                          switch (step.scenario) {
                          case 'tool-continuation': {
                            const call = toolCallForContinuation({ output });
                            if (!call) {
                              skip({ step, options: scope.options, error: 'Model did not complete the requested tool call with usable arguments', skipReason: 'no-usable-tool-call' });
                              notify();
                              continue;
                            }
                            messages = [
                              ...parent.input,
                              { role: 'assistant', content: output.content, ...(output.reasoningContent ? { reasoning_content: output.reasoningContent } : {}), tool_calls: [call] },
                              { role: 'tool', content: step.prompt, tool_call_id: call.id, name: call.function.name },
                            ];
                            break;
                          }
                          case 'initial': case 'short': case 'long': case 'continuation': case 'placement': case 'tool-call':
                            if (output.toolCalls.length || (!output.content && !output.reasoningContent)) {
                              skip({ step, options: scope.options, error: 'Continuation preparation did not produce a usable response in this runtime segment' });
                              notify();
                              continue;
                            }
                            messages = [...parent.input, { role: 'assistant', content: output.content, reasoning_content: output.reasoningContent }, { role: 'user', content: step.prompt }];
                            break;
                          default: {
                            const exhaustive: never = step.scenario;
                            throw new Error(String(exhaustive));
                          }
                          }
                        }
                        const trial: PerformanceTrial = {
                          id: nanoid(),
                          stepId: step.id,
                          modelIndex,
                          lane,
                          status: 'running',
                          workerMode: scope.workerMode,
                          runtimeSegment,
                          startedAt: date(),
                          startedMs: elapsed(),
                          input: messages,
                          ...(tools === undefined ? {} : { tools }),
                          vision: step.vision,
                          options: { ...scope.options },
                          partialText: '',
                          partialReasoning: '',
                          receivedEvents: 0,
                          hiddenObserved: hidden() || Boolean(parent?.hiddenObserved),
                          warnings: runtimeSegment > 0 && firstInScope ? ['runtime-restarted'] : [],
                          exclusion: archiveExportActive ? ['archive-export-overlap'] : [],
                        };
                        if (parent?.output?.finishReason !== undefined && parent.output.finishReason !== 'stop') {
                          trial.warnings.push('incomplete-parent');
                        }
                        firstInScope = false;
                        activeSnapshot.trials.push(trial);
                        trialsByStep.set(step.id, trial);
                        current = trial;
                        const started = now();
                        let lastDelivery: number | undefined;
                        let accepting = true;
                        let timedOut = false;
                        const local = new AbortController();
                        const abort = () => local.abort();
                        const sources = [...new Set([control.signal, scope.signal])];
                        for (const signal of sources) {
                          signal.addEventListener('abort', abort, { once: true });
                          if (signal.aborted) {
                            abort();
                          }
                        }
                        const timer = setTimeout(() => {
                          if (!local.signal.aborted) {
                            timedOut = true;
                            local.abort();
                            notify();
                          }
                        }, plan.settings.timeoutMs);
                        const observation = (() => {
                          if (step.vision) {
                            return 'vision' as const;
                          }
                          switch (step.scenario) {
                          case 'placement': return 'placement' as const;
                          case 'initial': case 'short': case 'long': case 'continuation': case 'tool-call': case 'tool-continuation': return undefined;
                          default: {
                            const exhaustive: never = step.scenario;
                            throw new Error(String(exhaustive));
                          }
                          }
                        })();
                        const input: Omit<GenerateInput, 'options'> = {
                          modelId: model.modelId,
                          messages: image ? [{ role: 'user', content: [{ type: 'image', blob: image }, { type: 'text', text: step.prompt }] }] : messages,
                          ...(tools === undefined ? {} : { tools }),
                          debug: 'off',
                          temperature: step.sampling?.temperature ?? 0,
                          topP: step.sampling?.topP ?? 1,
                          maxTokens: step.maxTokens,
                          presencePenalty: 0,
                          frequencyPenalty: 0,
                          stop: [],
                        };
                        activeAttempt = { trialId: trial.id, started, control: local };
                        try {
                          notify();
                          // The first publish may already request interruption.
                          local.signal.throwIfAborted();
                          const promptLookup = (() => {
                            switch (step.promptLookup) {
                            case 'verify': case 'verify-wide': return step.promptLookup;
                            case 'baseline': case undefined: return undefined;
                            default: {
                              const exhaustive: never = step.promptLookup;
                              throw new Error(String(exhaustive));
                            }
                            }
                          })();
                          trial.output = await scope.generate({
                            input,
                            ...(q2Placement === undefined ? {} : { q2Placement }),
                            ...(swaCacheMode === undefined ? {} : { swaCacheMode }),
                            ...(promptLookup === undefined ? {} : { promptLookup }),
                            ...(step.sampling === undefined ? {} : { samplingSeed: step.sampling.seed }),
                            ...(probe === undefined ? {} : { prefillMicrobatchWidth: probe.width }),
                            ...(gpuProfileProduction ? { gpuProfileProduction } : {}),
                            sequence: step.sequence,
                            observation,
                            onVisionAdmission: ({ admission }) => {
                              trial.visionAdmission = admission;
                              switch (admission.status) {
                              case 'ready': case 'failed': break;
                              case 'skipped': modelSkip = admission.reason;
                                break;
                              default: {
                                const exhaustive: never = admission;
                                throw new Error(String(exhaustive));
                              }
                              }
                            },
                            signal: local.signal,
                            onProgress: ({ progress }) => {
                              if (!accepting) {
                                return;
                              }
                              trial.lastProgress = { ...progress };
                              trial.lastProgressMs = Math.max(0, now() - started);
                            },
                            onMemoryDiagnostics: ({ memory }) => {
                              if (accepting) {
                                trial.memoryDiagnostics = memory;
                              }
                            },
                            onQwen4Optimization: ({ optimization }) => {
                              if (accepting) {
                                trial.qwen4Optimization = optimization;
                              }
                            },
                            onSummary: ({ diagnostic }) => {
                              if (accepting) {
                                trial.summary = diagnostic;
                              }
                            },
                            onEvent: ({ event }) => {
                              if (!accepting) {
                                return;
                              }
                              const elapsed = Math.max(0, now() - started);
                              trial.receivedEvents++;
                              switch (event.type) {
                              case 'text': case 'reasoning': {
                                if (!event.text.length) {
                                  return;
                                }
                                trial.firstReceivedMs ??= elapsed;
                                if (lastDelivery !== undefined) {
                                  trial.maximumDeliveryGapMs = Math.max(trial.maximumDeliveryGapMs ?? 0, elapsed - lastDelivery);
                                }
                                lastDelivery = elapsed;
                                switch (event.type) {
                                case 'text': trial.firstTextMs ??= elapsed;
                                  trial.partialText += event.text;
                                  break;
                                case 'reasoning': trial.firstReasoningMs ??= elapsed;
                                  trial.partialReasoning += event.text;
                                  break;
                                default: {
                                  const exhaustive: never = event;
                                  throw new Error(String(exhaustive));
                                }
                                }
                                break;
                              }
                              case 'generation_metrics': case 'tool_call_start': case 'tool_call_draft': case 'tool_call': break;
                              default: {
                                const exhaustive: never = event;
                                throw new Error(String(exhaustive));
                              }
                              }
                            // The view samples current at a low rate. No reactive full
                            // result replacement or awaited UI work on each delivery.
                            },
                          });
                          local.signal.throwIfAborted();
                          trial.status = 'succeeded';
                        } catch (error) {
                          const code = errorCode({ error });
                          restartAfterMicrobatchFailure = probe !== undefined && !local.signal.aborted;
                          textContextFull = !step.vision && code === 'context-full' && !local.signal.aborted;
                          longContextFull = textContextFull && step.promptFixture !== undefined;
                          if (toolWorkload && code === 'template-unsupported' && !local.signal.aborted) {
                            toolSkip = 'tool-template-unsupported';
                          }
                          const skipReason = modelSkip ?? toolSkip ?? (gpuProfileProduction && code === 'unsupported-input' ? 'gpu-production-profile-unavailable' : undefined);
                          trial.status = control.signal.aborted ? 'cancelled' : trial.interruption ? 'interrupted' : skipReason ? 'skipped' : 'failed';
                          if (skipReason) {
                            trial.skipReason = skipReason;
                          }
                          trial.error = skipReason ?? (timedOut ? 'trial-timeout' : code);
                          if (trial.interruption) {
                            interrupted = trial;
                            trial.exclusion.push('interrupted');
                          } else {
                            trial.exclusion.push('failed');
                          }
                          throw error;
                        } finally {
                          accepting = false;
                          clearTimeout(timer);
                          for (const signal of sources) {
                            signal.removeEventListener('abort', abort);
                          }
                          trial.elapsedMs = Math.max(0, now() - started);
                          if (trial.interruption) {
                            trial.interruption.settledMs = trial.elapsedMs;
                          }
                          trial.hiddenObserved ||= hidden();
                          if (trial.hiddenObserved) {
                            trial.exclusion.push('page-hidden');
                          }
                          if (observation === 'placement' || lane === 'gpu-profile') {
                            trial.exclusion.push('instrumented');
                          }
                          const metrics = trial.summary?.performance;
                          const gpuStatus = metrics?.gpuProfile?.status;
                          switch (lane) {
                          case 'standard': case 'q2-baseline': case 'q2-gpu': case 'swa-full': case 'swa-compact': break;
                          case 'gpu-profile':
                            switch (gpuStatus) {
                            case undefined: case 'unavailable': trial.warnings.push('gpu-profile-missing');
                              break;
                            case 'partial': trial.warnings.push('gpu-profile-incomplete');
                              break;
                            case 'complete': break;
                            default: {
                              const exhaustive: never = gpuStatus;
                              void exhaustive;
                            }
                            }
                            break;
                          default: {
                            const exhaustive: never = lane;
                            void exhaustive;
                          }
                          }
                          switch (observation) {
                          case 'placement': {
                            const census = metrics?.backendCensus;
                            if (!census?.observedNodes) {
                              trial.warnings.push('placement-missing');
                            }
                            const capability = census?.capability;
                            switch (capability) {
                            case 'tensor-layout-only': trial.warnings.push('placement-layout-only');
                              break;
                            case 'synchronous_direct_exports_v3': case 'legacy-synchronous-getters': case 'synchronous-leaf-bindings-v1': case undefined: break;
                            default: {
                              const exhaustive: never = capability;
                              void exhaustive;
                            }
                            }
                            const completion = census?.decodeCompletionTiming;
                            if (census && (census.errors > 0 || census.droppedNodes > 0 || completion && (
                              completion.errors > 0 || completion.skippedNodes > 0 || completion.unattributedNodes > 0 ||
                            completion.unfinishedNodes > 0 || completion.timedNodes !== completion.requestedNodes
                            ))) {
                              trial.warnings.push('placement-incomplete');
                            }
                            break;
                          }
                          case 'vision': case undefined: break;
                          default: {
                            const exhaustive: never = observation;
                            void exhaustive;
                          }
                          }
                          if (!metrics) {
                            trial.exclusion.push('missing-summary');
                          } else {
                            switch (metrics.outcome) {
                            case 'completed': break;
                            case 'aborted': case 'failed': trial.exclusion.push('incomplete-summary');
                              break;
                            default: {
                              const exhaustive: never = metrics.outcome;
                              void exhaustive;
                            }
                            }
                          }
                          if (metrics?.outcome === 'completed'
                            && (step.promptLookup === 'verify' || step.promptLookup === 'verify-wide')
                            && metrics.promptLookup?.enabled !== true) {
                            trial.exclusion.push('prompt-lookup-unavailable');
                          }
                          if (qwen4Optimization !== undefined && trial.status === 'succeeded') {
                            const observed = observedQwen4Optimization({ summary: trial.summary });
                            if (observed?.requested !== qwen4Optimization || observed.selected !== qwen4Optimization) {
                              trial.exclusion.push('qwen4-optimization-unconfirmed');
                            }
                          }
                          if (trial.status === 'succeeded' && !matchesPlannedSampling({ planned: step.sampling, observed: metrics?.sampling })) {
                            trial.exclusion.push('sampling-unconfirmed');
                          }
                          const admissionObservation = trial.visionAdmission?.diagnostic;
                          if (step.vision?.residency === 'warm' && (metrics?.sessionPreparation?.projector !== 'reused'
                            || admissionObservation?.captureStatus !== 'observed'
                            || admissionObservation.rows.some(row => row.stage === 'projector-load'))) {
                            trial.warnings.push('vision-residency-unconfirmed');
                            trial.exclusion.push('residency-unconfirmed');
                          }
                          if (step.sequence === 'fresh' && metrics?.reusedTokens !== undefined && metrics.reusedTokens !== 0) {
                            trial.exclusion.push('unexpected-reuse');
                          }
                          if (!trial.output) {
                            trial.exclusion.push('incomplete-output');
                          }
                          activeAttempt = undefined;
                          current = undefined;
                          // End the measured interval before reading metadata from
                          // this Worker. In particular, never sample on the token path.
                          if (trial.status === 'succeeded' && trial.output !== undefined && scope.readTrialResidentMemory && !control.signal.aborted && !scope.signal.aborted) {
                            notify();
                            try {
                              const memory = await scope.readTrialResidentMemory({ output: trial.output });
                              if (memory !== undefined && !control.signal.aborted && !scope.signal.aborted) {
                                trial.residentMemory = memory;
                              }
                            } catch (error) {
                              if (error instanceof RuntimeControlTimeoutError) {
                                trial.warnings.push('memory-worker-unresponsive');
                                restartAfterMemoryFailure = true;
                              }
                              // Missing diagnostics cannot invalidate a timed result.
                            }
                          }
                          notify();
                        }
                        if (restartAfterMemoryFailure) {
                          break;
                        }
                      }
                    } finally {
                      scope.signal.removeEventListener('abort', abortOperation);
                      release = interval({ kind: 'model-release', modelIndex, lane, runtimeSegment, memoryPolicyVariant });
                    }
                  },
                });
              } catch (error) {
                operationOutcome = control.signal.aborted ? 'cancelled' : interrupted && errorCode({ error }) === 'aborted' ? 'interrupted' : 'failed';
                if (error instanceof MeasurementWorkerReleaseError) {
                  control.abort();
                }
                throw error;
              } finally {
                if (!entered) {
                  acquired({ outcome: operationOutcome });
                }
                // A successful cleanup of a failed request is not inferred here;
                // outcome describes the containing model operation.
                release?.({ outcome: operationOutcome });
              }
              if (restartAfterMemoryFailure) {
                remaining = steps.filter(step => !trialsByStep.has(step.id));
                runtimeSegment++;
                continue;
              }
              break;
            } catch (error) {
              if (interrupted?.interruption && !control.signal.aborted && errorCode({ error }) === 'aborted') {
                // An intentional abort is expected. The unchanged service wraps
                // errors, so do not rely on object identity or swallow other errors.
                // Retain dependency skips even if no further scope is necessary.
                for (const step of steps) {
                  if (trialsByStep.has(step.id) || !step.dependsOn) {
                    continue;
                  }
                  const parent = trialsByStep.get(step.dependsOn);
                  if (parent?.status === 'interrupted' || parent?.skipReason === 'dependency-interrupted') {
                    skip({ step, options, error: 'Dependency was interrupted by the user', skipReason: 'dependency-interrupted' });
                  }
                }
                remaining = steps.filter(step => !trialsByStep.has(step.id));
                if (remaining.length) {
                  resuming = interrupted;
                  runtimeSegment++;
                  notify();
                  continue;
                }
                interrupted.interruption.recovery = 'not-needed';
                notify();
                break;
              }
              if (!control.signal.aborted && (restartAfterMicrobatchFailure || longContextFull && errorCode({ error }) === 'context-full')) {
                // The failed measurement already has a record. Run the remaining
                // requests in a new scope, without retrying the failing width.
                remaining = steps.filter(step => !trialsByStep.has(step.id));
                runtimeSegment++;
                notify();
                continue;
              }
              if (gpuProfileProduction && !control.signal.aborted && errorCode({ error }) === 'unsupported-input') {
                for (const step of steps) {
                  if (!trialsByStep.has(step.id)) {
                    skip({ step, options, error: 'The runtime could not start this production GPU Profile workload', skipReason: 'gpu-production-profile-unavailable', runtimeSegment });
                  }
                }
                notify();
                break;
              }
              for (const trial of [interrupted, resuming]) {
                if (trial?.interruption) {
                  trial.interruption.recovery = control.signal.aborted ? 'stopped' : 'failed';
                }
              }
              const skipReason = modelSkip ?? (toolSkip && errorCode({ error }) === 'template-unsupported' ? toolSkip : undefined);
              const errorMessage = error instanceof Error ? error.message : String(error);
              const combined = plan.protocol === combinedProtocol;
              const recoverImages = combined && !control.signal.aborted && (textContextFull || skipReason === 'tool-template-unsupported');
              const segment = comparison || combined ? { runtimeSegment } : {};
              if (!skipReason) {
                activeSnapshot.modelErrors.push({
                  modelIndex,
                  lane,
                  ...(qwen4Optimization === undefined ? {} : { qwen4Optimization }),
                  ...(memoryPolicyVariant === undefined ? {} : { memoryPolicyVariant }),
                  ...segment,
                  error: errorMessage,
                });
              }
              const imageSteps: PerformanceStep[] = [];
              for (const step of steps) {
                if (trialsByStep.has(step.id)) {
                  continue;
                }
                if (step.vision && recoverImages) {
                  imageSteps.push(step);
                  continue;
                }
                skip({ step, options, ...segment, error: skipReason ?? (control.signal.aborted ? 'cancelled' : comparison ? errorMessage : 'model-operation-failed'), skipReason });
              }
              if (imageSteps.length) {
                // The previous scope failed. The image workload has no dependency on
                // text and starts in a fresh, separately recorded runtime segment.
                remaining = imageSteps;
                toolSkip = undefined;
                runtimeSegment++;
                notify();
                continue;
              }
              notify();
              break;
            }
          }
          if (resuming?.interruption && resuming.interruption.recovery === 'pending') {
            resuming.interruption.recovery = 'stopped';
          }
          if (scopeFinished && steps.length) {
            let finishedSteps = 0;
            let hasEvidence = activeSnapshot.modelErrors.length > modelErrorCount;
            for (const step of steps) {
              const trial = trialsByStep.get(step.id);
              if (!trial) {
                continue;
              }
              switch (trial.status) {
              case 'running': break;
              case 'cancelled':
                hasEvidence = true;
                break;
              case 'skipped':
                if (control.signal.aborted && trial.error === 'cancelled') {
                  break;
                }
                // Intentional skips are completed evidence, like failed trials.
                hasEvidence = true;
                finishedSteps++;
                break;
              case 'succeeded': case 'failed': case 'interrupted':
                hasEvidence = true;
                finishedSteps++;
                break;
              default: {
                const exhaustive: never = trial.status;
                throw new Error(String(exhaustive));
              }
              }
            }
            scopeFinished({ scope: { modelIndex, lane, finishedSteps, hasEvidence } });
          }
        }
        if (plan.settings.qwen4Comparison === undefined && plan.protocol !== visionProtocol && runKernelDiagnostic && !control.signal.aborted && lanes.includes('gpu-profile')) {
          const diagnostic: NonNullable<PerformanceSnapshot['q8KernelDiagnostic']> = {
            status: 'running',
            startedMs: elapsed(),
            hiddenObserved: hidden(),
            ...(archiveExportActive ? { archiveExportOverlap: true } : {}),
          };
          activeSnapshot.q8KernelDiagnostic = diagnostic;
          notify();
          try {
            await waitUntilVisible({ signal: control.signal });
            control.signal.throwIfAborted();
            // The existing service owns exclusion and global cancellation. This
            // callback uses no model, generation request or synthetic model ID.
            await service.runPerformanceOperation({
              options: optionsForLane({ plan, lane: 'gpu-profile' }),
              signal: control.signal,
              operation: async ({ scope }) => {
                const abort = () => control.abort();
                scope.signal.addEventListener('abort', abort, { once: true });
                if (scope.signal.aborted) {
                  abort();
                }
                try {
                  scope.signal.throwIfAborted();
                  diagnostic.result = q8DiagnosticWorkerResultSchema.parse(await runKernelDiagnostic({
                    signal: scope.signal,
                    timeoutMs: Math.min(plan.settings.timeoutMs, 120000),
                    onProgress: ({ progress }) => {
                      if (diagnostic.status !== 'running' || control.signal.aborted) {
                        return;
                      }
                      diagnostic.progress = q8KernelBenchmarkProgressSchema.parse(progress);
                      diagnostic.hiddenObserved ||= hidden();
                      notify();
                    },
                  }));
                  control.signal.throwIfAborted();
                  diagnostic.status = diagnostic.result.status;
                } catch (error) {
                  // Retain the diagnostic cause before the service translates
                  // failures to its public error code.
                  diagnostic.error = (error instanceof Error ? error.message : String(error)).slice(0, 1000);
                  throw error;
                } finally {
                  scope.signal.removeEventListener('abort', abort);
                }
              },
            });
          } catch (error) {
            const code = errorCode({ error });
            switch (code) {
            case 'aborted': control.abort();
              break;
            case 'unavailable': case 'invalid-gguf': case 'duplicate-model': case 'missing-model': case 'storage-error':
            case 'runtime-error': case 'template-unsupported': case 'reasoning-unsupported': case 'context-full': case 'unsupported-input':
            case 'resident-model-limit': case 'busy': case 'worker-failed': case 'audio-model-unsupported': case 'audio-reference-required': case 'audio-reference-invalid': case 'audio-output-empty': break;
            default: {
              const exhaustive: never = code;
              throw new Error(`Unhandled diagnostic error code: ${exhaustive}`);
            }
            }
            diagnostic.status = control.signal.aborted ? 'cancelled' : 'failed';
            diagnostic.error ??= (error instanceof Error ? error.message : String(error)).slice(0, 1000);
          } finally {
            diagnostic.elapsedMs = Math.max(0, elapsed() - diagnostic.startedMs);
            diagnostic.hiddenObserved ||= hidden();
            notify();
          }
        }
      } finally {
        activeSnapshot.status = control.signal.aborted ? 'cancelled' : 'completed';
        for (const step of plan.steps) {
          if (!trialsByStep.has(step.id)) {
            skip({
              step,
              options: optionsForLane({ plan, lane: step.lane ?? 'standard', qwen4Optimization: step.qwen4Optimization, memoryPolicyVariant: step.memoryPolicyVariant }),
              error: 'cancelled',
            });
          }
        }
        execution.finishedAt = date();
        execution.elapsedMs = elapsed();
        activeAttempt = undefined;
        current = undefined;
        controller = undefined;
        runStarted = undefined;
        notify();
      }
    },
  };
}

export const TEST_ONLY = {
};
