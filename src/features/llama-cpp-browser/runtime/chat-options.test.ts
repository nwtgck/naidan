import { beforeEach, describe, expect, it, vi } from 'vitest';
import { DEFAULT_SETTINGS, type Settings } from '@/01-models/types';
import { captureChatOptions, captureProjectorOptions, captureChatInputOptions, capturePerformanceOptions, createOperationOptionsCapture } from './chat-options';
import { defaultChatContextTokens, runtimeOptionsSchema } from '@/features/llama-cpp-browser/types';

const host = vi.hoisted(() => ({ load: vi.fn<() => Promise<Settings | null>>() }));
vi.mock('@/storage/service', () => ({ storageService: { loadSettings: host.load } }));

beforeEach(() => {
  host.load.mockReset().mockResolvedValue(null);
});

function settings({ contextTokens }: { contextTokens: number | undefined }): Settings {
  return { ...DEFAULT_SETTINGS, endpoint: { type: 'llama_cpp_browser' }, storageType: 'local', experimental: { llamaCppBrowser: { contextTokens } } };
}

describe('accepted chat context preferences', () => {
  it('keeps old options unchanged when the persisted field is absent', async () => {
    expect(defaultChatContextTokens).toBe(32768);
    expect(await captureChatOptions({ options: { profile: 'auto' } })).toStrictEqual({ profile: 'auto' });
    host.load.mockResolvedValue(settings({ contextTokens: undefined }));
    expect(await captureChatOptions({ options: { profile: 'cpu-wasm32' } })).toStrictEqual({ profile: 'cpu-wasm32' });
  });

  it.each([512, 32768, 65536, 131072, 1048576])('accepts an explicit safe allocation target %s', async contextTokens => {
    host.load.mockResolvedValue(settings({ contextTokens }));
    expect(await captureChatOptions({ options: { profile: 'auto' } })).toStrictEqual({ profile: 'auto', contextTokens });
  });

  it('gives explicit runtime options precedence without reading settings', async () => {
    host.load.mockRejectedValue(new Error('must not load'));
    const options = { profile: 'auto', contextTokens: 65536, architectureOptimizations: { qwen4: 'enabled' }, memoryPolicy: 'balanced' } as const;
    expect(await captureChatOptions({ options })).toStrictEqual(options);
    expect(host.load).not.toHaveBeenCalled();
  });

  it('captures a saved Qwen4 override for ordinary and profiling WebGPU requests', async () => {
    const saved = settings({ contextTokens: 65536 });
    saved.experimental!.llamaCppBrowser!.architectureOptimizations = { qwen4: 'disabled' };
    host.load.mockResolvedValue(saved);
    const chat = await captureChatOptions({ options: { profile: 'webgpu-wasm64-jspi', contextTokens: 4096 } });
    const profile = createOperationOptionsCapture({ options: { profile: 'webgpu-wasm64-jspi-gpu-profile', contextTokens: 4096 }, kind: 'measurement' });
    expect(chat.architectureOptimizations).toEqual({ qwen4: 'disabled' });
    expect((await profile.initial).architectureOptimizations).toEqual({ qwen4: 'disabled' });
    expect(chat.contextTokens).toBe(4096);
  });

  it('captures the common memory preference per operation and honors a model load override', async () => {
    const saved = settings({ contextTokens: 4096 });
    saved.experimental!.llamaCppBrowser!.memoryPolicy = 'speed-priority';
    host.load.mockResolvedValue(saved);
    const options = { profile: 'webgpu-wasm64-jspi', contextTokens: 4096, architectureOptimizations: { qwen4: 'disabled' } } as const;
    const operation = createOperationOptionsCapture({ options, kind: 'chat' });
    expect((await operation.initial).memoryPolicy).toBe('speed-priority');

    saved.experimental!.llamaCppBrowser!.memoryPolicy = 'memory-saving';
    expect((await operation.forMessages({ messages: [{ role: 'user', content: 'continue' }] })).memoryPolicy).toBe('speed-priority');
    expect((await captureChatOptions({ options })).memoryPolicy).toBe('memory-saving');
    expect((await captureChatOptions({ options: { ...options, memoryPolicy: 'balanced' } })).memoryPolicy).toBe('balanced');
    expect(host.load).toHaveBeenCalledTimes(2);
  });

  it('snapshots caller options before the settings read settles', async () => {
    const pending = Promise.withResolvers<Settings | null>();
    host.load.mockReturnValue(pending.promise);
    const options = { profile: 'auto' as const };
    const accepted = captureChatOptions({ options });
    Object.assign(options, { profile: 'cpu-wasm32', contextTokens: 4096 });
    pending.resolve(settings({ contextTokens: 65536 }));
    expect(await accepted).toStrictEqual({ profile: 'auto', contextTokens: 65536 });
  });

  it.each([0, 511, -1, 65536.5, NaN, Infinity, 1048577])('rejects unsafe stored target %s instead of silently using another capacity', async contextTokens => {
    host.load.mockResolvedValue(settings({ contextTokens }));
    await expect(captureChatOptions({ options: { profile: 'auto' } })).rejects.toThrow();
    expect(runtimeOptionsSchema.safeParse({ profile: 'auto', contextTokens }).success).toBe(false);
  });

  it('preserves storage failures and owns a rejection from an abandoned warmup', async () => {
    const failure = new Error('settings unavailable');
    host.load.mockRejectedValue(failure);
    const pending = captureChatOptions({ options: { profile: 'auto' } });
    await Promise.resolve();
    await expect(pending).rejects.toBe(failure);
  });

  it('keeps accepted options when reading only the optional memory preference fails', async () => {
    const failure = new Error('settings unavailable');
    host.load.mockRejectedValue(failure);
    const options = { profile: 'webgpu-wasm64-jspi', contextTokens: 4096, architectureOptimizations: { qwen4: 'enabled' } } as const;
    await expect(captureChatOptions({ options })).resolves.toStrictEqual(options);
    await expect(captureProjectorOptions({ options })).rejects.toBe(failure);
    expect(host.load).toHaveBeenCalledTimes(2);
  });

  it('keeps fully specified GPU profiling requests at zero additional settings reads', async () => {
    host.load.mockRejectedValue(new Error('must not read settings'));
    const options = { profile: 'webgpu-wasm64-jspi-gpu-profile', contextTokens: 4096, architectureOptimizations: { qwen4: 'enabled' } } as const;
    await expect(capturePerformanceOptions({ options })).resolves.toStrictEqual(options);
    expect(host.load).not.toHaveBeenCalled();
  });
});

