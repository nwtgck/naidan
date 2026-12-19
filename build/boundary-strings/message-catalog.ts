import fs from 'node:fs';
import path from 'node:path';

import { UI_LOCALES, type UiLocale } from '../../src/01-models/ui-locale.ts';

import { createBoundaryStringDiagnosticError } from './diagnostics.ts';
import {
  INDEPENDENT_MESSAGE_SUFFIX,
  isPendingMessageGroup,
  isSettledMessageGroup,
  readIndependentMessages,
  type IndependentMessage,
} from './independent-messages.ts';
import { independentMessageModuleId, isBoundaryStringMessageKey } from './module-id.ts';

export const BOUNDARY_STRING_LOCALES = UI_LOCALES;
export type BoundaryStringLocale = UiLocale;

export type BoundaryStringLocaleModuleDefinition = {
  filePath: string;
  sourceModuleId: string;
  independent?: IndependentMessage;
};

export type BoundaryStringMessageDefinition = {
  key: string;
  modulesByLocale: Record<BoundaryStringLocale, BoundaryStringLocaleModuleDefinition>;
  parameterNames?: readonly string[];
};

export type BoundaryStringMessageCatalog = {
  messages: readonly BoundaryStringMessageDefinition[];
  messagesByKey: ReadonlyMap<string, BoundaryStringMessageDefinition>;
};

export type BoundaryStringProjectPaths = {
  catalogFilePathsByLocale: Record<BoundaryStringLocale, string>;
  messagesDirectoryPath: string;
};

export type BoundaryStringFileKind = 'catalog' | 'message-module' | 'independent-module' | 'other';
export type IndependentMessageCache = Map<string, ReadonlyMap<string, IndependentMessage>>;

export function createBoundaryStringProjectPaths({ root }: { root: string }): BoundaryStringProjectPaths {
  return {
    catalogFilePathsByLocale: Object.fromEntries(BOUNDARY_STRING_LOCALES.map(locale => [
      locale, path.resolve(root, 'src/strings/catalogs', `${locale}.ts`),
    ])) as Record<BoundaryStringLocale, string>,
    messagesDirectoryPath: path.resolve(root, 'src/strings/messages'),
  };
}

export function boundaryStringMessageFilePath({ key, locale, paths }: {
  key: string;
  locale: BoundaryStringLocale;
  paths: BoundaryStringProjectPaths;
}): string {
  return path.resolve(paths.messagesDirectoryPath, key, `${locale}.ts`);
}

export function classifyBoundaryStringFile({ filePath, paths }: {
  filePath: string;
  paths: BoundaryStringProjectPaths;
}): BoundaryStringFileKind {
  const resolved = path.resolve(filePath);
  if (Object.values(paths.catalogFilePathsByLocale).includes(resolved)) {
    return 'catalog';
  }
  const relative = path.relative(paths.messagesDirectoryPath, resolved);
  if (relative === '..' || relative.startsWith(`..${path.sep}`) || path.isAbsolute(relative)) {
    return 'other';
  }
  return relative.endsWith(INDEPENDENT_MESSAGE_SUFFIX) ? 'independent-module' : 'message-module';
}

function pathFromRoot({ root, filePath }: { root: string; filePath: string }): string {
  return path.relative(root, filePath).replaceAll('\\', '/');
}

const independentFileNames = new Set(BOUNDARY_STRING_LOCALES.map(locale => locale + INDEPENDENT_MESSAGE_SUFFIX));

function readIndependentGroup({ directory, filesByLocale }: {
  directory: string;
  filesByLocale: Record<BoundaryStringLocale, ReadonlyMap<string, IndependentMessage>>;
}): BoundaryStringMessageDefinition[] {
  const english = filesByLocale.en;
  for (const locale of BOUNDARY_STRING_LOCALES) {
    const definitions = filesByLocale[locale];
    const missing = [...english.keys()].filter(key => !definitions.has(key));
    const extra = [...definitions.keys()].filter(key => !english.has(key));
    if (missing.length > 0 || extra.length > 0) {
      throw createBoundaryStringDiagnosticError({
        code: 'message-locale-mismatch',
        message: `[naidan-boundary-strings] ${directory}/${locale}${INDEPENDENT_MESSAGE_SUFFIX}: keys differ from English (missing: ${missing.join(', ')}; extra: ${extra.join(', ')}).`,
      });
    }
  }

  return [...english.values()].map(({ key, parameterNames }) => {
    const expected = [...parameterNames].sort();
    const modulesByLocale = Object.fromEntries(BOUNDARY_STRING_LOCALES.map(locale => {
      const independent = filesByLocale[locale].get(key);
      if (independent === undefined) {
        throw new Error(`[naidan-boundary-strings] Missing validated definition for ${key} in ${locale}.`);
      }
      const actual = [...independent.parameterNames].sort();
      if (actual.length !== expected.length || actual.some((name, index) => name !== expected[index])) {
        throw createBoundaryStringDiagnosticError({
          code: 'message-locale-mismatch',
          message: `[naidan-boundary-strings] ${independent.sourceFile.fileName}: "${key}" must use the English argument names (${expected.join(', ')}).`,
        });
      }
      return [locale, {
        filePath: path.join(directory, locale + INDEPENDENT_MESSAGE_SUFFIX),
        sourceModuleId: independentMessageModuleId({ key, locale }),
        independent,
      }];
    })) as Record<BoundaryStringLocale, BoundaryStringLocaleModuleDefinition>;
    return { key, modulesByLocale, parameterNames };
  });
}

