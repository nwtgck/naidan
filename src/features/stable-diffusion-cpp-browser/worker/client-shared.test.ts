import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { getBrowserInferenceWorkerActualMode, getBrowserInferenceWorkerAvailability, setBrowserInferenceWorkerPreferences } from '@/logic/browser-inference-worker-config';
import { SharedWorkerConnectionError } from '@/utils/shared-worker-connection';
import { requestFixture } from '@/features/stable-diffusion-cpp-browser/test-fixtures';
import type { WorkerResult } from '@/features/stable-diffusion-cpp-browser/types';
import { createImageClient } from './client-hosted';
import type { SharedImageWorker } from './types';

const mocks = vi.hoisted(() => ({
  open: vi.fn(),
  shared: vi.fn(),
  dedicated: vi.fn(),
  dedicatedGenerate: vi.fn(),
  terminate: vi.fn(),
  close: vi.fn(),
  releaseResident: vi.fn(),
  probe: vi.fn(),
  generate: vi.fn(),
}));
vi.mock('@/utils/shared-worker-connection', async importOriginal => ({
  ...await importOriginal<typeof import('@/utils/shared-worker-connection')>(),
  openSharedWorkerConnection: mocks.open,
}));
vi.mock('@/utils/worker-transport', async importOriginal => ({
  ...await importOriginal<typeof import('@/utils/worker-transport')>(),
  wrapWorkerRemote: () => ({ generate: mocks.dedicatedGenerate }),
  releaseWorkerRemote: () => {},
}));

const finished: WorkerResult = { cancelled: true, modelResident: true };

beforeEach(() => {
  vi.resetAllMocks();
  vi.stubGlobal('Worker', class extends EventTarget {
    constructor() {
      super();
      mocks.dedicated();
    }

    terminate() {
      mocks.terminate();
    }
  });
  vi.stubGlobal('SharedWorker', class {
    constructor() {
      mocks.shared();
    }
  });
  setBrowserInferenceWorkerPreferences({ modes: { stableDiffusionCppBrowser: 'shared' }, modelPlacement: undefined });
  mocks.probe.mockResolvedValue(true);
  mocks.generate.mockResolvedValue(finished);
  mocks.dedicatedGenerate.mockResolvedValue(finished);
  mocks.open.mockImplementation(async () => {
    const controller = new AbortController();
    return {
      signal: controller.signal,
      endpoint: new EventTarget(),
      close() {
        mocks.close();
        controller.abort(new SharedWorkerConnectionError({ reason: 'closed' }));
      },
      async call<T>({ operation }: { operation: ({ remote }: { remote: Pick<SharedImageWorker, 'probe' | 'generate' | 'releaseResident'> }) => Promise<T> }) {
        return operation({ remote: { probe: mocks.probe, generate: mocks.generate, releaseResident: mocks.releaseResident } });
      },
    };
  });
});

afterEach(() => {
  setBrowserInferenceWorkerPreferences({ modes: undefined, modelPlacement: undefined });
  vi.unstubAllGlobals();
});

it('uses a live Shared port until its generation completes, then applies the Dedicated preference', async () => {
  const pending = Promise.withResolvers<WorkerResult>();
  mocks.generate.mockReturnValueOnce(pending.promise);
  const client = createImageClient();
  using state = {
    [Symbol.dispose]() {
      client.dispose();
    },
  };
  void state;
  const request = requestFixture();
  const args = { request, signal: new AbortController().signal, onProgress() {} };
  const running = client.generate(args);
  await vi.waitFor(() => expect(mocks.generate).toHaveBeenCalledOnce());
  expect(mocks.probe).toHaveBeenCalledOnce();
  expect(getBrowserInferenceWorkerActualMode({ engine: 'stableDiffusionCppBrowser' })?.mode).toBe('shared');
  setBrowserInferenceWorkerPreferences({ modes: undefined, modelPlacement: undefined });
  expect(mocks.close).not.toHaveBeenCalled();
  expect(mocks.dedicated).not.toHaveBeenCalled();
  expect(getBrowserInferenceWorkerActualMode({ engine: 'stableDiffusionCppBrowser' })?.mode).toBe('shared');

  pending.resolve(finished);
  await running;
  expect(mocks.close).toHaveBeenCalledOnce();
  await client.generate(args);
  expect(mocks.dedicatedGenerate).toHaveBeenCalledOnce();
  expect(getBrowserInferenceWorkerActualMode({ engine: 'stableDiffusionCppBrowser' })?.mode).toBe('dedicated');
});

