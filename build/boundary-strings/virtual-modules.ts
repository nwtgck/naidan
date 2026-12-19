import crypto from 'node:crypto';

import {
  compactedMessageKey,
  type BoundaryStringsCompactionState,
} from './compaction.ts';
import {
  BOUNDARY_STRING_LOCALES,
  type BoundaryStringLocale,
  type BoundaryStringMessageDefinition,
} from './message-catalog.ts';
import { BOUNDARY_STRINGS_MESSAGE_MODULE_PREFIX } from './module-id.ts';

export const BOUNDARY_STRINGS_BOUNDARY_MODULE_PREFIX = 'virtual:naidan-boundary-strings/boundary/';
export const RESOLVED_BOUNDARY_STRINGS_BOUNDARY_MODULE_PREFIX = `\0${BOUNDARY_STRINGS_BOUNDARY_MODULE_PREFIX}`;
export const BOUNDARY_STRINGS_PACK_MODULE_PREFIX = 'virtual:naidan-boundary-strings/pack/';
export const RESOLVED_BOUNDARY_STRINGS_PACK_MODULE_PREFIX = `\0${BOUNDARY_STRINGS_PACK_MODULE_PREFIX}`;

export type BoundaryStringBoundaryDefinition = {
  id: string;
  keys: readonly string[];
  moduleId: string;
  version: string;
};

const boundaryIdentityPartPattern = /^[a-f0-9]{16}$/;

function normalizeModulePath({ modulePath }: {
  modulePath: string;
}): string {
  return modulePath.replaceAll('\\', '/');
}

function requireBoundaryIdentityPart({ kind, moduleId, value }: {
  kind: 'boundary ID' | 'boundary version';
  moduleId: string;
  value: string;
}): string {
  if (!boundaryIdentityPartPattern.test(value)) {
    throw new Error(`[naidan-boundary-strings] Invalid ${kind} in virtual module ID "${moduleId}".`);
  }
  return value;
}

export function createBoundaryId({ moduleId }: {
  moduleId: string;
}): string {
  return crypto.createHash('sha256')
    .update(normalizeModulePath({ modulePath: moduleId }))
    .digest('hex')
    .slice(0, 16);
}

export function createBoundaryVersion({ keys, moduleId }: {
  keys: readonly string[];
  moduleId: string;
}): string {
  const hash = crypto.createHash('sha256');
  hash.update(normalizeModulePath({ modulePath: moduleId }));
  for (const key of keys) {
    hash.update('\0');
    hash.update(key);
  }
  return hash.digest('hex').slice(0, 16);
}

export function boundaryModuleId({ boundaryId, version }: {
  boundaryId: string;
  version: string;
}): string {
  return `${BOUNDARY_STRINGS_BOUNDARY_MODULE_PREFIX}${boundaryId}/${version}`;
}

export function packModuleId({ boundaryId, locale, version }: {
  boundaryId: string;
  locale: BoundaryStringLocale;
  version: string;
}): string {
  return `${BOUNDARY_STRINGS_PACK_MODULE_PREFIX}${locale}/${boundaryId}/${version}`;
}

export function resolveBoundaryStringsVirtualId({ id }: {
  id: string;
}): string | undefined {
  if (
    id.startsWith(BOUNDARY_STRINGS_BOUNDARY_MODULE_PREFIX)
    || id.startsWith(BOUNDARY_STRINGS_PACK_MODULE_PREFIX)
    || id.startsWith(BOUNDARY_STRINGS_MESSAGE_MODULE_PREFIX)
  ) {
    return `\0${id}`;
  }
  return undefined;
}

export function parseResolvedBoundaryModuleId({ id }: {
  id: string;
}): { boundaryId: string; version: string } | undefined {
  if (!id.startsWith(RESOLVED_BOUNDARY_STRINGS_BOUNDARY_MODULE_PREFIX)) {
    return undefined;
  }
  const segments = id.slice(RESOLVED_BOUNDARY_STRINGS_BOUNDARY_MODULE_PREFIX.length).split('/');
  if (segments.length !== 2) {
    throw new Error(`[naidan-boundary-strings] Invalid boundary module ID "${id}".`);
  }
  const [boundaryIdValue, versionValue] = segments;
  if (boundaryIdValue === undefined || versionValue === undefined) {
    throw new Error(`[naidan-boundary-strings] Invalid boundary module ID "${id}".`);
  }
  return {
    boundaryId: requireBoundaryIdentityPart({
      kind: 'boundary ID',
      moduleId: id,
      value: boundaryIdValue,
    }),
    version: requireBoundaryIdentityPart({
      kind: 'boundary version',
      moduleId: id,
      value: versionValue,
    }),
  };
}

export function parseResolvedPackModuleIdentity({ id }: {
  id: string;
}): {
  boundaryId: string;
  locale: string;
  version: string;
} | undefined {
  if (!id.startsWith(RESOLVED_BOUNDARY_STRINGS_PACK_MODULE_PREFIX)) {
    return undefined;
  }
  const segments = id.slice(RESOLVED_BOUNDARY_STRINGS_PACK_MODULE_PREFIX.length).split('/');
  if (segments.length !== 3) {
    throw new Error(`[naidan-boundary-strings] Invalid pack module ID "${id}".`);
  }
  const [localeValue, boundaryIdValue, versionValue] = segments;
  if (localeValue === undefined || localeValue.length === 0 || boundaryIdValue === undefined || versionValue === undefined) {
    throw new Error(`[naidan-boundary-strings] Invalid pack module ID "${id}".`);
  }
  return {
    boundaryId: requireBoundaryIdentityPart({
      kind: 'boundary ID',
      moduleId: id,
      value: boundaryIdValue,
    }),
    locale: localeValue,
    version: requireBoundaryIdentityPart({
      kind: 'boundary version',
      moduleId: id,
      value: versionValue,
    }),
  };
}

