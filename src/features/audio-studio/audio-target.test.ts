import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { effectScope, ref } from 'vue';
import { flushPromises, mount } from '@vue/test-utils';
import { ensureAllStringsForTest } from '@/strings/utils.test-support';
import type { AudioInference, SpeechSynthesisModel } from '@/01-models/audio-inference';
import { toNaidanRpcPeerPublicKey, toNaidanRpcRegistrationId } from '@/01-models/ids';
import SettingsSelect from '@/components/SettingsSelect.vue';
import { useAudioTarget } from './audio-target';
import AudioTarget from './AudioTarget.vue';

const mocks = vi.hoisted(() => ({
  get: vi.fn(),
  subscribe: vi.fn<({ listener }: { listener: () => void }) => () => void>(),
  local: vi.fn<AudioInference['listSpeechSynthesisModels']>(),
  remote: vi.fn(),
  push: vi.fn(),
}));
vi.mock('@/features/naidan-rpc-integration/runtime/feature', () => ({ getRpcManager: mocks.get, subscribeRpcState: mocks.subscribe }));
vi.mock('@/features/naidan-rpc-integration/adapters/audio-provider', () => ({ createPeerAudioInference: mocks.remote }));
vi.mock('./local-inference', () => ({ localAudioInference: { listSpeechSynthesisModels: mocks.local } }));
vi.mock('vue-router', () => ({ useRouter: () => ({ push: mocks.push, currentRoute: { value: { query: {} } } }) }));
vi.mock('@/composables/useSettings', () => ({ useSettings: () => ({ settings }) }));

const settings = ref({ experimental: { naidanRpc: 'enabled' } });
const saved = { peerId: 'saved-peer', peerPublicKey: 'P'.repeat(43) };
const speechModel: SpeechSynthesisModel = {
  modelId: 'user/voice',
  kind: 'irodori-tts',
  languages: ['ja'],
  voices: [],
  notation: 'tags',
  instructions: true,
  voiceCaption: true,
  reference: 'optional',
  voiceFile: false,
  continuation: false,
};

function setup({ task, initial }: {
  task: Parameters<typeof useAudioTarget>[0]['task'],
  initial: { peerId?: string, peerPublicKey?: string },
}) {
  const scope = effectScope();
  const peer = ref(initial);
  const setPeer = vi.fn(({ peerId, peerPublicKey }: { peerId: string | undefined, peerPublicKey: string | undefined }) => {
    peer.value = { peerId, peerPublicKey };
  });
  const stop = new AbortController();
  const registration = {
    id: toNaidanRpcRegistrationId({ raw: saved.peerId }),
    peerPublicKey: toNaidanRpcPeerPublicKey({ raw: saved.peerPublicKey }),
    label: 'Studio',
  };
  const grants = new Set<keyof AudioInference>([
    'listSpeechSynthesisModels', 'synthesizeSpeech', 'listSpeechRecognitionModels', 'transcribeSpeech',
    'listAudioEnhancementModels', 'enhanceAudio', 'listSpeechDialogueModels', 'runSpeechDialogue',
  ]);
  const client = {
    getProvidedMethods: vi.fn(() => ({
      result: Promise.resolve({ status: 'ready', methods: Array.from(grants, name => ({ name })) }),
      closed: Promise.resolve(),
    })),
  };
  const row = { registration, phase: 'connected', connectionToken: stop.signal };
  const bindClient = vi.fn(() => ({ registration, signal: stop.signal, client }));
  const unsubscribe = vi.fn();
  mocks.subscribe.mockReturnValue(unsubscribe);
  mocks.get.mockResolvedValue({ reload: async () => {}, list: () => [{ ...row }], bindClient });
  const provider = {
    listSpeechSynthesisModels: vi.fn<AudioInference['listSpeechSynthesisModels']>().mockResolvedValue([speechModel]),
    listSpeechRecognitionModels: vi.fn().mockResolvedValue([{ modelId: 'asr', maxSeconds: 25 }]),
    listAudioEnhancementModels: vi.fn().mockResolvedValue([{ modelId: 'repair' }]),
    listSpeechDialogueModels: vi.fn().mockResolvedValue([{ modelId: 'haru' }]),
    synthesizeSpeech: vi.fn<AudioInference['synthesizeSpeech']>(),
  };
  mocks.remote.mockReturnValue(provider);
  const target = scope.run(() => useAudioTarget({ task, getPeer: () => peer.value, setPeer }))!;
  return {
    target,
    peer,
    setPeer,
    provider,
    bindClient,
    row,
    client,
    grants,
    stop,
    scope,
    unsubscribe,
    [Symbol.dispose]() {
      scope.stop();
    },
  };
}

