import configuration from 'virtual:speech-cpp-browser/config';
import type { BrowserInferenceBuffers, BrowserInferenceLoadedModel, BrowserInferenceResourceControl } from '@/01-models/browser-inference-resources';
import { getBrowserInferenceWorkerActualMode, getBrowserInferenceWorkerMode, setBrowserInferenceWorkerActualMode, setBrowserInferenceWorkerAvailability, subscribeBrowserInferenceWorkerState } from '@/logic/browser-inference-worker-config';
import { observeSharedInferenceWorkers } from '@/logic/shared-inference-worker-discovery';
import { speechHostedUnavailableReason } from './runtime/hosted-capability';
import { sharedSpeechResourceRole, sharedSpeechWorkerEngine, type SharedSpeechModelResource, type SharedSpeechResourceActivity, type SharedSpeechWorkerRole } from './worker/shared-protocol';

type Status = 'idle' | 'resident' | 'busy';
type ReleaseResult = Awaited<ReturnType<BrowserInferenceResourceControl['release']>>;
export type SharedSpeechModelCount = { sharedWorkerName: string, snapshot: SharedSpeechResourceActivity | undefined };
type SpeechModelState = number | SharedSpeechModelCount | undefined;
type SpeechModelActivity = { loadingModelGeneration?: number | undefined, runningModelGeneration?: number | undefined };
type Owner = {
  status: Status,
  role: SharedSpeechWorkerRole,
  models: SpeechModelState,
  activity: SpeechModelActivity,
  buffers: BrowserInferenceBuffers | undefined,
  wasmCapacityBytes: number | undefined,
  release({ modelGeneration }: { modelGeneration: number | undefined }): Promise<ReleaseResult>,
  releaseSharedModel({ request }: { request: SharedSpeechModelResource }): Promise<ReleaseResult>,
};
const owners = new Map<number, Owner>();
const listeners = new Set<() => void>();
let nextOwnerId = 0;
const modelRoles = { dialogue: 'speech_dialogue', recognition: 'speech_recognition' } as const;
type DiscoverySession = { stop: (() => void) | undefined, closeBinding: (() => void) | undefined, connecting: boolean, nextName: string | undefined };
let discovery: DiscoverySession | undefined;
let unsubscribeWorkerState: (() => void) | undefined;

function syncSharedObservation(): void {
  const engine = sharedSpeechWorkerEngine;
  if (__BUILD_MODE_IS_STANDALONE__ || configuration.kind !== 'available' || typeof SharedWorker !== 'function' || listeners.size === 0 || getBrowserInferenceWorkerMode({ engine }) !== 'shared') {
    const session = discovery;
    discovery = undefined;
    session?.stop?.();
    session?.closeBinding?.();
    return;
  }
  if (discovery !== undefined) {
    return;
  }
  const session: DiscoverySession = { stop: undefined, closeBinding: undefined, connecting: false, nextName: undefined };
  discovery = session;
  session.stop = observeSharedInferenceWorkers({
    engine,
    listener({ name, role }) {
      if (role === sharedSpeechResourceRole) {
        requestSharedObservation({ name, session });
      }
    },
  });
}

function requestSharedObservation({ name, session }: { name: string, session: DiscoverySession }): void {
  if (discovery !== session || session.closeBinding !== undefined) {
    return;
  }
  if (session.connecting) {
    session.nextName = name;
    return;
  }
  session.connecting = true;
  void attachSharedObservation({ name, session }).catch(() => undefined).finally(() => {
    session.connecting = false;
    const nextName = session.nextName;
    session.nextName = undefined;
    if (nextName !== undefined) {
      requestSharedObservation({ name: nextName, session });
    }
  });
}

async function attachSharedObservation({ name, session }: { name: string, session: DiscoverySession }): Promise<void> {
  if (__BUILD_MODE_IS_STANDALONE__) {
    return;
  }
  const { openSharedSpeechResourceBinding } = await import('./worker/hosted-transport');
  if (discovery !== session) {
    return;
  }
  const binding = await openSharedSpeechResourceBinding({ name });
  if (binding === undefined) {
    return;
  }
  if (discovery !== session || binding.signal.aborted) {
    binding.close();
    return;
  }
  const { resourceControl, signal } = binding;
  function getStatus(): Status {
    const snapshot = resourceControl.getModelCount().snapshot;
    if (signal.aborted || snapshot === undefined) {
      return 'idle';
    }
    if (snapshot.running || snapshot.dialogueLoadingModelGeneration !== undefined || snapshot.recognitionLoadingModelGeneration !== undefined) {
      return 'busy';
    }
    return snapshot.loadedModelCount > 0 ? 'resident' : 'idle';
  }
  const owner = createSpeechResourceOwner({
    role: 'dialogue',
    hasSharedControl: () => !signal.aborted,
    getModelState: resourceControl.getModelCount,
    getModelActivity: () => ({}),
    getStatus,
    stopAndRelease: resourceControl.release,
    stopAndReleaseSharedModel: resourceControl.releaseModel,
  });
  session.closeBinding = binding.close;
  const engine = sharedSpeechWorkerEngine;
  function refresh(): void {
    owner.refresh();
    const status = getStatus();
    let mode: 'shared' | undefined;
    switch (status) {
    case 'idle': mode = undefined;
      break;
    case 'resident': case 'busy': mode = 'shared';
      break;
    default: {
      const exhaustive: never = status;
      return exhaustive;
    }
    }
    setBrowserInferenceWorkerActualMode({ engine, mode, reason: undefined, owner });
  }
  const unsubscribe = resourceControl.subscribe({ listener: refresh });
  signal.addEventListener('abort', () => {
    session.closeBinding = undefined;
    unsubscribe();
    refresh();
  }, { once: true });
  setBrowserInferenceWorkerAvailability({ engine, availability: { status: 'available' } });
  refresh();
}

