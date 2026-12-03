import { llamaCppBrowserModelFiles } from '@/features/llama-cpp-browser/model-files';
import { speechError } from '@/features/speech-cpp-browser/types';
import { inspectSpeechRecognitionCandidate } from './model-file';
import { rememberStoredSpeechModel } from '@/features/speech-cpp-browser/model-source';

async function capture({ modelId, signal }: { modelId: string, signal: AbortSignal | undefined }) {
  const resolved = await llamaCppBrowserModelFiles.inspectModelFiles({ modelId, signal });
  const { directory } = resolved;
  signal?.throwIfAborted();
  const primary = directory.primaryFile;
  const candidate = await inspectSpeechRecognitionCandidate({ file: primary.file, name: primary.file.name, signal });
  if (candidate.kind === 'recognition' && directory.files.length !== 1) {
    throw speechError({ code: 'invalid_model', message: 'Recognition requires one complete model file without companions' });
  }
  return { candidate, resolved };
}

export async function inspectStoredSpeechRecognitionModel({ modelId, signal }: { modelId: string, signal: AbortSignal | undefined }) {
  return (await capture({ modelId, signal })).candidate;
}

export async function openStoredSpeechRecognitionModel({ modelId, signal }: { modelId: string, signal: AbortSignal | undefined }): Promise<File> {
  const { candidate, resolved } = await capture({ modelId, signal });
  switch (candidate.kind) {
  case 'recognition':
    rememberStoredSpeechModel({ resolved });
    return resolved.directory.primaryFile.file;
  case 'other': throw speechError({ code: 'invalid_model', message: 'Selected model is not a supported speech recognition model' });
  default: {
    const exhaustive: never = candidate;
    throw new Error(String(exhaustive));
  }
  }
}

export const TEST_ONLY = {
};
