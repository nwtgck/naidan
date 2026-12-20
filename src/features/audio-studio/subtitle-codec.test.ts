// @vitest-environment node
import { describe, expect, it } from 'vitest';
import { exportSubtitles, parseSubtitles, readSubtitles, SubtitleSyntaxError } from './subtitle-codec';

describe('subtitle export', () => {
  const captions = [
    { from: 0, to: 1, text: '  ' },
    {
      from: 59.9999,
      to: 61.01,
      text: ['Hello', '', 'world'].join('\r\n'),
    },
    { from: 3600.1, to: 3601.001, text: 'A < B & C > D' },
  ];

  it('rounds to milliseconds across minute boundaries and numbers non-empty SRT cues', async () => {
    const file = exportSubtitles({ captions, format: 'srt' });
    expect(await file.text()).toBe(`\
1
00:01:00,000 --> 00:01:01,010
Hello
world

2
01:00:00,100 --> 01:00:01,001
A < B & C > D

`);
  });

  it('exports WebVTT as escaped cue text with dot-separated fractions', async () => {
    const file = exportSubtitles({ captions, format: 'vtt' });
    expect(await file.text()).toBe(`\
WEBVTT

00:01:00.000 --> 00:01:01.010
Hello
world

01:00:00.100 --> 01:00:01.001
A &lt; B &amp; C &gt; D

`);
  });

  it('checks subtitle timing at the precision of the output format but allows plain text export', async () => {
    const invalid = [{ from: .0001, to: .0002, text: 'Test' }];
    expect(() => exportSubtitles({ captions: invalid, format: 'vtt' })).toThrow(RangeError);
    expect(() => exportSubtitles({ captions: invalid, format: 'srt' })).toThrow(RangeError);
    expect(await exportSubtitles({ captions: invalid, format: 'txt' }).text()).toBe('Test\n');
  });
});

describe('subtitle import', () => {
  it.each(['srt', 'vtt'] as const)('round-trips %s text, overlaps, long hours and millisecond times', async format => {
    const captions = [
      {
        from: 0,
        to: 1.125,
        text: `\
こんにちは
1 < 2 & <i>literal</i> &amp;`,
      },
      { from: 1.001, to: 3, text: '🍃' },
      { from: 360000.031, to: 361200.002, text: 'End' },
    ];
    const blob = exportSubtitles({ format, captions });
    const imported = await readSubtitles({ file: new File([blob], 'episode.' + format.toUpperCase()) });
    expect(imported).toEqual({ format, captions, omittedFormatting: false });
  });

  it('accepts BOM, CRLF, nonsequential numbers and unnumbered SRT cues, ordering by start time', () => {
    const source = ['\uFEFF12', '00:00:03,190 --> 00:00:04,000', 'Later', '', '00:00:00,001 --> 00:00:01,100', 'Earlier'].join('\r\n');
    expect(parseSubtitles({ format: 'srt', source }).captions).toEqual([
      { from: .001, to: 1.1, text: 'Earlier' },
      { from: 3.19, to: 4, text: 'Later' },
    ]);
  });

  it('reads WebVTT blocks and reports simplified formatting, keeping escaped text distinct from cue tags', async () => {
    const source = `\
WEBVTT caption track
Language: en

STYLE
::cue { color: red; }

REGION
id:main

NOTE introduction
do not speak

cue A
00:03.019 --> 00:05.240 align:start position:20%
<v Anne><b>A &amp; B</b></v>
&lt;literal&gt; &#x1F343; &amp;lt;

00:05.240 --> 00:00:08.000
123`;
    const track = parseSubtitles({ source, format: 'vtt' });
    expect(track.omittedFormatting).toBe(true);
    expect(track.captions).toEqual([
      {
        from: 3.019,
        to: 5.24,
        text: `\
A & B
<literal> 🍃 &lt;`,
      },
      { from: 5.24, to: 8, text: '123' },
    ]);
    const srt = await exportSubtitles({ captions: track.captions, format: 'srt' }).text();
    expect(parseSubtitles({ source: srt, format: 'srt' }).captions).toEqual(track.captions);
  });

  it.each([
    ['srt', ''],
    ['srt', '00:60:00,000 --> 01:01:00,000'],
    ['srt', '00:00:01,000 --> 00:00:01,000'],
    ['srt', '00:00:01,000 --> 00:00:00,000'],
    ['vtt', '00:01.000 --> 00:02.000'],
    ['vtt', 'WEBVTTinvalid'],
  ] as const)('rejects malformed %s input %s', (format, line) => {
    expect(() => parseSubtitles({ source: [line, 'Text'].join('\n'), format })).toThrow(SubtitleSyntaxError);
  });

  it('rejects the whole file when a later cue is malformed or missing a separator', () => {
    const start = ['1', '00:00:00,000 --> 00:00:01,000', 'Good'];
    for (const separator of ['', 'continued']) {
      const source = [...start, separator, '2', '00:00:01,000 --> 00:00:65,000', 'Bad'].join('\n');
      expect(() => parseSubtitles({ source, format: 'srt' })).toThrow('line 6');
    }
  });

  it('rejects non-UTF-8, files without timing, and oversized input', async () => {
    await expect(readSubtitles({ file: new File([Uint8Array.of(255)], 'x.srt') })).rejects.toThrow();
    await expect(readSubtitles({ file: new File(['Text'], 'x.txt') })).rejects.toThrow();
    await expect(readSubtitles({ file: new File([new ArrayBuffer(4 * 1024 * 1024 + 1)], 'x.vtt') })).rejects.toThrow(RangeError);
  });
});
