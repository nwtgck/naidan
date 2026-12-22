import { z } from 'zod';
// eslint-disable-next-line local-rules-imports/prefer-root-alias-imports -- The Vite build configuration also imports this schema without the app alias.
import { imageGenerationSamplingSchema } from '../../01-models/image-generation-history.ts';
import { validModelPath } from './logic/model-path.ts';
import { profileOptions, samplerOptions, schedulerOptions, defaultPreviewSettings } from './form-options.ts';
export { defaultPreviewSettings } from './form-options.ts';

export const profileSchema = z.enum(profileOptions);

export function getProfileConfiguration({ profile }: { profile: z.infer<typeof profileSchema> }): { pointerBytes: 4 | 8, memory64: boolean, jspi: boolean, suspension: 'direct' | 'asyncify' } {
  switch (profile) {
  case 'webgpu-wasm32-asyncify': return { pointerBytes: 4, memory64: false, jspi: false, suspension: 'asyncify' };
  case 'webgpu-wasm32-jspi': return { pointerBytes: 4, memory64: false, jspi: true, suspension: 'direct' };
  case 'webgpu-wasm64-jspi': return { pointerBytes: 8, memory64: true, jspi: true, suspension: 'direct' };
  default: {
    const exhaustive: never = profile;
    throw new Error(String(exhaustive));
  }
  }
}

const hashSchema = z.string().regex(/^[0-9a-f]{64}$/);
export const artifactSchema = z.object({
  profile: profileSchema,
  modulePath: z.string().regex(/^stable-diffusion-cpp-runtime\/[0-9a-f]{40}\/[a-z0-9-]+\/core\.mjs$/),
  wasmPath: z.string().regex(/^stable-diffusion-cpp-runtime\/[0-9a-f]{40}\/[a-z0-9-]+\/core\.wasm\.gz$/),
  helpersPath: z.string().regex(/^stable-diffusion-cpp-runtime\/[0-9a-f]{40}\/host\/index\.mjs$/),
  schemaSha256: hashSchema,
  wasmBytes: z.number().int().positive().max(100 * 1024 * 1024),
  wasmSha256: hashSchema,
  // Source-bound feature claim from the verified image manifest. Older
  // artifacts omit it and retain their existing F32/F16-only contract.
  bf16WeightRetention: z.boolean().optional(),
}).superRefine((value, context) => {
  const prefix = value.modulePath.slice(0, value.modulePath.lastIndexOf('/') + 1);
  const sourcePrefix = prefix.slice(0, prefix.slice(0, -1).lastIndexOf('/') + 1);
  if (!value.modulePath.endsWith('/' + value.profile + '/core.mjs') || value.wasmPath !== prefix + 'core.wasm.gz' || value.helpersPath !== sourcePrefix + 'host/index.mjs') {
    context.addIssue({ code: 'custom', message: 'Image runtime members must share a source and profile' });
  }
});
export const imageRuntimeFeaturesSchema = z.object({ ggufOriginalShapes: z.boolean().default(false), bf16WeightRetention: z.boolean().default(false) });
export type ImageRuntimeFeatures = z.infer<typeof imageRuntimeFeaturesSchema>;

/** Resolve only a new or unspecified runtime choice. Explicit and stored
 * values remain unchanged, including BF16 restored on an older engine. */
export function resolveBf16WeightType({ value, bf16WeightRetention }: { value: Parameters['bf16WeightType'] | undefined, bf16WeightRetention: boolean }): Parameters['bf16WeightType'] {
  return value ?? (bf16WeightRetention ? 'bf16' : 'f32');
}

export const configurationSchema = z.discriminatedUnion('kind', [
  z.object({ kind: z.literal('unavailable'), reason: z.enum(['not-installed', 'standalone']) }),
  z.object({ kind: z.literal('available'), sourceCommit: z.string().regex(/^[0-9a-f]{40}$/), artifacts: z.array(artifactSchema).min(1), runtimeFeatures: imageRuntimeFeaturesSchema.default({ ggufOriginalShapes: false, bf16WeightRetention: false }) }).superRefine((value, context) => {
    for (const [index, artifact] of value.artifacts.entries()) {
      if (!artifact.modulePath.startsWith(`stable-diffusion-cpp-runtime/${value.sourceCommit}/`) || (artifact.bf16WeightRetention ?? false) !== value.runtimeFeatures.bf16WeightRetention) {
        context.addIssue({ code: 'custom', path: ['artifacts', index], message: 'Image runtime feature claims must match their source-bound artifacts' });
      }
    }
  }),
]);

export function getImageRuntimeFeatures({ configuration }: { configuration: Configuration }): ImageRuntimeFeatures {
  switch (configuration.kind) {
  case 'available': return configuration.runtimeFeatures;
  case 'unavailable': return { ggufOriginalShapes: false, bf16WeightRetention: false };
  default: {
    const exhaustive: never = configuration;
    throw new Error(String(exhaustive));
  }
  }
}

