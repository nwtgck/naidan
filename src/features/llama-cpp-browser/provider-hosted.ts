import type { ChatGenerationItem, LmOperationProgress, LmProvider } from '@/01-models/lm';
import { llamaCppBrowserService } from '@/features/llama-cpp-browser';
import { createLlamaCppGeneration, createScopedGeneration } from './provider-generation';
import type { GenerateInput } from './types';
import type { LlamaCppBrowserService } from './service-contract';
import { readModelInventory } from './composables/model-inventory';

class HostedLlamaCppBrowserProvider implements LmProvider {
  private readonly service: Pick<LlamaCppBrowserService, 'listModelEntries' | 'generate' | 'runGenerationOperation'>;

  private readonly imageInput: GenerateInput['imageInput'];

  constructor({ service, imageInput }: { service: Pick<LlamaCppBrowserService, 'listModelEntries' | 'generate' | 'runGenerationOperation'>, imageInput?: GenerateInput['imageInput'] }) {
    this.service = service;
    this.imageInput = imageInput;
  }

  async listModelIds({ signal }: { signal: AbortSignal | undefined }): Promise<string[]> {
    return (await this.service.listModelEntries({ signal })).map(model => model.modelId);
  }

  chat({ messages, model, parameters, tools, readBinaryObject, debug, signal, onGenerationMetrics }: { messages: Parameters<LmProvider['chat']>[0]['messages'], model: Parameters<LmProvider['chat']>[0]['model'], parameters: Parameters<LmProvider['chat']>[0]['parameters'], tools: Parameters<LmProvider['chat']>[0]['tools'], readBinaryObject: Parameters<LmProvider['chat']>[0]['readBinaryObject'], debug: Parameters<LmProvider['chat']>[0]['debug'], signal: Parameters<LmProvider['chat']>[0]['signal'], onGenerationMetrics?: Parameters<LmProvider['chat']>[0]['onGenerationMetrics'] }): AsyncIterable<ChatGenerationItem> {
    return createLlamaCppGeneration({ request: { messages, model, parameters, tools, readBinaryObject, debug, signal, onGenerationMetrics }, generate: this.service.generate.bind(this.service), imageInput: this.imageInput });
  }

  async runChatOperation({ modelId, signal, operation, onProgress }: { modelId?: string, signal: Parameters<NonNullable<LmProvider['runChatOperation']>>[0]['signal'], operation: Parameters<NonNullable<LmProvider['runChatOperation']>>[0]['operation'], onProgress?: Parameters<NonNullable<LmProvider['runChatOperation']>>[0]['onProgress'] }): Promise<void> {
    const notify = ({ progress }: { progress: LmOperationProgress }): void => {
      try {
        if (onProgress) {
          void Promise.resolve(onProgress({ progress })).catch(() => undefined);
        }
      } catch { /* Display-only, independent of operation success. */ }
    };
    if (!signal?.aborted) {
      notify({ progress: { phase: 'queued', completed: 0, total: 0 } });
    }
    await this.service.runGenerationOperation({
      modelId,
      signal,
      onProgress({ progress }) {
        if (signal?.aborted) {
          return;
        }
        const { phase, completed, total } = progress;
        switch (phase) {
        case 'initializing': case 'loading': case 'prefill': case 'generating': notify({ progress: { phase, completed, total } });
          break;
        case 'importing': case 'decoding-audio': break;
        default: {
          const exhaustive: never = phase;
          throw new Error(String(exhaustive));
        }
        }
      },
      operation: async ({ scope }) => {
        const owned = createScopedGeneration({ scope, imageInput: this.imageInput });
        let failure: { error: unknown } | undefined;
        try {
          await operation({ chat: owned.chat, signal: scope.signal });
        } catch (error) {
          failure = { error };
        }
        try {
          await owned.close();
        } catch (error) {
          if (failure !== undefined && failure.error !== error) {
            throw new AggregateError([failure.error, error], 'Chat operation and cleanup failed.');
          }
          throw error;
        }
        if (failure !== undefined) {
          throw failure.error;
        }
      },
    });
  }
}

export function createLlamaCppProvider({ service }: { service: Pick<LlamaCppBrowserService, 'listModelEntries' | 'generate' | 'runGenerationOperation'> }): LmProvider {
  return new HostedLlamaCppBrowserProvider({ service });
}

export class LlamaCppBrowserProvider extends HostedLlamaCppBrowserProvider {
  constructor({ imageInput }: { imageInput: GenerateInput['imageInput'] } = { imageInput: undefined }) {
    super({ service: llamaCppBrowserService, imageInput });
  }

  override async listModelIds({ signal, refresh }: { signal: AbortSignal | undefined, refresh?: 'reload' }): Promise<string[]> {
    const { models } = await readModelInventory({ signal, mode: refresh ?? 'ensure' });
    return models.map(({ modelId }) => modelId);
  }
}
export const TEST_ONLY = {
};
