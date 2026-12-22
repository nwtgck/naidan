import { browserInferenceBuffersSchema } from '@/01-models/browser-inference-resources';
import type { ImageDiagnosticListener } from '@/features/stable-diffusion-cpp-browser/diagnostics';
import type { WorkerProxy } from '@/utils/worker-transport';
import type { Request, Progress, WorkerResult, CancelControl, PreviewFrame, PreviewControl, PreviewSettings } from '@/features/stable-diffusion-cpp-browser/types';
import type { ImageEngineInspection, ImageResourceMemory } from '@/features/stable-diffusion-cpp-browser/engine-state';
import { z } from 'zod';
import type { ManagedImageSources } from './shared-model-source';
export type Report = ({ event }: { event: Progress }) => void;
export interface ImageWorker {
  // eslint-disable-next-line local-rules-named-args/require-named-args -- Comlink callbacks must be transferred as top-level arguments.
  generate(request: Request, report: WorkerProxy<Report>): Promise<WorkerResult>;
  cancel({ control }: { control: CancelControl }): void;
  updatePreview({ control }: { control: PreviewControl }): void;
  inspectEngine(): Promise<ImageEngineInspection>;
}

export const sharedImageWorkerEngine = 'stableDiffusionCppBrowser';
export const sharedImageWorkerRole = 'inference';
export const sharedImageResourceRole = 'resources';
export const sharedImageWorkerProbeSchema = z.object({
  file: z.custom<File>(value => typeof File !== 'undefined' && value instanceof File && value.size === 1),
  profile: z.enum(['webgpu-wasm64-jspi', 'webgpu-wasm32-jspi', 'webgpu-wasm32-asyncify']),
});
export const imageResourceReleaseSchema = z.enum(['released', 'idle', 'busy']);
const modelResourceIdSchema = z.uuid();
export const imageResourceInspectRequestSchema = z.object({ resourceId: modelResourceIdSchema }).strict();
export const imageResourceReleaseRequestSchema = z.object({ idleOnly: z.literal(true).optional(), resourceId: modelResourceIdSchema.optional(), deadlineAt: z.number().int().nonnegative() }).strict();
export const sharedImageEngineBusyMessage = 'Image engine is busy';
const imageModelActivityFields = {
  buffers: browserInferenceBuffersSchema.optional(),
  resourceId: modelResourceIdSchema.optional(),
  loadingResourceId: modelResourceIdSchema.optional(),
  runningResourceId: modelResourceIdSchema.optional(),
  wasmCapacityBytes: z.number().int().nonnegative().safe().optional(),
};
const imageModelActivitySchema = z.object(imageModelActivityFields);
export type ImageWorkerModelActivity = z.infer<typeof imageModelActivitySchema>;

function validModelActivity({ resourceId, loadingResourceId, runningResourceId, wasmCapacityBytes }: { resourceId?: string | undefined, loadingResourceId?: string | undefined, runningResourceId?: string | undefined, wasmCapacityBytes?: number | undefined }): boolean {
  return (loadingResourceId === undefined || resourceId === undefined)
    && (runningResourceId === undefined || runningResourceId === resourceId)
    && (wasmCapacityBytes === undefined || (resourceId !== undefined && runningResourceId === undefined));
}

export const imageWorkerActivitySchema = z.object({
  type: z.literal('naidan-image-model-activity-v1'),
  ...imageModelActivityFields,
}).strict().refine(validModelActivity);
export const sharedImageActivitySchema = z.object({
  type: z.literal('naidan-image-shared-activity-v1'),
  active: z.boolean(),
  ...imageModelActivityFields,
}).strict().refine(validModelActivity);
export const sharedImageResourcesReleasedSchema = z.object({
  type: z.literal('naidan-image-resources-released-v1'),
  resourceId: modelResourceIdSchema.optional(),
}).strict();
export type SharedImageResourceWorker = {
  getResourceActivity(): Promise<z.infer<typeof sharedImageActivitySchema>>;
  inspectResourceMemory({ resourceId }: { resourceId: string }): Promise<ImageResourceMemory | undefined>;
  releaseResources({ resourceId, deadlineAt, idleOnly }: { resourceId: string | undefined, deadlineAt: number, idleOnly?: true }): Promise<z.infer<typeof imageResourceReleaseSchema>>;
};
export type SharedImageWorker = Omit<ImageWorker, 'generate'> & SharedImageResourceWorker & {
  // eslint-disable-next-line local-rules-named-args/require-named-args -- Comlink callbacks must be transferred as top-level arguments.
  generate(input: { request: Request, managedSources?: ManagedImageSources }, report: WorkerProxy<Report>): Promise<WorkerResult>;
  probe({ file, profile }: { file: File, profile: Request['artifact']['profile'] }): Promise<boolean>;
  releaseResident(): Promise<void>;
};
export type ImageReleaseReason = 'explicit-release' | 'view-settings-changed' | 'retention-disabled' | 'context-key-changed' | 'forced-abort' | 'failed' | 'page-exit';
export interface ImageClient {
  // A shared wrapper may reserve the lane without loading/replacing any model.
  reserve?({ signal }: { signal: AbortSignal }): { release(): void };
  generate({ request, signal, onProgress, onPreview, onDiagnostic }: { request: Request, signal: AbortSignal, onProgress: Report,
    onPreview?: ({ frame }: { frame: PreviewFrame }) => void, onDiagnostic?: ImageDiagnosticListener }): Promise<WorkerResult>;
  updatePreview({ settings }: { settings: PreviewSettings }): void;
  inspectEngine(): Promise<ImageEngineInspection>;
  inspectResourceMemory?({ resourceId }: { resourceId: string }): Promise<ImageResourceMemory | undefined>;
  getSharedInferenceActive?(): boolean;
  hasSharedWorkerConnection?(): boolean;
  getLoadedModelResourceId?(): string | undefined;
  getNativeModelActivity?(): ImageWorkerModelActivity | undefined;
  releaseResources?(): Promise<z.infer<typeof imageResourceReleaseSchema> | 'failed'>;
  releaseModel?({ resourceId, idleOnly }: { resourceId: string, idleOnly?: true }): Promise<z.infer<typeof imageResourceReleaseSchema> | 'failed'>;
  cancel(): void;
  // eslint-disable-next-line local-rules-named-args/require-named-args -- The named options object is optional for existing callers.
  release(options?: { reason?: ImageReleaseReason }): void;
  dispose(): void;
}
export const TEST_ONLY = {
};