export function parseResolvedPackModuleId({ id }: {
  id: string;
}): {
  boundaryId: string;
  locale: BoundaryStringLocale;
  version: string;
} | undefined {
  const identity = parseResolvedPackModuleIdentity({ id });
  if (identity === undefined) {
    return undefined;
  }
  const locale = BOUNDARY_STRING_LOCALES.find((candidate) => candidate === identity.locale);
  if (locale === undefined) {
    throw new Error(`[naidan-boundary-strings] Unsupported locale "${identity.locale}".`);
  }
  return {
    boundaryId: identity.boundaryId,
    locale,
    version: identity.version,
  };
}

export function createBoundaryRegistrationModuleSource({ boundary, compactionState }: {
  boundary: BoundaryStringBoundaryDefinition;
  compactionState: BoundaryStringsCompactionState | undefined;
}): string {
  const keys = compactionState === undefined
    ? boundary.keys
    : boundary.keys.map((key) => compactedMessageKey({ key, state: compactionState }));
  const serializedLoaders = `{\n${BOUNDARY_STRING_LOCALES.map((locale) => {
    const moduleId = JSON.stringify(packModuleId({
      boundaryId: boundary.id,
      locale,
      version: boundary.version,
    }));
    const loader = compactionState === undefined
      ? `() => import(${moduleId})`
      : `() => import(${moduleId}).then((module) => module.default)`;
    // Quote locale keys because valid BCP 47 tags can contain hyphens.
    return `  ${JSON.stringify(locale)}: ${loader}`;
  }).join(',\n')}\n}`;

  // Keep literal accept calls so Vite can discover locale-pack HMR boundaries.
  const localeUpdates = compactionState === undefined
    ? BOUNDARY_STRING_LOCALES.map((locale) => `\
  import.meta.hot.accept(${JSON.stringify(packModuleId({ boundaryId: boundary.id, locale, version: boundary.version }))}, (module) => {
    if (module === undefined) return;
    try {
      updateLocale({ locale: ${JSON.stringify(locale)}, module });
    } catch (error) {
      // Preserve the last valid messages without interrupting the HMR batch.
      console.error('[Boundary Strings] Failed to update a message boundary.', error);
    }
  });`).join('\n')
    : '';

  return `\
import { registerStringBoundary } from "/src/strings/runtime.ts";

const { unregister, updateLocale } = registerStringBoundary({
  boundaryId: ${JSON.stringify(boundary.id)},
  keys: ${JSON.stringify(keys, undefined, 2)},
  loaders: ${serializedLoaders},
});

if (import.meta.hot) {
${localeUpdates}
  const hot = import.meta.hot;
  const onPrune = ({ paths }) => {
    // Vite can send an unwrapped virtual ID while hot contexts use /@id/ URLs.
    if (paths.includes(${JSON.stringify(`\0${boundaryModuleId({ boundaryId: boundary.id, version: boundary.version })}`)})) {
      cleanup();
    }
  };
  const cleanup = () => {
    hot.off('vite:beforePrune', onPrune);
    unregister();
  };
  hot.on('vite:beforePrune', onPrune);
  hot.prune(cleanup);
  hot.dispose(() => hot.off('vite:beforePrune', onPrune));
}
`;
}

export function createBoundaryStringsPackModuleSource({
  boundary,
  compactionState,
  locale,
  messagesByKey,
}: {
  boundary: BoundaryStringBoundaryDefinition;
  compactionState: BoundaryStringsCompactionState | undefined;
  locale: BoundaryStringLocale;
  messagesByKey: ReadonlyMap<string, BoundaryStringMessageDefinition>;
}): string {
  if (compactionState === undefined) {
    const reExports = boundary.keys.map((key) => {
      const message = messagesByKey.get(key);
      if (message === undefined) {
        throw new Error(`[naidan-boundary-strings] Unknown message key "${key}" in ${boundary.moduleId}.`);
      }
      return `export { ${key} } from ${JSON.stringify(message.modulesByLocale[locale].sourceModuleId)};`;
    });
    return `${reExports.join('\n')}\n`;
  }

  // Production packs use compact object properties because a general property
  // mangler cannot coordinate call sites, boundary metadata, locale modules,
  // and the runtime registry without risking mismatched message lookups.
  const imports: string[] = [];
  const properties: string[] = [];
  for (const key of boundary.keys) {
    const message = messagesByKey.get(key);
    if (message === undefined) {
      throw new Error(`[naidan-boundary-strings] Unknown message key "${key}" in ${boundary.moduleId}.`);
    }
    imports.push(`import { ${key} } from ${JSON.stringify(message.modulesByLocale[locale].sourceModuleId)};`);
    properties.push(`${compactedMessageKey({ key, state: compactionState })}: ${key}`);
  }
  return `${imports.join('\n')}\n\nexport default {\n  ${properties.join(',\n  ')},\n};\n`;
}
