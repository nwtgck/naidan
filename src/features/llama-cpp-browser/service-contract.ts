import type { LiveOperation } from './live-types';
import type { BrowserInferenceWorkerMode } from '@/01-models/types';
import type { VisionAdmission } from './performance/vision-admission-schema';
import type { MemoryDiagnostics, TrialResidentMemory } from './performance/memory-schema';
import type { Qwen4ModelOptimization } from './performance/model-execution-schema';
import type { Diagnostic } from '@/features/llama-cpp-browser/debug-log';
import type { AudioPreviewDelivery } from '@/features/audio-generation/preview-requests';
import type { AudioGenerationInput, AudioGenerationResult } from '@/features/audio-generation/types';
import type { ProfileCapabilities, ProfileState } from './runtime/profile-capabilities';
import type { DeletionPlan, DeletionResult } from '@/features/llama-cpp-browser/runtime/deletion-plan';
import type { ModelDirectoryInput, EngineState, GenerateInput, GenerationResult, GenerationCallback, LocalModel, RuntimeOptions, Progress } from './types';
import type { ModelImportReceipt } from './model-files';
import type { PromptLookupMode } from './prompt-lookup-mode';
import type { DiagnosticMicrobatchWidth } from './performance/prefill-batch-schema';
import type { Qwen4DecodeMode } from './performance/qwen4-decode-mode';

/** A subsequent measurement cannot safely start without runtime release. */
export class MeasurementWorkerReleaseError extends Error {
  constructor({ cause, previous }: { cause: unknown, previous?: true }) {
    super(previous
      ? 'A previous diagnostics SharedWorker has not confirmed release'
      : 'Could not confirm release of the diagnostics SharedWorker runtime', { cause });
    this.name = 'MeasurementWorkerReleaseError';
  }
}

export interface LlamaCppBrowserService {
  runLiveSession({ modelId, instructions, tools, signal, onProgress, operation }: {
    modelId: LiveOperation['modelId'], instructions: LiveOperation['instructions'], tools: LiveOperation['tools'],
    signal: LiveOperation['signal'], onProgress: LiveOperation['onProgress'], operation: LiveOperation['operation'],
  }): Promise<void>;
  /** Best-effort preparation: never queues behind an existing operation. */
  prepareModel({ modelId, signal, onProgress, imageInput }: { modelId: string, imageInput?: GenerateInput['imageInput'], signal: AbortSignal | undefined, onProgress?: ({ progress }: { progress: Progress }) => void }): Promise<'ready' | 'skipped-busy'>;
  generateAudio({ input, cancellationSignal, completionSignal, preview }: { input: Omit<AudioGenerationInput, 'options'>, cancellationSignal: AbortSignal | undefined, completionSignal?: AbortSignal, preview?: AudioPreviewDelivery }): Promise<AudioGenerationResult>;
  getProfileState(): ProfileState;
  subscribeProfiles({ listener }: { listener: ({ state }: { state: ProfileState }) => void }): () => void;
  probeProfiles({ signal, purpose, workerMode }: { signal: AbortSignal | undefined, purpose?: 'measurement', workerMode?: BrowserInferenceWorkerMode }): Promise<ProfileCapabilities>;
  getState(): EngineState;
  getOptions(): RuntimeOptions;
  subscribeOptions({ listener }: { listener: ({ options }: { options: RuntimeOptions }) => void }): () => void;
  setOptions({ options }: { options: RuntimeOptions }): void;
  subscribe({ listener }: { listener: ({ state }: { state: EngineState }) => void }): () => void;
  subscribeModelList({ listener }: { listener: () => void }): () => void;
  listModelEntries({ signal }: { signal: AbortSignal | undefined }): Promise<LocalModel[]>;
  importModel({ file, signal, storage }: { file: File, signal: AbortSignal | undefined, storage?: 'opfs' | 'temp' }): Promise<ModelImportReceipt>;
  importDirectory({ directory, signal, storage }: { directory: ModelDirectoryInput, signal: AbortSignal | undefined, storage?: 'opfs' | 'temp' }): Promise<ModelImportReceipt>;
  removeTemporaryModel({ modelId, signal }: { modelId: string, signal: AbortSignal | undefined }): Promise<void>;
  removeModel({ plan, signal }: { plan: DeletionPlan, signal: AbortSignal | undefined }): Promise<DeletionResult>;
  generate({ input, onEvent, signal }: {
    input: Omit<GenerateInput, 'options'>, onEvent: GenerationCallback, signal: AbortSignal | undefined,
  }): Promise<GenerationResult>;
  runGenerationOperation({ modelId, signal, operation, onProgress }: {
    modelId?: string,
    signal: AbortSignal | undefined,
    onProgress?: ({ progress }: { progress: Progress }) => void,
    operation: ({ scope }: { scope: LlamaCppGenerationScope }) => Promise<void>,
  }): Promise<void>;
  runPerformanceOperation({ options, signal, operation, workerMode }: {
    options: RuntimeOptions,
    workerMode?: BrowserInferenceWorkerMode,
    signal: AbortSignal | undefined,
    operation: ({ scope }: { scope: LlamaCppPerformanceScope }) => Promise<void>,
  }): Promise<void>;
  restartRuntime({ modelId, signal }: { modelId?: string, signal: AbortSignal | undefined }): Promise<ProfileCapabilities>;
  cancel(): void;
  release(): void;
}
/** A single lane owner, including tool waits outside the native runtime. */
export interface LlamaCppGenerationScope {
  readonly signal: AbortSignal;
  generate: LlamaCppBrowserService['generate'];
}
/** One model's measured trials; shares the ordinary Worker and native loop. */
export interface LlamaCppPerformanceScope {
  readonly signal: AbortSignal;
  readonly options: RuntimeOptions;
  readonly workerMode: BrowserInferenceWorkerMode;
  /** Optional observation after the timed call. A control timeout requires a new Worker. */
  readTrialResidentMemory?({ output }: { output: GenerationResult }): Promise<TrialResidentMemory | undefined>;
  generate({ input, sequence, observation, q2Placement, swaCacheMode, promptLookup, samplingSeed, prefillMicrobatchWidth, gpuProfileProduction, qwen4DecodeMode, onVisionAdmission, onEvent, onSummary, onMemoryDiagnostics, onQwen4Optimization, onProgress, signal }: {
    input: Omit<GenerateInput, 'options'>,
    sequence: 'fresh' | 'continue',
    observation?: 'placement' | 'vision',
    q2Placement?: 'baseline' | 'gpu',
    swaCacheMode?: 'full' | 'compact',
    promptLookup?: PromptLookupMode,
    samplingSeed?: number,
    prefillMicrobatchWidth?: DiagnosticMicrobatchWidth,
    gpuProfileProduction?: true,
    qwen4DecodeMode?: Qwen4DecodeMode,
    onVisionAdmission?: ({ admission }: { admission: VisionAdmission }) => void,
    onEvent: GenerationCallback,
    onSummary: ({ diagnostic }: { diagnostic: Diagnostic }) => void,
    onMemoryDiagnostics?: ({ memory }: { memory: MemoryDiagnostics }) => void,
    onQwen4Optimization?: ({ optimization }: { optimization: Qwen4ModelOptimization }) => void,
    onProgress?: ({ progress }: { progress: Progress }) => void,
    signal: AbortSignal,
  }): Promise<GenerationResult>;
}
export const TEST_ONLY = {
};
