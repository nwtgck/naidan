// @vitest-environment node
import path from 'node:path';
import { expect, it } from 'vitest';
import { preProcessFile } from 'typescript';
import { BOUNDARY_STRING_LOCALES, createBoundaryStringProjectPaths, readBoundaryStringMessageCatalog } from './boundary-strings/message-catalog';
import { readTestMessageSource } from './boundary-strings/message-source.test-support';

it('keeps peer management and image RPC copy translated and independently registered in all supported locales', () => {
  const root = path.resolve(import.meta.dirname, '..');
  const scopes = ['naidanRpc__', 'NaidanRpcTab__', 'RpcPeerProvision__', 'ImageExecutionTarget__', 'ImageRecoveredOutputs__', 'ImagePendingRuns__'];
  const catalog = readBoundaryStringMessageCatalog({ root, paths: createBoundaryStringProjectPaths({ root }) });
  const messages = catalog.messages.filter(({ key }) => scopes.some(scope => key.startsWith(scope)));
  expect(messages.length).toBeGreaterThan(69);
  for (const { key, modulesByLocale } of messages) {
    const english = readTestMessageSource({ module: modulesByLocale.en });
    for (const locale of BOUNDARY_STRING_LOCALES) {
      const source = readTestMessageSource({ module: modulesByLocale[locale] });
      expect(source, key + '/' + locale).not.toContain('English fallback pending translation');
      expect(preProcessFile(source, true, true).importedFiles, key + '/' + locale).toHaveLength(0);
      // The product name and the German "Details" label intentionally match English.
      // They still need independent locale implementations and catalog registrations.
      const intentionallyMatchesEnglish = key === 'naidanRpc__title'
        || (key === 'NaidanRpcTab__method_details' && locale === 'de');
      if (locale !== 'en' && !intentionallyMatchesEnglish) {
        expect(source.trim(), key + '/' + locale).not.toBe(english.trim());
      }
    }
  }
});
