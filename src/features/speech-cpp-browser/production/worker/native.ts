import type { Core } from 'speech-cpp-browser-core/speech-cpp/host';
import type { AudioOutput, AudioProgressCallback, ProductionInput } from '@/01-models/audio-inference';
import { speechError, SpeechRuntimeError } from '@/features/speech-cpp-browser/types';
import { createSpeechReadCoverage } from '@/features/speech-cpp-browser/worker/load-progress';
import { createSpeechFileSource } from '@/features/speech-cpp-browser/worker/model-file';
import { allocateSpeechPointerSlot, readSpeechErrorString, type SpeechLoadParamsHandle, type SpeechModelHandle, type SpeechModelInfoHandle, type SpeechRequestHandle } from '@/features/speech-cpp-browser/worker/native-memory';
import { addProductionVoice, configureProductionRequest, validateProductionInput } from './native-input';
import { renderProductionAudio } from './native-output';

type Helpers = typeof import('speech-cpp-browser-core/speech-cpp/host');

const maxChunkBytes = 4 * 1024 * 1024;

const architectures = {
  'qwen3-tts-custom-voice': 'qwen3-tts',
  'irodori-tts': 'irodori-tts',
  drama3: 'drama3',
  're-use': 'semamba',
} satisfies Record<ProductionInput['options']['kind'], string>;

async function outputRate({ core, metadata, input }: {
  core: Core, metadata: SpeechModelInfoHandle, input: ProductionInput,
}): Promise<number> {
  const architecture = core.readUtf8(await core.api.speech_model_info_architecture(metadata), 128);
  if (architecture !== architectures[input.options.kind]) {
    throw speechError({ code: 'invalid_model', message: 'The model architecture does not match the requested audio options' });
  }
  const task = await core.api.speech_model_info_task(metadata);
  switch (input.kind) {
  case 'synthesis': {
    const rate = await core.api.speech_model_info_sample_rate(metadata);
    if (task !== core.constant('SPEECH_TASK_SYNTHESIS') || !Number.isSafeInteger(rate) || rate < 8000 || rate > 192000) {
      throw speechError({ code: 'invalid_model', message: 'Expected a speech synthesis model with a valid sample rate' });
    }
    return rate;
  }
  case 'enhancement':
    if (task !== core.constant('SPEECH_TASK_ENHANCEMENT')) {
      throw speechError({ code: 'invalid_model', message: 'Expected a speech enhancement model' });
    }
    // Enhancement models advertise zero. RE-USE resamples before processing
    // when bandwidth extension is requested and keeps the input rate otherwise.
    return input.options.bwe ?? input.audio.sampleRate;
  default: {
    const exhaustive: never = input;
    throw new Error(String(exhaustive));
  }
  }
}

/** One Worker owns one model and request. Keep the range reader mounted
 * until the model is freed, including while JSPI suspends GPU operations. */
