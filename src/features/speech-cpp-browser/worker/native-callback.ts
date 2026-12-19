import type { CDouble, CFunction, CInt, CPointer, CSizeT, CSpeechLogLevel, CVoid, FnPtr } from 'speech-cpp-browser-core/speech-cpp/api/functions';
import type { Core } from 'speech-cpp-browser-core/speech-cpp/host';

type Callbacks = {
  audio: Parameters<Core['api']['speech_synthesize']>[1],
  dialogue: Parameters<Core['api']['speech_dialogue_start']>[2],
  progress: Parameters<Core['api']['speech_request_set_progress']>[1],
  log: Parameters<Core['api']['speech_log_set']>[0],
};

type RawArgument<Parameter> = Parameter extends CPointer<unknown> | CSizeT ? number | bigint
  : Parameter extends CDouble | CSpeechLogLevel ? number : never;
type RawArguments<Arguments extends readonly unknown[]> = { [Index in keyof Arguments]: RawArgument<Arguments[Index]> };
type NativeSignature<Pointer> = Pointer extends FnPtr<infer Signature> ? Signature : never;
type RawCallback<Pointer> = NativeSignature<Pointer> extends CFunction<infer Args, infer Result, string, boolean, boolean, string | undefined>
  // eslint-disable-next-line local-rules-named-args/require-named-args -- Emscripten calls the C callback with these positional Wasm scalars.
  ? (...args: RawArguments<Args>) => (Result extends CVoid ? undefined : Result extends CInt ? number : never)
  : never;
type CallbackHandlers = { [Kind in keyof Callbacks]: RawCallback<Callbacks[Kind]> };

type WasmScalar<Value, Width> = Value extends CPointer<unknown> | CSizeT ? Width extends 4 ? 'i' : 'j'
  : Value extends CDouble ? 'd' : Value extends CInt | CSpeechLogLevel ? 'i' : Value extends CVoid ? 'v' : never;
type WasmArguments<Args extends readonly unknown[], Width> = Args extends readonly [infer First, ...infer Rest]
  ? `${WasmScalar<First, Width>}${WasmArguments<Rest, Width>}` : '';
type WasmSignature<Pointer, Width> = NativeSignature<Pointer> extends CFunction<infer Args, infer Result, string, boolean, boolean, string | undefined>
  ? `${WasmScalar<Result, Width>}${WasmArguments<Args, Width>}` : never;

const signatures = {
  audio: { 4: 'iiii', 8: 'ijjj' },
  dialogue: { 4: 'iiiii', 8: 'ijjjj' },
  progress: { 4: 'idi', 8: 'idj' },
  log: { 4: 'viii', 8: 'vijj' },
} satisfies { [Kind in keyof Callbacks]: { [Width in 4 | 8]: WasmSignature<Callbacks[Kind], Width> } };

/** Use the generated C signature with Emscripten's raw argument carriers.
 * Keep the table index's native representation for removal. */
export function registerSpeechCallback<Kind extends keyof Callbacks>({ core, kind, callback }: {
  core: Core, kind: Kind, callback: CallbackHandlers[NoInfer<Kind>],
}): { pointer: Callbacks[Kind], remove: () => void } {
  // Emscripten uses the matching signature to supply the raw carriers.
  const entry = callback as Parameters<Core['module']['addFunction']>[0];
  const index = core.module.addFunction(entry, signatures[kind][core.pointerBytes]);
  return {
    // The signature above selects the corresponding C function pointer type.
    pointer: BigInt(index) as Callbacks[Kind],
    remove: () => core.module.removeFunction(index),
  };
}

export const TEST_ONLY = {
};