export const samplerSchema = z.enum(samplerOptions);
export const schedulerSchema = z.enum(schedulerOptions);
export const previewSettingsSchema = z.object({
  enabled: z.boolean(),
  interval: z.number().int().min(1).max(100),
  startStep: z.number().int().min(1).max(100),
  mode: z.enum(['projection', 'vae']),
  maxEdge: z.union([z.literal(0), z.number().int().min(64).max(2048)]),
}).strict();
export type PreviewSettings = z.infer<typeof previewSettingsSchema>;
export const previewControlSchema = z.object({
  type: z.literal('naidan-image-preview-control-v1'),
  runId: z.number().int().positive(),
  revision: z.number().int().nonnegative(),
  settings: previewSettingsSchema,
}).strict();
export const previewFrameSchema = z.object({
  type: z.literal('naidan-image-preview-v1'),
  runId: z.number().int().positive(),
  revision: z.number().int().nonnegative(),
  step: z.number().int().min(1).max(100),
  steps: z.number().int().min(1).max(100),
  width: z.number().int().min(1).max(2048),
  height: z.number().int().min(1).max(2048),
  mode: z.enum(['projection', 'vae']),
  png: z.custom<Blob>(value => typeof Blob !== 'undefined' && value instanceof Blob && value.type === 'image/png' && value.size > 0 && value.size < 32 * 1024 * 1024),
}).strict();
export type PreviewFrame = z.infer<typeof previewFrameSchema>;
export type PreviewControl = z.infer<typeof previewControlSchema>;

/** Cancellation is a run-scoped request, not Worker destruction. */
export const cancelControlSchema = z.object({
  type: z.literal('naidan-image-cancel-v1'),
  runId: z.number().int().positive(),
}).strict();
export type CancelControl = z.infer<typeof cancelControlSchema>;
export const cancelledResultSchema = z.object({ cancelled: z.literal(true), modelResident: z.boolean() }).strict();
export type CancelledResult = z.infer<typeof cancelledResultSchema>;

export const parametersSchema = z.object({
  prompt: z.string().trim().min(1).max(4096).refine(value => !value.includes('\0')),
  negativePrompt: z.string().max(4096).refine(value => !value.includes('\0')),
  width: z.number().int().min(128).max(2048).multipleOf(64),
  height: z.number().int().min(128).max(2048).multipleOf(64),
  steps: z.number().int().min(1).max(100),
  guidance: z.number().min(0).max(30),
  // Keep the exact signed 64-bit value through the form and Worker transport.
  seed: z.string().max(20).regex(/^-?(0|[1-9][0-9]*)$/).pipe(z.string().refine(value => BigInt(value) >= -1n && BigInt(value) <= 9223372036854775807n)),
  sampler: samplerSchema,
  scheduler: schedulerSchema,
  distilledGuidance: z.number().min(0).max(30),
  vaeTiling: z.boolean(),
  vaeTileSize: z.number().int().min(16).max(256).multipleOf(8),
  flashAttention: z.boolean(),
  bf16WeightType: z.enum(['f32', 'f16', 'bf16']).default('f32'),
  qwenVaePolicy: z.enum(['bounded', 'native']).default('bounded'),
  conditioningCacheSize: z.number().int().min(0).max(32),
  modelArguments: z.string().max(4096).refine(value => !value.includes('\0')),
});
export const weightResidencySchema = z.enum(['auto', 'cpu', 'hybrid', 'disk', 'runtime']);
export const modelSlotSchema = z.enum(['model', 'diffusion', 'vae', 'clipL', 'clipG', 't5', 'lm']);
const localFileSchema = z.custom<File>(value => typeof File !== 'undefined' && value instanceof File && Number.isSafeInteger(value.size) && value.size >= 8, 'Choose a local model weight or index file');
const relativePathSchema = z.string().refine(path => validModelPath({ path }));
export const modelFileSchema = z.object({
  slot: modelSlotSchema,
  // Issued only by the published local inventory; manual files use identity tokens in the client.
  modelFilesReuseKey: z.string().min(1).max(1024 * 1024).optional(),
  file: localFileSchema,
  // Relative paths preserve source filenames and index references. Each role
  // receives its own mount root, so identically named files cannot collide.
  relativePath: relativePathSchema.optional(),
  companions: z.array(z.object({ relativePath: relativePathSchema, file: localFileSchema })).max(1024).optional(),
}).superRefine((model, ctx) => {
  const paths = [model.relativePath ?? model.file.name, ...(model.companions ?? []).map(file => file.relativePath)];
  const unique = new Set(paths);
  if (unique.size !== paths.length || paths.some(path => !validModelPath({ path }))) {
    ctx.addIssue({ code: 'custom', message: 'Model paths must be safe and unique' });
  }
  for (const path of paths) {
    const parts = path.split('/');
    parts.pop();
    while (parts.length) {
      if (unique.has(parts.join('/'))) {
        ctx.addIssue({ code: 'custom', message: 'Model file/directory path conflict' });
      }
      parts.pop();
    }
  }
});
/** Run-local adapters. Preference persistence stores only local locators and controls. */
export const loraFileSchema = z.object({
  file: localFileSchema,
  relativePath: relativePathSchema.optional(),
  strength: z.number().finite().min(-10).max(10),
});
export type ImageLora = z.infer<typeof loraFileSchema>;
const inputImageFileSchema = z.custom<File>(value => typeof File !== 'undefined' && value instanceof File
  && Number.isSafeInteger(value.size) && value.size > 0 && ['image/png', 'image/jpeg', 'image/webp'].includes(value.type), 'Choose a PNG, JPEG or WebP image');
