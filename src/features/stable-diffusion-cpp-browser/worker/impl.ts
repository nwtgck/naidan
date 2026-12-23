import { observeInferenceBuffers } from '@/logic/browser-inference-buffers';
import { createRunPerformance } from './run-performance';
import type { MeasurementOutcome } from './gpu-performance';
import { createImageTrace, sanitizeImageLog, imageErrorContext, type ImageDiagnosticInput, type ImageDiagnosticListener } from '@/features/stable-diffusion-cpp-browser/diagnostics';
import { observeImageGpu } from './gpu-diagnostics';
import { installImageWebGpu } from './webgpu';
import { releaseWorkerRemote, type WorkerRemote, type WorkerServerApi } from '@/utils/worker-transport';
import { getProfileConfiguration, requestSchema, responseSchema, progressSchema, previewControlSchema, previewFrameSchema, cancelControlSchema, cancelledResultSchema,
  type Progress, type PreviewFrame, type PreviewControl, type Request } from '@/features/stable-diffusion-cpp-browser/types';
import type { ImageWorker, ImageWorkerModelActivity, Report } from './types';
import { createImageGenerationSession } from './session';
import { createPreviewOutput } from './preview-output';
import { encodeImagePixels } from './image-output';
import { loadCoreFactory } from './core-loader';
import type { SyncBlobReader } from './gguf-file';
import { imageEngineInspectionSchema } from '@/features/stable-diffusion-cpp-browser/engine-state';
declare const FileReaderSync: { new (): SyncBlobReader };

/** Long-lived only after success. The transport owns physical retirement and
 * never automatically retries generation after a failed native instance. */
