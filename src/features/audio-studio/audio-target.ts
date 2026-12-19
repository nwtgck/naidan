import { computed, ref, shallowRef, watch } from 'vue';
import type { AudioInference, SpeechDialogueModel, SpeechRecognitionModel, SpeechSynthesisModel } from '@/01-models/audio-inference';
import { idToRaw } from '@/01-models/ids';
import { useSettings } from '@/composables/useSettings';
import { getRpcManager, subscribeRpcState } from '@/features/naidan-rpc-integration/runtime/feature';
import type { NaidanPeerManager, RpcClientBinding, RpcRegistrationView } from '@/features/naidan-rpc-integration/runtime/manager';
import { ensureStrings } from '@/strings';

type AudioTask = 'synthesis' | 'enhancement' | 'recognition' | 'dialogue';
type Peer = { peerId?: string, peerPublicKey?: string };

const runMethod = {
  synthesis: 'synthesizeSpeech',
  enhancement: 'enhanceAudio',
  recognition: 'transcribeSpeech',
  dialogue: 'runSpeechDialogue',
} as const satisfies Record<AudioTask, Exclude<keyof AudioInference, `list${string}`>>;

type Catalog = {
  ids: string[],
  synthesis: SpeechSynthesisModel[],
  recognition: SpeechRecognitionModel[],
  dialogue: SpeechDialogueModel[],
};

async function listModels({ task, provider, signal }: { task: AudioTask, provider: AudioInference, signal: AbortSignal }): Promise<Catalog> {
  const catalog: Catalog = { ids: [], synthesis: [], recognition: [], dialogue: [] };
  switch (task) {
  case 'synthesis':
    catalog.synthesis = await provider.listSpeechSynthesisModels({ signal });
    catalog.ids = catalog.synthesis.map(item => item.modelId);
    break;
  case 'recognition':
    catalog.recognition = await provider.listSpeechRecognitionModels({ signal });
    catalog.ids = catalog.recognition.map(item => item.modelId);
    break;
  case 'enhancement':
    catalog.ids = (await provider.listAudioEnhancementModels({ signal })).map(item => item.modelId);
    break;
  case 'dialogue':
    catalog.dialogue = await provider.listSpeechDialogueModels({ signal });
    catalog.ids = catalog.dialogue.map(item => item.modelId);
    break;
  default: {
    const exhaustive: never = task;
    throw new Error(String(exhaustive));
  }
  }
  return catalog;
}

async function providedMethods({ binding, signal }: { binding: RpcClientBinding, signal: AbortSignal }): Promise<Set<string>> {
  const call = binding.client.getProvidedMethods({ input: {}, on: {}, signal, timeoutMs: undefined });
  void call.closed.catch(() => {});
  const result = await call.result;
  await call.closed;
  signal.throwIfAborted();
  switch (result.status) {
  case 'ready': return new Set(result.methods.map(method => method.name));
  case 'checking': throw new Error(await ensureStrings.AudioTarget__could_not_check_permissions());
  default: {
    const exhaustive: never = result.status;
    throw new Error(String(exhaustive));
  }
  }
}

