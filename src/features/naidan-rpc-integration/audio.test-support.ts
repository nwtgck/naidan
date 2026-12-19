import type { AudioInference } from '@/01-models/audio-inference';

function unexpected(): never {
  throw new Error('Unexpected audio inference');
}

export const unexpectedAudioMethods = {
  listSpeechSynthesisModels: unexpected,
  synthesizeSpeech: unexpected,
  listSpeechRecognitionModels: unexpected,
  transcribeSpeech: unexpected,
  listAudioEnhancementModels: unexpected,
  enhanceAudio: unexpected,
  listSpeechDialogueModels: unexpected,
  runSpeechDialogue: unexpected,
} satisfies AudioInference;
