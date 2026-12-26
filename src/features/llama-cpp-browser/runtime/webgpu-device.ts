import type { Core } from './core';

// The browser runtime exposes a single WebGPU adapter. ggml looks up an exact
// type and can register an integrated adapter separately.
export async function findWebGpuDevice({ core }: {
  core: Pick<Core, 'constant'> & { api: Pick<Core['api'], 'ggml_backend_dev_by_type'> },
}) {
  const device = await core.api.ggml_backend_dev_by_type(core.constant({ name: 'GGML_BACKEND_DEVICE_TYPE_GPU' }));
  if (device !== 0n) {
    return device;
  }
  return core.api.ggml_backend_dev_by_type(core.constant({ name: 'GGML_BACKEND_DEVICE_TYPE_IGPU' }));
}

// Device names can include an adapter index. Initialize the same device that
// startup and tensor placement select without relying on its display name.
export async function initWebGpuBackend({ core }: { core: Core }): ReturnType<Core['api']['ggml_backend_dev_init']> {
  const device = await findWebGpuDevice({ core });
  return device === 0n ? 0n : core.api.ggml_backend_dev_init(device, 0n);
}

export const TEST_ONLY = {
};
