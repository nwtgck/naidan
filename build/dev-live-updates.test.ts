// @vitest-environment jsdom
import type { DevToolsHook } from '@vue/devtools-kit';
import { readFileSync } from 'node:fs';
import { createServer as createHttpServer } from 'node:http';
import { setImmediate } from 'node:timers/promises';
import { runInNewContext } from 'node:vm';
import { createServer, resolveConfig } from 'vite';
import { expect, it, vi } from 'vitest';
import { createApp, h } from 'vue';
import { TEST_ONLY } from './dev-live-updates-client';
import { createDevLiveUpdatesPlugin } from './dev-live-updates';

const { createPauseController, getInspectorId, installHotListeners, installInspector, installTabControls, matchesFullReload } = TEST_ONLY;

it('resumes an unmodified tab without refreshing and keeps other tabs independent', () => {
  const reload = vi.fn();
  const first = createPauseController({ reload });
  const secondReload = vi.fn();
  const second = createPauseController({ reload: secondReload });

  first.pause();
  expect(second.mode).toBe('running');
  expect(second.beforeUpdate()).toBeUndefined();
  first.resume();
  expect(first.mode).toBe('running');
  expect(reload).not.toHaveBeenCalled();

  second.pause();
  const queued = second.beforeUpdate();
  expect(queued).toBeInstanceOf(Promise);
  expect(second.beforeUpdate()).toBe(queued);
  second.resume();
  second.resume();
  expect(second.mode).toBe('reloading');
  expect(secondReload).toHaveBeenCalledTimes(1);
  expect(second.beforeUpdate()).toBe(queued);
  expect(first.beforeUpdate()).toBeUndefined();
});

it('keeps the hold and reload independent of a failing status display', () => {
  const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
  using _dispose = { [Symbol.dispose]: () => warn.mockRestore() };
  const reload = vi.fn();
  const controller = createPauseController({ reload });
  controller.subscribe({
    listener() {
      throw new Error('devtools unavailable');
    },
  });
  const statusDisplay = vi.fn();
  controller.subscribe({ listener: statusDisplay });

  controller.pause();
  expect(controller.beforeUpdate()).toBeInstanceOf(Promise);
  controller.resume();
  expect(statusDisplay).toHaveBeenCalledTimes(3);
  expect(reload).toHaveBeenCalledTimes(1);
});

it('uses the same pause and resume controls on a page without Vue', () => {
  const target = document.body.appendChild(document.createElement('iframe')).contentWindow!;
  const reload = vi.fn();
  const controller = createPauseController({ reload });
  installTabControls({ target, controller });
  expect(target.document.querySelector('button')).toBeNull();

  const key = new KeyboardEvent('keydown', { code: 'KeyH', altKey: true, shiftKey: true, cancelable: true });
  expect(target.dispatchEvent(key)).toBe(false);
  expect(target.document.querySelector('button')?.textContent).toBe('Resume live updates');
  expect(target.document.querySelector('[role="status"]')).toBeNull();
  controller.beforeUpdate();
  const button = target.document.querySelector('button');
  expect(button?.textContent).toBe('Resume and reload');
  button?.click();
  expect(reload).toHaveBeenCalledTimes(1);
  expect(button?.disabled).toBe(true);
  document.querySelector('iframe')?.remove();
});

