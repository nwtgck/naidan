import { expect, it, vi } from 'vitest';
import { createWebGpuNavigator } from '@/utils/webgpu-device-lifetime';
import { loadSpeechModel } from './core-loader';

function deviceFixture() {
  const device = { destroy: vi.fn() };
  const requestDevice = vi.fn(async () => device);
  const navigator = { gpu: { requestAdapter: vi.fn(async () => ({ requestDevice })) } };
  return { device, navigator: navigator as unknown as Pick<Navigator, 'gpu'> };
}

it('isolates overlapping speech activations and destroys each device after its own native model', async () => {
  const first = deviceFixture(), second = deviceFixture();
  const gate = Promise.withResolvers<void>();
  const release = vi.fn(async () => {});
  const dialogue = loadSpeechModel({
    signal: new AbortController().signal,
    async open({ devices }) {
      const scoped = createWebGpuNavigator({ navigator: first.navigator, observeDevice: devices.track });
      await gate.promise;
      await (await scoped!.gpu.requestAdapter())!.requestDevice();
      return { release };
    },
  });
  const recognition = await loadSpeechModel({
    signal: new AbortController().signal,
    async open({ devices }) {
      const scoped = createWebGpuNavigator({ navigator: second.navigator, observeDevice: devices.track });
      await (await scoped!.gpu.requestAdapter())!.requestDevice();
      return {
        release: async () => {
          throw new Error('native cleanup');
        },
      };
    },
  });
  gate.resolve();
  const model = await dialogue;
  await expect(recognition.release()).rejects.toThrow('native cleanup');
  expect(second.device.destroy).toHaveBeenCalledOnce();
  expect(first.device.destroy).not.toHaveBeenCalled();
  await model.release();
  expect(release).toHaveBeenCalledBefore(first.device.destroy);
  expect(first.device.destroy).toHaveBeenCalledOnce();
});

it('frees the acquired device when a model load is cancelled before returning a handle', async () => {
  const { navigator, device } = deviceFixture();
  const abort = new DOMException('Load cancelled', 'AbortError');
  await expect(loadSpeechModel({
    signal: new AbortController().signal,
    async open({ devices }) {
      const scoped = createWebGpuNavigator({ navigator, observeDevice: devices.track });
      await (await scoped!.gpu.requestAdapter())!.requestDevice();
      throw abort;
    },
  })).rejects.toBe(abort);
  expect(device.destroy).toHaveBeenCalledOnce();
});

it('frees a native handle returned while the Stop message was waiting for the worker', async () => {
  const { navigator, device } = deviceFixture();
  const controller = new AbortController();
  const release = vi.fn(async () => {});
  await expect(loadSpeechModel({
    signal: controller.signal,
    async open({ devices }) {
      const scoped = createWebGpuNavigator({ navigator, observeDevice: devices.track });
      await (await scoped!.gpu.requestAdapter())!.requestDevice();
      setTimeout(() => controller.abort(), 0);
      return { release };
    },
  })).rejects.toMatchObject({ name: 'AbortError' });
  expect(release).toHaveBeenCalledOnce();
  expect(release).toHaveBeenCalledBefore(device.destroy);
  expect(device.destroy).toHaveBeenCalledOnce();
});

export const TEST_ONLY = {
};
