import path from 'node:path';
import { ESLint } from 'eslint';
import { beforeAll } from 'vitest';

export function prepareRepositoryEslint(): ESLint {
  const eslint = new ESLint({ cwd: path.resolve(import.meta.dirname, '..') });
  beforeAll(async () => {
    // The real ESLint configuration prepares string catalogs on its first load.
    await eslint.calculateConfigForFile('eslint.config.js');
  }, 30_000);
  return eslint;
}
