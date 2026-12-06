import { parseGgufSplitPath } from '@/utils/gguf-file-paths';
import { ngramTableName, matchingNgramTables } from '@/features/llama-cpp-browser/ngram-table';
export { variantLabel, modelVariantName } from '@/01-models/llama-cpp-browser-model-id';

export function isProjector({ path }: { path: string }): boolean {
  return (path.split('/').at(-1) ?? '').toLowerCase().includes('mmproj');
}

export function modelGroups<T extends { relativePath: string }>({ files }: { files: T[] }): { models: T[][], projectors: T[], ngramTables: T[] } {
  const projectors: T[] = [];
  const ngramTables: T[] = [];
  const groups = new Map<string, T[]>();
  for (const file of files) {
    if (isProjector({ path: file.relativePath })) {
      projectors.push(file);
      continue;
    }
    if (ngramTableName({ path: file.relativePath }) !== undefined) {
      ngramTables.push(file);
      continue;
    }
    const split = parseGgufSplitPath({ relativePath: file.relativePath });
    const key = split ? `split:${split.stem}-of-${String(split.count).padStart(5, '0')}${split.extension}` : `file:${file.relativePath}`;
    const group = groups.get(key) ?? [];
    group.push(file);
    groups.set(key, group);
  }
  const ordered = ({ group }: { group: T[] }): T[] => group.sort((a, b) => a.relativePath < b.relativePath ? -1 : a.relativePath > b.relativePath ? 1 : 0);
  const models = [...groups.values()].map(group => {
    const model = ordered({ group });
    const [table] = matchingNgramTables({ model, tables: ngramTables });
    return table === undefined ? model : [...model, table];
  });
  return { models, projectors: ordered({ group: projectors }), ngramTables };
}

export const TEST_ONLY = {
};
