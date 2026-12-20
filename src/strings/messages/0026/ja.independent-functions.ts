export const scriptData__enter_script = (): string => '原稿を入力してください。';

export const scriptData__entry = ({ entry, message }: { entry: number; message: string }): string => `${entry} 件目\u3000${message}`;

export const scriptData__line = ({ line, message }: { line: number; message: string }): string => `${line} 行目\u3000${message}`;

export const scriptData__model_id_must_be_nonempty = (): string => 'modelId は空でない文字列で指定してください。';

export const scriptData__must_be_a_string = ({ key }: { key: string }): string => `${key} は文字列で指定してください。`;

export const scriptData__one_model_request_per_import = (): string => 'モデルの条件は文書の先頭でまとめて 1 組だけ指定してください。';

export const scriptData__pause_in_seconds = (): string => 'pause は 0〜3 秒で指定してください。';

export const scriptData__seed_must_be_a_nonnegative_integer = (): string => 'seed は 0 以上の整数で指定してください。';

export const scriptData__specify_either_model_id_or_models = (): string => 'modelId と models はどちらか一方を指定してください。';

export const scriptData__unsupported_fields = ({ keys }: { keys: string }): string => `未対応の項目\u3000${keys}`;

export const scriptData__use_a_top_level_array = ({ key }: { key: string }): string => `${key} は文書の先頭で配列として指定してください。`;

export const scriptData__use_speaker_name_or_number = (): string => 'speaker に名前か 0〜15 の番号を指定してください。';

export const scriptData__use_speaker_or_tags = (): string => '話者は speaker で指定するか、話者タグを含む原文をまとめて貼り付けてください。';

export const speechCues__calm_narration = (): string => '落ち着いた語り';

export const speechCues__emphasis = (): string => '強調';

export const speechCues__fast = (): string => '速く';

export const speechCues__forceful = (): string => '力強く';

export const speechCues__giggle = (): string => '小さく笑う';

export const speechCues__inhale = (): string => '息を吸う';

export const speechCues__laugh = (): string => '笑う';

export const speechCues__pause = (): string => '間';

export const speechCues__sigh = (): string => 'ため息';

export const speechCues__slow = (): string => 'ゆっくり';

export const speechCues__soft = (): string => '柔らかく';

export const speechCues__speaker = ({ number }: { number: number }): string => `話者 ${number}`;

export const speechCues__stress = (): string => 'アクセント';

export const speechCues__whisper = (): string => 'ささやき';
