// @vitest-environment node
import { expect, it, vi } from 'vitest';
import { createSharedSpeechRole } from './shared-role';
import type { SharedWorkerServerConnection } from '@/utils/shared-worker-connection';

const artifact = { profile: 'webgpu-wasm32-jspi', modulePath: 'fixture.js', wasmPath: 'fixture.wasm', helpersPath: 'helpers.js', schemaSha256: 'a'.repeat(64), wasmSha256: 'b'.repeat(64), wasmBytes: 8 } as const;
const baseUrl = 'https://example.test/';

function createConnection({ connectionId, alive = true }: { connectionId: string, alive?: boolean }) {
  const ports = new MessageChannel();
  const controller = new AbortController();
  const connection: SharedWorkerServerConnection = { connectionId, endpoint: ports.port1, signal: controller.signal, isOwnerAlive: async () => alive, revoke: () => controller.abort() };
  return {
    connection,
    [Symbol.dispose]() {
      controller.abort();
      ports.port1.close();
      ports.port2.close();
    },
  };
}

function storedFixture() {
  const file = new File(['model'], 'model.gguf', { lastModified: 1 });
  return { file, source: { location: { kind: 'opfs-user' as const, rootName: 'voice-models' }, relativePath: file.name } };
}

it('reuses an ordinary stored model at the same path and limits cancellation to the active connection', async () => {
  const role = createSharedSpeechRole({ artifact, baseUrl });
  using first = createConnection({ connectionId: 'first' });
  using second = createConnection({ connectionId: 'second' });
  const value = { ...storedFixture(), artifact, baseUrl };
  const close = vi.fn(async () => {}), load = vi.fn(async () => 'loaded'), reuse = vi.fn(() => 'reused'), cancel = vi.fn();
  const a = await role.activate({ connection: first.connection, value, close, load, reuse, cancel });
  const b = await role.activate({ connection: second.connection, value: { ...value, file: new File(['other'], value.file.name, { lastModified: value.file.lastModified }) }, close, load, reuse, cancel });
  expect(a.modelGeneration).toBe(b.modelGeneration);
  expect(load).toHaveBeenCalledOnce();
  expect(reuse).toHaveBeenCalledOnce();

  const running = role.reserve({ connection: first.connection, kind: 'inference', cancel });
  await expect(role.activate({ connection: second.connection, value, close, load, reuse, cancel })).rejects.toThrow('busy');
  role.disconnect({ connection: second.connection });
  expect(cancel).not.toHaveBeenCalled();
  expect(close).not.toHaveBeenCalled();
  expect(() => role.assertBinding({ connection: second.connection, modelGeneration: b.modelGeneration })).toThrow('expired');
  role.disconnect({ connection: first.connection });
  expect(cancel).toHaveBeenCalledOnce();
  running.finish();

  const resumed = await role.activate({ connection: second.connection, value, close, load, reuse, cancel });
  expect(resumed.modelGeneration).toBe(a.modelGeneration);
  expect(load).toHaveBeenCalledOnce();
});

it('does not share manual snapshots with identical metadata and expires old activations', async () => {
  const role = createSharedSpeechRole({ artifact, baseUrl });
  using first = createConnection({ connectionId: 'first' });
  using second = createConnection({ connectionId: 'second' });
  const close = vi.fn(async () => {}), load = vi.fn(async () => 'loaded'), reuse = vi.fn(() => 'reused'), cancel = vi.fn();
  const firstFile = new File(['aaaa'], 'same.gguf', { lastModified: 1 });
  const nextFile = new File(['bbbb'], 'same.gguf', { lastModified: 1 });
  const a = await role.activate({ connection: first.connection, value: { file: firstFile, artifact, baseUrl }, close, load, reuse, cancel });
  const b = await role.activate({ connection: second.connection, value: { file: nextFile, artifact, baseUrl }, close, load, reuse, cancel });
  expect(load).toHaveBeenCalledTimes(2);
  expect(reuse).not.toHaveBeenCalled();
  expect(close).toHaveBeenCalledOnce();
  expect(a.modelGeneration).not.toBe(b.modelGeneration);
  expect(() => role.assertBinding({ connection: first.connection, modelGeneration: a.modelGeneration })).toThrow('expired');
});

it('rejects runtime assets from outside the installed build before resolving a model', async () => {
  const role = createSharedSpeechRole({ artifact, baseUrl });
  using fixture = createConnection({ connectionId: 'first' });
  const value = { ...storedFixture(), artifact: { ...artifact, modulePath: 'other-runtime.js' }, baseUrl };
  const load = vi.fn(async () => 'loaded');
  await expect(role.activate({ connection: fixture.connection, value, load, close: async () => {}, reuse: () => 'reused', cancel() {} })).rejects.toThrow('does not match');
  expect(load).not.toHaveBeenCalled();
});

it('releases an idle model for its live owner when the other binding has a verified departed page', async () => {
  const role = createSharedSpeechRole({ artifact, baseUrl });
  using first = createConnection({ connectionId: 'first' });
  using departed = createConnection({ connectionId: 'departed', alive: false });
  const value = { ...storedFixture(), artifact, baseUrl };
  const close = vi.fn(async () => {}), load = vi.fn(async () => 'loaded'), reuse = vi.fn(() => 'reused'), cancel = vi.fn();
  const { modelGeneration } = await role.activate({ connection: first.connection, value, close, load, reuse, cancel });
  await role.activate({ connection: departed.connection, value, close, load, reuse, cancel });
  await role.release({ connection: first.connection, modelGeneration, close });
  expect(departed.connection.signal.aborted).toBe(true);
  expect(close).toHaveBeenCalledOnce();
  expect(cancel).not.toHaveBeenCalled();
});

it.each(['distinct path', 'changed size', 'changed lastModified'] as const)('replaces a managed resident after %s', async change => {
  const role = createSharedSpeechRole({ artifact, baseUrl });
  using first = createConnection({ connectionId: 'first' });
  using second = createConnection({ connectionId: 'second' });
  const value = { ...storedFixture(), artifact, baseUrl };
  const opts = { close: vi.fn(async () => {}), load: vi.fn(async () => 'loaded'), reuse: vi.fn(() => 'reused'), cancel: vi.fn() };
  const initial = await role.activate({ connection: first.connection, value, ...opts });
  const nextFile = new File([change === 'changed size' ? 'more bytes' : 'model'], value.file.name, { lastModified: change === 'changed lastModified' ? 2 : value.file.lastModified });
  const source = change === 'distinct path' ? { ...value.source, relativePath: 'other/model.gguf' } : value.source;
  const replacement = await role.activate({ connection: second.connection, value: { ...value, file: nextFile, source }, ...opts });
  expect(replacement.modelGeneration).not.toBe(initial.modelGeneration);
  expect(opts.load).toHaveBeenCalledTimes(2);
  expect(opts.load).toHaveBeenLastCalledWith({ request: { file: nextFile, artifact, baseUrl, investigation: undefined } });
  expect(opts.reuse).not.toHaveBeenCalled();
  expect(opts.close).toHaveBeenCalledOnce();
});
