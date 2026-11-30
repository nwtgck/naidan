import { installSecretEqualityTester } from '@/utils/secret.test-support';
import { Secret } from '@/utils/secret';
import { runProviderConversationForTest } from './provider.test-support';
import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { OllamaProvider } from './ollama';
import type { LmFetch } from '@/features/lm/fetch';
import { useGlobalEvents } from '@/composables/useGlobalEvents';
import http from 'http';
import type { AddressInfo } from 'net';

installSecretEqualityTester();

describe('OllamaProvider Integration Tests', () => {
  let server: http.Server | null = null;
  let baseUrl: string;
  const { errorCount, clearEvents } = useGlobalEvents();

  let capturedRequests: {
    url?: string,
    method?: string,
    headers: http.IncomingHttpHeaders,
    body?: any,
  }[] = [];

  // Helper to start a mock server
  const startServer = (handler: (req: http.IncomingMessage, res: http.ServerResponse) => void) => {
    return new Promise<void>((resolve) => {
      server = http.createServer((req, res) => {
        let body = '';
        req.on('data', (chunk) => {
          body += chunk;
        });
        req.on('end', () => {
          const captured: any = {
            url: req.url,
            method: req.method,
            headers: req.headers,
          };
          if (body) {
            try {
              captured.body = JSON.parse(body);
            } catch {
              captured.body = body;
            }
          }
          capturedRequests.push(captured);
          handler(req, res);
        });
      });
      server.listen(0, '127.0.0.1', () => {
        const addr = server?.address() as AddressInfo;
        baseUrl = `http://127.0.0.1:${addr.port}`;
        resolve();
      });
    });
  };

  beforeEach(() => {
    clearEvents();
    capturedRequests = [];
    server = null;
  });

  afterEach(async () => {
    if (server) {
      await new Promise(r => server!.close(r));
    }
  });

  describe('OllamaProvider', () => {
    it('should handle streaming with reasoning and content', async () => {
      await startServer((_req, res) => {
        res.writeHead(200, { 'Content-Type': 'application/x-ndjson' });
        res.write(JSON.stringify({ message: { thinking: 'Let me see' } }) + '\n');
        res.write(JSON.stringify({ message: { thinking: '...' } }) + '\n');
        res.write(JSON.stringify({ message: { content: 'The answer is 42' } }) + '\n');
        res.write(JSON.stringify({ done: true }) + '\n');
        res.end();
      });

      const provider = new OllamaProvider({ endpoint: baseUrl });
      let result = '';
      let thinking = '';
      await runProviderConversationForTest({
        provider,
        messages: [{ role: 'user', content: 'What is the answer?' }],
        model: 'llama3',
        onReasoning: ({ chunk }) => {
          thinking += chunk;
        },
        onChunk: ({ chunk: chunk }) => {
          result += chunk;
        },
      });

      expect(result).toBe('The answer is 42');
      expect(thinking).toBe('Let me see...');
      expect(errorCount.value).toBe(0);
    });

    it('should normalize endpoint URL by removing trailing slash', async () => {
      await startServer((_req, res) => {
        res.writeHead(200);
        res.end(JSON.stringify({ done: true }) + '\n');
      });

      const provider = new OllamaProvider({ endpoint: `${baseUrl}/` });
      await runProviderConversationForTest({
        provider,
        messages: [],
        model: 'any',
        onChunk: () => {},
      });
      expect(capturedRequests[0]!.url).toBe('/api/chat');
    });

    it('should handle split NDJSON chunks', async () => {
      await startServer((_req, res) => {
        res.writeHead(200, { 'Content-Type': 'application/x-ndjson' });
        const json = JSON.stringify({ message: { content: 'Partial' } });
        res.write(json.slice(0, 10));
        res.write(json.slice(10) + '\n');
        res.write(JSON.stringify({ done: true }) + '\n');
        res.end();
      });

      const provider = new OllamaProvider({ endpoint: baseUrl });
      let result = '';
      await runProviderConversationForTest({
        provider,
        messages: [],
        model: 'llama3',
        onChunk: ({ chunk: chunk }) => {
          result += chunk;
        },
      });

      expect(result).toBe('Partial');
    });

    it('should handle mid-stream disconnection gracefully', async () => {
      await startServer((_req, res) => {
        res.writeHead(200, { 'Content-Type': 'application/x-ndjson' });
        res.write(JSON.stringify({ message: { content: 'Halfway' } }) + '\n');
        setTimeout(() => {
          res.destroy();
        }, 10);
      });

      const provider = new OllamaProvider({ endpoint: baseUrl });
      let result = '';
      try {
        await runProviderConversationForTest({
          provider,
          messages: [],
          model: 'llama3',
          onChunk: ({ chunk: chunk }) => {
            result += chunk;
          },
        });
      } catch (e) {
        // Expected
      }
      expect(result).toBe('Halfway');
    });

    it('should handle multimodal content conversion', async () => {
      await startServer((_req, res) => {
        res.writeHead(200);
        res.end(JSON.stringify({ done: true }) + '\n');
      });

      const provider = new OllamaProvider({ endpoint: baseUrl });
      await runProviderConversationForTest({
        provider,
        messages: [{
          role: 'user',
          content: [
            { type: 'text', text: 'Analyze this image:' },
            { type: 'image_url', image_url: { url: 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BfAQJAAgtOXYgAAAAASUVORK5CYII=' } },
          ],
        }],
        model: 'llava',
        onChunk: () => {},
      });

      expect(capturedRequests[0]!.body.messages[0].content).toBe('Analyze this image:');
      expect(capturedRequests[0]!.body.messages[0].images).toHaveLength(1);
      expect(capturedRequests[0]!.body.messages[0].images[0]).toBe('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BfAQJAAgtOXYgAAAAASUVORK5CYII=');
    });

    it('should handle multiple images in multimodal content', async () => {
      await startServer((_req, res) => {
        res.writeHead(200);
        res.end(JSON.stringify({ done: true }) + '\n');
      });

      const provider = new OllamaProvider({ endpoint: baseUrl });
      await runProviderConversationForTest({
        provider,
        messages: [{
          role: 'user',
          content: [
            { type: 'image_url', image_url: { url: 'data:image/png;base64,AQ==' } },
            { type: 'image_url', image_url: { url: 'data:image/png;base64,Ag==' } },
          ],
        }],
        model: 'multimodal',
        onChunk: () => {},
      });

      expect(capturedRequests[0]!.body.messages[0].images).toEqual(['AQ==', 'Ag==']);
    });

    it('should handle multiple text parts in multimodal content', async () => {
      await startServer((_req, res) => {
        res.writeHead(200);
        res.end(JSON.stringify({ done: true }) + '\n');
      });

      const provider = new OllamaProvider({ endpoint: baseUrl });
      await runProviderConversationForTest({
        provider,
        messages: [{
          role: 'user',
          content: [
            { type: 'text', text: 'Part 1. ' },
            { type: 'text', text: 'Part 2.' },
          ],
        }],
        model: 'llama3',
        onChunk: () => {},
      });

      expect(capturedRequests[0]!.body.messages[0].content).toBe('Part 1. Part 2.');
    });

    it('should handle all Ollama parameters', async () => {
      await startServer((_req, res) => {
        res.writeHead(200);
        res.end(JSON.stringify({ done: true }) + '\n');
      });

      const provider = new OllamaProvider({ endpoint: baseUrl });
      await runProviderConversationForTest({
        provider,
        messages: [],
        model: 'test-model',
        onChunk: () => {},
        parameters: {
          temperature: 0.5,
          topP: 0.8,
          maxCompletionTokens: 50,
          presencePenalty: 0.1,
          frequencyPenalty: 0.2,
          stop: ['END'],
          reasoning: { effort: 'none' },
        },
      });

      expect(capturedRequests[0]!.body.options).toEqual({
        temperature: 0.5,
        top_p: 0.8,
        num_predict: 50,
        presence_penalty: 0.1,
        frequency_penalty: 0.2,
        stop: ['END'],
      });
      expect(capturedRequests[0]!.body.think).toBe(false);
    });

    it('should retry without specific effort if Ollama reports it is not supported', async () => {
      let callCount = 0;
      await startServer((_req, res) => {
        callCount++;
        if (callCount === 1) {
          res.writeHead(400);
          res.end(JSON.stringify({ error: 'think value "high" is not supported' }));
        } else {
          res.writeHead(200);
          res.end(JSON.stringify({ message: { content: 'Recovered' }, done: true }) + '\n');
        }
      });

      const provider = new OllamaProvider({ endpoint: baseUrl });
      let result = '';
      await runProviderConversationForTest({
        provider,
        messages: [],
        model: 'llama3',
        onChunk: ({ chunk: chunk }) => {
          result += chunk;
        },
        parameters: {
          ...EMPTY_LM_PARAMETERS,
          reasoning: { effort: 'high' },
        },
      });

      expect(callCount).toBe(2);
      expect(result).toBe('Recovered');
      expect(capturedRequests).toHaveLength(2);
      expect(capturedRequests[0]!.body.think).toBe('high');
      expect(capturedRequests[1]!.body.think).toBe(true);
    });

    it('should NOT retry on other 400 errors even with reasoning', async () => {
      let callCount = 0;
      await startServer((_req, res) => {
        callCount++;
        res.writeHead(400);
        res.end(JSON.stringify({ error: 'Some other bad request' }));
      });

      const provider = new OllamaProvider({ endpoint: baseUrl });
      await expect(runProviderConversationForTest({
        provider,
        messages: [],
        model: 'llama3',
        onChunk: () => {},
        parameters: {
          ...EMPTY_LM_PARAMETERS,
          reasoning: { effort: 'high' },
        },
      })).rejects.toThrow(/Some other bad request/);

      expect(callCount).toBe(1);
    });

    it('should handle generateImage with progress', async () => {
      await startServer((_req, res) => {
        res.writeHead(200, { 'Content-Type': 'application/x-ndjson' });
        res.write(JSON.stringify({ done: false, completed: 1, total: 10 }) + '\n');
        res.write(JSON.stringify({ done: false, completed: 5, total: 10 }) + '\n');
        res.write(JSON.stringify({ done: true, image: 'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BfAQJAAgtOXYgAAAAASUVORK5CYII=' }) + '\n');
        res.end();
      });

      const provider = new OllamaProvider({ endpoint: baseUrl });
      const progress: any[] = [];
      const result = await provider.generateImage({
        prompt: 'a sunset',
        model: 'stable-diffusion',
        width: 512,
        height: 512,
        steps: 10,
        seed: 42,
        images: [],
        onProgress: (p) => {
          progress.push(p);
        },
        signal: undefined,
      });

      expect(progress).toEqual([
        { currentStep: 1, totalSteps: 10 },
        { currentStep: 5, totalSteps: 10 },
      ]);
      expect(result.image).toBeInstanceOf(Blob);
      expect(result.totalSteps).toBe(10);
    });

    it('should handle generateImage when final image is in trailing buffer', async () => {
      await startServer((_req, res) => {
        res.writeHead(200, { 'Content-Type': 'application/x-ndjson' });
        res.write(JSON.stringify({ done: false, completed: 1, total: 2 }) + '\n');
        // Write final JSON without trailing newline, it will be in buffer
        res.write(JSON.stringify({ done: true, image: 'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BfAQJAAgtOXYgAAAAASUVORK5CYII=' }));
        res.end();
      });

      const provider = new OllamaProvider({ endpoint: baseUrl });
      const result = await provider.generateImage({
        prompt: 'test',
        model: 'flux',
        width: 10,
        height: 10,
        steps: 2,
        seed: 1,
        images: [],
        onProgress: () => {},
        signal: undefined,
      });

      expect(result.image).toBeInstanceOf(Blob);
    });

    it('should respect AbortSignal in generateImage', async () => {
      await startServer((_req, res) => {
        res.writeHead(200, { 'Content-Type': 'application/x-ndjson' });
        res.write(JSON.stringify({ done: false, completed: 1, total: 10 }) + '\n');
        // Delayed response
      });

      const controller = new AbortController();
      const provider = new OllamaProvider({ endpoint: baseUrl });
      const promise = provider.generateImage({
        prompt: 'test',
        model: 'flux',
        width: 512,
        height: 512,
        steps: 10,
        seed: 1,
        images: [],
        onProgress: () => {
          controller.abort();
        },
        signal: controller.signal,
      });

      await expect(promise).rejects.toThrow();
    });

    it('should throw error if generateImage response contains no image data', async () => {
      await startServer((_req, res) => {
        res.writeHead(200, { 'Content-Type': 'application/x-ndjson' });
        res.write(JSON.stringify({ done: true }) + '\n');
        res.end();
      });

      const provider = new OllamaProvider({ endpoint: baseUrl });
      await expect(provider.generateImage({
        prompt: 'a car',
        model: 'flux',
        width: 10,
        height: 10,
        steps: 1,
        seed: 1,
        images: [],
        onProgress: () => {},
        signal: undefined,
      })).rejects.toThrow('Could not find image data in Ollama response.');
    });

    it('should handle generateImage errors with JSON bodies', async () => {
      await startServer((_req, res) => {
        res.writeHead(403);
        res.end(JSON.stringify({ error: 'Access denied to this model' }));
      });

      const provider = new OllamaProvider({ endpoint: baseUrl });
      await expect(provider.generateImage({
        prompt: 'any',
        model: 'restricted',
        width: 512,
        height: 512,
        steps: 10,
        seed: 1,
        images: [],
        onProgress: () => {},
        signal: undefined,
      })).rejects.toThrow('Ollama Image Generation Error (/api/generate, 403): Access denied to this model');

      expect(errorCount.value).toBe(1);
    });

    it('should handle listModelIds correctly', async () => {
      await startServer((_req, res) => {
        res.writeHead(200);
        res.end(JSON.stringify({
          models: [
            { name: 'llama3:latest' },
            { name: 'mistral:latest' },
          ],
        }));
      });

      const provider = new OllamaProvider({ endpoint: baseUrl });
      const models = await provider.listModelIds({ signal: undefined });
      expect(models).toEqual(['llama3:latest', 'mistral:latest']);
    });

    it('should include custom headers in all Ollama methods', async () => {
      await startServer((_req, res) => {
        res.writeHead(200);
        res.end(JSON.stringify({ done: true, models: [], image: 'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BfAQJAAgtOXYgAAAAASUVORK5CYII=' }) + '\n');
      });

      const provider = new OllamaProvider({
        endpoint: baseUrl,
        headers: [['X-Test', Secret.from({ value: 'Ollama' })]],
      });

      await runProviderConversationForTest({ provider, messages: [], model: 'm', onChunk: () => {} });
      expect(capturedRequests[0]!.headers['x-test']).toBe('Ollama');

      await provider.listModelIds({ signal: undefined });
      expect(capturedRequests[1]!.headers['x-test']).toBe('Ollama');

      await provider.generateImage({
        prompt: 'p',
        model: 'm',
        width: 1,
        height: 1,
        steps: 1,
        seed: 1,
        images: [],
        onProgress: () => {},
        signal: undefined,
      });
      expect(capturedRequests[2]!.headers['x-test']).toBe('Ollama');
    });

    it('should handle listModelIds API error with JSON message', async () => {
      await startServer((_req, res) => {
        res.writeHead(500);
        res.end(JSON.stringify({ error: 'Ollama crashed' }));
      });

      const provider = new OllamaProvider({ endpoint: baseUrl });
      await expect(provider.listModelIds({ signal: undefined })).rejects.toThrow(/Ollama crashed/);
      expect(errorCount.value).toBe(1);
    });

    it('should fail listModelIds if models field is missing in Ollama response', async () => {
      await startServer((_req, res) => {
        res.writeHead(200);
        res.end(JSON.stringify({ not_models: [] }));
      });

      const provider = new OllamaProvider({ endpoint: baseUrl });
      await expect(provider.listModelIds({ signal: undefined })).rejects.toThrow();
    });

    it('should handle various HTTP error status codes correctly in listModelIds', async () => {
      const errorCodes = [401, 404, 500];
      for (const code of errorCodes) {
        clearEvents();
        await startServer((_req, res) => {
          res.writeHead(code);
          res.end(JSON.stringify({ error: `Err ${code}` }));
        });

        const provider = new OllamaProvider({ endpoint: baseUrl });
        await expect(provider.listModelIds({ signal: undefined })).rejects.toThrow(new RegExp(`${code}`));

        expect(capturedRequests[0]!.url).toBe('/api/tags');

        await new Promise(r => server!.close(r));
        server = null;
        capturedRequests = [];
      }
    });

    it('should handle invalid Ollama chat chunk structure', async () => {
      await startServer((_req, res) => {
        res.writeHead(200, { 'Content-Type': 'application/x-ndjson' });
        res.write('{"wrong_key": "val"}\n');
        res.write('{"message":{"content":"Valid"}}\n');
        res.write('{"done":true}\n');
        res.end();
      });

      const provider = new OllamaProvider({ endpoint: baseUrl });
      let result = '';
      await expect(runProviderConversationForTest({
        provider,
        messages: [],
        model: 'llama3',
        onChunk: ({ chunk: chunk }) => {
          result += chunk;
        },
      })).rejects.toThrow();

      expect(result).toBe('');
      // OllamaChatChunkSchema uses .optional() for message, so it actually validates {}
      // But if it's completely wrong, it might fail depending on exact schema.
      // Current OllamaChatChunkSchema is very permissive (all optional).
    });

    it('should retry without specific effort but preserve other options', async () => {
      let callCount = 0;
      await startServer((_req, res) => {
        callCount++;
        if (callCount === 1) {
          res.writeHead(400);
          res.end(JSON.stringify({ error: 'think value "high" is not supported' }));
        } else {
          res.writeHead(200);
          res.end(JSON.stringify({ message: { content: 'OK' }, done: true }) + '\n');
        }
      });

      const provider = new OllamaProvider({ endpoint: baseUrl });
      await runProviderConversationForTest({
        provider,
        messages: [],
        model: 'm',
        onChunk: () => {},
        parameters: {
          ...EMPTY_LM_PARAMETERS,
          temperature: 0.1,
          stop: ['QED'],
          reasoning: { effort: 'high' },
        },
      });

      expect(capturedRequests).toHaveLength(2);
      // First attempt
      expect(capturedRequests[0]!.body.think).toBe('high');
      expect(capturedRequests[0]!.body.options.temperature).toBe(0.1);
      expect(capturedRequests[0]!.body.options.stop).toEqual(['QED']);
      // Second attempt (retry)
      expect(capturedRequests[1]!.body.think).toBe(true);
      expect(capturedRequests[1]!.body.options.temperature).toBe(0.1);
      expect(capturedRequests[1]!.body.options.stop).toEqual(['QED']);
    });

    it('should respect AbortSignal in listModelIds', async () => {
      await startServer((_req, res) => {
        // Delayed response
        setTimeout(() => {
          res.writeHead(200);
          res.end(JSON.stringify({ models: [] }));
        }, 100);
      });

      const controller = new AbortController();
      const provider = new OllamaProvider({ endpoint: baseUrl });
      const promise = provider.listModelIds({ signal: controller.signal });
      controller.abort();
      await expect(promise).rejects.toThrow();
    });

    it('should include OLLAMA_ORIGINS hint when fetch fails on file:// protocol', async () => {
      const { vi } = await import('vitest');
      const originalLocation = global.location;
      Object.defineProperty(global, 'location', {
        value: { protocol: 'file:' },
        writable: true,
        configurable: true,
      });

      // Mock fetch to fail immediately
      const fetchMock = vi.fn().mockRejectedValue(new Error('Failed to fetch'));
      vi.stubGlobal('fetch', fetchMock);

      const provider = new OllamaProvider({ endpoint: 'http://any.local' });
      await expect(provider.listModelIds({ signal: undefined })).rejects.toThrow(/OLLAMA_ORIGINS='\*'/);

      Object.defineProperty(global, 'location', { value: originalLocation });
      vi.unstubAllGlobals();
    }, 500);
  });
});

const EMPTY_LM_PARAMETERS = {
  temperature: undefined,
  topP: undefined,
  maxCompletionTokens: undefined,
  presencePenalty: undefined,
  frequencyPenalty: undefined,
  stop: undefined,
  reasoning: { effort: undefined },
};

describe('OllamaProvider runtime model management', () => {
  it('lists running models and maps optional API fields', async () => {
    const fetcher = vi.fn(async () => Response.json({
      models: [{
        name: 'qwen3:8b',
        model: 'qwen3:8b',
        size: 6_442_450_944,
        digest: 'digest-value',
        expires_at: '9999-12-31T23:59:59Z',
        size_vram: 5_905_580_032,
        context_length: 8192,
        details: {
          parent_model: '',
          format: 'gguf',
          family: 'qwen3',
          families: ['qwen3'],
          parameter_size: '8.2B',
          quantization_level: 'Q4_K_M',
        },
      }],
    }));
    const provider = new OllamaProvider({
      endpoint: 'http://localhost:11434/',
      headers: [['Authorization', Secret.from({ value: 'Bearer token' })]],
      fetcher,
    });

    await expect(provider.listRunningModels({ signal: undefined })).resolves.toEqual([{
      name: 'qwen3:8b',
      model: 'qwen3:8b',
      size: 6_442_450_944,
      digest: 'digest-value',
      expiresAt: '9999-12-31T23:59:59Z',
      sizeVram: 5_905_580_032,
      contextLength: 8192,
      details: {
        parentModel: '',
        format: 'gguf',
        family: 'qwen3',
        families: ['qwen3'],
        parameterSize: '8.2B',
        quantizationLevel: 'Q4_K_M',
      },
    }]);
    expect(fetcher).toHaveBeenCalledWith('http://localhost:11434/api/ps', {
      signal: undefined,
      headers: [['Authorization', 'Bearer token']],
    });
  });

  it('accepts null model families returned by Ollama', async () => {
    const provider = new OllamaProvider({
      endpoint: 'http://localhost:11434',
      fetcher: vi.fn(async () => Response.json({
        models: [{
          name: 'custom-model:latest',
          details: {
            parent_model: '',
            format: 'gguf',
            family: '',
            families: null,
            parameter_size: '',
            quantization_level: '',
          },
        }],
      })),
    });

    await expect(provider.listRunningModels({ signal: undefined })).resolves.toEqual([{
      name: 'custom-model:latest',
      model: undefined,
      size: undefined,
      digest: undefined,
      expiresAt: undefined,
      sizeVram: undefined,
      contextLength: undefined,
      details: {
        parentModel: '',
        format: 'gguf',
        family: '',
        families: undefined,
        parameterSize: '',
        quantizationLevel: '',
      },
    }]);
  });

  it('rejects an invalid running model response', async () => {
    const provider = new OllamaProvider({
      endpoint: 'http://localhost:11434',
      fetcher: vi.fn(async () => Response.json({ models: [{ name: 123 }] })),
    });

    await expect(provider.listRunningModels({ signal: undefined })).rejects.toThrow();
  });

  it('unloads a model through the generate endpoint', async () => {
    const fetcher = vi.fn<LmFetch>();
    fetcher.mockResolvedValue(Response.json({
      done: true,
      done_reason: 'unload',
    }));
    const provider = new OllamaProvider({
      endpoint: 'http://localhost:11434/',
      headers: [['X-API-Key', Secret.from({ value: 'secret' })]],
      fetcher,
    });

    await provider.unloadModel({ model: 'qwen3:8b', signal: undefined });

    expect(fetcher).toHaveBeenCalledTimes(1);
    const [url, init] = fetcher.mock.calls[0]!;
    expect(url).toBe('http://localhost:11434/api/generate');
    expect(init).toMatchObject({
      method: 'POST',
      headers: [
        ['Content-Type', 'application/json'],
        ['X-API-Key', 'secret'],
      ],
      signal: undefined,
    });
    expect(JSON.parse(String(init?.body))).toEqual({
      model: 'qwen3:8b',
      stream: false,
      keep_alive: 0,
    });
  });

  it("rejects an unload response without Ollama's unload reason", async () => {
    const provider = new OllamaProvider({
      endpoint: 'http://localhost:11434',
      fetcher: vi.fn(async () => Response.json({ done: true })),
    });

    await expect(provider.unloadModel({
      model: 'qwen3:8b',
      signal: undefined,
    })).rejects.toThrow();
  });
});
