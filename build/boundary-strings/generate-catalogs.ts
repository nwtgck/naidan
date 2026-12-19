import fs from 'node:fs';
import path from 'node:path';

import { isBoundaryStringDiagnosticError } from './diagnostics.ts';
import {
  BOUNDARY_STRING_LOCALES,
  createBoundaryStringProjectPaths,
  readBoundaryStringMessageCatalog,
  type BoundaryStringMessageDefinition,
  type IndependentMessageCache,
  type BoundaryStringLocale,
} from './message-catalog.ts';
import { withStringSourceWriteLock } from './string-source-lock.ts';

function displayPath({ root, filePath }: { root: string; filePath: string }): string {
  return path.relative(root, filePath).replaceAll('\\', '/');
}

function renderCatalog({ root, messages, locale }: {
  root: string;
  messages: readonly BoundaryStringMessageDefinition[];
  locale: BoundaryStringLocale;
}): string {
  const keys = messages.map(({ key }) => key);
  const lines = [
    '// Generated from src/strings/messages/ and src/01-models/ui-locale.ts.',
    '// Run `npm run strings:catalogs` to regenerate; `npm run strings:catalogs:check` to validate the sources.',
    '',
  ];
  if (keys.some(key => key.startsWith('SHARED__'))) {
    lines.push(
      '// SHARED__ keys intentionally couple every call site to one product-wide copy decision.',
      '// Do not use this scope for deduplication or unclear ownership; follow messages/AGENTS.md.',
    );
  }
  const sharedImports = new Map<string, string[]>();
  const ownerImports = new Map<string, string[]>();
  for (const { key, modulesByLocale } of messages) {
    const specifier = '@/' + displayPath({ root: path.join(root, 'src'), filePath: modulesByLocale[locale].filePath }).slice(0, -3);
    const imports = key.startsWith('SHARED__') ? sharedImports : ownerImports;
    const names = imports.get(specifier);
    if (names === undefined) {
      imports.set(specifier, [key]);
    } else {
      names.push(key);
    }
  }
  lines.push(...[...sharedImports, ...ownerImports].map(([specifier, names]) => `import { ${names.join(', ')} } from '${specifier}';`));
  lines.push('');
  const contract = (() => {
    // eslint-disable-next-line local-rules-switch/force-switch-for-union -- English defines the types; all other registered locales share one contract without a second locale list.
    if (locale === 'en') {
      return {
        declarations: [
          '/* eslint-disable local-rules-named-args/require-named-args -- This catalog contract accepts either supported message signature without weakening each message\'s exact type. */',
          'type BoundaryStringMessage = (() => string) | ((args: never) => string);',
          '/* eslint-enable local-rules-named-args/require-named-args */',
          'type BoundaryStringCatalog = Readonly<Record<string, BoundaryStringMessage>>;',
        ],
        constraint: 'BoundaryStringCatalog',
        exports: ['', 'export type Strings = typeof catalog;', 'export type StringKey = keyof Strings;'],
      };
    }
    return { declarations: ["import type { Strings } from './en';"], constraint: 'Strings', exports: [] };
  })();
  lines.push(...contract.declarations);
  lines.push('', 'export const catalog = {');
  if (keys.some(key => key.startsWith('SHARED__'))) {
    lines.push('  // SHARED__ intentionally couples every call site. Follow messages/AGENTS.md.');
  }
  lines.push(...keys.map(key => `  ${key},`));
  lines.push(`} satisfies ${contract.constraint};`, ...contract.exports);
  return `${lines.join('\n')}\n`;
}

function replaceCatalog({ filePath, content }: { filePath: string; content: string }): void {
  // Stage beside the destination, then rename: a failed write cannot truncate an
  // existing catalog. The set of locale files is not a multi-file transaction.
  const directory = fs.mkdtempSync(path.join(path.dirname(filePath), '.strings-catalog-'));
  try {
    const temporaryFile = path.join(directory, 'catalog.ts');
    fs.writeFileSync(temporaryFile, content, 'utf8');
    fs.renameSync(temporaryFile, filePath);
  } finally {
    fs.rmSync(directory, { recursive: true, force: true });
  }
}

