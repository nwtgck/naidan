// @vitest-environment node
import { readFileSync, existsSync, mkdtempSync, writeFileSync, rmSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { gunzipSync } from 'node:zlib';
import { build, type Plugin, type Rollup } from 'vite';
import { describe, expect, it } from 'vitest';
import { createLlamaCppBrowserBuild } from '../src/features/llama-cpp-browser/build-core';
import { createNaidanStandalonePlugin } from './file-protocol-standalone/plugin';
import { createFileProtocolStandaloneWorkerDefinitions } from './file-protocol-standalone/worker-definitions';
import { createRequire } from 'node:module';
import { createStandaloneFacadeAliases } from './standalone-facades.js';

const hostedProfiles = ['cpu-wasm32', 'webgpu-wasm32-jspi', 'webgpu-wasm32-asyncify', 'webgpu-wasm64-jspi', ...(existsSync(path.resolve('node_modules/llama-cpp-browser-core/runtimes/llama-cpp-browser-core/profiles/webgpu-wasm64-jspi-gpu-profile/browser/core.wasm')) ? ['webgpu-wasm64-jspi-gpu-profile'] : [])];
const q8SchemaPath = path.resolve('node_modules/llama-cpp-browser-core/runtimes/llama-cpp-browser-core/profiles/webgpu-wasm64-jspi-gpu-profile/browser/q8-diagnostic-v1.schema.json');
const q8SchemaAssetName = 'llama-cpp-browser-runtime/profiles/webgpu-wasm64-jspi-gpu-profile/q8-diagnostic-v1.schema.json';

async function bundleFeature({ standalone }: { standalone: boolean }): Promise<{ output: Rollup.OutputBundle, workerCores: string[] }> {
  const workerCores = new Set<string>();
  const entry: Plugin = {
    name: 'llama-feature-build-fixture',
    resolveId(id) {
      if (id === 'virtual:llama-build-fixture') {
        return '\0llama-build-fixture';
      }
    },
    load(id) {
      if (id === '\0llama-build-fixture') {
        return `
        export { llamaCppBrowserService } from '@/features/llama-cpp-browser';
        export { LlamaCppBrowserProvider } from '@/features/llama-cpp-browser/provider';
        export { createLlamaCppWorkerClient } from '@/features/llama-cpp-browser/worker/client';
      `;
      }
    },
  };
  const fixtureRoot = standalone ? mkdtempSync(path.join(os.tmpdir(), 'naidan-llama-standalone-')) : undefined;
  if (fixtureRoot) {
    writeFileSync(path.join(fixtureRoot, 'index.html'), '<!doctype html><html><head><meta charset="UTF-8"></head><body><script type="module" src="./main.js"></script></body></html>');
    writeFileSync(path.join(fixtureRoot, 'main.js'), "import * as feature from 'virtual:llama-build-fixture'; globalThis.feature = feature;");
  }
  const adapter = createLlamaCppBrowserBuild({ rootDir: process.cwd(), mode: standalone ? 'standalone' : 'hosted' });
  using _cleanupResource = {
    [Symbol.dispose]() {
      if (fixtureRoot) {
        rmSync(fixtureRoot, { recursive: true, force: true });
      }
    },
  };
  const result = await build({
    configFile: false,
    root: fixtureRoot ?? process.cwd(),
    base: './',
    logLevel: 'silent',
    plugins: [entry, adapter.corePlugin, ...(standalone ? [createNaidanStandalonePlugin({
      workers: createFileProtocolStandaloneWorkerDefinitions({ resolvePath: relative => path.resolve(relative) }).filter(worker => worker.name.startsWith('llama-cpp-browser')),
      systemRuntimePath: createRequire(import.meta.url).resolve('systemjs/dist/system.min.js'),
      sourceAudit: { mode: 'inline' },
      embeddedBinaries: adapter.embeddedBinaries,
    })] : [adapter.runtimeAssetsPlugin])],
    define: { __BUILD_MODE_IS_TEST__: 'false', __BUILD_MODE_IS_STANDALONE__: JSON.stringify(standalone), __BUILD_MODE_IS_HOSTED__: JSON.stringify(!standalone) },
    resolve: { alias: [...(standalone ? createStandaloneFacadeAliases({ resolvePath: (relative: string) => path.resolve(relative) }) : []), { find: '@', replacement: path.resolve('src') }] },
    worker: {
      format: 'es',
      plugins: () => [createLlamaCppBrowserBuild({ rootDir: process.cwd(), mode: 'hosted' }).corePlugin, {
        name: 'llama-worker-provenance-fixture',
        generateBundle(_options, output) {
          for (const file of Object.values(output)) {
            if (file.type !== 'chunk') {
              continue;
            }
            for (const id of Object.keys(file.modules)) {
              if (id.includes('runtimes/llama-cpp-browser-core/profiles/')) {
                workerCores.add(id);
              }
            }
          }
        },
      }],
    },
    build: {
      write: false,
      minify: false,
      emptyOutDir: false,
      reportCompressedSize: false,
      rollupOptions: { input: fixtureRoot ? path.join(fixtureRoot, 'index.html') : 'virtual:llama-build-fixture', preserveEntrySignatures: 'strict' },
    },
  });
  const resultList = Array.isArray(result) ? result : [result];
  const files = resultList.flatMap(item => {
    if (!('output' in item)) {
      throw new Error('Unexpected watch result');
    }
    return item.output;
  });
  return { output: Object.fromEntries(files.map(file => [file.fileName, file])), workerCores: [...workerCores] };
}

describe('llama.cpp runtime distribution boundary', () => {
  // Standalone compresses both JSPI binaries at Brotli quality 11 on the test worker.
  it('embeds both JSPI cores for standalone capability selection and keeps external runtime assets absent', async () => {
    const { output } = await bundleFeature({ standalone: true });
    const modules = Object.values(output).flatMap(file => file.type === 'chunk' ? Object.keys(file.modules) : []);
    expect(modules.some(name => name.endsWith('llama-cpp-browser/index-standalone.ts'))).toBe(true);
    expect(modules.filter(name => name.includes('runtimes/llama-cpp-browser-core/profiles/')).sort()).toEqual(['webgpu-wasm32-jspi', 'webgpu-wasm64-jspi'].map(profile => path.resolve(`node_modules/llama-cpp-browser-core/runtimes/llama-cpp-browser-core/profiles/${profile}/browser/core.mjs`)).sort());
    for (const id of ['llama-cpp-browser', 'llama-cpp-browser-wasm32-jspi']) {
      expect(modules).toContain(`\0virtual:file-protocol-standalone/binary/${id}`);
    }
    expect(modules.some(name => name.includes('client-hosted') || name.endsWith('runtime/artifacts.ts'))).toBe(false);
    expect(modules.some(name => name.endsWith('model-store.ts'))).toBe(true);
    expect(modules.some(name => name.endsWith('detect-profile-standalone.ts'))).toBe(true);
    expect(modules.some(name => name.endsWith('worker/entry.ts'))).toBe(true);
    expect(Object.keys(output).some(name => name.includes('llama-cpp-browser-runtime') || name.endsWith('.wasm') || name.endsWith('.wasm.gz') || name.endsWith('.wasm.br'))).toBe(false);
  }, 180_000);

  it('bundles only available non-retired Hosted cores with lossless compressed Wasm assets', async () => {
    const { output, workerCores } = await bundleFeature({ standalone: false });
    expect(Object.keys(output).filter(name => name.startsWith('llama-cpp-browser-runtime/')).sort()).toEqual(
      [...hostedProfiles.map(profile => `llama-cpp-browser-runtime/profiles/${profile}/core.wasm.gz`),
        ...(existsSync(q8SchemaPath) ? [q8SchemaAssetName] : [])].sort(),
    );
    for (const profile of hostedProfiles) {
      const prefix = `llama-cpp-browser-runtime/profiles/${profile}/`;
      const wasm = output[prefix + 'core.wasm.gz'];
      expect(output[prefix + 'core.mjs']).toBeUndefined();
      expect(wasm?.type).toBe('asset');
      if (!wasm || wasm.type !== 'asset') {
        throw new Error('Missing built Wasm asset');
      }
      expect(gunzipSync(wasm.source).equals(readFileSync(`node_modules/llama-cpp-browser-core/runtimes/llama-cpp-browser-core/profiles/${profile}/browser/core.wasm`))).toBe(true);
      expect(output[prefix + 'core.wasm']).toBeUndefined();
      expect(output[prefix + 'core.wasm.br']).toBeUndefined();
    }
    if (existsSync(q8SchemaPath)) {
      const schema = output[q8SchemaAssetName];
      expect(schema?.type).toBe('asset');
      if (!schema || schema.type !== 'asset') {
        throw new Error('Missing built Q8 diagnostic schema');
      }
      expect(Buffer.from(schema.source)).toEqual(readFileSync(q8SchemaPath));
    }
    expect(Object.keys(output).some(name => name.includes('entry-') && name.endsWith('.js'))).toBe(true);
    const javascript = Object.values(output).filter(file => file.fileName.endsWith('.js')).map(file => file.type === 'chunk' ? file.code : Buffer.from(file.source).toString('utf8'));
    expect(workerCores.sort()).toEqual(hostedProfiles.map(profile => path.resolve(`node_modules/llama-cpp-browser-core/runtimes/llama-cpp-browser-core/profiles/${profile}/browser/core.mjs`)).sort());
    expect(javascript.some(source => source.includes('Naidan fix:'))).toBe(false);
    expect(javascript.some(source => source.includes('browser-external') || source.includes('node:module'))).toBe(false);
  }, 45000);
});
