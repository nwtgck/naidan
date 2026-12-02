export type BrowserInferenceResourceStatus = 'unavailable' | 'idle' | 'resident' | 'busy';
export type BrowserInferenceResourceReleaseResult = 'released' | 'idle' | 'busy' | 'failed';
export type BrowserInferenceLoadedModel = {
  resourceId: string,
  modelId?: string,
  role?: 'image' | 'speech_dialogue' | 'speech_recognition',
};
export type BrowserInferenceLoadedModels = {
  loadedModelCount: number,
  modelIds?: readonly string[],
  models?: readonly BrowserInferenceLoadedModel[],
};
export type BrowserInferenceModelActivity = {
  loadingModels?: readonly BrowserInferenceLoadedModel[],
  runningResourceIds?: readonly string[],
};
export type BrowserInferenceResourceSnapshot = {
  wasmCapacityBytes?: number,
  runtimeProfiles?: readonly string[],
  trackedDeviceBufferBytes?: string,
  loadedModelCount?: number,
  modelIds?: readonly string[],
};

export type BrowserInferenceResourceControl = {
  getStatus(): BrowserInferenceResourceStatus,
  getLoadedModels?(): BrowserInferenceLoadedModels | undefined,
  getModelActivity?(): BrowserInferenceModelActivity | undefined,
  subscribe({ listener }: { listener(): void }): () => void,
  release(): Promise<BrowserInferenceResourceReleaseResult>,
  releaseModel?({ resourceId }: { resourceId: string }): Promise<BrowserInferenceResourceReleaseResult>,
  inspectMemory?(): Promise<BrowserInferenceResourceSnapshot | undefined>,
};

export const TEST_ONLY = {
};
