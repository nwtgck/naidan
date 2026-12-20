import type { AudioInference } from '@/01-models/audio-inference';
import type { z } from 'zod';
import type { NaidanPeerImplementation, PeerImageCatalogItem, PeerImageModelSelection, peerImageParametersSchema, peerImagePreviewSchema, peerProgressSchema } from '@/features/naidan-rpc-integration/contract';
import type { LlamaCppBrowserService } from '@/features/llama-cpp-browser/service-contract';
import type { ImageExecutionOutput, ImageExecutionPreview } from '@/features/image-generation/execution/types';

export type PeerImageParameters = z.infer<typeof peerImageParametersSchema>;
export type PeerProgress = z.infer<typeof peerProgressSchema>;
export type PeerChatInput = Parameters<LlamaCppBrowserService['generate']>[0]['input'];
export type PeerImageInput = {
  modelSelection: PeerImageModelSelection;
  parameters: PeerImageParameters;
  preview: z.infer<typeof peerImagePreviewSchema>;
  imageInputs: { initial: File | undefined; references: File[]; strength: number };
};
/** Deliberately read-only at the provider storage boundary. No download,
 * import, delete, settings mutation or history writer is an RPC capability.
 * Per-call file selection controls computation, never the provider's editor. */
export interface ReadOnlyInferenceResources {
  readonly audio: AudioInference;
  listChatModels({ signal }: { signal: AbortSignal }): Promise<{ modelId: string }[]>;
  generateChat({ input, signal, onEvent, onProgress }: {
    input: PeerChatInput; signal: AbortSignal;
    onEvent: Parameters<LlamaCppBrowserService['generate']>[0]['onEvent'];
    onProgress({ value }: { value: PeerProgress }): void;
  }): ReturnType<LlamaCppBrowserService['generate']>;
  listImageModels({ signal }: { signal: AbortSignal }): Promise<PeerImageCatalogItem[]>;
  generateImage({ input, signal, onProgress, onPreview }: {
    input: PeerImageInput; signal: AbortSignal;
    onProgress({ value }: { value: PeerProgress }): void;
    onPreview({ frame }: { frame: ImageExecutionPreview }): void;
  }): Promise<ImageExecutionOutput>;
}
/** Local lifecycle only, never exposed as a peer method. Dispose requests
 * cancellation and releases this owner's cached resources, not other clients'. */
export type OwnedInferenceResources = ReadOnlyInferenceResources & { dispose(): void | Promise<void> };
export type PeerInvocation<K extends keyof NaidanPeerImplementation> = Parameters<NaidanPeerImplementation[K]>[0];

// Keep the acquisition and retirement checks on every audio operation, both
// for the manager's lazy resource owner and for the hosted module it loads.
export function bindAudioInference({ dispatch }: {
  dispatch<T>({ signal, run }: {
    signal: AbortSignal,
    run({ audio, signal }: { audio: AudioInference, signal: AbortSignal }): Promise<T>,
  }): Promise<T>,
}): AudioInference {
  return {
    listSpeechSynthesisModels({ signal }) {
      return dispatch({ signal, run: ({ audio, signal }) => audio.listSpeechSynthesisModels({ signal }) });
    },
    listSpeechRecognitionModels({ signal }) {
      return dispatch({ signal, run: ({ audio, signal }) => audio.listSpeechRecognitionModels({ signal }) });
    },
    listAudioEnhancementModels({ signal }) {
      return dispatch({ signal, run: ({ audio, signal }) => audio.listAudioEnhancementModels({ signal }) });
    },
    listSpeechDialogueModels({ signal }) {
      return dispatch({ signal, run: ({ audio, signal }) => audio.listSpeechDialogueModels({ signal }) });
    },
    synthesizeSpeech({ signal, ...args }) {
      return dispatch({ signal, run: ({ audio, signal }) => audio.synthesizeSpeech({ ...args, signal }) });
    },
    transcribeSpeech({ signal, ...args }) {
      return dispatch({ signal, run: ({ audio, signal }) => audio.transcribeSpeech({ ...args, signal }) });
    },
    enhanceAudio({ signal, ...args }) {
      return dispatch({ signal, run: ({ audio, signal }) => audio.enhanceAudio({ ...args, signal }) });
    },
    runSpeechDialogue({ signal, ...args }) {
      return dispatch({ signal, run: ({ audio, signal }) => audio.runSpeechDialogue({ ...args, signal }) });
    },
  };
}

export const TEST_ONLY = {
};