function publish(): void {
  for (const listener of listeners) {
    try {
      listener();
    } catch { /* Debug observers cannot interrupt speech operations. */ }
  }
}

export function createSpeechResourceOwner({ role, getStatus, hasSharedControl, getModelState, getModelActivity, getBuffers, getWasmCapacityBytes, stopAndRelease, stopAndReleaseSharedModel }: { role: SharedSpeechWorkerRole, getStatus: () => Status, hasSharedControl: () => boolean, getModelState: () => SpeechModelState, getModelActivity: () => SpeechModelActivity, getBuffers?: () => BrowserInferenceBuffers | undefined, getWasmCapacityBytes?: () => number | undefined, stopAndRelease: ({ modelGeneration }: { modelGeneration: number | undefined }) => Promise<ReleaseResult>, stopAndReleaseSharedModel: ({ request }: { request: SharedSpeechModelResource }) => Promise<ReleaseResult> }) {
  const identity = ++nextOwnerId;
  let active = 0;
  let releasing: Promise<ReleaseResult> | undefined;

  function refresh(): void {
    const status = active > 0 || releasing !== undefined ? 'busy' : getStatus();
    switch (status) {
    case 'idle':
      // A different tab can load a model again while this connection stays idle.
      if (!hasSharedControl()) {
        if (owners.delete(identity)) {
          publish();
        }
        return;
      }
      break;
    case 'busy': case 'resident': break;
    default: {
      const exhaustive: never = status;
      return exhaustive;
    }
    }
    const previous = owners.get(identity);
    const models = getModelState();
    const activity = getModelActivity();
    const buffers = getBuffers?.();
    const wasmCapacityBytes = typeof models === 'number' ? getWasmCapacityBytes?.() : undefined;
    if (previous?.status !== status || previous.models !== models || previous.activity.loadingModelGeneration !== activity.loadingModelGeneration || previous.activity.runningModelGeneration !== activity.runningModelGeneration || previous.buffers !== buffers || previous.wasmCapacityBytes !== wasmCapacityBytes) {
      owners.set(identity, { status, role, models, activity, buffers, wasmCapacityBytes, release, releaseSharedModel: stopAndReleaseSharedModel });
      publish();
    }
  }

  async function release({ modelGeneration }: { modelGeneration: number | undefined }): Promise<ReleaseResult> {
    if (modelGeneration !== undefined && getModelState() !== modelGeneration) {
      return 'idle';
    }
    if (releasing !== undefined) {
      return releasing;
    }
    // Reserve the owner before yielding to the browser or Worker.
    releasing = Promise.resolve().then(() => modelGeneration !== undefined && getModelState() !== modelGeneration ? 'idle' as const : stopAndRelease({ modelGeneration })).catch(() => 'failed' as const);
    refresh();
    try {
      return await releasing;
    } finally {
      releasing = undefined;
      refresh();
    }
  }

  return {
    refresh,
    async run<T>({ operation }: { operation: () => Promise<T> }): Promise<T> {
      active++;
      refresh();
      try {
        if (releasing !== undefined) {
          await releasing;
        }
        return await operation();
      } finally {
        active--;
        refresh();
      }
    },
  };
}

function dedicatedModelResourceId({ ownerId, modelGeneration }: { ownerId: number, modelGeneration: number }): string {
  return JSON.stringify(['dedicated', ownerId, modelGeneration]);
}

function sharedModelResourceId({ workerInstanceId, role, modelGeneration }: { workerInstanceId: string, role: SharedSpeechWorkerRole, modelGeneration: number }): string {
  return JSON.stringify([workerInstanceId, role, modelGeneration]);
}

