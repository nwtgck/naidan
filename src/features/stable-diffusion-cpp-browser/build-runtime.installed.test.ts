// @vitest-environment node
import { createHash } from 'node:crypto';
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { pathToFileURL } from 'node:url';
import { gunzipSync } from 'node:zlib';
import { expect, it } from 'vitest';
import { z } from 'zod';
import { readImageArtifacts } from './build-runtime';
import { readLlamaArtifactPackage } from '@/features/llama-cpp-browser/build-artifact-package';
import { readSpeechArtifacts } from '@/features/speech-cpp-browser/build-runtime';
import { readNativeLicenseDependencies } from '../../../build/native-licenses/load';

// Each runtime alias selects its independently pinned artifact. This is package integration,
// not trained-model/GPU inference; fixtures remain in build-runtime.test.ts.
it('connects each runtime consumer to its own installed bicore dependency', async () => {
  const rootDir = process.cwd();
  const pkg = z.object({ dependencies: z.record(z.string(), z.string()) }).parse(JSON.parse(readFileSync(path.join(rootDir, 'package.json'), 'utf8')));
  const lock = z.object({
    packages: z.record(z.string(), z.object({
      name: z.string().optional(),
      dependencies: z.record(z.string(), z.string()).optional(),
      resolved: z.string().optional(),
      integrity: z.string().optional(),
    })),
  }).parse(JSON.parse(readFileSync(path.join(rootDir, 'package-lock.json'), 'utf8')));
  const rootManifestSchema = z.object({ formatVersion: z.union([z.literal(5), z.literal(6)]), sourceCommit: z.string().regex(/^[0-9a-f]{40}$/) });
  const readPinnedManifest = ({ name }: { name: string }) => {
    const specifier = pkg.dependencies[name];
    const release = /^https:\/\/github\.com\/nwtgck\/browser-inference-core\/releases\/download\/s-([0-9a-f]{12})-a-[0-9a-f]{12}\/browser-inference-core\.tgz$/;
    expect(specifier).toMatch(release);
    expect(lock.packages['']?.dependencies?.[name]).toBe(specifier);
    const entry = lock.packages['node_modules/' + name];
    expect(entry?.resolved).toBe(specifier);
    expect(entry?.integrity).toMatch(/^sha512-[A-Za-z0-9+/]{86}==$/);
    // The producer's package name is independent of the consumer dependency key.
    const installed = z.object({ name: z.literal('browser-inference-core') })
      .parse(JSON.parse(readFileSync(path.join(rootDir, 'node_modules', name, 'package.json'), 'utf8')));
    expect(entry?.name).toBe(installed.name);
    const root = rootManifestSchema.parse(JSON.parse(readFileSync(path.join(rootDir, 'node_modules', name, 'manifest.json'), 'utf8')));
    expect(root.sourceCommit.slice(0, 12)).toBe(specifier?.match(release)?.[1]);
    return root;
  };
  expect(pkg.dependencies['browser-inference-core']).toBeUndefined();
  const llama = readLlamaArtifactPackage({ rootDir });
  const llamaRoot = readPinnedManifest({ name: 'llama-cpp-browser-core' });
  expect(llama.sourceCommit).toBe(llamaRoot.sourceCommit);

  const name = 'stable-diffusion-cpp-browser-core';
  const manifest = z.object({ capabilities: z.object({ safetensorsFileOffsetBits: z.literal(64), ggufShards: z.literal(true) }) })
    .parse(JSON.parse(readFileSync(path.join(rootDir, 'node_modules', name, 'runtimes/stable-diffusion-cpp-browser-core/manifest.json'), 'utf8')));
  expect(manifest.capabilities.ggufShards).toBe(true);
  const result = readImageArtifacts({ rootDir, mode: 'hosted', artifactDir: undefined });
  expect(result.configuration.kind).toBe('available');
  if (result.configuration.kind !== 'available') {
    throw new Error('Install the pinned bicore image dependency with npm ci');
  }
  const imageRoot = readPinnedManifest({ name });
  expect(result.configuration.sourceCommit).toBe(imageRoot.sourceCommit);
  expect(result.configuration.artifacts.map(artifact => artifact.profile)).toEqual(['webgpu-wasm32-asyncify', 'webgpu-wasm32-jspi', 'webgpu-wasm64-jspi']);
  const prefix = 'stable-diffusion-cpp-runtime/' + result.configuration.sourceCommit + '/';
  for (const artifact of result.configuration.artifacts) {
    const readWasm = result.files.get(artifact.wasmPath);
    if (readWasm === undefined) {
      throw new Error('Missing emitted image Wasm');
    }
    const decoded = gunzipSync(await readWasm());
    expect(decoded.length).toBe(artifact.wasmBytes);
    expect(createHash('sha256').update(decoded).digest('hex')).toBe(artifact.wasmSha256);
    expect(result.files.has(artifact.modulePath)).toBe(true);
    expect(result.files.has(artifact.helpersPath)).toBe(true);
    expect(artifact.helpersPath).toBe(prefix + 'host/index.mjs');
  }
  expect([...result.files.keys()].every(name => name.startsWith(prefix))).toBe(true);
  const modules = mkdtempSync(path.join(os.tmpdir(), 'naidan-installed-image-host-'));
  using _modules = {
    [Symbol.dispose]() {
      rmSync(modules, { recursive: true, force: true });
    },
  };
  for (const [name, read] of result.files) {
    if (!name.startsWith(prefix + 'host/') && !name.startsWith(prefix + 'api/')) {
      continue;
    }
    expect(name.endsWith('.mjs')).toBe(true);
    const file = path.join(modules, name.slice(prefix.length));
    mkdirSync(path.dirname(file), { recursive: true });
    writeFileSync(file, await read());
  }
  const host: unknown = await import(/* @vite-ignore */ pathToFileURL(path.join(modules, 'host/index.mjs')).href);
  expect(host).toMatchObject({ attachCore: expect.any(Function), mountReadOnlyFile: expect.any(Function) });
  expect(result.nativeLicenseSource?.files.has('LICENSE')).toBe(true);
  expect(result.nativeLicenseSource?.files.has('licenses/ggml/LICENSE')).toBe(true);
  if (result.nativeLicenseSource === undefined) {
    throw new Error('Expected the installed image license source');
  }
  const speech = readSpeechArtifacts({ rootDir, mode: 'hosted' });
  if (speech.configuration.kind !== 'available' || speech.nativeLicenseSource === undefined) {
    throw new Error('Install the pinned bicore speech dependency with npm ci');
  }
  const speechRoot = readPinnedManifest({ name: 'speech-cpp-browser-core' });
  expect(speech.configuration.sourceCommit).toBe(speechRoot.sourceCommit);
  const speechPrefix = 'speech-cpp-runtime/' + speech.configuration.sourceCommit + '/';
  const speechArtifact = speech.configuration.artifact;
  expect(speechArtifact.profile).toBe('webgpu-wasm32-jspi');
  const readSpeechWasm = speech.files.get(speechArtifact.wasmPath);
  if (readSpeechWasm === undefined) {
    throw new Error('Missing emitted speech Wasm');
  }
  const decodedSpeech = gunzipSync(await readSpeechWasm());
  expect(decodedSpeech.length).toBe(speechArtifact.wasmBytes);
  expect(createHash('sha256').update(decodedSpeech).digest('hex')).toBe(speechArtifact.wasmSha256);
  expect(speech.files.has(speechArtifact.modulePath)).toBe(true);
  expect(speech.files.has(speechArtifact.helpersPath)).toBe(true);
  expect([...speech.files.keys()].every(relative => relative.startsWith(speechPrefix))).toBe(true);
  expect([...speech.files.keys()].some(relative => relative.endsWith('/LICENSE') || relative.endsWith('.wasm'))).toBe(false);
  const nativeNotices = [];
  for (const source of [{
    runtime: 'llama-cpp' as const,
    kind: 'installed' as const,
    rootDir,
    manifestPaths: llama.manifestPaths,
    files: new Set(llama.files.keys()),
    readArtifact: llama.readArtifact,
  }, result.nativeLicenseSource, speech.nativeLicenseSource]) {
    const notices = await readNativeLicenseDependencies({ source, watchFile() {} });
    expect(notices.length).toBeGreaterThan(0);
    expect(notices.every(notice => notice.id?.startsWith(`native:${source.runtime}:`))).toBe(true);
    nativeNotices.push(...notices);
  }
  expect(new Set(nativeNotices.map(notice => notice.id)).size).toBe(nativeNotices.length);
  expect(result.files.has(prefix + 'LICENSE')).toBe(false);
  expect(readImageArtifacts({ rootDir, mode: 'standalone', artifactDir: '/do-not-open-this-directory' }).files.size).toBe(0);
}, 60_000);