describe('modality-aware storage preference capture', () => {
  const text = [{ role: 'user' as const, content: 'text' }];
  const image = [{ role: 'user' as const, content: [{ type: 'image' as const, blob: new Blob(['fixture'], { type: 'image/png' }) }] }];

  it('captures projector preferences for explicit warmup even with an explicit text context', async () => {
    const saved = settings({ contextTokens: 65536 });
    saved.experimental!.llamaCppBrowser!.visionBf16Storage = 'legacy-expand';
    host.load.mockResolvedValue(saved);
    expect(await captureProjectorOptions({ options: { profile: 'auto', contextTokens: 4096 } })).toEqual({ profile: 'auto', contextTokens: 4096, visionBf16Storage: 'legacy-expand' });
    expect(host.load).toHaveBeenCalledOnce();
    host.load.mockClear();
    const explicitOptions = { profile: 'auto', contextTokens: 4096, visionBf16Storage: 'retain-checked', architectureOptimizations: { qwen4: 'enabled' }, memoryPolicy: 'balanced' } as const;
    expect(await captureProjectorOptions({ options: explicitOptions })).toEqual(explicitOptions);
    expect(host.load).not.toHaveBeenCalled();
  });

  it.each(['cpu-wasm32', 'webgpu-wasm32-jspi', 'webgpu-wasm32-asyncify'] as const)('keeps explicit-context text requests on %s at zero settings reads', async profile => {
    host.load.mockRejectedValue(new Error('must not read settings'));
    const options = { profile, contextTokens: 4096 };
    expect(await captureChatInputOptions({ options, messages: text })).toEqual(options);
    const override = { ...options, memoryPolicy: 'memory-saving' } as const;
    expect(await captureChatInputOptions({ options: override, messages: text })).toEqual(override);
    expect(host.load).not.toHaveBeenCalled();
  });

  it('piggybacks storage mode on the existing context read and preserves explicit caller values', async () => {
    const saved = settings({ contextTokens: 65536 });
    saved.experimental!.llamaCppBrowser!.visionBf16Storage = 'legacy-expand';
    host.load.mockResolvedValue(saved);
    expect(await captureChatInputOptions({ options: { profile: 'auto' }, messages: image })).toEqual({ profile: 'auto', contextTokens: 65536, visionBf16Storage: 'legacy-expand' });
    expect(host.load).toHaveBeenCalledOnce();
    host.load.mockClear();
    const explicitOptions = { profile: 'auto', contextTokens: 4096, visionBf16Storage: 'retain-checked', architectureOptimizations: { qwen4: 'enabled' }, memoryPolicy: 'balanced' } as const;
    expect(await captureChatInputOptions({ options: explicitOptions, messages: image })).toEqual(explicitOptions);
    expect(host.load).not.toHaveBeenCalled();
  });

  it('captures mode exactly once at the first image acceptance when the scope began with explicit context', async () => {
    const saved = settings({ contextTokens: 65536 });
    saved.experimental!.llamaCppBrowser!.visionBf16Storage = 'legacy-expand';
    host.load.mockResolvedValue(saved);
    const options = { profile: 'auto', contextTokens: 4096, architectureOptimizations: { qwen4: 'enabled' }, memoryPolicy: 'balanced' } as const;
    const scope = createOperationOptionsCapture({ options, kind: 'chat' });
    await scope.initial;
    await scope.forMessages({ messages: text });
    expect(host.load).not.toHaveBeenCalled();
    const first = scope.forMessages({ messages: image });
    expect(await first).toEqual({ ...options, visionBf16Storage: 'legacy-expand' });
    saved.experimental!.llamaCppBrowser!.visionBf16Storage = 'retain-checked';
    expect(scope.forMessages({ messages: image })).toBe(first);
    expect((await scope.forMessages({ messages: image })).visionBf16Storage).toBe('legacy-expand');
    expect(host.load).toHaveBeenCalledOnce();
  });

  it('freezes an absent/default mode without re-reading, including a rejected abandoned capture', async () => {
    host.load.mockResolvedValue(settings({ contextTokens: undefined }));
    const scope = createOperationOptionsCapture({ options: { profile: 'auto', contextTokens: 4096 }, kind: 'measurement' });
    const first = scope.forMessages({ messages: image });
    expect((await first).visionBf16Storage).toBeUndefined();
    host.load.mockRejectedValue(new Error('later storage error'));
    expect(scope.forMessages({ messages: image })).toBe(first);
    await scope.forMessages({ messages: text });
    expect(host.load).toHaveBeenCalledOnce();
    const abandoned = createOperationOptionsCapture({ options: { profile: 'auto', contextTokens: 4096 }, kind: 'chat' });
    const rejected = abandoned.forMessages({ messages: image });
    await Promise.resolve();
    await expect(rejected).rejects.toThrow('later storage error');
  });

  it('does not repeat the initial settings read for an image scope whose context was inherited', async () => {
    host.load.mockResolvedValue(settings({ contextTokens: 65536 }));
    const scope = createOperationOptionsCapture({ options: { profile: 'auto' }, kind: 'measurement' });
    const initial = await scope.initial;
    expect(await scope.forMessages({ messages: image })).toBe(initial);
    expect(host.load).toHaveBeenCalledOnce();
  });

  it('reuses a successful memory-only read even when projector storage was absent', async () => {
    const saved = settings({ contextTokens: 4096 });
    saved.experimental!.llamaCppBrowser!.memoryPolicy = 'speed-priority';
    host.load.mockResolvedValue(saved);
    const options = { profile: 'webgpu-wasm64-jspi', contextTokens: 4096, architectureOptimizations: { qwen4: 'enabled' } } as const;
    const scope = createOperationOptionsCapture({ options, kind: 'chat' });
    const initial = await scope.initial;
    saved.experimental!.llamaCppBrowser!.visionBf16Storage = 'legacy-expand';
    expect(await scope.forMessages({ messages: image })).toBe(initial);
    expect(initial).toStrictEqual({ ...options, memoryPolicy: 'speed-priority' });
    expect(host.load).toHaveBeenCalledOnce();
  });

  it('still reads a required projector preference after an optional memory read failed', async () => {
    const saved = settings({ contextTokens: 4096 });
    saved.experimental!.llamaCppBrowser!.visionBf16Storage = 'legacy-expand';
    saved.experimental!.llamaCppBrowser!.memoryPolicy = 'speed-priority';
    host.load.mockRejectedValueOnce(new Error('settings temporarily unavailable')).mockResolvedValue(saved);
    const options = { profile: 'webgpu-wasm64-jspi', contextTokens: 4096, architectureOptimizations: { qwen4: 'enabled' } } as const;
    const scope = createOperationOptionsCapture({ options, kind: 'chat' });
    const firstImage = scope.forMessages({ messages: image });
    await expect(scope.initial).resolves.toStrictEqual(options);
    expect(await firstImage).toStrictEqual({ ...options, memoryPolicy: 'balanced', visionBf16Storage: 'legacy-expand' });
    expect(host.load).toHaveBeenCalledTimes(2);
  });
});
