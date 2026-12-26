import { readDiagnostics } from '@/features/llama-cpp-browser/test-utils/diagnostics.test-support';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { diagnosticSchema, logDiagnostic, logFailure, logNativeDiagnostic, logOperation, subscribeDiagnostics } from './debug-log';
import { errorCode, LlamaCppBrowserError } from './types';

afterEach(() => vi.restoreAllMocks());

describe('private browser diagnostics', () => {
  it('reports a handled dispatch split as information, not a device failure', () => {
    const debug = vi.spyOn(console, 'log').mockImplementation(() => {});
    const diagnostic = {
      event: 'native-info',
      nativeOperation: 'dispatch-split',
      nativeBackend: 'WebGPU',
      dispatchAxis: 'x',
      dispatchCount: 116100,
      dispatchLimit: 65535,
      chunkCount: 2,
    } as const;
    logDiagnostic({ diagnostic });
    expect(readDiagnostics({ calls: debug.mock.calls })).toEqual([diagnostic]);
  });

  it.each([
    { backend: 'WebGPU', value: 4096.5, ending: '' },
    { backend: 'CPU', value: 0, ending: '\n' },
    { backend: 'CPU_Mapped', value: 12.25, ending: '\r\n' },
  ])('logs actual $backend KV allocation without a debug subscription', ({ backend, value, ending }) => {
    const debug = vi.spyOn(console, 'log').mockImplementation(() => {});
    logNativeDiagnostic({ message: `llama_kv_cache: ${backend.padStart(10)} KV buffer size = ${value.toFixed(2).padStart(8)} MiB${ending}` });
    expect(readDiagnostics({ calls: debug.mock.calls })).toEqual([
      { event: 'native-info', nativeMetric: 'kv_buffer_mib', nativeBackend: backend, nativeValue: value },
    ]);
  });

  it.each(['off', 'on'] as const)('keeps individual KV allocation attempts visible with debug %s, without duplicating or aggregating retries', debugMode => {
    const debug = vi.spyOn(console, 'log').mockImplementation(() => {});
    const listener = vi.fn();
    const unsubscribe = subscribeDiagnostics({ debug: debugMode, listener });
    using _cleanupResource = {
      [Symbol.dispose]() {
        unsubscribe();
      },
    };
    for (const value of [128, 64, 64]) {
      logNativeDiagnostic({ message: `llama_kv_cache:     WebGPU KV buffer size = ${value.toFixed(2)} MiB` });
    }
    const expected = [128, 64, 64].map(nativeValue => ({ event: 'native-info', nativeMetric: 'kv_buffer_mib', nativeBackend: 'WebGPU', nativeValue }));
    expect(readDiagnostics({ calls: debug.mock.calls })).toEqual(expected);
    expect(listener.mock.calls).toEqual(expected.map(diagnostic => [{ diagnostic }]));
  });

  it('observes native base and SWA row counts without writing to the console with debug off', () => {
    const debug = vi.spyOn(console, 'log').mockImplementation(() => {});
    const listener = vi.fn();
    const unsubscribe = subscribeDiagnostics({ listener, debug: 'off' });
    using _cleanupResource = {
      [Symbol.dispose]() {
        unsubscribe();
      },
    };
    for (const message of [
      'llama_kv_cache_iswa: creating non-SWA KV cache, size = 32768 cells',
      'llama_kv_cache_iswa: creating     SWA KV cache, size = 1280 cells\n',
      'llama_kv_cache_iswa: creating SWA KV cache, size = 9007199254740992 cells',
      `\
llama_kv_cache_iswa: creating SWA KV cache, size = 1280 cells
private`,
    ]) {
      logNativeDiagnostic({ message });
    }
    expect(listener.mock.calls).toEqual([
      [{ diagnostic: { event: 'native-info', nativeMetric: 'kv_base_cells', nativeValue: 32768 } }],
      [{ diagnostic: { event: 'native-info', nativeMetric: 'kv_swa_cells', nativeValue: 1280 } }],
    ]);
    expect(debug).not.toHaveBeenCalled();
  });

  it.each([
    undefined, 128, {},
    'llama_kv_cache: private device KV buffer size = 128.00 MiB',
    'llama_kv_cache: WebGPU1 KV buffer size = 128.00 MiB',
    'llama_kv_cache: WebGPU00 KV buffer size = 128.00 MiB',
    'llama_kv_cache: CPU0 KV buffer size = 128.00 MiB',
    'llama_kv_cache: /private/model.gguf KV buffer size = 128.00 MiB',
    'llama_kv_cache: WebGPU KV buffer size = -1.00 MiB',
    'llama_kv_cache: WebGPU KV buffer size = NaN MiB',
    'llama_kv_cache: WebGPU KV buffer size = Infinity MiB',
    'llama_kv_cache: WebGPU KV buffer size = 1e3 MiB',
    'llama_kv_cache: WebGPU KV buffer size = 128 MiB',
    'llama_kv_cache: WebGPU KV buffer size = 128.0 MiB',
    'llama_kv_cache: WebGPU KV buffer size = 128.000 MiB',
    'llama_kv_cache: WebGPU KV buffer size = 9007199254740992.00 MiB',
    'llama_kv_cache: WebGPU KV buffer size = 128.00 MB',
    'llama_kv_cache: WebGPU KV buffer size = 128.00 MiB private prompt',
    'private llama_kv_cache: WebGPU KV buffer size = 128.00 MiB',
    'llama_kv_cache: WebGPU KV buffer size = 128.00 MiB' + '\n\n',
    'llama_kv_cache: WebGPU KV buffer size = 128.00 MiB' + '\nprivate',
    'llama_kv_cache: WebGPU KV buffer size = 128.00 MiB' + '\r',
    'llama_kv_cache: WebGPU KV buffer size = 128.00 MiB' + '\u2028',
    'llama_kv_cache: WebGPU KV buffer size = 128.00 MiB' + '\u2029',
    'llama_kv_cache:' + ' '.repeat(256) + 'WebGPU KV buffer size = 128.00 MiB',
    'llama_kv_cache: size = 128.00 MiB (1024 cells, 32 layers, 1/1 seqs), K (f16): 64.00 MiB, V (f16): 64.00 MiB',
  ])('drops unknown or malformed KV allocation lines: %s', message => {
    const debug = vi.spyOn(console, 'log').mockImplementation(() => {});
    const listener = vi.fn();
    const unsubscribe = subscribeDiagnostics({ debug: 'off', listener });
    using _cleanupResource = {
      [Symbol.dispose]() {
        unsubscribe();
      },
    };
    logNativeDiagnostic({ message });
    expect(debug).not.toHaveBeenCalled();
    expect(listener).not.toHaveBeenCalled();
  });

  it('logs safe technical fields with the common prefix', () => {
    const debug = vi.spyOn(console, 'log').mockImplementation(() => {});
    logDiagnostic({ diagnostic: { event: 'load-complete', elapsedMs: 42, profile: 'webgpu-wasm64-jspi' } });
    expect(readDiagnostics({ calls: debug.mock.calls })).toContainEqual({ event: 'load-complete', elapsedMs: 42, profile: 'webgpu-wasm64-jspi' });
  });

  it('forwards cache counts and native state without exposing either token sequence', () => {
    const debug = vi.spyOn(console, 'log').mockImplementation(() => {});
    const listener = vi.fn();
    const unsubscribe = subscribeDiagnostics({ debug: 'off', listener });
    const diagnostic = {
      event: 'cache-reuse',
      reason: 'prefix-mismatch',
      reusedTokens: 0,
      evaluatedTokens: 48,
      tokens: 48,
      cachedTokens: 357,
      commonPrefixTokens: 17,
      cacheComparison: 'token-mismatch',
      nativeMemoryKind: 'hybrid',
      nativePositionMin: 0,
      nativePositionMax: 356,
      nativeRollbackTokens: 0,
    } as const;
    using _cleanupResource = {
      [Symbol.dispose]() {
        unsubscribe();
      },
    };
    logDiagnostic({ diagnostic });
    expect(readDiagnostics({ calls: debug.mock.calls })).toEqual([diagnostic]);
    expect(listener).toHaveBeenCalledExactlyOnceWith({ diagnostic });
  });

  it('rejects private cache fields and invalid native cache metadata', () => {
    const debug = vi.spyOn(console, 'log').mockImplementation(() => {});
    const extra = { event: 'cache-reuse' as const, cachedTokens: 2, cachedTokenIds: [65, 66], prompt: 'private prompt' };
    logDiagnostic({ diagnostic: extra });
    logDiagnostic({ diagnostic: { event: 'cache-reuse', nativePositionMin: -2 } });
    logDiagnostic({ diagnostic: { event: 'cache-reuse', commonPrefixTokens: -1 } });
    // @ts-expect-error Native memory categories must not accept caller text.
    logDiagnostic({ diagnostic: { event: 'cache-reuse', nativeMemoryKind: 'private model' } });
    // @ts-expect-error Comparisons must remain a closed technical vocabulary.
    logDiagnostic({ diagnostic: { event: 'cache-reuse', cacheComparison: 'private prompt' } });
    expect(debug).not.toHaveBeenCalled();
  });

  it('forwards checkpoint cost and effective window without forwarding stored state', () => {
    const debug = vi.spyOn(console, 'log').mockImplementation(() => {});
    const listener = vi.fn();
    const unsubscribe = subscribeDiagnostics({ debug: 'off', listener });
    const diagnostic = { event: 'checkpoint-created', bytes: 4096, tokens: 17, elapsedMs: 2 } as const;
    using _cleanupResource = {
      [Symbol.dispose]() {
        unsubscribe();
      },
    };
    logDiagnostic({ diagnostic });
    expect(listener).toHaveBeenCalledExactlyOnceWith({ diagnostic });
    expect(readDiagnostics({ calls: debug.mock.calls })).toEqual([diagnostic]);
    debug.mockClear();
    listener.mockClear();
    const privateState = { ...diagnostic, pointer: '123', tokenIds: [1, 2], state: [3, 4] };
    logDiagnostic({ diagnostic: privateState });
    logDiagnostic({ diagnostic: { event: 'context-ready', slidingWindowTokens: -1 } });
    expect(debug).not.toHaveBeenCalled();
    expect(listener).not.toHaveBeenCalled();
  });

  it('rejects arbitrary diagnostic keys rather than leaking personal data', () => {
    const debug = vi.spyOn(console, 'log').mockImplementation(() => {});
    const extra = { event: 'failed' as const, prompt: 'private prompt', fileName: 'private.gguf', tokenIds: [1, 2], grammarText: 'private grammar', schema: { description: 'private schema' }, logits: [123] };
    logDiagnostic({ diagnostic: extra });
    expect(debug).not.toHaveBeenCalled();
  });

  it.each([
    { error: new TypeError('private prompt'), kind: 'type-error' },
    { error: new WebAssembly.RuntimeError('private native path'), kind: 'wasm-trap' },
    { error: 123456n, kind: 'native-exception' },
    { error: { name: 'private tool', stack: 'private result', message: 'private schema', models: ['unrelated-model.gguf'] }, kind: 'unknown-exception' },
  ])('classifies $kind and preserves operation error text without dumping unrelated fields', ({ error, kind }) => {
    const debug = vi.spyOn(console, 'log').mockImplementation(() => {});
    logFailure({ stage: 'partial-parse', error });
    expect(readDiagnostics({ calls: debug.mock.calls })).toContainEqual(expect.objectContaining({ event: 'failed', stage: 'partial-parse', failureKind: kind, code: 'runtime-error', message: expect.stringContaining('Failed while parsing partial generated output with the native chat parser.') }));
    const output = JSON.stringify(debug.mock.calls);
    if (error instanceof Error) {
      expect(output).toContain(error.message);
    } else if (typeof error === 'bigint') {
      expect(output).toContain('123456');
    } else {
      expect(output).toContain('private schema');
      expect(output).not.toContain('unrelated-model.gguf');
    }
  });

  it('explains stream failures using fixed text instead of caller messages', () => {
    const debug = vi.spyOn(console, 'log').mockImplementation(() => {});
    logDiagnostic({ diagnostic: { event: 'failed', stage: 'stream-emit', reason: 'non-monotonic-content' } });
    expect(readDiagnostics({ calls: debug.mock.calls })).toContainEqual({
      event: 'failed',
      stage: 'stream-emit',
      reason: 'non-monotonic-content',
      message: 'Failed while delivering parsed output to the response stream. The parser revised content that had already been streamed.',
    });
    debug.mockClear();
    const untrusted = { event: 'failed' as const, message: 'private exception message', stack: 'private stack' };
    logDiagnostic({ diagnostic: untrusted });
    expect(debug).not.toHaveBeenCalled();
  });

  it('rejects grammar text passed in place of a diagnostic boolean', () => {
    const debug = vi.spyOn(console, 'log').mockImplementation(() => {});
    // @ts-expect-error Exercise the runtime boundary for an invalid known field.
    logDiagnostic({ diagnostic: { event: 'failed', grammar: 'private grammar' } });
    expect(debug).not.toHaveBeenCalled();
  });

  it('rejects unknown stage and reason strings', () => {
    const debug = vi.spyOn(console, 'log').mockImplementation(() => {});
    // Exercise the runtime boundary even if a caller bypasses its TypeScript type.
    const extra = { event: 'failed' as const, stage: 'private prompt', reason: 'private tool' };
    // @ts-expect-error Diagnostic fields are closed enums.
    logDiagnostic({ diagnostic: extra });
    expect(debug).not.toHaveBeenCalled();
  });

  it('does not forward original exception text or stack into errors', () => {
    expect(errorCode({ error: new Error('private-file.gguf: private prompt') })).toBe('runtime-error');
    expect(errorCode({ error: new LlamaCppBrowserError({ code: 'context-full' }) })).toBe('context-full');
    expect(errorCode({ error: new DOMException('private path', 'AbortError') })).toBe('aborted');
    expect(errorCode({ error: new Error('unavailable') })).toBe('runtime-error');
  });
});

