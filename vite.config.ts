/// <reference types="vitest" />
import { readNativeLicenseDependencies } from './build/native-licenses/load.ts';
import { createTestOnlyBoundaryPlugin } from './build/test-only-boundary.ts';
import { createDocsDevBridge } from './build/docs-dev-bridge.ts';
import { createStableDiffusionCppBrowserBuild } from './src/features/stable-diffusion-cpp-browser/build-runtime.ts';
import { createSpeechCppBrowserBuild } from './src/features/speech-cpp-browser/build-runtime.ts';
import { createLlamaCppBrowserBuild } from './src/features/llama-cpp-browser/build-core.ts';
import VueRouter from 'vue-router/vite';
import { configDefaults, defineConfig } from 'vitest/config';
import type { Alias, Plugin } from 'vite';
import vue from '@vitejs/plugin-vue';
import VueDevTools from 'vite-plugin-vue-devtools';
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { createGzip } from 'node:zlib';
import { pipeline } from 'node:stream';
import { promisify } from 'node:util';
import pkg from './package.json' with { type: 'json' };
import { createStandaloneFacadeAliases } from './build/standalone-facades.js';
import { createNaidanStandalonePlugin } from './build/file-protocol-standalone/plugin.ts';
import {
  createFileProtocolStandaloneWorkerDefinitions,
  FILE_PROTOCOL_STANDALONE_WORKERS,
} from './build/file-protocol-standalone/worker-definitions.ts';
import { readSystemJsLicenseDependency } from './build/file-protocol-standalone/systemjs.ts';
import { createLicenseModulePlugins } from './build/license-module.ts';
import { createBoundaryStringsPlugin } from './build/boundary-strings/index.ts';
import { boundaryStringChunkFileName, createLocaleAssetReport } from './build/boundary-strings/locale-assets.ts';
import { createTwClassNodeTransform } from './build/static-tailwind/tw-class-core.ts';
import { createTwClassVitePlugin } from './build/static-tailwind/tw-class-vite-plugin.ts';
import { createInitialThemeHtmlPlugin } from './build/initial-theme-html.ts';
import { createDocumentMetadataHtmlPlugin } from './build/document-metadata-html.ts';
import { createModelPagesPlugin } from './build/model-pages.ts';
import { createHostedPackagePlugin } from './build/hosted-package.ts';
import { createModelPageDevPlugin } from './build/model-page-dev.ts';
import { isPrivacyFetchBrokerChunk } from './build/privacy-fetch-broker-assets.ts';
import { createPrivacyFetchBrokerDevPlugin } from './build/privacy-fetch-broker-dev.ts';
import { createDevServerIsolationPlugin, DEV_SERVER_ISOLATION_HEADERS } from './build/dev-server-isolation.ts';
import { createDevLiveUpdatesPlugin } from './build/dev-live-updates.ts';
import { createZipPackages } from './build/zip-packages.ts';
import { standaloneZipDefinitions } from './build/standalone-zip-packages.ts';
import { copyStandalonePackagesToHosted } from './build/hosted-standalone-packages.ts';
import { createHostedTransformersRuntimeAssetsPlugin } from './build/transformers-runtime-assets.ts';
import { createTransformersJsFixesViteConfig } from './build/transformers-js-fixes/plugin.ts';
import { UI_LOCALES } from './src/01-models/ui-locale.ts';
import type { BuildLicenseDependency } from './build/license-dependencies.ts';
import { viteStaticCopy } from 'vite-plugin-static-copy';
import { VitePWA } from 'vite-plugin-pwa';
import { createPWABuild } from './build/pwa.ts';
import { readAppSourceForConfig } from './build/app-source.ts';
import { READ_ENV_VITEST } from './build/node-env.ts';
import { createAppSourceGitEnvironment } from './build/app-source-environment.ts';
import { createNodeEnvBoundaryPlugin } from './build/node-env-boundary.ts';

