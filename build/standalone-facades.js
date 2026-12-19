export const STANDALONE_FACADES = [
  { facadePath: '@/logic/startup/app-history', standalonePath: 'src/logic/startup/app-history-standalone.ts' },
  { facadePath: '@/features/workflow/providers/local-image', standalonePath: 'src/features/workflow/providers/local-image-standalone.ts' },
  { facadePath: '@/features/image-generation/providers/local-environment', standalonePath: 'src/features/image-generation/providers/local-environment-standalone.ts' },
  { facadePath: '@/features/image-generation/history/worker/client', standalonePath: 'src/features/image-generation/history/worker/client-standalone.ts' },
  { facadePath: '@/features/image-generation/session/query-worker/client', standalonePath: 'src/features/image-generation/session/query-worker/client-standalone.ts' },
  { facadePath: '@/features/naidan-rpc-integration/handlers/inference/resources-factory', standalonePath: 'src/features/naidan-rpc-integration/handlers/inference/resources-standalone.ts' },
  { facadePath: '@/features/image-generation/components/ImageGenerationTranslationDefaults.vue', standalonePath: 'src/features/image-generation/components/ImageGenerationTranslationUnavailable.vue' },
  { facadePath: '@/features/stable-diffusion-cpp-browser/use-image-benchmark', standalonePath: 'src/features/stable-diffusion-cpp-browser/use-image-benchmark-standalone.ts' },
  { facadePath: '@/features/stable-diffusion-cpp-browser/inference/engine', standalonePath: 'src/features/stable-diffusion-cpp-browser/inference/engine-standalone.ts' },
  { facadePath: '@/features/stable-diffusion-cpp-browser/worker/client', standalonePath: 'src/features/stable-diffusion-cpp-browser/worker/client-standalone.ts' },
  { facadePath: '@/features/speech-cpp-browser/worker/client', standalonePath: 'src/features/speech-cpp-browser/worker/client-standalone.ts' },
  { facadePath: '@/features/speech-cpp-browser/recognition/worker/client', standalonePath: 'src/features/speech-cpp-browser/recognition/worker/client-standalone.ts' },
  { facadePath: '@/features/speech-cpp-browser/production/worker/client', standalonePath: 'src/features/speech-cpp-browser/production/worker/client-standalone.ts' },
  { facadePath: '@/features/speech-cpp-browser/resources', standalonePath: 'src/features/speech-cpp-browser/resources-standalone.ts' },
  { facadePath: '@/features/llama-cpp-browser/runtime/artifacts', standalonePath: 'src/features/llama-cpp-browser/runtime/artifacts-standalone.ts' },
  { facadePath: '@/features/llama-cpp-browser/runtime/profile-policy', standalonePath: 'src/features/llama-cpp-browser/runtime/profile-policy-standalone.ts' },
  { facadePath: '@/features/llama-cpp-browser/runtime/detect-profile', standalonePath: 'src/features/llama-cpp-browser/runtime/detect-profile-standalone.ts' },
  { facadePath: '@/features/llama-cpp-browser/performance/q8-diagnostic-client', standalonePath: 'src/features/llama-cpp-browser/performance/q8-diagnostic-client-standalone.ts' },
  { facadePath: '@/logic/hugging-face-download/worker/factory', standalonePath: 'src/logic/hugging-face-download/worker/factory-standalone.ts' },
  { facadePath: '@/features/llama-cpp-browser/hugging-face/writer-client', standalonePath: 'src/features/llama-cpp-browser/hugging-face/writer-client-standalone.ts' },

  { facadePath: '@/features/llama-cpp-browser/hugging-face/download', standalonePath: 'src/features/llama-cpp-browser/hugging-face/download-standalone.ts' },
  { facadePath: '@/features/llama-cpp-browser/worker/client', standalonePath: 'src/features/llama-cpp-browser/worker/client-standalone.ts' },
  { facadePath: '@/features/llama-cpp-browser/worker/shared-resource-client', standalonePath: 'src/features/llama-cpp-browser/worker/shared-resource-client-standalone.ts' },
  { facadePath: '@/features/llama-cpp-browser/provider', standalonePath: 'src/features/llama-cpp-browser/provider-standalone.ts' },
  { facadePath: '@/features/llama-cpp-browser', standalonePath: 'src/features/llama-cpp-browser/index-standalone.ts' },
  {
    facadePath: '@/features/transformers-js/download-verification/size-worker/client',
    standalonePath: 'src/features/transformers-js/download-verification/size-worker/client-standalone.ts',
  },
  {
    facadePath: '@/features/transformers-js/model-support-investigation',
    standalonePath: 'src/features/transformers-js/model-support-investigation/index-standalone.ts',
  },
  {
    facadePath: '@/features/transformers-js/provider',
    standalonePath: 'src/features/transformers-js/provider-standalone.ts',
  },
  {
    facadePath: '@/features/transformers-js',
    standalonePath: 'src/features/transformers-js/index-standalone.ts',
  },
  {
    facadePath: '@/features/advanced-text-editor-v3/worker/client',
    standalonePath: 'src/features/advanced-text-editor-v3/worker/client-standalone.ts',
  },
  {
    facadePath: '@/features/editor-v4/worker/client',
    standalonePath: 'src/features/editor-v4/worker/client-standalone.ts',
  },
  {
    facadePath: '@/features/highlight/worker/client',
    standalonePath: 'src/features/highlight/worker/client-standalone.ts',
  },
  {
    facadePath: '@/features/wesh/worker/client',
    standalonePath: 'src/features/wesh/worker/client-standalone.ts',
  },
  {
    facadePath: '@/features/global-search/worker/client',
    standalonePath: 'src/features/global-search/worker/client-standalone.ts',
  },
  {
    facadePath: '@/features/file-explorer/worker/client',
    standalonePath: 'src/features/file-explorer/worker/client-standalone.ts',
  },
  {
    facadePath: '@/features/transformers-js/worker/client',
    standalonePath: 'src/features/transformers-js/worker/client-standalone.ts',
  },
  {
    facadePath: '@/features/transformers-js/scanner/worker/client',
    standalonePath: 'src/features/transformers-js/scanner/worker/client-standalone.ts',
  },
  {
    facadePath: '@/features/privacy-fetch',
    standalonePath: 'src/features/privacy-fetch/index-standalone.ts',
  },
  {
    facadePath: '@/features/fake-lm',
    standalonePath: 'src/features/fake-lm/index-standalone.ts',
  },
];

export const STANDALONE_WORKER_CLIENT_FACADES = [
  '@/features/speech-cpp-browser/production/worker/client',
  '@/features/llama-cpp-browser/worker/client',
  '@/features/advanced-text-editor-v3/worker/client',
  '@/features/editor-v4/worker/client',
  '@/features/highlight/worker/client',
  '@/features/wesh/worker/client',
  '@/features/global-search/worker/client',
  '@/features/file-explorer/worker/client',
  '@/features/transformers-js/worker/client',
  '@/features/transformers-js/scanner/worker/client',
];

function escapeRegExp({ value }) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function createExactAliasFindRegExp({ facadePath }) {
  return new RegExp(`^${escapeRegExp({ value: facadePath })}$`);
}

export function createStandaloneFacadeAliases({ resolvePath }) {
  return STANDALONE_FACADES.map(({
    facadePath,
    standalonePath,
  }) => ({
    find: createExactAliasFindRegExp({ facadePath }),
    replacement: resolvePath(standalonePath),
  }));
}
