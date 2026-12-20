import { parseAllDocuments } from 'yaml';
import { z } from 'zod';
import { ModelIdPatternSchema } from '@/01-models/model-id-pattern';
import { lazyStrings } from '@/strings';

type Location = { entry: number } | { line: number } | undefined;
type Row = { value: unknown, location: Location };
type Rows = { kind: 'rows', format: 'JSON' | 'JSONL' | 'YAML', rows: Row[] };

type Issue =
  | { kind: 'empty' | 'invalid-yaml' | 'invalid-json' | 'conflicting-models' | 'model-id' | 'different-requests' }
  | { kind: 'models', index: number | undefined }
  | { kind: 'collection', key: 'scripts' | 'lines' }
  | { kind: 'no-scripts' | 'no-lines' | 'seed' | 'speaker' | 'pause' | 'speaker-tag' | 'nested-tag' }
  | { kind: 'string', key: string }
  | { kind: 'unknown-keys', keys: string[] };

export type ScriptError = { kind: 'invalid', issue: Issue, location?: Location };

// Keep the parsed document independent of language and message loading. Labels
// are resolved only when rendering a validation error.
export function scriptErrorMessage({ error }: { error: ScriptError }) {
  const { issue, location } = error;
  const message = issueMessage({ issue });
  if (message === undefined || !location) {
    return message;
  }
  if ('line' in location) {
    return lazyStrings.scriptData__line({ line: location.line, message });
  }
  return lazyStrings.scriptData__entry({ entry: location.entry, message });
}

function issueMessage({ issue }: { issue: Issue }) {
  switch (issue.kind) {
  case 'empty': return lazyStrings.scriptData__enter_script();
  case 'invalid-yaml': return lazyStrings.scriptData__check_yaml();
  case 'invalid-json': return lazyStrings.scriptData__check_json();
  case 'conflicting-models': return lazyStrings.scriptData__specify_either_model_id_or_models();
  case 'model-id': return lazyStrings.scriptData__model_id_must_be_nonempty();
  case 'different-requests': return lazyStrings.scriptData__one_model_request_per_import();
  case 'models': return lazyStrings.scriptData__check_model_pattern({ index: issue.index });
  case 'collection': return lazyStrings.scriptData__use_a_top_level_array({ key: issue.key });
  case 'no-scripts': return lazyStrings.scriptData__enter_at_least_one_script();
  case 'no-lines': return lazyStrings.scriptData__enter_dialogue();
  case 'seed': return lazyStrings.scriptData__seed_must_be_a_nonnegative_integer();
  case 'speaker': return lazyStrings.scriptData__use_speaker_name_or_number();
  case 'pause': return lazyStrings.scriptData__pause_in_seconds();
  case 'speaker-tag': return lazyStrings.scriptData__check_speaker_tags();
  case 'nested-tag': return lazyStrings.scriptData__use_speaker_or_tags();
  case 'string': return lazyStrings.scriptData__must_be_a_string({ key: issue.key });
  case 'unknown-keys': return lazyStrings.scriptData__unsupported_fields({ keys: issue.keys.join(', ') });
  default: throw new Error(String(issue satisfies never));
  }
}

export function isScript(value: unknown): value is { text: string } {
  return isRecord(value) && typeof value.text === 'string';
}

const exactModel = z.object({ modelId: z.string().trim().min(1) });
const modelRules = z.object({
  models: z.array(ModelIdPatternSchema.extend({
    pattern: z.string().min(1),
    flags: ModelIdPatternSchema.shape.flags.max(1).default([]),
  }).strict()).min(1),
});
export type ScriptModelRequest = z.infer<typeof exactModel> | z.infer<typeof modelRules>;

function isRecord(value: unknown): value is Record<string, unknown> {
  return !!value && typeof value === 'object' && !Array.isArray(value);
}

function isScriptDocument({ value }: { value: unknown }) {
  return isScript(value) || (isRecord(value) && (Array.isArray(value.lines) || Array.isArray(value.scripts)));
}

function rowsFor({ value }: { value: unknown }): Row[] {
  if (Array.isArray(value)) {
    return value.map((entry, index) => ({ value: entry, location: { entry: index + 1 } }));
  }
  return [{ value, location: undefined }];
}

