import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { DOMWrapper, flushPromises, mount } from '@vue/test-utils';
import { ref, shallowRef } from 'vue';
import { ensureAllStringsForTest } from '@/strings/utils.test-support';
import { invalidateLocalModelInventoryStorage } from '@/features/llama-cpp-browser/composables/model-inventory';
import type { DownloadJob } from '@/features/llama-cpp-browser/hugging-face/download-queue';
import { selectionKey } from '@/features/llama-cpp-browser/hugging-face/download-plan';
import { targetForSelection } from '@/features/llama-cpp-browser/model-launch/target';
import { defaultModel, rememberStudioTarget, TEST_ONLY, type Purpose } from './models';
import StudioModelSelector from './StudioModelSelector.vue';

const mocks = vi.hoisted(() => ({ scan: vi.fn(), fetch: vi.fn(), enqueue: vi.fn(), cancel: vi.fn() }));
const jobs = shallowRef<DownloadJob[]>([]);
vi.mock('@/features/llama-cpp-browser/hugging-face/download-queue', async original => ({
  ...await original<typeof import('@/features/llama-cpp-browser/hugging-face/download-queue')>(),
  getDownloadQueue: () => ({ jobs, enqueue: mocks.enqueue, cancel: mocks.cancel }),
}));
vi.mock('@/composables/useSettings', () => ({ useSettings: () => ({ settings: ref({}) }) }));
vi.mock('@/features/llama-cpp-browser/model-files', () => ({
  captureModelFileStorage: () => () => true,
  scanModelInventory: mocks.scan,
  llamaCppBrowserModelFiles: { subscribeModelList: () => {} },
}));

beforeEach(async () => {
  await ensureAllStringsForTest({ locale: 'en' });
  invalidateLocalModelInventoryStorage();
  TEST_ONLY.reset();
  jobs.value = [];
  mocks.enqueue.mockReset();
  mocks.cancel.mockReset();
  mocks.scan.mockReset().mockResolvedValue({ models: [{ modelId: 'user/local', importedAt: 1, size: 512 }], issues: [] });
  mocks.fetch.mockReset().mockRejectedValue(new Error('Unexpected external request'));
  vi.stubGlobal('fetch', mocks.fetch);
});

afterEach(() => {
  vi.unstubAllGlobals();
});

function fixture({ remoteModelIds, modelValue, purpose }: { remoteModelIds?: string[], modelValue?: string, purpose?: Purpose }) {
  const host = document.createElement('div');
  document.body.append(host);
  const wrapper = mount(StudioModelSelector, {
    attachTo: host,
    props: { modelValue: modelValue ?? defaultModel({ name: 'Qwen3-TTS 0.6B' }), purpose: purpose ?? 'synthesis', remoteModelIds },
  });
  return {
    wrapper,
    async open() {
      await wrapper.get('[data-testid="model-selector-trigger"]').trigger('click');
      await flushPromises();
      return new DOMWrapper(document.body).get('[data-testid="model-selector-dropdown"]');
    },
    [Symbol.dispose]() {
      wrapper.unmount();
      host.remove();
    },
  };
}

it('offers only the remote inventory, without scanning the local device or silently replacing a stale choice', async () => {
  using view = fixture({ remoteModelIds: ['server/voice'] });
  const popup = await view.open();
  expect(popup.findAll('[data-testid="model-selector-tabs"] button').map(tab => tab.text())).toEqual(['Models']);
  expect(popup.find('[data-testid="model-selector-refresh"]').exists()).toBe(false);
  expect(view.wrapper.emitted('update:modelValue')).toBeUndefined();
  expect(mocks.scan).not.toHaveBeenCalled();
  await popup.get('[data-testid="model-selector-option"]').trigger('click');
  expect(view.wrapper.emitted('update:modelValue')).toEqual([['server/voice']]);
  expect(mocks.fetch).not.toHaveBeenCalled();
});

