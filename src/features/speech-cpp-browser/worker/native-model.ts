import type { Core } from 'speech-cpp-browser-core/speech-cpp/host';
import { allocateSpeechPointerSlot, borrowSpeechBytes, readSpeechErrorString, speechAllocationAddress, speechCallbackPointer, type SpeechAllocation, type SpeechDialogueHandle, type SpeechLoadParamsHandle, type SpeechModelHandle, type SpeechRequestHandle, type SpeechUtf8Pointer } from './native-memory';
import { registerSpeechCallback } from './native-callback';
import type { SpeechModelPort, SpeechDialoguePort, SpeechFailure, SpeechLoadProgress } from '@/features/speech-cpp-browser/types';
import { SpeechRuntimeError, speechError, speechFailure } from '@/features/speech-cpp-browser/types';
import { inspectSpeechCandidate, createSpeechFileSource } from './model-file';
import { createSpeechReadCoverage } from './load-progress';
import { createNativeSpeechObservation } from './native-observation';
import type { SpeechInvestigationObserver } from '@/features/speech-cpp-browser/investigation/types';

type Helpers = typeof import('speech-cpp-browser-core/speech-cpp/host');
type DialoguePcmPointer = Parameters<Core['api']['speech_dialogue_push']>[1];

/** Actual generated C API integration. Native pointers remain bigint, callback
 * views expire on return, and every view is reacquired after an awaited call. */
