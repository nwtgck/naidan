import { describe, expect, it, vi } from 'vitest';
import { assignCast, dramaText, readDrama, scriptData } from './drama-script';
import { isScriptPaste } from './script-data';
import { readScripts } from './script-json';

vi.mock('./studio', () => ({ speakers: ['A', 'B'] }));

describe('script input', () => {
  it('preserves exact text, a zero seed and unsupported keys for review', () => {
    const text = '  [calm]<whisper>誰かがいる。</whisper>  ';
    const source = JSON.stringify({
      modelId: 'hf.co/voice:Q4_0',
      scripts: [
        { text, seed: 0, instructions: 'slowly', voice_caption: 'low', style: 'calm' },
        { text: 'next', style: 'normal' },
      ],
    }, undefined, 2);
    expect(readScripts({ source })).toEqual({
      kind: 'scripts',
      request: { modelId: 'hf.co/voice:Q4_0' },
      scripts: [{ text, seed: 0, instructions: 'slowly', voice_caption: 'low' }, { text: 'next' }],
      extraKeys: ['style'],
    });
  });

  it('supports a separate JSONL header and reports the original failing line without importing a partial document', () => {
    const source = `\

{"models":[{"type":"regex","pattern":"abc","flags":["i"]},{"type":"regex","pattern":"def"}]}

{"text":"first"}
{"text":"second"}`;
    expect(readScripts({ source })).toMatchObject({
      kind: 'scripts',
      scripts: [{ text: 'first' }, { text: 'second' }],
      request: { models: [{ pattern: 'abc', flags: ['i'] }, { pattern: 'def', flags: [] }] },
    });
    const broken = source.slice(0, -1);
    expect(isScriptPaste({ source: broken })).toBe(true);
    expect(readScripts({ source: broken })).toMatchObject({ kind: 'invalid', location: { line: 5 }, issue: { kind: 'invalid-json' } });
  });

  it('accepts multi-document YAML but rejects duplicate keys and aliases', () => {
    expect(readScripts({
      source: `\
text: |-
  # This is text
  [calm]Hello.
---
text: Goodbye.`,
    })).toMatchObject({
      scripts: [{
        text: `\
# This is text
[calm]Hello.`,
      }, { text: 'Goodbye.' }],
    });
    for (const source of [`\
text: first
text: second`, `\
- text: &a first
- text: *a`]) {
      expect(readScripts({ source })).toMatchObject({ kind: 'invalid', issue: { kind: 'invalid-yaml' } });
    }
  });

  it.each([
    ['[calm]Hello', false], ['[{"text":"hello"}]', true], [`\
[pause]
<slow>rest</slow>`, false],
    [`\
- one
- two`, false], [`\
# title
---
lines:
  - speaker: Mina
    text: Hi`, true],
    ['{ "unrelated": true }', false], [`\
modelId: voice
text: hello`, true],
  ] as const)('recognizes a structured paste without intercepting plain text (%s)', (source, expected) => {
    expect(isScriptPaste({ source })).toBe(expected);
  });

  it.each([
    ['{"modelId":"a","models":[],"text":"X"}', 'conflicting-models'],
    ['{"modelId":"  ","text":"X"}', 'model-id'],
    [`\
{"modelId":"a","text":"X"}
{"modelId":"b","text":"Y"}`, 'different-requests'],
    ['{"scripts":[{"text":"X","modelId":"b"}]}', 'different-requests'],
    ['{"text":"X","models":[{"type":"regex","pattern":"abc","flags":["g"]}]}', 'models'],
    ['{"text":"X","models":[{"type":"regex","pattern":"","flags":[]}]}', 'models'],
    ['{"text":"X","seed":-1}', 'seed'], ['{"text":"X","seed":0.3}', 'seed'],
    ['{"text":1}', 'string'], ['{"scripts":"X"}', 'collection'], ['[]', 'no-scripts'],
  ])('rejects invalid script input (%s)', (source, kind) => {
    expect(readScripts({ source })).toMatchObject({ kind: 'invalid', issue: { kind } });
  });
});

describe('drama scripts', () => {
  it('assigns voices by role, preserves existing choices and retains inline cues in commented YAML', () => {
    const source = `\
# Dialogue
modelId: provider/voice
lines:
  - speaker: Mina
    text: "[whispers]Hi."
    instructions: quiet
    pause: 0
  - speaker: Eli
    text: Why?
  - speaker: Mina
    text: Hush.
  - speaker: Kai
    text: What?`;
    const parsed = readDrama({ source });
    if (parsed.kind !== 'dialogue') {
      throw new Error('Expected dialogue');
    }
    expect(parsed.request).toEqual({ modelId: 'provider/voice' });
    const previous = [{ name: 'Kai', voice: 'B', saved: 'saved voice' }];
    const output = assignCast({ entries: parsed.entries, previous });
    expect(output.cast).toEqual([{ name: 'Mina', voice: 'A', saved: '' }, { name: 'Eli', voice: 'B', saved: '' }, previous[0]]);
    expect(output.lines.map(line => line.actor)).toEqual([0, 1, 0, 2]);
    expect(output.lines[0]).toMatchObject({ direction: 'quiet', text: '[whispers]Hi.', pause: 0 });
    expect(scriptData({ ...output, numbered: false })[0]).toEqual(parsed.entries[0]);
  });

  it('round-trips sparse out-of-order native speakers through raw, JSON and numbered records', () => {
    const text = `\
<|speaker:3|>  [laughs]Hi.
Hi again.<|speaker:0|>What?<|speaker:3|>Indeed.`;
    for (const source of [text, JSON.stringify({ modelId: 'drama3', text })]) {
      const parsed = readDrama({ source });
      if (parsed.kind !== 'dialogue') {
        throw new Error('Expected dialogue');
      }
      const output = assignCast({ entries: parsed.entries, previous: [] });
      expect(output.cast).toHaveLength(4);
      expect(output.lines.map(line => line.actor)).toEqual([3, 0, 3]);
      expect(dramaText({ lines: output.lines })).toBe(text);
      const rows = scriptData({ ...output, numbered: true });
      const again = readDrama({ source: rows.map(item => JSON.stringify(item)).join('\n') });
      if (again.kind !== 'dialogue') {
        throw new Error('Expected numbered dialogue');
      }
      expect(assignCast({ entries: again.entries, previous: output.cast })).toEqual(output);
    }
  });

  it.each([
    ['<|speaker:16|>not a role', 'speaker-tag'],
    ['{"speaker":"A","text":"<|speaker:0|>nested"}', 'nested-tag'],
    ['{"speaker":"A","text":"text","bad":true}', 'unknown-keys'],
    ['{"speaker":-1,"text":"text"}', 'speaker'],
    ['{"speaker":0,"text":"text","pause":3.1}', 'pause'],
  ])('rejects invalid dialogue (%s)', (source, kind) => {
    expect(readDrama({ source })).toMatchObject({ kind: 'invalid', issue: { kind } });
  });
});