export function readBoundaryStringMessageCatalog({ paths, root, cache }: {
  paths: BoundaryStringProjectPaths;
  root: string;
  cache?: IndependentMessageCache;
}): BoundaryStringMessageCatalog {
  try {
    return scanMessageSources({ paths, root, cache });
  } catch (error) {
    if (error instanceof Error && 'code' in error && (error.code === 'ENOENT' || error.code === 'ENOTDIR' || error.code === 'EISDIR')) {
      throw createBoundaryStringDiagnosticError({
        code: 'message-locale-file-missing',
        message: `[naidan-boundary-strings] A message path changed during catalog discovery: ${error.message}`,
      });
    }
    throw error;
  }
}

function scanMessageSources({ paths, root, cache }: {
  paths: BoundaryStringProjectPaths;
  root: string;
  cache: IndependentMessageCache | undefined;
}): BoundaryStringMessageCatalog {
  if (!fs.lstatSync(paths.messagesDirectoryPath, { throwIfNoEntry: false })?.isDirectory()) {
    throw createBoundaryStringDiagnosticError({
      code: 'message-directory-not-found',
      message: `Expected a messages directory: ${pathFromRoot({ root, filePath: paths.messagesDirectoryPath })}`,
    });
  }

  const messagesByKey = new Map<string, BoundaryStringMessageDefinition>();
  const seenFiles = new Set<string>();
  const missingFiles: string[] = [];

  function register({ message }: { message: BoundaryStringMessageDefinition }): void {
    const previous = messagesByKey.get(message.key);
    if (previous !== undefined) {
      throw createBoundaryStringDiagnosticError({
        code: 'message-key-invalid',
        message: `[naidan-boundary-strings] Duplicate message key "${message.key}" in ${previous.modulesByLocale.en.filePath} and ${message.modulesByLocale.en.filePath}.`,
      });
    }
    messagesByKey.set(message.key, message);
  }

  for (const entry of fs.readdirSync(paths.messagesDirectoryPath, { withFileTypes: true }).sort((a, b) => compareKeys({ a: a.name, b: b.name }))) {
    const directory = path.join(paths.messagesDirectoryPath, entry.name);
    if (entry.isFile()) {
      continue;
    }
    if (!entry.isDirectory()) {
      throw createBoundaryStringDiagnosticError({
        code: 'message-key-invalid',
        message: `Expected a regular message directory, not a link: ${pathFromRoot({ root, filePath: directory })}`,
      });
    }

    const grouped = isSettledMessageGroup({ name: entry.name }) || isPendingMessageGroup({ name: entry.name });
    if (!grouped && !isBoundaryStringMessageKey({ key: entry.name })) {
      throw createBoundaryStringDiagnosticError({ code: 'message-key-invalid', message: `Invalid message key "${entry.name}"; expected <scope>__<natural_english_like_message> or an independent message group.` });
    }

    const fileNames = BOUNDARY_STRING_LOCALES.map(locale => [locale, path.join(directory, grouped ? locale + INDEPENDENT_MESSAGE_SUFFIX : locale + '.ts')] as const);
    const missing = fileNames.filter(([, filePath]) => !fs.lstatSync(filePath, { throwIfNoEntry: false })?.isFile());
    if (missing.length > 0) {
      missingFiles.push(...missing.map(([, filePath]) => pathFromRoot({ root, filePath })));
      continue;
    }

    if (!grouped) {
      const modulesByLocale = Object.fromEntries(fileNames.map(([locale, filePath]) => [
        locale, { filePath, sourceModuleId: '/' + pathFromRoot({ root, filePath }) },
      ])) as Record<BoundaryStringLocale, BoundaryStringLocaleModuleDefinition>;
      register({ message: { key: entry.name, modulesByLocale } });
      continue;
    }

    const unexpected = fs.readdirSync(directory).find(name => !independentFileNames.has(name));
    if (unexpected !== undefined) {
      throw createBoundaryStringDiagnosticError({
        code: 'message-source-invalid',
        message: `[naidan-boundary-strings] Unexpected entry in independent message group: ${path.join(directory, unexpected)}.`,
      });
    }

    const filesByLocale = Object.fromEntries(fileNames.map(([locale, filePath]) => {
      const source = fs.readFileSync(filePath, 'utf8');
      const cached = cache?.get(filePath);
      const definitions = cached?.values().next().value?.sourceFile.text === source
        ? cached : readIndependentMessages({ filePath, source });
      cache?.set(filePath, definitions);
      seenFiles.add(filePath);
      return [locale, definitions];
    })) as Record<BoundaryStringLocale, ReadonlyMap<string, IndependentMessage>>;
    for (const message of readIndependentGroup({ directory, filesByLocale })) {
      register({ message });
    }
  }

  if (missingFiles.length > 0) {
    const details = missingFiles.map(file => `  Missing or non-regular locale file: ${file}`).join('\n');
    throw createBoundaryStringDiagnosticError({ code: 'message-locale-file-missing', message: `Cannot generate string catalogs:\n${details}` });
  }
  if (messagesByKey.size === 0) {
    throw createBoundaryStringDiagnosticError({
      code: 'message-directory-not-found',
      message: 'No message directories found; existing catalogs have not been changed.',
    });
  }

  if (cache !== undefined) {
    for (const filePath of cache.keys()) {
      if (!seenFiles.has(filePath)) {
        cache.delete(filePath);
      }
    }
  }
  const messages = [...messagesByKey.values()].sort(({ key: a }, { key: b }) => compareKeys({ a, b }));
  return { messages, messagesByKey };
}

function compareKeys({ a, b }: { a: string; b: string }): number {
  const sharedOrder = Number(b.startsWith('SHARED__')) - Number(a.startsWith('SHARED__'));
  return sharedOrder || (a < b ? -1 : a > b ? 1 : 0);
}
