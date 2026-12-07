import path from 'node:path';

import { parseUiLocale, UI_LOCALES, type UiLocale } from '../../src/01-models/ui-locale.ts';

export const BOUNDARY_STRINGS_MESSAGE_MODULE_PREFIX = 'virtual:naidan-boundary-strings/message/';
const messageKeyPattern = /^[A-Za-z][A-Za-z0-9]*__[a-z][a-z0-9]*(?:_[a-z0-9]+)*$/;

export function isBoundaryStringMessageKey({ key }: { key: string }): boolean {
  return messageKeyPattern.test(key);
}

export function independentMessageModuleId({ key, locale }: { key: string; locale: UiLocale }): string {
  return `${BOUNDARY_STRINGS_MESSAGE_MODULE_PREFIX}${locale}/${key}.js`;
}

export function parseIndependentMessageModuleId({ moduleId }: { moduleId: string }): { key: string; locale: UiLocale } | undefined {
  const id = normalizeModuleId({ moduleId });
  const normalized = id.startsWith('\0') ? id.slice(1) : id;
  if (!normalized.startsWith(BOUNDARY_STRINGS_MESSAGE_MODULE_PREFIX)) {
    return undefined;
  }
  const [localeName, fileName, extra] = normalized.slice(BOUNDARY_STRINGS_MESSAGE_MODULE_PREFIX.length).split('/');
  const locale = localeName === undefined ? undefined : parseUiLocale({ value: localeName });
  const key = fileName?.endsWith('.js') === true ? fileName.slice(0, -3) : '';
  if (extra !== undefined || locale === undefined || !isBoundaryStringMessageKey({ key })) {
    throw new Error(`[naidan-boundary-strings] Invalid independent message module ID: ${moduleId}`);
  }
  return { key, locale };
}

const localesByModuleFileName = new Map<string, UiLocale>(UI_LOCALES.map((locale) => [`${locale}.ts`, locale]));

const supportedSourceExtensions = new Set([
  '.cjs',
  '.cts',
  '.js',
  '.jsx',
  '.mjs',
  '.mts',
  '.ts',
  '.tsx',
  '.vue',
]);

export function stripModuleQuery({ moduleId }: {
  moduleId: string;
}): string {
  const queryIndex = moduleId.indexOf('?');
  return queryIndex < 0 ? moduleId : moduleId.slice(0, queryIndex);
}

export function normalizeModuleId({ moduleId }: {
  moduleId: string;
}): string {
  return stripModuleQuery({ moduleId }).replaceAll('\\', '/');
}

export function isSupportedSourceModuleId({ moduleId }: {
  moduleId: string;
}): boolean {
  return supportedSourceExtensions.has(path.extname(stripModuleQuery({ moduleId })));
}

export function messageKeyFromLocaleModuleId({ moduleId }: {
  moduleId: string;
}): string | undefined {
  return parseLocaleMessageModuleId({ moduleId, messagesDirectoryPath: undefined })?.key;
}

export function parseLocaleMessageModuleId({ moduleId, messagesDirectoryPath }: {
  moduleId: string;
  messagesDirectoryPath: string | undefined;
}): { key: string; locale: UiLocale } | undefined {
  const normalizedModuleId = normalizeModuleId({ moduleId });
  const marker = messagesDirectoryPath === undefined ? '/src/strings/messages/'
    : `${messagesDirectoryPath.replaceAll('\\', '/')}/`;
  const markerIndex = messagesDirectoryPath === undefined ? normalizedModuleId.lastIndexOf(marker)
    : normalizedModuleId.startsWith(marker) ? 0 : -1;
  if (markerIndex < 0) {
    return undefined;
  }

  const relativePath = normalizedModuleId.slice(markerIndex + marker.length);
  const segments = relativePath.split('/');
  if (segments.length !== 2) {
    return undefined;
  }
  const [key, fileName] = segments;
  const locale = fileName === undefined ? undefined : localesByModuleFileName.get(fileName);
  if (key === undefined || key.length === 0 || locale === undefined) {
    return undefined;
  }
  return { key, locale };
}
