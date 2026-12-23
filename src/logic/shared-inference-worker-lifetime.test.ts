// @vitest-environment node
import { describe, expect, it, vi } from 'vitest';
import { acceptSharedWorkerConnection, openSharedWorkerConnection } from '@/utils/shared-worker-connection';
import { forceStopInferenceWorkers, inferenceWorkerState, registerInferenceWorker } from './browser-inference-worker-lifetime';
import { createSharedInferenceWorkerLifetime, trackSharedInferenceWorker } from './shared-inference-worker-lifetime';

const engine = 'llamaCppBrowser';
const identity = { engine, buildId: 'build', startupTimeoutMs: 1000 } as const;
type Api = { run(): Promise<string> };

function fixture() {
  const close = vi.fn();
  const lifetime = createSharedInferenceWorkerLifetime({ close });
  const started = Promise.withResolvers<void>();
  const result = Promise.withResolvers<string>();
  function connect() {
    const { port1, port2 } = new MessageChannel();
    const connection = acceptSharedWorkerConnection<Api>({
      port: port2,
      engine,
      buildId: identity.buildId,
      runtimeId: crypto.randomUUID(),
      roles: ['inference', 'resources'],
      createApi: () => ({
        async run() {
          started.resolve();
          return result.promise;
        },
      }),
    });
    lifetime.track({ connection });
    return Object.assign(new EventTarget(), { port: port1 });
  }
  return {
    connect,
    close,
    started: started.promise,
    [Symbol.dispose]() {
      result.resolve('done');
      lifetime.shutdown();
    },
  };
}

describe('developer worker shutdown', () => {
  it('stops from a resource port, interrupts a different tab and leaves a later worker alone', async () => {
    using runtime = fixture();
    const otherTab = await openSharedWorkerConnection<Api>({ ...identity, worker: runtime.connect(), role: 'inference' });
    const observer = await openSharedWorkerConnection<Api>({ ...identity, worker: runtime.connect(), role: 'resources' });
    trackSharedInferenceWorker({ engine, connection: observer });
    const remote = otherTab.call({ operation: ({ remote }) => remote.run() });
    const rejected = expect(remote).rejects.toMatchObject({ reason: 'retired' });
    await runtime.started;
    expect(inferenceWorkerState({ engine })).toBe('running');
    const pending = forceStopInferenceWorkers({ engine });
    expect(inferenceWorkerState({ engine })).toBe('stopping');
    expect(forceStopInferenceWorkers({ engine })).toBe(pending);
    await pending;
    await rejected;
    expect(observer.signal.aborted).toBe(true);
    expect(otherTab.signal.aborted).toBe(true);
    expect(runtime.close).toHaveBeenCalledOnce();
    expect(inferenceWorkerState({ engine })).toBe('stopped');
    await forceStopInferenceWorkers({ engine });
    using next = fixture();
    const fresh = await openSharedWorkerConnection<Api>({ ...identity, worker: next.connect(), role: 'inference' });
    trackSharedInferenceWorker({ engine, connection: fresh });
    expect(fresh.signal.aborted).toBe(false);
    expect(next.close).not.toHaveBeenCalled();
    fresh.close();
    expect(inferenceWorkerState({ engine })).toBe('stopped');
  });

  it('ignores stale or unrelated stop commands and retires all ports and workers of one engine', async () => {
    using runtime = fixture();
    using second = fixture();
    const client = await openSharedWorkerConnection<Api>({ ...identity, worker: runtime.connect(), role: 'inference' });
    trackSharedInferenceWorker({ engine, connection: client });
    const same = await openSharedWorkerConnection<Api>({ ...identity, worker: runtime.connect(), role: 'resources' });
    trackSharedInferenceWorker({ engine, connection: same });
    const another = await openSharedWorkerConnection<Api>({ ...identity, worker: second.connect(), role: 'inference' });
    trackSharedInferenceWorker({ engine, connection: another });
    const unrelated = vi.fn();
    using registration = { [Symbol.dispose]: registerInferenceWorker({ engine: 'speechCppBrowser', stop: unrelated }) };
    client.endpoint.postMessage({ type: 'naidan-inference-worker:force-stop', connectionId: same.connectionId, expiresAt: Date.now() + 10000 });
    client.endpoint.postMessage({ type: 'naidan-inference-worker:force-stop', connectionId: client.connectionId, expiresAt: Date.now() - 1 });
    const running = client.call({ operation: ({ remote }) => remote.run() });
    const stopped = expect(running).rejects.toMatchObject({ reason: 'retired' });
    await runtime.started;
    expect(runtime.close).not.toHaveBeenCalled();
    await forceStopInferenceWorkers({ engine });
    await stopped;
    expect(another.signal.aborted).toBe(true);
    expect(same.signal.aborted).toBe(true);
    expect(runtime.close).toHaveBeenCalledOnce();
    expect(second.close).toHaveBeenCalledOnce();
    expect(unrelated).not.toHaveBeenCalled();
    void registration;
  });

  it('reports a suspended SharedWorker and allows another attempt', async () => {
    using runtime = fixture();
    const client = await openSharedWorkerConnection<Api>({ ...identity, worker: runtime.connect(), role: 'inference' });
    trackSharedInferenceWorker({ engine, connection: client });
    using post = vi.spyOn(client.endpoint, 'postMessage').mockImplementationOnce(() => {});
    vi.useFakeTimers();
    using timers = { [Symbol.dispose]: () => vi.useRealTimers() };
    const failed = expect(forceStopInferenceWorkers({ engine })).rejects.toThrow('did not acknowledge');
    await vi.advanceTimersByTimeAsync(10000);
    await failed;
    expect(inferenceWorkerState({ engine })).toBe('running');
    await forceStopInferenceWorkers({ engine });
    expect(inferenceWorkerState({ engine })).toBe('stopped');
    expect(post).toHaveBeenCalled();
    void timers;
  });
});

export const TEST_ONLY = {
};