// Try a whole document before treating line breaks as record boundaries.
function readScriptData({ source }: { source: string }): Rows | (ScriptError & { detected: boolean }) {
  const input = source.trimStart();
  if (!input) {
    return { kind: 'invalid', issue: { kind: 'empty' }, detected: false };
  }
  const rows: Row[] = [];
  if (input.startsWith('{') || input.startsWith('[')) {
    try {
      return { kind: 'rows', format: 'JSON', rows: rowsFor({ value: JSON.parse(input) }) };
    } catch {
      for (const [index, line] of source.split('\n').entries()) {
        if (!line.trim()) {
          continue;
        }
        try {
          rows.push({ value: JSON.parse(line.trim()), location: { line: index + 1 } });
        } catch {
          const detected = rows.some(isScriptDocument);
          return { kind: 'invalid', detected, location: detected ? { line: index + 1 } : undefined, issue: { kind: 'invalid-json' } };
        }
      }
      return { kind: 'rows', format: 'JSONL', rows };
    }
  }
  try {
    for (const doc of parseAllDocuments(source, { version: '1.2', uniqueKeys: true })) {
      const problem = doc.errors[0] ?? doc.warnings[0];
      if (problem) {
        const line = problem.linePos?.[0]?.line;
        return { kind: 'invalid', issue: { kind: 'invalid-yaml' }, location: line ? { line } : undefined, detected: rows.some(isScriptDocument) };
      }
      for (const row of rowsFor({ value: doc.toJS({ maxAliasCount: 0 }) })) {
        rows.push(row);
      }
    }
    return { kind: 'rows', format: 'YAML', rows };
  } catch {
    return { kind: 'invalid', issue: { kind: 'invalid-yaml' }, detected: rows.some(isScriptDocument) };
  }
}

// One model choice applies to the whole import. JSONL can put it on a
// separate first line so individual dialogue records can stay unchanged.
export function readScriptDocument({ source, collection }: {
  source: string, collection: 'scripts' | 'lines',
}): (Rows & { request: ScriptModelRequest | undefined }) | ScriptError {
  const input = readScriptData({ source });
  switch (input.kind) {
  case 'invalid': return input;
  case 'rows': break;
  default: throw new Error(String(input satisfies never));
  }
  let request: ScriptModelRequest | undefined;
  const rows: Row[] = [];
  for (const { value, location } of input.rows) {
    if (!isRecord(value)) {
      rows.push({ value, location });
      continue;
    }
    const { modelId, models, ...record } = value;
    if ('modelId' in value || 'models' in value) {
      if ('modelId' in value && 'models' in value) {
        return { kind: 'invalid', issue: { kind: 'conflicting-models' }, location };
      }
      const result = 'modelId' in value ? exactModel.safeParse({ modelId }) : modelRules.safeParse({ models });
      if (!result.success) {
        if ('modelId' in value) {
          return { kind: 'invalid', issue: { kind: 'model-id' }, location };
        }
        const index = result.error.issues[0]?.path[1];
        return { kind: 'invalid', location, issue: { kind: 'models', index: typeof index === 'number' ? index + 1 : undefined } };
      }
      if (request && JSON.stringify(request) !== JSON.stringify(result.data)) {
        return { kind: 'invalid', issue: { kind: 'different-requests' }, location };
      }
      request = result.data;
      if (!rows.length && !Object.keys(record).length) {
        continue;
      }
    }
    if (collection in record) {
      if (input.rows.length !== 1 || Object.keys(record).length !== 1 || !Array.isArray(record[collection])) {
        return { kind: 'invalid', issue: { kind: 'collection', key: collection }, location };
      }
      for (const row of rowsFor({ value: record[collection] })) {
        if (isRecord(row.value) && ('modelId' in row.value || 'models' in row.value)) {
          return { kind: 'invalid', issue: { kind: 'different-requests' }, location: row.location };
        }
        rows.push(row);
      }
    } else {
      rows.push({ value: record, location });
    }
  }
  return { kind: 'rows', rows, format: input.format, request };
}

// A free-form [direction] is also a plausible beginning of a document.
// The JSON arrays we support start with a script object.
export function looksLikeScriptData({ source }: { source: string }) {
  let start = source.trimStart();
  while (start.startsWith('#')) {
    const newline = start.indexOf('\n');
    if (newline < 0) {
      return false;
    }
    start = start.slice(newline + 1).trimStart();
  }
  if (start.startsWith('[')) {
    return start.slice(1).trimStart().startsWith('{');
  }
  return ['{', '---', '- ', 'modelId:', 'models:', 'lines:', 'scripts:', 'text:', 'speaker:', 'instructions:', 'seed:', 'voice_caption:', 'pause:'].some(prefix => start.startsWith(prefix));
}

export function isScriptPaste({ source }: { source: string }) {
  if (!looksLikeScriptData({ source })) {
    return false;
  }
  const result = readScriptData({ source });
  switch (result.kind) {
  case 'rows': return result.rows.some(isScriptDocument);
  case 'invalid': return result.detected;
  default: throw new Error(String(result satisfies never));
  }
}

export const TEST_ONLY = {
};