it('routes Vue DevTools actions only to the Inspector of the addressed document', async () => {
  const kit = await import('@vue/devtools-kit');
  const { functions } = await import('@vue/devtools-core');
  kit.devtools.init();
  const app = createApp({ render: () => h('div') });
  const root = document.body.appendChild(document.createElement('div'));
  const frame = document.body.appendChild(document.createElement('iframe'));
  const target = frame.contentWindow!;
  using _dispose = {
    [Symbol.dispose]() {
      app.unmount();
      root.remove();
      frame.remove();
    },
  };
  app.mount(root);
  await setImmediate();
  if (!kit.devtoolsAppRecords.value.some(record => record.app === app)) {
    // In jsdom the renderer may not see the hook on the browser window.
    // Supply Vue's app notification to the real DevTools plugin API.
    const hook: DevToolsHook = Reflect.get(window, '__VUE_DEVTOOLS_GLOBAL_HOOK__');
    hook.emit(kit.DevToolsHooks.APP_INIT, app, app.version, {});
    await vi.waitFor(() => expect(kit.devtoolsAppRecords.value.some(record => record.app === app)).toBe(true));
  }

  const reload = vi.fn();
  const controller = createPauseController({ reload });
  const inspectorId = getInspectorId({ target });
  const otherInspectorId = getInspectorId({ target: window });
  expect(inspectorId).not.toBe(otherInspectorId);
  expect(getInspectorId({ target })).toBe(inspectorId);
  expect(getInspectorId({ target: window })).toBe(otherInspectorId);
  const { useInspector } = installTabControls({ target, controller });
  const onReady = vi.fn(useInspector);
  controller.pause();
  const resumeButton = () => target.document.querySelector('button[aria-keyshortcuts="Alt+Shift+H"]');
  expect(resumeButton()?.textContent).toBe('Resume live updates');
  installInspector({ kit, controller, target, onReady });
  await vi.waitFor(() => expect(onReady).toHaveBeenCalledTimes(1));
  expect(kit.getInspectorActions(inspectorId)).toHaveLength(2);
  kit.setActiveAppRecord(kit.devtoolsAppRecords.value.find(record => record.app === app)!);
  expect(await kit.devtools.ctx.api.getInspectorTree({ inspectorId, filter: '' })).toContainEqual({
    id: 'shortcut',
    label: 'Alt+Shift+H (Option+Shift+H on Mac)',
  });
  expect(resumeButton()).toBeNull();
  expect(controller.mode).toBe('paused');
  const timer = vi.spyOn(target, 'setTimeout');
  using _restoreTimer = { [Symbol.dispose]: () => timer.mockRestore() };
  const pressShortcut = () => target.dispatchEvent(new KeyboardEvent('keydown', { code: 'KeyH', altKey: true, shiftKey: true }));
  pressShortcut();
  expect(controller.mode).toBe('running');
  const notice = target.document.querySelector<HTMLElement>('[role="status"]');
  expect(notice?.textContent).toBe('Live updates on');
  pressShortcut();
  expect(controller.mode).toBe('paused');
  expect(notice?.textContent).toBe('Live updates paused');
  expect(notice?.style.opacity).toBe('1');
  const [dismiss, delay] = timer.mock.calls.at(-1)!;
  expect(delay).toBe(1600);
  if (typeof dismiss === 'function') {
    dismiss();
  }
  expect(notice?.style.opacity).toBe('0');
  expect(notice?.style.visibility).toBe('hidden');
  pressShortcut();
  expect(controller.mode).toBe('running');

  functions.callInspectorAction(otherInspectorId, 0);
  expect(controller.mode).toBe('running');
  functions.callInspectorAction(inspectorId, 0);
  expect(controller.mode).toBe('paused');
  expect(resumeButton()).toBeNull();
  expect(controller.beforeUpdate()).toBeInstanceOf(Promise);
  functions.callInspectorAction(otherInspectorId, 1);
  expect(reload).not.toHaveBeenCalled();
  functions.callInspectorAction(inspectorId, 1);
  expect(reload).toHaveBeenCalledTimes(1);
  await kit.callInspectorUpdatedHook.flush();
});

it('contains both sync and async failures when DevTools registers a later app', async () => {
  const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
  using _dispose = { [Symbol.dispose]: () => warn.mockRestore() };
  const syncFailure = new Error('synchronous registration failure');
  const asyncFailure = new Error('asynchronous registration failure');
  const setupDevToolsPlugin = vi.fn()
    .mockImplementationOnce(() => {
      throw syncFailure;
    })
    .mockRejectedValueOnce(asyncFailure);
  const vueAppInit = vi.fn<Parameters<typeof installInspector>[0]['kit']['devtools']['hook']['on']['vueAppInit']>();
  const kit = { devtools: { hook: { on: { vueAppInit } } }, devtoolsAppRecords: { value: [] }, setupDevToolsPlugin };
  const reload = vi.fn();
  const controller = createPauseController({ reload });
  const onReady = vi.fn();
  installInspector({ kit, controller, target: window, onReady });

  const register = vueAppInit.mock.calls[0]![0];
  const app = createApp({ render: () => h('div') });
  const nextApp = createApp({ render: () => h('div') });
  await expect(register(app, app.version, {})).resolves.toBeUndefined();
  await expect(register(nextApp, nextApp.version, {})).resolves.toBeUndefined();
  expect(warn).toHaveBeenCalledWith('Could not add the live updates controls to Vue DevTools.', syncFailure);
  expect(warn).toHaveBeenCalledWith('Could not add the live updates controls to Vue DevTools.', asyncFailure);
  expect(onReady).not.toHaveBeenCalled();
  controller.pause();
  expect(controller.beforeUpdate()).toBeInstanceOf(Promise);
  controller.resume();
  expect(reload).toHaveBeenCalledTimes(1);
});

it.each([
  { path: undefined, pathname: '/chat', base: '/', matches: true },
  { path: '*', pathname: '/chat', base: '/', matches: true },
  { path: '/index.html', pathname: '/chat', base: '/', matches: true },
  { path: '/examples/plain/index.html', pathname: '/chat', base: '/', matches: false },
  { path: '/examples/plain/index.html', pathname: '/tools/examples/plain/index.html', base: '/tools/', matches: true },
  { path: '/examples/plain/index.html', pathname: '/tools/examples/plain/', base: '/tools/', matches: true },
  { path: '/notes/with spaces.html', pathname: '/tools/notes/with%20spaces.html', base: '/tools/', matches: true },
])('matches Vite full-reload targeting for $path from $pathname', ({ path, pathname, base, matches }) => {
  expect(matchesFullReload({ path, pathname, base })).toBe(matches);
});

