import { createSharedComposable } from '@vueuse/core';
import { onScopeDispose, shallowRef, watch } from 'vue';
import { memoryBudgets, memoryEvictions } from '@/01-models/browser-inference-memory';
import type { BrowserInferenceAllocationIdentity, BrowserInferenceLoadedModel, BrowserInferenceResourceControl } from '@/01-models/browser-inference-resources';
import type { BrowserInferenceWorkerEngine } from '@/01-models/types';
import { llamaCppBrowserResources } from '@/features/llama-cpp-browser';
import { speechCppBrowserResources } from '@/features/speech-cpp-browser/resources';
import { stableDiffusionCppBrowserResources } from '@/features/stable-diffusion-cpp-browser/inference/engine';
import { subscribeModelProgress, type ModelProgress } from '@/logic/browser-inference-progress';
import { connectInferenceTabs, type TabModel } from '@/logic/browser-inference-tabs';
import { BROWSER_INFERENCE_WORKER_ENGINES, getBrowserInferenceMemoryLimits, getBrowserInferenceWorkerActualMode } from '@/logic/browser-inference-worker-config';
import { useBrowserInferenceMemory } from './useBrowserInferenceMemory';

type Controls = Record<BrowserInferenceWorkerEngine, BrowserInferenceResourceControl>;
type LocalModel = TabModel & BrowserInferenceLoadedModel & {
  key: string,
  shared: boolean,
  phase?: ModelProgress['phase'],
  percent?: number,
  speed?: number,
};
export type ActivityModel = TabModel & {
  key: string,
  modelId?: string,
  phase?: ModelProgress['phase'],
  percent?: number,
  speed?: number,
  source: 'other' | 'shared' | 'local',
  releasable: boolean,
  releasing: boolean,
  color: number,
};

function allocationKey({ allocation }: { allocation: BrowserInferenceAllocationIdentity }) {
  return JSON.stringify([allocation.runtimeId, allocation.allocationId]);
}

