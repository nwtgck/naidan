/// <reference types="vite/client" />
import type { App } from 'vue';
import type { ViteHotContext } from 'vite/types/hot.js';
import type * as DevTools from 'virtual:naidan-dev-live-updates-vue-devtools';

const inspectorIdKey = Symbol.for('naidan.dev-live-updates.inspector-id');
const shortcut = 'Alt+Shift+H';
const shortcutDescription = `${shortcut} (Option+Shift+H on Mac)`;
const updateEvents = ['vite:beforeUpdate', 'vite:beforePrune', 'vite:ws:disconnect'] as const;
const modeLabels = {
  running: 'Live updates on',
  paused: 'Live updates paused',
  'pending-update': 'Live updates paused (reload on resume)',
  reloading: 'Reloading…',
} as const;
type Mode = keyof typeof modeLabels;
const resumeAppearance = {
  running: undefined,
  paused: { text: 'Resume live updates', disabled: false },
  'pending-update': { text: 'Resume and reload', disabled: false },
  reloading: { text: modeLabels.reloading, disabled: true },
} satisfies Record<Mode, { text: string, disabled: boolean } | undefined>;
const pauseMode = {
  running: 'paused',
  paused: 'paused',
  'pending-update': 'pending-update',
  reloading: 'reloading',
} as const satisfies Record<Mode, Mode>;

function createPauseController({ reload }: { reload: () => void }) {
  let mode: Mode = 'running';
  let hold: Promise<void> | undefined;
  const listeners = new Set<() => void>();

  function setMode({ next }: { next: Mode }): void {
    if (next === mode) {
      return;
    }
    mode = next;
    for (const listener of listeners) {
      try {
        listener();
      } catch (error) {
        // A DevTools panel failure must leave the hold or reload intact.
        console.warn('Could not update the live updates controls.', error);
      }
    }
  }

  function pause(): void {
    setMode({ next: pauseMode[mode] });
  }

  function resume(): void {
    switch (mode) {
    case 'paused':
      setMode({ next: 'running' });
      return;
    case 'pending-update':
      // Keep Vite's queued updates suspended. The next document starts fresh
      // rather than applying stale callbacks just before navigation.
      setMode({ next: 'reloading' });
      reload();
      return;
    case 'running':
    case 'reloading':
      return;
    default: {
      const unexpected: never = mode;
      throw new Error(`Unhandled live updates mode: ${unexpected}`);
    }
    }
  }

  function beforeUpdate(): Promise<void> | undefined {
    switch (mode) {
    case 'paused':
      // Vite awaits its notification listeners and serializes each incoming
      // HMR event. Navigation on resume discards this document and queue.
      hold = new Promise<void>(() => { /* Deliberately pending until document teardown. */ });
      setMode({ next: 'pending-update' });
      return hold;
    case 'running':
    case 'pending-update':
    case 'reloading':
      return hold;
    default: {
      const unexpected: never = mode;
      throw new Error(`Unhandled live updates mode: ${unexpected}`);
    }
    }
  }

  const toggleFor = { running: pause, paused: resume, 'pending-update': resume, reloading: resume } satisfies Record<Mode, () => void>;
  return {
    get mode() {
      return mode;
    },
    pause,
    resume,
    beforeUpdate,
    toggle() {
      toggleFor[mode]();
    },
    subscribe({ listener }: { listener: () => void }) {
      listeners.add(listener);
    },
  };
}

type PauseController = ReturnType<typeof createPauseController>;
type HotEvents = Pick<ViteHotContext, 'on'>;

function matchesFullReload({ path, pathname, base }: { path: string | undefined, pathname: string, base: string }): boolean {
  if (!path?.endsWith('.html') || path === '/index.html') {
    return true;
  }
  // Match the Vite client's page-specific HTML reload decision.
  const currentPage = decodeURI(pathname);
  const requestedPage = base + path.slice(1);
  return currentPage === requestedPage || (currentPage.endsWith('/') && currentPage + 'index.html' === requestedPage);
}

function installHotListeners({ hot, target, controller, base }: { hot: HotEvents, target: Window, controller: PauseController, base: string }): void {
  for (const event of updateEvents) {
    hot.on(event, controller.beforeUpdate);
  }
  hot.on('vite:beforeFullReload', ({ path }) => {
    if (matchesFullReload({ path, pathname: target.location.pathname, base })) {
      return controller.beforeUpdate();
    }
    return undefined;
  });
}

function createShortcutNotice({ target }: { target: Window }) {
  const notice = target.document.createElement('div');
  notice.setAttribute('role', 'status');
  const animate = target.matchMedia?.('(prefers-reduced-motion: no-preference)').matches;
  Object.assign(notice.style, {
    position: 'fixed',
    top: '50%',
    left: '50%',
    transform: 'translate(-50%, -50%)',
    zIndex: '2147483647',
    colorScheme: 'light dark',
    color: 'CanvasText',
    backgroundColor: 'Canvas',
    border: '1px solid GrayText',
    borderRadius: '.5rem',
    padding: '.65rem 1rem',
    inlineSize: 'max-content',
    maxInlineSize: 'calc(100% - 2rem)',
    textAlign: 'center',
    fontFamily: 'system-ui, sans-serif',
    fontSize: 'clamp(1.25rem, 3vw, 2rem)',
    fontWeight: '600',
    pointerEvents: 'none',
    opacity: '0',
    visibility: 'hidden',
    transition: animate ? 'opacity 180ms ease-out, visibility 180ms' : 'none',
  });
  let dismiss: number | undefined;
  return ({ mode }: { mode: Mode }) => {
    if (!notice.isConnected) {
      target.document.body.append(notice);
    }
    notice.textContent = modeLabels[mode];
    notice.style.visibility = 'visible';
    notice.style.opacity = '1';
    target.clearTimeout(dismiss);
    dismiss = target.setTimeout(() => {
      notice.style.opacity = '0';
      notice.style.visibility = 'hidden';
    }, 1600);
  };
}

