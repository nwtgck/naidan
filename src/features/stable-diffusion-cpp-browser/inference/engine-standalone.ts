import type { BrowserInferenceResourceControl } from '@/01-models/browser-inference-resources';

export { createImageClient as createImageEngineClient } from '@/features/stable-diffusion-cpp-browser/worker/client-standalone';

export const stableDiffusionCppBrowserResources: BrowserInferenceResourceControl = {
  getStatus: () => 'unavailable',
  subscribe: () => () => {},
  release: async () => 'idle',
};

export const TEST_ONLY = {
};
