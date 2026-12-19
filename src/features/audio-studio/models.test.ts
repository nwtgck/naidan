import { beforeEach, expect, it, vi } from 'vitest';
import { ref, shallowRef } from 'vue';
import { toHostModelDirectoryId } from '@/01-models/ids';
import { selectionKey } from '@/features/llama-cpp-browser/hugging-face/download-plan';
import { acquireRepositoryModel } from '@/features/llama-cpp-browser/model-launch/acquire-repository-model';
import { targetForSelection } from '@/features/llama-cpp-browser/model-launch/target';
import { readModelInventory } from '@/features/llama-cpp-browser/composables/model-inventory';
import { TEST_ONLY, catalog, defaultModel, ensureStudioModel, modelFor, modelIdFor, rememberStudioTarget, studioDownloadRequest } from './models';

const state = vi.hoisted(() => ({
  inventory: vi.fn<typeof readModelInventory>(),
  acquire: vi.fn<typeof acquireRepositoryModel>(),
}));
const directoryId = toHostModelDirectoryId({ raw: 'studio-downloads' });
const stored = ref({
  hostModelDirectories: [{ id: directoryId, name: 'Voices' }],
  llamaCppBrowser: { modelDownloadDestination: { kind: 'host', directoryId } },
});
const jobs = shallowRef<{ id: number, progress: { completed: number, total: number } }[]>([]);
vi.mock('@/composables/useSettings', () => ({ useSettings: () => ({ settings: { value: { experimental: stored.value } } }) }));
vi.mock('@/features/llama-cpp-browser/composables/model-inventory', () => ({
  localModelInventoryIds: { value: [] },
  readModelInventory: state.inventory,
}));
vi.mock('@/features/llama-cpp-browser/model-launch/acquire-repository-model', () => ({ acquireRepositoryModel: state.acquire }));
vi.mock('@/features/llama-cpp-browser/hugging-face/download-queue', () => ({ getDownloadQueue: () => ({ jobs }) }));

beforeEach(() => {
  TEST_ONLY.reset();
  state.inventory.mockReset().mockResolvedValue({ models: [], issues: [] });
  state.acquire.mockReset();
  jobs.value = [];
  stored.value.hostModelDirectories = [{ id: directoryId, name: 'Voices' }];
});

it('pins every bundled variant to its exact repository file and revision on both destinations', async () => {
  const ids = new Set<string>();
  for (const model of catalog) {
    for (const file of model.files) {
      for (const destination of [{ kind: 'opfs' }, { kind: 'host', directoryId: 'studio-downloads' }] as const) {
        const modelId = modelIdFor({ model, file, destination });
        expect(modelId.startsWith(destination.kind === 'host' ? 'host/Voices/' : 'hf.co/')).toBe(true);
        expect(ids.has(modelId)).toBe(false);
        ids.add(modelId);
        expect(modelFor({ modelId })).toBe(model);
        const request = studioDownloadRequest({ modelId });
        const selection = { repository: model.repository, revision: model.revision, files: [{ path: file.filePath, size: file.bytes }] };
        expect(request?.key).toBe(selectionKey({ selection }));
        expect(request?.destination).toEqual(destination);
        expect(await request?.prepare({ signal: new AbortController().signal })).toEqual(selection);
      }
    }
  }
  expect(state.acquire).not.toHaveBeenCalled();
});

it('does not redirect a disconnected model folder to browser storage', () => {
  const modelId = defaultModel({ name: 'Qwen3-TTS 0.6B' });
  expect(modelId).toContain('host/Voices/');
  stored.value.hostModelDirectories = [];
  expect(defaultModel({ name: 'Qwen3-TTS 0.6B' })).toBe('');
  expect(studioDownloadRequest({ modelId })).toBeUndefined();
});

it('can run an imported model and never searches for an unknown pasted ID', async () => {
  const modelId = '~user/drop/model.gguf';
  const options = { signal: new AbortController().signal, onProgress: vi.fn() };
  state.inventory.mockResolvedValue({ models: [{ modelId, size: 4096, importedAt: 1 }], issues: [] });
  await ensureStudioModel({ ...options, modelId });
  await expect(ensureStudioModel({ ...options, modelId: 'hf.co/user/Unknown:Q8_0' })).rejects.toThrow('missing-model');
  expect(state.acquire).not.toHaveBeenCalled();
});

it('uses the explicitly selected search result and reports only that transfer during generation', async () => {
  const selection = { repository: 'user/Studio-Speech-GGUF', revision: '4'.repeat(40), files: [{ path: 'Studio-Speech-Q8_0.gguf', size: 65536 }] };
  const target = targetForSelection({ selection });
  const destination = { kind: 'host' as const, directoryId: 'studio-downloads' };
  const modelId = rememberStudioTarget({ target, destination });
  expect(state.acquire).not.toHaveBeenCalled();
  const onProgress = vi.fn();
  state.acquire.mockImplementation(async ({ onDownload }) => {
    jobs.value = [{ id: 47, progress: { completed: 1, total: 2 } }, { id: 45, progress: { completed: 12, total: 65536 } }];
    onDownload({ id: 45 });
    return { modelId, size: 65536, importedAt: 1 };
  });
  await ensureStudioModel({ modelId, signal: new AbortController().signal, onProgress });
  expect(state.acquire).toHaveBeenCalledWith(expect.objectContaining({
    selection: expect.objectContaining({ destination, source: { kind: 'resolved', target } }),
  }));
  expect(onProgress).toHaveBeenCalledWith({ value: { phase: 'loading', completed: 12, total: 65536 } });
  jobs.value = [];
  await Promise.resolve();
  expect(onProgress).toHaveBeenCalledOnce();
  expect(state.inventory).toHaveBeenLastCalledWith(expect.objectContaining({ mode: 'reload' }));
});

it('never starts a cancelled run or accepts a different model from the download', async () => {
  const modelId = defaultModel({ name: 'RE-USE' });
  const onProgress = vi.fn();
  await expect(ensureStudioModel({ modelId, signal: AbortSignal.abort(), onProgress })).rejects.toMatchObject({ name: 'AbortError' });
  expect(state.acquire).not.toHaveBeenCalled();
  state.acquire.mockResolvedValue({ modelId: 'hf.co/other/model:Q8_0', size: 32, importedAt: 1 });
  await expect(ensureStudioModel({ modelId, signal: new AbortController().signal, onProgress })).rejects.toThrow('missing-model');
});
