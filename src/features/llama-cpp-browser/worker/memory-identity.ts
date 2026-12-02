import type { BrowserInferenceAllocationIdentity } from '@/01-models/browser-inference-resources';

let runtimeId: string | undefined;
let nextAllocation = 0;

function createRuntimeId(): string {
  try {
    if (typeof globalThis.crypto?.randomUUID === 'function') {
      return globalThis.crypto.randomUUID();
    }
    if (typeof globalThis.crypto?.getRandomValues === 'function') {
      const words = globalThis.crypto.getRandomValues(new Uint32Array(4));
      return Array.from(words, word => word.toString(16).padStart(8, '0')).join('');
    }
  } catch { /* This display identity must not prevent model loading. */ }
  // The ID only joins local display telemetry. It grants no runtime access.
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2)}-${Math.random().toString(36).slice(2)}`;
}

export function getMemoryRuntimeId(): string {
  return runtimeId ??= createRuntimeId();
}

export function createMemoryAllocationIdentity(): BrowserInferenceAllocationIdentity {
  return { runtimeId: getMemoryRuntimeId(), allocationId: String(++nextAllocation) };
}

export const TEST_ONLY = {
  createRuntimeId,
};
