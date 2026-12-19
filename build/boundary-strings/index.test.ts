import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

import vue from '@vitejs/plugin-vue';
import type { OutputAsset, OutputChunk, RolldownOutput } from 'rolldown';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { build, createServer, type PluginOption, type ViteDevServer } from 'vite';

import { createBoundaryStringsPlugin } from './index';
import { BOUNDARY_STRING_LOCALES, type BoundaryStringLocale } from './message-catalog';
import { independentMessageModuleId } from './module-id';

const temporaryDirectories: string[] = [];
const fixtureServers: ViteDevServer[] = [];
const messageKey = 'Example__shared_message';

function writeFile({ filePath, source }: {
  filePath: string;
  source: string;
}): void {
  fs.mkdirSync(path.dirname(filePath), { recursive: true });
  fs.writeFileSync(filePath, source);
}

function createFixtureRoot(): string {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'naidan-boundary-build-'));
  temporaryDirectories.push(root);

  for (const locale of BOUNDARY_STRING_LOCALES) {
    writeFile({
      filePath: path.join(root, `src/strings/catalogs/${locale}.ts`),
      source: `\
import { ${messageKey} } from '@/strings/messages/${messageKey}/${locale}';

export const catalog = {
  ${messageKey},
};
`,
    });
  }
  for (const locale of BOUNDARY_STRING_LOCALES) {
    writeFile({
      filePath: path.join(root, `src/strings/messages/${messageKey}/${locale}.ts`),
      source: `export const ${messageKey} = (): string => ${JSON.stringify(`${locale} message`)};\n`,
    });
  }
  writeFile({
    filePath: path.join(root, 'src/strings/index.ts'),
    source: `\
export const lazyStrings = new Proxy({}, {
  get() {
    return (): string => '';
  },
});
`,
  });
  writeFile({
    filePath: path.join(root, 'src/strings/runtime.ts'),
    source: `\
const registrations: unknown[] = [];

export function registerStringBoundary(args: unknown) {
  registrations.push(args);
  return { unregister() {}, updateLocale() {} };
}
`,
  });
  return root;
}

function outputChunks({ output }: {
  output: RolldownOutput | readonly RolldownOutput[];
}): readonly OutputChunk[] {
  const outputs = Array.isArray(output) ? output : [output];
  return outputs.flatMap((result) => {
    return result.output.filter((item: OutputAsset | OutputChunk): item is OutputChunk => item.type === 'chunk');
  });
}

function staticChunkClosure({ chunks, entryFileName }: {
  chunks: readonly OutputChunk[];
  entryFileName: string;
}): ReadonlySet<string> {
  const chunksByFileName = new Map(chunks.map((chunk) => [chunk.fileName, chunk]));
  const visited = new Set<string>();
  const pending = [entryFileName];
  while (pending.length > 0) {
    const fileName = pending.pop();
    if (fileName === undefined || visited.has(fileName)) {
      continue;
    }
    visited.add(fileName);
    const chunk = chunksByFileName.get(fileName);
    if (chunk !== undefined) {
      pending.push(...chunk.imports);
    }
  }
  return visited;
}

async function buildFixture({ plugins, root }: {
  plugins: PluginOption[];
  root: string;
}): Promise<readonly OutputChunk[]> {
  const output = await build({
    configFile: false,
    logLevel: 'silent',
    plugins,
    resolve: {
      alias: {
        '@': path.join(root, 'src'),
        vue: path.resolve('node_modules/vue/dist/vue.runtime.esm-bundler.js'),
      },
    },
    root,
    build: {
      minify: false,
      write: false,
      rolldownOptions: {
        input: path.join(root, 'src/main.ts'),
      },
    },
  }) as RolldownOutput | readonly RolldownOutput[];
  return outputChunks({ output });
}

async function createFixtureServer({ root, manualWatchEvents = false, generateTypeCatalogs }: {
  root: string;
  manualWatchEvents?: boolean;
  generateTypeCatalogs?: true;
}): Promise<ViteDevServer> {
  const server = await createServer({
    configFile: false,
    logLevel: 'silent',
    plugins: createBoundaryStringsPlugin({ generateTypeCatalogs }),
    resolve: {
      alias: {
        '@': path.join(root, 'src'),
      },
    },
    root,
    server: {
      hmr: false,
      middlewareMode: true,
      ...(manualWatchEvents ? { watch: null } : {}),
    },
  });
  fixtureServers.push(server);
  return server;
}

