import { z } from 'zod';
import { architectureOptimizationPreferenceSchema, type LocalModel } from '@/features/llama-cpp-browser/types';
import { isQwen4DiagnosticModel, type Qwen4NameMatching } from './production-profile-probe';

export const optimizationVariantSchema = z.enum(['global', ...architectureOptimizationPreferenceSchema.options]);
export type OptimizationVariant = z.infer<typeof optimizationVariantSchema>;
export const optimizationSelectionSchema = z.strictObject({
  global: architectureOptimizationPreferenceSchema,
  variants: z.array(optimizationVariantSchema).min(1).refine(values => new Set(values).size === values.length),
});
type Selection = z.infer<typeof optimizationSelectionSchema>;
type Preference = Selection['global'];
export const qwen4ComparisonValues = { ab: ['disabled', 'enabled'], ba: ['enabled', 'disabled'] } satisfies Record<string, Preference[]>;

export function optimizationValue({ variant, global }: { variant: OptimizationVariant, global: Preference }): Preference {
  switch (variant) {
  case 'global': return global;
  case 'enabled': case 'disabled': return variant;
  default: {
    const exhaustive: never = variant;
    throw new Error(String(exhaustive));
  }
  }
}

// Keep the original choices for the archive and UI, but load each effective
// setting just once. The first occurrence determines the execution order.
function effectiveOptimizationChoices({ selection }: { selection: Selection }) {
  return [...new Set(selection.variants.map(variant => optimizationValue({ variant, global: selection.global })))];
}

export function resolveQwen4Selection({ selection, models, matching }: { selection: Selection, models: readonly LocalModel[], matching: Qwen4NameMatching }) {
  const choices = effectiveOptimizationChoices({ selection });
  if (choices.length === 1) {
    return { preference: choices[0]!, order: undefined };
  }
  // The inventory is a scheduling hint only. A comparison still needs the
  // loaded model's requested and selected path to match in both arms.
  const first = { enabled: 'ba', disabled: 'ab' } as const;
  const order = models.some(model => isQwen4DiagnosticModel({ model, matching })) ? first[choices[0]!] : undefined;
  return { preference: selection.global, order };
}

export const TEST_ONLY = {
};
