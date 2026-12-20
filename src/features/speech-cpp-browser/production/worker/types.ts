import { z } from 'zod';
import { audioOutputSchema, audioProgressSchema, productionInputSchema, type AudioOutput, type AudioProgressCallback, type ProductionInput } from '@/01-models/audio-inference';
import type { SpeechArtifact } from '@/features/speech-cpp-browser/artifacts';
import { speechFailureSchema, speechLoadSchema } from '@/features/speech-cpp-browser/worker/protocol';

export type RunProductionWorker = ({ file, input, signal, onProgress }: {
  file: File, input: ProductionInput, signal: AbortSignal, onProgress: AudioProgressCallback,
}) => Promise<AudioOutput>;

export const productionRequestSchema = speechLoadSchema.pick({ file: true, artifact: true, baseUrl: true }).extend({ input: productionInputSchema });
export const productionResultSchema = z.discriminatedUnion('kind', [
  z.object({ kind: z.literal('completed'), output: audioOutputSchema }),
  z.object({ kind: z.literal('failed'), failure: speechFailureSchema }),
]);
export const productionProgressSchema = z.object({ type: z.literal('naidan_speech_production_progress_v1'), progress: audioProgressSchema });
export const productionCancelSchema = z.object({ type: z.literal('naidan_speech_production_cancel_v1') });

export type ProductionWorker = {
  run({ file, artifact, baseUrl, input }: { file: File, artifact: SpeechArtifact, baseUrl: string, input: ProductionInput }): Promise<z.infer<typeof productionResultSchema>>;
};

export const TEST_ONLY = {
};