it('filters bundled candidates without network access and chooses a pinned model on one click', async () => {
  using view = fixture({});
  const popup = await view.open();
  expect(popup.get('[data-testid="model-selector-tabs"]').text()).toContain('Hugging Face');
  expect(view.wrapper.find('[data-testid="studio-check-model"]').exists()).toBe(false);
  await popup.get('input[type="search"]').setValue('irodori');
  expect(popup.find('button[aria-label="Qwen3-TTS 0.6B"]').exists()).toBe(false);
  await popup.get('button[aria-label="Irodori-TTS v5 MF"]').trigger('click');
  expect(view.wrapper.emitted('update:modelValue')).toEqual([[defaultModel({ name: 'Irodori-TTS v5 MF' })]]);
  expect(mocks.fetch).not.toHaveBeenCalled();
});

it('keeps variant selection open with a separate download action and a linked destination control', async () => {
  using view = fixture({});
  const popup = await view.open();
  await popup.get('[data-repository="sakasegawa/Qwen3-TTS-12Hz-0.6B-CustomVoice-GGUF"]').trigger('click');
  await popup.get('[data-testid="model-selector-edit-configuration"]').trigger('click');
  const variant = popup.findAll('fieldset button[aria-pressed]').find(button => button.text().includes('Q6_K'));
  expect(variant).toBeDefined();
  await variant!.trigger('click');
  expect(view.wrapper.emitted('update:modelValue')).toEqual([['hf.co/sakasegawa/Qwen3-TTS-12Hz-0.6B-CustomVoice-GGUF:Q6_K']]);
  expect(document.body.querySelector('[data-testid="llama-download-destination"]')).toBeTruthy();
  expect(popup.findAll('fieldset [data-testid="model-selector-variant-download"]')).toHaveLength(4);
  expect(mocks.fetch).not.toHaveBeenCalled();
});

it.each(['synthesis', 'drama'] as const)('lets the user download and stop an unknown %s model for inspection before generation', async purpose => {
  const selection = { repository: 'user/Speech-GGUF', revision: 'a'.repeat(40), files: [{ path: 'Speech-Q8_0.gguf', size: 1024 }] };
  const destination = { kind: 'opfs' as const };
  const modelValue = rememberStudioTarget({ target: targetForSelection({ selection }), destination });
  using view = fixture({ purpose, modelValue });
  await flushPromises();
  const check = view.wrapper.get('[data-testid="studio-check-model"]');
  expect(check.text()).toContain('Download to check compatibility');
  expect(view.wrapper.text()).not.toContain('Downloads automatically');
  expect(mocks.enqueue).not.toHaveBeenCalled();
  const key = selectionKey({ selection });
  const transfer = Promise.withResolvers<DownloadJob>();
  mocks.enqueue.mockReturnValue({ id: 23, done: transfer.promise });
  await check.get('[data-testid="model-selector-variant-download"]').trigger('click');
  expect(mocks.enqueue).toHaveBeenCalledWith(expect.objectContaining({ key, destination, repository: selection.repository }));
  const job: DownloadJob = {
    id: 23,
    key,
    destination,
    selection,
    repository: selection.repository,
    source: 'repository',
    status: 'downloading',
    progress: { phase: 'transferring', processed: 512, completed: 512, total: 1024 },
    error: undefined,
  };
  jobs.value = [job];
  await flushPromises();
  expect(check.get('[role="progressbar"]').attributes('aria-valuenow')).toBe('50');
  await check.get('[data-testid="model-selector-variant-stop"]').trigger('click');
  expect(mocks.cancel).toHaveBeenCalledWith({ id: 23 });
  transfer.resolve({ ...job, status: 'paused' });
  await view.wrapper.setProps({ remoteModelIds: [modelValue] });
  expect(view.wrapper.find('[data-testid="studio-check-model"]').exists()).toBe(false);
  expect(mocks.fetch).not.toHaveBeenCalled();
});
