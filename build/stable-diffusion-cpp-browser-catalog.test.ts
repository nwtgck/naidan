// @vitest-environment node
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import { describe, expect, it, vi } from 'vitest';
import {
  BOUNDARY_STRING_LOCALES,
  createBoundaryStringProjectPaths,
  readBoundaryStringMessageCatalog,
} from './boundary-strings/message-catalog';

const root = fileURLToPath(new URL('../', import.meta.url));
const keys = [
  'stableDiffusionCppBrowser__decoding_image',
  'stableDiffusionCppBrowser__apply_recommended_settings',
  'stableDiffusionCppBrowser__generation_time',
  'stableDiffusionCppBrowser__preview_after_step',
  'stableDiffusionCppBrowser__preview_start_step',
  'stableDiffusionCppBrowser__recommended_preview_summary',
  'stableDiffusionCppBrowser__recommended_settings',
] as const;
const catalog = readBoundaryStringMessageCatalog({ root, paths: createBoundaryStringProjectPaths({ root }) });

describe('checked-in image-generation locale files', () => {
  it('keeps every registered message resolvable in the applied source tree', () => {
    for (const key of keys) {
      const definition = catalog.messagesByKey.get(key);
      expect(definition, key).toBeDefined();
      for (const locale of BOUNDARY_STRING_LOCALES) {
        expect(fs.existsSync(definition?.modulesByLocale[locale].filePath ?? ''), `${locale}/${key}`).toBe(true);
      }
    }
  });

  it.each(keys.flatMap(key => BOUNDARY_STRING_LOCALES.map(locale => ({ key, locale }))))('ships an executable $locale $key message', async ({ key, locale }) => {
    const sourceId = catalog.messagesByKey.get(key)?.modulesByLocale[locale].filePath;
    if (sourceId === undefined) {
      throw new Error(`Missing source for ${locale}/${key}`);
    }
    const message = (await vi.importActual<Record<string, unknown>>(sourceId))[key];
    expect(message, sourceId).toBeTypeOf('function');
    if (typeof message !== 'function') {
      throw new Error(`Missing named message function: ${sourceId}`);
    }
    const text: unknown = message();
    expect(text).toBeTypeOf('string');
    if (typeof text !== 'string') {
      throw new Error(`Non-string message: ${sourceId}`);
    }
    expect(text.trim().length).toBeGreaterThan(0);
    expect(text).not.toContain(key);
  });
});
