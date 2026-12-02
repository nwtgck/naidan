import { z } from 'zod';
import { idToRaw } from '@/01-models/ids';
import type { BrowserImageModelLocation } from '@/01-models/types';
import { validModelPath } from '@/features/stable-diffusion-cpp-browser/logic/model-path';
import { requestSchema, type Request } from '@/features/stable-diffusion-cpp-browser/types';

const pathSchema = z.string().refine(path => validModelPath({ path }));
const sourceFields = { path: pathSchema, verifiedSha256: z.string().regex(/^[0-9a-f]{64}$/).optional() };
const managedImageFileSourceSchema = z.discriminatedUnion('kind', [
  z.object({ kind: z.literal('opfs'), ...sourceFields }),
  z.object({ kind: z.literal('host'), directoryId: z.string().min(1).max(256), ...sourceFields }),
]);
type ManagedImageFileSource = z.infer<typeof managedImageFileSourceSchema>;
const managedImageSourcesSchema = z.object({
  models: z.array(z.object({
    primary: managedImageFileSourceSchema,
    companions: z.array(managedImageFileSourceSchema).max(1024),
  })).min(1).max(7),
  loras: z.array(managedImageFileSourceSchema).max(16),
});
export type ManagedImageSources = z.infer<typeof managedImageSourcesSchema>;
export const sharedImageGenerateRequestSchema = z.object({
  request: requestSchema,
  managedSources: managedImageSourcesSchema.optional(),
}).refine(({ request, managedSources }) => managedSources === undefined || (
  request.models.length === managedSources.models.length &&
  request.loras.length === managedSources.loras.length &&
  request.models.every((model, index) => (model.companions?.length ?? 0) === managedSources.models[index]?.companions.length)
), { path: ['managedSources'], message: 'Locations must describe every file in the image model' });

const managedSourcesByFile = new WeakMap<File, ManagedImageFileSource>();

/** Record where the inventory captured this File. Temporary and manually
 * supplied Files have no shared storage identity. RPC can supply the digest
 * it already verified to preserve its content-change detection. */
export function rememberManagedImageFile({ file, location, verifiedSha256 }: { file: File, location: BrowserImageModelLocation, verifiedSha256?: string }): void {
  let source: ManagedImageFileSource;
  switch (location.kind) {
  case 'opfs': source = location;
    break;
  case 'host': source = { ...location, directoryId: idToRaw({ id: location.directoryId }) };
    break;
  case 'temp': return;
  default: {
    const exhaustive: never = location;
    throw new Error(String(exhaustive));
  }
  }
  const parsed = managedImageFileSourceSchema.safeParse(verifiedSha256 === undefined ? source : { ...source, verifiedSha256 });
  if (parsed.success) {
    managedSourcesByFile.set(file, parsed.data);
  }
}

export function managedImageRequestSources({ request }: { request: Request }): ManagedImageSources | undefined {
  const models: ManagedImageSources['models'] = [];
  const loras: ManagedImageSources['loras'] = [];
  for (const model of request.models) {
    const primary = managedSourcesByFile.get(model.file);
    const companions: ManagedImageFileSource[] = [];
    if (primary === undefined) {
      return undefined;
    }
    for (const { file } of model.companions ?? []) {
      const source = managedSourcesByFile.get(file);
      if (source === undefined) {
        return undefined;
      }
      companions.push(source);
    }
    models.push({ primary, companions });
  }
  for (const { file } of request.loras) {
    const source = managedSourcesByFile.get(file);
    if (source === undefined) {
      return undefined;
    }
    loras.push(source);
  }
  return { models, loras };
}

export const TEST_ONLY = {
};