it('injects the same controller into development HTML only', async () => {
  const plugin = createDevLiveUpdatesPlugin();
  const server = await createServer({
    configFile: false,
    base: './',
    plugins: [plugin],
    optimizeDeps: { noDiscovery: true },
    server: { middlewareMode: true, watch: null, ws: { server: createHttpServer() } },
  });
  await using _dispose = { [Symbol.asyncDispose]: () => server.close() };
  const app = await server.transformIndexHtml('/index.html', '<html><head></head><body id="app"></body></html>');
  const plainPage = await server.transformIndexHtml('/examples/plain/index.html', '<html><head></head><body></body></html>');
  const clientUrl = '/@id/virtual:naidan-dev-live-updates';
  expect(app).toContain(`src="${clientUrl}"`);
  expect(plainPage).toContain(`src="${clientUrl}"`);
  // The HTTP transform middleware unwraps /@id/ before calling this API.
  const client = await server.transformRequest(clientUrl.slice('/@id/'.length));
  expect(client?.code).toContain('vite:ws:disconnect');
  expect(client?.code).toContain('@vue/devtools-kit');
  const production = await resolveConfig({ configFile: false, plugins: [plugin] }, 'build');
  expect(production.plugins.map(item => item.name)).not.toContain(plugin.name);
});

// Exercise the installed browser client in a Node VM. Its listener/queue
// semantics are the relevant contract, with no browser or GPU involved.
const viteClient = readFileSync(new URL('../client/client.mjs', import.meta.resolve('vite')), 'utf8');

function section({ start, end }: { start: string, end: string }): string {
  const first = viteClient.indexOf(start);
  const last = viteClient.indexOf(end, first + start.length);
  expect(first).toBeGreaterThanOrEqual(0);
  expect(last).toBeGreaterThan(first);
  return viteClient.slice(first, last);
}

it.each([
  { event: 'vite:beforeUpdate', payload: { type: 'update', updates: [{ type: 'js-update' }] } },
  { event: 'vite:beforeFullReload', payload: { type: 'full-reload', path: '*' } },
  { event: 'vite:beforePrune', payload: { type: 'prune', paths: ['/app.ts'] } },
  { event: 'vite:ws:disconnect', payload: { type: 'custom', event: 'vite:ws:disconnect', data: { webSocket: { url: 'ws://localhost/vite' } } } },
] as const)('preserves the current document when Vite sends $event', async ({ event, payload }) => {
  const reload = vi.fn();
  const applyUpdate = vi.fn();
  const prunePaths = vi.fn();
  const ping = vi.fn();
  const controller = createPauseController({ reload });
  const notify = section({ start: 'async notifyListeners(event, data)', end: '\n\tsend(payload)' });
  const handler = section({ start: 'async function handleMessage(payload)', end: 'const enableOverlay' });
  const queue = section({ start: 'function createHMRHandler(handler)', end: '//#endregion\n' });
  const customListenersMap = new Map<string, unknown>();
  installHotListeners({
    hot: {
      on(key, callback) {
        customListenersMap.set(key, [callback]);
      },
    },
    controller,
    target: window,
    base: '/',
  });
  const hot = {
    customListenersMap,
    queueUpdate: applyUpdate,
    prunePaths,
  };
  const current = {
    hmrClient: hot,
    hasDocument: true,
    clearOverlayOrReloadOnFirstUpdate: () => 'continue',
    pageReload: reload,
    location: { reload },
    waitForSuccessfulPing: ping,
    willUnload: false,
    console: { log: vi.fn(), debug: vi.fn() },
    URL,
    _defineProperty: Reflect.set,
  };
  const client = runInNewContext(`\
    hmrClient.notifyListeners = ({${notify}}).notifyListeners;
    ${handler}
    ${queue}
    createHMRHandler(handleMessage);
  `, current) as (message: unknown) => Promise<void>;

  controller.pause();
  void client(payload);
  void client({ type: 'update', updates: [{ type: 'js-update' }] });
  await setImmediate();
  expect(hot.customListenersMap.has(event)).toBe(true);
  expect(controller.mode).toBe('pending-update');
  expect(reload).not.toHaveBeenCalled();
  expect(applyUpdate).not.toHaveBeenCalled();
  expect(prunePaths).not.toHaveBeenCalled();
  expect(ping).not.toHaveBeenCalled();

  controller.resume();
  await setImmediate();
  expect(reload).toHaveBeenCalledTimes(1);
  expect(applyUpdate).not.toHaveBeenCalled();
  expect(prunePaths).not.toHaveBeenCalled();
  expect(ping).not.toHaveBeenCalled();
});
