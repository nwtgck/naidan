export const scriptData__enter_script = (): string => 'Introduce un guion.';

export const scriptData__entry = ({ entry, message }: { entry: number; message: string }): string => `Entrada ${entry} — ${message}`;

export const scriptData__line = ({ line, message }: { line: number; message: string }): string => `Línea ${line} — ${message}`;

export const scriptData__model_id_must_be_nonempty = (): string => 'Escribe una cadena no vacía en modelId.';

export const scriptData__must_be_a_string = ({ key }: { key: string }): string => `Indica ${key} como una cadena.`;

export const scriptData__one_model_request_per_import = (): string => (
  'Indica los criterios del modelo una sola vez en el nivel superior.'
);

export const scriptData__pause_in_seconds = (): string => 'Indica una duración de 0 a 3 segundos en pause.';

export const scriptData__seed_must_be_a_nonnegative_integer = (): string => 'Usa un número entero mayor o igual que 0 en seed.';

export const scriptData__specify_either_model_id_or_models = (): string => 'Indica modelId o models, pero no ambos.';

export const scriptData__unsupported_fields = ({ keys }: { keys: string }): string => `Campos no compatibles — ${keys}`;

export const scriptData__use_a_top_level_array = ({ key }: { key: string }): string => (
  `Indica ${key} como un arreglo de nivel superior.`
);

export const scriptData__use_speaker_name_or_number = (): string => 'Indica un nombre o un número del 0 al 15 en speaker.';

export const scriptData__use_speaker_or_tags = (): string => 'Usa el campo speaker o pega el guion completo con etiquetas de hablante.';

export const speechCues__calm_narration = (): string => 'Narración tranquila';

export const speechCues__emphasis = (): string => 'Énfasis';

export const speechCues__fast = (): string => 'Rápido';

export const speechCues__forceful = (): string => 'Con fuerza';

export const speechCues__giggle = (): string => 'Risita';

export const speechCues__inhale = (): string => 'Inspirar';

export const speechCues__laugh = (): string => 'Reír';

export const speechCues__pause = (): string => 'Pausa';

export const speechCues__sigh = (): string => 'Suspiro';

export const speechCues__slow = (): string => 'Despacio';

export const speechCues__soft = (): string => 'Suave';

export const speechCues__speaker = ({ number }: { number: number }): string => `Hablante ${number}`;

export const speechCues__stress = (): string => 'Acentuación';

export const speechCues__whisper = (): string => 'Susurro';
