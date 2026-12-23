import { memoryLimitsSchema } from '@/01-models/browser-inference-memory';
import type { BrowserInferenceMemoryLimits, BrowserInferenceWorkerEngine, BrowserInferenceWorkerMode, BrowserInferenceWorkerModes, LlamaCppBrowserModelPlacement, LlamaCppBrowserSettings } from '@/01-models/types';
import { maxResidentModelsSchema } from '@/features/llama-cpp-browser/types';

export const BROWSER_INFERENCE_WORKER_ENGINES = ['llamaCppBrowser', 'stableDiffusionCppBrowser', 'speechCppBrowser'] as const satisfies readonly BrowserInferenceWorkerEngine[];
export const DEFAULT_LLAMA_CPP_BROWSER_MODEL_PLACEMENT = 'per_engine' satisfies LlamaCppBrowserModelPlacement;

export type BrowserInferenceWorkerUnavailableReason = 'standalone' | 'missing-api' | 'not-implemented' | 'startup-failed';

export type BrowserInferenceWorkerAvailability =
  | { readonly status: 'available' }
  | { readonly status: 'unavailable', readonly reason: BrowserInferenceWorkerUnavailableReason };

type ActualWorkerMode = {
  readonly mode: BrowserInferenceWorkerMode,
  readonly reason: BrowserInferenceWorkerUnavailableReason | undefined,
};

let preferredMemoryLimits: BrowserInferenceMemoryLimits | undefined;

export function getBrowserInferenceMemoryLimits(): BrowserInferenceMemoryLimits | undefined {
  return preferredMemoryLimits;
}

let preferredModes: BrowserInferenceWorkerModes = {};
let preferredModelPlacement: LlamaCppBrowserModelPlacement | undefined;
let preferredMaxResidentModels: LlamaCppBrowserSettings['maxResidentModels'];
const availabilityByEngine = new Map<BrowserInferenceWorkerEngine, BrowserInferenceWorkerAvailability>();
const defaultModeOwner = {};
const actualModesByEngine = new Map<BrowserInferenceWorkerEngine, Map<object, ActualWorkerMode>>();
const listeners = new Set<() => void>();

function notify(): void {
  for (const listener of listeners) {
    listener();
  }
}

export function setBrowserInferenceWorkerPreferences({ modes, modelPlacement, maxResidentModels, memoryLimits }: {
  memoryLimits?: BrowserInferenceMemoryLimits,
  modes: BrowserInferenceWorkerModes | undefined,
  modelPlacement: LlamaCppBrowserModelPlacement | undefined,
  maxResidentModels?: LlamaCppBrowserSettings['maxResidentModels'],
}): void {
  preferredMemoryLimits = memoryLimitsSchema.safeParse(memoryLimits).data;
  preferredMaxResidentModels = maxResidentModelsSchema.safeParse(maxResidentModels).data;
  if (modelPlacement === preferredModelPlacement && BROWSER_INFERENCE_WORKER_ENGINES.every(engine => modes?.[engine] === preferredModes[engine])) {
    return;
  }
  preferredModelPlacement = modelPlacement;
  // Keep explicit choices separate from defaults that depend on this environment.
  preferredModes = { ...modes };
  notify();
}

export function canShareBrowserInferenceWorker({ availability }: { availability: BrowserInferenceWorkerAvailability }): boolean {
  // A failed startup can be retried. Keep the preference while the current
  // request uses a dedicated worker.
  switch (availability.status) {
  case 'available': return true;
  case 'unavailable': return availability.reason === 'startup-failed';
  default: {
    const exhaustive: never = availability;
    return exhaustive;
  }
  }
}

export function defaultBrowserInferenceWorkerMode({ availability }: { availability: BrowserInferenceWorkerAvailability }): BrowserInferenceWorkerMode {
  return canShareBrowserInferenceWorker({ availability }) ? 'shared' : 'dedicated';
}

export function getBrowserInferenceWorkerMode({ engine }: { engine: BrowserInferenceWorkerEngine }): BrowserInferenceWorkerMode {
  return preferredModes[engine] ?? defaultBrowserInferenceWorkerMode({ availability: getBrowserInferenceWorkerAvailability({ engine }) });
}

export function getLlamaCppBrowserModelPlacementPreference(): LlamaCppBrowserModelPlacement | undefined {
  return preferredModelPlacement;
}

export function getLlamaCppBrowserMaxResidentModelsPreference(): LlamaCppBrowserSettings['maxResidentModels'] {
  return preferredMaxResidentModels;
}

export function getBrowserInferenceWorkerAvailability({ engine }: { engine: BrowserInferenceWorkerEngine }): BrowserInferenceWorkerAvailability {
  if (__BUILD_MODE_IS_STANDALONE__) {
    return { status: 'unavailable', reason: 'standalone' };
  }
  if (typeof SharedWorker !== 'function') {
    return { status: 'unavailable', reason: 'missing-api' };
  }
  return availabilityByEngine.get(engine) ?? { status: 'available' };
}

export function setBrowserInferenceWorkerAvailability({ engine, availability }: { engine: BrowserInferenceWorkerEngine, availability: BrowserInferenceWorkerAvailability }): void {
  const previous = availabilityByEngine.get(engine);
  if (previous !== undefined && availability.status === previous.status) {
    const reason = 'reason' in availability ? availability.reason : undefined;
    const previousReason = 'reason' in previous ? previous.reason : undefined;
    if (reason === previousReason) {
      return;
    }
  }
  availabilityByEngine.set(engine, availability);
  notify();
}

export function getBrowserInferenceWorkerActualMode({ engine }: { engine: BrowserInferenceWorkerEngine }): {
  readonly mode: BrowserInferenceWorkerMode | 'mixed',
  readonly reason: BrowserInferenceWorkerUnavailableReason | undefined,
} | undefined {
  const bindings = actualModesByEngine.get(engine);
  if (bindings === undefined) {
    return undefined;
  }
  let mode: BrowserInferenceWorkerMode | 'mixed' | undefined;
  let reason: BrowserInferenceWorkerUnavailableReason | undefined;
  for (const binding of bindings.values()) {
    mode = mode === undefined || mode === binding.mode ? binding.mode : 'mixed';
    reason ??= binding.reason;
  }
  return mode === undefined ? undefined : { mode, reason };
}

export function setBrowserInferenceWorkerActualMode({ engine, mode, reason, owner }: { engine: BrowserInferenceWorkerEngine, mode: BrowserInferenceWorkerMode | undefined, reason: BrowserInferenceWorkerUnavailableReason | undefined, owner?: object }): void {
  const ownerKey = owner ?? defaultModeOwner;
  const bindings = actualModesByEngine.get(engine);
  if (mode === undefined) {
    if (!bindings?.delete(ownerKey)) {
      return;
    }
    if (bindings.size === 0) {
      actualModesByEngine.delete(engine);
    }
    notify();
    return;
  }
  const previous = bindings?.get(ownerKey);
  if (mode === previous?.mode && reason === previous.reason) {
    return;
  }
  const current = bindings ?? new Map<object, ActualWorkerMode>();
  current.set(ownerKey, { mode, reason });
  actualModesByEngine.set(engine, current);
  notify();
}

export function subscribeBrowserInferenceWorkerState({ listener }: { listener: () => void }): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export const TEST_ONLY = {
};
