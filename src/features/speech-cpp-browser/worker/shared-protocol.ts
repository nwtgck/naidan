import { browserInferenceBuffersSchema } from '@/01-models/browser-inference-resources';
import { z } from 'zod';
import { storedSpeechModelSourceSchema } from '@/features/speech-cpp-browser/model-source';
import { speechFailureSchema, speechLoadSchema, speechWasmCapacitySchema, type SpeechWorker } from './protocol';
import type { SpeechFailure } from '@/features/speech-cpp-browser/types';
import { recognitionLoadResultSchema, type SpeechRecognitionWorker } from '@/features/speech-cpp-browser/recognition/worker/protocol';

export const sharedSpeechWorkerEngine = 'speechCppBrowser';
export const sharedSpeechWorkerRoles = ['dialogue', 'recognition'] as const;
export type SharedSpeechWorkerRole = (typeof sharedSpeechWorkerRoles)[number];
export const sharedSpeechResourceRole = 'resources';
export const sharedSpeechWorkerConnectionRoles = [...sharedSpeechWorkerRoles, sharedSpeechResourceRole] as const;
export const sharedSpeechInvestigationSuffix = ':investigation:';

const modelGeneration = z.number().int().positive().safe();
export const sharedSpeechReferenceSchema = z.object({ modelGeneration }).strict();
const sharedSpeechControl = {
  modelGeneration,
  type: z.literal('naidan_shared_speech_cancel_v1'),
};
export const sharedSpeechCancelSchema = z.object(sharedSpeechControl).strict();
export const sharedSpeechInvalidatedSchema = z.object({ type: z.literal('naidan_shared_speech_invalidated_v1'), modelGeneration, reason: z.literal('released').optional() }).strict();
export const sharedSpeechReleaseRequestSchema = z.object({ deadlineMs: z.number().int().positive().safe() }).strict();
export const sharedSpeechReleaseResultSchema = z.enum(['idle', 'released', 'busy']);
const workerInstanceId = z.uuid();
export const sharedSpeechModelResourceSchema = z.object({ idleOnly: z.literal(true).optional(), role: z.enum(sharedSpeechWorkerRoles), workerInstanceId, modelGeneration }).strict();
export const sharedSpeechModelResourceReleaseRequestSchema = sharedSpeechReleaseRequestSchema.extend({ request: sharedSpeechModelResourceSchema });
export type SharedSpeechModelResource = z.infer<typeof sharedSpeechModelResourceSchema>;
export const sharedSpeechResourceActivitySchema = z.object({
  workerInstanceId,
  revision: z.number().int().nonnegative().safe(),
  running: z.boolean(),
  loadedModelCount: z.number().int().min(0).max(2),
  dialogueModelGeneration: modelGeneration.optional(),
  recognitionModelGeneration: modelGeneration.optional(),
  dialogueLoadingModelGeneration: modelGeneration.optional(),
  recognitionLoadingModelGeneration: modelGeneration.optional(),
  dialogueRunningModelGeneration: modelGeneration.optional(),
  recognitionRunningModelGeneration: modelGeneration.optional(),
  dialogueBuffers: browserInferenceBuffersSchema.optional(),
  recognitionBuffers: browserInferenceBuffersSchema.optional(),
  dialogueWasmCapacityBytes: speechWasmCapacitySchema.optional(),
  recognitionWasmCapacityBytes: speechWasmCapacitySchema.optional(),
}).strict();
export const sharedSpeechResourceActivityNotificationSchema = sharedSpeechResourceActivitySchema.extend({ type: z.literal('naidan_shared_speech_resource_activity_v1') });
export type SharedSpeechResourceActivity = z.infer<typeof sharedSpeechResourceActivitySchema>;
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
export type SharedSpeechResourcesWorker = {
  releaseResources({ deadlineMs }: { deadlineMs: number }): Promise<z.infer<typeof sharedSpeechReleaseResultSchema>>;
  releaseModelResource({ request, deadlineMs }: { request: SharedSpeechModelResource, deadlineMs: number }): Promise<z.infer<typeof sharedSpeechReleaseResultSchema>>;
  getResourceActivity(): Promise<SharedSpeechResourceActivity>;
};
export type SharedDialogueWorker = {
  loadModel({ request }: { request: SharedSpeechLoadRequest }): Promise<(ModelReference & { kind: 'loaded' }) | FailedOperation>;
  start({ request, modelGeneration }: { request: Parameters<SpeechWorker['start']>[0], modelGeneration: number }): Promise<{ kind: 'started' } | FailedOperation>;
  push({ request, modelGeneration }: { request: Parameters<SpeechWorker['push']>[0], modelGeneration: number }): Promise<void>;
  stop({ request, modelGeneration }: { request: Parameters<SpeechWorker['stop']>[0], modelGeneration: number }): Promise<void>;
  releaseModel({ modelGeneration }: { modelGeneration: number }): Promise<void>;
} & SharedSpeechResourcesWorker;
export type SharedRecognitionWorker = {
  loadModel({ request }: { request: SharedSpeechLoadRequest }): Promise<SharedRecognitionLoadResult>;
  transcribe({ request, modelGeneration }: { request: Parameters<SpeechRecognitionWorker['transcribe']>[0], modelGeneration: number }): ReturnType<SpeechRecognitionWorker['transcribe']>;
  releaseModel({ modelGeneration }: { modelGeneration: number }): Promise<void>;
} & SharedSpeechResourcesWorker;
export type SharedSpeechWorker = SharedDialogueWorker | SharedRecognitionWorker | SharedSpeechResourcesWorker;

export const TEST_ONLY = {
};
