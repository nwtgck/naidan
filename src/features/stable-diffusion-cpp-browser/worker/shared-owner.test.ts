import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { requestFixture } from '@/features/stable-diffusion-cpp-browser/test-fixtures';
import type { WorkerResult } from '@/features/stable-diffusion-cpp-browser/types';
import { createSharedImageOwner } from './shared-owner';
import type { SharedImageWorker } from './types';

const mocks = vi.hoisted(() => ({
  create: vi.fn(),
  cancel: vi.fn(),
  generate: vi.fn(),
  inspect: vi.fn(),
  release: vi.fn(),
  encodeImagePixels: vi.fn(),
}));
vi.mock('./impl', () => ({
  createImageWorker: mocks.create,
}));
vi.mock('./image-output', () => ({ encodeImagePixels: mocks.encodeImagePixels }));
const result: WorkerResult = { cancelled: true, modelResident: true };

beforeEach(() => {
  vi.resetAllMocks();
  mocks.create.mockImplementation(() => ({
    cancel: mocks.cancel,
    generate: mocks.generate,
    inspectEngine: mocks.inspect,
    releaseIdle: mocks.release,
    isFailed: () => false,
  }));
  mocks.generate.mockResolvedValue(result);
  mocks.inspect.mockResolvedValue({ status: 'unavailable', reason: 'released' });
});

afterEach(() => vi.unstubAllGlobals());

function attach({ owner, connectionId, isOwnerAlive = async () => true }: {
  owner: ReturnType<typeof createSharedImageOwner>, connectionId: string, isOwnerAlive?: () => Promise<boolean>,
}) {
  const channel = new MessageChannel();
  const controller = new AbortController();
  const api = owner.createApi({
    connection: { endpoint: channel.port1, connectionId, signal: controller.signal, isOwnerAlive, revoke: () => controller.abort() },
  });
  return {
    api,
    detach: () => controller.abort(),
    [Symbol.dispose]() {
      controller.abort();
      channel.port1.close();
      channel.port2.close();
    },
  };
}

function managedRequest({ repository = 'org/first', lastModified = 1 }: { repository?: string, lastModified?: number } = {}): Parameters<SharedImageWorker['generate']>[0] {
  const fixture = requestFixture();
  return {
    request: {
      ...fixture,
      runId: 1,
      sessionId: '1',
      models: fixture.models.map(model => ({ ...model, file: new File([model.file], model.file.name, { lastModified }) })),
    },
    managedSources: {
      models: fixture.models.map(model => ({
        primary: { kind: 'opfs', path: `models/huggingface.co/${repository}/resolve/main/${model.file.name}` },
        companions: [],
      })),
      loras: [],
    },
  };
}

it('keeps native ownership until cancellation settles and reuses a markerless OPFS model across ports', async () => {
  const owner = createSharedImageOwner({ shutdown: vi.fn() });
  using first = attach({ owner, connectionId: 'first' });
  using second = attach({ owner, connectionId: 'second' });
  const request = managedRequest();
  const pending = Promise.withResolvers<WorkerResult>();
  mocks.generate.mockReturnValueOnce(pending.promise);
  const running = first.api.generate(request, vi.fn());
  await Promise.resolve();

  const control = { type: 'naidan-image-cancel-v1', runId: 1 } as const;
  second.api.cancel({ control });
  expect(mocks.cancel).not.toHaveBeenCalled();
  first.detach();
  expect(mocks.cancel).toHaveBeenCalledWith({ control });
  await expect(second.api.generate(request, vi.fn())).rejects.toThrow('Image engine is busy');
  pending.resolve(result);
  await expect(running).resolves.toEqual(result);

  await expect(second.api.generate(managedRequest(), vi.fn())).resolves.toEqual(result);
  expect(mocks.create).toHaveBeenCalledOnce();
  expect(mocks.release).not.toHaveBeenCalled();
});

