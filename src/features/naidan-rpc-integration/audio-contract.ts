import { z } from 'zod';
import {
  audioEnhancementModelSchema, audioOutputSchema, audioProgressSchema, audioRateSchema,
  dialogueOptionsSchema, enhancementOptionsSchema, maxAudioOutputSamples, speechDialogueModelSchema,
  speechRecognitionModelSchema, speechSynthesisModelSchema, synthesisInputSchema,
  synthesisOptionsSchema, transcriptionEventSchema,
} from '@/01-models/audio-inference';
import { procedure, rpc } from '@/features/naidan-rpc';

export const audioWireLimits = {
  sampleCount: maxAudioOutputSamples,
  voiceBytes: 16 * 1024 * 1024,
} as const;

// Only finite options and catalog facts are shared with local inference. PCM
// crosses the wire as mono little-endian float32 bytes, never native objects.
// Live input has no declared end. A finite upload must declare its exact size.
const finiteSampleCountSchema = z.int().positive().max(audioWireLimits.sampleCount);
const audioInputSchema = z.object({ sampleRate: audioRateSchema, data: rpc.byteStream() });
const audioUploadSchema = audioInputSchema.extend({ sampleCount: finiteSampleCountSchema });
const voiceFileSchema = z.object({ byteLength: z.int().positive().max(audioWireLimits.voiceBytes), data: rpc.byteStream() });

export const peerSynthesisEventSchema = z.object({
  type: z.literal('completed'),
  sampleCount: finiteSampleCountSchema,
  seed: audioOutputSchema.shape.seed,
  reason: audioOutputSchema.shape.reason,
});
export const peerEnhancementEventSchema = z.object({
  type: z.literal('completed'),
  sampleCount: finiteSampleCountSchema,
  reason: z.literal('complete'),
});
export const peerDialogueEventSchema = z.discriminatedUnion('type', [
  z.object({
    type: z.literal('frame'),
    startSample: z.int().nonnegative(),
    sampleCount: z.int().positive(),
    text: z.string().max(65536),
  }),
  z.object({
    type: z.literal('completed'),
    sampleCount: z.int().nonnegative(),
    reason: z.enum(['finished', 'max_seconds']),
  }),
]);

export const audioMethods = {
  listSpeechSynthesisModels: procedure({
    input: z.object({}),
    result: rpc.stream({ item: speechSynthesisModelSchema }),
    notifications: {},
  }),
  synthesizeSpeech: procedure({
    input: z.object({
      modelId: speechSynthesisModelSchema.shape.modelId,
      text: synthesisInputSchema.shape.text,
      options: synthesisOptionsSchema,
      reference: audioUploadSchema.optional(),
      voiceFile: voiceFileSchema.optional(),
      continuation: z.object({ text: synthesisInputSchema.shape.text, audio: audioUploadSchema }).optional(),
    }),
    result: z.object({
      sampleRate: audioRateSchema,
      audio: rpc.byteStream(),
      events: rpc.stream({ item: peerSynthesisEventSchema }),
    }),
    notifications: { progress: audioProgressSchema },
  }),
  listSpeechRecognitionModels: procedure({
    input: z.object({}),
    result: rpc.stream({ item: speechRecognitionModelSchema }),
    notifications: {},
  }),
  transcribeSpeech: procedure({
    input: z.object({
      modelId: speechRecognitionModelSchema.shape.modelId,
      audio: audioInputSchema,
      language: speechRecognitionModelSchema.shape.languages.element.optional(),
      mode: z.enum(['batch', 'stream']),
      timestamps: z.boolean(),
    }),
    result: rpc.stream({ item: transcriptionEventSchema }),
    notifications: { progress: audioProgressSchema },
  }),
  listAudioEnhancementModels: procedure({
    input: z.object({}),
    result: rpc.stream({ item: audioEnhancementModelSchema }),
    notifications: {},
  }),
  enhanceAudio: procedure({
    input: z.object({
      modelId: audioEnhancementModelSchema.shape.modelId,
      audio: audioUploadSchema,
      options: enhancementOptionsSchema,
    }),
    result: z.object({
      sampleRate: audioRateSchema,
      audio: rpc.byteStream(),
      events: rpc.stream({ item: peerEnhancementEventSchema }),
    }),
    notifications: { progress: audioProgressSchema },
  }),
  listSpeechDialogueModels: procedure({
    input: z.object({}),
    result: rpc.stream({ item: speechDialogueModelSchema }),
    notifications: {},
  }),
  runSpeechDialogue: procedure({
    input: z.object({
      modelId: speechDialogueModelSchema.shape.modelId,
      audio: audioInputSchema,
      options: dialogueOptionsSchema,
    }),
    result: z.object({
      sampleRate: audioRateSchema,
      audio: rpc.byteStream(),
      events: rpc.stream({ item: peerDialogueEventSchema }),
    }),
    notifications: { progress: audioProgressSchema },
  }),
};

export const TEST_ONLY = {
};
