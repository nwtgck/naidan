import { areEndpointsEqual, cloneEndpoint, isHttpEndpoint } from '@/01-models/endpoint';
import type { Endpoint, HttpEndpoint } from '@/01-models/types';
import type { FakeLmDebugModeStatus } from '@/features/fake-lm/runtime/fakeLmDebugMode';
import { isLoopbackModelConnectionUrl } from '@/logic/model-connection';
import { loadLmProvider } from './providerFactory';

export type ModelIdRequestMode = 'ensure' | 'reload';
type Snapshot = { modelIds: string[], checkedAt: number };
type Request = { controller: AbortController, result: Promise<string[]>, consumers: Set<object> };
type Entry = {
  endpoint: HttpEndpoint,
  fakeLmDebugModeStatus: FakeLmDebugModeStatus,
  snapshot: Snapshot | undefined,
  request: Request | undefined,
};

const entries: Entry[] = [];
const maxEntries = 32;
const maxAgeMs = 5 * 60_000;

function findEntry({ endpoint, fakeLmDebugModeStatus }: { endpoint: HttpEndpoint, fakeLmDebugModeStatus: FakeLmDebugModeStatus }): Entry | undefined {
  return entries.find(entry => entry.fakeLmDebugModeStatus === fakeLmDebugModeStatus
    && areEndpointsEqual({ left: entry.endpoint, right: endpoint }));
}

export function readCachedEndpointModelIds({ endpoint, fakeLmDebugModeStatus }: { endpoint: Endpoint, fakeLmDebugModeStatus: FakeLmDebugModeStatus }): string[] | undefined {
  const snapshot = isHttpEndpoint(endpoint) ? findEntry({ endpoint, fakeLmDebugModeStatus })?.snapshot : undefined;
  return snapshot && performance.now() - snapshot.checkedAt < maxAgeMs ? [...snapshot.modelIds] : undefined;
}

async function requestModelIds({ endpoint, fakeLmDebugModeStatus, mode, signal }: {
  endpoint: Endpoint, fakeLmDebugModeStatus: FakeLmDebugModeStatus, mode: ModelIdRequestMode, signal: AbortSignal | undefined,
}): Promise<string[]> {
  signal?.throwIfAborted();
  const provider = await loadLmProvider({ endpoint, fakeLmDebugModeStatus });
  signal?.throwIfAborted();
  const modelIds = await provider.listModelIds(endpoint.type === 'llama_cpp_browser' && mode === 'reload' ? { signal, refresh: 'reload' } : { signal });
  if (!Array.isArray(modelIds)) {
    throw new Error('The provider did not return a model ID list');
  }
  return modelIds;
}

function startRequest({ entry }: { entry: Entry }): Request {
  const controller = new AbortController();
  const request: Request = {
    controller,
    consumers: new Set(),
    result: requestModelIds({ endpoint: entry.endpoint, fakeLmDebugModeStatus: entry.fakeLmDebugModeStatus, mode: 'reload', signal: controller.signal }),
  };
  entry.request = request;
  const clear = () => {
    if (entry.request === request) {
      entry.request = undefined;
    }
  };
  void request.result.then(modelIds => {
    if (entry.request === request && !controller.signal.aborted) {
      entry.snapshot = { modelIds: [...modelIds], checkedAt: performance.now() };
    }
    clear();
  }, clear);
  return request;
}

function waitForRequest({ entry, request, signal }: { entry: Entry, request: Request, signal: AbortSignal | undefined }): Promise<string[]> {
  const consumer = {};
  request.consumers.add(consumer);
  return new Promise((resolve, reject) => {
    function release(): void {
      request.consumers.delete(consumer);
      signal?.removeEventListener('abort', abort);
    }
    function abort(): void {
      release();
      if (!request.consumers.size && entry.request === request) {
        entry.request = undefined;
        request.controller.abort();
      }
      reject(signal?.reason);
    }
    signal?.addEventListener('abort', abort, { once: true });
    void request.result.then(modelIds => {
      release();
      resolve([...modelIds]);
    }, error => {
      release();
      reject(error);
    });
  });
}

/** Called only by a surface that already has authority to request this list. */
export async function fetchEndpointModelIds({ endpoint, fakeLmDebugModeStatus, mode, signal }: {
  endpoint: Endpoint, fakeLmDebugModeStatus: FakeLmDebugModeStatus, mode: ModelIdRequestMode, signal: AbortSignal | undefined,
}): Promise<string[]> {
  signal?.throwIfAborted();
  if (!isHttpEndpoint(endpoint)) {
    return await requestModelIds({ endpoint, fakeLmDebugModeStatus, mode, signal });
  }
  const cached = findEntry({ endpoint, fakeLmDebugModeStatus });
  let entry = cached;
  if (entry === undefined) {
    if (entries.length >= maxEntries) {
      const evictable = entries.findIndex(candidate => candidate.request === undefined);
      if (evictable < 0) {
        return await requestModelIds({ endpoint, fakeLmDebugModeStatus, mode, signal });
      }
      entries.splice(evictable, 1);
    }
    const connection = cloneEndpoint({ endpoint });
    if (!isHttpEndpoint(connection)) {
      throw new Error('Expected an HTTP endpoint');
    }
    entry = { endpoint: connection, fakeLmDebugModeStatus, snapshot: undefined, request: undefined };
  } else {
    entries.splice(entries.indexOf(entry), 1);
  }
  entries.push(entry);
  if (entry.request) {
    return await waitForRequest({ entry, request: entry.request, signal });
  }
  const ttl = isLoopbackModelConnectionUrl({ url: endpoint.url }) ? 30_000 : 60_000;
  if (mode === 'ensure' && entry.snapshot && performance.now() - entry.snapshot.checkedAt < ttl) {
    return [...entry.snapshot.modelIds];
  }
  return await waitForRequest({ entry, request: startRequest({ entry }), signal });
}

export const TEST_ONLY = {
  reset() {
    for (const entry of entries) {
      entry.request?.controller.abort();
    }
    entries.length = 0;
  },
};
