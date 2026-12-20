export const scriptData__enter_script = (): string => '원고를 입력하세요.';

export const scriptData__entry = ({ entry, message }: { entry: number; message: string }): string => `항목 ${entry} — ${message}`;

export const scriptData__line = ({ line, message }: { line: number; message: string }): string => `${line}행 — ${message}`;

export const scriptData__model_id_must_be_nonempty = (): string => 'modelId에 비어 있지 않은 문자열을 입력하세요.';

export const scriptData__must_be_a_string = ({ key }: { key: string }): string => `${key} 항목을 문자열로 지정하세요.`;

export const scriptData__one_model_request_per_import = (): string => '최상위에 모델 조건을 한 번만 지정하세요.';

export const scriptData__pause_in_seconds = (): string => 'pause를 0~3초 사이로 지정하세요.';

export const scriptData__seed_must_be_a_nonnegative_integer = (): string => 'seed에 0 이상의 정수를 입력하세요.';

export const scriptData__specify_either_model_id_or_models = (): string => 'modelId와 models 중 하나만 지정하세요.';

export const scriptData__unsupported_fields = ({ keys }: { keys: string }): string => `지원하지 않는 항목 — ${keys}`;

export const scriptData__use_a_top_level_array = ({ key }: { key: string }): string => `${key} 항목을 최상위 배열로 지정하세요.`;

export const scriptData__use_speaker_name_or_number = (): string => 'speaker에 이름이나 0~15 사이의 숫자를 입력하세요.';

export const scriptData__use_speaker_or_tags = (): string => 'speaker를 지정하거나 화자 태그가 있는 원문 전체를 붙여넣으세요.';

export const speechCues__calm_narration = (): string => '차분하게 읽기';

export const speechCues__emphasis = (): string => '강조';

export const speechCues__fast = (): string => '빠르게';

export const speechCues__forceful = (): string => '힘차게';

export const speechCues__giggle = (): string => '살짝 웃기';

export const speechCues__inhale = (): string => '숨 들이쉬기';

export const speechCues__laugh = (): string => '웃기';

export const speechCues__pause = (): string => '잠시 멈춤';

export const speechCues__sigh = (): string => '한숨';

export const speechCues__slow = (): string => '느리게';

export const speechCues__soft = (): string => '부드럽게';

export const speechCues__speaker = ({ number }: { number: number }): string => `화자 ${number}`;

export const speechCues__stress = (): string => '강세';

export const speechCues__whisper = (): string => '속삭임';
