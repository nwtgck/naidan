export const promptLookupModes = ['verify', 'verify-wide'] as const;
export type PromptLookupMode = typeof promptLookupModes[number];

export const promptLookupCandidateLimits = {
  verify: 3,
  'verify-wide': 7,
} as const satisfies Record<PromptLookupMode, number>;

export type PromptLookupCandidateLimit = typeof promptLookupCandidateLimits[PromptLookupMode];
export const maxPromptLookupReplayTokens = 512;

// Export internal state and logic used only for testing here. Do not reference these in production logic.
// ESLint-required for TypeScript modules.
export const TEST_ONLY = {
};
