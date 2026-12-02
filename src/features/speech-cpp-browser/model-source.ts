import { z } from 'zod';
import type { ResolvedModel } from '@/features/llama-cpp-browser/runtime/model-directory';

export const storedSpeechModelSourceSchema = z.object({
  location: z.discriminatedUnion('kind', [
    z.object({ kind: z.literal('opfs-user'), rootName: z.string().min(1).max(255) }).strict(),
    z.object({ kind: z.literal('hugging-face'), repository: z.string().min(1).max(1024) }).strict(),
    z.object({ kind: z.literal('host'), directoryId: z.string().min(1).max(255), repository: z.string().min(1).max(1024) }).strict(),
  ]),
  relativePath: z.string().min(1).max(4096),
}).strict();
type StoredSpeechModelSource = z.infer<typeof storedSpeechModelSourceSchema>;

const storedSources = new WeakMap<File, StoredSpeechModelSource>();

/** The model selection determines the durable cache key. The captured File supplies its bytes. */
export function rememberStoredSpeechModel({ resolved }: { resolved: ResolvedModel }): void {
  const { location, directory: { primaryFile } } = resolved;
  switch (location.kind) {
  case 'opfs-user': case 'hugging-face': case 'host':
    storedSources.set(primaryFile.file, { location, relativePath: primaryFile.relativePath });
    break;
  case 'local-files': case 'temp':
    storedSources.delete(primaryFile.file);
    break;
  default: {
    const exhaustive: never = location;
    throw new Error(String(exhaustive));
  }
  }
}

export function storedSpeechModelSource({ file }: { file: File }): StoredSpeechModelSource | undefined {
  return storedSources.get(file);
}

export const TEST_ONLY = {
};
