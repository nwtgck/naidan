import { describe, expect, it, vi } from 'vitest';
import { createScriptHistory } from './script-history';

describe('speech editor history', () => {
  it('groups consecutive typing, keeping a pause, cue insertion, and a selection change separate', () => {
    using clock = vi.spyOn(performance, 'now').mockReturnValue(10);
    const history = createScriptHistory({ initial: '' });
    function type({ at, text }: { at: number, text: string }) {
      history.record({
        before: { start: at, end: at },
        after: { text, selection: { start: at + 1, end: at + 1 } },
        inputType: 'insertText',
      });
    }
    type({ at: 0, text: 'a' });
    type({ at: 1, text: 'ab' });
    clock.mockReturnValue(1000);
    type({ at: 2, text: 'abc' });
    type({ at: 0, text: 'dabc' });
    history.record({
      before: { start: 1, end: 4 },
      after: { text: 'd<slow>abc</slow>', selection: { start: 17, end: 17 } },
    });
    expect(history.move({ action: 'undo' })).toEqual({ text: 'dabc', selection: { start: 1, end: 4 } });
    expect(history.move({ action: 'undo' })).toEqual({ text: 'abc', selection: { start: 0, end: 0 } });
    expect(history.move({ action: 'undo' })?.text).toBe('ab');
    expect(history.move({ action: 'undo' })?.text).toBe('');
    expect(history.move({ action: 'undo' })).toBeUndefined();
    expect(history.move({ action: 'redo' })?.text).toBe('ab');
    type({ at: 2, text: 'abd' });
    expect(history.move({ action: 'redo' })).toBeUndefined();
    expect(history.text).toBe('abd');
  });

  it('bounds history and keeps at least the most recent edit for a long document', () => {
    const history = createScriptHistory({ initial: '0' });
    const selection = { start: 0, end: 0 };
    for (let i = 1; i <= 101; i++) {
      history.record({ before: selection, after: { text: String(i), selection } });
    }
    for (let i = 0; i < 100; i++) {
      history.move({ action: 'undo' });
    }
    expect(history.text).toBe('1');
    expect(history.move({ action: 'undo' })).toBeUndefined();
    const text = 'a'.repeat(2_000_001);
    history.record({ before: selection, after: { text, selection } });
    history.record({ before: selection, after: { text: '', selection } });
    expect(history.move({ action: 'undo' })?.text).toBe(text);
    expect(history.move({ action: 'undo' })).toBeUndefined();
  });
});
