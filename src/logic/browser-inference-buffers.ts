import { z } from 'zod';
import type { BrowserInferenceBuffers } from '@/01-models/browser-inference-resources';

const u64 = z.object({ kind: z.literal('u64'), abiType: z.object({ bits: z.literal(64) }) });
const callback = z.object({ returnKind: z.literal('void'), parameters: z.tuple([u64, u64]) });
const setter = z.object({
  export: z.string(),
  returnKind: z.literal('void'),
  bridge: z.literal(false),
  parameters: z.tuple([z.object({ kind: z.literal('pointer'), abiType: z.object({ bits: z.number(), callback: z.string() }) })]),
});

// Both runtimes dedicate a fresh Wasm instance to one model. Its table owns
// the callback until the instance is discarded. Never call Wasm from it.
export function observeInferenceBuffers({ core, runtime, onChange }: {
  core: {
    schema: object,
    pointerBytes: number,
    module: {
      // eslint-disable-next-line local-rules-named-args/require-named-args -- Emscripten table registration.
      addFunction(fn: (...args: (bigint | number)[]) => void, signature: string): number | bigint,
      // eslint-disable-next-line local-rules-named-args/require-named-args -- Emscripten table removal.
      removeFunction(index: number | bigint): void,
    },
  },
  runtime: 'sd' | 'speech',
  onChange: ({ buffers }: { buffers: BrowserInferenceBuffers }) => void,
}) {
  const name = runtime + '_bicore_set_buffer_callback_v1';
  const callbackName = runtime + '_bicore_buffer_callback_v1';
  const { module, schema, pointerBytes } = core;
  if (!module || !schema) {
    return undefined;
  }
  const install = Reflect.get(module, '_' + name);
  if (typeof install !== 'function') {
    return undefined;
  }
  const find = ({ field, id }: { field: string, id: string }): unknown => {
    const entries: unknown = Reflect.get(schema, field);
    return Array.isArray(entries) ? entries.find(entry => entry?.name === id) : undefined;
  };
  const fn = setter.safeParse(find({ field: 'functions', id: name })).data;
  if (!fn || fn.export !== '_' + name || fn.parameters[0].abiType.bits !== pointerBytes * 8
    || fn.parameters[0].abiType.callback !== callbackName || !callback.safeParse(find({ field: 'callbacks', id: callbackName })).success) {
    return undefined;
  }
  let current: BrowserInferenceBuffers | undefined;
  let last: BrowserInferenceBuffers | undefined;
  let reportedAt = -Infinity;
  let timer: ReturnType<typeof setTimeout> | undefined;
  let stopped = false;
  function flush() {
    clearTimeout(timer);
    timer = undefined;
    if (stopped || !current || (last?.gpuBytes === current.gpuBytes && last.cpuBytes === current.cpuBytes)) {
      return;
    }
    last = current;
    reportedAt = performance.now();
    try {
      onChange({ buffers: current });
    } catch { /* Resource observation must never interrupt inference. */ }
  }
  const index = module.addFunction((device, host) => {
    const gpuBytes = Number(device);
    const cpuBytes = Number(host);
    if (stopped || !Number.isSafeInteger(gpuBytes) || !Number.isSafeInteger(cpuBytes) || gpuBytes < 0 || cpuBytes < 0) {
      return;
    }
    current = { gpuBytes, cpuBytes };
    // Synchronous loaders cannot service timers. Publish periodically from
    // inside the call, and coalesce rapid scratch changes into a final sample.
    const delay = 80 - (performance.now() - reportedAt);
    if (delay <= 0) {
      flush();
    } else {
      timer ??= setTimeout(flush, delay);
    }
  }, 'vjj');
  try {
    install(pointerBytes === 8 ? BigInt(index) : Number(index));
  } catch (error) {
    module.removeFunction(index);
    throw error;
  }
  return {
    flush,
    stop() {
      stopped = true;
      clearTimeout(timer);
    },
  };
}

export const TEST_ONLY = {
};
