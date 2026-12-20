export const scriptData__enter_script = (): string => 'Enter a script.';

export const scriptData__entry = ({ entry, message }: { entry: number; message: string }): string => `Entry ${entry} — ${message}`;

export const scriptData__line = ({ line, message }: { line: number; message: string }): string => `Line ${line} — ${message}`;

export const scriptData__model_id_must_be_nonempty = (): string => 'Enter a nonempty string for modelId.';

export const scriptData__must_be_a_string = ({ key }: { key: string }): string => `Specify ${key} as a string.`;

export const scriptData__one_model_request_per_import = (): string => (
  'Specify one set of model criteria for the entire import at the top level.'
);

export const scriptData__pause_in_seconds = (): string => 'Set pause to a duration between 0 and 3 seconds.';

export const scriptData__seed_must_be_a_nonnegative_integer = (): string => 'Use a nonnegative integer for seed.';

export const scriptData__specify_either_model_id_or_models = (): string => 'Specify either modelId or models.';

export const scriptData__unsupported_fields = ({ keys }: { keys: string }): string => `Unsupported fields — ${keys}`;

export const scriptData__use_a_top_level_array = ({ key }: { key: string }): string => `Specify ${key} as a top-level array.`;

export const scriptData__use_speaker_name_or_number = (): string => 'Set speaker to a name or a number from 0 to 15.';

export const scriptData__use_speaker_or_tags = (): string => 'Use the speaker field or paste the full raw script with speaker tags.';

export const speechCues__calm_narration = (): string => 'Calm narration';

export const speechCues__emphasis = (): string => 'Emphasis';

export const speechCues__fast = (): string => 'Fast';

export const speechCues__forceful = (): string => 'Forceful';

export const speechCues__giggle = (): string => 'Giggle';

export const speechCues__inhale = (): string => 'Inhale';

export const speechCues__laugh = (): string => 'Laugh';

export const speechCues__pause = (): string => 'Pause';

export const speechCues__sigh = (): string => 'Sigh';

export const speechCues__slow = (): string => 'Slow';

export const speechCues__soft = (): string => 'Soft';

export const speechCues__speaker = ({ number }: { number: number }): string => `Speaker ${number}`;

export const speechCues__stress = (): string => 'Stress';

export const speechCues__whisper = (): string => 'Whisper';
