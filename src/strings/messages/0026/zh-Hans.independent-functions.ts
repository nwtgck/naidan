export const scriptData__enter_script = (): string => '请输入脚本。';

export const scriptData__entry = ({ entry, message }: { entry: number; message: string }): string => `第 ${entry} 项\u3000${message}`;

export const scriptData__line = ({ line, message }: { line: number; message: string }): string => `第 ${line} 行\u3000${message}`;

export const scriptData__model_id_must_be_nonempty = (): string => 'modelId 必须是非空字符串。';

export const scriptData__must_be_a_string = ({ key }: { key: string }): string => `${key} 必须是字符串。`;

export const scriptData__one_model_request_per_import = (): string => '请在顶层为整个导入指定一组模型条件。';

export const scriptData__pause_in_seconds = (): string => 'pause 应为 0 到 3 秒。';

export const scriptData__seed_must_be_a_nonnegative_integer = (): string => 'seed 必须是非负整数。';

export const scriptData__specify_either_model_id_or_models = (): string => '请只指定 modelId 或 models 其中一项。';

export const scriptData__unsupported_fields = ({ keys }: { keys: string }): string => `不支持的字段\u3000${keys}`;

export const scriptData__use_a_top_level_array = ({ key }: { key: string }): string => `请将 ${key} 指定为顶层数组。`;

export const scriptData__use_speaker_name_or_number = (): string => 'speaker 应为名称或 0 到 15 之间的数字。';

export const scriptData__use_speaker_or_tags = (): string => '请使用 speaker 字段，或粘贴带有说话人标签的完整原文。';

export const speechCues__calm_narration = (): string => '平静叙述';

export const speechCues__emphasis = (): string => '强调';

export const speechCues__fast = (): string => '快速';

export const speechCues__forceful = (): string => '有力';

export const speechCues__giggle = (): string => '轻笑';

export const speechCues__inhale = (): string => '吸气';

export const speechCues__laugh = (): string => '笑';

export const speechCues__pause = (): string => '停顿';

export const speechCues__sigh = (): string => '叹气';

export const speechCues__slow = (): string => '慢速';

export const speechCues__soft = (): string => '轻柔';

export const speechCues__speaker = ({ number }: { number: number }): string => `说话人 ${number}`;

export const speechCues__stress = (): string => '重读';

export const speechCues__whisper = (): string => '耳语';
