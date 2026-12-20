export type ScriptSelection = { start: number, end: number };
export type ScriptSnapshot = { text: string, selection: ScriptSelection };
export type HistoryAction = 'undo' | 'redo';
type Edit = { before: ScriptSnapshot, after: ScriptSnapshot };

// Both the visual editor and Raw edit this same literal string. Never put
// localized cue labels or live DOM ranges into an undo entry.
export function createScriptHistory({ initial }: { initial: string }) {
  const past: Edit[] = [];
  const future: Edit[] = [];
  let current = initial;
  let lastInput: { type: string, time: number } | undefined;

  function record({ before, after, inputType }: {
    before: ScriptSelection, after: ScriptSnapshot, inputType?: string,
  }) {
    if (current === after.text) {
      return;
    }
    const previous = past.at(-1);
    const time = performance.now();
    const continuous = inputType === 'insertText' || inputType === 'deleteContentBackward' || inputType === 'deleteContentForward';
    const group = continuous && before.start === before.end && after.selection.start === after.selection.end;
    if (group && previous && lastInput?.type === inputType && time - lastInput.time < 750
      && previous.after.selection.end === before.start) {
      previous.after = after;
    } else {
      past.push({ before: { text: current, selection: before }, after });
    }
    current = after.text;
    future.length = 0;
    lastInput = group ? { type: inputType, time } : undefined;

    // Limit both long manuscripts and the number of entries in a short line.
    let remaining = 2_000_000;
    for (let index = past.length - 1; index >= 0; index--) {
      remaining -= past[index]!.before.text.length;
      if (remaining < 0 || past.length - index > 100) {
        past.splice(0, Math.min(index + 1, past.length - 1));
        break;
      }
    }
  }

  const directions = {
    undo: { from: past, to: future, snapshot: 'before' },
    redo: { from: future, to: past, snapshot: 'after' },
  } as const;

  function move({ action }: { action: HistoryAction }) {
    const { from, to, snapshot } = directions[action];
    const entry = from.pop();
    if (!entry) {
      return;
    }
    to.push(entry);
    current = entry[snapshot].text;
    lastInput = undefined;
    return entry[snapshot];
  }

  return {
    record,
    move,
    get text() {
      return current;
    },
  };
}

// Export internal state and logic used only for testing here. Do not reference these in production logic.
// ESLint-required for TypeScript modules.
export const TEST_ONLY = {
};