function installTabControls({ target, controller }: { target: Window, controller: PauseController }) {
  const { document } = target;
  let inspectorReady = false;
  const showShortcutNotice = createShortcutNotice({ target });
  const resumeButton = document.createElement('button');
  resumeButton.type = 'button';
  resumeButton.title = `Resume live updates (${shortcut})`;
  resumeButton.setAttribute('aria-keyshortcuts', shortcut);
  Object.assign(resumeButton.style, { position: 'fixed', top: '0.75rem', right: '0.75rem', zIndex: '2147483647' });
  resumeButton.addEventListener('click', controller.resume);
  controller.subscribe({
    listener() {
      const appearance = resumeAppearance[controller.mode];
      if (inspectorReady || appearance === undefined) {
        resumeButton.remove();
        return;
      }
      resumeButton.textContent = appearance.text;
      resumeButton.disabled = appearance.disabled;
      if (!resumeButton.isConnected) {
        document.body.append(resumeButton);
      }
    },
  });

  target.addEventListener('keydown', (event) => {
    if (event.code === 'KeyH' && event.altKey && event.shiftKey && !event.ctrlKey && !event.metaKey && !event.repeat) {
      event.preventDefault();
      controller.toggle();
      if (inspectorReady) {
        showShortcutNotice({ mode: controller.mode });
      }
    }
  });

  return {
    useInspector() {
      inspectorReady = true;
      resumeButton.remove();
    },
  };
}

function getInspectorId({ target }: { target: Window }): string {
  const existing: unknown = Reflect.get(target.document, inspectorIdKey);
  if (typeof existing === 'string') {
    return existing;
  }

  // The separate DevTools window broadcasts actions to pages on this origin.
  // Keep its Inspector ID unique per document, including on non-HTTPS dev URLs.
  const nonce = target.crypto.getRandomValues(new Uint32Array(4)).join('-');
  const id = `naidan-dev-live-updates-${nonce}`;
  Object.defineProperty(target.document, inspectorIdKey, { value: id });
  return id;
}

type InspectorToolkit = Pick<typeof DevTools, 'setupDevToolsPlugin'> & {
  devtools: { hook: { on: Pick<typeof DevTools.devtools.hook.on, 'vueAppInit'> } },
  devtoolsAppRecords: { value: readonly { app?: App }[] },
};

function reportInspectorError({ error }: { error: unknown }): void {
  console.warn('Could not add the live updates controls to Vue DevTools.', error);
}

function installInspector({ kit, controller, target, onReady }: { kit: InspectorToolkit, controller: PauseController, target: Window, onReady: () => void }): void {
  const inspectorId = getInspectorId({ target });
  const registered = new WeakSet<object>();
  async function register({ app }: { app: App | undefined }): Promise<void> {
    if (!app || registered.has(app)) {
      return;
    }
    registered.add(app);
    try {
      await kit.setupDevToolsPlugin({ id: inspectorId, label: 'Dev live updates', app }, (api) => {
        api.addInspector({
          id: inspectorId,
          label: 'Live updates',
          icon: 'sync',
          actions: [
            { icon: 'pause', tooltip: 'Pause live updates in this tab', action: controller.pause },
            { icon: 'play_arrow', tooltip: 'Resume live updates in this tab', action: controller.resume },
          ],
        });
        api.on.getInspectorTree((payload) => {
          if (payload.inspectorId === inspectorId && payload.app === app) {
            payload.rootNodes = [
              { id: 'mode', label: modeLabels[controller.mode] },
              { id: 'shortcut', label: shortcutDescription },
            ];
          }
        });
        controller.subscribe({ listener: () => api.sendInspectorTree(inspectorId) });
        onReady();
      });
    } catch (error) {
      reportInspectorError({ error });
    }
  }
  kit.devtools.hook.on.vueAppInit(app => register({ app }));
  for (const { app } of kit.devtoolsAppRecords.value) {
    void register({ app });
  }
}

const hot = import.meta.hot;
if (hot && typeof window !== 'undefined' && window === window.top) {
  const controller = createPauseController({ reload: () => window.location.reload() });
  installHotListeners({ hot, target: window, controller, base: import.meta.env.BASE_URL });
  const { useInspector } = installTabControls({ target: window, controller });
  void import('virtual:naidan-dev-live-updates-vue-devtools').then(
    kit => installInspector({ kit, controller, target: window, onReady: useInspector }),
  ).catch((error: unknown) => reportInspectorError({ error }));
}

export const TEST_ONLY = {
  createPauseController,
  getInspectorId,
  installHotListeners,
  installInspector,
  installTabControls,
  matchesFullReload,
};
