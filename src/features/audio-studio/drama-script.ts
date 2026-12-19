import { z } from 'zod';
import type { DramaActor, DramaLine } from '@/01-models/audio-workspace';
import { readMarkers } from './script-cues';
import { isScript, looksLikeScriptData, readScriptDocument, type ScriptError, type ScriptModelRequest } from './script-data';
import { speakers } from './studio';

const entry = z.strictObject({
  speaker: z.union([z.string().trim().min(1), z.int().min(0).max(15)]),
  text: z.string(),
  instructions: z.string().optional(),
  pause: z.number().min(0).max(3).optional(),
});
type Dialogue = z.infer<typeof entry>;
type Reading =
  | { kind: 'dialogue', format: 'JSON' | 'JSONL' | 'YAML' | 'Drama 3', entries: Dialogue[], request?: ScriptModelRequest }
  | ScriptError;

// A speaker change, not a newline, starts a new turn. Do not split a cue
// or trim the spaces the author put between a speaker tag and its text.
function readScene({ source, request }: { source: string, request?: ScriptModelRequest }): Reading {
  const entries: Dialogue[] = [];
  let speaker = 0;
  let start = 0;
  for (const tag of readMarkers({ text: source, notation: 'cues' })) {
    if (tag.speaker === undefined) {
      continue;
    }
    if (start || tag.start) {
      entries.push({ speaker, text: source.slice(start, tag.start) });
    }
    speaker = tag.speaker;
    start = tag.end;
  }
  entries.push({ speaker, text: source.slice(start) });
  if (entries.some(item => item.text.includes('<|speaker:'))) {
    return { kind: 'invalid', issue: { kind: 'speaker-tag' } };
  }
  return { kind: 'dialogue', format: 'Drama 3', entries, request };
}

export function readDrama({ source }: { source: string }): Reading {
  if (source.includes('<|speaker:') && !looksLikeScriptData({ source })) {
    return readScene({ source });
  }
  const input = readScriptDocument({ source, collection: 'lines' });
  switch (input.kind) {
  case 'invalid': return input;
  case 'rows': break;
  default: throw new Error(String(input satisfies never));
  }
  if (!input.rows.length) {
    return { kind: 'invalid', issue: { kind: 'no-lines' } };
  }
  const entries: Dialogue[] = [];
  for (const { value, location } of input.rows) {
    if (input.rows.length === 1 && isScript(value) && Object.keys(value).length === 1 && value.text.includes('<|speaker:')) {
      return readScene({ source: value.text, request: input.request });
    }
    const result = entry.safeParse(value);
    if (!result.success) {
      const problem = result.error.issues[0]!;
      if ('keys' in problem) {
        return { kind: 'invalid', location, issue: { kind: 'unknown-keys', keys: problem.keys } };
      }
      const key = problem.path[0];
      if (key === 'pause' || key === 'speaker') {
        return { kind: 'invalid', location, issue: { kind: key } };
      }
      return { kind: 'invalid', location, issue: { kind: 'string', key: key === 'instructions' ? 'instructions' : 'text' } };
    }
    if (result.data.text.includes('<|speaker:')) {
      return { kind: 'invalid', location, issue: { kind: 'nested-tag' } };
    }
    entries.push(result.data);
  }
  return { kind: 'dialogue', entries, format: input.format, request: input.request };
}

export function newActor({ index }: { index: number }): DramaActor {
  return { name: String(index + 1), voice: speakers[index % speakers.length]!, saved: '' };
}

export function assignCast({ entries, previous }: { entries: Dialogue[], previous: DramaActor[] }) {
  const cast: DramaActor[] = [];
  // Reserve the native Drama 3 indices even when the first speaker is not 0.
  for (const { speaker } of entries) {
    if (typeof speaker === 'number') {
      while (cast.length <= speaker) {
        const saved = previous[cast.length];
        cast.push(saved ? { ...saved } : newActor({ index: cast.length }));
      }
    }
  }
  const roles = new Map(cast.map(({ name }, index) => [name, index]));
  const lines = entries.map(({ speaker, text, instructions, pause, ...rest }, index): DramaLine => {
    rest satisfies Record<PropertyKey, never>;
    let slot: number;
    if (typeof speaker === 'number') {
      slot = speaker;
    } else {
      slot = roles.get(speaker) ?? cast.length;
      if (slot === cast.length) {
        const saved = previous.find(item => item.name === speaker);
        cast.push(saved ? { ...saved } : { ...newActor({ index: slot }), name: speaker });
        roles.set(speaker, slot);
      }
    }
    return { id: index + 1, actor: slot, text, direction: instructions ?? '', pause: pause ?? .6, takes: 0 };
  });
  return { cast, lines };
}

export function scriptData({ cast, lines, numbered }: { cast: DramaActor[], lines: DramaLine[], numbered: boolean }) {
  // Native speaker numbers may occur out of order or have identical display names.
  return lines.map(line => ({
    speaker: numbered ? line.actor : cast[line.actor]?.name || line.actor,
    text: line.text,
    instructions: line.direction || undefined,
    pause: line.pause,
  }));
}

export function dramaText({ lines }: { lines: DramaLine[] }) {
  return lines.map(line => '<|speaker:' + line.actor + '|>' + (line.direction ? '[' + line.direction + ']' : '') + line.text).join('');
}

export const TEST_ONLY = {
};