async function waitForWatcherEvent({ action, event, filePath, server }: {
  action: () => void;
  event: 'add' | 'change' | 'unlink';
  filePath: string;
  server: ViteDevServer;
}): Promise<void> {
  await new Promise<void>((resolve, reject) => {
    const timeout = setTimeout(() => {
      cleanup();
      reject(new Error(`Timed out waiting for ${event} on ${filePath}.`));
    }, 5_000);
    const handler = (changedPath: string): void => {
      if (path.resolve(changedPath) !== path.resolve(filePath)) {
        return;
      }
      cleanup();
      resolve();
    };
    const cleanup = (): void => {
      clearTimeout(timeout);
      server.watcher.off(event, handler);
    };
    server.watcher.on(event, handler);
    action();
  });
}

async function waitForStructureRevision({ action, server }: {
  action: () => void;
  server: ViteDevServer;
}): Promise<void> {
  await new Promise<void>((resolve, reject) => {
    const timeout = setTimeout(() => {
      cleanup();
      reject(new Error('Timed out waiting for Boundary Strings structure revision.'));
    }, 5_000);
    const handler = (changedPath: string): void => {
      if (path.basename(changedPath) !== 'structure-revision.txt') {
        return;
      }
      cleanup();
      resolve();
    };
    const cleanup = (): void => {
      clearTimeout(timeout);
      server.watcher.off('change', handler);
    };
    server.watcher.on('change', handler);
    action();
  });
}

function writeCatalog({ keys, locale, root }: {
  keys: readonly string[];
  locale: BoundaryStringLocale;
  root: string;
}): void {
  const imports = keys.map((key) => {
    return `import { ${key} } from '@/strings/messages/${key}/${locale}';`;
  }).join('\n');
  const entries = keys.map((key) => `  ${key},`).join('\n');
  writeFile({
    filePath: path.join(root, `src/strings/catalogs/${locale}.ts`),
    source: `\
${imports}${imports.length === 0 ? '' : '\n\n'}export const catalog = {
${entries}${entries.length === 0 ? '' : '\n'}};
`,
  });
}

function boundaryVirtualModuleId({ code }: {
  code: string;
}): string {
  const match = code.match(
    /virtual:naidan-boundary-strings\/boundary\/[a-f0-9]{16}\/[a-f0-9]{16}/,
  );
  if (match === null) {
    throw new Error('Boundary Strings virtual module ID was not found.');
  }
  return match[0];
}

async function waitForCondition({ condition, message }: {
  condition: () => boolean;
  message: string;
}): Promise<void> {
  const deadline = Date.now() + 5_000;
  while (!condition()) {
    if (Date.now() >= deadline) {
      throw new Error(message);
    }
    await new Promise((resolve) => setTimeout(resolve, 20));
  }
}

async function waitForAsyncCondition({ condition, message }: {
  condition: () => Promise<boolean>;
  message: string;
}): Promise<void> {
  const deadline = Date.now() + 5_000;
  while (!await condition()) {
    if (Date.now() >= deadline) {
      throw new Error(message);
    }
    await new Promise((resolve) => setTimeout(resolve, 20));
  }
}

async function closeFixtureServers(): Promise<void> {
  for (const server of fixtureServers.splice(0)) {
    await server.close();
  }
}

afterEach(async () => {
  await closeFixtureServers();
  for (const directory of temporaryDirectories.splice(0)) {
    fs.rmSync(directory, { recursive: true, force: true });
  }
});

