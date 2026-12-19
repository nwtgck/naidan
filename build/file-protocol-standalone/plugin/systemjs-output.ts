import { transformAsync } from '@babel/core';
import { Buffer } from 'node:buffer';
import type { OutputAsset, OutputChunk } from 'rolldown';
import type { Plugin } from 'vite';
import type { ChunkDiagnostic, StandaloneBuildDiagnostics } from './diagnostics.ts';
import { rewriteStandaloneHtml } from './html-rewrite.ts';
import {
  createSystemJsFileScriptLoaderPatchSource,
  createSystemJsPhysicalLoadRecoverySource,
} from '../file-protocol-startup-support.ts';
import { babelTransformDynamicImportPlugin, babelTransformModulesSystemjsPlugin } from '../babel-runtime.ts';

type ChunkTiming = {
  fileName: string;
  beforeBytes: number;
  afterBytes: number;
  modules: number;
  embeddedBinary: boolean;
  ms: number;
};

async function transformOutputChunkToSystemJsInPlace({
  output,
  diagnostics,
}: Readonly<{
  output: OutputChunk;
  diagnostics: StandaloneBuildDiagnostics;
}>): Promise<ChunkTiming> {
  const start = performance.now();
  const chunkRecord: ChunkDiagnostic = {
    fileName: output.fileName,
    name: output.name,
    isEntry: output.isEntry,
    facadeModuleId: output.facadeModuleId,
    imports: [...output.imports],
    dynamicImports: [...output.dynamicImports],
    moduleIds: Object.keys(output.modules),
    beforeBytes: Buffer.byteLength(output.code),
  };
  const transformed = await transformAsync(output.code, {
    filename: output.fileName,
    babelrc: false,
    configFile: false,
    ast: false,
    code: true,
    compact: true,
    minified: true,
    comments: false,
    sourceType: 'module',
    sourceMaps: false,
    plugins: [babelTransformDynamicImportPlugin, babelTransformModulesSystemjsPlugin],
  });
  if (!transformed?.code) {
    throw new Error(`No SystemJS transform output for ${output.fileName}`);
  }
  if (!transformed.code.includes('System.register(')) {
    throw new Error(`SystemJS transform did not emit System.register for ${output.fileName}`);
  }
  output.code = `${transformed.code}\n`;
  output.map = null;
  chunkRecord.afterBytes = Buffer.byteLength(output.code);
  diagnostics.chunks.push(chunkRecord);
  return {
    fileName: chunkRecord.fileName,
    beforeBytes: chunkRecord.beforeBytes,
    afterBytes: chunkRecord.afterBytes,
    modules: chunkRecord.moduleIds.length,
    embeddedBinary: chunkRecord.moduleIds.some(id => id.startsWith('\0virtual:file-protocol-standalone/binary/')),
    ms: performance.now() - start,
  };
}