const require = createRequire(import.meta.url);
const standaloneSystemJsRuntimePath = require.resolve('systemjs/dist/system.min.js');
const standaloneSystemJsSourceMapPath = require.resolve('systemjs/dist/system.min.js.map');
const standaloneSystemJsPackageJsonPath = require.resolve('systemjs/package.json');
const standaloneWorkerRuntimeUnavailablePath = path.resolve(
  import.meta.dirname,
  'src/features/file-protocol-standalone/worker/standalone-worker-runtime-unavailable.ts',
);

const standaloneBuildBudgets = {
  // The attached baseline report measured 631,232 entry bytes and 1,033,893
  // initial-request bytes. These limits leave about 19% and 16% headroom while
  // still failing on a meaningful initial-load regression.
  maxInitialEntryBytes: 750_000,
  maxInitialRequestBytes: 1_200_000,
} as const;

const PRIVACY_FETCH_BROKER_ASSET_DIR = 'assets/privacy-fetch-broker';

// Milestones only. Parallel hooks may overlap, so do not serialize them to
// obtain timings. Process CPU includes the bundler's native worker threads.
function createBuildTimingPlugin({ mode }: { mode: string }): Plugin {
  function mark({ hook }: { hook: string }) {
    const cpu = process.cpuUsage();
    console.log('[ci-timing]', JSON.stringify({
      kind: 'vite',
      mode,
      hook,
      atMs: Date.now(),
      uptimeMs: Math.round(process.uptime() * 1000),
      userUs: cpu.user,
      systemUs: cpu.system,
      peakRssKiB: process.resourceUsage().maxRSS,
    }));
  }
  return {
    name: 'naidan-build-timing',
    apply: 'build',
    buildStart() {
      mark({ hook: 'buildStart' });
    },
    buildEnd() {
      mark({ hook: 'buildEnd' });
    },
    renderStart() {
      mark({ hook: 'renderStart' });
    },
    generateBundle() {
      mark({ hook: 'generateBundle' });
    },
    writeBundle() {
      mark({ hook: 'writeBundle' });
    },
    closeBundle() {
      mark({ hook: 'closeBundle' });
    },
  };
}

function ensureExistingPath(relativePath: string): string {
  const absolutePath = path.resolve(import.meta.dirname, relativePath);
  if (!fs.existsSync(absolutePath)) {
    throw new Error(`Alias target does not exist: ${relativePath}`);
  }
  return absolutePath;
}

/**
 * Plugin to manually Gzip WASM files in the output directory and delete originals.
 * Replacing vite-plugin-compression per user request.
 */
const manualGzipWasmPlugin = ({ outDir }: { outDir: string }): Plugin => ({
  name: 'manual-gzip-wasm-plugin',
  apply: 'build',
  async closeBundle() {
    console.log('  \u231B Compressing WASM files to .gz...');
    const distDir = path.resolve(import.meta.dirname, outDir);

    if (!fs.existsSync(distDir)) {
      return;
    }

    const processDirectory = async (dir: string) => {
      const entries = await fs.promises.readdir(dir, { withFileTypes: true });
      for (const entry of entries) {
        const fullPath = path.join(dir, entry.name);
        if (entry.isDirectory()) {
          await processDirectory(fullPath);
        } else if (entry.isFile() && entry.name.endsWith('.wasm')) {
          const gzPath = `${fullPath}.gz`;
          const start = performance.now();
          console.log(`  \u21A9 Compressing: ${entry.name}`);

          const source = fs.createReadStream(fullPath);
          const destination = fs.createWriteStream(gzPath);
          const gzip = createGzip({ level: 9 });

          try {
            await promisify(pipeline)(source, gzip, destination);
            console.log('[ci-timing]', JSON.stringify({
              kind: 'wasm-gzip',
              bytes: source.bytesRead,
              compressed: destination.bytesWritten,
              atMs: Date.now(),
              ms: Math.round(performance.now() - start),
            }));
            // Verify source exists before unlink (sanity check)
            if (fs.existsSync(fullPath)) {
              await fs.promises.unlink(fullPath);
              console.log(`  \u2713 Compressed and deleted original: ${entry.name}`);
            }
          } catch (err) {
            await fs.promises.rm(gzPath, { force: true });
            throw new Error(`Failed to compress WASM asset: ${entry.name}`, { cause: err });
          }
        }
      }
    };

    await processDirectory(distDir);
    console.log('  \u2713 WASM compression complete.');
  },
});

