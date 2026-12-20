import type { AudioInference, AudioOutput, AudioProgressCallback, ProductionInput } from '@/01-models/audio-inference';
import { runProductionAudio } from '@/features/speech-cpp-browser/production/client';
import { audioInventory, openProductionModel } from './inventory';
import { runSpeechDialogue, transcribeSpeech } from './local-speech';

// Both the local editor and RPC use the same registered-file checks. Acquisition
// and keeping a take are decisions for the requesting editor alone.
async function produce({ input, signal, onProgress }: {
  input: ProductionInput, signal: AbortSignal, onProgress: AudioProgressCallback,
}): Promise<AudioOutput> {
  signal.throwIfAborted();
  const file = await openProductionModel({ input, signal });
  signal.throwIfAborted();
  return runProductionAudio({ file, input, signal, onProgress });
}

export const localAudioInference: AudioInference = {
  ...audioInventory,
  synthesizeSpeech: produce,
  enhanceAudio: produce,
  runSpeechDialogue,
  transcribeSpeech,
};

export const TEST_ONLY = {
};
