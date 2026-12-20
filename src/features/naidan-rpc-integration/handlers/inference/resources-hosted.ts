import { resolveVaeTileSize } from '@/features/image-generation/vae-tile-size';
import { imageModelParameterDefaults, resolveImageModelParameter } from '@/features/image-generation/model-parameter-defaults';
import { temporaryModelFiles } from '@/logic/temporary-model-files';
import { temporaryImageRepositories } from '@/features/stable-diffusion-cpp-browser/logic/temporary-repositories';
import { imageModelLocation } from '@/features/stable-diffusion-cpp-browser/logic/model-location';
import { createReadOnlyLlamaCppClient, llamaCppBrowserService } from '@/features/llama-cpp-browser/index-hosted';
import { idToRaw } from '@/01-models/ids';
import type { HostModelDirectoryId } from '@/01-models/ids';
import { listHostImageRepositories, listImageRepositories } from '@/features/stable-diffusion-cpp-browser/logic/repository-store';
import { scanImageRepositories } from '@/features/stable-diffusion-cpp-browser/logic/model-candidates';
import type { ModelCandidate } from '@/features/stable-diffusion-cpp-browser/logic/model-candidates';
import { createImageEngineClient } from '@/features/stable-diffusion-cpp-browser/inference/engine';
import type { ImageClient } from '@/features/stable-diffusion-cpp-browser/worker/types';
import { rememberManagedImageFile } from '@/features/stable-diffusion-cpp-browser/worker/shared-model-source';
import { initialProfile } from '@/features/stable-diffusion-cpp-browser/capabilities';
import { configurationSchema, requestSchema, workerResultSchema, resolveBf16WeightType } from '@/features/stable-diffusion-cpp-browser/types';
import type { Request, ModelSlot } from '@/features/stable-diffusion-cpp-browser/types';
import rawConfiguration from 'virtual:stable-diffusion-cpp-browser/config';
import speechConfiguration from 'virtual:speech-cpp-browser/config';
import { speechHostedUnavailableReason } from '@/features/speech-cpp-browser/runtime/hosted-capability';
import { bindAudioInference } from './resources';
import type { OwnedInferenceResources } from './resources';
import { imageModelSelectionSchema, imageCatalogItemSchema, peerImageParametersSchema, peerImageResolvedParametersSchema } from '@/features/naidan-rpc-integration/contract';
import type { PeerImageFile, PeerImageCatalogItem } from '@/features/naidan-rpc-integration/contract';
import { NaidanRpcError } from '@/features/naidan-rpc';
import { createImageGenerationFailure, readImageGenerationNativeFailureContext } from '@/features/naidan-rpc-integration/handlers/inference/image-generation-failure';
import type { ImageGenerationFailure, ImageGenerationNativeFailureContext } from '@/features/naidan-rpc-integration/handlers/inference/image-generation-failure';
import { sanitizeImageLog } from '@/features/stable-diffusion-cpp-browser/diagnostics';
import { createVerifiedImageModelFiles } from './verified-image-model-files';

function selectedFile({ candidate }: { candidate: ModelCandidate }): PeerImageFile {
  const file = candidate.files.find(item => item.relativePath === candidate.primaryRelativePath)?.file;
  if (!file) {
    throw new Error('The model file is missing');
  }
  const location = imageModelLocation({ repositoryKey: candidate.repositoryKey, hostSource: candidate.hostSource, relativePath: candidate.primaryRelativePath });
  return {
    location: (() => {
      switch (location.kind) {
      case 'opfs': case 'temp': return location;
      case 'host': return { ...location, directoryId: idToRaw({ id: location.directoryId }) };
      default: {
        const exhaustive: never = location;
        throw new Error(String(exhaustive));
      }
      }
    })(),
    expected: { size: file.size, lastModified: file.lastModified },
  };
}

function matches({ candidate, file }: { candidate: ModelCandidate, file: PeerImageFile }): boolean {
  const { location, expected } = file;
  const own = selectedFile({ candidate });
  const present = (() => {
    switch (location.kind) {
    case 'opfs': case 'temp': return own.location.kind === location.kind && own.location.path === location.path;
    case 'host': return own.location.kind === 'host' && own.location.directoryId === location.directoryId && own.location.path === location.path;
    default: {
      const exhaustive: never = location;
      throw new Error(String(exhaustive));
    }
    }
  })();
  // Temporary names intentionally accept the currently registered file, even
  // when a persisted caller supplies metadata from a previous registration.
  if (location.kind !== 'temp' && present && expected && (own.expected?.size !== expected.size || own.expected.lastModified !== expected.lastModified)) {
    throw new Error('The selected model changed since it was listed');
  }
  return present;
}

