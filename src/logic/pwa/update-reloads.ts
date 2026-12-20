import { z } from 'zod';
import { reloadPWAPage } from './reload-page';

function openChannel({ scope }: { scope: string }): BroadcastChannel | undefined {
  if (typeof BroadcastChannel !== 'function') {
    return undefined;
  }
  try {
    // Different builds of this application must still reach each other.
    return new BroadcastChannel(JSON.stringify(['naidan-pwa-reload-v1', scope]));
  } catch {
    return undefined;
  }
}

function createPWAUpdateReloads({ baseUrl, reloadPage }: {
  baseUrl: URL;
  reloadPage: () => void;
}) {
  const channel = openChannel({ scope: baseUrl.href });
  const notice = z.literal('reload');
  channel?.addEventListener('message', ({ data }) => {
    if (notice.safeParse(data).success) {
      reloadPage();
    }
  });
  const reloads = {
    baseUrl,
    reload() {
      // The channel excludes its sender. Peers only reload; they never rebroadcast.
      try {
        channel?.postMessage(notice.value);
      } catch { /* A failed broadcast must not block the initiating tab. */ }
      reloadPage();
    },
    dispose(): void {
      channel?.close();
      if (page === reloads) {
        page = undefined;
      }
    },
  };
  return reloads;
}

let page: ReturnType<typeof createPWAUpdateReloads> | undefined;

/** Listen before onboarding and paint, without starting service worker registration. */
export function startPWAUpdateReloads() {
  if (__BUILD_MODE_IS_STANDALONE__ || !('serviceWorker' in navigator) || (import.meta.env.DEV && !__BUILD_MODE_IS_TEST__)) {
    return undefined;
  }
  page ??= createPWAUpdateReloads({
    baseUrl: new URL(import.meta.env.BASE_URL, document.baseURI),
    reloadPage: () => reloadPWAPage({ location: window.location, history: window.history }),
  });
  return page;
}

export const TEST_ONLY = {
  createPWAUpdateReloads,
};
