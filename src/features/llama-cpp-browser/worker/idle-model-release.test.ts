import { expect, it, vi } from 'vitest';
import { createIdleModelRelease } from './idle-model-release';
import { resolvedModelFixture } from './test-utils/resolved-model.test-support';
import { runtimeControlNow } from './types';

it.each(['expired', 'disconnected', 'generation completed'] as const)('consumes no stale request after %s', async reason => {
  const idle = createIdleModelRelease();
  const holdNative = Promise.withResolvers<void>();
  const requester = new AbortController();
  const release = vi.fn(async () => 'released' as const);
  vi.useFakeTimers();
  using _cleanup = {
    [Symbol.dispose]: () => {
      vi.useRealTimers();
      holdNative.resolve();
      requester.abort();
    },
  };
  const run = idle.run({
    model: resolvedModelFixture({ modelId: 'user/current.gguf' }),
    signal: undefined,
    release,
    recover: async () => {},
    async generate({ boundary }) {
      await holdNative.promise;
      if (reason !== 'generation completed') {
        expect(boundary({ beforeRelease: undefined })).toBeUndefined();
      }
    },
  });
  const request = idle.enqueue({ modelId: 'user/idle.gguf', sourceScopeId: 'observing-page', expiresAt: runtimeControlNow() + 10, signal: requester.signal });
  expect(request).toBeDefined();
  switch (reason) {
  case 'expired': await vi.advanceTimersByTimeAsync(10);
    break;
  case 'disconnected': requester.abort();
    break;
  case 'generation completed': holdNative.resolve();
    break;
  }
  await expect(request).resolves.toBe(reason === 'generation completed' ? 'after-generation' : 'busy');
  holdNative.resolve();
  await run;
  expect(release).not.toHaveBeenCalled();
});

it('lets the active generation clean up its native references before recovering from a release failure', async () => {
  const idle = createIdleModelRelease();
  const enterBoundary = Promise.withResolvers<void>();
  const error = new Error('model teardown failed');
  const generationCleanup = vi.fn();
  const recover = vi.fn(async () => {
    expect(generationCleanup).toHaveBeenCalledOnce();
  });
  const run = idle.run({
    model: resolvedModelFixture({ modelId: 'user/current.gguf' }),
    signal: undefined,
    async release() {
      throw error;
    },
    recover,
    async generate({ boundary }) {
      try {
        await enterBoundary.promise;
        await boundary({ beforeRelease: undefined });
      } finally {
        generationCleanup();
      }
    },
  });
  const request = idle.enqueue({ modelId: 'user/idle.gguf', sourceScopeId: 'observing-page', expiresAt: runtimeControlNow() + 8_000, signal: new AbortController().signal });
  const releaseFailed = expect(request).rejects.toBe(error);
  const generationFailed = expect(run).rejects.toMatchObject({ message: expect.stringContaining('runtime-error'), cause: error });
  enterBoundary.resolve();
  await releaseFailed;
  await generationFailed;
  expect(recover).toHaveBeenCalledOnce();
});

it.each(['settled', 'failed', 'disconnected'] as const)('gates actual native release on decode settlement: %s', async mode => {
  const idle = createIdleModelRelease();
  const enterBoundary = Promise.withResolvers<void>();
  const started = Promise.withResolvers<void>();
  const settlement = Promise.withResolvers<void>();
  const failure = new Error('decode settlement failed');
  const requester = new AbortController();
  using _cleanup = {
    [Symbol.dispose]: () => {
      enterBoundary.resolve();
      settlement.resolve();
      requester.abort();
    },
  };
  const beforeRelease = vi.fn(async () => {
    started.resolve();
    await settlement.promise;
    if (mode === 'failed') {
      throw failure;
    }
  });
  const release = vi.fn(async () => 'released' as const);
  const recover = vi.fn(async () => {});
  const run = idle.run({
    model: resolvedModelFixture({ modelId: 'user/current.gguf' }),
    signal: undefined,
    release,
    recover,
    async generate({ boundary }) {
      expect(boundary({ beforeRelease })).toBeUndefined();
      expect(beforeRelease).not.toHaveBeenCalled();
      await enterBoundary.promise;
      await boundary({ beforeRelease });
    },
  });
  const finished = mode === 'failed' ? expect(run).rejects.toBe(failure) : expect(run).resolves.toBeUndefined();
  const request = idle.enqueue({ modelId: 'user/idle.gguf', sourceScopeId: 'observing-page', expiresAt: runtimeControlNow() + 8_000, signal: requester.signal });
  enterBoundary.resolve();
  await started.promise;
  expect(release).not.toHaveBeenCalled();
  if (mode === 'disconnected') {
    requester.abort();
  }
  settlement.resolve();
  await expect(request).resolves.toBe(mode === 'settled' ? 'released' : mode === 'disconnected' ? 'busy' : 'after-generation');
  await finished;
  expect(release).toHaveBeenCalledTimes(Number(mode === 'settled'));
  expect(recover).not.toHaveBeenCalled();
});
