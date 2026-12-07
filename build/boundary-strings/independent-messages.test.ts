import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

import { afterEach, describe, expect, it, vi } from 'vitest';

import { INDEPENDENT_MESSAGE_SUFFIX, readIndependentMessages } from './independent-messages';
import { BOUNDARY_STRING_LOCALES } from './message-catalog';
import { repackIndependentMessages } from './repack-messages';

const sourceFile = '/messages/0001/en.independent-functions.ts';
const roots: string[] = [];

function createRepackFixture() {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'naidan-strings-repack-'));
  roots.push(root);
  return { root, messages: path.join(root, 'src/strings/messages') };
}

function writeGroup({ root, name, source }: { root: string; name: string; source: string }): void {
  const folder = path.join(root, 'src/strings/messages', name);
  fs.mkdirSync(folder, { recursive: true });
  for (const locale of BOUNDARY_STRING_LOCALES) {
    fs.writeFileSync(path.join(folder, locale + INDEPENDENT_MESSAGE_SUFFIX), source, 'utf8');
  }
}

afterEach(() => {
  for (const root of roots.splice(0)) {
    fs.rmSync(root, { recursive: true, force: true });
  }
});

describe('independent messages', () => {
  it.each([
    'const prefix = "shared";',
    'import type { Value } from "somewhere";',
    'export const Example__async = async (): Promise<string> => "ready";',
    'export function* Example__generator() { yield "ready"; }',
  ])('rejects a top-level declaration that does not stand alone: %s', (declaration) => {
    const source = declaration + '\nexport const Example__ok = (): string => "ok";\n';
    expect(() => readIndependentMessages({ filePath: sourceFile, source })).toThrow(sourceFile + ':1:1:');
  });

  it.each([
    'export const Example__invalid = (): string => Example__other();',
    'export const Example__invalid = (): string => ({ Example__other }).Example__other();',
    'export const Example__invalid = ({ call }: { call: typeof Example__other }): string => call();',
    'export function Example__invalid<T extends typeof Example__other>({ call }: { call: T }): string { return call(); }',
  ])('reports the referenced message for value and type dependencies: %s', (declaration) => {
    const source = 'export const Example__other = (): string => "text";\n' + declaration;
    expect(() => readIndependentMessages({ filePath: sourceFile, source })).toThrow('cannot reference exported message "Example__other"');
  });

  it('distinguishes shorthand and a shadowed local variable from a sibling export', () => {
    const source = `\
export const Example__other = (): string => "published";
export const Example__shadow = ({ Example__other }: { Example__other: string }): string => ({ Example__other }).Example__other;
`;
    expect([...readIndependentMessages({ filePath: sourceFile, source }).keys()]).toEqual(['Example__other', 'Example__shadow']);
  });

  it('rejects a recursive call through the named-argument export', () => {
    const source = 'export const Example__recursive = ({ n }: { n: number }): string => n > 1 ? Example__recursive({ n: n - 1 }) : "done";';
    expect(() => readIndependentMessages({ filePath: sourceFile, source })).toThrow('cannot reference exported message "Example__recursive"');
  });

  it('reports unattached footer comments before a repack can lose them', () => {
    const source = `\
export const Example__ready = (): string => 'ready';

// Move this comment next to its declaration.
`;
    expect(() => readIndependentMessages({ filePath: sourceFile, source })).toThrow('Attach comments to a message declaration');
  });

  it('preserves trailing and leading comments when repacking the newest pending keys', () => {
    const { root } = createRepackFixture();
    const existing = 'export const Example__existing = (): string => "a"; // existing\r\n';
    const pending = [
      '// pending',
      'export const Example__pending = (): string => "b"; // tail',
      '',
    ].join('\r\n');
    writeGroup({ root, name: '0001', source: existing });
    writeGroup({ root, name: '9999-example', source: pending });
    expect(repackIndependentMessages({ root })).toBe(1);
    const filePath = path.join(root, 'src/strings/messages/0001/en' + INDEPENDENT_MESSAGE_SUFFIX);
    const source = fs.readFileSync(filePath, 'utf8');
    const messages = readIndependentMessages({ filePath, source });
    expect([...messages.values()].map(({ start, end }) => source.slice(start, end).trim())).toEqual([existing.trim(), pending.trim()]);
    expect(repackIndependentMessages({ root })).toBe(0);
    expect(fs.readFileSync(filePath, 'utf8')).toBe(source);
  });

  it('leaves a new pending group alone when it appears after planning', () => {
    const { root, messages } = createRepackFixture();
    const pending = 'export const Example__pending = (): string => "pending";\n';
    const late = 'export const Example__late = (): string => "late";\n';
    writeGroup({ root, name: '9999-first', source: pending });
    const rename = fs.renameSync;
    using spy = vi.spyOn(fs, 'renameSync').mockImplementation((from, to) => {
      if (from === path.join(messages, '9999-first')) {
        writeGroup({ root, name: '9999-late', source: late });
      }
      rename(from, to);
    });
    expect(repackIndependentMessages({ root })).toBe(1);
    expect(spy).toHaveBeenCalled();
    expect(fs.readFileSync(path.join(messages, '9999-late/en' + INDEPENDENT_MESSAGE_SUFFIX), 'utf8')).toBe(late);
    expect(fs.readFileSync(path.join(messages, '0001/en' + INDEPENDENT_MESSAGE_SUFFIX), 'utf8')).toBe(pending);
  });

  it('preserves a save to the settled destination right before it is captured', () => {
    const { root, messages } = createRepackFixture();
    const existing = 'export const Example__existing = (): string => "original";\n';
    const pending = 'export const Example__pending = (): string => "pending";\n';
    writeGroup({ root, name: '0001', source: existing });
    writeGroup({ root, name: '9999-example', source: pending });
    const settled = path.join(messages, '0001');
    const filename = path.join(settled, 'en' + INDEPENDENT_MESSAGE_SUFFIX);
    const edit = existing.replace('"original"', '"edited"');
    const rename = fs.renameSync;
    using spy = vi.spyOn(fs, 'renameSync').mockImplementation((from, to) => {
      if (from === settled) {
        fs.writeFileSync(filename, edit);
      }
      rename(from, to);
    });
    expect(() => repackIndependentMessages({ root })).toThrow('String message files changed during repacking');
    expect(spy).toHaveBeenCalled();
    expect(fs.readFileSync(filename, 'utf8')).toBe(edit);
    expect(fs.readFileSync(path.join(messages, '9999-example/en' + INDEPENDENT_MESSAGE_SUFFIX), 'utf8')).toBe(pending);
  });

  it('keeps edited output and the captured originals when rollback cannot replace that output', () => {
    const { root, messages } = createRepackFixture();
    const existing = 'export const Example__existing = (): string => "original";\n';
    const pending = 'export const Example__pending = (): string => "pending";\n';
    writeGroup({ root, name: '0001', source: existing });
    writeGroup({ root, name: '9999-example', source: pending });
    const settled = path.join(messages, '0001');
    const filename = path.join(settled, 'en' + INDEPENDENT_MESSAGE_SUFFIX);
    const rename = fs.renameSync;
    using spy = vi.spyOn(fs, 'renameSync').mockImplementation((from, to) => {
      rename(from, to);
      if (to === settled && path.basename(from.toString()) === 'output-0') {
        fs.writeFileSync(filename, fs.readFileSync(filename, 'utf8').replace('"original"', '"edited"'));
      }
    });
    expect(() => repackIndependentMessages({ root })).toThrow('Recovery files:');
    expect(spy).toHaveBeenCalled();
    expect(fs.readFileSync(filename, 'utf8')).toContain('"edited"');
    const strings = path.dirname(messages);
    const recovery = fs.readdirSync(strings).find(entry => entry.startsWith('.strings-repack-'));
    expect(recovery).toBeDefined();
    expect(fs.readFileSync(path.join(strings, recovery!, 'input-1-0001/en' + INDEPENDENT_MESSAGE_SUFFIX), 'utf8')).toBe(existing);
    expect(() => repackIndependentMessages({ root })).toThrow('Resolve the previous repacking before trying again.');
  });
});