describe('native operation diagnostics', () => {
  it('does not wait for an unresolved notification from an unsubscribed request', async () => {
    let acknowledge: () => void = () => {};
    const pending = new Promise<void>(resolve => {
      acknowledge = resolve;
    });
    const unsubscribePrevious = subscribeDiagnostics({ debug: 'off', listener: () => pending });
    logNativeDiagnostic({ message: 'encoding image slice...' });
    unsubscribePrevious();
    const receive = vi.fn();
    const unsubscribeCurrent = subscribeDiagnostics({ debug: 'off', listener: receive });
    let entered = false;
    const operation = logOperation({ diagnostic: { event: 'operation-start', stage: 'image-evaluate' } }).then(() => {
      entered = true;
    });
    await using _cleanupResource = {
      async [Symbol.asyncDispose]() {
        acknowledge();
        unsubscribeCurrent();
        await operation;
      },
    };
    await vi.waitFor(() => expect(entered).toBe(true), { timeout: 100 });
    expect(receive).toHaveBeenCalledOnce();
  });

  it.each([
    { message: 'lcb_clip: bf16-f32 tensors=81 source_bytes=3000000 destination_bytes=6000000', expected: { event: 'native-info', stage: 'projector-load', nativeOperation: 'bf16-f32', nativeEntries: 81, nativeSourceBytes: 3000000, nativeDestinationBytes: 6000000, nativeBackend: 'WebGPU' } },
    { message: 'lcb_clip: bf16-f32 tensors=0 source_bytes=0 destination_bytes=0', expected: { event: 'native-info', stage: 'projector-load', nativeOperation: 'bf16-f32', nativeEntries: 0, nativeSourceBytes: 0, nativeDestinationBytes: 0, nativeBackend: 'WebGPU' } },
    { message: 'lcb_clip: matmul placement cpu=2 webgpu=190 other=1 cpu_bf16=1', expected: { event: 'native-info', stage: 'media-encode', nativeOperation: 'matmul-placement', nativeCpuNodes: 2, nativeWebGpuNodes: 190, nativeOtherNodes: 1, nativeCpuBf16Nodes: 1 } },
    { message: 'warmup: WARNING: the CLIP graph uses unsupported operators by the backend', expected: { event: 'native-info', stage: 'media-encode', nativeOperation: 'unsupported-image-ops' } },
    { message: 'reserve_compute_meta: graph splits = 99, nodes = 1000', expected: { event: 'native-info', stage: 'media-encode', nativeOperation: 'image-graph', nativeGraphSplits: 99, nativeGraphNodes: 1000 } },
    { message: 'reserve_compute_meta:     WebGPU compute buffer size =     8.50 MiB', expected: { event: 'native-info', stage: 'media-encode', nativeMetric: 'compute_buffer_mib', nativeValue: 8.5, nativeBackend: 'WebGPU' } },
    { message: 'mtmd_context:     WebGPU compute buffer size =    13.25 MiB', expected: { event: 'native-info', stage: 'projector-load', nativeMetric: 'compute_buffer_mib', nativeValue: 13.25, nativeBackend: 'WebGPU' } },
    { message: 'mtmd_context:    WebGPU0 compute buffer size =     8.50 MiB', expected: { event: 'native-info', stage: 'projector-load', nativeMetric: 'compute_buffer_mib', nativeValue: 8.5, nativeBackend: 'WebGPU' } },
    { message: 'mtmd_context:        CPU compute buffer size =     0.00 MiB', expected: { event: 'native-info', stage: 'projector-load', nativeMetric: 'compute_buffer_mib', nativeValue: 0, nativeBackend: 'CPU' } },
    { message: 'encoding image slice...', expected: { event: 'operation-start', stage: 'media-encode', mediaType: 'image' } },
    { message: 'image slice encoded in 234 ms\n', expected: { event: 'operation-complete', stage: 'media-encode', mediaType: 'image', elapsedMs: 234 } },
    { message: 'decoding image batch 1/2, n_tokens_batch = 512', expected: { event: 'operation-start', stage: 'media-decode', mediaType: 'image', batchIndex: 1, batchCount: 2, batchTokens: 512 } },
    { message: 'image decoded (batch 2/2) in 0 ms', expected: { event: 'operation-complete', stage: 'media-decode', mediaType: 'image', batchIndex: 2, batchCount: 2, elapsedMs: 0 } },
    { message: 'encoding audio slice...', expected: { event: 'operation-start', stage: 'media-encode', mediaType: 'audio' } },
    { message: 'llama_context: n_ctx                 = 32768', expected: { event: 'native-info', nativeMetric: 'n_ctx', nativeValue: 32768 } },
    { message: 'llama_context: n_batch               = 512', expected: { event: 'native-info', nativeMetric: 'n_batch', nativeValue: 512 } },
    { message: 'sched_reserve: graph nodes  = 1064', expected: { event: 'native-info', nativeMetric: 'graph_nodes', nativeValue: 1064 } },
    { message: 'sched_reserve: graph splits = 2 (with bs=512), 1 (with bs=1)', expected: { event: 'native-info', nativeMetric: 'graph_splits', nativeValue: 2, batchTokens: 512, nativeSingleTokenValue: 1 } },
    { message: 'sched_reserve:     WebGPU compute buffer size =   123.45 MiB', expected: { event: 'native-info', nativeMetric: 'compute_buffer_mib', nativeValue: 123.45, nativeBackend: 'WebGPU' } },
    { message: 'sched_reserve:    WebGPU0 compute buffer size =   123.45 MiB', expected: { event: 'native-info', nativeMetric: 'compute_buffer_mib', nativeValue: 123.45, nativeBackend: 'WebGPU' } },
    { message: 'load_tensors:      WebGPU0 model buffer size =    45.00 MiB', expected: { event: 'native-info', nativeMetric: 'model_buffer_mib', nativeValue: 45, nativeBackend: 'WebGPU' } },
    { message: 'llama_kv_cache:    WebGPU0 KV buffer size =   128.00 MiB', expected: { event: 'native-info', nativeMetric: 'kv_buffer_mib', nativeValue: 128, nativeBackend: 'WebGPU' } },
    { message: 'llama_memory_recurrent:    WebGPU0 RS buffer size =    62.81 MiB', expected: { event: 'native-info', nativeMetric: 'recurrent_buffer_mib', nativeValue: 62.81, nativeBackend: 'WebGPU' } },
    { message: 'load_tensors:   CPU_Mapped model buffer size =    45.00 MiB', expected: { event: 'native-info', nativeMetric: 'model_buffer_mib', nativeValue: 45, nativeBackend: 'CPU_Mapped' } },
    { message: 'mtmd_batch_encode_impl: encoding batch with 2 entries and total 685 tokens', expected: { event: 'native-info', stage: 'media-encode', nativeOperation: 'encode-batch', nativeEntries: 2, tokens: 685 } },
    { message: 'clip_encode: copying image 1/2 to input buffer (nx=328, ny=92)', expected: { event: 'native-info', stage: 'media-encode', nativeOperation: 'copy-image', batchIndex: 1, batchCount: 2, imageWidth: 328, imageHeight: 92 } },
    { message: 'clip_encode: output embedding shape [1024, 70, 1]', expected: { event: 'native-info', stage: 'media-encode', nativeOperation: 'output-embedding', nativeShape: [1024, 70, 1] } },
    { message: 'add_media: preproc_out has 2 entries, grid_x = 1, grid_y = 2, has_overview = 1', expected: { event: 'native-info', stage: 'image-tokenize', nativeOperation: 'preprocess-image', nativeEntries: 2, nativeGridX: 1, nativeGridY: 2, nativeOverview: true } },
    { message: 'clip_encode: ggml_backend_sched_graph_compute failed with error -1', expected: { event: 'native-error', stage: 'media-encode', failureKind: 'native-graph-error', statusCode: -1 } },
    { message: 'clip_encode: expected output 70 tokens, got 68', expected: { event: 'native-error', stage: 'media-encode', failureKind: 'native-output-mismatch', expectedTokens: 70, tokens: 68 } },
  ])('extracts fixed native progress: $message', ({ message, expected }) => {
    const debug = vi.spyOn(console, 'log').mockImplementation(() => {});
    const unsubscribe = subscribeDiagnostics({ debug: 'on', listener: () => {} });
    try {
      logNativeDiagnostic({ message });
    } finally {
      unsubscribe();
    }
    expect(readDiagnostics({ calls: debug.mock.calls })).toEqual([expected]);
  });

  it.each([
    'private encoding image slice...', 'encoding image slice... private', 'encoding private slice...',
    `\
encoding image slice...
private`, 'decoding image batch 0/2, n_tokens_batch = 512',
    'decoding image batch 3/2, n_tokens_batch = 512', 'decoding image batch 1/2, n_tokens_batch = 0',
    'decoding image batch 1/2147483648, n_tokens_batch = 1',
    'image slice encoded in 9007199254740992 ms', 'image decoded (batch 1/2) in -1 ms',
    'llama_context: n_ctx = 9007199254740992', 'sched_reserve: graph nodes = 1 private',
    'sched_reserve: private device compute buffer size = 1.00 MiB', 'load_tensors: private.gguf model buffer size = 1.00 MiB',
    'mtmd_context: WebGPU0-private compute buffer size = 1.00 MiB', 'load_tensors: WebGPU1 model buffer size = 1.00 MiB',
    'clip_encode: copying image 3/2 to input buffer (nx=328, ny=92)',
    'clip_encode: output embedding shape [9007199254740992, 1, 1]',
    'clip_encode: output embedding shape [1024, 70, 1] private',
    'add_text: private prompt', 'Token 0 (first 16 values): 0.5',
  ])('discards malformed or arbitrary native progress: %s', message => {
    const debug = vi.spyOn(console, 'log').mockImplementation(() => {});
    const unsubscribe = subscribeDiagnostics({ debug: 'on', listener: () => {} });
    using _cleanupResource = {
      [Symbol.dispose]() {
        unsubscribe();
      },
    };
    logNativeDiagnostic({ message });
    expect(debug).not.toHaveBeenCalled();
  });

  it('suppresses native technical information outside debug mode', () => {
    const debug = vi.spyOn(console, 'log').mockImplementation(() => {});
    const unsubscribe = subscribeDiagnostics({ debug: 'off', listener: () => {} });
    using _cleanupResource = {
      [Symbol.dispose]() {
        unsubscribe();
      },
    };
    logNativeDiagnostic({ message: 'llama_context: n_ctx                 = 32768' });
    logNativeDiagnostic({ message: 'clip_encode: copying image 1/1 to input buffer (nx=328, ny=92)' });
    expect(debug).not.toHaveBeenCalled();
  });

  it('awaits the host checkpoint before entering a potentially non-returning operation', async () => {
    let acknowledge: () => void = () => {};
    const delivered = new Promise<void>(resolve => {
      acknowledge = resolve;
    });
    const listener = vi.fn(() => delivered);
    const unsubscribe = subscribeDiagnostics({ listener, debug: 'on' });
    let entered = false;
    using _cleanupResource = {
      [Symbol.dispose]() {
        unsubscribe();
      },
    };
    const operation = logOperation({ diagnostic: { event: 'operation-start', stage: 'image-evaluate', imageCount: 1, tokens: 101, positions: 101 } }).then(() => {
      entered = true;
    });
    await Promise.resolve();
    expect(listener).toHaveBeenCalledOnce();
    expect(entered).toBe(false);
    acknowledge();
    await operation;
    expect(entered).toBe(true);
  });

  it('does not let a failed diagnostic acknowledgement abort inference', async () => {
    const unsubscribe = subscribeDiagnostics({
      debug: 'on',
      listener: async () => {
        throw new Error('private transport error');
      },
    });
    using _cleanupResource = {
      [Symbol.dispose]() {
        unsubscribe();
      },
    };
    await expect(logOperation({ diagnostic: { event: 'operation-start', stage: 'image-tokenize' } })).resolves.toBeUndefined();
  });

  it('keeps native failure categories and their original error text', () => {
    const debug = vi.spyOn(console, 'log').mockImplementation(() => {});
    logNativeDiagnostic({ message: 'private prompt, model.gguf, image bytes' });
    expect(debug).not.toHaveBeenCalled();
    logNativeDiagnostic({ message: 'Workgroup count exceeds maxComputeWorkgroupsPerDimension limit; private path /private.gguf' });
    expect(readDiagnostics({ calls: debug.mock.calls })).toContainEqual(expect.objectContaining({ event: 'native-error', failureKind: 'webgpu-dispatch-limit', details: 'Workgroup count exceeds maxComputeWorkgroupsPerDimension limit; private path /private.gguf' }));
    logNativeDiagnostic({ message: 'Dispatch workgroup count X (95760) exceeds max compute workgroups per dimension (65535). private path' });
    expect(readDiagnostics({ calls: debug.mock.calls }).at(-1)).toMatchObject({ event: 'native-error', failureKind: 'webgpu-dispatch-limit', dispatchAxis: 'x', dispatchCount: 95760, dispatchLimit: 65535 });
    logNativeDiagnostic({ message: 'WebGPU device lost: private metadata' });
    expect(readDiagnostics({ calls: debug.mock.calls }).at(-1)).toMatchObject({ event: 'native-error', failureKind: 'webgpu-device-lost', details: 'WebGPU device lost: private metadata' });
    logNativeDiagnostic({ message: 'ggml_webgpu: Device lost! Reason: 1, Message: private metadata' });
    expect(readDiagnostics({ calls: debug.mock.calls }).at(-1)).toMatchObject({ event: 'native-error', failureKind: 'webgpu-device-lost', details: 'ggml_webgpu: Device lost! Reason: 1, Message: private metadata' });
  });
});

