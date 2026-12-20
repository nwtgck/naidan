export type SubtitleCue = { from: number, to: number, text: string };
export type TimedSubtitleFormat = 'srt' | 'vtt';
export type SubtitleFormat = TimedSubtitleFormat | 'txt';
export type SubtitleTrack = {
  format: TimedSubtitleFormat,
  captions: SubtitleCue[],
  omittedFormatting: boolean,
};

export class SubtitleSyntaxError extends Error {
  readonly line: number;

  constructor({ line }: { line: number }) {
    super('Invalid subtitle at line ' + line);
    this.line = line;
  }
}

// Parsed cues become editable rows and timeline buttons, so bound both the
// source allocation and the number of rows before replacing the current track.
const maxBytes = 4 * 1024 * 1024;
const maxCues = 10000;

export function subtitleFormat({ file }: { file: File }): TimedSubtitleFormat | undefined {
  const name = file.name.toLowerCase();
  if (name.endsWith('.vtt') || name.endsWith('.webvtt') || file.type === 'text/vtt') {
    return 'vtt';
  }
  if (name.endsWith('.srt') || file.type === 'application/x-subrip') {
    return 'srt';
  }
  return undefined;
}

export async function readSubtitles({ file }: { file: File }): Promise<SubtitleTrack> {
  const format = subtitleFormat({ file });
  if (!format) {
    throw new TypeError('Unsupported subtitles');
  }
  if (file.size > maxBytes) {
    throw new RangeError('Subtitle file too large');
  }
  const source = new TextDecoder('utf-8', { fatal: true }).decode(await file.arrayBuffer());
  return parseSubtitles({ source, format });
}

function parseTimestamp({ token, format, line }: { token: string, format: TimedSubtitleFormat, line: number }): number {
  const fields = token.split(':');
  if (fields.length === 2 && format === 'vtt') {
    fields.unshift('00');
  }
  const [hours, minutes, tail] = fields;
  if (fields.length !== 3 || !hours || !minutes || !tail || !/^\d{2,}$/.test(hours) || !/^[0-5]\d$/.test(minutes)
    || !/^[0-5]\d[.,]\d{3}$/.test(tail) || (format === 'vtt' && tail[2] !== '.')) {
    throw new SubtitleSyntaxError({ line });
  }
  const millis = ((Number(hours) * 60 + Number(minutes)) * 60 + Number(tail.slice(0, 2))) * 1000 + Number(tail.slice(3));
  if (!Number.isSafeInteger(millis)) {
    throw new SubtitleSyntaxError({ line });
  }
  return millis / 1000;
}

function decodeVttText({ text }: { text: string }) {
  // Decode only once, after removing cue tags. Escaped literal tags must
  // survive an edit/export cycle. Never pass file contents to an HTML parser.
  return text.replace(/&(?:amp|lt|gt|nbsp|lrm|rlm|#\d+|#[xX][a-fA-F0-9]+);/g, entity => {
    switch (entity) {
    case '&amp;': return '&';
    case '&lt;': return '<';
    case '&gt;': return '>';
    case '&nbsp;': return '\u00a0';
    case '&lrm;': return '\u200e';
    case '&rlm;': return '\u200f';
    default: {
      const code = Number(entity.slice(2, -1).replace(/^[xX]/, '0x'));
      return code > 0 && code <= 0x10FFFF && (code < 0xD800 || code > 0xDFFF) ? String.fromCodePoint(code) : entity;
    }
    }
  });
}

