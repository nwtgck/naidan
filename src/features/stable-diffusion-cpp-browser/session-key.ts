import type { Request } from './types';
import type { ManagedImageSources } from './worker/shared-model-source';

/** Build the retained context key from model locations, captured metadata and runtime options. */
export function createImageSessionKeys() {
  const files = new WeakMap<File, number>();
  let next = 0;
  function token({ file }: { file: File }): number {
    let value = files.get(file);
    if (value === undefined) {
      value = ++next;
      files.set(file, value);
    }
    return value;
  }
  function fileIdentity({ file, source }: { file: File, source: ManagedImageSources['loras'][number] | undefined }) {
    return source === undefined ? token({ file }) : [source, file.size, file.lastModified];
  }
  function key({ request, allowLibrarySourceReuse, managedSources }: {
    request: Request, allowLibrarySourceReuse?: boolean, managedSources?: ManagedImageSources,
  }): string {
    const { flashAttention, bf16WeightType, conditioningCacheSize, modelArguments } = request.parameters;
    return JSON.stringify({
      artifact: request.artifact,
      baseUrl: request.baseUrl,
      debug: request.debug ?? 'off',
      weightResidency: request.weightResidency,
      gpuBudgetMiB: request.gpuBudgetMiB,
      flashAttention,
      bf16WeightType,
      conditioningCacheSize,
      modelArguments,
      models: request.models.map((model, index) => ({
        slot: model.slot,
        path: model.relativePath ?? model.file.name,
        // Existing Dedicated reuse can recognize a library publication key.
        // Shared reuse uses canonical locations and metadata already on each File.
        source: (managedSources === undefined && allowLibrarySourceReuse !== false ? model.modelFilesReuseKey : undefined) ?? [
          fileIdentity({ file: model.file, source: managedSources?.models[index]?.primary }),
          ...(model.companions ?? []).map(({ relativePath, file }, companionIndex) => ({
            relativePath,
            source: fileIdentity({ file, source: managedSources?.models[index]?.companions[companionIndex] }),
          })).toSorted((left, right) => {
            // File paths are exact identities, including distinct Unicode spellings.
            if (left.relativePath < right.relativePath) {
              return -1;
            }
            if (left.relativePath > right.relativePath) {
              return 1;
            }
            return 0;
          }),
        ],
      })).sort((a, b) => a.slot.localeCompare(b.slot)),
      // Strength is per generation. Files stay mounted while their native
      // adapter state is retained, including a temporary strength of zero.
      loras: request.loras.map(({ file, relativePath, strength: _strength, ...unhandled }, index) => {
        unhandled satisfies Record<PropertyKey, never>;
        return { path: relativePath ?? file.name, file: fileIdentity({ file, source: managedSources?.loras[index] }) };
      }),
    });
  }
  return { key };
}

export const TEST_ONLY = {
};