beforeEach(async () => {
  await ensureAllStringsForTest({ locale: 'en' });
  settings.value.experimental.naidanRpc = 'enabled';
});

afterEach(() => {
  vi.unstubAllGlobals();
  vi.clearAllMocks();
});

it('does not discover peers or load remote models with RPC disabled', async () => {
  settings.value.experimental.naidanRpc = 'disabled';
  mocks.local.mockResolvedValue([speechModel]);
  using state = setup({ task: 'synthesis', initial: {} });
  const { target, setPeer } = state;
  expect(target.remote.value).toBe(false);
  expect(target.remoteModelIds.value).toBeUndefined();
  expect(target.ready.value).toBe(true);
  expect(mocks.local).not.toHaveBeenCalled();
  await expect(target.inference().listSpeechSynthesisModels({ signal: new AbortController().signal })).resolves.toEqual([speechModel]);
  expect(mocks.get).not.toHaveBeenCalled();
  expect(mocks.remote).not.toHaveBeenCalled();
  expect(setPeer).not.toHaveBeenCalled();
});

it('explains the portable edition limit and still allows an explicitly selected remote device', async () => {
  vi.stubGlobal('__BUILD_MODE_IS_STANDALONE__', true);
  using state = setup({ task: 'synthesis', initial: {} });
  const { target } = state;
  const wrapper = mount(AudioTarget, { props: { target, busy: false } });
  using _cleanup = {
    [Symbol.dispose]() {
      wrapper.unmount();
    },
  };
  expect(target.ready.value).toBe(false);
  expect(() => target.inference()).toThrow();
  expect(wrapper.get('[role="status"]').text()).toContain('portable HTML edition');
  await flushPromises();
  target.choose({ value: target.peers.value[0]!.value });
  await vi.waitFor(() => expect(target.ready.value).toBe(true));
  expect(mocks.local).not.toHaveBeenCalled();
});

it('chooses an explicit peer in the UI, sends no input to list models and keeps the destination fixed while busy', async () => {
  using state = setup({ task: 'synthesis', initial: {} });
  const { target, setPeer, bindClient, client } = state;
  await flushPromises();
  expect(bindClient).not.toHaveBeenCalled();
  const wrapper = mount(AudioTarget, { props: { target, busy: false } });
  using _cleanup = {
    [Symbol.dispose]() {
      wrapper.unmount();
    },
  };
  const select = wrapper.getComponent(SettingsSelect);
  const peerOption = select.props('options').find(option => option.label?.includes('Studio'));
  expect(peerOption).toBeDefined();
  select.vm.$emit('update:modelValue', peerOption!.value);
  expect(setPeer).toHaveBeenCalledWith(saved);
  expect(target.remoteModelIds.value).toEqual([]);
  await vi.waitFor(() => expect(target.ready.value).toBe(true));
  expect(mocks.remote).toHaveBeenCalledWith({ client });
  expect(client.getProvidedMethods).toHaveBeenCalledOnce();
  expect(target.remoteModelIds.value).toEqual(['user/voice']);
  expect(target.synthesisModels.value).toEqual([speechModel]);
  expect(wrapper.get('[role="status"]').text()).toContain('sent to the selected device');
  await wrapper.setProps({ busy: true });
  expect(select.props('disabled')).toBe(true);
  expect(mocks.local).not.toHaveBeenCalled();
});

