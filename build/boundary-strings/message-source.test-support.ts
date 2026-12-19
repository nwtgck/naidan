import fs from 'node:fs';

import type { BoundaryStringLocaleModuleDefinition } from './message-catalog.ts';

export function readTestMessageSource({ module }: { module: BoundaryStringLocaleModuleDefinition }): string {
  const { independent, filePath } = module;
  return independent === undefined ? fs.readFileSync(filePath, 'utf8')
    : independent.sourceFile.text.slice(independent.start, independent.end).trim() + '\n';
}
