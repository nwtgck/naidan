import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import type { HttpEndpoint } from '@/01-models/types';
import { Secret } from '@/utils/secret';
import { fetchEndpointModelIds, readCachedEndpointModelIds, TEST_ONLY } from './endpoint-model-ids';
import { loadLmProvider } from './providerFactory';

const listModelIds = vi.hoisted(() => vi.fn());
vi.mock('./providerFactory', () => ({ loadLmProvider: vi.fn(async () => ({ listModelIds })) }));
const endpoint = { type: 'openai', url: 'https://test.invalid/v1' } satisfies HttpEndpoint;
const defaults = { endpoint, signal: undefined, mode: 'ensure', fakeLmDebugModeStatus: 'disabled' } as const;

beforeEach(() => {
  vi.clearAllMocks();
  TEST_ONLY.reset();
});

afterEach(() => vi.restoreAllMocks());

it('shares requests and reuses a recent empty list, while a manual refresh contacts the provider', async () => {
  const pending = Promise.withResolvers<string[]>();
  listModelIds.mockReturnValueOnce(pending.promise).mockResolvedValueOnce(['new']);
  const first = fetchEndpointModelIds(defaults), second = fetchEndpointModelIds(defaults);
  pending.resolve([]);
  await expect(first).resolves.toEqual([]);
  await expect(second).resolves.toEqual([]);
  await expect(fetchEndpointModelIds(defaults)).resolves.toEqual([]);
  expect(listModelIds).toHaveBeenCalledOnce();
  await expect(fetchEndpointModelIds({ ...defaults, mode: 'reload' })).resolves.toEqual(['new']);
  expect(listModelIds).toHaveBeenCalledTimes(2);
});

it('preserves the preceding list when an expired list fails to refresh', async () => {
  const now = vi.spyOn(performance, 'now').mockReturnValue(0);
  listModelIds.mockResolvedValueOnce(['known']).mockRejectedValueOnce(new Error('offline'));
  await fetchEndpointModelIds(defaults);
  now.mockReturnValue(61_000);
  await expect(fetchEndpointModelIds(defaults)).rejects.toThrow('offline');
  expect(readCachedEndpointModelIds(defaults)).toEqual(['known']);
});

it('isolates two credentials, API paths, and Fake LM modes', async () => {
  const a = { ...endpoint, httpHeaders: [['Authorization', Secret.from({ value: 'a' })]] } satisfies HttpEndpoint;
  const b = { ...endpoint, httpHeaders: [['Authorization', Secret.from({ value: 'b' })]] } satisfies HttpEndpoint;
  listModelIds.mockResolvedValueOnce(['a']).mockResolvedValueOnce(['b']).mockResolvedValueOnce(['fake']).mockResolvedValueOnce(['other']);
  await expect(fetchEndpointModelIds({ ...defaults, endpoint: a })).resolves.toEqual(['a']);
  await expect(fetchEndpointModelIds({ ...defaults, endpoint: b })).resolves.toEqual(['b']);
  await expect(fetchEndpointModelIds({ ...defaults, endpoint: a, fakeLmDebugModeStatus: 'enabled' })).resolves.toEqual(['fake']);
  await expect(fetchEndpointModelIds({ ...defaults, endpoint: { ...a, url: endpoint.url + '/other' } })).resolves.toEqual(['other']);
  expect(readCachedEndpointModelIds({ ...defaults, endpoint: a })).toEqual(['a']);
  expect(loadLmProvider).toHaveBeenCalledTimes(4);
});

it('lets a consumer abort without aborting another consumer of the same list', async () => {
  const pending = Promise.withResolvers<string[]>();
  listModelIds.mockReturnValueOnce(pending.promise);
  const controller = new AbortController();
  const first = fetchEndpointModelIds({ ...defaults, signal: controller.signal });
  const second = fetchEndpointModelIds(defaults);
  const cancelled = expect(first).rejects.toMatchObject({ name: 'AbortError' });
  controller.abort();
  await cancelled;
  pending.resolve(['ready']);
  await expect(second).resolves.toEqual(['ready']);
  expect(listModelIds).toHaveBeenCalledWith({ signal: expect.objectContaining({ aborted: false }) });
});
