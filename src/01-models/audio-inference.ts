import { z } from 'zod';

export const audioProgressSchema = z.object({
  phase: z.enum(['waiting', 'loading', 'computing', 'decoding', 'encoding']),
  completed: z.number().finite().nonnegative(),
  total: z.number().finite().nonnegative(),
});
export type AudioProgressCallback = ({ value }: { value: z.infer<typeof audioProgressSchema> }) => void;
export const audioRateSchema = z.int().min(8000).max(192000);
export const maxAudioOutputSamples = 32 * 1024 * 1024;
export const recognitionMaxSeconds = 180;
export const dialogueMaxSeconds = 3600;
export const audioSeedSchema = z.int().nonnegative();
const label = z.string().min(1).max(256);
const text = z.string().min(1).max(65536);
const modelId = z.string().min(1).max(4096);
const seed = audioSeedSchema.optional();
export const audioPcmSchema = z.object({
  sampleRate: audioRateSchema,
  samples: z.custom<Float32Array<ArrayBuffer>>(value => value instanceof Float32Array && value.buffer instanceof ArrayBuffer && value.length > 0),
});
export type AudioPcm = z.infer<typeof audioPcmSchema>;
export const synthesisOptionsSchema = z.discriminatedUnion('kind', [
  z.object({ kind: z.literal('qwen3-tts-custom-voice'), voice: label, language: label.optional(), instructions: text.optional(), seed }),
  z.object({ kind: z.literal('irodori-tts'), instructions: text.optional(), voice_caption: text.optional(), seed }),
  z.object({ kind: z.literal('drama3'), seed }),
]);
export const enhancementOptionsSchema = z.object({
  kind: z.literal('re-use'),
  chunkSizeInSeconds: z.number().positive().max(3600).optional(),
  hopLengthPortion: z.number().positive().max(1).optional(),
  bwe: z.int().min(8000).max(48000).optional(),
});
export const dialogueOptionsSchema = z.object({
  kind: z.literal('haru'),
  language: label,
  name: label.optional(),
  persona: text.optional(),
  maxSeconds: z.int().positive().max(dialogueMaxSeconds),
  seed,
});
export const synthesisInputSchema = z.object({
  kind: z.literal('synthesis'),
  modelId,
  text,
  options: synthesisOptionsSchema,
  reference: audioPcmSchema.optional(),
  voiceFile: z.custom<Uint8Array<ArrayBuffer>>(value => value instanceof Uint8Array && value.buffer instanceof ArrayBuffer && value.length > 0).optional(),
  continuation: z.object({ text, audio: audioPcmSchema }).optional(),
});
export const enhancementInputSchema = z.object({ kind: z.literal('enhancement'), modelId, audio: audioPcmSchema, options: enhancementOptionsSchema });
export const productionInputSchema = z.discriminatedUnion('kind', [synthesisInputSchema, enhancementInputSchema]);
export type SynthesisInput = z.infer<typeof synthesisInputSchema>;
export const maxReferenceSeconds = 120;

// Check presence separately from PCM validation so peers can reject invalid
// combinations before requesting any recording or voice file bytes.
export function synthesisSourceError({ options, reference, voiceFile, continuation }: {
  options: SynthesisInput['options'], reference: boolean, voiceFile: boolean, continuation: boolean,
}): string | undefined {
  if (reference && voiceFile) {
    return 'Choose either a reference recording or a voice file';
  }
  switch (options.kind) {
  case 'qwen3-tts-custom-voice':
    return reference || voiceFile || continuation ? 'Qwen3-TTS CustomVoice accepts only a built-in voice' : undefined;
  case 'drama3':
    return reference || continuation ? 'Drama 3 accepts a prepared voice file or no voice' : undefined;
  case 'irodori-tts':
    return options.voice_caption !== undefined && (reference || voiceFile) ? 'A voice caption requires a voice without a reference' : undefined;
  default: {
    const unexpected: never = options;
    throw new Error(String(unexpected));
  }
  }
}

