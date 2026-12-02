import { createImageClient } from '@/features/stable-diffusion-cpp-browser/worker/client';
import { createOwnedImageEngine } from './owned-engine';
import type { ImageClient } from '@/features/stable-diffusion-cpp-browser/worker/types';
import type { BrowserInferenceResourceControl } from '@/01-models/browser-inference-resources';
import { observeImageSharedResources } from '@/features/stable-diffusion-cpp-browser/worker/shared-resources';

// Construction is lazy: importing this facade never creates a Worker or probes
// storage. All consumers share ownership rather than sharing raw cancel().
const engine = createOwnedImageEngine({ createClient: createImageClient });
const resources = observeImageSharedResources({ local: engine.resources, hasSharedWorkerConnection: engine.hasSharedWorkerConnection });

export function createImageEngineClient({ onReleased, workerMode }: {
  onReleased: (() => void) | undefined,
  workerMode?: 'dedicated',
}): ImageClient {
  return engine.createOwner({ onReleased, workerMode });
}

export const stableDiffusionCppBrowserResources: BrowserInferenceResourceControl = {
  ...resources,
  getStatus: () => __BUILD_MODE_IS_STANDALONE__ ? 'unavailable' : resources.getStatus(),
  getLoadedModels: () => __BUILD_MODE_IS_STANDALONE__ ? undefined : resources.getLoadedModels?.(),
};

export const TEST_ONLY = {
};
