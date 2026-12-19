import path from 'node:path';
import { gzipSync } from 'node:zlib';
import { ESLint } from 'eslint';

// Each part is a self-contained gzip stream so partial CI logs remain useful.
// Leave room in an 8 KiB log line for metadata and the runner's timestamp.
function detailLines({ section, rows }) {
  const parts = [];
  function encode({ batch }) {
    const data = gzipSync(JSON.stringify(batch)).toString('base64');
    if (data.length > 7800 && batch.length > 1) {
      const middle = Math.floor(batch.length / 2);
      encode({ batch: batch.slice(0, middle) });
      encode({ batch: batch.slice(middle) });
      return;
    }
    parts.push({ rows: batch.length, data });
  }

  for (let index = 0; index < rows.length; index += 100) {
    encode({ batch: rows.slice(index, index + 100) });
  }
  return parts.map(({ rows, data }, index) => JSON.stringify({
    kind: 'eslint-detail', section, part: index + 1, parts: parts.length, rows, data,
  }));
}

// Detail rows use integer microseconds to preserve sub-millisecond rule costs.
function ruleRows({ entries }) {
  return entries.map(([name, ms]) => [name, Math.round(ms * 1000)]);
}

function summarize({ results, cwd }) {
  const directories = new Map();
  const categories = new Map();
  const rules = new Map();
  const files = [];
  const fileRows = [];
  let unmeasured = 0;

  for (const result of results) {
    const relative = path.relative(cwd, result.filePath);
    const file = path.win32.isAbsolute(relative) || relative === '..' || relative.startsWith(`..${path.sep}`)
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
    const fileRules = new Map();
    for (const pass of passes) {
      parseMs += pass.parse?.total ?? 0;
      totalMs += pass.total;
      for (const [id, time] of Object.entries(pass.rules ?? {})) {
        const name = /^(?:@?[\w-]+\/)*[\w-]+$/u.test(id) ? id : '(other)';
        rulesMs += time.total;
        rules.set(name, (rules.get(name) ?? 0) + time.total);
        fileRules.set(name, (fileRules.get(name) ?? 0) + time.total);
      }
    }
    files.push({ file, parseMs, rulesMs, totalMs });
    fileRows.push([
      file, Math.round(parseMs * 1000), Math.round(rulesMs * 1000), Math.round(totalMs * 1000),
      passes.length, ruleRows({ entries: [...fileRules].sort((a, b) => b[1] - a[1]).slice(0, 3) }),
    ]);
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
  const rankedRules = [...rules].sort((a, b) => b[1] - a[1]);
  const summary = JSON.stringify({
    kind: 'eslint',
    unmeasured,
    categories: Object.fromEntries(categories),
    topDirectories: Object.fromEntries([...directories].sort((a, b) => b[1].totalMs - a[1].totalMs).slice(0, 16)),
    topRulesMs: Object.fromEntries(rankedRules.slice(0, 12)),
    topFiles: files.sort((a, b) => b.totalMs - a.totalMs).slice(0, 8),
  }, (_, value) => typeof value === 'number' ? Math.round(value) : value);
  return [
    summary,
    ...detailLines({ section: 'rules', rows: ruleRows({ entries: rankedRules }) }),
    ...detailLines({ section: 'files', rows: fileRows }),
  ].map(line => `[ci-timing] ${line}`).join('\n');
}

/** @type {import('eslint').ESLint.FormatterFunction} */
export default async function format(results, { cwd, color }) {
  const stylish = await new ESLint({ cwd, overrideConfigFile: true }).loadFormatter('stylish');
  const diagnostics = await stylish.format(results, { color });
  try {
    return `${summarize({ results, cwd })}\n${diagnostics}`;
  } catch {
    return diagnostics;
  }
}
