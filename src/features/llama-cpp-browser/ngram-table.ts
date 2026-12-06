import { parseGgufSplitPath } from '@/utils/gguf-file-paths';

type RelativeFile = { relativePath: string };

/** A discovery hint for the published sidecar naming convention. The native
 * loader checks the actual tensor and the main model's expected dimensions. */
export function ngramTableName({ path }: { path: string }): { stem: string, precision: string } | undefined {
  const name = path.split('/').at(-1)!;
  const match = /^(.+?)[-_.]ngram[-_.](BF16|Q8_0)\.gguf$/i.exec(name);
  return match ? { stem: match[1]!, precision: match[2]!.toUpperCase() } : undefined;
}

export function matchesNgramTable({ mainPath, tablePath }: { mainPath: string, tablePath: string }): boolean {
  const table = ngramTableName({ path: tablePath });
  const name = mainPath.split('/').at(-1)!;
  return table !== undefined && name.toLowerCase().startsWith(`${table.stem.toLowerCase()}-`);
}

/** Shared by the repo tree preview, local import and saved model resolution.
 * Only the last split may be external in this layout. llama.cpp verifies
 * that the extra GGUF supplies exactly the one omitted tensor. */
export function matchingNgramTables<File extends RelativeFile>({ model, tables }: {
  model: readonly RelativeFile[], tables: readonly File[],
}): File[] {
  const mainPath = model[0]?.relativePath;
  if (mainPath === undefined) {
    return [];
  }
  const split = parseGgufSplitPath({ relativePath: mainPath });
  if (split !== undefined && (split.index !== 1 || split.count !== model.length + 1)) {
    return [];
  }
  // Prefer the smaller table when both precisions are present. Compare paths
  // directly so the result does not depend on inventory order or locale.
  const isQ8 = ({ file }: { file: File }) => ngramTableName({ path: file.relativePath })?.precision === 'Q8_0';
  return tables.filter(table => matchesNgramTable({ mainPath, tablePath: table.relativePath }))
    .sort((a, b) => Number(isQ8({ file: b })) - Number(isQ8({ file: a })) || (a.relativePath < b.relativePath ? -1 : Number(a.relativePath > b.relativePath)));
}

// Export internal state and logic used only for testing here. Do not reference these in production logic.
// ESLint-required for TypeScript modules.
export const TEST_ONLY = {
};