describe('projector diagnostic boundaries', () => {
  it.each([
    'lcb_clip: bf16-f32 tensors=1 source_bytes=3 destination_bytes=5',
    'lcb_clip: bf16-f32 tensors=1 source_bytes=9007199254740992 destination_bytes=18014398509481984',
    'lcb_clip: matmul placement cpu=1 webgpu=2 other=0 cpu_bf16=2',
    'lcb_clip: matmul placement cpu=-1 webgpu=2 other=0 cpu_bf16=0',
    'lcb_clip: matmul placement cpu=9007199254740992 webgpu=0 other=0 cpu_bf16=0',
    'lcb_clip: bf16-f32 tensors=1 source_bytes=2 destination_bytes=4 private.gguf',
    'reserve_compute_meta: graph splits = 9007199254740992, nodes = 1',
    'reserve_compute_meta: private-file compute buffer size =     8.50 MiB',
    'warmup: private-tensor: type = bf16, ne = [1 2 3 4]',
  ])('does not accept malformed or private projector messages: %s', message => {
    const debug = vi.spyOn(console, 'debug').mockImplementation(() => {});
    const unsubscribe = subscribeDiagnostics({ debug: 'on', listener: () => {} });
    using _cleanupResource = {
      [Symbol.dispose]() {
        unsubscribe();
      },
    };
    logNativeDiagnostic({ message });
    expect(debug).not.toHaveBeenCalled();
  });

  it('rejects private fields inside input tensor metadata', () => {
    const debug = vi.spyOn(console, 'debug').mockImplementation(() => {});
    const input = { index: 0 as const, type: 30, shape: [1152, 4304, 1, 1], name: 'private-tensor', data: [42] };
    logDiagnostic({ diagnostic: { event: 'native-node-start', nativeTensorInputs: [input] } });
    expect(debug).not.toHaveBeenCalled();
  });
});