// Pin the destination synchronously, before loading either adapter. Each model
// refresh and each new run discovers the peer's grants separately. A long run
// reuses that discovery across lines or chunks. The peer still enforces grants
// on every call, and a new connection cannot take over an existing run.
function inferenceFor({ binding, report }: {
  binding: RpcClientBinding | undefined,
  report: ({ methods }: { methods: ReadonlySet<string> }) => void,
}): AudioInference {
  let discovery: Promise<Set<string>> | undefined;
  async function load({ signal, method }: { signal: AbortSignal, method: keyof AudioInference }) {
    const combined = binding ? AbortSignal.any([signal, binding.signal]) : signal;
    combined.throwIfAborted();
    let provider: AudioInference;
    if (binding) {
      discovery ??= providedMethods({ binding, signal: combined });
      const methods = await discovery;
      combined.throwIfAborted();
      report({ methods });
      if (!methods.has(method)) {
        throw new Error(await ensureStrings.AudioTarget__not_allowed_on_selected_device());
      }
      const adapter = await import('@/features/naidan-rpc-integration/adapters/audio-provider');
      provider = adapter.createPeerAudioInference({ client: binding.client });
    } else {
      provider = (await import('./local-inference')).localAudioInference;
    }
    combined.throwIfAborted();
    return { provider, signal: combined };
  }
  return {
    async listSpeechSynthesisModels({ signal }) {
      const call = await load({ signal, method: 'listSpeechSynthesisModels' });
      return call.provider.listSpeechSynthesisModels({ signal: call.signal });
    },
    async listSpeechRecognitionModels({ signal }) {
      const call = await load({ signal, method: 'listSpeechRecognitionModels' });
      return call.provider.listSpeechRecognitionModels({ signal: call.signal });
    },
    async listAudioEnhancementModels({ signal }) {
      const call = await load({ signal, method: 'listAudioEnhancementModels' });
      return call.provider.listAudioEnhancementModels({ signal: call.signal });
    },
    async listSpeechDialogueModels({ signal }) {
      const call = await load({ signal, method: 'listSpeechDialogueModels' });
      return call.provider.listSpeechDialogueModels({ signal: call.signal });
    },
    async synthesizeSpeech({ signal, ...request }) {
      const call = await load({ signal, method: runMethod.synthesis });
      return call.provider.synthesizeSpeech({ ...request, signal: call.signal });
    },
    async enhanceAudio({ signal, ...request }) {
      const call = await load({ signal, method: runMethod.enhancement });
      return call.provider.enhanceAudio({ ...request, signal: call.signal });
    },
    async transcribeSpeech({ signal, ...request }) {
      const call = await load({ signal, method: runMethod.recognition });
      return call.provider.transcribeSpeech({ ...request, signal: call.signal });
    },
    async runSpeechDialogue({ signal, ...request }) {
      const call = await load({ signal, method: runMethod.dialogue });
      return call.provider.runSpeechDialogue({ ...request, signal: call.signal });
    },
  };
}

