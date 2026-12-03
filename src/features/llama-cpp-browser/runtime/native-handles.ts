import type { LowLevelFunctions, NativeConstantName, NativeMemory, NativeRecordName } from 'llama-cpp-browser-core/llama-cpp/api/functions';

type NativeResult<Name extends keyof LowLevelFunctions> = Awaited<ReturnType<LowLevelFunctions[Name]>>;

export type LlamaAllocation = ReturnType<NativeMemory['alloc']>;
export type LlamaModel = Exclude<NativeResult<'llama_model_load_from_file'>, 0n>;
export type LlamaModelPathTable = Exclude<Parameters<LowLevelFunctions['llama_model_load_from_splits']>[0], 0n>;
export type LlamaContext = Exclude<NativeResult<'llama_init_from_model'>, 0n>;
export type LlamaVocabulary = Exclude<NativeResult<'llama_model_get_vocab'>, 0n>;
export type LlamaMemory = NativeResult<'llama_get_memory'>;
export type LlamaCharBuffer = Exclude<Parameters<LowLevelFunctions['llama_token_to_piece']>[2], 0n>;
export type LlamaStateBuffer = Exclude<Parameters<LowLevelFunctions['llama_state_seq_get_data']>[1], 0n>;
export type LlamaTokenBuffer = Exclude<Parameters<LowLevelFunctions['llama_tokenize']>[3], 0n>;
export type MtmdContext = Exclude<NativeResult<'mtmd_init_from_file'>, 0n>;
export type MtmdBitmap = Exclude<NativeResult<'mtmd_bitmap_init'>, 0n>;
export type MtmdInputChunks = Exclude<NativeResult<'mtmd_input_chunks_init'>, 0n>;
export type MtmdAudioStream = Exclude<NativeResult<'mtmd_audio_stream_init'>, 0n>;
export type MtmdAudioGenerator = Exclude<NativeResult<'mtmd_helper_gen_audio_init'>, 0n>;
export type MtmdInputParts = Exclude<Parameters<LowLevelFunctions['mtmd_tokenize_from_parts']>[2], 0n>;

declare const allocRecord: NativeMemory['allocRecord'];
export type LlamaRecordAllocation<Name extends string> = Name extends NativeRecordName ? ReturnType<typeof allocRecord<Name>> : bigint;

declare const readConstant: NativeMemory['constant'];
export type LlamaConstant<Name extends string> = Name extends NativeConstantName ? ReturnType<typeof readConstant<Name>> : number;

// Export internal state and logic used only for testing here. Do not reference these in production logic.
// ESLint-required for TypeScript modules.
export const TEST_ONLY = {
};