function collectSharedWorkers() {
  const sharedWorkers = new Map<string, { sharedWorkerName: string, snapshot: SharedSpeechResourceActivity, owner: Owner }>();
  const knownNames = new Set<string>();
  const pendingNames = new Set<string>();
  for (const owner of owners.values()) {
    const { models } = owner;
    if (typeof models !== 'object') {
      continue;
    }
    const { sharedWorkerName, snapshot } = models;
    if (snapshot === undefined) {
      pendingNames.add(sharedWorkerName);
      continue;
    }
    knownNames.add(sharedWorkerName);
    const current = sharedWorkers.get(snapshot.workerInstanceId);
    if (current === undefined || snapshot.revision > current.snapshot.revision) {
      sharedWorkers.set(snapshot.workerInstanceId, { sharedWorkerName, snapshot, owner });
    }
  }
  return { sharedWorkers, pendingSnapshot: [...pendingNames].some(name => !knownNames.has(name)) };
}

function collectModels(): { model: BrowserInferenceLoadedModel, wasmCapacityBytes: number | undefined, release({ idleOnly }: { idleOnly: true | undefined }): Promise<ReleaseResult> }[] | undefined {
  const engine = sharedSpeechWorkerEngine;
  const { sharedWorkers, pendingSnapshot } = collectSharedWorkers();
  if (pendingSnapshot || (sharedWorkers.size === 0 && getBrowserInferenceWorkerMode({ engine }) === 'shared' && getBrowserInferenceWorkerActualMode({ engine })?.mode !== 'dedicated')) {
    return undefined;
  }
  const results: { model: BrowserInferenceLoadedModel, wasmCapacityBytes: number | undefined, release({ idleOnly }: { idleOnly: true | undefined }): Promise<ReleaseResult> }[] = [];
  for (const [ownerId, owner] of owners) {
    const { role, models, wasmCapacityBytes } = owner;
    if (typeof models === 'number') {
      results.push({ model: { resourceId: dedicatedModelResourceId({ ownerId, modelGeneration: models }), role: modelRoles[role] }, wasmCapacityBytes, release: () => owner.release({ modelGeneration: models }) });
    }
  }
  for (const { snapshot, owner } of sharedWorkers.values()) {
    const { workerInstanceId, dialogueModelGeneration, recognitionModelGeneration, dialogueWasmCapacityBytes, recognitionWasmCapacityBytes } = snapshot;
    const generations = { dialogue: dialogueModelGeneration, recognition: recognitionModelGeneration };
    const capacity = { dialogue: dialogueWasmCapacityBytes, recognition: recognitionWasmCapacityBytes };
    for (const role of ['dialogue', 'recognition'] as const) {
      const modelGeneration = generations[role];
      if (modelGeneration !== undefined) {
        results.push({
          model: { resourceId: sharedModelResourceId({ workerInstanceId, role, modelGeneration }), role: modelRoles[role] },
          wasmCapacityBytes: capacity[role],
          release: ({ idleOnly }) => owner.releaseSharedModel({ request: { workerInstanceId, role, modelGeneration, ...(idleOnly && { idleOnly }) } }),
        });
      }
    }
  }
  return results;
}

// Production workers are short-lived. They contribute to current usage but
// never enter the releasable model cache or share a worker with other tabs.
const productionBuffers = new Map<string, BrowserInferenceBuffers>();

export function trackSpeechProduction() {
  const resourceId = 'production:' + ++nextOwnerId;
  return {
    update({ buffers }: { buffers: BrowserInferenceBuffers }) {
      productionBuffers.set(resourceId, buffers);
      publish();
    },
    close() {
      if (productionBuffers.delete(resourceId)) {
        publish();
      }
    },
  };
}

