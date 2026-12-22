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

export const ChatGroupSettingsPanel__chat_group_settings = (): string => "채팅 그룹 설정";

export const ChatGroupSettingsPanel__close = (): string => "닫기";

export const ChatGroupSettingsPanel__model = (): string => "모델";

export const ChatGroupSettingsPanel__overridden_in_this_chat = (): string => "이 채팅에 개별 설정된 항목";

export const ChatPaneHeader__chat_group_settings = (): string => "채팅 그룹 설정";

export const ChatPreparationProgress__adjusting_settings_and_retrying = (): string => "설정을 조정하고 다시 시도하는 중";

export const ChatPreparationProgress__completed = (): string => "완료";

export const ChatPreparationProgress__details = (): string => "세부정보";

export const ChatPreparationProgress__duration_elapsed = ({ duration }: { duration: string }): string => `${duration} 경과`;

export const ChatPreparationProgress__image_model = (): string => "이미지 모델 불러오기";

export const ChatPreparationProgress__inference_setup = (): string => "추론 준비";

export const ChatPreparationProgress__loading_additional_weights = (): string => "추가 가중치 로드 중";

export const ChatPreparationProgress__loading_image_model = (): string => "이미지 모델 불러오는 중";

export const ChatPreparationProgress__minutes_seconds = ({ minutes, seconds }: { minutes: number, seconds: number }): string => `${minutes}분 ${seconds}초`;

export const ChatPreparationProgress__model_loading = (): string => "모델 불러오기";

export const ChatPreparationProgress__pending = (): string => "대기 중";

export const ChatPreparationProgress__preparing_cache = (): string => "모델 캐시 준비 중";

export const ChatPreparationProgress__preparing_for_inference = (): string => "추론 준비 중";

export const ChatPreparationProgress__preparing_graph = (): string => "계산 그래프 준비 중";

export const ChatPreparationProgress__preparing_model = (): string => "모델 준비";

export const ChatPreparationProgress__preparing_outputs = (): string => "출력 버퍼 준비 중";

export const ChatPreparationProgress__runtime_startup = (): string => "실행 환경 시작";

export const ChatPreparationProgress__seconds = ({ value }: { value: number }): string => `${value} 초`;

export const ChatPreparationProgress__starting_runtime = (): string => "실행 환경 시작 중";

export const ChatPreparationProgress__this_companion_model_lets_the_language_model_read_images = (): string => "이미지를 읽기 위한 보조 모델입니다.";

export const MessageItem__saving_or_sending_stops_the_current_operation = (): string => "저장하거나 전송하면 진행 중인 작업이 중지됩니다.";

export const ModelActivity__all_engines = (): string => "모든 브라우저 엔진";

export const ModelActivity__another_tab = (): string => "다른 탭";

export const ModelActivity__automatic = (): string => "자동";

export const ModelActivity__back = (): string => "뒤로";

export const ModelActivity__by_engine = (): string => "엔진별 설정";

export const ModelActivity__by_model = (): string => "모델별 사용량";

export const ModelActivity__close = (): string => "닫기";

export const ModelActivity__could_not_unload = (): string => "모델을 해제하지 못했습니다.";

export const ModelActivity__custom = (): string => "직접 설정";

export const ModelActivity__device_memory = ({ device }: { device: string }): string => `${device} 메모리`;

export const ModelActivity__generating = (): string => "생성 중";

export const ModelActivity__image_generation = (): string => "이미지 생성";

export const ModelActivity__language_model = (): string => "언어 모델";

export const ModelActivity__loading = (): string => "로드 중";

export const ModelActivity__measured_buffers = (): string => "측정된 모델 버퍼만 합산합니다. 대시는 측정값이 없음을 뜻합니다.";

export const ModelActivity__memory = (): string => "메모리";

export const ModelActivity__memory_targets = (): string => "메모리 사용량 기준";

export const ModelActivity__model = (): string => "모델";

export const ModelActivity__model_usage = (): string => "모델 사용 방식";

export const ModelActivity__models = (): string => "모델";

export const ModelActivity__models_and_memory = (): string => "모델 및 메모리";

export const ModelActivity__no_models_loaded = (): string => "로드된 모델이 없습니다.";

export const ModelActivity__per_worker = (): string => "워커당 모델 수";

export const ModelActivity__processing_prompt = (): string => "프롬프트 처리 중";

export const ModelActivity__release = (): string => "메모리 해제";

export const ModelActivity__releasing = (): string => "해제 대기 중";

export const ModelActivity__retention_and_execution = (): string => "모델 유지 및 실행";

export const ModelActivity__running = (): string => "실행 중";

export const ModelActivity__save = (): string => "저장";

export const ModelActivity__shared = (): string => "탭 간 공유";

export const ModelActivity__sharing_across_tabs = (): string => "탭 간 모델 공유";

export const ModelActivity__speech_recognition = (): string => "음성 인식";

export const ModelActivity__this_tab = (): string => "현재 탭";

export const ModelActivity__unlimited = (): string => "무제한";

export const ModelActivity__unload_all = (): string => "모두 해제";

export const ModelActivity__unload_model = ({ name }: { name: string }): string => `${name} 메모리 해제`;

export const ModelActivity__unload_unused = (): string => "사용하지 않는 모델 해제";

export const ModelActivity__voice_chat = (): string => "음성 채팅";

export const ModelActivity__when_loading_exceeds_a_target = (): string => "새 모델을 불러올 때 메모리 사용량이 기준을 초과하면 사용 중이 아닌 모델 중 마지막으로 사용한 지 가장 오래된 모델부터 해제합니다. 새 모델 하나만으로 기준을 초과해도 계속 불러옵니다.";