function modelFile({ candidate, slot }: { candidate: ModelCandidate, slot: ModelSlot }): Request['models'][number] {
  if (candidate.issue || !candidate.roles.includes(slot)) {
    throw new Error('The model cannot serve the requested role');
  }
  const main = candidate.files.find(file => file.relativePath === candidate.primaryRelativePath);
  if (!main) {
    throw new Error('The model file is missing');
  }
  return {
    slot,
    file: main.file,
    relativePath: candidate.primaryRelativePath,
    companions: candidate.files.filter(file => file.relativePath !== candidate.primaryRelativePath).map(({ file, relativePath }) => ({ file, relativePath })).sort((left, right) => left.relativePath.localeCompare(right.relativePath)),
  };
}

/** Existing files and explicit per-call selections only. Download, import,
 * model deletion, provider preference changes and provider history writes are
 * intentionally absent, not unfinished remote-management TODOs. */
export function createReadOnlyResources({ directories }: { directories(): readonly { id: HostModelDirectoryId, name: string }[] }): OwnedInferenceResources {
  const lifetime = new AbortController();
  const chat = createReadOnlyLlamaCppClient();
  const audioRetirements = new Set<Promise<void>>();
  let closing: Promise<void> | undefined;
  const operationSignal = ({ signal }: { signal: AbortSignal }) => {
    const combined = AbortSignal.any([signal, lifetime.signal]);
    combined.throwIfAborted();
    return combined;
  };
  let image: ImageClient | undefined;
  const verifiedModels = createVerifiedImageModelFiles();
  let imageBusy = false;
  let imageRetirement: Promise<void> = Promise.resolve();
  const inventory = async ({ signal }: { signal: AbortSignal }) => {
    signal.throwIfAborted();
    const opfs = await listImageRepositories({ signal }).catch(error => {
      if (typeof navigator.storage?.getDirectory !== 'function') {
        return [];
      }
      throw error;
    });
    const host = await listHostImageRepositories({ directories: directories().map(({ id, name }) => ({ directoryId: idToRaw({ id }), directoryName: name })), signal });
    signal.throwIfAborted();
    const roots = temporaryModelFiles.list();
    const result = await scanImageRepositories({ repositories: [...opfs, ...host, ...temporaryImageRepositories({ roots })], signal });
    signal.throwIfAborted();
    const stale = new Set(roots.filter(root => temporaryModelFiles.get({ rootPath: root.rootPath }) !== root).map(root => root.rootPath));
    // A removed root must not reappear through a late scan. This only protects
    // an in-flight read; the next request freely resolves any same-name replacement.
    return { ...result, candidates: result.candidates.filter(candidate => !stale.has(candidate.repositoryKey)) };
  };
  return {
    audio: bindAudioInference({
      async dispatch({ signal, run }) {
        signal = operationSignal({ signal });
        // A saved GGUF alone does not make this device a usable audio target.
        // Check discovery as well as execution before loading the local engine.
        const unavailable = speechHostedUnavailableReason({ configuration: speechConfiguration });
        if (unavailable !== undefined) {
          throw new Error('Local audio inference is unavailable (' + unavailable + ')');
        }
        const retired = Promise.withResolvers<void>();
        audioRetirements.add(retired.promise);
        try {
          const { localAudioInference } = await import('@/features/audio-studio/local-inference');
          signal.throwIfAborted();
          const result = await run({ audio: localAudioInference, signal });
          signal.throwIfAborted();
          return result;
        } finally {
          retired.resolve();
          audioRetirements.delete(retired.promise);
        }
      },
    }),
    async listChatModels({ signal }) {
      signal = operationSignal({ signal });
      const models = await llamaCppBrowserService.listModelEntries({ signal });
      signal.throwIfAborted();
      return models.map(({ modelId }) => ({ modelId }));
    },
    async generateChat({ input, signal, onEvent, onProgress }) {
      signal = operationSignal({ signal });
      const result = await chat.generate({
        input,
        signal,
        onEvent,
        onProgress: ({ progress }) => {
          let phase: 'computing' | 'loading' | 'decoding';
          const current = progress.phase;
          switch (current) {
          case 'generating': case 'prefill': phase = 'computing';
            break;
          case 'loading': case 'initializing': case 'importing': phase = 'loading';
            break;
          case 'decoding-audio': phase = 'decoding';
            break;
          default: {
            const exhaustive: never = current;
            throw new Error(String(exhaustive));
          }
          }
          onProgress({ value: { phase, completed: progress.completed, total: progress.total } });
        },
      });
      signal.throwIfAborted();
      return result;
    },
    async listImageModels({ signal }) {
      signal = operationSignal({ signal });
      const config = configurationSchema.parse(rawConfiguration);
      switch (config.kind) {
      case 'unavailable': return [];
      case 'available': break;
      default: {
        const exhaustive: never = config;
        throw new Error(String(exhaustive));
      }
      }
      const result: PeerImageCatalogItem[] = [];
      const candidates = (await inventory({ signal })).candidates.filter(candidate => !candidate.issue && candidate.files.length
        && (candidate.roles.length || candidate.classes.includes('lora')));
      if (candidates.length > 256) {
        throw new NaidanRpcError({ code: 'RESOURCE_EXHAUSTED' });
      }
      const ranks = new Map([...candidates].sort((a, b) => a.candidateKey.localeCompare(b.candidateKey)).map((candidate, rank) => [candidate.candidateKey, rank]));
      const groups = new Map([...new Set(candidates.map(candidate => candidate.repositoryKey))].map((key, group) => [key, group]));
      for (const candidate of candidates) {
        const roles = candidate.classes.includes('lora') ? ['lora' as const] : candidate.roles;
        if (!roles.length) {
          continue;
        }
        const file = selectedFile({ candidate });
        // A split diffusion file is not a ready-to-generate model bundle. Do
        // not infer missing encoders/VAE or use the owner's saved editor preset.
        const selection = candidate.roles.includes('model') && !candidate.classes.includes('lora') ? { primary: { slot: 'model' as const, file }, components: [], loras: [] } : undefined;
        result.push(imageCatalogItemSchema.parse({
          label: candidate.primaryRelativePath,
          file,
          roles,
          selection,
          facts: { family: candidate.family, classes: candidate.classes, variant: candidate.variant, evidence: candidate.evidence.slice(0, 8).map(value => value.slice(0, 256)) },
          selectionHints: { version: 1, repositoryGroup: groups.get(candidate.repositoryKey)!, totalBytes: candidate.size, tieBreakRank: ranks.get(candidate.candidateKey)! },
        }));
      }
      signal.throwIfAborted();
      return result;
    },
    async generateImage({ input, signal, onProgress, onPreview }) {
      signal = operationSignal({ signal });
      if (imageBusy) {
        throw createImageGenerationFailure({ error: new NaidanRpcError({ code: 'RESOURCE_EXHAUSTED' }), stage: 'admission', reason: 'engine-busy', profile: undefined, gpu: false, nativeContext: undefined });
      }
      imageBusy = true;
      const retired = Promise.withResolvers<void>();
      imageRetirement = retired.promise;
      let stage: ImageGenerationFailure['stage'] = 'model-selection';
      let reason: ImageGenerationFailure['reason'] = 'model-selection-failed';
      let profile: string | undefined;
      let gpu = false;
      let failedStage: ImageGenerationFailure['stage'] | undefined;
      let nativeContext: ImageGenerationNativeFailureContext | undefined;
      try {
        const selection = imageModelSelectionSchema.parse(input.modelSelection);
        const candidates = (await inventory({ signal })).candidates;
        const find = ({ file }: { file: PeerImageFile }) => {
          const candidate = candidates.find(candidate => !candidate.issue && matches({ candidate, file }));
          if (!candidate) {
            throw new Error('The requested model is missing or outside the permitted roots');
          }
          return candidate;
        };
        const selectedModels = [{ candidate: find({ file: selection.primary.file }), slot: selection.primary.slot },
          ...selection.components.map(({ slot, file }) => ({ candidate: find({ file }), slot }))];
        const models = selectedModels.map(({ candidate, slot }) => modelFile({ candidate, slot }));
        const selectedLoras: ModelCandidate[] = [];
        const loras = selection.loras.map(({ file, strength }) => {
          const candidate = find({ file });
          if (!candidate.classes.includes('lora') || candidate.files.length !== 1) {
            throw new Error('The requested adapter is not a single LoRA file');
          }
          selectedLoras.push(candidate);
          return { file: candidate.files[0]!.file, relativePath: candidate.primaryRelativePath, strength };
        });
        stage = 'runtime-init';
        reason = 'runtime-unavailable';
        const config = configurationSchema.parse(rawConfiguration);
        switch (config.kind) {
        case 'unavailable': throw new Error('Local image inference is not included in this build');
        case 'available': break;
        default: {
          const exhaustive: never = config;
          throw new Error(String(exhaustive));
        }
        }
        const artifact = config.artifacts.find(artifact => artifact.profile === initialProfile());
        if (!artifact) {
          throw new Error('The local image profile is not available');
        }
        profile = artifact.profile;
        stage = 'input';
        reason = 'invalid-input';
        const { stepsPreference, guidancePreference, vaeTileSizePreference, ...parameters } = peerImageParametersSchema.parse(input.parameters);
        const primary = selectedModels[0]!.candidate;
        const defaults = imageModelParameterDefaults({ model: primary });
        const resolvedParameters = peerImageResolvedParametersSchema.parse({
          steps: resolveImageModelParameter({ preference: stepsPreference, fallback: defaults.steps.value }),
          guidance: resolveImageModelParameter({ preference: guidancePreference, fallback: defaults.guidance.value }),
          vaeTileSize: resolveVaeTileSize({ preference: vaeTileSizePreference, family: primary.family }),
        });
        const request = requestSchema.parse({
          artifact,
          models,
          loras,
          debug: 'off',
          weightResidency: 'auto',
          baseUrl: new URL(import.meta.env.BASE_URL, document.baseURI).href,
          preview: input.preview,
          imageInputs: { initImage: input.imageInputs.initial, referenceImages: input.imageInputs.references, strength: input.imageInputs.strength },
          parameters: {
            ...parameters,
            ...resolvedParameters,
            vaeTiling: true,
            flashAttention: false,
            // RPC has no precision control. Preserve its existing F32 default
            // for active LoRAs, whose immediate application cannot modify retained BF16.
            bf16WeightType: resolveBf16WeightType({ value: loras.some(lora => lora.strength !== 0) ? 'f32' : undefined, bf16WeightRetention: artifact.bf16WeightRetention === true }),
            qwenVaePolicy: 'bounded',
            conditioningCacheSize: 0,
            modelArguments: '',
          },
        });
        stage = 'model-selection';
        reason = 'model-selection-failed';
        const selectedCandidates = [...selectedModels.map(({ candidate }) => candidate), ...selectedLoras];
        const preparedModels = await verifiedModels.prepare({
          signal,
          files: selectedCandidates.flatMap(candidate =>
            candidate.files.map(({ relativePath, file, receipt }) => ({
              key: JSON.stringify({ location: selectedFile({ candidate }).location, member: relativePath, publication: receipt?.source }),
              file,
              expectedSha256: (() => {
                const source = receipt?.source;
                if (!source) {
                  return undefined;
                }
                switch (source.kind) {
                case 'local': return undefined;
                case 'hugging-face': return source.sha256;
                default: {
                  const exhaustive: never = source;
                  throw new Error(String(exhaustive));
                }
                }
              })(),
            }))),
        });
        const verifiedFile = ({ file }: { file: File }) => {
          const retained = preparedModels.verifiedFiles.get(file);
          if (!retained) {
            throw new Error('Model file was not verified');
          }
          return retained;
        };
        for (const { repositoryKey, hostSource, files } of selectedCandidates) {
          for (const { relativePath, file } of files) {
            const verified = verifiedFile({ file });
            rememberManagedImageFile({
              file: verified.file,
              verifiedSha256: verified.sha256,
              location: imageModelLocation({ repositoryKey, hostSource, relativePath }),
            });
          }
        }
        // Request is our private validated snapshot; replace only the verified File references.
        for (const model of request.models) {
          model.file = verifiedFile({ file: model.file }).file;
          for (const companion of model.companions ?? []) {
            companion.file = verifiedFile({ file: companion.file }).file;
          }
        }
        for (const lora of request.loras) {
          lora.file = verifiedFile({ file: lora.file }).file;
        }
        stage = 'runtime-init';
        reason = 'runtime-unavailable';
        signal.throwIfAborted();
        image ??= createImageEngineClient({ onReleased: () => verifiedModels.clear() });
        stage = 'worker';
        reason = 'engine-failed';
        const rawResult = await image.generate({
          request,
          signal,
          onPreview: ({ frame }) => {
            signal.throwIfAborted();
            onPreview({ frame });
          },
          onProgress: ({ event }) => {
            signal.throwIfAborted();
            let phase: 'computing' | 'loading' | 'decoding' | 'encoding';
            const current = event.phase;
            switch (current) {
            case 'sampling': phase = 'computing';
              break;
            case 'runtime': case 'model': phase = 'loading';
              break;
            case 'decoding': case 'encoding': phase = current;
              break;
            default: {
              const exhaustive: never = current;
              throw new Error(String(exhaustive));
            }
            }
            onProgress({ value: { phase, completed: event.step, total: event.steps } });
          },
          onDiagnostic: ({ diagnostic }) => {
            switch (diagnostic.event) {
            case 'start': case 'complete': case 'progress': stage = diagnostic.stage;
              break;
            case 'failed':
              failedStage ??= (() => {
                const current = diagnostic.stage;
                switch (current) {
                case 'worker': return stage;
                case 'runtime-fetch': case 'runtime-init': case 'model-header': case 'model-load': case 'generation':
                case 'sampling': case 'decoding': case 'encoding': case 'cleanup': return current;
                default: {
                  const exhaustive: never = current;
                  throw new Error(String(exhaustive));
                }
                }
              })();
              nativeContext ??= readImageGenerationNativeFailureContext({ fields: diagnostic.fields });
              break;
            case 'gpu':
              if (/^(?:uncaptured GPU error:|device lost:|GPU error scope:)/.test(diagnostic.message ?? '')) {
                gpu = true;
                failedStage ??= diagnostic.stage;
              }
              break;
            case 'request': case 'native': case 'file-summary': case 'file-read': case 'waiting': case 'cancelled': case 'dropped': break;
            default: {
              const exhaustive: never = diagnostic.event;
              throw new Error(String(exhaustive));
            }
            }
          },
        });
        signal.throwIfAborted();
        stage = 'output-validation';
        reason = 'invalid-output';
        const result = workerResultSchema.parse(rawResult);
        if ('cancelled' in result) {
          throw new DOMException('Image generation cancelled', 'AbortError');
        }
        preparedModels.commit();
        return { ...result, resolvedParameters };
      } catch (error) {
        signal.throwIfAborted();
        if (error instanceof DOMException && error.name === 'AbortError') {
          throw error;
        }
        const failure = createImageGenerationFailure({ error, stage: failedStage ?? stage, reason, profile, gpu, nativeContext });
        // Detailed native context stays on the provider. Exported context is
        // deliberately limited to the public error fields above.
        try {
          console.error('[naidan-peer-rpc:image]', {
            ...failure.details,
            message: sanitizeImageLog({
              message: error instanceof Error ? error.message : String(error),
              secrets: [input.parameters.prompt, input.parameters.negativePrompt],
            }),
          });
        } catch { /* Diagnostics must not replace the original failure. */ }
        throw failure;
      } finally {
        imageBusy = false;
        retired.resolve();
      }
    },
    dispose() {
      if (closing) {
        return closing;
      }
      const completed = Promise.withResolvers<void>();
      closing = completed.promise;
      lifetime.abort();
      verifiedModels.clear();
      const retiring = chat.dispose();
      // The image owner aborts immediately; acknowledgment also waits for the
      // in-flight resource call. Never release another local UI owner's cache.
      let imageDisposal: Promise<void>;
      try {
        image?.dispose();
        imageDisposal = Promise.resolve();
      } catch (error) {
        imageDisposal = Promise.reject(error);
      }
      image = undefined;
      // A failing dispose must not let the other native operation retire early.
      void Promise.allSettled([retiring, imageRetirement, imageDisposal, ...audioRetirements]).then(results => {
        for (const result of results) {
          switch (result.status) {
          case 'fulfilled': break;
          case 'rejected': completed.reject(result.reason);
            return;
          default: {
            const exhaustive: never = result;
            throw new Error(String(exhaustive));
          }
          }
        }
        completed.resolve();
      }).catch(completed.reject);
      return closing;
    },
  };
}

export const TEST_ONLY = {
  matches,
  modelFile,
};
