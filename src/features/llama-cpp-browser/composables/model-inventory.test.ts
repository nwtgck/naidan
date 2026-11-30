import { beforeEach, expect, it, vi } from 'vitest';
import { scanModelInventory, type ModelInventoryScan } from '@/features/llama-cpp-browser/model-files';
import { invalidateLocalModelInventoryStorage, listModelInventory, localModelInventoryIds, readModelInventory } from './model-inventory';

const events = vi.hoisted(() => ({ listener: undefined as (() => void) | undefined }));
vi.mock('@/features/llama-cpp-browser/model-files', () => ({
  captureModelFileStorage: () => () => true,
  scanModelInventory: vi.fn(),
  llamaCppBrowserModelFiles: {
    subscribeModelList: ({ listener }: { listener(): void }) => {
      events.listener = listener;
    },
  },
}));

beforeEach(() => {
  vi.resetAllMocks();
  invalidateLocalModelInventoryStorage();
});

it('shares an inventory scan while allowing either visible consumer to leave independently', async () => {
  const read = Promise.withResolvers<ModelInventoryScan>();
  vi.mocked(scanModelInventory).mockReturnValue(read.promise);
  const settings = new AbortController();
  const drawer = new AbortController();
  const first = listModelInventory({ signal: settings.signal });
  const second = listModelInventory({ signal: drawer.signal });
  const cancelled = expect(second).rejects.toMatchObject({ name: 'AbortError' });
  await vi.waitFor(() => expect(scanModelInventory).toHaveBeenCalledOnce());
  drawer.abort();
  await cancelled;
  const sharedSignal = vi.mocked(scanModelInventory).mock.calls[0]![0].signal;
  expect(sharedSignal?.aborted).toBe(false);
  const models = [{ modelId: 'user/model', size: 16, importedAt: 1 }];
  read.resolve({ models, issues: [] });
  await expect(first).resolves.toEqual(models);
});

it('queues a replacement until the last cancelled filesystem read settles', async () => {
  const stale = Promise.withResolvers<ModelInventoryScan>();
  vi.mocked(scanModelInventory).mockReturnValueOnce(stale.promise).mockResolvedValueOnce({ models: [], issues: [] });
  const controller = new AbortController();
  const first = listModelInventory({ signal: controller.signal });
  const rejected = expect(first).rejects.toMatchObject({ name: 'AbortError' });
  await vi.waitFor(() => expect(scanModelInventory).toHaveBeenCalledOnce());
  const sharedSignal = vi.mocked(scanModelInventory).mock.calls[0]![0].signal;
  controller.abort();
  await rejected;
  expect(sharedSignal?.aborted).toBe(true);
  const replacement = listModelInventory({ signal: new AbortController().signal });
  await Promise.resolve();
  expect(scanModelInventory).toHaveBeenCalledOnce();
  stale.resolve({ models: [], issues: [] });
  await expect(replacement).resolves.toEqual([]);
  expect(scanModelInventory).toHaveBeenCalledTimes(2);
});

it('discards a scan invalidated while it was reading and reuses the next successful result', async () => {
  const stale = Promise.withResolvers<ModelInventoryScan>();
  const models = [{ modelId: 'user/current', size: 16, importedAt: 1 }];
  const issues = [{ directoryId: 'denied', directoryName: 'Denied', message: 'Unavailable' }];
  vi.mocked(scanModelInventory).mockReturnValueOnce(stale.promise).mockResolvedValueOnce({ models, issues });
  const result = readModelInventory({ signal: undefined, mode: 'ensure' });
  await vi.waitFor(() => expect(scanModelInventory).toHaveBeenCalledOnce());
  events.listener?.();
  events.listener?.();
  stale.resolve({ models: [{ modelId: 'user/removed', size: 12, importedAt: 1 }], issues: [] });
  await expect(result).resolves.toEqual({ models, issues });
  await expect(readModelInventory({ signal: undefined, mode: 'ensure' })).resolves.toEqual({ models, issues });
  expect(localModelInventoryIds.value).toEqual(['user/current']);
  expect(scanModelInventory).toHaveBeenCalledTimes(2);
});

it('retains the previous inventory on failure and discards it on a storage change', async () => {
  const models = [{ modelId: 'user/current', size: 16, importedAt: 1 }];
  vi.mocked(scanModelInventory).mockResolvedValueOnce({ models, issues: [] }).mockRejectedValueOnce(new Error('Storage unavailable'));
  await readModelInventory({ signal: undefined, mode: 'ensure' });
  events.listener?.();
  await expect(readModelInventory({ signal: undefined, mode: 'ensure' })).rejects.toThrow('Storage unavailable');
  expect(localModelInventoryIds.value).toEqual(['user/current']);
  invalidateLocalModelInventoryStorage();
  expect(localModelInventoryIds.value).toBeUndefined();
});

it('rechecks after a failed read of a storage configuration that was replaced', async () => {
  const stale = Promise.withResolvers<ModelInventoryScan>();
  const models = [{ modelId: 'user/current', size: 16, importedAt: 1 }];
  vi.mocked(scanModelInventory).mockReturnValueOnce(stale.promise).mockResolvedValueOnce({ models, issues: [] });
  const pending = readModelInventory({ signal: undefined, mode: 'ensure' });
  await vi.waitFor(() => expect(scanModelInventory).toHaveBeenCalledOnce());
  invalidateLocalModelInventoryStorage();
  stale.reject(new Error('The preceding storage is unavailable'));
  await expect(pending).resolves.toEqual({ models, issues: [] });
  expect(localModelInventoryIds.value).toEqual(['user/current']);
  expect(scanModelInventory).toHaveBeenCalledTimes(2);
});