export async function openNativeSpeechModel({ file, signal, core, helpers, readBlob, onProgress, investigation }: {
  file: File, signal: AbortSignal, core: Core, helpers: Helpers,
  readBlob: ({ blob }: { blob: Blob }) => ArrayBuffer,
  onProgress: ({ progress }: { progress: SpeechLoadProgress }) => void,
  investigation?: SpeechInvestigationObserver,
}): Promise<SpeechModelPort> {
  onProgress({ progress: { stage: 'checking_model' } });
  const candidate = await inspectSpeechCandidate({ file, name: file.name, signal });
  switch (candidate.kind) {
  case 'speech': break;
  case 'other': throw speechError({ code: 'invalid_model', message: 'Expected a Haru dialogue model' });
  default: {
    const exhaustive: never = candidate;
    throw new Error(String(exhaustive));
  }
  }
  signal.throwIfAborted();
  onProgress({ progress: { stage: 'preparing_model' } });
  const loadingObservation = createNativeSpeechObservation({ core, observer: investigation, modelBytes: file.size, now: () => performance.now() });
  let coverage: ReturnType<typeof createSpeechReadCoverage> | undefined = createSpeechReadCoverage({ size: file.size });
  const source = createSpeechFileSource({
    file,
    readBlob: loadingObservation === undefined ? readBlob : ({ blob }) => loadingObservation.readBlob({ blob, readBlob }),
    maxReadBytes: 4 * 1024 * 1024,
    onRead({ offset, length }) {
      loadingObservation?.read({ offset, length });
      if (coverage === undefined) {
        return;
      }
      const readBytes = coverage.add({ offset, length });
      onProgress({ progress: { stage: 'reading_model', readBytes, totalBytes: file.size } });
      if (readBytes === file.size) {
        coverage = undefined;
        // File coverage says nothing about pending GPU uploads or preparation.
        onProgress({ progress: { stage: 'preparing_model' } });
      }
    },
  });
  const sync = helpers.createAbiCaller({ module: core.module, schema: core.schema, suspension: 'jspi', gate: undefined });
  const mounted = helpers.mountReadOnlyFile(core, '/speech-model.gguf', {
    size: source.size,

    read: (destination, offset) => source.read({ destination, offset }),
  }, { maxChunkBytes: 4 * 1024 * 1024 });
  let loadOutput: ReturnType<typeof allocateSpeechPointerSlot> | undefined;
  let path: ReturnType<Core['utf8']> | 0n = 0n, device: ReturnType<Core['utf8']> | 0n = 0n;
  let model: SpeechModelHandle = 0n, params: SpeechLoadParamsHandle = 0n, request: SpeechRequestHandle = 0n;
  let continueFrames = true, released = false;
  function nativeFailure({ status }: { status: number }): SpeechFailure {
    const message = sync.callSync({ name: 'speech_last_error', args: [] });
    const input = sync.callSync({ name: 'speech_last_error_option', args: [] });
    return { code: 'runtime_failed', message: readSpeechErrorString({ core, value: message }) ?? `Speech status ${status}`, nativeStatus: status, nativeInput: readSpeechErrorString({ core, value: input }) ?? undefined };
  }
  function check({ status }: { status: number }): void {
    if (status !== core.constant('SPEECH_OK')) {
      throw new SpeechRuntimeError({ details: nativeFailure({ status }) });
    }
  }
  let finishLoading: ReturnType<NonNullable<typeof loadingObservation>['stage']> | undefined;
  try {
    const output = loadOutput = allocateSpeechPointerSlot({ core });
    path = core.utf8(mounted.path);
    device = core.utf8('gpu');
    if (loadingObservation !== undefined) {
      await loadingObservation.open();
    }
    const paramsSlot = output.prepare({ kind: 'loadParams' });
    check({ status: await core.api.speech_load_params_new(paramsSlot.address) });
    params = paramsSlot.read();
    check({ status: await core.api.speech_load_params_set_device(params, device) });
    check({ status: await core.api.speech_load_params_set_threads(params, 1) });
    // Warmup is an application decision; begin with the real model load only.
    check({ status: await core.api.speech_load_params_set_warmup(params, 0) });
    const modelSlot = output.prepare({ kind: 'model' });
    finishLoading = loadingObservation?.stage({ name: 'speech_model_load' });
    const status = await core.api.speech_model_load(path, params, modelSlot.address);
    model = modelSlot.read();
    check({ status });
    finishLoading?.({ state: 'completed' });
    signal.throwIfAborted();
    if (loadingObservation !== undefined) {
      onProgress({ progress: { stage: 'checking_loaded_model' } });
      await loadingObservation.loadedModel({ model });
      await loadingObservation.devices();
    }
  } catch (error) {
    finishLoading?.({ state: signal.aborted ? 'cancelled' : 'failed' });
    loadingObservation?.emit({ event: { kind: 'failure', stage: 'model_load', failure: speechFailure({ error }) } });
    if (model !== 0n) {
      await core.api.speech_model_free(model);
    }
    mounted.remove();
    throw error;
  } finally {
    coverage = undefined;
    if (params !== 0n) {
      await core.api.speech_load_params_free(params);
    }
    if (device !== 0n) {
      core.free(device);
    }
    if (path !== 0n) {
      core.free(path);
    }
    loadOutput?.free();
    if (loadingObservation !== undefined) {
      await loadingObservation.close();
    }
  }
  return {
    info: candidate.info,
    readWasmCapacityBytes: () => released ? undefined : core.module.HEAPU8?.byteLength,
    cancel() {
      continueFrames = false;
      if (request !== 0n) {
        sync.callSync({ name: 'speech_request_cancel', args: [request] });
      }
    },
    async start({ options, onFrame, investigation }) {
      if (released || request !== 0n) {
        throw speechError({ code: 'invalid_state', message: 'Speech model is not ready' });
      }
      continueFrames = true;
      const out = allocateSpeechPointerSlot({ core });
      let dialogue: SpeechDialogueHandle = 0n, callback: ReturnType<typeof registerSpeechCallback<'dialogue'>> | undefined;
      let input: { allocation: SpeechAllocation, samples: DialoguePcmPointer, capacity: number } | undefined;
      let ended = false, freed = false;
      let callbackFailure: unknown;
      const observation = createNativeSpeechObservation({ core, observer: investigation, modelBytes: file.size, now: () => performance.now() });
      let finishDialogue: ReturnType<NonNullable<typeof observation>['stage']> | undefined;
      let finishFirstFrame: ReturnType<NonNullable<typeof observation>['stage']> | undefined;
      let outputFrames = 0, inputCalls = 0, inputSamples = 0;
      let observedCompletion = false;
      function observeCompletion({ status, stop }: { status: number | undefined, stop: string | undefined }): void {
        if (observation === undefined || observedCompletion) {
          return;
        }
        observedCompletion = true;
        finishDialogue?.({ state: status === undefined || status === core.constant('SPEECH_CANCELLED') ? 'cancelled' : status === core.constant('SPEECH_OK') ? continueFrames ? 'completed' : 'cancelled' : 'failed' });
        finishFirstFrame?.({ state: 'cancelled' });
        observation.emit({ event: { kind: 'result', nativeStatus: status, stop: stop === undefined ? { status: 'unknown', reason: 'Dialogue exposes return status, not a speech_result stop snapshot' } : { status: 'observed', value: stop, source: 'speech_dialogue return status or native max_seconds error' }, seed: { status: 'unavailable', reason: 'The public dialogue handle does not expose its resolved seed' }, details: { inputCalls, inputSamplesSubmitted: inputSamples, outputFrames, requestedSeed: options.seed } } });
      }
      try {
        if (observation !== undefined) {
          await observation.open();
          await observation.loadedModel({ model });
          await observation.devices();
          finishDialogue = observation.stage({ name: 'speech_dialogue_lifetime' });
          finishFirstFrame = observation.stage({ name: 'first_native_dialogue_frame' });
        }
        const requestSlot = out.prepare({ kind: 'request' });
        check({ status: await core.api.speech_request_new(model, requestSlot.address) });
        request = requestSlot.read();
        check({ status: await core.api.speech_request_set_float(request, core.constant('SPEECH_OPT_MAX_SECONDS'), options.maxSeconds) });
        if (options.seed !== undefined) {
          check({ status: await core.api.speech_request_set_int(request, core.constant('SPEECH_OPT_SEED'), BigInt(options.seed)) });
        }
        for (const [name, value] of [['SPEECH_OPT_LANGUAGE', options.language], ['SPEECH_OPT_PERSONA', options.persona], ['SPEECH_OPT_NAME', options.name]] as const) {
          if (value !== undefined) {
            const text = core.utf8(value);
            try {
              check({ status: await core.api.speech_request_set_string(request, core.constant(name), text) });
            } finally {
              core.free(text);
            }
          }
        }
        callback = registerSpeechCallback({
          core,
          kind: 'dialogue',
          // eslint-disable-next-line local-rules-named-args/require-named-args -- The native speech_dialogue_callback uses positional Wasm arguments.
          callback: (samples, count, text) => {
            if (!continueFrames) {
              return 1;
            }
            try {
              const samplePointer = speechCallbackPointer({ core, value: samples });
              const sampleCount = speechCallbackPointer({ core, value: count });
              const textPointer = speechCallbackPointer<SpeechUtf8Pointer>({ core, value: text });
              if (sampleCount !== 3200n) {
                throw new Error('Unexpected native Haru frame size');
              }
              const bytes = borrowSpeechBytes({ core, address: samplePointer, length: sampleCount * 4n });
              const borrowed = new Float32Array(bytes.buffer, bytes.byteOffset, Number(sampleCount));
              if (observation !== undefined) {
                outputFrames++;
                finishFirstFrame?.({ state: 'completed' });
              }
              // The session coordinator copies this borrowed view synchronously.
              const control = onFrame({ samples: borrowed, text: core.readUtf8(textPointer, 16384) ?? '' });
              switch (control) {
              case 'continue': return 0;
              case 'stop': return 1;
              default: {
                const exhaustive: never = control;
                throw new Error(String(exhaustive));
              }
              }
            } catch (error) {
              callbackFailure = error;
              continueFrames = false;
              return 1;
            }
          },
        });
        const dialogueSlot = out.prepare({ kind: 'dialogue' });
        const status = await core.api.speech_dialogue_start(request, options.inputSampleRate, callback.pointer, 0n, dialogueSlot.address);
        dialogue = dialogueSlot.read();
        if (status !== core.constant('SPEECH_OK')) {
          ended = true;
        }
        if (callbackFailure !== undefined) {
          throw callbackFailure;
        }
        if (status !== core.constant('SPEECH_CANCELLED')) {
          check({ status });
        }
        if (dialogue === 0n) {
          throw new Error('Speech dialogue did not return an owned handle');
        }
      } catch (error) {
        observation?.emit({ event: { kind: 'failure', stage: 'speech_dialogue_start', failure: speechFailure({ error }) } });
        finishDialogue?.({ state: 'failed' });
        finishFirstFrame?.({ state: 'failed' });
        if (dialogue !== 0n) {
          await core.api.speech_dialogue_free(dialogue);
        }
        callback?.remove();
        if (observation !== undefined) {
          await observation.close();
        }
        throw error;
      } finally {
        if (request !== 0n) {
          const previous = request;
          request = 0n;
          await core.api.speech_request_free(previous);
        }
        out.free();
      }
      const port: SpeechDialoguePort = {
        async push({ samples }) {
          if (freed || ended) {
            throw speechError({ code: 'invalid_state', message: 'Speech dialogue is closed' });
          }
          if (samples.byteLength > (input?.capacity ?? 0)) {
            const allocation = core.alloc(samples.byteLength);
            core.free(input?.allocation ?? 0n);
            input = {
              allocation,
              samples: speechAllocationAddress<DialoguePcmPointer>({ allocation, byteOffset: 0n }),
              capacity: samples.byteLength,
            };
          }
          // Heap growth during earlier C calls may invalidate previous views.
          if (input !== undefined) {
            core.bytes(input.allocation, samples.byteLength).set(new Uint8Array(samples.buffer, samples.byteOffset, samples.byteLength));
          }
          const status = await core.api.speech_dialogue_push(dialogue, input?.samples ?? 0n, BigInt(samples.length));
          if (observation !== undefined) {
            inputCalls++;
            inputSamples += samples.length;
          }
          // Upstream marks any failed/cancelled dialogue closed; end() would
          // reject it and replace the original max_seconds/cancellation reason.
          if (status !== core.constant('SPEECH_OK')) {
            ended = true;
          }
          if (callbackFailure !== undefined) {
            throw callbackFailure;
          }
          if (status === core.constant('SPEECH_CANCELLED')) {
            observeCompletion({ status, stop: 'cancelled' });
            return { kind: 'completed', reason: 'cancelled' };
          }
          if (status !== core.constant('SPEECH_OK')) {
            const failure = nativeFailure({ status });
            observation?.emit({ event: { kind: 'failure', stage: 'speech_dialogue_push', failure } });
            if (failure.nativeInput === 'max_seconds') {
              observeCompletion({ status, stop: 'max_seconds' });
              return { kind: 'completed', reason: 'max_seconds' };
            }
            observeCompletion({ status, stop: undefined });
            throw new SpeechRuntimeError({ details: failure });
          }
          return { kind: 'continue' };
        },
        async end() {
          if (!ended && !freed) {
            ended = true;
            const status = await core.api.speech_dialogue_end(dialogue);
            if (status !== core.constant('SPEECH_CANCELLED') && status !== core.constant('SPEECH_OK')) {
              const failure = nativeFailure({ status });
              observation?.emit({ event: { kind: 'failure', stage: 'speech_dialogue_end', failure } });
              observeCompletion({ status, stop: undefined });
              throw new SpeechRuntimeError({ details: failure });
            }
            observeCompletion({ status, stop: status === core.constant('SPEECH_CANCELLED') ? 'cancelled' : continueFrames ? 'dialogue_end_ok' : undefined });
          }
        },
        async release() {
          if (!freed) {
            freed = true;
            try {
              await core.api.speech_dialogue_free(dialogue);
            } finally {
              callback?.remove();
              core.free(input?.allocation ?? 0n);
              if (observation !== undefined) {
                if (!observedCompletion) {
                  observeCompletion({ status: undefined, stop: undefined });
                }
                await observation.close();
              }
            }
          }
        },
      };
      return port;
    },
    async release() {
      if (!released) {
        released = true;
        try {
          await core.api.speech_model_free(model);
        } finally {
          mounted.remove();
        }
      }
    },
  };
}

export const TEST_ONLY = {
};
