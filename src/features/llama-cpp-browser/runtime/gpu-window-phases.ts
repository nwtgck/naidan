import { maximumQwen4WindowPhaseRecords, nativeWindowPhaseSource, qwen4WindowPhaseRecordSchema, type Qwen4WindowPhases } from '@/features/llama-cpp-browser/performance/qwen4-window-phase-schema';

export const nativeWindowPhasePrefix = `${nativeWindowPhaseSource} `;
const nativeWindowPhaseField = /^([a-z]+(?:_[a-z]+)*)=(-1|0|[1-9][0-9]{0,19})$/;

function parseWindowPhase({ message }: { message: string }) {
  if (message.length > 512) {
    return undefined;
  }
  const [scope, ...fields] = message.slice(nativeWindowPhasePrefix.length).replace(/\r?\n$/, '').split(' ');
  if (!scope) {
    return undefined;
  }
  const row = new Map<string, string | boolean | number>([['scope', scope]]);
  for (const field of fields) {
    const match = nativeWindowPhaseField.exec(field);
    if (!match) {
      return undefined;
    }
    const wireName = match[1]!;
    const value = match[2]!;
    const name = wireName.replace(/_([a-z])/g, (_, letter: string) => letter.toUpperCase());
    if (row.has(name)) {
      return undefined;
    }
    if (name === 'ticket') {
      row.set(name, value);
    } else if (name === 'ranked' || name === 'published' || name === 'reused') {
      if (value !== '0' && value !== '1') {
        return undefined;
      }
      row.set(name, value === '1');
    } else {
      row.set(name, Number(value));
    }
  }
  const parsed = qwen4WindowPhaseRecordSchema.safeParse(Object.fromEntries(row));
  return parsed.success ? parsed.data : undefined;
}

export function captureWindowPhase({ capture, message }: { capture: Qwen4WindowPhases, message: string }): void {
  if (capture.records.length >= maximumQwen4WindowPhaseRecords) {
    capture.droppedRecords++;
    return;
  }
  const record = parseWindowPhase({ message });
  if (!record) {
    capture.invalidRecords++;
    return;
  }
  capture.records.push(record);
}

// Export internal state and logic used only for testing here. Do not reference these in production logic.
// ESLint-required for TypeScript modules.
export const TEST_ONLY = {
};