/** Initial latents and reference conditioning are independent, run-local inputs. */
export const imageInputsSchema = z.object({
  initImage: inputImageFileSchema.optional(),
  strength: z.number().finite().min(0).max(1),
  referenceImages: z.array(inputImageFileSchema).max(2147483647),
});
export type ImageInputs = z.infer<typeof imageInputsSchema>;
export const requestSchema = z.object({
  debug: z.enum(['off', 'on']).optional(),
  runId: z.number().int().nonnegative().default(0),
  // Set by the window owner before transport, not inferred from names in the Worker.
  sessionId: z.string().max(64).default(''),
  preview: previewSettingsSchema.default({ ...defaultPreviewSettings }),
  artifact: artifactSchema,
  // The application supplies its own base, never a model-controlled URL.
  baseUrl: z.string().url(),
  models: z.array(modelFileSchema).min(1).max(7).superRefine((models, ctx) => {
    const slots = new Set(models.map(model => model.slot));
    if (slots.size !== models.length || slots.has('model') === slots.has('diffusion')) {
      ctx.addIssue({ code: 'custom', message: 'Choose one checkpoint OR one diffusion model, without duplicate slots' });
    }
  }),
  loras: z.array(loraFileSchema).max(16).default([]),
  imageInputs: imageInputsSchema.default({ strength: 0.75, referenceImages: [] }),
  parameters: parametersSchema,
  weightResidency: weightResidencySchema.default('auto'),
  // A GPU budget is not a Wasm heap limit. Bound only exact byte accounting;
  // the separate Wasm32 refinement reflects native size_t, not model file size.
  gpuBudgetMiB: z.number().int().min(512).max(Math.floor(Number.MAX_SAFE_INTEGER / 1024 ** 2)).optional(),
}).refine(value => value.gpuBudgetMiB === undefined || getProfileConfiguration({ profile: value.artifact.profile }).memory64 || value.gpuBudgetMiB <= 4095, { path: ['gpuBudgetMiB'], message: 'The Wasm32 memory accounting budget must be below 4 GiB' }).refine(value => value.parameters.bf16WeightType !== 'bf16' || value.artifact.bf16WeightRetention === true, { path: ['parameters', 'bf16WeightType'], message: 'Retaining BF16 weights requires an updated image runtime' });
export const progressSchema = z.object({
  gpuBytes: z.number().int().nonnegative().safe().optional(),
  cpuBytes: z.number().int().nonnegative().safe().optional(),
  phase: z.enum(['runtime', 'model', 'sampling', 'decoding', 'encoding']),
  step: z.number().int().nonnegative(),
  steps: z.number().int().nonnegative(),
});
export const responseSchema = z.object({
  png: z.custom<Blob>(value => typeof Blob !== 'undefined' && value instanceof Blob && value.type === 'image/png' && value.size > 0 && value.size < 32 * 1024 * 1024),
  width: z.number().int().min(128).max(2048),
  height: z.number().int().min(128).max(2048),
  modelVersion: z.string().max(256),
  uniformOutput: z.boolean().default(false),
  sampling: imageGenerationSamplingSchema.optional(),
});
export const workerResultSchema = z.union([cancelledResultSchema, responseSchema]);
export type WorkerResult = z.infer<typeof workerResultSchema>;
export type Artifact = z.infer<typeof artifactSchema>;
export type Configuration = z.infer<typeof configurationSchema>;
export type Parameters = z.infer<typeof parametersSchema>;
export type WeightResidency = z.infer<typeof weightResidencySchema>;
export type ModelSlot = z.infer<typeof modelSlotSchema>;
export type Request = z.infer<typeof requestSchema>;
export type Progress = z.infer<typeof progressSchema>;
export type Response = z.infer<typeof responseSchema>;
export const TEST_ONLY = {
};
