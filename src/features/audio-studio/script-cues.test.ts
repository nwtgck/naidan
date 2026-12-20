import { describe, expect, it } from 'vitest';
import { cueBounds, cueOptions, customCue, readMarkers, reviseCue, spokenText } from './script-cues';

describe('speech script notation', () => {
  it('keeps the literal manuscript intact and strips only recognized cues for spoken text', () => {
    const text = `\
[calm]At night. [pause]<whisper>  Who is it?  </whisper>.
<unknown>Answer</unknown><slow>  [unfinished`;
    const markers = readMarkers({ text, notation: 'tags' });
    expect(markers.map(({ start, end }) => text.slice(start, end))).toEqual(['[calm]', '[pause]', '<whisper>', '</whisper>']);
    expect(spokenText({ text, notation: 'tags' })).toBe(`\
At night.   Who is it?  .
<unknown>Answer</unknown><slow>  [unfinished`);
    expect(spokenText({ text, notation: 'plain' })).toBe(text);
  });

  it('edits either delimiter as a pair without disturbing nested or adjacent cues', () => {
    const text = 'A<slow> <slow>B[pause]</slow> </slow>C';
    const markers = readMarkers({ text, notation: 'tags' });
    const opening = cueBounds({ markers, selected: markers[0]! });
    const closing = cueBounds({ markers, selected: markers[4]! });
    expect(opening).toEqual(closing);
    const replacement = cueOptions({ notation: 'tags' }).find(cue => cue.open === '<soft>');
    expect(reviseCue({ text, ...closing, replacement })).toEqual({
      value: 'A<soft> <slow>B[pause]</slow> </soft>C',
      caret: 'A<soft>'.length,
    });
    const inner = cueBounds({ markers, selected: markers[3]! });
    expect(reviseCue({ text, ...inner, replacement: undefined }).value).toBe('A<slow> B[pause] </slow>C');
    const point = cueBounds({ markers, selected: markers[2]! });
    expect(reviseCue({ text, ...point, replacement: undefined }).value).toBe('A<slow> <slow>B</slow> </slow>C');
  });

  it('uses UTF-16 offsets for multi-codepoint emoji and does not consume syntax for another model', () => {
    const text = '🌱😮‍💨<slow>hello🤭</slow>[pause]';
    const markers = readMarkers({ text, notation: 'emoji' });
    expect(markers[0]).toMatchObject({ start: '🌱'.length, end: '🌱😮‍💨'.length });
    expect(spokenText({ text, notation: 'emoji' })).toBe('🌱<slow>hello</slow>[pause]');
    expect(spokenText({ text, notation: 'tags' })).toBe('🌱😮‍💨hello🤭');
  });

  it('recognizes only canonical Drama 3 speaker numbers from zero through fifteen', () => {
    const invalid = '<|speaker:16|><|speaker:01|><|speaker:-1|><|speaker:|><|speaker:1';
    const text = '<|speaker:15|>[laughs]A<|speaker:0|> B' + invalid;
    const markers = readMarkers({ text, notation: 'cues' });
    expect(markers.map(marker => marker.speaker)).toEqual([15, undefined, 0]);
    expect(spokenText({ text, notation: 'cues' })).toBe('A B' + invalid);
    expect(spokenText({ text, notation: 'tags' })).toBe(text.replace('[laughs]', ''));
  });

  it('leaves unknown markup, partial tags and multi-line brackets in place', () => {
    const text = `\
<slow>literal </soft> [ ] [not
one cue] [incomplete [pause] <partial`;
    expect(spokenText({ text, notation: 'tags' })).toBe(text.replace('[pause]', ''));
    for (const value of ['', ' ', 'a[b', 'c]d', 'one\rtwo', `\
one
two`]) {
      expect(customCue({ value })).toBeUndefined();
    }
    expect(customCue({ value: ' soft, low voice ' })?.open).toBe('[ soft, low voice ]');
  });
});
