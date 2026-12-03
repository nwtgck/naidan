import { computed, shallowRef, watch, type Ref } from 'vue';
import { hostModelDirectoryRegistrationChangeEvent } from '@/logic/host-model-directories';
import type { ModelInventoryScan } from '@/features/llama-cpp-browser/model-files';
import { LlamaCppBrowserError, type ErrorCode, type LocalModel } from '@/features/llama-cpp-browser/types';
import type { HostModelInventoryIssue } from '@/features/llama-cpp-browser/runtime/host-model-store';

export type ModelInventorySource = {
  models: LocalModel[],
  hostIssues: readonly HostModelInventoryIssue[],
  error: ErrorCode | undefined,
  refreshing: boolean,
  refresh(): Promise<void>,
};

type Snapshot = { scan: ModelInventoryScan, revision: number, isStorageCurrent(): boolean, checkedAt: number };
type Listing = { controller: AbortController, promise: Promise<ModelInventoryScan>, consumers: Set<object> };
const snapshot = shallowRef<Snapshot>();
const phase = shallowRef<'idle' | 'refreshing' | 'ready' | 'failed'>('idle');
export const localModelInventoryPhase = computed(() => phase.value);
export const localModelInventoryFailed = computed(() => phase.value === 'failed' || (snapshot.value?.scan.issues.length ?? 0) > 0);
export const localModelInventoryIds = computed(() => snapshot.value?.scan.models.map(({ modelId }) => modelId));
let listing: Listing | undefined;
let retiredScan: Promise<void> = Promise.resolve();
let revision = 0;
let listening = false;
let subscribedToFiles = false;
let activeObservers = 0;
let observerLifetime: AbortController | undefined;
let autoRefreshQueued = false;
const focusRecheckMs = 30_000;

function queueRefresh(): void {
  if (!activeObservers || autoRefreshQueued || typeof document !== 'undefined' && document.hidden) {
    return;
  }
  autoRefreshQueued = true;
  queueMicrotask(() => {
    autoRefreshQueued = false;
    if (observerLifetime) {
      void readModelInventory({ signal: observerLifetime.signal, mode: 'ensure' }).catch(() => {});
    }
  });
}

function invalidate({ discard }: { discard: boolean }): void {
  revision++;
  if (discard || snapshot.value && !snapshot.value.isStorageCurrent()) {
    snapshot.value = undefined;
  }
  queueRefresh();
}

export function invalidateLocalModelInventoryStorage(): void {
  invalidate({ discard: true });
}

function listen(): void {
  if (listening) {
    return;
  }
  listening = true;
  if (typeof window === 'undefined') {
    return;
  }
  window.addEventListener(hostModelDirectoryRegistrationChangeEvent, invalidateLocalModelInventoryStorage);
  const reconcile = () => {
    if (document.hidden) {
      return;
    }
    const last = snapshot.value;
    if (last && (last.revision === revision && performance.now() - last.checkedAt >= focusRecheckMs || !last.isStorageCurrent())) {
      invalidate({ discard: false });
    } else if (last?.revision !== revision || phase.value === 'failed') {
      queueRefresh();
    }
  };
  window.addEventListener('focus', reconcile);
  document.addEventListener('visibilitychange', reconcile);
}

/** Hold a local inventory subscription only while a view can display it. */
export function useLocalModelInventoryUpdates({ enabled }: { enabled: Readonly<Ref<boolean>> }): void {
  watch(enabled, (active, _previous, onCleanup) => {
    if (!active) {
      return;
    }
    listen();
    activeObservers++;
    observerLifetime ??= new AbortController();
    queueRefresh();
    onCleanup(() => {
      activeObservers--;
      if (!activeObservers) {
        observerLifetime?.abort();
        observerLifetime = undefined;
      }
    });
  }, { immediate: true });
}

async function scanCurrentInventory({ signal }: { signal: AbortSignal }): Promise<ModelInventoryScan> {
  const { captureModelFileStorage, llamaCppBrowserModelFiles, scanModelInventory } = await import('@/features/llama-cpp-browser/model-files');
  signal.throwIfAborted();
  if (!subscribedToFiles) {
    llamaCppBrowserModelFiles.subscribeModelList({ listener: () => invalidate({ discard: false }) });
    subscribedToFiles = true;
  }
  for (;;) {
    signal.throwIfAborted();
    const requestedRevision = revision;
    const isStorageCurrent = captureModelFileStorage();
    if (!isStorageCurrent()) {
      throw new LlamaCppBrowserError({ code: 'storage-error' });
    }
    const isCurrent = () => requestedRevision === revision && isStorageCurrent();
    const scan = await scanModelInventory({ signal }).catch((error: unknown) => {
      signal.throwIfAborted();
      if (isCurrent()) {
        throw error;
      }
      return undefined;
    });
    signal.throwIfAborted();
    // Reading can itself retire a publication and emit an invalidation. Finish
    // that read, then fold all changes during it into a single follow-up read.
    if (scan === undefined || !isCurrent()) {
      continue;
    }
    snapshot.value = { scan, revision: requestedRevision, isStorageCurrent, checkedAt: performance.now() };
    return scan;
  }
}

/** All visible consumers share a scan but own their own cancellation. */
export async function readModelInventory({ signal, mode }: { signal: AbortSignal | undefined, mode: 'ensure' | 'reload' }): Promise<ModelInventoryScan> {
  signal?.throwIfAborted();
  listen();
  const known = snapshot.value;
  if (known && !known.isStorageCurrent()) {
    snapshot.value = undefined;
  } else if (mode === 'ensure' && phase.value === 'ready' && known && known.revision === revision) {
    return known.scan;
  }
  let shared = listing;
  if (!shared) {
    const controller = new AbortController();
    shared = {
      controller,
      consumers: new Set(),
      promise: retiredScan.then(() => scanCurrentInventory({ signal: controller.signal })),
    };
    listing = shared;
    phase.value = 'refreshing';
    const current = shared;
    function settle({ result }: { result: 'ready' | 'failed' }): void {
      if (listing === current) {
        listing = undefined;
        phase.value = result;
        if (result === 'ready' && snapshot.value?.revision !== revision) {
          queueRefresh();
        }
      }
    }
    void shared.promise.then(() => settle({ result: 'ready' }), () => settle({ result: 'failed' }));
  }
  const current = shared;
  const consumer = {};
  current.consumers.add(consumer);
  return new Promise((resolve, reject) => {
    function release(): void {
      signal?.removeEventListener('abort', abort);
      current.consumers.delete(consumer);
      if (!current.consumers.size && listing === current) {
        listing = undefined;
        current.controller.abort();
        phase.value = snapshot.value ? 'ready' : 'idle';
        retiredScan = current.promise.then(() => {}, () => {});
      }
    }
    function abort(): void {
      release();
      reject(signal?.reason);
    }
    signal?.addEventListener('abort', abort, { once: true });
    void current.promise.then(scan => {
      if (!signal?.aborted) {
        release();
        resolve(scan);
      }
    }, error => {
      if (!signal?.aborted) {
        release();
        reject(error);
      }
    });
  });
}

export async function listModelInventory({ signal }: { signal: AbortSignal }): Promise<LocalModel[]> {
  return (await readModelInventory({ signal, mode: 'reload' })).models;
}

export const TEST_ONLY = {
};
