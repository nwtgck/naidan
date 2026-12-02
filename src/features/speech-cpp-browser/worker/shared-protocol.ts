import { z } from 'zod';
import { storedSpeechModelSourceSchema } from '@/features/speech-cpp-browser/model-source';
import { speechFailureSchema, speechLoadSchema, type SpeechWorker } from './protocol';
import type { SpeechFailure } from '@/features/speech-cpp-browser/types';
import { recognitionLoadResultSchema, type SpeechRecognitionWorker } from '@/features/speech-cpp-browser/recognition/worker/protocol';

export const sharedSpeechWorkerEngine = 'speechCppBrowser';
export const sharedSpeechWorkerRoles = ['dialogue', 'recognition'] as const;
export type SharedSpeechWorkerRole = (typeof sharedSpeechWorkerRoles)[number];

const modelGeneration = z.number().int().positive().safe();
export const sharedSpeechReferenceSchema = z.object({ modelGeneration }).strict();
const sharedSpeechControl = {
  modelGeneration,
  type: z.literal('naidan_shared_speech_cancel_v1'),
};
export const sharedSpeechCancelSchema = z.object(sharedSpeechControl).strict();
export const sharedSpeechInvalidatedSchema = z.object({ type: z.literal('naidan_shared_speech_invalidated_v1'), modelGeneration }).strict();
export const sharedSpeechLoadSchema = speechLoadSchema.extend({ source: storedSpeechModelSourceSchema.optional() }).strict();
const failedOperation = z.object({ kind: z.literal('failed'), failure: speechFailureSchema });
export const sharedDialogueStartResultSchema = z.discriminatedUnion('kind', [
  z.object({ kind: z.literal('started') }),
  failedOperation,
]);
export const sharedDialogueLoadResultSchema = z.discriminatedUnion('kind', [
  sharedSpeechReferenceSchema.extend({ kind: z.literal('loaded') }),
  failedOperation,
]);
export const sharedRecognitionLoadResultSchema = z.discriminatedUnion('kind', [
  recognitionLoadResultSchema.options[0].extend({ modelGeneration }),
  recognitionLoadResultSchema.options[1],
]);

type ModelReference = z.infer<typeof sharedSpeechReferenceSchema>;
type FailedOperation = { kind: 'failed', failure: SpeechFailure };
type RecognitionLoadResult = Awaited<ReturnType<SpeechRecognitionWorker['loadModel']>>;
type SharedRecognitionLoadResult = (Extract<RecognitionLoadResult, { kind: 'loaded' }> & ModelReference) | Extract<RecognitionLoadResult, { kind: 'failed' }>;
type SharedSpeechLoadRequest = z.infer<typeof sharedSpeechLoadSchema>;
export type SharedDialogueWorker = {
  loadModel({ request }: { request: SharedSpeechLoadRequest }): Promise<(ModelReference & { kind: 'loaded' }) | FailedOperation>;
  start({ request, modelGeneration }: { request: Parameters<SpeechWorker['start']>[0], modelGeneration: number }): Promise<{ kind: 'started' } | FailedOperation>;
  push({ request, modelGeneration }: { request: Parameters<SpeechWorker['push']>[0], modelGeneration: number }): Promise<void>;
  stop({ request, modelGeneration }: { request: Parameters<SpeechWorker['stop']>[0], modelGeneration: number }): Promise<void>;
  releaseModel({ modelGeneration }: { modelGeneration: number }): Promise<void>;
};
export type SharedRecognitionWorker = {
  loadModel({ request }: { request: SharedSpeechLoadRequest }): Promise<SharedRecognitionLoadResult>;
  transcribe({ request, modelGeneration }: { request: Parameters<SpeechRecognitionWorker['transcribe']>[0], modelGeneration: number }): ReturnType<SpeechRecognitionWorker['transcribe']>;
  releaseModel({ modelGeneration }: { modelGeneration: number }): Promise<void>;
};
export type SharedSpeechWorker = SharedDialogueWorker | SharedRecognitionWorker;

export const TEST_ONLY = {
};
