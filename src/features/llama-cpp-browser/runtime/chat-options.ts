import { storageService } from '@/storage/service';
import { DEFAULT_LLAMA_CPP_BROWSER_MEMORY_POLICY } from '@/01-models/llama-cpp-browser-memory-policy';
import { parseRuntimeOptions, parsePerformanceRuntimeOptions } from './profile-policy';
import { mayUseQwen4Optimization, type RuntimeOptions, type GenerateInput } from '@/features/llama-cpp-browser/types';

function needsTextSettings({ options }: { options: RuntimeOptions }): boolean {
  return options.contextTokens === undefined
    || (mayUseQwen4Optimization({ profile: options.profile }) && options.architectureOptimizations?.qwen4 === undefined);
}

function mayReadMemoryPolicy({ options }: { options: RuntimeOptions }): boolean {
  // Add a read only when a profile may use the current placement optimization.
  // An already required read can carry the preference for any model or profile.
  return options.memoryPolicy === undefined && (options.profile === 'auto' || options.profile === 'webgpu-wasm64-jspi');
}

/** Capture the chat allocation request before entering the native lane. Audio
 * uses its own bounded context; never apply this preference to audio requests.
 * Explicit caller options (including measurements) override the stored value. */
function captureOptions({ options, parse, image, onOptionalReadFailure }: {
  options: RuntimeOptions, parse: typeof parseRuntimeOptions, image: 'needed' | 'deferred', onOptionalReadFailure?: () => void,
}): Promise<RuntimeOptions> {
  const accepted = parse({ options });
  const required = needsTextSettings({ options: accepted }) || (image === 'needed' && accepted.visionBf16Storage === undefined);
  const pending = !(required || mayReadMemoryPolicy({ options: accepted })) ? Promise.resolve(accepted) : storageService.loadSettings().then(settings => {
    const stored = settings?.experimental?.llamaCppBrowser;
    const contextTokens = accepted.contextTokens ?? stored?.contextTokens;
    // The UI supplies a common default. Each model load captures its own
    // request, allowing model-specific overrides without changing the tiers.
    const memoryPolicy = accepted.memoryPolicy ?? stored?.memoryPolicy;
    const visionBf16Storage = accepted.visionBf16Storage ?? stored?.visionBf16Storage;
    const qwen4 = accepted.architectureOptimizations?.qwen4 ?? stored?.architectureOptimizations?.qwen4;
    return parse({
      options: {
        ...accepted,
        ...(contextTokens === undefined ? {} : { contextTokens }),
        ...(memoryPolicy === undefined ? {} : { memoryPolicy }),
        ...(visionBf16Storage === undefined ? {} : { visionBf16Storage }),
        ...(qwen4 === undefined ? {} : { architectureOptimizations: { ...accepted.architectureOptimizations, qwen4 } }),
      },
    });
  }, required ? undefined : () => {
    // Looking up only the optional model memory preference cannot make an
    // otherwise accepted chat fail. The native load will use balanced.
    onOptionalReadFailure?.();
    return accepted;
  });
  // Acceptance can be superseded by a cancelled/skipped warmup. Its storage
  // read still settles; the lane owner observes errors when it awaits pending.
  void pending.catch(() => {});
  return pending;
}

export function captureChatOptions({ options }: { options: RuntimeOptions }): Promise<RuntimeOptions> {
  return captureOptions({ options, parse: parseRuntimeOptions, image: 'deferred' });
}

/** Explicit model preparation also loads an available image projector. */
export function captureProjectorOptions({ options }: { options: RuntimeOptions }): Promise<RuntimeOptions> {
  return captureOptions({ options, parse: parseRuntimeOptions, image: 'needed' });
}

export function capturePerformanceOptions({ options }: { options: RuntimeOptions }): Promise<RuntimeOptions> {
  return captureOptions({ options, parse: parsePerformanceRuntimeOptions, image: 'deferred' });
}

/** Only inspect modality; no I/O, hashing, native probes or new image copies. */
function imagePolicy({ messages }: { messages: GenerateInput['messages'] }): 'needed' | 'deferred' {
  for (const message of messages) {
    if (typeof message.content !== 'string') {
      for (const part of message.content) {
        switch (part.type) {
        case 'image': return 'needed';
        case 'text': break;
        default: {
          const exhaustive: never = part;
          throw new Error(String(exhaustive));
        }
        }
      }
    }
  }
  return 'deferred';
}

export function captureChatInputOptions({ options, messages }: { options: RuntimeOptions, messages: GenerateInput['messages'] }): Promise<RuntimeOptions> {
  return captureOptions({ options, parse: parseRuntimeOptions, image: needsTextSettings({ options }) || options.visionBf16Storage !== undefined ? 'deferred' : imagePolicy({ messages }) });
}

/** One owner, no global settings cache. Capture absence/default as well as explicit values. */
export function createOperationOptionsCapture({ options, kind }: { options: RuntimeOptions, kind: 'chat' | 'measurement' }) {
  const parse = (() => {
    switch (kind) {
    case 'chat': return parseRuntimeOptions;
    case 'measurement': return parsePerformanceRuntimeOptions;
    default: {
      const exhaustive: never = kind;
      throw new Error(String(exhaustive));
    }
    }
  })();
  const accepted = parse({ options });
  let optionalReadFailed = false;
  const initial = captureOptions({
    options: accepted,
    parse,
    image: 'deferred',
    onOptionalReadFailure() {
      optionalReadFailed = true;
    },
  });
  // An existing settings read also captures the projector preference, including undefined.
  let imageOptions = needsTextSettings({ options: accepted }) || accepted.visionBf16Storage !== undefined ? initial : undefined;
  return {
    initial,
    forMessages({ messages }: { messages: GenerateInput['messages'] }): Promise<RuntimeOptions> {
      if (imageOptions) {
        return imageOptions;
      }
      const policy = imagePolicy({ messages });
      switch (policy) {
      case 'deferred': return initial;
      case 'needed': {
        if (mayReadMemoryPolicy({ options: accepted })) {
          // A successful policy read already captured the projector setting.
          // After failure an image still needs that setting, but the default
          // memory policy is already fixed for this operation.
          imageOptions = initial.then(captured => optionalReadFailed
            ? captureOptions({ options: { ...captured, memoryPolicy: DEFAULT_LLAMA_CPP_BROWSER_MEMORY_POLICY }, parse, image: 'needed' })
            : captured);
          void imageOptions.catch(() => {});
        } else {
          imageOptions = captureOptions({ options: accepted, parse, image: 'needed' });
        }
        return imageOptions;
      }
      default: {
        const exhaustive: never = policy;
        throw new Error(String(exhaustive));
      }
      }
    },
  };
}

export const TEST_ONLY = {
};
