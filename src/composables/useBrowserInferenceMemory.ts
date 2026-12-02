import { onScopeDispose, shallowReactive, watch, watchEffect, type Ref } from 'vue';
import type { BrowserInferenceResourceControl, BrowserInferenceResourceSnapshot } from '@/01-models/browser-inference-resources';
import type { BrowserInferenceWorkerEngine } from '@/01-models/types';

const observations = new WeakMap<BrowserInferenceResourceControl, ReturnType<typeof createObservation>>();

function createObservation({ control }: { control: BrowserInferenceResourceControl }) {
  const data = shallowReactive({
    snapshot: undefined as BrowserInferenceResourceSnapshot | undefined,
    pending: false,
    attempted: false,
  });
  let nSubscribers = 0;
  let unsubscribe: (() => void) | undefined;
  let revision = 0;
  let refreshRequested = false;
  let inventory: string | undefined;

  function update() {
    revision++;
    const status = control.getStatus();
    const loaded = control.getLoadedModels?.();
    const ids = loaded?.models?.map(model => model.resourceId) ?? loaded?.modelIds;
    const nextInventory = loaded === undefined ? undefined : JSON.stringify([loaded.loadedModelCount, ids?.toSorted()]);
    const measuredIds = data.snapshot?.models?.map(model => model.resourceId) ?? data.snapshot?.modelIds;
    const replacing = measuredIds !== undefined && control.getModelActivity?.()?.loadingModels?.some(model => measuredIds.includes(model.resourceId));
    if (status === 'idle' || status === 'unavailable' || replacing || inventory !== nextInventory) {
      data.snapshot = undefined;
      data.attempted = false;
    }
    inventory = nextInventory;
    refreshRequested = status === 'resident' && control.readMemorySnapshot !== undefined;
    void refresh({ manual: false });
  }

  async function refresh({ manual }: { manual: boolean }) {
    const read = manual ? control.inspectMemory ?? control.readMemorySnapshot : control.readMemorySnapshot;
    if (nSubscribers === 0 || data.pending || control.getStatus() !== 'resident' || !read || (!manual && !refreshRequested)) {
      return;
    }
    refreshRequested = false;
    data.pending = true;
    const observedRevision = revision;
    try {
      // Keep inference throughput unchanged. Automatic refresh reads existing
      // owner metadata only, with no GPU synchronization, readbacks or polling.
      const snapshot = await read.call(control);
      if (nSubscribers > 0 && observedRevision === revision && control.getStatus() === 'resident') {
        data.attempted = true;
        if (manual || snapshot !== undefined) {
          data.snapshot = snapshot;
        }
      }
    } catch {
      if (nSubscribers > 0 && observedRevision === revision) {
        data.attempted = true;
      }
    } finally {
      data.pending = false;
      if (refreshRequested) {
        void refresh({ manual: false });
      }
    }
  }

  return {
    data,
    refresh: () => refresh({ manual: true }),
    subscribe() {
      nSubscribers++;
      if (nSubscribers === 1) {
        // Resample on reopening even when the inventory has the same public IDs.
        data.snapshot = undefined;
        data.attempted = false;
        unsubscribe = control.subscribe({ listener: update });
        update();
      }
      return () => {
        nSubscribers--;
        if (nSubscribers === 0) {
          revision++;
          refreshRequested = false;
          unsubscribe?.();
          unsubscribe = undefined;
        }
      };
    },
  };
}

export function useBrowserInferenceMemory({ controls, enabled }: {
  controls: Partial<Record<BrowserInferenceWorkerEngine, BrowserInferenceResourceControl>>,
  enabled?: Readonly<Ref<boolean>>,
}) {
  const states = (Object.keys(controls) as BrowserInferenceWorkerEngine[]).flatMap(engine => {
    const control = controls[engine];
    if (control === undefined) {
      return [];
    }
    let observer = observations.get(control);
    if (observer === undefined) {
      observer = createObservation({ control });
      observations.set(control, observer);
    }
    return [{ engine, observer }];
  });
  const snapshots = shallowReactive<Partial<Record<BrowserInferenceWorkerEngine, BrowserInferenceResourceSnapshot>>>({});
  const pending = shallowReactive<Partial<Record<BrowserInferenceWorkerEngine, boolean>>>({});
  const attempted = shallowReactive<Partial<Record<BrowserInferenceWorkerEngine, boolean>>>({});
  watchEffect(() => {
    const active = enabled?.value ?? true;
    for (const { engine, observer } of states) {
      snapshots[engine] = active ? observer.data.snapshot : undefined;
      pending[engine] = active && observer.data.pending;
      attempted[engine] = active && observer.data.attempted;
    }
  });
  const stop = watch(() => enabled?.value ?? true, (active, _previous, onCleanup) => {
    if (active) {
      const unsubscribes = states.map(({ observer }) => observer.subscribe());
      onCleanup(() => unsubscribes.forEach(unsubscribe => unsubscribe()));
    }
  }, { immediate: true });
  onScopeDispose(stop);
  return {
    snapshots,
    pending,
    attempted,
    async refresh({ engine }: { engine: BrowserInferenceWorkerEngine }): Promise<void> {
      await states.find(entry => entry.engine === engine)?.observer.refresh();
    },
    ...((__BUILD_MODE_IS_TEST__ && {
      TEST_ONLY: {
        // Export internal state and logic used only for testing here. Do not reference these in production logic.
        // ESLint-required for useXxx return objects.
      },
    }) || {}),
  };
}

export const TEST_ONLY = {
};