export function createSystemJsOutputPlugin({
  diagnostics,
  systemRuntimeFileName,
  systemJsFileScriptLoaderPatchFileName,
  systemJsRetryHookFileName,
  startupSlowNoticeDelayMs,
  effectFreeEmptyCssFileNames,
}: Readonly<{
  diagnostics: StandaloneBuildDiagnostics;
  systemRuntimeFileName: string;
  systemJsFileScriptLoaderPatchFileName: string;
  systemJsRetryHookFileName: string;
  startupSlowNoticeDelayMs: number;
  effectFreeEmptyCssFileNames: Set<string>;
}>): Plugin {
  let systemJsFileScriptLoaderPatchReferenceId: string | undefined;
  let systemJsRetryHookReferenceId: string | undefined;
  return {
    name: 'naidan-file-protocol-standalone-systemjs-output',
    enforce: 'post',
    buildStart() {
      systemJsFileScriptLoaderPatchReferenceId = this.emitFile({
        type: 'asset',
        fileName: systemJsFileScriptLoaderPatchFileName,
        source: createSystemJsFileScriptLoaderPatchSource(),
      });
      systemJsRetryHookReferenceId = this.emitFile({
        type: 'asset',
        fileName: systemJsRetryHookFileName,
        source: createSystemJsPhysicalLoadRecoverySource(),
      });
      diagnostics.classicScriptAssets.push({
        kind: 'systemjs-file-script-loader-patch',
        outputFileName: systemJsFileScriptLoaderPatchFileName,
      });
      diagnostics.classicScriptAssets.push({
        kind: 'systemjs-physical-load-retry-hook',
        outputFileName: systemJsRetryHookFileName,
      });
    },
    generateBundle: {
      order: 'post',
      async handler(_options, bundle) {
        if (systemJsFileScriptLoaderPatchReferenceId === undefined || systemJsRetryHookReferenceId === undefined) {
          throw new Error('SystemJS support assets were not emitted before generateBundle');
        }
        const emittedPatch = this.getFileName(systemJsFileScriptLoaderPatchReferenceId);
        const emittedRetry = this.getFileName(systemJsRetryHookReferenceId);
        if (emittedPatch !== systemJsFileScriptLoaderPatchFileName) {
          throw new Error(`Unexpected SystemJS file loader patch file name: ${emittedPatch}`);
        }
        if (emittedRetry !== systemJsRetryHookFileName) {
          throw new Error(`Unexpected SystemJS retry hook file name: ${emittedRetry}`);
        }

        const outputs = Object.values(bundle);
        const chunkOutputs = outputs.filter(
          (output): output is OutputChunk => output.type === 'chunk',
        );
        const outputByFileName = new Map(outputs.map(output => [output.fileName, output]));
        const chunkByFileName = new Map(chunkOutputs.map(output => [output.fileName, output]));
        const transformStart = performance.now();
        const timings: ChunkTiming[] = [];
        for (const output of chunkOutputs) {
          timings.push(await transformOutputChunkToSystemJsInPlace({ output, diagnostics }));
        }
        const ms = Math.round(performance.now() - transformStart);
        const bands = {
          under10ms: { chunks: 0, ms: 0, beforeBytes: 0, afterBytes: 0 },
          from10toUnder100ms: { chunks: 0, ms: 0, beforeBytes: 0, afterBytes: 0 },
          atLeast100ms: { chunks: 0, ms: 0, beforeBytes: 0, afterBytes: 0 },
        };
        for (const timing of timings) {
          const band = timing.ms < 10 ? bands.under10ms : timing.ms < 100 ? bands.from10toUnder100ms : bands.atLeast100ms;
          band.chunks++;
          band.ms += timing.ms;
          band.beforeBytes += timing.beforeBytes;
          band.afterBytes += timing.afterBytes;
        }
        for (const band of Object.values(bands)) {
          band.ms = Math.round(band.ms);
        }
        // Keep timings out of the reproducible build diagnostics. Only include
        // generated file names and numeric summaries, never code or module IDs.
        timings.sort((left, right) => left.ms - right.ms);
        const slowest = timings.slice(-5).reverse().map(item => ({ ...item, ms: Math.round(item.ms) }));
        const p50Ms = Math.round(timings[Math.ceil(timings.length * 0.50) - 1]?.ms ?? 0);
        const p95Ms = Math.round(timings[Math.ceil(timings.length * 0.95) - 1]?.ms ?? 0);
        timings.sort((left, right) => right.afterBytes - left.afterBytes);
        console.log('[ci-timing]', JSON.stringify({
          kind: 'systemjs',
          chunks: chunkOutputs.length,
          longestMs: slowest[0]?.ms ?? 0,
          ms,
          p50Ms,
          p95Ms,
          bands,
          slowest,
          largest: timings.slice(0, 5).map(item => ({ ...item, ms: Math.round(item.ms) })),
        }));

        const htmlOutputs = Object.values(bundle).filter(
          (output): output is OutputAsset => output.type === 'asset' && output.fileName.endsWith('.html'),
        );
        if (htmlOutputs.length !== 1) {
          throw new Error(`Naidan standalone output requires exactly one HTML entry; found ${htmlOutputs.length}`);
        }
        for (const output of htmlOutputs) {
          rewriteStandaloneHtml({
            output,
            outputByFileName,
            chunkByFileName,
            systemRuntimeFileName,
            systemJsFileScriptLoaderPatchFileName,
            systemJsRetryHookFileName,
            startupSlowNoticeDelayMs,
            effectFreeEmptyCssFileNames,
            diagnostics,
          });
        }

        diagnostics.chunks.sort((left, right) => left.fileName.localeCompare(right.fileName));
        diagnostics.classicScriptAssets.sort((left, right) => left.outputFileName.localeCompare(right.outputFileName));
        diagnostics.virtualModules.sort((left, right) => left.workerName.localeCompare(right.workerName));
        diagnostics.rawWorkerSourceCandidates.sort((left, right) => left.moduleId.localeCompare(right.moduleId) || left.start - right.start);
        diagnostics.rawWorkerConstructors.sort((left, right) => left.outputFileName.localeCompare(right.outputFileName) || left.start - right.start);
        diagnostics.viteWorkerQueryImports.sort((left, right) => left.moduleId.localeCompare(right.moduleId) || left.start - right.start);
        diagnostics.html.sort((left, right) => left.fileName.localeCompare(right.fileName));
      },
    },
  };
}