export function useAudioTarget({ task, getPeer, setPeer }: {
  task: AudioTask,
  getPeer: () => Peer,
  setPeer: ({ peerId, peerPublicKey }: { peerId: string | undefined, peerPublicKey: string | undefined }) => void,
}) {
  const { settings } = useSettings();
  const enabled = computed(() => settings.value.experimental?.naidanRpc === 'enabled');
  const entries = shallowRef<RpcRegistrationView[]>([]);
  const catalog = shallowRef<Catalog>();
  const listOnly = ref(false);
  const loading = ref(false);
  const failed = ref(false);
  const retry = ref(0);
  let manager: NaidanPeerManager | undefined;

  watch(enabled, async (active, _, onCleanup) => {
    if (!active) {
      return;
    }
    let disposed = false;
    let unsubscribe: (() => void) | undefined;
    onCleanup(() => {
      disposed = true;
      unsubscribe?.();
      manager = undefined;
      entries.value = [];
    });
    try {
      const current = await getRpcManager();
      if (disposed) {
        return;
      }
      manager = current;
      const update = () => {
        entries.value = current.list();
      };
      unsubscribe = subscribeRpcState({ listener: update });
      await current.reload();
      if (!disposed) {
        update();
      }
    } catch {
      if (!disposed) {
        entries.value = [];
      }
    }
  }, { immediate: true, flush: 'sync' });

  // A missing or replaced identity is still a remote selection. Only an
  // explicit choice of this device clears both parts of the saved identity.
  const selection = computed(() => {
    const { peerId, peerPublicKey } = getPeer();
    return peerId === undefined && peerPublicKey === undefined ? 'local' : JSON.stringify([peerId, peerPublicKey]);
  });
  const remote = computed(() => selection.value !== 'local');
  const peers = computed(() => entries.value.map(entry => {
    const { registration } = entry;
    const peerId = idToRaw({ id: registration.id });
    const peerPublicKey = idToRaw({ id: registration.peerPublicKey });
    return { entry, peerId, peerPublicKey, value: JSON.stringify([peerId, peerPublicKey]) };
  }));
  const selected = computed(() => peers.value.find(peer => peer.value === selection.value)?.entry);
  const ended = shallowRef<AbortSignal>();
  const session = computed(() => {
    const entry = selected.value;
    if (enabled.value && entry?.phase === 'connected' && entry.connectionToken !== ended.value) {
      return entry.connectionToken;
    }
    return undefined;
  });
  const connected = computed(() => session.value !== undefined);
  const localAvailable = !__BUILD_MODE_IS_STANDALONE__;
  const ready = computed(() => remote.value ? connected.value && !listOnly.value && !!catalog.value?.ids.length : localAvailable);

  function choose({ value }: { value: string }): void {
    if (value === 'local') {
      setPeer({ peerId: undefined, peerPublicKey: undefined });
      return;
    }
    const peer = peers.value.find(item => item.value === value);
    if (peer) {
      setPeer({ peerId: peer.peerId, peerPublicKey: peer.peerPublicKey });
    }
  }

  function bind(): RpcClientBinding {
    const entry = selected.value;
    if (!manager || !entry || !connected.value) {
      throw new Error('The selected audio peer is unavailable');
    }
    const { peerId, peerPublicKey } = getPeer();
    const binding = manager.bindClient({ id: entry.registration.id });
    if (idToRaw({ id: binding.registration.id }) !== peerId || idToRaw({ id: binding.registration.peerPublicKey }) !== peerPublicKey
      || binding.signal !== session.value || binding.signal.aborted) {
      throw new Error('The selected audio peer or session has changed');
    }
    return binding;
  }

  function providerFor({ binding }: { binding: RpcClientBinding | undefined }): AudioInference {
    const current = catalog.value;
    return inferenceFor({
      binding,
      report({ methods }) {
        if (binding && binding.signal === session.value && current === catalog.value) {
          listOnly.value = !methods.has(runMethod[task]);
        }
      },
    });
  }

  function inference(): AudioInference {
    if (!ready.value) {
      throw new Error('The selected audio target is unavailable');
    }
    return providerFor({ binding: remote.value ? bind() : undefined });
  }

  watch([selection, session, retry], async (_, _previous, onCleanup) => {
    catalog.value = undefined;
    listOnly.value = false;
    failed.value = false;
    loading.value = false;
    if (!connected.value) {
      return;
    }
    const stop = new AbortController();
    onCleanup(() => stop.abort());
    loading.value = true;
    try {
      const binding = bind();
      // The connection can end before the manager publishes a new registry view.
      binding.signal.addEventListener('abort', () => {
        ended.value = binding.signal;
      }, { once: true, signal: stop.signal });
      const result = await listModels({ task, provider: providerFor({ binding }), signal: stop.signal });
      if (!stop.signal.aborted && !binding.signal.aborted) {
        catalog.value = result;
      }
    } catch {
      if (!stop.signal.aborted) {
        failed.value = true;
      }
    } finally {
      if (!stop.signal.aborted) {
        loading.value = false;
      }
    }
  }, { immediate: true, flush: 'sync' });

  return {
    enabled,
    peers,
    selection,
    selected,
    choose,
    remote,
    connected,
    loading,
    failed,
    listOnly,
    localAvailable,
    ready,
    inference,
    refresh() {
      retry.value++;
    },
    remoteModelIds: computed(() => remote.value ? catalog.value?.ids ?? [] : undefined),
    synthesisModels: computed(() => catalog.value?.synthesis ?? []),
    recognitionModels: computed(() => catalog.value?.recognition ?? []),
    dialogueModels: computed(() => catalog.value?.dialogue ?? []),
    ...((__BUILD_MODE_IS_TEST__ && { TEST_ONLY: {} }) || {}),
  };
}

export type AudioTargetView = ReturnType<typeof useAudioTarget>;

export const TEST_ONLY = {
};
