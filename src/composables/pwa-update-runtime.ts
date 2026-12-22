import { usePWAUpdate } from '@/composables/usePWAUpdate';
import { useGlobalEvents } from '@/composables/useGlobalEvents';
import { ensureStrings } from '@/strings';
import { createPWAUpdateController } from '@/logic/pwa/update-controller';
import { startPWAUpdateReloads } from '@/logic/pwa/update-reloads';
import { startPWAOfflineAssetRuntime } from './pwa-offline-asset-runtime';

let runtime: { dispose: () => void } | undefined;

/** Called only by PWAManager after Sidebar and the chat surface can paint. */
export function startPWAUpdateRuntime(): void {
  const reloads = startPWAUpdateReloads();
  if (runtime || !reloads) {
    return;
  }
  const { setUpdateState } = usePWAUpdate();
  const { addInfoEvent, addErrorEvent, addEvent } = useGlobalEvents();
  let disposed = false;
  const { baseUrl } = reloads;
  const offlineAssets = startPWAOfflineAssetRuntime({ serviceWorkers: navigator.serviceWorker, baseUrl, buildId: __PWA_BUILD_ID__ });
  const controller = createPWAUpdateController({
    platform: {
      serviceWorkers: navigator.serviceWorker,
      reload: reloads.reload,
    },
    pageBuildId: __PWA_BUILD_ID__,
    baseUrl,
    onState: ({ next }) => setUpdateState({ next }),
    onOfflineReady: () => {
      void (async () => {
        const ready = await offlineAssets.confirmReady();
        if (!ready || disposed) {
          return;
        }
        const message = ready.controlled ? await ensureStrings.PWAManager__app_ready_to_work_offline()
          : await ensureStrings.PWAManager__reopen_to_use_offline();
        if (offlineAssets.stillReady(ready)) {
          addInfoEvent({ source: 'PWA', message });
        }
      })().catch((error: unknown) => {
        if (!disposed) {
          console.error('[PWA] Failed to load the offline-ready notification.', error);
        }
      });
    },
    onWarning: ({ message }) => {
      console.warn(`[PWA] ${message}`);
      addEvent({ type: 'warn', source: 'PWA', message });
    },
    onError: ({ message, error }) => {
      console.error(`[PWA] ${message}`, error);
      addErrorEvent({ source: 'PWA', message, details: error instanceof Error ? error : String(error) });
    },
  });
  runtime = {
    dispose() {
      disposed = true;
      offlineAssets.dispose();
      controller.dispose();
      reloads.dispose();
    },
  };
}

export const TEST_ONLY = {
  reset() {
    runtime?.dispose();
    runtime = undefined;
    usePWAUpdate().setUpdateState({ next: { kind: 'idle' } });
  },
};
