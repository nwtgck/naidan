import type { ImageDiagnosticListener } from '@/features/stable-diffusion-cpp-browser/diagnostics';
import type { WorkerProxy } from '@/utils/worker-transport';
import type { Request, Progress, WorkerResult, CancelControl, PreviewFrame, PreviewControl, PreviewSettings } from '@/features/stable-diffusion-cpp-browser/types';
import type { ImageEngineInspection } from '@/features/stable-diffusion-cpp-browser/engine-state';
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
export const sharedImageWorkerProbeSchema = z.object({
  file: z.custom<File>(value => typeof File !== 'undefined' && value instanceof File && value.size === 1),
  profile: z.enum(['webgpu-wasm64-jspi', 'webgpu-wasm32-jspi', 'webgpu-wasm32-asyncify']),
});
export type SharedImageWorker = Omit<ImageWorker, 'generate'> & {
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
  cancel(): void;
  // eslint-disable-next-line local-rules-named-args/require-named-args -- The named options object is optional for existing callers.
  release(options?: { reason?: ImageReleaseReason }): void;
  dispose(): void;
}
export const TEST_ONLY = {
};