export function createImageWorker({ reportDiagnostic, reportPreview, reportModelActivity }: {
  reportDiagnostic: ImageDiagnosticListener | undefined,
  reportPreview?: ({ frame }: { frame: PreviewFrame }) => void,
  reportModelActivity?: ({ activity }: { activity: ImageWorkerModelActivity }) => void,
}): WorkerServerApi<ImageWorker> & { releaseIdle(): Promise<void>; isFailed(): boolean } {
  let busy = false, failed = false, identity: string | undefined;
  let resourceId: string | undefined, contextLoaded = false;
  let buffers: ImageWorkerModelActivity['buffers'];
  let monitor: ReturnType<typeof observeInferenceBuffers>;
  let session: ReturnType<typeof createImageGenerationSession> | undefined;
  let observed: ReturnType<typeof observeImageGpu> | undefined, boundary: ReturnType<typeof installImageWebGpu> | undefined;
  let current: { request: Request, trace: ReturnType<typeof createImageTrace>, phase: Progress['phase'], latest: PreviewControl, cancelRequested: 'loading' | 'generation' | undefined,
    measured: boolean, finishPerformance: ({ outcome }: { outcome: MeasurementOutcome }) => void,
    log: ({ message, level }: { message: string, level?: number }) => void } | undefined;
  function loadCancelled(): boolean {
    const stage = current?.cancelRequested;
    switch (stage) {
    case 'loading': return true;
    case 'generation': case undefined: return false;
    default: return stage satisfies never;
    }
  }
  function notifyModelActivity(): void {
    if (reportModelActivity === undefined) {
      return;
    }
    try {
      if (busy && !failed) {
        resourceId ??= crypto.randomUUID();
      }
      let activity: ImageWorkerModelActivity = {};
      if (resourceId !== undefined && !failed) {
        if (contextLoaded) {
          activity = busy ? { resourceId, runningResourceId: resourceId } : { resourceId };
          // Publish existing heap metadata after the run. Automatic refresh
          // must not reserve inference or call into the native image context.
          const wasmCapacityBytes = busy ? undefined : session?.readWasmCapacityBytes();
          if (wasmCapacityBytes !== undefined) {
            activity.wasmCapacityBytes = wasmCapacityBytes;
          }
        } else {
          activity = { loadingResourceId: busy ? resourceId : undefined };
        }
      }
      if (buffers && (activity.resourceId || activity.loadingResourceId)) {
        activity.buffers = buffers;
      }
      reportModelActivity({ activity });
    } catch { /* Resource observers cannot interrupt inference. */ }
  }
  const emitCurrent = ({ ...entry }: { message?: ImageDiagnosticInput['message'], event: ImageDiagnosticInput['event'], stage: ImageDiagnosticInput['stage'], fields: ImageDiagnosticInput['fields'] }) => {
    if (entry.event === 'failed' || entry.event === 'gpu' && /^(?:uncaptured GPU error:|device lost:|GPU error scope:)/.test(entry.message ?? '')) {
      failed = true;
      // The receiver retires the Worker as soon as it sees the terminal record.
      // Send passive partial-run/queue evidence first, even if native work never
      // settles and generate() cannot reach its catch/finally blocks.
      current?.finishPerformance({ outcome: 'failed' });
    }
    if (current) {
      current.trace.emit(entry);
    } else if (entry.event === 'failed' || entry.event === 'gpu' && /^(?:uncaptured GPU error:|device lost:|GPU error scope:)/.test(entry.message ?? '')) {
      failed = true;
      try {
        reportDiagnostic?.({
          diagnostic: {
            ...entry,
            message: (() => {
              switch (entry.event) {
              case 'failed': return 'Image runtime failed while idle';
              case 'gpu': return sanitizeImageLog({ message: entry.message ?? '', secrets: [] });
              default: {
                const exhaustive: never = entry.event;
                throw new Error(String(exhaustive));
              }
              }
            })(),
            elapsedMs: 0,
          },
        });
      } catch { /* observational */ }
    }
  };
  // Enter only after the native call and its per-run cleanup have settled.
  async function releaseRuntime(): Promise<void> {
    try {
      monitor?.stop();
      monitor = undefined;
      buffers = undefined;
      await session?.close();
      session = undefined;
      identity = undefined;
      resourceId = undefined;
      contextLoaded = false;
    } finally {
      boundary?.dispose();
      boundary = undefined;
      observed?.dispose();
      observed = undefined;
    }
  }

  const api: WorkerServerApi<ImageWorker> = {
    async inspectEngine() {
      if (failed) {
        return { status: 'unavailable', reason: 'released' };
      }
      if (busy) {
        return { status: 'unavailable', reason: 'busy' };
      }
      if (!session) {
        return { status: 'unavailable', reason: 'not-loaded' };
      }
      const result = imageEngineInspectionSchema.parse(await session.inspectEngine());
      if (result.status === 'failed' && result.disposition === 'retire-worker') {
        failed = true;
      }
      return result;
    },
    // eslint-disable-next-line local-rules-named-args/require-named-args -- Top-level Comlink callback transfer.
    async generate(rawRequest, report) {
      if (busy || failed) {
        throw new Error('Image worker is busy or failed; replace it before generating');
      }
      const request = requestSchema.parse(rawRequest);
      const key = JSON.stringify({ sessionId: request.sessionId, artifact: request.artifact, baseUrl: request.baseUrl });
      if (identity !== undefined && key !== identity) {
        throw new Error('Replace the Worker before changing image models or runtime');
      }
      identity = key;
      busy = true;
      const diagnostics: string[] = [], secrets = [request.parameters.prompt, request.parameters.negativePrompt, request.parameters.modelArguments];
      const trace = createImageTrace({ debug: request.debug ?? 'off', secrets, listener: reportDiagnostic ? ({ diagnostic }) => reportDiagnostic({ diagnostic: { ...diagnostic, fields: { ...diagnostic.fields, runId: request.runId } } }) : undefined, now: () => performance.now() });
      const measured = (() => {
        switch (request.debug) {
        case 'on': return true;
        case 'off': case undefined: return false;
        default: {
          const exhaustive: never = request.debug;
          throw new Error(String(exhaustive));
        }
        }
      })();
      const performanceTrace = createRunPerformance({
        enabled: measured,
        request,
        emit: trace.emit,
        checkpoint: ({ point }) => observed?.checkpoint({ point }),
      });
      let outcome: MeasurementOutcome = 'failed';
      let performanceFinished = false;
      const finishPerformance = ({ outcome }: { outcome: MeasurementOutcome }): void => {
        if (performanceFinished) {
          return;
        }
        performanceFinished = true;
        // Mark first: a diagnostic consumer may synchronously re-enter failure
        // handling. Neither path waits, reads buffers or tears down native work.
        performanceTrace.finish({ outcome });
        observed?.endRun({ outcome });
      };
      const sessionDiagnostic = ({ ...entry }: { message?: ImageDiagnosticInput['message'], event: ImageDiagnosticInput['event'], stage: ImageDiagnosticInput['stage'], fields: ImageDiagnosticInput['fields'] }): void => {
        if (entry.event === 'start' && entry.stage === 'model-header') {
          performanceTrace.phase({ next: 'model-header' });
        }
        if (entry.event === 'start' && entry.stage === 'model-load') {
          performanceTrace.phase({ next: 'model-load' });
        }
        if (entry.event === 'complete' && entry.stage === 'model-load') {
          performanceTrace.phase({ next: 'prepare' });
        }
        if (entry.event === 'complete' && entry.stage === 'generation') {
          performanceTrace.phase({ next: 'cleanup' });
        }
        trace.emit(entry);
      };
      const log = ({ message, level }: { message: string, level?: number }) => {
        performanceTrace.log({ message });
        trace.native({ message, level });
        diagnostics.push(sanitizeImageLog({ message, secrets }).slice(0, 1024));
        if (diagnostics.length > 24) {
          diagnostics.shift();
        }
      };
      current = { request, trace, measured, finishPerformance, cancelRequested: undefined, phase: 'runtime', latest: { type: 'naidan-image-preview-control-v1', runId: request.runId, revision: 0, settings: request.preview }, log };
      const operation = current;
      const cancelLoad = async () => {
        outcome = 'cancelled';
        finishPerformance({ outcome });
        await releaseRuntime();
        trace.emit({ event: 'cancelled', stage: 'worker', message: 'Stopped loading the image model', fields: { modelResident: false } });
        return cancelledResultSchema.parse({ cancelled: true, modelResident: false });
      };
      if (session) {
        observed?.beginRun({ runId: request.runId });
      }
      const previews = createPreviewOutput({
        onMeasure: measured ? performanceTrace.preview : undefined,
        publish({ frame }) {
          reportPreview?.({ frame: previewFrameSchema.parse(frame) });
        },
        valid: ({ revision }) => current === operation && !operation.cancelRequested && operation.latest.settings.enabled && operation.latest.revision === revision,
        onError({ error }) {
          trace.emit({ event: 'native', stage: 'encoding', message: 'Preview encoding failed; final generation continues', fields: imageErrorContext({ error }) });
        },
      });
      const notify = ({ event }: { event: Progress }) => {
        operation.phase = event.phase;
        switch (event.phase) {
        case 'decoding': performanceTrace.phase({ next: 'decoding' });
          break;
        case 'encoding': performanceTrace.phase({ next: 'encoding' });
          break;
        case 'runtime': case 'model': case 'sampling': break;
        default: {
          const exhaustive: never = event.phase;
          throw new Error(String(exhaustive));
        }
        }
        // Handles controls received while runtime/model initialization was pending.
        if (operation.cancelRequested) {
          session?.cancel({ control: { type: 'naidan-image-cancel-v1', runId: request.runId } });
        } else if (operation.latest.revision) {
          session?.updatePreview({ control: operation.latest });
        }
        if (event.phase === 'sampling' || event.phase === 'decoding') {
          trace.emit({ event: 'progress', stage: event.phase, message: undefined, fields: { step: event.step, steps: event.steps } });
        }
        try {
          Promise.resolve(report({ event: progressSchema.parse(event) })).catch(() => undefined);
        } catch { /* renderer gone */ }
      };
      trace.emit({
        event: 'request',
        stage: 'worker',
        message: undefined,
        fields: {
          profile: request.artifact.profile,
          source: request.artifact.modulePath.split('/')[1]!,
          schema: request.artifact.schemaSha256,
          debug: request.debug ?? 'off',
          models: request.models.length,
          loras: request.loras.filter(lora => lora.strength !== 0).length,
          width: request.parameters.width,
          height: request.parameters.height,
          steps: request.parameters.steps,
          gpuBudgetMiB: request.gpuBudgetMiB ?? 'unset',
          weightResidency: request.weightResidency,
          guidance: request.parameters.guidance,
          sampler: request.parameters.sampler,
          scheduler: request.parameters.scheduler,
          seed: request.parameters.seed,
          flashAttention: request.parameters.flashAttention,
          vaeTiling: request.parameters.vaeTiling,
          vaeTileSize: request.parameters.vaeTileSize,
          previewEnabled: request.preview.enabled,
          previewMode: request.preview.mode,
          previewInterval: request.preview.interval,
          reuse: !!session,
        },
      });
      performanceTrace.settings();
      try {
        notifyModelActivity();
        if (!session) {
          if (typeof FileReaderSync !== 'function') {
            throw new Error('Synchronous file reading is unavailable in this Worker');
          }
          if (!navigator.gpu?.requestAdapter) {
            throw new Error('WebGPU is unavailable in this Worker');
          }
          observed = observeImageGpu({ emit: emitCurrent, debug: request.debug ?? 'off' });
          observed.beginRun({ runId: request.runId });
          boundary = installImageWebGpu({ gpu: navigator.gpu, emit: emitCurrent });
          notify({ event: { phase: 'runtime', step: 0, steps: 0 } });
          trace.emit({ event: 'start', stage: 'runtime-fetch', message: undefined, fields: {} });
          const { create, wasmBinary, moduleUrl, helpers } = await loadCoreFactory({ artifact: request.artifact, baseUrl: request.baseUrl });
          if (operation.cancelRequested) {
            return await cancelLoad();
          }
          trace.emit({ event: 'complete', stage: 'runtime-fetch', message: undefined, fields: { bytes: wasmBinary.length } });
          trace.emit({ event: 'start', stage: 'runtime-init', message: undefined, fields: {} });
          const module = await create({
            wasmBinary,
            // eslint-disable-next-line local-rules-named-args/require-named-args -- Emscripten callback signature.
            locateFile(name) {
              if (name !== 'core.wasm') {
                throw new Error('Unexpected image runtime side file');
              }
              return new URL(name, moduleUrl).href;
            },
            // Permanent callbacks route to the CURRENT generation, never its predecessor's prompts or phase.
            // eslint-disable-next-line local-rules-named-args/require-named-args -- Emscripten callback signature.
            onAbort(reason) {
              failed = true;
              const phase = current?.phase ?? 'runtime';
              const stage = (() => {
                switch (phase) {
                case 'model': return 'model-load' as const;
                case 'runtime': return 'runtime-init' as const;
                case 'sampling': case 'decoding': case 'encoding': return phase;
                default: {
                  const exhaustive: never = phase;
                  throw new Error(String(exhaustive));
                }
                }
              })();
              emitCurrent({ event: 'failed', stage, message: typeof reason === 'string' ? reason : 'Image native runtime aborted', fields: { kind: 'native-abort', phase } });
            },
            // eslint-disable-next-line local-rules-named-args/require-named-args -- Emscripten callback signature.
            print(message) {
              current?.log({ message });
            },
            // eslint-disable-next-line local-rules-named-args/require-named-args -- Emscripten callback signature.
            printErr(message) {
              current?.log({ message });
            },
          });
          trace.emit({ event: 'complete', stage: 'runtime-init', message: undefined, fields: { wasmBytes: module.HEAPU8?.byteLength ?? 0, ioCapabilities: module._bicore_model_io_capabilities?.() ?? 0 } });
          if (operation.cancelRequested && !failed) {
            return await cancelLoad();
          }
          if (module._bicore_abi_version() !== 3) {
            throw new Error('Image core ABI 3 is required');
          }
          const profile = getProfileConfiguration({ profile: request.artifact.profile });
          const core = helpers.attachCore(module, helpers.schema, { suspension: profile.suspension });
          if (core.pointerBytes !== profile.pointerBytes) {
            throw new Error('Image profile pointer width mismatch');
          }
          monitor = observeInferenceBuffers({
            core,
            runtime: 'sd',
            onChange({ buffers: value }) {
              buffers = value;
              notifyModelActivity();
            },
          });
          session = createImageGenerationSession({
            observeManagerBuffers: monitor === undefined,
            core,
            helpers,
            reader: new FileReaderSync(),
            onModelLoaded() {
              if (loadCancelled()) {
                return;
              }
              monitor?.flush();
              contextLoaded = true;
              notifyModelActivity();
            },
          });
        }
        performanceTrace.phase({ next: 'prepare' });
        const run: Parameters<typeof session.generate>[0]['run'] = {
          request,
          onProgress: notify,
          onLog: log,
          onDiagnostic: sessionDiagnostic,
          onPerformance: measured ? performanceTrace.native : undefined,
          onPreview({ capture }) {
            previews.push({
              capture: {
                image: capture.image,
                maxEdge: capture.maxEdge,
                frame: { type: 'naidan-image-preview-v1', runId: request.runId, revision: capture.revision, step: capture.step, steps: capture.steps, mode: capture.mode },
              },
            });
          },
        };
        const pendingGeneration = session.generate({ run });
        if (operation.cancelRequested) {
          session.cancel({ control: { type: 'naidan-image-cancel-v1', runId: request.runId } });
        }
        const generated = await pendingGeneration;
        if (failed) {
          throw new Error('Image runtime aborted during generation');
        }
        if (loadCancelled()) {
          return await cancelLoad();
        }
        if ('cancelled' in generated || operation.cancelRequested) {
          outcome = 'cancelled';
          trace.emit({ event: 'cancelled', stage: 'worker', message: 'Generation stopped; native context retained after cleanup', fields: { modelResident: true } });
          return cancelledResultSchema.parse({ cancelled: true, modelResident: true });
        }
        const { modelVersion, uniformOutput, sampling, ...image } = generated;
        await previews.finish();
        if (failed) {
          throw new Error('Image runtime aborted during preview encoding');
        }
        if (operation.cancelRequested) {
          outcome = 'cancelled';
          return cancelledResultSchema.parse({ cancelled: true, modelResident: true });
        }
        if (previews.dropped()) {
          trace.emit({ event: 'native', stage: 'encoding', message: 'Preview encoder dropped superseded frames to bound memory', fields: { previewFramesDropped: previews.dropped() } });
        }
        notify({ event: { phase: 'encoding', step: 0, steps: 0 } });
        const output = await encodeImagePixels({ image, maxEdge: 0 });
        if (failed) {
          throw new Error('Image runtime aborted during output encoding');
        }
        trace.emit({ event: 'complete', stage: 'encoding', message: undefined, fields: { pngBytes: output.png.size, retainedContext: true, uniformOutput } });
        if (operation.cancelRequested) {
          outcome = 'cancelled';
          return cancelledResultSchema.parse({ cancelled: true, modelResident: true });
        }
        const response = responseSchema.parse({ ...output, modelVersion, uniformOutput, ...(sampling ? { sampling } : {}) });
        outcome = 'complete';
        return response;
      } catch (error) {
        failed = true;
        // Never call session.close()/free_sd_ctx here: the native call may have
        // been interrupted. The transport retires this Worker.
        const message = sanitizeImageLog({ message: error instanceof Error ? error.message : String(error), secrets }), details = imageErrorContext({ error });
        finishPerformance({ outcome: 'failed' });
        trace.emit({ event: 'failed', stage: 'worker', message, fields: { phase: operation.phase, ...details } });
        throw new Error([`Image generation failed: phase=${operation.phase}, profile=${request.artifact.profile}, source=${request.artifact.modulePath.split('/')[1]}`,
          message, ...(details.wasmFrames ? [`Wasm frames: ${details.wasmFrames}`] : []), ...diagnostics].join('\n'));
      } finally {
        previews.close();
        // Flush the failing/cancelled run before changing the listener or retiring
        // the observer. Never wait on GPU work just to finish the measurements.
        finishPerformance({ outcome });
        if (failed) {
          boundary?.dispose();
          observed?.dispose();
        }
        current = undefined;
        if (failed) {
          monitor?.stop();
        } else {
          monitor?.flush();
        }
        busy = false;
        notifyModelActivity();
        // Explicitly close the per-run Comlink callback port without awaiting a
        // renderer acknowledgement. It must not accumulate in a retained worker.
        try {
          Promise.resolve(releaseWorkerRemote({ remote: report as WorkerRemote<Report> })).catch(() => undefined);
        } catch { /* callback mock or renderer gone */ }
      }
    },
    cancel({ control }) {
      const parsed = cancelControlSchema.safeParse(control);
      if (!parsed.success || !current || failed || control.runId !== current.request.runId) {
        return;
      }
      // new_sd_ctx can finish after Stop was pressed. Decide whether the
      // context should survive at the time of the request, not on return.
      current.cancelRequested ??= contextLoaded ? 'generation' : 'loading';
      try {
        session?.cancel({ control: parsed.data });
      } catch (error) {
        failed = true;
        emitCurrent({ event: 'failed', stage: 'worker', message: 'Cooperative cancellation failed; release the runtime', fields: { kind: 'cancel-control', workerTerminationRequired: true, ...imageErrorContext({ error }) } });
      }
    },
    updatePreview({ control }) {
      const parsed = previewControlSchema.safeParse(control);
      if (!parsed.success || !current || current.cancelRequested || failed || control.runId !== current.request.runId || control.revision <= current.latest.revision || control.settings.mode !== current.request.preview.mode) {
        return;
      }
      // The only setter legal during native work is reviewed in preview-control.ts.
      try {
        session?.updatePreview({ control });
        current.latest = control;
        if (current.measured) {
          current.trace.emit({
            event: 'native',
            stage: 'sampling',
            message: undefined,
            fields: {
              metric: 'preview-control',
              perfVersion: 1,
              revision: control.revision,
              enabled: control.settings.enabled,
              interval: control.settings.interval,
              startStep: control.settings.startStep,
              maxEdge: control.settings.maxEdge,
              mode: control.settings.mode,
            },
          });
        }
      } catch (error) {
        failed = true;
        emitCurrent({ event: 'failed', stage: 'worker', message: 'Live preview control failed; the runtime must be released', fields: { kind: 'preview-control', workerTerminationRequired: true, ...imageErrorContext({ error }) } });
      }
    },
  };
  return {
    ...api,
    isFailed: () => failed,
    async releaseIdle() {
      if (busy || failed) {
        throw new Error('Do not release an active or failed image runtime');
      }
      busy = true;
      try {
        await releaseRuntime();
      } catch (error) {
        failed = true;
        throw error;
      } finally {
        busy = false;
        notifyModelActivity();
      }
    },
  };
}

export const TEST_ONLY = {
};
