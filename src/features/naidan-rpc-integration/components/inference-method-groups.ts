import type { NaidanPeerControlledMethodName } from '@/features/naidan-rpc-integration/contract';
import { lazyStrings } from '@/strings';

// Both sides of a connection must present the same method pairs. Only the
// individual names explicitly granted to this peer are ever saved.
export const inferenceMethodGroups = [
  {
    key: 'chat',
    names: ['listChatModels', 'generateChat'],
    provisionTitle: () => lazyStrings.naidanRpc__chat(),
    peerTitle: () => lazyStrings.RpcPeerProvision__chat_inference(),
  },
  {
    key: 'images',
    names: ['listImageModels', 'generateImage'],
    provisionTitle: () => lazyStrings.naidanRpc__images(),
    peerTitle: () => lazyStrings.RpcPeerProvision__image_generation(),
  },
  {
    key: 'speech-synthesis',
    names: ['listSpeechSynthesisModels', 'synthesizeSpeech'],
    provisionTitle: () => lazyStrings.NaidanRpcTab__speech_synthesis(),
    peerTitle: () => lazyStrings.RpcPeerProvision__speech_synthesis(),
  },
  {
    key: 'speech-recognition',
    names: ['listSpeechRecognitionModels', 'transcribeSpeech'],
    provisionTitle: () => lazyStrings.NaidanRpcTab__speech_recognition(),
    peerTitle: () => lazyStrings.RpcPeerProvision__speech_recognition(),
  },
  {
    key: 'audio-enhancement',
    names: ['listAudioEnhancementModels', 'enhanceAudio'],
    provisionTitle: () => lazyStrings.NaidanRpcTab__audio_enhancement(),
    peerTitle: () => lazyStrings.RpcPeerProvision__audio_enhancement(),
  },
  {
    key: 'speech-dialogue',
    names: ['listSpeechDialogueModels', 'runSpeechDialogue'],
    provisionTitle: () => lazyStrings.NaidanRpcTab__voice_conversation(),
    peerTitle: () => lazyStrings.RpcPeerProvision__voice_conversation(),
  },
] as const satisfies readonly {
  key: string,
  names: readonly [NaidanPeerControlledMethodName, NaidanPeerControlledMethodName],
  provisionTitle: () => string | undefined,
  peerTitle: () => string | undefined,
}[];

export const TEST_ONLY = {
};
