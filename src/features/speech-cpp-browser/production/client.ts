import { productionInputSchema } from '@/01-models/audio-inference';
import { runProductionWorker } from '@/features/speech-cpp-browser/production/worker/client';
import type { RunProductionWorker } from './worker/types';

export const runProductionAudio: RunProductionWorker = async ({ file, input, signal, onProgress }) => {
  signal.throwIfAborted();
  return runProductionWorker({ file, input: productionInputSchema.parse(input), signal, onProgress });
};

export const TEST_ONLY = {
};