describe('bounded progress delivery diagnostics', () => {
  it('allows only bounded aggregate counts, never progress histories or user data', () => {
    const delivery = {
      received: 10000,
      sent: 2,
      settled: 2,
      coalesced: 9998,
      discarded: 0,
      callbackFailures: 0,
      peakInFlight: 1,
      peakPending: 1,
    };
    const report = { event: 'generation-progress' as const, progressDelivery: delivery };
    expect(diagnosticSchema.safeParse(report).success).toBe(true);
    for (const extra of [{ text: 'private' }, { tokens: [1] }, { history: [1, 2] },
      { received: -1 }, { sent: 0.5 }, { peakInFlight: 3 }, { peakPending: 2 }, { callbackFailures: 3 }]) {
      expect(diagnosticSchema.safeParse({ ...report, progressDelivery: { ...delivery, ...extra } }).success).toBe(false);
    }
  });
});

describe('bounded model read diagnostics', () => {
  const fileReads = {
    target: 'model' as const,
    mode: 'read-ahead' as const,
    requests: 1024,
    sourceCalls: 17,
    sourceBytes: 1048576,
    deliveredBytes: 1048576,
    directReads: 1,
    fills: 16,
    hits: 1007,
    hitBytes: 1031168,
    peakBufferBytes: 65536,
    allocationFallbacks: 0,
    sourceReadMs: 12,
  };

  it('publishes count-only snapshots for model and projector loads', () => {
    const debug = vi.spyOn(console, 'log').mockImplementation(() => {});
    for (const target of ['model', 'projector'] as const) {
      logDiagnostic({ diagnostic: { event: 'file-read-performance', fileReads: { ...fileReads, target } } });
    }
    expect(readDiagnostics({ calls: debug.mock.calls })).toEqual(['model', 'projector'].map(target => ({ event: 'file-read-performance', fileReads: { ...fileReads, target } })));
  });

  it.each([
    { peakBufferBytes: 65537 }, { sourceReadMs: NaN }, { sourceReadMs: -1 }, { hits: -1 },
    { allocationFallbacks: 2 }, { fileName: 'private model.gguf' }, { bytes: [1, 2, 3] }, { source: { path: 'private' } },
  ])('rejects invalid or private read details: %o', extra => {
    const debug = vi.spyOn(console, 'log').mockImplementation(() => {});
    logDiagnostic({ diagnostic: { event: 'file-read-performance', fileReads: { ...fileReads, ...extra } } });
    expect(debug).not.toHaveBeenCalled();
  });
});