it('reloads identical basenames from distinct repositories and same-path files with changed metadata', async () => {
  const owner = createSharedImageOwner({ shutdown: vi.fn() });
  using first = attach({ owner, connectionId: 'first' });
  using second = attach({ owner, connectionId: 'second' });
  const initial = managedRequest();
  const differentRepository = managedRequest({ repository: 'org/second' });
  const updated = managedRequest({ repository: 'org/second', lastModified: 2 });

  await first.api.generate(initial, vi.fn());
  await second.api.generate(differentRepository, vi.fn());
  await first.api.generate(updated, vi.fn());

  expect(mocks.create).toHaveBeenCalledTimes(3);
  expect(mocks.release).toHaveBeenCalledTimes(2);
  expect(mocks.generate.mock.calls[0]?.[0].models[0].file).toBe(initial.request.models[0]?.file);
  expect(mocks.generate.mock.calls[1]?.[0].models[0].file).toBe(differentRepository.request.models[0]?.file);
  expect(mocks.generate.mock.calls[2]?.[0].models[0].file).toBe(updated.request.models[0]?.file);
});

it('gives unmanaged Files separate resident generations despite matching client identifiers', async () => {
  const owner = createSharedImageOwner({ shutdown: vi.fn() });
  using first = attach({ owner, connectionId: 'first' });
  using second = attach({ owner, connectionId: 'second' });
  const request = { ...requestFixture(), runId: 1, sessionId: '1' };
  await first.api.generate({ request }, vi.fn());
  await second.api.generate({ request }, vi.fn());

  expect(mocks.create).toHaveBeenCalledTimes(2);
  expect(mocks.release).toHaveBeenCalledOnce();
  await expect(first.api.inspectEngine()).resolves.toEqual({ status: 'unavailable', reason: 'not-loaded' });
  expect(mocks.inspect).not.toHaveBeenCalled();
  await first.api.releaseResident();
  expect(mocks.release).toHaveBeenCalledOnce();
  await second.api.inspectEngine();
  expect(mocks.inspect).toHaveBeenCalledOnce();
});

it('releases explicitly once remaining attached ports are proven gone', async () => {
  const isOwnerAlive = vi.fn<() => Promise<boolean>>().mockResolvedValueOnce(true).mockResolvedValueOnce(false);
  const owner = createSharedImageOwner({ shutdown: vi.fn() });
  using first = attach({ owner, connectionId: 'first' });
  using second = attach({ owner, connectionId: 'second', isOwnerAlive });
  await first.api.generate(managedRequest(), vi.fn());
  await second.api.generate(managedRequest(), vi.fn());
  expect(isOwnerAlive).not.toHaveBeenCalled();
  await first.api.releaseResident();
  expect(mocks.release).not.toHaveBeenCalled();

  await first.api.generate(managedRequest(), vi.fn());
  await first.api.releaseResident();
  expect(isOwnerAlive).toHaveBeenCalledTimes(2);
  expect(mocks.release).toHaveBeenCalledOnce();
});

it('rejects a Shared realm whose canvas cannot encode the generated PNG', async () => {
  const requestAdapter = vi.fn();
  vi.stubGlobal('navigator', { gpu: { requestAdapter } });
  vi.stubGlobal('FileReaderSync', class {
    readAsArrayBuffer() {
      return new Uint8Array([42]).buffer;
    }
  });
  vi.stubGlobal('DecompressionStream', vi.fn());
  vi.stubGlobal('createImageBitmap', vi.fn());
  mocks.encodeImagePixels.mockRejectedValue(new Error('Missing 2D rendering'));
  const owner = createSharedImageOwner({ shutdown: vi.fn() });
  using client = attach({ owner, connectionId: 'first' });
  const profile = 'webgpu-wasm32-asyncify';

  await expect(client.api.probe({ file: new File([new Uint8Array([42])], 'probe'), profile })).resolves.toBe(false);
  expect(mocks.encodeImagePixels).toHaveBeenCalledOnce();
  expect(requestAdapter).not.toHaveBeenCalled();
  expect(mocks.generate).not.toHaveBeenCalled();
});