export async function runNativeAudio({ file, core, helpers, readBlob, signal, input, onProgress }: {
  file: File, core: Core, helpers: Helpers, readBlob: ({ blob }: { blob: Blob }) => ArrayBuffer,
  signal: AbortSignal, input: ProductionInput, onProgress: AudioProgressCallback,
}): Promise<AudioOutput> {
  signal.throwIfAborted();
  validateProductionInput({ input });
  const coverage = createSpeechReadCoverage({ size: file.size });
  let loading = true;
  const source = createSpeechFileSource({
    file,
    readBlob,
    maxReadBytes: maxChunkBytes,
    onRead({ offset, length }) {
      if (loading) {
        onProgress({ value: { phase: 'loading', completed: coverage.add({ offset, length }), total: file.size } });
      }
    },
  });
  const sync = helpers.createAbiCaller({ module: core.module, schema: core.schema, suspension: 'jspi', gate: undefined });
  function check({ status }: { status: number }): void {
    if (status !== core.constant('SPEECH_OK')) {
      // Capture both borrowed strings before any cleanup can replace the error.
      const message = readSpeechErrorString({ core, value: sync.callSync({ name: 'speech_last_error', args: [] }) });
      const nativeInput = readSpeechErrorString({ core, value: sync.callSync({ name: 'speech_last_error_option', args: [] }) });
      throw new SpeechRuntimeError({ details: { code: 'runtime_failed', message: message ?? `Speech status ${status}`, nativeStatus: status, nativeInput: nativeInput ?? undefined } });
    }
  }
  const mounted = helpers.mountReadOnlyFile(core, '/production-model.gguf', { size: source.size, read: (destination, offset) => source.read({ destination, offset }) }, { maxChunkBytes });
  let output: ReturnType<typeof allocateSpeechPointerSlot> | undefined;
  let device: ReturnType<Core['utf8']> | 0n = 0n, path: ReturnType<Core['utf8']> | 0n = 0n;
  let params: SpeechLoadParamsHandle = 0n, model: SpeechModelHandle = 0n, metadata: SpeechModelInfoHandle = 0n, request: SpeechRequestHandle = 0n;
  function cancel(): void {
    // The synchronous cancellation leaf may run while the JSPI call gate is busy.
    sync.callSync({ name: 'speech_request_cancel', args: [request] });
  }
  try {
    output = allocateSpeechPointerSlot({ core });
    device = core.utf8('gpu');
    path = core.utf8(mounted.path);
    const paramsSlot = output.prepare({ kind: 'loadParams' });
    const paramsStatus = await core.api.speech_load_params_new(paramsSlot.address);
    params = paramsSlot.read();
    check({ status: paramsStatus });
    check({ status: await core.api.speech_load_params_set_device(params, device) });
    check({ status: await core.api.speech_load_params_set_threads(params, 1) });
    check({ status: await core.api.speech_load_params_set_warmup(params, 0) });
    signal.throwIfAborted();
    const modelSlot = output.prepare({ kind: 'model' });
    const modelStatus = await core.api.speech_model_load(path, params, modelSlot.address);
    model = modelSlot.read();
    loading = false;
    check({ status: modelStatus });
    signal.throwIfAborted();

    const infoSlot = output.prepare({ kind: 'modelInfo' });
    const infoStatus = await core.api.speech_model_get_info(model, infoSlot.address);
    metadata = infoSlot.read();
    check({ status: infoStatus });
    const sampleRate = await outputRate({ core, metadata, input });
    signal.throwIfAborted();
    onProgress({ value: { phase: 'computing', completed: 0, total: 1 } });
    switch (input.kind) {
    case 'synthesis': await addProductionVoice({ core, helpers, model, input, check });
      break;
    case 'enhancement': break;
    default: {
      const exhaustive: never = input;
      throw new Error(String(exhaustive));
    }
    }
    signal.throwIfAborted();
    const requestSlot = output.prepare({ kind: 'request' });
    const requestStatus = await core.api.speech_request_new(model, requestSlot.address);
    request = requestSlot.read();
    check({ status: requestStatus });
    signal.throwIfAborted();
    signal.addEventListener('abort', cancel, { once: true });
    await configureProductionRequest({ core, request, input, check });
    signal.throwIfAborted();
    return await renderProductionAudio({ core, request, task: input.kind, sampleRate, check, onProgress, signal });
  } finally {
    signal.removeEventListener('abort', cancel);
    try {
      if (request !== 0n) {
        await core.api.speech_request_free(request);
      }
      if (metadata !== 0n) {
        await core.api.speech_model_info_free(metadata);
      }
      if (model !== 0n) {
        await core.api.speech_model_free(model);
      }
      if (params !== 0n) {
        await core.api.speech_load_params_free(params);
      }
      if (path !== 0n) {
        core.free(path);
      }
      if (device !== 0n) {
        core.free(device);
      }
      output?.free();
    } finally {
      mounted.remove();
    }
  }
}

export const TEST_ONLY = {
};