type StringCatalogUpdate = { changedFiles: string[]; messageCount: number; localeCount: number };

export function synchronizeStringCatalogs({ root, mode, cache }: {
  root: string;
  mode: 'write' | 'check' | 'validate';
  cache?: IndependentMessageCache;
}): StringCatalogUpdate {
  const paths = createBoundaryStringProjectPaths({ root });
  switch (mode) {
  case 'write': {
    const options = { root, paths, cache: cache ?? new Map() };
    try {
      const current = synchronizeGeneratedCatalogs({ ...options, write: false });
      if (current.changedFiles.length === 0) {
        return current;
      }
    } catch (error) {
      if (!isBoundaryStringDiagnosticError(error)) {
        throw error;
      }
      // A concurrent repack can temporarily move input files out of the catalog.
    }
    // A writer can change the inputs or publish catalogs after the first read.
    return withStringSourceWriteLock({
      root,
      run: () => synchronizeGeneratedCatalogs({ ...options, write: true }),
    });
  }
  case 'check':
    return synchronizeGeneratedCatalogs({ root, paths, cache, write: false });
  case 'validate': {
    const { messages } = readBoundaryStringMessageCatalog({ root, paths, cache });
    return { changedFiles: [], messageCount: messages.length, localeCount: BOUNDARY_STRING_LOCALES.length };
  }
  default: {
    const exhaustive: never = mode;
    throw new Error('Unsupported string catalog mode: ' + exhaustive);
  }
  }
}

function synchronizeGeneratedCatalogs({ root, paths, cache, write }: {
  root: string;
  paths: ReturnType<typeof createBoundaryStringProjectPaths>;
  cache: IndependentMessageCache | undefined;
  write: boolean;
}): StringCatalogUpdate {
  const { messages } = readBoundaryStringMessageCatalog({ root, paths, cache });
  const catalogDirectory = path.dirname(paths.catalogFilePathsByLocale.en);
  const directoryStat = fs.lstatSync(catalogDirectory, { throwIfNoEntry: false });
  if (directoryStat !== undefined) {
    if (!directoryStat.isDirectory()) {
      throw new Error(`Expected a regular catalog directory: ${displayPath({ root, filePath: catalogDirectory })}`);
    }
    const expectedNames = new Set(BOUNDARY_STRING_LOCALES.map(locale => `${locale}.ts`));
    const unexpected = fs.readdirSync(catalogDirectory)
      .filter(name => name.endsWith('.ts') && !expectedNames.has(name))
      .sort();
    if (unexpected.length > 0) {
      throw new Error(`Unexpected locale catalogs: ${unexpected.join(', ')}. Review the supported locales or remove these files explicitly; no files have been changed.`);
    }
  }

  // Check every destination before publishing any of the generated types.
  const changed = BOUNDARY_STRING_LOCALES.flatMap(locale => {
    const filePath = paths.catalogFilePathsByLocale[locale];
    const stat = fs.lstatSync(filePath, { throwIfNoEntry: false });
    if (stat !== undefined && !stat.isFile()) {
      throw new Error(`Expected a regular catalog file: ${displayPath({ root, filePath })}`);
    }
    const existing = stat === undefined ? undefined : fs.readFileSync(filePath, 'utf8');
    const content = renderCatalog({ root, messages, locale });
    // Accept CRLF checkouts without changing otherwise identical files.
    return existing?.replaceAll('\r\n', '\n') === content ? [] : [{ filePath, content }];
  });

  if (write && changed.length > 0) {
    fs.mkdirSync(catalogDirectory, { recursive: true });
    for (const entry of changed) {
      replaceCatalog(entry);
    }
  }

  return {
    changedFiles: changed.map(({ filePath }) => displayPath({ root, filePath })),
    messageCount: messages.length,
    localeCount: BOUNDARY_STRING_LOCALES.length,
  };
}
