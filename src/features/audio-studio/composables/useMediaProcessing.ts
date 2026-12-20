import { computed, ref, type Ref } from 'vue';
import type { AudioInference, AudioProgressCallback } from '@/01-models/audio-inference';
import { useAudioTarget } from '@/features/audio-studio/audio-target';
import { ensureStudioModel, studioDownloadRequest } from '@/features/audio-studio/models';
import { useAudioRun } from '@/features/audio-studio/studio';

export type MediaModelSelection = {
  id: number,
  name: string,
  peerId?: string,
  peerPublicKey?: string,
  model: string,
  remoteModel?: string,
};

export function useMediaProcessing({ project, task }: {
  project: Readonly<Ref<MediaModelSelection>>,
  task: 'recognition' | 'enhancement',
}) {
  const target = useAudioTarget({
    task,
    getPeer: () => project.value,
    setPeer: ({ peerId, peerPublicKey }) => {
      Object.assign(project.value, { peerId, peerPublicKey, remoteModel: undefined });
    },
  });
  // Keep the local choice when switching to a peer and back. Remote model
  // identifiers are meaningful only within that peer's catalog.
  const modelId = computed({
    get() {
      const ids = target.remoteModelIds.value;
      if (!ids) {
        return project.value.model;
      }
      const current = project.value.remoteModel ?? project.value.model;
      return ids.includes(current) ? current : '';
    },
    set(value: string) {
      if (target.remote.value) {
        project.value.remoteModel = value;
      } else {
        project.value.model = value;
      }
    },
  });
  const needsDownload = computed(() => !target.remote.value && studioDownloadRequest({ modelId: modelId.value }) !== undefined);
  const { progress, start, stop, error: failure } = useAudioRun({ project });
  const loading = ref(false);
  async function run({ process }: {
    process: ({ inference, signal, onProgress, modelId }: {
      inference: AudioInference, signal: AbortSignal, onProgress: AudioProgressCallback, modelId: string,
    }) => Promise<void>,
  }) {
    if (!target.ready.value || !modelId.value) {
      return;
    }
    const selected = modelId.value;
    await start({
      async run({ signal, onProgress }) {
        const inference = target.inference();
        const update: AudioProgressCallback = ({ value }) => {
          if (signal.aborted) {
            return;
          }
          loading.value = value.phase === 'loading';
          onProgress({ value });
        };
        loading.value = needsDownload.value;
        if (!target.remote.value) {
          await ensureStudioModel({ modelId: selected, signal, onProgress: update });
          signal.throwIfAborted();
          update({ value: { phase: 'waiting', completed: 0, total: 0 } });
          switch (task) {
          case 'enhancement': break;
          case 'recognition': {
            const { withLocalRecognition } = await import('@/features/audio-studio/local-speech');
            return withLocalRecognition({
              modelId: selected,
              signal,
              scope: 'subtitles',
              run: ({ transcribeSpeech }) => process({ inference: { ...inference, transcribeSpeech }, signal, onProgress: update, modelId: selected }),
            });
          }
          default: {
            const exhaustive: never = task;
            throw new Error(String(exhaustive));
          }
          }
        }
        await process({ inference, signal, onProgress: update, modelId: selected });
      },
    });
  }
  return {
    target,
    modelId,
    needsDownload,
    progress,
    loading,
    failure,
    run,
    stop,
    ...((__BUILD_MODE_IS_TEST__ && { TEST_ONLY: {} }) || {}),
  };
}

export const TEST_ONLY = {
};
