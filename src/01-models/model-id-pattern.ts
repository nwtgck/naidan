import { z } from 'zod';

export const ModelIdPatternSchema = z.object({
  type: z.literal('regex'),
  pattern: z.string(),
  flags: z.array(z.enum(['i'])),
});
export type ModelIdPattern = z.infer<typeof ModelIdPatternSchema>;

// Preference order comes first. The caller orders candidates to break ties
// within a pattern, e.g. preferring files already available on this device.
export function matchModelIdPatterns({ patterns, availableModelIds }: {
  patterns: readonly ModelIdPattern[], availableModelIds: readonly string[],
}) {
  for (const [index, rule] of patterns.entries()) {
    switch (rule.type) {
    case 'regex':
      try {
        const regex = new RegExp(rule.pattern, rule.flags.join(''));
        const modelId = availableModelIds.find(id => regex.test(id));
        if (modelId) {
          return { kind: 'matched', index, modelId } as const;
        }
      } catch (error) {
        return { kind: 'invalid', index, error: `Invalid regex: ${rule.pattern}. ${error instanceof Error ? error.message : String(error)}` } as const;
      }
      break;
    default: {
      const unexpected: never = rule.type;
      return { kind: 'invalid', index, error: `Unknown model type: ${String(unexpected)}` } as const;
    }
    }
  }
  return { kind: 'unmatched' } as const;
}

export const TEST_ONLY = {
};
