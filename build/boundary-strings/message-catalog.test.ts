import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

import { afterEach, describe, expect, it } from 'vitest';
import { INDEPENDENT_MESSAGE_SUFFIX } from './independent-messages';

import {
  BOUNDARY_STRING_LOCALES,
  boundaryStringMessageFilePath,
  classifyBoundaryStringFile,
  createBoundaryStringProjectPaths,
  readBoundaryStringMessageCatalog,
} from './message-catalog';

const temporaryDirectories: string[] = [];
const messageKey = 'ChatInput__type_a_message';

function createFixtureRoot(): string {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'naidan-boundary-strings-'));
  temporaryDirectories.push(root);
  for (const locale of BOUNDARY_STRING_LOCALES) {
    const directory = path.join(root, 'src/strings/messages', messageKey);
    fs.mkdirSync(directory, { recursive: true });
    fs.writeFileSync(
      path.join(directory, `${locale}.ts`),
      `export const ${messageKey} = (): string => "message";\n`,
    );
  }
  return root;
}

function readFixtureCatalog({ root }: {
  root: string;
}) {
  return readBoundaryStringMessageCatalog({
    paths: createBoundaryStringProjectPaths({ root }),
    root,
  });
}

afterEach(() => {
  for (const directory of temporaryDirectories.splice(0)) {
    fs.rmSync(directory, { recursive: true, force: true });
  }
});

describe('Boundary Strings message catalog', () => {
  it('rejects a project without message sources', () => {
    const root = fs.mkdtempSync(path.join(os.tmpdir(), 'naidan-boundary-strings-'));
    temporaryDirectories.push(root);

    expect(() => readFixtureCatalog({ root })).toThrow(
      'Expected a messages directory:',
    );
  });

  it('indexes locale sources in a checkout without generated catalogs', () => {
    const root = createFixtureRoot();
    const catalog = readFixtureCatalog({ root });
    const message = catalog.messages[0];

    expect(catalog.messages).toHaveLength(1);
    expect(message).toEqual({
      key: messageKey,
      modulesByLocale: Object.fromEntries(BOUNDARY_STRING_LOCALES.map((locale) => [
        locale,
        {
          filePath: path.join(root, `src/strings/messages/${messageKey}/${locale}.ts`),
          sourceModuleId: `/src/strings/messages/${messageKey}/${locale}.ts`,
        },
      ])),
    });
    expect(catalog.messagesByKey.get(messageKey)).toBe(message);
  });

  it('classifies catalog, message, and unrelated files without prefix collisions', () => {
    const root = createFixtureRoot();
    const paths = createBoundaryStringProjectPaths({ root });

    expect(classifyBoundaryStringFile({
      filePath: paths.catalogFilePathsByLocale.en,
      paths,
    })).toBe('catalog');
    expect(classifyBoundaryStringFile({
      filePath: boundaryStringMessageFilePath({ key: messageKey, locale: 'ja', paths }),
      paths,
    })).toBe('message-module');
    expect(classifyBoundaryStringFile({
      filePath: `${paths.messagesDirectoryPath}-outside/${messageKey}/ja.ts`,
      paths,
    })).toBe('other');
  });

  function createGroupedFixture(): string {
    const root = createFixtureRoot();
    const group = path.join(root, 'src/strings/messages/0001');
    fs.mkdirSync(group);
    for (const locale of BOUNDARY_STRING_LOCALES) {
      fs.writeFileSync(path.join(group, locale + INDEPENDENT_MESSAGE_SUFFIX),
        'export const Example__open = ({ count }: { count: number }): string => String(count);\n');
    }
    return root;
  }

  it('reports TypeScript parser failures in an independent source', () => {
    const root = createGroupedFixture();
    const file = path.join(root, 'src/strings/messages/0001/en' + INDEPENDENT_MESSAGE_SUFFIX);
    fs.appendFileSync(file, 'export const broken = {;\n');
    expect(() => readFixtureCatalog({ root })).toThrow(file);
  });

  it('uses the same logical ID when a definition moves between independent groups', () => {
    const root = createGroupedFixture();
    const from = readFixtureCatalog({ root }).messagesByKey.get('Example__open')?.modulesByLocale.ja;
    fs.renameSync(path.join(root, 'src/strings/messages/0001'), path.join(root, 'src/strings/messages/0002'));
    const to = readFixtureCatalog({ root }).messagesByKey.get('Example__open')?.modulesByLocale.ja;
    expect(to?.sourceModuleId).toBe('virtual:naidan-boundary-strings/message/ja/Example__open.js');
    expect(to?.sourceModuleId).toBe(from?.sourceModuleId);
    expect(to?.filePath).not.toBe(from?.filePath);
  });

  it('rejects a default or anonymous export in an independent locale file', () => {
    const root = createGroupedFixture();
    fs.writeFileSync(path.join(root, 'src/strings/messages/0001/ja' + INDEPENDENT_MESSAGE_SUFFIX),
      'export default () => "a";\n');
    expect(() => readFixtureCatalog({ root })).toThrow('Expected an exported synchronous function');
  });

  it('rejects empty groups with missing locale files', () => {
    const root = createFixtureRoot();
    fs.mkdirSync(path.join(root, 'src/strings/messages/0001'));
    expect(() => readFixtureCatalog({ root })).toThrow('Missing or non-regular locale file: src/strings/messages/0001/en' + INDEPENDENT_MESSAGE_SUFFIX);
  });

  it('rejects an empty individual message directory', () => {
    const root = createFixtureRoot();
    const messageDirectory = path.join(root, 'src/strings/messages', messageKey);
    fs.rmSync(messageDirectory, { recursive: true });
    fs.mkdirSync(messageDirectory);
    expect(() => readFixtureCatalog({ root })).toThrow('Missing or non-regular locale file: src/strings/messages/' + messageKey + '/en.ts');
  });

  it('rejects a duplicate definition across independent and individual sources', () => {
    const root = createGroupedFixture();
    const folder = path.join(root, 'src/strings/messages/Example__open');
    fs.mkdirSync(folder);
    for (const locale of BOUNDARY_STRING_LOCALES) {
      fs.writeFileSync(path.join(folder, locale + '.ts'), 'export const Example__open = (): string => "";\n');
    }
    expect(() => readFixtureCatalog({ root })).toThrow('Duplicate message key "Example__open"');
  });

  it('rejects grouped locales with a different key set', () => {
    const root = createGroupedFixture();
    fs.writeFileSync(path.join(root, 'src/strings/messages/0001/ja' + INDEPENDENT_MESSAGE_SUFFIX),
      'export const Example__close = (): string => "a";\n');
    expect(() => readFixtureCatalog({ root })).toThrow('keys differ from English (missing: Example__open; extra: Example__close)');
  });

  it('rejects a locale with shorter arguments even if the function type is assignable', () => {
    const root = createGroupedFixture();
    fs.writeFileSync(path.join(root, 'src/strings/messages/0001/ja' + INDEPENDENT_MESSAGE_SUFFIX),
      'export const Example__open = (): string => "a";\n');
    expect(() => readFixtureCatalog({ root })).toThrow('must use the English argument names (count)');
  });

  it('rejects a message when a locale implementation is missing', () => {
    const root = createFixtureRoot();
    fs.rmSync(path.join(root, 'src/strings/messages', messageKey, 'ja.ts'));
    expect(() => readFixtureCatalog({ root })).toThrow('Missing or non-regular locale file: src/strings/messages/' + messageKey + '/ja.ts');
  });
});
