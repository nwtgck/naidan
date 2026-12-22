/** Keep native receivers for WebIDL brand checks, accessors, event properties
 * and unwrapped methods. Only this facade is changed, never browser prototypes. */
export function webGpuFacade<T extends object>({ target, overrides }: { target: T, overrides: Partial<T> }): T {
  const methods = new Map<PropertyKey, { original: unknown, bound: unknown }>();
  return new Proxy(target, {
    get(_target, key) {
      if (Object.prototype.hasOwnProperty.call(overrides, key)) {
        return Reflect.get(overrides, key);
      }
      const value: unknown = Reflect.get(target, key, target);
      if (typeof value !== 'function') {
        return value;
      }
      let entry = methods.get(key);
      if (!entry || entry.original !== value) {
        entry = { original: value, bound: value.bind(target) };
        methods.set(key, entry);
      }
      return entry.bound;
    },
    set(_target, key, value) {
      return Reflect.set(target, key, value, target);
    },
  });
}

/** Scope WebGPU acquisition to one factory without changing any browser globals. */
export function createWebGpuNavigator({ navigator, observeDevice }: {
  navigator: Pick<Navigator, 'gpu'> | undefined,
  observeDevice: ({ device, adapter, gpu }: { device: GPUDevice, adapter: GPUAdapter, gpu: GPU }) => GPUDevice,
}): Pick<Navigator, 'gpu'> | undefined {
  if (!navigator?.gpu) {
    return navigator;
  }
  const gpu = navigator.gpu;
  // Snapshot the entry point before a caller installs this scoped facade into
  // its dedicated Worker. Looking it up again would recurse into that hook.
  const requestAdapter = gpu.requestAdapter.bind(gpu);
  return webGpuFacade({
    target: navigator,
    overrides: {
      gpu: webGpuFacade({
        target: gpu,
        overrides: {
          async requestAdapter(options) {
            const adapter = await requestAdapter(options);
            if (!adapter) {
              return adapter;
            }
            return webGpuFacade({
              target: adapter,
              overrides: {
                async requestDevice(descriptor) {
                  const device = await adapter.requestDevice(descriptor);
                  return observeDevice({ device, adapter, gpu });
                },
              },
            });
          },
        },
      }),
    },
  });
}

/** A module can request devices at any point after startup. Do not rely on
 * collection of the Wasm heap or device.lost callbacks to free GPU resources. */
export function createWebGpuDeviceLifetime() {
  const devices = new Set<GPUDevice>();
  let retired = false;
  return {
    track({ device }: { device: GPUDevice }): GPUDevice {
      if (retired) {
        device.destroy();
        throw new Error('The WebGPU runtime has already been released');
      }
      devices.add(device);
      return device;
    },
    destroy(): void {
      retired = true;
      for (const device of devices) {
        device.destroy();
      }
      devices.clear();
    },
  };
}

export const TEST_ONLY = {
};
