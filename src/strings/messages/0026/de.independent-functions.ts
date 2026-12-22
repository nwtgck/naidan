export const scriptData__enter_script = (): string => 'Gib ein Skript ein.';

export const scriptData__entry = ({ entry, message }: { entry: number; message: string }): string => `Eintrag ${entry} – ${message}`;

export const scriptData__line = ({ line, message }: { line: number; message: string }): string => `Zeile ${line} – ${message}`;

export const scriptData__model_id_must_be_nonempty = (): string => 'Gib für modelId eine nicht leere Zeichenfolge ein.';

export const scriptData__must_be_a_string = ({ key }: { key: string }): string => `Gib ${key} als Zeichenfolge an.`;

export const scriptData__one_model_request_per_import = (): string => (
  'Gib die Modellkriterien für den gesamten Import einmal auf oberster Ebene an.'
);

export const scriptData__pause_in_seconds = (): string => 'Gib für pause eine Dauer zwischen 0 und 3 Sekunden an.';

export const scriptData__seed_must_be_a_nonnegative_integer = (): string => 'Gib für seed eine ganze Zahl ab 0 an.';

export const scriptData__specify_either_model_id_or_models = (): string => 'Gib entweder modelId oder models an.';

export const scriptData__unsupported_fields = ({ keys }: { keys: string }): string => `Nicht unterstützte Felder – ${keys}`;

export const scriptData__use_a_top_level_array = ({ key }: { key: string }): string => `Gib ${key} als Array auf oberster Ebene an.`;

export const scriptData__use_speaker_name_or_number = (): string => 'Gib für speaker einen Namen oder eine Zahl von 0 bis 15 an.';

export const scriptData__use_speaker_or_tags = (): string => (
  'Verwende das Feld speaker oder füge den gesamten Quelltext mit Sprecher-Tags ein.'
);

export const speechCues__calm_narration = (): string => 'Ruhig erzählen';

export const speechCues__emphasis = (): string => 'Betonung';

export const speechCues__fast = (): string => 'Schnell';

export const speechCues__forceful = (): string => 'Kraftvoll';

export const speechCues__giggle = (): string => 'Kichern';

export const speechCues__inhale = (): string => 'Einatmen';

export const speechCues__laugh = (): string => 'Lachen';

export const speechCues__pause = (): string => 'Pause';

export const speechCues__sigh = (): string => 'Seufzen';

export const speechCues__slow = (): string => 'Langsam';

export const speechCues__soft = (): string => 'Sanft';

export const speechCues__speaker = ({ number }: { number: number }): string => `Sprecher ${number}`;

export const speechCues__stress = (): string => 'Akzent';

export const speechCues__whisper = (): string => 'Flüstern';
