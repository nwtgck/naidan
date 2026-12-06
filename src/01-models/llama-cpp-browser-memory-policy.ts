// Presets express intent without prescribing a memory limit or layout. BiCore
// can choose different layouts for different architectures, then admit each
// layout for the individual model and device. New levels can be added at
// either end without changing any existing ID.
export const LLAMA_CPP_BROWSER_MEMORY_POLICIES = ['memory-saving', 'balanced', 'speed-priority'] as const;
export type LlamaCppBrowserMemoryPolicy = typeof LLAMA_CPP_BROWSER_MEMORY_POLICIES[number];
export const DEFAULT_LLAMA_CPP_BROWSER_MEMORY_POLICY = 'balanced' satisfies LlamaCppBrowserMemoryPolicy;

export const TEST_ONLY = {
};