describe('Boundary Strings Vite plugin', () => {
  it('creates stable boundary IDs across different checkout directories', async () => {
    const roots = [createFixtureRoot(), createFixtureRoot()];
    const boundaryModuleIds: string[][] = [];

    for (const root of roots) {
      writeFile({
        filePath: path.join(root, 'src/main.ts'),
        source: `\
import { lazyStrings } from '@/strings';

export const message = lazyStrings.${messageKey}();
`,
      });
      const chunks = await buildFixture({
        plugins: createBoundaryStringsPlugin(),
        root,
      });
      boundaryModuleIds.push(chunks.flatMap((chunk) => {
        return Object.keys(chunk.modules).filter((moduleId) => {
          return moduleId.startsWith('\0virtual:naidan-boundary-strings/boundary/');
        });
      }).sort());
    }

    expect(boundaryModuleIds[0]).toEqual(boundaryModuleIds[1]);
  });

  it('keeps root-boundary locale implementations out of the initial static graph', async () => {
    const root = createFixtureRoot();
    writeFile({
      filePath: path.join(root, 'src/main.ts'),
      source: `\
import { lazyStrings } from '@/strings';

export const message = lazyStrings.${messageKey}();
`,
    });

    const chunks = await buildFixture({
      plugins: createBoundaryStringsPlugin(),
      root,
    });
    const entry = chunks.find((chunk) => chunk.isEntry);
    expect(entry).toBeDefined();
    const staticFiles = staticChunkClosure({
      chunks,
      entryFileName: entry?.fileName ?? '',
    });
    const staticModuleIds = chunks
      .filter((chunk) => staticFiles.has(chunk.fileName))
      .flatMap((chunk) => Object.keys(chunk.modules));

    expect(staticModuleIds.some((moduleId) => {
      return moduleId.startsWith('\0virtual:naidan-boundary-strings/boundary/');
    })).toBe(true);
    expect(staticModuleIds.some((moduleId) => {
      return moduleId.startsWith('\0virtual:naidan-boundary-strings/pack/');
    })).toBe(false);
    expect(staticModuleIds.some((moduleId) => {
      return moduleId.replaceAll('\\', '/').includes('/src/strings/messages/');
    })).toBe(false);
  });

  it('emits one locale implementation module when two lazy boundaries use the same message', async () => {
    const root = createFixtureRoot();
    writeFile({
      filePath: path.join(root, 'src/main.ts'),
      source: `\
void import('./first');
void import('./second');
`,
    });
    for (const moduleName of ['first', 'second']) {
      writeFile({
        filePath: path.join(root, `src/${moduleName}.ts`),
        source: `\
import { lazyStrings } from '@/strings';

export const message = lazyStrings.${messageKey}();
`,
      });
    }

    const chunks = await buildFixture({
      plugins: createBoundaryStringsPlugin(),
      root,
    });
    const moduleIds = chunks.flatMap((chunk) => Object.keys(chunk.modules));

    for (const locale of BOUNDARY_STRING_LOCALES) {
      const suffix = `/src/strings/messages/${messageKey}/${locale}.ts`;
      expect(moduleIds.filter((moduleId) => moduleId.replaceAll('\\', '/').endsWith(suffix))).toHaveLength(1);
    }
    expect(moduleIds.filter((moduleId) => {
      return moduleId.startsWith('\0virtual:naidan-boundary-strings/boundary/');
    })).toHaveLength(2);
  });

  it('does not treat a sibling path sharing the root prefix as a project module', async () => {
    const root = createFixtureRoot();
    const outsideRoot = `${root}-outside`;
    temporaryDirectories.push(outsideRoot);
    writeFile({
      filePath: path.join(root, 'src/main.ts'),
      source: `import ${JSON.stringify(path.join(outsideRoot, 'external.ts'))};\n`,
    });
    writeFile({
      filePath: path.join(outsideRoot, 'external.ts'),
      source: `\
import { lazyStrings } from '@/strings';

export const message = lazyStrings.${messageKey}();
`,
    });

    const chunks = await buildFixture({
      plugins: createBoundaryStringsPlugin(),
      root,
    });
    const moduleIds = chunks.flatMap((chunk) => Object.keys(chunk.modules));

    expect(moduleIds.filter((moduleId) => {
      return moduleId.startsWith('\0virtual:naidan-boundary-strings/boundary/');
    })).toHaveLength(0);
  });

  it('injects a boundary into compiled Vue JavaScript without rewriting raw SFC tags', async () => {
    const root = createFixtureRoot();
    writeFile({
      filePath: path.join(root, 'src/main.ts'),
      source: `\
import './Example.vue';
`,
    });
    writeFile({
      filePath: path.join(root, 'src/Example.vue'),
      source: `\
<!-- <script setup lang="ts">lazyStrings.Example__fake()</script> -->
<script generic="T" lang="ts" setup>
import { lazyStrings } from '@/strings';
</script>

<template>
  <p>{{ lazyStrings.Example__shared_message() }}</p>
</template>
`,
    });

    const chunks = await buildFixture({
      plugins: [
        ...createBoundaryStringsPlugin(),
        vue(),
      ],
      root,
    });
    const moduleIds = chunks.flatMap((chunk) => Object.keys(chunk.modules));

    expect(moduleIds.some((moduleId) => {
      return moduleId.startsWith('\0virtual:naidan-boundary-strings/boundary/');
    })).toBe(true);
    expect(moduleIds.some((moduleId) => {
      return moduleId.replaceAll('\\', '/').endsWith(`/src/strings/messages/${messageKey}/en.ts`);
    })).toBe(true);
  });

  it('refreshes a stale catalog in the same HMR-disabled server after adding a key', async () => {
    const root = createFixtureRoot();
    const nextMessageKey = 'Example__new_watch_message';
    const mainPath = path.join(root, 'src/main.ts');
    writeFile({
      filePath: mainPath,
      source: `\
import { lazyStrings } from '@/strings';

export const message = lazyStrings.${messageKey}();
`,
    });
    const server = await createFixtureServer({ root });

    const initialTransform = await server.transformRequest('/src/main.ts');
    expect(initialTransform).toBeDefined();
    const initialBoundaryModuleId = boundaryVirtualModuleId({
      code: initialTransform?.code ?? '',
    });

    for (const locale of BOUNDARY_STRING_LOCALES) {
      writeFile({
        filePath: path.join(root, `src/strings/messages/${nextMessageKey}/${locale}.ts`),
        source: `export const ${nextMessageKey} = (): string => ${JSON.stringify(`${locale} next`)};\n`,
      });
      writeCatalog({ keys: [messageKey, nextMessageKey], locale, root });
    }
    await waitForWatcherEvent({
      action: () => {
        writeFile({
          filePath: mainPath,
          source: `\
import { lazyStrings } from '@/strings';

export const message = lazyStrings.${nextMessageKey}();
`,
        });
      },
      event: 'change',
      filePath: mainPath,
      server,
    });

    const transformed = await server.transformRequest('/src/main.ts');
    expect(transformed?.code).toContain('virtual:naidan-boundary-strings/boundary/');
    expect(boundaryVirtualModuleId({
      code: transformed?.code ?? '',
    })).not.toBe(initialBoundaryModuleId);
  });

  it('recovers after a source references a key before its message files exist', async () => {
    const root = createFixtureRoot();
    const nextMessageKey = 'Example__source_first_message';
    writeFile({
      filePath: path.join(root, 'src/main.ts'),
      source: `\
import { lazyStrings } from '@/strings';

export const message = lazyStrings.${nextMessageKey}();
`,
    });
    const server = await createFixtureServer({ root });

    await expect(server.ssrLoadModule('/src/main.ts')).rejects.toThrow(
      `Unknown message key "${nextMessageKey}"`,
    );

    await waitForStructureRevision({
      action: () => {
        for (const locale of BOUNDARY_STRING_LOCALES) {
          writeFile({
            filePath: path.join(root, `src/strings/messages/${nextMessageKey}/${locale}.ts`),
            source: `export const ${nextMessageKey} = (): string => ${JSON.stringify(`${locale} next`)};\n`,
          });
          writeCatalog({ keys: [messageKey, nextMessageKey], locale, root });
        }
      },
      server,
    });

    await expect(server.ssrLoadModule('/src/main.ts')).resolves.toBeDefined();
  });

  it.each(['en', 'ja'] as const)('recovers a cached missing-%s diagnostic on a change-only restoration', async (locale) => {
    const root = createFixtureRoot();
    const messagePath = path.join(root, `src/strings/messages/${messageKey}/${locale}.ts`);
    const originalSource = fs.readFileSync(messagePath, 'utf8');
    fs.rmSync(messagePath);
    writeFile({
      filePath: path.join(root, 'src/main.ts'),
      source: `import { lazyStrings } from '@/strings';
export const message = lazyStrings.${messageKey}();
`,
    });
    // Model a watcher's atomic unlink/add normalization deterministically.
    // Real catalogs, files, Vite transforms and virtual modules remain in use.
    const server = await createFixtureServer({ root, manualWatchEvents: true });
    const transformed = await server.transformRequest('/src/main.ts');
    const boundaryId = boundaryVirtualModuleId({ code: transformed?.code ?? '' });
    const broken = await server.transformRequest(boundaryId);
    expect(broken?.code).toContain(`Missing or non-regular locale file: src/strings/messages/${messageKey}/${locale}.ts`);
    await expect(server.ssrLoadModule(boundaryId)).rejects.toThrow(
      `Missing or non-regular locale file: src/strings/messages/${messageKey}/${locale}.ts`,
    );

    writeFile({ filePath: messagePath, source: originalSource });
    server.watcher.emit('change', messagePath);
    await waitForAsyncCondition({
      condition: async () => {
        const repaired = await server.transformRequest(boundaryId);
        return repaired !== null && !repaired.code.includes('BoundaryStringDiagnosticError');
      },
      message: 'A restored locale is still serving its cached missing-file diagnostic.',
    });
    await expect(server.ssrLoadModule(boundaryId)).resolves.toBeDefined();
    const identity = boundaryId.slice('virtual:naidan-boundary-strings/boundary/'.length);
    const pack = await server.ssrLoadModule(`virtual:naidan-boundary-strings/pack/${locale}/${identity}`) as Record<string, () => string>;
    expect(pack[messageKey]?.()).toBe(`${locale} message`);
  }, 10_000);

  it('invalidates a source module when its message sources are removed', async () => {
    const root = createFixtureRoot();
    for (const locale of BOUNDARY_STRING_LOCALES) {
      writeFile({
        filePath: path.join(root, 'src/strings/messages/Example__remaining', locale + '.ts'),
        source: 'export const Example__remaining = (): string => "remaining";\n',
      });
    }
    const mainPath = path.join(root, 'src/main.ts');
    writeFile({
      filePath: mainPath,
      source: `\
import { lazyStrings } from '@/strings';

export const message = lazyStrings.${messageKey}();
`,
    });
    const server = await createFixtureServer({ root });

    await expect(server.transformRequest('/src/main.ts')).resolves.toBeDefined();

    await waitForStructureRevision({
      action: () => {
        fs.rmSync(path.join(root, 'src/strings/messages', messageKey), {
          force: true,
          recursive: true,
        });
        for (const locale of BOUNDARY_STRING_LOCALES) {
          writeCatalog({ keys: [], locale, root });
        }
      },
      server,
    });

    await expect(server.ssrLoadModule('/src/main.ts')).rejects.toThrow(
      `Unknown message key "${messageKey}"`,
    );
  });

  it('keeps unrelated modules runnable while the catalog is invalid', async () => {
    const root = createFixtureRoot();
    fs.unlinkSync(path.join(root, 'src/strings/messages', messageKey, 'ja.ts'));
    writeFile({
      filePath: path.join(root, 'src/main.ts'),
      source: `\
export const value = 1;
`,
    });
    writeFile({
      filePath: path.join(root, 'src/with-boundary.ts'),
      source: `\
import { lazyStrings } from '@/strings';

export const message = lazyStrings.${messageKey}();
`,
    });

    const server = await createFixtureServer({ root });

    await expect(server.ssrLoadModule('/src/main.ts')).resolves.toMatchObject({
      value: 1,
    });
    await expect(server.ssrLoadModule('/src/with-boundary.ts')).rejects.toThrow(
      'Missing or non-regular locale file:',
    );
  });

  it('restarts for an exposed source deletion and its restoration at the same path', async () => {
    const root = createFixtureRoot();
    const mainPath = path.join(root, 'src/main.ts');
    const mainSource = `\
import { lazyStrings } from '@/strings';

export const message = lazyStrings.${messageKey}();
`;
    writeFile({
      filePath: mainPath,
      source: mainSource,
    });
    const server = await createFixtureServer({ root });
    await expect(server.ssrLoadModule('/src/main.ts')).resolves.toBeDefined();

    const originalRestart = server.restart.bind(server);
    const restartPromises: Promise<void>[] = [];
    const restartSpy = vi.spyOn(server, 'restart').mockImplementation(() => {
      const restartPromise = originalRestart();
      restartPromises.push(restartPromise);
      return restartPromise;
    });

    await waitForWatcherEvent({
      action: () => {
        fs.rmSync(mainPath);
      },
      event: 'unlink',
      filePath: mainPath,
      server,
    });
    await waitForCondition({
      condition: () => restartPromises.length >= 1,
      message: 'Timed out waiting for the source-deletion restart.',
    });
    await restartPromises[0];
    await expect(server.ssrLoadModule('/src/main.ts')).rejects.toThrow();

    await waitForWatcherEvent({
      action: () => {
        writeFile({
          filePath: mainPath,
          source: mainSource,
        });
      },
      event: 'add',
      filePath: mainPath,
      server,
    });
    await waitForAsyncCondition({
      condition: async () => {
        try {
          await server.ssrLoadModule('/src/main.ts');
          return true;
        } catch {
          return false;
        }
      },
      message: 'Timed out waiting for the restored source to become loadable.',
    });

    expect(restartSpy).toHaveBeenCalledTimes(1);
  });

  it('reloads message content through the normal module graph without changing the boundary ID', async () => {
    const root = createFixtureRoot();
    const mainPath = path.join(root, 'src/main.ts');
    const messagePath = path.join(
      root,
      `src/strings/messages/${messageKey}/en.ts`,
    );
    writeFile({
      filePath: mainPath,
      source: `\
import { lazyStrings } from '@/strings';

export const message = lazyStrings.${messageKey}();
`,
    });
    const server = await createFixtureServer({ root });
    const transformed = await server.transformRequest('/src/main.ts');
    if (transformed === null) {
      throw new Error('Expected the source module to be transformed.');
    }
    const boundaryId = boundaryVirtualModuleId({ code: transformed.code });
    const identity = boundaryId.slice(
      'virtual:naidan-boundary-strings/boundary/'.length,
    );
    const packId = `virtual:naidan-boundary-strings/pack/en/${identity}`;

    const initialPack = await server.ssrLoadModule(packId) as Record<string, () => string>;
    expect(initialPack[messageKey]?.()).toBe('en message');

    await waitForWatcherEvent({
      action: () => {
        writeFile({
          filePath: messagePath,
          source: `export const ${messageKey} = (): string => 'updated message';\n`,
        });
      },
      event: 'change',
      filePath: messagePath,
      server,
    });
    await waitForAsyncCondition({
      condition: async () => {
        const updatedPack = await server.ssrLoadModule(packId) as Record<string, () => string>;
        return updatedPack[messageKey]?.() === 'updated message';
      },
      message: 'Timed out waiting for the message module update.',
    });

    const transformedAfterUpdate = await server.transformRequest('/src/main.ts');
    if (transformedAfterUpdate === null) {
      throw new Error('Expected the source module to remain transformable.');
    }
    expect(boundaryVirtualModuleId({ code: transformedAfterUpdate.code })).toBe(boundaryId);
  });

  it('keeps the active coordinator after an externally requested server restart', async () => {
    const root = createFixtureRoot();
    writeFile({
      filePath: path.join(root, 'src/main.ts'),
      source: `\
import { lazyStrings } from '@/strings';

export const message = lazyStrings.${messageKey}();
`,
    });
    const server = await createFixtureServer({ root });

    await expect(server.ssrLoadModule('/src/main.ts')).resolves.toBeDefined();
    await server.restart();
    await expect(server.ssrLoadModule('/src/main.ts')).resolves.toBeDefined();
  });

  it('keeps unrelated transforms working when a generated catalog is stale', async () => {
    const root = createFixtureRoot();
    const mainPath = path.join(root, 'src/main.ts');
    const englishCatalogPath = path.join(root, 'src/strings/catalogs/en.ts');
    writeFile({
      filePath: mainPath,
      source: `\
import { lazyStrings } from '@/strings';

export const value = 1;
`,
    });
    const server = await createFixtureServer({ root, manualWatchEvents: true });

    await expect(server.transformRequest('/src/main.ts')).resolves.toBeDefined();

    await waitForWatcherEvent({
      action: () => {
        writeCatalog({
          keys: [messageKey, 'Example__temporarily_incomplete'],
          locale: 'en',
          root,
        });
        server.watcher.emit('change', englishCatalogPath);
      },
      event: 'change',
      filePath: englishCatalogPath,
      server,
    });
    await waitForWatcherEvent({
      action: () => {
        writeFile({
          filePath: mainPath,
          source: `\
import { lazyStrings } from '@/strings';

export const value = 2;
`,
        });
        server.watcher.emit('change', mainPath);
      },
      event: 'change',
      filePath: mainPath,
      server,
    });

    await expect(server.transformRequest('/src/main.ts')).resolves.toBeDefined();
  });

  it('does not add reverse owner imports to development boundary and locale-pack modules', async () => {
    const root = createFixtureRoot();
    const mainPath = path.join(root, 'src/main.ts');
    writeFile({
      filePath: mainPath,
      source: `\
import { lazyStrings } from '@/strings';
export const message = lazyStrings.${messageKey}();
`,
    });
    const server = await createFixtureServer({ root });
    const transformed = await server.transformRequest('/src/main.ts');
    if (transformed === null) {
      throw new Error('Expected the owner module.');
    }
    const boundaryId = boundaryVirtualModuleId({ code: transformed.code });
    const identity = boundaryId.slice('virtual:naidan-boundary-strings/boundary/'.length);
    const packId = `virtual:naidan-boundary-strings/pack/en/${identity}`;
    await server.transformRequest(boundaryId);
    await server.transformRequest(packId);

    const registration = server.moduleGraph.getModuleById(`\0${boundaryId}`);
    const pack = server.moduleGraph.getModuleById(`\0${packId}`);
    if (registration === undefined || pack === undefined) {
      throw new Error('Expected both virtual modules.');
    }
    expect([...registration.importedModules].map((module) => module.id)).not.toContain(mainPath);
    expect([...pack.importedModules].map((module) => module.id)).not.toContain(mainPath);
    expect([...pack.importedModules].map((module) => module.id))
      .toContain(path.join(root, `src/strings/messages/${messageKey}/en.ts`));
  });

  it('starts dev when files change during type generation and refreshes types on the next event', async () => {
    const root = createFixtureRoot();
    const key = 'Example__independent';
    const group = path.join(root, 'src/strings/messages/0001');
    const enPath = path.join(group, 'en.independent-functions.ts');
    for (const locale of BOUNDARY_STRING_LOCALES) {
      writeFile({
        filePath: path.join(group, locale + '.independent-functions.ts'),
        source: 'export const Example__independent = (): string => "ready";\n',
      });
    }
    const readFile = fs.readFileSync;
    let reads = 0;
    let server: ViteDevServer;
    {
      using spy = vi.spyOn(fs, 'readFileSync').mockImplementation((file, options) => {
        if (file === enPath) {
          reads += 1;
          if (reads > 1) {
            throw Object.assign(new Error('File moved during type generation'), { code: 'ENOENT' });
          }
        }
        return readFile(file, options);
      });
      server = await createFixtureServer({ root, manualWatchEvents: true, generateTypeCatalogs: true });
      expect(spy).toHaveBeenCalledWith(enPath, 'utf8');
      expect(reads).toBeGreaterThan(1);
    }
    const catalogPath = path.join(root, 'src/strings/catalogs/en.ts');
    expect(fs.readFileSync(catalogPath, 'utf8')).not.toContain(key);
    server.watcher.emit('add', enPath);
    await waitForCondition({
      condition: () => fs.readFileSync(catalogPath, 'utf8').includes(key),
      message: 'The English type catalog did not include the recovered message.',
    });
  });

  it('compiles independent messages for dev and refreshes loaded packs on edits and moves', async () => {
    const root = createFixtureRoot();
    const key = 'Example__independent';
    const source = 'export const Example__independent = ({ count }: { count: number }): string => String(count);\n';
    const group = path.join(root, 'src/strings/messages/0001');
    for (const locale of BOUNDARY_STRING_LOCALES) {
      writeFile({ filePath: path.join(group, locale + '.independent-functions.ts'), source });
    }
    writeFile({
      filePath: path.join(root, 'src/main.ts'),
      source: `\
import { lazyStrings } from "@/strings";
export const message = () => lazyStrings.Example__independent({ count: 42 });
`,
    });
    const server = await createFixtureServer({ root, manualWatchEvents: true });
    const messageId = independentMessageModuleId({ key, locale: 'en' });
    const entry = await server.transformRequest('/src/main.ts');
    const boundary = boundaryVirtualModuleId({ code: entry?.code ?? '' });
    const identity = boundary.slice('virtual:naidan-boundary-strings/boundary/'.length);
    await server.transformRequest(boundary);
    await server.transformRequest(`virtual:naidan-boundary-strings/pack/en/${identity}`);
    const original = await server.transformRequest(messageId);
    expect(original?.code).toContain('String(count)');
    expect(original?.code).not.toContain('count: number');
    const originalMap = original?.map;
    expect(originalMap && 'sources' in originalMap ? originalMap.sources.join(' ') : '').toContain('0001/en.independent-functions.ts');

    const enPath = path.join(group, 'en.independent-functions.ts');
    writeFile({ filePath: enPath, source: source.replace('String(count)', 'String(count + 1)') });
    server.watcher.emit('change', enPath);
    await waitForAsyncCondition({
      condition: async () => (await server.transformRequest(messageId))?.code.includes('count + 1') === true,
      message: 'The independent implementation still contains the original wording.',
    });

    const movedGroup = path.join(path.dirname(group), '0002');
    fs.renameSync(group, movedGroup);
    server.watcher.emit('unlinkDir', group);
    server.watcher.emit('addDir', movedGroup);
    await waitForAsyncCondition({
      condition: async () => {
        const map = (await server.transformRequest(messageId))?.map;
        return map != null && 'sources' in map && map.sources.some(file => file?.includes('0002/en.independent-functions.ts') === true);
      },
      message: 'The virtual message still resolves to its original source path.',
    });
  }, 15_000);

  it('keeps the unused sibling of a compacted independent message out of the build', async () => {
    const root = createFixtureRoot();
    for (const locale of BOUNDARY_STRING_LOCALES) {
      writeFile({
        filePath: path.join(root, 'src/strings/messages/0001', locale + '.independent-functions.ts'),
        source: 'export const Example__included = ({ count }: { count: number }): string => "included-payload" + count;\n'
          + 'export const Example__sibling = (): string => "unused-sibling-payload";\n',
      });
    }
    writeFile({
      filePath: path.join(root, 'src/main.ts'),
      source: `\
import { lazyStrings } from "@/strings";
export const message = () => lazyStrings.Example__included({ count: 42 });
`,
    });
    const plugins = createBoundaryStringsPlugin();
    const transforms = plugins.map(({ transform }) => {
      if (typeof transform !== 'object') {
        throw new Error('Expected a filtered source transform.');
      }
      return vi.spyOn(transform, 'handler');
    });
    const chunks = await buildFixture({ root, plugins });
    expect(chunks.some(chunk => chunk.code.includes('included-payload'))).toBe(true);
    expect(chunks.every(chunk => !chunk.code.includes('unused-sibling-payload'))).toBe(true);
    const id = independentMessageModuleId({ key: 'Example__included', locale: 'en' });
    expect(chunks.flatMap(chunk => Object.keys(chunk.modules))).toContain('\0' + id);
    for (const transform of transforms) {
      const inputs = transform.mock.calls.map(([, moduleId]) => moduleId.replaceAll('\\', '/'));
      expect(inputs.some(input => input.endsWith('/src/main.ts'))).toBe(true);
      expect(inputs.some(input => input.startsWith('\0virtual:naidan-boundary-strings/'))).toBe(false);
    }
  });
});
