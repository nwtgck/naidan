import { createImageClient } from '@/features/stable-diffusion-cpp-browser/worker/client';
import { createOwnedImageEngine } from './owned-engine';
import type { ImageClient } from '@/features/stable-diffusion-cpp-browser/worker/types';
import type { BrowserInferenceResourceControl } from '@/01-models/browser-inference-resources';

// Construction is lazy: importing this facade never creates a Worker or probes
// storage. All consumers share ownership rather than sharing raw cancel().
const engine = createOwnedImageEngine({ createClient: createImageClient });

export function createImageEngineClient({ onReleased, workerMode }: {
  onReleased: (() => void) | undefined,
  workerMode?: 'dedicated',
}): ImageClient {
  return engine.createOwner({ onReleased, workerMode });
}

export const stableDiffusionCppBrowserResources: BrowserInferenceResourceControl = {
  ...engine.resources,
  getStatus: () => __BUILD_MODE_IS_STANDALONE__ ? 'unavailable' : engine.resources.getStatus(),
  getLoadedModels: () => __BUILD_MODE_IS_STANDALONE__ ? undefined : engine.resources.getLoadedModels?.(),
};

export const TEST_ONLY = {
};