it.each([
  { peerId: saved.peerId },
  { peerPublicKey: saved.peerPublicKey },
  { ...saved, peerPublicKey: 'Z'.repeat(43) },
  { ...saved, peerId: 'other' },
])('keeps an incomplete or mismatched saved identity unavailable (%j)', async initial => {
  using state = setup({ task: 'synthesis', initial });
  const { target, setPeer, bindClient } = state;
  await flushPromises();
  expect(target.remote.value).toBe(true);
  expect(target.ready.value).toBe(false);
  expect(target.remoteModelIds.value).toEqual([]);
  expect(() => target.inference()).toThrow();
  expect(bindClient).not.toHaveBeenCalled();
  expect(setPeer).not.toHaveBeenCalled();
  expect(mocks.local).not.toHaveBeenCalled();
});

it('rechecks the peer key and session at execution even before a registry notification', async () => {
  using state = setup({ task: 'synthesis', initial: saved });
  const { target, bindClient, row, stop, client } = state;
  await vi.waitFor(() => expect(target.ready.value).toBe(true));
  const changed = { ...row.registration, peerPublicKey: toNaidanRpcPeerPublicKey({ raw: 'Z'.repeat(43) }) };
  bindClient.mockReturnValueOnce({ registration: changed, signal: stop.signal, client });
  expect(() => target.inference()).toThrow('changed');
  bindClient.mockReturnValueOnce({ registration: row.registration, signal: new AbortController().signal, client });
  expect(() => target.inference()).toThrow('changed');
  const pinned = target.inference();
  stop.abort();
  expect(target.ready.value).toBe(false);
  expect(target.remoteModelIds.value).toEqual([]);
  await expect(pinned.listSpeechSynthesisModels({ signal: new AbortController().signal })).rejects.toMatchObject({ name: 'AbortError' });
  expect(mocks.local).not.toHaveBeenCalled();
});

it('cancels stale catalog requests and does not fall back when the peer disconnects', async () => {
  using state = setup({ task: 'synthesis', initial: saved });
  const { target, row, scope, provider, unsubscribe } = state;
  const pending = Promise.withResolvers<SpeechSynthesisModel[]>();
  provider.listSpeechSynthesisModels.mockReturnValueOnce(pending.promise);
  await vi.waitFor(() => expect(provider.listSpeechSynthesisModels).toHaveBeenCalledOnce());
  const signal = provider.listSpeechSynthesisModels.mock.calls[0]![0].signal;
  const { listener } = mocks.subscribe.mock.calls[0]![0];
  listener();
  expect(signal.aborted).toBe(false);
  row.phase = 'disconnected';
  listener();
  expect(signal.aborted).toBe(true);
  pending.resolve([speechModel]);
  await flushPromises();
  expect(target.remote.value).toBe(true);
  expect(target.remoteModelIds.value).toEqual([]);
  expect(target.ready.value).toBe(false);
  expect(() => target.inference()).toThrow();
  scope.stop();
  expect(unsubscribe).toHaveBeenCalledOnce();
});

it('allows an explicit retry after listing fails and discards the result when RPC is disabled', async () => {
  using state = setup({ task: 'synthesis', initial: saved });
  const { target, provider, peer } = state;
  provider.listSpeechSynthesisModels.mockRejectedValueOnce(new Error('permission denied'));
  await vi.waitFor(() => expect(target.failed.value).toBe(true));
  expect(target.ready.value).toBe(false);
  target.refresh();
  await vi.waitFor(() => expect(target.ready.value).toBe(true));
  settings.value.experimental.naidanRpc = 'disabled';
  expect(target.ready.value).toBe(false);
  expect(target.remote.value).toBe(true);
  expect(target.synthesisModels.value).toEqual([]);
  target.choose({ value: 'local' });
  expect(peer.value).toEqual({ peerId: undefined, peerPublicKey: undefined });
  expect(target.remote.value).toBe(false);
});