it.each([{ backend: 'CPU', nativeValue: 0 }, { backend: 'WebGPU', nativeValue: 62.81 }])('preserves rounded recurrent-state allocation $nativeValue MiB separately from KV and rejects unknown or suffixed RS lines', ({ backend, nativeValue }) => {
  using log = vi.spyOn(console, 'log').mockImplementation(() => {});
  logNativeDiagnostic({ message: `llama_memory_recurrent: ${backend.padStart(10)} RS buffer size = ${nativeValue.toFixed(2).padStart(8)} MiB\n` });
  logNativeDiagnostic({ message: 'llama_memory_recurrent: private-device RS buffer size = 62.81 MiB' });
  logNativeDiagnostic({ message: 'llama_memory_recurrent: CPU RS buffer size = 62.81 MiB private' });
  expect(readDiagnostics({ calls: log.mock.calls })).toEqual([{ event: 'native-info', nativeMetric: 'recurrent_buffer_mib', nativeBackend: backend, nativeValue }]);
});

describe('native Flash Attention observations', () => {
  it.each([
    ['llama_context: flash_attn            = auto', { kind: 'requested', mode: 'auto' }],
    ['llama_context: flash_attn\t= enabled\n', { kind: 'requested', mode: 'enabled' }],
    ['llama_context: flash_attn = disabled\r\n', { kind: 'requested', mode: 'disabled' }],
    ['resolve_fused_ops: Flash Attention enabled', { kind: 'resolved', mode: 'enabled' }],
    ['resolve_fused_ops: Flash Attention not supported, set to disabled\n', { kind: 'resolved', mode: 'disabled' }],
  ])('separates exact requested and resolved lines: %s', (message, expected) => {
    const receive = vi.fn();
    const stop = subscribeDiagnostics({ debug: 'off', listener: receive });
    try {
      logNativeDiagnostic({ message });
    } finally {
      stop();
    }
    expect(receive.mock.calls).toEqual([[{ diagnostic: { event: 'native-info', nativeFlashAttention: expected } }]]);
  });

  it.each([
    'llama_context: flash_attn = AUTO', 'llama_context: flash_attn = true',
    'llama_context: flash_attn = auto private', 'private llama_context: flash_attn = auto',
    'resolve_fused_ops: Flash Attention disabled', 'resolve_fused_ops: Flash Attention auto',
    'resolve_fused_ops: Flash Attention enabled private.gguf',
    `\
resolve_fused_ops: Flash Attention enabled
private`, 'resolve_fused_ops: Flash Attention enabled\n\n',
    'resolve_fused_ops: Flash Attention enabled\r', 'resolve_fused_ops: Flash Attention enabled\u2028',
    'resolve_fused_ops: Flash Attention enabled\u2029', '\u001b[31mresolve_fused_ops: Flash Attention enabled',
    'resolve_fused_ops: Flash Attention not supported, set to disabled/private',
    `llama_context: flash_attn${' '.repeat(256)}= auto`, null, {}, 1,
  ])('rejects malformed or untrusted flash lines: %j', message => {
    const receive = vi.fn();
    const stop = subscribeDiagnostics({ debug: 'off', listener: receive });
    try {
      logNativeDiagnostic({ message });
    } finally {
      stop();
    }
    expect(receive).not.toHaveBeenCalled();
  });

  it('rejects resolved auto and private diagnostic fields', () => {
    expect(diagnosticSchema.safeParse({ event: 'native-info', nativeFlashAttention: { kind: 'resolved', mode: 'auto' } }).success).toBe(false);
    expect(diagnosticSchema.safeParse({ event: 'native-info', nativeFlashAttention: { kind: 'requested', mode: 'auto', model: 'private' } }).success).toBe(false);
  });
});