export function parseSubtitles({ source, format }: { source: string, format: TimedSubtitleFormat }): SubtitleTrack {
  const lines = source.replace(/^\uFEFF/, '').replace(/\r\n?/g, '\n').split('\n');
  const captions: SubtitleCue[] = [];
  let omittedFormatting = false;
  let index = 0;
  const web = format === 'vtt';
  if (web) {
    const signature = lines[0] ?? '';
    if (!/^WEBVTT(?:[ \t]|$)/.test(signature) || signature.includes('-->')) {
      throw new SubtitleSyntaxError({ line: 1 });
    }
    index++;
    // A missing separator must not swallow the first cue as header data.
    while (lines[index]?.trim()) {
      if (lines[index]!.includes('-->')) {
        throw new SubtitleSyntaxError({ line: index + 1 });
      }
      omittedFormatting = true;
      index++;
    }
  }

  while (index < lines.length) {
    if (!lines[index]?.trim()) {
      index++;
      continue;
    }
    const start = index;
    while (lines[index]?.trim()) {
      index++;
    }
    const first = lines[start]!;
    if (web && /^(?:NOTE(?:[ \t]|$)|(?:STYLE|REGION)[ \t]*$)/.test(first)) {
      for (let i = start; i < index; i++) {
        if (lines[i]!.includes('-->')) {
          throw new SubtitleSyntaxError({ line: i + 1 });
        }
      }
      omittedFormatting = true;
      continue;
    }

    // SRT numbers and WebVTT identifiers are labels, never editor row IDs.
    const timing = first.includes('-->') ? start : start + 1;
    if (timing === index || (timing !== start && !web && !/^\d+$/.test(first.trim()))) {
      throw new SubtitleSyntaxError({ line: start + 1 });
    }
    const [begin, arrow, end, ...settings] = lines[timing]!.trim().split(/[ \t]+/);
    if (arrow !== '-->' || !begin || !end || settings.some(token => !token.includes(':') || token.includes('-->'))) {
      throw new SubtitleSyntaxError({ line: timing + 1 });
    }
    const from = parseTimestamp({ token: begin, format, line: timing + 1 });
    const to = parseTimestamp({ token: end, format, line: timing + 1 });
    if (from >= to || timing + 1 >= index) {
      throw new SubtitleSyntaxError({ line: timing + 1 });
    }
    for (let i = timing + 1; i < index; i++) {
      if (/^\s*\d+:\d[^\s]*\s+-->/.test(lines[i]!)) {
        throw new SubtitleSyntaxError({ line: i + 1 });
      }
    }
    const body = lines.slice(timing + 1, index).join('\n');
    const plain = web ? body.replace(/<\/?(?:[a-zA-Z][\w.-]*|\d+:\d[^<>\s]*)(?:[ \t][^<>]*)?>/g, '') : body;
    omittedFormatting ||= settings.length > 0 || (web && timing !== start) || plain !== body;
    const text = web ? decodeVttText({ text: plain }) : plain;
    if (!text.trim() || text.includes('\0')) {
      throw new SubtitleSyntaxError({ line: timing + 2 });
    }
    if (captions.length >= maxCues) {
      throw new RangeError('Too many subtitles');
    }
    captions.push({ from, to, text });
  }
  if (!captions.length) {
    throw new SubtitleSyntaxError({ line: 1 });
  }
  captions.sort((a, b) => a.from - b.from);
  return { format, captions, omittedFormatting };
}

function timestamp({ millis, separator }: { millis: number, separator: ',' | '.' }) {
  const hours = String(Math.floor(millis / 3600000)).padStart(2, '0');
  const minutes = String(Math.floor(millis / 60000) % 60).padStart(2, '0');
  const seconds = String(Math.floor(millis / 1000) % 60).padStart(2, '0');
  const fraction = String(millis % 1000).padStart(3, '0');
  return hours + ':' + minutes + ':' + seconds + separator + fraction;
}

function timedCues({ captions, separator, formatCue }: {
  captions: readonly SubtitleCue[],
  separator: ',' | '.',
  formatCue: ({ number, timing, lines }: { number: number, timing: string, lines: string }) => string,
}) {
  const parts: string[] = [];
  let previousStart = 0;
  for (const caption of captions) {
    const from = Math.round(caption.from * 1000);
    const to = Math.round(caption.to * 1000);
    if (!Number.isSafeInteger(from) || !Number.isSafeInteger(to) || from < previousStart || to <= from) {
      throw new RangeError('Invalid subtitle timing');
    }
    previousStart = from;
    // Blank lines end a timed cue.
    const lines = caption.text.split('\n').filter(line => line.trim()).join('\n');
    const timing = timestamp({ millis: from, separator }) + ' --> ' + timestamp({ millis: to, separator });
    parts.push(formatCue({ number: parts.length + 1, timing, lines }));
  }
  return parts;
}

export function exportSubtitles({ captions, format }: { captions: readonly SubtitleCue[], format: SubtitleFormat }): Blob {
  const cues = captions.map(cue => ({ ...cue, text: cue.text.trim().replace(/\r\n?/g, '\n') })).filter(cue => cue.text);
  switch (format) {
  case 'txt': return new Blob(cues.map(cue => cue.text + '\n'), { type: 'text/plain;charset=utf-8' });
  case 'srt': {
    const parts = timedCues({
      captions: cues,
      separator: ',',
      formatCue: ({ number, timing, lines }) => number + '\n' + timing + '\n' + lines + '\n\n',
    });
    return new Blob(parts, { type: 'application/x-subrip;charset=utf-8' });
  }
  case 'vtt': {
    const parts = timedCues({
      captions: cues,
      separator: '.',
      // Preserve plain text that WebVTT might otherwise interpret as markup.
      formatCue: ({ timing, lines }) => timing + '\n' + lines.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;') + '\n\n',
    });
    return new Blob(['WEBVTT\n\n', ...parts], { type: 'text/vtt;charset=utf-8' });
  }
  default: {
    const unexpected: never = format;
    throw new Error(String(unexpected));
  }
  }
}

export const TEST_ONLY = {
};
