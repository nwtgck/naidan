import { lazyStrings } from '@/strings';
import type { Notation } from './speech-profile';

// The parser never resolves localized labels. Parsing also runs when importing
// a script, before an editor or a locale pack has necessarily loaded.
export type Cue = { open: string, close?: string, label: () => string | undefined };
export type Marker = { start: number, end: number, cue: Cue, pair?: number, closing?: boolean, speaker?: number };

const options: Record<Notation, readonly Cue[]> = {
  tags: [
    { label: () => lazyStrings.speechCues__pause(), open: '[pause]' },
    { label: () => lazyStrings.speechCues__emphasis(), open: '<emphasis>', close: '</emphasis>' },
    { label: () => lazyStrings.speechCues__whisper(), open: '<whisper>', close: '</whisper>' },
    { label: () => lazyStrings.speechCues__slow(), open: '<slow>', close: '</slow>' },
    { label: () => lazyStrings.speechCues__fast(), open: '<fast>', close: '</fast>' },
    { label: () => lazyStrings.speechCues__soft(), open: '<soft>', close: '</soft>' },
    { label: () => lazyStrings.speechCues__stress(), open: '<stress>', close: '</stress>' },
    { label: () => lazyStrings.speechCues__forceful(), open: '<forceful>', close: '</forceful>' },
    { label: () => lazyStrings.speechCues__calm_narration(), open: '[calm, measured narration]' },
    { label: () => lazyStrings.speechCues__giggle(), open: '[soft breathy giggle]' },
    { label: () => lazyStrings.speechCues__inhale(), open: '[soft inhalation]' },
  ],
  emoji: [
    { label: () => lazyStrings.speechCues__giggle(), open: '🤭' },
    { label: () => lazyStrings.speechCues__sigh(), open: '😮‍💨' },
    { label: () => lazyStrings.speechCues__whisper(), open: '👂' },
  ],
  cues: [
    { label: () => lazyStrings.speechCues__laugh(), open: '[laughs]' },
    { label: () => lazyStrings.speechCues__whisper(), open: '[whispers]' },
    { label: () => lazyStrings.speechCues__sigh(), open: '[sighs]' },
  ],
  plain: [],
};

export function cueOptions({ notation }: { notation: Notation }) {
  return options[notation];
}

export function customCue({ value }: { value: string }): Cue | undefined {
  if (!value.trim() || value.includes('[') || value.includes(']') || value.includes('\r') || value.includes('\n')) {
    return;
  }
  return { open: '[' + value + ']', label: () => value };
}

// Treat both ends of a scope as handles on the same cue. Replace just the
// delimiters so other directions and whitespace inside the range survive.
export function cueBounds({ markers, selected }: { markers: Marker[], selected: Marker }) {
  const other = markers.find(marker => marker.start === selected.pair);
  if (!other) {
    return { first: selected, last: selected };
  }
  return selected.closing ? { first: other, last: selected } : { first: selected, last: other };
}

export function reviseCue({ text, first, last, replacement }: {
  text: string, first: Marker, last: Marker, replacement: Cue | undefined,
}) {
  const body = text.slice(first.end, last.start);
  const opening = replacement?.open ?? '';
  return {
    value: text.slice(0, first.start) + opening + body + (replacement?.close ?? '') + text.slice(last.end),
    caret: first.start + opening.length,
  };
}

function readSpeaker({ text, start }: { text: string, start: number }): Marker | undefined {
  const prefix = '<|speaker:';
  if (!text.startsWith(prefix, start)) {
    return;
  }
  const digits = start + prefix.length;
  const end = text.startsWith('|>', digits + 1) ? digits + 1 : digits + 2;
  if (!text.startsWith('|>', end)) {
    return;
  }
  const number = text.slice(digits, end);
  const speaker = Number(number);
  if (String(speaker) !== number || !Number.isInteger(speaker) || speaker < 0 || speaker > 15) {
    return;
  }
  return {
    start,
    end: end + 2,
    speaker,
    cue: {
      open: text.slice(start, end + 2),
      label: () => lazyStrings.speechCues__speaker({ number: speaker + 1 }),
    },
  };
}

// Offsets refer to the original UTF-16 string, just like the DOM selection.
// Only matched scopes become controls. A partial draft must survive a view
// change, including unknown syntax, whitespace and incomplete closing tags.
export function readMarkers({ text, notation }: { text: string, notation: Notation }): Marker[] {
  switch (notation) {
  case 'plain': return [];
  case 'emoji': return readEmoji({ text });
  case 'tags':
  case 'cues': return readDirectives({ text, notation });
  default: throw new Error(String(notation satisfies never));
  }
}

function readEmoji({ text }: { text: string }): Marker[] {
  const markers: Marker[] = [];
  let pos = 0;
  while (pos < text.length) {
    const start = pos++;
    const cue = options.emoji.find(item => text.startsWith(item.open, start));
    if (cue) {
      pos = start + cue.open.length;
      markers.push({ start, end: pos, cue });
    }
  }
  return markers;
}

function readDirectives({ text, notation }: { text: string, notation: 'tags' | 'cues' }): Marker[] {
  const markers: Marker[] = [];
  const choices = cueOptions({ notation });
  const stack: Marker[] = [];
  let pos = 0;
  while (pos < text.length) {
    const start = pos++;
    if (text[start] === '[') {
      while (pos < text.length && !'[]\r\n'.includes(text[pos]!)) {
        pos++;
      }
      if (text[pos] !== ']') {
        continue;
      }
      const value = text.slice(start + 1, pos++);
      const code = text.slice(start, pos);
      const cue = choices.find(item => item.open === code) ?? customCue({ value });
      if (cue) {
        markers.push({ start, end: pos, cue });
      }
      continue;
    }
    if (text[start] !== '<') {
      continue;
    }
    switch (notation) {
    case 'cues': {
      const speaker = readSpeaker({ text, start });
      if (speaker) {
        markers.push(speaker);
        pos = speaker.end;
      }
      continue;
    }
    case 'tags': break;
    default: throw new Error(String(notation satisfies never));
    }
    const open = stack.at(-1);
    if (open?.cue.close && text.startsWith(open.cue.close, start)) {
      stack.pop();
      open.pair = start;
      pos = start + open.cue.close.length;
      markers.push({ start, end: pos, cue: open.cue, pair: open.start, closing: true });
      continue;
    }
    const cue = choices.find(item => item.close && text.startsWith(item.open, start));
    if (cue) {
      pos = start + cue.open.length;
      const marker = { start, end: pos, cue };
      stack.push(marker);
      markers.push(marker);
    }
  }
  return markers.filter(marker => !marker.cue.close || marker.pair !== undefined);
}

export function spokenText({ text, notation }: { text: string, notation: Notation }) {
  let from = 0;
  let result = '';
  for (const marker of readMarkers({ text, notation })) {
    result += text.slice(from, marker.start);
    from = marker.end;
  }
  return result + text.slice(from);
}

// Export internal state and logic used only for testing here. Do not reference these in production logic.
// ESLint-required for TypeScript modules.
export const TEST_ONLY = {
};