describe('sanitized model-load and file-backed read failures', () => {
  it('records the exact upstream CPU allocation failure without inventing a phase', () => {
    const debug = vi.spyOn(console, 'log').mockImplementation(() => {});
    logNativeDiagnostic({ message: 'ggml_backend_cpu_buffer_type_alloc_buffer: failed to allocate buffer of size 69685383680\n' });
    expect(readDiagnostics({ calls: debug.mock.calls })).toEqual([{ event: 'native-error', failureKind: 'native-buffer-allocation', nativeBackend: 'CPU', requestedBytes: 69685383680 }]);
  });

  it.each([
    ['CPU', 'CPU'], ['WebGPU', 'WebGPU'], ['WebGPU0', 'WebGPU'],
  ])('distinguishes a native %s model allocation error from JavaScript exceptions', (buffer, nativeBackend) => {
    const debug = vi.spyOn(console, 'log').mockImplementation(() => {});
    logNativeDiagnostic({ message: `llama_model_load: error loading model: unable to allocate ${buffer} buffer` });
    expect(readDiagnostics({ calls: debug.mock.calls })).toEqual([{ event: 'native-error', stage: 'model-load', failureKind: 'native-buffer-allocation', nativeBackend }]);
  });

  it('classifies the constant row-reader error without exposing paths or row IDs', () => {
    const debug = vi.spyOn(console, 'log').mockImplementation(() => {});
    logNativeDiagnostic({ message: 'qwen4exp_file_rows: gather failed' });
    expect(readDiagnostics({ calls: debug.mock.calls })).toEqual([{ event: 'native-error', failureKind: 'native-file-backed-read' }]);
  });

  it.each([
    'ggml_backend_cpu_buffer_type_alloc_buffer: failed to allocate buffer of size 9007199254740992',
    'ggml_backend_cpu_buffer_type_alloc_buffer: failed to allocate buffer of size -1',
    'ggml_backend_cpu_buffer_type_alloc_buffer: failed to allocate buffer of size 128 /private/model.gguf',
    'llama_model_load: error loading model: unable to allocate private-backend buffer',
    'llama_model_load: error loading model: unable to allocate WebGPU1 buffer',
    'qwen4exp_file_rows: gather failed /private/model.gguf',
    'qwen4exp_file_rows: gather failed' + '\n\n',
    'qwen4exp_file_rows: gather failed' + '\u2028',
  ])('preserves unknown native failure text without inventing parsed numeric fields', message => {
    const debug = vi.spyOn(console, 'log').mockImplementation(() => {});
    logNativeDiagnostic({ message });
    expect(readDiagnostics({ calls: debug.mock.calls })).toContainEqual({ event: 'native-error', details: message });
  });
});

describe('requested and effective chat context diagnostics', () => {
  it('keeps allocation target and native capacity distinct and rejects unbounded values', () => {
    const diagnostic = { event: 'context-ready', requestedContextTokens: 131072, contextTokens: 65536 } as const;
    expect(diagnosticSchema.parse(diagnostic)).toMatchObject(diagnostic);
    for (const requestedContextTokens of [0, -1, 1.5, Infinity, NaN, 1048577]) {
      expect(diagnosticSchema.safeParse({ ...diagnostic, requestedContextTokens }).success).toBe(false);
    }
    expect(diagnosticSchema.safeParse({ ...diagnostic, modelName: 'private' }).success).toBe(false);
  });
});
