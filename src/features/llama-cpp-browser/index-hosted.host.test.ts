import { beforeEach, describe, expect, it, vi } from 'vitest';
import { storageService } from '@/storage/service';
import { toHostModelDirectoryId } from '@/01-models/ids';
import { listStoredModels } from './runtime/model-store';
import { listHostStoredModels } from './runtime/host-model-store';
import { scanModelInventory } from './model-files';
import { llamaCppBrowserService } from './index-hosted';
vi.mock('@/storage/service', () => ({ storageService: { loadHostModelDirectories: vi.fn(), subscribeToChanges: () => () => {} } }));
vi.mock('./runtime/model-store', () => ({ listStoredModels: vi.fn(), removeStoredModel: vi.fn(), withModelMutationLock: vi.fn() }));
vi.mock('./runtime/host-model-store', () => ({ listHostStoredModels: vi.fn() }));
const opfs = { modelId: 'hf.co/owner/repo:model', size: 128, importedAt: 1 };
const host = { modelId: 'host/models/owner/repo:model', size: 128, importedAt: 1 };
const directories = [{ id: toHostModelDirectoryId({ raw: 'root' }), name: 'models' }];

beforeEach(() => {
  vi.resetAllMocks();
  vi.mocked(storageService.loadHostModelDirectories).mockResolvedValue(directories);
  vi.mocked(listStoredModels).mockResolvedValue([opfs]);
  vi.mocked(listHostStoredModels).mockResolvedValue({ models: [host], issues: [] });
});

describe('aggregated local model service', () => {
  it('keeps source-qualified copies in OPFS and linked folders as separate choices', async () => {
    expect(await llamaCppBrowserService.listModelEntries({ signal: undefined })).toEqual([opfs, host]);
    expect(listHostStoredModels).toHaveBeenCalledWith({ directories, signal: undefined });
  });

  it('keeps linked models available and exposes an OPFS failure', async () => {
    const error = new Error('OPFS unavailable');
    vi.mocked(listStoredModels).mockRejectedValue(error);
    expect(await scanModelInventory({ signal: undefined })).toEqual({ models: [host], issues: [{ directoryId: 'opfs', directoryName: 'OPFS', message: error.message }] });
  });

  it('preserves existing failure behavior when no linked roots exist', async () => {
    vi.mocked(storageService.loadHostModelDirectories).mockResolvedValue([]);
    vi.mocked(listStoredModels).mockRejectedValue(new Error('OPFS unavailable'));
    await expect(llamaCppBrowserService.listModelEntries({ signal: undefined })).rejects.toThrow('OPFS unavailable');
  });
});