function observeModels({ controls }: { controls: Controls }) {
  const models = shallowRef<ActivityModel[]>([]);
  const failed = shallowRef(false);
  const local = new Map<string, LocalModel>();
  const colors = new Map<string, number>();
  const samples = new Map<string, { start: number, tokens: number, updated: number }>();
  const { snapshots } = useBrowserInferenceMemory({ controls });
  let peers: ReadonlyMap<string, TabModel[]> = new Map();
  let nextColor = 0;
  let nextId = 0;
  let disposed = false;
  const releasing = new Set<LocalModel>();
  const deferred = new Set<LocalModel>();
  let scheduled = false;
  const attempted = new Set<string>();
  let admission: { key: string, budgets: ReturnType<typeof memoryBudgets> } | undefined;
  const tabs = connectInferenceTabs({
    onChange({ peers: inventories }) {
      peers = inventories;
      schedule();
    },
  });
  onScopeDispose(() => {
    disposed = true;
    tabs.close();
  });

  function schedule() {
    if (!scheduled && !disposed) {
      scheduled = true;
      queueMicrotask(() => {
        scheduled = false;
        if (!disposed) {
          update();
        }
      });
    }
  }

  function read({ engine }: { engine: BrowserInferenceWorkerEngine }) {
    const control = controls[engine];
    const loaded = control.getLoadedModels?.();
    const activity = control.getModelActivity?.();
    const loading = activity?.loadingModels ?? [];
    const entries: readonly BrowserInferenceLoadedModel[] = loaded?.models ?? loaded?.modelIds?.map(modelId => ({ resourceId: modelId, modelId })) ?? [];
    const transient = activity?.runningModels ?? [];
    const inventory = new Map([...entries, ...loading, ...transient].map(entry => [entry.resourceId, entry]));
    const running = new Set(activity?.runningResourceIds);
    const status = control.getStatus();
    const shared = getBrowserInferenceWorkerActualMode({ engine })?.mode === 'shared';
    for (const [key, previous] of local) {
      if (previous.engine === engine && !inventory.has(previous.resourceId) && (loaded || status === 'idle' || status === 'unavailable')) {
        local.delete(key);
        samples.delete(key);
      }
    }
    for (const [resourceId, entry] of inventory) {
      const key = engine + ':' + resourceId;
      const previous = local.get(key);
      const isLoading = loading.some(model => model.resourceId === resourceId);
      const singleUse = transient.some(model => model.resourceId === resourceId);
      const busy = isLoading || singleUse || running.has(resourceId);
      const fresh = !previous || (isLoading && !previous.loading);
      const record: LocalModel = fresh ? {
        ...entry,
        engine,
        key,
        shared: shared && !singleUse,
        partial: false,
        loading: isLoading,
        busy,
        lastUsed: isLoading || busy ? Date.now() : 0,
        loadedAt: isLoading || singleUse ? Date.now() : 0,
        id: (() => {
          switch (engine) {
          case 'stableDiffusionCppBrowser': return 'image:' + resourceId;
          case 'speechCppBrowser': return shared && !singleUse ? 'speech:' + resourceId : tabs.tab + ':' + ++nextId;
          case 'llamaCppBrowser': return tabs.tab + ':' + ++nextId;
          default: return engine satisfies never;
          }
        })(),
      } : previous;
      if (previous && (busy !== previous.busy || previous.loading !== isLoading)) {
        record.lastUsed = Date.now();
      }
      record.busy = busy;
      record.loading = isLoading;
      record.shared = shared && !singleUse;
      if (!busy) {
        record.phase = undefined;
        record.speed = undefined;
        record.percent = undefined;
        samples.delete(key);
      }
      // A shared worker can announce a model while generation prevents a
      // memory snapshot. Join peer measurements by allocation, never by name.
      const identities = isLoading ? activity?.modelAllocations : loaded?.modelAllocations;
      const sharedIds = identities?.filter(value => value.resourceId === resourceId).map(allocation => allocationKey({ allocation }));
      if (sharedIds?.length) {
        const id = [...new Set(sharedIds)].sort().join(',');
        if (record.id !== id) {
          record.gpu = undefined;
          record.cpu = undefined;
          record.partial = false;
          record.id = id;
        }
        record.shared = true;
      }
      const buffers = activity?.buffers?.find(value => value.resourceId === resourceId);
      if (buffers) {
        record.gpu = buffers.gpuBytes;
        record.cpu = buffers.cpuBytes;
      }
      const snapshot = snapshots[engine];
      if (!buffers && status === 'resident' && !isLoading && snapshot) {
        const memory = snapshot.models?.find(value => value.resourceId === resourceId)?.webGpu;
        const allocations = snapshot.allocations?.filter(value => value.resourceId === resourceId);
        const ids = allocations?.map(allocation => allocationKey({ allocation })).sort();
        if (allocations?.some(allocation => allocation.cpuBytes !== undefined)) {
          record.cpu = allocations.reduce((sum, allocation) => sum + (allocation.cpuBytes ?? 0), 0);
        }
        if (ids?.length) {
          record.id = ids.join(',');
        }
        switch (memory?.status) {
        case 'measured': case 'partial':
          record.gpu = Number(memory.trackedBytes);
          record.partial = memory.status === 'partial';
          break;
        case 'not_used': record.gpu = 0;
          break;
        case 'unavailable': case 'unsupported': break;
        case undefined:
          if (engine === 'stableDiffusionCppBrowser' && entries.length === 1 && snapshot.loadedModelCount === 1 && snapshot.trackedDeviceBufferBytes !== undefined) {
            record.gpu = Number(snapshot.trackedDeviceBufferBytes);
          }
          break;
        default: throw new Error(String(memory satisfies never));
        }
      }
      local.set(key, record);
    }
    schedule();
  }

  function progress({ progress }: { progress: ModelProgress }) {
    const { engine, resourceId, completed, total, phase, allocation, gpuBytes, cpuBytes } = progress;
    const key = engine + ':' + resourceId;
    switch (phase) {
    case 'done':
      samples.delete(key);
      read({ engine });
      return;
    case 'generating': case 'loading': case 'prefill': case 'image': case 'audio': break;
    default: throw new Error(String(phase satisfies never));
    }
    if (!local.has(key)) {
      read({ engine });
    }
    const model = local.get(key);
    if (!model) {
      return;
    }
    if (gpuBytes !== undefined || cpuBytes !== undefined) {
      if (allocation) {
        model.id = allocationKey({ allocation });
      }
      model.gpu = gpuBytes;
      model.partial = progress.gpuPartial ?? false;
      model.cpu = cpuBytes;
      model.loadedAt = model.lastUsed = Date.now();
    }
    switch (phase) {
    case 'generating': {
      const now = performance.now();
      const sample = samples.get(key);
      if (!sample || completed < sample.tokens) {
        samples.set(key, { start: now, tokens: completed, updated: now });
      } else if (now - sample.updated < 250) {
        return;
      } else {
        sample.updated = now;
        model.speed = (completed - sample.tokens) * 1000 / (now - sample.start);
      }
      model.percent = undefined;
      break;
    }
    case 'loading': case 'prefill': case 'image': case 'audio':
      model.speed = undefined;
      model.percent = total > 0 ? Math.min(100, Math.round(completed * 100 / total)) : undefined;
      break;
    default: throw new Error(String(phase satisfies never));
    }
    model.phase = phase;
    schedule();
  }

  function canRelease({ model, mode }: { model: LocalModel, mode: 'selected' | 'idle' | 'automatic' }) {
    const control = controls[model.engine];
    const activity = control.getModelActivity?.();
    const status = control.getStatus();
    if (!control.releaseModel || (status !== 'resident' && status !== 'busy')) {
      return false;
    }
    switch (mode) {
    case 'selected': {
      // Match the engine resources panel. A loading placeholder or a transient
      // operation without a resident model has no individual unload command.
      const loaded = control.getLoadedModels?.();
      return !!(loaded?.models?.some(item => item.resourceId === model.resourceId) || loaded?.modelIds?.includes(model.resourceId));
    }
    case 'idle': case 'automatic':
      return !model.busy && (mode !== 'automatic' || status === 'resident')
        && !activity?.runningResourceIds?.includes(model.resourceId)
        && !activity?.loadingModels?.some(entry => entry.resourceId === model.resourceId);
    default: throw new Error(String(mode satisfies never));
    }
  }

  async function release({ keys, mode = 'idle' }: { keys: string[], mode?: 'idle' | 'automatic' | 'selected' }) {
    const automatic = mode === 'automatic';
    const targets = keys.map(key => local.get(key)).filter((model): model is LocalModel => !!model && !releasing.has(model) && !deferred.has(model));
    if (!targets.length) {
      return;
    }
    // Stop selected active work first so queued unloads do not have to wait
    // for an unrelated model's next safe boundary.
    switch (mode) {
    case 'selected': targets.sort((a, b) => Number(b.busy) - Number(a.busy));
      break;
    case 'idle': case 'automatic': break;
    default: throw new Error(String(mode satisfies never));
    }
    for (const model of targets) {
      releasing.add(model);
    }
    failed.value = false;
    schedule();
    try {
      for (const model of targets) {
        if (disposed || local.get(model.key) !== model || !canRelease({ model, mode })) {
          continue;
        }
        if (automatic) {
          attempted.add(model.id);
        }
        const result = await controls[model.engine].releaseModel?.({ resourceId: model.resourceId, ...(mode !== 'selected' && { idleOnly: true }) });
        if (!automatic && result === 'busy' && controls[model.engine].getStatus() === 'busy') {
          // A long native call can outlive the worker command deadline. Retry
          // only for this same resident when the engine next becomes idle.
          deferred.add(model);
        } else if (!automatic && (result === 'failed' || result === 'busy')) {
          failed.value = true;
        }
        read({ engine: model.engine });
      }
    } catch {
      failed.value = !automatic;
    } finally {
      for (const model of targets) {
        releasing.delete(model);
      }
      // Never loop on a failed release or a stale inventory.
      if (!disposed) {
        update({ enforce: false });
      }
    }
  }

  function update({ enforce = true } = {}) {
    const entries: TabModel[] = [];
    const byId = new Map<string, { model: TabModel, localModel?: LocalModel, owner: string }>();
    for (const model of local.values()) {
      const { id, engine, role, busy, loading, gpu, partial, cpu, lastUsed, loadedAt } = model;
      const summary = { id, engine, role, busy, loading, gpu, partial, cpu, lastUsed, loadedAt };
      // A shared LM may be visible from multiple tabs before its allocation
      // identity arrives. Never publish the public (potentially private) path.
      if (!model.shared || engine !== 'llamaCppBrowser' || !id.startsWith(tabs.tab + ':')) {
        entries.push(summary);
      }
      byId.set(id, { model: { ...summary }, localModel: model, owner: tabs.tab });
    }
    tabs.publish({ entries });
    for (const [owner, entries] of peers) {
      for (const entry of entries) {
        const known = byId.get(entry.id);
        if (!known) {
          byId.set(entry.id, { model: { ...entry }, owner });
          continue;
        }
        const { model } = known;
        model.lastUsed = Math.max(model.lastUsed, entry.lastUsed);
        model.loadedAt = Math.max(model.loadedAt, entry.loadedAt);
        model.busy ||= entry.busy;
        model.loading ||= entry.loading;
        model.partial ||= entry.partial;
        model.gpu ??= entry.gpu;
        model.cpu ??= entry.cpu;
        if (owner < known.owner) {
          known.owner = owner;
        }
      }
    }
    const all = [...byId.values()];
    for (const model of deferred) {
      if (local.get(model.key) !== model || byId.get(model.id)?.model.busy) {
        deferred.delete(model);
        continue;
      }
      const status = controls[model.engine].getStatus();
      switch (status) {
      case 'busy': break;
      case 'idle': case 'unavailable': deferred.delete(model);
        break;
      case 'resident':
        deferred.delete(model);
        void release({ keys: [model.key] });
        break;
      default: throw new Error(String(status satisfies never));
      }
    }
    const current = all.toSorted((a, b) => b.model.loadedAt - a.model.loadedAt || a.model.id.localeCompare(b.model.id))[0];
    const visible = all.map(({ model, localModel }): ActivityModel => {
      const key = localModel?.key ?? model.id;
      if (!colors.has(key)) {
        colors.set(key, nextColor++ % 3);
      }
      return {
        ...model,
        key,
        modelId: localModel?.modelId,
        color: colors.get(key) ?? 0,
        phase: localModel?.phase,
        percent: localModel?.percent,
        speed: localModel?.speed,
        source: !localModel ? 'other' : localModel.shared ? 'shared' : 'local',
        releasing: !!localModel && (releasing.has(localModel) || deferred.has(localModel)),
        releasable: !!localModel && !releasing.has(localModel) && !deferred.has(localModel) && canRelease({ model: localModel, mode: model.busy ? 'selected' : 'idle' }),
      };
    });
    for (const key of colors.keys()) {
      if (!visible.some(model => model.key === key)) {
        colors.delete(key);
      }
    }
    models.value = visible;
    if (!enforce || releasing.size || !current?.model.loadedAt) {
      return;
    }
    const key = JSON.stringify([current.model.id, current.model.loadedAt]);
    if (admission?.key !== key) {
      // A settings edit must not unload cached models until the next load.
      admission = { key, budgets: memoryBudgets({ limits: getBrowserInferenceMemoryLimits(), deviceMemory: Reflect.get(navigator, 'deviceMemory') }) };
      attempted.clear();
    }
    const victims = memoryEvictions({
      budgets: admission.budgets,
      models: all.toSorted((a, b) => a.model.id.localeCompare(b.model.id)).map(item => ({
        ...item,
        gpu: item.model.gpu,
        cpu: item.model.cpu,
        lastUsed: item.model.lastUsed,
        protected: item === current || item.model.busy,
      })),
    });
    // Recheck the inventory after each victim. A new request may have started,
    // another tab may have freed memory, or this release may have failed.
    const victim = victims.find(item => !attempted.has(item.model.id));
    if (victim?.owner === tabs.tab && victim.localModel && canRelease({ model: victim.localModel, mode: 'automatic' })) {
      void release({ keys: [victim.localModel.key], mode: 'automatic' });
    }
  }

  for (const engine of BROWSER_INFERENCE_WORKER_ENGINES) {
    onScopeDispose(controls[engine].subscribe({ listener: () => read({ engine }) }));
    watch(() => snapshots[engine], () => read({ engine }), { immediate: true });
  }
  onScopeDispose(subscribeModelProgress({ listener: progress }));
  return { models, release, failed, ...((__BUILD_MODE_IS_TEST__ && { TEST_ONLY: {} }) || {}) };
}

export const useModelActivity = createSharedComposable(() => observeModels({
  controls: {
    llamaCppBrowser: llamaCppBrowserResources,
    stableDiffusionCppBrowser: stableDiffusionCppBrowserResources,
    speechCppBrowser: speechCppBrowserResources,
  },
}));

export const TEST_ONLY = {
  observeModels,
};