export const speechCppBrowserResources: BrowserInferenceResourceControl = {
  getStatus() {
    let resident = false;
    for (const { status } of owners.values()) {
      switch (status) {
      case 'busy': return 'busy';
      case 'resident': resident = true;
        break;
      case 'idle': break;
      default: {
        const exhaustive: never = status;
        return exhaustive;
      }
      }
    }
    if (resident) {
      return 'resident';
    }
    return __BUILD_MODE_IS_STANDALONE__ || speechHostedUnavailableReason({ configuration }) !== undefined ? 'unavailable' : 'idle';
  },
  subscribe({ listener }) {
    listeners.add(listener);
    unsubscribeWorkerState ??= subscribeBrowserInferenceWorkerState({ listener: syncSharedObservation });
    syncSharedObservation();
    return () => {
      listeners.delete(listener);
      if (listeners.size === 0) {
        unsubscribeWorkerState?.();
        unsubscribeWorkerState = undefined;
        syncSharedObservation();
      }
    };
  },
  getLoadedModels() {
    const resources = collectModels();
    return resources === undefined ? undefined : { loadedModelCount: resources.length, models: resources.map(({ model }) => model) };
  },
  async readMemorySnapshot() {
    const models = collectModels();
    if (!models?.length || [...owners.values()].some(({ status }) => status === 'busy')) {
      return undefined;
    }
    // Shared ports can observe the same Worker. The existing model inventory
    // already counts each independently owned runtime once.
    let wasmCapacityBytes = 0;
    for (const model of models) {
      if (model.wasmCapacityBytes === undefined) {
        return undefined;
      }
      wasmCapacityBytes += model.wasmCapacityBytes;
    }
    return Number.isSafeInteger(wasmCapacityBytes) ? { wasmCapacityBytes } : undefined;
  },
  getModelActivity() {
    const loadingModels: BrowserInferenceLoadedModel[] = [];
    const runningResourceIds: string[] = [];
    const buffers: (BrowserInferenceBuffers & { resourceId: string })[] = [];
    const runningModels: BrowserInferenceLoadedModel[] = [];
    for (const [resourceId, usage] of productionBuffers) {
      runningModels.push({ resourceId });
      buffers.push({ resourceId, ...usage });
    }
    const knownSharedRoles = new Set<string>();
    const { sharedWorkers } = collectSharedWorkers();
    for (const { sharedWorkerName, snapshot } of sharedWorkers.values()) {
      const { workerInstanceId } = snapshot;
      const measured = { dialogue: snapshot.dialogueBuffers, recognition: snapshot.recognitionBuffers };
      const loaded = { dialogue: snapshot.dialogueModelGeneration, recognition: snapshot.recognitionModelGeneration };
      const loading = { dialogue: snapshot.dialogueLoadingModelGeneration, recognition: snapshot.recognitionLoadingModelGeneration };
      const running = { dialogue: snapshot.dialogueRunningModelGeneration, recognition: snapshot.recognitionRunningModelGeneration };
      for (const role of ['dialogue', 'recognition'] as const) {
        const loadingGeneration = loading[role], runningGeneration = running[role];
        const usage = measured[role];
        const modelGeneration = loaded[role] ?? loadingGeneration;
        if (usage && modelGeneration !== undefined) {
          buffers.push({ resourceId: sharedModelResourceId({ workerInstanceId, role, modelGeneration }), ...usage });
        }
        if (loaded[role] !== undefined || loadingGeneration !== undefined) {
          knownSharedRoles.add(JSON.stringify([sharedWorkerName, role]));
        }
        if (loadingGeneration !== undefined) {
          loadingModels.push({ resourceId: sharedModelResourceId({ workerInstanceId, role, modelGeneration: loadingGeneration }), role: modelRoles[role] });
        }
        if (runningGeneration !== undefined) {
          runningResourceIds.push(sharedModelResourceId({ workerInstanceId, role, modelGeneration: runningGeneration }));
        }
      }
    }
    for (const [ownerId, { role, models, activity, buffers: usage }] of owners) {
      const { loadingModelGeneration, runningModelGeneration } = activity;
      const modelGeneration = models ?? loadingModelGeneration;
      if (usage && typeof modelGeneration === 'number') {
        buffers.push({ resourceId: dedicatedModelResourceId({ ownerId, modelGeneration }), ...usage });
      }
      const sharedWorkerName = typeof models === 'object' ? models.sharedWorkerName : undefined;
      if (loadingModelGeneration !== undefined && !knownSharedRoles.has(JSON.stringify([sharedWorkerName, role]))) {
        loadingModels.push({ resourceId: dedicatedModelResourceId({ ownerId, modelGeneration: loadingModelGeneration }), role: modelRoles[role] });
      }
      if (runningModelGeneration !== undefined && sharedWorkerName === undefined) {
        runningResourceIds.push(dedicatedModelResourceId({ ownerId, modelGeneration: runningModelGeneration }));
      }
    }
    return { loadingModels, runningResourceIds, ...(buffers.length && { buffers }), ...(runningModels.length && { runningModels }) };
  },
  async releaseModel({ resourceId, idleOnly }) {
    const resource = collectModels()?.find(({ model }) => model.resourceId === resourceId);
    try {
      return await resource?.release({ idleOnly }) ?? 'idle';
    } catch {
      return 'failed';
    }
  },
  async release() {
    const activeOwners: Owner[] = [];
    const sharedWorkers = new Set<string>();
    for (const owner of owners.values()) {
      if (typeof owner.models === 'object') {
        if (sharedWorkers.has(owner.models.sharedWorkerName)) {
          continue;
        }
        sharedWorkers.add(owner.models.sharedWorkerName);
      }
      activeOwners.push(owner);
    }
    const results = await Promise.all(activeOwners.map(owner => owner.release({ modelGeneration: undefined })));
    if (results.includes('failed')) {
      return 'failed';
    }
    if (results.includes('busy')) {
      return 'busy';
    }
    return results.includes('released') ? 'released' : 'idle';
  },
};

export const TEST_ONLY = {
};
