import { speechError } from '@/features/speech-cpp-browser/types';
import type { RunProductionWorker } from './types';

export const runProductionWorker: RunProductionWorker = async ({ signal }) => {
  signal.throwIfAborted();
  throw speechError({ code: 'unavailable', message: 'Speech production is unavailable in the standalone edition' });
};

export const TEST_ONLY = {
};
