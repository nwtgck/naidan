import path from 'node:path';
import { ESLint } from 'eslint';

function summarize({ results, cwd }) {
  const directories = new Map();
  const categories = new Map();
  const rules = new Map();
  const files = [];
  let unmeasured = 0;

  for (const result of results) {
    const relative = path.relative(cwd, result.filePath);
    const file = path.isAbsolute(relative) || relative.startsWith(`..${path.sep}`)
      ? '(external)' : relative.split(path.sep).join('/');
    const parts = file.split('/');
    const depth = file.startsWith('src/features/') ? 3 : parts[0] === 'src' ? 2 : 1;
    const directory = parts.slice(0, -1).slice(0, depth).join('/') || '(root)';
    const category = file.endsWith('.vue') ? 'vue' : file.endsWith('.test.ts') ? 'test.ts' : 'other';
    const passes = result.stats?.times?.passes ?? [];
    if (!passes.length) {
      unmeasured++;
    }
    let parseMs = 0, rulesMs = 0, totalMs = 0;
    for (const pass of passes) {
      parseMs += pass.parse?.total ?? 0;
      totalMs += pass.total;
      for (const [name, time] of Object.entries(pass.rules ?? {})) {
        rulesMs += time.total;
        rules.set(name, (rules.get(name) ?? 0) + time.total);
      }
    }
    files.push({ file, parseMs, rulesMs, totalMs });
    for (const [groups, key] of [[directories, directory], [categories, category], [categories, 'all']]) {
      const row = groups.get(key) ?? { files: 0, parseMs: 0, rulesMs: 0, totalMs: 0 };
      row.files++;
      row.parseMs += parseMs;
      row.rulesMs += rulesMs;
      row.totalMs += totalMs;
      groups.set(key, row);
    }
  }

  // Pass totals include traversal overhead. Round only after summing all passes.
  return JSON.stringify({
    kind: 'eslint',
    unmeasured,
    categories: Object.fromEntries(categories),
    topDirectories: Object.fromEntries([...directories].sort((a, b) => b[1].totalMs - a[1].totalMs).slice(0, 16)),
    topRulesMs: Object.fromEntries([...rules].sort((a, b) => b[1] - a[1]).slice(0, 12)),
    topFiles: files.sort((a, b) => b.totalMs - a.totalMs).slice(0, 8),
  }, (_, value) => typeof value === 'number' ? Math.round(value) : value);
}

/** @type {import('eslint').ESLint.FormatterFunction} */
export default async function format(results, { cwd, color }) {
  const stylish = await new ESLint({ cwd, overrideConfigFile: true }).loadFormatter('stylish');
  const diagnostics = await stylish.format(results, { color });
  try {
    return `[ci-timing] ${summarize({ results, cwd })}\n${diagnostics}`;
  } catch {
    return diagnostics;
  }
}
