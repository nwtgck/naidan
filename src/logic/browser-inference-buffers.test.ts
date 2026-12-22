import { expect, it, vi } from 'vitest';
import { observeInferenceBuffers } from './browser-inference-buffers';

function fixture({ runtime, pointerBytes }: { runtime: 'speech' | 'sd', pointerBytes: 4 | 8 }) {
  const name = runtime + '_bicore_set_buffer_callback_v1';
  const callback = runtime + '_bicore_buffer_callback_v1';
  const size = { kind: 'u64', abiType: { bits: 64 } };
  const install = vi.fn();
  const addFunction = vi.fn<Parameters<typeof observeInferenceBuffers>[0]['core']['module']['addFunction']>(() => 14);
  const core = {
    pointerBytes,
    module: { ['_' + name]: install, addFunction, removeFunction: vi.fn() },
    schema: {
      functions: [{ name, export: '_' + name, bridge: false, returnKind: 'void', parameters: [{ kind: 'pointer', abiType: { callback, bits: pointerBytes * 8 } }] }],
      callbacks: [{ name: callback, returnKind: 'void', parameters: [size, size] }],
    },
  };
  return { core, install, addFunction };
}

it.each([{ runtime: 'speech', pointerBytes: 4 }, { runtime: 'sd', pointerBytes: 8 }] as const)('reports live $runtime buffer totals without truncating, replaying or reentering Wasm', ({ runtime, pointerBytes }) => {
  const { core, install, addFunction } = fixture({ runtime, pointerBytes });
  const onChange = vi.fn();
  const observer = observeInferenceBuffers({ core, runtime, onChange });
  expect(install).toHaveBeenCalledWith(pointerBytes === 4 ? 14 : 14n);
  const [sample, signature] = addFunction.mock.calls[0]!;
  expect(signature).toBe('vjj');
  sample(5n << 30n, 3000n);
  expect(onChange).toHaveBeenCalledWith({ buffers: { gpuBytes: 5 * 2 ** 30, cpuBytes: 3000 } });
  sample(0n, 123n);
  sample(1n << 63n, 55n);
  observer?.flush();
  observer?.flush();
  expect(onChange).toHaveBeenLastCalledWith({ buffers: { gpuBytes: 0, cpuBytes: 123 } });
  observer?.stop();
  sample(3n, 4000n);
  observer?.flush();
  expect(onChange).toHaveBeenCalledTimes(2);
});

it('does not install an unknown callback ABI', () => {
  const { core, addFunction } = fixture({ runtime: 'speech', pointerBytes: 4 });
  core.schema.callbacks[0]!.parameters.pop();
  expect(observeInferenceBuffers({ core, runtime: 'speech', onChange: vi.fn() })).toBeUndefined();
  expect(addFunction).not.toHaveBeenCalled();
});