export type EnhancementInput = z.infer<typeof enhancementInputSchema>;
export type ProductionInput = z.infer<typeof productionInputSchema>;
export const audioOutputSchema = audioPcmSchema.extend({
  seed,
  reason: z.enum(['complete', 'frame_limit', 'context_limit', 'model_limit', 'max_seconds']),
});
export type AudioOutput = z.infer<typeof audioOutputSchema>;

const languages = z.array(label).max(256);
export const speechSynthesisModelSchema = z.object({
  modelId,
  kind: z.enum(['qwen3-tts-custom-voice', 'irodori-tts', 'drama3']),
  languages,
  voices: z.array(label).max(64),
  notation: z.enum(['plain', 'tags', 'emoji', 'cues']),
  instructions: z.boolean(),
  voiceCaption: z.boolean(),
  reference: z.enum(['optional', 'required', 'unsupported']),
  voiceFile: z.boolean(),
  continuation: z.boolean(),
});
export const speechRecognitionModelSchema = z.object({
  modelId,
  languages,
  languageSelection: z.boolean(),
  timestamps: z.boolean(),
  streaming: z.boolean(),
  maxSeconds: z.int().positive(),
});
export const audioEnhancementModelSchema = z.object({ modelId, kind: z.literal('re-use') });
export const speechDialogueModelSchema = z.object({ modelId, kind: z.literal('haru'), languages, maxSeconds: z.int().positive() });
export type SpeechSynthesisModel = z.infer<typeof speechSynthesisModelSchema>;
export type SpeechRecognitionModel = z.infer<typeof speechRecognitionModelSchema>;
export type AudioEnhancementModel = z.infer<typeof audioEnhancementModelSchema>;
export type SpeechDialogueModel = z.infer<typeof speechDialogueModelSchema>;
export const transcriptionEventSchema = z.discriminatedUnion('type', [
  z.object({ type: z.literal('textDelta'), text }),
  z.object({ type: z.literal('segment'), startSeconds: z.number().nonnegative(), endSeconds: z.number().nonnegative(), text }),
  z.object({ type: z.literal('completed'), languages, reason: z.enum(['complete', 'model_limit', 'max_seconds']) }),
]);
export type TranscriptionEvent = z.infer<typeof transcriptionEventSchema>;
export type TranscriptionInput = { modelId: string, audio: AudioPcm, language: string | undefined, mode: 'batch' | 'stream', timestamps: boolean };
export type DialogueInput = { modelId: string, audio: { sampleRate: number, samples: ReadableStream<Float32Array<ArrayBuffer>> }, options: z.infer<typeof dialogueOptionsSchema> };
export type DialogueFrame = AudioPcm & { text: string };
export interface AudioInference {
  listSpeechSynthesisModels({ signal }: { signal: AbortSignal }): Promise<SpeechSynthesisModel[]>;
  listSpeechRecognitionModels({ signal }: { signal: AbortSignal }): Promise<SpeechRecognitionModel[]>;
  listAudioEnhancementModels({ signal }: { signal: AbortSignal }): Promise<AudioEnhancementModel[]>;
  listSpeechDialogueModels({ signal }: { signal: AbortSignal }): Promise<SpeechDialogueModel[]>;
  synthesizeSpeech({ input, signal, onProgress }: { input: SynthesisInput, signal: AbortSignal, onProgress: AudioProgressCallback }): Promise<AudioOutput>;
  enhanceAudio({ input, signal, onProgress }: { input: EnhancementInput, signal: AbortSignal, onProgress: AudioProgressCallback }): Promise<AudioOutput>;
  transcribeSpeech({ input, signal, onProgress, onEvent }: {
    input: TranscriptionInput, signal: AbortSignal, onProgress: AudioProgressCallback, onEvent: ({ event }: { event: TranscriptionEvent }) => void,
  }): Promise<void>;
  runSpeechDialogue({ input, signal, onProgress, onFrame }: {
    input: DialogueInput, signal: AbortSignal, onProgress: AudioProgressCallback, onFrame: ({ frame }: { frame: DialogueFrame }) => void,
  }): Promise<'finished' | 'max_seconds'>;
}

export const TEST_ONLY = {
};