it('does not clear a replacement connection when a released port finally acknowledges', async () => {
  const releaseAcknowledgement = Promise.withResolvers<void>();
  mocks.releaseResident.mockReturnValueOnce(releaseAcknowledgement.promise);
  const onReleased = vi.fn();
  const client = createImageClient({ onReleased });
  using state = {
    [Symbol.dispose]() {
      client.dispose();
    },
  };
  void state;
  const args = { request: requestFixture(), signal: new AbortController().signal, onProgress() {} };
  await client.generate(args);
  client.release();
  expect(onReleased).toHaveBeenCalledOnce();
  expect(getBrowserInferenceWorkerActualMode({ engine: 'stableDiffusionCppBrowser' })).toBeUndefined();
  await client.generate(args);
  releaseAcknowledgement.resolve();
  await vi.waitFor(() => expect(mocks.close).toHaveBeenCalledOnce());
  expect(onReleased).toHaveBeenCalledOnce();
  expect(getBrowserInferenceWorkerActualMode({ engine: 'stableDiffusionCppBrowser' })?.mode).toBe('shared');
});

it('keeps an ambiguous Shared startup timeout from launching a duplicate Dedicated inference', async () => {
  mocks.open.mockRejectedValueOnce(new SharedWorkerConnectionError({ reason: 'startup-timeout' }));
  const client = createImageClient();
  using state = {
    [Symbol.dispose]() {
      client.dispose();
    },
  };
  void state;
  await expect(client.generate({ request: requestFixture(), signal: new AbortController().signal, onProgress() {} })).rejects.toMatchObject({ reason: 'startup-timeout' });
  expect(mocks.dedicated).not.toHaveBeenCalled();
  expect(mocks.generate).not.toHaveBeenCalled();
});

it('records Dedicated and its fallback reason when Shared cannot run the requested profile', async () => {
  mocks.probe.mockResolvedValueOnce(false);
  const client = createImageClient();
  using state = {
    [Symbol.dispose]() {
      client.dispose();
    },
  };
  void state;
  const onDiagnostic = vi.fn();
  await client.generate({ request: { ...requestFixture(), debug: 'on' }, signal: new AbortController().signal, onProgress() {}, onDiagnostic });
  expect(mocks.generate).not.toHaveBeenCalled();
  expect(mocks.dedicatedGenerate).toHaveBeenCalledOnce();
  expect(onDiagnostic).toHaveBeenCalledWith(expect.objectContaining({
    diagnostic: expect.objectContaining({ fields: expect.objectContaining({ metric: 'worker-selection', workerType: 'dedicated', fallbackReason: 'startup-failed' }) }),
  }));
});

it('returns to Shared after a transient startup failure and keeps a warm Dedicated fallback during retries', async () => {
  mocks.open.mockRejectedValueOnce(new SharedWorkerConnectionError({ reason: 'startup-error' }));
  mocks.probe.mockResolvedValueOnce(false);
  const client = createImageClient();
  using state = {
    [Symbol.dispose]() {
      client.dispose();
    },
  };
  void state;
  const engine = 'stableDiffusionCppBrowser';
  const args = { request: requestFixture(), signal: new AbortController().signal, onProgress() {} };
  await client.generate(args);
  expect(getBrowserInferenceWorkerAvailability({ engine })).toEqual({ status: 'unavailable', reason: 'startup-failed' });
  expect(getBrowserInferenceWorkerActualMode({ engine })).toEqual({ mode: 'dedicated', reason: 'startup-failed' });

  await client.generate(args);
  expect(mocks.dedicatedGenerate).toHaveBeenCalledTimes(2);
  expect(mocks.dedicated).toHaveBeenCalledOnce();
  expect(mocks.terminate).not.toHaveBeenCalled();

  await client.generate(args);
  expect(mocks.open).toHaveBeenCalledTimes(3);
  expect(mocks.terminate).toHaveBeenCalledOnce();
  expect(mocks.generate).toHaveBeenCalledOnce();
  expect(getBrowserInferenceWorkerAvailability({ engine })).toEqual({ status: 'available' });
  expect(getBrowserInferenceWorkerActualMode({ engine })?.mode).toBe('shared');
});

it('gives a different captured File its own session despite the same library metadata key', async () => {
  const client = createImageClient();
  using state = {
    [Symbol.dispose]() {
      client.dispose();
    },
  };
  void state;
  const request = requestFixture(), signal = new AbortController().signal;
  const initial = request.models[0]!;
  const originalFile = new File(['first model'], 'saved.gguf', { lastModified: 42 });
  const changedFile = new File(['other model'], 'saved.gguf', { lastModified: 42 });
  const modelFilesReuseKey = 'unchanged library hint';
  await client.generate({ request: { ...request, models: [{ ...initial, modelFilesReuseKey, file: originalFile }] }, signal, onProgress() {} });
  await client.generate({ request: { ...request, models: [{ ...initial, modelFilesReuseKey, file: changedFile }] }, signal, onProgress() {} });
  expect(mocks.generate.mock.calls.map(([sent]) => sent.request.sessionId)).toEqual(['1', '2']);
});