// https://vite.dev/config/
export default defineConfig(({ mode, command }) => {
  const isStandalone = mode === 'standalone';
  const llamaCppBuildMode = isStandalone ? 'standalone' : 'hosted';
  const llamaCppBuild = createLlamaCppBrowserBuild({ rootDir: import.meta.dirname, mode: llamaCppBuildMode });
  const imageBuild = createStableDiffusionCppBrowserBuild({ rootDir: import.meta.dirname, mode: llamaCppBuildMode });
  const speechBuild = createSpeechCppBrowserBuild({ rootDir: import.meta.dirname, mode: llamaCppBuildMode });
  const localeAssets = createLocaleAssetReport();
  const messagesDirectoryPath = path.resolve(import.meta.dirname, 'src/strings/messages');
  const pwaBuild = createPWABuild({
    getLocaleAssets: localeAssets.read,
    getRuntimeArtifacts: () => ({
      'stable-diffusion-cpp-browser': imageBuild.getRuntimeArtifacts(),
      'speech-cpp-browser': speechBuild.getRuntimeArtifacts(),
    }),
  });
  const isHosted = mode === 'hosted';
  const transformersJsFixes = createTransformersJsFixesViteConfig({ projectRoot: import.meta.dirname, mode: isStandalone ? 'standalone' : 'browser' });
  const tailwindDebugOutputDirectory = isStandalone || isHosted
    ? path.resolve(import.meta.dirname, `dist/debug-tailwind-${mode}`)
    : undefined;
  // Use nested directories in dist/ to keep things organized
  const outDir = isStandalone ? 'dist/standalone' : 'dist/hosted';
  const rollupInput: Record<string, string> = isStandalone
    ? {
      index: path.resolve(import.meta.dirname, 'index.html'),
    }
    : {
      app: path.resolve(import.meta.dirname, 'index.html'),
      privacyFetchBroker: path.resolve(import.meta.dirname, 'privacy-fetch-broker.html'),
    };
  const standaloneAliases: Alias[] = isStandalone
    ? createStandaloneFacadeAliases({
      resolvePath: ensureExistingPath,
    })
    : [];
  const standaloneSystemJsLicenseDependency = isStandalone
    ? readSystemJsLicenseDependency({ packageJsonPath: standaloneSystemJsPackageJsonPath })
    : undefined;
  const standaloneAdditionalLicenseDependencies: readonly BuildLicenseDependency[] = standaloneSystemJsLicenseDependency === undefined
    ? []
    : [standaloneSystemJsLicenseDependency];
  let standaloneCollectedLicenseDependencies: readonly BuildLicenseDependency[] = [];
  const standaloneWorkerDefinitions = isStandalone
    ? createFileProtocolStandaloneWorkerDefinitions({ resolvePath: ensureExistingPath })
    : [];
  const standaloneWorkerDiagnostics: Record<string, unknown> = {};
  return {
    base: './',
    server: {
      headers: DEV_SERVER_ISOLATION_HEADERS,
    },
    preview: {
      headers: DEV_SERVER_ISOLATION_HEADERS,
    },
    // Inject global constants for compile-time conditional logic (tree-shaking)
    define: {
      ...pwaBuild.define,
      __BUILD_MODE_IS_STANDALONE__: JSON.stringify(isStandalone),
      __BUILD_MODE_IS_HOSTED__: JSON.stringify(isHosted || mode === 'development'),
      __BUILD_MODE_IS_TEST__: JSON.stringify(mode === 'test'),
      __APP_VERSION__: JSON.stringify(pkg.version),
      __APP_SOURCE__: JSON.stringify(readAppSourceForConfig({
        mode,
        executionContext: READ_ENV_VITEST() === 'true' ? 'vitest' : 'vite',
        rootDir: import.meta.dirname,
        environment: createAppSourceGitEnvironment(),
      })),
    },
    resolve: {
      alias: [
        ...standaloneAliases,
        ...(!isStandalone ? [{
          find: 'virtual:naidan-standalone-worker-runtime',
          replacement: standaloneWorkerRuntimeUnavailablePath,
        }] : []),
        ...(mode === 'test' ? FILE_PROTOCOL_STANDALONE_WORKERS.map(({ virtualId }) => ({
          find: virtualId,
          replacement: path.resolve(import.meta.dirname, 'src/test-mocks/standalone-worker.test-support.ts'),
        })) : []),
        // The standalone verification route is present in hosted/development
        // route graphs, and Vite resolves its static virtual Worker imports
        // before compile-time mode guards can remove calls. Alias only registered
        // Worker IDs so accidental/typoed virtual imports still fail resolution.
        ...(!isStandalone ? FILE_PROTOCOL_STANDALONE_WORKERS.map(({ virtualId }) => ({
          find: virtualId,
          replacement: standaloneWorkerRuntimeUnavailablePath,
        })) : []),
        {
          find: '@',
          replacement: path.resolve(import.meta.dirname, 'src'),
        },
      ],
    },
    ...transformersJsFixes,
    worker: {
      ...transformersJsFixes.worker,
      // Keep lazily imported modules out of hosted Worker entry chunks.
      ...(isHosted ? { format: 'es' as const } : {}),
      plugins: () => {
        const llamaWorker = createLlamaCppBrowserBuild({ rootDir: import.meta.dirname, mode: llamaCppBuildMode });
        return [
          ...(mode === 'test' && command !== 'build' ? [] : [createTestOnlyBoundaryPlugin(), createNodeEnvBoundaryPlugin({ rootDir: import.meta.dirname })]),
          ...transformersJsFixes.worker.plugins(),
          llamaWorker.corePlugin,
          ...(!isStandalone ? [speechBuild.workerConfigurationPlugin] : []),
          ...(!isStandalone ? [pwaBuild.workerAssetsPlugin({ profileForModule: llamaWorker.profileForModule })] : []),
        ];
      },
    },
    plugins: [
      (isStandalone || isHosted) && createBuildTimingPlugin({ mode }),
      mode !== 'test' && createDocsDevBridge(),
      (mode !== 'test' || command === 'build') && createTestOnlyBoundaryPlugin(),
      (mode !== 'test' || command === 'build') && createNodeEnvBoundaryPlugin({ rootDir: import.meta.dirname }),
      imageBuild.plugin,
      speechBuild.plugin,
      createDevServerIsolationPlugin(),
      ...transformersJsFixes.plugins,
      createDocumentMetadataHtmlPlugin(),
      createModelPagesPlugin(),
      createModelPageDevPlugin(),
      createInitialThemeHtmlPlugin(),
      createBoundaryStringsPlugin({
        onLocaleAssets: isStandalone ? undefined : localeAssets.publish,
        generateTypeCatalogs: mode === 'test' ? undefined : true,
      }),
      VueRouter({
        /* options */
      }),
      createTwClassVitePlugin({
        projectRoot: import.meta.dirname,
        sourceRoot: path.resolve(import.meta.dirname, 'src'),
        entryModule: path.resolve(import.meta.dirname, 'src/main.ts'),
        tailwindCssPath: path.resolve(import.meta.dirname, 'src/style.css'),
        debugOutputDirectory: tailwindDebugOutputDirectory,
        // Source modules import canonical runtime CSS fragment modules. Rolldown
        // places private and shared fragments according to its actual chunk graph.
        outputMode: 'split',
        cssPlanning: mode === 'test' ? 'disabled' : 'enabled',
        // Bound runtime fragment module count so static analysis does not make
        // production builds disproportionately expensive. Smaller groups are
        // promoted to the initial registry module, never discarded.
        maxSplitCssGroups: 256,
      }),
      VueDevTools(),
      createDevLiveUpdatesPlugin(),
      vue({
        template: {
          compilerOptions: {
            nodeTransforms: [createTwClassNodeTransform({ filename: 'Vue template', blockStart: undefined })],
          },
        },
      }),
      mode !== 'test' && createPrivacyFetchBrokerDevPlugin(),
      !isStandalone && !isHosted && viteStaticCopy({
        targets: [
          {
            src: 'node_modules/onnxruntime-web/dist/ort-wasm-simd-threaded{,.asyncify}.{mjs,wasm}',
            dest: 'transformers',
            rename: { stripBase: true },
          },
        ],
      }),
      isHosted && createHostedTransformersRuntimeAssetsPlugin({ rootDir: import.meta.dirname }),
      !isStandalone && llamaCppBuild.runtimeAssetsPlugin,
      llamaCppBuild.corePlugin,
      ...createLicenseModulePlugins({
        getAdditionalDependencies: () => standaloneAdditionalLicenseDependencies,
        async getNativeDependencies({ watchFile }) {
          const llama = await readNativeLicenseDependencies({ source: llamaCppBuild.nativeLicenseSource, watchFile });
          const imageSource = imageBuild.getNativeLicenseSource();
          const image = imageSource === undefined ? [] : await readNativeLicenseDependencies({ source: imageSource, watchFile });
          const speechSource = speechBuild.getNativeLicenseSource();
          const speech = speechSource === undefined ? [] : await readNativeLicenseDependencies({ source: speechSource, watchFile });
          return [...llama, ...image, ...speech];
        },
        onBuildDependenciesCollected({ dependencies }) {
          if (isStandalone) {
            standaloneCollectedLicenseDependencies = dependencies;
          }
        },
      }),
      !isStandalone && manualGzipWasmPlugin({ outDir }),
      isStandalone && createNaidanStandalonePlugin({
        workers: standaloneWorkerDefinitions,
        embeddedBinaries: llamaCppBuild.embeddedBinaries,
        systemRuntimePath: standaloneSystemJsRuntimePath,
        systemRuntimeSourceMapPath: standaloneSystemJsSourceMapPath,
        diagnostics: standaloneWorkerDiagnostics,
        sourceAudit: {
          // The full source AST audit is kept outside this already memory-heavy build.
          // Renew this evidence whenever the standalone Worker/source graph or its
          // policy assumptions change; output-level guards remain enabled below.
          mode: 'external',
          evidence: 'Reviewed the configured standalone Worker source graph for Worker-reachable UI-only globals '
            + 'and source-candidate Raw Worker constructors. Ran both source guards on dependencies reachable from the OPFS layout, '
            + 'including the dynamically imported storage formats. build/llama-cpp-browser-standalone.test.ts additionally '
            + 'builds the real llama inference/download Workers with the inline source audit and verifies their lazy native graph '
            + 'in all eight release ZIP variants; renew when the Worker/source graph or these assumptions change.',
        },
        releaseValidation: {
          outputDirectory: path.resolve(import.meta.dirname, outDir),
          omitFileNames: ['robots.txt'],
          budgets: standaloneBuildBudgets,
          getCollectedLicenseDependencies: () => standaloneCollectedLicenseDependencies,
          requiredExternalLicenseIdentities: standaloneSystemJsLicenseDependency === undefined
            ? []
            : [`${standaloneSystemJsLicenseDependency.name}@${standaloneSystemJsLicenseDependency.version}`],
          debugReportFile: path.resolve(import.meta.dirname, 'dist/debug-file-protocol-standalone-build-report.json'),
          releaseReportFile: path.resolve(import.meta.dirname, 'dist/debug-file-protocol-standalone-release-validation.json'),
          sanitizeModuleId(moduleId) {
            const relative = path.relative(import.meta.dirname, moduleId).replaceAll('\\', '/');
            return relative === '' || relative.startsWith('../') || path.isAbsolute(relative)
              ? moduleId
              : `<naidan>/${relative}`;
          },
        },
        releasePackaging: {
          packageRelease: ({ variants }) => createZipPackages({
            sourceDirectory: path.resolve(import.meta.dirname, outDir),
            archiveDirectory: path.resolve(import.meta.dirname, 'dist'),
            version: pkg.version,
            packages: standaloneZipDefinitions({ version: pkg.version, variants }),
          }),
        },
      }),
      // Hosted: Copy the previously generated Zip into the hosted output
      !isStandalone && copyZipPlugin(),
      !isStandalone && pwaBuild.assetsPlugin,
      !isStandalone && VitePWA(pwaBuild.options),
      // Package only after all output, compression and the generated worker exist.
      createHostedPackagePlugin({ version: pkg.version, locales: UI_LOCALES }),
    ].filter((p): p is import('vite').PluginOption => !!p),
    build: {
      outDir,
      emptyOutDir: true,
      minify: isStandalone ? 'oxc' : true,
      sourcemap: isHosted,
      modulePreload: !isStandalone,
      // Standalone output keeps Vite's lazy boundaries but converts each final
      // application chunk to System.register for direct file:// loading. Hosted
      // output continues to use Vite's normal ES-module pipeline.
      rollupOptions: {
        preserveEntrySignatures: isStandalone ? 'allow-extension' : undefined,
        input: rollupInput,
        output: {
          entryFileNames: (chunkInfo) => {
            if (!isStandalone && isPrivacyFetchBrokerChunk({ chunkInfo })) {
              return `${PRIVACY_FETCH_BROKER_ASSET_DIR}/[name]-[hash].js`;
            }
            // The semantic marker describes the emitted System.register format.
            // The standalone integration explicitly owns finalized split CSS and
            // each emitted System.register chunk, so this no longer relies on Vite's legacy-name
            // compatibility branch.
            return isStandalone
              ? 'assets/[name]-systemjs-[hash].js'
              : 'assets/[name]-[hash].js';
          },
          chunkFileNames: (chunkInfo) => {
            if (!isStandalone && isPrivacyFetchBrokerChunk({ chunkInfo })) {
              return `${PRIVACY_FETCH_BROKER_ASSET_DIR}/[name]-[hash].js`;
            }
            const localeFileName = boundaryStringChunkFileName({ chunkInfo, messagesDirectoryPath, standalone: isStandalone });
            if (localeFileName !== undefined) {
              return localeFileName;
            }
            // Keep the same SystemJS marker on lazy chunks so output format
            // and CSS ownership remain explicit across every split boundary.
            return isStandalone
              ? 'assets/[name]-systemjs-[hash].js'
              : 'assets/[name]-[hash].js';
          },
        },
      },
    },
    test: {
      environment: 'jsdom',
      // Boundary Strings and static Tailwind register state during transforms.
      // Reusing transforms across processes skips the required registration.
      fsModuleCache: false,
      // Preserve the existing test-owned mock cleanup policy.
      clearMocks: false,
      // Replay evaluates verified ESM bytes without Node's permanent import cache.
      // Node 22's V8 compilation cache also retains VM modules and captured
      // fixture state. Disable that optimization in test workers so completed
      // runtimes can be collected; this trades compilation CPU, not heap limits.
      execArgv: ['--experimental-vm-modules', '--no-compilation-cache'],
      exclude: [
        ...configDefaults.exclude,
        'docs/**',
        'src/test-tmp/**',
        'src/lint-rule-tmp/**',
        // These Python and node:test suites run separately in test_release_tooling.
        'scripts/tests/**',
      ],
      setupFiles: ['./src/test-setup.test-support.ts'],
    },
  };
});

/**
 * Copy the universal and locale-specific standalone packages to hosted output.
 */
const copyZipPlugin = (): Plugin => ({
  name: 'copy-zip-plugin',
  apply: 'build',
  async closeBundle() {
    const start = performance.now();
    const hostedDistDir = path.resolve(import.meta.dirname, 'dist/hosted');
    const copiedFileNames = copyStandalonePackagesToHosted({
      sourceDirectory: path.resolve(import.meta.dirname, 'dist'),
      hostedDirectory: hostedDistDir,
      locales: UI_LOCALES,
    });
    console.log('[ci-timing]', JSON.stringify({
      kind: 'copy-zips',
      files: copiedFileNames.length,
      atMs: Date.now(),
      ms: Math.round(performance.now() - start),
    }));
    if (copiedFileNames.length === 0) {
      console.warn('  ! Standalone zips not found. Run the standalone build first if you want to include the offline version.');
      return;
    }
    for (const fileName of copiedFileNames) {
      console.log(`  \u2713 Copied standalone zip to hosted output: ${path.join(hostedDistDir, fileName)}`);
    }
  },
});
