import type { BrowserInferenceResourceControl } from '@/01-models/browser-inference-resources';

export const speechCppBrowserResources: BrowserInferenceResourceControl = {
  getStatus: () => 'unavailable',
  subscribe: () => () => {},
  release: async () => 'idle',
};

export const TEST_ONLY = {
};