it.each([
  ['recognition', 'asr'],
  ['enhancement', 'repair'],
  ['dialogue', 'haru'],
] as const)('requests only the %s catalog', async (task, modelId) => {
  using state = setup({ task, initial: saved });
  const { target, provider } = state;
  await vi.waitFor(() => expect(target.remoteModelIds.value).toEqual([modelId]));
  expect(target.synthesisModels.value).toEqual([]);
  expect(Object.values(provider).filter(method => method.mock.calls.length > 0)).toHaveLength(1);
});

it.each([
  ['synthesis', 'synthesizeSpeech', 'user/voice'],
  ['recognition', 'transcribeSpeech', 'asr'],
  ['enhancement', 'enhanceAudio', 'repair'],
  ['dialogue', 'runSpeechDialogue', 'haru'],
] as const)('keeps the %s catalog visible when the peer permits listing only', async (task, run, modelId) => {
  using state = setup({ task, initial: saved });
  const { target, grants } = state;
  grants.delete(run);
  const wrapper = mount(AudioTarget, { props: { target, busy: false } });
  using _cleanup = {
    [Symbol.dispose]() {
      wrapper.unmount();
    },
  };
  await vi.waitFor(() => expect(target.remoteModelIds.value).toEqual([modelId]));
  expect(wrapper.get('[role="status"]').text()).toContain('does not allow this task');
  expect(target.ready.value).toBe(false);
  expect(() => target.inference()).toThrow();
  grants.add(run);
  target.refresh();
  await vi.waitFor(() => expect(target.ready.value).toBe(true));
  expect(wrapper.get('[role="status"]').text()).toContain('sent to the selected device');
});

it('does not query the catalog if the peer withholds listing or is still checking access', async () => {
  using state = setup({ task: 'synthesis', initial: saved });
  const { target, grants, client, provider } = state;
  grants.delete('listSpeechSynthesisModels');
  await vi.waitFor(() => expect(target.failed.value).toBe(true));
  client.getProvidedMethods.mockReturnValueOnce({
    result: Promise.resolve({ status: 'checking', methods: [] }),
    closed: Promise.resolve(),
  });
  target.refresh();
  await vi.waitFor(() => expect(target.failed.value).toBe(true));
  expect(provider.listSpeechSynthesisModels).not.toHaveBeenCalled();
  expect(target.ready.value).toBe(false);
});

it('checks grants again before sending input and shares that check across one script', async () => {
  using state = setup({ task: 'synthesis', initial: saved });
  const { target, client, provider, grants, bindClient } = state;
  await vi.waitFor(() => expect(target.ready.value).toBe(true));
  const request: Parameters<AudioInference['synthesizeSpeech']>[0] = {
    input: { kind: 'synthesis', modelId: 'user/voice', text: 'Line', options: { kind: 'irodori-tts' } },
    signal: new AbortController().signal,
    onProgress: vi.fn(),
  };
  const script = target.inference();
  await script.synthesizeSpeech(request);
  await script.synthesizeSpeech(request);
  expect(provider.synthesizeSpeech).toHaveBeenCalledTimes(2);
  expect(client.getProvidedMethods).toHaveBeenCalledTimes(2);
  expect(bindClient).toHaveBeenCalledTimes(2);
  const next = target.inference();
  grants.delete('synthesizeSpeech');
  await expect(next.synthesizeSpeech(request)).rejects.toThrow('does not allow this task');
  expect(client.getProvidedMethods).toHaveBeenCalledTimes(3);
  expect(provider.synthesizeSpeech).toHaveBeenCalledTimes(2);
  expect(target.ready.value).toBe(false);
  expect(target.remoteModelIds.value).toEqual(['user/voice']);
  expect(mocks.local).not.toHaveBeenCalled();
});
