export const scriptData__enter_script = (): string => 'Insira um roteiro.';

export const scriptData__entry = ({ entry, message }: { entry: number; message: string }): string => `Entrada ${entry} — ${message}`;

export const scriptData__line = ({ line, message }: { line: number; message: string }): string => `Linha ${line} — ${message}`;

export const scriptData__model_id_must_be_nonempty = (): string => 'Insira uma string não vazia em modelId.';

export const scriptData__must_be_a_string = ({ key }: { key: string }): string => `Informe ${key} como uma string.`;

export const scriptData__one_model_request_per_import = (): string => 'Defina os critérios de modelo uma vez no nível superior.';

export const scriptData__pause_in_seconds = (): string => 'Defina pause entre 0 e 3 segundos.';

export const scriptData__seed_must_be_a_nonnegative_integer = (): string => 'Use um número inteiro maior ou igual a 0 em seed.';

export const scriptData__specify_either_model_id_or_models = (): string => 'Use apenas modelId ou models.';

export const scriptData__unsupported_fields = ({ keys }: { keys: string }): string => `Campos incompatíveis — ${keys}`;

export const scriptData__use_a_top_level_array = ({ key }: { key: string }): string => `Use uma matriz no nível superior para ${key}.`;

export const scriptData__use_speaker_name_or_number = (): string => 'Use um nome ou um número de 0 a 15 em speaker.';

export const scriptData__use_speaker_or_tags = (): string => 'Use o campo speaker ou cole o roteiro completo com as tags de falante.';

export const speechCues__calm_narration = (): string => 'Narração calma';

export const speechCues__emphasis = (): string => 'Ênfase';

export const speechCues__fast = (): string => 'Rápido';

export const speechCues__forceful = (): string => 'Com firmeza';

export const speechCues__giggle = (): string => 'Risadinha';

export const speechCues__inhale = (): string => 'Inspirar';

export const speechCues__laugh = (): string => 'Rir';

export const speechCues__pause = (): string => 'Pausa';

export const speechCues__sigh = (): string => 'Suspiro';

export const speechCues__slow = (): string => 'Devagar';

export const speechCues__soft = (): string => 'Suave';

export const speechCues__speaker = ({ number }: { number: number }): string => `Falante ${number}`;

export const speechCues__stress = (): string => 'Acentuação';

export const speechCues__whisper = (): string => 'Sussurro';
